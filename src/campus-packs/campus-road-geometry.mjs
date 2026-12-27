import { entryPavingCuts } from "../block-l/front-pocket.mjs";
import { rimbaEastToeCut } from "../rimba-east-toe.mjs";
import { dist } from "./campus-road-math.mjs";
import { TAU, clamp255, makeGeo, makeTex } from "./pack-util.mjs";
const frame = (o, h = 0) => { const c = Math.cos(h), s = Math.sin(h); return (u, v) => [o[0] + u * c + v * s, o[1] - u * s + v * c]; };
const pt = (p, y) => [p[0], y, p[1]];
const streetMaps = new WeakMap();
function roadTextures(T, lite) {
 let cache = streetMaps.get(T); if (!cache) streetMaps.set(T, cache = new Map());
 if (!cache.has(lite)) {
  const A = new Uint8Array(262144), nz = (x, y) => { let h = Math.imul(x + 347, 2654435769) ^ Math.imul(y + 113, 1315423911); h ^= h >>> 15; h = Math.imul(2246822507, h); return ((h ^ h >>> 13) >>> 0) / 4294967296; };
  for (let y = 0; y < 256; y++) for (let x = 0; x < 256; x++) {
   const val = (pr, sd) => { const u = x * pr / 256, v = y * pr / 256, i0 = u | 0, j0 = v | 0, a = (u - i0) ** 2 * (3 - 2 * (u - i0)), b = (v - j0) ** 2 * (3 - 2 * (v - j0)), n = (ix, iy) => nz(ix % pr + sd, iy % pr + sd); return (1 - b) * ((1 - a) * n(i0, j0) + a * n(i0 + 1, j0)) + b * ((1 - a) * n(i0, j0 + 1) + a * n(i0 + 1, j0 + 1)); };
   const st = nz(x, y), fn = val(106, 951), nu = val(17, 775), br = val(4, 712), dn = Math.max(0, .35 - fn) * 126 + Math.max(0, .06 - st) * 610;
   const gr = Math.min(249, Math.max(43, 208 + (st - .5) * 67 + (fn - .5) * 54 + (nu - .5) * 23 + (br - .5) * 20 - dn)), i = (y * 256 + x) * 4;
   A[i] = gr + 3; A[i + 1] = gr + 1; A[i + 2] = gr - 4; A[i + 3] = 255;
  }
  const detail = makeTex(T, A, 256, 256, { name: "Hand seeded road chips", srgb: true, aniso: lite ? 2 : 8 });
  const micro = lite ? null : detail.clone(); if (micro) micro.colorSpace = T.NoColorSpace, micro.needsUpdate = true;
  const dt = new Uint8Array(36864);
  for (let y = 0; y < 96; y++) for (let x = 0; x < 96; x++) {
   const i = (y * 96 + x) * 4, a = Math.imul(x + 5, 2226301937) ^ Math.imul(y + 23, 693913161), v = 236 + ((a ^ a >>> 11) & 15) + 2 * Math.sin(y * TAU / 3);
   dt[i] = clamp255(v - 3); dt[i + 1] = clamp255(v - 1); dt[i + 2] = clamp255(v); dt[i + 3] = 255;
  }
  cache.set(lite, { detail, micro, metal: makeTex(T, dt, 96, 96, { name: "Folded sheet / muted powder coat" }) });
 }
 return cache.get(lite);
}
function roadWriter(T, a, { cell = 66 } = {}) {
 const { detail, micro, metal } = roadTextures(T, !!a.lite), pcs = new Map(), cols = new Map(), cm = { vertexColors: true, roughness: .93, side: T.DoubleSide };
 const surface = new T.MeshStandardMaterial({ ...cm, name: "asphalt", map: detail, bumpMap: micro, bumpScale: .026 }); surface.color.setRGB(1.24, 1.24, 1.24);
 const vert = new T.MeshStandardMaterial({ ...cm, name: "Campus street fixtures", roughness: .74, map: metal });
 const smooth = new T.MeshStandardMaterial({ ...cm, name: "Enamel / galvanized finish", roughness: .34, metalness: .14 });
 const wet = new T.MeshStandardMaterial({ ...cm, name: "Wet aggregate / wet streaks", roughness: .23, metalness: .04, map: detail, bumpMap: micro, bumpScale: .011 });
 let coach = false;
 const withCoachDetail = (fn) => { const p = coach; coach = true; try { return fn(); } finally { coach = p; } };
 const grp = (p, m) => { const k = (coach ? "BayCoach@" : "") + Math.floor(p[0] / cell) + ":" + Math.floor(p[2] / cell) + ":" + m; let g = pcs.get(k); if (!g) pcs.set(k, g = { key: k, mode: m, p: [], uv: [], rgb: [], idx: [] }); return g; };
 const emitFace = (vs, c, m = 0, f = 1) => {
  const g = grp(vs[0], m), n = g.p.length / 3, cl = cols.get(c) ?? (cols.set(c, new T.Color(c)), cols.get(c));
  const tl = m ? .8 : Math.max(cl.r, cl.g, cl.b) > .45 ? .71 : Math.max(cl.r, cl.g, cl.b) > .17 ? 1.08 : 2.68;
  vs.forEach(([x, y, z], i) => { const k = Array.isArray(f) ? f[i] : f; g.p.push(x, y, z); g.rgb.push(cl.r * k, cl.g * k, cl.b * k); g.uv.push((x - .23 * z + .33 * y) / tl, (.23 * x + z + .54 * y) / tl); });
  for (let j = 1; j + 1 < vs.length; j++) g.idx.push(n, n + j, n + j + 1);
 };
 const cuts = [...entryPavingCuts, ...a.scene.userData?.libraryPavingCuts ?? [], { west: -121.54, east: -119.39, north: 1.7, south: 25.5 }, { west: -119.39, east: -102.3, north: 1.26, south: 2.94 }].map((r) => [[0, r.west, 1], [0, r.east, -1], [2, r.north, 1], [2, r.south, -1]]);
 const toe = rimbaEastToeCut; cuts.push([[2, toe.north, 1], [2, toe.south, -1], [0, toe.west, 1], [0, toe.east, -1]]);
 const half = (vs, ax, bd, sd) => {
  if (!vs.length) return vs; const out = []; let pv = vs.at(-1), dp = (pv[ax] - bd) * sd;
  for (const cr of vs) { const dc = (cr[ax] - bd) * sd; if (dc < 0 != dp < 0) { const t = dp / (dp - dc); out.push(pv.map((v, i) => i === ax ? bd : v + t * (cr[i] - v))); } dc >= 0 && out.push(cr); pv = cr; dp = dc; }
  return out.filter((p, i) => { const q = out[(i + 1) % out.length]; return Math.fround(p[0]) !== Math.fround(q[0]) || Math.fround(p[1]) !== Math.fround(q[1]) || Math.fround(p[2]) !== Math.fround(q[2]); });
 };
 const area = (vs) => vs.length >= 3 && Math.abs(vs.reduce((A, p, i) => { const q = vs[(i + 1) % vs.length]; return A + p[0] * q[2] - p[2] * q[0]; }, 0)) > 1e-10;
 const face = (vs, c, m = 0, f = 1, fc = 0) => {
  if (!a.highRelief || m !== 0 && m !== 4 || vs.some((p) => Math.abs(p[1]) > .25)) return emitFace(vs, c, m, f);
  let ct = fc; for (; ct < cuts.length; ct++) { const pl = cuts[ct]; if (pl.every(([ax, bd, sd]) => vs.some((p) => (p[ax] - bd) * sd > 1e-8)) && !(ct === cuts.length - 1 && !area(pl.reduce((p, x) => half(p, ...x), vs)))) break; }
  if (ct === cuts.length) return emitFace(vs, c, m, f);
  let inn = vs.map((p, j) => [...p, Array.isArray(f) ? f[j] : f]);
  for (const [ax, bd, sd] of cuts[ct]) { const out = half(inn, ax, bd, -sd); area(out) && face(out, c, m, out.map((p) => p[3]), ct + 1); inn = half(inn, ax, bd, sd); if (inn.length < 3) break; }
 };
 const top = (pts, h, c, m = 0, f = 1) => {
  const [a0, b, c0] = pts, cr = (b[0] - a0[0]) * (c0[1] - a0[1]) - (b[1] - a0[1]) * (c0[0] - a0[0]); if (Math.abs(cr) < 1e-9) return;
  if (pts.length === 4) { const d = pts[3]; if (((c0[0] - a0[0]) * (d[1] - a0[1]) - (c0[1] - a0[1]) * (d[0] - a0[0])) * cr < 0) return top([a0, b, c0], h, c, m, f), top([a0, c0, d], h, c, m, f); }
  const vs = pts.map((p) => pt(p, h)); cr > 0 && vs.reverse(); face(vs, c, m, f);
 };
 const rect = (f, u, v, w, d, y, c, m = 0, fc = 1) => { const x = w * .5, z = d * .5; top([f(u - x, v - z), f(u - x, v + z), f(u + x, v + z), f(u + x, v - z)], y, c, m, fc); };
 const line = (A, B, w, y, c, m = 0, f = 1) => { const ln = dist(A, B); if (ln < 1e-4) return; const dx = (B[1] - A[1]) * w * .5 / ln, dz = (A[0] - B[0]) * w * .5 / ln; top([[A[0] - dx, A[1] - dz], [B[0] - dx, B[1] - dz], [B[0] + dx, B[1] + dz], [A[0] + dx, A[1] + dz]], y, c, m, f); };
 const prism = (pts, bt, y, c, m = 1, f = 1, bs = true) => { top(pts, y, c, m, f); bs && face(pts.map((q) => pt(q, bt)).reverse(), c, m, f * .71); pts.forEach((A, i) => { const B = pts[(i + 1) % pts.length]; face([pt(A, bt), pt(B, bt), pt(B, y), pt(A, y)], c, m, f * (i % 2 ? .93 : .86)); }); };
 const box = (f, u, v, y, w, d, h, c, m = 1, fc = 1, bs = true) => { const x = w * .5, z = d * .5; prism([f(u - x, v - z), f(u - x, v + z), f(u + x, v + z), f(u + x, v - z)], y - h * .5, y + h * .5, c, m, fc, bs); };
 const post = (f, u, v, y, w, d, h, c, m = 1, pd = true) => { box(f, u, v, y + h * .5, w, d, h, c, m); pd && box(f, u, v, y + .084, w + .13, d + .13, .168, 9868936, 1); const p = f(u, v), a1 = f(u, v + 1); a.block?.(p[0], p[1], w + .035, d + .035, Math.atan2(a1[0] - p[0], a1[1] - p[1])); };
 const finish = () => {
  const st = { triangles: 0, drawables: 0, vertices: 0, bytes: 0 };
  for (const { key, mode, p, uv, rgb, idx } of pcs.values()) {
   const g = makeGeo(T, { p, uv, c: rgb, idx, box: true });
   const o = new T.Mesh(g, mode === 0 ? surface : mode === 2 ? smooth : mode === 4 ? wet : vert);
   o.name = "Campus streets / " + key; o.receiveShadow = !key.startsWith("BayCoach@"); o.castShadow = mode !== 0 && mode !== 4;
   (mode === 3 || mode === 4 ? a.after : a.scene).add(o);
   st.triangles += idx.length / 3; st.drawables++; st.vertices += p.length / 3; st.bytes += g.index.array.byteLength + Object.values(g.attributes).reduce((r, b) => r + b.array.byteLength, 0);
  }
  return st;
 };
 return { face, top, rect, line, prism, box, post, finish, withCoachDetail, lite: !!a.lite, graded: !!a.highRelief };
}
export { frame, pt, roadWriter };
