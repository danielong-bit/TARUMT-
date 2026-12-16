import {weatherMap,patina} from './age.mjs';
// WebGL2, Three r185. Integrate the air between the eye and each visible
// surface, in linear light. No extra scene draw, depth copy or post stack.
const output = '#include <opaque_fragment>';
const haze = /* glsl */ `
{
  vec3 airSegment = geometryPosition * mat3(viewMatrix);
  float airLength = max(length(airSegment), 0.001);
  vec3 airDirection = airSegment / airLength;
  float airReach = min(airLength, 28.0);

  // A very thin humid layer over the ground, not an opaque sheet of fog.
  // The existing scene fog still owns all distant visibility.
  float airMidY = cameraPosition.y + airDirection.y * (0.5 * airReach);
  float airLow = 1.0 - smoothstep(0.55, 2.9, airMidY);
  float airMist = uCampusEra * airLow * smoothstep(1.5, 28.0, airReach);
  outgoingLight = mix(outgoingLight, vec3(0.36, 0.40, 0.365), 0.034 * airMist);
`;

const shafts = taps => /* glsl */ `
#if defined(USE_SHADOWMAP) && defined(SHADOWMAP_TYPE_PCF) && NUM_DIR_LIGHT_SHADOWS > 0
  // The campus has a single shadow-casting sun. Its orthographic projection is
  // affine, so one origin and one increment suffice for the whole eye ray.
  // 28 m plus the 7 m camera follow threshold fit inside its 62 m half extent.
  const int airTaps = ${taps};
  float airStep = airReach / float(airTaps);
  vec3 airUV = (uCampusSunMatrix * vec4(cameraPosition, 1.0)).xyz;
  vec3 airDelta = mat3(uCampusSunMatrix) * (airDirection * airStep);
  airUV.z += directionalLightShadows[0].shadowBias;
  // Stable, spatial jitter avoids discrete slice bands without frame history.
  float airOffset = interleavedGradientNoise(gl_FragCoord.xy);
  airUV += airOffset * airDelta;
  float airY = cameraPosition.y + airDirection.y * airStep * airOffset;
  float airLit = 0.0;
  for (int s = 0; s < airTaps; ++s) {
    float airDensity = 1.0 - smoothstep(1.3, 9.0, airY);
    airLit += texture(directionalShadowMap[0], airUV) * airDensity;
    airUV += airDelta;
    airY += airDirection.y * airStep;
  }
  float airAlignment = dot(-geometryViewDir, directionalLights[0].direction);
  float airForward = smoothstep(-0.3, 1.0, airAlignment);
  float airPhase = 0.22 + 0.33 * airForward + 1.22 * pow(airForward, 4.0);
  vec3 airGold = mix(vec3(1.0, 0.85, 0.61), vec3(1.0, 0.64, 0.30), uCampusEra);
  outgoingLight += airGold * (airLit * airStep * airPhase * (mix(0.00062, 0.00645, uCampusEra)+.0026*uTwilight));
#endif
`;

// Install after batching, timeline material clones and the diffuse probe hook.
// Keep the sky, bespoke reflection shaders, particles and shadow writers intact.
export function createCinematic(T, {scene, sun, lite = false, samples = 16}) {
  const full = !lite && sun?.isDirectionalLight && sun.castShadow;
  const taps = samples === 4 ? 4 : samples === 8 ? 8 : 16;
  const uniforms = {uCampusEra: {value: 0}};
  if(full)uniforms.uTwilight={value:0};
  if(full)uniforms.uAgeTex={value:weatherMap(T)};
  if (full) uniforms.uCampusSunMatrix = {value: sun.shadow.matrix};
  const code = haze + (full ? shafts(taps) : '') + '\n}\n';
  const declarations = 'uniform float uCampusEra;\n' +
    (full ? 'uniform float uTwilight; uniform sampler2D uAgeTex; uniform mat4 uCampusSunMatrix;\n' : '');
  const saved = new Map();
  function patch(m) {
    if (!m || saved.has(m) || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial)) return;
    const compile = m.onBeforeCompile, cache = m.customProgramCacheKey;
    const key = cache.call(m) + '|campus-air-v1-' + (full ? 'sun' + taps : 'mist');
    saved.set(m, {compile, cache});
    m.onBeforeCompile = function(shader, renderer) {
      compile.call(this, shader, renderer);
      if (!shader.fragmentShader.includes(output)) return;
      Object.assign(shader.uniforms, uniforms);
      if(full && m.isMeshStandardMaterial && !/^Monsoon/.test(m.name))shader.fragmentShader=shader.fragmentShader.replace('#include <lights_physical_fragment>', patina+'\n#include <lights_physical_fragment>');
      shader.fragmentShader = declarations + shader.fragmentShader.replace(output, code + output);
    };
    m.customProgramCacheKey = () => key;
    m.needsUpdate = true;
  }
  scene.traverse(o => {
    if (!o.isMesh) return;
    if (Array.isArray(o.material)) o.material.forEach(patch);
    else patch(o.material);
  });
  return {
    grain:uniforms.uAgeTex?.value,
    materialCount: saved.size,
    update(era,evening=false) { if(full)uniforms.uTwilight.value=Number(evening); uniforms.uCampusEra.value = T.MathUtils.clamp(era, 0, 1); },
    dispose() {
      for (const [m, {compile, cache}] of saved) {
        m.onBeforeCompile = compile;
        m.customProgramCacheKey = cache;
        m.needsUpdate = true;
      }
      uniforms.uAgeTex?.value.dispose();saved.clear();
    }
  };
}
