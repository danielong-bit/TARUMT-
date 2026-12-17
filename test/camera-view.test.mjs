import { test } from "node:test";
import assert from "node:assert/strict";
import { campusCameraFov as lens } from "../src/camera-view.mjs";
const horizontal = (width, height, vertical) => 2 * Math.atan(Math.tan(vertical * Math.PI / 360) * width / height) * 180 / Math.PI;
test("portrait phones keep both sides of a walk visible without fisheye", () => {
 for (const [w, h] of [[360, 800], [390, 844], [412, 915], [360, 760]]) {
  const f = lens(w, h, { touch: !0 }), hf = horizontal(w, h, f); assert(Math.abs(hf - 43) < 1e-8, "vertical FOV narrowed the horizontal view"), assert(f <= 86 && hf > horizontal(w, h, 67) + 6);
 }
}), test("desktop, tablets and landscape keep their composition", () => {
 for (const [w, h] of [[1280, 800], [1920, 1080], [1024, 768]]) assert.equal(lens(w, h), 60);
 assert.equal(lens(844, 390, { touch: !0 }), 67), assert.equal(lens(768, 1024, { touch: !0 }), 67), assert.equal(lens(1, 9999, { touch: !0 }), 86), assert.equal(lens(0, 0, { touch: !0 }), 60);
});
