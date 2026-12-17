import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { buildStreet } from "../src/street.mjs";
import { gateAssembly, gatePoint } from "../src/gate-alignment.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
test("Gate 1 homes retain all lot barriers and keep both eras on their original grade anchors", () => {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(), blocks = [], noop = () => {
 }, unit = new T.BoxGeometry(), a = {
  scene, present, after, flat: noop, mat: (name, color) => new T.MeshStandardMaterial({ name, color }), canvasMat: () => new T.MeshStandardMaterial(), sign: noop, rng: () => 0.43,
  block: (...args) => blocks.push(args),
  box(x, y, z, w, h, d, m, angle) { const q = new T.Mesh(unit, m); return q.position.set(x, y, z), q.scale.set(w, h, d), q.rotation.y = angle ?? 0, scene.add(q), q; }
 }, [gx, gz] = [-19.04, 53.38]; gateAssembly(T, a, gx, gz, noop, buildStreet), scene.updateMatrixWorld(!0), after.updateMatrixWorld(!0);
 const roots = [scene, present, after], grade = (x, z) => 0.023 * x - 0.019 * z + 0.3, details = [];
 for (const host of roots) host.traverse((q) => { /^Malinja residence \d+ \/ /.test(q.name) && details.push(q); });
 assert.equal(details.filter((q) => q.parent.parent === scene).length, 13), assert.equal(details.filter((q) => q.parent.parent === after).length, 8), assert.equal(present.children.flatMap((q) => q.children).filter((q) => q.name.startsWith("Malinja residence")).length, 0);
 for (const q of details) {
  q.geometry.computeBoundingBox(); const g = q.geometry.boundingBox, i = Number(q.name.match(/\d+/)[0]) - 1, x = -41 + i * 6.05, z = 41.1 - x * 0.04;
  assert(Math.max(-g.min.x, g.max.x) < 2.95), assert(g.min.z > -0.56 && g.max.z < 5.22), assert(g.min.y > -0.03 && g.max.y < 6), assert(q.geometry.getAttribute("color").count === q.geometry.getAttribute("position").count), assert(q.geometry.index.count <= 1404, "keep close details batched and lightweight"), assert.deepEqual(q.userData.gradeAnchor, gatePoint(gx + x, gz + z - 4.47));
  const [cx, cz] = gatePoint(gx + x, gz + z); assert(blocks.some((b) => b[0] === cx && b[1] === cz && b[2] === 5.88 && b[3] === 8.9));
 }
 gradeLegacyScene(T, { roots, grade, lite: !1 }); for (const host of roots) host.updateMatrixWorld(!0);
 for (const q of details) assert(Math.abs(q.getWorldPosition(new T.Vector3()).y - grade(...q.userData.gradeAnchor)) < 1e-7);
});
