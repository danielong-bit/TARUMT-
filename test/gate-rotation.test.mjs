import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { gateAssembly, gateAngle, gateCenter, gatePoint, gateEntranceSpawn, gateEntranceYaw } from "../src/gate-alignment.mjs";
import { buildWorld } from "../src/world.mjs";
import { buildArena } from "../src/arena.mjs";
import { buildStreet } from "../src/street.mjs";
import { buildGate } from "../src/gate.mjs";
import { openAt, moveOnGrid } from "../src/motion.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
import { campusGroundHeight, campusProfile, worldV7 } from "../src/campus-height.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
import { buildGateBusStop, publicGateStop, publicGateWalk as walk, publicGateWalkPoint } from "../src/gate-bus-stop.mjs";
import { createRoadIndex } from "../src/campus-packs/campus-road-math.mjs";
test("rotating physical gate lanes retains walkability with oriented collision", () => {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(), blocks = [], m = new T.MeshStandardMaterial(), shape = new T.BoxGeometry(), noop = () => { };
 gateAssembly(T, { scene, present, after, flat: noop, box: (x, y, z) => {
  const o = new T.Mesh(shape, m); return o.position.set(x, y, z), scene.add(o), o;
 }, mat: () => m, block: (x, z, w, d, yaw) => blocks.push({ x, z, w, d, yaw }), sign: noop, canvasMat: () => m, rng: () => 0.43 }, ...gateCenter, buildGate, buildStreet);
 for (const x of [-23.5, -14.55]) {
  const first = gatePoint(x, 80), last = gatePoint(x, 46), player = { x: first[0], z: first[1] };
  moveOnGrid(player, last[0] - first[0], last[1] - first[1], blocks), assert.ok(Math.hypot(player.x - last[0], player.z - last[1]) < 2e-3);
 }
 assert.equal(openAt(...gatePoint(-39.84, 58.88), blocks), !0), assert.equal(openAt(...gatePoint(-44.16, 63.97), blocks), !1), assert.equal(openAt(...gatePoint(-44.79, 53.13), blocks), !1), assert.equal(openAt(...gatePoint(-3.39, 58.98), blocks), !1);
 const obb = { x: 0, z: 0, w: 4, d: 1, yaw: Math.PI * 0.25 };
 assert.equal(openAt(1.25, 1.25, [obb]), !0), assert.equal(openAt(1.25, -1.25, [obb]), !1), assert.ok(blocks.every((b) => b.yaw === gateAngle));
}), test("Gate 1 transverse asphalt stays above its terrain through both bends and the entry mouth", () => {
 const local = (u, v) => gatePoint(gateCenter[0] + u, gateCenter[1] + v); for (const lite of [!0, !1]) {
  const scene = new T.Group(), present = new T.Group(), after = new T.Group(), noop = () => { }, shape = new T.BoxGeometry(), mat = (name, color) => new T.MeshStandardMaterial({ name, color });
  gateAssembly(T, {
   scene, present, after, lite, flat: noop, mat, block: noop, sign: noop, canvasMat: mat, rng: () => 0.43,
   box(x, y, z, w, h, d, m, yaw = 0) { const o = new T.Mesh(shape, m); return o.position.set(x, y, z), o.scale.set(w, h, d), o.rotation.y = yaw, scene.add(o), o; }
  }, ...gateCenter, noop, buildStreet), gradeLegacyScene(T, { roots: [scene, present, after], grade: campusProfile, lite, makeGround: !1 });
  const road = scene.getObjectByName("Gate 1 / transverse street asphalt"); assert(road?.isMesh), assert(road.geometry.index.count / 3 < 3500), scene.updateMatrixWorld(!0);
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 10), hit = (u, v) => {
   const [x, z] = local(u, v), grade = campusProfile(x, z); return ray.ray.origin.set(x, grade + 5, z), [ray.intersectObject(road, !1)[0]?.point.y, grade];
  }, check = (u, v) => {
   const [y, grade] = hit(u, v); assert(Number.isFinite(y) && Math.abs(y - grade - 0.076) < 0.012, "buried asphalt at " + [u, v, y, grade]);
  }; for (const p of [[0, 24], [0, 30], [0, 32], [20, 30], [-20, 30], [-20, 33], [-67.19, 28.3156]]) check(...p);
  for (const u of [-84, -67, -49, -30, -13.9 - 4e-3, -13.9 + 4e-3, 0, 13.9 - 4e-3, 13.9 + 4e-3, 20, 35])
   for (const v of [21, 23, 25, 27, 29, 30.9]) check(u, v);
  assert.equal(hit(20, 32)[0], void 0, "do not extend the old far kerb");
 }
}), test("KL162 follows the circled BAS bay, with a connected Arena-side footway", () => {
 const local = (u, v) => gatePoint(gateCenter[0] + u, gateCenter[1] + v), roads = createRoadIndex({ recurve: !0 }), q = roads.byId.get("malinja-bend"), stop = publicGateStop, t = stop.station;
 assert.equal(stop.ref, "KL162"), assert.ok(t > stop.start && t < stop.end); const centre = publicGateWalkPoint(q, t), oldRoof = local(43, 12.32);
 assert.ok(Math.hypot(centre[0] - oldRoof[0], centre[1] - oldRoof[1]) > 15), assert.ok(roads.near(centre, 0, null, "road") === !1, "stop sits off the road"); for (const lite of [!0, !1]) {
  let check = function(trace) {
   const p = { bodyHeight: 1.76 }; assert(mover.place(p, { x: trace[0][0], z: trace[0][1], id: "ground" })); for (const route of [trace, [...trace].reverse()]) for (let i = 1; i < route.length; i++) {
    const [x, z] = route[i - 1], [nx, nz] = route[i], n = Math.ceil(Math.hypot(nx - x, nz - z) / 0.065); for (let j = 1; j <= n; j++) {
     const u = x + (nx - x) * j / n, v = z + (nz - z) * j / n;
     mover.move(p, u - p.x, v - p.z), assert(Math.hypot(p.x - u, p.z - v) < 1e-4 && p.supportId === "ground", "Gate 1\u2013KL162 blocked near " + [u, v]);
    }
   }
  }; const scene = new T.Group(), present = new T.Group(), after = new T.Group(), blocks = [], noop = () => {
  }, shape = new T.BoxGeometry(), mat = (name, color) => new T.MeshStandardMaterial({ name, color }), api = {
   scene, present, after, lite, flat: noop, mat, sign: noop, canvasMat: mat, rng: () => 0.43, block: (x, z, w, d, yaw) => blocks.push({ x, z, w, d, yaw }),
   box(x, y, z, w, h, d, m, yaw = 0) { const o = new T.Mesh(shape, m); return o.position.set(x, y, z), o.scale.set(w, h, d), o.rotation.y = yaw, scene.add(o), o; }
  }; gateAssembly(T, api, ...gateCenter, noop, buildStreet), buildGateBusStop(T, api, q), gradeLegacyScene(T, { roots: [scene, present, after], grade: campusProfile, lite, makeGround: !1 });
  const footway = scene.getObjectByName("Gate 1 / KL162 footway and waiting apron"); assert(footway?.isMesh), scene.updateMatrixWorld(!0);
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 2), bench = scene.children.find((o) => o.material?.name === "KL162 bench"), legs = scene.children.filter((o) => o.material?.name === "KL162 galvanised frame" && o.position.y < bench.position.y && Math.hypot(o.position.x - bench.position.x, o.position.z - bench.position.z) < 0.9);
  assert.equal(legs.length, 2); for (const leg of legs) for (const x of [-0.5, 0.5]) for (const z of [-0.5, 0.5]) {
   const base = leg.localToWorld(new T.Vector3(x, -0.5, z)); ray.ray.origin.copy(base), ray.ray.origin.y++, assert(ray.intersectObject(footway, !1)[0]?.point.y >= base.y, "floating KL162 bench leg");
   const crown = bench.worldToLocal(leg.localToWorld(new T.Vector3(x, 0.5, z)));
   assert(Math.max(Math.abs(crown.x), Math.abs(crown.y), Math.abs(crown.z)) <= 0.5, "KL162 leg must meet seat without protruding");
  }
  for (let i = 0; i <= 560; i++) for (const offset of [-0.88, 0, 0.88]) {
   const s = Math.max(4e-3, Math.min(27.996, 0.05 * i)), [x, z] = publicGateWalkPoint(q, s, offset), h = campusProfile(x, z); ray.ray.origin.set(x, h + 1, z);
   const hit = ray.intersectObject(footway, !1)[0]; assert(hit && Math.abs(hit.point.y - h - walk.top) < 0.012, "bus-stop seam or missing surface " + [s, offset, hit?.point.y, h]);
  }
  const mover = createVerticalMover({ field: createSupportField({ ground: campusGroundHeight }), colliders: blocks, world: worldV7 });
  for (const off of [-0.42, 0, 0.42]) { const samples = Array.from({ length: 141 }, (_, i) => publicGateWalkPoint(q, i * 0.2, off)); check([local(36, 14.68 - 0.045 * 36 - off), ...samples]); }
  check([ gateEntranceSpawn, local(10, 19), local(16, 13.96), local(36, 13.06), ...Array.from({ length: 97 }, (_, i) => publicGateWalkPoint(q, i * 0.2)) ]);
  const [bx, bz] = q.at(t, walk.offset + 1.46);
  assert(!mover.place({}, { x: bx, z: bz, id: "ground" }), "bench is solid"), assert(mover.place({}, { x: oldRoof[0], z: oldRoof[1], id: "ground" }), "previous stop has no phantom blocker");
 }
}), test("both rotated entrance lanes link through the full campus scene", () => {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(), blocks = [], shape = new T.BoxGeometry(), m = new T.MeshStandardMaterial(), noop = () => {
 }, api = {
  scene, present, after, flat: noop, box: (x, y, z) => { const o = new T.Mesh(shape, m); return o.position.set(x, y, z), scene.add(o), o; }, mat: () => m,
  block: (x, z, w, d, yaw) => blocks.push({ x, z, w, d, yaw }), sign: noop, canvasMat: () => m, rng: () => 0.43
 }; buildWorld(T, api), buildArena(T, api); for (const yaw of [gateEntranceYaw - 0.02, gateEntranceYaw, gateEntranceYaw + 0.02]) {
  const player = { x: gateEntranceSpawn[0], z: gateEntranceSpawn[1] }, start = { ...player }, dx = -Math.sin(yaw) * 38, dz = -Math.cos(yaw) * 38;
  moveOnGrid(player, dx, dz, blocks), assert(Math.hypot(player.x - start.x - dx, player.z - start.z - dz) < 0.12, "open entry tolerates an imperfect straight line from default spawn");
 }
 for (const x of [-23.5, -14.55])
  for (let z = 46; z <= 80; z += 0.12) { const pt = gatePoint(x, z); assert.ok(openAt(...pt, blocks), "rotated drive is blocked at " + x + ", " + z + " \u2192 " + pt.join(",")); }
});
