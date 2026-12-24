import crypto from 'node:crypto';
import fs from 'node:fs';
import module from 'node:module';
import path from 'node:path';
import { performance } from 'node:perf_hooks';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const EXPECTED_WEATHER_HASH = '7a0a67ba5bee376902db553b57a11021d32437b915d245d0b5673a0fbbdc0e21';

// Allow importing src/afterglow.mjs (which imports tabebuia.webp) inside plain Node.
module.registerHooks({
  load(url, context, nextLoad) {
    if (url.endsWith('.webp')) {
      return { format: 'module', shortCircuit: true, source: 'export default "";' };
    }
    return nextLoad(url, context);
  },
});

const readSrc = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');
const results = [];
let failed = false;

function check(group, name, ok, detail) {
  results.push({ group, name, ok, detail });
  if (!ok) failed = true;
}

// 1. Static shift-left architectural invariants
const cinematic = readSrc('src/cinematic.mjs');
check(
  'shader',
  'cinematic airMinY < 9.0 early-out',
  cinematic.includes('airMinY < 9.0') && cinematic.includes('if (airDensity > 0.0)'),
  'guards zero-density shadow-map taps above 9 m',
);
check(
  'shader',
  'cinematic reflection volumetric bypass',
  cinematic.includes('uAirScale') && cinematic.includes('setShafts('),
  'skips 16-tap volumetric shafts during planar reflection pass',
);

const filmSrc = readSrc('src/film.mjs');
check(
  'film',
  'half-res separable bloom & shaft guard',
  filmSrc.includes('bloomExtract') && filmSrc.includes('bloomBlur') && filmSrc.includes('if(openSky>0.0)'),
  'replaces 24 full-res bloom taps with half-res separable blur',
);

const budgetSrc = readSrc('src/frame-budget.mjs');
check(
  'reflect',
  'reflection defer & throttle hooks',
  budgetSrc.includes('defer=false') && budgetSrc.includes('minInterval=0'),
  'prevents shadow+reflection collision on same frame',
);

const blockLKit = readSrc('src/block-l/kit.mjs');
check(
  'culling',
  'Block L fan culled upload guard',
  blockLKit.includes('fanMesh.layers.mask === 0'),
  'skips 63 fan blade uploads while culled',
);

const bayuWalk = readSrc('src/bayu-walk.mjs');
check(
  'culling',
  'Bayu fan active & layer guard',
  bayuWalk.includes('active && blades.layers.mask !== 0'),
  'skips axial fan uploads when Arena detail is hidden',
);

const arena = readSrc('src/arena.mjs');
check(
  'culling',
  'Arena blend write cache + Bayu active flag',
  arena.includes('bayu.update(blend, time, visible)') && arena.includes('if (blend !== lastBlend)'),
  'avoids redundant steady-state color/lens updates',
);

const mainSrc = readSrc('src/main.mjs');
check(
  'render',
  'Early-Z sky renderOrder',
  mainSrc.includes('sky.renderOrder=10'),
  'keeps sky behind opaque geometry',
);
check(
  'warmup',
  'Idle campus GPU warm-up',
  mainSrc.includes('warmCampusIdle('),
  'pre-uploads textures and compiles shaders in idle slices',
);
check(
  'batching',
  'Static mesh instanced batching',
  mainSrc.includes('function* batchStaticMeshes(') && mainSrc.includes('for(const root of [common,after,present])await buildInFrames(batchStaticMeshes(root),yieldStartup)') && mainSrc.includes('new T.InstancedMesh(first.geometry,first.material,a.length)'),
  'merges identical unnamed static meshes in time-sliced generator stages',
);
check(
  'reflect',
  'Gate 1 boom shadow throttle & shaft hook',
  mainSrc.includes('for(const arm of entranceArms)') && mainSrc.includes('Math.abs(angle-arm.shadow)>.35') && mainSrc.includes('arm.shadow=angle;sun.shadow.needsUpdate=true') && mainSrc.includes('cinematic.setShafts(false)'),
  'throttles each independently animated boom shadow and bypasses shafts in reflection',
);
check(
  'era',
  'Constant NUM_POINT_LIGHTS on KeyT/KeyL',
  !mainSrc.includes('tourGateLamp.visible='),
  'avoids PBR shader recompilation during era switches',
);
check(
  'era',
  'Era switch shadow throttle',
  mainSrc.includes('eraVisChanged') && mainSrc.includes('Math.abs(trialShadow-trialDusk)>.48'),
  'stops redundant shadow refreshes during 1.4s KeyT fade',
);
check(
  'warmup',
  '2126 priority idle warm-up',
  mainSrc.includes('priorityRoots:[after') && readSrc('src/startup-view.mjs').includes('priorityRoots'),
  'pre-warms 2126 era shaders & textures first',
);
check(
  'contract',
  'Original drag smoother preserved',
  mainSrc.includes('1-Math.exp(-dt*18)'),
  'keeps look smoothing verbatim',
);
check(
  'contract',
  'Frame-rate tiering preserved',
  mainSrc.includes('frameBudget()') && mainSrc.includes('wantsFrame('),
  'keeps frameBudget and wantsFrame intact',
);

const afterglow = readSrc('src/afterglow.mjs');
check(
  'anim',
  'Afterglow resting petals shifted to init',
  afterglow.includes('if (i % 3 === 0)') && afterglow.includes('moving.push('),
  'writes 417 static resting petals once at startup',
);

