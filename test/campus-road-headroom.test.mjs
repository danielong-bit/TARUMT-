import { createGait } from "../src/sandbox/body.mjs";
import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { readFileSync } from "node:fs";
import { buildMelati, MELATI_PATH } from "../src/melati.mjs";
import { installCampusRoads } from "../src/campus-packs/campus-roads.mjs";
import { BOUNDARY_MARKERS, MELATI_BOARDS } from "../src/campus-packs/campus-road-signs.mjs";
import { makeCurve } from "../src/campus-packs/campus-road-math.mjs";
import { frame } from "../src/campus-packs/campus-road-geometry.mjs";
import { openAt, radius } from "../src/motion.mjs";
function peakBob() {
 const gait=createGait();
 let peak=0;
 for(let i=0;i<240;i++){
  gait.step(1/60,5/60,1.63,true,false,false);
  peak=Math.max(peak,Math.abs(gait.bob));
 }
 return peak;
}
function streets() {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(), g = new T.BoxGeometry(), m = new T.MeshStandardMaterial({ side: T.DoubleSide }), notes = [], walls = [];
 function box(x, y, z, w, h, d, material, yaw = 0) { const q = new T.Mesh(g, material); return q.position.set(x, y, z), q.rotation.y = yaw, q.scale.set(w, h, d), scene.add(q), q; }
 function sign(text, x, y, z, w, h, { yaw = 0, subtitle } = {}) {
  const q = new T.Mesh(new T.PlaneGeometry(), m);
  return q.position.set(x, y, z), q.rotation.y = yaw, q.scale.set(w, h, 1), q.name = text, q.userData.subtitle = subtitle, notes.push(q), scene.add(q), q;
 }
 const api = { scene, present, after, mat: () => m, sign, box, block: (x, z, w, d, yaw = 0) => walls.push({ x, z, w, d, yaw }) }; buildMelati(T, api);
 const { routes } = installCampusRoads(T, api, { recurveMalinja: !0, arcade: !0 }); return scene.updateMatrixWorld(!0), { scene, notes, walls, routes };
}
test("Melati: a standing/crouched player passes beneath both correctly suspended approach panels", (t) => {
 const { scene, notes, walls } = streets(), ray = new T.Raycaster(), up = new T.Vector3(0, 1, 0), path = makeCurve({ id: "melati", kind: "walk", width: 3.11, points: MELATI_PATH, round: 0 }), source = readFileSync(new URL("../src/main.mjs", import.meta.url), "utf8"), eye = +source.match(/\beye=([\d.]+)/)?.[1], low = +source.match(/crouch\?([\d.]+):eye/)?.[1], bob = peakBob();
 assert([eye, low, bob].every(Number.isFinite)), assert(eye > low && bob > 0);
 const boards = MELATI_BOARDS.map(({ front, x, z }) => notes.find((q) => q.name === front && Math.hypot(q.position.x - x, q.position.z - z) < 1e-3)), overhead = notes.filter((q) => /GATE 3|TAMAN MELATI/.test(q.name));
 assert.equal(overhead.length, 6, "all three approach panels have a supported, backed reverse face");
 for (const q of overhead) assert(q.position.y - q.scale.y * 0.5 > 2.1, "low overhead text: " + q.name); let least = 1 / 0, nearestCeiling = 1 / 0, steps = 0; for (const panel of boards) {
  const { x, y, z } = panel.position, h = panel.scale.y, w = panel.scale.x; assert(w >= 2 && w <= 2.2 && h >= 0.35, "panel proportions fit the actual roof"); const hit = path.nearest([x, z]);
  assert(hit.distance < 0.025, "board centre displaced from the walking line"); const f = frame([x, z], panel.rotation.y), floor = 0.0955; for (let j = 0; j <= 40; j++) {
   const p = f(w * (j / 40 - 0.5), 0); assert(path.nearest(p).distance < 1.3, "board overhangs the clear path"), ray.set(new T.Vector3(p[0], y + h * 0.5 + 0.016, p[1]), up), ray.far = 0.48;
   const soffit = ray.intersectObject(scene, !0).filter((q) => q.distance > 2e-3);
   assert(soffit.length > 0, "board not sheltered by the actual roof: " + panel.name), nearestCeiling = Math.min(nearestCeiling, soffit[0].distance + 0.016);
   for (const h0 of [low - bob, low + bob, eye - bob, eye + bob])
    least = Math.min(least, y - h * 0.5 - h0), assert(h0 + floor + 0.275 < y - h * 0.5, "insufficient headroom at peak head bob"), steps++;
  }
  const dir = path.dir(hit.t), forward = new T.Vector3(dir[0], 0, dir[1]); for (const side of [-0.3, 0, 0.3]) for (const peak of [low - bob, low + bob, eye - bob, eye + bob]) {
   const p = path.at(hit.t - 1.2, side);
   assert(openAt(...p, walls)), ray.set(new T.Vector3(p[0], peak, p[1]), forward), ray.far = 2.4, assert(!ray.intersectObjects(overhead, !1).length, "sign cuts through a camera sight line");
  }
 }
 t.diagnostic(steps + " eye-height samples; eye-to-panel minimum " + least.toFixed(3) + "m, measured panel-to-roof clearance " + nearestCeiling.toFixed(3) + "m");
}), test("numbered secondary markers are readable from both sides, off travel lanes and hard shoulders", () => {
 const { notes, routes } = streets(), expected = { 2: "CITC", 4: "CECE", 5: "HOSTEL", 7: "EAST CAMPUS" }; for (const n of [2, 4, 5, 6, 7]) {
  const markers = BOUNDARY_MARKERS.filter((q) => q[0] === n), signs = notes.filter((q) => q.name === "GATE " + n);
  assert(markers.length > 0), assert.equal(signs.length, markers.length * 2, "gate " + n); for (const [, x, z] of markers) {
   for (const q of routes.lines) assert(q.nearest([x, z]).distance > q.half + q.shoulder + radius, "gate " + n + " on " + q.id);
   const pair = signs.filter((q) => Math.hypot(q.position.x - x, q.position.z - z) < 0.4);
   assert.equal(pair.length, 2), assert(Math.cos(pair[0].rotation.y - pair[1].rotation.y) < -0.999), assert(pair.every((side) => side.userData.subtitle === expected[n]));
  }
 }
});
