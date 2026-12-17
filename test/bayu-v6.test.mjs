import { bayuLights, bayuDayColor, bayuDuskColor } from "../src/bayu-lighting.mjs";
import * as T from "three";
import { strict as assert } from "node:assert";
import test from "node:test";
import { built, inspectWalkVolumes, routeAudit, surfaceStats } from "../scripts/bayu-audit.mjs";
import { bayuEdge, clearEnd } from "../src/bayu-walk.mjs";
import { openAt } from "../src/motion.mjs";
import { splitRenderCells } from "../src/render-cells.mjs";
test("Bayu: asymmetric cut-out, open longitudinal street and a continuous stadium perimeter", () => {
 const edges = Array.from({ length: 64 }, (_, i) => bayuEdge(i, 1));
 assert.deepEqual(bayuEdge(0, 2), bayuEdge(64, 2)), assert.deepEqual(bayuEdge(-1, 2), bayuEdge(63, 2)), assert.equal(edges.filter((_, i) => clearEnd(i)).length, 8), assert.equal(edges.filter(([x]) => x > 0 && x < 3.6 && x > 3.4).length, 7), assert.equal(edges.filter(([x]) => x < -6).length, 29), assert(Math.abs(bayuEdge(14, 1)[0] - bayuEdge(10, 1)[0] - 12.56) < 1e-8);
 for (const [i, p] of edges.entries()) { const q = bayuEdge(i + 1, 1); assert(Math.abs(p[0] * q[2] - p[2] * q[0]) > 1e-4); }
}); for (const lite of [!1, !0]) {
 const model = built(void 0, lite), { scene, arena, after, present, colliders } = model, tag = lite ? "touch" : "desktop";
 test("Bayu " + tag + ": straight paths and a slalom are walkable in both directions, counters are solid", () => {
  const r = routeAudit(model); assert.equal(r.samples, 19451), assert.equal(r.paths, 80), assert.equal(r.blocked, 0, JSON.stringify(r.examples)), assert.equal(r.failedMoves, 0);
  const m = arena.userData.bayu; assert.equal(m.market.length, 12); for (const { x, z, w } of m.market) for (const k of [-0.43, 0, 0.43])
   assert.equal(openAt(x, z + w * k, colliders), !1, "cabinet should block " + x + ", " + z);
  const bank = arena.userData.bayu.recycling; assert.equal(bank.count, 4), assert(!openAt(bank.x, bank.z, colliders), "the recycler body must be solid"); for (const dz of [-0.82, 0, 0.82])
   assert(openAt(bank.x + 0.67, bank.z + dz, colliders), "clear public side of recycling cabinet");
  for (const q of colliders) assert(q.w > 0 && q.d > 0 && Object.values(q).every(Number.isFinite));
 }), test("Bayu " + tag + ": real geometry clears the aisle, both axes and upper daylight slit in BOTH eras", () => {
  const r = inspectWalkVolumes(model); assert.equal(r.invalid, 0), assert.equal(r.degenerate, 0);
  for (const [section, count] of Object.entries(r.clashes)) assert.equal(count, 0, section + ": " + JSON.stringify(r.examples));
 }), test("Bayu " + tag + ": two dim fixtures survive dusk while the fans and signs shut off", () => {
  const lamps = []; scene.traverse((o) => { o.isPointLight && lamps.push(o); }), assert.equal(lamps.length, 3);
  const fan = scene.getObjectByName("Bayu \xB7 axial fan blades"), tick = (blend, time) => arena.userData.updateLighting(blend, time, { x: 0.5, z: 14 }), sample = () => Array.from(fan.instanceMatrix.array);
  tick(0, 0.5); const before = sample(); tick(0, 0.58), assert.notDeepEqual(sample(), before); const lit = lamps.map((q) => q.intensity);
  assert.deepEqual(lit, bayuLights.map((q) => q.day)), assert(lamps.every((q) => q.color.getHex() === bayuDayColor)), assert.deepEqual(lamps.map((q) => q.position.toArray()), bayuLights.map((q) => q.position)), tick(0.65, 1), assert(lamps.every((q, i) => Math.abs(q.intensity - (lit[i] * 0.35 + bayuLights[i].dusk * 0.65)) < 1e-7)), tick(1, 1.1);
  const still = sample();
  tick(1, 1.3), assert.deepEqual(sample(), still), assert.deepEqual(lamps.map((q) => q.intensity), [9.5, 12.8, 0]), assert(lamps.every((q) => q.color.getHex() === bayuDuskColor)); let deadCards = 0;
  after.traverse((o) => {
   if (!o.isMesh || !o.material.name.includes("washed market cards")) return; const cloned = o.material.clone();
   assert.equal(cloned.emissiveIntensity, 0), assert.equal(cloned.emissive.getHex(), 0), assert.equal(cloned.emissiveMap, null), deadCards++;
  }), assert.equal(deadCards, 1), tick(0, 1.4), assert.deepEqual(lamps.map((q) => q.intensity), lit), assert.notDeepEqual(sample(), still); const info = arena.userData.bayu;
  assert.equal(info.fans.length, 4), assert.equal(info.stringRows, 6), assert.equal(info.pots, 9), assert(info.runners >= 20);
 }), test("Bayu " + tag + ": close-detail culling survives batching and restores; no collision or scene rewrite", () => {
  const world = new T.Group(); world.add(scene, present, after), splitRenderCells(T, world);
  const tick = (x) => arena.userData.updateLighting(0.5, 1, { x, z: 1 }), n = () => surfaceStats(world, !0).triangles; tick(2); const near = n(), count = colliders.length; tick(166); const far = n();
  assert(far < near * 0.72), tick(91), assert.equal(n(), far), tick(73), assert.equal(n(), near), tick(91), assert.equal(n(), near), assert.equal(colliders.length, count), assert(near < (lite ? 131e3 : 16e4)), assert(far < 73e3), arena.userData.updateLighting(0);
 });
}
