import { sportKit } from "../sports-kit.mjs";
import { materialPrng } from "../campus-materials.mjs";
import { PI, TAU, S2, mid, makeGeo, putAll } from "./pack-util.mjs";
const HERITAGE_GATE = Object.freeze([77.42, -79.94]), [X, Z] = HERITAGE_GATE, ink = 0x363529, brass = 0xc68f49, trim = 0xffe4ac, sun = 0xe9a23e, brick = 0xa74129, orange = 0xd26d35, reed = 0xb27b4d, oak = 0x885b37, glass = 0xbed5cb, cream = 0xefe5c9, iron = 0x253832, tea = 0x834327, wood = 0x4d3022;
const court = { id: "heritage-court", displayName: "Heritage Kitchen  \xB7  Courtyard", bounds: [69.74, -79.94, 79.55, -66.94], status: "photo-exterior" }, dining = { id: "heritage-dining", displayName: "Heritage Kitchen  \xB7  Dining Room", bounds: [79.55, -79.39, 87.74, -66.94], status: "photo-interior" };
function cafeSurfaces(k, lite) {
 const motif = materialPrng(8624037), gradStops = (g, a, b, c, d, stops) => { const r = g.createLinearGradient(a, b, c, d); for (const [u, col] of stops) r.addColorStop(u, col); return r; };
 const paint = k.map("limewash", (g, w, h) => {
  g.fillStyle = "#faf8ef"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1800; i++) { const x = motif() * w, y = motif() * h; g.fillStyle = i % 3 ? "#5943310a" : "#88705410"; g.fillRect(x, y, .4 + motif() * 1.3, 1 + motif() * 4); }
 }, 128, 128);
 const roof = k.map("channel tiles", (g, w, h) => {
  for (let j = 0; j < 8; j++) for (let i = 0; i < 12; i++) {
   const x = i * w / 12, y = j * h / 8, v = .87 + .12 * motif();
   g.fillStyle = gradStops(g, x, 0, x + w / 12, 0, [[0, 125], [.26, 175], [.4, 225], [.56, 254], [.77, 218], [1, 127]].map(([u, c]) => { const q = Math.round(v * c); return [u, `rgb(${q},${q},${q})`]; }));
   g.fillRect(x, y, w / 12 + 1, h / 8); g.fillStyle = "#2d180e66"; g.fillRect(x, y, w / 12 + 1, 1.6); g.fillStyle = "#ffffff35"; g.fillRect(x, y + 1.6, w / 12 + 1, 1.3);
  }
 }, 192, 192);
 const timber = k.map("teak grain", (g, w, h) => {
  g.fillStyle = "#ead7b4"; g.fillRect(0, 0, w, h);
  for (let j = 0; j < 175; j++) {
   const y = motif() * h, ph = TAU * motif(); g.beginPath();
   for (let i = 0; i <= 32; i++) g.lineTo(i * w / 32, y + Math.sin(TAU * i / 32 + ph) * (1.2 + Math.sin(y * .05)) + .5 * Math.sin(i * TAU / 16));
   g.strokeStyle = j % 2 ? "#5a382520" : "#fffbec44"; g.lineWidth = .32 + motif() * 1.2; g.stroke();
  }
 }, 128, 64);
 const windowTint = k.map("fluted green panes", (g, w, h) => {
  g.fillStyle = gradStops(g, 0, 0, w * .28, h, [[0, "#b7baa2"], [.14, "#a9bda6"], [.43, "#758d7c"], [.58, "#617660"], [1, "#354638"]]); g.fillRect(0, 0, w, h);
  for (let i = 0; i < 12; i++) { const x = i * w / 12; g.fillStyle = "#50564925"; g.fillRect(x, 0, w / 48, h); g.fillStyle = "#fff1c650"; g.fillRect(x + w / 12 * .77, 0, 1, h); }
  g.fillStyle = "#fffce01d"; g.beginPath(); g.moveTo(0, 0); g.lineTo(w * .8, 0); g.lineTo(0, h * .46); g.closePath(); g.fill();
 }, 96, 128, { emissive: 0x172922, emissiveIntensity: .67, roughness: .36, metalness: .12 });
 for (const m of [paint, roof, timber]) m.userData.sportShadow = !0;
 return { paint, roof, timber, windowTint, floor: (name, indoor, x0, z0, x1, z1, y, contacts) => {
  const W = x1 - x0, D = z1 - z0, mat = k.map(name, (g, w, h) => {
   const toX = (x) => (x - x0) * w / W, toY = (z) => (z - z0) * h / D; g.fillStyle = indoor ? "#978469" : "#8d7966"; g.fillRect(0, 0, w, h);
   if (indoor) { const cx = w / 14, cy = h / 21; for (let i = 0; i < 14; i++) for (let j = 0; j < 21; j++) { const c = 192 + Math.floor(motif() * 18); g.fillStyle = `rgb(${c + 12},${c},${c - 24})`; g.fillRect(i * cx + .65, j * cy + .65, cx - 1, cy - 1); } }
   else { const a = .178 * w / W, d = a * Math.sqrt(3); for (let i = 0; i < w / a + 2; i++) for (let j = -1; j < h / a + 1; j++) { const x = d * (i + .5 * (j & 1)), z = j * a * 1.5, t = motif(); g.fillStyle = t < .16 ? "#b2866e" : t < .44 ? "#c79577" : t < .78 ? "#c9b08c" : "#c4a17f"; g.beginPath(); for (let n = 0; n < 6; n++) g.lineTo(x + (a - .55) * Math.sin(n * TAU / 6), z + (a - .55) * Math.cos(n * TAU / 6)); g.closePath(); g.fill(); } }
   for (let j = 0; j < w * h / 12; j++) g.fillStyle = j % 2 ? "#57442818" : "#faf1d319", g.fillRect(motif() * w, motif() * h, 1, 1);
   for (const [x, z, rx, rz] of contacts) {
    if (x < x0 - rx || x > x1 + rx || z < z0 - rz || z > z1 + rz) continue;
    g.save(); g.translate(toX(x), toY(z)); g.scale(rx * w / W, rz * h / D);
    const gr = g.createRadialGradient(0, 0, .24, 0, 0, 1); gr.addColorStop(0, "#37230f83"); gr.addColorStop(.6, "#40251256"); gr.addColorStop(1, "#36261800"); g.fillStyle = gr; g.fillRect(-1, -1, 2, 2); g.restore();
   }
   for (const [U, V] of [[1, 0], [0, 1]]) g.fillStyle = gradStops(g, 0, 0, w * U, h * V, [[0, "#4737236c"], [.084, "#44362400"], [.925, "#44352400"], [1, "#47321979"]]), g.fillRect(0, 0, w, h);
  }, lite ? 384 : 768, lite ? 320 : 640);
  k.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], 0xfff5dc, mat);
 } };
}
function craftBatch(T, parent, name, opts = {}) {
 const p = [], c = [], idx = [], cache = new Map(), pt = (q, tone, v = 1) => {
  const col = cache.get(tone) ?? (cache.set(tone, new T.Color(tone)), cache.get(tone)); return p.push(...q), c.push(col.r * v, col.g * v, col.b * v), p.length / 3 - 1;
 };
 return {
  ring: (x, y, z, prof, n, tone) => {
   let prev; for (const [h, r, b = 1] of prof) {
    const cur = []; for (let i = 0; i < n; i++) cur.push(pt([x + r * Math.cos(TAU * i / n), y + h, z + r * Math.sin(TAU * i / n)], tone, b));
    if (prev) for (let i = 0; i < n; i++) { const j = (i + 1) % n; idx.push(prev[i], cur[i], prev[j], prev[j], cur[i], cur[j]); }
    prev = cur;
   }
  },
  fold: (A, B, C, D, E, tone, lt = 1) => { const a = pt(A, tone, .52 * lt), b = pt(B, tone, .88 * lt), cc = pt(C, tone, .99 * lt), d = pt(D, tone, .69 * lt), e = pt(E, tone, lt); idx.push(a, b, e, b, cc, e, cc, d, e, d, a, e); },
  end: () => { if (!idx.length) return; const mat = new T.MeshStandardMaterial({ name: "Heritage Kitchen / " + name, vertexColors: !0, side: T.DoubleSide, roughness: .78, ...opts }), m = new T.Mesh(makeGeo(T, { p, c, idx }), mat); m.name = mat.name; m.receiveShadow = !0; m.castShadow = name === "shaded courtyard"; parent.add(m); }
 };
}
function cafeCraft(T, k, after, lite) {
 const clay = craftBatch(T, k.root, "terracotta and porcelain"), leaf = craftBatch(T, k.root, "shaded courtyard"), lamps = craftBatch(T, k.root, "ribbed silk", { emissive: 0x3e2a0e, emissiveIntensity: .48 }), wild = craftBatch(T, after.root, "volunteer creepers"), rand = materialPrng(520914), veins = [0x608744, 0x839648, 0x547044, 0x538756, 0x758e49, 0x47724f];
 const blade = (m, p, yaw, len, rise, w, low, col) => { const dx = Math.cos(yaw), dz = Math.sin(yaw), pr = (u, y, r) => [p[0] + u * dx - r * dz, p[1] + y, p[2] + u * dz + r * dx]; m.fold(p, pr(len * .45, rise * .68, w), pr(len, rise - low, 0), pr(len * .45, rise * .68, -w), pr(len * .59, rise * .85, 0), col); };
 return {
  potted: (x, z, tall = !1) => {
   const s = tall ? 1.3 : .91, r = tall ? .39 : .29;
   clay.ring(x, .058, z, [[0, .64], [.026, .78], [.051, .74], [.33, .9], [.346, 1], [.409, 1], [.414, .87], [.37, .84]].map(([h, v]) => [h * s, v * r]), lite ? 8 : 13, tall ? 0x697957 : 0x93624b);
   clay.ring(x, .058, z, [[.369 * s, .84 * r], [.369 * s, .009]], 9, 0x4b3928);
   for (let n = 0; n < (lite ? 12 : 23); n++) { const u = rand(), v = tall ? 1.25 : .74, a = TAU * n * .618 + .06 * rand(); blade(leaf, [x, .057 + s * .369, z], a, (.19 + .25 * (1 - u)) * v, (.29 + u * .76) * v, .075 + rand() * .038, (1 - u) * .163, veins[n % 6]); }
   if (!lite) for (let j = 0; j < 3; j++) { const h = .41 * s + .48 + rand() * .13, a = TAU * rand(), p = [x + .12 * Math.sin(a), h, z + .14 * Math.cos(a)]; k.beam([x, .28, z], p, .013, 0x4a6735); for (let n = 0; n < 5; n++) blade(leaf, p, n * TAU / 5, .076, .079, .026, .018, j % 2 ? 0xd5673d : 0xffae4b); }
  },
  silk: (x, y, z, att, s = 1, sh = 0xf5b52e) => {
   lamps.ring(x, y, z, [[-.197, .079, .7], [-.17, .128, .9], [-.112, .164, 1], [-.005, .182, 1.1], [.112, .161, 1], [.17, .126, .93], [.196, .075, .8]].map(([dy, r, v]) => [dy * s, r * s, v]), lite ? 8 : 12, sh);
   for (const h of [-.199, .195]) k.box(x, y + h * s, z, .139 * s, .03 * s, .139 * s, 0x82623d);
   k.box(x, y - .269 * s, z, .027 * s, .13 * s, .027 * s, 0xb13e23); att > y + .196 * s && k.beam([x, att, z], [x, y + .196 * s, z], .013, 0x524935);
   if (!lite) for (const v of [.06, -.06]) clay.ring(x, y, z, [[v * s, .175 * s], [(v + .009) * s, .175 * s]], 12, 0xa26325);
  },
  cup: (x, y, z) => { clay.ring(x, y, z, [[0, .041], [.012, .044], [.094, .05], [.099, .045], [.084, .044]], lite ? 6 : 9, 0xf4ead7); clay.ring(x, y, z, [[.084, .0435], [.084, .003]], 8, 0x8d5531); },
  tree: (x, z) => {
   const can = materialPrng(715733), tr = [[x, .01, z], [x + .028, 1.35, z - .03], [x - .22, 2.87, z + .21], [x - .21, 3.65, z + .24], [x - .52, 4.34, z + .17]];
   for (let i = 1; i < tr.length; i++) k.beam(tr[i - 1], tr[i], .18 - i * .016, 0x65523e, void 0, k.solid);
   const mass = [[-.64, .007, .26], [-.52, .61, .6], [-.087, .935, .74], [.25, .998, .81], [.7, .719, .94], [.88, .419, 1.1], [.96, .004, 1.1]];
   for (let j = 0; j < 12; j++) {
    const a = j * 2.4, u = .71 + rand() * .77, tip = [x - .25 + Math.sin(a) * u, 3.81 + rand() * 1.28, z + .3 + Math.cos(a) * u], r = .47 + can() * .223, h = r * (.69 + can() * .24), cnt = lite ? 7 : 12;
    k.beam(tr[2 + j % 2], tip, .063, 0x65523e, void 0, k.solid); leaf.ring(...tip, mass.map(([a2, b, c]) => [a2 * h, b * r * .724, c]), lite ? 6 : 9, veins[j % 6]);
    for (let i = 0; i < cnt; i++) {
     const ang = i * TAU / cnt + can() * .49, len = (.84 + can() * .56) * r, p = [tip[0] + len * Math.cos(ang), tip[1] + (can() - .48) * h, tip[2] + len * Math.sin(ang)];
     k.beam(tip, p, lite ? .028 : .024, 0x65523e, void 0, k.solid);
     for (let q = 0; q < (lite ? 3 : 6); q++) blade(leaf, p, ang + TAU * q / 6, .17 + can() * .24, .033 + can() * .18, .092 + can() * .078, can() * .18, veins[(i + q) % 6]);
    }
   }
  },
  vines: (x, y, z, sc = 1) => { let p = [x, y, z]; for (let i = 0; i < 9; i++) { const t = [p[0] + (rand() - .5) * .11, p[1] - .126 * sc, p[2] + (rand() - .5) * .08]; after.beam(p, t, .013, 0x5c6b37); blade(wild, p, i * 2.4, .128 * sc, -.029, .068 * sc, .083, veins[i % 6]); p = t; } },
  end: () => { clay.end(); leaf.end(); lamps.end(); wild.end(); }
 };
}
function wordmark(k) {
 const m = k.map("signboard", (g, w, h) => {
  g.fillStyle = "#24271c"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 2; i++) { const v = 5 + 5 * i; g.lineWidth = i ? 1.8 : 3; g.strokeStyle = i ? "#b69a52" : "#ac7b36"; g.strokeRect(v, v, w - 2 * v, h - 2 * v); }
  for (const x of [65, w - 65]) { g.save(); g.translate(x, h * .5); for (let n = 0; n < 8; n++) { g.beginPath(); g.moveTo(0, -8); g.quadraticCurveTo(-20, -27, 0, -43); g.quadraticCurveTo(20, -27, 0, -8); g.closePath(); g.fillStyle = n % 2 ? "#b9953a" : "#6e9459"; g.fill(); g.rotate(PI / 4); } g.restore(); }
  g.textAlign = "center"; g.textBaseline = "middle"; g.font = "italic bold 81px Georgia, serif"; g.lineJoin = "round"; g.lineWidth = 4; g.strokeStyle = "#ae4f3e"; g.strokeText("Heritage Kitchen", w * .5 + 1.5, h * .52 + 2, w - 229); g.fillStyle = "#f1e3c6"; g.fillText("Heritage Kitchen", w * .5, h * .52, w - 229);
 }, 768, 144, { roughness: .59, emissive: 0x0f0b05, emissiveIntensity: .72 });
 const cx = -4.898, fr = .904, y = 2.19, hw = 2.04, hh = .356, fa = fr - .052;
 k.box(cx, y, fr, hw * 2 + .1, hh * 2 + .075, .097, wood); for (const s of S2) k.box(cx + s * 1.65, 2.577, fr, .035, .273, .036, iron);
 k.quad([cx + hw, y - hh, fa], [cx - hw, y - hh, fa], [cx - hw, y + hh, fa], [cx + hw, y + hh, fa], typeof document > "u" ? ink : 0xffffff, m);
}
function building(k, mat, lite, block) {
 const { box, quad, beam } = k, W = (x, z, w, d, c, y = 1.765, h = 3.45) => { box(x, y, z, w, h, d, c, 0, 0, 0, mat.paint); block(x, z, w, d, "wall"); };
 putAll(W, [[10.21, 6.756, .19, 12.39, cream], [6.218, 12.898, 8.135, .19, cream], [6.218, .65, 8.14, .19, sun], [2.238, 2.36, .2, 3.596, cream], [2.238, 9.9, .2, 6.154, cream]]);
 box(2.237, 3.025, 5.49, .2, .92, 2.69, sun); box(2.228, 2.55, 5.49, .33, .14, 2.82, wood);
 for (const z of [4.165, 6.82]) box(2.238, 1.344, z, .317, 2.586, .09, wood), box(2.091, 1.336, z, .04, 2.568, .215, oak), block(2.238, z, .32, .22, "jamb");
 for (const h of [.2, 1.03, 2.56, 3.28]) box(10.087, h, 6.75, .058, .068, 12.25, wood);
 for (const z of [2.36, 9.78]) { const w = z < 4 ? 3.54 : 6.02; box(2.106, 1.383, z, .068, 2.62, w, sun); for (const h of [.22, 1.05, 2.56]) box(2.38, h, z, .058, .068, w, wood); }
 const pitch = .29, span = 4.56, sy = 3.37, apex = sy + Math.tan(pitch) * span, sl = span / Math.cos(pitch);
 for (const s of S2) {
  const x = 6.218 + s * span * .5; box(x, mid(sy, apex), 6.6, sl, .114, 13.12, 0xbf5530, 0, -s * pitch, 0, mat.roof);
  for (const z of [.041, 13.135]) box(x, mid(sy, apex) - .055, z, sl + .025, .17, .12, cream, 0, -s * pitch);
  box(6.218 + s * span, sy - .066, 6.58, .092, .149, 13.14, wood);
 }
 for (const z of [.583, 12.88]) { quad([2.05, 3.18, z], [10.388, 3.18, z], [6.229, apex - .05, z], [6.207, apex - .05, z], sun, mat.paint); for (let n = -4; n <= 4; n++) box(6.22 + n * .154, 3.795, z + (z < 1 ? -.024 : .024), .074, .34, .048, ink); }
 box(6.218, apex + .045, 6.602, .172, .112, 13.16, brick); box(6.22, 3.275, 6.762, 8.23, .126, 12.4, 0xf4ebd6);
 for (let i = 0; i < 10; i++) box(2.34 + i * .864, 3.201, 6.72, .021, .022, 12.24, 0xbcb49f);
 for (let i = 0; i < 15; i++) box(6.22, 3.199, .89 + i * .84, 7.83, .021, .022, 0xbcb49f);
 const win = (x, z, yaw, w, h = 1.32) => {
  const c = Math.cos(yaw), s = Math.sin(yaw), add = (dx, y, dz, W2, H, D, col, m) => box(x + dx * c + dz * s, y, z + dz * c - dx * s, W2, H, D, col, yaw, 0, 0, m);
  add(0, 1.614, 0, w, h, .065, wood); add(0, 1.597, .078, w - .04, .034, .036, iron); add(0, 1.62 - h / 2, .071, w + .072, .079, .192, trim);
  for (const d of S2) add(d * w * .249, 1.613, .036, w * .451, h - .15, .022, glass, mat.windowTint);
  for (let n = -3; n <= 3; n++) add(n * w * .125, 1.626, .075, .023, h - .12, .027, iron);
  if (!lite) for (const y of [1.165, 1.985]) for (const t of S2) add(t * w * .25, y, .071, .318, .017, .032, 0x7e7658);
 };
 for (const x of [3.716, 6.218, 8.722]) win(x, .513, PI, 2.19, 1.316), win(x, .784, 0, 2.146, 1.276);
 for (const z of [2.35, 4.76, 7.17, 9.58]) win(10.072, z, -PI / 2, 1.92), win(10.342, z, PI / 2, 1.92);
 for (const z of [2.406, 8.314, 10.82]) win(2.028, z, -PI / 2, 1.827), win(2.424, z, PI / 2, 1.83);
 for (const z of [1.19, 3.58, 5.966, 8.381, 10.72]) box(10.044, 1.75, z, .059, 2.812, .068, tea);
 for (const z of [2.34, 4.77, 7.17, 9.58]) {
  putAll(box, [[10.025, .593, z, .041, .601, 1.976, wood], [9.994, .593, z, .039, .542, 1.88, 0xa57240, 0, 0, 0, mat.timber], [10.018, 2.641, z, .074, .24, 2.03, tea], [9.968, 2.641, z, .044, .156, 1.881, 0xc48d5b, 0, 0, 0, mat.timber], [9.944, 2.646, z, .038, .048, .702, brass]]);
  if (!lite) for (let i = -6; i <= 6; i++) box(9.969, .592, z + .139 * i, .024, .523, .023, tea);
 }
 wordmark(k); k.sign(1.962, 2.844, 5.487, 2.523, .415, -PI / 2, "Heritage Kitchen", "", { bare: !0, bg: "#2d3426", ink: "#ffe2a0" });
 for (const z of [4.043, 6.94]) beam([2.08, 2.43, z], [1.068, 2.895, z], .07, wood);
 block(6.218, 11.781, 7.93, 2.314, "counter");
 putAll(box, [[2.044, 2.846, 5.487, .126, .476, 2.577, wood], [1.581, 3.071, 5.49, 1.18, .076, 3.242, brick, 0, .189, 0, mat.roof], [1.007, 2.944, 5.49, .081, .117, 3.25, tea], [6.218, .492, 11.122, 7.88, .881, .815, wood, 0, 0, 0, mat.timber], [6.218, .984, 11.09, 7.92, .11, .924, 0xc09c70, 0, 0, 0, mat.timber], [6.218, 1.942, 11.601, 7.89, 1.96, .15, wood, 0, 0, 0, mat.timber], [6.218, 2.83, 11.173, 7.9, .326, 1.316, wood, 0, 0, 0, mat.timber], [4.875, 1.135, 10.962, .398, .182, .305, iron], [4.856, 1.316, 10.966, .344, .228, .065, ink, 0, 0, -.12], [4.856, 1.316, 10.929, .306, .194, .01, 0x344b43, 0, 0, -.12], [6.218, 2.731, 10.488, 7.846, .066, .066, 0xb58b49]]);
 for (let j = 0; j < 18; j++) box(2.596 + j * .426, .507, 10.706, .383, .62, .042, j % 2 ? tea : oak, 0, 0, 0, mat.timber);
 for (let j = 0; j < 12; j++) box(6.218, 1.174 + j * .092, 11.479, 7.616, .076, .056, j % 2 ? 0xb4aea0 : 0xbdb8ad);
 for (const x of [2.723, 4.228, 8.328, 9.782]) box(x, 1.79, 11.168, .162, 1.73, .16, wood);
 for (let j = 0; j < 6; j++) {
  const x = 3.076 + j * 1.26; box(x, 2.432, 11.382, 1.17, .435, .081, 0xead8b7); box(x, 2.434, 11.334, .888, .284, .027, [0xb56b3b, 0xc7a75f, 0xa9693d][j % 3]);
  if (!lite) for (let u = 0; u < 3; u++) box(x + .185, 2.501 - u * .067, 11.316, .37 - .028 * u, .017, .009, 0xf7ebcd);
 }
 if (!lite) for (const x of [3.451, 3.82, 8.83, 9.191]) putAll(box, [[x, 1.195, 10.98, .221, .304, .196, 0xa49b87, 0, 0, 0, k.dark], [x, 1.355, 10.98, .253, .035, .22, iron], [x, 1.391, 10.981, .072, .067, .069, iron], [x + .137, 1.225, 10.985, .071, .121, .085, iron]]);
}
function westWall(k, mat, lite) {
 const { box } = k; box(-7.659, 3.241, 6.493, .06, 6.43, 12.96, 0xefd6a0, 0, 0, 0, mat.paint); box(-7.622, .52, 6.493, .031, .955, 12.94, 0x587562);
 for (const y of [.199, .99, 2.586, 3.49, 6.381]) box(-7.588, y, 6.49, .109, .087, 12.971, wood);
 for (let i = 0; i < 4; i++) {
  const z = 1.621 + i * 3.238; putAll(box, [[-7.574, 1.824, z, .077, 1.308, 2.493, wood], [-7.537, 1.815, z, .031, 1.223, 2.341, iron], [-7.522, 1.137, z, .176, .066, 2.559, trim], [-7.556, 2.558, z, .122, .099, 2.618, trim]]);
  for (const d of S2) { const zz = z + .565 * d; box(-7.5, 1.811, zz, .051, 1.166, 1.023, 0x526249); if (!lite) for (let n = 0; n < 8; n++) box(-7.462, 1.314 + n * .14, zz, .042, .097, .943, 0x738067, 0, .265); }
 }
 for (let i = 0; i <= 4; i++) box(-7.593, 1.864, .06 + i * 3.215, .103, 3.67, .12, 0x8c532e);
}
function fence(k, x0, x1, z, block, lite, front = !0) {
 const { box, beam } = k, w = x1 - x0, bays = Math.ceil(w / 3.37), fa = front ? -1 : 1, cnt = bays * (lite ? 9 : 14), step = w / cnt;
 block(x0 + w / 2, z, w, .224, "railing"); box(x0 + w / 2, .171, z, w, .268, .22, 0xd4bb86);
 for (let n = 0; n <= bays; n++) { const x = x0 + n * w / bays; box(x, .846, z, .21, 1.61, .203, sun); box(x, 1.65, z, .248, .103, .228, cream); box(x, .34, z, .24, .19, .233, 0x996044); }
 for (const y of [.383, 1.205, 1.377]) box(x0 + w / 2, y, z + fa * .013, w, .041, .058, iron);
 for (let n = 0; n < cnt; n++) {
  const x = x0 + (n + .5) * step; box(x, .963, z, .025, 1.22, .031, iron);
  if (!lite && n % 3 === 1) beam([x - step * .5, 1.216, z], [x, 1.315, z], .019, iron), beam([x, 1.315, z], [x + step * .5, 1.216, z], .019, iron), box(x, 1.57, z, .072, .088, .034, brass, 0, .785);
 }
}
function roofedTables(k, mat, block, contacts, { x, z, w, d, h, c, post }) {
 const { box, beam } = k, sl = .226, rw = w / 2 / Math.cos(sl), th = Math.tan(sl);
 for (const s of S2) {
  putAll(box, [[x + s * w * .25, h + th * w * .25, z, rw, .098, d, c, 0, -s * sl, 0, mat.roof], [x + s * (w / 2 - .044), h - .083, z, .124, .158, d, wood], [x + s * (w / 2 + .021), h - .047, z, .121, .106, d, 0x795638]]);
  for (const q of [1, 2]) box(x + s * q * w / 6, h + th * (w / 2 - q * w / 6) - .109, z, .08, .126, d - .157, 0x905633);
  for (const q of S2) box(x + s * w * .25, h + th * w * .25 - .061, z + q * d * .5, rw, .186, .069, trim, 0, -s * sl);
 }
 box(x, h + th * w * .5 + .071, z, .16, .124, d + .058, c);
 for (const s of S2) {
  const Z2 = z + s * (d / 2 - .394); box(x, h - .211, Z2, w - .382, .189, .192, wood);
  for (const t of S2) { const X2 = x + t * (w / 2 - .426); block(X2, Z2, .317, .317, "post"); contacts.push([X2, Z2, .543, .543]); putAll(box, [[X2, h * .5, Z2, .221, h, .221, post], [X2, .235, Z2, .317, .437, .317, 0xb5774d], [X2, h - .358, Z2, .318, .146, .318, cream]]); beam([X2, h - .831, Z2], [X2 - t * .621, h - .244, Z2], .091, tea); }
 }
}
function tables(k, mat, craft, x, z, inside, block, contacts, lite) {
 const deck = inside ? .061 : .054, t = inside ? reed : oak, w = inside ? 1.455 : 1.821, dx = x < 0 ? .51 : -.444;
 const P = (a, h, b, W, D, L, c = t) => k.box(x + a, deck + h, z + b, W, D, L, c, 0, 0, 0, mat.timber);
 contacts.push([x, z, w * .842, 1.583]); block(x, z, w + .081, inside ? 2.03 : 1.861, inside ? "table and chairs" : "bench pair"); P(0, .742, 0, w, .081, .792, inside ? 0xe2ac6f : 0xb0804f);
 for (const s of S2) {
  const a = (w / 2 - .117) * s; P(a, .343, 0, .093, .714, .626, tea); P(0, .641, .308 * s, w - .063, .129, .084);
  if (inside) for (const q of S2) {
   const xx = q * .356, b = .714 * s; P(xx, .442, b, .404, .069, .413); P(xx, .833, b + .171 * s, .405, .128, .062);
   for (const p of S2) P(xx + p * .169, .454, b + .171 * s, .046, .913, .052, oak), P(xx + p * .169, .205, b - .163 * s, .046, .42, .052, oak);
   if (!lite) for (let d = -1; d <= 1; d++) P(xx + d * .09, .626, b + .17 * s, .033, .325, .029);
  } else { P(0, .429, .73 * s, w, .095, .36, 0xb88250); for (const q of S2) P(a * q, .21, .73 * s, .114, .412, .318); }
 }
 k.box(x + dx, deck + .887, z, .151, .208, .107, 0x914b32); k.box(x + dx, deck + 1.013, z, .12, .046, .039, 0xf3eed9); (!lite || inside) && craft.cup(x - dx, deck + .784, z + .15);
}
function installHeritageKitchen(T, a) {
 const lite = !!a.lite, k = sportKit(T, a.scene, "Heritage Kitchen"), after = sportKit(T, a.after, "Heritage Kitchen \xB7 monsoon"), light = sportKit(T, a.present ?? a.scene, "Heritage Kitchen \xB7 lights"), { box, beam } = k;
 for (const g of [k.root, after.root, light.root]) g.position.set(X, 0, Z), g.userData.gradeAnchor = [X, Z];
 const mat = cafeSurfaces(k, lite), craft = cafeCraft(T, k, after, lite), contacts = [], bodies = [], block = (x, z, w, d, kind) => { bodies.push({ kind, x: X + x, z: Z + z, w, d }); a.block(X + x, Z + z, w, d, 0); };
 box(1.316, -.026, 6.075, 17.982, .154, 13.918, 0xa99078); building(k, mat, lite, block); westWall(k, mat, lite);
 for (const r of [[-7.55, -1.508, .173, !0], [1.508, 10.206, .173, !0], [-7.565, 2.144, 12.869, !1]]) fence(k, r[0], r[1], r[2], block, lite, r[3]);
 for (const s of S2) { const x = 1.544 * s; block(x, .9, .118, 1.485, "gate leaf"); for (const h of [.237, 1.637]) box(x, h, .89, .058, .064, 1.491, iron); for (let n = 0; n < 9; n++) box(x, .916, .21 + n * .174, .036, 1.426, .029, iron); }
 roofedTables(k, mat, block, contacts, { x: -4.898, z: 3.622, w: 5.352, d: 6.203, h: 2.883, c: 0x539673, post: sun });
 roofedTables(k, mat, block, contacts, { x: -2.93, z: 9.807, w: 9.151, d: 5.864, h: 2.808, c: 0xd26432, post: orange });
 for (const [x, z] of [[-4.93, 2.199], [-4.93, 5.282], [-5.16, 9.71], [-.725, 9.71]]) tables(k, mat, craft, x, z, !1, block, contacts, lite);
 for (const x of [4.228, 8.342]) for (const z of [2.551, 8.234]) tables(k, mat, craft, x, z, !0, block, contacts, lite);
 for (const [x, z] of [[-1.976, 1.064], [-1.878, 5.873], [1.37, 3.087], [-6.66, 11.712], [1.121, 11.876], [9.523, 1.298]]) { const d = z > 4 ? .771 : .574; block(x, z, d, d, "planter"); contacts.push([x, z, d, d]); craft.potted(x, z, z > 4); }
 block(-1.638, 3.178, .707, .707, "shade tree"); contacts.push([-1.638, 3.178, 1.23, 1.115]); box(-1.638, .227, 3.178, .703, .371, .702, 0x95633d); box(-1.638, .42, 3.178, .681, .042, .68, 0x524127); craft.tree(-1.638, 3.178);
 for (const [x, z, w, h, sh] of [[-4.878, 3.675, 4.7, 2.76, 0x4ca580], [-3.135, 9.817, 8.28, 2.73, 0xefaf3a], [.019, 1.974, 4.61, 3.03, 0xf3bd45]]) {
  const n = x < 0 ? 3 : 4, dz = x < 0 ? .1 : .7, pos = (u) => [x + w * (u - .5), h - .173 * Math.sin(PI * u), z + dz * (u - .5)];
  for (const p of [pos(0), pos(1)]) beam(p, x < 0 ? [p[0], h + (x < -4 ? .26 : .38), p[2]] : [p[0] < 0 ? -2.273 : 2.206, p[0] < 0 ? 2.816 : 3.136, p[2]], x < 0 ? .027 : .032, iron);
  for (let j = 0; j < n; j++) { const a2 = pos(j / n), b = pos((j + 1) / n), c = pos((j + .5) / n); beam(a2, c, .013, iron); beam(c, b, .013, iron); craft.silk(c[0], c[1] - .298, c[2], c[1], .794, j % 2 ? 0x4f9b78 : sh); }
 }
 for (const x of [4.167, 6.29, 8.417]) for (const z of [2.434, 5.104, 8.069]) craft.silk(x, 2.594, z, 3.198, x < 5 ? .93 : 1.08);
 for (const x of [3.34, 6.277, 9.186]) for (const z of [3.784, 7.012, 10.262]) box(x, 3.156, z, .674, .041, .196, cream), light.box(x, 3.123, z, .586, .026, .123, cream, 0, 0, 0, light.glowing);
 for (const z of [4.24, 7.18]) { box(5.263, 3.003, z, .076, .391, .076, iron); box(5.263, 2.844, z, .273, .138, .243, ink); for (let n = 0; n < 3; n++) { const u = n * TAU / 3 + .14 * z; box(5.263 + .355 * Math.sin(u), 2.816, z + .355 * Math.cos(u), .128, .036, .588, 0x6c533d, u, 0, .045); } }
 mat.floor("interlocking ochre pavers", !1, -7.67, -.89, 10.316, 13, .054, contacts); mat.floor("dining tile", !0, 2.216, .719, 10.21, 12.866, .061, contacts);
 for (const x of [3.065, 3.341, 5.052, 7.479, 7.722, 9.412]) craft.vines(x, 3.324, .264, .78);
 for (const x of [-7.17, -6.711, -4.976, -3.021, -2.891]) craft.vines(x, 1.373, 12.826, .92);
 for (const z of [1.48, 1.788, 3.458, 8.149, 9.28, 10.791]) craft.vines(2.037, 3.308, z, .93);
 return craft.end(), k.end(), after.end(), light.end(), { zones: [court, dining].map((o) => ({ ...o, bounds: o.bounds.slice() })), bodies, root: k.root, after: after.root, light: light.root };
}
export { HERITAGE_GATE, installHeritageKitchen };
