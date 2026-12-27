import { PI, S2, makeGeo } from "./pack-util.mjs";
export const SB_OUTLINE = [[-18.71, 5.35], [-18.61, -2.56], [-15.58, -2.54], [-15.63, -8], [15.9, -8.25], [15.95, -2.32], [18.82, -2.3], [18.71, 5.61], [-.66, 8.62]];
const roofAt = (v) => 8.25 - Math.abs(v) * .082;
function half(pts, side) {
 const out = [];
 for (let i = 0; i < pts.length; i++) {
  const a = pts[i], b = pts[(i + 1) % pts.length], aa = side * a[1] >= 0, bb = side * b[1] >= 0;
  aa && out.push(a);
  aa !== bb && out.push([a[0] + (b[0] - a[0]) * -a[1] / (b[1] - a[1]), 0]);
 }
 return out;
}
export function installSbShell(T, b, a) {
 b.slab(0, 0, 35.1, 14.55, "#b3aea2", .095); b.wall(0, 1.79, 0, 34.6, 3.58, 13.5, "#8f8f97"); b.put(0, 3.64, 0, 34.88, .27, 13.86, "#a6a8a8");
 for (const sd of S2) for (const sg of S2) for (let j = 0; j < 5; j++) {
  const x = sg * (3.15 + (j + .5) * 2.72), z = sd * 6.81;
  b.pane(x, 1.73, z, 1.62, 1.52, .084, "#283a41"); b.put(x, 2.59, z + .18 * sd, 1.96, .09, .42, "#b3b9bb");
 }
 b.put(0, 1.47, 6.822, 3.1, 2.94, .138, "#454d50"); b.pane(0, 1.48, 6.913, 2.86, 2.64, .052, "#344956");
 b.put(0, 3.16, 7.65, 4.23, .14, 1.9, "#454d50", 0, .087); b.word("CPSR   /   SB", 0, 2.77, 6.965, 2.74, .48);
 if (!T || !a.scene) return;
 const vs = [], cs = [], tc = new T.Color(), emit = (p, q, r, hex) => { tc.set(hex); vs.push(...p, ...q, ...r); for (let n = 0; n < 3; n++) cs.push(tc.r, tc.g, tc.b); };
 for (const [i, j, k] of T.ShapeUtils.triangulateShape(SB_OUTLINE.map(([x, z]) => new T.Vector2(x, z)), [])) {
  const v = (n) => [SB_OUTLINE[n][0], 3.765, SB_OUTLINE[n][1]]; emit(v(i), v(j), v(k), "#cfcdc4");
 }
 for (const sd of S2) {
  const pts = half(SB_OUTLINE, sd);
  for (const [i, j, k] of T.ShapeUtils.triangulateShape(pts.map(([x, z]) => new T.Vector2(x, z)), [])) {
   const v = (n) => [pts[n][0], roofAt(pts[n][1]), pts[n][1]]; emit(v(k), v(j), v(i), "#c4c2bd");
  }
 }
 for (let i = 0; i < SB_OUTLINE.length; i++) {
  const p = SB_OUTLINE[i], q = SB_OUTLINE[(i + 1) % SB_OUTLINE.length], dx = q[0] - p[0], dz = q[1] - p[1], ln = Math.hypot(dx, dz), yaw = Math.atan2(-dz, dx), nx = dz / ln, nz = -dx / ln;
  const at = (s, o) => [p[0] + s * dx + o * nx, p[1] + s * dz + o * nz];
  for (const [bt, tp, hex] of [[3.765, 3.94, "#a6a8a8"], [3.94, 7.43, "#e5dfd5"], [7.43, null, "#b3b9bb"]]) {
   const a0 = [p[0], bt, p[1]], b0 = [q[0], bt, q[1]], a1 = [p[0], tp ?? roofAt(p[1]), p[1]], b1 = [q[0], tp ?? roofAt(q[1]), q[1]];
   emit(a0, a1, b1, hex); emit(a0, b1, b0, hex);
   if (tp === null && p[1] * q[1] < 0) { const [u, v] = at(-p[1] / dz, 0); emit(a1, [u, roofAt(0), v], b1, hex); }
  }
  if (ln > 6) for (let n = 0, c = Math.floor(ln / 3.18); n < c; n++) {
   const s = (n + .5) / c, [x, z] = at(s, .04), [u, v] = at(s, .18);
   b.pane(x, 5.16, z, 1.62, 1.52, .085, "#283a41", yaw); b.put(u, 5.99, v, 1.95, .095, .42, "#b3b9bb", yaw);
  }
 }
 const body = new T.Mesh(makeGeo(T, { p: vs, c: cs }), new T.MeshStandardMaterial({ vertexColors: true, roughness: .84 }));
 const [cx, cz] = b.point(0, 0); body.position.set(cx, 0, cz); body.rotation.y = -PI / 2;
 body.userData.gradeAnchor = [cx, cz]; body.name = "Campus / SB map-traced shell"; body.castShadow = body.receiveShadow = true; a.scene.add(body);
}
