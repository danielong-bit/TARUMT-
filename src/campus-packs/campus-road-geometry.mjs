import { entryPavingCuts } from "../block-l/front-pocket.mjs";
import { rimbaEastToeCut } from "../rimba-east-toe.mjs";
import { dist } from "./campus-road-math.mjs";
const frame = (origin, heading = 0) => {
 const c = Math.cos(heading), s = Math.sin(heading); return (u, v) => [origin[0] + u * c + v * s, origin[1] - u * s + v * c];
}, pt = (p, y) => [p[0], y, p[1]];
function relief(T, lite) {
 const A = new Uint8Array(262144), noise = (x, y) => {
  let h = Math.imul(x + 347, 2654435769) ^ Math.imul(y + 113, 1315423911); return h ^= h >>> 15, h = Math.imul(2246822507, h), ((h ^ h >>> 13) >>> 0) / 4294967296;
 }; for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
  const value = (period, seed) => {
   const u = x * period / 256, v = y * period / 256, i2 = Math.floor(u), j = Math.floor(v), a = (u - i2) ** 2 * (3 - 2 * (u - i2)), b = (v - j) ** 2 * (3 - 2 * (v - j)), n = (ix, iy) => noise(ix % period + seed, iy % period + seed);
   return (1 - b) * ((1 - a) * n(i2, j) + a * n(i2 + 1, j)) + b * ((1 - a) * n(i2, j + 1) + a * n(i2 + 1, j + 1));
  }, stone = noise(x, y), fine = value(106, 951), nu = value(17, 775), broad = value(4, 712), dent = Math.max(0, 0.35 - fine) * 126 + Math.max(0, 0.06 - stone) * 610, t = 208 + (stone - 0.5) * 67 + (fine - 0.5) * 54 + (nu - 0.5) * 23 + (broad - 0.5) * 20 - dent, grain = Math.min(249, Math.max(43, t)), i = (y * 256 + x) * 4;
  A[i] = grain + 3, A[i + 1] = grain + 1, A[i + 2] = grain - 4, A[i + 3] = 255;
 }
 const map = new T.DataTexture(A, 256, 256, T.RGBAFormat);
 return map.name = "Hand seeded road chips", map.wrapS = map.wrapT = T.RepeatWrapping, map.magFilter = T.LinearFilter, map.minFilter = T.LinearMipmapLinearFilter, map.generateMipmaps = !0, map.colorSpace = T.SRGBColorSpace, map.anisotropy = lite ? 2 : 8, map.needsUpdate = !0, map;
}
function galvanizing(T) {
 const data = new Uint8Array(36864); for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) {
  const i = (y * 96 + x) * 4, a = Math.imul(x + 5, 2226301937) ^ Math.imul(y + 23, 693913161), v = 236 + ((a ^ a >>> 11) & 15) + 2 * Math.sin(y * 2 * Math.PI / 3);
  data[i] = v - 3, data[i + 1] = v - 1, data[i + 2] = v, data[i + 3] = 255;
 }
 const m = new T.DataTexture(data, 96, 96, T.RGBAFormat);
 return m.name = "Folded sheet / muted powder coat", m.wrapS = m.wrapT = T.RepeatWrapping, m.magFilter = T.LinearFilter, m.minFilter = T.LinearMipmapLinearFilter, m.generateMipmaps = !0, m.needsUpdate = !0, m;
}
// Writers own their materials and geometry, but every sector uses the same
// seeded grain. Generate and upload it once per Three namespace and preset.
const streetMaps = new WeakMap();
function roadTextures(T, lite) {
 if (!streetMaps.has(T)) streetMaps.set(T, new Map());
 const cache = streetMaps.get(T);
 if (!cache.has(lite)) {
  const detail = relief(T, lite), micro = lite ? null : detail.clone();
  if (micro) { micro.colorSpace = T.NoColorSpace; micro.needsUpdate = true; }
  cache.set(lite, {detail, micro, metal: galvanizing(T)});
 }
 return cache.get(lite);
}
function roadWriter(T, a, { cell = 66 } = {}) {
 const {detail, micro, metal} = roadTextures(T, !!a.lite), pieces = /* @__PURE__ */ new Map(), colors = /* @__PURE__ */ new Map(), common = { vertexColors: !0, roughness: 0.93, side: T.DoubleSide };
 const surface = new T.MeshStandardMaterial({ ...common, name: "asphalt", map: detail, bumpMap: micro, bumpScale: 0.026 });
 surface.color.setRGB(1.24, 1.24, 1.24);
 const vertical = new T.MeshStandardMaterial({ ...common, name: "Campus street fixtures", roughness: 0.74, map: metal }), smooth = new T.MeshStandardMaterial({ ...common, name: "Enamel / galvanized finish", roughness: 0.34, metalness: 0.14 }), wet = new T.MeshStandardMaterial({ ...common, name: "Wet aggregate / wet streaks", roughness: 0.23, metalness: 0.04, map: detail, bumpMap: micro, bumpScale: 0.011 });
 // Isolate the layover coach from unrelated fixtures when switching its shadow receiver.
 let coachDetail = false;
 function withCoachDetail(draw) {
  const previous = coachDetail; coachDetail = true;
  try { return draw(); } finally { coachDetail = previous; }
 }
 function group(p, mode) {
  const ix = Math.floor(p[0] / cell), iz = Math.floor(p[2] / cell), key = (coachDetail ? "BayCoach@" : "") + ix + ":" + iz + ":" + mode;
  return pieces.has(key) || pieces.set(key, { key, mode, p: [], uv: [], rgb: [], idx: [] }), pieces.get(key);
 }
 function tint(value) { return colors.has(value) || colors.set(value, new T.Color(value)), colors.get(value); }
 function emitFace(verts, color, mode = 0, factor = 1) {
  const first = verts[0], g = group(first, mode); let n = g.p.length / 3;
  const col = tint(color), tile = mode === 0 ? Math.max(col.r, col.g, col.b) > 0.45 ? 0.71 : Math.max(col.r, col.g, col.b) > 0.17 ? 1.08 : 2.68 : 0.8; for (const [x, y, z] of verts) {
   const k = Array.isArray(factor) ? factor[g.p.length / 3 - n] : factor;
   g.p.push(x, y, z), g.rgb.push(col.r * k, col.g * k, col.b * k), g.uv.push((x - 0.23 * z + 0.33 * y) / tile, (0.23 * x + z + 0.54 * y) / tile);
  }
  for (let j = 1; j + 1 < verts.length; j++) g.idx.push(n, n + j, n + j + 1);
 }
 const entryPlanes = [
  ...entryPavingCuts, ...a.scene.userData?.libraryPavingCuts ?? [], { west: -121.54, east: -119.39, north: 1.7, south: 25.5 }, { west: -119.39, east: -102.3, north: 1.26, south: 2.94 }
 ].map((r) => [[0, r.west, 1], [0, r.east, -1], [2, r.north, 1], [2, r.south, -1]]), toe = rimbaEastToeCut;
 entryPlanes.push([[2, toe.north, 1], [2, toe.south, -1], [0, toe.west, 1], [0, toe.east, -1]]);
 function half(vertices, axis, bound, side) {
  if (!vertices.length) return vertices; const out = []; let prev = vertices.at(-1), dp = (prev[axis] - bound) * side; for (const cur of vertices) {
   const dc = (cur[axis] - bound) * side; if (dc < 0 != dp < 0) { const t = dp / (dp - dc); out.push(prev.map((v, i) => i === axis ? bound : v + t * (cur[i] - v))); }
   dc >= 0 && out.push(cur), prev = cur, dp = dc;
  }
  return out.filter((p, i) => {
   const q = out[(i + 1) % out.length]; return Math.fround(p[0]) !== Math.fround(q[0]) || Math.fround(p[1]) !== Math.fround(q[1]) || Math.fround(p[2]) !== Math.fround(q[2]);
  });
 }
 const hasPavingArea = (verts) => verts.length >= 3 && Math.abs(verts.reduce((A, p, i) => { const q = verts[(i + 1) % verts.length]; return A + p[0] * q[2] - p[2] * q[0]; }, 0)) > 1e-10;
 function face(verts, color, mode = 0, factor = 1, firstCut = 0) {
  if (a.highRelief !== !0 || mode !== 0 && mode !== 4 || verts.some((p) => Math.abs(p[1]) > 0.25))
   return emitFace(verts, color, mode, factor);
  let cut = firstCut; for (; cut < entryPlanes.length; cut++) {
   const planes2 = entryPlanes[cut];
   if (planes2.every(([axis, bound, side]) => verts.some((p) => (p[axis] - bound) * side > 1e-8)) && !(cut === entryPlanes.length - 1 && !hasPavingArea(planes2.reduce((p, plane) => half(p, ...plane), verts))))
    break;
  }
  if (cut === entryPlanes.length) return emitFace(verts, color, mode, factor); const planes = entryPlanes[cut]; let inner = verts.map((p, j) => [...p, Array.isArray(factor) ? factor[j] : factor]);
  for (const [axis, bound, side] of planes) {
   const outside = half(inner, axis, bound, -side);
   if (hasPavingArea(outside) && face(outside, color, mode, outside.map((p) => p[3]), cut + 1), inner = half(inner, axis, bound, side), inner.length < 3) break;
  }
 }
 function top(points, height, color, mode = 0, factor = 1) {
  const [a2, b, c] = points, cross = (b[0] - a2[0]) * (c[1] - a2[1]) - (b[1] - a2[1]) * (c[0] - a2[0]); if (Math.abs(cross) < 1e-9) return; if (points.length === 4) {
   const d = points[3];
   if (((c[0] - a2[0]) * (d[1] - a2[1]) - (c[1] - a2[1]) * (d[0] - a2[0])) * cross < 0) { top([a2, b, c], height, color, mode, factor), top([a2, c, d], height, color, mode, factor); return; }
  }
  const verts = points.map((p) => pt(p, height)); cross > 0 && verts.reverse(), face(verts, color, mode, factor);
 }
 function rect(f, u, v, width, depth, y, color, mode = 0, factor = 1) {
  const x = width * 0.5, z = depth * 0.5; top([f(u - x, v - z), f(u - x, v + z), f(u + x, v + z), f(u + x, v - z)], y, color, mode, factor);
 }
 function line(A, B, w, y, color, mode = 0, factor = 1) {
  const len = dist(A, B); if (len < 1e-4) return; const dx = (B[1] - A[1]) * w * 0.5 / len, dz = (A[0] - B[0]) * w * 0.5 / len;
  top([[A[0] - dx, A[1] - dz], [B[0] - dx, B[1] - dz], [B[0] + dx, B[1] + dz], [A[0] + dx, A[1] + dz]], y, color, mode, factor);
 }
 function prism(points, bottom, y, color, mode = 1, factor = 1, base = !0) {
  top(points, y, color, mode, factor), base && face(points.map((q) => pt(q, bottom)).reverse(), color, mode, factor * 0.71); for (let i = 0; i < points.length; i++) {
   const A = points[i], B = points[(i + 1) % points.length]; face([pt(A, bottom), pt(B, bottom), pt(B, y), pt(A, y)], color, mode, factor * (i % 2 ? 0.93 : 0.86));
  }
 }
 function box(f, u, v, y, w, d, h, color, mode = 1, factor = 1, base = !0) {
  const x = w * 0.5, z = d * 0.5; prism([f(u - x, v - z), f(u - x, v + z), f(u + x, v + z), f(u + x, v - z)], y - h * 0.5, y + h * 0.5, color, mode, factor, base);
 }
 function post(f, u, v, y, w, d, h, color, mode = 1, pad = !0) {
  box(f, u, v, y + h * 0.5, w, d, h, color, mode), pad && box(f, u, v, y + 0.084, w + 0.13, d + 0.13, 0.168, 9868936, 1); const p = f(u, v), a1 = f(u, v + 1);
  a.block?.(p[0], p[1], w + 0.035, d + 0.035, Math.atan2(a1[0] - p[0], a1[1] - p[1]));
 }
 function finish() {
  const stats = { triangles: 0, drawables: 0, vertices: 0, bytes: 0 }; for (const { key, mode, p, uv, rgb, idx } of pieces.values()) {
   const g = new T.BufferGeometry();
   g.setAttribute("position", new T.Float32BufferAttribute(p, 3)), g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)), g.setAttribute("color", new T.Float32BufferAttribute(rgb, 3)), g.setIndex(idx), g.computeVertexNormals(), g.computeBoundingBox(), g.computeBoundingSphere();
   const obj = new T.Mesh(g, mode === 0 ? surface : mode === 2 ? smooth : mode === 4 ? wet : vertical);
   obj.name = "Campus streets / " + key, obj.receiveShadow = !key.startsWith("BayCoach@"), obj.castShadow = mode !== 0 && mode !== 4, (mode === 3 || mode === 4 ? a.after : a.scene).add(obj), stats.triangles += idx.length / 3, stats.drawables++, stats.vertices += p.length / 3, stats.bytes += g.index.array.byteLength + Object.values(g.attributes).reduce((r, b) => r + b.array.byteLength, 0);
  }
  return stats;
 }
 return { face, top, rect, line, prism, box, post, finish, withCoachDetail, lite: a.lite === !0, graded: a.highRelief === !0 };
}
export { frame, pt, roadWriter };
