import test from "node:test";
import assert from "node:assert/strict";
import { map } from "../src/world.mjs";
import { POOL_ORIGIN, DECK_SIZE } from "../src/campus-packs/club-pool.mjs";
import { campusProfile, campusSiteHeight } from "../src/campus-height.mjs";
test("V7 pool deck and west seam stay level from Sports Complex to Club House", () => {
 const [x, z] = map(...POOL_ORIGIN), [w, d] = DECK_SIZE, lo = x - w / 2 - 1.2, hi = x + w / 2, n = z - d / 2, s = z + d / 2, y = campusSiteHeight("pool-apron");
 assert.equal(y, campusSiteHeight("sports")), assert.equal(y, campusSiteHeight("clubhouse")); for (let j = 0; j <= 40; j++) for (let i = 0; i <= 40; i++) {
  const X = lo + (hi - lo) * i / 40, Z = n + (s - n) * j / 40; assert.ok(Math.abs(campusProfile(X, Z) - y) < 1e-6, "deck apron pitched at " + X + "," + Z);
 }
});
