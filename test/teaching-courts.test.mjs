import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as T from "three";
import { buildWorld } from "../src/world.mjs";
import { buildArena } from "../src/arena.mjs";
import { openAt, moveOnGrid } from "../src/motion.mjs";
import { lectureMap } from "../src/teaching-courts/lecture.mjs";
import { installTeachingCourts } from "../src/teaching-courts/index.mjs";
import { workshop } from "../src/teaching-courts/bay-kit.mjs";
const walks = JSON.parse(readFileSync(new URL("./teaching-walks.json", import.meta.url), "utf8")).walks, eyes = JSON.parse(readFileSync(new URL("./teaching-eyes.json", import.meta.url), "utf8")).eyes;
function make(lite = !1) {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(), cube = new T.BoxGeometry(), m = new T.MeshStandardMaterial(), blocks = [];
 return { a: { scene, present, after, lite, box: (x, y, z, w, h, d, mat, yaw = 0) => {
  const o = new T.Mesh(cube, m); return o.position.set(x, y, z), o.scale.set(w, h, d), o.rotation.y = yaw, scene.add(o), o;
 }, block: (x, z, w, d, yaw = 0) => blocks.push({ x, z, w, d, yaw }), mat: () => m, canvasMat: () => m, rng: () => 0.43, flat: () => {
 }, sign: () => {
 } }, blocks };
}
test('teaching batches preserve triangle and quad data across buffer growth and index promotion',()=>{
 const {a}=make(),district=workshop(T,a).district('test',[0,0]);
 const face=[[0,0,0],[1,0,0],[1,1,0],[0,1,0]];
 district.face(face.slice(0,3),'#ffffff','paint','scene',.5);
 for(let i=0;i<16384;i++)district.face(face,'#ffffff','paint','scene',[.25,.5,.75,1],[.25,0,.75,1]);
 district.finish();
 const {index,attributes}=a.scene.children[0].geometry;
 assert.equal(attributes.position.count,65539);
 assert.ok(index.array instanceof Uint32Array);
 assert.deepEqual([...index.array.slice(0,3)],[0,1,2]);
 assert.deepEqual([...index.array.slice(-6)],[65535,65536,65537,65535,65537,65538]);
 assert.deepEqual([...attributes.uv.array.slice(-8)],[.25,0,.75,0,.75,1,.25,1]);
 assert.deepEqual([...attributes.color.array.slice(-12)],[.25,.25,.25,.5,.5,.5,.75,.75,.75,1,1,1]);
 assert.equal(attributes.normal.getZ(65538),1);
});
test("teaching routes: open segments AND exact movement through both ends", () => {
 const { a, blocks } = make(); buildWorld(T, a), buildArena(T, a); for (const [id, x, z] of eyes) assert.equal(openAt(x, z, blocks), !0, id + " invalid proof position");
 for (const route of walks) for (const rev of [!1, !0]) {
  const chain = rev ? route.points.slice().reverse() : route.points, p = { x: chain[0][0], z: chain[0][1] }; assert.ok(openAt(p.x, p.z, blocks), route.id + " blocked start");
  for (let i = 1; i < chain.length; i++) {
   const [x, z] = chain[i - 1], [tx, tz] = chain[i], n = Math.ceil(Math.hypot(tx - x, tz - z) / 0.097); for (let j = 1; j <= n; j++) {
    const u = x + (tx - x) * j / n, v = z + (tz - z) * j / n, detail = route.id + " " + (rev ? "return " : "forward ") + u.toFixed(3) + ", " + v.toFixed(3);
    assert.ok(openAt(u, v, blocks), "Obstacle on " + detail), moveOnGrid(p, (tx - x) / n, (tz - z) / n, blocks), assert.ok(Math.hypot(u - p.x, v - p.z) < 1e-5, "Movement slipped at " + detail);
   }
  }
 }
 for (const [x, z, message] of [
  [38.36, -24.82, "DTAR plaque is a solid wall between doors"], [32.56, -22.13, "portico columns are solid"], [43.394, -23.24, "banquet seating is not a walk-through texture"],
  [62, -24.82, "raised stage stays closed until height-aware walking"], [-160, -25.9, "DK2 rainbow seat bank blocks passage"], [-160, -14.001, "DK1 is a distinct external building"],
  [-79.973, -11.158, "C002 rack is solid"], [-76.574, -6.628, "C002 wheelbarrow is not passable"], [-99.217, 10.257, "C004 structural workbench"], [-83.521, 10.257, "C005 services workbench"],
  [-114.58 + 8, -39.78 + 8, "D closed bay is not a fabricated interior"], [-188.69, -5.61, "service counter solid"], [-182.39, -3.73, "canteen tables solid"]
 ]) assert.equal(openAt(x, z, blocks), !1, message);
}), test("teaching geometry: finite shared buffers, nonzero triangles and bounded batches in both modes", () => {
 const kits = []; for (const lite of [!1, !0]) {
  const { a, blocks } = make(lite); let captures = 0;
  const data = installTeachingCourts(T, a, { recordOccluder: (b) => { assert.ok(b.w > 0 && b.d > 0 && b.h > 0), captures++; } }), { stats, meshes, notes, solids, zones } = data;
  assert.ok(captures > 16), assert.ok(stats.instances >= 380 && stats.panels < 64 && stats.materials <= 13, JSON.stringify(stats)), assert.ok(stats.batches < 180 && stats.positions < 28e4 && stats.triangles < 27e4, JSON.stringify(stats)), assert.equal(meshes.length, stats.batches), assert.equal(solids.length, blocks.length), assert.ok(a.after.children.length > 0 && a.present.children.length > 0), assert.ok(notes.some((n) => n.text === "DEWAN TUNKU ABDUL RAHMAN")), assert.ok(notes.some((n) => n.text === "THE RED BRICKS cafeteria")), assert.ok(notes.some((n) => n.text === "MASAKAN MALAYSIA"));
  for (const id of ["c002", "c004", "c005"])
   assert.ok(notes.some((n) => n.text.startsWith(id.toUpperCase() + " \xB7 "))), assert.equal(zones.find((z) => z.id === "teaching-" + id).status, "photo-interior");
  assert.equal(zones.find((z) => z.id === "teaching-d").status, "map-only"); const lecture = zones.find((z) => z.id === "teaching-dk-rep");
  assert.equal(lecture.status, "map-only", "generic reference must not verify a numbered room"), assert.match(lecture.displayName, /representative/i), assert.deepEqual(lectureMap.map((q) => q[0]), [1, 4, 2, 3, 5, 8, 6, 7]);
  for (const [id, px, py] of lectureMap) {
   const expectedX = (px - 725) * 0.34, expectedZ = (py - 625) * 0.34, label = notes.find((n) => n.text === "DK " + id);
   assert.ok(label && Math.abs(label.x - expectedX) < 3 && Math.abs(label.z - expectedZ) < 5);
  }
  for (let i = -3; i <= 3; i++) for (let dx = 0; dx < 52; dx++) assert.ok(openAt(-163.51 + dx * 0.109, -27.1846 + i * 0.121, blocks), "DK centreline needs steering margin");
  assert.ok(!zones.some((z) => z.displayName.includes("D108")), "D108 is not a ground-floor room"); const geom = /* @__PURE__ */ new Set(); for (const o of meshes) {
   if (assert.ok(o.isMesh && o.material.isMaterial && o.geometry.isBufferGeometry && o.geometry.index, "non-mesh or no index"), o.isInstancedMesh && assert.ok(o.instanceMatrix.array.every(Number.isFinite)), geom.has(o.geometry)) continue;
   geom.add(o.geometry); const g = o.geometry, v = g.getAttribute("position"), idx = g.index.array; assert.ok(g.boundingSphere.radius > 0 && Number.isFinite(g.boundingSphere.radius));
   for (const [name, a2] of Object.entries(g.attributes))
    assert.ok(a2.count === v.count && a2.array.every(Number.isFinite), o.name + ": invalid " + name);
   const p = new T.Vector3(), q = new T.Vector3(), r = new T.Vector3(); for (let n = 0; n < idx.length; n += 3)
    p.fromBufferAttribute(v, idx[n]), q.fromBufferAttribute(v, idx[n + 1]), r.fromBufferAttribute(v, idx[n + 2]), q.sub(p).cross(r.sub(p)).lengthSq() > 1e-18 || assert.fail("degenerate " + o.name + " at " + n / 3);
  }
  for (const zone of zones) { const [x0, z0, x1, z1] = zone.bounds; assert.ok(x1 > x0 && z1 > z0 && [x0, x1, z0, z1].every(Number.isFinite)), assert.ok(zone.status && zone.displayName); }
  kits.push({ solids, stats });
 }
 assert.deepEqual(kits[0].solids, kits[1].solids, "detail profile must not change physical routes"), assert.ok(kits[0].stats.triangles > kits[1].stats.triangles);
});
