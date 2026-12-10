const { describe, it, before, after, beforeEach } = require("node:test");
const assert = require("node:assert/strict");
const h = require("./helpers");

describe("30-day Pro pass is enforced (integration)", () => {
  let ctx;
  before(async () => {
    ctx = await h.startTestApp();
  });
  after(async () => {
    await ctx.stop();
  });
  beforeEach(async () => {
    await h.resetDb();
  });

  const day = 24 * 60 * 60 * 1000;
  const me = async (token) => h.createClient(ctx.baseUrl).get("/api/auth/me", token);

  it("a finished pass drops the account back to Free on the next request, and persists it", async () => {
    const { user, token } = await h.createDeveloper({ username: "lapsed", isPro: true, proPlan: "roaster", proSince: new Date(Date.now() - 40 * day) });
    const { User } = h.models();
    await User.updateOne({ _id: user._id }, { $set: { proExpiresAt: new Date(Date.now() - day) } });

    const res = await me(token);
    assert.equal(res.status, 200);
    assert.equal(res.body.user.isPro, false);
    assert.equal(res.body.user.proPlan, "none");
    const stored = await User.findById(user._id);
    assert.equal(stored.isPro, false, "the downgrade is saved, not just displayed");
  });

  it("an active pass keeps Pro and exposes the end date", async () => {
    const { user, token } = await h.createDeveloper({ username: "active", isPro: true, proPlan: "historian", proSince: new Date() });
    const end = new Date(Date.now() + 10 * day);
    const { User } = h.models();
    await User.updateOne({ _id: user._id }, { $set: { proExpiresAt: end } });

    const res = await me(token);
    assert.equal(res.body.user.isPro, true);
    assert.equal(res.body.user.proPlan, "historian");
    assert.equal(new Date(res.body.user.proExpiresAt).getTime(), end.getTime());
  });

  it("accounts that paid before expiry existed stay Pro until a date is backfilled", async () => {
    const { token } = await h.createDeveloper({ username: "legacy", isPro: true, proPlan: "roaster", proSince: new Date(Date.now() - 200 * day) });
    const res = await me(token);
    assert.equal(res.body.user.isPro, true);
    assert.equal(res.body.user.proExpiresAt, null);
  });

  it("the GitHub token never leaves the server and is stored encrypted", async () => {
    const crypto = require("crypto");
    process.env.TOKEN_ENCRYPTION_KEY = crypto.randomBytes(32).toString("base64");
    const { user, token } = await h.createDeveloper({ username: "tokenuser" });
    const { User } = h.models();
    const { encrypt } = require("../../services/secretBox");
    await User.updateOne({ _id: user._id }, { $set: { githubAccessToken: encrypt("gho_secret_value") } });

    const raw = await User.collection.findOne({ _id: user._id });
    assert.ok(raw.githubAccessToken.startsWith("enc:v1:"), "ciphertext in the database");
    assert.ok(!raw.githubAccessToken.includes("gho_secret_value"));
    const doc = await User.findById(user._id);
    assert.equal(doc.githubAccessToken, "gho_secret_value", "the model getter decrypts for server-side GitHub calls");
    assert.ok(!JSON.stringify(doc).includes("gho_secret_value"), "toJSON never serialises the token");
    assert.ok(!JSON.stringify((await me(token)).body).includes("gho_secret_value"), "the API never returns it");

    // disconnect clears it locally even when GitHub is unreachable / not configured in tests
    const out = await h.createClient(ctx.baseUrl).post("/api/auth/github/disconnect", {}, token);
    assert.equal(out.status, 200);
    assert.equal((await User.collection.findOne({ _id: user._id })).githubAccessToken, null);
    delete process.env.TOKEN_ENCRYPTION_KEY;
  });
});
