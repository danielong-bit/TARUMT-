import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import * as T from "three";
import { installCpusCourt, CPUS_ANCHOR } from "../src/campus-packs/cpus.mjs";
import { map, buildWorld, landmarks } from "../src/world.mjs";
import { applyCampusPacks } from "../src/campus-packs/index.mjs";
import { openAt, moveOnGrid } from "../src/motion.mjs";
const data = (name) => JSON.parse(readFileSync(new URL("./cpus-" + name + ".json", import.meta.url), "utf8"));
function make(lite) {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(), plane = new T.PlaneGeometry(), cube = new T.BoxGeometry(), m = new T.MeshStandardMaterial(), blocks = [], material = () => m, block = (x, z, w, d, yaw = 0) => blocks.push({ x, z, w, d, yaw }), project = (g, x, y, z, w, h, d, r = 0) => {
  const o = new T.Mesh(g, m); return o.position.set(x, y, z), o.rotation.y = r, o.scale.set(w, h, d), scene.add(o), o;
 }; return {
  scene, present, after, lite, blocks, block, mat: material, canvasMat: material, sign() { }, rng: () => 0.43, box: (x, y, z, w, h, d, mat, r = 0) => project(cube, x, y, z, w, h, d, r),
  flat: (x, z, w, d, mat, y = 0) => { const o = project(plane, x, y, z, w, d, 1); return o.rotation.x = -Math.PI / 2, o; }
 };
}
test("Block H \xB7 two closed teaching wings, open ground galleries, no fictional lecture room", () => {
 const a = make(!1); buildWorld(T, a); const zone = applyCampusPacks(T, a, { map, landmarks, lite: !1 }).find((z2) => z2.id === "cpus-court"); assert.equal(zone.status, "photo-exterior");
 const [x, z] = map(...CPUS_ANCHOR); for (const side of [-1, 1])
  assert.equal(openAt(x + 2, z + side * 5.72, a.blocks), !1), assert.equal(openAt(x + side * 10.87, z, a.blocks), !1);
 assert.equal(openAt(x - 5.2, z - 0.32, a.blocks), !1, "garden pond"); for (const [name, cx, cz] of data("eyes").eyes) assert.ok(openAt(cx, cz, a.blocks), "Photograph blocked " + name);
 for (const { id, points } of data("walks").walks)
  for (const line of [points, points.slice().reverse()]) {
   let p = { x: line[0][0], z: line[0][1] }; for (let i = 1; i < line.length; i++) {
    const [x1, z1] = line[i - 1], [x2, z2] = line[i], count = Math.ceil(Math.hypot(x2 - x1, z2 - z1) / 0.093); for (let j = 1; j <= count; j++) {
     const dx = (x2 - x1) / count, dz = (z2 - z1) / count; moveOnGrid(p, dx, dz, a.blocks), assert.ok(Math.hypot(p.x - (x1 + dx * j), p.z - (z1 + dz * j)) < 1e-5, id + ": blocked " + p.x + "," + p.z);
    }
   }
  }
});
function signature(meshes) {
 const hash = createHash("sha256"); for (const q of meshes) {
  const g = q.geometry; hash.update(q.name), hash.update(g.index.array); for (const type of ["position", "normal", "uv", "color"]) hash.update(g.getAttribute(type).array);
  q.isInstancedMesh && hash.update(q.instanceMatrix.array);
 }
 return hash.digest("hex");
}
test("Block H \xB7 deterministic local batched geometry and shared physical extents", () => {
 const runs = []; for (const lite of [!1, !0]) {
  const a = make(lite); a.rng = () => assert.fail("must not consume ecology/world RNG"); const data2 = installCpusCourt(T, a, { map });
  assert.ok(data2.stats.batches <= 16 && data2.stats.triangles < 22e3, JSON.stringify(data2.stats)), assert.ok(a.present.children.length && a.after.children.length); for (const q of data2.meshes) {
   const g = q.geometry, idx = g.index.array, v = g.getAttribute("position");
   assert.ok(g.attributes.normal.array.every(Number.isFinite)), assert.ok(g.attributes.uv.array.every(Number.isFinite)), assert.ok(v.array.every(Number.isFinite));
   for (let i = 0; i < idx.length; i += 3) {
    const x = new T.Vector3().fromBufferAttribute(v, idx[i]), y = new T.Vector3().fromBufferAttribute(v, idx[i + 1]), z = new T.Vector3().fromBufferAttribute(v, idx[i + 2]);
    assert.ok(y.sub(x).cross(z.sub(x)).lengthSq() > 1e-18, q.name + " degenerate at " + i);
   }
   q.isInstancedMesh && assert.ok(q.instanceMatrix.array.every(Number.isFinite));
  }
  assert.equal(signature(data2.meshes), signature(installCpusCourt(T, make(lite), { map }).meshes)), runs.push(data2);
 }
 assert.deepEqual(runs[0].solids, runs[1].solids), assert.ok(runs[0].stats.triangles > runs[1].stats.triangles);
});
