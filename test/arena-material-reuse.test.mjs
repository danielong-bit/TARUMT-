import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { buildArena } from "../src/arena.mjs";
import { runningBrick, setCampusSwatches } from "../src/campus-materials.mjs";
test("Arena: tower and podium reuse identical clay pixels with independent texture transforms", () => {
 const scene = new T.Group(), present = new T.Group(), after = new T.Group(), clay = Uint8ClampedArray.from({ length: 256 * 256 * 4 }, (_, i) => i * 31 + (i >> 8) * 17 & 255);
 setCampusSwatches({ clay }); try {
  buildArena(T, { scene, present, after, lite: !0, highRelief: !0, block() { }, support() { } }); const variants = /* @__PURE__ */ new Map();
  scene.traverse((o) => { o.material?.name === "Fired clay / recessed mortar" && variants.set(o.material.map.repeat.x, o.material); }); const wall = variants.get(2.2), base = variants.get(4.5);
  assert(wall && base && base !== wall); const oracle = runningBrick(T, { x: 4.5, y: 2.4 }), unique = /* @__PURE__ */ new Set(); for (const channel of ["map", "bumpMap", "roughnessMap"]) {
   const a = wall[channel], b = base[channel], reference = oracle[channel];
   assert.notStrictEqual(a, b), assert.strictEqual(a.source, b.source), assert.deepEqual(a.repeat.toArray(), [2.2, 10.9]), assert.deepEqual(b.repeat.toArray(), [4.5, 2.4]), b.updateMatrix(), reference.updateMatrix(), assert.deepEqual(b.matrix.elements, reference.matrix.elements);
   for (const k of ["colorSpace", "anisotropy", "magFilter", "minFilter", "wrapS", "wrapT", "format", "type", "generateMipmaps", "flipY"]) assert.equal(b[k], reference[k]);
   assert.deepEqual(b.image.data, reference.image.data), unique.add(a.image.data.buffer), unique.add(b.image.data.buffer), b.repeat.x = 7, assert.equal(a.repeat.x, 2.2);
  }
  assert.equal(unique.size, 3), assert.equal([...unique].reduce((n, buf) => n + buf.byteLength, 0), 3 * 1024 * 1024);
 } finally {
  setCampusSwatches(null);
 }
});
