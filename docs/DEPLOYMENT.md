# Deployment checklist (Vercel client + Render server)

## Before you deploy
1. `node scripts/verify-imports.js`  → must print OK
2. `cd server && npm test` and `cd client && npm test` and `cd client && npm run build`
3. CI (`.github/workflows/ci.yml`) is green on the branch.

## Environment variables
Server (Render): see README → Environment Variables. New in the redesign:
- `GOOGLE_CLIENT_ID` (recruiter Google sign-in; same value as the client one)
- `PRICING_OVERRIDES_JSON`, `QUOTA_OVERRIDES_JSON` (optional)
- `GITHUB_TOKEN` is required for the collaboration signal (GitHub GraphQL needs auth)
Client (Vercel): `NEXT_PUBLIC_GOOGLE_CLIENT_ID`, plus the existing `NEXT_PUBLIC_*` values.

## One-time external setup
- **Resend (email):** recruiter email verification and password reset send real emails. With the default sender (`onboarding@resend.dev`) Resend delivers only to your own account email, so real recruiters would never receive links. Verify a domain in Resend, set `EMAIL_FROM` (for example `GitRoast <no-reply@yourdomain.com>`) and `APP_URL=https://yourdomain`.
- Google Cloud Console → OAuth client (Web) → Authorized JavaScript origins: your Vercel domain(s) and `http://localhost:3000`.
- Razorpay → enable International Payments before selling in USD/EUR/GBP.
- Vercel: the `/api/geo` route reads `x-vercel-ip-country` (works on Vercel by default).

## Deploy order
1. Deploy the **server** first (new routes/models are additive; old clients keep working).
2. Deploy the **client**.
3. Mongo indexes are created automatically on first start (`roastedBy + roastSource + createdAt`, `googleId` sparse).

## Security and billing changes in this release (read before deploying)
1. **GitHub token encryption.** Set `TOKEN_ENCRYPTION_KEY` on the server (generate with the command in `.env.example`). Until it is set, no GitHub token is stored and private-repository analysis is off. Then encrypt the tokens already in your database: `cd server && node --env-file=.env scripts/encrypt-github-tokens.js --dry-run`, then without `--dry-run`. Legacy plaintext tokens keep working until migrated or until the user signs in again. Consider asking users to reconnect: the old tokens carried the `repo` scope.
2. **OAuth scope.** The default stays `read:user user:email repo` (needed for private repos). If private-repository analysis is not worth the risk, set `GITHUB_OAUTH_SCOPE=read:user user:email`: sign-in and public roasts keep working with no repo access.
3. **Pro is now a 30-day pass.** Before this release one payment gave Pro forever; `proExpiresAt` was never set. Now each payment adds 30 days and Pro ends automatically. Accounts that already paid are grandfathered (Pro without an end date) until you run `node --env-file=.env scripts/backfill-pro-expiry.js --dry-run` and then `--days=30`. Tell those customers first.
4. **Plan copy now matches the product.** Historian only delivers the 200-AI-roast allowance today; the monthly report email, streaks and trend export are shown as "coming soon, not included yet". Decide whether to build them, lower the price, or pause Historian sales.
5. **Legal pages** (`/privacy`, `/terms`, `/refunds`) are drafts written from what the code actually does. Replace the operator details in `client/src/utils/siteInfo.js`, have a lawyer review them (especially refunds and governing law), and, if you serve people in the EEA/UK, add a cookie-consent banner before Google Analytics loads.

## Recruiter accounts
- New recruiter accounts must verify their email before the workspace opens (Google sign-ups are verified automatically). Accounts created before this release see the verification screen once; they can request a link from the workspace.
- Password reset links expire after 1 hour, verification links after 24 hours; both work once. Resetting a password signs out every other session.
- Account deletion (Recruiter → Account) removes the recruiter, saved talent and shortlists permanently.

## Smoke test (production)
Recruiter: sign up → verification email arrives → verify → workspace opens; "Forgot password?" email arrives → reset → old session signs out. Then: Home roast → result (anatomy, badge, download) → /pricing shows your currency → GitHub login → /dashboard (AI allowance) → /leaderboard → /battle → /history/<user> → /universe/<user> → /about#methodology → recruiter signup → /recruiter search and a profile → offline (DevTools) → /offline page.

## Rollback
Client: promote the previous Vercel deployment. Server: redeploy the previous Render commit. Data changes are additive, so rolling back does not require a data migration.
