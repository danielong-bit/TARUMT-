import { campusProfile } from "../campus-height.mjs";
import { SB_OUTLINE, installSbShell } from "./east-sb-shell.mjs";
import { studioBase, studioGround, installStudioFloor } from "./se-studios.mjs";
import { cafeLevel, scTutorial } from "./sc-tutorial.mjs";
import { facultyLanding, galleryLanding, SA_LIFT } from "./east-terraces.mjs";
import { COURT_NODES, LINKS, installLinks, lectureArc, roofSolar } from "./infill-links.mjs";
import { PI, S2, mid, makeGeo, putAll } from "./pack-util.mjs";
const wall = "#e5dfd5", cool = "#8f8f97", soffit = "#cfcdc4", steel = "#454d50", dark = "#283a41", rim = "#b3b9bb", warm = "#9d6651";
const EAST_LAYOUT = [
 ["SA", 1614.4, 602.2, -.144, 26.7, 10.7, "passage"], ["SB", 1521.7, 575.4, -PI / 2, 34.6, 13.5, "closed"], ["SC", 1563.1, 482.15, 0, 35.8, 10.25, "cafe"],
 ["SD", 1678.5, 469.2, .151, 32.7, 10.4, "closed"], ["SE", 1711.7, 507.9, .151, 32.8, 10.4, "gallery"], ["SF", 1760.8, 548.7, -.069, 12.15, 12.2, "closed"],
 ["SG", 1711, 602, .58, 28.2, 10.9, "arc"]
];
const eastLocation = (code, u, z, map) => {
 const [, px, py, yaw] = EAST_LAYOUT.find(([n]) => n === code), [x, k] = map(px, py);
 return [x + u * Math.cos(yaw) + z * Math.sin(yaw), k - u * Math.sin(yaw) + z * Math.cos(yaw)].map((v) => +v.toFixed(5));
};
function faculty(b, lite, raised = false) {
 const pale = "#e7e1da", chalk = "#eeece7", pearl = "#f7f1e9", zinc = "#859399", stl = "#566569", navy = "#284354", wt = "#4e6a72", red = "#a3483f";
 b.slab(0, 0, 27.26, 11.19, "#c4bcb0", .086);
 for (const s of S2) {
  b.wall(s * 7.79, 2.04, 0, 11.12, 4.08, 10.7, pale);
  putAll(b.put, [[s * 2.2, .296, 0, .14, .425, 10.7, stl], [s * 2.165, 1.49, -1.66, .079, 2.47, 2.34, navy]]);
  b.pane(s * 2.105, 1.49, -1.66, .069, 2.17, 2.069, wt);
  for (const z of [-.541, -2.788]) b.put(s * 2.039, 1.43, z, .037, 2.14, .055, zinc);
  for (const z of [-3.652, 0, 3.652]) b.pane(s * 13.415, 1.776, z, .131, 2.61, 2.662, wt), b.put(s * 13.474, .401, z, .16, .15, 2.718, pearl);
  for (const t of S2) for (let i = 0; i < 3; i++) {
   const x = s * (4.15 + i * 3.632);
   b.pane(x, 1.728, t * 5.386, 3.059, 2.573, .108, wt); b.put(x, .404, t * 5.507, 3.124, .133, .319, pearl);
   for (const dx of [-.753, .753]) b.put(x + dx, 1.728, t * 5.468, .046, 2.578, .072, zinc);
   b.put(x, 2.381, t * 5.462, 3.085, .057, .064, zinc);
  }
 }
 putAll(b.put, [[0, 4.121, 0, 26.89, .441, 10.937, pale], [-8.275, 3.912, 5.498, 9.881, 1.224, .204, pale], [0, 3.651, 5.521, 6.627, .877, .271, red], [0, 3.998, 0, 4.388, .184, 10.69, pale]]);
 b.word("FAKULTI PERAKAUNAN, KEWANGAN DAN PERNIAGAAN|FACULTY OF ACCOUNTANCY, FINANCE AND BUSINESS", -8.275, 3.914, 5.609, 9.512, .918, pale, navy, 0, "faculty");
 b.word("FAFB     /     SA", 0, 3.671, 5.674, 4.716, .586, red, chalk);
 for (const z of [-3.876, -1.31, 1.31, 3.876]) b.put(0, 3.87, z, .875, .044, .88, "#c5c1b9"), b.put(0, 3.836, z, .821, .052, .816, "#fff9dc");
 raised || b.slab(.19, 7.089, 9.32, 3.42, "#d6c9b9", .108);
 putAll(b.put, [[.375, 4.906, 8.794, 10.095, .248, 7.39, zinc], [.375, 4.744, 8.808, 10.022, .248, 7.313, chalk], [.375, 4.957, 12.512, 10.169, .51, .256, "#a7aba8"], [.375, 4.66, 12.558, 10.169, .083, .268, navy]]);
 for (const s of S2) {
  b.put(.375 + s * 4.994, 4.958, 8.798, .213, .49, 7.415, "#b9b9b0");
  for (const z of [5.823, 9.13]) { const x = .375 + s * 4.48; b.wall(x, 2.399, z, .449, 4.706, .55, pearl); b.put(x, .244, z, .479, .333, .592, "#aca293"); }
 }
 if (!lite) for (let i = 0; i < 59; i++) b.put(-4.51 + i * .168, 4.955, 12.645, .028, .405, .019, "#7f898c");
 for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) { const x = -3.46 + i * 1.93, z = 6.118 + k * 2.656; b.cylinder(x, 4.593, z, .241, .068, .241, zinc); b.cylinder(x, 4.55, z, .187, .023, .187, "#fff4ce"); }
 if (!raised) {
  for (const z of [6.124, 7.996]) {
   b.block(-8.122, z, 6.896, .102);
   for (let j = 0; j <= 6; j++) { const k = j / 6; b.put(-11.57 + 6.896 * k, .572 + k * .071, z, .055, 1.071 + k * .142, .052, zinc); }
   for (const y of [.427, .75, 1.097]) b.beam([-11.57, y, z], [-4.674, y + .151, z], .047, zinc);
   b.put(-8.122, .121, z, 6.896, .158, .142, "#d0c3af", 0, 0, .0181);
  }
  b.slab(-8.124, 7.061, 7.036, 1.84, "#cdc6bd", .103);
 }
 const lv = 3.053, bs = 4.259, tp = bs + lv * 6;
 b.put(0, bs + lv * 3, 0, 26.629, lv * 6, 10.641, pale);
 for (let i = 0; i < 6; i++) {
  const y = bs + i * lv + 1.55;
  for (const sd of S2) {
   for (const c of [-11.271, -7.681, -4.085, 0, 4.103, 7.681, 11.271]) {
    const t = Math.abs(c) < .1;
    b.pane(c, y, sd * 5.366, t ? 3.154 : 1.718, 1.994, .159, t ? "#44656c" : i % 2 ? "#5a777d" : wt);
    b.put(c, y - 1.084, sd * 5.438, t ? 3.475 : 1.87, .131, .235, chalk);
    if (!lite) for (const dx of [-.63, .63]) b.put(c + dx, y, sd * 5.464, .051, 1.969, .1, pearl);
   }
   for (const k of [-3.344, 0, 3.344]) b.pane(sd * 13.42, y, k, .161, 1.966, 1.307, k === 0 && i % 2 ? "#586363" : "#3a565f"), b.put(sd * 13.479, y - 1.069, k, .236, .11, 1.502, chalk);
  }
 }
 for (const s of S2) putAll(b.put, [[s * 2.242, (tp + 4.11) * .5, 5.502, .324, tp - 3.75, .376, pearl], [s * 12.833, (tp + 4.23) * .5, 5.404, .395, tp - 4.18, .294, pearl], [0, tp + .14, s * 5.35, 27.086, .643, .268, chalk]]);
 putAll(b.put, [[0, tp - .028, 0, 27.2, .409, 11.01, "#a5a7a6"], [.45, tp + .945, -.537, 5.41, 1.73, 3.74, "#b4b4b0"]]);
 for (let j = 0; j < 3; j++) b.put(-.671 + j * 1.12, tp + 1.26, 1.459, .941, .677, .282, zinc);
}
function makingWorkshop(b) {
 const bone = "#e0ded5", wh = "#f7f4e9", pl = "#b8bab9", ln = "#777a7d", bk = "#272d32", st = "#803a43";
 b.slab(9.16, 0, 13.86, 10.18, "#c8c2b1", .109);
 for (const s of S2) {
  b.wall(2.265, 1.76, s * 3.35, .207, 3.52, 3.64, bone); b.put(2.196, 1.34, s * 1.46, .087, 2.58, .103, ln);
  b.wall(9.294, .628, s * 5.07, 14.121, 1.13, .177, "#adaaab"); b.put(9.294, 3.18, s * 5.068, 14.12, .56, .202, wh);
  for (let j = 0; j <= 7; j++) {
   const u = 2.335 + j * 1.979; b.put(u, 2.15, s * 5.07, .095, 1.96, .192, wh);
   j < 7 && (b.put(u + .99, 2.49, s * 5.07, 1.966, .081, .168, wh), b.put(u + .99, 1.212, s * 5.07, 1.966, .074, .251, pl));
  }
  b.put(9.26, .22, s * 4.93, 14.16, .193, .063, ln);
 }
 b.wall(16.279, 1.784, 0, .213, 3.58, 10.34, bone);
 putAll(b.put, [[2.265, 3.054, 0, .197, .803, 3.164, wh], [2.138, 2.878, 0, .09, .464, 2.724, bk], [9.24, 3.452, 0, 13.91, .21, 10.05, wh]]);
 b.word("SE006   MODEL MAKING", 2.084, 2.879, 0, 2.659, .401, bk, wh, -PI / 2);
 for (let i = 0; i < 11; i++) b.put(2.54 + i * 1.299, 3.337, 0, .025, .017, 9.95, pl);
 for (let i = 0; i < 7; i++) b.put(9.28, 3.337, -4.2 + i * 1.38, 13.71, .017, .028, pl);
 for (const x of [4.49, 7.15, 11.02, 14.62]) for (const z of [-3.55, 0, 3.55]) {
  b.put(x, 3.332, z, 1.29, .033, .599, pl); b.put(x, 3.308, z, 1.217, .024, .522, "#fffdec");
  for (const dz of [-.191, .191]) b.put(x, 3.289, z + dz, 1.15, .015, .019, wh);
 }
 b.wall(9.79, .593, .854, .162, 1.12, 5.24, wh); b.wall(9.79, 1.69, 4.219, .162, 3.28, 1.5, wh);
 putAll(b.put, [[9.79, 3.019, .854, .162, .68, 5.24, wh], [9.79, 1.169, .854, .208, .047, 5.27, ln], [9.79, 2.684, .854, .208, .047, 5.27, ln], [9.79, 3.013, -3.391, .17, .68, 3.2, wh], [9.693, 2.961, -3.215, .048, .221, .806, "#3d715b"], [15.952, 2.823, .815, .382, .566, 1.65, wh], [15.748, 2.699, .815, .042, .144, 1.433, ln]]);
 for (const z of [-1.75, 3.467]) b.put(9.79, 1.94, z, .21, 1.57, .046, ln), b.put(9.79, 1.828, z, .039, 1.23, .054, "#cad0d2");
 b.word("KELUAR", 9.661, 2.961, -3.215, .747, .192, "#376b50", wh, -PI / 2);
 for (let j = 0; j < 3; j++) b.put(15.719, 2.648 + j * .052, .815, .064, .026, 1.456, pl);
 for (const z of [-.429, 2.16]) {
  b.wall(14.27, .54, z, 1.174, .837, 2.269, bk);
  for (const s of S2) b.put(14.27, 1.038, z + s * .923, 1.17, .31, .427, "#d8cfad"), b.put(13.671, 1.042, z + s * .921, .036, .194, .256, "#d39342");
  putAll(b.put, [[14.27, .972, z, 1.081, .067, 1.422, "#535c64"], [14.688, 1.39, z, .081, .796, 1.825, bk, 0, 0, -.18], [14.627, 1.444, z, .071, .52, 1.563, "#4e5c60", 0, 0, -.18], [14.705, 1.751, z, .084, .066, 1.78, bk, 0, 0, -.18], [13.674, .62, z, .048, .128, 1.465, ln]]);
  b.cylinder(13.96, 1.203, z + .898, .082, .055, .082, "#be6049");
 }
 putAll(b.put, [[12.47, .884, 4.349, 3.147, .08, 1.07, wh], [11.073, .483, 4.35, .114, .813, .984, pl], [13.867, .483, 4.35, .114, .813, .984, pl]]);
 b.block(12.47, 4.349, 3.147, 1.07);
 for (const x of [11.68, 13.19]) {
  b.put(x, 1.005, 4.31, .72, .135, .673, bk); b.put(x, 1.764, 4.31, .72, .093, .663, bk);
  for (const dx of [-.326, .326]) for (const dz of [-.304, .304]) b.put(x + dx, 1.384, 4.31 + dz, .046, .715, .041, ln);
  b.put(x, 1.194, 4.309, .482, .037, .47, pl); b.cylinder(x, 1.29, 4.31, .196, .15, .196, "#aeac8c");
 }
 for (const s of S2) {
  const x = 6.42, z = 4.282 * s;
  putAll(b.put, [[x, .858, z, 3.61, .083, .93, wh], [x - 1.74, .467, z, .064, .775, .877, pl], [x + 1.74, .467, z, .064, .775, .877, pl], [x, .585, z + s * .41, 3.4, .17, .042, ln]]);
  b.block(x, z, 3.61, .93);
  for (const dx of [-.84, .84]) {
   const u = x + dx, m = z + s * .04, v = z - s * .85;
   putAll(b.put, [[u, 1.225, m, .63, .397, .079, bk], [u, 1.232, m - s * .043, .59, .347, .022, "#253a4b"], [u, .979, m, .056, .152, .059, ln], [u, .928, m, .352, .036, .203, ln], [u, .919, m - s * .303, .435, .033, .149, bk], [u + .298, .925, m - s * .3, .048, .046, .089, "#494d4d"], [u + .523, 1.142, m, .2, .471, .398, bk], [u + .523, 1.225, m - s * .204, .138, .034, .018, pl], [u, .818, v - s * .199, .441, .424, .083, bk, 0, -s * .134]]);
   b.cylinder(u, .591, v, .486, .101, .444, st); b.cylinder(u, .353, v, .095, .372, .095, ln);
   for (let j = 0; j < 4; j++) { const t = j * PI / 2, c = Math.cos(t), sn = Math.sin(t); b.put(u + c * .114, .181, v - sn * .114, .288, .037, .052, bk, t); b.cylinder(u + c * .231, .142, v - sn * .231, .067, .067, .067, bk); }
   b.block(u, v, .505, .542);
  }
 }
 for (let x = 3.5; x < 16.1; x += 1.135) b.put(x, .117, 0, .011, .004, 9.9, "#908e86");
 for (let z = -4.45; z < 4.65; z += 1.08) b.put(9.2, .117, z, 13.68, .004, .011, "#908e86");
}
function installEastWalks(T, kit, a, map, seFront) {
 const v = [], col = [], idx = [], paint = new T.Color();
 const quad = (p, q, r, s, ink) => { const k = v.length / 3; paint.set(ink); for (const t of [p, q, r, s]) v.push(...t), col.push(paint.r, paint.g, paint.b); idx.push(k, k + 1, k + 2, k, k + 2, k + 3); };
 const tile = (p, q, r, s, th, tp, sd, f = 0, l = 0) => {
  quad(p, q, r, s, tp); const [a2, b, c, d] = [p, q, r, s].map((t) => [t[0], t[1] - th, t[2]]);
  quad(a2, d, c, b, sd); quad(p, a2, b, q, sd); quad(s, r, c, d, sd); f && quad(p, s, d, a2, sd); l && quad(q, b, c, r, sd);
 };
 for (const [i, [fr, to]] of LINKS.entries()) {
  const A = COURT_NODES[fr], B = COURT_NODES[to], [x0, z0] = map(...A), [x1, z1] = map(...B);
  const dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), sn = dx / L, cs = dz / L, b = kit.local(mid(A[0], B[0]), mid(A[1], B[1]), Math.atan2(dx, dz));
  const P = (u, t, h2, lv = 0) => { const x = x0 + t * sn + u * cs, z = z0 + t * cs - u * sn; return [x, h2 + campusProfile(lv ? x0 + t * sn : x, lv ? z0 + t * cs : z), z]; };
  const n = Math.max(4, Math.ceil(L / (a.lite ? .88 : .68))), h = 2.899 + .023 * i, eg = .09, fl = .067 + i * .0024;
  for (let j = 0; j < n; j++) {
   const lo = -eg + (L + eg * 2) * j / n, hi = -eg + (L + eg * 2) * (j + 1) / n;
   const span = (u1, u2, y1, y2, th, tp, sd, lv = 0) => tile(P(u1, lo, y1, lv), P(u1, hi, y1, lv), P(u2, hi, y2, lv), P(u2, lo, y2, lv), th, tp, sd, j === 0, j === n - 1);
   for (let k = 0; k < 4; k++) span(-1.35 + .675 * k, -1.35 + .675 * (k + 1), fl, fl, .136, j % 3 ? "#b9ae9a" : "#b7ab99", "#a19684");
   for (const sd of S2) {
    const u1 = sd * 1.493, u2 = sd * 1.392;
    sd < 0 ? (span(u1, 0, h - .124, h + .103, .099, "#a6aba9", "#8a938c", 1), span(u1, u2, h - .121, h - .121, .194, "#858f8e", "#788482", 1)) : (span(0, u1, h + .103, h - .124, .099, "#a6aba9", "#8a938c", 1), span(u2, u1, h - .121, h - .121, .194, "#858f8e", "#788482", 1));
   }
   span(-.061, .061, h + .132, h + .132, .058, "#b9bcb6", "#9c9e99", 1);
  }
  if (to === "se" && seFront) {
   const [bd, front] = seFront, [ox, oz] = bd.point(0, 0), [ex, ez] = bd.point(1, 0);
   const ac = (x, z) => (x - ox) * (ex - ox) + (z - oz) * (ez - oz), fw = (x, z) => -(x - ox) * (ez - oz) + (z - oz) * (ex - ox);
   const last = L + eg, rimP = [...Array.from({ length: n + 1 }, (_, j) => P(1.35, -eg + (L + eg * 2) * j / n, fl)), ...[.675, 0, -.675, -1.35].map((u) => P(u, last, fl))];
   const cols = [-1.02, ...rimP.map(([x, , z]) => ac(x, z)).filter((u) => u > -1.02 && u < .37), .37].sort((x, y) => x - y);
   const edges = cols.map((u) => {
    const hs = [];
    for (let j = 1; j < rimP.length; j++) { const p = rimP[j - 1], q = rimP[j], pa = ac(p[0], p[2]), qa = ac(q[0], q[2]); if (u < Math.min(pa, qa) - 1e-9 || u > Math.max(pa, qa) + 1e-9 || Math.abs(pa - qa) < 1e-9) continue; const t = (u - pa) / (qa - pa); hs.push(p.map((v2, k) => v2 + t * (q[k] - v2))); }
    return hs.sort((p, q) => fw(p[0], p[2]) - fw(q[0], q[2]))[0];
   });
   const [sx, sz] = bd.point(0, front), st = campusProfile(ox, oz) + .095;
   if (edges.every(Boolean)) {
    const pt = (j, t) => { const p = edges[j], u = cols[j]; if (t === 1) return p; const [x, z] = bd.point(u, front + (fw(p[0], p[2]) - front) * t), [ax, az] = bd.point(u, front); return [x, campusProfile(x, z) + (st - campusProfile(ax, az)) * (1 - t) + (p[1] - campusProfile(p[0], p[2])) * t, z]; };
    const rows = Math.ceil(Math.max(...edges.map((p) => Math.hypot(p[0] - sx, p[2] - sz))) / .25);
    for (let j = 1; j < cols.length; j++) for (let r = 0; r < rows; r++) tile(pt(j - 1, r / rows), pt(j - 1, (r + 1) / rows), pt(j, (r + 1) / rows), pt(j, r / rows), .136, "#b9ae9a", "#a19684", r === 0, 0);
   }
  }
  const posts = Math.max(1, Math.round((L - 2.05) / 4.145));
  for (let j = 0; j < posts; j++) {
   const al = L * (j + .5) / posts, v2 = al - L / 2, hy = P(0, al, h - .182)[1];
   for (const sd of S2) { const u = 1.127 * sd, H = hy - P(u, al, 0)[1]; b.wall(u, H / 2, v2, .093, H + .072, .093, "#687573"); b.put(u, .226, v2, .169, .314, .169, "#dbd5c4"); }
   b.put(0, h - .237, v2, 2.395, .121, .144, "#ccc7ba"); b.put(0, h - .304, v2, .776, .037, .114, "#faefcf");
  }
 }
 for (const key of ["west", "east", "garden", "model"]) {
  const b = kit.local(...COURT_NODES[key]), g = (u, v2) => { const [x, z] = b.point(u, v2); return [x, campusProfile(x, z) + .094, z]; };
  for (let i = -2; i < 2; i++) for (let j = -2; j < 2; j++) { const x = i * .845, z = j * .845; tile(g(x, z), g(x, z + .845), g(x + .845, z + .845), g(x + .845, z), .143, "#b3a593", "#95866f", j === -2, j === 1); }
  b.put(0, 3.218, 0, 3.57, .127, 3.57, "#a7aaac"); b.roof(0, 3.267, 0, 3.582, .41, 3.582, "#8c9390");
 }
 const g = makeGeo(T, { p: v, c: col, idx, box: true });
 const mesh = new T.Mesh(g, new T.MeshStandardMaterial({ name: "East / walkway cement", vertexColors: true, roughness: .829, side: T.DoubleSide, shadowSide: T.BackSide }));
 mesh.name = "East \xB7 shaded longitudinal court"; mesh.castShadow = mesh.receiveShadow = true; mesh.userData.leaveUnchanged = true;
 return a.scene.add(mesh), mesh;
}
function shadeWindow(b, x, y, z, s, w = 1.62, full = true) {
 b.pane(x, y, z + s * .036, w, 1.52, .084, dark); b.put(x, y, z + s * .094, .05, 1.49, .045, rim); b.put(x, y - .773, z + s * .105, w + .16, .088, .24, soffit);
 const lv = full ? 6 : 3;
 for (let k = 0; k < lv; k++) b.put(x, y + .91 - k * (full ? .113 : .209), z + s * (.26 + k * .018), w + .34, full ? .054 : .084, .205, rim, 0, -s * .22);
 for (const dx of [-.5, .5]) b.put(x + dx * (w + .16), y + .65, z + s * .32, .047, .76, .043, steel);
}
const withSlabSupport = (b, a, id, yaw, prio = 12) => {
 const gradeAnchor = b.point(0, 0);
 return { ...b, slab(u, v, w, d, hex, top) { b.slab(u, v, w, d, hex, top); const [x, z] = b.point(u, v); a.support({ id, x, z, w: w - .02, d: d - .02, y: top + .01, priority: prio, gradeAnchor, yaw }); } };
};
function commonWing(b, w, d, { code, type }, lite, vertical = false, studios = false) {
 const hf = d / 2, end = w / 2, login = type === "gallery";
 b.slab(0, 0, w + .5, d + 1.05, "#b3aea2", .095);
 if (!login) { const em = vertical && code === "SD" ? .08 : 0; b.wall(0, 1.79 - em / 2, 0, w, 3.58 + em, d, cool); }
 else {
  b.put(0, 3.45, 0, 4.29, .13, d, soffit);
  for (const s of S2) { for (const k of S2) b.put(s * 2.128, .28, k * 3.38, .16, .36, 3.64, steel); b.put(0, 3.328, s * 2, .39, .065, 1.68, "#efe7c5"); }
 }
 studios ? studioBase(b, w, d) : (b.put(0, 3.64, 0, w + .28, .27, d + .36, "#a6a8a8"), b.put(0, 5.84, 0, w, 4.19, d, wall));
 const sp = Math.max(2, Math.round((end - 2.8) / 2.87));
 for (const s of S2) {
  for (const sd of S2) for (let j = 0; j < sp; j++) {
   const x = sd * (2.98 + (j + .5) * (end - 3.2) / sp);
   if (studios && j < 3) continue;
   shadeWindow(b, x, 5.16, s * hf, s, Math.min((end - 3.28) / sp - .48, 1.7), !lite && s > 0);
   if (type !== "gallery") {
    shadeWindow(b, x, 1.73, s * hf, s, Math.min((end - 3.28) / sp - .51, 1.66), !lite && s > 0);
    if (j % 2 === 0 && s === -1 || code === "SF" && s === 1) {
     b.put(x, .68, s * (hf + .35), 1.05, .62, .54, "#cbc9c0"); b.pane(x, .68, s * (hf + .63), .53, .51, .033, "#666a6d");
     for (const u of [-.36, .36]) b.put(x + u, .33, s * (hf + .28), .036, .06, .64, steel);
    }
   }
  }
  b.put(0, 7.99, s * (hf * .5 + .44), w + .86, .16, hf + 1.06, "#c4c2bd", 0, .082 * s); b.put(0, 7.735, s * (hf + .94), w + .86, .18, .069, rim);
  for (let i = -end + .35, k = 0; i < end; i += 3.14, k++) b.put(i, 7.57, s * (hf + .54), .16, .36, 1.14, soffit, 0, .084 * s), (k + 1) % 3 || b.put(i + .62, 7.787, s * (hf + .47), 1.04, .058, .94, warm, 0, .08 * s);
 }
 for (const sd of S2) {
  b.put(sd * (end + .08), 3.69, 0, .21, .29, d + .45, soffit);
  for (const z of [-hf + .18, hf - .18]) b.put(sd * (end + .035), 3.96, z, .17, 7.92, .25, "#d3d1c9");
  for (const z of [-hf * .52, 0, hf * .52]) b.pane(sd * (end + .037), 5.12, z, .091, 1.36, 1.36);
 }
 b.put(0, 3.46, hf + .22, 6.48, .27, .58, soffit);
 if (login) {
  vertical || b.put(.83, 3.59, hf + 1.04, 6.3, .25, 2.28, soffit);
  if (!studios) { b.pane(.22, 5.02, hf + .075, 4.15, 2.63, .13, "#2f434b"); for (const x of [-1.85, -.75, .18, 1.15, 2.25]) b.put(x, 5.02, hf + .164, .061, 2.65, .08, steel); }
  b.put(.3, 6.69, hf + .91, 5.76, .13, 2.05, steel, 0, .09);
  if (!vertical) {
   for (const y of [3.93, 4.23, 4.53, 4.82]) b.put(.66, y, hf + 2.11, 5.95, .044, .044, rim);
   for (const x of [-2.24, -.98, .28, 1.54, 2.88, 3.59]) b.put(x, 4.21, hf + 2.11, .052, 1.18, .057, rim);
   const n = 19, fr = 8.39, rn = 4.93, sl = 3.6 / n;
   for (let j = 0; j < n; j++) b.put(fr - (j + .5) * rn / n, .09 + (j + .46) * sl, hf + 1.23, rn / n + .009, sl + .012, 1.45, soffit);
   b.put(fr - rn / 2, 1.735, hf + 1.23, Math.hypot(rn, 3.6), .19, 1.47, soffit, 0, 0, -.63); b.block(fr - rn / 2, hf + 1.23, rn + .1, 1.53, 0);
   for (const z of [hf + .57, hf + 1.89]) { for (let k = 0; k <= 5; k++) b.put(fr - rn * k / 5, .6 + 3.6 * k / 5, z, .049, 1.09, .049, steel); for (const dy of [.53, 1.06]) b.beam([fr, .09 + dy, z], [fr - rn, 3.69 + dy, z], .041, steel); }
  }
  b.word("SE    /    STUDIO", -.34, 3.072, hf + .53, 3.52, .55, "#2b4149", "#f0ede2"); b.put(-.34, 3.072, hf + .486, 3.59, .6, .069, steel);
 } else {
  putAll(b.put, [[0, 1.47, hf + .072, 3.1, 2.94, .138, steel], [0, 1.48, hf + .213, .062, 2.71, .059, rim], [0, 3.16, hf + .9, 4.23, .14, 1.9, steel, 0, .087]]);
  b.pane(0, 1.48, hf + .163, 2.86, 2.64, .052); b.word(code === "SB" ? "CPSR   /   SB" : "BLOCK   " + code, 0, 2.77, hf + .215, 2.74, .48);
 }
}
function casuarina(b, lite, room = false) {
 const pale = "#ede9dc", porc = "#c6c8c3", wh = "#f3f0e4", cash = "#242b2c";
 b.slab(0, 0, 36.1, 11.01, "#d1c9be", .089);
 for (let u = -17; u <= 17; u += 1.1) b.put(u, .102, 0, .015, .003, 10.81, "#a3a3a2");
 for (let v = -5; v < 5; v += 1.1) b.put(0, .102, v, 35.95, .003, .014, "#9e9993");
 b.wall(0, 1.924, -4.44, 35.8, 3.86, .212, "#898987");
 putAll(b.put, [[0, 4.08, 0, 36.36, .26, 11.4, porc], [room ? 4.53 : 0, 5.852, -.69, room ? 26.66 : 35.72, 3.42, 8.26, "#ded8c4"], [0, 8.36, -.6, 35.76, 1.82, 8.22, "#b0a796"]]);
 for (const s of S2) {
  putAll(b.put, [[0, 8.9, s * 2.9, 37.18, .14, 6.73, "#9d9da1", 0, .117 * s], [0, 8.44, s * 6.14, 37.13, .42, .095, "#736d61"], [0, 7.65, s * 4.84, 36.46, .24, .84, "#a6947b"], [0, 4.56, s * 5.34, 35.87, 1.085, .19, "#8f8172"], [0, 5.15, s * 5.34, 35.95, .136, .31, wall]]);
  for (let x = -17.6; x <= 17.7; x += 4.4) {
   if (s < 0 || Math.abs(x) > .1) b.wall(x, 2.035, s * 4.41, .415, 4.09, .42, "#bbb6a7"), putAll(b.put, [[x, 6.19, s * 5.23, .43, 4.83, .53, pale], [x, 2.24, s * 4.41, .44, .091, .446, "#ae7246"], [x, .27, s * 4.41, .446, .36, .454, "#868480"]]);
   if (x < 17) {
    if (!room || x > -9) b.pane(x + 2.2, 6.15, s > 0 ? 3.474 : -4.865, 3.82, 1.89, .135, "#564e44"), b.put(x + 2.2, 6.15, s > 0 ? 3.56 : -4.95, .12, 1.94, .072, "#745949");
    b.put(x + 2.2, 3.71, s * 3.33, 4.4, .25, .37, porc);
   }
  }
 }
 for (let x = -17.6; x <= 17.7; x += 4.4) {
  b.put(x, 3.746, 0, .32, .52, 10.78, pale);
  if (x < 17.5) for (const z of [2.7, -1.12]) {
   b.put(x + 2.22, 3.925, z, 2.32, .07, .31, "#faf6e4"); b.put(x + 2.22, 3.631, z, .046, .46, .046, "#cdcabe"); b.cylinder(x + 2.22, 3.39, z, .23, .16, .23, "#d5d2ca");
   for (const r of [0, 2.0944, 4.1888]) b.put(x + 2.22 + Math.cos(r) * .42, 3.374, z - Math.sin(r) * .42, .88, .044, .13, "#c8c4b9", r, 0, .042);
  }
 }
 const menus = ["CONVENIENCE STORE", "CASUARINA CAF\xC9", "MASAKAN MALAYSIA", "CHICKEN RICE & NOODLES", "MIXED RICE", "", "", ""];
 for (let i = 0; i < 8; i++) {
  const x = (i - 3.5) * 4.4;
  b.wall(x, 1.727, -4.128, 4.362, 3.454, 1.116, wh);
  putAll(b.put, [[x, 1.886, -3.54, 4.084, 1.676, .078, "#adb7b0"], [x, 2.668, -3.499, 3.945, .045, .162, "#fffbe3"], [x, 3.025, -3.51, 4.377, .613, .178, wh]]);
  menus[i] && b.word(menus[i], x, 3.023, -3.412, 4.131, .463, wh, "#333536");
  for (const sd of S2) b.put(x + sd * 2.114, 1.503, -3.37, .177, 2.891, .528, wh);
  b.block(x, -3.22, 4.28, .5);
  if (i === 0) {
   for (let j = 0; j < 4; j++) {
    const u = x - 1.48 + j * .987; b.put(u, 1.371, -3.372, .933, 2.449, .285, "#46585b"); b.put(u, 2.536, -3.198, .875, .136, .073, "#fbf1b8");
    for (let k = 0; k < 4; k++) {
     const y = .45 + k * .48; b.put(u, y, -3.188, .931, .049, .167, "#d5cfb8");
     for (let m = 0; m < 4; m++) { const h = .227 + .112 * ((m + j + k) % 2); b.put(u + (m - 1.5) * .201, y + .025 + h / 2, -3.145, .165, h, .119, ["#c9984c", "#b35244", "#7a975b", "#5598a4", "#efd5af"][(m + j * 3 + k) % 5]); }
    }
   }
   b.put(x, 2.779, -3.314, 3.975, .049, .331, wh);
  } else if (i === 1) {
   b.put(x, 1.68, -3.312, 3.98, 3.122, .554, wh); b.put(x, 1.998, -3.007, 2.43, 1.381, .097, "#305e45");
   b.word("Casuarina Caf\xE9", x, 1.836, -2.946, 2.318, .476, "#305e45", "#f5d874");
   for (let j = 0; j < 4; j++) b.put(x, 2.098 + j * .121, -2.938, .78 - .147 * j, .086, .04, wh, 0, 0, .114);
  } else {
   putAll(b.put, [[x, .604, -3.356, 4.078, .943, .611, "#ebe5d9"], [x, 1.113, -3.309, 4.167, .078, .759, cash], [x, .796, -2.982, 3.924, .034, .126, "#9d998b"], [x - 1.853, 1.949, -3.191, .374, .701, .037, "#e1b945"]]);
   for (let j = 0; j < 3; j++) { const u = x - .962 + j * .904; b.put(u, 1.213, -3.285, .767, .118, .373, "#999f9c"); b.put(u, 1.27, -3.285, .709, .02, .307, "#a1a6a3"); lite || b.put(u, 1.293, -3.285, .584, .021, .202, ["#d4bc84", "#b97e56", "#789a5b"][(i + j) % 3]); }
   i % 2 || b.word("", x + .73, 2.01, -3.479, 1.416, .524, wh, "#354449", 0, "stall");
   for (let m = 0; m < 5; m++) b.put(x - 1.85, 2.156 - .101 * m, -3.168, .275, .016, .013, "#966044");
  }
 }
 for (const [i, x] of [-15.35, -12.52, -9.44, -6.15, -3.17, 3.17, 6.15, 9.44, 12.52, 15.35].entries()) for (const z of [-.87, 2.37]) {
  b.put(x, .886, z, .872, .07, 1.956, i < 3 ? "#df9e48" : i < 6 ? "#bc6470" : i < 8 ? "#d58547" : "#a95060"); b.put(x, .829, z, .826, .054, 1.818, "#423c35");
  for (const sg of S2) for (const of2 of [-.742, .742]) b.put(x + sg * .333, .471, z + of2, .046, .722, .046, cash);
  for (const sd of S2) for (const k of S2) {
   const xx = x + .736 * sd, zz = z + k * .461, bl = (i + k + sd) % 3 ? "#2c5586" : "#285f99";
   putAll(b.put, [[xx, .527, zz, .411, .06, .458, bl], [xx + sd * .188, .644, zz, .051, .244, .366, bl, 0, 0, -sd * .095], [xx + sd * .206, .804, zz, .056, .187, .446, bl, 0, 0, -sd * .142], [xx + sd * .219, .907, zz, .057, .043, .372, bl, 0, 0, -sd * .141]]);
   for (const kx of S2) for (const kz of S2) b.put(xx + kx * .157, .298, zz + kz * .157, .026, .41, .026, cash, 0, kz * .049, -kx * .088);
   if (!lite) for (let sl = -1; sl <= 1; sl++) b.put(xx + sd * .219, .621, zz + sl * .06, .007, .133, .015, "#203e64", 0, 0, -sd * .095);
  }
  b.block(x, z, 2.17, 2.01);
 }
 for (const x of [-12.52, 3.17, 6.15]) b.cylinder(x - .21, 1.028, 2.27, .106, .209, .106, "#e4decf"), b.cylinder(x - .21, 1.136, 2.27, .111, .013, .111, steel);
 b.word("CASUARINA   /   SC", 0, 4.528, 5.454, 7.86, .836, "#345e48", "#fff3c9");
}
function modelGallery(b, lite) {
 const pp = "#fffbef", bh = "#bf9960", gr = "#384349", iv = "#e6e0cf";
 b.slab(-9.2, 0, 14.06, 10.18, "#c9bfae", .109);
 for (const s of S2) {
  b.wall(-2.265, 1.762, s * 3.38, .18, 3.54, 3.64, iv); b.wall(-9.294, .674, s * 5.07, 14.121, 1.216, .177, "#9b9b9d"); b.put(-9.294, 3.219, s * 5.068, 14.12, .49, .202, iv);
  for (let j = 0; j <= 7; j++) {
   const u = -16.21 + j * 1.979; b.put(u, 2.168, s * 5.071, .096, 1.838, .224, gr);
   j < 7 && (b.put(u + .99, 2.626, s * 5.071, 1.97, .076, .179, gr), b.put(u + .99, 1.298, s * 5.071, 1.97, .086, .209, iv));
  }
 }
 b.wall(-16.279, 1.784, 0, .213, 3.58, 10.34, iv); b.wall(-15.512, .518, 0, .702, .818, 3.36, "#93846d");
 putAll(b.put, [[-2.265, 3.245, 0, .257, .556, 3.162, wall], [-15.512, .975, 0, .831, .08, 3.513, "#f3eee1"], [-9.329, 3.279, 0, .902, .09, .852, "#f6f3e7"], [-2.136, 2.824, 0, .089, .461, 2.3, gr], [-9.24, 3.452, 0, 13.77, .21, 10.05, iv]]);
 b.word("", -16.141, 1.85, 0, 3.738, 2.252, "#e9e7de", gr, PI / 2, "crit");
 b.word("SE004   GALLERY", -2.078, 2.836, 0, 2.206, .42, gr, pp, PI / 2);
 for (let j = -4; j <= 4; j++) {
  const z = j * .328, y = 1.066 + .079 * Math.cos(j * 1.13); b.put(-15.503, 1.069, z, .521, .078, .287, iv);
  for (const sd of S2) b.put(-15.491 + sd * .213, y + .169, z, .018, .369, .016, bh);
  b.put(-15.505, y + .371, z, .605, .026, .317, j % 2 ? bh : iv, 0, 0, .067 + .157 * Math.sin(j));
 }
 for (let x = -15.93; x < -2.47; x += 1.17) b.put(x, .117, 0, .012, .004, 9.878, "#aca89b");
 for (let z = -4.431; z < 4.898; z += 1.13) b.put(-9.212, .117, z, 13.807, .004, .011, "#aba397");
 for (const z of [-1.18, 1.18]) { b.put(-9.18, 3.267, z, 13.701, .047, .084, gr); for (let i = 0; i < 6; i++) b.cylinder(-3.87 - i * 2.14, 3.198, z, .123, .152, .123, rim), b.cylinder(-3.87 - i * 2.14, 3.113, z, .09, .029, .09, "#fff4d9"); }
 for (let j = -3; j <= 3; j++) b.put(-9.324 + j * .081, 3.218, 0, .041, .033, .638, rim);
 for (const x of [-4.35, -8.66, -12.854]) for (const z of [-3.55, 0, 3.55]) b.cylinder(x, 3.312, z, .28, .075, .28, "#fffce2"), b.cylinder(x, 3.351, z, .312, .095, .312, rim);
 for (const s of S2) for (const [i, x] of [-5.43, -9.34, -13.22].entries()) {
  const z = s * 1.742, k = s * 3.76; b.put(x, 1.421, z, 2.67, 1.91, .101, "#bcbcb4");
  for (const p of S2) {
   b.word("", x, 1.421, z + p * .058, 2.542, 1.736, "#eee9dc", gr, p > 0 ? 0 : PI, "crit");
   b.put(x + p * 1.334, 1.315, z, .068, 2.261, .138, rim); b.put(x + p * 1.334, .216, z, .113, .101, .749, rim);
   for (const f of [-.28, .28]) b.cylinder(x + p * 1.334, .154, z + f, .136, .092, .136, steel);
  }
  b.block(x, z, 2.75, .69); b.put(x, .878, k, 2.421, .077, 1.047, pp);
  for (const p of [-.96, .96]) for (const f of [-.435, .435]) b.beam([x + p, .144, k + f], [x + p, .834, k - f], .048, gr);
  b.block(x, k, 2.4, 1.05); b.put(x, .948, k, 1.48, .066, .73, i % 2 ? bh : iv);
  for (let j = 0; j < 5; j++) { const h = .12 + .094 * ((j + 2 * i) % 4), xx = x + (j - 2) * .247; b.put(xx, 1 + h * .5, k, .19, h, .26, iv); lite || b.put(xx, 1.04 + h, k, .235, .033, .299, bh); }
 }
}
function addEast(kit, a, map, zones, T) {
 const vert = !!(a.highRelief && a.support && T); let seFront;
 for (const [code, px, py, yaw, w, d, type] of EAST_LAYOUT) {
  const b = kit.local(px, py, yaw, 0, code === "SB"), st = type === "gallery" && vert && !!a.seStudios;
  if (type === "arc") { lectureArc(kit, zones, map); continue; }
  const mf = vert && (type === "cafe" || type === "gallery") ? withSlabSupport(b, a, type === "cafe" ? "east-sc-floor" : "east-se-breezeway-floor", yaw) : b;
  if (type === "cafe" && vert && a.scTutorial) casuarina(cafeLevel(mf, a), a.lite, true), scTutorial(T, b, a);
  else if (type === "cafe") casuarina(mf, a.lite);
  else if (code === "SA") faculty(vert ? kit.local(px, py, yaw, SA_LIFT) : b, a.lite, vert), vert && facultyLanding(b, a);
  else code === "SB" ? installSbShell(T, b, a) : commonWing(mf, w, d, { code, type }, a.lite, vert, st), vert && type === "gallery" && galleryLanding(b, a, st);
  ["SC", "SB", "SD"].includes(code) && roofSolar(b, code, w, code === "SC" ? 8.9 : 7.99);
  if (type === "gallery") {
   vert && (seFront = [b, (d + 1.05) / 2]); const lo = st ? studioGround(b, a) : b;
   modelGallery(vert ? withSlabSupport(lo, a, "east-se004-floor", yaw, 13) : lo, a.lite);
   makingWorkshop(vert ? withSlabSupport(lo, a, "east-se006-floor", yaw, 13) : lo);
   st && installStudioFloor(T, b, a);
   const cv = [[2.35, -4.84], [15.93, -4.84], [2.35, 4.84], [15.93, 4.84]].map((v) => b.point(...v)), xx = cv.map((p) => p[0]), zz = cv.map((p) => p[1]);
   zones.push({ id: "east-se006", displayName: "Model Making  \xB7  SE006", status: "photo-interior", bounds: [Math.min(...xx), Math.min(...zz), Math.max(...xx), Math.max(...zz)] });
  }
  const nm = { SA: "FAFB  \xB7  Block SA", SB: "CPSR  \xB7  Block SB", SC: "Casuarina Caf\xE9  \xB7  SC", SE: "Architecture Gallery  \xB7  SE004" }[code] || "Block " + code;
  const cn = code === "SB" ? SB_OUTLINE.map(([u, z]) => b.point(u, z)) : type === "gallery" ? [[-15.9, -4.8], [-2.35, 4.8], [-15.9, 4.8], [-2.35, -4.8]].map((v) => b.point(...v)) : [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, z]) => b.point(u * (w / 2 + .95), z > 0 && code === "SA" ? 11.41 : z * (d / 2 + 1.28)));
  const xx = cn.map((c) => c[0]), zz = cn.map((c) => c[1]);
  zones.push({ id: "east-" + code.toLowerCase(), status: code === "SE" || code === "SC" ? "photo-interior" : code === "SF" || code === "SA" ? "photo-exterior" : "map-only", displayName: nm, bounds: [Math.min(...xx), Math.min(...zz), Math.max(...xx), Math.max(...zz)] });
 }
 vert ? installEastWalks(T, kit, a, map, seFront) : installLinks(kit);
}
export { EAST_LAYOUT, addEast, eastLocation };
