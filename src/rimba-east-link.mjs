import { campusProfile } from "./campus-height.mjs";
import { roadWriter } from "./campus-packs/campus-road-geometry.mjs";
const RIMBA_EAST_PATH = Object.freeze([
 [-120.36, 2.57], [-116, 2.57], [-111.6, 1.33], [-106.4, 0.58], [-102.3, -0.34], [-88.4, -0.34]
].map(Object.freeze)), BLOCK_C_VIEW = Object.freeze({ p: RIMBA_EAST_PATH.at(-2), yaw: -Math.PI / 2, pitch: 0.065 });
function fitRimbaEastCanopy(a, { roof, concrete, steel }) {
 const L = Math.hypot(-10.37, 1.7), yaw = Math.atan2(-10.37, 1.7), cx = -102.51 + -10.37 / 2, cz = -0.34 + 1.7 / 2, base = campusProfile(cx, cz), beam = (u, v, y, w, h, d, m, angle = yaw) => {
  const q = a.box(u, y + base - campusProfile(u, v), v, w, h, d, m, angle); q && (q.name = "Rimba east / canopy");
 }; beam(cx, cz, 3.08, 3.85, 0.18, L + 0.34, roof), beam(cx, cz, 2.95, 3.58, 0.11, L + 0.32, concrete); for (let j = 0; j <= L; j += 4.1) {
  const px = -102.51 + (-10.37 * j + 2.839) / L, pz = -0.34 + (1.7 * j - -10.37 * 1.67) / L, height = base + 2.935 - campusProfile(px, pz), p = a.box(px, (height - 0.085) * 0.5, pz, 0.23, height + 0.085, 0.23, steel);
  p && (p.name = "Rimba east / fitted post"), a.block(px, pz, 0.26, 0.26), beam(px, pz, 2.863, 0.31, 0.088, 0.31, steel);
 }
 beam(cx + 1.7 * 1.68 / L, cz - -10.37 * 1.68 / L, 2.866, 0.13, 0.084, L + 0.3, steel);
}
function installRimbaEastLink(T, a, grade = campusProfile) {
 const area = new T.Group(); area.name = "Rimba east / Block C crosswalk", a.scene.add(area);
 const writer = roadWriter(T, { scene: area, lite: a.lite }, { cell: 72 }), W = -119.39, E = -102.3, N = 1.26, S = 2.94, tint = [11775393, 11184542, 11906466, 11118236, 11446942, 11644322], point = (x, z, h = 0) => [x, grade(x, z) + 0.055 + h, z], face = (x, z, u, v, c) => { const cap=[point(x,z),point(x,v),point(u,v),point(u,z)]; writer.face(cap,c); a.pavement?.authoredFace(cap,.055); }, nz = [N, N + 0.109, N + 0.121, 1.859, 1.871, 2.335, 2.347, S - 0.121, S - 0.109, S], bays = 29, step = (E - W) / bays;
 for (let i = 0; i < bays; i++) {
  const x = W + i * step, u = W + (i + 1) * step, count = x > -106 ? 6 : 2, lo = x + (i ? 6e-3 : 0), hi = u - (i + 1 < bays ? 6e-3 : 0); for (let j = 0; j < nz.length - 1; j++) {
   const z = nz[j], v = nz[j + 1], edge = j === 0 || j === 8, c = j % 2 ? 7697773 : edge ? 9737351 : tint[(i * 7 + j * 5 + i * j % 7) % tint.length]; i && face(x - 6e-3, z, lo, v, 7697773);
   for (let k = 0; k < count; k++) { const b = lo + (hi - lo) * k / count, d = lo + (hi - lo) * (k + 1) / count; face(b, z, d, v, c); }
  }
  const n = 5; for (let k = 0; k < n; k++) {
   const b = x + step * k / n, d = x + step * (k + 1) / n;
   for (const z of [N, S]) { const side = [point(b, z), point(d, z), point(d, z, -0.15), point(b, z, -0.15)]; writer.face(z === N ? side : side.reverse(), 7961200); }
  }
 }
 for (const x of [W, E]) for (let j = 0; j < nz.length - 1; j++) { const z = nz[j], v = nz[j + 1]; writer.face([point(x, z), point(x, z, -0.15), point(x, v, -0.15), point(x, v)], 7632236); }
 return writer.finish();
}
export { BLOCK_C_VIEW, RIMBA_EAST_PATH, fitRimbaEastCanopy, installRimbaEastLink };
