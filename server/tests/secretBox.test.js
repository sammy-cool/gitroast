const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("crypto");
const box = require("../services/secretBox");

const KEY = crypto.randomBytes(32);

// Flip one bit of one DECODED byte in segment 0 (iv), 1 (auth tag) or 2 (ciphertext), then re-encode.
// (Changing base64 characters is unreliable: the last character of a segment carries ignored bits.)
function tamper(stored, segment, byteIndex = 0) {
  const segs = stored.slice(box.PREFIX.length).split(".").map((x) => Buffer.from(x, "base64url"));
  segs[segment][byteIndex % segs[segment].length] ^= 0x01;
  return box.PREFIX + segs.map((b) => b.toString("base64url")).join(".");
}

describe("secretBox (encryption at rest for GitHub tokens)", () => {
  it("round-trips and never stores plaintext", () => {
    const token = "gho_exampleTokenValue1234567890";
    const stored = box.encrypt(token, KEY);
    assert.ok(box.isEncrypted(stored));
    assert.ok(!stored.includes(token), "plaintext must not appear in the stored value");
    assert.equal(box.decrypt(stored, KEY), token);
  });

  it("uses a fresh IV every time", () => {
    assert.notEqual(box.encrypt("same", KEY), box.encrypt("same", KEY));
  });

  it("fails closed: wrong key, tampering and truncation return null", () => {
    const stored = box.encrypt("secret", KEY);
    assert.equal(box.decrypt(stored, crypto.randomBytes(32)), null, "wrong key");
    for (const segment of [0, 1, 2]) {
      const bad = tamper(stored, segment);
      assert.notEqual(bad, stored);
      assert.equal(box.decrypt(bad, KEY), null, `tampered ${["iv", "auth tag", "ciphertext"][segment]}`);
    }
    assert.equal(box.decrypt(stored.slice(0, 20), KEY), null, "truncated value");
    assert.equal(box.decrypt(stored, null), null, "encrypted value without a key");
  });

  it("never falls back to plaintext when no key is configured", () => {
    assert.equal(box.encrypt("secret", null), null);
    assert.equal(box.encrypt("", KEY), null);
    assert.equal(box.encrypt(undefined, KEY), null);
  });

  it("passes legacy plaintext rows through so existing users keep working", () => {
    assert.equal(box.decrypt("gho_legacyPlainToken", KEY), "gho_legacyPlainToken");
    assert.equal(box.decrypt(null, KEY), null);
    assert.equal(box.decrypt("", KEY), null);
  });

  it("accepts a 32-byte key as base64 or hex and rejects weak ones", () => {
    assert.equal(box.loadKey({ TOKEN_ENCRYPTION_KEY: KEY.toString("base64") }).equals(KEY), true);
    assert.equal(box.loadKey({ TOKEN_ENCRYPTION_KEY: KEY.toString("hex") }).equals(KEY), true);
    assert.equal(box.loadKey({ TOKEN_ENCRYPTION_KEY: "short" }), null);
    assert.equal(box.loadKey({ TOKEN_ENCRYPTION_KEY: crypto.randomBytes(16).toString("base64") }), null, "16 bytes is too short");
    assert.equal(box.loadKey({}), null);
  });

  it("is not flaky: 500 random round-trips and tamper checks", () => {
    for (let i = 0; i < 500; i++) {
      const stored = box.encrypt(`token-${i}-${crypto.randomBytes(8).toString("hex")}`, KEY);
      assert.ok(box.decrypt(stored, KEY).startsWith(`token-${i}-`));
      assert.equal(box.decrypt(tamper(stored, i % 3, i), KEY), null, `tamper (segment ${i % 3}, byte ${i}) must fail`);
    }
  });
});
