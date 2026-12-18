import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { brightenGateSignPixels } from "../src/gate-model.mjs";
import { nightSign, nightSignLevel, registerNightSigns } from "../src/campus-night-signs.mjs";
import { createEraMaterials } from "../src/era-materials.mjs";

test("Gate 1 booth keeps the light level through era switches and cached daylight", () => {
 const glow = nightSign(new T.MeshBasicMaterial({transparent:true, blending:T.AdditiveBlending}), 0,
  {opacityBase:0, opacityMax:.045}).clone();
 const scene = new T.Group();
 scene.add(new T.Mesh(new T.BoxGeometry(),glow));
 const signs = registerNightSigns(scene), fade = createEraMaterials([glow],[]);
 for (const [era,afterglow] of [[0,true],[.5,true],[1,true],[.4,false],[0,false],[0,true]]) {
  const level = nightSignLevel({era,afterglow});
  signs(level);
  fade(era);
  assert.equal(glow.opacity,.045*level);
  assert.equal(glow.depthWrite,false);
 }
});

test("brightenGateSignPixels turns right-side dark neutral subtitle ink into backlit white while preserving crest and red/blue TAR UMT letters", () => {
 const width = 100, height = 10;
 const data = new Uint8ClampedArray(width * height * 4);
 const setPx = (x, y, r, g, b, a = 255) => {
  const i = (y * width + x) * 4;
  data[i] = r; data[i + 1] = g; data[i + 2] = b; data[i + 3] = a;
 };
 const getPx = (x, y) => {
  const i = (y * width + x) * 4;
  return [data[i], data[i + 1], data[i + 2], data[i + 3]];
 };

 // Left crest dark pixel (x < 27%) -> stays untouched
 setPx(10, 5, 18, 20, 22, 255);
 // Right subtitle dark neutral ink -> turns bright backlit white
 setPx(55, 5, 12, 14, 16, 255);
 // Right subtitle dark charcoal anti-aliased edge -> turns bright backlit white
 setPx(60, 5, 88, 92, 95, 220);
 // Right red TAR letter -> stays vivid red
 setPx(40, 2, 232, 26, 36, 255);
 // Right cyan-blue UMT letter -> stays vivid cyan-blue
 setPx(75, 2, 12, 162, 228, 255);
 // Right transparent background pixel -> stays transparent
 setPx(80, 5, 0, 0, 0, 0);

 brightenGateSignPixels(data, width, height);

 assert.deepEqual(getPx(10, 5), [18, 20, 22, 255]);
 assert.deepEqual(getPx(55, 5), [248, 252, 255, 255]);
 assert.deepEqual(getPx(60, 5), [248, 252, 255, 220]);
 assert.deepEqual(getPx(40, 2), [232, 26, 36, 255]);
 assert.deepEqual(getPx(75, 2), [12, 162, 228, 255]);
 assert.deepEqual(getPx(80, 5), [0, 0, 0, 0]);
});

test("nightSign and registerNightSigns scale additive MeshBasicMaterial opacity smoothly across day, dusk, night, and 2126", () => {
 const scene = new T.Group();
 const washMat = nightSign(new T.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0 }), 0, {
  opacityBase: 0,
  opacityMax: 0.78
 });
 const signMat = nightSign(new T.MeshStandardMaterial({ color: "#ffffff" }), 3.8);
 scene.add(new T.Mesh(new T.PlaneGeometry(1, 1), washMat));
 scene.add(new T.Mesh(new T.PlaneGeometry(1, 1), signMat));

 const apply = registerNightSigns(scene);

 // Day -> off
 apply(nightSignLevel({ night: 0, dusk: 0, afterglow: false, era: 0 }));
 assert.equal(washMat.opacity, 0);
 assert.equal(signMat.emissiveIntensity, 0);

 // Dusk / Afterglow -> 58%
 apply(nightSignLevel({ night: 0, dusk: 1, afterglow: true, era: 0 }));
 assert.ok(Math.abs(washMat.opacity - 0.78 * 0.58) < 1e-6);
 assert.ok(Math.abs(signMat.emissiveIntensity - 3.8 * 0.58) < 1e-6);

 // Night -> full 100%
 apply(nightSignLevel({ night: 1, dusk: 0, afterglow: false, era: 0 }));
 assert.ok(Math.abs(washMat.opacity - 0.78) < 1e-6);
 assert.ok(Math.abs(signMat.emissiveIntensity - 3.8) < 1e-6);

 // 2126 Ruined era -> off
 apply(nightSignLevel({ night: 1, dusk: 0, afterglow: false, era: 1 }));
 assert.equal(washMat.opacity, 0);
 assert.equal(signMat.emissiveIntensity, 0);
});
