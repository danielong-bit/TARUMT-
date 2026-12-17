import test from "node:test";
import assert from "node:assert/strict";
import { validateWalkPath, compactCoverage, resolveCampusZone } from "../src/campus-pack-proof.mjs";
test("entrance check catches interior collisions even when both endpoints are outside them", () => {
 const open = (x, z) => z >= -1 && z <= 2 && !(x > 2 && x < 3 && z < 0.45), p = validateWalkPath(open, [[0, 0], [4, 0]]); assert.equal(p.ok, !1), assert(p.blocked[0] > 2 && p.blocked[0] < 2.13);
 const q = validateWalkPath(open, [[0, 0], [0, 1], [4, 1], [4, 0]], 0.12); assert(q.ok && q.samples > 50), assert.equal(q.metres, 6), assert.throws(() => validateWalkPath(open, [[0, 2], [0, NaN]]));
}), test("unknown areas and unphotographed envelopes cannot count as verified interior", () => {
 assert.deepEqual(compactCoverage([{ status: "photo-interior" }, { status: "map-only" }, { status: "photo-exterior" }, {}]), { groundFloor: 1, publicExterior: 1, approximate: 1, unverified: 1 });
}), test("entering a verified interior resolves the tighter area over the general campus exterior", () => {
 const a = { id: "general", bounds: [0, 0, 10, 10] }, b = { id: "study", bounds: [3, 3, 5, 5] };
 assert.equal(resolveCampusZone([a, b], 4, 4), b), assert.equal(resolveCampusZone([b, a], 2, 2), a), assert.equal(resolveCampusZone([a, b], 11, 11), null);
});
