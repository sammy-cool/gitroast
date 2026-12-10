/**
 * Encryption at rest for third-party secrets we must keep (the user's GitHub OAuth token).
 * AES-256-GCM, random 96-bit IV per value, authenticated: tampering makes decryption fail closed.
 *
 *   TOKEN_ENCRYPTION_KEY = 32 random bytes, base64 or 64-char hex
 *   node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
 *
 * Without a valid key nothing is ever stored in plaintext: encrypt() returns null and the app simply
 * loses private-repository analysis until the key is configured.
 */
const crypto = require("crypto");

const PREFIX = "enc:v1:";

function loadKey(env = process.env) {
  const raw = (env.TOKEN_ENCRYPTION_KEY || "").trim();
  if (!raw) return null;
  if (/^[0-9a-fA-F]{64}$/.test(raw)) return Buffer.from(raw, "hex");
  try {
    const buf = Buffer.from(raw, "base64");
    return buf.length === 32 ? buf : null;
  } catch {
    return null;
  }
}

const isEncrypted = (value) => typeof value === "string" && value.startsWith(PREFIX);

/** Returns the ciphertext string, or null when no valid key is configured (never plaintext). */
function encrypt(plain, key = loadKey()) {
  if (plain === null || plain === undefined || plain === "") return null;
  if (!key) return null;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const ct = Buffer.concat([cipher.update(String(plain), "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${PREFIX}${iv.toString("base64url")}.${tag.toString("base64url")}.${ct.toString("base64url")}`;
}

/**
 * Plaintext for a stored value. Legacy plaintext rows (before encryption existed) pass through unchanged
 * so existing users keep working until the migration script or their next login re-encrypts them.
 * Returns null if the value is encrypted but cannot be decrypted (wrong key / tampered).
 */
function decrypt(stored, key = loadKey()) {
  if (stored === null || stored === undefined || stored === "") return null;
  if (!isEncrypted(stored)) return stored;
  if (!key) return null;
  try {
    const [iv, tag, ct] = stored.slice(PREFIX.length).split(".");
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(iv, "base64url"));
    decipher.setAuthTag(Buffer.from(tag, "base64url"));
    return Buffer.concat([decipher.update(Buffer.from(ct, "base64url")), decipher.final()]).toString("utf8");
  } catch {
    return null;
  }
}

module.exports = { PREFIX, loadKey, isEncrypted, encrypt, decrypt };
