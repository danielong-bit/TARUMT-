import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { Reflector } from "three/addons/objects/Reflector.js";
import { SKY, trackLap } from "../src/sports-plan.mjs";
import { fitRain, standLights } from "../src/last-light.mjs";
test("switching levels reuses one target, covers all eight lanes and restores the street mesh", () => {
 const shape = new T.CircleGeometry(1), mirror = new Reflector(shape, { textureWidth: 16, textureHeight: 16 }), target = mirror.getRenderTarget(); mirror.material.uniforms.opacity = { value: 0 };
 const setRoof = fitRain(T, mirror, new T.Texture()), offset = 0.78735;
 setRoof(!0, offset), assert.match(mirror.material.fragmentShader, /if\(onDeck\)/), assert.equal(mirror.material.uniforms.onDeck.value, !0), assert.ok(mirror.position.y > offset + SKY.slab + 0.016 && mirror.position.y < offset + SKY.roof);
 const box = new T.Box3().setFromObject(mirror); for (let lane = 1; lane <= 8; lane++) for (const [x, z] of trackLap(lane))
  assert.ok(x > box.min.x && x < box.max.x && z > box.min.z && z < box.max.z);
 setRoof(!1, 0), assert.equal(mirror.material.uniforms.onDeck.value, !1), assert.equal(mirror.geometry, shape), assert.equal(mirror.getRenderTarget(), target), mirror.dispose();
}), test("the seven working canopy lamps fade with the era and switch off downstairs", () => {
 const arena = new T.Group(), tick = standLights(T, arena), lamps = arena.children[0];
 assert.equal(lamps.geometry.attributes.position.count, 7), tick(!0, 0.5, !0, 720), assert.equal(lamps.material.uniforms.power.value, 0.5), assert.ok(lamps.visible && lamps.material.depthTest);
 for (const state of [[!0, 1, !0], [!1, 0, !0], [!0, 0, !1]])
  tick(...state, 720), assert.equal(lamps.visible, !1);
});
