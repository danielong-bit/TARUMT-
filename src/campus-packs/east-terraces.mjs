const SA_LIFT = 0.48, SA_YAW = -0.144, SE_YAW = 0.151, SA_TOP = 0.576, rail = "#87989b", stone = "#d7cfc0", sill = "#b9b6aa", pale = "#e7e2d6", metal = "#59666a", mid = (x, y) => (x + y) * 0.5, SA_WALKS = Object.freeze([
 ["main", [[0, 13], [0, 9], [0, 6.2], [0, 0], [0, -9.5]]], ["ramp", [[-2.88, 12.38], [-2.88, 6.31], [0, 6.31], [0, -9.5]]],
 ["west", [[-13.32, 11.68], [-10.97, 7.05], [-3.22, 7.05], [-2.64, 6.35], [0, 6.35], [0, -9.5]]]
]);
function localFloor(a, b, code, yaw) {
 const gradeAnchor = b.point(0, 0); if (!Number.isFinite(yaw)) throw new Error("Invalid East Campus bearing");
 function add(id, u, v, w, d, y, opts = {}) {
  const [x, z] = b.point(u, v), { riseU = 0, riseV = 0, angle = 0, priority = 17, stair = !1 } = opts, ax = yaw + angle;
  a.support({ id: code + "-" + id, x, z, w, d, y, yaw: ax, gradeAnchor, priority, stair, slopeX: riseU * Math.cos(ax) + riseV * Math.sin(ax), slopeZ: -riseU * Math.sin(ax) + riseV * Math.cos(ax) });
 }
 const block = (u, v, w, d, angle = 0, minY = -0.1, maxY = 1.6) => { const [x, z] = b.point(u, v); a.block(x, z, w, d, yaw + angle, { minY, maxY, gradeAnchor }); };
 function track(A, B, width, depth, ink, raise = 0) {
  const [x, y, z] = A, du = B[0] - x, dy = B[1] - y, dv = B[2] - z, yaw2 = Math.atan2(du, dv), len = Math.hypot(du, dv), angle = -Math.atan2(dy, len), shift = -Math.sin(angle) * depth * 0.5;
  b.put( x + du * 0.5 + Math.sin(yaw2) * shift, y + dy * 0.5 + raise - Math.cos(angle) * depth * 0.5, z + dv * 0.5 + Math.cos(yaw2) * shift, width, depth, Math.hypot(len, dy), ink, yaw2, angle );
 }
 function guard(A, B, density = 1.42, ht = 0.884) {
  const [x, y, z] = A, dx = B[0] - x, dy = B[1] - y, dz = B[2] - z, n = Math.ceil(Math.hypot(dx, dz) / density), p = (f, h) => [x + f * dx, y + f * dy + h, z + f * dz];
  for (let j = 0; j <= n; j++) b.beam(p(j / n, -0.052), p(j / n, ht), 0.046, metal); for (const h of [0.29, 0.57, ht]) b.beam(p(0, h), p(1, h), h === ht ? 0.052 : 0.034, rail);
  block(x + dx * 0.5, z + dz * 0.5, 0.068, Math.hypot(dx, dz), Math.atan2(dx, dz), Math.min(y, B[1]) - 0.125, Math.max(y, B[1]) + ht);
 }
 function bridge(id, A, B, w, { hand = !0, curb = !0, ink = stone, priority = 17 } = {}) {
  const [x, y, z] = A, du = B[0] - x, dy = B[1] - y, dv = B[2] - z, len = Math.hypot(du, dv), angle = Math.atan2(du, dv), across = [dv / len, -du / len], p = (t, u) => [x + du * t + across[0] * u, y + dy * t, z + dv * t + across[1] * u];
  add(id, x + du * 0.5, z + dv * 0.5, w, len, mid(y, B[1]), { riseV: dy / len, angle, priority }), track(A, B, w, 0.156, ink);
  for (const side of [-1, 1]) { const gap = side * (w * 0.5 - 0.048), a0 = p(0, gap), a1 = p(1, gap); hand && guard(a0, a1), curb && track(a0, a1, 0.094, 0.16, sill, 0.061); }
  const div = Math.ceil(len / 0.56); for (let j = 1; j < div; j++) { const k = j / div, [u, h, v] = p(k, 0); b.put(u, h + 2e-3, v, w - 0.221, 4e-3, 0.012, "#a6a397", angle); }
 }
 return { add, block, track, guard, bridge };
}
function facultyLanding(b, a) {
 const { add, block, bridge, guard } = localFloor(a, b, "east-sa", -0.144), h = 0.576;
 b.put(0, 0.233, 0, 27.166, 0.569, 11.03, sill), add("passage", 0, 0, 4.48, 11.2, h), block(0, 0, 27.22, 11.17, 0, -0.1, h - 0.093), bridge("court-return", [0, h, -5.55], [0, 0.072, -8.72], 3.56, { hand: !1, curb: !0 });
 for (const d of [-1, 1]) guard([d * 1.731, h, -5.57], [d * 1.731, 0.072, -8.55], 1.08);
 b.put(-0.09, h - 0.101, 6.26, 7.803, 0.202, 1.52, stone), add("porch", -0.09, 6.26, 7.803, 1.52, h), block(-0.09, 6.21, 7.724, 1.421, 0, -0.1, h - 0.16), guard([3.736, h, 5.588], [3.736, h, 7.02], 1.46);
 const x0 = -12.16, x1 = -2.04;
 b.put(mid(x0, x1), h - 0.092, 7, x1 - x0, 0.181, 1.962, stone), add("walk", mid(x0, x1), 7, x1 - x0, 1.962, h, { priority: 16 }), guard([x0, h, 6.065], [-4.66, h, 6.065]), guard([-9.95, h, 7.959], [-3.76, h, 7.959], 1.03), guard([x0, h, 6.065], [x0, h, 7.806], 1), bridge("west-link", [-10.96, h, 7.731], [-13.14, 0.087, 11.36], 1.761, { priority: 15 }), bridge("apron-ramp", [-2.88, h, 7.958], [-2.88, 0.077, 11.805], 1.631, { priority: 15 });
 const tie = (u, v, x, z, w2, y) => {
  const len = Math.hypot(x - u, z - v), angle = Math.atan2(x - u, z - v); b.put(mid(x, u), y - 0.047, mid(z, v), w2, 0.094, len, "#b5ae9f", angle);
  for (let j = 1, n2 = Math.ceil(len / 1.51); j < n2; j++) { const t = j / n2; b.put(u + (x - u) * t, y + 1e-3, z + (z - v) * t, w2 - 0.02, 2e-3, 0.014, "#8e8b81", angle); }
 }; tie(0, 8.575, 0, 13.726, 3.859, 0.045), tie(-2.88, 11.765, -2.88, 14.085, 1.981, 0.04), tie(-13.108, 11.305, -15.489, 15.257, 1.92, 0.043);
 const depth = 0.317, n = 5, inner = 7.02, outer = inner + depth * n, w = 3.824; for (let i = 0; i < n; i++) {
  const y = h * (i + 1) / (n + 1), z = outer - (i + 0.5) * depth;
  b.put(0, y * 0.5 - 0.032, z, w, y + 0.064, depth - 75e-5, stone), b.put(0, y - 0.022, z + depth * 0.5 - 0.016, w - 0.031, 0.042, 0.033, "#9e9682");
  for (const off of [0.051, 0.082]) b.put(0, y + 152e-5, z + depth * 0.5 - off, w - 0.12, 3e-3, 0.013, metal); add("riser-" + (i + 1), 0, z, w, depth, y, { priority: 18, stair: !0 });
 }
 for (const side of [-1, 1]) { const x = side * (w * 0.5 - 0.04); guard([x, h, inner], [x, 0.071, outer], 1.13), side > 0 && guard([x, h, inner], [3.736, h, inner]); }
 for (const x of [-4.105, 4.855]) for (const z of [5.823, 9.13])
  b.put(x, 0.277, z, 0.489, 0.698, 0.587, "#aba794");
 b.put(-7.783, 0.201, 6.368, 8.031, 0.52, 1.627, "#747f53"), block(-7.783, 6.368, 8.031, 1.627, 0, -0.02, h - 0.045);
 for (let j = 0; j < 9; j++) b.put(-12.31 + j * 1.02, 0.082, 8.151, 1.012, 0.162, 0.139, j % 2 ? "#d9d7c5" : "#3f4645"); b.put(-0.09, 0.218, 6.224, 7.759, 0.464, 1.461, sill);
}
const SE_WALK = Object.freeze([[9.58, 6.43], [8.76, 6.43], [3.46, 6.43], [1.15, 6.43], [-1.47, 6.43]]);
function galleryLanding(b, a, studios = !1) {
 const { add, guard, block } = localFloor(a, b, "east-se", 0.151), bottom = 8.39, end = 3.46, n = 19, d = (bottom - end) / n, base = 0.064, top = 3.715, z = 6.43, w = 1.459;
 b.put(0.623, top - 0.1255, 6.24, 5.736, 0.248, 2.163, pale), add("landing", 0.623, 6.24, 5.674, 2.163, top, { priority: 21 }), block(0.451, 6.24, 5.33, 2.163, 0, top - 0.248, top - 1e-3), guard([-2.194, top, 7.248], [3.397, top, 7.248], 1.18, 1.014), guard([-2.194, top, 7.248], [-2.194, top, 5.278], 1, 1.014), studios ? (guard([-2.194, top, 5.278], [-0.75, top, 5.278], 1.18, 1.014), guard([1.15, top, 5.278], [3.397, top, 5.278], 1.18, 1.014)) : guard([-2.194, top, 5.278], [3.397, top, 5.278], 1.18, 1.014), guard([3.397, top, 5.278], [3.397, top, 5.699], 1.18, 1.014), b.put(bottom + 0.42, base - 0.265, z, 1.02, 0.53, w + 0.21, sill), add("foot", bottom + 0.42, z, 1.02, w + 0.21, base), block(bottom + 0.384, z + 0.752, 0.824, 0.13, 0, -0.488, base - 0.012);
 for (let j = 0; j < n; j++) {
  const x = bottom - (j + 0.5) * d, y = base + (top - base) * (j + 1) / n;
  b.put(x, y * 0.5 - 0.039, z, d - 4e-4, y + 0.078, w - 0.027, sill), b.put(x, y - 0.021, z, d, 0.042, w, pale), b.put(x + d * 0.5 - 0.031, y + 16e-4, z, 0.025, 32e-4, w - 0.04, metal), add("tread-" + (j + 1), x, z, d, w, y, { priority: 22, stair: !0 });
 }
 for (const side of [-1, 1]) { const v = z + side * (w * 0.5 - 0.051); guard([bottom, base, v], [end, top, v], 0.99, 1.059), block((bottom + end) / 2, v, bottom - end, 0.093, 0, -0.15, top + 1.05); }
 block(mid(end, bottom - 0.33), z, bottom - end - 0.33, w - 0.023, 0, -0.184, base + 0.032);
}
export { SA_LIFT, SA_WALKS, SA_YAW, SE_WALK, SE_YAW, facultyLanding, galleryLanding };
