import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { createRoadIndex } from "../src/campus-packs/campus-road-math.mjs";
import { buildArenaPublicStreet, frontageHomeSites, frontageFenceOffset, oppositeWalkPoint } from "../src/arena-public-street.mjs";
import { buildGateBusStop, publicGateStop, publicGateWalk, publicGateWalkPoint } from "../src/gate-bus-stop.mjs";
import { campusProfile } from "../src/campus-height.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
import { openAt, moveOnGrid } from "../src/motion.mjs";
import { buildArena } from "../src/arena.mjs";
const roads = createRoadIndex({ recurve: !0 }), q = roads.byId.get("malinja-bend"); test("Arena photo-based street: both sidewalk strips and road lanes clear in Full and Lite", () => {
 for (const lite of [!1, !0]) {
  const scene = new T.Group(), present = new T.Group(), after = new T.Group(), boxes = []; scene.userData.campusMalinjaRecurve = !0;
  const api = { scene, present, after, lite, block: (x, z, w, d, yaw) => boxes.push({ x, z, w, d, yaw }) };
  buildGateBusStop(T, api, q), buildArenaPublicStreet(T, api, q), gradeLegacyScene(T, { roots: [scene, present, after], grade: campusProfile, lite, makeGround: !1 }), scene.updateMatrixWorld(!0);
  const trees = scene.getObjectByName("Setapak \u2022 strangler figs"), service = roads.byId.get("gate6-dropoff"); assert.equal(trees?.count, 4);
  const pos = trees.geometry.attributes.position, world = new T.Matrix4(); for (let i = 0; i < trees.count; i++) {
   trees.getMatrixAt(i, world), world.premultiply(trees.matrixWorld); const base = new T.Vector3().setFromMatrixPosition(world), top = base.y + 2.15;
   assert(!openAt(base.x, base.z, boxes), "missing tree trunk collider"); const check = (v) => {
    const point = [v.x, v.z], { t, distance } = q.nearest(point);
    assert(t < 15 || t > 24, "wood inside the waiting apron"), assert(distance > publicGateWalk.offset + publicGateWalk.half, "wood inside the public path"), assert(distance < frontageFenceOffset - 0.1, "wood through the fence"), assert(service.nearest(point).distance > service.half + service.shoulder + 0.2, "wood on the service walk");
   }; for (let j = 0; j < pos.count; j += 3) {
    if (Math.min(pos.getY(j), pos.getY(j + 1), pos.getY(j + 2)) * world.elements[5] > 2.15) continue;
    const tri = [0, 1, 2].map((k) => new T.Vector3().fromBufferAttribute(pos, j + k).applyMatrix4(world));
    for (let k = 0; k < 3; k++) { const a = tri[k], b = tri[(k + 1) % 3]; a.y <= top && check(a), a.y <= top != b.y <= top && check(a.clone().lerp(b, (top - a.y) / (b.y - a.y))); }
   }
  }
  const paving = scene.getObjectByName("Arena exterior / opposite public footway"), paint = scene.getObjectByName("Arena exterior / roadside parking ticks"), ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 2);
  for (const fn of [(t) => oppositeWalkPoint(q, t, 0.5), (t) => publicGateWalkPoint(q, t)]) {
   const [x, z] = fn(1.75), p = { x, z }; for (const dir of [1, -1]) for (let j = 1; j <= 252; j++) {
    const t = dir > 0 ? 1.75 + j * 0.102 : 27.454 - j * 0.102, [a, b] = fn(t);
    moveOnGrid(p, a - p.x, b - p.z, boxes), assert(Math.hypot(p.x - a, p.z - b) < 1e-4, "footway obstructed " + [lite, t, a, b]);
   }
  }
  for (let j = 1; j < 460; j++) for (const f of [0.18, 0.5, 0.82]) {
   const t = j * 0.1, [x, z] = oppositeWalkPoint(q, t, f), y = campusProfile(x, z); ray.ray.origin.set(x, y + 1, z); const hit = ray.intersectObject(paving, !1)[0];
   assert(hit && Math.abs(hit.point.y - y - 0.116) < 0.034, "opposite pavement seam " + [lite, t, f, hit?.point.y, y]);
  }
  for (const t of [11.4, 21.8, 37.4]) { const [x, z] = q.at(t + 0.031, -5.6), y = campusProfile(x, z); ray.ray.origin.set(x, y + 1, z), assert(ray.intersectObject(paint, !1).length); }
  for (const d of [2.8, 8.1, 13.4, 18.7]) {
   const [x, z] = q.at(publicGateStop.end + d + 0.035, q.half - 1.03), y = campusProfile(x, z);
   ray.ray.origin.set(x, y + 1, z), assert.ok(ray.intersectObject(paint, !1).length, "missing end-of-bay parking tick");
  }
  for (let t = publicGateStop.start; t <= publicGateStop.end; t += 0.054) {
   const [x, z] = q.at(t, q.half - 1.03), y = campusProfile(x, z); ray.ray.origin.set(x, y + 1, z), assert.equal(ray.intersectObject(paint, !1).length, 0, "parking tick in KL162");
  }
  assert.equal(frontageHomeSites(q).length, 6); for (let t = 2; t < 45; t += 0.07) for (const off of [-6, -3, 0, 3, 6])
   assert(openAt(...q.at(t, off), boxes), "new scenery in original travel lane " + [t, off]);
  for (const { x, z } of frontageHomeSites(q)) assert(!openAt(x, z, boxes), "houses are solid"); const doors = scene.children.find((o) => o.isInstancedMesh && o.name === "Arena exterior / doors");
  assert.equal(doors?.count, 6); const matrix = new T.Matrix4(); for (const [index, { x, z, yaw, d }] of frontageHomeSites(q).entries()) {
   doors.getMatrixAt(index, matrix); const xyz = new T.Vector3().setFromMatrixPosition(matrix), v = (xyz.x - x) * Math.sin(yaw) + (xyz.z - z) * Math.cos(yaw);
   assert(v < -d * 0.5, "door must face the public road"), assert(q.nearest([xyz.x, xyz.z]).distance < q.nearest([x, z]).distance, "door must be closer to the road than the house centre");
  }
  assert(scene.children.filter((o) => o.name.startsWith("Arena exterior /")).length < 22, "street assets stay batched");
 }
}), test("Arena sign frontage covers the photographed stalls without spilling onto the sidewalk", () => {
 for (const lite of [!0, !1]) {
  const scene = new T.Group(), present = new T.Group(), after = new T.Group(), boxes = []; buildArena(T, {
   scene, present, after, lite, highRelief: !0, support() { }, block: (x, z, w, d, yaw) => boxes.push({ x, z, w, d, yaw })
  }), gradeLegacyScene(T, {
   roots: [scene, present, after], grade: campusProfile, lite, makeGround: !1, pads: [{ x: 0, z: 0, names: ["Arena \xB7 colonnade", "Arena \xB7 monsoon"] }]
  }), scene.updateMatrixWorld(!0); const parking = scene.getObjectByName("Arena / street-side parking apron"); assert(parking?.isMesh);
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 2); for (const u of [-4, 0, 4]) for (const v of [1.55, 2.65, 3.8, 4.65, 5.55]) {
   const c = Math.cos(0.246), s = Math.sin(0.246), x = 8.23 + u * c + v * s, z = 43.39 - u * s + v * c, y = campusProfile(x, z); ray.ray.origin.set(x, y + 1, z);
   const p = ray.intersectObject(parking, !1)[0]; if (v > 5) { assert.equal(p, void 0); continue; }
   assert(p && Math.abs(p.point.y - (y + 0.065)) < 2e-3, String([u, v, p?.point.y])), assert(openAt(x, z, boxes), "a painted parking bay is not a collider");
  }
 }
}), test("Arena 41968: exposed feet above gravel, 2126 regrowth and a clear return past the sign", () => {
 for (const lite of [!0, !1]) {
  const scene = new T.Group(), present = new T.Group(), after = new T.Group(), boxes = [], arena = buildArena(T, {
   scene, present, after, lite, highRelief: !0, support() { }, block: (x, z, w, d, yaw) => boxes.push({ x, z, w, d, yaw })
  }); gradeLegacyScene(T, { roots: [scene, present, after], grade: campusProfile, lite, makeGround: !1, pads: [{ x: 0, z: 0, names: ["Arena \xB7 colonnade", "Arena \xB7 monsoon"] }] });
  for (const group of [scene, present, after]) group.updateMatrixWorld(!0);
  const sign = scene.getObjectByName("Arena / freestanding entrance letters"), point = (u, v, y = 0) => sign.localToWorld(new T.Vector3(u, y, v)), current = present.getObjectByName("Arena / entrance planting"), late = after.getObjectByName("Arena / reclaimed entrance planting"), kerb = arena.children.find((o) => o.material?.name === "Arena / entrance foreground kerb"), mat = new T.Matrix4();
  kerb.getMatrixAt(0, mat); const size = new T.Vector3().setFromMatrixScale(mat);
  assert(Math.abs(size.x - 10.63) < 1e-5 && Math.abs(size.z - 1.49) < 1e-5), assert.equal(boxes.filter((b) => b.w === 1.29 && b.d === 1.46).length, 9), assert.equal(late.children.find((o) => o.geometry.type === "IcosahedronGeometry").count, 76);
  const down = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0), 0, 2), front = new T.Raycaster(new T.Vector3(), new T.Vector3(0, 0, -1).transformDirection(sign.matrixWorld), 0, 2);
  for (const era of [0, 1, 0]) {
   arena.userData.updateLighting(era); const bed = era ? late : current; for (let j = -16; j <= 16; j++) {
    down.ray.origin.copy(point(j / 4, 0.4, 1.65)); const first = down.intersectObject(bed, !0)[0];
    assert(first), assert.equal(first.object.material.name === "Arena / white gravel", era === 0), era || assert(Math.abs(first.point.y - point(0, 0, 0.59).y) < 1e-5, "fill stays at the foot of the posts");
   }
   if (!era) for (const u of [-3.42, -1.86, -0.33, 1.49, 3.36]) {
    front.ray.origin.copy(point(u, 1.55, 0.68)); const hit = front.intersectObjects([sign, bed], !0)[0]; assert.equal(hit?.object.parent, sign, "the exposed steel post must be in front of the hedge");
   }
   const p = point(-4.5, 1.55);
   for (const end of [4.5, -4.5]) { const q2 = point(end, 1.55); moveOnGrid(p, q2.x - p.x, q2.z - p.z, boxes), assert(Math.hypot(p.x - q2.x, p.z - q2.z) < 1e-5, "parking-side passage blocked"); }
  }
 }
});
