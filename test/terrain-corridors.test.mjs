import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { buildWorld, map } from "../src/world.mjs";
import { installCampusInfill } from "../src/campus-packs/campus-infill.mjs";
import { campusProfile, campusGroundHeight, worldV7 } from "../src/campus-height.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
function build(lite) {
 const scene = new T.Group(), group = () => new T.Group(), colliders = [], cube = new T.BoxGeometry(), plane = new T.PlaneGeometry(), mat = (name, color) => new T.MeshBasicMaterial({ name, color }), api = {
  scene, lite, highRelief: !0, present: group(), after: group(), mat, canvasMat: mat, rng: () => 0.45, block: (x, z, w, d, yaw = 0) => colliders.push({ x, z, w, d, yaw }),
  box(x, y, z, w, h, d, m, r = 0) { const o = new T.Mesh(cube, m); return o.position.set(x, y, z), o.scale.set(w, h, d), o.rotation.y = r, scene.add(o), o; },
  flat(x, z, w, d, m, y = 0) { const o = new T.Mesh(plane, m); return o.position.set(x, y, z), o.scale.set(w, d, 1), o.rotation.x = -Math.PI / 2, scene.add(o), o; },
  sign(text, x, y, z, w, h, opts = {}) { const o = new T.Mesh(plane, mat("sign", "#333333")); return o.position.set(x, y, z), o.scale.set(w, h, 1), o.rotation.y = opts.yaw || 0, scene.add(o), o; }
 }; buildWorld(T, api), installCampusInfill(T, api, { map, lite, dem: !0 }); for (const o of scene.children.slice()) o.material?.name === "laterite" && o.removeFromParent();
 gradeLegacyScene(T, { roots: [scene], grade: campusProfile, lite, makeGround: !1 }), scene.updateMatrixWorld(!0);
 const mover = createVerticalMover({ field: createSupportField({ ground: campusGroundHeight }), colliders, world: worldV7 }); return { scene, mover };
}
function probe(scene, cx, cz) {
 const local = new T.Box3().setFromCenterAndSize(new T.Vector3(cx, 5, cz), new T.Vector3(21, 28, 21)), m = new T.Matrix4(), box = new T.Box3(), cells = /* @__PURE__ */ new Map(), key = (x, z) => Math.floor(x) * 2048 + Math.floor(z), v = () => new T.Vector3(), ray = new T.Ray(v(), new T.Vector3(0, -1, 0)), hit = v();
 return scene.traverseVisible((o) => {
  if (!o.isMesh) return; const g = o.geometry, pos = g.attributes.position, idx = g.index; g.boundingBox || g.computeBoundingBox(); for (let i = 0; i < (o.isInstancedMesh ? o.count : 1); i++) {
   if (o.isInstancedMesh ? (o.getMatrixAt(i, m), m.premultiply(o.matrixWorld)) : m.copy(o.matrixWorld), !box.copy(g.boundingBox).applyMatrix4(m).intersectsBox(local)) continue;
   const point = (j) => v().fromBufferAttribute(pos, idx ? idx.getX(j) : j).applyMatrix4(m); for (let j = 0; j < (idx?.count ?? pos.count); j += 3) {
    const a = point(j), b = point(j + 1), c = point(j + 2); if (box.setFromPoints([a, b, c]), !box.intersectsBox(local)) continue; const tri = { a, b, c, name: o.name || o.material.name };
    for (let x = Math.floor(box.min.x); x <= Math.floor(box.max.x); x++) for (let z = Math.floor(box.min.z); z <= Math.floor(box.max.z); z++) {
     const k = key(x, z); cells.has(k) || cells.set(k, []), cells.get(k).push(tri);
    }
   }
  }
 }), (p) => {
  let deck = -1 / 0, over = 1 / 0, obstacle = ""; ray.origin.set(p.x, p.y + 6, p.z); for (const { a, b, c, name } of cells.get(key(p.x, p.z)) ?? []) {
   if (!ray.intersectTriangle(a, b, c, !1, hit)) continue; const gap = hit.y - p.y; gap <= 0.12 ? deck = Math.max(deck, gap) : gap < over && (over = gap, obstacle = name);
  }
  return assert.ok(over > 1.76, "standing column: " + [p.x, p.y, p.z, obstacle, over]), assert.ok(Math.abs(deck) < 0.06, "detached floor: " + [p.x, p.y, p.z, deck]), { deck, over };
 };
}
for (const lite of [!0, !1]) {
 const { mover, scene } = build(lite); test("Fern House: graded passage in both directions, seven aisles and intact planter barriers; lite=" + lite, (t) => {
  const [x, z] = map(1054.16, 317.1), c = Math.cos(0.771), s = Math.sin(0.771), uv = (u, v) => [x + u * c + v * s, z - u * s + v * c], probeAt = probe(scene, x, z);
  let samples = 0, max = 0, min = 1 / 0; for (const side of [-1, 1]) for (const u of [-8, 0, 8]) { const [x2, z2] = uv(u, side * 1.74); assert(!mover.place({}, { x: x2, z: z2 })); }
  for (const sign of [1, -1]) for (const v of [-0.87, -0.57, -0.31, 0, 0.31, 0.57, 0.87]) {
   const p = {}, at = (i) => uv(sign * (-9.26 + 18.52 * i / 480), v), [x2, z2] = at(0); assert(mover.place(p, { x: x2, z: z2, id: "ground" })); for (let i = 0; i <= 480; i++) {
    const [a, b] = at(i); mover.move(p, a - p.x, b - p.z), assert.ok(Math.hypot(a - p.x, b - p.z) < 1e-6 && p.supportId === "ground"); const { deck, over } = probeAt(p);
    assert.ok(over < 4.8 && over > 2.1, "lost or obstructed canopy " + over), max = Math.max(max, Math.abs(deck)), min = Math.min(min, over), samples++;
   }
  }
  t.diagnostic(JSON.stringify({ samples, maxFootGap: max, minOverhead: min }));
 }), test("DK A: end of the south approach and four hillside edges, with a closed room; lite=" + lite, (t) => {
  const [x, z] = map(477, 510), probeAt = probe(scene, x, z); assert(!mover.place({}, { x, z }), "shell must remain closed"); let samples = 0, max = 0;
  function check(p) { max = Math.max(max, Math.abs(probeAt(p).deck)), samples++; }
  for (const dx of [-0.31, 0, 0.31]) {
   const p = {}, path = [[x + dx, -30.41], [x + dx, -30.6], [x + dx, -31.15], [x + dx, -30.6], [x + dx, -30.41]]; assert(mover.place(p, { x: path[0][0], z: path[0][1] })); for (const [a, b] of path)
    mover.move(p, a - p.x, b - p.z), assert.ok(Math.hypot(a - p.x, b - p.z) < 1e-6), check(p);
  }
  for (const side of [-1, 1]) for (const d of [0.36, 0.55, 0.75, 1, 1.18]) for (let i = -64; i <= 64; i++)
   for (const [u, v] of [[x + 7 * i / 64, z + side * (7.5 + d)], [x + side * (7 + d), z + 7.5 * i / 64]]) { const p = {}; assert(mover.place(p, { x: u, z: v, id: "ground" })), check(p); }
  t.diagnostic(JSON.stringify({ samples, maxFootGap: max }));
 });
}
