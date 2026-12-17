import test from "node:test";
import assert from "node:assert/strict";
import { contourPaths } from "../src/grade-contours.mjs";
test("relief contour aligns with a measured plane, deterministic off-grid saddle, no phantom line in void", () => {
 const basic = { sample: (x, z) => x * 0.5, bounds: [0, 0, 10, 8], step: 3, interval: 2 }, rows = contourPaths(basic); assert.deepEqual(rows.map((r) => r.level), [0, 2, 4]);
 for (const { level, d } of rows) { assert.equal(d.match(/NaN/g), null); for (const q of d.matchAll(/[ML]([0-9.-]+) /g)) assert(Math.abs(Number(q[1]) - level * 2) < 0.02); }
 const cut = contourPaths({ ...basic, sample: (x, z) => x < 5 ? null : x * 0.5 }); assert(!cut.some((x) => x.level === 0 || x.level === 2));
 const saddle = { ...basic, sample: (x, z) => (x - 4) * (z - 5) }; assert.deepEqual(contourPaths(saddle), contourPaths(saddle)), assert.throws(() => contourPaths({ ...saddle, step: 3e-3 }));
});