// 2. Live micro-benchmarks & deterministic parity checks
const T = await import(pathToFileURL(path.join(ROOT, 'node_modules/three/build/three.module.js')).href);
const { weatherMap } = await import(pathToFileURL(path.join(ROOT, 'src/age.mjs')).href);
const { floweringGate } = await import(pathToFileURL(path.join(ROOT, 'src/afterglow.mjs')).href);
const { reclaimStand } = await import(pathToFileURL(path.join(ROOT, 'src/last-light.mjs')).href);
const { installDebris } = await import(pathToFileURL(path.join(ROOT, 'src/detail.mjs')).href);
const { installCumulus, removeCumulus } = await import(pathToFileURL(path.join(ROOT, 'src/v7-cumulus.mjs')).href);

// weatherMap speed + byte-for-byte hash parity
const wm0 = performance.now();
const wmTex = weatherMap(T);
const wmMs = performance.now() - wm0;
const wmHash = crypto.createHash('sha256').update(wmTex.image.data).digest('hex');
wmTex.dispose();
check(
  'bench',
  'weatherMap(T) parity & speed',
  wmHash === EXPECTED_WEATHER_HASH && wmMs < 120,
  `${wmMs.toFixed(1)} ms (< 120 ms), sha256=${wmHash.slice(0, 12)}...`,
);

// floweringGate steady-state speed + resting-petal immutability
{
  const scene = new T.Scene();
  const dummyArena = new T.Group();
  const crowns = Array.from({ length: 12 }, (_, i) => [0, -25 + i * 2, 4, 62 + (i % 3) * 2, 1.0]);
  const tick = floweringGate(T, scene, crowns, () => 0, false, false, dummyArena, { width: 1, height: 1 });
  let swarm = null;
  scene.traverse((o) => { if (o.isInstancedMesh && o.count === 1250) swarm = o; });
  const gatePos = { x: -19, y: 0, z: 63 };
  tick(true, 0.5, gatePos, 0, null);
  const restBefore = Float32Array.from(swarm.instanceMatrix.array.slice(0, 16));
  const t0 = performance.now();
  for (let i = 0; i < 600; i++) tick(true, 0.5 + (i + 1) / 60, gatePos, 0, null);
  const fgMs = performance.now() - t0;
  let restDrift = 0;
  for (let i = 0; i < 16; i++) restDrift = Math.max(restDrift, Math.abs(swarm.instanceMatrix.array[i] - restBefore[i]));
  check(
    'bench',
    'floweringGate 600 frames',
    restDrift === 0 && fgMs < 180,
    `${fgMs.toFixed(1)} ms (< 180 ms), resting drift=${restDrift}`,
  );
}

// reclaimStand steady-state speed + settled-petal immutability
{
  const dummyArena = new T.Group();
  const tick = reclaimStand(T, dummyArena, new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial(), new T.CircleGeometry(1, 8), false, false);
  let drift = null;
  dummyArena.traverse((o) => { if (o.isInstancedMesh && o.count === 515) drift = o; });
  tick(true, 0.5, 1.0);
  const settledBefore = Float32Array.from(drift.instanceMatrix.array.slice(0, 16));
  const t0 = performance.now();
  for (let i = 0; i < 600; i++) tick(true, 0.5 + (i + 1) / 60, 1.0);
  const rsMs = performance.now() - t0;
  let settledDrift = 0;
  for (let i = 0; i < 16; i++) settledDrift = Math.max(settledDrift, Math.abs(drift.instanceMatrix.array[i] - settledBefore[i]));
  check(
    'bench',
    'reclaimStand 600 frames',
    settledDrift === 0 && rsMs < 180,
    `${rsMs.toFixed(1)} ms (< 180 ms), settled drift=${settledDrift}`,
  );
}

// installDebris steady-state zero redundant writes
{
  const root = new T.Group();
  const update = installDebris(T, root, [], false);
  update(0.5);
  let writes = 0;
  for (const child of root.children) {
    let val = child.material.opacity;
    Object.defineProperty(child.material, 'opacity', {
      configurable: true,
      get() { return val; },
      set(v) { writes++; val = v; },
    });
  }
  for (let i = 0; i < 600; i++) update(0.5);
  check(
    'bench',
    'installDebris steady-state cache',
    writes === 0,
    `${writes} redundant writes over 600 frames`,
  );
}

// installCumulus memoized cache hit
{
  const mkMat = () => new T.ShaderMaterial({
    uniforms: { dusk: { value: 0 }, uEarthBands: { value: 0 }, uEarthWeather: { value: 0 } },
    fragmentShader: 'uniform float dusk;\nvoid main(){vec2 p=d.xz/(.2+d.y);vec3 c=mix(vec3(0.),vec3(.97,.90,.80),cloud*.76);float s=max(0.,dot(d,sun));gl_FragColor=vec4(c,1.);}',
  });
  const m1 = mkMat();
  const ok1 = installCumulus(T, m1, { enabled: true, film: true, lite: false, reduce: false });
  removeCumulus(m1);
  const m2 = mkMat();
  const t0 = performance.now();
  const ok2 = installCumulus(T, m2, { enabled: true, film: true, lite: false, reduce: false });
  const hitMs = performance.now() - t0;
  removeCumulus(m2);
  check(
    'bench',
    'installCumulus cache hit',
    ok1 && ok2 && hitMs < 2,
    `${hitMs.toFixed(3)} ms (< 2 ms)`,
  );
}

// Report summary table
console.log('Shift-Left Perf Audit');
console.log('─'.repeat(72));
for (const r of results) {
  const status = r.ok ? 'PASS' : 'FAIL';
  console.log(`[${status}] ${r.group.padEnd(8)} ${r.name.padEnd(40)} ${r.detail}`);
}
console.log('─'.repeat(72));
const passedCount = results.filter((r) => r.ok).length;
console.log(`${passedCount}/${results.length} checks passed`);
if (failed) process.exit(1);
