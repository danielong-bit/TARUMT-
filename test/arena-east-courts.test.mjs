import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as T from "three";
import { arenaEastCourtFootprints, installArenaEastCourts } from "../src/arena-east-courts.mjs";
import { map } from "../src/world.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
import { campusProfile as grade, campusGroundHeight } from "../src/campus-height.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
const { walks } = JSON.parse(readFileSync(new URL("./arena-east-walks.json", import.meta.url), "utf8")), [x, z] = map(882, 664), y = grade(x, z);
test("guide model and paint use the same court rectangles, not the shelter/slab", () => {
 const forms = arenaEastCourtFootprints(map);
 assert(Object.isFrozen(forms) && forms.every(Object.isFrozen));
 assert.deepEqual(forms.map(c => c.id), ["pickleball-north","pickleball-middle","pickleball-south","futsal-netball"]);
 assert(forms.slice(0,3).every(c => c.yaw === 0 && c.width > 2*c.depth && c.x+c.width/2 < forms[3].x-forms[3].width/2));
 assert(forms[3].depth > forms[3].width && forms[3].depth < 23 && forms[3].width < 14);
 for (let i=1;i<3;i++) assert(forms[i].z-forms[i-1].z > forms[i].depth);
});
for (const lite of [!1, !0]) test("Arena east: fitted sheltered futsal, two striped goals, clear midfield and approaches, lite=" + lite, (t) => {
 const scene = new T.Group(), colliders = [], root = installArenaEastCourts(T, { scene, lite, block(x2, z2, w, d, yaw, b) {
  colliders.push({ x: x2, z: z2, w, d, yaw, ...b, minY: b.minY + y, maxY: b.maxY + y });
 }, rng() {
  throw Error("seed");
 }, support() {
  throw Error("extra storey");
 } }, map); gradeLegacyScene(T, { roots: [scene], grade, lite, makeGround: !1 }), scene.updateMatrixWorld(!0), assert.equal(colliders.length, 15), assert(root.children.length < 7);
 const m = createVerticalMover({ field: createSupportField({ ground: campusGroundHeight }), colliders });
 for (const q of colliders) { assert.equal(grade(q.x, q.z), y), assert.deepEqual(q.gradeAnchor, root.userData.gradeAnchor); for (const h of [1.11, 1.76]) assert(!m.open(q.x, y, q.z, h)); }
 const [u, v] = map(841, 662), ray = new T.Raycaster();
 // Map p.1: three west nets across E–W long-axis courts; each covers only its own row.
 const nets = colliders.filter(c => Math.abs(c.x - u) < 1e-6);
 assert.equal(nets.length, 3);
 const netMesh = root.children.find(o => o.name.endsWith("/ sports net"));
 for (const [i, off] of [-7.45, 0, 7.45].entries()) {
  const centre = v + off;
  assert(Math.abs(nets[i].z-centre) < 1e-6 && nets[i].w < .15 && nets[i].d > 5);
  for (const side of [-1, 1]) {
   ray.set(new T.Vector3(u + side * 2, y + .74, centre + 1), new T.Vector3(-side, 0, 0));
   assert(Math.abs(ray.intersectObject(netMesh)[0].point.x - u) < 1e-5);
  }
 }
 for (const gap of [-3.725, 3.725]) assert(m.open(u, y, v + gap, 1.76), "open crosswise aisle"); for (const [a, b] of [[x, z], [x - 4, z + 8], [u, v - 4], [u - 5, v + 10], [45.88, 11]]) {
  ray.set(new T.Vector3(a, y + 0.47, b), new T.Vector3(0, -1, 0)); const hit = ray.intersectObject(root, !0)[0]; assert(Math.abs(hit.point.y - y - (a === 45.88 ? 0.035 : 0.049)) < 1e-5);
 }
 ray.set(new T.Vector3(x, y + 1.68, z), new T.Vector3(0, 1, 0)), assert(ray.intersectObject(root, !0)[0].point.y - y > 5.15);
 for (const s of [-1, 1]) { const p = {}; assert(m.place(p, { x, z, id: "ground" })), m.move(p, 0, s * 11), assert((p.z - z) * s > 9.19 && (p.z - z) * s < 9.37, "missing goal stop"); }
 const clearance = walks.concat([
  { id: "futsal-north-and-midfield", points: [[49.17, -1.01], [49.17, z], [57.61, z], [57.61, 27.82]] }, { id: "futsal-west-to-east", points: [[45.88, 16], [62.06, 16]] },
  { id: "pickleball-from-south", points: [[36.44, 27.82], [36.44, 13.84]] }, { id: "pickleball-north", points: [[36.44, -1.01], [36.44, 11.41]] }
 ]), samples = []; for (const { id, points } of clearance) {
  const p = {}; assert(m.place(p, { x: points[0][0], z: points[0][1], id: "ground" })); for (const route of [points, points.slice().reverse()]) for (let i = 1; i < route.length; i++) {
   const [a, b] = route[i - 1], [c, d] = route[i], count = Math.ceil(Math.hypot(c - a, d - b) / 0.087); for (let j = 1; j <= count; j++)
    m.move(p, (c - a) / count, (d - b) / count), assert(Math.hypot(p.x - a - (c - a) * j / count, p.z - b - (d - b) * j / count) < 1e-5, id), route === points && samples.push(new T.Box3(new T.Vector3(p.x - 0.22, p.y + 0.18, p.z - 0.22), new T.Vector3(p.x + 0.22, p.y + 1.85, p.z + 0.22)));
  }
 }
 const M = new T.Matrix4(), A = new T.Matrix4(), box = new T.Box3(), tri = new T.Triangle(); let n = 0; root.traverse((o) => {
  if (!o.isMesh) return; const g = o.geometry, index = g.index, v2 = g.attributes.position; g.boundingBox || g.computeBoundingBox();
  const at = (a, i) => a.fromBufferAttribute(v2, index.getX(i)).applyMatrix4(M); for (let j = 0; j < (o.isInstancedMesh ? o.count : 1); j++) {
   M.copy(o.matrixWorld), o.isInstancedMesh && (o.getMatrixAt(j, A), M.multiply(A)), assert(M.elements.every(Number.isFinite)), box.copy(g.boundingBox).applyMatrix4(M);
   const near = samples.filter((b) => b.intersectsBox(box)); for (let i = 0; i < index.count; i += 3) {
    at(tri.a, i), at(tri.b, i + 1), at(tri.c, i + 2), n++, assert(tri.getArea() > 1e-8); for (const b of near) assert(!b.intersectsTriangle(tri), "headroom " + o.name);
   }
  }
 }), assert(n < 2200), t.diagnostic(samples.length + " positions, " + n + " finite triangles, " + root.children.length + " static drawables");
});
