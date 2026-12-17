import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as T from "three";
import { buildGate } from "../src/gate.mjs";
import { parseGate } from "../src/gate-model.mjs";
import { gateAssembly, gateCenter, gatePoint } from "../src/gate-alignment.mjs";
import { campusGroundHeight, worldV7 } from "../src/campus-height.mjs";
import { createSupportField, createVerticalMover } from "../src/vertical-motion.mjs";
const glb = readFileSync(new URL("../src/assets/gate1-blender.glb", import.meta.url)), asset = await parseGate(glb.buffer.slice(glb.byteOffset, glb.byteOffset + glb.byteLength)), local = (u, v) => gatePoint(gateCenter[0] + u, gateCenter[1] + v);
function assemble(gateVisual, lite) {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(), colliders = [], mat = (name, color) => new T.MeshStandardMaterial({ name, color }), cube = new T.BoxGeometry(), plane = new T.PlaneGeometry(), add = (geo, x, y, z, m) => {
  const o = new T.Mesh(geo, m); return o.position.set(x, y, z), scene.add(o), o;
 }; gateAssembly(T, {
  scene, present, after, colliders, gateVisual, lite, mat, canvasMat: mat, rng: () => 0.43, sign() { },
  box(x, y, z, w, h, d, m, yaw = 0) { const o = add(cube, x, y, z, m); return o.scale.set(w, h, d), o.rotation.y = yaw, o; },
  flat(x, z, w, d, m, y = 0) { const o = add(plane, x, y, z, m); return o.scale.set(w, d, 1), o.rotation.x = -Math.PI * 0.5, o; }, block: (x, z, w, d, yaw) => colliders.push({ x, z, w, d, yaw })
 }, ...gateCenter, buildGate, () => {
 }); for (const group of [scene, present, after]) group.updateMatrixWorld(!0); return { scene, present, after, colliders };
}
const create = (colliders) => createVerticalMover({ field: createSupportField({ ground: campusGroundHeight }), colliders, world: worldV7 });
function reach(m, { u, from, to, height }) {
 const [x, z] = local(u, from), [goalX, goalZ] = local(u, to), p = { bodyHeight: height }; assert(m.place(p, { x, z, id: "ground" }), "playable approach launch " + [u, from, height]);
 for (let i = 1; i <= 60; i++) { const t = i / 60, mx = x + (goalX - x) * t, mz = z + (goalZ - z) * t; m.move(p, mx - p.x, mz - p.z); }
 return Math.hypot(p.x - goalX, p.z - goalZ);
}
for (const lite of [!0, !1]) test("Gate 1: fitted stowed leaves stop passage only over visible steel; lite=" + lite, () => {
 const { present, after, colliders } = assemble(asset, lite), fixed = create(colliders); assert(present.getObjectByName("Gate 1 / Blender model"));
 for (const side of [-1, 1]) for (const height of [1.18, 1.76]) for (const [from, to] of [[3.55, 0.37], [0.37, 3.55]]) {
  for (const u of [12.08, 12.45, 12.9, 13.22])
   assert(reach(fixed, { u: u * side, from, to, height }) < 1e-6, "a player should pass the visible free corner " + [u, side, height, from]);
  for (const u of [7.52, 9.69, 11.64])
   assert(reach(fixed, { u: u * side, from, to, height }) > 0.5, "the visible folded lattice remains solid " + [u, side, height, from]);
 }
 const leaves = after.children.flatMap((o) => { const a = []; return o.traverse((n) => { n.name === "Gate 1 / aligned weathered stowed leaves" && a.push(n); }), a; });
 assert(leaves.length === 1, "the abandoned silhouette must match the same envelope");
}); test("Gate 1: the no-GLB procedural fallback retains its original stowed fence and physical reach", () => {
 const { present, after, colliders } = assemble(null, !0), m = create(colliders);
 assert(!present.getObjectByName("Gate 1 / Blender model")), assert(!after.getObjectByName("Gate 1 / aligned weathered stowed leaves"));
 for (const side of [-1, 1]) for (const [from, to] of [[3.55, 0.37], [0.37, 3.55]])
  assert(reach(m, { u: 12.45 * side, from, to, height: 1.76 }) > 0.5, "no-asset fallback still displays the wider lattice");
});
