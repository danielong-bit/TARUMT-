import {buildNow} from "./build-stages.mjs";
import { melatiBands, melatiSeams } from "./melati-grade.mjs";
import { MELATI_BOARDS } from "./campus-packs/campus-road-signs.mjs";
import { melatiStreetscape } from "./melati-streetscape.mjs";
import { clamp01 } from "./math-util.mjs";
// The university documents solar-powered walkway lights at night. Keep the
// existing lens and housing geometry, and isolate emission from road paint.
const MELATI_LENS_MAX = 1.25;
function registerMelatiFixturePower(scene) {
 const lenses = new Set();
 scene.traverse(o => {
  for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
   if (m?.userData?.melatiPoweredLens && m.emissive) lenses.add(m);
  }
 });
 let last = -1;
 return (night, era) => {
  const value = MELATI_LENS_MAX * clamp01(night) * (1 - clamp01(era)) ** 2;
  if (value === last) return false;
  last = value;
  for (const m of lenses) m.emissiveIntensity = value;
  return true;
 };
}
const MELATI_START = [-286.1, -115.3], GATE3 = [-213.18, -24.14], MELATI_PATH = [GATE3, [-222.1, -42.5], [-229.7, -53.4], [-244.2, -68.8], [-262.1, -90.9], [-277, -107], MELATI_START, [-297.2, -127.2]];
function buildMelati(...args){return buildNow(buildMelatiStages(...args));}
export function* buildMelatiStages(T, a) {
 const { scene, present, after, box, mat, block, sign } = a, steel = mat("walkway galvanized metal", "#555d59"), roof = mat("walkway corrugated roofing", "#566061"), brown = mat("roof rust", "#73564a"), floor = mat("walkway curb concrete", "#a3a39d");
 floor.color?.set("#d8dbe0");
 const joint = mat("expansion joint", "#646661"), black = mat("walkway drain", "#383f39"), plant = mat("campus hedge leaves", "#657443"), road = mat("gate asphalt", "#555956"), glow = mat("off-white fixture", "#bbbdb0"), cable = new T.MeshStandardMaterial({ color: "#727a74", roughness: 0.71 });
 const lens = glow.clone();
 lens.name = "Melati walkway luminaire lens";
 lens.userData.melatiPoweredLens = true;
 lens.emissive?.set("#e9f1ed");
 lens.emissiveIntensity = 0;
 function b(x, y, z, w, h, d2, m, ang = 0) { return box(x, y, z, w, h, d2, m, ang); }
 const band = melatiBands(T, a, MELATI_PATH), beams = [-1.6, -0.42, 0.78, 1.8], seams = []; if (band) {
  band("covered walk", floor, 0, 3.11, 8e-3, 0.095, { from: 0, extension: 0.16, step: 0.75 }), band("shelter", roof, 0.1, 3.62, 2.815, 0.09, { extension: 0.105 });
  for (const u of beams) band("eave " + u, steel, u, 0.046, 2.7265, 0.069, { extension: 0.08, step: 1.8 }); band("service drive", road, 9.4, 6.6, 0.057, 0.074, { extension: 0.475 });
 }
 const extra = melatiStreetscape(T, a, band);
 function patch(A, B, columns, index) {
  const [x, z] = A, [xx, zz] = B, dx = xx - x, dz = zz - z, L = Math.hypot(dx, dz), ang = Math.atan2(dx, dz), ct = Math.cos(ang), st = Math.sin(ang), around = (d2, u) => [x + dx * d2 + ct * u, z + dz * d2 - st * u], side = 1, unit = (s, t, y, w, h, d2, m) => {
   const [x2, z2] = around(s, t * side); return b(x2, y, z2, w, h, d2, m, ang);
  }; if (band || unit(0.5, 0, 0.048, 3.11, 0.095, L + 0.32, floor), !!columns) {
   band || unit(0.5, 0.1, 2.77, 3.62, 0.09, L + 0.21, roof), band || unit(0.5, 9.4, 0.02, 6.6, 0.074, L + 0.95, road);
   for (let j = 0; j <= L / 0.176; j++) unit(j * 0.176 / L, 0.1, 2.72, 3.58, 0.032, 0.032, roof); if (!band) for (const off of beams) unit(0.5, off, 2.692, 0.046, 0.069, L + 0.16, steel);
   for (let j = 0; j < Math.ceil(L / 4.1); j++) {
    const at = (j + 0.14) / Math.ceil(L / 4.1); band ? seams.push({ around, at, L }) : unit(at, 0.02, 0.104, 3.07, 0.011, 0.028, joint); const foot = band ? -0.065 : 0.02;
    unit(at, -1.49, (2.7 + foot) / 2, 0.12, 2.7 - foot, 0.13, steel); const [px, pz] = around(at, -1.49 * side); block(px, pz, 0.145, 0.145), unit(at, 0.1, 2.649, 3.6, 0.113, 0.1, steel);
    const bent = unit(at, -1.26, 2.43, 0.054, 0.44, 0.091, steel);
    bent.rotation.z = -0.72, unit(at, -0.2, 2.582, 1.06, 0.04, 0.148, steel), unit(at, -0.2, 2.555, 0.98, 0.025, 0.13, lens), unit(at, -1.11, 2.59, 0.56, 0.016, 0.022, cable), unit(at, -0.82, 2.577, 0.021, 0.041, 0.022, cable);
    const pipe = band ? foot : -3e-3; unit(at, -1.6, (2.783 + pipe) / 2, 0.041, 2.783 - pipe, 0.047, steel), j % 4 === 0 && after.add(unit(at, 0.98, 2.7, 0.79, 0.026, 0.12, brown));
   }
   for (let j = 0; j < Math.ceil(L / 1.7); j++) {
    const q = (j + 0.5) / Math.ceil(L / 1.7), delta = L / Math.ceil(L / 1.7), fence = unit(q, -1.67, 0.73, 0.034, 1.36, delta, greenGrid(T)); fence.castShadow = !1, fence.receiveShadow = !0;
    for (const p of [-1, 0, 1]) {
     const [fx, fz] = around(q + p * delta / (3 * L), -1.67 * side); block(fx, fz, Math.abs(Math.sin(ang)) * delta / 3 + 0.09, Math.abs(Math.cos(ang)) * delta / 3 + 0.09);
    }
    const o = unit(q, -2.01, 0.44, 0.68, 0.62, delta + 0.035, plant); o.castShadow = !1, j % 5 === 1 && after.add(unit(q, -1.61, 0.12, 0.06, 0.15, delta * 0.62, brown));
   }
   if (L > 4) for (let j = 0; j < Math.ceil(L / 3); j++) unit((j + 0.5) / Math.ceil(L / 3), 10.22, 0.064, 0.1, 0.012, 1.11, glow); extra.section({ A, B, L, ang, ct, st, around, unit, index });
  }
 }
 for (let i = 0; i + 1 < MELATI_PATH.length; i++){
  yield;
  patch(MELATI_PATH[i], MELATI_PATH[i + 1], i >= 3, i);
 }
 yield;
 band && melatiSeams(T, scene, joint, seams), extra.finish(); const [gX, gZ] = GATE3;
 sign("GATE 3  \xB7  RED BRICKS", gX + 1.4, 2.35, gZ - 1.6, 3.3, 0.45, { background: "#38534d", yaw: Math.PI * 0.26 }); for (const { front, x, z, y, width, height, bg, yaw } of MELATI_BOARDS)
  sign(front, x, y, z, width, height, { background: bg, yaw });
 function d(x, z) { const o = b(x, band ? -0.015 : 0.14, z, 0.4, 0.07, 0.42, black); o.castShadow = !1, band && (o.userData.gradeSurface = !0); }
 for (const [x, z] of [[-243, -71], [-264, -93], [-279, -110], [-293, -128]]) d(x, z);
}
const wire = /* @__PURE__ */ new WeakMap();
function greenGrid(T) {
 if (wire.has(T)) return wire.get(T); const w = 128, px = new Uint8Array(w * w * 4);
 for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, alpha = x % 5 === 0 || y % 6 === 0 ? 255 : 0; px.set([69, 91, 65, alpha], i); }
 const t = new T.DataTexture(px, w, w, T.RGBAFormat);
 t.colorSpace = T.SRGBColorSpace, t.needsUpdate = !0, t.magFilter = T.LinearFilter, t.minFilter = T.LinearMipmapLinearFilter, t.generateMipmaps = !0;
 const m = new T.MeshStandardMaterial({ map: t, side: T.DoubleSide, alphaTest: 0.26, roughness: 0.83 }); return wire.set(T, m), m;
}
export { GATE3, MELATI_PATH, MELATI_START, buildMelati, registerMelatiFixturePower };
