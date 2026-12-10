/**
 * One-off migration: encrypt GitHub tokens that were stored in plaintext before encryption existed.
 *
 *   cd server
 *   node --env-file=.env scripts/encrypt-github-tokens.js --dry-run   # report only
 *   node --env-file=.env scripts/encrypt-github-tokens.js             # encrypt in place
 *
 * Needs MONGODB_URI and TOKEN_ENCRYPTION_KEY. Safe to re-run: already-encrypted rows are skipped.
 */
const mongoose = require("mongoose");
const { encrypt, isEncrypted, loadKey } = require("../services/secretBox");

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  if (!process.env.MONGODB_URI) throw new Error("MONGODB_URI is not set");
  if (!loadKey()) throw new Error("TOKEN_ENCRYPTION_KEY is missing or invalid (need 32 bytes, base64 or hex)");

  await mongoose.connect(process.env.MONGODB_URI);
  const users = mongoose.connection.collection("users");
  const cursor = users.find({ githubAccessToken: { $type: "string", $nin: [""] } }, { projection: { githubAccessToken: 1 } });

  let scanned = 0;
  let migrated = 0;
  for await (const doc of cursor) {
    scanned += 1;
    if (isEncrypted(doc.githubAccessToken)) continue;
    migrated += 1;
    if (!dryRun) await users.updateOne({ _id: doc._id }, { $set: { githubAccessToken: encrypt(doc.githubAccessToken) } });
  }
  console.log(`${dryRun ? "[dry run] would encrypt" : "encrypted"} ${migrated} of ${scanned} stored tokens`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
