import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { installCampusInfill } from "../src/campus-packs/campus-infill.mjs";
import { RIDGES, ridgeSlices } from "../src/campus-packs/campus-ridges.mjs";
import { routes } from "../src/campus-packs/infill-routes.mjs";
import { HOUSING } from "../src/campus-packs/infill-surround.mjs";
import { openAt, moveOnGrid } from "../src/motion.mjs";
const map = (x, y) => [(x - 725) * 0.34, (y - 625) * 0.34];
function build(lite) {
 const colliders = [], labels = [], scene = new T.Group(); return { ...installCampusInfill(T, { lite, scene, box() {
 }, sign: (label) => labels.push(label), mat: (name, color) => new T.MeshStandardMaterial({ name, color }), block: (x, z, w, d, yaw = 0) => colliders.push({ x, z, w, d, yaw }) }, { map }), colliders, labels, scene };
}
test("east pack: low/high have identical geometry blockers and named coverages", () => {
 const a = build(!0), b = build(!1);
 assert.deepEqual(a.zones, b.zones), assert.deepEqual(a.colliders, b.colliders), assert.equal(a.zones.length, new Set(a.zones.map((z) => z.id)).size), assert.equal(a.zones.filter((z) => z.status === "photo-interior").length, 3), assert.ok(b.stats.count > a.stats.count && a.stats.count > 1e3);
 for (const m of b.scene.children) m.isInstancedMesh && (assert.ok(m.instanceMatrix.array.every(Number.isFinite)), assert.ok(m.instanceColor.array.every(Number.isFinite)));
 assert.equal(HOUSING.length, 10); for (const p of HOUSING) assert.equal(openAt(...map(...p), a.colliders), !1);
}), test("east pack: each route walks through an opening and returns; negative checks hit solid furniture and walls", () => {
 const { zones, colliders } = build(!0); for (const { id, points, zoneID, negative } of routes) {
  assert.ok(zones.some((z) => z.id === zoneID), id + " zone missing"), assert.ok(negative.every((p) => !openAt(...p, colliders)), id + " has missing solid"), assert.ok(openAt(...points[0], colliders), id + " start is blocked");
  const player = { x: points[0][0], z: points[0][1] }, trip = points.concat(points.slice(0, -1).reverse()); for (let i = 1; i < trip.length; i++) {
   const start = trip[i - 1], end = trip[i], dx = end[0] - start[0], dz = end[1] - start[1], n = Math.ceil(Math.hypot(dx, dz) / 0.08); for (let j = 1; j <= n; j++)
    moveOnGrid(player, dx / n, dz / n, colliders), assert.ok(Math.hypot(player.x - (start[0] + j * dx / n), player.z - (start[1] + j * dz / n)) < 1e-3, id + " deviated at " + [player.x, player.z]);
  }
 }
}), test("ridge collider slices cover visible ellipsoid silhouettes but preserve the central ring", () => {
 for (const h of RIDGES) {
  const boxes = ridgeSlices(h, map).map(([x, z, w, d]) => ({ x, z, w, d })); for (let j = 0; j < 360; j++) {
   const k = j * Math.PI / 180, p = map(h[0] + h[2] * Math.cos(k), h[1] + h[3] * Math.sin(k)); assert.equal(openAt(...p, boxes), !1, h.join(",") + " uncovered at " + j);
  }
  for (const p of [[728, 465], [1156, 214], [1282, 244], [1298, 384], [1341, 521], [1310, 647], [1253, 720], [1200, 777], [1100, 805], [1384, 371], [1729, 431]])
   assert.ok(openAt(...map(...p), boxes), "covered campus ring at " + p);
 }
}), test("opaque glass and actual fern leaflets use finite texture and mesh buffers", () => {
 for (const lite of [!0, !1]) {
  const { scene, stats } = build(lite); let triangleCount = 0;
  const fern = scene.children.find((v) => v.name === "Campus / infill fern"), glass = scene.children.find((v) => v.name === "Campus / infill glass");
  assert.ok(fern.count >= 40 && fern.geometry.index.count >= 390), assert.equal(glass.material.transparent, !1), assert.ok(glass.material.map.image.data.length === 20480 * 4), assert.equal(glass.material.map.image.data.some((x, i) => i % 4 === 3 && x !== 255), !1);
  for (const mesh of scene.children.filter((x) => x.isInstancedMesh)) {
   const g = mesh.geometry, vertex = g.getAttribute("position"), index = g.index; for (const a of Object.values(g.attributes)) assert.ok(a.array.every(Number.isFinite), mesh.name);
   assert.ok(!index || index.array.every((v2) => v2 < vertex.count), mesh.name + " invalid index");
   const cap = index?.count ?? vertex.count, u = new T.Vector3(), v = new T.Vector3(), w = new T.Vector3(); for (let j = 0; j < cap; j += 3)
    u.fromBufferAttribute(vertex, index?.getX(j) ?? j), v.fromBufferAttribute(vertex, index?.getX(j + 1) ?? j + 1), w.fromBufferAttribute(vertex, index?.getX(j + 2) ?? j + 2), assert.ok(v.sub(u).cross(w.sub(u)).lengthSq() > 1e-19, mesh.name + " degenerate triangle " + j / 3);
   triangleCount += cap * mesh.count / 3;
  }
  assert.ok(stats.labels <= 75 && stats.count < 9300), assert.ok(triangleCount < (lite ? 116e3 : 151e3), "triangle budget " + triangleCount);
 }
});
