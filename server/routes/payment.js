const express = require("express");
const mongoose = require("mongoose");
const router = express.Router();
const Payment = require("../models/Payment");
const User = require("../models/User");
const { requireAuth } = require("../middleware/auth");
const {
  PLANS,
  createOrder,
  verifyPayment,
  verifyWebhookSignature,
} = require("../services/paymentService");
const { logger } = require("../utils/logger");
const { resolveCountry, listPlans, getPlan } = require("../services/pricing");
const { applyPurchase, isProActive } = require("../services/planPeriod");

router.get("/plans", (req, res) => {
  const country = resolveCountry(req);
  res.json({ success: true, ...listPlans(country) });
});

router.post("/create-order", requireAuth, async (req, res) => {
  logger.debug("Payment", "create-order body", { body: req.body });
  const { planId } = req.body;

  if (!planId) {
    return res.status(400).json({
      error: "MISSING_PLAN",
      message: "planId is required.",
    });
  }

  if (!PLANS[planId]) {
    return res.status(400).json({
      error: "INVALID_PLAN",
      message: `Unknown plan: ${planId}. Valid plans: ${Object.keys(PLANS).join(", ")}`,
    });
  }

  try {
    const country = resolveCountry(req);
    const { order, plan } = await createOrder(planId, req.user._id, country);

    try {
      await Payment.create({
        userId: req.user._id,
        razorpayOrderId: order.id,
        planId,
        amount: plan.amount,
        currency: plan.currency,
        status: "pending",
      });
    } catch (orderRecordErr) {
      logger.warn("Payment", "Could not record pending payment", { error: orderRecordErr.message });
    }

    return res.status(200).json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      planName: plan.name,
      planId: plan.id,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      error: "ORDER_FAILED",
      message: err.message || "Could not create payment order.",
    });
  }
});

router.post("/verify", requireAuth, async (req, res) => {
  const { orderId, paymentId, signature, planId } = req.body;

  if (!orderId || !paymentId || !signature || !planId) {
    return res.status(400).json({
      error: "MISSING_FIELDS",
      message: "orderId, paymentId, signature and planId are all required.",
    });
  }

  const isValid = verifyPayment({ orderId, paymentId, signature });

  if (!isValid) {
    return res.status(400).json({
      error: "INVALID_SIGNATURE",
      message:
        "Payment verification failed. Contact support if money was deducted.",
    });
  }

  try {
    const pendingOrder = await Payment.findOne({ razorpayOrderId: orderId });
    if (pendingOrder && pendingOrder.planId !== planId) {
      logger.warn("Payment", "Plan tampering attempt detected", {
        userId: req.user._id,
        orderPlan: pendingOrder.planId,
        requestedPlan: planId,
      });
      return res.status(400).json({
        error: "PLAN_MISMATCH",
        message: "Requested plan does not match the payment order.",
      });
    }

    const existing = await Payment.findOne({ razorpayPaymentId: paymentId });
    if (existing) {
      return res
        .status(200)
        .json({ success: true, message: "Already processed.", isPro: true });
    }

    let paymentDoc = pendingOrder;
    try {
      if (pendingOrder) {
        pendingOrder.razorpayPaymentId = paymentId;
        pendingOrder.status = "captured";
        await pendingOrder.save();
      } else {
        paymentDoc = await Payment.create({
          userId: req.user._id,
          razorpayOrderId: orderId,
          razorpayPaymentId: paymentId,
          planId,
          amount: getPlan(planId, "US")?.amount || 0,
          status: "captured",
        });
      }
    } catch (paymentErr) {
      logger.error("Payment", "Verify failed", { message: paymentErr.message });
    }

    // Each captured payment adds one 30-day pass, exactly once (the webhook may race this request).
    if (!paymentDoc?.proGrantedAt) {
      applyPurchase(req.user, planId);
      await req.user.save();
      if (paymentDoc) {
        paymentDoc.proGrantedAt = new Date();
        await paymentDoc.save();
      }
    }

    return res.status(200).json({
      success: true,
      message: "Pro unlocked for 30 days. Nuclear intensity and AI roasts are active.",
      isPro: true,
      proPlan: req.user.proPlan,
      proExpiresAt: req.user.proExpiresAt,
    });
  } catch (err) {
    logger.error("Payment", "Verify DB error", { message: err.message });
    return res.status(500).json({
      error: "DB_ERROR",
      message:
        "Payment verified but account upgrade failed. Contact support with your payment ID.",
    });
  }
});

