import * as T from "three";
import { resolve } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { buildArena } from "../src/arena.mjs";
import { openAt, moveOnGrid, radius } from "../src/motion.mjs";
function built(maker = buildArena, lite = !1) {
 const colliders = [], scene = new T.Group(), present = new T.Group(), after = new T.Group(), cube = new T.BoxGeometry(), api = {
  scene, present, after, lite, box(x, y, z, w, h, d, m, angle = 0) { const o = new T.Mesh(cube, m); return o.position.set(x, y, z), o.rotation.y = angle || 0, o.scale.set(w, h, d), scene.add(o), o; },
  mat: (name, color) => new T.MeshStandardMaterial({ name, color }), block: (x, z, w, d, yaw = 0) => colliders.push({ x, z, w, d, yaw })
 }; return { arena: maker(T, api), scene, present, after, colliders, api };
}
function surfaceStats(group, visible = !1) {
 const out = { meshes: 0, instancedBatches: 0, instances: 0, triangles: 0, storedTriangles: 0 }, geos = /* @__PURE__ */ new Set(); return group[visible ? "traverseVisible" : "traverse"]((obj) => {
  if (!obj.isMesh) return; const g = obj.geometry, n = (g.index?.count ?? g.attributes.position.count) / 3;
  out.meshes++, out.triangles += n * (obj.isInstancedMesh ? obj.count : 1), obj.isInstancedMesh && (out.instancedBatches++, out.instances += obj.count), geos.has(g) || (out.storedTriangles += n, geos.add(g));
 }), out;
}
function routeAudit(model) {
 const { colliders } = model, lines = [
  ["longitudinal", [-0.6, 0, 0.6].map((x) => [x, -44, x, 44])], ["transverse", [-0.55, 0, 0.55].map((z) => [-31, z, 31, z])],
  ["market", [...Array(23)].map((_, i) => [(i - 11) * 0.25, -22, (i - 11) * 0.25, 22])],
  ["approach", [
   [0, 45, 0.05, 39], [0.05, 39, 0.5, 31], [0.5, 31, 0.35, 23], [0.35, 23, 1.17, 18.85], [1.17, 18.85, 1.17, 13.2], [1.17, 13.2, -1.4, 9.8], [-1.4, 9.8, -1.4, 3.4], [-1.4, 3.4, 0, 0],
   [0, 0, 0, -15.8], [0, -15.8, 1.5, -27.9], [1.5, -27.9, 0, -44]
  ]]
 ], result = { radius, samples: 0, blocked: 0, paths: 0, failedMoves: 0, examples: [] }; for (const [name, segments] of lines) {
  const part = result[name] = { samples: 0, blocked: 0 }; for (const [x, z, X, Z] of segments) {
   const n = Math.ceil(Math.hypot(X - x, Z - z) / 0.08), dx = (X - x) / n, dz = (Z - z) / n; for (let j = 0; j <= n; j++) {
    const u = x + j * dx, v = z + j * dz;
    openAt(u, v, colliders) || (result.examples.length < 6 && result.examples.push([name, u, v]), result.blocked++, part.blocked++), result.samples++, part.samples++;
   }
   for (const [a, b, k] of [[x, z, 1], [X, Z, -1]]) {
    const p = { x: a, z: b }; for (let j = 0; j < n; j++) moveOnGrid(p, dx * k, dz * k, colliders);
    Math.hypot(p.x - (k === 1 ? X : x), p.z - (k === 1 ? Z : z)) > 1e-4 && result.failedMoves++, result.paths++;
   }
  }
 }
 return result;
}
function inspectWalkVolumes(model) {
 const box = (x, y, z) => new T.Box3(new T.Vector3(-x, y[0], -z), new T.Vector3(x, y[1], z)), corridors = {
  gateToFarEnd: box(0.6, [0.31, 2.12], 43.18), westToEast: box(30, [0.31, 2.12], 0.52), aisle: box(2.72, [0.31, 2.12], 21.6), upperSightline: box(0.18, [5.92, 6.07], 39.8)
 }, report = { tested: 0, degenerate: 0, invalid: 0, clashes: {}, examples: [] }, local = new T.Matrix4(), world = new T.Matrix4(), bounds = new T.Box3(), tri = new T.Triangle(), n = new T.Vector3();
 for (const [name] of Object.entries(corridors)) report.clashes[name] = 0; for (const layer of ["scene", "present", "after"]) {
  const root = model[layer]; root.updateMatrixWorld(!0), root.traverse((obj) => {
   if (!obj.isMesh) return; const g = obj.geometry, src = g.attributes.position, index = g.index; g.boundingBox || g.computeBoundingBox();
   for (let k = 0; k < (obj.isInstancedMesh ? obj.count : 1); k++) {
    if (world.copy(obj.matrixWorld), obj.isInstancedMesh && (obj.getMatrixAt(k, local), world.multiply(local)), !world.elements.every(Number.isFinite)) { report.invalid++; continue; }
    bounds.copy(g.boundingBox).applyMatrix4(world); const active = Object.entries(corridors).filter(([, v]) => v.intersectsBox(bounds)); if (!active.length && k > 0) continue;
    const attrib = (out, i) => out.fromBufferAttribute(src, index ? index.getX(i) : i).applyMatrix4(world); for (let i = 0; i < (index?.count ?? src.count); i += 3) {
     if (attrib(tri.a, i), attrib(tri.b, i + 1), attrib(tri.c, i + 2), tri.getNormal(n), report.tested++, !Number.isFinite(n.lengthSq())) { report.invalid++; continue; }
     if (n.lengthSq() < 0.01) { report.degenerate++; continue; }
     for (const [key, region] of active) region.intersectsTriangle(tri) && (report.clashes[key]++, report.examples.length < 6 && report.examples.push([layer, obj.material.name, key, tri.getMidpoint(n).toArray()]));
    }
   }
  });
 }
 return report;
}
function run(maker = buildArena, lite = !1) {
 const model = built(maker, lite), out = {}; model.arena.userData.updateLighting(0, 1, { x: 0, z: 18 }); const groups = ["scene", "present", "after"];
 return out.near = Object.fromEntries(groups.map((k) => [k, surfaceStats(model[k], !0)])), out.routes = routeAudit(model), out.volumes = inspectWalkVolumes(model), out.colliders = model.colliders.length, model.arena.userData.updateLighting(0, 2, { x: -170, z: 16 }), out.far = Object.fromEntries(groups.map((k) => [k, surfaceStats(model[k], !0)])), out;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
 const result = {};
 process.argv[2] && (result.previous = run((await import(pathToFileURL(resolve(process.argv[2])).href)).buildArena)), result.desktop = run(), result.lite = run(buildArena, !0), console.log(JSON.stringify(result, null, 2));
}
export { built, inspectWalkVolumes, routeAudit, run, surfaceStats };
