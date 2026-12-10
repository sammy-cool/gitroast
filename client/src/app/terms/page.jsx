import LegalLayout from "@/components/legal/LegalLayout";
import { SITE_INFO } from "@/utils/siteInfo";

export const metadata = {
  title: "Terms of Service — GitRoast",
  description: "The rules for using GitRoast: acceptable use, plans and payments, recruiter responsible use, and liability.",
  alternates: { canonical: "/terms" },
};

const SECTIONS = [
  {
    id: "accept",
    title: "Agreement",
    body: [
      `By using ${SITE_INFO.product} you agree to these terms and to our Privacy Policy. If you do not agree, do not use the service. ${SITE_INFO.product} is operated by ${SITE_INFO.operator}.`,
    ],
  },
  {
    id: "service",
    title: "What the service is",
    body: [
      "GitRoast turns public GitHub activity into entertaining, evidence-backed satire and scores, and offers battles, a public board, badges, and an evidence workspace for recruiters. Roasts are humor generated from public signals, often by AI. They can be wrong, exaggerated or out of date. A score is not a judgment of anyone's ability or worth.",
      "The recruiter workspace shows explainable public evidence to support human review. It is not a hiring recommendation, background check or consumer report, and must not be used as the sole basis for an employment decision.",
    ],
  },
  {
    id: "accounts",
    title: "Accounts",
    body: [
      "You can use much of the service without an account. Some features need you to sign in with GitHub, or to create a recruiter account with a work email or Google. Keep your credentials safe and tell us if you suspect misuse. You are responsible for activity under your account. You must be at least 13 years old, and old enough to form a binding contract where you live.",
    ],
  },
  {
    id: "use",
    title: "Acceptable use",
    body: [
      "You agree not to:",
      { list: [
        "harass, threaten or demean people, or use roasts to target identity, appearance or protected characteristics;",
        "roast or compare a profile in order to dox, stalk or pressure someone;",
        "scrape, overload or probe the service, bypass limits or reCAPTCHA, or interfere with other users;",
        "resell or republish roast data in bulk, or misrepresent a roast as an official assessment;",
        "use the service in a way that breaks the law or the rights of others.",
      ] },
      "We may remove content, limit access or close accounts that break these rules.",
    ],
  },
  {
    id: "recruiters",
    title: "Recruiter responsible use",
    body: [
      "Recruiter accounts agree to use public developer evidence responsibly. In particular you will not use GitRoast to infer or act on protected or sensitive attributes (such as age, gender, ethnicity, health, location or private employment status), will keep a human in every decision, will comply with the hiring, anti-discrimination and data-protection laws that apply to you, and will not contact people in a way that breaches those laws or their opt-outs. Developers who turn on Ghost Mode are excluded from recruiter search.",
    ],
  },
  {
    id: "content",
    title: "Content and ownership",
    body: [
      "The service, its design and code belong to us or our licensors. Roast text is generated for you; we grant you a free licence to share it for personal, non-commercial purposes with attribution to GitRoast. Public GitHub data belongs to its owners and is used under GitHub's terms. If you believe a roast page should be removed, contact us and we will review it; removal does not need a paid plan.",
    ],
  },
  {
    id: "plans",
    title: "Plans and payments",
    body: [
      "Free, Pro Roaster and Historian are described on the pricing page, with the limits and features that apply. Pro access is a 30-day pass: each payment adds 30 days of access on top of any time you have left. Passes do not renew automatically, there is nothing to cancel, and when a pass ends the account returns to the Free plan unless you pay again.",
      "Prices are shown in your local currency where available and are calculated on our server when you check out; the amount displayed at checkout is the amount charged. Taxes may be added. Payments are processed by Razorpay. We may change prices, limits and features for future purchases; features marked as coming soon are not part of a paid plan until released. Refunds are covered in the Refund and Cancellation Policy.",
    ],
  },
  {
    id: "thirdparty",
    title: "Third-party services",
    body: ["The service depends on GitHub, Google, Razorpay and other providers listed in the Privacy Policy. Their availability and terms are outside our control, and an outage or rule change on their side may affect the service."],
  },
  {
    id: "disclaimer",
    title: "Disclaimers",
    body: [
      "The service is provided as is and as available. We do not promise that it will be uninterrupted or error-free, or that roasts, scores or evidence are accurate, complete or suitable for any purpose. To the fullest extent the law allows, we disclaim all implied warranties.",
    ],
  },
  {
    id: "liability",
    title: "Limitation of liability",
    body: [
      "To the fullest extent the law allows, we are not liable for indirect, incidental, special or consequential damages, or for lost profits, data or opportunities, arising from your use of the service. Our total liability for any claim is limited to the amount you paid us in the 3 months before the claim, or INR 1,000 if you paid nothing. Nothing in these terms limits liability that cannot be limited by law.",
    ],
  },
  {
    id: "termination",
    title: "Ending access",
    body: ["You can stop using the service at any time and recruiters can delete their account from the Account page. We may suspend or end access for breach of these terms or to protect the service. Sections that by their nature should survive (such as ownership, disclaimers and liability) will survive."],
  },
  {
    id: "law",
    title: "Governing law",
    body: [`These terms are governed by the laws of ${SITE_INFO.governingLaw}, and courts in ${SITE_INFO.governingLaw} have jurisdiction, except where mandatory consumer law in your country says otherwise.`],
  },
  {
    id: "changes",
    title: "Changes",
    body: ["We may update these terms. The date at the top shows the latest version. If you keep using the service after a change, you accept the updated terms; for material changes we will post a notice on the site."],
  },
];

export default function TermsPage() {
  return (
    <LegalLayout
      eyebrow="Trust"
      title="Terms of Service"
      intro="Plain rules for a playful product: be kind, use public data, keep humans in hiring decisions."
      sections={SECTIONS}
    />
  );
}