router.post("/webhook", async (req, res) => {
  const signature = req.headers["x-razorpay-signature"];
  const secret =
    process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET;

  if (!signature || !secret) {
    logger.warn("Payment", "Webhook rejected — missing signature or secret");
    return res.status(400).json({ error: "MISSING_SIGNATURE_OR_SECRET" });
  }

  const isValid = verifyWebhookSignature(req.rawBody, signature, secret);
  if (!isValid) {
    logger.warn("Payment", "Webhook invalid signature");
    return res.status(400).json({ error: "INVALID_SIGNATURE" });
  }

  const event = req.body;
  const eventType = event?.event;
  logger.info("Payment", `Webhook received: ${eventType}`);

  try {
    if (eventType === "payment.captured" || eventType === "order.paid") {
      const paymentEntity = event?.payload?.payment?.entity;
      const orderEntity = event?.payload?.order?.entity;

      const paymentId = paymentEntity?.id;
      const orderId = paymentEntity?.order_id || orderEntity?.id;
      const notes = paymentEntity?.notes || orderEntity?.notes || {};
      const planId = notes.planId;
      const userId = notes.userId;
      const amount = paymentEntity?.amount || orderEntity?.amount || 0;

      const isValidUserId = userId && mongoose.Types.ObjectId.isValid(userId);
      let paymentDoc = null;

      if (paymentId) {
        paymentDoc = await Payment.findOne({
          razorpayPaymentId: paymentId,
        });

        if (!paymentDoc) {
          if (isValidUserId) {
            paymentDoc = await Payment.create({
              userId,
              razorpayOrderId: orderId || "webhook_captured",
              razorpayPaymentId: paymentId,
              planId: planId || "roaster",
              amount,
              status: "captured",
            });
          } else {
            const existingOrderByOrder = orderId
              ? await Payment.findOne({ razorpayOrderId: orderId })
              : null;

            if (existingOrderByOrder) {
              existingOrderByOrder.razorpayPaymentId = paymentId;
              existingOrderByOrder.status = "captured";
              await existingOrderByOrder.save();
              paymentDoc = existingOrderByOrder;
            } else {
              logger.warn("Payment", "Webhook payment received without valid userId or pre-existing order", {
                paymentId,
                orderId,
                userId,
              });
            }
          }
        } else if (paymentDoc.status !== "captured") {
          paymentDoc.status = "captured";
          await paymentDoc.save();
        }
      }

      if (isValidUserId) {
        const user = await User.findById(userId);
        // Grant once per payment. Without a payment record fall back to "only if not already Pro".
        const alreadyGranted = paymentDoc ? Boolean(paymentDoc.proGrantedAt) : isProActive(user);
        if (user && !alreadyGranted) {
          applyPurchase(user, (paymentDoc && paymentDoc.planId) || planId || "roaster");
          await user.save();
          if (paymentDoc) {
            paymentDoc.proGrantedAt = new Date();
            await paymentDoc.save();
          }
          logger.info("Payment", `Pro pass applied via webhook for user ${userId}`);
        }
      }
    }

    return res.status(200).json({ received: true });
  } catch (err) {
    logger.error("Payment", "Webhook processing error", {
      message: err.message,
    });
    return res.status(500).json({ error: "WEBHOOK_PROCESSING_FAILED" });
  }
});

module.exports = router;

