import { clamp, clamp01 } from "./math-util.mjs";
import {fragmentOnlyHooks} from './cinematic.mjs';
const marker = "#include <lights_fragment_begin>", declarations = `
uniform sampler2D uCourtyardProbes;
uniform vec4 uCourtyardBounds;
uniform vec2 uCourtyardSize;
uniform float uCourtyardBlend;
uniform float uCourtyardEnergy;
`, fragment = `
#if defined( RE_IndirectDiffuse )
  vec3 courtyardWorld=((vec4(geometryPosition,1.0)-viewMatrix[3])*viewMatrix).xyz;
  vec2 courtyardUV=clamp((courtyardWorld.xz-uCourtyardBounds.xy)*uCourtyardBounds.zw,0.0,1.0);
  vec2 courtyardTC=(0.5+courtyardUV*(uCourtyardSize-1.0))/(uCourtyardSize*vec2(1.0,2.0));
  vec3 courtyardA=texture2D(uCourtyardProbes,courtyardTC).rgb;
  vec3 courtyardB=texture2D(uCourtyardProbes,courtyardTC+vec2(0.0,0.5)).rgb;
  irradiance+=mix(courtyardA,courtyardB,uCourtyardBlend)*uCourtyardEnergy;
#endif
`;
function createSpatialFill(T, group, data, gain = 0.35) {
 const [nx, nz] = data.size, [x0, z0, x1, z1] = data.bounds; if (!(nx >= 1 && nz >= 1 && x1 > x0 && z1 > z0)) throw Error("Invalid irradiance bounds");
 const atlas = new Uint8Array(nx * nz * 8), fields = [data.timelines.present.rgb, data.timelines.after.rgb]; let scale = 1e-6;
 for (const field of fields) { if (field.length !== nx * nz * 3) throw Error("Incorrect irradiance field size"); for (const v of field) Number.isFinite(v) && v > scale && (scale = v); }
 let j = 0; for (const field of fields) for (let i = 0; i < field.length; i += 3) {
  for (let c = 0; c < 3; ++c) { const v = field[i + c]; atlas[j++] = Number.isFinite(v) ? clamp(Math.round(255 * v / scale), 0, 255) : 0; }
  atlas[j++] = 255;
 }
 const texture = new T.DataTexture(atlas, nx, nz * 2, T.RGBAFormat, T.UnsignedByteType);
 texture.minFilter = texture.magFilter = T.LinearFilter, texture.generateMipmaps = !1, texture.flipY = !1, texture.name = "Two timeline diffuse probes", texture.needsUpdate = !0; const uniforms = {
  uCourtyardProbes: { value: texture }, uCourtyardBlend: { value: 0 }, uCourtyardBounds: { value: new T.Vector4(x0, z0, 1 / (x1 - x0), 1 / (z1 - z0)) },
  uCourtyardSize: { value: new T.Vector2(nx, nz) }, uCourtyardEnergy: { value: Math.PI * scale * gain }
 }, saved = /* @__PURE__ */ new Map(), patch = (m) => {
  if (!m || saved.has(m) || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial)) return; const previous = m.onBeforeCompile, cache = m.customProgramCacheKey, baseKey = cache.call(m);
  saved.set(m, { previous, cache }), m.onBeforeCompile = function(shader, renderer) {
      previous.call(this, shader, renderer), shader.fragmentShader.includes(marker) && (Object.assign(shader.uniforms, uniforms), shader.fragmentShader = declarations + shader.fragmentShader.replace(marker, marker + `
` + fragment));
  }, m.customProgramCacheKey = () => baseKey + "|courtyard-irradiance-v1", m.needsUpdate = !0;
  if(previous===T.Material.prototype.onBeforeCompile)fragmentOnlyHooks.add(m.onBeforeCompile);
 }; return group.traverse((o) => {
  o.isMesh && (Array.isArray(o.material) ? o.material.forEach(patch) : patch(o.material));
 }), {
  materialCount: saved.size, update(t) { uniforms.uCourtyardBlend.value = clamp01(t); },
  dispose() { for (const [m, { previous, cache }] of saved) m.onBeforeCompile = previous, m.customProgramCacheKey = cache, m.needsUpdate = !0; saved.clear(), texture.dispose(); }
 };
}
export { createSpatialFill };
