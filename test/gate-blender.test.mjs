import test from "node:test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import * as T from "three";
import { parseGate, gatePlacement } from "../src/gate-model.mjs";
import { gatePoint, gateAngle } from "../src/gate-alignment.mjs";
import { buildArenaMark } from "../src/arena-mark.mjs";
test("embedded Blender export is metric, uses 11 batches, and supplies two clear lanes", async () => {
 const bytes = readFileSync(new URL("../src/assets/gate1-blender.glb", import.meta.url)); assert(bytes.length < 155e4);
 const src = await parseGate(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength)), root = gatePlacement(src, 0, 0, !0), box = new T.Box3().setFromObject(root), size = box.getSize(new T.Vector3());
 let batches = 0, panes = 0; root.traverse((o) => {
  o.isMesh && (batches++, o.material.name.includes("Teal laminated") && (panes++, assert.equal(o.material.transmission, 0), assert(o.material.opacity < 1), assert(!o.material.depthWrite)));
 }), assert.equal(batches, 11), assert.equal(panes, 1), assert(size.x > 21 && size.x < 24), assert(size.y > 6.5 && size.y < 6.8);
 const y = 1.68, ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, 0, -1)); root.updateMatrixWorld(!0); for (const x of [-4.44, 4.49])
  ray.ray.origin.set(x, y, 20), assert.equal(ray.intersectObject(root, !0).length, 0);
 ray.ray.origin.set(0, y, 20), assert(ray.intersectObject(root, !0).length > 0); const p = gatePoint(-19.04, 53.38 + 24); assert(gateAngle > 0.55 && p[0] > -7 && p[1] > 73);
}), test("photo-based curb is painted on the existing riser only", async () => {
 const bytes = readFileSync(new URL("../src/assets/gate1-blender.glb", import.meta.url)), src = await parseGate(Uint8Array.from(bytes).buffer), island = (name) => name.getObjectByName("Gate1__Cast_concrete"), original = island(src), painted = island(gatePlacement(src, 0, 0, !0)), { position, normal, color } = painted.geometry.attributes;
 assert.equal(position.count, original.geometry.index.count), assert.deepEqual(
  painted.geometry.computeBoundingBox() ?? painted.geometry.boundingBox, original.geometry.computeBoundingBox() ?? original.geometry.boundingBox
 ), assert.equal(original.geometry.attributes.color, void 0), assert.equal(painted.material.vertexColors, !0); const sides = /* @__PURE__ */ new Set(); for (let i = 0; i < position.count; i++)
  Math.abs(normal.getY(i)) < 0.08 ? sides.add(color.getX(i).toFixed(4)) : assert(Math.abs(color.getX(i) - original.material.color.r) < 1e-6);
 assert.equal(sides.size, 2);
}), test("Arena sign uses orange letters only in Present, with the same shared mesh", () => {
 const group = buildArenaMark(T, new T.Group(), 0, 0, 0, 0), orange = group.children.find((o) => o.material.name === "Arena / orange entrance letters").material;
 assert.equal(orange.color.getHex(), 15691801), group.userData.updateFinish(1), assert.equal(orange.color.getHex(), 15546396), group.userData.updateFinish(0), assert.equal(orange.color.getHex(), 15691801);
});
