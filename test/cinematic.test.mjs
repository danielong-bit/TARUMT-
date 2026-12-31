import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { createCinematic,fragmentOnlyHooks } from "../src/cinematic.mjs";
import { createSpatialFill } from "../src/spatial.mjs";
function shaderOf(material, type = "standard") { const shader = { fragmentShader: T.ShaderLib[type].fragmentShader, uniforms: {} }; return material.onBeforeCompile(shader), shader; }
test("air composes with diffuse probes once and restores the previous shaders", () => {
 const scene = new T.Scene(), sun = new T.DirectionalLight(), geom = new T.BoxGeometry(); sun.castShadow = !0;
 const m = new T.MeshStandardMaterial(), custom = new T.ShaderMaterial(), lambert = new T.MeshLambertMaterial(), glass = new T.MeshPhysicalMaterial();
 scene.add(new T.Mesh(geom, [m, custom, lambert]), new T.Mesh(geom, glass), new T.InstancedMesh(geom, m, 2));
 const grid = { rgb: [0.25, 0.32, 0.14] }, probes = createSpatialFill(T, scene, { size: [1, 1], bounds: [-1, -1, 1, 1], timelines: { present: grid, after: grid } }), before = m.onBeforeCompile, key = m.customProgramCacheKey(), native = custom.onBeforeCompile, air = createCinematic(T, { scene, sun });
 assert.equal(air.materialCount, 3), assert.equal(custom.onBeforeCompile, native), assert.notEqual(m.customProgramCacheKey(), key);
 assert.ok(fragmentOnlyHooks.has(m.onBeforeCompile));
 assert.ok(!fragmentOnlyHooks.has(custom.onBeforeCompile));
 const version = m.version, shaders = [shaderOf(m), shaderOf(lambert, "lambert"), shaderOf(glass, "physical")]; air.update(0.25); for (const { uniforms: u, fragmentShader: s } of shaders)
  assert.ok(u.uCourtyardProbes.value.isDataTexture), assert.equal(u.uCampusEra.value, 0.25), assert.equal(u.uCampusSunMatrix.value, sun.shadow.matrix), assert.equal(s.match(/uniform float uCampusEra;/g)?.length, 1), assert.match(s, /texture\(directionalShadowMap\[0\]/), assert.ok(s.indexOf("airLit") < s.indexOf("#include <tonemapping_fragment>"));
 air.update(1.2), assert.equal(shaders[0].uniforms.uCampusEra.value, 1), assert.equal(m.version, version), air.dispose(), assert.equal(m.onBeforeCompile, before), assert.equal(m.customProgramCacheKey(), key), assert.doesNotMatch(shaderOf(m).fragmentShader, /uCampusEra/), probes.dispose();
}), test("lite and no-sun paths use a height mist without the shaft loop or any new sampler", () => {
 const scene = new T.Scene(), m = new T.MeshStandardMaterial(), sun = new T.DirectionalLight(); sun.castShadow = !0, scene.add(new T.Mesh(new T.PlaneGeometry(), m));
 for (const config of [{ sun, lite: !0 }, {}]) {
  const air = createCinematic(T, { scene, ...config }), { fragmentShader: s, uniforms: u } = shaderOf(m);
  // The compact lamp loop inlines native Three.js directional shadow reads.
  assert.deepEqual(s.match(/.*directionalShadowMap.*/g), T.ShaderChunk.lights_fragment_begin.match(/.*directionalShadowMap.*/g));
  assert.match(s, /airMidY/), assert.doesNotMatch(s, /airTaps|uCampusSunMatrix|uAgeTex/), assert.deepEqual(Object.keys(u), ["uCampusEra"]), air.update(-0.2), assert.equal(u.uCampusEra.value, 0), air.dispose();
 }
}), test("export mode has its own eight-tap program key and full remains sixteen", () => {
 const sun = new T.DirectionalLight(), scene = new T.Scene(), m = new T.MeshStandardMaterial(); sun.castShadow = !0, scene.add(new T.Mesh(new T.PlaneGeometry(), m));
 const keys = /* @__PURE__ */ new Set(); for (const samples of [8, 16]) {
  const air = createCinematic(T, { scene, sun, samples }); keys.add(m.customProgramCacheKey()), assert.ok(shaderOf(m).fragmentShader.includes("const int airTaps = " + samples + ";")), air.dispose();
 }
 assert.equal(keys.size, 2);
});

test('night suppresses era shafts even after a reflection pass',()=>{
 const scene=new T.Scene(),sun=new T.DirectionalLight(),material=new T.MeshStandardMaterial();
 sun.castShadow=true;
 scene.add(new T.Mesh(new T.BoxGeometry(),material));
 const air=createCinematic(T,{scene,sun});
 const {uAirScale}=shaderOf(material).uniforms;
 for(const era of [0,.5,1]){
  air.update(era,false,1);
  air.setShafts(false);air.setShafts(true);
  assert.equal(uAirScale.value,0);
 }
 air.update(1,false,0);
 assert.equal(uAirScale.value,1);
 air.dispose();
});

test('unlit and out-of-range lamps skip attenuation without changing the native shadow loop',()=>{
 const scene=new T.Scene(),material=new T.MeshLambertMaterial();
 scene.add(new T.Mesh(new T.BoxGeometry(),material));
 const air=createCinematic(T,{scene,lite:true});
 const {fragmentShader:shader}=shaderOf(material,'lambert');
 const source=T.ShaderChunk.lights_fragment_begin;
 const native=source.slice(source.indexOf('#if ( NUM_POINT_LIGHTS > 0 )'),source.indexOf('#if ( NUM_SPOT_LIGHTS > 0 )'));
 assert.ok(shader.includes('#if NUM_POINT_LIGHT_SHADOWS > 0\n'+native+'#else'));
 const loop=shader.slice(shader.indexOf(native)+native.length,shader.indexOf('#if ( NUM_SPOT_LIGHTS > 0 )'));
 assert.match(loop,/pointLight\.color == vec3\(0\.0\)\) continue;/);
 assert.match(loop,/pointLight\.distance > 0\.0 && length\(pointLight\.position - geometryPosition\) > pointLight\.distance\) continue;\s+getPointLightInfo/);
 assert.match(loop,/if \(!directLight\.visible\) continue;\s+RE_Direct/);
 air.dispose();
});

