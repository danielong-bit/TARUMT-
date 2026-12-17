import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { buildWorld, map } from "../src/world.mjs";
import { campusProfile as grade } from "../src/campus-height.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
const runs = [[[365, 700], [272, 701]], [[252, 570], [332, 570]], [[337, 573], [337, 641]]];
for (const lite of [!0, !1]) test("West canopies: all 21 posts meet the graded roofs and keep the walking line clear, lite=" + lite, (t) => {
 const scene = new T.Group(), covered = new T.Group(), colliders = [], mat = (name) => new T.MeshBasicMaterial({ name, side: T.DoubleSide }), unit = new T.BoxGeometry(), plane = new T.PlaneGeometry(), api = {
  scene, present: new T.Group(), after: new T.Group(), highRelief: !0, lite, mat, canvasMat: mat, rng: () => 0.47,
  box(x, y, z, w, h, d, m, r = 0) { const o = new T.Mesh(unit, m); return o.position.set(x, y, z), o.scale.set(w, h, d), o.rotation.y = r, scene.add(o), o; },
  flat(x, z, w, d, m, y = 0) { const o = new T.Mesh(plane, m); return o.position.set(x, y, z), o.scale.set(w, d, 1), o.rotation.x = -Math.PI / 2, scene.add(o), o; }, sign() { }, terrainCut() { },
  support() { }, block: (x, z, w, d) => colliders.push({ x, z, w, d })
 }; buildWorld(T, api); const roofs = [], ceilings = [], posts = []; for (const m of scene.children.slice())
  if (!(m.geometry !== unit || m.position.x < -164 || m.position.x > -115 || m.position.z < -23 || m.position.z > 29)) {
   if (m.scale.x === 3.85 && m.scale.y === 0.18) roofs.push(m);
   else if (m.scale.x >= 3.55 && m.scale.x <= 3.65 && m.scale.y === 0.11) ceilings.push(m);
   else if (m.scale.x === 0.23 && m.scale.z === 0.23 && m.scale.y > 2) posts.push(m);
   else continue; covered.add(m);
  }
 gradeLegacyScene(T, { roots: [covered], grade, lite, makeGround: !1 }), covered.updateMatrixWorld(!0); const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, 1, 0), 0, 6);
 function under(meshes, x, z) { return ray.ray.origin.set(x, grade(x, z), z), ray.intersectObjects(meshes, !1)[0]?.point.y; }
 let count = 0, gaps = 0, daylight = 0, pokes = 0, clearance = 1 / 0, casts = 0, holes = 0, corners = 0; for (const [a, b] of runs) {
  const [x, z] = map(...a), [u, v] = map(...b), l = Math.hypot(u - x, v - z), dx = (u - x) / l, dz = (v - z) / l; for (let s = 0; s <= l; s += 4.1) {
   const px = x + dx * s + dz * 1.67, pz = z + dz * s - dx * 1.67, here = (o) => Math.hypot(o.x - px, o.z - pz) < 1e-6;
   assert(colliders.some((o) => here(o) && o.w === 0.26 && o.d === 0.26), "lost original post blocker"); const m = posts.find((o) => here(o.position)); assert(m, "lost post at " + [px, pz]), count++;
   const top = m.position.y + 0.5 * m.scale.y, base = top - m.scale.y; assert(base <= grade(px, pz) + 1e-6);
   const y = under(ceilings, px + 0.02 * dx, pz + 0.02 * dz), r = under(roofs, px + 0.02 * dx, pz + 0.02 * dz);
   assert(Number.isFinite(y + r), "uncovered " + [px, pz]), top < y && (gaps++, daylight = Math.max(daylight, y - top)), top > r + 0.18 && pokes++;
   for (const i of [-0.114, 0.114]) for (const j of [-0.114, 0.114]) {
    const bottom = under(ceilings, px + i, pz + j), skin = under(roofs, px + i, pz + j); bottom <= top && top < skin + 0.18 || corners++;
   }
  }
  for (let i = 0.5, n = Math.ceil(l / 0.122); i < n; i++) for (const d of [-1.27, 0, 1.27]) {
   const px = x + (u - x) * i / n + dz * d, pz = z + (v - z) * i / n - dx * d, y = under(ceilings, px, pz); if (casts++, !Number.isFinite(y)) { holes++; continue; }
   clearance = Math.min(clearance, y - grade(px, pz));
  }
 }
 t.diagnostic(JSON.stringify({ count, gaps, daylight, pokes, casts, holes, clearance, corners })), assert.equal(corners, 0, "a post is unsupported at the corner or protrudes above the roof");
 for (const [x, z] of [[-122.2, 24.88], [-133.75, -17.45]]) {
  const y = roofs.map((m) => under([m], x, z)).filter(Number.isFinite); assert.equal(y.length, 2, "roof joint missing at " + [x, z]); const separation = Math.abs(y[0] - y[1]);
  assert(separation > 6e-3 && separation < 0.17, "bad roof join " + separation);
 }
 assert.deepEqual({ count, gaps, pokes, holes }, { count: 21, gaps: 0, pokes: 0, holes: 0 }), assert(clearance > 2.48);
});
