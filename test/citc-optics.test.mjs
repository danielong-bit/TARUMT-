import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { SKY, roofAt, citcGlass, reflection } from "../src/campus-packs/citc-optics.mjs";
test("CITC shallow roof keeps eaves and extends symmetrically above the existing ceiling", () => {
 assert.equal(roofAt(0), SKY.base), assert.equal(roofAt(1), SKY.base), assert.equal(roofAt(0.5), SKY.base + SKY.rise);
 for (let i = 0; i <= 100; i++) assert.ok(Math.abs(roofAt(i / 100) - roofAt(1 - i / 100)) < 1e-12);
}), test("Glazing remains single pass and does not write depth; roof cue uses no extra render target", () => {
 const m = citcGlass(T); assert.ok(m.transparent && m.forceSinglePass && !m.depthWrite && m.opacity < 0.2); const s = { fragmentShader: "#include <opaque_fragment>" };
 m.onBeforeCompile(s), assert.match(s.fragmentShader, /diffuseColor.a\+=/), assert.doesNotMatch(s.fragmentShader + reflection, /sampler2D|texture2D|gl_FragDepth/), m.dispose();
});
