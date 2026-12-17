import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { buildArena } from "../src/arena.mjs";
import { campusProfile, terrainAvailable } from "../src/campus-height.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
import { skyPath, skyStairWalk, SKY_ARRIVAL } from "../src/sports-plan.mjs";
import { apronGeometry } from "../src/arena-apron.mjs";
const base = campusProfile(0, 0), grade = (x, z) => campusProfile(x, z) - base, close = (x, y, eps = 1e-5) => assert(Math.abs(x - y) < eps, x + " != " + y), options = { skip: !terrainAvailable };
for (const lite of [!1, !0])
 test("Arena apron " + (lite ? "lite" : "desktop") + ": closed inlays, grade fit and exact inner slab", options, (t) => {
  const { xyz, groups, faces, rounds } = apronGeometry(grade, lite); assert(faces <= 1e4 && rounds < 13 && groups.every((g) => g.length)); let worst = 0, area = 0, samples = 0, inner = 0;
  const edges = /* @__PURE__ */ new Map(); for (const g of groups) for (let k = 0; k < g.length; k += 3) {
   const [A, B, C] = g.slice(k, k + 3), [a, b, c] = [xyz[A], xyz[B], xyz[C]];
   for (const [u, v] of [[A, B], [B, C], [C, A]]) { const key = Math.min(u, v) * 65536 + Math.max(u, v); edges.set(key, (edges.get(key) ?? 0) + 1); }
   const det = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]); assert(det > 1e-8, "inverted or empty apron face"), area += det * 0.5;
   for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6 - i; j++) {
    const [x, h, z] = [0, 1, 2].map((u) => (a[u] * (6 - i - j) + b[u] * i + c[u] * j) / 6);
    worst = Math.max(worst, Math.abs(h - grade(x, z))), samples++, Math.abs(x) <= 10 && z >= -21 && z <= 32 && (close(h, 0), inner++);
   }
  }
  let expected = 0; for (let i = 0; i < 64; i++) { const [x, z] = skyPath(i, 30.28), [u, v] = skyPath(i + 1, 30.28); expected += (u * z - x * v) * 0.5; }
  close(area, expected); for (const [k, count] of edges)
   if (assert(count === 1 || count === 2, "non-manifold apron"), count === 1) for (const i of [Math.floor(k / 65536), k % 65536]) {
    const [x, , z] = xyz[i]; assert(Math.hypot(x, Math.max(0, Math.abs(z) - 12.5)) >= 30.21, "unexpected interior seam");
   }
  assert(inner > 100), assert(worst < 0.03, "apron error: " + worst), t.diagnostic(faces + " triangles; " + samples + " probes; maximum interpolation error " + worst.toFixed(5) + " units");
 });
