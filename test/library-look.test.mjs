import { test } from "node:test";
import assert from "node:assert/strict";
import { libraryMorningWeight, librarySun, libraryRainPools, rainFitsForecourt } from "../src/library-look.mjs";
test("Library morning is an east light that tapers out before other campus sites", () => {
 assert.equal(libraryMorningWeight(-37.22, -72.08), 1), assert.equal(libraryMorningWeight(-21, -23), 0), assert.equal(libraryMorningWeight(-113, 10), 0), assert.ok(librarySun.x > 0 && Math.atan2(librarySun.y, Math.hypot(librarySun.x, librarySun.z)) < 0.3);
 const samples = Array.from({ length: 41 }, (_, i) => libraryMorningWeight(-37.72 + i, -72.08));
 for (let i = 1; i < samples.length; i++) assert.ok(samples[i] <= samples[i - 1] && samples[i - 1] - samples[i] < 0.09);
}), test("Rain patches stay on the horizontal lower forecourt, off all stair treads", () => {
 assert.equal(libraryRainPools.length, 2), assert.ok(libraryRainPools.every(rainFitsForecourt)); for (const { above } of libraryRainPools) assert.ok(above > 0.047 && above < 0.075);
});
