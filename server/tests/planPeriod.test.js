const { describe, it } = require("node:test");
const assert = require("node:assert/strict");
const { PERIOD_DAYS, isProActive, isLapsed, applyPurchase } = require("../services/planPeriod");

const DAY = 24 * 60 * 60 * 1000;
const now = new Date("2026-10-28T12:00:00Z");
const days = (n) => new Date(now.getTime() + n * DAY);

describe("30-day Pro pass", () => {
  it("a first purchase grants exactly one period and starts a fresh quota cycle", () => {
    const user = { isPro: false, proPlan: "none", proExpiresAt: null, proSince: null };
    applyPurchase(user, "roaster", now);
    assert.equal(user.isPro, true);
    assert.equal(user.proPlan, "roaster");
    assert.equal(user.proSince.getTime(), now.getTime());
    assert.equal(user.proExpiresAt.getTime(), now.getTime() + PERIOD_DAYS * DAY);
  });

  it("renewing while active stacks on the remaining time and keeps the cycle start", () => {
    const since = new Date("2026-10-18T10:00:00Z");
    const user = { isPro: true, proPlan: "roaster", proExpiresAt: days(10), proSince: since };
    applyPurchase(user, "roaster", now);
    assert.equal(user.proExpiresAt.getTime(), days(10).getTime() + PERIOD_DAYS * DAY, "10 days left + 30 more");
    assert.equal(user.proSince.getTime(), since.getTime(), "renewal does not reset the quota cycle");
  });

  it("buying after a lapse starts a new pass from today", () => {
    const user = { isPro: false, proPlan: "none", proExpiresAt: days(-5), proSince: new Date("2026-08-01T00:00:00Z") };
    applyPurchase(user, "historian", now);
    assert.equal(user.proExpiresAt.getTime(), now.getTime() + PERIOD_DAYS * DAY);
    assert.equal(user.proSince.getTime(), now.getTime());
    assert.equal(user.proPlan, "historian");
  });

  it("upgrades to a higher tier, and never downgrades a running higher tier", () => {
    const up = { isPro: true, proPlan: "roaster", proExpiresAt: days(5), proSince: now };
    applyPurchase(up, "historian", now);
    assert.equal(up.proPlan, "historian");

    const keep = { isPro: true, proPlan: "historian", proExpiresAt: days(5), proSince: now };
    applyPurchase(keep, "roaster", now);
    assert.equal(keep.proPlan, "historian", "a running Historian pass is not replaced by a Roaster purchase");
    assert.equal(keep.proExpiresAt.getTime(), days(5).getTime() + PERIOD_DAYS * DAY, "but the time is still added");
  });

  it("knows when a pass is active, lapsed, or grandfathered", () => {
    assert.equal(isProActive({ isPro: true, proExpiresAt: days(1) }, now), true);
    assert.equal(isProActive({ isPro: true, proExpiresAt: days(-1) }, now), false);
    assert.equal(isProActive({ isPro: true, proExpiresAt: now }, now), false, "ends at the boundary");
    assert.equal(isProActive({ isPro: false, proExpiresAt: days(10) }, now), false);
    assert.equal(isProActive({ isPro: true, proExpiresAt: null }, now), true, "legacy customers stay active");
    assert.equal(isLapsed({ isPro: true, proExpiresAt: days(-1) }, now), true);
    assert.equal(isLapsed({ isPro: true, proExpiresAt: null }, now), false, "grandfathered accounts never lapse");
    assert.equal(isLapsed({ isPro: false, proExpiresAt: days(-1) }, now), false);
    assert.equal(isLapsed(null, now), false);
  });

  it("a grandfathered account that buys gets a real end date", () => {
    const user = { isPro: true, proPlan: "roaster", proExpiresAt: null, proSince: new Date("2026-01-01T00:00:00Z") };
    applyPurchase(user, "roaster", now);
    assert.equal(user.proExpiresAt.getTime(), now.getTime() + PERIOD_DAYS * DAY);
  });
});
