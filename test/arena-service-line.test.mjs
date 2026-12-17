import test from "node:test";
import assert from "node:assert/strict";
import { createRoadIndex } from "../src/campus-packs/campus-road-math.mjs";
import { publicGateWalkPoint, publicGateWalk } from "../src/gate-bus-stop.mjs";
test("Arena inner service reach is straight and stays separate from KL162", () => {
 const routes = createRoadIndex({ recurve: !0 }), drive = routes.byId.get("gate6-dropoff"), bend = routes.byId.get("malinja-bend"), [x, z] = drive.at(drive.length);
 assert.deepEqual(drive.points.slice(-3), [[56.88, 35.24], [42.34, 33.91], [30.1, 35.69]]), assert.equal(drive.width, 4.6); const dx = 42.34 - x, dz = 33.91 - z, length = Math.hypot(dx, dz);
 for (let j = 0; j < 116; j++) {
  const [a, b] = drive.at(drive.length - j / 10);
  assert(Math.abs((a - x) * dz - (b - z) * dx) / length < 1e-6, "kink " + j), assert(bend.nearest([a, b]).distance > drive.half + bend.half + 4.8, "road overlap " + j);
 }
 for (let s = 0; s < publicGateWalk.end; s += 0.1) {
  const inside = publicGateWalkPoint(bend, s, publicGateWalk.half + 0.98); assert(drive.nearest(inside).distance > drive.half, "KL162 overlap " + s);
 }
}), test("photo-backed Arena lane paint stops before the portico and stays on the inner road", async () => {
 const { createSurfaces, SURFACE } = await import("../src/campus-packs/campus-road-surfaces.mjs"), routes = createRoadIndex({ recurve: !0 }), drive = routes.byId.get("gate6-dropoff"), bend = routes.byId.get("malinja-bend"), dots = [];
 createSurfaces({ graded: !0, lite: !0, face() {
 }, line() {
 }, rect() {
 }, top(points, y, color, f, shade) {
  y !== SURFACE.paint || color !== 14934734 || shade !== 0.93 || points.length !== 4 || points.every((pt) => drive.nearest(pt).distance < 0.045) && dots.push(points);
 } }, routes), assert.equal(dots.length, 6); for (const mark of dots) for (const pt of mark) {
  const off = drive.length - drive.nearest(pt).t;
  assert(off > 6.19 && off < 23.27, "paint beyond the terminal service segment"), assert(bend.nearest(pt).distance > bend.half + 4.8, "paint leaked onto public street");
 }
});