function generate(lite = !1) {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(), colliders = [], surfaces = [], arena = buildArena(T, { scene, present, after, highRelief: !0, lite, block(x, z, w, d, yaw = 0, range = {}) {
  colliders.push({ x, z, w, d, yaw, ...range });
 }, support(s) {
  surfaces.push(s);
 } }), field = createSupportField({ ground: grade, surfaces }); return { scene, present, after, arena, colliders, m: createVerticalMover({ field, colliders }) };
}
test("Arena apron: graded entrance, column bases and the roof datum remain independent", options, () => {
 for (const lite of [!1, !0]) {
  const { arena, colliders, m } = generate(lite), p = {}, entry = colliders.filter((b) => b.w === 1.29 && b.d === 1.46), posts = colliders.filter((b) => b.w === 0.81 && b.d === 0.81);
  assert.equal(entry.length, 9), assert.equal(posts.length, 64); for (const b of entry)
   close(b.maxY, 1.06 + grade(8.23, 43.39)), assert(!m.open(b.x, grade(b.x, b.z), b.z));
  for (const b of posts)
   assert(b.minY < grade(b.x, b.z)), close(b.maxY, 20.05);
  assert.equal(arena.userData.arenaApron.base, base), assert(m.place(p, { x: 0, z: 0, id: "ground" })); const steps = skyStairWalk(); for (const route of [steps, [...steps].reverse()]) {
   for (const [x, z] of route.slice(1))
    m.move(p, x - p.x, z - p.z), close(p.x, x), close(p.z, z);
   route === steps ? (close(p.y, 20.53), assert.equal(p.supportId, SKY_ARRIVAL.id)) : (close(p.y, 0), assert.equal(p.supportId, "ground"));
  }
 }
}), test("Arena apron: the east bank clears the underside of the first overhang", options, (t) => {
 const { m, scene, present, after } = generate(), cube = (x, y, z, a, h, b) => new T.Box3(new T.Vector3(x - a, y, z - b), new T.Vector3(x + a, y + h, z + b)), samples = [], idx = [], eyes = [], cells = /* @__PURE__ */ new Map();
 function cell(x, z) { return Math.floor(x) * 512 + Math.floor(z); }
 for (let x = 17.1; x <= 31; x += 0.145) for (let z = -35; z <= 8; z += 0.145) {
  const y = grade(x, z); if (!m.open(x, y, z)) continue; const id = samples.push({ x, y, z }) - 1; idx.push(cube(x, y + 0.41, z, 0.19, 1.39, 0.19)), eyes.push(cube(x, y + 1.02, z, 0.08, 0.78, 0.08));
  const tag = cell(x, z); cells.has(tag) || cells.set(tag, []), cells.get(tag).push(id);
 }
 let tested = 0, touched = 0;
 const near = cube(24, -0.11, -15, 8, 6.1, 24), errors = [], groups = {}, tmp = new T.Matrix4(), matrix = new T.Matrix4(), bounds = new T.Box3(), tri = new T.Triangle(), space = new T.Box3();
 [scene, present, after].forEach((layer) => {
  layer.updateMatrixWorld(!0), layer.traverse((o) => {
   if (!o.isMesh || o.material.transparent || o.material.alphaTest > 0.1) return; const g = o.geometry, src = g.attributes.position, index = g.index; g.boundingBox || g.computeBoundingBox();
   const foliage = g.type === "IcosahedronGeometry" || o.name === "Bayu \xB7 post-monsoon runners"; for (let n = 0; n < (o.isInstancedMesh ? o.count : 1); n++) {
    if (matrix.copy(o.matrixWorld), o.isInstancedMesh && (o.getMatrixAt(n, tmp), matrix.multiply(tmp)), bounds.copy(g.boundingBox).applyMatrix4(matrix), !near.intersectsBox(bounds)) continue;
    const v = (a, i) => a.fromBufferAttribute(src, index ? index.getX(i) : i).applyMatrix4(matrix); for (let i = 0; i < (index?.count ?? src.count); i += 3) {
     if (v(tri.a, i), v(tri.b, i + 1), v(tri.c, i + 2), space.setFromPoints([tri.a, tri.b, tri.c]), tested++, !near.intersectsBox(space)) continue; let hit = -1;
     for (let X = Math.floor(space.min.x - 0.2); X <= Math.floor(space.max.x + 0.2) && hit < 0; X++) for (let Z = Math.floor(space.min.z - 0.2); Z <= Math.floor(space.max.z + 0.2) && hit < 0; Z++) {
      const nearCell = cells.get(cell(X, Z));
      nearCell?.length && (hit = nearCell.find((t2) => (foliage ? eyes : idx)[t2].intersectsBox(space) && (foliage ? eyes : idx)[t2].intersectsTriangle(tri)) ?? -1);
     }
     if (hit < 0) continue; touched++; const name = (o.material.name || o.name) + "/" + g.type + "/" + (layer === after ? "after" : "day");
     groups[name] = (groups[name] || 0) + 1, groups[name] < 4 && errors.push([name, hit, samples[hit], space.min.toArray(), space.max.toArray()]);
    }
   }
  });
 }), assert(samples.length > 24e3), assert(tested > 35e3), assert.equal(touched, 0, JSON.stringify(errors)), t.diagnostic(samples.length + " open samples, " + tested + " candidate triangles, " + touched + " body intersections");
}), test("Arena apron: production grade is added once to all column shoes and the nine entrance stops", options, (t) => {
 const colliders = [], surfaces = [], scene = new T.Group(), present = new T.Group(), after = new T.Group();
 buildArena(T, { scene, present, after, highRelief: !0, lite: !0, block(x, z, w, d, yaw = 0, range = {}) { colliders.push({ x, z, w, d, yaw, ...range }); }, support(s) { surfaces.push(s); } });
 for (const s of surfaces)
  assert.deepEqual(s.gradeAnchor, [0, 0]), s.y += campusProfile(...s.gradeAnchor);
 for (const b of colliders) { assert.deepEqual(b.gradeAnchor, [0, 0]); const y = campusProfile(...b.gradeAnchor); b.minY += y, b.maxY += y; }
 const field = createSupportField({ ground: campusProfile, surfaces }), m = createVerticalMover({ field, colliders }), stops = colliders.filter((b) => b.w === 0.81 && b.d === 0.81 || b.w === 1.29 && b.d === 1.46);
 assert.equal(stops.length, 73); const heights = []; let approaches = 0, negatives = 0; for (const b of stops) {
  const y = campusProfile(b.x, b.z); heights.push(y), assert(b.minY < y && b.maxY > y + 0.8), close(b.maxY, b.w === 0.81 ? base + 20.05 : campusProfile(8.23, 43.39) + 1.06);
  for (const height of [1.18, 1.76]) {
   const p2 = { bodyHeight: height }; assert(!m.open(b.x, y, b.z, height)), assert(!m.place(p2, { x: b.x, z: b.z, id: "ground" })), negatives++;
   for (const [dx, dz] of [[1.16, 0], [-1.16, 0], [0, 1.16], [0, -1.16]])
    m.place(p2, { x: b.x + dx, z: b.z + dz, id: "ground" }) && (m.move(p2, -dx, -dz), assert(Math.hypot(p2.x - b.x, p2.z - b.z) > 0.7), assert.equal(p2.supportId, "ground"), approaches++);
  }
 }
 assert(approaches > 460); const p = {};
 assert(m.place(p, SKY_ARRIVAL)), close(p.y, base + 20.53), t.diagnostic(negatives + " centre attempts denied; " + approaches + " cardinal replays; grade range " + Math.min(...heights).toFixed(3) + " to " + Math.max(...heights).toFixed(3));
});
