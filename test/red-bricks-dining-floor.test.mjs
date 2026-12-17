import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { installTeachingCourts } from "../src/teaching-courts/index.mjs";
import { campusProfile as grade, campusGroundHeight, worldV7 } from "../src/campus-height.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
import { createVerticalMover, createSupportField } from "../src/vertical-motion.mjs";
import { guideArrivals } from "../src/guide-travel.mjs";
for (const lite of [!1, !0]) test("Red Bricks \xB7 north\u2013south dining slab meets actual support, Lite=" + lite, (t) => {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(), colliders = [], surfaces = []; installTeachingCourts(T, {
  scene, present, after, lite, highRelief: !0, block: (x, z, w, d, yaw = 0, extra = {}) => colliders.push({ x, z, w, d, yaw, ...extra }),
  support: (s) => surfaces.push({ ...s, y: s.y + grade(...s.gradeAnchor) })
 }), gradeLegacyScene(T, { roots: [scene, present, after], grade, makeGround: !1, lite }), scene.updateMatrixWorld(!0);
 const slab = scene.children.find((o) => o.name === "The Red Bricks \xB7 Block G / tile"); assert(slab, "rendered dining floor");
 const field = createSupportField({ ground: campusGroundHeight, surfaces }), mover = createVerticalMover({ field, colliders, world: worldV7 }), ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 0.27), arrival = guideArrivals().find((x) => x.key === "red-bricks");
 assert(mover.place({}, { ...arrival, id: arrival.supportId }), "old map arrival still works"), assert(!field.at(arrival.x, arrival.z).some((q) => q.id === "red-bricks-dining"), "no slab beyond its original footprint");
 let casts = 0, steps = 0, maxGap = 0; for (const x of [-186.55, -186.281, -186.01])
  for (const dir of [-1, 1]) {
   const start = dir > 0 ? -19.44 : 6.51, end = dir > 0 ? 6.51 : -19.44, p = {}; assert(mover.place(p, { x, z: start, id: "ground" }));
   for (let i = 1; i <= Math.ceil(Math.abs(end - start) / 0.05); i++) {
    const n = Math.ceil(Math.abs(end - start) / 0.05), z = start + (end - start) * i / n, y0 = p.y;
    if (mover.move(p, 0, z - p.z), steps++, assert(Math.abs(p.z - z) < 1e-5, "aisle obstructed at " + [x, z]), assert(Math.abs(p.y - y0) < 0.18, "abrupt step at " + [x, z]), z < -18.94 || z > 6.02) continue;
    assert.equal(p.supportId, "red-bricks-dining", "feet fell through the dining slab"), ray.ray.origin.set(x, p.y + 0.13, z); const hit = ray.intersectObject(slab, !1)[0];
    if (!hit) throw Error("No rendered slab at " + [x, z]); const gap = Math.abs(hit.point.y - p.y); maxGap = Math.max(maxGap, gap), casts++, assert(gap < 8e-3, "floor mismatch: " + [x, z, gap]);
   }
   assert.equal(p.supportId, "ground", "exit left a dangling raised support");
  }
 t.diagnostic(JSON.stringify({ steps, casts, maxGap }));
});
