const TTSS_ANCHOR = Object.freeze([-150.62, 76.16]), TTSS_ANGLE = 0.955, c = Math.cos(TTSS_ANGLE), s = Math.sin(TTSS_ANGLE);
function ttssWorld(u, v) { return [TTSS_ANCHOR[0] + c * u + s * v, TTSS_ANCHOR[1] + c * v - s * u]; }
const TTSS_STEPS = 9, TTSS_RISE = 0.108, TTSS_RUN = 0.249, TTSS_TOE = 8.58, TTSS_HEAD = TTSS_TOE - TTSS_STEPS * TTSS_RUN, TTSS_LANDING = TTSS_STEPS * TTSS_RISE, TTSS_LANDING_ID = "ttss-landing", TTSS_THRESHOLD_ID = "ttss-threshold", TTSS_SHORT = Object.freeze({ num: 3, rise: 0.066, run: 0.225, toe: 3.86, back: 2.543 }), SHORT_HEAD = TTSS_SHORT.toe - TTSS_SHORT.num * TTSS_SHORT.run, THRESHOLD_Y = TTSS_LANDING + TTSS_SHORT.num * TTSS_SHORT.rise, TTSS_WALK = Object.freeze([[-99.8, 120], [-95.77, 120], [-95.76, 114.67], [-96.06, 113.49], [-100.53, 105.47], [-101.3, 104.65], [-102.4, 104.37], [-118.73, 104.37], [-121.16, 103.98], [-123.46, 102.8], [-125.29, 100.97], [-127.1, 97.67], [-130.66, 99.56], [-133.74, 100.11], [-140.08, 99.38], [-141.41, 91.73], [-141.48, 88.78], [-140.69, 85.94], ttssWorld(0, 12.34), ttssWorld(0, 10.25), ttssWorld(0, 8.91), ttssWorld(0, 2.995)]), TTSS_VIEW = Object.freeze({ p: ttssWorld(0, 10.25), yaw: TTSS_ANGLE, pitch: 0.125 });
function installTTSSVisit(T, a, grade) {
 const [x, z] = TTSS_ANCHOR, datum = grade(x, z), root = new T.Group(); root.name = "Tun Tan Siew Sin \xB7 grounds and stair", root.position.set(x, datum, z), root.rotation.y = TTSS_ANGLE;
 const base = a.scene; base.add(root);
 const materials = /* @__PURE__ */ new Map(), geo = new T.BoxGeometry(), m = new T.Matrix4(), p = new T.Vector3(), q = new T.Quaternion(), sz = new T.Vector3(), e = new T.Euler(), insert = (u, y, v, w, h, d, col, ax = 0, ay = 0, az = 0) => {
  materials.has(col) || materials.set(col, []), materials.get(col).push(m.compose(p.set(u, y, v), q.setFromEuler(e.set(ax, ay, az)), sz.set(w, h, d)).clone());
 }, tile = "#989792", front = "#7c7d77", nos = "#bebbb1", stone = "#767b77", silver = "#aaa9a2", support = (id, u, v, w, d, y, stair = !0) => {
  const [x2, z2] = ttssWorld(u, v); a.support({ id, x: x2, z: z2, w, d, y: y + datum, yaw: TTSS_ANGLE, priority: stair ? 63 : 61, stair });
 }, edge = (u, v, w, d) => {
  const [x2, z2] = ttssWorld(u, v); a.block(x2, z2, w, d, TTSS_ANGLE);
 }, width = 5.48, half = width / 2; for (let j = 1; j <= TTSS_STEPS; j++) {
  const v = TTSS_TOE - (j - 0.5) * TTSS_RUN, y = j * TTSS_RISE;
  support("ttss-step-" + j, 0, v, width, TTSS_RUN, y), insert(0, y / 2 - 0.035, v, width, y + 0.07, TTSS_RUN, tile), insert(0, y - 0.032, v + TTSS_RUN * 0.5 + 4e-3, width, 0.059, 0.013, front), insert(0, y - 5e-3, v + TTSS_RUN * 0.5 - 0.037, width, 9e-3, 0.058, nos);
  for (let i = -4; i <= 4; i++) insert(i * 0.542, y + 1e-3, v, 0.013, 3e-3, TTSS_RUN - 0.047, stone);
 }
 const back = TTSS_SHORT.toe, depth = TTSS_HEAD - back, mean = (TTSS_HEAD + back) * 0.5;
 insert(0, TTSS_LANDING * 0.5, mean, width, TTSS_LANDING, depth, tile), support(TTSS_LANDING_ID, 0, mean, width, depth, TTSS_LANDING, !1);
 for (let j = 0; j < 7; j++) { const v = back + (j + 0.5) * depth / 7; insert(0, TTSS_LANDING + 1e-3, v, width - 0.12, 4e-3, 0.017, "#686c66"); }
 for (let i = 1; i <= TTSS_SHORT.num; i++) {
  const v = TTSS_SHORT.toe - (i - 0.5) * TTSS_SHORT.run, y = TTSS_LANDING + i * TTSS_SHORT.rise;
  support("ttss-threshold-step-" + i, 0, v, width, TTSS_SHORT.run, y), insert(0, y * 0.5, v, width, y, TTSS_SHORT.run, tile), insert(0, y - 0.027, v + TTSS_SHORT.run * 0.5, width, 0.051, 0.013, front), insert(0, y - 5e-3, v + TTSS_SHORT.run * 0.5 - 0.035, width, 8e-3, 0.053, nos);
 }
 const topDepth = SHORT_HEAD - TTSS_SHORT.back, topV = (SHORT_HEAD + TTSS_SHORT.back) * 0.5;
 support(TTSS_THRESHOLD_ID, 0, topV, width, topDepth, THRESHOLD_Y, !1), insert(0, THRESHOLD_Y * 0.5, topV, width, THRESHOLD_Y, topDepth, tile); for (const u of [-half + 0.047, half - 0.047]) {
  edge(u, (2.587 + TTSS_TOE) * 0.5, 0.107, TTSS_TOE - 2.587); for (const v of [2.83, 4.32, 5.93, 7, 8.22]) {
   const y = v >= TTSS_HEAD ? Math.max(1, Math.ceil((TTSS_TOE - v) / TTSS_RUN)) * TTSS_RISE : TTSS_LANDING;
   insert(u, y + 0.469, v, 0.049, 0.94, 0.049, silver), insert(u, y + 0.027, v, 0.142, 0.058, 0.138, stone);
  }
  for (const h of [0.89, 0.42]) {
   const run2 = TTSS_TOE - TTSS_HEAD, rise = TTSS_LANDING - TTSS_RISE;
   insert(u, TTSS_LANDING + h, (2.608 + TTSS_HEAD) * 0.5, 0.044, 0.052, TTSS_HEAD - 2.608 + 0.012, silver), insert(u, (TTSS_LANDING + TTSS_RISE) * 0.5 + h, (TTSS_TOE + TTSS_HEAD) * 0.5, 0.044, 0.052, Math.hypot(run2, rise), silver, Math.atan2(rise, run2));
  }
 }
 insert(4.776, 0.049, 9.691, 4.815, 0.104, 0.29, "#7b7d73"), insert(-3.371, 7e-3, 9.668, 1.016, 0.045, 3.85, "#4a4c45"); const midrail = -0.681, run = TTSS_TOE - TTSS_HEAD;
 edge(midrail, (TTSS_TOE + TTSS_HEAD) * 0.5, 0.049, run - 0.12); for (const v of [6.48, 7.35, 8.36]) {
  const y = Math.max(1, Math.ceil((TTSS_TOE - v) / TTSS_RUN)) * TTSS_RISE, top = TTSS_RISE + 0.898 + (TTSS_LANDING - TTSS_RISE) * (TTSS_TOE - v) / run;
  insert(midrail, (top + y) * 0.5, v, 0.038, top - y, 0.038, silver);
 }
 insert( midrail, (TTSS_LANDING + TTSS_RISE) * 0.5 + 0.898, (TTSS_TOE + TTSS_HEAD) * 0.5, 0.044, 0.048, Math.hypot(run, TTSS_LANDING - TTSS_RISE), silver, Math.atan2(TTSS_LANDING - TTSS_RISE, run) );
 for (const [col, matrices] of materials) {
  const o = new T.InstancedMesh(geo, new T.MeshStandardMaterial({ color: col, metalness: col === silver ? 0.27 : 0.035, roughness: col === silver ? 0.43 : 0.82 }), matrices.length);
  matrices.forEach((v, i) => o.setMatrixAt(i, v)), o.castShadow = !a.lite, o.receiveShadow = !0, o.computeBoundingSphere(), root.add(o);
 }
 const sx = -132.68, sz1 = 94.77; if (a.sign("TUN TAN SIEW SIN", sx, grade(sx, sz1) + 1.57, sz1, 2.38, 0.371, { yaw: 0.37, background: "#3c585d", color: "#f8f5e7" })) {
  a.block(sx, sz1, 2.38, 0.055, 0.37, { minY: grade(sx, sz1) + 1.37, maxY: grade(sx, sz1) + 1.76 }); const o = new T.Mesh(geo, new T.MeshStandardMaterial({ color: "#62716b", roughness: 0.78 }));
  o.position.set(sx, grade(sx, sz1) + 0.775, sz1 - 0.044), o.scale.set(0.065, 1.55, 0.062), o.castShadow = !a.lite, base.add(o);
 }
 return { steps: TTSS_STEPS, rise: TTSS_LANDING };
}
export {
 TTSS_ANCHOR, TTSS_ANGLE, TTSS_HEAD, TTSS_LANDING, TTSS_LANDING_ID, TTSS_RISE, TTSS_RUN, TTSS_SHORT, TTSS_STEPS, TTSS_THRESHOLD_ID, TTSS_TOE, TTSS_VIEW, TTSS_WALK, installTTSSVisit, ttssWorld
};
