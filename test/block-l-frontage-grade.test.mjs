import { test } from "node:test";
import assert from "node:assert/strict";
import { campusProfile, campusGroundHeight, campusSiteHeight } from "../src/campus-height.mjs";
import { blockLFrontageGrade, isBlockLWestCurb } from "../src/block-l/frontage-grade.mjs";
import { forecourt, arenaLeg, mainCross, roadApron } from "../src/block-l/placement.mjs";
test("Block L west curb follows a continuous apron-to-road section without a dip at the zebra", () => {
 for (const z of [-12, -4, 0, mainCross[1], 12, 18, 20]) {
  let prev = campusProfile(-40.79, z); assert.ok(Math.abs(prev - roadApron) < 0.012); for (let i = 1; i <= 206; i++) {
   const x = -40.79 + i * 0.05, y = campusProfile(x, z);
   assert.equal(y, campusGroundHeight(x, z)), assert.ok(y >= prev - 1e-3, "road dips at " + [x, z]), assert.ok((y - prev) / 0.05 < 0.25, "sharp change of slope at " + [x, z]), prev = y;
  }
 }
 assert.deepEqual(forecourt[0], arenaLeg[0]), assert.ok(Math.abs(campusProfile(...forecourt[0]) - roadApron) < 1e-8), assert.ok(campusProfile(...mainCross) > roadApron), assert.equal(campusProfile(...arenaLeg.at(-1)), campusSiteHeight("arena"));
}), test("frontage fitting does not regrade the west stairs, Arena or unrelated street segments", () => {
 for (const [x, z] of [[-60.965, 8.11], [-55.77, 22.49], [-49.75, 6.16], [0, 0], [-36.2, -23], [-36.2, 28]]) assert.equal(blockLFrontageGrade(x, z, -0.321, 0.79), -0.321);
 assert.equal(isBlockLWestCurb("gate1-to-library", [-40.9, 5]), !0), assert.equal(isBlockLWestCurb("gate1-to-library", [-31.5, 5]), !1), assert.equal(isBlockLWestCurb("bus-loop", [-40.9, 5]), !1);
});
