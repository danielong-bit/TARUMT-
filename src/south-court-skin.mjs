const PI = Math.PI, sequence = (seed) => () => (seed = Math.imul(1664525, seed) + 1013904223 >>> 0) / 4294967296;
function paint(ctx, index, r) {
 const full = index === 0, volley = index === 1, w = 512, h = full || volley ? 1024 : 512; ctx.fillStyle = volley ? "#ad5343" : full ? "#9f4d3f" : "#535c5d", ctx.fillRect(0, 0, 512, 1024);
 const x = full ? 34 : volley ? 62 : 24, y = full ? 68 : volley ? 126 : 32, width = w - 2 * x, length = h - 2 * y;
 ctx.fillStyle = volley ? "#58718a" : full ? "#406a75" : "#596165", ctx.fillRect(x, y, width, length), ctx.save(), ctx.translate(w / 2, h / 2), ctx.lineCap = "round", ctx.lineJoin = "round";
 const stripe = (c = "#f2f0df", sz = 3) => {
  ctx.strokeStyle = c, ctx.lineWidth = sz;
 }, line = (x1, y1, x2, y2) => {
  ctx.beginPath(), ctx.moveTo(x1, y1), ctx.lineTo(x2, y2), ctx.stroke();
 }, arc = (x2, y2, r2, a = 0, b = PI * 2) => {
  ctx.beginPath(), ctx.arc(x2, y2, r2, a, b), ctx.stroke();
 }, W = width * 0.5, L = length * 0.5; if (stripe(), ctx.strokeRect(-W, -L, width, length), volley) {
  for (const dy of [0, L / 3, -L / 3]) line(-W, dy, W, dy); for (const s of [-1, 1]) for (const sign of [-1, 1]) {
   for (let j = 0; j < 4; j++) line(s * (W + 4 + j * 9), sign * L / 3, s * (W + 8 + j * 9), sign * L / 3);
   line(s * (W - 1), sign * (L + 9), s * (W - 1), sign * (L + 17)), line(s * (W - 15), sign * (L + 9), s * (W - 15), sign * (L + 17));
  }
 } else {
  full && (stripe("#efcf6c", 2), ctx.strokeRect(-W + 30, -0.67 * L, 2 * W - 60, 1.34 * L), stripe("#ef8170", 2), line(-W, -0.34 * L, W, -0.34 * L), line(-W, 0.34 * L, W, 0.34 * L), stripe(), line(-W, 0, W, 0), arc(0, 0, 53));
  const baseline = full ? L : L - 1; for (const s of full ? [1, -1] : [1]) {
   ctx.save(), ctx.scale(1, s); const cy = -baseline + 48, free = -baseline + 167;
   ctx.fillStyle = full ? "#426279" : "#676a6b", ctx.fillRect(-69, -baseline + 2, 138, 164), stripe(), ctx.strokeRect(-69, -baseline, 138, 167);
   for (const u of [-1, 1]) { for (const py of [57, 83, 107, 134]) line(u * 69, -baseline + py, u * 78, -baseline + py); line(u * 197, -baseline, u * 197, cy + 25); }
   arc(0, free, 52, 0, PI), ctx.setLineDash([10, 11]), arc(0, free, 52, PI, 2 * PI), ctx.setLineDash([]), arc(0, cy, 199, 0.132, PI - 0.132), arc(0, cy, 36, 0, PI), line(-27, cy - 9, 27, cy - 9), ctx.restore();
  }
 }
 ctx.restore(); for (let i = 0; i < 70; i++) {
  const cx = r() * w, cy = r() * h, rad = 11 + r() * 92, haze = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
  haze.addColorStop(0, r() > 0.5 ? "rgba(32,28,26,.087)" : "rgba(241,217,193,.082)"), haze.addColorStop(1, "rgba(65,47,32,0)"), ctx.fillStyle = haze, ctx.fillRect(cx - rad, cy - rad, rad * 2, rad * 2);
 }
 for (let i = 0; i < 140; i++) {
  const cx = r() * w, cy = r() * h;
  ctx.beginPath(), ctx.ellipse(cx, cy, 1 + r() * 5, 3 + r() * 15, r() * PI, 0, 0.48 + 1.8 * r()), ctx.strokeStyle = i % 2 ? "rgba(35,27,24,.18)" : "rgba(222,211,188,.14)", ctx.lineWidth = 0.5 + r() * 1.6, ctx.stroke();
 }
 if (full || volley) {
  const shade = ctx.createLinearGradient(0, 0, w, 0); for (const [stop, alpha] of [[0, 0.24], [0.04, 0.07], [0.22, 0], [0.78, 0], [0.96, 0.06], [1, 0.22]])
   shade.addColorStop(stop, "rgba(32,25,22," + alpha + ")");
  ctx.fillStyle = shade, ctx.fillRect(0, 0, w, h);
 }
}
function localTexture(T, canvas, lite) {
 const map = new T.CanvasTexture(canvas); return map.colorSpace = T.SRGBColorSpace, map.anisotropy = lite ? 2 : 6, map.wrapS = map.wrapT = T.ClampToEdgeWrapping, map;
}
const skinCache = /* @__PURE__ */ new WeakMap();
function sharedCourts(T, a) {
 if (skinCache.has(a.scene)) return skinCache.get(a.scene); let map = null, bumpMap = null, metalRoof = null; const lite = !!a.lite, r = sequence(88897); if (typeof document < "u") {
  const c = document.createElement("canvas"), s = lite ? 0.5 : 1; c.width = 1536 * s, c.height = 1024 * s; const ctx = c.getContext("2d", { willReadFrequently: !0 }); ctx.scale(s, s); for (let i = 0; i < 3; i++)
   ctx.save(), ctx.translate(i * 512, 0), ctx.beginPath(), ctx.rect(0, 0, 512, 1024), ctx.clip(), paint(ctx, i, r), ctx.restore();
  const img = ctx.getImageData(0, 0, c.width, c.height), d = img.data, mono = new Uint8Array(c.width * c.height);
  for (let n = 0; n < mono.length; n++) { const g2 = (r() + r() - 1) * 21, base = 4 * n; d[base] += g2, d[base + 1] += g2, d[base + 2] += g2; mono[n] = 120 + g2 * 4; }
  ctx.putImageData(img, 0, 0), map = localTexture(T, c, lite), lite || (bumpMap = new T.DataTexture(mono, c.width, c.height, T.RedFormat), bumpMap.flipY = !0, bumpMap.minFilter = T.LinearMipmapLinearFilter, bumpMap.magFilter = T.LinearFilter, bumpMap.generateMipmaps = !0, bumpMap.needsUpdate = !0);
  const metal = document.createElement("canvas"); metal.width = 256, metal.height = 512; const g = metal.getContext("2d"); g.fillStyle = "#f9f8f2", g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 512; i += 16)
   g.fillStyle = "#d7d5d3", g.fillRect(0, i, 256, 3), g.fillStyle = "#b1ada6", g.fillRect(0, i + 3, 256, 1), g.fillStyle = "#fffcf9", g.fillRect(0, i + 4, 256, 2);
  for (let i = 0; i < 400; i++)
   g.fillStyle = r() > 0.5 ? "#6b483313" : "#f2efed19", g.fillRect(r() * 256, r() * 512, 8 + r() * 45, 1 + r() * 4);
  metalRoof = localTexture(T, metal, lite), metalRoof.wrapS = metalRoof.wrapT = T.RepeatWrapping;
 }
 const out = { map, bumpMap, metalRoof }; return skinCache.set(a.scene, out), out;
}
function attachPaint(w, a, { isGate = !1 } = {}) {
 const { map, bumpMap, metalRoof } = sharedCourts(w.T, a); if (w.mat("acrylic", { map, bumpMap, bumpScale: 0.015, metalness: 0.026, roughness: 0.64 }), isGate) {
  const m = a.canvasMat("hall roof bands", "#f3f2ee", (g, width, height) => {
   for (let i = 0; i < height; i += 8)
    g.fillStyle = "#d4d6d2", g.fillRect(0, i, width, 1), g.fillStyle = "#c3c2bf", g.fillRect(0, i + 1, width, 1), g.fillStyle = "#fffefa", g.fillRect(0, i + 2, width, 1);
  }); w.mat("roof", { map: m?.map ?? metalRoof, roughness: 0.69, metalness: 0.22 });
 } else w.mat("roof", { map: metalRoof, roughness: 0.69, metalness: 0.22 });
}
const deck = 0.086;
function courtSurface(w, type, x, z, width, depth, apron = 0.08, slabDepth = depth) {
 const { rect, quad } = w; rect("shade", x, 7e-3, z, width + apron, 0.124, slabDepth + apron, 10856088);
 const index = type === "basket" ? 0 : type === "volley" ? 1 : 2, top = index === 2 ? 0.5 : 1, lo = (index + 2e-3) / 3, hi = (index + 0.998) / 3, yaw = type === "half" ? Math.PI / 2 : 0, corner = (dx, dz) => [x + dx * Math.cos(yaw) + dz * Math.sin(yaw), deck, z - dx * Math.sin(yaw) + dz * Math.cos(yaw)], u = (yaw ? depth : width) / 2, v = (yaw ? width : depth) / 2;
 quad(
  "acrylic", corner(-u, -v), corner(-u, v), corner(u, v), corner(u, -v), w.mats.get("acrylic").map ? 16777215 : type === "half" ? 5527643 : type === "volley" ? 5402246 : 4483954, 1, 1, 1, "scene",
  [lo, 0.998, lo, 1 - top + 2e-3, hi, 1 - top + 2e-3, hi, 0.998]
 );
}
export { attachPaint, courtSurface, deck, sharedCourts };
