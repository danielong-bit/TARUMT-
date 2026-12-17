import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as T from "three";
import { map } from "../src/world.mjs";
import { radius } from "../src/motion.mjs";
import { POOL_ORIGIN, installClubPool } from "../src/campus-packs/club-pool.mjs";
import { POOL_CANOPY } from "../src/campus-packs/pool-canopy.mjs";
import { campusGroundHeight, campusProfile, campusSiteHeight } from "../src/campus-height.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
const [X, Z] = map(...POOL_ORIGIN), Y = campusSiteHeight("pool-apron"), walks = JSON.parse(readFileSync(new URL("./pool-walks.json", import.meta.url), "utf8")).walks, paths = [...walks, { id: "under-west-strip", points: [[54.06, -101.97], [60, -101.97], [60, -91.65], [63.22, -91.65], [63.22, -101.97]] }], { frames, footX, base, westX, westFeet } = POOL_CANOPY, posts = frames.flatMap((z) => [-1, 1].map((sign) => [sign * footX, z, sign])).concat(westFeet.map((z) => [westX, z, -1]));
function build(lite) {
 const scene = new T.Scene(), colliders = [], { stats } = installClubPool(T, {
  scene, lite, block(x, z, w, d, yaw) { colliders.push({ x, z, w, d, yaw }); }, rng() { throw Error("No shared random numbers in pool build"); }
 }, { map }); gradeLegacyScene(T, { roots: [scene], grade: campusProfile, makeGround: !1, lite }), scene.updateMatrixWorld(!0);
 const mover = createVerticalMover({ field: createSupportField({ ground: campusGroundHeight }), colliders }), cast = new T.Raycaster();
 function top(x, z) { return cast.set(new T.Vector3(X + x, Y + 14, Z + z), new T.Vector3(0, -1, 0)), cast.intersectObjects(scene.children, !1)[0].point.y - Y; }
 return { scene, stats, colliders, mover, top };
}
for (const lite of [!1, !0]) {
 const label = "pool canopy " + (lite ? "Lite" : "Full") + ": ", { scene, stats, colliders, mover, top } = build(lite);
 test(label + "five drawables, closed arch sheets over the UA-facing portion only", () => {
  assert.equal(scene.children.length, 5), assert.equal(stats.basins, 2), assert.ok(stats.solids < (lite ? 260 : 340) && stats.rails < (lite ? 400 : 765));
  for (let i = -30; i <= 30; i++) { const x = i * 0.199, y = top(x, -3.03); assert.ok(y > 3.48 && y < 6.38, "panel seam at x=" + x + ", " + y); }
  assert.ok(top(0, -4) > top(-5, -4) + 1); for (const x of [-4.8, 0, 4.8])
   assert(top(x, -8.3) > 3.5 && top(x, 0.69) > 3.5), assert(top(x, 3.4) < 0.17 && top(x, 8.1) < 0.17);
  assert(top(-10.28, 5.03) < 0.17, "west water stays open to sky"), assert(top(-10.43, -4.28) > 2.72 && top(-10.43, -4.28) < 2.9, "low west roof"), assert(top(11.61, 1.67) < 0.25, "former red pitched shelter must not persist");
 }), test(label + "all 17 post feet match their mesh and stop a crouched or standing body", () => {
  const solids = scene.getObjectByName("Campus / coping and shelter"), matrix = new T.Matrix4(), extent = new T.Vector3(), position = new T.Vector3(), bases = [];
  for (let i = 0; i < solids.count; i++)
   solids.getMatrixAt(i, matrix), matrix.premultiply(solids.matrixWorld), extent.setFromMatrixScale(matrix), position.setFromMatrixPosition(matrix), Math.abs(extent.x - base) < 1e-5 && Math.abs(extent.z - base) < 1e-5 && (assert(Math.abs(position.y - extent.y * 0.5 - Y - 0.074) < 1e-5, "foot to tile seam"), bases.push([position.x, position.z]));
  assert.equal(bases.length, 17), assert.equal(posts.length, 17), assert.equal(colliders.length, 31, "only 17 new square bases"); for (const [dx, dz, side] of posts) {
   const x = X + dx, z = Z + dz; assert(bases.some(([a, b]) => Math.hypot(x - a, z - b) < 1e-5)), assert(colliders.some((q) => Math.hypot(x - q.x, z - q.z) < 1e-5 && q.w === base && q.d === base));
   for (const bodyHeight of [1.14, 1.76]) {
    const p = { bodyHeight }; assert(!mover.place(p, { x, z, id: "ground" })), assert(mover.place(p, { x: x + side * 0.82, z, id: "ground" })), mover.move(p, -side * 1.64, 0);
    const delta = (p.x - x) * side; assert(delta >= base * 0.5 + radius - 1e-5 && delta < base * 0.5 + radius + 0.1);
   }
  }
 }), test(label + "unchanged dry loops and new west underpass clear the real graded mesh in both directions", () => {
  const bodies = []; for (const { id, points } of paths) {
   const p = {}; assert(mover.place(p, { x: points[0][0], z: points[0][1], id: "ground" })); for (const route of [points, points.slice().reverse()]) for (let i = 1; i < route.length; i++) {
    const [x, z] = route[i - 1], [u, v] = route[i], n = Math.ceil(Math.hypot(u - x, v - z) / 0.083); for (let k = 1; k <= n; k++)
     mover.move(p, (u - x) / n, (v - z) / n), assert(Math.hypot(p.x - x - (u - x) * k / n, p.z - z - (v - z) * k / n, p.y - Y) < 1e-5, id + " at " + i), route === points && bodies.push(new T.Box3(new T.Vector3(p.x - 0.235, Y + 0.22, p.z - 0.235), new T.Vector3(p.x + 0.235, Y + 1.87, p.z + 0.235)));
   }
  }
  assert(bodies.length > 1400); const mat = new T.Matrix4(), b = new T.Box3(), t = new T.Triangle(); let ntri = 0; scene.traverse((o) => {
   if (!o.isInstancedMesh) return; const g = o.geometry, v = g.attributes.position, index = g.index; g.boundingBox || g.computeBoundingBox();
   const at = (p, k) => p.fromBufferAttribute(v, index.getX(k)).applyMatrix4(mat); for (let i = 0; i < o.count; i++) {
    o.getMatrixAt(i, mat), mat.premultiply(o.matrixWorld), b.copy(g.boundingBox).applyMatrix4(mat); const near = bodies.filter((a) => a.intersectsBox(b)); for (let j = 0; j < index.count; j += 3) {
     at(t.a, j), at(t.b, j + 1), at(t.c, j + 2), ntri++, assert(t.getArea() > 1e-8); for (const box of near) assert(!box.intersectsTriangle(t), "body clipped " + o.name);
    }
   }
  }), assert(ntri < (lite ? 11600 : 26300));
 });
}
