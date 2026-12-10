/**
 * Pro access is a 30-day pass, not an auto-renewing subscription.
 *  - every captured payment adds 30 days (stacking on top of any time left)
 *  - when the pass ends the account drops back to Free (lazily, on the next authenticated request)
 *  - accounts that paid before expiry existed (isPro with no proExpiresAt) are grandfathered as active
 *    until `scripts/backfill-pro-expiry.js` gives them an end date
 */
const PERIOD_DAYS = 30;
const DAY_MS = 24 * 60 * 60 * 1000;
const TIER = { roaster: 1, historian: 2 };

const hasExpiry = (user) => Boolean(user?.proExpiresAt);

/** True when the account currently has Pro access. */
function isProActive(user, now = new Date()) {
  if (!user?.isPro) return false;
  if (!hasExpiry(user)) return true; // grandfathered
  return new Date(user.proExpiresAt).getTime() > now.getTime();
}

/** True when a Pro account's pass has ended and it should be downgraded. */
function isLapsed(user, now = new Date()) {
  return Boolean(user?.isPro) && hasExpiry(user) && new Date(user.proExpiresAt).getTime() <= now.getTime();
}

/** Applies one purchase to the user (mutates, does not save). Keeps a higher tier that is still running. */
function applyPurchase(user, planId, now = new Date()) {
  const runningWithExpiry = isProActive(user, now) && hasExpiry(user);
  const base = runningWithExpiry ? new Date(user.proExpiresAt) : now;
  const keepHigher = runningWithExpiry && (TIER[user.proPlan] || 0) > (TIER[planId] || 0);

  user.proExpiresAt = new Date(base.getTime() + PERIOD_DAYS * DAY_MS);
  if (!runningWithExpiry) user.proSince = now; // a new quota cycle starts with a fresh pass
  user.proPlan = keepHigher ? user.proPlan : planId;
  user.isPro = true;
  return user;
}

module.exports = { PERIOD_DAYS, isProActive, isLapsed, applyPurchase };
