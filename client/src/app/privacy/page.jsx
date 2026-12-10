import LegalLayout from "@/components/legal/LegalLayout";
import { SITE_INFO } from "@/utils/siteInfo";

export const metadata = {
  title: "Privacy Policy — GitRoast",
  description: "What GitRoast collects, why, who processes it, how long we keep it, and the controls you have.",
  alternates: { canonical: "/privacy" },
};

const SECTIONS = [
  {
    id: "who",
    title: "Who we are",
    body: [
      `${SITE_INFO.product} is operated by ${SITE_INFO.operator} ("we", "us"). This policy explains what personal data ${SITE_INFO.product} handles and the choices you have. For any privacy question or request, use the contact page or email ${SITE_INFO.supportEmail}.`,
    ],
  },
  {
    id: "collect",
    title: "What we collect",
    body: [
      "Public GitHub data. To roast a profile or repository we read public information from GitHub's API: profile details, repositories, commit messages, stars, languages, and public pull-request and review counts. We store the result of each roast (score, grade, roast text, the roast settings you chose) together with a snapshot of the public statistics used to compute it, plus the username and avatar link.",
      "If you sign in with GitHub: your GitHub ID, username, display name, avatar, the email address on your GitHub profile, and an OAuth access token. The token is encrypted before it is stored. We ask GitHub for the read:user, user:email and repo scopes. The repo scope is what lets Pro analysis include your own private repositories; GitHub's OAuth does not offer a read-only private-repository scope, so this scope technically allows more than we use. We only read repository and commit metadata and never write to your repositories.",
      "If you create a recruiter account: your work email, a salted scrypt hash of your password (or your Google account identifier if you use Google sign-in), the organization name derived from your email domain, the time you accepted the responsible-use terms, and the talent you save and the shortlists you create.",
      "Payments: handled by Razorpay. We store the order and payment identifiers, amount, currency, plan and status. We never see or store your card, UPI or bank details.",
      "Messages you send us through the contact form: your name, email address, message, and the IP address and browser details sent with it, so we can reply and prevent abuse.",
      "Technical data: your IP address is used for rate limiting and abuse prevention. Reactions are de-duplicated by IP address in short-lived server memory only; we do not store them. Your browser stores a sign-in token and a few preferences in local storage and session storage on your own device.",
    ],
  },
  {
    id: "use",
    title: "How we use it",
    body: [
      { list: [
        "To produce roasts, battles, scores, badges, certificates, the Wall of Shame and (for recruiters) explainable public-evidence summaries.",
        "To run accounts, enforce plan limits and process payments.",
        "To keep the service secure, prevent abuse and fix problems.",
        "To understand how the site is used (aggregate analytics).",
        "To reply to messages and send account emails such as email verification and password reset.",
      ] },
      "We do not sell personal data and we do not use it for advertising.",
    ],
  },
  {
    id: "ai",
    title: "AI processing",
    body: [
      "Roast text is written by Google's Gemini models. For this we send public profile and repository statistics and the intensity and persona you selected. We do not send your email address, access tokens or password. Roasts are satire generated from public signals and may be inaccurate.",
    ],
  },
  {
    id: "public",
    title: "What is public, and Ghost Mode",
    body: [
      "Roast results for public profiles are viewable by anyone with the link and can appear on the Wall of Shame, in the live feed, in battles and on share cards and badges. Turning on Ghost Mode in your dashboard removes your profile from public discovery (Wall of Shame, live feed, roast of the day, battles and recruiter search). Direct links to your own results still work for you.",
      "Recruiter accounts can search and view evidence for public profiles that have not turned on Ghost Mode. The evidence uses public signals only. We do not infer age, gender, ethnicity, health, location or private employment information, and roast humor is never an input.",
    ],
  },
  {
    id: "processors",
    title: "Who processes data for us",
    body: [
      "We use the following providers to run the service. Each receives only what it needs for its role:",
      { list: [
        "GitHub: public data source and optional sign-in.",
        "Google: Gemini (roast text), reCAPTCHA (abuse protection), Analytics (usage statistics) and optional Google sign-in for recruiters.",
        "Razorpay: payment processing.",
        "Resend: sending verification and password-reset emails.",
        "Upstash: caching and rate limiting.",
        "Our database hosting provider, and Vercel and Render for website and API hosting.",
      ] },
      "These providers may process data in countries other than yours. We may also disclose information if the law requires it.",
    ],
  },
  {
    id: "cookies",
    title: "Cookies and analytics",
    body: [
      "We use Google Analytics, which sets cookies and collects usage information such as pages viewed and approximate location. Google reCAPTCHA may set cookies to tell people from bots. The sign-in flow uses a short-lived security cookie. We do not use advertising cookies. You can block or delete cookies in your browser; some features may stop working.",
    ],
  },
  {
    id: "retention",
    title: "How long we keep data",
    body: [
      { list: [
        "Roast results and snapshots: until you ask us to remove them.",
        "Developer accounts: until you ask us to delete them.",
        "Recruiter accounts: until you delete the account yourself (Recruiter, then Account). This removes the account, saved talent and shortlists immediately.",
        "Email verification and password-reset links: they expire after 24 hours and 1 hour and work once; only a hash of each link is stored.",
        "Payment records: as long as needed for accounting and legal obligations.",
        "Contact messages: as long as needed to handle your request.",
      ] },
    ],
  },
  {
    id: "rights",
    title: "Your choices and rights",
    body: [
      { list: [
        "Turn on Ghost Mode at any time to leave public discovery.",
        "Disconnect GitHub access from your dashboard: this deletes the stored token and asks GitHub to revoke it. You can also revoke GitRoast at github.com/settings/applications.",
        "Delete a recruiter account yourself from the Account page.",
        "Ask us to access, correct, export or delete your data, or to remove a public roast page, through the contact page. We aim to respond within 30 days, and removal of a public roast page does not require a paid plan.",
        "Depending on where you live you may have additional rights, including to object to processing or to complain to your data protection authority.",
      ] },
    ],
  },
  {
    id: "security",
    title: "Security",
    body: [
      "GitHub tokens are encrypted at rest. Passwords are stored only as salted scrypt hashes. One-time email links are stored only as hashes. Traffic is encrypted in transit. No system is perfectly secure; if a breach affecting you occurs we will notify you as the law requires.",
    ],
  },
  {
    id: "children",
    title: "Children",
    body: ["The service is not directed to children under 13 (GitHub's minimum age) and we do not knowingly collect their personal data."],
  },
  {
    id: "changes",
    title: "Changes",
    body: ["We may update this policy. The date at the top shows the latest version; for material changes we will post a notice on the site."],
  },
];

export default function PrivacyPage() {
  return (
    <LegalLayout
      eyebrow="Trust"
      title="Privacy Policy"
      intro="Public code in, useful satire out. Here is exactly what we handle, why, and how you stay in control."
      sections={SECTIONS}
    />
  );
}
