function materialPrng(seed) { let q = seed >>> 0; return () => (q = Math.imul(q, 1664525) + 1013904223 >>> 0) / 4294967296; }
function masonryCell(u, v, cols = 9, rows = 28) {
 const y = v * rows, row = Math.floor(y), x = u * cols + (row % 2 + 2) % 2 * 0.5; return { col: Math.floor(x), row, s: x - Math.floor(x), t: y - row };
}
function rgba(T, w, h, fill, srgb = !0) {
 const data = new Uint8Array(w * h * 4); fill(data, w, h); const tex = new T.DataTexture(data, w, h, T.RGBAFormat);
 return tex.colorSpace = srgb ? T.SRGBColorSpace : T.NoColorSpace, tex.wrapS = tex.wrapT = T.RepeatWrapping, tex.magFilter = T.LinearFilter, tex.minFilter = T.LinearMipmapLinearFilter, tex.generateMipmaps = !0, tex.needsUpdate = !0, tex.anisotropy = 4, tex;
}
const f = (x) => x - Math.floor(x);
function hash(x, y, s) { let b = Math.imul(x | 0, 73244475) ^ Math.imul(y | 0, 2654435769) ^ s; return b = Math.imul(b ^ b >>> 16, 295559667), ((b ^ b >>> 15) >>> 0) / 4294967295; }
function n(u, v, seed, period = 0) {
 let x = Math.floor(u), y = Math.floor(v), a = f(u), b = f(v); a = a * a * (3 - 2 * a), b = b * b * (3 - 2 * b);
 const g = (x2, y2) => hash(period ? (x2 % period + period) % period : x2, period ? (y2 % period + period) % period : y2, seed);
 let p = g(x, y) * (1 - a) + g(x + 1, y) * a, q = g(x, y + 1) * (1 - a) + g(x + 1, y + 1) * a; return p * (1 - b) + q * b;
}
function write(d, i, r, g, b, a = 255) { d[i] = Math.max(0, Math.min(255, r)), d[i + 1] = Math.max(0, Math.min(255, g)), d[i + 2] = Math.max(0, Math.min(255, b)), d[i + 3] = a; }
let swatches = {};
function setCampusSwatches(maps) { swatches = maps ?? {}; }
function swatchSample(name, u, v, fallback = 128) {
 const d = swatches[name]; if (!d || !Number.isFinite(u) || !Number.isFinite(v)) return fallback;
 const x = Math.min(255, Math.max(0, u * 256 | 0)), i = (Math.min(255, Math.max(0, v * 256 | 0)) * 256 + x) * 4; return 0.23 * d[i] + 0.66 * d[i + 1] + 0.11 * d[i + 2];
}
function mesh(T, name, p) { const m = new T.MeshStandardMaterial(p); return m.name = name, m; }
const concreteMaps = /* @__PURE__ */ new WeakMap();
function greyRgba(T, w, h, src) {
 return rgba(T, w, h, (d) => { for (let i = 0; i < src.length; i++) { const v = src[i]; write(d, i * 4, v, v, v); } }, !1);
}
function fairConcrete(T, { column = !1, wet = !1 } = {}) {
 if (!concreteMaps.has(T)) {
  const H = new Uint8Array(131072), R = new Uint8Array(256 * 512), map = rgba(T, 256, 512, (d) => {
   for (let y = 0; y < 512; y++) for (let x = 0; x < 256; x++) {
    const u = x / 256, v = y / 512, i = y * 256 + x, grain = hash(x, y, 35) - 0.5, broad = n(u * 6, v * 6, 51, 6) - 0.5, speck = n(u * 52, v * 52, 279, 52) - 0.5, section = y % 128 / 128, seam = Math.min(section, 1 - section) < 9e-3, streak = Math.max(0, n(u * 42, v * 6, 772, 42) - 0.54) * Math.max(0, Math.sin(v * Math.PI * 10 + u * 5)) * 0.52, pin = hash(x, y, 9) > 0.994, scan = swatchSample("concrete", u, v, 155) - 155, paint = 179 + broad * 16 + speck * 5 + grain * 8 + scan * 0.5 - streak * 61 - (pin ? 16 : 0) - (seam ? 10 : 0);
    write(d, i * 4, paint + 4, paint + 2, paint - 3), H[i] = 133 + grain * 24 + speck * 12 + scan * 0.34 - (pin ? 50 : 0) - (seam ? 32 : 0), R[i] = 214 + grain * 19 + broad * 23;
   }
  }), heights = greyRgba(T, 256, 512, H), roughness = greyRgba(T, 256, 512, R);
  concreteMaps.set(T, { map, heights, roughness });
 }
 const pack = concreteMaps.get(T), repeats = column ? [2, 2] : [1, 1], use = (t) => { const v = t.clone(); return v.repeat.set(...repeats), v.needsUpdate = !0, v; };
 return mesh(T, column ? "Unpainted cast concrete / colonnade" : "Unpainted cast concrete / fascia", {
  map: use(pack.map), bumpMap: use(pack.heights), roughnessMap: use(pack.roughness), color: wet ? "#b3b1a9" : "#f6f5f0", roughness: wet ? 0.71 : 1, metalness: 0, bumpScale: column ? 0.024 : 0.017,
  side: T.DoubleSide
 });
}
function runningBrick(T, { x = 1, y = 1 } = {}) {
 const heights = new Uint8Array(262144), rough = new Uint8Array(512 * 512), map = rgba(T, 512, 512, (d) => {
  for (let j = 0; j < 512; j++) for (let i = 0; i < 512; i++) {
   const u = i / 512, v = j / 512, k = j * 512 + i, { col, row, s, t } = masonryCell(u, v), grit = hash(i, j, 852) - 0.5, grains = n(u * 65, v * 65, 544, 65) - 0.5, tint = hash((col % 9 + 9) % 9, (row % 28 + 28) % 28, 71) - 0.5, irregular = 5e-3 * Math.sin((t * 7 + u * 12) * 6.283) + 5e-3 * grains, a = Math.min(s + irregular, 1 - s, t + irregular, 1 - t), joint = a < 0.057, arris = Math.min(1, Math.max(0, (a - 0.057) * 31)), orient = tint < 0 ? 1 - s : s, detail = swatchSample("clay", orient, t, 126) - 126, scale = tint * 31 + grains * 14 + grit * 9 + detail * 0.24;
   joint ? write(d, k * 4, 147 + grit * 20, 125 + grit * 20, 108 + grit * 17) : write(d, k * 4, 168 + scale + arris * 9, 112 + scale * 0.77 + arris * 6, 88 + scale * 0.7 + arris * 5), heights[k] = joint ? 66 + grit * 35 : 111 + arris * 58 + grains * 12 + grit * 14 + detail * 0.16, rough[k] = joint ? 229 : 203 + Math.round(tint * 24);
  }
 }), bump = greyRgba(T, 512, 512, heights), roughnessMap = greyRgba(T, 512, 512, rough);
 for (const m of [map, bump, roughnessMap]) m.repeat.set(x, y);
 return mesh(T, "Fired clay / recessed mortar", { map, bumpMap: bump, roughnessMap, roughness: 1, bumpScale: 0.034, side: T.DoubleSide });
}
let skies = /* @__PURE__ */ new WeakMap();
function skyReflection(T) {
 if (typeof document > "u") return null; if (skies.has(T)) return skies.get(T);
 const images = [(a, b) => [1, b, -a], (a, b) => [-1, b, a], (a, b) => [a, 1, -b], (a, b) => [a, -1, b], (a, b) => [a, b, 1], (a, b) => [-a, b, -1]].map((direction) => {
  const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"), im = g.createImageData(64, 64); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
   const [dx, dy, dz] = direction((x + 0.5) / 32 - 1, 1 - (y + 0.5) / 32), len = Math.hypot(dx, dy, dz), e = dy / len, u = dx / len, v = dz / len, horizon = Math.exp(-Math.abs(e) * 9), shade = e >= 0 ? 1 : 0.43 + 0.14 * n((u + 1) * 8, (v + 1) * 8, 55), cloud = e > 0 ? Math.max(0, n((u + 1) * 5 + e * 2, (v + 1) * 5, 13) - 0.55) * 90 : 0;
   write(im.data, (y * 64 + x) * 4, (117 + 99 * horizon + cloud) * shade, (169 + 52 * horizon + cloud) * shade, (212 + 16 * horizon + cloud) * shade);
  }
  return g.putImageData(im, 0, 0), c;
 }), tex = new T.CubeTexture(images); return tex.colorSpace = T.SRGBColorSpace, tex.needsUpdate = !0, skies.set(T, tex), tex;
}
const railMaps=new WeakMap();
function galvanisedRail(T) {
 const map = railMaps.get(T)??rgba(T, 128, 128, (d, w, h) => {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
   const u = x / w, v = y / h, flakes = Math.round(n(u * 17, v * 17, 214, 17) * 6) / 6, grain = hash(x, y, 92) - 0.5, p = 148 + 50 * flakes + grain * 13 + Math.sin(y * 2.2) * 3.2;
   write(d, (y * w + x) * 4, p, p + 2, p + 1);
  }
 }); railMaps.set(T,map); return mesh(T, "Hot-dip galvanized steel", { color: "#c6cdc9", map, roughness: 0.65, metalness: 0.59, envMap: skyReflection(T), envMapIntensity: 0.52, side: T.DoubleSide });
}
function gateGlass(T, damage = !1) {
 const map = rgba(T, 128, 256, (d, w, h) => {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
   const u = x / w, v = y / h, wet = n(u * 27, v * 5, 300), dirty = damage ? 0.64 * v * v + 0.27 * Math.max(0, wet - 0.42) : 0.13 * v * v + 0.085 * wet, spots = Math.max(0, n(u * 23, v * 42, 24) - 0.58) * (damage ? 1.25 : 0.16), k = Math.min(0.82, dirty + spots), r = 135 + 67 * k, g = 212 - 32 * k, b = 203 - 48 * k;
   write(d, (y * w + x) * 4, r, g, b, damage ? 108 + 88 * k : 161 + 41 * k);
  }
 }), opacity = damage ? 0.7 : 0.72, m = new T.MeshPhysicalMaterial({ name: damage ? "Rained-on teal glass" : "Clear teal laminated glass", color: damage ? "#81a59a" : "#436b62", map, envMap: skyReflection(T), envMapIntensity: damage ? 0.48 : 0.63, metalness: damage ? 0.17 : 0.25, roughness: damage ? 0.48 : 0.17, clearcoat: damage ? 0.13 : 0.62, clearcoatRoughness: damage ? 0.52 : 0.27, side: T.DoubleSide, transparent: !0, opacity, depthWrite: !1, forceSinglePass: !0 });
 return m.userData.phaseOpacity = opacity, m.userData.phaseKeepTransparent = !0, m;
}
function dampRind(T) {
 const map = rgba(T, 128, 256, (d, w, h) => {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
   const u = x / w, v = y / h, grain = hash(x, y, 44), c = n(u * 8, v * 8, 76, 8), drop = n(u * 28, v * 4, 62, 28), spread = 0.16 + 0.7 * c + 0.07 * drop, a = Math.max(0, Math.min(1, (spread - v) * 4)) * Math.min(0.89, 0.14 + grain * 0.3 + c * 0.57);
   write(d, (y * w + x) * 4, 54 + 30 * c, 61 + 32 * c, 39 + 25 * c, 170 * a);
  }
 }), m = mesh(T, "Aftermath / moss and capillary damp", {
  map, roughness: 0.82, transparent: !0, depthWrite: !1, side: T.FrontSide, polygonOffset: !0, polygonOffsetFactor: -2, polygonOffsetUnits: -2
 }); return m.userData.phaseOpacity = 0.9, m.userData.phaseKeepTransparent = !0, m;
}
function bayuPaving(T) {
 const map = rgba(T, 256, 256, (d, w, h) => {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
   const u = x / w, v = y / h, tileY = y % 64, joint = (x + (y / 64 | 0) % 2 * 32) % 64 === 0 || tileY === 0, detail = swatchSample("terrazzo", u, v, 154) - 154, v0 = joint ? 112 : 159 + detail * 0.8 + 4 * (hash(x / 64, y / 64, 22) - 0.5);
   write(d, (y * w + x) * 4, v0 + 4, v0 + 2, v0 - 4);
  }
 }), bumpMap = rgba(T, 256, 256, (d, w, h) => {
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
   const detail = swatchSample("terrazzo", x / w, y / h, 154) - 154, q = (x + (y / 64 | 0) % 2 * 32) % 64 === 0 || y % 64 === 0 ? 81 : 146 + detail * 0.5; write(d, (y * w + x) * 4, q, q, q);
  }
 }, !1); return mesh(T, "Bayu Walk terrazzo + recessed saw joints", { map, bumpMap, bumpScale: 0.014, roughness: 0.72, side: T.DoubleSide });
}
export { bayuPaving, dampRind, fairConcrete, galvanisedRail, gateGlass, masonryCell, materialPrng, runningBrick, setCampusSwatches, skyReflection, swatchSample };
