import LegalLayout from "@/components/legal/LegalLayout";
import { SITE_INFO } from "@/utils/siteInfo";

export const metadata = {
  title: "Refund and Cancellation Policy — GitRoast",
  description: "How Pro passes work, what is refundable, and how to request a refund.",
  alternates: { canonical: "/refunds" },
};

const SECTIONS = [
  {
    id: "how",
    title: "How paid plans work",
    body: [
      "Pro Roaster and Historian are 30-day passes. Each payment adds 30 days of access and unlocks immediately. Nothing renews automatically and we never charge you again without you choosing to pay.",
    ],
  },
  {
    id: "cancel",
    title: "Cancellation",
    body: [
      "Because passes do not auto-renew there is no subscription to cancel. When your 30 days end the account returns to the Free plan and keeps its roast history. You can see your end date on your dashboard.",
    ],
  },
  {
    id: "refund",
    title: "When we refund",
    body: [
      "Pro is a digital service delivered the moment you pay, so payments are generally not refundable once the pass is active. We do refund in full when:",
      { list: [
        "you were charged more than once for the same purchase, or you were charged but Pro was not activated and we cannot activate it;",
        "a paid feature described on the pricing page does not work as described and we cannot fix it within 7 days of your report;",
        "you ask within 7 days of paying and have not used more than a small part of the pass (for example fewer than 3 AI roasts), at our discretion.",
      ] },
      "Features marked as coming soon are not part of a plan until released, and are not a reason to refund by themselves.",
    ],
  },
  {
    id: "request",
    title: "How to ask",
    body: [
      `Use the contact page or email ${SITE_INFO.supportEmail} from the address on your account with the payment date and, if you have it, the Razorpay payment ID. We reply within a few days.`,
    ],
  },
  {
    id: "timing",
    title: "How refunds are paid",
    body: [
      "Approved refunds go back to the original payment method through Razorpay. Banks usually take 5 to 7 business days to show them. If a refund ends your pass early, your account returns to the Free plan on the same day.",
    ],
  },
];

export default function RefundsPage() {
  return (
    <LegalLayout
      eyebrow="Trust"
      title="Refund and Cancellation Policy"
      intro="30-day passes, no auto-renewal, and a clear way to get your money back when something goes wrong."
      sections={SECTIONS}
    />
  );
}
