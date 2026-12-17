import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { installCampusInfill } from "../src/campus-packs/campus-infill.mjs";
import { installCampusRoads } from "../src/campus-packs/campus-roads.mjs";
import { routes } from "../src/campus-packs/infill-routes.mjs";
import { eastLocation } from "../src/campus-packs/infill-east.mjs";
import { SE_YAW, SE_WALK, SA_WALKS } from "../src/campus-packs/east-terraces.mjs";
import { campusPositionSound } from "../src/campus-listener.mjs";
import { WET_AREAS } from "../src/surface-water.mjs";
import { seStudioCaption, seStudioSound } from "../src/campus-packs/se-studios.mjs";
import { guideArrivals, createGuideTravel } from "../src/guide-travel.mjs";
import { campusGroundHeight, campusProfile, worldV7, groundGradeRefinements } from "../src/campus-height.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
import { gradeLegacyScene, makeCampusGround } from "../src/grade-scene.mjs";
import { EAST_PLANTING } from "../src/east-planting.mjs";
import { eastMeshProbe } from "./east-mesh-probe.mjs";
const map = (x, y) => [(x - 725) * 0.34, (y - 625) * 0.34], se = ([u, v]) => eastLocation("SE", u, v, map), approx = (a, b, e = 6e-5) => Math.abs(a - b) < e, area = (m) => (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3 * (m.count ?? 1);
function setup(lite, enabled = !0) {
 const colliders = [], surfaces = [], scene = new T.Group(), present = new T.Group(), after = new T.Group(), cube = new T.BoxGeometry(), mats = /* @__PURE__ */ new Map(), api = {
  scene, after, present, lite, highRelief: !0, scTutorial: !0, seStudios: enabled,
  mat(name, color) { const k = name + color; return mats.has(k) || mats.set(k, new T.MeshStandardMaterial({ name, color })), mats.get(k); },
  box(x, y, z, w, h, d, m, yaw = 0) { const p = new T.Mesh(cube, m); return p.position.set(x, y, z), p.rotation.y = yaw, p.scale.set(w, h, d), scene.add(p), p; },
  block(x, z, w, d, yaw = 0, bounds = {}) { colliders.push({ x, z, w, d, yaw, ...bounds }); }, sign() { }, support(s) { surfaces.push({ ...s }); }
 }, pack = installCampusInfill(T, api, { map, lite, dem: !0 }), studio = (o) => o.name.startsWith("Campus / SE studios /"), cost = [...scene.children, ...present.children, ...after.children].filter((m) => m.isInstancedMesh || m.name === "Campus / tutorial joinery" || studio(m)).reduce((n, m) => n + area(m), 0), meshes = [...scene.children, ...present.children, ...after.children].filter(studio), roads = installCampusRoads(T, api, { recurveMalinja: !0, arcade: !0 });
 gradeLegacyScene(T, { roots: [scene, present, after], grade: campusProfile, lite });
 for (const c of colliders) { const y = campusProfile(...c.gradeAnchor ?? [c.x, c.z]); c.minY !== void 0 && (c.minY += y), c.maxY !== void 0 && (c.maxY += y); }
 for (const s of surfaces) s.y += campusProfile(...s.gradeAnchor); for (const [name, list] of Object.entries(EAST_PLANTING))
  for (const [u, v, size] of list) { const [x, z] = map(u, v), r = size * (name === "palm" ? 0.25 : name === "fig" ? 0.6 : 0.38); colliders.push({ x, z, w: r * 1.15, d: r * 1.15, yaw: 0 }); }
 const field = createSupportField({ ground: campusGroundHeight, surfaces }), mover = createVerticalMover({ field, colliders, world: worldV7 });
 return { scene, present, after, cost, meshes, roads, colliders, surfaces, pack, field, mover, lite };
}
const builds = [setup(!0), setup(!1)], path = (v = 0) => [
 [0, 9], [0, 8.115], [10.25 + v, 8.115 + v], [10.25 + v, 6.43 + v], ...SE_WALK.slice(0, 3).map(([x, z]) => [x + v, z + v]), [0.198 + v, 6.43 + v], [0.198 + v, 4.098 + v], [-4.046 + v, 4.098 + v],
 [-4.046 + v, 0.342 + v], [4.046 + v, 0.342 + v], [4.046 + v, 4.098 + v], [0.198 + v, 4.098 + v]
].map(se), loop = (s) => [[4.046, 0.342], [4.046, -3.599], [9.69, -3.599], [9.69, 1.868], [4.046, 1.868], [4.046, 0.342]].map(([u, v]) => se([s * u, v]));
function walk(mover, pts, id = "ground", height = 1.76, stride = 0.077) {
 const p = { bodyHeight: height }, poses = []; assert.ok(mover.place(p, { x: pts[0][0], z: pts[0][1], id }), id + " start " + pts[0]), poses.push({ ...p });
 for (const [x, z] of [...pts.slice(1), ...pts.slice(0, -1).reverse()]) {
  const dx = x - p.x, dz = z - p.z, n = Math.ceil(Math.hypot(dx, dz) / stride); for (let j = 1; j <= n; j++)
   mover.move(p, dx / n, dz / n), assert.ok(
    approx(p.x, x - dx * (n - j) / n) && approx(p.z, z - dz * (n - j) / n), "slide at " + p.x + "," + p.z + " on " + p.supportId + " toward " + x + "," + z
   ), poses.push({ ...p });
 }
 return assert.equal(p.supportId, id), poses;
}
test("SE: climb all original exterior treads, traverse both studios and their common materials bay", (t) => {
 let samples = 0, largest = 0, paths = 0; for (const { mover } of builds) for (const h of [1.18, 1.76]) for (const stride of [0.071, 0.214]) {
  for (const off of [-0.177, 0, 0.177]) {
   const poses = walk(mover, path(off), "ground", h, stride), chain = poses.map((p) => p.supportId).filter((id, j, a) => id !== a[j - 1]), ascent = [
    "ground", "east-se-foot", ...Array.from({ length: 19 }, (_, i) => "east-se-tread-" + (i + 1)), "east-se-landing", "east-se108-hall", "east-se108-left", "east-se108a", "east-se108-right",
    "east-se108-hall"
   ]; assert.deepEqual(chain, [...ascent, ...ascent.slice(0, -1).reverse()]), samples += poses.length, paths += 2;
   for (let i = 1; i < poses.length; i++) largest = Math.max(largest, Math.abs(poses[i].y - poses[i - 1].y));
  }
  for (const s of [-1, 1]) {
   const id = s < 0 ? "east-se108-left" : "east-se108-right", poses = walk(mover, loop(s), id, h, stride); assert.ok(poses.every((p) => p.supportId === id)), samples += poses.length, paths += 2;
  }
 }
 assert.ok(largest < 0.21), t.diagnostic(paths + " paths / " + samples + " poses / max step " + largest.toFixed(4));
}); const slabIdsByRoute = {
 "sc-main-aisle": ["east-sc-floor"], "sc-table-crossing": ["east-sc-floor"], "se-gallery": ["east-se-breezeway-floor", "east-se004-floor"],
 "se-making": ["east-se-breezeway-floor", "east-se006-floor"], "se-breezeway": ["east-se-breezeway-floor"]
}, slabIds = new Set(Object.values(slabIdsByRoute).flat()); test("SE: verify foot and head against the actual graded triangles; Present + Aftermath audio per support", (t) => {
 const old = routes.filter((r) => slabIdsByRoute[r.id]); for (const sim of builds) {
  const { mover, lite, scene, present, after } = sim; scene.add(makeCampusGround(T, campusProfile, { step: lite ? 5 : 3.5, refineRects: groundGradeRefinements }));
  const common = eastMeshProbe(scene), eraMeshes = [eastMeshProbe(present), eastMeshProbe(after)]; let raised = 0, ground = 0, count = 0, foley = 0; const paths = [
   ...[0, 0.177, -0.177].map((off) => walk(mover, path(off), "ground", 1.76, 0.067)), walk(mover, loop(-1), "east-se108-left"), walk(mover, loop(1), "east-se108-right"),
   ...old.map((r) => walk(mover, r.points))
  ]; for (const poses of paths) for (const p of poses) {
   const { x, y, z, supportId: id } = p, shared = common.at(x, z); for (const era of [0, 1]) {
    const hits = [...shared, ...eraMeshes[era].at(x, z)].sort((a, b) => b.y - a.y), hit = hits.find((h) => h.y > y + 0.199 && h.y < y + 1.763);
    assert.ok(!hit, id + " body cut: " + JSON.stringify({ p, hit })); const contact = hits.find((h) => h.y <= y + 0.199); assert.ok(contact, id + " no floor " + x + "," + z);
    const miss = Math.abs(contact.y - y); id === "ground" ? ground = Math.max(ground, miss) : raised = Math.max(raised, miss);
    const tolerance = id === "ground" ? 0.136 : slabIds.has(id) ? 5e-3 : 0.011; if (assert.ok(miss < tolerance, id + " floor mismatch " + JSON.stringify({ p, contact })), count % 10 === era) {
     const original = campusPositionSound(x, z, 0.4, era, 0, 0), sound = seStudioSound(id, original);
     assert.ok(!WET_AREAS.some(([u, v, w, d]) => Math.abs(x - u) < w / 2 && Math.abs(z - v) < d / 2)), id === "ground" || slabIds.has(id) ? assert.equal(sound, original) : id === "east-se-landing" ? assert.equal(sound.surface, "roofed-concrete") : id.startsWith("east-se108") ? (assert.equal(sound.surface, "tile"), assert.equal(sound.roof, 1)) : assert.equal(sound.surface, "concrete"), assert.ok(Number.isFinite(sound.roof + sound.lateral + sound.train)), foley++;
    }
    count++;
   }
  }
  t.diagnostic((lite ? "Lite " : "Full ") + count + " era columns / " + foley + " sampled steps / peak support error " + raised.toFixed(4) + " / ground " + ground.toFixed(4));
 }
}), test("SE: ground rooms, SA, SC, central court, roads, original return landing and their blockers survive", (t) => {
 let samples = 0; for (const sim of builds) {
  const { mover } = sim; for (const route of routes.filter((r) => r.zoneID.startsWith("east-"))) {
   const from = route.id === "court-sc-se" ? "east-sc-floor" : "ground", poses = walk(mover, route.points, from, 1.76, 0.101); if (samples += poses.length, slabIdsByRoute[route.id]) {
    assert.deepEqual([...new Set(poses.map((p) => p.supportId))], ["ground", ...slabIdsByRoute[route.id]]); for (const [x, z] of route.negative) for (const { id } of mover.field.at(x, z))
     (id === "ground" || slabIds.has(id)) && assert.ok(!mover.place({}, { x, z, id }), "blocked fixture at " + [id, x, z]);
   }
  }
  for (const [, points] of SA_WALKS) { const world = points.map(([u, v]) => eastLocation("SA", u, v, map)); samples += walk(mover, world).length; }
  for (const id of ["east-campus", "east-sa", "east-cafe", "sb-front"]) {
   const road = sim.roads.routes.byId.get(id); samples += walk(mover, road.s.map((s) => road.at(s, 0)), "ground", 1.76, 0.135).length;
  }
  const steps = walk(mover, SE_WALK.map(se));
  assert.ok(steps.some((p) => p.supportId === "east-se-landing")), samples += steps.length, assert.ok(!steps.some((p) => p.supportId.startsWith("east-se108")));
  for (const q of [[0, 6.43], [1.15, 6.43], [-1.45, 6.43]]) { const [x, z] = se(q); assert.ok(mover.place({}, { x, z, id: "ground" })), assert.ok(mover.place({}, { x, z, id: "east-se-landing" })); }
 }
 t.diagnostic(samples + " preserved transit poses");
}), test("SE: grade-gated arrival, preceding landing, through-corridor and desk/rail controls", () => {
 const [x, z] = se([-4.046, 1.96]); assert.ok(approx(x, 331.77288) && approx(z, -37.26768)); const entrance = guideArrivals().find((s) => s.key === "se004"), place = {
  key: "se108", site: entrance.site, detail: "2021 studio interpretation", label: "SE108 \xB7 Studio", x, z, yaw: SE_YAW + 0.692, pitch: -0.087, supportId: "east-se108-left"
 }, rejected = { ...place, key: "old", supportId: "east-se108a" }, view = () => ({ yaw: 0.19, pitch: -0.16, crouched: !1 }); for (const sim of builds) {
  const { mover } = sim, p2 = {}, [u, v] = se([0.198, 6.43]); assert.ok(mover.place(p2, { x: u, z: v, id: "east-se-landing" }));
  const travel = createGuideTravel({ mover, player: p2, nodes: [entrance, place, rejected], readView: view });
  assert.ok(travel.ready("se004")), assert.ok(travel.ready("se108")), assert.ok(!travel.ready("old")), assert.equal(travel.jump("se108").supportId, place.supportId), assert.ok(approx(p2.y, campusProfile(x, z) + 3.778)), assert.equal(travel.jump("old"), null), assert.ok(travel.back()), assert.ok(approx(p2.x, u) && approx(p2.z, v)), assert.equal(p2.supportId, "east-se-landing");
  const [gx, gz] = se([-6, 0]);
  assert.ok(mover.place(p2, { x: gx, z: gz, id: "east-se004-floor" })), assert.equal(travel.jump("se004").supportId, "ground"), assert.ok(travel.back()), assert.equal(p2.supportId, "east-se004-floor"), assert.ok(approx(p2.y, campusProfile(gx, gz) + 0.119)), assert.equal(seStudioCaption("east-se-landing"), null), assert.equal(seStudioCaption("ground"), null), assert.ok(seStudioCaption("east-se108a").displayName.includes("Materials"));
  for (const [a, b, id] of [
   [-7.016, -1.048, "east-se108-left"], [7.016, -1.048, "east-se108-right"], [0, -1.99, "east-se108a"], [0, 2.658, "east-se108a"], [-2.585, 1.759, "east-se108a"], [-7, 3.067, "east-se108-hall"],
   [-1.45, 5.403, "east-se-landing"]
  ]) { const [x2, z2] = se([a, b]); assert.ok(!mover.place({}, { x: x2, z: z2, id }), "solid " + a + "," + b); }
 }
 const off = setup(!0, !1), p = {};
 assert.ok(!off.field.ids.includes(place.supportId)), assert.ok(off.mover.place(p, { x: entrance.x, z: entrance.z, id: "ground" })), assert.ok(!createGuideTravel({ mover: off.mover, player: p, nodes: [place], readView: view }).ready("se108")), assert.ok(walk(off.mover, SE_WALK.map(se)).some((p2) => p2.supportId === "east-se-landing")), assert.equal(off.meshes.length, 0);
}), test("SE: visual layer, material slots and budget, equivalent collisions on both tiers", (t) => {
 const [low, high] = builds; assert.deepEqual(low.colliders, high.colliders), assert.deepEqual(low.surfaces, high.surfaces); for (const sim of builds) {
  const { meshes, cost, pack, lite, scene } = sim; assert.ok(cost < (lite ? 116e3 : 151e3)); const count = pack.stats.count + scene.getObjectByName("Campus / infill tutorial shells").count;
  assert.ok(count < 9300); const labelHeight = (4 + Math.ceil(pack.stats.labels / 5)) * 104; assert.ok(labelHeight <= 2048), assert.ok(meshes.length <= 5);
  const pixels = meshes.find((m) => m.name.endsWith("/ finish boards")).material.map.image.data;
  assert.ok(pixels.length <= 96 * 1024), assert.ok(pixels.every((v, i) => i % 4 === 3 ? v === 255 : !0)), assert.ok(new Set(pixels).size > 100); for (const mesh of meshes) {
   const geo = mesh.geometry; for (const attr of Object.values(geo.attributes)) assert.ok(attr.array.every(Number.isFinite));
   const ids = geo.index.array, v = geo.attributes.position, a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(); for (let j = 0; j < ids.length; j += 3)
    a.fromBufferAttribute(v, ids[j]), b.fromBufferAttribute(v, ids[j + 1]), c.fromBufferAttribute(v, ids[j + 2]), assert.ok(b.sub(a).cross(c.sub(a)).lengthSq() > 1e-18, mesh.name + " invalid tri " + j / 3);
  }
  t.diagnostic((lite ? "Lite " : "Full ") + cost + " infill triangles, including both eras, " + count + " kit instances, " + labelHeight + " px signage");
 }
}), test("SE: no inaccessible room pockets; each passable location has a rendered deck and a clear standing column", (t) => {
 const sim = builds[1], { mover } = sim, checks = [sim.scene, sim.present, sim.after].map(eastMeshProbe), cells = /* @__PURE__ */ new Map(), key = (u, z) => u * 200 + z;
 for (let i = -112; i <= 112; i++) for (let j = -51; j <= 51; j++) {
  const [x, z] = se([i * 0.1, j * 0.1]), d = mover.field.at(x, z).find((s) => s.id.startsWith("east-se108")); if (!d || !mover.open(x, d.y, z)) continue;
  const p = { x, z, y: d.y, supportId: d.id }, triangles = checks.flatMap((check) => check.at(x, z)); assert.ok(triangles.some((q) => approx(q.y, p.y, 32e-4)), p.supportId + " floor " + x + "," + z);
  const clip = triangles.find((q) => q.y > p.y + 0.034 && q.y < p.y + 1.76); assert.ok(!clip, JSON.stringify({ i, j, p, clip })), cells.set(key(i, j), p);
 }
 const list = [key(2, 48)], visited = new Set(list), edge = (p, q) => {
  const r = { ...p }; return mover.move(r, q.x - p.x, q.z - p.z), approx(r.x, q.x) && approx(r.z, q.z) && approx(r.y, q.y) && r.supportId === q.supportId;
 }; for (let i = 0; i < list.length; i++) {
  const a = list[i], p = cells.get(a); for (const d of [-200, 200, -1, 1]) { const b = a + d, q = cells.get(b); !q || visited.has(b) || !edge(p, q) || !edge(q, p) || (list.push(b), visited.add(b)); }
 }
 assert.equal(visited.size, cells.size), assert.equal(new Set(list.map((k) => cells.get(k).supportId)).size, 4), t.diagnostic(list.length + " connected 0.1 m standing samples, both timelines");
});
