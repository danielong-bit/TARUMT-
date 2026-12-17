import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { installCampusInfill } from "../src/campus-packs/campus-infill.mjs";
import { installCampusRoads } from "../src/campus-packs/campus-roads.mjs";
import { routes } from "../src/campus-packs/infill-routes.mjs";
import { eastLocation } from "../src/campus-packs/infill-east.mjs";
import { eastMeshProbe } from "./east-mesh-probe.mjs";
import { SC_TUTORIAL_VISIT, scTutorialCaption, withScTutorial } from "../src/campus-packs/sc-tutorial.mjs";
import { guideArrivals, createGuideTravel } from "../src/guide-travel.mjs";
import { campusGroundHeight, campusProfile, worldV7, groundGradeRefinements } from "../src/campus-height.mjs";
import { gradeLegacyScene, makeCampusGround } from "../src/grade-scene.mjs";
import { createVerticalMover, createSupportField } from "../src/vertical-motion.mjs";
import { EAST_PLANTING } from "../src/east-planting.mjs";
const map = (x, y) => [(x - 725) * 0.34, (y - 625) * 0.34], local = (code, u, v) => eastLocation(code, u, v, map), eastPins = () => guideArrivals().filter((s) => ["sa", "sc", "se004"].includes(s.key)), near = (x, z, d = 2e-4) => assert.ok(Math.abs(x - z) < d, x + " != " + z);
function create(lite) {
 const colliders = [], labels = [], scene = new T.Group(), surfaces = [], mats = /* @__PURE__ */ new Map(), boxGeo = new T.BoxGeometry(), api = {
  lite, scene, after: new T.Group(), present: new T.Group(), highRelief: !0, scTutorial: !0,
  box(x, y, z, w, h, d, m, ang = 0) { const g = new T.Mesh(boxGeo, m); return g.position.set(x, y, z), g.scale.set(w, h, d), g.rotation.y = ang, scene.add(g), g; },
  sign: (label, x, y, z) => labels.push([label, x, y, z]),
  mat: (name, color) => { let m = mats.get(name + color); return m || (m = new T.MeshStandardMaterial({ name, color }), mats.set(name + color, m)), m; },
  block: (x, z, w, d, yaw = 0, opts = {}) => colliders.push({ x, z, w, d, yaw, ...opts }), support: (s) => surfaces.push({ ...s })
 }, pack = installCampusInfill(T, api, { map, lite, dem: !0 }), cost = scene.children.filter((x) => x.isInstancedMesh || x.name === "Campus / tutorial joinery").reduce((s, o) => s + (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3 * (o.count ?? 1), 0), roads = installCampusRoads(T, api, { recurveMalinja: !0, arcade: !0 }), stats = gradeLegacyScene(T, { roots: [scene], grade: campusProfile, lite });
 for (const c of colliders) { const y = campusProfile(...c.gradeAnchor ?? [c.x, c.z]); c.minY !== void 0 && (c.minY += y), c.maxY !== void 0 && (c.maxY += y); }
 for (const s of surfaces) s.y += campusProfile(...s.gradeAnchor); for (const [name, list] of Object.entries(EAST_PLANTING))
  for (const [u, v, size] of list) { const [x, z] = map(u, v), r = size * (name === "palm" ? 0.25 : name === "fig" ? 0.6 : 0.38); colliders.push({ x, z, w: r * 1.15, d: r * 1.15, yaw: 0 }); }
 const field = createSupportField({ ground: campusGroundHeight, surfaces }), mover = createVerticalMover({ field, colliders, world: worldV7 });
 return { scene, cost, pack, stats, labels, colliders, surfaces, mover, field, lite, roads };
}
function walk({ mover }, route2, speed = 0.068, bodyHeight = 1.76) {
 const { id, points } = route2, p = { bodyHeight }; assert.ok(mover.place(p, { x: points[0][0], z: points[0][1], id: route2.idStart }), id + " blocked start " + points[0]);
 const poses = [{ ...p }], trip = points.concat(points.slice(0, -1).reverse()); for (let i = 1; i < trip.length; i++) {
  const a = trip[i - 1], b = trip[i], dx = b[0] - a[0], dz = b[1] - a[1], n = Math.ceil(Math.hypot(dx, dz) / speed); for (let j = 1; j <= n; j++) {
   const x = a[0] + dx * j / n, z = a[1] + dz * j / n;
   mover.move(p, dx / n, dz / n), assert.ok(Math.hypot(p.x - x, p.z - z) < 4e-5, id + " drift at " + JSON.stringify({ p, x, z, i, j })), poses.push({ ...p });
  }
 }
 return near(poses[0].y, p.y, 0.12), poses;
}
const sc = (x, z) => local("SC", x, z), sid = (v) => "sc-tutorial-" + v, sims = [create(!0), create(!1)], route = (v = 0) => ({ id: "SC-" + v, points: [
 [0, 8], [0, 7.09], [-21.19 + v, 7.09], [-21.19 + v, -0.845 + v], [-19.21 + v, -0.845 + v], [-19.21 + v, 4.226 + v], [-10.072 + v, 4.226 + v], [-10.072 + v, -0.69 + v], [-16.985 + v, -0.69 + v]
].map((p) => sc(...p)) }), circulation = { id: "SC-loop", points: [
 [-16.998, -0.69], [-16.998, -4.141], [-10.935, -4.141], [-10.935, 2.834], [-16.998, 2.834], [-16.998, -0.69]
].map((p) => sc(...p)), idStart: sid("room") }, circulationLow = { id: "SC-under", points: [
 [0, 0.746], [-19.21, 0.746], [-19.21, -0.815], [-22.97, -0.815], [-22.97, 6.98], [-19.21, 6.98], [-19.21, 0.746]
].map((p) => sc(...p)), idStart: "east-sc-floor" }, gallery = { id: "SC-gallery", points: [[-19.21, 4.226], [17.04, 4.226]].map((p) => sc(...p)), idStart: sid("bridge") }, old = routes.filter((r) => r.zoneID === "east-sc");
test("SC: controlled campus data: same supports in both modes and usable on-frame label budget", (t) => {
 const [light, full] = sims; assert.deepEqual(light.surfaces, full.surfaces), assert.deepEqual(light.colliders, full.colliders); for (const sim of sims) {
  const deck = sim.surfaces.filter((s) => s.id.startsWith(sid(""))); assert.equal(deck.length, 29); const labels = sim.labels.filter(([v]) => v.includes("TUTORIAL ROOM"));
  assert.equal(labels.length, 2), assert.ok(labels.every(([v]) => /Illustrative|Representative/.test(v))); const chairs = sim.scene.getObjectByName("Campus / infill tutorial shells");
  assert.equal(chairs.count, 32), assert.ok(chairs.instanceColor.array.every(Number.isFinite)); const joinery = sim.scene.getObjectByName("Campus / tutorial joinery");
  assert.ok(sim.cost < (sim.lite ? 116e3 : 151e3), "triangle budget " + sim.cost), assert.ok(sim.pack.stats.count + chairs.count < 9300); for (const trim of [chairs.geometry, joinery.geometry]) {
   for (const a of Object.values(trim.attributes)) assert.ok(a.array.every(Number.isFinite));
   const pt = trim.attributes.position, idx = trim.index, p = new T.Vector3(), q = new T.Vector3(), r = new T.Vector3(); for (let j = 0; j < idx.count; j += 3)
    p.fromBufferAttribute(pt, idx.getX(j)), q.fromBufferAttribute(pt, idx.getX(j + 1)), r.fromBufferAttribute(pt, idx.getX(j + 2)), assert.ok(q.sub(p).cross(r.sub(p)).lengthSq() > 1e-18);
  }
  const h = (3 + Math.ceil(sim.pack.stats.labels / 5)) * 104;
  assert.ok(h <= 2048), t.diagnostic([sim.lite ? "lite" : "full", sim.cost + " triangles", sim.pack.stats.count + chairs.count + " instances", h + " px signage"].join(" / "));
 }
}), test("SC: from the original caf\xE9 pin to a classroom and back via each of two flights", (t) => {
 let n = 0, worst = 0; for (const sim of sims) for (const body of [1.18, 1.76]) for (const v of [-0.165, 0, 0.165]) for (const speed of [0.076, 0.191]) {
  const poses = walk(sim, route(v), speed, body); n += poses.length; const steps = poses.filter((p, i) => p.supportId !== poses[i - 1]?.supportId).map((p) => p.supportId), expect = [
   "ground", sid("toe"), ...Array.from({ length: 12 }, (_, j) => sid("step-" + (j + 1))), sid("turn"), ...Array.from({ length: 12 }, (_, j) => sid("step-" + (j + 13))), sid("bridge"), sid("gallery"),
   sid("room")
  ]; assert.deepEqual(steps, expect.concat(expect.slice(0, -1).reverse())); const change = (p) => p.y - poses[0].y; near(Math.max(...poses.map(change)), 4.21);
  for (let j = 1; j < poses.length; j++) worst = Math.max(worst, Math.abs(poses[j].y - poses[j - 1].y));
 }
 assert.ok(worst < 0.179), t.diagnostic(n + " samples across two 12-step flights, both directions; largest height change " + worst.toFixed(4));
}), test("SC: door, central and window aisles, caf\xE9, gallery + underpass; no head clips or unrendered raised contacts", (t) => {
 for (const sim of sims) {
  sim.scene.add(makeCampusGround(T, campusProfile, { step: sim.lite ? 5 : 3.5, refineRects: groundGradeRefinements })); const check = eastMeshProbe(sim.scene); let hits = 0, base = 0, err = 0;
  const [cx, cz] = sc(0, 0); for (const r of [route(), route(-0.169), route(0.169), circulation, circulationLow, gallery, ...old]) {
   const poses = walk(sim, r, 0.065); for (const p of poses) {
    if (r === circulationLow || old.includes(r)) {
     const onSlab = Math.abs(p.x - cx) <= 18.04001 && Math.abs(p.z - cz) <= 5.49501; assert.equal(p.supportId, onSlab ? "east-sc-floor" : "ground"), onSlab && near(p.y, campusProfile(cx, cz) + 0.099);
    }
    const visible = check.at(p.x, p.z); hits++; const head = visible.find((v) => v.y > p.y + 0.199 && v.y < p.y + 1.762); assert.ok(!head, r.id + " head clip : " + JSON.stringify({ p, head }));
    const contact = visible.find((v) => v.y <= p.y + 0.199); assert.ok(contact, r.id + " gap below: " + JSON.stringify(p)); const e = Math.abs(contact.y - p.y);
    p.supportId !== "ground" ? (err = Math.max(err, e), assert.ok(e < 0.011, r.id + " unsupported: " + JSON.stringify({ p, contact }))) : (base = Math.max(base, e), assert.ok(e < 0.124, r.id + " ground miss " + e));
   }
  }
  t.diagnostic(hits + " visual checks; biggest slab/support contact error " + err.toFixed(4) + " m, ground " + base.toFixed(4) + " m");
 }
}), test("SC: ordinary lower-level movement remains possible below the returning flight; no stair shortcuts or clipping through the desks", () => {
 for (const { mover } of sims) {
  let place = function(u, v, id = "ground") { const [x, z] = sc(u, v), p2 = {}; return mover.place(p2, { x, z, id }) ? p2 : null; };
  for (const [u, v] of [[-21.19, 0.75], [-20.224, 0.76], [-15.35, 2.37], [-4.4, 4.41]]) assert.equal(place(u, v), null);
  for (const [u, v] of [[-19.21, 0.746], [-19.21, -0.76], [-21.19, -0.76], [-19.21, 4.352]]) assert.ok(place(u, v));
  for (const [u, v] of [[-12.19, 1.32], [-13.53, -2.79], [-9.8, -3.16], [-16.06, 1.6]]) assert.equal(place(u, v, sid("room")), null);
  for (const [u, v] of [[-14.139, -0.69], [-16.91, -0.69], [-10.217, 2.02]]) assert.ok(place(u, v, sid("room"))); const p = place(-21.19, 2.551, sid("step-4"));
  assert.ok(p), mover.move(p, 2.35, 0), assert.ok(p.x < sc(-20.6, 0)[0]), assert.equal(p.supportId, sid("step-4")); const below = place(-19.21, 0.746);
  mover.move(below, -2.4, 0), assert.ok(below.x > sc(-19.879, 0)[0]), assert.equal(below.supportId, "ground");
 }
}), test("SC: map arrival works on its own deck only; stale support rejected; jump and return to the stair", () => {
 const [x, z] = sc(-16.998, -0.69), node = SC_TUTORIAL_VISIT;
 near(node.x, x), near(node.z, z), assert.equal(node.supportId, sid("room")), assert.equal(scTutorialCaption("ground"), null), assert.equal(scTutorialCaption(node.supportId).displayName, node.label), assert.equal(scTutorialCaption("east-se-landing"), null), assert.match(scTutorialCaption(sid("step-12")).displayName, /Illustrative/);
 const unmodified = eastPins(); assert.equal(withScTutorial(unmodified, { ids: ["ground"] }), unmodified); for (const { mover } of sims) {
  const first = walkStart(), p = {}; assert.ok(mover.place(p, first)); const view = () => ({ yaw: 0, pitch: 0, crouched: !1 }), nodes = withScTutorial(unmodified, mover.field);
  assert.equal(withScTutorial(nodes, mover.field), nodes), assert.equal(nodes.length, unmodified.length + 1), assert.deepEqual(nodes.slice(0, -1), unmodified);
  const [ground, upper] = nodes.filter((n) => n.site === node.site); assert.equal(ground.key, "sc"), assert.equal(ground.supportId, "ground"), assert.equal(upper, node);
  const tr = createGuideTravel({ mover, player: p, readView: view, nodes: [...nodes, { ...node, key: "old", supportId: sid("absent") }] }); for (const next of [...eastPins(), node])
   assert.ok(tr.ready(next.key)), assert.ok(tr.jump(next.key)), assert.equal(p.supportId, next.supportId), assert.equal(tr.jump("old"), null), assert.ok(tr.back()), near(p.x, first.x), near(p.z, first.z), assert.equal(p.supportId, first.id);
 }
 function walkStart() { const [x2, z2] = sc(-19.21, 0.746); return { x: x2, z: z2, id: sid("step-15") }; }
}), test("SC: the East loop and south covered walk remain open after side stair installation", (t) => {
 let n = 0; for (const id of ["east-campus", "east-cafe"]) {
  const q = sims[0].roads.routes.byId.get(id); for (const offset of [-0.3, 0, 0.3]) n += walk(sims[0], { id, points: q.s.map((s) => q.at(s, offset)) }, 0.099).length;
 }
 t.diagnostic(n + " path/road samples");
});
