import { addInteriors } from "./interior-mapping.mjs";
import { PI, TAU, S2, clamp255, geoCache, makeGeo, makeTex, lcg, instancer } from "./pack-util.mjs";
function paintStudy(c, id) {
 const n = id % 6, o = id * 5 % 7, ink = "#293f44", gr = "#4c5b5f", sl = "#9d8775", pp = "#fbf8ef";
 const col = [["#c3714e", "#9bb5a3"], ["#63716c", "#d8ba89"], ["#496479", "#afbed2"], ["#a7a86e", "#636e74"], ["#a46456", "#c8b9a2"], ["#51646a", "#a7b859"]][n];
 const r = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
 const pth = (ps, f, w = 1, fl = 0) => {
  c.beginPath(); ps.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p));
  fl ? (c.closePath(), c.fillStyle = f, c.fill()) : (c.lineWidth = w, c.strokeStyle = f, c.stroke());
 };
 const lbl = (t, x, y, s, f = gr) => { c.fillStyle = f; c.textAlign = "left"; c.textBaseline = "alphabetic"; c.font = `600 ${s}px sans-serif`; c.fillText(t, x, y); };
 const plan = (x, y, w, h) => {
  c.save(); c.translate(x, y); c.scale(w / 82, h / 66); r(0, 0, 82, 66, "#e6e7dd");
  for (let i = 0; i < 6; i++) pth([[4, 6 + i * 11], [78, 6 + i * 11]], "#faf7ee", .8);
  const sp = 13 + n * 1.25;
  for (let i = 0; i < 3; i++) {
   const u = 5 + i * 24, z = 8 + (o + i) % 3 * 6;
   r(u, z, sp, 30, "#fffef9"); r(u, z + 23, sp, 7, col[i % 2]);
   pth([[u + sp * .5, z], [u, z], [u, z + 30], [u + sp, z + 30], [u + sp, z + 4]], ink, 1.3);
   pth([[u, z + 11], [u + sp * .76, z + 11]], sl, 1.2); pth([[u + sp * .34, z + 11], [u + sp * .34, z + 19]], sl, .8);
   c.beginPath(); c.arc(u + 5, z + 18, 3, 0, TAU); c.stroke();
  }
  pth([[2, 56], [68, 56], [76, 60]], col[1], 1.5);
  for (let j = 0; j < 4; j++) r(4 + 3 * j, 62, 3, 1.2, j % 2 ? ink : pp);
  c.restore();
 };
 const view = (x, y, w, h) => {
  c.save(); c.translate(x, y); c.scale(w / 152, h / 95); r(0, 0, 152, 95, pp);
  pth([[4, 65], [91, 40], [144, 60], [63, 89]], "#d9ded6", 1, 1);
  const P = (u, v, z) => [9 + u + v, 63 + .38 * u - .28 * v - z];
  const vol = (u, v, z, wd, dp, hg, k) => {
   const a = P(u, v, z), b = P(u + wd, v, z), d = P(u + wd, v + dp, z), e = P(u, v, z + hg), f = P(u + wd, v, z + hg), g = P(u + wd, v + dp, z + hg), h = P(u, v + dp, z + hg);
   pth([a, b, f, e], col[k], 1, 1); pth([b, d, g, f], gr, 1, 1); pth([e, f, g, h], k ? "#abbdb4" : "#d4bda3", 1, 1);
   pth([a, b, d, g, h, e, a], ink, .48); pth([e, f, b], ink, .48);
   if (hg > 5) for (let j = 2; j < dp - 1; j += 3.7) pth([P(u + wd, v + j, z + 1), P(u + wd, v + j, z + hg - 1)], pp, .66);
  };
  for (let k = 0; k < 3; k++) {
   const v = 3 + k * 25, h = 6 + (k + n) % 3 * 5.5;
   vol(0, v, 0, 56, 19, 2.6, 1); vol(5 + k % 2 * 10, v + 2, 2.6, 25 + n * 2, 15, h, 0);
   (k + n) % 2 || vol(8 + k % 2 * 10, v + 1, h + 4.5, 29 + n * 2, 17, 1.7, 1);
  }
  for (let j = 0; j < 7; j++) pth([P(61, 3 + j * 11, 0), P(61, 3 + j * 11, 7)], sl, .83);
  c.restore();
 };
 const cols = (x, y, w) => { for (let k = 0; k < 3; k++) for (let j = 0; j < 4; j++) r(x + k * w / 3, y + j * 2.9, w / 3 - 4 - (j * 5 + n + k) % 5 * .9, .86, "#909389"); };
 const T = ["Shaded court", "Rain garden", "Market canopy", "Library steps", "Social porch", "Lantern roof"];
 r(0, 0, 320, 200, "#e4e2d8"); r(6, 6, 308, 187, pp); r(6, 6, 53, 3, col[0]); r(60, 6, 30, 3, col[1]);
 lbl(`0${n + 1}  /  ${T[n]}`, 13, 23, 12, ink); lbl("STUDIO     04", 264, 22, 6);
 n % 2 ? (plan(13, 32, 101, 83), view(119, 32, 184, 93)) : (view(13, 32, 181, 92), plan(199, 32, 105, 84));
 cols(n % 2 ? 13 : 197, 120, 106); cols(n % 2 ? 120 : 15, 127, 177);
 for (let k = 0; k < 3; k++) {
  const s = 13 + k * 99; r(s, 148, 92, 24, k % 2 ? "#dfe6df" : "#ebe6dd");
  for (let j = 0; j < 5; j++) {
   const t = 4 + (j * 3 + n + k) % 5 * 2.8; r(s + 3 + j * 17, 169 - t, 16, t, col[(j + k) % 2]);
   for (let f = 1; f < 5; f++) r(s + 3 + j * 17 + f * 2.9, 170 - t, 1, t - 1, ink);
  }
  r(s + 1, 169, 90, 1.2, gr); cols(s, 177, 92);
 }
}
function paintStall(c, id) {
 const tn = ["#9d5138", "#49635c", "#af8e50", "#6c4533", "#4d6659", "#365b65", "#aa6a4b", "#795543"][id % 8];
 const r = (x, y, w, h, f) => { c.fillStyle = f; c.fillRect(x, y, w, h); };
 const ov = (x, y, w, h, f) => { c.beginPath(); c.ellipse(x, y, w, h, 0, 0, TAU); c.fillStyle = f; c.fill(); };
 r(0, 0, 320, 104, "#4d4b41"); r(4, 4, 312, 95, "#303e3d"); r(6, 8, 308, 5, "#cec6b0");
 for (let k = 0; k < 3; k++) {
  const x = 57 + k * 103, ml = (id + k) % 4;
  r(x - 45, 16, 90, 72, "#efe6ce"); r(x - 45, 16, 90, 16, tn);
  c.fillStyle = "#fff9de"; c.font = "600 10px sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(["NASI", "MI", "TEH", "KUIH"][ml], x, 24);
  ov(x, 60, 31, 19, "#c6c3ae"); ov(x, 58, 31, 19, "#f5f5e6"); ov(x, 58, 26, 15, tn);
  if (ml === 2) r(x - 12, 42, 24, 23, "#f0e9d3"), ov(x, 42, 12, 5, "#d8cab5"), ov(x, 42, 10, 4, "#793d23");
  else for (let i = 0; i < 15; i++) {
   const t = i * 2.391 + ml, u = i % 7 / 7;
   ov(x + Math.cos(t) * u * 21, 58 + Math.sin(t) * u * 10, 5.5 + ml, 2.7, ["#c9a359", "#d6903f", "#a75b30", "#698047", "#f0e4bc"][i % 5]);
  }
 }
 r(6, 91, 308, 4, "#877b6b");
}
function shadedGlazing(T) {
 const d = new Uint8Array(81920);
 for (let y = 0; y < 128; y++) for (let x = 0; x < 160; x++) {
  const u = (x + .5) / 160, v = (y + .5) / 128, j = (y * 160 + x) * 4;
  const sx = Math.min(u, 1 - u, Math.abs(u - .5)), sy = Math.min(v, 1 - v, Math.abs(v - .78));
  let m = (v < .78 ? .176 + .365 * v : .287 + .066 * Math.sin(y * .75)) + .026 * Math.sin(v * 6.28 + u * .86) + .008 * Math.sin(v * 24 + u * 6) + .012 * Math.sin(1.62 * x + .005 * y) * Math.min(1, v * 5) + (u > .5 ? .009 : -.026);
  if (sx < .025 || sy < .032) m = .074;
  if (sx < .017 || sy < .022) m = .64;
  if (sx < .008 || sy < .011) m = .83;
  if (v >= .955 || v < .015) m *= .49;
  if (u > .05 && u < .07 && v > .335 && v < .53) m = .82;
  d[j] = clamp255(m * 244); d[j + 1] = clamp255(m * 250); d[j + 2] = clamp255(m * 255); d[j + 3] = 255;
 }
 const map = makeTex(T, d, 160, 128, { name: "Frame and glass / transom", aniso: 2, repeat: false });
 return new T.MeshStandardMaterial({ name: "Infill / transom", roughness: .285, metalness: .075, map, emissive: 5927032, emissiveMap: map, emissiveIntensity: .18 });
}
function fernRosette(T, lite) {
 const xyz = [], uv = [], idx = [], col = [];
 const pt = (x, y, z, t, sh) => { xyz.push(x, y, z); uv.push(.5 + x * .8, .5 + z * .8); const q = sh * (.58 + .44 * t); col.push(q * .94, q, Math.min(.99, q * .79)); return xyz.length / 3 - 1; };
 const lv = lite ? 5 : 7, st = lite ? 7 : 10;
 for (let i = 0; i < lv; i++) {
  const a = i * 2.399964, s = Math.sin(a), c = Math.cos(a), h = .425 + .3 * (i % 3) / 2, ln = .445 + .142 * Math.sin(1.12 * i + .1);
  const P = (t, q = 0, dr = 0) => { const d = ln * (.16 * t + .84 * t * t), cv = Math.sin(PI * t) * .08; return [d * c - (q + cv) * s, h * (1.84 * t - 1.03 * t * t) - dr, d * s + (q + cv) * c]; };
  let pr;
  for (let j = 0; j <= st; j++) {
   const t = j / st, w = .0047 * (1 - .61 * t), p = pt(...P(t, -w), t, .97), q = pt(...P(t, w), t, .97);
   if (j) idx.push(pr, p, q, pr, q, pr + 1);
   pr = p;
   if (j >= 2 && j < st) for (const fl of S2) {
    const wf = fl * (.12 * Math.sin(PI * t) + .012), u = Math.min(1, t + .078);
    const b = pt(...P(t - .028), t, .8), r = pt(...P(u * .52 + t * .48, wf * .57, -.012), u, .97), wg = pt(...P(u, wf, .022), t, 1), tl = pt(...P(Math.min(1, t + .066)), t, .92);
    idx.push(b, r, wg, wg, r, tl);
   }
  }
  const j = pt(...P(.886, -.026), .89, 1); pt(...P(.98), 1, .95); pt(...P(.886, .026), .89, 1); idx.push(j, j + 1, j + 2);
 }
 return makeGeo(T, { p: xyz, uv, c: col, idx });
}
export function infillKit(T, a, map) {
 const I = instancer(T), gc = geoCache(T), rand = lcg(109131517), grp = new Map(), plq = [], n = 128, buf = new Uint8Array(n * n * 4);
 for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
  const j = (y * n + x) * 4, t = 249 - Math.floor(rand() * 9 + Math.sin(x * .22 + Math.sin(y * .1) * .3) ** 2 * 3);
  buf[j] = buf[j + 1] = buf[j + 2] = t; buf[j + 3] = 255;
 }
 const patina = makeTex(T, buf, n, n, { repeat: true });
 const shell = new T.MeshStandardMaterial({ name: "Infill / mineral wash", map: patina, roughness: .83 });
 const glass = addInteriors(T, shadedGlazing(T), true), sash = new T.Color("#9fb5bb"), fern = fernRosette(T, a.lite);
 const foliage = new T.MeshStandardMaterial({ name: "Infill / shaded fern", side: T.DoubleSide, roughness: .78, vertexColors: true });
 const geos = { box: gc.box, disc: gc.cyl(12), rod: gc.cyl(7), hip: gc.hip, fern };
 const push = (mat, hex, label, anchor) => {
  let b = grp.get(label);
  if (!b) grp.set(label, b = { geometry: geos[label] || geos.box, finish: label === "glass" ? glass : label === "fern" ? foliage : shell, items: [] });
  b.items.push([mat, label === "glass" ? I.col(hex).clone().lerp(sash, .61) : I.col(hex), anchor]);
 };
 function local(px, py, ang = 0, lift = 0, pin = false) {
  const [cx, cz] = map(px, py), c = Math.cos(ang), s = Math.sin(ang), anchor = pin ? [cx, cz] : undefined;
  const point = (u, z) => [cx + u * c + z * s, cz - u * s + z * c];
  const block = (u, z, w, d, r = 0) => a.block(...point(u, z), w, d, ang + r);
  const put = (u, y, z, w, h, d, hex, r = 0, rx = 0, rz = 0, kind = "box") => {
   if (!(w > 0 && h > 0 && d > 0)) throw Error("Nonpositive infill dimension " + [px, py, u, y, z, w, h, d]);
   const [x, k] = point(u, z);
   push(I.compose(x, y + lift, k, w, h, d, ang + r, rx, rz), hex, kind, anchor);
  };
  return {
   point, point3: (x, y, z) => [point(x, z)[0], y + lift, point(x, z)[1]], block, put,
   wall: (x, y, z, w, h, d, hex, yaw = 0) => { put(x, y, z, w, h, d, hex, yaw); block(x, z, w, d, yaw); },
   pane: (x, y, z, w, h, d, hex = "#334c55", yaw = 0) => put(x, y, z, w, h, d, hex, yaw, 0, 0, "glass"),
   cylinder: (x, y, z, w, h, d, hex) => put(x, y, z, w, h, d, hex, 0, 0, 0, "disc"),
   roof: (x, y, z, w, h, d, hex, r = 0) => put(x, y, z, w, h, d, hex, r, 0, 0, "hip"),
   beam: (p, t, d, hex) => {
    const [x, z] = point(p[0], p[2]), [xx, zz] = point(t[0], t[2]), m = I.beam([x, p[1] + lift, z], [xx, t[1] + lift, zz], d);
    m && push(m, hex, "rod", anchor);
   },
   slab: (u, z, w, d, hex = "#b0a99f", top = .098) => {
    const [x, k] = point(u, z); a.box(x, lift + top - .052, k, w, .104, d, a.mat("Infill slab", hex), ang); put(u, top + .005, z, w - .02, .01, d - .02, hex);
   },
   word: (text, u, y, z, w, h, bg = "#215253", fg = "#faf4dd", r = 0, type = "name") => {
    const [x, k] = point(u, z); plq.push({ x, y: y + lift, z: k, w, h, bg, fg, text, angle: ang + r, type, anchor });
   }
  };
 }
 function signage() {
  if (!plq.length) return;
  if (typeof document > "u") { for (const p of plq) a.sign(p.text, p.x, p.y, p.z, p.w, p.h, { background: p.bg, color: p.fg, yaw: p.angle }); return; }
  const cv = document.createElement("canvas"), cw = 320, rh = 104, cols = 5;
  plq.sort((x, y) => +(y.type === "crit") - +(x.type === "crit"));
  const cut = Math.ceil(plq.filter((p) => p.type === "crit").length / cols) * cols;
  cv.width = cols * cw; cv.height = (cut / cols + Math.ceil(plq.length / cols)) * rh;
  if (cv.height > 2048) throw Error("Campus signage atlas exceeds 2048px; size or split before adding more");
  const ctx = cv.getContext("2d"), pos = [], uv = [], idx = [];
  plq.forEach(({ x, y, z, w, h, bg, fg, text, angle, type }, i) => {
   const c = i % cols, r = Math.floor(i / cols), u0 = c * cw, ch = (i < cut ? 2 : 1) * rh, v0 = (r + Math.min(r, cut / cols)) * rh;
   ctx.save(); ctx.translate(u0, v0); ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, ch);
   if (type === "crit") ctx.scale(cw / 320, ch / 200), paintStudy(ctx, i);
   else if (type === "stall") ctx.scale(cw / 320, ch / 104), paintStall(ctx, i);
   else if (type === "faculty") {
    ctx.fillStyle = fg; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = "600 24px sans-serif";
    text.split("|").forEach((ln, k) => ctx.fillText(ln, cw * .5, ch * (.295 + k * .41), cw - 22));
   } else {
    ctx.fillStyle = fg; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.font = `600 ${(type === "banner" ? 54 : 61) * ch / 104}px Arial, sans-serif`;
    ctx.fillText(text, cw * .5, ch * .52, cw - 25);
    type === "banner" && (ctx.fillStyle = "#dda55f", ctx.fillRect(0, ch - 8, cw, 8));
   }
   ctx.restore();
   for (const [dx, dy] of [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]]) {
    pos.push(x + Math.cos(angle) * w * dx, y + h * dy, z - Math.sin(angle) * w * dx);
    uv.push((u0 + 4 + (dx + .5) * (cw - 8)) / cv.width, 1 - (v0 + 4 + (.5 - dy) * (ch - 8)) / cv.height);
   }
   idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3);
  });
  const tex = new T.CanvasTexture(cv); tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 4;
  const g = makeGeo(T, { p: pos, uv, idx });
  const signs = new T.Mesh(g, new T.MeshStandardMaterial({ name: "Infill / wayfinding and exhibits", map: tex, roughness: .79 }));
  signs.name = "Campus / directory and exhibition decals"; signs.receiveShadow = true;
  if (a.highRelief && typeof a.gradePlaque == "function") {
   const v = g.attributes.position;
   plq.forEach(({ x, z, anchor }, i) => { const l = anchor ? a.gradePlaque(...anchor) : a.gradePlaque(x, z); for (let j = i * 4; j < i * 4 + 4; j++) v.setY(j, v.getY(j) + l); });
   v.needsUpdate = true; g.computeBoundingSphere(); signs.userData.leaveUnchanged = true;
  }
  a.scene.add(signs);
 }
 function finish() {
  let count = 0;
  for (const [name, { geometry, finish: mat, items }] of grp) {
   const mesh = new T.InstancedMesh(geometry, mat, items.length);
   items.forEach(([m, c], i) => { mesh.setMatrixAt(i, m); mesh.setColorAt(i, c); });
   if (items.some((x) => x[2])) mesh.userData.instanceGradePads = items.map((x) => x[2]);
   mesh.name = "Campus / infill " + name; mesh.frustumCulled = true;
   mesh.castShadow = name !== "rod" && name !== "fern" && name !== "glass"; mesh.receiveShadow = true;
   mesh.computeBoundingSphere(); a.scene.add(mesh); count += items.length;
  }
  signage();
  return { count, labels: plq.length };
 }
 return { local, finish, rand };
}
