import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { buildMelati, MELATI_PATH, MELATI_START } from "../src/melati.mjs";
import { campusGroundHeight, campusProfile, worldV7 } from "../src/campus-height.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
import { guideArrivals, createGuideTravel } from "../src/guide-travel.mjs";
import { makeCurve } from "../src/campus-packs/campus-road-math.mjs";
import { installCampusRoads } from "../src/campus-packs/campus-roads.mjs";
function fixture(lite, highRelief = !0) {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(), walls = [], cube = new T.BoxGeometry(), materials = /* @__PURE__ */ new Map(), api = {
  scene, present, after, highRelief, lite,
  mat: (name, color) => { const k = name + color; return materials.has(k) || materials.set(k, new T.MeshStandardMaterial({ name, color })), materials.get(k); },
  box(x, y, z, w, h, d, m, ang = 0) { const o = new T.Mesh(cube, m); return o.position.set(x, y, z), o.rotation.y = ang, o.scale.set(w, h, d), scene.add(o), o; },
  block: (x, z, w, d, yaw = 0) => walls.push({ x, z, w, d, yaw }), sign: () => { }
 }; buildMelati(T, api); const localWalls = walls.slice(); if (!highRelief) return { scene, localWalls }; installCampusRoads(T, api, { recurveMalinja: !0, arcade: !0 });
 const roots = [scene, present, after], district = new T.Box3(new T.Vector3(-340, -25, -150), new T.Vector3(-180, 18, 0)); for (const g of roots) for (const o of g.children.slice())
  o.isMesh && o.name.startsWith("Campus streets / ") && !district.intersectsBox(new T.Box3().setFromObject(o)) && g.remove(o);
 gradeLegacyScene(T, { roots, lite, grade: campusProfile, makeGround: !1 }); for (const g of roots) g.updateMatrixWorld(!0); const field = createSupportField({ ground: campusGroundHeight });
 return { scene, roots, localWalls, walls, mover: createVerticalMover({ field, world: worldV7, colliders: walls }) };
}
function columns(roots) {
 const cells = /* @__PURE__ */ new Map(), key = (x, z) => Math.floor(x) * 256 + Math.floor(z), area = new T.Box3(new T.Vector3(-312, -11, -133), new T.Vector3(-205, 0, -17)), transform = new T.Matrix4(), instance = new T.Matrix4(), bounds = new T.Box3();
 for (const root of roots) root.traverse((o) => {
  if (!o.isMesh) return; const g = o.geometry, p = g.attributes.position; g.boundingBox || g.computeBoundingBox(); for (let i = 0; i < (o.isInstancedMesh ? o.count : 1); i++) {
   if (o.isInstancedMesh ? (o.getMatrixAt(i, instance), transform.multiplyMatrices(o.matrixWorld, instance)) : transform.copy(o.matrixWorld), !bounds.copy(g.boundingBox).applyMatrix4(transform).intersectsBox(area)) continue;
   const vertex = (k) => new T.Vector3().fromBufferAttribute(p, g.index ? g.index.getX(k) : k).applyMatrix4(transform); for (let k = 0; k < (g.index?.count ?? p.count); k += 3) {
    const a = vertex(k), b = vertex(k + 1), c = vertex(k + 2); if (bounds.makeEmpty().expandByPoint(a).expandByPoint(b).expandByPoint(c).intersect(area), bounds.isEmpty()) continue;
    const tri = { a, b, c, name: o.name, material: o.material?.name }; for (let x = Math.floor(bounds.min.x); x <= bounds.max.x; x++) for (let z = Math.floor(bounds.min.z); z <= bounds.max.z; z++) {
     const id = key(x, z); cells.has(id) || cells.set(id, []), cells.get(id).push(tri);
    }
   }
  }
 }); const hit = new T.Vector3(), down = new T.Ray(new T.Vector3(), new T.Vector3(0, -1, 0)); return (x, y, z, post = !1) => {
  down.origin.set(x, y + 1.76, z); let deck = -1 / 0, drive = -1 / 0, highest = -1 / 0, base = 1 / 0, top = ""; for (const tri of cells.get(key(x, z)) ?? []) {
   if (!down.intersectTriangle(tri.a, tri.b, tri.c, !post, hit)) continue; const delta = hit.y - y;
   delta > highest && (highest = delta, top = tri.name || tri.material), tri.material === "walkway curb concrete" && (deck = Math.max(deck, delta)), tri.material === "gate asphalt" && (drive = Math.max(drive, delta)), post && /^(walkway galvanized metal|Campus street fixtures)$/.test(tri.material) && (base = Math.min(base, delta));
  }
  return { deck, drive, highest, base, top };
 };
}
const path = makeCurve({ points: MELATI_PATH, width: 3.11, round: 0 }), baseline = fixture(!0, !1);
for (const lite of [!1, !0]) test("Melati ground, visible slab, standing clearance and campus return \xB7 " + (lite ? "Lite" : "Full"), (t) => {
 const { roots, mover, localWalls, walls } = fixture(lite); assert.deepEqual(localWalls, baseline.localWalls);
 const at = columns(roots), p = { bodyHeight: 1.76 }, start = guideArrivals({ melati: MELATI_START }).find((a) => a.key === "melati");
 assert.equal(start.label, "Taman Melati"), assert.equal(start.supportId, "ground"); const [x, z] = MELATI_PATH[0]; assert(mover.place(p, { x, z, id: "ground" }));
 const gate = { ...p }, travel = createGuideTravel({ mover, player: p, nodes: [start], readView: () => ({ yaw: 0, pitch: 0 }) }), pose = travel.jump(start.key);
 assert(pose), assert.deepEqual([pose.x, pose.z], MELATI_START); let rays = 0, peak = 0;
 function check(q) {
  const { deck, highest, top } = at(q.x, q.y, q.z);
  assert(Math.abs(deck) < 0.012, "visible slab " + deck + " vs foot at " + q.x + ", " + q.z), assert(highest < 0.09, "obstruction " + top + " at " + q.x + ", " + q.z + ": " + highest), peak = Math.max(peak, Math.abs(deck)), rays++;
 }
 check(p), assert(travel.back()), assert.deepEqual([p.x, p.y, p.z], [gate.x, gate.y, gate.z]); for (const u of [-0.95, -0.31, 0, 0.31, 0.95]) {
  const [x2, z2] = path.at(0, u); assert(mover.place(p, { x: x2, z: z2, id: "ground" })), check(p); for (const rev of [!1, !0]) {
   const pts = (rev ? path.s.slice().reverse() : path.s).map((s) => path.at(s, u)); for (const [x3, z3] of pts.slice(1)) {
    const vx = x3 - p.x, vz = z3 - p.z, n = Math.ceil(Math.hypot(vx, vz) / 0.123); for (let j = 0; j < n; j++)
     mover.move(p, vx / n, vz / n), check(p);
    assert(Math.hypot(x3 - p.x, z3 - p.z) < 1e-6 && p.supportId === "ground");
   }
  }
 }
 const posts = walls.filter((q) => q.w > 0.14 && q.w < 0.16 && q.d >= 0.14 && q.d < 0.17 && path.nearest([q.x, q.z]).distance < 1.53); assert.equal(posts.length, 36);
 for (const { x: x2, z: z2 } of posts) { const v = at(x2, campusGroundHeight(x2, z2), z2, !0); assert(Number.isFinite(v.base) && v.base <= v.deck, "floating Melati post at " + x2 + ", " + z2); }
 for (let s = path.s[3] + 1; s < path.length - 0.5; s += 0.27) for (const u of [7.2, 9.4, 11.6]) {
  const [x2, z2] = path.at(s, u), d = at(x2, campusGroundHeight(x2, z2), z2).drive; assert(d > 0.05 && d < 0.065, "service drive lost grade at " + x2 + ", " + z2 + ": " + d);
 }
 assert(gate.y - pose.y > 5, "the slope should not be flattened"), t.diagnostic(rays + " standing columns; maximum |concrete \u2212 foot| " + peak.toFixed(5));
});
