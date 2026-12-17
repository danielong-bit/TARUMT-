import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { buildGate } from "../src/gate.mjs";
import { scatter, zones } from "../src/debris-layout.mjs";
import { openAt, moveOnGrid } from "../src/motion.mjs";
test("oval roof and booth keep two real lanes open, center cannot be crossed", () => {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(), blocks = [], m = new T.MeshStandardMaterial(), shape = new T.BoxGeometry(), noop = () => {
 }, gate = buildGate(T, { scene, present, after, flat: noop, box: (x, y, z) => {
  const o = new T.Mesh(shape, m); return o.position.set(x, y, z), scene.add(o), o;
 }, mat: () => m, block: (x, z, w, d) => blocks.push({ x, z, w, d }), sign: noop, canvasMat: () => m, rng: () => 0.43 }, -19, 53);
 assert.equal(gate.radius[0] > 2 * gate.radius[1], !0), assert.equal(openAt(-19, 53, blocks), !1);
 for (const x of [-23, -15]) { const p = { x, z: 61 }; moveOnGrid(p, 0, -17, blocks), assert.equal(p.z.toFixed(4), "44.0000"); }
 function areaOfGlass(group) {
  let area = 0; const tri = new T.Triangle(); for (const o of group.children) {
   if (!o.material.userData.phaseKeepTransparent) continue; const { index, attributes: { position } } = o.geometry; for (let i = 0; i < (index?.count ?? position.count); i += 3) {
    const n = (j) => index ? index.getX(i + j) : i + j;
    tri.a.fromBufferAttribute(position, n(0)), tri.b.fromBufferAttribute(position, n(1)), tri.c.fromBufferAttribute(position, n(2)), area += tri.getArea();
   }
  }
  return area;
 }
 assert.ok(areaOfGlass(after) < areaOfGlass(present) * 0.91, "glass fragments must have less coverage than whole panes");
 for (const o of [...scene.children, ...present.children, ...after.children]) assert.ok(o.position.toArray().every(Number.isFinite));
}), test("worker and fallback use same deterministic placement and keep debris out of colliders", () => {
 const colliders = [{ x: -19, z: 54, w: 4.2, d: 4.7 }], a = scatter(1721, zones, 90, colliders), b = scatter(1721, zones, 90, colliders);
 assert.deepEqual(a, b), assert.notDeepEqual(a, scatter(1722, zones, 90, colliders)); for (const [x, z, r, angle, type] of a)
  assert.ok(r > 0 && angle >= 0 && type < 4), assert.ok(Math.abs(x + 19) >= 2.22 || Math.abs(z - 54) >= 2.47);
});