test('2026 keeps the base grain and twilight sheen, and even a small era fade enables moss',()=>{
 const scene=new T.Scene(),sun=new T.DirectionalLight(),material=new T.MeshStandardMaterial();
 sun.castShadow=true;
 scene.add(new T.Mesh(new T.BoxGeometry(),material));
 const air=createCinematic(T,{scene,sun});
 const {fragmentShader:shader,uniforms}=shaderOf(material);
 const key=material.customProgramCacheKey(),version=material.version;
 const compact=shader.replace(/\s+/g,'');
 const moss=compact.match(/if\(uCampusEra>0\.0\)\{[^}]*streakAge=texture2D[^}]+\}/);
 assert.ok(moss);
 assert.match(compact.slice(0,moss.index),/diffuseColor\.rgb\*=.*bbAge\.g/);
 assert.match(compact.slice(moss.index+moss[0].length),/if\(uTwilight>0\.0\)\{floatsheen/);
 assert.ok(compact.includes('if(uCampusEra>0.0){floatairMidY'));
 for(const era of [0,.00001,.4,1])for(const twilight of [true,false]){
  air.update(era,twilight);
  assert.equal(uniforms.uCampusEra.value,era);
  assert.equal(uniforms.uTwilight.value,Number(twilight));
  assert.equal(material.customProgramCacheKey(),key);
  assert.equal(material.version,version);
 }
 air.dispose();
});
