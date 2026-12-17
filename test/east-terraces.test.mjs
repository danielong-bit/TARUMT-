import { test } from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { installCampusInfill } from "../src/campus-packs/campus-infill.mjs";
import { installCampusRoads } from "../src/campus-packs/campus-roads.mjs";
import { routes } from "../src/campus-packs/infill-routes.mjs";
import { eastLocation } from "../src/campus-packs/infill-east.mjs";
import { SA_WALKS, SE_WALK } from "../src/campus-packs/east-terraces.mjs";
import { EAST_LEVELS } from "../src/campus-packs/east-profile.mjs";
import { guideArrivals, createGuideTravel } from "../src/guide-travel.mjs";
import { campusGroundHeight, campusProfile, worldV7, groundGradeRefinements } from "../src/campus-height.mjs";
import { gradeLegacyScene, makeCampusGround } from "../src/grade-scene.mjs";
import { createVerticalMover, createSupportField } from "../src/vertical-motion.mjs";
import { EAST_PLANTING } from "../src/east-planting.mjs";
import { gate7Arrival, gate7Walk } from "./east-gate7-walk.mjs";
const map = (x, y) => [(x - 725) * 0.34, (y - 625) * 0.34], local = (code, u, v) => eastLocation(code, u, v, map), eastPins = () => guideArrivals().filter((s) => ["sa", "sc", "se004"].includes(s.key)), near = (x, z, d = 2e-4) => assert.ok(Math.abs(x - z) < d, x + " != " + z);
function create(lite) {
 const colliders = [], labels = [], scene = new T.Group(), surfaces = [], mats = /* @__PURE__ */ new Map(), boxGeo = new T.BoxGeometry(), api = {
  lite, scene, after: new T.Group(), present: new T.Group(), highRelief: !0,
  box(x, y, z, w, h, d, m, ang = 0) { const g = new T.Mesh(boxGeo, m); return g.position.set(x, y, z), g.scale.set(w, h, d), g.rotation.y = ang, scene.add(g), g; },
  sign: (label, x, y, z) => labels.push([label, x, y, z]),
  mat: (name, color) => { let m = mats.get(name + color); return m || (m = new T.MeshStandardMaterial({ name, color }), mats.set(name + color, m)), m; },
  block: (x, z, w, d, yaw = 0, opts = {}) => colliders.push({ x, z, w, d, yaw, ...opts }), support: (s) => surfaces.push({ ...s })
 }, pack = installCampusInfill(T, api, { map, lite, dem: !0 }), roads = installCampusRoads(T, api, { recurveMalinja: !0, arcade: !0 }), stats = gradeLegacyScene(T, { roots: [scene], grade: campusProfile, lite });
 for (const c of colliders) { const y = campusProfile(...c.gradeAnchor ?? [c.x, c.z]); c.minY !== void 0 && (c.minY += y), c.maxY !== void 0 && (c.maxY += y); }
 for (const s of surfaces) s.y += campusProfile(...s.gradeAnchor); for (const [name, list] of Object.entries(EAST_PLANTING))
  for (const [u, v, size] of list) { const [x, z] = map(u, v), r = size * (name === "palm" ? 0.25 : name === "fig" ? 0.6 : 0.38); colliders.push({ x, z, w: r * 1.15, d: r * 1.15, yaw: 0 }); }
 const field = createSupportField({ ground: campusGroundHeight, surfaces }), mover = createVerticalMover({ field, colliders, world: worldV7 });
 return { scene, pack, stats, labels, colliders, surfaces, mover, field, lite, roads };
}
const itinerary = [
 ...routes.filter((r) => r.zoneID.startsWith("east-")).map((r) => r.id === "court-sc-se" ? { ...r, startSupport: "east-sc-floor" } : r),
 ...SA_WALKS.map(([key, line]) => ({ id: "sa-" + key, points: line.map((q) => local("SA", ...q)) })), { id: "se-return", points: SE_WALK.map((q) => local("SE", ...q)) }
], sims = [create(!0), create(!1)];
function walk({ mover }, route, speed = 0.068, bodyHeight = 1.76) {
 const { id, points, startSupport = "ground" } = route, p = { bodyHeight }; assert.ok(mover.place(p, { x: points[0][0], z: points[0][1], id: startSupport }), id + " blocked start " + points[0]);
 const poses = [{ ...p }], trip = points.concat(points.slice(0, -1).reverse()); for (let i = 1; i < trip.length; i++) {
  const a = trip[i - 1], b = trip[i], dx = b[0] - a[0], dz = b[1] - a[1], n = Math.ceil(Math.hypot(dx, dz) / speed); for (let j = 1; j <= n; j++) {
   const x = a[0] + dx * j / n, z = a[1] + dz * j / n;
   mover.move(p, dx / n, dz / n), assert.ok(Math.hypot(p.x - x, p.z - z) < 4e-5, id + " drift at " + JSON.stringify({ p, x, z, i, j })), poses.push({ ...p });
  }
 }
 return near(poses[0].y, p.y, 1e-3), assert.equal(p.supportId, startSupport), poses;
}
test("V7 East: high SC terrace, middle SE and low SA agree with intact block floors and unchanged approaches", () => {
 for (const [code, level, halfW, halfD] of [
  ["SC", "north", 18.05, 5.51], ["SD", "north", 16.4, 5.73], ["SE", "middle", 16.44, 5.77], ["SA", "south", 13.36, 5.68], ["SB", "south", 17.34, 6.85], ["SF", "south", 6.16, 6.21]
 ]) for (let x = -halfW; x <= halfW + 0.01; x += halfW / 12) for (let z = -halfD; z <= halfD + 0.01; z += halfD / 7)
  near(campusProfile(...local(code, x, z)), EAST_LEVELS[level]);
 assert.deepEqual(sims[0].surfaces, sims[1].surfaces), assert.deepEqual(sims[0].colliders, sims[1].colliders); const delta = campusProfile(...local("SC", 0, 0)) - campusProfile(...local("SA", 0, 0));
 near(delta, 2.25);
}), test("V7 East: three original guide pins allow stride, reversal and map return on ground", () => {
 for (const sim of sims) {
  const { mover } = sim, p = {}, nodes = eastPins(); assert.equal(nodes.length, 3), assert(mover.place(p, { x: nodes[0].x, z: nodes[0].z }));
  const travel = createGuideTravel({ mover, player: p, nodes, readView: () => ({ yaw: 0, pitch: 0, crouched: !1 }) }); for (const n of nodes)
   assert.deepEqual(mover.field.at(n.x, n.z).map((s) => s.id), ["ground"]), assert.ok(travel.ready(n.key), n.key + " not ready"), assert.ok(travel.jump(n.key)), assert.equal(p.supportId, "ground"), assert.ok(travel.back()), near(p.x, nodes[0].x), near(p.z, nodes[0].z);
 }
}); for (const route of itinerary) test("V7 East: reversible " + route.id, (t) => {
 for (const sim of sims) for (const [n, h] of [[0.068, 1.76], [0.173, 1.18]]) {
  const poses = walk(sim, route, n, h), ids = [...new Set(poses.map((p) => p.supportId))], hs = poses.map((p) => p.y), rise = Math.max(...hs) - Math.min(...hs);
  route.id === "sa-main" && (assert.equal(ids.filter((k) => k.includes("-riser-")).length, 5), assert.ok(rise > 0.54)), route.id === "sa-ramp" && (assert.ok(ids.includes("east-sa-apron-ramp")), assert.ok(rise > 0.54)), route.id === "sa-west" && (assert.ok(ids.includes("east-sa-west-link")), assert.ok(rise > 0.54)), route.id === "se-return" && (assert.equal(ids.filter((k) => k.includes("-tread-")).length, 19), assert.ok(ids.includes("east-se-landing")), assert.ok(rise > 3.5)), route.id === "court-sc-se" && assert.ok(rise > 2.2), sim.lite && n === 0.068 && t.diagnostic(route.id + " " + poses.length + " samples; span " + rise.toFixed(4) + "; " + ids.length + " floor IDs");
 }
}); test("V7 East: SA guards, SE stair cheeks and occupied stalls stop ground walk; underpass stays open", () => {
 for (const { mover } of sims) {
  for (const [code, u, z] of [["SA", -8, 7.959], ["SA", 4.855, 9.13], ["SE", 6.8, 6.43], ["SE", 6.8, 5.753], ["SC", 3.17, 2.37], ["SC", 2.2, -3.22]]) {
   const [x, k] = local(code, u, z); assert.equal(mover.place({}, { x, z: k }), !1, [code, u, z] + " unblocked");
  }
  for (const [u, z] of [[0, 6.43], [1.15, 6.43], [-1.45, 6.43]]) {
   const [x, k] = local("SE", u, z), p = {};
   assert.ok(mover.place(p, { x, z: k })), assert.equal(p.supportId, "ground"), assert.ok(mover.place(p, { x, z: k, id: "east-se-landing" })), near(p.y, campusProfile(x, k) + 3.715), mover.move(p, Math.sin(0.151) * 1.64, Math.cos(0.151) * 1.64), assert.equal(p.supportId, "east-se-landing");
  }
 }
}), test("V7 East: two-way arrival, road loop, flank and footway centre-lines stay open with installed rails", (t) => {
 const sim = sims[0]; let samples = 0; for (const id of ["east-campus", "east-sa", "east-cafe", "sb-front"]) {
  const path = sim.roads.routes.byId.get(id);
  for (const offset of [-0.3, 0, 0.3]) { const line = path.s.map((s) => path.at(s, offset)); samples += walk(sim, { id: id + "/" + offset, points: line }, 0.111).length; }
 }
 t.diagnostic(samples + " road samples");
}), test("V7 East: bound sampled ground slope below the mover lockout", (t) => {
 let max = 0, bad = 0, worst; for (let x = 242; x < 372; x += 0.25) for (let z = -80; z < 26; z += 0.25) {
  const y = campusProfile(x, z), grad = Math.hypot(campusProfile(x + 0.08, z) - y, campusProfile(x, z + 0.08) - y) / 0.08; grad > max && (max = grad, worst = [x, z]), grad > 0.798 && bad++;
 }
 t.diagnostic("peak " + max.toFixed(4) + " at " + worst + "; lockouts " + bad), assert.equal(bad, 0);
});
import { eastMeshProbe } from "./east-mesh-probe.mjs";
test("V7 East: SE breezeway has a paved threshold to the existing shaded walk", (t) => {
 for (const sim of sims) {
  const terrain = makeCampusGround(T, campusProfile, { step: sim.lite ? 5 : 3.5, refineRects: groundGradeRefinements }); sim.scene.add(terrain); try {
   const check = eastMeshProbe(sim.scene), [cx, cz] = local("SE", 0, 0); let count = 0; const floor = "east-se-breezeway-floor"; for (const [u, vEnd] of [[-0.31, 8.2], [0, 9.1], [0.31, 10.08]]) {
    const points = [local("SE", u, vEnd), local("SE", u, 5.45)], poses = walk(sim, { id: "se-front-threshold", points }, 0.037); for (const [i, p] of poses.entries()) {
     const hits = check.at(p.x, p.z), paving = hits.find((q) => q.y <= p.y + 0.17), v = (p.x - cx) * Math.sin(0.151) + (p.z - cz) * Math.cos(0.151);
     assert.equal(p.supportId, v < 5.71501 ? floor : "ground"), p.supportId === floor ? assert.ok(paving && Math.abs(paving.y - p.y) < 5e-3, "slab contact mismatch") : assert.ok(paving && paving.y - p.y > 0.035, "missing paving at " + JSON.stringify({ p, paving })), i && assert.ok(Math.abs(p.y - poses[i - 1].y) < 0.12, "threshold step exceeds the existing slab"), assert.ok(!hits.some((q) => q.y > p.y + 0.17 && q.y < p.y + 1.77), "added knee/head obstruction"), count++;
    }
   }
   for (const [v, id] of [[5.714, floor], [5.716, "ground"], [5.724, "ground"], [5.726, "ground"]]) {
    const [x, z] = local("SE", 0, v), support = sim.field.at(x, z); assert.equal(support.some((s) => s.id === floor), id === floor); const at = support.find((s) => s.id === id); assert.ok(at);
    const paving = check.at(x, z).find((q) => q.y <= at.y + 0.17); assert.ok(paving && paving.y >= campusGroundHeight(x, z) + 0.035, "seam has bare turf");
   }
   t.diagnostic(count + " bidirectional contacts in " + (sim.lite ? "Lite" : "Full"));
  } finally {
   sim.scene.remove(terrain), terrain.geometry.dispose();
  }
 }
}), test("V7 East: triangle proof for approach grades, actual visible treads and standing clearance", (t) => {
 for (const sim of sims) {
  const ground = makeCampusGround(T, campusProfile, { step: sim.lite ? 5 : 3.5, refineRects: groundGradeRefinements }); sim.scene.add(ground); const check = eastMeshProbe(sim.scene);
  let count = 0, maxSupport = 0, max = 0, worst, head = [], sink = []; for (const route of itinerary) {
   const poses = walk(sim, route, 0.084); for (const p of poses.slice(0, Math.ceil(poses.length / 2))) {
    const hits = check.at(p.x, p.z); count++; const over = hits.filter((q) => q.y > p.y + 0.207 && q.y < p.y + 1.768); over.length && head.length < 20 && head.push([route.id, p, over[0]]);
    const feet = hits.filter((q) => q.y <= p.y + 0.204); if (feet.length === 0) { sink.push([route.id, p]); continue; }
    const miss = Math.abs(feet[0].y - p.y);
    miss > max && (max = miss, worst = [route.id, p, feet.slice(0, 2)]), p.supportId !== "ground" && (maxSupport = Math.max(maxSupport, miss)), miss > 0.138 && sink.length < 6 && sink.push([route.id, p, feet[0]]);
   }
  }
  t.diagnostic(JSON.stringify({ lite: sim.lite, count, triangles: check.count, maxSupport, max, worst, head, sink: sink.slice(0, 3) })), assert.equal(head.length, 0), assert.equal(sink.length, 0), assert.ok(maxSupport < 0.012, "Support top and mesh disagree by " + maxSupport);
 }
}), test("V7 East: pavement is continuous from all three SA toes to the legacy crosswalk; no hidden lower passage or front-face self-shadow", (t) => {
 const links = [ ["main", [0, 8.584], [0, 13.977]], ["ramp", [-2.88, 11.78], [-2.88, 14.84]], ["west", [-13.126, 11.335], [-15.707, 15.628]] ]; for (const sim of sims) {
  const { mover, scene } = sim, check = eastMeshProbe(scene), cross = sim.roads.routes.byId.get("east-sa"), cover = scene.getObjectByName("East \xB7 shaded longitudinal court");
  assert.equal(cover.material.shadowSide, T.BackSide), assert.ok(cover.castShadow && cover.receiveShadow);
  for (const [x, z] of [[0, 0], [0, 6.4], [3.6, 6.35]]) { const [wx, wz] = local("SA", x, z); assert.equal(mover.place({}, { x: wx, z: wz, id: "ground" }), !1, "hidden floor below raised porch"); }
  let n = 0; for (const [name, [u, v], [a, b]] of links) {
   const l = Math.hypot(a - u, b - v); for (const offset of [-0.411, 0, 0.411]) {
    const route = [[a, b], [u, v]].map(([x, z]) => local("SA", x + offset * (b - v) / l, z - offset * (a - u) / l));
    assert.ok(cross.nearest(route[0]).distance < cross.half, name + " strip misses the legacy path"); for (const p of walk(sim, { id: "paved-" + name, points: route }, 0.038)) {
     const ground = campusProfile(p.x, p.z), visible = check.at(p.x, p.z).find((q) => q.y <= ground + 0.157);
     assert.ok(visible && visible.y > ground + 0.03, name + " has a turf gap: " + JSON.stringify([visible, p])), n++;
    }
   }
  }
  t.diagnostic((sim.lite ? "lite" : "full") + " paved apron samples: " + n);
 }
}), test("V7 East: SA slab corners and SE downhill toe cannot be entered from below; approach lane fits off-centre walkers", () => {
 for (const sim of sims) {
  for (const [code, u, v] of [["SA", -13.566, 5.574], ["SA", 13.566, -5.574], ["SE", 8.687, 7.253], ["SE", 8.925, 7.253], ["SE", 9.282, 7.134]]) {
   const [x, z] = local(code, u, v); assert.equal(sim.mover.place({}, { x, z, id: "ground" }), !1, "ground inside " + [code, u, v]);
  }
  for (const offset of [-0.295, 0, 0.295]) {
   const poses = walk(sim, { id: "se-offset-" + offset, points: [[10.25, 6.43], ...SE_WALK].map(([x, z]) => local("SE", x, z + offset)) }, 0.071);
   assert.equal(poses.filter((s) => s.supportId === "east-se-landing").length > 0, !0); const ids = new Set(poses.filter((s) => s.supportId.includes("-tread-")).map((s) => s.supportId));
   assert.equal(ids.size, 19);
  }
 }
}), test("Gate 7: inward stride, SA stair, SE004 gallery and Casuarina counter connect both ways", (t) => {
 for (const sim of sims) {
  const p = {}, start = eastPins().find((n) => n.key === "sc"); assert.ok(sim.mover.place(p, start));
  const travel = createGuideTravel({ mover: sim.mover, player: p, nodes: [gate7Arrival], readView: () => ({ yaw: 0, pitch: 0 }) });
  assert.ok(travel.ready("gate-7")), assert.ok(travel.jump("gate-7")), near(p.x, gate7Walk[0][0]), near(p.z, gate7Walk[0][1]), assert.ok(travel.back()), near(p.x, start.x), near(p.z, start.z);
  for (const [stride, body] of [[0.072, 1.76], [0.171, 1.18]]) {
   const poses = walk(sim, { id: "gate-7", points: gate7Walk }, stride, body), gallery = routes.find((r) => r.id === "se-gallery").points.at(-1);
   assert.ok(poses.some((p2) => Math.hypot(p2.x - gallery[0], p2.z - gallery[1]) < 1e-3)), assert.deepEqual(gate7Walk.at(-1), routes.find((r) => r.id === "sc-main-aisle").points.at(-1));
   const steps = poses.filter((s, i) => s.supportId !== poses[i - 1]?.supportId && s.supportId.startsWith("east-sa-riser-"));
   assert.deepEqual(steps.map((s) => Number(s.supportId.at(-1))), [1, 2, 3, 4, 5, 5, 4, 3, 2, 1]); const peak = poses.slice(1).reduce((m, s, i) => Math.max(m, Math.abs(s.y - poses[i].y)), 0);
   assert.ok(peak < 0.15, "unexpected jump: " + peak), assert.ok(Math.max(...poses.map((s) => s.y)) - poses[0].y > 4.85, "missed upper caf\xE9 terrace"), t.diagnostic((sim.lite ? "lite" : "full") + " / " + body + " body: " + poses.length + " poses; max rise " + peak.toFixed(4));
  }
 }
}), test("Gate 7 to SA: both posts of the clipped curb rail sit on paving, its bars stop walkers, both ends stay passable", () => {
 const ends = [[258.89757, 0.93193], [256.15977, 0.66956]], [[ax, az], [bx, bz]] = ends, L = Math.hypot(bx - ax, bz - az), u = (bx - ax) / L, v = (bz - az) / L, mark = (t, k = 0) => [ax + u * t - v * k, az + v * t + u * k];
 for (const { scene, mover } of sims) {
  const mesh = eastMeshProbe(scene); for (const [x, z] of ends) {
   const y = campusGroundHeight(x, z), hits = mesh.at(x, z), road = hits.find((h) => h.name.endsWith(":0") && h.y - y > 0.075 && h.y - y < 0.15);
   assert.ok(road, "expected roadside paving at " + [x, z]); const post = hits.filter((h) => h.name.endsWith(":1")).map((h) => h.y - y);
   assert.ok(post.some((h) => h > 0.96 && h < 0.98), "no post at " + [x, z]), assert.ok(post.some((h) => h > -0.08 && h < road.y - y - 3e-3), "unsupported rail foot at " + [x, z]);
  }
  for (const t of [0, L * 0.25, L * 0.5, L * 0.75, L]) for (const side of [-1, 1]) {
   const [x, z] = mark(t, side), p = {}; assert.ok(mover.place(p, { x, z })); for (let i = 0; i < 20; i++) mover.move(p, v * side * 0.1, -u * side * 0.1);
   const along = ((p.z - az) * u - (p.x - ax) * v) * side; assert.ok(along > 0.3 && along < 0.46, "walked through or stopped short at " + t + " / " + side);
  }
  for (const t of [-0.62, L + 0.62]) {
   const step = mark(t, 1), [x, z] = mark(t, -1), p = {}; assert.ok(mover.place(p, { x, z })), mover.move(p, step[0] - x, step[1] - z), near(p.x, step[0]), near(p.z, step[1]);
  }
 }
});
