import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { installCampusLibrary, LIBRARY_ANCHOR } from "../src/campus-library.mjs";
import { LIBRARY_DECK, libraryTreads } from "../src/library-entry-grade.mjs";
import { campusGroundHeight, campusProfile } from "../src/campus-height.mjs";
import { createRoadIndex } from "../src/campus-packs/campus-road-math.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
const [x, z] = LIBRARY_ANCHOR;
function fixture(lite) {
 const colliders = [], surfaces = []; return installCampusLibrary(T, {
  lite, scene: new T.Group(), highRelief: !0,
  block(x2, z2, w, d, yaw, range = {}) {
   const datum = campusProfile(...range.gradeAnchor ?? [x2, z2]); colliders.push({ x: x2, z: z2, w, d, yaw, minY: (range.minY ?? -1 / 0) + datum, maxY: (range.maxY ?? 1 / 0) + datum });
  }, support: (s) => surfaces.push({ ...s, y: s.y + campusProfile(...s.gradeAnchor) })
 }), createVerticalMover({ field: createSupportField({ ground: campusGroundHeight, surfaces }), colliders });
}
const treads = libraryTreads(), ids = ["ground", ...treads.map((s) => s.id), "library-level-g"];
assert.equal(treads.length, 15), assert.equal(treads.filter((t) => t.landing).length, 1), assert.ok(treads[7].d > 2 * treads[6].d && treads[0].w > treads.at(-1).w);
function replay(m, p, tx, tz) {
 const dx = tx - p.x, dz = tz - p.z, n = Math.ceil(Math.hypot(dx, dz) / 0.052), path = [p.supportId], start = { ...p }; for (let i = 1; i <= n; i++) {
  const last = p.y;
  m.move(p, dx / n, dz / n), assert.ok(Math.abs(p.y - last) < 0.2, "Unexpected height discontinuity"), assert.ok(Math.hypot(p.x - start.x - dx * i / n, p.z - start.z - dz * i / n) < 1e-3, "Unexpected obstruction at " + [p.x, p.z, p.y, p.supportId]), path.at(-1) !== p.supportId && path.push(p.supportId);
 }
 return path;
}
test("Library climbs two flights of eight risers and returns to ground at the same location in both geometry tiers", () => {
 for (const lite of [!1, !0]) for (const off of [-0.6, 0, 0.6]) {
  const m = fixture(lite), p = {}; assert.ok(m.place(p, { x: x + 22.013, z: z + off, id: "ground" })); const origin = { ...p };
  assert.deepEqual(replay(m, p, x + 12, z + off), ids), assert.ok(Math.abs(p.y - campusProfile(x, z) - LIBRARY_DECK) < 1e-5), assert.deepEqual(replay(m, p, x + 22.013, z + off), [...ids].reverse()), assert.ok(Math.hypot(p.x - origin.x, p.z - origin.z, p.y - origin.y) < 1e-3);
 }
}), test("Planters and plinth stop side-entry under the landing", () => {
 const m = fixture(!1), p = {}; assert.ok(m.place(p, { x: x + 18.7, z: z + 9, id: "ground" })); for (let i = 0; i < 35; i++) m.move(p, 0, -0.11);
 assert.equal(p.supportId, "ground"), assert.ok(p.z > z + 8.1);
}), test("South walkway follows the road mesh around the toes of the terraced planters", () => {
 const path = createRoadIndex().byId.get("library-south"); for (const off of [-0.45, 0, 0.45]) {
  const seq = Array.from({ length: 250 }, (_, i) => path.at(path.length * i / 249, off)); for (const way of [seq, [...seq].reverse()]) {
   const m = fixture(!1), p = {}; assert.ok(m.place(p, { x: way[0][0], z: way[0][1], id: "ground" })); for (const pt of way.slice(1))
    assert.deepEqual(replay(m, p, ...pt), ["ground"]);
  }
 }
});
