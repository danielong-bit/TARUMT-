import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { installTeachingCourts, teachingMap } from "../src/teaching-courts/index.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
import { campusGroundHeight, campusProfile, worldV7 } from "../src/campus-height.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
import { createGuideTravel } from "../src/guide-travel.mjs";
const [X, Z] = teachingMap(254.41, 445.25), base = campusProfile(X, Z), eq = (a, b, tol = 1e-5) => Math.abs(a - b) < tol, local = ([x, z]) => [X + x, Z + z];
function join(lite2, dk6 = !0, highRelief = !0) {
 const colliders = [], decks = [], group = () => new T.Group(), api = {
  lite: lite2, highRelief, dk6, d108: !0, scene: group(), present: group(), after: group(), block(x, z, w, d, yaw = 0, opts = {}) { colliders.push({ x, z, w, d, yaw, ...opts }); },
  support(s) { decks.push(s); }
 }, data = installTeachingCourts(T, api), grade = (b) => campusProfile(...b.gradeAnchor ?? [b.x, b.z]), surfaces = decks.map((s) => ({ ...s, y: s.y + grade(s) })), field = createSupportField({ surfaces, ground: campusGroundHeight }), mover = createVerticalMover({ field, world: worldV7, colliders: colliders.map((b) => b.minY === void 0 ? b : { ...b, minY: b.minY + grade(b), maxY: b.maxY + grade(b) }) }), roots = [api.scene, api.present, api.after];
 gradeLegacyScene(T, { roots, grade: campusProfile, makeGround: !1, lite: lite2 }); for (const g of roots) g.updateMatrixWorld(!0);
 return { mover, colliders, data, surfaces: surfaces.filter((s) => s.id.startsWith("dk6-")), meshes: data.meshes.filter((m) => m.name.startsWith("DK 6 \xB7")) };
}
const full = join(!1), lite = join(!0); test("DK 6 is opt-in only; the existing shell stays shut on flat builds or without its flag", () => {
 for (const off of [join(!0, !1), join(!0, !0, !1)])
  assert.deepEqual(off.surfaces, []), assert.deepEqual(off.meshes, []), assert.ok(!off.data.zones.some((z) => z.id === "teaching-dk6")), assert.ok(!off.mover.open(X - 1.971, base + 0.124, Z));
 assert.deepEqual(full.surfaces, lite.surfaces), assert.deepEqual(full.colliders, lite.colliders); for (const { data, meshes, surfaces } of [full, lite]) {
  const z = data.zones.find((z2) => z2.id === "teaching-dk6");
  assert.equal(z.status, "photo-interior"), assert.match(z.displayName, /2023 interpretation/), assert.equal(data.zones.find((z2) => z2.id === "teaching-dk-rep").status, "map-only"), assert.equal(surfaces.length, 23), assert.equal(meshes.find((m) => m.name.endsWith("/ Molded seat shell")).count, 48), assert.ok(meshes.length <= 16), assert.ok(data.stats.panels < 64);
  for (const m of meshes) {
   for (const a of Object.values(m.geometry.attributes)) assert.ok(a.array.every(Number.isFinite), m.name); m.isInstancedMesh && assert.ok(m.instanceMatrix.array.every(Number.isFinite));
  }
 }
}), test("correlate all 23 named contacts with graded geometry, including the lip both sides of the door", (t) => {
 let shots = 0; for (const { surfaces, meshes } of [full, lite]) {
  const floor = meshes.filter((o) => o.name.endsWith("/ tile") || o.name.endsWith("/ stone")); for (const s of surfaces)
   for (const u of [-0.38, 0, 0.38]) for (const v of [-0.45, 0, 0.45]) {
    const x = s.x + u * s.w, z = s.z + v * s.d, hit = new T.Raycaster(new T.Vector3(x, s.y + 0.04, z), new T.Vector3(0, -1, 0), 0, 0.083).intersectObjects(floor, !1);
    assert.ok(hit.some((p) => eq(p.point.y, s.y, 11e-4)), s.id + " at " + x + "," + z), shots++;
   }
 }
 t.diagnostic(shots + " deck/door casts over full and lite builds");
}), test("walk from DK 2 through the court, enter DK 6, climb one side, cross and return on the other", (t) => {
 const from2 = [[-157.4806, -27.1846], [-157.4806, -33.115], [-152.169, -33.115], [-152.169, Z + 5.89], local([-1.971, 5.89])], inside = [[-1.971, 5.89], [-1.971, -2.896], [3.189, -2.896], [3.189, 2.896], [-1.971, 2.896], [-1.971, 5.89]].map(local), rake = (s, reverse = !1) => Array.from({ length: 10 }, (_, i) => "dk6-" + s + "-" + (reverse ? 10 - i : i + 1)), loop = ["ground", "dk6-sill", "dk6-front", ...rake("north"), "dk6-landing", ...rake("south", !0), "dk6-front", "dk6-sill", "ground"], court = ["dk2-front", "dk2-north", "ground"];
 let routes = 0, steps = 0, largest = 0; for (const { mover } of [full, lite]) for (const height of [1.18, 1.76])
  for (const [waypoints, expected] of [[from2, court], [inside, loop]])
   for (const reverse of [!1, !0]) for (const stride of [0.077, 0.223])
    for (const [dx, dz] of [[0, 0], [0.125, 0], [-0.125, 0], [0, 0.125], [0, -0.125]]) {
     const route = reverse ? [...waypoints].reverse() : waypoints, ids = reverse ? [...expected].reverse() : expected, p = { bodyHeight: height }, track = [];
     assert.ok(mover.place(p, { x: route[0][0] + dx, z: route[0][1] + dz, id: ids[0] })), track.push(p.supportId); for (const [x, z] of route.slice(1)) {
      const vx = x + dx - p.x, vz = z + dz - p.z, n = Math.ceil(Math.hypot(vx, vz) / stride); for (let i = 0; i < n; i++) {
       const y = p.y;
       mover.move(p, vx / n, vz / n), assert.ok(eq(p.x, x + dx - vx * (n - i - 1) / n) && eq(p.z, z + dz - vz * (n - i - 1) / n), "slide " + p.x + "," + p.z + " toward " + x + "," + z), p.supportId !== track.at(-1) && track.push(p.supportId), steps++, largest = Math.max(largest, Math.abs(p.y - y));
      }
     }
     assert.deepEqual(track, ids), routes++;
    }
 assert.ok(largest <= 0.131), t.diagnostic(routes + " reversible paths / " + steps + " mover calls / largest single rise " + largest.toFixed(4));
}), test("chair bank, lectern, board and walls resist; suggested map stop passes the collar/stride/back contract", () => {
 for (const { mover } of [full, lite]) {
  for (const [x, z] of [[-0.947, 1.053], [2.598, 0.306], [-2.748, -0.436], [-3.445, 2.145], [3.832, 0.118], [0, -3.686], [0, 3.686]])
   assert.ok(!mover.open(X + x, base + 0.124, Z + z));
  const node = { key: "dk6", label: "DK 6 \xB7 2023", site: "DK 1\u20138", detail: "2023 interpretation", x: X - 2.525, z: Z + 1.05, supportId: "dk6-front", yaw: -1.323, pitch: -0.078 }, player = {};
  assert.ok(mover.place(player, { x: X - 1.971, z: Z + 5.89, id: "ground" }));
  const wrong = { ...node, key: "stale", supportId: "dk6-landing" }, g = createGuideTravel({ nodes: [node, wrong], player, mover, readView: () => ({ yaw: 0, pitch: 0 }) });
  assert.ok(g.ready(node.key)), assert.equal(g.ready(wrong.key), !1), assert.equal(g.jump(node.key).supportId, node.supportId), assert.equal(g.jump(wrong.key), null), assert.equal(player.supportId, node.supportId), assert.equal(g.back().supportId, "ground"), assert.ok(eq(player.z, Z + 5.89));
 }
}), test("no isolated footprint beside the console, in either rake, or along the rear crossover", (t) => {
 const grid = /* @__PURE__ */ new Map(), key = (i, j) => i * 128 + j, { mover } = full; for (let i = -46; i <= 46; i++) for (let j = -46; j <= 58; j++) {
  const x = X + i * 0.08, z = Z + j * 0.08, d = mover.field.at(x, z).find((s) => s.id.startsWith("dk6-")); d && mover.open(x, d.y, z) && grid.set(key(i, j), { x, z, y: d.y, supportId: d.id });
 }
 const first = [...grid.keys()].find((k) => grid.get(k).supportId === "dk6-sill"); assert.ok(first !== void 0); const visited = /* @__PURE__ */ new Set([first]), q = [first];
 function edge(p, q2) { const r = { ...p }; return mover.move(r, q2.x - p.x, q2.z - p.z), eq(r.x, q2.x) && eq(r.z, q2.z) && eq(r.y, q2.y) && r.supportId === q2.supportId; }
 for (let n = 0; n < q.length; n++) {
  const a = q[n], p = grid.get(a); for (const delta of [-128, 128, -1, 1]) { const b = a + delta, d = grid.get(b); d && !visited.has(b) && edge(p, d) && edge(d, p) && (visited.add(b), q.push(b)); }
 }
 assert.equal(new Set(q.map((k) => grid.get(k).supportId)).size, 23), assert.equal(visited.size, grid.size);
 const solids = full.meshes.filter((m) => !m.name.endsWith("/ shadow")), ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 1.709);
 for (const { x, y, z, supportId } of grid.values()) {
  ray.ray.origin.set(x, y + 1.76, z); const impact = ray.intersectObjects(solids, !1)[0]; assert.ok(!impact, supportId + " standing room: " + x + "," + z + " " + impact?.object.name);
 }
 t.diagnostic(grid.size + " standing columns linked to the sill on a 0.08 m grid");
});
