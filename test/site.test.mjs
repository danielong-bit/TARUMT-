import { gatePoint } from "../src/gate-alignment.mjs";
import * as T from "three";
import test from "node:test";
import assert from "node:assert/strict";
import { buildWorld, landmarks } from "../src/world.mjs";
import { buildArena } from "../src/arena.mjs";
import { framePose } from "../src/trailer-route.mjs";
import { MELATI_PATH } from "../src/melati.mjs";
import { openAt, bounds } from "../src/motion.mjs";
function sceneModel() {
 const colliders = [], scene = new T.Group(), present = new T.Group(), after = new T.Group(), g = new T.BoxGeometry(), m = new T.MeshStandardMaterial(), box = (x, y, z) => {
  const o = new T.Mesh(g, m); return o.position.set(x, y, z), scene.add(o), o;
 }, noop = () => {
 }, api = { scene, present, after, box, mat: () => m, canvasMat: () => m, flat: noop, sign: noop, rng: () => 0.43, block: (x, z, w, d, yaw) => colliders.push({ x, z, w, d, yaw }) };
 return buildWorld(T, api), buildArena(T, api), { scene, present, after, colliders };
}
test("real generated campus is continuous from Gate 1 to both Arena axes and within 25 m of all visible landmark centers", () => {
 const { colliders } = sceneModel(); assert.ok(colliders.length > 145); const start = gatePoint(-23, 67).map(Math.round); assert.ok(openAt(...start, colliders));
 const q = [start], seen = /* @__PURE__ */ new Set([start.join(";")]), candidate = (x, z) => { const k = x + ";" + z; seen.has(k) || (seen.add(k), openAt(x, z, colliders) && q.push([x, z])); };
 for (let i = 0; i < q.length; i++) { const [x, z] = q[i]; candidate(x - 2, z), candidate(x + 2, z), candidate(x, z - 2), candidate(x, z + 2); }
 assert.ok(q.length > 12e3); for (const { name, p: [x, z] } of landmarks) assert.ok(q.some(([px, pz]) => Math.hypot(px - x, pz - z) < 25), name + " not walkably approachable");
 for (const [x, z] of [[0, 39], [0, 1], [0, -37], [25, 0], [-26, 0]]) assert.ok(q.some(([a, b]) => Math.hypot(a - x, b - z) < 2), "Arena path obstructed at " + x + "," + z);
 assert.ok(q.every(([x, z]) => x > bounds.left && x < bounds.right && z > bounds.near && z < bounds.far));
}), test("Gate 3 covered walking line connects to Arena without forcing clipping around buildings", () => {
 const { colliders } = sceneModel(), mapXY = (x, y) => [(x - 725) * 0.34, (y - 625) * 0.34], knots = [...MELATI_PATH.slice().reverse(), ...[[171, 538], [196, 539], [230, 559], [334, 559], [351, 557], [426, 561], [517, 557], [537, 558], [616, 555], [623, 625]].map((q) => mapXY(...q)), [-27, 0], [0, 0], [0, 38]];
 for (let i = 0; i + 1 < knots.length; i++) {
  const [x, z] = knots[i], [xx, zz] = knots[i + 1], steps = Math.ceil(Math.hypot(xx - x, zz - z) / 0.14);
  for (let j = 0; j <= steps; j++) { const t = j / steps; assert.ok(openAt(x + (xx - x) * t, z + (zz - z) * t, colliders), "blocked route at segment " + i + " t=" + t); }
 }
}), test("gate east vehicle lane retains its full walkable channel after removing the legacy parked compact", () => {
 const { colliders } = sceneModel(); for (const x of [-15.38, -15.15, -14.94])
  for (let z = 46; z <= 80; z += 0.17) assert.ok(openAt(...gatePoint(x, z), colliders), "blocked " + x + "," + z);
 assert.equal(openAt(-13.46, 46.5, colliders), true, "removed display car must leave no invisible obstruction");
 assert.equal(openAt(-28.7504, 32.132, colliders), true, "second removed display car must leave no invisible obstruction");
}), test("every native trailer frame has an unobstructed eye position in the same playable world", () => {
 const { colliders } = sceneModel(); for (let i = 0; i < 160; i++) { const p = framePose(i / 8); assert.ok(openAt(p.x, p.z, colliders), "camera collides at " + i / 8 + " sec: " + p.x + "," + p.z); }
});
