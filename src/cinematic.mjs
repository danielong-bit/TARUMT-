import { weatherMap, patina } from "./age.mjs";
// Only the fragment shader changes. Record the exact hook so a subsequent
// custom vertex shader automatically loses this bounds guarantee.
export const fragmentOnlyHooks=new WeakSet();
const output = "#include <opaque_fragment>", haze = (
 /* glsl */
  `
{
  vec3 airSegment = geometryPosition * mat3(viewMatrix);
  float airLength = max(length(airSegment), 0.001);
  vec3 airDirection = airSegment / airLength;
  float airReach = min(airLength, 28.0);

  // A very thin humid layer over the ground, not an opaque sheet of fog.
  // The existing scene fog still owns all distant visibility.
  if (uCampusEra > 0.0) {
    float airMidY = cameraPosition.y + airDirection.y * (0.5 * airReach);
    float airLow = 1.0 - smoothstep(0.55, 2.9, airMidY);
    float airMist = uCampusEra * airLow * smoothstep(1.5, 28.0, airReach);
    outgoingLight = mix(outgoingLight, vec3(0.36, 0.40, 0.365), 0.009 * airMist);
  }
`
), shafts = (taps, adaptive) => (
 /* glsl */
  `
#if defined(USE_SHADOWMAP) && defined(SHADOWMAP_TYPE_PCF) && NUM_DIR_LIGHT_SHADOWS > 0
  // The campus has a single shadow-casting sun. Its orthographic projection is
  // affine, so one origin and one increment suffice for the whole eye ray.
  // 28 m plus the 7 m camera follow threshold fit inside its 62 m half extent.
  const int airTaps = ${taps};
  float airLit = 0.0;
  float airMinY = min(cameraPosition.y, cameraPosition.y + airDirection.y * airReach);
  if (uAirScale > 0.0 && airMinY < 9.0) {
    int liveTaps = ${adaptive ? 'uCampusTier >= 2 ? 2 : (uCampusTier == 1 ? min(airTaps, 4) : airTaps)' : 'airTaps'};
    float airStep = airReach / float(liveTaps);
    vec3 airUV = (uCampusSunMatrix * vec4(cameraPosition, 1.0)).xyz;
    vec3 airDelta = mat3(uCampusSunMatrix) * (airDirection * airStep);
    airUV.z += directionalLightShadows[0].shadowBias;
    // Stable, spatial jitter avoids discrete slice bands without frame history.
    float airOffset = interleavedGradientNoise(gl_FragCoord.xy);
    airUV += airOffset * airDelta;
    float airY = cameraPosition.y + airDirection.y * airStep * airOffset;
    for (int s = 0; s < airTaps; ++s) {
      ${adaptive ? 'if (s >= liveTaps) break;' : ''}
      float airDensity = 1.0 - smoothstep(1.3, 9.0, airY);
      if (airDensity > 0.0) airLit += texture(directionalShadowMap[0], airUV) * airDensity;
      airUV += airDelta;
      airY += airDirection.y * airStep;
    }
    float airAlignment = dot(-geometryViewDir, directionalLights[0].direction);
    float airForward = smoothstep(-0.3, 1.0, airAlignment);
    float airPhase = 0.16 + 0.18 * airForward + 0.26 * pow(airForward, 4.0);
    vec3 airGold = mix(vec3(1.0, 0.85, 0.61), vec3(1.0, 0.64, 0.30), uCampusEra);
    outgoingLight += airGold * (airLit * airStep * airPhase * (mix(0.00042, 0.0011, uCampusEra)+.00035*uTwilight));
  }
#endif
`
);
// Three expands the PBR calculation once per lamp. Keep one loop for the
// unshadowed campus lamps. Shadow samplers still require constant indices.
function compactLamps(source) {
 if(!source)return null;
 const start=source.indexOf('#if ( NUM_POINT_LIGHTS > 0 )');
 const end=source.indexOf('#if ( NUM_SPOT_LIGHTS > 0 )',start);
 if(start<0 || end<0)return null;
 const original=source.slice(start,end);
 const loop=original.replace('#pragma unroll_loop_start','').replace('#pragma unroll_loop_end','')
  .replace(/#if [^\n]*UNROLLED_LOOP_INDEX[\s\S]*?#endif/,'')
  // Three's attenuation is zero outside a positive cutoff. Skip the pow()
  // and normalization there, keeping unlimited lamps and all shadow code.
  .replace('getPointLightInfo( pointLight, geometryPosition, directLight );', `
    if (pointLight.color == vec3(0.0)) continue;
    if (pointLight.distance > 0.0 && length(pointLight.position - geometryPosition) > pointLight.distance) continue;
    getPointLightInfo( pointLight, geometryPosition, directLight );
    if (!directLight.visible) continue;`);
 return source.slice(0,start)+'#if NUM_POINT_LIGHT_SHADOWS > 0\n'+original+'#else\n'+loop+'#endif\n'+source.slice(end);
}
// r185's linear sampler2DShadow already compares and filters four depths
// per lookup. Keep the stock five-sample disk at native quality. Under load
// retain that sampler, the original frustum checks, bias and light intensity.
// Never patch cube-map, variance or basic shadows.
function adaptivePCF(source) {
 const start = source?.indexOf('float getShadow( sampler2DShadow shadowMap,');
 if (!(start >= 0)) return null;
 const point = source.indexOf('vec2 texelSize =', start);
 if (point < 0 || point >= source.indexOf('return mix( 1.0, shadow, shadowIntensity );', start)) return null;
 return source.slice(0, point) + `
  if (uCampusTier >= 2) {
    return mix(1.0, texture(shadowMap, shadowCoord.xyz), shadowIntensity);
  }
  if (uCampusTier == 1) {
    vec2 stepUV = (0.7 * shadowRadius) / shadowMapSize;
    float filtered = texture(shadowMap, shadowCoord.xyz + vec3(0., stepUV.y, 0.))
      + texture(shadowMap, shadowCoord.xyz + vec3(stepUV * vec2(.8660254,-.5), 0.))
      + texture(shadowMap, shadowCoord.xyz + vec3(stepUV * vec2(-.8660254,-.5), 0.));
    return mix(1.0, filtered / 3.0, shadowIntensity);
  }
  ` + source.slice(point);
}
// The shadowed sun sorts first. A diffuse bounce doesn't need a second
// GGX highlight or clearcoat calculation. Keep stock shading for other rigs.
function diffuseBounce(source){
 if(!source)return source;
 const start=source.indexOf('for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ )');
 if(start<0)return source;
 const end=source.indexOf('#pragma unroll_loop_end',start);
 if(end<0)return source;
 const loop=source.slice(start,end).replace(/RE_Direct\( directLight,[^;]+;/,
  matched=>`#if NUM_DIR_LIGHTS == 2 && UNROLLED_LOOP_INDEX == 1 && NUM_DIR_LIGHT_SHADOWS <= 1 && defined( STANDARD )
   reflectedLight.directDiffuse += directLight.color * saturate(dot(geometryNormal,directLight.direction)) * BRDF_Lambert(material.diffuseContribution);
   #else
   ${matched}
   #endif`);
 return source.slice(0,start)+loop+source.slice(end);
}
function createCinematic(T, { scene, sun, lite = !1, samples = 16, adaptive = false }) {
 const lights=diffuseBounce(compactLamps(T.ShaderChunk?.lights_fragment_begin));
 const shadows=adaptive && adaptivePCF(T.ShaderChunk?.shadowmap_pars_fragment);
 const full = !lite && sun?.isDirectionalLight && sun.castShadow, taps = samples === 4 ? 4 : samples === 8 ? 8 : 16, uniforms = { uCampusEra: { value: 0 } };
 if(adaptive)uniforms.uCampusTier = { value: 0 };
 full && (uniforms.uTwilight = { value: 0 }), full && (uniforms.uAirScale = { value: 1 }), full && (uniforms.uAgeTex = { value: weatherMap(T) }), full && (uniforms.uCampusSunMatrix = { value: sun.shadow.matrix });
  const code = haze + (full ? shafts(taps, adaptive) : "") + `
}
`, declarations = `uniform float uCampusEra;
` + (adaptive ? 'uniform int uCampusTier;\n' : '') + (full ? `uniform float uTwilight; uniform float uAirScale; uniform sampler2D uAgeTex; uniform mat4 uCampusSunMatrix;
` : ""), saved = /* @__PURE__ */ new Map();
 function patch(m) {
  if (!m || saved.has(m) || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial)) return;
  const compile = m.onBeforeCompile, cache = m.customProgramCacheKey, key = cache.call(m) + "|campus-air-v1-" + (full ? "sun" + taps : "mist") + (adaptive ? "-adaptive" : "");
  saved.set(m, { compile, cache }), m.onBeforeCompile = function(shader, renderer) {
      compile.call(this, shader, renderer);
      if(lights)shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_begin>',lights);
      if(shadows && shader.fragmentShader.includes(output))shader.fragmentShader=shader.fragmentShader.replace('#include <shadowmap_pars_fragment>',shadows);
      shader.fragmentShader.includes(output) && (Object.assign(shader.uniforms, uniforms), full && m.isMeshStandardMaterial && !/^Monsoon/.test(m.name) && (shader.fragmentShader = shader.fragmentShader.replace("#include <lights_physical_fragment>", patina + `
#include <lights_physical_fragment>`)), shader.fragmentShader = declarations + shader.fragmentShader.replace(output, code + output));
  }, m.customProgramCacheKey = () => key, m.needsUpdate = !0;
  if(compile===T.Material.prototype.onBeforeCompile||fragmentOnlyHooks.has(compile))fragmentOnlyHooks.add(m.onBeforeCompile);
 }
 let daylight=1;
 return scene.traverse((o) => {
  o.isMesh && (Array.isArray(o.material) ? o.material.forEach(patch) : patch(o.material));
 }), {
  grain: uniforms.uAgeTex?.value, materialCount: saved.size,
  update(era, evening = !1, night = 0, tier = 0) {
   if(adaptive)uniforms.uCampusTier.value = tier;
   daylight=1-night;
   if(full){
    uniforms.uAirScale.value=daylight;
    uniforms.uTwilight.value=Number(evening);
   }
   uniforms.uCampusEra.value=T.MathUtils.clamp(era,0,1);
  },
  setShafts(on) { full && (uniforms.uAirScale.value = on ? daylight : 0); },
  dispose() { for (const [m, { compile, cache }] of saved) m.onBeforeCompile = compile, m.customProgramCacheKey = cache, m.needsUpdate = !0; uniforms.uAgeTex?.value.dispose(), saved.clear(); }
 };
}
export { createCinematic };
