import { createSpatialFill as createCampusFill } from "./spatial.mjs";
import { isReceiver } from "../lighting/surface-receivers.mjs";
import data from "../lighting/surface-data.mjs";
import { createVolume, volumeHeader, volumeCode } from "../lighting/volume.mjs";
const declarations = `
uniform sampler2D uWalkLightmap;
uniform vec4 uWalkGate;
uniform vec4 uWalkBayu;
uniform vec4 uWalkPixels;
uniform float uWalkEnergy;
uniform vec2 uWalkFloor;
`, code = `
#if defined( RE_IndirectDiffuse )
  // courtyardWorld is reconstructed by the campus grid shader from the true
  // per-fragment position; no dependence on mesh UVs, batching or camera height.
  float walkDatum = courtyardWorld.z >= uWalkGate.y ? uWalkFloor.x : uWalkFloor.y;
  if (courtyardWorld.y >= walkDatum - 0.06 && courtyardWorld.y <= walkDatum + 0.34 &&
      dot(geometryNormal,viewMatrix[1].xyz) > 0.90) {
    bool walkGate = courtyardWorld.z >= uWalkGate.y;
    vec4 walkArea = walkGate ? uWalkGate : uWalkBayu;
    vec2 walkPos = courtyardWorld.xz - walkArea.xy;
    vec2 walkEdge = min(walkPos,walkArea.zw-courtyardWorld.xz);
    float walkFade = smoothstep(0.0, 1.5, min(walkEdge.x,walkEdge.y));
    if (walkFade > 0.0) {
      vec2 walkSize = walkGate ? uWalkPixels.xy : uWalkPixels.zw;
      vec2 walkPixel = clamp(walkPos / (walkArea.zw-walkArea.xy) * walkSize,
                            vec2(0.5),walkSize-0.5);
      walkPixel.y += walkGate ? 0.0 : uWalkPixels.y;
      vec2 walkTC = walkPixel / vec2(max(uWalkPixels.x,uWalkPixels.z),
                                      2.0*(uWalkPixels.y+uWalkPixels.w));
      vec4 walkLight = mix(textureLod(uWalkLightmap,walkTC,0.0),
                           textureLod(uWalkLightmap,walkTC+vec2(0.0,0.5),0.0),uCourtyardBlend);
      // Replace, never add to, the previous coarse grid term. Modulate the
      // artist's hemisphere fill gently with measured cosine sky visibility.
      // Direct PBR sun, point lamps, highlights and shadow maps remain live.
      vec3 walkGrid = mix(courtyardA,courtyardB,uCourtyardBlend)*uCourtyardEnergy;
      vec3 walkFill = max(irradiance - walkGrid,vec3(0.0)) * (0.82 + 0.18*walkLight.a);
      irradiance = mix(irradiance,walkFill + walkLight.rgb*uWalkEnergy,walkFade);
    }
  }
#endif
`, marker = "#include <lights_fragment_maps>";
function atlas(T) {
 const [gate, bayu] = data.charts, w = Math.max(gate.size[0], bayu.size[0]), h = gate.size[1] + bayu.size[1], bytes = atob(data.rgba), pixels = new Uint8Array(w * h * 2 * 4); let cursor = 0, row = 0;
 for (let i = 0; i < 2; i++) for (const { size: [width, height] } of data.charts)
  for (let j = 0; j < height; j++, row++) for (let k = 0; k < width * 4; k++) pixels[row * w * 4 + k] = bytes.charCodeAt(cursor++);
 if (cursor !== bytes.length) throw Error("Unexpected floor atlas length"); const texture = new T.DataTexture(pixels, w, h * 2, T.RGBAFormat, T.UnsignedByteType);
 return texture.magFilter = texture.minFilter = T.LinearFilter, texture.generateMipmaps = !1, texture.flipY = !1, texture.name = "Gate 1 + Bayu Walk \xB7 two-era diffuse lightmaps", texture.needsUpdate = !0, texture;
}
function createSpatialFill(T, group, grid, gain = 0.35) {
 const base = createCampusFill(T, group, grid, gain), texture = atlas(T), [gate, bayu] = data.charts, uniforms = {
  uWalkLightmap: { value: texture }, uWalkGate: { value: new T.Vector4(...gate.bounds) }, uWalkBayu: { value: new T.Vector4(...bayu.bounds) },
  uWalkPixels: { value: new T.Vector4(...gate.size, ...bayu.size) }, uWalkEnergy: { value: Math.PI * gain * data.scale }, uWalkFloor: { value: new T.Vector2(gate.floor ?? 0, bayu.floor ?? 0) }
 }, volume = data.volumes ? createVolume(T, data, gain) : null, sites = (data.volumes || []).map(({ origin, step, size }) => new T.Box3(
  new T.Vector3(origin[0], -0.06, origin[2]), new T.Vector3(...origin.map((v, i) => v + step[i] * (size[i] - 1)))
 )), seen = /* @__PURE__ */ new Set(), box = new T.Box3(); let surfaceMaterialCount = 0, volumeMaterialCount = 0;
 function patch(m, o) {
  if (!m || seen.has(m) || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial)) return; const floor = isReceiver(m); if (floor)
   surfaceMaterialCount++;
  else {
   if (!volume || !m.isMeshStandardMaterial || m.transparent) return; const source = o.isInstancedMesh ? o : o.geometry;
   if (source.boundingBox || source.computeBoundingBox(), box.copy(source.boundingBox).applyMatrix4(o.matrixWorld), !sites.some((site) => box.intersectsBox(site))) return; volumeMaterialCount++;
  }
  seen.add(m);
  const values = floor ? uniforms : volume.uniforms, header = floor ? declarations : volumeHeader, body = floor ? code : volumeCode, old = m.onBeforeCompile, key = m.customProgramCacheKey();
  m.onBeforeCompile = function(shader, renderer) {
   old.call(this, shader, renderer); const src = shader.fragmentShader;
      !src.includes("vec3 courtyardWorld=") || !src.includes(marker) || (Object.assign(shader.uniforms, values), shader.fragmentShader = header + src.replace(marker, body + `
` + marker));
  }, m.customProgramCacheKey = () => key + (floor ? "|walk-lightmap-v5" : "|walk-directional-v5"), m.needsUpdate = !0;
 }
 return group.updateWorldMatrix(!0, !0), group.traverse((o) => {
  o.isMesh && (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => patch(m, o));
 }), {
  materialCount: base.materialCount, surfaceMaterialCount, volumeMaterialCount, update: base.update, dispose() { base.dispose(), texture.dispose(), volume?.texture.dispose(), seen.clear(); }
 };
}
export { createSpatialFill };
