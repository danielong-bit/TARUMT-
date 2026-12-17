import { publicGateStop } from "./gate-bus-stop.mjs";
import { buildEcology } from "./ecology.mjs";
import { dist } from "./campus-packs/campus-road-math.mjs";
import { gateLocal } from "./campus-packs/campus-road-plan.mjs";
const frontageFenceOffset = 10.81, frontageFenceRuns = [[10.6, 16.1], [22.4, 29.4]], oppositeWalkWidth = (t) => 0.7 + 1.12 * Math.min(1, Math.max(0, (t - 8) / 5));
function oppositeWalkPoint(q, t, f = 0.5) {
 const onward = q.at(t, -8.22 - oppositeWalkWidth(t) * f); if (t >= 5) return onward;
 const [x, z] = gateLocal(37.88, 32.29 + 0.26 + 2.12 * f), base = q.at(0, -8.22 - 0.7 * f), n = t / 5, blend = 1 - n * n * (3 - 2 * n);
 return [onward[0] + (x - base[0]) * blend, onward[1] + (z - base[1]) * blend];
}
const roofPalette = ["#895c4f", "#605c58", "#a2a2a0", "#725b52"], wallPalette = ["#bcb4a2", "#d0c9b9", "#a7ada9", "#c3b9aa"];
function frontageHomeSites(q) {
 const specs = [{ x: 33.05, z: 66.7, yaw: 0.55, w: 4.4, d: 4.5, kind: 1 }];
 for (const [t, w, d, kind] of [[11.92, 4.65, 5.5, 0], [19.68, 4.85, 5.93, 1], [27.76, 5.02, 5.7, 2], [33.6, 4.66, 5.95, 3], [41.28, 4.64, 5.71, 1]]) {
  const [x, z] = q.at(t, -13.15), [dx, dz] = q.dir(t); specs.push({ x, z, yaw: Math.atan2(-dz, dx), w, d, kind });
 }
 return specs.map(({ x, z, yaw, ...site }) => ({ x: x + 1.2 * Math.sin(yaw), z: z + 1.2 * Math.cos(yaw), yaw, ...site }));
}
function buildArenaPublicStreet(T, a, q) {
 const { scene, block } = a, mat = (name, color) => new T.MeshStandardMaterial({ name, color, roughness: 0.89 }), slab = mat("Arena exterior / pale concrete", "#a7a397"), fence = mat("Arena exterior / dark steel", "#4b5351"), glass = mat("Arena exterior / shaded glazing", "#3c4948"), metal = mat("Arena exterior / window grille", "#92958d"), wood = mat("Arena exterior / doors", "#77675a"), roof = roofPalette.map((color) => mat("Arena exterior / weathered roof", color)), plaster = wallPalette.map((color) => mat("Arena exterior / stucco", color)), geo = new T.BoxGeometry(), dummy = new T.Object3D(), pool = /* @__PURE__ */ new Map();
 function batch(m, x, y, z, w, h, d, yaw = 0, pitch = 0, roll = 0, pin = [x, z]) {
  pool.has(m) || pool.set(m, []), dummy.position.set(x, y, z), dummy.scale.set(w, h, d), dummy.rotation.set(pitch, yaw, roll, "YXZ"), dummy.updateMatrix(), pool.get(m).push([dummy.matrix.clone(), pin]);
 }
 const v = [], idx = [], uv = [], N = 184; for (let j = 0; j <= N; j++) {
  const t = 46 * j / N; for (let k = 0; k <= 3; k++) {
   const [x, z] = oppositeWalkPoint(q, t, k / 3); if (v.push(x, 0.116, z), uv.push(x * 0.46, z * 0.46), j && k) { const b = j * 4 + k; idx.push(b - 5, b - 4, b - 1, b - 4, b, b - 1); }
  }
 }
 const pavement = new T.BufferGeometry();
 pavement.setAttribute("position", new T.Float32BufferAttribute(v, 3)), pavement.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)), pavement.setIndex(idx), pavement.computeVertexNormals();
 const footway = new T.Mesh(pavement, slab); footway.name = "Arena exterior / opposite public footway", footway.userData.gradeSurface = !0, footway.receiveShadow = !0, scene.add(footway);
 const ticks = [], tickIndices = [];
 function parkingTick(t, a2, b) {
  const n = ticks.length / 3; for (const [station, lat] of [[t, a2], [t + 0.071, a2], [t + 0.071, b], [t, b]]) { const [x, z] = q.at(station, lat); ticks.push(x, 0.079, z); }
  a2 < b ? tickIndices.push(n, n + 1, n + 3, n + 1, n + 2, n + 3) : tickIndices.push(n, n + 3, n + 1, n + 1, n + 3, n + 2);
 }
 for (const t of [11.4, 16.6, 21.8, 27, 32.2, 37.4, 42.6]) parkingTick(t, -6.18, -4.71); for (const d of [2.8, 8.1, 13.4, 18.7]) parkingTick(publicGateStop.end + d, q.half - 0.31, q.half - 1.78);
 const marks = new T.BufferGeometry(); marks.setAttribute("position", new T.Float32BufferAttribute(ticks, 3)), marks.setIndex(tickIndices), marks.computeVertexNormals();
 const paint = new T.Mesh(marks, mat("Arena exterior / worn amber paint", "#b7a371"));
 paint.name = "Arena exterior / roadside parking ticks", paint.userData.gradeSurface = !0, paint.receiveShadow = !0, scene.add(paint); for (const [lo, hi] of frontageFenceRuns) {
  const count = Math.ceil((hi - lo) / 2.1); for (let i = 0; i <= count; i++) {
   const t = lo + (hi - lo) * i / count, [x, z] = q.at(t, frontageFenceOffset), [dx, dz] = q.dir(t); if (batch(slab, x, 0.73, z, 0.115, 1.41, 0.12, Math.atan2(-dz, dx)), i === count) continue;
   const t1 = t + (hi - lo) / count, [nx, nz] = q.at(t1, frontageFenceOffset), d = dist([x, z], [nx, nz]), yaw = Math.atan2(z - nz, nx - x), at = (f) => [x + (nx - x) * f, z + (nz - z) * f], [cx, cz] = at(0.5);
   batch(slab, cx, 0.116, cz, d, 0.23, 0.19, yaw); for (const y of [0.37, 1.19]) batch(fence, cx, y, cz, d, 0.036, 0.037, yaw);
   for (let k = 1; k <= 7; k++) { const [px, pz] = at(k / 8); batch(fence, px, 0.79, pz, 0.028, 0.86, 0.035, yaw); }
   block(cx, cz, d, 0.16, yaw);
  }
 }
 for (const [i, { x, z, yaw, w, d, kind }] of frontageHomeSites(q).entries()) {
  const H = [2.57, 2.78, 2.53, 2.72][kind], c = Math.cos(yaw), s = Math.sin(yaw), pin = [x, z], b = (u, y, v2, sx, sy, sz, m, p = 0, r = 0) => {
   batch(m, x + u * c + v2 * s, y, z - u * s + v2 * c, sx, sy, sz, yaw, p, r, pin);
  }; if (b(0, -0.25, 0, w + 0.14, 0.65, d + 0.14, slab), b(0, H / 2, 0, w, H, d, plaster[(i + kind) % 4]), block(x, z, w, d, yaw), kind === 1 || kind === 3) {
   for (const side of [-1, 1]) b(side * (w / 4 + 0.075), H + 0.33, 0, w * 0.557, 0.115, d + 0.45, roof[kind], 0, -side * 0.26); b(0, H + 0.65, 0, 0.113, 0.065, d + 0.49, roof[kind]);
  } else {
   for (const side of [-1, 1]) b(0, H + 0.4, side * (d / 4 + 0.08), w + 0.4, 0.118, d * 0.554, roof[kind], side * 0.255); b(0, H + 0.78, 0, w + 0.46, 0.062, 0.1, roof[kind]);
  }
  const gable = new T.BufferGeometry(), vertices = []; for (const sign of [-1, 1]) {
   const along = kind === 1 || kind === 3, tri = along ? [[-w / 2, H - 0.03, sign * d / 2], [w / 2, H - 0.03, sign * d / 2], [0, H + 0.62, sign * d / 2]] : [[sign * w / 2, H - 0.03, -d / 2], [sign * w / 2, H - 0.03, d / 2], [sign * w / 2, H + 0.75, 0]];
   (along ? sign < 0 : sign > 0) && tri.reverse(), vertices.push(...tri.flat());
  }
  gable.setAttribute("position", new T.Float32BufferAttribute(vertices, 3)), gable.computeVertexNormals(); const cap = new T.Mesh(gable, plaster[(i + kind) % 4]);
  cap.position.set(x, 0, z), cap.rotation.y = yaw, cap.userData.gradeAnchor = pin, cap.castShadow = !a.lite, cap.receiveShadow = !0, scene.add(cap);
  const front = d * 0.5, facade = (u, y, v2, w2, h, d2, m, pitch = 0) => b(u, y, -v2, w2, h, d2, m, -pitch);
  facade(0, 2.18, front + 0.46, w * 0.91, 0.105, 1.16, i % 3 === 0 ? roof[2] : roof[kind], 0.14); for (const side of [-1, 1]) facade(side * w * 0.4, 1.09, front + 0.91, 0.055, 2.13, 0.056, metal);
  facade(-w * 0.23, 1.32, front + 0.024, w * 0.32, 0.78, 0.052, glass); for (let j = -2; j <= 2; j++) facade(-w * 0.23 + j * w * 0.052, 1.32, front + 0.053, 0.025, 0.75, 0.022, metal);
  facade(w * 0.22, 0.97, front + 0.032, 0.78, 1.9, 0.058, wood), facade(0, 0.108, front + 0.46, w * 0.92, 0.125, 1.03, slab), facade(-w * 0.5 + 0.08, 1.1, front + 0.027, 0.047, 2.2, 0.058, metal);
 }
 for (const [material, rows] of pool) {
  const m = new T.InstancedMesh(geo, material, rows.length);
  m.name = material.name, m.castShadow = !a.lite, m.receiveShadow = !0, m.userData.instanceGradePads = [], rows.forEach(([matrix, pin], i) => {
   m.setMatrixAt(i, matrix), m.userData.instanceGradePads.push(pin);
  }), m.computeBoundingSphere(), scene.add(m);
 }
 if (a.present && a.after) {
  const figs = [[11.2, 10.1, 0.86], [14.4, 10.16, 1.1], [24.7, 10.24, 1.23], [28.6, 10.24, 0.91]].map(([t, offset, s]) => [...q.at(t, offset), s, -0.025]), trees = buildEcology(T, { ...a, ecology: { figs, clearBoles: !0, seed: 41964, shadows: !a.lite, sprays: !1, contacts: !1 } });
  for (const { x, z, r } of trees.trunks) block(x, z, r * 1.15, r * 1.15);
 }
}
export { buildArenaPublicStreet, frontageFenceOffset, frontageFenceRuns, frontageHomeSites, oppositeWalkPoint, oppositeWalkWidth };
