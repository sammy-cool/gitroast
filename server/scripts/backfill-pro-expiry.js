/**
 * One-off, OPTIONAL: give accounts that paid before expiry existed an end date.
 * Until you run this they keep Pro indefinitely (grandfathered).
 *
 *   cd server
 *   node --env-file=.env scripts/backfill-pro-expiry.js --dry-run
 *   node --env-file=.env scripts/backfill-pro-expiry.js --days=30     # default 30 days from now
 *
 * Gives every Pro account without proExpiresAt "now + N days" (one free period), so nobody is cut off
 * without notice. Announce the change to those customers before running it.
 */
const mongoose = require("mongoose");

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  const daysArg = process.argv.find((a) => a.startsWith("--days="));
  const days = daysArg ? parseInt(daysArg.split("=")[1], 10) : 30;
  if (!Number.isInteger(days) || days < 1 || days > 365) throw new Error("--days must be between 1 and 365");
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set");

  await mongoose.connect(process.env.MONGODB_URI);
  const users = mongoose.connection.collection("users");
  const filter = { isPro: true, $or: [{ proExpiresAt: null }, { proExpiresAt: { $exists: false } }] };
  const count = await users.countDocuments(filter);
  const expiresAt = new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  if (dryRun) console.log(`[dry run] ${count} Pro accounts would get proExpiresAt = ${expiresAt.toISOString()}`);
  else {
    const res = await users.updateMany(filter, { $set: { proExpiresAt: expiresAt } });
    console.log(`updated ${res.modifiedCount} accounts, proExpiresAt = ${expiresAt.toISOString()}`);
  }
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
