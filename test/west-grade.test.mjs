import assert from "node:assert/strict";
import test from "node:test";
import * as T from "three";
import { readFileSync } from "node:fs";
import { installWestGrade, WEST_CUT, WEST_GRADE_ANCHOR, WEST_WALK, WEST_DESTINATION, westSurfaces, hasWestGardenThreshold } from "../src/west-grade.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
import { configureCampusCuts, campusProfile, campusGroundHeight, groundGradeRefinements } from "../src/campus-height.mjs";
import { gradeLegacyScene, makeCampusGround } from "../src/grade-scene.mjs";
const near = (a, b, d = 1e-6) => assert.ok(Number.isFinite(a) && Math.abs(a - b) <= d, "Got " + a + " expected " + b + " \xB1" + d);
function fixture(lite2, options = {}) {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(), roots = [scene, present, after], surfaces = [], colliders = [], cutRects = [], model = installWestGrade(T, {
  scene, present, after, lite: lite2, block(x, z, w, d, yaw = 0, range = {}) { colliders.push({ x, z, w, d, yaw, ...range }); }, support(s) { surfaces.push({ ...s }); },
  terrainCut(r) { cutRects.push({ ...r, feather: 0.1, delta: null }); }
 }, options); configureCampusCuts(cutRects); const datum = campusProfile(...WEST_GRADE_ANCHOR); for (const s of surfaces) s.y += campusProfile(...s.gradeAnchor);
 gradeLegacyScene(T, { roots, grade: campusProfile, pads: [ { x: WEST_GRADE_ANCHOR[0], z: WEST_GRADE_ANCHOR[1], names: ["West Garden \xB7 "] } ] }), roots.forEach((r) => r.updateMatrixWorld(!0));
 const field = createSupportField({ ground: campusGroundHeight, surfaces }), mover = createVerticalMover({ field, colliders });
 return { model, roots, colliders, cutRects, surfaces, field, mover, datum };
}
const full = fixture(!1), lite = fixture(!0);
function walk(f, route, id = "west-g-head", limit = 0.073) {
 let p = {}, [x, z] = route[0]; assert.ok(f.mover.place(p, { x, z, id }), "Cannot place " + id + " at " + x + "," + z); const visits = [{ ...p }]; for (const [xx, zz] of route.slice(1)) {
  const n = Math.ceil(Math.hypot(xx - p.x, zz - p.z) / limit), dx = (xx - p.x) / n, dz = (zz - p.z) / n; for (let i = 0; i < n; i++) {
   const q = { ...p }; f.mover.move(p, dx, dz), near(p.x, q.x + dx), near(p.z, q.z + dz), assert.ok(Math.abs(p.y - q.y) <= 0.23500001), assert.ok(f.mover.open(p.x, p.y, p.z)), visits.push({ ...p });
  }
  near(p.x, xx), near(p.z, zz);
 }
 return visits;
}
test("one constrained unambiguous cut, one origin, identical lite and full movement", () => {
 assert.equal(full.cutRects.length, 1), assert.deepEqual(full.cutRects, [{ ...WEST_CUT, feather: 0.1, delta: null }]), assert.deepEqual(full.surfaces, lite.surfaces), assert.deepEqual(full.colliders, lite.colliders), assert.equal(full.surfaces.length, 22), assert.equal(full.model.stats.colliders, full.colliders.length), assert.equal(new Set(full.surfaces.map((s) => s.id)).size, full.surfaces.length);
 for (const s of [...full.colliders, ...full.surfaces]) assert.deepEqual(s.gradeAnchor, WEST_GRADE_ANCHOR); for (const m of full.model.meshes)
  assert.ok(m.name.startsWith("West Garden \xB7 ")), assert.deepEqual(m.userData.gradeAnchor, WEST_GRADE_ANCHOR), near(m.position.y, full.datum);
 for (const [x, z] of [[-184.62, 6.1], [-184.62, 9.5], [-181.28, 9.48], [-181.28, 10.5]]) near(campusProfile(x, z), full.datum);
 assert.equal(campusGroundHeight(-184.62, 18.7), null), assert.ok(Number.isFinite(campusGroundHeight(-193.01, 18.7))), assert.ok(Number.isFinite(campusGroundHeight(-181.28, 24.01))); const p = {};
 assert.equal(full.mover.place(p, { ...WEST_DESTINATION, id: "ground" }), !1), assert.equal(full.mover.place(p, WEST_DESTINATION), !0), near(p.y, full.datum - 1.22);
}), test("all exported geometry is finite and the coarse ground is truly cut, not covered", () => {
 for (const f of [full, lite]) {
  let n = 0; for (const m of f.model.meshes) {
   const { attributes, index } = m.geometry, { position } = attributes; for (const a of Object.values(attributes)) assert.ok(a.array.every(Number.isFinite));
   const v = [new T.Vector3(), new T.Vector3(), new T.Vector3()]; for (let i = 0; i < index.count; i += 3) {
    for (let j = 0; j < 3; j++) v[j].fromBufferAttribute(position, index.getX(i + j)); assert.ok(v[2].sub(v[0]).cross(v[1].sub(v[0])).lengthSq() > 1e-17, m.name + " triangle " + i / 3), n++;
   }
  }
  assert.equal(n, f.model.stats.triangles);
  const g = makeCampusGround(T, campusProfile, { bounds: [-210, -5, -155, 30], near: [-204, 4, -164, 27], step: f === lite ? 5 : 3.5, refineRects: groundGradeRefinements, cutRects: f.cutRects, material: new T.MeshBasicMaterial() }), ray = new T.Raycaster();
  for (let i = 0; i < 13; i++) for (let j = 0; j < 13; j++)
   ray.set(new T.Vector3(-192.9 + i * 1.065, 30, 10.6 + j * 1.095), new T.Vector3(0, -1, 0)), assert.equal(ray.intersectObject(g).length, 0);
  ray.set(new T.Vector3(-184.62, 30, 9.5), new T.Vector3(0, -1, 0)), assert.ok(ray.intersectObject(g).length > 0);
 }
}), test("all landings, all individual treads, and every section of ramp share their exact mesh height", () => {
 for (const f of [full, lite]) {
  const ray = new T.Raycaster(); for (const s of f.surfaces)
   for (const u of [-0.29, 0, 0.29]) for (const v of s.slopeZ ? [-0.485, -0.38, -0.29, -0.184, 0, 0.137, 0.21, 0.389, 0.485] : [-0.29, 0, 0.29]) {
    const x = s.x + s.w * u, z = s.z + s.d * v, expected = s.y + s.slopeZ * (z - s.z), floor = f.field.at(x, z).find((q) => q.id === s.id);
    near(floor.y, expected), ray.set(new T.Vector3(x, 6, z), new T.Vector3(0, -1, 0)); const hits = ray.intersectObjects(f.roots, !0);
    assert.ok(hits.some((t) => Math.abs(t.point.y - expected) < 4e-6), s.id + " at " + x + ", " + z + " expected " + expected + "; got " + hits.map((t) => t.point.y.toFixed(4)));
   }
 }
}), test("both flights, midpoint, garden and ramp work both ways at different strides and lateral offsets", () => {
 for (const f of [full, lite])
  for (const offset of [-0.53, 0, 0.53]) for (const stride of [0.027, 0.069, 0.099, 0.27, 0.705]) {
   const route = WEST_WALK.map(([x, z]) => [x + offset, z]); for (const rev of [!1, !0]) {
    const log = walk(f, rev ? [...route].reverse() : route, "west-g-head", stride), min = Math.min(...log.map((p) => p.y));
    if (near(min, f.datum - 1.22), near(log.at(-1).y, f.datum), assert.ok(log.some((p) => p.supportId === "west-g-mid")), assert.ok(log.some((p) => p.supportId === "west-g-ramp")), assert.ok(log.some((p) => p.supportId === "west-g-garden")), assert.equal(log.filter((p) => p.supportId === "ground").length, 0), stride <= 0.099) {
     for (const s of westSurfaces().filter((s2) => s2.stair)) assert.ok(log.some((p) => p.supportId === s.id), s.id);
     const stairTransition = log.slice(1).filter((p, i) => Math.abs(Math.abs(p.y - log[i].y) - 1.22 / 16) < 1e-5); assert.equal(stairTransition.length, 16);
    }
   }
  }
}), test("a player can step onto the tiled pavilion, cross it and get back without jumping", () => {
 const path = [[-184.62, 18.7], [-186.53, 18.7], [-186.53, 15.963], [-189.47, 15.963], [-189.47, 18.7], [-184.62, 18.7]]; for (const f of [full, lite]) {
  const log = walk(f, path, "west-g-garden");
  assert.ok(log.every((p,i)=>i===0||Math.abs(p.y-log[i-1].y)<=0.18),"pavilion threshold exceeds 18 cm");
  assert.ok(log.some((p) => p.supportId === "west-g-pavilion")), near(Math.max(...log.map((p) => p.y)), f.datum - 1.22 + 0.17), near(log.at(-1).y, f.datum - 1.22);
 }
}), test("wall and stair rails reject shortcuts over a drop without trapping the intended route", () => {
 for (const f of [full, lite]) {
  for (const [x, z, id, dx, dz, minX, maxX, minZ, maxZ] of [
   [-184.62, 13.4, "west-g-mid", 5, 0, -184.7, -183.65, 13.3, 13.5], [-184.62, 13.4, "west-g-mid", -5, 0, -185.6, -184.6, 13.3, 13.5],
   [-181.28, 16, "west-g-ramp", -4, 0, -182.05, -181.27, 15.9, 16.1], [-181.28, 16, "west-g-ramp", 4, 0, -181.3, -180.5, 15.9, 16.1], [-189.05, 9.2, "ground", 0, 6, -189.1, -189, 9.2, 10.3],
   [-181.28, 21.64, "west-g-ramp-foot", 6, 0, -181.3, -180.32, 21.5, 21.7], [-186.5, 21.64, "west-g-garden", 0, 6, -186.6, -186.4, 21.6, 23.63]
  ]) { const p = {}; assert.ok(f.mover.place(p, { x, z, id })), f.mover.move(p, dx, dz), assert.ok(p.x >= minX && p.x <= maxX && p.z >= minZ && p.z <= maxZ, JSON.stringify(p)); }
  assert.ok(f.mover.place({}, { x: -182.76, z: 18.74, id: "west-g-garden" }), "V6 h-far camera position");
  const legacy = JSON.parse(readFileSync(new URL("./cpus-walks.json", import.meta.url), "utf8")).walks.find((r) => r.id === "g-h-court"); walk(f, legacy.points, "ground");
 }
}), test("survey uncertainty: if the macro surface no longer aligns, the south gap closes", () => {
 assert.equal(hasWestGardenThreshold(), !0), assert.equal(hasWestGardenThreshold(() => 0), !1), assert.equal(hasWestGardenThreshold(() => NaN), !1); const closed = fixture(!0, { southOpen: !1 });
 assert.equal(closed.surfaces.some((s) => s.id === "west-g-sill"), !1); const p = {};
 assert.ok(closed.mover.place(p, { x: -184.62, z: 21.64, id: "west-g-garden" })), closed.mover.move(p, 0, 6), assert.ok(p.z < 23.7), walk(closed, WEST_WALK);
}), test("south opening connection to CPUS: exact graded seam, sill and back, both mesh resolutions", () => {
 for (const f of [full, lite]) {
  const step = f === lite ? 5 : 3.5, bounds = [-410 + Math.floor(205 / step) * step, -290 + Math.floor(294 / step) * step, -170, 32], mesh = makeCampusGround(T, campusProfile, { bounds, near: bounds, step, refineRects: groundGradeRefinements, cutRects: f.cutRects, material: new T.MeshBasicMaterial() }), ray = new T.Raycaster(), down = new T.Vector3(0, -1, 0), north = new T.Vector3(0, 0, -1), sill = f.surfaces.find((s) => s.id === "west-g-sill");
  for (let i = -50; i <= 50; i++) {
   const x = sill.x + i * 0.0219; ray.set(new T.Vector3(x, 7, 24.0005), down); const turf = ray.intersectObject(mesh)[0].point.y;
   assert.ok(turf < sill.y && sill.y - turf < 0.225, "Exterior mesh not contained at " + x), ray.set(new T.Vector3(x, turf + 3e-4, 24.092), north), assert.ok(ray.intersectObjects(f.roots, !0).some((hit) => Math.abs(hit.point.z - 24) < 1e-5), "Missing exterior seam edge " + x), ray.set(new T.Vector3(x, 7, 23.988), down), assert.ok(ray.intersectObjects(f.roots, !0).some((hit) => Math.abs(hit.point.y - sill.y) < 1e-5));
   const outside = campusGroundHeight(x, 24.001); assert.ok(Math.abs(outside - sill.y) < 0.19);
  }
  for (const offset of [-0.66, -0.324, 0, 0.324, 0.66]) for (const stride of [0.029, 0.084, 0.21]) {
   const x = -184.62 + offset, path = [[x, 21.64], [x, 26.22], [-175.78, 26.22], [-175.78, 24.48], [-174.84, 24.48]]; for (const reverse of [!1, !0]) {
    const visits = reverse ? walk(f, [...path].reverse(), "ground", stride) : walk(f, path, "west-g-garden", stride); assert.ok(visits.some((p) => p.supportId === "west-g-sill"));
    const cross = visits.slice(1).filter((p, i) => p.supportId !== visits[i].supportId); assert.equal(cross.length, 2);
    for (let i = 1; i < visits.length; i++) assert.ok(Math.abs(visits[i].y - visits[i - 1].y) < 0.16);
   }
  }
 }
});
