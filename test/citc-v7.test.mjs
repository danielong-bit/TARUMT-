import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { installArrivalBlocks } from "../src/campus-packs/campus-arrivals.mjs";
import { CITC, citcSteps } from "../src/campus-packs/citc-coordinates.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
import { campusProfile, campusGroundHeight, worldV7 } from "../src/campus-height.mjs";
import { resolveCampusZone } from "../src/campus-pack-proof.mjs";
import { walks, views, stops } from "./citc-routes.mjs";
const near = (a, b) => Math.abs(a - b) < 1e-5;
function fixture(lite2, gate2Street = !0) {
 const groups = { scene: new T.Group(), present: new T.Group(), after: new T.Group() }, surfaces = [], colliders = [], { zones, built } = installArrivalBlocks(T, {
  ...groups, lite: lite2, gate2Street, rng() { throw Error("Interior must not consume campus random state"); },
  block(x, z, w, d, yaw = 0, vertical = {}) { colliders.push({ x, z, w, d, yaw, ...vertical }); }, support(s2) { surfaces.push(s2); }
 }), s = built[2]; for (const g of Object.values(groups)) g.updateMatrixWorld(!0);
 const field = createSupportField({ surfaces }), m = createVerticalMover({ colliders, field, world: worldV7 }), grade = (p) => campusProfile(...p.gradeAnchor ?? [p.x, p.z]), gradedField = createSupportField({
  ground: campusGroundHeight, surfaces: surfaces.map((p) => ({ ...p, y: p.y + grade(p) }))
 }), graded = createVerticalMover({
  world: worldV7, field: gradedField, colliders: colliders.map((c) => c.minY === void 0 ? c : { ...c, minY: c.minY + grade(c), maxY: c.maxY + grade(c) })
 }); return { lite: lite2, s, zones, surfaces, colliders, groups, field, m, graded };
}
const full = fixture(!1), lite = fixture(!0); test("CITC opens the original arrival shell without moving its entrance or the other sites", () => {
 const { s, m, zones } = full;
 assert.ok(s.citc), assert.deepEqual(s.anchor.map((x) => +x.toFixed(3)), [-123.42, 122.74]), assert.equal(zones.length, 4), assert.equal(resolveCampusZone(zones, ...s.anchor).id, "citc-study"), assert.equal(resolveCampusZone(zones, ...s.world(CITC.entry, 23.12)).id, "arrival-citc");
 for (const [x, z] of [s.world(CITC.entry, 18.24), s.world(0.65, 10.1)]) assert.ok(m.open(x, 0.1, z));
 assert.equal(s.collision.some((b) => b.why === "Cyber Centre closed core" || b.why === "CITC closed doors"), !1), assert.deepEqual(full.surfaces, lite.surfaces), assert.deepEqual(full.colliders, lite.colliders);
 for (const element of [...full.surfaces, ...full.colliders.filter((c) => c.minY !== void 0)])
  assert.deepEqual(element.gradeAnchor, s.anchor);
 assert.deepEqual(s.citc.labels, lite.s.citc.labels); const legacyTrees = fixture(!0, !1);
 assert.deepEqual(legacyTrees.colliders, lite.colliders), assert.deepEqual(legacyTrees.surfaces, lite.surfaces), assert.ok(legacyTrees.s.stats.instances > lite.s.stats.instances), assert.deepEqual(legacyTrees.s.citc.stats, lite.s.citc.stats);
}), test("CITC offers explicit grade-aware floor choices, not a snap to the highest floor", () => {
 const { graded } = full; for (const v of [...stops, ...views]) {
  const point = {};
  assert.ok(graded.place(point, { id: v.id, x: v.x, z: v.z }), v.name || v.label), assert.equal(point.supportId, v.id), v.y !== void 0 && assert.ok(near(point.y, campusProfile(...full.s.anchor) + v.y));
 }
 const p = {}; for (const v of stops) {
  const { x, z, id, yaw } = v, p2 = {}; assert.ok(graded.place(p2, { x, z, id })); const before2 = { ...p2 };
  for (let k = 0; k < 8; k++) { const a = k * Math.PI * 0.25; assert.ok(graded.field.at(x + 0.31 * Math.cos(a), z + 0.31 * Math.sin(a)).some((t) => t.id === id && near(t.y, p2.y))); }
  const dx = -Math.sin(yaw) * 0.8, dz = -Math.cos(yaw) * 0.8;
  graded.move(p2, dx, dz), assert.ok(near(p2.x, x + dx) && near(p2.z, z + dz) && near(p2.y, before2.y), v.label + " first stride"), graded.move(p2, -dx, -dz), assert.ok(near(p2.x, x) && near(p2.z, z) && p2.supportId === id);
 }
 assert.ok(graded.place(p, { x: stops[1].x, z: stops[1].z, id: "citc-east-gallery" })); const before = { ...p };
 assert.equal(graded.place(p, { x: stops[0].x, z: stops[0].z, id: "citc-east-gallery" }), !1), assert.equal(graded.place(p, { x: p.x, z: p.z, id: "citc-roof" }), !1), assert.deepEqual(p, before), assert.ok(graded.place(p, { x: before.x, z: before.z, id: "citc-ground" })), assert.ok(near(before.y - p.y, 3.46)), assert.equal(graded.place(p, { x: p.x, z: p.z, id: "citc-ground", y: before.y }), !1);
}); const testWalk = (walk, reverse, m, offset = [0, 0], height = 1.76) => {
 const { name, start, end, points } = walk, path = reverse ? [...points].reverse() : points, [a, b] = offset, p = { bodyHeight: height }, summary = { name, reverse, offset, height, steps: 0, jump: 0, ids: /* @__PURE__ */ new Set() }, id = reverse ? end : start;
 if (!m.place(p, { x: path[0][0] + a, z: path[0][1] + b, id }))
  return summary.fail = "place " + id, summary;
 summary.ids.add(p.supportId); for (const [i, [x, z]] of path.entries()) {
  if (!i) continue; const dx = x + a - p.x, dz = z + b - p.z, n = Math.ceil(Math.hypot(dx, dz) / 0.095); for (let j = 0; j < n; j++) {
   const prior = p.y;
   if (m.move(p, dx / n, dz / n), summary.steps++, summary.ids.add(p.supportId), summary.jump = Math.max(summary.jump, Math.abs(p.y - prior)), name === "stair" && (reverse ? prior - p.y : p.y - prior) < -1e-4)
    return summary.fail = "stair changed direction", summary;
  }
  if (Math.hypot(p.x - x - a, p.z - z - b) > 1e-3)
   return summary.fail = ["miss", i, x + a, z + b, p.x, p.z], summary;
 }
 return p.supportId !== (reverse ? start : end) && (summary.fail = ["end", p.supportId]), summary;
}, offsets = [[0, 0], [0.2, 0], [-0.2, 0], [0, 0.2], [0, -0.2]]; test("13 public walks reverse cleanly, including Gate 2, both labs, study pods and the upper loop", (t) => {
 const flight = citcSteps().map((s) => s.id); let runs = 0, steps = 0, peak = 0; for (const model of [full, lite]) for (const walk of walks)
  for (const reverse of [!1, !0]) for (const height of [1.76, 1.18]) for (const offset of offsets) {
   const r = testWalk(walk, reverse, model.graded, offset, height); if (assert.ok(!r.fail, JSON.stringify(r)), assert.ok(r.jump <= 0.23501, "cliff " + r.name), walk.name === "stair") {
    const sequence = [...r.ids].filter((id) => flight.includes(id)); assert.deepEqual(sequence, reverse ? [...flight].reverse() : flight), assert.ok(near(r.jump, 0.173));
   }
   runs++, steps += r.steps, peak = Math.max(peak, r.jump);
  }
 assert.equal(walks.length, 13), assert.equal(runs, 520), t.diagnostic(runs + " walks / " + steps + " moves / largest vertical change " + peak.toFixed(3));
}), test("Physical glass, parapets, lecture-room desks, railings and opaque walls block movement", () => {
 const { m, s } = full; for (const reason of [
  "open lab glass", "upper landing end guard", "lounge sofa", "workstation pod", "study window", "pod chairs", "projection screen", "computer bench and chairs", "first-floor parapet"
 ]) { const parts = s.citc.collision.filter((c) => c.why === reason); assert.ok(parts.length, reason); for (const c of parts) assert.equal(m.open(c.x, c.minY + 4e-3, c.z), !1, c.why); }
 for (const [u, v, targetU, targetV, id] of [
  [0.65, 13.16, 0.65, 8, "citc-east-gallery"], [-4.72, 3, 3, 3, "citc-south-gallery"], [-5.07, 15.42, -5.07, 8, "citc-half-landing"], [-5.07, 15.42, -5.07, 19, "citc-half-landing"]
 ]) {
  const [x, z] = s.world(u, v), [X, Z] = s.world(targetU, targetV), p = {}; assert.ok(m.place(p, { x, z, id })); const initial = p.y;
  m.move(p, X - x, Z - z), assert.ok(near(p.y, initial) && p.supportId === id), assert.ok(Math.hypot(X - p.x, Z - p.z) > 1);
 }
}), test("No disconnected playable floor pockets hidden behind return walls", (t) => {
 const { m, s, field } = full, cell = 0.14, u0 = -15.14, v0 = -20.09, w = Math.ceil(30.28 / cell), h = Math.ceil(38.26 / cell); for (const y of [CITC.floor, CITC.first]) {
  const grid = new Uint8Array(w * h); let total = 0; for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) {
   const [x, z] = s.world(u0 + i * cell, v0 + j * cell); m.open(x, y, z) && field.at(x, z).some((p) => near(p.y, y) && p.id !== "ground") && (grid[i + j * w] = 1, total++);
  }
  assert.ok(total > 2e4); const q = [grid.indexOf(1)]; grid[q[0]] = 0; for (let i = 0; i < q.length; i++) {
   const n = q[i]; for (const a of [n - 1, n + 1, n - w, n + w])
    !grid[a] || Math.abs(a - n) === 1 && Math.floor(a / w) !== Math.floor(n / w) || (grid[a] = 0, q.push(a));
  }
  assert.equal(q.length, total, "not all open cells are reachable at " + y), t.diagnostic(total + " connected floor cells at local y=" + y);
 }
}), test("Finite geometry, real detail reduction, bounded draw budget and matching furniture contacts", (t) => {
 const xyz = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3(), B = new T.Box3(), M = new T.Matrix4(), W = new T.Matrix4();
 for (const { s, groups, m, field, lite: reduced } of [full, lite]) {
  const { stats } = s.citc;
  assert.ok(stats.draws <= (reduced ? 14 : 16)), assert.ok(stats.triangles <= (reduced ? 41e3 : 75e3)), assert.ok(stats.stations >= 100 && stats.glassPanels > 25), assert.ok(stats.levels.room > stats.levels.aged && stats.levels.lamp > 0);
  const checked = /* @__PURE__ */ new Set(); let contacts = 0; for (const root of Object.values(groups)) root.traverse((o) => {
   if (!o.isMesh || !o.name.startsWith("CITC \xB7 ")) return; const g = o.geometry; if (!checked.has(g)) {
    checked.add(g); for (const attr of Object.values(g.attributes)) assert.ok(attr.array.every(Number.isFinite), o.name); const p = g.attributes.position;
    for (let j = 0; j < (g.index?.count ?? p.count); j += 3) {
     for (const [i, v] of [a, b, c].entries()) v.fromBufferAttribute(p, g.index ? g.index.getX(j + i) : j + i); assert.ok(b.sub(a).cross(c.sub(a)).lengthSq() > 1e-15, o.name + " triangle " + j / 3);
    }
    g.computeBoundingBox();
   }
   if (o.isInstancedMesh)
    for (let i = 0; i < o.count; i++) {
     o.getMatrixAt(i, M), W.copy(o.matrixWorld).multiply(M), assert.ok(W.elements.every(Number.isFinite) && W.determinant() > 1e-10), B.copy(g.boundingBox).applyMatrix4(W), xyz.setFromMatrixPosition(W);
     const possible = field.at(xyz.x, xyz.z).filter((v) => v.id !== "ground"); if (!possible.length) continue; const top = possible.sort((a2, b2) => b2.priority - a2.priority)[0].y;
     for (const v of possible.filter((v2) => v2.y >= top - 0.02 || Math.abs(v2.y - top) > 2.5))
      B.max.y < v.y + 0.173 || B.min.y > v.y + 1.756 || (contacts++, assert.ok(!m.open(xyz.x, v.y, xyz.z), o.name + " #" + i + " on " + v.id));
    }
  }); assert.ok(contacts > 1500), t.diagnostic((reduced ? "lite" : "full") + " " + stats.draws + " batches / " + stats.triangles + " triangles / " + contacts + " contact samples");
 }
 assert.equal(lite.s.citc.stats.stations, full.s.citc.stats.stations), assert.ok(lite.s.citc.stats.triangles < 0.6 * full.s.citc.stats.triangles);
});
