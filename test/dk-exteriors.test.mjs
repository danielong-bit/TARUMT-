import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as T from "three";
import { map } from "../src/world.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
import { campusGroundHeight as ground, campusProfile, worldV7 } from "../src/campus-height.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
import { installCampusInfill } from "../src/campus-packs/campus-infill.mjs";
import { DK_LAYOUT } from "../src/campus-packs/infill-surround.mjs";
const { walks, views } = JSON.parse(readFileSync(new URL("./dk-exterior-views.json", import.meta.url))), origins = { library: [-31.707, -72.08], "gate-7": [225.45752, 65.25001] };
for (const lite of [!0, !1]) test("DK W/X/Y/Z and paired halls: sealed shells, fitted rims and sightlines, lite=" + lite, (t) => {
 const scene = new T.Group(), colliders = [], unit = new T.BoxGeometry(), api = {
  scene, present: new T.Group(), after: new T.Group(), lite, highRelief: !0, sign() { }, mat: (name, color) => new T.MeshBasicMaterial({ name, color }),
  block: (x, z, w, d, yaw = 0) => colliders.push({ x, z, w, d, yaw }),
  box(x, y, z, w, h, d, m, angle = 0) { const o = new T.Mesh(unit, m); return o.position.set(x, y, z), o.rotation.y = angle, o.scale.set(w, h, d), scene.add(o), o; }
 }; installCampusInfill(T, api, { map, lite, dem: !0 }), gradeLegacyScene(T, { roots: [scene], grade: campusProfile, makeGround: !1, lite }), scene.updateMatrixWorld(!0);
 const mover = createVerticalMover({ field: createSupportField({ ground }), colliders, world: worldV7 }), cast = new T.Raycaster(), reached = /* @__PURE__ */ new Set(); let steps = 0, rays = 0;
 for (const { id, key, points } of walks) {
  const [x, z] = origins[key], p = { bodyHeight: 1.76 }; assert(mover.place(p, { x, z, id: "ground" })); for (const [u, v] of [...points, ...points.slice(0, -1).reverse(), [x, z]]) {
   const a = p.x, b = p.z, n = Math.ceil(Math.hypot(u - a, v - b) / 0.065); for (let i = 1; i <= n; i++) {
    const X = a + (u - a) * i / n, Z = b + (v - b) * i / n;
    mover.move(p, X - p.x, Z - p.z), steps++, assert(p.supportId === "ground" && Math.hypot(p.x - X, p.z - Z) < 1e-5, "Missed " + id + " " + [X, Z]);
   }
   for (const view of views) Math.hypot(view.eye[0] - u, view.eye[1] - v) < 1e-5 && reached.add(view.id);
  }
 }
 assert.equal(reached.size, 7); for (const { id, eye: [x, z], tip: [tx, tz] } of views) {
  const [, a, b, yaw, w, d] = DK_LAYOUT.find((row) => row[0] === id), [cx, cz] = map(a, b), c = Math.cos(yaw), s = Math.sin(yaw);
  assert(!mover.place({ bodyHeight: 1.18 }, { x: cx, z: cz, id: "ground" }), "opened " + id);
  const deck = scene.children.find((m) => m.isMesh && m.material?.name === "Infill slab" && Math.hypot(m.position.x - cx, m.position.z - cz) < 1e-3); assert(deck, "absent footprint " + id);
  const camera = new T.Vector3(x, ground(x, z) + 1.68, z); cast.set(camera, new T.Vector3(tx, ground(tx, tz) + 0.031, tz).sub(camera).normalize());
  const hit = cast.intersectObject(deck, !1)[0]?.point; assert(hit && Math.hypot(hit.x - tx, hit.z - tz) < 0.12, "missing visible lip " + id); for (const side of [-1, 1]) for (const end of [!1, !0]) {
   const span = (end ? d : w) - 0.2, n = Math.ceil(span / 0.081); for (const offset of end ? [0.319, 0.337] : [0.315]) for (let i = 0; i <= n; i++) {
    const v = side * ((end ? w : d) * 0.5 + offset), u = span * (i / n - 0.5), X = cx + c * (end ? v : u) + s * (end ? u : v), Z = cz - s * (end ? v : u) + c * (end ? u : v), y = ground(X, Z);
    assert(mover.open(X, y, Z, 1.76), "apron blocked " + id), cast.ray.origin.set(X, y + 3, Z), cast.ray.direction.set(0, -1, 0); const gap = cast.intersectObject(deck, !1)[0]?.point.y - y;
    rays++, assert(gap > 0.012 && gap < 0.06, "wrong floor " + [id, X, Z, gap]);
   }
  }
 }
 t.diagnostic(steps + " steps; " + rays + " oriented rim samples; " + reached.size + " standing views");
});
