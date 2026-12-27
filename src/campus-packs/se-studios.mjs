import { SE_YAW } from "./east-terraces.mjs";
import { PI, TAU, S2, mid, clamp255, makeGeo, makeTex, putAll } from "./pack-util.mjs";
const deck = 3.775, fin = deck + .003, high = 3.438, edge = 11.27, wall = 5.145, joint = 5.1585, corr = 3.054, div = 2.585, sDoor = 4.046, thr = .342;
const pale = "#e6e5df", cream = "#e5dfd5", dark = "#303b46", blkC = "#242933", iron = "#42464b", alum = "#b9c1c3", oak = "#c99d74", tray = "#a27455";
const caps = {
 lobby: { id: "east-se108-hall", displayName: "SE \xB7 Upper gallery (illustrative)", status: "map-only" },
 studio: { id: "east-se108", displayName: "SE108 \xB7 Architecture studio (2021)", status: "photo-interior" },
 materials: { id: "east-se108a", displayName: "SE108A \xB7 Materials room (2021)", status: "photo-interior" }
};
const seStudioCaption = (id) => id === "east-se108-hall" ? caps.lobby : id === "east-se108-left" || id === "east-se108-right" ? caps.studio : id === "east-se108a" ? caps.materials : null;
const seStudioSound = (id, s) => s && (seStudioCaption(id) ? { ...s, surface: "tile", roof: 1 } : id === "east-se-foot" || id?.startsWith("east-se-tread-") ? { ...s, surface: "concrete" } : id === "east-se-landing" ? { ...s, surface: "roofed-concrete", roof: .72 } : s);
function studioBase(b, w, d) {
 const end = (w + .28) / 2, bk = -(d + .36) / 2, pl = "#a6a8a8";
 for (const [a, z] of [[-end, -2.245], [3.491, end]]) b.put(mid(a, z), 3.64, 0, z - a, .27, d + .36, pl);
 b.put(mid(-2.245, 3.491), 3.64, mid(bk, joint), 5.736, .27, joint - bk, pl);
 for (const s of S2) b.put(s * mid(edge, w / 2), 5.84, 0, w / 2 - edge, 4.19, d, cream);
 b.put(0, 7.619, 0, 2 * edge, .632, d, cream);
}
function studioGround(b, a) {
 const ga = b.point(0, 0), block = (x, z, w, d, r = 0) => a.block(...b.point(x, z), w, d, SE_YAW + r, { minY: -.2, maxY: deck - .031, gradeAnchor: ga });
 return { ...b, block, wall: (x, y, z, w, h, d, c, r = 0) => { b.put(x, y, z, w, h, d, c, r); block(x, z, w, d, r); } };
}
function studioSurfaces(T, b, api, fl, yaw) {
 const cs = new Map(), col = (k) => cs.get(k) || cs.set(k, new T.Color(k)).get(k), an = b.point(0, 0), pts = [];
 const layer = (key, root, finish = "paint") => {
  const pos = [], inks = [], idx = [], uv = [], vt = [.73, .73, 1, 1];
  const quad = (a, d, e, f, ink, sh = 1) => {
   const at = pos.length / 3, c = col(ink);
   [a, d, e, f].forEach((p, i) => { const v = Array.isArray(sh) ? sh[i] : sh; pos.push(...p); inks.push(v * c.r, v * c.g, v * c.b); });
   idx.push(at, at + 1, at + 2, at, at + 2, at + 3); finish === "samples" && uv.push(0, 0, 1, 0, 1, 1, 0, 1);
  };
  const xy = (x, y, z, w, h, c, t = vt) => { const u = w / 2, v = h / 2; quad([x - u, y - v, z], [x + u, y - v, z], [x + u, y + v, z], [x - u, y + v, z], c, t); };
  const yz = (x, y, z, d, h, c, t = vt) => { const u = d / 2, v = h / 2; quad([x, y - v, z + u], [x, y - v, z - u], [x, y + v, z - u], [x, y + v, z + u], c, t); };
  const top = (x, y, z, w, d, c, t = 1) => { const u = w / 2, v = d / 2; quad([x - u, y, z + v], [x + u, y, z + v], [x + u, y, z - v], [x - u, y, z - v], c, t); };
  const box = (x, y, z, w, h, d, c, bs = false) => { top(x, y + h / 2, z, w, d, c); bs && top(x, y - h / 2, z, w, d, c, .71); for (const s of S2) xy(x, y, z + s * d / 2, w, h, c), yz(x + s * w / 2, y, z, d, h, c); };
  const post = (x, z, lo, hi, d, c) => { const y = mid(lo, hi), h = hi - lo; for (const s of S2) xy(x, y, z + s * d / 2, d, h, c), yz(x + s * d / 2, y, z, d, h, c); };
  pts.push(() => {
   if (!pos.length || !root) return;
   const g = makeGeo(T, { p: pos, c: inks, ...(uv.length ? { uv } : {}), idx, box: true });
   let map;
   if (finish === "samples") {
    const data = new Uint8Array(92160), sets = [["dae2dd", "e6c18b", "be3b37", "e1a34e", "8cb1b2", "d6d3a3", "f0caa0", "c25f53", "bcbbb1", "deced9"], ["c2a57f", "684434", "ad8768", "805d4a", "d7b586", "857167", "5a4634", "b18867", "dabd93", "a3725a"], ["f1ece0", "deb79f", "bdbaae", "9d997c", "a5a280", "b37f52", "a79b9b", "796b70", "675c65", "6c7a80"]].map((a) => a.map((h) => parseInt(h, 16)));
    for (let y = 0; y < 80; y++) for (let x = 0; x < 288; x++) {
     const bay = x / 96 | 0, c0 = x % 96 / 12 | 0, r0 = y / 10 | 0, j = (x + y * 288) * 4;
     const tr = x % 96 < 4 || x % 96 > 91 || y < 5 || y > 74, sm = x % 12 === 0 || y % 10 === 0, st = bay === 0 && y >= 65;
     const c = tr ? 2962234 : st ? x < 22 ? 12466472 : 9844006 : sm ? 4077361 : sets[bay][bay === 2 ? Math.floor((7 - r0) * 1.12 + .125 * c0) : (r0 * 7 + c0 * 3) % 10];
     const tn = tr || sm || st ? 1 : 1.026 - .013 * (y % 10) + (bay === 1 ? .086 * Math.sin(y * 2.7 + Math.sin(x * .5)) : 0);
     for (let k = 0; k < 3; k++) data[j + k] = clamp255((c >> 16 - 8 * k & 255) * tn); data[j + 3] = 255;
    }
    map = makeTex(T, data, 288, 80, { name: "Studio / selected finish chips", srgb: true, repeat: false });
   }
   const opts = { name: "SE / " + key, vertexColors: true, side: T.DoubleSide };
   const o = new T.Mesh(g, finish === "lamp" ? new T.MeshBasicMaterial(opts) : new T.MeshStandardMaterial({ ...opts, roughness: .73, metalness: .04, ...(map ? { map } : {}) }));
   o.name = "Campus / SE studios / " + key; o.userData.gradeAnchor = an; o.position.set(an[0], fl, an[1]); o.rotation.y = yaw;
   o.receiveShadow = finish !== "lamp"; o.castShadow = key === "envelope"; root.add(o);
  });
  return { quad, xy, yz, top, box, post };
 };
 return { shell: layer("envelope", api.scene), trim: layer("studio joinery", api.scene), display: layer("finish boards", api.scene, "samples"), lit: layer("occupied daylight", api.present, "lamp"), late: layer("weathered surfaces", api.after), finish: () => pts.forEach((f) => f()) };
}
function swivel(t, x, z, f, lite) {
 const at = f === 0 ? (u, h, v) => [x + v, h, z - u] : (u, h, v) => [x + f * u, h, z + v];
 const bd = (a, h, w, b, y, v, c) => t.quad(at(a, h, -w), at(a, h, w), at(b, y, v), at(b, y, -v), c);
 bd(.238, .421, .19, .197, .458, .217, blkC); bd(.197, .458, .217, -.179, .46, .224, iron); bd(-.179, .46, .224, -.2, .532, .216, blkC); bd(-.2, .532, .216, -.238, .855, .222, "#474e55"); bd(-.238, .855, .222, -.266, .901, .181, blkC);
 t.xy(x, .255, z, .057, .36, blkC); t.yz(x, .255, z, .063, .36, blkC);
 for (const s of S2) { const v = s * .218; t.quad(at(-.201, .533, v), at(-.175, .537, v), at(-.209, .86, v), at(-.239, .86, v), blkC); t.quad(at(-.106, .453, v), at(-.069, .457, v), at(.006, .677, v), at(-.039, .677, v), blkC); f === 0 ? t.top(x + v, .679, z, .047, .287, blkC) : t.top(x, .679, z + v, .287, .047, blkC); }
 for (let i = 0, n = lite ? 4 : 5; i < n; i++) {
  const a = i * TAU / n, u = Math.cos(a) * .263, v = Math.sin(a) * .263; t.quad(at(0, .09, 0), at(u, .033, v), at(u, .066, v), at(0, .131, 0), blkC);
  if (!lite) { const [px, , pz] = at(u, 0, v), a1 = -.072 * v, b1 = .072 * u; t.yz(px, .038, pz, .067, .069, blkC); t.xy(px, .037, pz, .047, .069, blkC); t.quad(at(a1, .125, b1), at(u + a1, .065, v + b1), at(u - a1, .065, v - b1), at(-a1, .125, -b1), iron); }
 }
}
function fitStudios({ trim: t, display: sw, lit, late }, block, h, lite) {
 const cr = "#e7e2d9";
 for (const sd of S2) {
  const x = sd * 7.016, z = -1.048; block(x, z, 3.092, 3.756); t.top(x, .004, z, 2.912, 3.683, "#a6a39c"); t.box(x, .758, z, 1.531, .058, 3.714, oak);
  for (const s of S2) { for (const v2 of [-1.732, 0, 1.732]) t.post(x + .664 * s, z + v2, 0, .733, .044, iron); t.yz(x + .747 * s, .691, z, 3.614, .084, iron); }
  for (let j = -1; j <= 1; j++) {
   const v2 = z + 1.221 * j; t.yz(x, .965, v2, 1.196, .356, blkC); t.top(x, 1.144, v2, .033, 1.196, iron);
   for (const s of S2) swivel(t, x + 1.22 * s, v2, -s, lite), t.top(x + s * .171, .789, v2 - .467, .052, .048, "#715d52");
   j < 1 && t.top(x, .788, v2 + .611, 1.52, .01, "#9d7655");
  }
  if (sd < 0) { putAll(t.box, [[x + .403, .816, z + .871, .644, .056, .911, "#914337"], [x + .476, .94, z + .965, .329, .192, .477, cr], [x + .287, .903, z + .749, .156, .118, .326, "#9e947c"], [x + .431, 1.049, z + .953, .479, .026, .54, "#ede5ce"]]); for (let j = -2; j <= 2; j++) t.xy(x + .675, .938, z + .938 + j * .104, .089, .204, cr); }
  else { t.top(x - .361, .789, z - .435, .564, 1.119, "#a6ab96"); for (let i = 0; i < 4; i++) t.top(x - .379, .791, z - .824 + i * .239, .404, .196, [tray, cr, "#7d8e97", "#c3b8a3"][i]); }
  const u = x - sd * .401, v = z + sd * 1.225; t.top(u, .788, v, .34, .482, "#eae7dc"); t.top(u, .791, v - .106, .191, .016, "#725e53");
  late.quad([u - .162, .792, v + .175], [u + .162, .792, v + .175], [u + .159, .876, v + .212], [u - .161, .873, v + .243], "#beaf91");
  const wx = 11.158 * sd, p = wx - sd * .145, wz = 1.931;
  putAll(t.yz, [[wx, 1.773, -.925, 3.814, 2.343, "#dedfdc"], [wx - sd * .026, 1.784, -.905, 3.323, 2.292, "#f2f0eb"], [wx - sd * .04, .643, -.905, 3.374, .043, blkC], [wx - sd * .04, 2.969, -.905, 3.443, .097, alum], [p + .02 * sd, 1.015, 1.14, .459, 1.19, oak], [p, 1.442, wz, .876, .044, cr]]);
  for (const dz of [-2.382, .572]) t.xy(wx + .011 * sd, 2.957, dz, .119, .083, iron);
  t.box(p, .055, wz, .149, .11, 1.014, tray); for (const v0 of [.901, 1.382]) t.box(p, .941, v0, .084, 1.88, .071, cr);
  t.top(p, 1.621, 1.141, .087, .54, tray); for (const s of S2) t.yz(p, .739, wz + s * .424, .045, 1.47, cr);
  for (let i = -2; i <= 2; i++) t.yz(p, .723, wz + i * .143, .017, 1.418, cr);
  for (let j = 0; j < 8; j++) { const a = j * PI / 8, b = (j + 1) * PI / 8, pt = (a2, r) => [p, 1.441 + Math.sin(a2) * r, wz + Math.cos(a2) * r]; t.quad(pt(a, .403), pt(a, .446), pt(b, .446), pt(b, .403), cr); j && t.quad(pt(a - .038, .058), pt(a - .036, .415), pt(a + .036, .415), pt(a + .038, .058), cr); }
  sd > 0 && lit.yz(wx - sd * .065, 1.785, -.905, 3.247, 1.777, "#a2b3b8");
  const bx = sd * 6.94, bz = -4.697, fr = bx + sd * 1.719, px = bx - sd * 1.813; block(bx, bz, 6.504, .73); t.box(bx, .752, bz, 6.503, .061, .723, oak);
  for (const u0 of [-3.139, 0, 3.139]) for (const v0 of [-.27, .27]) t.post(bx + u0, bz + v0, 0, .733, .053, iron);
  t.xy(bx, .622, bz - .34, 6.345, .208, "#8b725d"); t.xy(fr, 1.376, bz - .141, 1.758, 1.187, "#dcd7c7"); t.top(fr, .806, bz - .135, 1.886, .102, tray);
  for (const v0 of [-.618, .618]) t.yz(fr + v0, 1.351, bz - .24, .139, 1.067, tray);
  for (const u0 of [-2.576, -1.061, .486]) { const p0 = bx + sd * u0; t.xy(p0, 1.023, bz - .257, 1.365, .476, blkC); t.top(p0, 1.263, bz - .257, 1.365, .038, iron); swivel(t, p0, -4.257, 0, lite); block(p0, -4.257, .614, .571); }
  t.box(px, .816, bz + .071, 1.198, .062, .464, cr);
  for (let j = -2; j <= 2; j++) { const hh = .115 + .067 * ((j + 5) % 3); t.box(px + j * .202, .847 + hh / 2, bz + .044, .169, hh, .262, j % 2 ? tray : cr); lite || t.top(px + j * .202, .85 + hh, bz + .044, .192, .293, "#fcf3de"); }
 }
 block(0, 2.658, 4.47, .767); putAll(t.box, [[0, .439, 2.658, 4.421, .878, .665, oak], [0, 2.509, 2.696, 4.452, .061, .602, oak]]); t.xy(0, 1.688, 2.969, 4.435, 1.641, "#29272b");
 for (const x of [-2.174, -1.554, 1.554, 2.174]) t.yz(x, 1.676, 2.713, .566, 1.617, tray);
 sw.xy(0, 1.625, 2.509, 3.068, 1.341, "#ffffff", 1);
 for (const hh of [.417, .625, .841]) t.xy(0, hh, 2.319, 4.33, .014, "#796049");
 for (const x of [-1.429, -.733, 0, .733, 1.429]) t.xy(x, .215, 2.316, .013, .411, "#8b674a");
 for (const s of S2) for (let i = 0; i < 3; i++) { const x = s * 1.854, y = .983 + i * .441; t.top(x, y - .052, 2.676, .61, .57, oak); t.box(x, y + .087, 2.792, .436, .279, .306, [cr, "#b6a594", "#96775f"][i]); }
 block(0, -2.492, 2.804, 1.894);
 for (const z2 of [-2.982, -1.992]) for (const x of [-.928, 0, .928]) {
  t.top(x, .005, z2, .609, .752, "#a8a49e"); t.top(x, .438, z2, .467, .45, blkC); t.xy(x, .591, z2 + .212, .454, .303, blkC);
  t.quad([x - .227, .738, z2 + .212], [x + .227, .738, z2 + .212], [x + .153, .828, z2 + .278], [x - .153, .828, z2 + .278], iron);
  for (const s of S2) { const l = x + .207 * s; t.xy(l, .247, z2 + .16, .034, .414, blkC); t.xy(l, .226, z2 - .174, .031, .393, blkC); t.yz(l, .247, z2 + .16, .034, .414, iron); t.yz(l, .226, z2 - .174, .031, .393, iron); t.yz(l, .047, z2, .487, .084, blkC); }
  t.yz(x + .22, .545, z2 - .037, .073, .247, blkC); t.top(x + .094, .667, z2 - .168, .344, .25, iron);
 }
 for (const s of S2) { const lf = 2.538 * s; t.yz(lf, 1.152, 1.735, 1.012, 2.304, "#ede9de"); t.yz(lf - .008 * s, 1.138, 1.541, .136, 2.021, "#283940"); t.yz(lf - .012 * s, 1.138, 1.541, .094, 1.968, "#7893a8"); t.box(lf - .035 * s, 1.016, 1.322, .049, .051, .116, "#818890"); }
 putAll(t.xy, [[0, 1.669, -5.107, 3.876, 1.465, alum], [0, 1.669, -5.091, 3.81, 1.402, "#e5e5df"], [-1.02, 1.47, -5.082, 1.111, .012, "#62808a"], [-1.02, 1.89, -5.082, 1.111, .012, "#62808a"]]);
 t.top(0, .978, -5.064, 3.791, .119, alum); t.top(0, .991, -5.044, .168, .024, "#6f4134");
 for (const v of [-1.57, -.99, -.466]) t.xy(v, 1.68, -5.083, .013, .424, "#6d8588");
 for (const u of [.24, .51, .78, 1.05, 1.32]) { const hh = .23 + .18 * u; t.xy(u, 1.325 + hh / 2, -5.082, .121, hh, "#8ba2a8"); }
 for (const x of [-9.552, -4.361, 0, 4.361, 9.552]) {
  for (const z of [-3.124, 1.227]) { for (const v of [-.98, .98]) t.xy(x, h - .041, z + v, .027, .084, iron); t.top(x, h - .082, z, .091, 2.583, "#86898a"); lit.top(x, h - .088, z, .067, 2.541, "#f3f7ff"); }
  for (const u of [-.568, .568]) t.yz(x + u, h - .037, 4.11, .03, .078, iron); t.top(x, h - .074, 4.11, 1.539, .127, "#b7bab6"); lit.top(x, h - .08, 4.11, 1.504, .092, "#f5f0d9");
 }
 for (const x of [-6.94, 6.94]) { t.box(x, h - .335, -4.899, 2.011, .361, .472, "#d4d5d3", true); t.xy(x, h - .374, -4.654, 1.887, .156, iron); for (const k of [-1, 0, 1]) t.xy(x, h - .362 + k * .039, -4.647, 1.884, .014, alum); }
 for (let i = -3; i <= 3; i++) { const u = -8.252 + .11 * i, hh = .338 + .28 * Math.cos(i * .706) + .047 * i; late.xy(u, h - hh / 2, -5.139, .044 + .006 * i, hh, "#828575"); }
 lite || late.quad([-4.69, .004, 1.52], [-4.384, .004, 1.534], [-4.403, .008, 1.945], [-4.724, .006, 1.931], "#b4aa97");
}
function installStudioFloor(T, b, a) {
 const ga = b.point(0, 0), sup = (id, x0, x1, z0, z1) => { const [x, z] = b.point(mid(x0, x1), mid(z0, z1)); a.support({ id: "east-se108" + id, x, z, w: x1 - x0, d: z1 - z0, y: fin, yaw: SE_YAW, priority: 25, gradeAnchor: ga }); };
 sup("-hall", -edge, edge, corr, joint); sup("-left", -edge, -div, -wall, corr); sup("a", -div, div, -wall, corr); sup("-right", div, edge, -wall, corr);
 const blk = (x, z, w, d) => a.block(...b.point(x, z), w, d, SE_YAW, { minY: deck - .068, maxY: deck + high, gradeAnchor: ga }), m = studioSurfaces(T, b, a, fin, SE_YAW), { shell: q, trim: t } = m;
 for (const s of S2) {
  const z = wall * s; let st = -edge; const fill = (x, y) => q.xy(mid(x, y), 1.79, z, y - x, 3.58, cream);
  for (const x of Array.from({ length: 6 }, (_, j) => Math.sign(j - 2.5) * (4.3 + 2.64 * (Math.abs(j - 2.5) - .5)))) {
   s > 0 && x > 0 && st < 0 ? (fill(st, -1.853), fill(2.252, x - .85), q.xy(.2, 3.095, z, 4.121, .97, cream)) : fill(st, x - .85);
   st = x + .85; q.xy(x, .3125, z, 1.7, .625, cream); q.xy(x, 2.865, z, 1.7, 1.43, cream); q.top(x, .625, z + s * .046, 1.83, .356, "#a5a7a8");
   t.xy(x, 1.3875, z, .054, 1.525, dark); t.xy(x, 1.811, z, 1.7, .047, dark);
   for (const p of S2) t.xy(x + p * .832, 1.3875, z, .042, 1.525, dark), t.yz(x + p * .786, 1.97, z + s * .299, .045, .794, "#5a6268");
   for (let i = 0, n = a.lite ? 3 : s > 0 ? 6 : 4; i < n; i++) { const y = 2.331 - .637 * i / n, o = z + s * (.237 + i * .014); q.quad([x - .91, y - .044, o + s * .2], [x + .91, y - .044, o + s * .2], [x + .91, y, o], [x - .91, y, o], "#b9bdbf", [.87, .87, 1, 1]); }
  }
  fill(st, edge);
 }
 for (const [a0, c] of [[-1.85, -.75], [1.15, 2.25]]) b.pane(mid(a0, c), 5.06, 5.161, c - a0, 2.582, .069, "#2f434b"); b.pane(.2, 6.197, 5.161, 1.9, .343, .065, "#3f5964");
 for (const x of [-1.85, -.75, 1.15, 2.25]) b.put(x, 5.039, 5.185, .062, 2.59, .17, dark); b.put(.2, 6.013, 5.185, 1.89, .064, .155, dark);
 q.top(0, 0, mid(-wall, joint), 2 * edge, wall + joint, "#c6c5bb"); q.top(0, high, 0, 2 * edge, wall * 2, "#252830");
 for (let i = -9; i <= 9; i++) t.top(i * 1.194, .0017, 0, .012, wall * 2, "#b1b1a8");
 for (let i = -4; i <= 4; i++) t.top(0, .001, 1.167 * i, 2 * edge, .012, "#b3b2a5");
 t.xy(0, .054, -wall + .007, edge * 2, .099, "#64666a"); for (const [x, v] of [[-edge, -.75], [1.15, edge]]) t.xy(mid(x, v), .054, wall - .007, v - x, .099, "#64666a");
 const cross = (a0, d) => { q.xy(mid(a0, d), high / 2, corr, d - a0, high, "#d1d1cb"); blk(mid(a0, d), corr, d - a0, .104); };
 cross(-sDoor + .842, sDoor - .842);
 for (const s of S2) {
  const out = s * edge, spl = s * div, en = s * sDoor;
  b.word("", s * 7.165, fin + 1.582, corr + .024, 2.138, 1.375, pale, dark, 0, "crit"); b.word("", s * 8.659, fin + 1.376, -4.822, 1.655, 1.063, pale, dark, 0, "crit");
  blk(out, 0, .153, 2 * wall); t.yz(out - s * .079, high / 2, mid(-wall, corr), wall + corr, high, "#323540");
  cross(Math.min(out, en + s * .842), Math.max(out, en + s * .842)); q.xy(en, mid(2.36, high), corr, 1.684, high - 2.36, "#d1d1cb");
  for (const k of S2) t.yz(en + k * .84, 1.18, corr, .148, 2.36, dark); t.top(en, 2.36, corr, 1.68, .151, dark);
  b.word("SE108   /   STUDIO", en, fin + 2.608, corr + .04, 1.818, .354, "#263238", "#f4f2eb");
  for (const [a0, d] of [[-wall, thr - .842], [thr + .842, corr]]) q.yz(spl, high / 2, mid(a0, d), d - a0, high, "#c3c3bb"), blk(spl, mid(a0, d), .123, d - a0);
  q.yz(spl, mid(2.345, high), thr, 1.684, high - 2.345, "#c3c3bb");
  for (const k of S2) { t.xy(spl, 1.1725, thr + k * .841, .162, 2.345, "#e6e4dc"); for (const v of [-.989, -1.413]) t.yz(spl + k * .012, 1.17, v, .238, 2.184, dark), t.yz(spl + k * .015, 1.17, v, .182, 2.113, "#506b86"); }
  t.top(spl, 2.345, thr, .162, 1.682, "#e6e4dc"); b.word("SE108A   /   MATERIALS", spl + s * .02, fin + 2.56, thr, 1.912, .35, "#434648", "#fff6de", s * PI / 2);
 }
 blk(0, -wall, 2 * edge, .125); for (const [a0, d] of [[-edge, -.75], [1.15, edge]]) blk(mid(a0, d), wall, d - a0, .133);
 b.word("", 0, fin + 2.92, 2.949, 1.294, .782, pale, dark, PI, "crit");
 b.word("INTERIOR  ARCHITECTURE", 0, fin + 1.736, corr + .026, 3.316, .459, "#303940", "#f8f1df");
 b.word("SE108  +  SE108A    /    2021 STUDY", 0, fin + 1.321, corr + .026, 3.015, .282, "#dbdad2", "#34424b");
 fitStudios(m, blk, high, a.lite); m.finish();
}
export { installStudioFloor, seStudioCaption, seStudioSound, studioBase, studioGround };
