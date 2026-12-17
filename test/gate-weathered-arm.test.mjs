import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as T from "three";
import { buildGate } from "../src/gate.mjs";
import { parseGate } from "../src/gate-model.mjs";
import { gateAssembly, gateAngle, gateCenter, gatePoint } from "../src/gate-alignment.mjs";
import { campusGroundHeight, campusProfile, worldV7 } from "../src/campus-height.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
import { radius } from "../src/motion.mjs";
const raw = readFileSync(new URL("../src/assets/gate1-blender.glb", import.meta.url)), gateVisual = await parseGate(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength)), transit = JSON.parse(readFileSync(new URL("gate-transits.json", import.meta.url))).walks, path = (id, i) => transit.find((r) => r.id === id).points.slice(i, i + 2), round = (v) => Number(v.toFixed(5));
for (const lite of [!0, !1]) test("Aftermath Gate 1: weathered arms rest on the apron and both lanes remain open (" + (lite ? "lite" : "full") + ")", (t) => {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(), colliders = [], mat = (name) => new T.MeshStandardMaterial({ name, side: T.DoubleSide }), boxGeo = new T.BoxGeometry(), plane = new T.PlaneGeometry();
 gateAssembly(T, {
  scene, present, after, lite, gateVisual, mat, canvasMat: mat, rng: () => 0.43, sign() { },
  flat(x, z, w, d, m, y = 0) { const o = new T.Mesh(plane, m); return o.position.set(x, y, z), o.rotation.x = -Math.PI / 2, o.scale.set(w, d, 1), scene.add(o), o; },
  box(x, y, z, w, h, d, m, yaw = 0) { const o = new T.Mesh(boxGeo, m); return o.position.set(x, y, z), o.rotation.y = yaw, o.scale.set(w, h, d), scene.add(o), o; },
  block: (x, z, w, d, yaw) => colliders.push({ x, z, w, d, yaw })
 }, ...gateCenter, buildGate, () => {
 }), gradeLegacyScene(T, { roots: [scene, present, after], grade: campusProfile, makeGround: !1, lite }), [scene, present, after].forEach((g) => g.updateMatrixWorld(!0)), assert.ok(present.getObjectByName("Gate 1 / Blender model"), "current era must retain its asset");
 const arms = [], asphalt = []; after.traverse((o) => {
  o.isMesh && o.geometry.type === "CylinderGeometry" && o.material.name === "gate stain rust" && arms.push(o);
 }), scene.traverse((o) => {
  o.isMesh && o.material.name === "gate asphalt" && asphalt.push(o);
 }), assert.equal(arms.length, 2), assert.equal(asphalt.length, 1);
 const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 6), heights = (mesh, x, z) => (ray.ray.origin.set(x, campusGroundHeight(x, z) + 4, z), ray.intersectObjects(mesh, !1).map((s) => s.point.y)), reports = [];
 for (const [name, points, side] of [ ["arena-hall", path("gate-arena-hall", 0), 1], ["courts-bus", path("gate-courts-bus", 1), -1] ]) {
  const arm = arms.find((o) => (gatePoint(o.getWorldPosition(new T.Vector3()).x, o.getWorldPosition(new T.Vector3()).z, -gateAngle)[0] - gateCenter[0]) * side > 0); assert.ok(arm);
  const [[ax, az], [bx, bz]] = points, dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz), across = [dz / len, -dx / len], n = Math.ceil(len / 0.024), offsets = Array.from({ length: 7 }, (_, i) => (i / 3 - 1) * radius);
  let hit = 0, maxGap = -1 / 0, minApronClear = 1 / 0, closest = null; for (const off of offsets) for (let k = 0; k <= n; k++) {
   const x = ax + dx * k / n + off * across[0], z = az + dz * k / n + off * across[1], ys = heights([arm], x, z); if (!ys.length) continue; const [y] = heights(asphalt, x, z);
   assert.ok(Number.isFinite(y), name + " arm is outside the drive apron"), hit++; const gap = ys[0] - y; gap > maxGap && (maxGap = gap, closest = [x, z, ys[0], y].map(round));
  }
  assert(hit > 0, name + " original arm outline did not meet the tested lanes"); for (const f of [0.12, 0.5, 0.88]) {
   const [gx, gz] = gateCenter, [x, z] = gatePoint(gx + side * (4.6 + 1.44 * f), gz - 2.83 - 0.21 * f), ys = heights([arm], x, z), [y] = heights(asphalt, x, z);
   assert(ys.length >= 2, "arm has no upper and lower surfaces at this station"), minApronClear = Math.min(minApronClear, ys.at(-1) - y);
  }
  const m = createVerticalMover({ field: createSupportField({ ground: campusGroundHeight }), colliders, world: worldV7 }), p = {}; assert(m.place(p, { x: ax, z: az })); const y0 = p.y; let steps = 0;
  for (const direction of [1, -1]) for (let k = 1, samples = Math.ceil(len / 0.074); k <= samples; k++) {
   const u = direction === 1 ? k / samples : 1 - k / samples, x = ax + dx * u, z = az + dz * u;
   m.move(p, x - p.x, z - p.z), assert(Math.hypot(x - p.x, z - p.z) < 1e-5, "physical lane blocked"), assert.equal(p.supportId, "ground"), steps++;
  }
  assert(Math.abs(p.y - y0) < 1e-5), reports.push({ name, samples: offsets.length * (n + 1), hit, maxGap: round(maxGap), minApronClear: round(minApronClear), closest, steps });
 }
 t.diagnostic(JSON.stringify(reports)); for (const r of reports)
  assert(r.maxGap > 0.035 && r.maxGap < 0.095, r.name + ": measured arm projects " + r.maxGap + " above apron " + r.closest), assert(r.minApronClear > -0.01 && r.minApronClear < 0.012, r.name + ": dislodged arm must not float or sink: " + r.minApronClear);
});
