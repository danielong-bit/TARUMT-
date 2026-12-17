import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { campusGroundHeight as ground, campusProfile as grade, worldV7 } from "../src/campus-height.mjs";
import { YUM_RIMBA_SIDE_PATH, installYumRimbaSide } from "../src/yum-rimba-side.mjs";
import { YUM_TO_C_PATH } from "../src/yum-rimba-route.mjs";
import { createVerticalMover, createSupportField } from "../src/vertical-motion.mjs";
import { installRimba, RIMBA_ARRIVAL } from "../src/campus-packs/rimba.mjs";
import { RIMBA_ROUTES } from "./rimba-routes.mjs";
import { tile, top } from "../src/block-l/placement.mjs";
import { RIMBA_EAST_TOE, rimbaEastToeLevel } from "../src/rimba-east-toe.mjs";
function fixture(lite) {
 const scene = new T.Group(), colliders = [], surfaces = [], a = {
  scene, lite, highRelief: !0, present: new T.Group(), after: new T.Group(), support: (s) => surfaces.push(s), block: (x, z, w, d, yaw = 0, range = {}) => colliders.push({ x, z, w, d, yaw, ...range })
 }; installRimba(T, a); for (const s of surfaces) s.y += grade(s.x, s.z); for (const b of colliders) for (const key of ["minY", "maxY"]) b[key] != null && (b[key] += grade(b.x, b.z));
 const branch = new T.Group(), stats = installYumRimbaSide(T, { ...a, scene: branch }, grade);
 return branch.updateMatrixWorld(!0), { mover: createVerticalMover({ field: createSupportField({ ground, surfaces }), colliders, world: worldV7 }), branch, stats, surfaces };
}
function roundtrip(mover, pts, step, observe = () => {
}) {
 const p = {}; assert(mover.place(p, { x: pts[0][0], z: pts[0][1] })); const seen = [p.supportId]; for (const [x, z] of pts.slice(1).concat(pts.slice(0, -1).reverse())) {
  const ax = p.x, az = p.z, n = Math.ceil(Math.hypot(x - ax, z - az) / step); for (let i = 1; i <= n; i++) {
   const tx = ax + (x - ax) * i / n, tz = az + (z - az) * i / n;
   mover.move(p, tx - p.x, tz - p.z), assert(Math.hypot(p.x - tx, p.z - tz) < 1e-5, "blocked at " + [tx, tz]), p.supportId !== seen.at(-1) && seen.push(p.supportId), observe(p);
  }
 }
 return seen;
}
test("Rimba east: canopy and two low steps align with feet; ground bypass and rear lane stay clear", () => {
 assert.deepEqual(YUM_TO_C_PATH.at(-1), YUM_RIMBA_SIDE_PATH[0]), assert.deepEqual(YUM_RIMBA_SIDE_PATH.at(-1), [RIMBA_ARRIVAL.x, RIMBA_ARRIVAL.z]);
 const expected = ["ground", "yum-rimba-ramp", "yum-rimba-landing", "yum-rimba-step-1", "yum-rimba-step-2", "ground"]; for (const lite of [!0, !1]) {
  const { mover, branch, stats, surfaces } = fixture(lite); assert(stats.drawables <= 2 && stats.triangles < 3200); const [ramp, landing, first, last] = surfaces.slice(-4);
  assert(ramp.slopeZ > 0 && ramp.slopeZ < 0.1), assert(top + tile > landing.y && landing.y > first.y && first.y > last.y), assert(Math.abs(last.y - ground(-108.87, 9.47)) < 1e-5);
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 2.8); for (const s of [ramp, landing, first, last])
   for (const q of [-0.33, -0.12, 0.13, 0.34]) {
    const x = s.x + s.w * q, z = s.z + s.d * q, y = s.y + s.d * q * s.slopeZ; ray.ray.origin.set(x, y + 2.2, z); const hit = ray.intersectObject(branch, !0)[0];
    assert(hit && Math.abs(hit.point.y - y) < 0.014, "deck gap or low roof at " + [x, z]);
   }
  for (const shift of [-0.35, -0.25, 0, 0.25, 0.35]) {
   const pts = YUM_RIMBA_SIDE_PATH.map(([x, z], i) => [x + (i > 0 && i < 4 ? shift : 0), z + (i === 3 || i === 4 ? shift : 0)]);
   for (const step of [0.035, 0.085, 0.19]) { const seq = roundtrip(mover, pts, step); assert.deepEqual(seq, [...expected, ...expected.slice(0, -1).reverse()]); }
  }
  assert.deepEqual(roundtrip(mover, [[-103.35, 0.18], [-103.35, 11.9], [-108.8, 11.9]], 0.09), ["ground"]), roundtrip(mover, RIMBA_ROUTES["rimba-north-link"], 0.065);
 }
}), test("Rimba east toe: the new pavement and walking surface meet the unchanged ramp without a snap", () => {
 const { x, blendNorth: n, rampNorth: s } = RIMBA_EAST_TOE, level = rimbaEastToeLevel(grade); for (const lite of [!0, !1]) {
  const { mover, branch } = fixture(lite), ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 0.4); for (const dx of [-0.405, -0.34, -0.23, 0, 0.19, 0.34, 0.405]) {
   const u = x + dx; let prev = null; const ids = roundtrip(mover, [[u, n - 0.07], [u, s + 0.37]], 6e-3, (p) => {
    if (p.z >= n && p.z < s + 0.12) {
     ray.ray.origin.set(p.x, p.y + 0.21, p.z); const hit = ray.intersectObject(branch, !0)[0]; assert(hit && Math.abs(hit.point.y - p.y) < 0.01, "paving out of contact at " + [p.x, p.z]);
    }
    prev !== null && assert(Math.abs(p.y - prev) < 4e-3, "ramp toe height jump at " + [p.x, p.z]), prev = p.y;
   }); assert.deepEqual(ids, ["ground", "yum-rimba-ramp", "ground"]), assert(Math.abs(ground(u, s - 1e-4) - level) < 8e-5);
  }
  for (const dx of [-0.45, 0.45])
   assert(mover.open(x + dx, ground(x + dx, n + 0.18), n + 0.18)), assert(!mover.open(x + dx, ground(x + dx, s + 0.12), s + 0.12));
  for (const stride of [9e-3, 0.023, 0.063, 0.191])
   assert.deepEqual(roundtrip(mover, [[x - 1.25, 3.746], [x + 1.25, 3.746]], stride), ["ground"]);
 }
});
