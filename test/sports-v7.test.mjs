import { strict as assert } from "node:assert";
import test from "node:test";
import * as T from "three";
import { buildArena } from "../src/arena.mjs";
import { skyStairWalk, trackLap, SKY, SKY_ARRIVAL, skySteps, skyPath, skyMetrics, skySurfaces } from "../src/sports-plan.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
import { clipCore } from "../src/arena-vertical.mjs";
import { radius } from "../src/motion.mjs";
function build(lite) {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(), colliders = [], surfaces = [], arena = buildArena(T, { scene, present, after, lite, block(x, z, w, d, yaw = 0, range = {}) {
  colliders.push({ x, z, w, d, yaw, ...range });
 }, support(q) {
  surfaces.push(q);
 } }), field = createSupportField({ surfaces }), mover = createVerticalMover({ field, colliders }); return { scene, present, after, arena, field, mover, colliders, surfaces };
}
function walk(m, p, route, stride = 0.093, check = () => {
}) {
 let n = 0; for (let i = 1; i < route.length; i++) {
  const [a, b] = route[i - 1], [x, z] = route[i], segments = Math.ceil(Math.hypot(x - a, z - b) / stride); for (let j = 1; j <= segments; j++) {
   const oldY = p.y; m.move(p, (x - a) / segments, (z - b) / segments), assert(
    Math.hypot(p.x - a - (x - a) * j / segments, p.z - b - (z - b) * j / segments) < 1e-5, "Movement diverged on segment " + i + ", " + JSON.stringify(p)
   ), assert(Math.abs(p.y - oldY) < 0.235 + 1e-6 || stride > 0.235), check(p, i, j), n++;
  }
 }
 return n;
}
const close = (x, y, e = 1e-5) => assert(Math.abs(x - y) < e, x + " expected " + y); test("Sky Field: certified reference is not conflated with compressed game distance", () => {
 const { model, documented } = skyMetrics();
 assert.equal(documented.officialLapMetres, 400), assert.equal(model.laneCount, 8), assert.deepEqual(model.pitch, [24, 37.5]), assert.equal(model.risers, 114), assert(model.maxRise < 0.19), assert.equal(model.flights, 12), close(model.lane1CentrelineRendered, 147.7593653, 1e-5), assert.equal(model.netPanels, 64), assert.equal(model.walkingHeight, 20.53);
 const floors = skySurfaces(); assert.equal(new Set(floors.map((a) => a.id)).size, floors.length), assert.equal(floors.filter((a) => a.stair === !0).length, 12);
 for (const flight of skySteps()) assert(Math.abs(flight.slopeZ) < 1.1);
}), test("Sky Field: slab subtraction preserves UVs, area and intact exterior", () => {
 const a = { p: [], uv: [], idx: [] }, quad = [[-26, 5, 8], [-20, 5, 8], [-20, 5, 15], [-26, 5, 15]]; assert.equal(clipCore(a, quad, [0, 0, 1, 0, 1, 1, 0, 1]), !0); let area = 0;
 for (let i = 0; i < a.idx.length; i += 3) {
  const tri = new T.Triangle(...a.idx.slice(i, i + 3).map((k) => new T.Vector3().fromArray(a.p, 3 * k)));
  assert(tri.getArea() > 1e-8), area += tri.getArea(), assert.equal(new T.Box3(new T.Vector3(-24.94, 4.9, 9.56), new T.Vector3(-21.06, 5.1, 14.44)).intersectsTriangle(tri), !1);
 }
 close(area, 42 - 3.9 * 4.9), assert(a.uv.every((v) => v >= 0 && v <= 1)), assert.equal(clipCore(a, quad.map(([x, y, z]) => [x, 0.039, z]), []), !1);
}); for (const lite of [!1, !0]) {
 const model = build(lite), { arena, mover: m, colliders, field } = model, label = lite ? "touch" : "desktop";
 test("Sky Field " + label + ": actual world shell, six return stairs both ways, no drop on ground crossing", () => {
  const p = {}; assert(m.place(p, { x: 0, z: 0, id: "ground" })); const route = skyStairWalk(), levels = /* @__PURE__ */ new Set(), stairs = /* @__PURE__ */ new Set();
  walk(m, p, route, 0.08, (a, i, j) => {
   a.supportId.startsWith("arena.north.") && levels.add(a.supportId), a.supportId.startsWith("arena.flight.") && stairs.add(a.supportId), j % 11 === 0 && arena.userData.updateLighting(j % 2, 2, a);
  }), close(p.y, SKY.roof), assert.equal(p.supportId, SKY_ARRIVAL.id), assert.equal(levels.size, 7), assert.equal(stairs.size, 12), assert.equal(arena.userData.skyField.guards, 64), assert(model.surfaces.every((q) => q.gradeAnchor?.[0] === 0 && q.gradeAnchor?.[1] === 0)), assert(colliders.every((q) => q.gradeAnchor?.[0] === 0 && q.gradeAnchor?.[1] === 0)), walk(m, p, [...route].reverse(), 0.071), assert.equal(p.supportId, "ground"), close(p.y, 0);
  for (const [x, z] of [[0, 0], [0, 30], [-15, 0], [-17.45, 5.2]])
   assert(m.place(p, { x, z, id: "ground" })), close(p.y, 0);
  assert(!m.place(p, { ...SKY_ARRIVAL, id: "not-a-floor" })), assert(!m.place(p, { x: -23.94, z: 12, id: SKY_ARRIVAL.id })), assert(!field.at(-23.94, 12).some((r) => r.id.startsWith("arena.rim.") || r.id === SKY_ARRIVAL.id)), assert(colliders.every((b) => Number.isFinite(b.minY) && Number.isFinite(b.maxY) && b.minY < b.maxY));
 }), test("Sky Field " + label + ": bottom landing stays flush and all flight rails block lateral overlap", () => {
  const flights = skySteps(), p = {}, first = flights[0], boundary = first.z - SKY.run / 2;
  assert(m.place(p, { x: first.x, z: boundary - 0.065, id: "arena.north.0" })), close(p.y, SKY.base), m.move(p, 0, 0.15), assert.equal(p.supportId, "arena.flight.1"), close(p.y, SKY.base + 0.085 * first.slopeZ);
  const clear = 0.788 - 0.053 / 2 - radius; for (const r of flights) for (const side of [-1, 1])
   assert(m.place(p, { x: r.x, z: r.z, id: r.id })), assert(m.open(r.x + side * 0.34, p.y, r.z), "normal width: " + r.id), assert(!m.open(r.x + side * (clear + 6e-3), p.y, r.z), "solid rail: " + r.id), m.move(p, side * 0.59, 0), assert(Math.abs(p.x - r.x) <= clear + 1e-5, "crossed rail: " + r.id), assert.equal(p.supportId, r.id);
 }), test("Sky Field " + label + ": all lanes both directions, grass crossing, solids and roof edge", () => {
  const p = {}; let laps = 0; for (let lane = 1; lane <= 8; lane++) {
   const lap = trackLap(lane); assert(m.place(p, { x: lap[0][0], z: lap[0][1], y: SKY.roof })); for (const points of [lap, [...lap].reverse()])
    walk(m, p, points, 0.089, (q) => close(q.y, SKY.roof)), laps++;
  }
  assert.equal(laps, 16), assert(m.place(p, SKY_ARRIVAL)), walk(m, p, [[p.x, p.z], [-12, 0], [0, 0], [12, 0], [17, 0], [17, -13], [-11, -16], [0, 0]], 0.139);
  for (const [x, z] of [[23, 0], [27.19, 14.55], [0, -18.75], [0, 19.6], [23, 24.9], [-23, -24.9]])
   assert.equal(m.open(x, SKY.roof, z), !1, "unbounded roof object " + x + "," + z);
  for (let i = 0; i < 64; i++) {
   const [x, z] = skyPath(i), [u, v] = skyPath(i + 1); for (let j = 0; j <= 32; j++) {
    const x0 = x + (u - x) * j / 32, z0 = z + (v - z) * j / 32; assert.equal(m.open(x0, SKY.roof, z0), !1, "rim " + i + "@" + j), assert.equal(m.open(x0, SKY.roof, z0, 1.18), !1);
   }
  }
  for (let i = 0; i < 64; i++) {
   const [x, z] = skyPath(i, 28.89), [u, v] = skyPath(i, 34);
   m.place(p, { x, z, y: SKY.roof }) && (m.move(p, u - x, v - z), close(p.y, SKY.roof), assert(Math.hypot(p.x, Math.max(0, Math.abs(p.z) - 12.5)) < SKY.net));
  }
 }), test("Sky Field " + label + ": no false exit through an upper landing, no lower ghost pillars", () => {
  const p = {}; for (let i = 1; i < 6; i++)
   assert(m.place(p, { x: -22.06, z: 10.19, id: "arena.north." + i })), m.move(p, 2.5, 0), assert(p.x < -21.38), close(p.y, SKY.heights[i]);
  assert(m.open(0, SKY.roof, 0)), assert(m.open(6.28, SKY.roof, 3)), assert(!m.open(6.28, 0, 3)), assert(m.place(p, { x: 0, z: 12, id: "ground" })), m.move(p, 0, -30), close(p.y, 0);
 });
}
