import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { installTeachingCourts } from "../src/teaching-courts/index.mjs";
import { d108Treads } from "../src/teaching-courts/d108.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
import { createGuideTravel, guideArrivals } from "../src/guide-travel.mjs";
import { campusGroundHeight, campusProfile, worldV7 } from "../src/campus-height.mjs";
import { resolveCampusZone } from "../src/campus-pack-proof.mjs";
import { walks, stops, views, dWorld } from "./d108-routes.mjs";
const eps = (a, b) => Math.abs(a - b) < 1e-5;
function build(lite2, enabled = !0) {
 const group = () => new T.Group(), surfaces = [], colliders = [], api = {
  d108: enabled, lite: lite2, scene: group(), present: group(), after: group(), block(x, z, w, d, yaw = 0, range = {}) { colliders.push({ x, z, w, d, yaw, ...range }); },
  support(s) { surfaces.push(s); }
 }, data = installTeachingCourts(T, api), h = (b) => campusProfile(...b.gradeAnchor ?? [b.x, b.z]), field = createSupportField({ surfaces: surfaces.map((s) => ({ ...s, y: s.y + h(s) })), ground: campusGroundHeight }), mover = createVerticalMover({ field, world: worldV7, colliders: colliders.map((b) => b.minY === void 0 ? b : { ...b, minY: b.minY + h(b), maxY: b.maxY + h(b) }) });
 return { data, mover, field, colliders, surfaces };
}
const full = build(!1), lite = build(!0), prior = build(!1, !1), priorLite = build(!0, !1); test("D108 is an opt-in, first-floor teaching lab; no fabricated access on the ground", () => {
 assert.equal(prior.data.zones.some((z) => z.id.includes("d108")), !1), assert.equal(prior.surfaces.length, 0), assert.equal(full.data.zones.filter((z) => z.id.includes("d108")).length, 2), assert.equal(full.surfaces.length, 22), assert.deepEqual(full.surfaces, lite.surfaces), assert.deepEqual(full.colliders, lite.colliders);
 for (const slab of [...full.surfaces, ...full.colliders.filter((b) => b.minY !== void 0)])
  assert.ok(eps(slab.gradeAnchor[0], -114.58) && eps(slab.gradeAnchor[1], -39.78));
 for (const x of [-4.1, 4.1]) {
  const [a, z] = dWorld(x, 8.22), point = {};
  assert.ok(!full.mover.place(point, { x: a, z, id: "ground" })), assert.ok(full.mover.place(point, { x: a, z, id: "d108-gallery" })), assert.equal(resolveCampusZone(full.data.zones, a, z).id, x < 0 ? "teaching-d108-white" : "teaching-d108-black");
 }
 assert.equal(resolveCampusZone(full.data.zones, ...dWorld(0, 8.1)).id, "teaching-d"); const untouched = (t) => t.data.solids.filter((b) => !b.label.startsWith("Block D"));
 assert.deepEqual(untouched(full), untouched(prior)); const labels = (t) => t.data.notes.filter((b) => !b.label.startsWith("Block D")); assert.deepEqual(labels(full), labels(prior));
}), test("Both old D axes remain open and both BIM rooms can be reached via all 18 risers", (t) => {
 let runs = 0, samples = 0, largest = 0; const steps = d108Treads().map((t2) => "d108-" + t2.name); for (const { mover } of [full, lite]) for (const w of walks) for (const reverse of [!1, !0])
  for (const bodyHeight of [1.76, 1.18]) for (const [dx, dz] of [[0, 0], [-0.2, 0], [0.2, 0], [0, -0.2], [0, 0.2]]) {
   const seq = reverse ? [...w.points].reverse() : w.points, point = { bodyHeight }, detail = w.name + " / " + reverse + " / " + dx + "," + dz;
   assert.ok(mover.place(point, { x: seq[0][0] + dx, z: seq[0][1] + dz, id: reverse ? w.end : w.start }), detail); const ids = /* @__PURE__ */ new Set([point.supportId]);
   for (const [x, z] of seq.slice(1)) {
    const ax = x + dx - point.x, az = z + dz - point.z, n = Math.ceil(Math.hypot(ax, az) / 0.095); for (let i = 0; i < n; i++) {
     const before = point.y;
     mover.move(point, ax / n, az / n), largest = Math.max(largest, Math.abs(point.y - before)), samples++, ids.add(point.supportId), w.name === "stair" && point.supportId !== "ground" && assert.ok((point.y - before) * (reverse ? -1 : 1) > -1e-5, detail);
    }
    assert.ok(eps(point.x, x + dx) && eps(point.z, z + dz), detail);
   }
   assert.equal(point.supportId, reverse ? w.start : w.end, detail), w.name === "stair" && assert.deepEqual([...ids].filter((id) => steps.includes(id)), reverse ? [...steps].reverse() : steps), runs++;
  }
 assert.ok(largest < 0.193 && largest > 0.191), assert.equal(runs, 400), t.diagnostic(runs + " paths / " + samples + " movement samples / max rise " + largest.toFixed(5));
}), test("Explicit D108 landings, safe turn, aisle and enclosed gallery", () => {
 const { mover, field } = full; for (const v2 of [...stops, ...views]) assert.ok(mover.place({}, v2), v2.name || v2.label); const v = stops[0], p = {}; assert.ok(mover.place(p, v));
 for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; assert.ok(field.at(v.x + 0.31 * Math.cos(a), v.z + 0.31 * Math.sin(a)).some((s) => s.id === v.id && eps(p.y, s.y))); }
 const dx = -0.8 * Math.sin(v.yaw), dz = -0.8 * Math.cos(v.yaw);
 mover.move(p, dx, dz), assert.ok(eps(p.x, v.x + dx) && eps(p.z, v.z + dz)), mover.move(p, -dx, -dz), assert.ok(eps(p.x, v.x) && eps(p.z, v.z));
 for (const [u, z, ax, az] of [[-7.33, 4.097, 0, -2.3], [8.58, 4.12, 0, -3.56], [-4.1, 7.03, -3.68, 0], [4.1, 7.03, 3.68, 0]]) {
  const [a, b] = dWorld(u, z); assert.ok(mover.place(p, { x: a, z: b, id: v.id })), mover.move(p, ax, az), assert.equal(p.supportId, v.id), assert.ok(Math.hypot(p.x - a - ax, p.z - b - az) > 1);
 }
}), test("Map only offers the single checked D108 gallery and returns to the ground", () => {
 const [{ x, z, id, yaw, pitch, label }] = stops; assert.equal(stops.length, 1); const registered = guideArrivals({ d108: stops[0] }).filter((n) => n.key === "d108");
 assert.equal(registered.length, 1); const [node] = registered;
 assert.deepEqual(node, { key: "d108", site: "Block D", detail: "BIM Centre gallery", x, z, label, yaw, pitch, supportId: id }), assert.equal(guideArrivals({ d108: { ...stops[0], id: "d108-unverified" } }).some((n) => n.key === "d108"), !1);
 for (const { mover } of [full, lite, prior, priorLite]) {
  const player = { bodyHeight: 1.76 }; assert.ok(mover.place(player, { x: -99.94, z: -38.34, id: "ground" }));
  const home = { ...player }, guide = createGuideTravel({ mover, player, nodes: [node], readView: () => ({ yaw: Math.PI / 2, pitch: 0, crouched: !1 }) });
  if (assert.equal(guide.ready("d108-arbitrary"), !1), assert.equal(guide.jump("d108-arbitrary"), null), assert.deepEqual(player, home), mover === prior.mover || mover === priorLite.mover) {
   assert.equal(guide.ready("d108"), !1), assert.equal(guide.jump("d108"), null), assert.deepEqual(player, home); continue;
  }
  assert.equal(guide.ready("d108"), !0), assert.equal(guide.jump("d108").supportId, id), assert.ok(eps(player.x, x) && eps(player.z, z)), assert.equal(guide.back().supportId, "ground"), assert.deepEqual(player, home), assert.equal(guide.hasPrevious(), !1);
 }
}), test("No sealed standing-height pockets in the upper floor and landing", (t) => {
 const { field, mover } = full, w = 274, h = 119, g = new Uint8Array(w * h); let n = 0; for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) {
  const [x, z] = dWorld(-13.65 + 0.1 * i, 0.32 + 0.1 * j), roof = field.at(x, z).find((s) => s.id === "d108-gallery" || s.id === "d108-landing" || s.id === "d108-step-18");
  roof && mover.open(x, roof.y, z) && (n++, g[i + w * j] = 1);
 }
 const q = [g.indexOf(1)]; g[q[0]] = 0; for (let i = 0; i < q.length; i++) for (const j of [q[i] - 1, q[i] + 1, q[i] - w, q[i] + w])
  !g[j] || Math.abs(j - q[i]) === 1 && Math.floor(j / w) !== Math.floor(q[i] / w) || (g[j] = 0, q.push(j));
 assert.equal(q.length, n), assert.ok(n > 9700), t.diagnostic(n + " connected first-floor cells");
}), test("No new material family or invalid BIM geometry and a bounded mobile budget", (t) => {
 for (const [model, baseline, cap] of [[full, prior, 15e3], [lite, priorLite, 11e3]]) {
  const stats = model.data.stats, before = baseline.data.stats; assert.ok(stats.batches - before.batches <= 5 && stats.panels < 64), assert.equal(stats.materials, before.materials);
  const d = model.data.meshes.filter((o) => o.name.startsWith("Block D")), count = (m) => m.data.meshes.filter((o) => o.name.startsWith("Block D")).reduce((s, o) => s + o.geometry.index.count / 3 * (o.count || 1), 0), diff = count(model) - count(baseline);
  assert.ok(diff < cap), assert.ok(stats.triangles < 125e3), assert.equal(model.data.solids.length, model.colliders.length); const a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();
  for (const o of d) {
   const g = o.geometry, p = g.attributes.position, idx = g.index.array; for (const a2 of Object.values(g.attributes)) assert.ok(a2.array.every(Number.isFinite), o.name);
   for (let i = 0; i < idx.length; i += 3)
    a.fromBufferAttribute(p, idx[i]), b.fromBufferAttribute(p, idx[i + 1]), c.fromBufferAttribute(p, idx[i + 2]), assert.ok(b.sub(a).cross(c.sub(a)).lengthSq() > 1e-17, "invalid D triangle: " + o.name + " / " + i);
  }
  t.diagnostic((model === full ? "full" : "lite") + " Block D delta against same-mode baseline: " + diff + " triangles");
 }
});
