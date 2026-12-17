import test from "node:test";
import assert from "node:assert/strict";
import { daySun, duskSun, duskNearRoute, duskAxis } from "../src/campus-dusk.mjs";
test("the rain-dusk light field stays on the Gate 1\u2013Bayu route and dies smoothly before Melati", () => {
 assert.equal(duskNearRoute(...duskAxis.gate), 1), assert.equal(duskNearRoute(...duskAxis.bayu), 1), assert.equal(duskNearRoute(-215, 5), 0), assert.equal(duskNearRoute(240, 5), 0);
 for (let x = 1; x < 120; x += 0.25) { const here = duskNearRoute(x, 10), next = duskNearRoute(x + 0.25, 10); assert(here >= 0 && here <= 1), assert(Math.abs(here - next) < 0.017); }
 assert(duskSun.direction[1] < daySun.direction[1]), assert(duskSun.intensity > 0 && duskSun.intensity < daySun.intensity);
});
