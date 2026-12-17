import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as T from "three";
import { installUaSports } from "../src/ua-sports.mjs";
import { createVerticalMover, createSupportField } from "../src/vertical-motion.mjs";
import { UA_ARRIVAL } from "../src/sports-plan.mjs";
const routes = JSON.parse(readFileSync(new URL("./sports-ground.json", import.meta.url), "utf8")).walks.filter((q) => q.id.startsWith("ua-"));
function build(lite) {
 const scene = new T.Group(), colliders = [], info = installUaSports(T, {
  scene, lite, rng: () => { throw Error("No random-number coupling to other campus zones"); }, block(x, z, w, d, yaw = 0, range = {}) { colliders.push({ x, z, w, d, yaw, ...range }); }
 }, { map: (x, y) => [(x - 725) * 0.34, (y - 625) * 0.34] }), m = createVerticalMover({ field: createSupportField(), colliders }); return { scene, colliders, m, info };
}
for (const lite of [!1, !0]) {
 const { scene, colliders, m, info } = build(lite), label = lite ? "touch" : "desktop";
 test("Block UA " + label + ": maps to the sports pad, no public route into reserved courts or the counter", () => {
  const root = scene.getObjectByName("Sports Complex \xB7 Block UA");
  assert(root), assert.equal(info.hallCount, 9), assert(info.blockedCourt), assert.deepEqual(info.cover, [57.98, -127.6, 92.98, -103.6]), assert(Math.abs(root.userData.gradeAnchor[0] - 75.48) < 1e-3), assert(Math.abs(root.userData.gradeAnchor[1] + 115.6) < 1e-3), assert(colliders.every((q) => q.gradeAnchor.every(Number.isFinite) && q.minY < q.maxY));
  for (let x = 62.21; x < 92.8; x += 0.33) for (let z = -127.3; z < -108.2; z += 0.33)
   assert(!m.open(x, 0, z), "court admission not simulated");
  for (const q of [[60.12, -121.53], [62.4, -117.91], [58.12, -119.775], [87.3, -105.47], [55.9, -109.77]])
   assert(!m.open(q[0], 0, q[1]), "solid fixture " + q);
  assert(m.place({}, UA_ARRIVAL)); for (const [x, z] of [info.approach, info.counter, info.viewing, info.poolExit]) assert(m.open(x, 0, z));
 }), test("Block UA " + label + ": three bounded tennis plates and nets; no playable roof", () => {
  const plates = scene.getObjectByName("Sports Complex \xB7 Block UA / roof tennis"), nets = scene.getObjectByName("Sports Complex \xB7 Block UA / badminton net");
  assert.equal(info.roofTennisCount, 3); const v = plates.geometry.attributes.position, u = nets.geometry.attributes.position; assert.equal(v.count, 12), assert.equal(u.count, 48);
  for (let i = 0; i < 12; i++) {
   const x = v.getX(i), z = v.getZ(i), cx = 75.48 + (Math.floor(i / 4) - 1) * 11.54;
   assert(Math.abs(Math.abs(x - cx) - 5.77) < 1e-5 && Math.abs(v.getY(i) - 11.233) < 1e-5), assert(Math.abs(Math.abs(z + 117.9) - 9.505) < 1e-5), assert(Math.abs(Math.abs(u.getX(36 + i) - cx) - 3.97) < 1e-5), assert(Math.abs(u.getZ(36 + i) + 117.9) < 1e-5 && u.getY(36 + i) > 11.23 && u.getY(36 + i) < 11.88), assert(!m.place({}, { x: cx, z: -117.9, y: 11.233 }));
  }
 }), test("Block UA " + label + ": physical mesh and two-way routes, no disconnected pool splice", () => {
  assert.equal(routes.length, 2); const samples = []; for (const { id, points } of routes) {
   const p = {}; assert(m.place(p, { x: points[0][0], z: points[0][1], id: "ground" })); for (const path of [points, [...points].reverse()]) for (let i = 1; i < path.length; i++) {
    const [x, z] = path[i - 1], [u, v] = path[i], n = Math.ceil(Math.hypot(x - u, z - v) / 0.083); for (let k = 1; k <= n; k++)
     m.move(p, (u - x) / n, (v - z) / n), assert(Math.hypot(p.x - x - (u - x) * k / n, p.z - z - (v - z) * k / n) < 1e-5, id + " segment " + i), p.x > 50.1 && p.z < -102.2 && path === points && samples.push(new T.Box3(new T.Vector3(p.x - 0.2, 0.29, p.z - 0.2), new T.Vector3(p.x + 0.2, 1.86, p.z + 0.2)));
   }
   assert(Math.hypot(p.x - points[0][0], p.z - points[0][1]) < 1e-5);
  }
  assert(samples.length > 250), scene.updateMatrixWorld(!0); let nodes = 0, triangles = 0; const A = new T.Matrix4(), M = new T.Matrix4(), bounds = new T.Box3(), tri = new T.Triangle();
  scene.traverse((o) => {
   if (!o.isMesh) return; const g = o.geometry, v = g.attributes.position, index = g.index; g.boundingBox || g.computeBoundingBox(), nodes++;
   for (let n = 0; n < (o.isInstancedMesh ? o.count : 1); n++) {
    M.copy(o.matrixWorld), o.isInstancedMesh && (o.getMatrixAt(n, A), M.multiply(A)), assert(M.elements.every(Number.isFinite)), bounds.copy(g.boundingBox).applyMatrix4(M);
    const local = samples.filter((b) => b.intersectsBox(bounds)), at = (a, i) => a.fromBufferAttribute(v, index ? index.getX(i) : i).applyMatrix4(M);
    for (let i = 0; i < (index?.count ?? v.count); i += 3) {
     at(tri.a, i), at(tri.b, i + 1), at(tri.c, i + 2), triangles++, assert(tri.getArea() > 1e-8, "degenerate " + o.name);
     for (const b of local) assert(!b.intersectsTriangle(tri), "route clash " + o.name);
    }
   }
  }), assert(nodes <= 12), assert(triangles < 16e3);
 });
}
