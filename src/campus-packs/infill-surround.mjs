import { solarBay, solarEave } from "../solar-bay.mjs";
import { northWingPlan } from "../north-wing-plan.mjs";
import { campusProfile } from "../campus-height.mjs";
import { sportKit } from "../sports-kit.mjs";
import { materialPrng } from "../campus-materials.mjs";
import { installVtarFrontage } from "./vtar-frontage.mjs";
import { PI, S2, mid } from "./pack-util.mjs";
const concrete = "#cfc8bd", white = "#e2e0d9", navy = "#334951", zinc = "#788889", clay = "#935947", nearRoof = "#724b42", ivory = "#e3d8bf";
const HOUSING = [[1342.5, 241], [1621.3, 238], ...[295.05, 352.05].flatMap((z) => [1342.5, 1420.5, 1533.05, 1621.3].map((x) => [x, z]))];
const DK_LAYOUT = [
 ["DK W", 645, 322.9, 0, 9.64, 9.16], ["DK X", 700, 322.9, 0, 9.64, 9.16], ["DK Z", 645, 369.05, PI, 9.6, 8.35], ["DK Y", 700, 369.05, PI, 9.6, 8.35],
 ["DK C", 648.4, 250.6, 0, 13.1, 10.14], ["DK D", 696.4, 250.6, 0, 13.1, 10.14], ["DK E", 1021.1, 466.4, 0, 14.25, 11.71],
 ["DK ABA / ABB", 1150.2, 748, .376, 20.9, 10.1], ["DK ABC / ABD", 1219, 690.5, .814, 20.6, 10.2], ["DK ABE / ABF", 1275.3, 616.9, 1.197, 20.65, 10.16]
];
const BLOCK_LAYOUT = [
 ["BLOCK K", 123.6, 508.7, 0, 23.16, 6.63, 2, "plain"], ["", 118.9, 482.8, PI / 2, 10.22, 6.32, 2, "plain"], ["BLOCK PA", 254.4, 357.2, PI / 2, 29.1, 7.24, 3, "clay"],
 ["", 297.9, 357.2, -PI / 2, 29.1, 7.24, 3, "clay"], ["BLOCK Q", 462.9, 262.7, 0, 34.8, 7.2, 3, "clay"], ["", 462.9, 306.6, PI, 34.8, 7.2, 3, "clay"],
 ["BLOCK R", 570.5, 262.7, 0, 27.33, 7.2, 3, "clay"], ["", 570.5, 306.6, PI, 27.33, 7.2, 3, "clay"], ["BLOCK S", 841.4, 407.5, 0, 15.51, 8.45, 2, "plain"],
 ["BLOCK W", 980.9, 466.5, 0, 10.68, 7.53, 2, "clay"], ["BLOCK X", 1028, 412.25, -PI / 2, 19.46, 10.5, 2, "clay"], ["BLOCK Y", 1034.4, 363, 0, 14.86, 5.94, 2, "clay"],
 ["", 1070.2, 363, PI / 2, 10.66, 8.02, 2, "plain"], ["BLOCK Z", 1097, 298.3, PI, 11.54, 5.64, 2, "fern-front"], ["", 1020.3, 338.5, PI, 6.02, 5.12, 1, "fern-return"],
 ["TASKA   /   TADIKA CECE", 1131, 843, PI, 32.4, 6.28, 1, "garden"], ["", 1131, 885, 0, 32.4, 6.28, 1, "garden"], ["", 1099.2, 864.2, PI / 2, 7.68, 10.61, 1, "garden"]
];
const nWings = new Set([462.9, 570.5, 980.9, 1028, 1034.4, 1070.2, 841.4, 123.6, 118.9, 254.4, 297.9, 1131]);
const nHalls = new Set([1021.1, 648.4, 696.4, 645, 700, 1150.2, 1219, 1275.3]);
const zone = (zs, id, name, p, w, d, status = "map-only") => zs.push({ id: "surround-" + id, displayName: name, status, bounds: [p[0] - w / 2, p[1] - d / 2, p[0] + w / 2, p[1] + d / 2] });
const infillSolar = (b) => (x, y, z, w, h, d, t, p) => b.put(x, y, z, w, h, d, t, 0, p);
function drawRim(T, a, base, th, w, d, W, D, color, top, height, label) {
 const cy = top - .052, [cx, cz] = base.point(0, 0), deck = a.box(cx, cy, cz, W, .104, D, a.mat("Infill slab", color), th);
 if (!deck?.isMesh) return;
 const g = new T.BoxGeometry(), pos = [], uv = [], idx = [];
 const corner = ([x, z, y], o) => { pos.push(x / W, (y + o - cy) / .104, z / D); uv.push((x + W / 2) / W, (z + D / 2) / D); };
 const ix = w / 2 - .046, iz = d / 2 - .046, cn = [[-1, 1], [1, 1], [1, -1], [-1, -1]];
 for (let e = 0; e < 4; e++) {
  const [x, z] = cn[e], [X, Z] = cn[(e + 1) % 4], len = e % 2 ? D : W, n = Math.ceil(len / .39), rings = [];
  for (let i = 0; i <= n; i++) { const u = x + (X - x) * i / n, v = z + (Z - z) * i / n; rings.push([[u * W / 2, v * D / 2, height(u * W / 2, v * D / 2)], [u * ix, v * iz, height(u * ix, v * iz)]]); }
  const flat = (i, j) => {
   if (len * (j - i) / n > 3.1) return false;
   const A = rings[i], B = rings[j], tw = Math.abs(A[0][2] - A[1][2] - B[0][2] + B[1][2]) * .25;
   for (let k = i + 1; k < j; k++) for (let s = 0; s < 2; s++) if (Math.abs(A[s][2] + (B[s][2] - A[s][2]) * (k - i) / (j - i) - rings[k][s][2]) + tw > .0035) return false;
   return true;
  };
  for (let i = 0; ; ) {
   const [o, inn] = rings[i], p = pos.length / 3;
   corner(o, .037); corner(inn, .037); corner(o, -.142); corner(o, .037);
   i && idx.push(p - 4, p, p + 1, p - 4, p + 1, p - 3, p - 2, p + 2, p + 3, p - 2, p + 3, p - 1);
   if (i === n) break;
   let nx = i + 1; while (nx < n && flat(i, nx + 1)) nx++; i = nx;
  }
 }
 g.clearGroups(); g.setIndex(idx); g.deleteAttribute("normal");
 g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
 g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
 deck.geometry = g; deck.name = "North plinth / " + label; deck.userData.leaveUnchanged = true;
}
function onNorthApron(T, a, kit, row, isHall = false) {
 const [label, x, z, th, w, d] = row;
 if (!(isHall ? nHalls : nWings).has(x)) return kit.local(x, z, th);
 if (!a.highRelief || !T) return { ...kit.local(x, z, th), compactAc: true };
 const norm = kit.local(x, z, th), ht = (s, t) => campusProfile(...norm.point(s, t));
 const W = w + (isHall ? .69 : .53), D = d + (isHall ? .64 : .84);
 let lo = Infinity, hi = -Infinity;
 const rd = (s, t) => { const y = ht(s, t); lo = Math.min(lo, y); hi = Math.max(hi, y); };
 for (const sg of S2) {
  for (let i = 0, nx = Math.ceil(W / .5); i <= nx; i++) rd(W * (i / nx - .5), sg * (d * .5 + .54));
  for (let i = 0, nz = Math.ceil(D / .5); i <= nz; i++) rd(sg * W * .5, D * (i / nz - .5));
 }
 const dm = hi - .125, rg = kit.local(x, z, th, dm - ht(0, 0), true), dp = Math.max(.34, dm - lo + .28), y = -dp / 2;
 rg.put(0, y, 0, w + .031, dp + .06, d + .031, "#8f8777"); rg.put(0, .038, 0, w + .19, .15, d + .19, "#bebbb0");
 for (let i = 1, rows = Math.floor((dp - .24) / 1.05); i <= rows; i++) rg.put(0, -1.05 * i, 0, w + .083, .046, d + .083, "#686a61");
 const pan = (sp, fc, sw) => { for (let j = 0, n = Math.ceil(sp / 4.5); j <= n; j++) for (const sg of S2) { const s = (sp - .19) * (j / n - .5), v = (fc / 2 + .053) * sg, px = sw ? v : s, pz = sw ? s : v; dm - ht(px, pz) > .65 && rg.put(px, y, pz, .113, dp, .113, "#aaa391"); } };
 pan(w, d, false); pan(d, w, true);
 rg.closePane = (u, v, r2) => r2 === 0 && dm - ht(u, v) < 1;
 isHall && (rg.highSill = (u) => dm - ht(u, d / 2 + .32) > .27);
 rg.slab = (s, t, W2, D2, c, h) => drawRim(T, a, norm, th, w, d, W2, D2, c, h, ht, label || "return");
 return rg.compactAc = true, rg;
}
function onPinnedApron(T, a, kit, row) {
 const [label, px, pz, yaw, w, d] = row, b = kit.local(px, pz, yaw, 0, true);
 if (!a.highRelief || !T) return b;
 const ht = (u, v) => campusProfile(...b.point(u, v)), dm = ht(0, 0);
 let lo = dm;
 for (const sg of S2) for (const ax of [0, 1]) { const l = ax ? d : w, n = Math.ceil(l / .45); for (let i = 0; i <= n; i++) { const al = l * (i / n - .5); lo = Math.min(lo, ax ? ht(sg * w / 2, al) : ht(al, sg * d / 2)); } }
 if (dm - lo < .045) return b;
 const dp = dm - lo + .24; b.put(0, -dp / 2, 0, w + .031, dp + .06, d + .031, "#918b7f");
 b.slab = (u, v, W, D, c, tp) => drawRim(T, a, b, yaw, w, d, W, D, c, tp, ht, label);
 return b;
}
function fernGrade(T, a, b) {
 const fl = (u, v) => campusProfile(...b.point(u, v)), [x, z] = b.point(0, 0), mesh = a.box(x, .037, z, 18.55, .104, 5.76, a.mat("Infill slab", "#8b9181"), .771);
 if (!mesh?.isMesh) return false;
 const g = new T.BoxGeometry(), pos = [], uv = [], rgb = [], idx = [], tc = new T.Color();
 const sp = (lo, hi, n = 1) => Array.from({ length: n + 1 }, (_, i) => lo + (hi - lo) * i / n);
 const prism = (xs, z0, z1, bot, tp, hex, nz = 1) => {
  const nx = xs.length - 1, bx = nx === 1 && nz === 1 ? g : new T.BoxGeometry(1, 1, 1, nx, 1, nz), p = bx.attributes.position, t = bx.attributes.uv, st = pos.length / 3;
  tc.set(hex);
  for (let i = 0; i < p.count; i++) {
   const u = xs[Math.round((p.getX(i) + .5) * nx)], v = z0 + (p.getZ(i) + .5) * (z1 - z0), y = (p.getY(i) > 0 ? tp : bot)(u, v);
   pos.push(u / 18.55, (y - .037) / .104, v / 5.76); uv.push(t.getX(i), t.getY(i)); rgb.push(tc.r, tc.g, tc.b);
  }
  for (const i of bx.index.array) idx.push(st + i);
 };
 const lv = (l) => (u, v) => fl(u, v) + l;
 prism(sp(-9.275, 9.275, 36), -2.88, 2.88, lv(-.117), lv(.035), "#8b9181", 10);
 const posts = Array.from({ length: 7 }, (_, i) => (i - 3) * 2.95), sts = [-9.475, ...posts, 9.475], rdg = sts.map((u) => fl(u, 0) + 3.59);
 const can = (u, v) => { let i = 1; while (i < sts.length - 1 && u > sts[i]) i++; return rdg[i - 1] + (rdg[i] - rdg[i - 1]) * (u - sts[i - 1]) / (sts[i] - sts[i - 1]) - .18 * Math.abs(v); };
 const bl = (h) => (u, v) => can(u, v) - h;
 for (const sd of S2) {
  const md = 1.74 * sd, ev = 2.33 * sd, L = Math.min(0, 2.77 * sd), R = Math.max(0, 2.77 * sd);
  prism(sp(-9.35, 9.35, 31), md - .455, md + .455, lv(-.075), lv(.805), "#7b6758", 2);
  prism(sts, L, R, bl(.088), bl(0), "#627976");
  for (const u of posts) prism([u - .041, u + .041], ev - .041, ev + .041, lv(-.018), bl(.166), "#334951"), prism([u - .042, u + .042], L, R, bl(.223), bl(.069), "#788889");
 }
 const bd = can(0, 2.77) - .323;
 prism([-1.72, 1.72], 2.645, 2.787, () => bd - .274, () => bd + .274, "#334951");
 b.word("FERNHOUSE  /  WALK", 0, bd - fl(0, 2.792), 2.792, 3.34, .487);
 g.clearGroups(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
 g.setAttribute("color", new T.Float32BufferAttribute(rgb, 3)); g.deleteAttribute("normal"); g.setIndex(idx);
 g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
 mesh.geometry = g; mesh.name = "Fern House \xB7 fitted walk and shelter";
 mesh.material = mesh.material.clone(); mesh.material.color.setHex(16777215); mesh.material.vertexColors = true;
 return mesh.castShadow = true, mesh.userData.leaveUnchanged = true, true;
}
function installFernExterior(T, a, b, { width: w, depth: d, tall }) {
 const fW = 14795170, fL = 15984845, fF = 4602934, fD = 16380900, fS = 7370872, fB = 9339766, fG = 3500363, fR = 12283988, fC = 9654851;
 const [x, z] = b.point(0, 0), k = sportKit(T, a.scene, tall ? "Fernhouse \xB7 Block Z" : "Fernhouse \xB7 lower return"), { box, beam } = k;
 k.root.position.set(x, 0, z); k.root.rotation.y = PI; k.root.userData.gradeAnchor = [x, z];
 const W = w + .53, D = d + .84, dk = a.box(x, .025, z, W, .104, D, a.mat("Infill slab", "#aaa49b"), PI);
 if (dk?.isMesh) {
  dk.name = "Fernhouse \xB7 graded apron";
  const g = new T.BoxGeometry(1, 1, 1, Math.ceil(W * 2.5), 1, Math.ceil(D * 2.5)), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) + (campusProfile(...b.point(p.getX(i) * W, p.getZ(i) * D)) + .037 - .077) / .104);
  g.computeVertexNormals(); g.computeBoundingSphere(); g.computeBoundingBox(); dk.geometry = g; dk.userData.leaveUnchanged = true;
 }
 b.block(0, 0, w, d);
 const ref = campusProfile(x, z); let lo = 0, hi = 0;
 for (let i = -6; i <= 6; i++) for (let j = -4; j <= 4; j++) { const y = campusProfile(...b.point(w * i / 12, d * j / 8)) - ref; lo = Math.min(lo, y); hi = Math.max(hi, y); }
 const bs = lo - .213, dm = hi - .38, rf = dm + (tall ? 6.31 : 3.42), rng = materialPrng(194477);
 const brk = k.map("sienna spandrels", (g, wd, hg) => {
  g.fillStyle = "#dabba0"; g.fillRect(0, 0, wd, hg); const cw = wd / 10, cd = hg / 12;
  for (let j = 0; j < 12; j++) for (let i = -1; i < 10; i++) {
   const u = i * cw + j % 2 * cw / 2, v = rng();
   g.fillStyle = `rgb(${[161 + v * 44, 91 + v * 33, 72 + v * 24].map(Math.round)})`; g.fillRect(u + .53, j * cd + .41, cw - .91, cd - .69);
   g.fillStyle = "#fff2d530"; g.fillRect(u + .58, j * cd + .57, cw - .98, .92);
  }
  for (let n = 0; n < 2304; n++) g.fillStyle = n % 2 ? "#45241413" : "#eeecd01d", g.fillRect(wd * rng(), hg * rng(), .6 + rng(), 1);
 }, a.lite ? 126 : 232, a.lite ? 94 : 164);
 const shd = k.map("opaque curtained glass", (g, wd, hg) => {
  for (let u = 0; u < wd; ) {
   const st = 4 + rng() * 10, v = rng() * 15, gr = g.createLinearGradient(u, 0, u + st, 0);
   for (const [t, l] of [[0, 133], [.18, 169], [.52, 211], [.73, 192], [1, 125]]) { const b0 = Math.floor(l + v); gr.addColorStop(t, `rgb(${b0 - 4},${b0},${b0 + 3})`); }
   g.fillStyle = gr; g.fillRect(u, 0, st + 1, hg); u += st;
  }
  const sky = g.createLinearGradient(0, 0, wd * .27, hg); sky.addColorStop(0, "#dde9edbc"); sky.addColorStop(.48, "#a8b7af35"); sky.addColorStop(1, "#2437309b");
  g.fillStyle = sky; g.fillRect(0, 0, wd, hg);
 }, 144, 96, { roughness: .47, metalness: .08, emissive: 1054739, emissiveIntensity: .47 });
 const tls = k.map("clay roof ridges", (g, wd, hg) => {
  const st = wd / 24;
  for (let i = 0; i < 24; i++) {
   const u = i * st, gr = g.createLinearGradient(u, 0, u + st, 0);
   for (const [t, c] of [[0, "#60352d"], [.22, "#7d4536"], [.47, "#ab6951"], [.71, "#9a5a4c"], [1, "#572f28"]]) gr.addColorStop(t, c);
   g.fillStyle = gr; g.fillRect(u, 0, st + 1, hg);
  }
  for (let j = 0; j < 9; j++) g.fillStyle = "#48262270", g.fillRect(0, j * hg / 9, wd, 1.1);
 }, 192, 96);
 for (const m of [brk, shd, tls]) m.userData.sportShadow = true;
 const wh = typeof document > "u" ? fR : 16777215, lift = (h, z0, w0, d0, t) => box(0, (h + bs) * .5, z0, w0, h - bs, d0, t);
 lift(dm - .13, 0, w + .074, d + .08, fB); lift(dm + 2.99, 0, w + .011, d + .012, fW); tall && box(0, dm + 4.612, 0, w, 3.25, d, fL);
 const spn = tall ? 3.409 : 0, lft = -w / 2 + spn / 2, cap = rf + 1.373;
 if (tall) {
  box(lft, (cap + bs) * .5, 0, spn, cap - bs, d + .106, fW); box(lft, cap + .064, 0, spn + .439, .2, d + .496, fD); box(lft, cap - .124, 0, spn + .354, .134, d + .387, fW);
  const y = cap + 1.138, z0 = d / 2 - .67;
  for (let j = -2; j <= 2; j++) box(lft + j * .719, y, z0 - .068, .033, 1.91, .051, fS);
  for (const dy of [-.835, -.148, .834]) box(lft, y + dy, z0 - .062, 2.9, .029, .044, fS);
  for (const j of S2) beam([lft + 1.328 * j, cap + .328, z0 - 1.05], [lft + 1.328 * j, cap + 1.859, z0 - .066], .042, fS);
  const spine = (t) => [lft - .91 + 1.84 * t, y + .35 + .25 * Math.sin(PI * t) - .28 * t, z0];
  for (let i = 0; i < 16; i++) {
   const t = i / 16, st = spine(t), ln = .04 + .21 * Math.sin(PI * (t + .03)) ** .67; beam(st, spine((i + 1) / 16), .028, fG);
   for (const sd of S2) { const md = [st[0] + .055, st[1] + sd * ln * .62, z0 + .008]; beam(st, md, .044, fG); beam(md, [st[0] + .14, st[1] + sd * ln, z0 + .009], .027, fG); }
  }
  const m = k.map("roofline type", (g, wd, hg) => {
   g.textAlign = "center"; g.textBaseline = "middle"; g.font = "italic 100px Georgia, 'Times New Roman', serif";
   g.lineJoin = "round"; g.lineWidth = 3.4; g.strokeStyle = "#d7d5b0"; g.strokeText("FERNHOUSE", wd / 2, hg * .52, wd * .965);
   g.fillStyle = "#2b5438"; g.fillText("FERNHOUSE", wd / 2, hg * .52, wd * .965);
  }, 718, 136, { side: T.FrontSide, transparent: false, alphaTest: .49, roughness: .71, emissive: 1060121, emissiveIntensity: .29 });
  typeof document > "u" && (m.visible = false);
  k.quad([lft - 1.388, y - .721, z0], [lft + 1.388, y - .721, z0], [lft + 1.388, y - .126, z0], [lft - 1.388, y - .126, z0], 16777215, m);
 }
 const win = (x2, y, z2, ag, wd, h, c) => {
  const C = Math.cos(ag), S = Math.sin(ag), pn = (dx, dy, dz, W0, H0, D0, cl, m) => box(x2 + dx * C + dz * S, y + dy, z2 + dz * C - dx * S, W0, H0, D0, cl, ag, 0, 0, m);
  pn(0, 0, .036, wd, h, .072, fF); pn(0, 0, .077, wd - .095, h - .095, .033, c, shd); pn(0, h * .279, .114, wd - .07, .052, .052, fF);
  for (let j = -1; j <= 1; j++) pn(j * wd * .242, 0, .113, .04, h - .046, .034, fF);
  pn(0, -h * .5 - .027, .065, wd + .076, .06, .188, fW);
  if (!a.lite) { pn(0, h * .5 + .054, .074, wd + .123, .078, .172, fL); for (const s of S2) pn(s * (wd * .5 + .036), 0, .055, .075, h + .116, .123, fW); }
 };
 for (const sd of S2) {
  const ag = sd > 0 ? 0 : PI, z0 = d / 2 * sd;
  if (tall) {
   box(lft, rf + .591, z0 + .07 * sd, spn - .327, 1.082, .063, wh, 0, 0, 0, brk); box(lft, rf + .591, z0 + .111 * sd, .083, 1.174, .084, fW);
   for (const y of [dm + 1.61, dm + 4.67]) {
    if (sd > 0) {
     const W0 = spn - .317, H0 = 2.205, pr = .196, lW = (W0 - pr) / 2, cy = y > dm + 3 ? 0xd9d1b8 : 0xc1bab0;
     for (const s2 of S2) { const px = lft + s2 * (lW + pr) / 2; box(px, y, z0 + .069, lW, H0, .086, 0x8e7960); box(px, y, z0 + .121, lW - .138, H0 - .138, .03, cy, 0, 0, 0, shd); box(px, y, z0 + .151, .042, H0 - .08, .035, 0xa79370); box(px, y + H0 * .26, z0 + .152, lW - .054, .058, .035, 0x9b896c); }
     box(lft, y, z0 + .136, pr, H0 + .083, .133, 0xe4dac2); box(lft, y + H0 / 2 + .041, z0 + .114, W0 + .093, .075, .224, 0xefe4cd); box(lft, y - H0 / 2 - .039, z0 + .115, W0 + .102, .075, .244, 0xd5c8ac);
    } else win(lft, y, z0 + .061 * sd, ag, spn - .311, 2.241, 7967129);
   }
   box(lft, dm + 3.128, z0 + .086 * sd, spn + .04, .164, .118, fW);
  }
  const cnt = tall ? 4 : 3, un = (w - spn - .215) / cnt;
  for (let i = 0; i < cnt; i++) {
   const x2 = -w / 2 + spn + .107 + (i + .5) * un;
   for (let j = 0; j < (tall ? 2 : 1); j++) { const y = dm + 1.767 + 3.01 * j; win(x2, y, z0, ag, un - .272, 1.527, [13809843, 11120569, 9746596, 12104642][(i + 3 * j) % 4]); box(x2, y - 1.114, z0 + .036 * sd, un - .242, .6, .075, wh, 0, 0, 0, brk); }
   i && box(x2 - un / 2, (rf + bs) * .5, z0 + .051 * sd, .122, rf - bs, .148, fL);
  }
  box(spn * .5, rf - .06, z0 + .163 * sd, w - spn + .251, .232, .479, fD);
  for (const xx of [-w / 2 + .048, w / 2 - .048]) box(xx, (rf + bs) * .5, z0 + .09 * sd, .115, rf - bs, .121, fW);
 }
 for (const sd of S2) {
  const sX = (w / 2 + .009) * sd;
  for (const y of tall ? [dm + 1.63, dm + 4.689] : [dm + 1.63]) for (const zz of [-1.315, 1.315]) win(sX, y, zz, sd * PI / 2, 1.976, 1.652, 9940667);
  tall && sd < 0 && box(sX - .042, rf + .587, 0, .084, 1.082, d - .42, wh, 0, 0, 0, brk);
 }
 const pt = .227, sR = d / 2 + .36;
 for (const sd of S2) { box(spn * .5, rf + Math.tan(pt) * sR * .5, sR * .5 * sd, w - spn + .379, .133, sR / Math.cos(pt), typeof document > "u" ? fC : 16777215, 0, 0, sd * pt, tls); box(spn * .5, rf - .014, sd * sR, w - spn + .469, .172, .124, fD); }
 box(spn * .5, rf + Math.tan(pt) * sR + .041, 0, w - spn + .43, .131, .18, fC);
 tall && k.sign(w / 2 + .118, dm + 3.247, 0, 2.204, .51, PI / 2, "BLOCK Z", "", { bare: true, bg: "#3c5b52", ink: "#faf3d5" });
 return k.end(), { root: k.root, low: lo, high: hi, datum: dm };
}
function teachingWing(b, text, w, d, layers, style, lite) {
 const fin = style === "clay" ? clay : style === "garden" ? "#dbc293" : "#c0c2b6", h = 3.31 * layers;
 b.slab(0, 0, w + .53, d + .84, "#aaa49b", .077); b.wall(0, h * .5, 0, w, h, d, fin); b.put(0, h + .12, 0, w + .87, .28, d + .89, concrete);
 style !== "plain" ? b.roof(0, h + .19, 0, w + .96, Math.min(d * .22, 1.84), d + .97, style === "garden" ? "#49726a" : nearRoof) : b.put(0, h + .32, 0, w + .83, .122, d + .81, zinc);
 if (text === "BLOCK W") { const rs = Math.min(d * .22, 1.84), pt = Math.atan2(rs, (d + .97) / 2), dk = h + .19 + rs - 2 * Math.tan(pt); for (const sd of S2) solarBay(infillSolar(b), 0, dk, sd * 2, w * .68, 2.8, sd * pt, lite, sd * pt); }
 for (const s of S2) {
  const fc = s * d * .5;
  for (let i = 0; i < layers; i++) {
   const row = 1.77 + i * 3.31, cnt = Math.max(1, Math.floor(w / 3.05));
   b.put(0, row - .95, fc + s * .05, w + .04, .16, .16, concrete); b.put(0, row + .92, fc + s * .17, w + .035, .107, .42, white);
   for (let j = 0; j < cnt; j++) {
    const x = (j - (cnt - 1) / 2) * (w - .73) / cnt; b.pane(x, row, fc + s * .061, Math.min(2.15, w / cnt - .62), 1.32, .13, "#405961");
    (!b.closePane || b.closePane(x, fc, i)) && b.put(x, row, fc + s * .145, .064, 1.32, .054, navy);
    if (!lite && j % 3 === i % 3) { const mv = s > 0 && b.inboardAC && i === b.inboardAC.row && j === b.inboardAC.bay ? b.inboardAC.offset : 0; b.put(x + .61 + mv * (w - .73) / cnt, row - .715, fc + s * (b.compactAc ? .15 : .223), .64, .48, b.compactAc ? .248 : .39, "#cac7be"); }
    s > 0 && style === "garden" && b.put(x, row - .95, fc + .162, 1.85, .13, .14, ["#588378", "#c87845", "#e2b458"][j % 3]);
   }
  }
  for (const j of S2) b.put(j * (w * .5 - .11), h / 2, fc + s * .068, .19, h, .23, concrete);
 }
 text && (b.put(0, 2.93, d / 2 + .425, Math.min(w - 1, text.length * .39 + 1.35), .704, .176, navy), b.word(text, 0, 2.932, d / 2 + .522, Math.min(w - 1, text.length * .39 + 1.27), .62, navy, ivory));
}
function lecture(b, name, w, d, wide) {
 b.slab(0, 0, w + .69, d + .64, "#b3ac9e", .084); b.wall(0, 2.01, 0, w, 4.02, d, wide ? "#d3cac3" : clay);
 b.put(0, 3.595, 0, w + .2, .95, d + .2, white); b.put(0, 4.068, 0, w + .91, .16, d + .84, nearRoof);
 b.roof(0, 4.1, 0, w + 1.02, Math.min(d * .187, 1.87), d + .96, /^DK [WXYZ]$/.test(name) ? "#b54836" : "#665f5c");
 for (const s of S2) {
  for (let j = 1; j < 5; j++) b.put(s * (w / 2 + .12), 2.47, -d / 2 + d * j / 5, .265, 2.1, .32, ivory);
  b.pane(s * (w / 2 + .021), 2, 0, .094, .85, d - 1.08, "#374348"); b.put(0, 3.76, s * (d / 2 + .14), w + .27, .11, .36, zinc);
 }
 for (const x of wide ? [-w * .27, w * .27] : [0]) {
  if (b.highSill?.(x)) { b.pane(x, 1.963, d / 2 + .071, 3.62, 1.194, .119, "#495954"); b.put(x, 1.321, d / 2 + .086, 3.76, .095, .282, ivory); b.put(x, 2.68, d / 2 + .259, 3.79, .126, .629, zinc, 0, .075); continue; }
  b.pane(x, 1.33, d / 2 + .071, 2.12, 2.57, .119, "#495954"); b.put(x, 1.33, d / 2 + .16, .064, 2.55, .05, concrete); b.put(x, 2.86, d / 2 + .74, 3.49, .155, 1.68, zinc, 0, .075);
 }
 b.word(name, 0, 3.365, d / 2 + .137, Math.min(w - .4, wide ? 6.71 : 3.32), .56, "#40545a", white);
}
function hostel(b, lite, idx) {
 b.slab(0, 0, 18.97, 8.28, "#a19c92", .071); b.wall(0, 7.48, 0, 18.29, 14.96, 7.36, "#9b9a94");
 b.put(0, 10.74, 0, 18.354, 8.74, 7.424, "#efd260"); b.put(0, 15.12, 0, 19.13, .23, 8.09, "#e1d9c8"); b.roof(0, 15.22, 0, 19.28, .811, 8.27, "#969893");
 for (const s of S2) {
  const z = s * 3.68; for (const x of [-6.08, 0, 6.08]) b.put(x, 7.48, z + s * .132, .137, 14.95, .25, white);
  for (let fl = 0; fl < 5; fl++) for (let j = 0; j < 6; j++) {
   const y = fl * 2.99 + 1.675, x = (j - 2.5) * 3.014;
   b.pane(x, y, z + s * .088, 1.82, 1.21, .078, ["#424a48", "#456568", "#352d25", "#315554"][(idx + j * 3 + fl * 5) % 4]);
   b.put(x, y + .719, z + s * .28, 2.13, .105, .645, "#a34e3f", 0, s * .154); lite || b.put(x, y, z + s * .138, .061, 1.19, .04, white);
  }
 }
 const fc = idx % 2 ? 1 : -1; b.wall(fc * 9.444, 7.4, 0, .612, 14.68, 2.71, "#ded8ca");
 for (let fl = 0; fl < 5; fl++) for (const oz of [-.55, 0, .55]) b.pane(fc * 9.782, fl * 2.932 + 1.89, oz, .068, .753, .25);
}
const overhead = (b, x, z, w, d, tp, sh) => { b.put(x, tp, z, w, .131, d, sh); b.put(x, tp - .153, z, w - .126, .18, d - .16, concrete); };
function addSurround(kit, a, map, zones, T) {
 const vb = kit.local(990, 524, 0, 0, true);
 for (const pt of northWingPlan("V", 29, 15)) if (pt.kind === "wing") for (const sd of S2) solarBay(infillSolar(vb), sd * 6.96, 8.72, pt.z, 12.4, pt.d - 1.38, Math.sign(pt.z) * .096, a.lite);
 const p = kit.local(356, 329, 0, 0, true); for (const sd of S2) solarEave(infillSolar(p), 15, 13.45, 10.125, sd, a.lite);
 for (const row of BLOCK_LAYOUT) {
  const [label, x, z, yaw, w, d, ly, st] = row, wing = x === 1099.2 && a.highRelief && T ? onPinnedApron(T, a, kit, ["CECE crosswing", ...row.slice(1)]) : onNorthApron(T, a, kit, row), fs = st === "fern-front" || st === "fern-return";
  if (a.highRelief && label === "BLOCK Q") wing.inboardAC = { row: 0, bay: 0, offset: 1 };
  if (a.highRelief && label === "BLOCK R") wing.inboardAC = { row: 1, bay: 7, offset: -1 };
  fs && a.highRelief && T ? installFernExterior(T, a, wing, { width: w, depth: d, tall: st === "fern-front" }) : teachingWing(wing, label, w, d, ly, st, a.lite);
  if (label) { const rot = Math.abs(Math.sin(yaw)) > .7; zone(zones, label.split(" ").at(-1).toLowerCase(), fs ? "Block Z  \xB7  Fernhouse exterior" : label, map(x, z), (rot ? d : w) + 4.1, (rot ? w : d) + 4.1, fs && a.highRelief ? "photo-exterior" : "map-only"); }
 }
 for (const [x, rs] of [[418, 0], [507, .17], [535, .78], [606, .55]]) overhead(kit.local(x, 285), 0, 0, 2.42, 8.32, 3.19 + (a.highRelief ? rs : 0), nearRoof);
 for (const py of [327, 387]) overhead(kit.local(276, py), 0, 0, 8.11, 2.04, 3.41 + (a.highRelief && py === 387 ? .22 : 0), nearRoof);
 for (const row of DK_LAYOUT) { const [nm, x, z, , w, d] = row; lecture(onNorthApron(T, a, kit, row, true), nm, w, d, nm.length > 5); const sz = nm.length > 5 ? 19.2 : 13.75; zone(zones, nm.toLowerCase().replaceAll(/[^a-z0-9]+/g, "-"), nm, map(x, z), sz, sz); }
 for (const [i, [x, y]] of HOUSING.entries()) hostel(onPinnedApron(T, a, kit, ["Hostel " + (i + 1), x, y, 0, 18.29, 7.36]), a.lite, i);
 const c = kit.local(1476.8, 245.1, 0, 0, true); c.slab(0, 0, 45.7, 11.11, "#ada79c", .091); overhead(c, 0, 0, 45.67, 6.18, 3.53, "#839390");
 for (const x of [-21.38, -14.23, -7.16, 0, 7.16, 14.23, 21.38]) for (const z of [-2.6, 2.6]) c.wall(x, 1.716, z, .225, 3.38, .225, white);
 c.put(0, 3.47, 3.17, 8.4, .818, .135, navy); c.word("TAR UMT    /    HOSTEL", 0, 3.473, 3.247, 8.29, .731, navy, white);
 const f = kit.local(1054.16, 317.1, .771), ft = !!(a.highRelief && T && fernGrade(T, a, f));
 ft || f.slab(0, 0, 18.55, 5.76, "#8b9181", .089);
 for (const s of S2) {
  if (ft) { f.block(0, s * 1.74, 18.7, .91); for (let i = -3; i <= 3; i++) f.block(i * 2.95, s * 2.33, .082, .082); }
  else { f.wall(0, .455, s * 1.74, 18.7, .7, .91, "#7b6758"); f.put(0, 2.89, s * 1.35, 18.95, .088, 2.84, "#627976", 0, s * .18); for (let i = -3; i <= 3; i++) f.wall(i * 2.95, 1.38, s * 2.33, .082, 2.74, .082, navy), f.put(i * 2.95, 2.82, s * 1.28, .084, .164, 2.64, zinc, 0, s * .18); }
  for (let j = 0; j < 25; j++) { const x = (j - 12) * .711, sz = .89 + Math.cos(j * .81 + s) * .18; f.put(x, .77, s * 1.74 + .087 * Math.cos(j * .56), sz, 1.32 * sz, sz, ["#7a9b55", "#819849", "#719854", "#88ad5b"][j % 4], j * 1.46 + s, 0, 0, "fern"); }
 }
 ft || (f.word("FERNHOUSE  /  WALK", 0, 2.552, 2.432, 3.34, .487), f.put(0, 2.55, 2.36, 3.44, .548, .142, navy));
 installVtarFrontage(T, a, kit);
 zone(zones, "residences", "TAR UMT Hostel", map(1478, 294), 114.4, 49.8, "photo-exterior");
 zone(zones, "fern", "Fernhouse  \xB7  Planted walk", map(1054.16, 317.1), 16.25, 15.81);
 zone(zones, "vtar", "VTAR Institute", map(1289.5, 795.6), 34.25, 16.2, "photo-exterior");
}
export { BLOCK_LAYOUT, DK_LAYOUT, HOUSING, addSurround };
