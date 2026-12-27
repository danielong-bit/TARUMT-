import { S2, mid, putAll } from "./pack-util.mjs";
const SA_LIFT = .48, SA_YAW = -.144, SE_YAW = .151, rail = "#87989b", stone = "#d7cfc0", sill = "#b9b6aa", pale = "#e7e2d6", metal = "#59666a";
const SA_WALKS = Object.freeze([["main", [[0, 13], [0, 9], [0, 6.2], [0, 0], [0, -9.5]]], ["ramp", [[-2.88, 12.38], [-2.88, 6.31], [0, 6.31], [0, -9.5]]], ["west", [[-13.32, 11.68], [-10.97, 7.05], [-3.22, 7.05], [-2.64, 6.35], [0, 6.35], [0, -9.5]]]]);
const SE_WALK = Object.freeze([[9.58, 6.43], [8.76, 6.43], [3.46, 6.43], [1.15, 6.43], [-1.47, 6.43]]);
function localFloor(a, b, code, yaw) {
 const ga = b.point(0, 0); if (!Number.isFinite(yaw)) throw new Error("Invalid East Campus bearing");
 const add = (id, u, v, w, d, y, { riseU = 0, riseV = 0, angle = 0, priority = 17, stair = false } = {}) => {
  const [x, z] = b.point(u, v), ax = yaw + angle;
  a.support({ id: `${code}-${id}`, x, z, w, d, y, yaw: ax, gradeAnchor: ga, priority, stair, slopeX: riseU * Math.cos(ax) + riseV * Math.sin(ax), slopeZ: -riseU * Math.sin(ax) + riseV * Math.cos(ax) });
 };
 const block = (u, v, w, d, ang = 0, minY = -.1, maxY = 1.6) => { const [x, z] = b.point(u, v); a.block(x, z, w, d, yaw + ang, { minY, maxY, gradeAnchor: ga }); };
 const track = (A, B, w, d, ink, r = 0) => {
  const [x, y, z] = A, du = B[0] - x, dy = B[1] - y, dv = B[2] - z, y2 = Math.atan2(du, dv), l = Math.hypot(du, dv), ag = -Math.atan2(dy, l), sh = -Math.sin(ag) * d * .5;
  b.put(x + du * .5 + Math.sin(y2) * sh, y + dy * .5 + r - Math.cos(ag) * d * .5, z + dv * .5 + Math.cos(y2) * sh, w, d, Math.hypot(l, dy), ink, y2, ag);
 };
 const guard = (A, B, den = 1.42, ht = .884) => {
  const [x, y, z] = A, dx = B[0] - x, dy = B[1] - y, dz = B[2] - z, n = Math.ceil(Math.hypot(dx, dz) / den), p = (f, h) => [x + f * dx, y + f * dy + h, z + f * dz];
  for (let j = 0; j <= n; j++) b.beam(p(j / n, -.052), p(j / n, ht), .046, metal);
  for (const h of [.29, .57, ht]) b.beam(p(0, h), p(1, h), h === ht ? .052 : .034, rail);
  block(x + dx * .5, z + dz * .5, .068, Math.hypot(dx, dz), Math.atan2(dx, dz), Math.min(y, B[1]) - .125, Math.max(y, B[1]) + ht);
 };
 const bridge = (id, A, B, w, { hand = true, curb = true, ink = stone, priority = 17 } = {}) => {
  const [x, y, z] = A, du = B[0] - x, dy = B[1] - y, dv = B[2] - z, l = Math.hypot(du, dv), ag = Math.atan2(du, dv), ac = [dv / l, -du / l];
  const p = (t, u) => [x + du * t + ac[0] * u, y + dy * t, z + dv * t + ac[1] * u];
  add(id, x + du * .5, z + dv * .5, w, l, mid(y, B[1]), { riseV: dy / l, angle: ag, priority }); track(A, B, w, .156, ink);
  for (const sd of S2) { const g = sd * (w * .5 - .048), a0 = p(0, g), a1 = p(1, g); hand && guard(a0, a1); curb && track(a0, a1, .094, .16, sill, .061); }
  for (let j = 1, dv2 = Math.ceil(l / .56); j < dv2; j++) { const [u, h, v] = p(j / dv2, 0); b.put(u, h + .002, v, w - .221, .004, .012, "#a6a397", ag); }
 };
 return { add, block, guard, bridge };
}
function facultyLanding(b, a) {
 const { add, block, bridge, guard } = localFloor(a, b, "east-sa", SA_YAW), h = .576;
 putAll(b.put, [[0, .233, 0, 27.166, .569, 11.03, sill], [-.09, h - .101, 6.26, 7.803, .202, 1.52, stone], [-7.1, h - .092, 7, 10.12, .181, 1.962, stone], [-7.783, .201, 6.368, 8.031, .52, 1.627, "#747f53"], [-.09, .218, 6.224, 7.759, .464, 1.461, sill]]);
 add("passage", 0, 0, 4.48, 11.2, h); block(0, 0, 27.22, 11.17, 0, -.1, h - .093); bridge("court-return", [0, h, -5.55], [0, .072, -8.72], 3.56, { hand: false, curb: true });
 for (const d of S2) guard([d * 1.731, h, -5.57], [d * 1.731, .072, -8.55], 1.08);
 add("porch", -.09, 6.26, 7.803, 1.52, h); block(-.09, 6.21, 7.724, 1.421, 0, -.1, h - .16); guard([3.736, h, 5.588], [3.736, h, 7.02], 1.46);
 add("walk", -7.1, 7, 10.12, 1.962, h, { priority: 16 }); guard([-12.16, h, 6.065], [-4.66, h, 6.065]); guard([-9.95, h, 7.959], [-3.76, h, 7.959], 1.03); guard([-12.16, h, 6.065], [-12.16, h, 7.806], 1);
 bridge("west-link", [-10.96, h, 7.731], [-13.14, .087, 11.36], 1.761, { priority: 15 }); bridge("apron-ramp", [-2.88, h, 7.958], [-2.88, .077, 11.805], 1.631, { priority: 15 });
 const tie = (u, v, x, z, w2, y) => { const l = Math.hypot(x - u, z - v), ag = Math.atan2(x - u, z - v); b.put(mid(x, u), y - .047, mid(z, v), w2, .094, l, "#b5ae9f", ag); for (let j = 1, n2 = Math.ceil(l / 1.51); j < n2; j++) { const t = j / n2; b.put(u + (x - u) * t, y + .001, z + (z - v) * t, w2 - .02, .002, .014, "#8e8b81", ag); } };
 tie(0, 8.575, 0, 13.726, 3.859, .045); tie(-2.88, 11.765, -2.88, 14.085, 1.981, .04); tie(-13.108, 11.305, -15.489, 15.257, 1.92, .043);
 const dp = .317, n = 5, inn = 7.02, out = inn + dp * n, w = 3.824;
 for (let i = 0; i < n; i++) {
  const y = h * (i + 1) / (n + 1), z = out - (i + .5) * dp;
  b.put(0, y * .5 - .032, z, w, y + .064, dp - .00075, stone); b.put(0, y - .022, z + dp * .5 - .016, w - .031, .042, .033, "#9e9682");
  for (const o of [.051, .082]) b.put(0, y + .00152, z + dp * .5 - o, w - .12, .003, .013, metal);
  add("riser-" + (i + 1), 0, z, w, dp, y, { priority: 18, stair: true });
 }
 for (const sd of S2) { const x = sd * (w * .5 - .04); guard([x, h, inn], [x, .071, out], 1.13); sd > 0 && guard([x, h, inn], [3.736, h, inn]); }
 for (const x of [-4.105, 4.855]) for (const z of [5.823, 9.13]) b.put(x, .277, z, .489, .698, .587, "#aba794");
 block(-7.783, 6.368, 8.031, 1.627, 0, -.02, h - .045);
 for (let j = 0; j < 9; j++) b.put(-12.31 + j * 1.02, .082, 8.151, 1.012, .162, .139, j % 2 ? "#d9d7c5" : "#3f4645");
}
function galleryLanding(b, a, studios = false) {
 const { add, guard, block } = localFloor(a, b, "east-se", SE_YAW), bt = 8.39, end = 3.46, n = 19, d = (bt - end) / n, bs = .064, tp = 3.715, z = 6.43, w = 1.459;
 b.put(.623, tp - .1255, 6.24, 5.736, .248, 2.163, pale); add("landing", .623, 6.24, 5.674, 2.163, tp, { priority: 21 }); block(.451, 6.24, 5.33, 2.163, 0, tp - .248, tp - .001);
 guard([-2.194, tp, 7.248], [3.397, tp, 7.248], 1.18, 1.014); guard([-2.194, tp, 7.248], [-2.194, tp, 5.278], 1, 1.014);
 studios ? (guard([-2.194, tp, 5.278], [-.75, tp, 5.278], 1.18, 1.014), guard([1.15, tp, 5.278], [3.397, tp, 5.278], 1.18, 1.014)) : guard([-2.194, tp, 5.278], [3.397, tp, 5.278], 1.18, 1.014);
 guard([3.397, tp, 5.278], [3.397, tp, 5.699], 1.18, 1.014); b.put(bt + .42, bs - .265, z, 1.02, .53, w + .21, sill); add("foot", bt + .42, z, 1.02, w + .21, bs); block(bt + .384, z + .752, .824, .13, 0, -.488, bs - .012);
 for (let j = 0; j < n; j++) {
  const x = bt - (j + .5) * d, y = bs + (tp - bs) * (j + 1) / n;
  b.put(x, y * .5 - .039, z, d - .0004, y + .078, w - .027, sill); b.put(x, y - .021, z, d, .042, w, pale);
  b.put(x + d * .5 - .031, y + .0016, z, .025, .0032, w - .04, metal); add("tread-" + (j + 1), x, z, d, w, y, { priority: 22, stair: true });
 }
 for (const sd of S2) { const v = z + sd * (w * .5 - .051); guard([bt, bs, v], [end, tp, v], .99, 1.059); block(mid(bt, end), v, bt - end, .093, 0, -.15, tp + 1.05); }
 block(mid(end, bt - .33), z, bt - end - .33, w - .023, 0, -.184, bs + .032);
}
export { SA_LIFT, SA_WALKS, SA_YAW, SE_WALK, SE_YAW, facultyLanding, galleryLanding };
