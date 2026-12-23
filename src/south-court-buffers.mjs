import { skyReflection } from "./campus-materials.mjs";
const waterMaps = /* @__PURE__ */ new WeakMap();
function capillary(T) {
 if (waterMaps.has(T)) return waterMaps.get(T);
 const n = 128, pixels = new Uint8Array(n * n * 4), { sin, cos, hypot, min, max } = Math, ramp = (x) => (x = min(1, max(0, x)), x * x * (3 - 2 * x)), spots = [
  [0.09, 0.05, 0.61, 0.5], [-0.36, -0.26, 0.35, 0.289], [-0.27, 0.31, 0.393, 0.342], [0.34, -0.44, 0.22, 0.277], [0.5, 0.227, 0.225, 0.345], [-0.7, -0.54, 0.073, 0.06], [0.31, 0.7, 0.124, 0.076]
 ]; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
  const u = 2 * (x + 0.5) / n - 1, v = 2 * (y + 0.5) / n - 1, i = (y * n + x) * 4, ripples = sin(13 * u + 3 * v) * cos(10 * v - u * 4) + 0.47 * sin(23 * u + 17 * v) + 0.24 * sin(44 * u - 39 * v), a = u + 0.028 * ripples + 0.033 * sin(7 * v + 2 * u), b = v + 0.031 * ripples + 0.019 * cos(17 * u - 8 * v);
  let inside = -3; for (const [cx, cy, sx, sy] of spots) inside = max(inside, 1 - hypot((a - cx) / sx, (b - cy) / sy)); const wet = ramp((inside + 0.065) * 12), skirt = ramp((inside + 0.272) * 4.5);
  pixels[i] = pixels[i + 1] = pixels[i + 2] = Math.round(255 * (wet * 0.69 + skirt * 0.29)), pixels[i + 3] = 255;
 }
 const map = new T.DataTexture(pixels, n, n, T.RGBAFormat);
 return map.generateMipmaps = !0, map.minFilter = T.LinearMipmapLinearFilter, map.magFilter = T.LinearFilter, map.needsUpdate = !0, waterMaps.set(T, map), map;
}
const ortho = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = (v, r) => {
 const f = r / Math.hypot(...v); return v.map((x) => x * f);
}, faces = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [3, 7, 6, 2], [1, 2, 6, 5], [0, 4, 7, 3]], tint = (c, s) => [c.r * s, c.g * s, c.b * s], colours = /* @__PURE__ */ new Map();
function gaugeMap(T, diamond) {
 const p = new Uint8Array(16384); for (let y = 0; y < 64; y++) for (let x = 0; x < 64; x++) {
  const i = (y * 64 + x) * 4, d = diamond ? Math.min(Math.abs((x + y + 64 / 2) % 64 - 64 / 2), Math.abs((x - y + 64 * 1.5) % 64 - 64 / 2)) : Math.min(x, y, 64 - x, 64 - y), ink = Math.max(0, Math.min(1, 3.1 - d));
  p[i] = p[i + 1] = p[i + 2] = Math.floor(255 * ink), p[i + 3] = 255;
 }
 const t = new T.DataTexture(p, 64, 64, T.RGBAFormat);
 return t.wrapS = t.wrapT = T.RepeatWrapping, t.generateMipmaps = !0, t.minFilter = T.LinearMipmapLinearFilter, t.magFilter = T.LinearFilter, t.needsUpdate = !0, t;
}
function courtBatches(T, a, tag, originX, originZ, gradeAnchor) {
 const lite = !!a.lite, src = /* @__PURE__ */ new Map(), mats = /* @__PURE__ */ new Map(), prefix = "South Courts / " + tag + " / ";
 function mat(k, o = {}) {
  const m = new T.MeshStandardMaterial({ name: prefix + k, vertexColors: !0, roughness: 0.79, metalness: 0.05, side: T.DoubleSide, ...o }); // Keep visible court sheets two-sided. Depth-only back-face casting keeps
  // the low sun from stamping triangular self-shadows onto the same fascia.
  if (["shade", "ceramic", "steel", "roof"].includes(k)) m.shadowSide = T.BackSide;
  return m.forceSinglePass = !0, mats.set(k, m), m;
 }
 mat("steel", { roughness: 0.68, metalness: 0.26 }), mat("frame", { roughness: 0.67, metalness: 0.17 }), mat("shade"), mat("ceramic"), mat("glass", { roughness: 0.24, transparent: !0, opacity: 0.34, depthWrite: !1 }), mat("link", { alphaMap: gaugeMap(T, !0), alphaTest: 0.32 }), mat("mesh", { alphaMap: gaugeMap(T, !1), alphaTest: 0.3 });
 const wet = mat("puddle", {
  roughness: 0.13, metalness: 0.035, transparent: !0, opacity: 0.61, depthWrite: !1, alphaMap: capillary(T), envMap: skyReflection(T), envMapIntensity: 0.67, polygonOffset: !0,
  polygonOffsetFactor: -1, polygonOffsetUnits: -1
 }); wet.userData.phaseOpacity = wet.opacity, wet.userData.phaseKeepTransparent = !0, mat("decay"); const buckets = [];
 function target(kind, time = "scene") {
  const key = time + ":" + kind; if (!src.has(key)) { const bin = { kind, time, xyz: [], rgb: [], uv: [], ids: [] }; src.set(key, bin), buckets.push(bin); }
  return src.get(key);
 }
 function quad(k, p, q, r, s, colour, scale = 1, u = 1, v = 1, time = "scene", tex) {
  const entry = target(k, time), i = entry.xyz.length / 3; colours.has(colour) || colours.set(colour, new T.Color(colour)); const rgb = tint(colours.get(colour), scale);
  entry.xyz.push(...p, ...q, ...r, ...s), entry.rgb.push(...rgb, ...rgb, ...rgb, ...rgb), entry.uv.push(...tex ?? [0, 0, 0, v, u, v, u, 0]), entry.ids.push(i, i + 1, i + 2, i, i + 2, i + 3);
 }
 function rect(k, x, y, z, w, h, d, colour, time = "scene") {
  const l = x - w / 2, r = x + w / 2, b = y - h / 2, t = y + h / 2, n = z - d / 2, f = z + d / 2, p = [[l, b, n], [r, b, n], [r, t, n], [l, t, n], [l, b, f], [r, b, f], [r, t, f], [l, t, f]];
  for (let j = 0; j < 6; j++) { const [i0, i1, i2, i3] = faces[j]; quad(k, p[i0], p[i1], p[i2], p[i3], colour, j === 2 ? 0.78 : 1, 1, 1, time); }
 }
 function rod(k, p, q, w, c, time = "scene") {
  const v = q.map((t, i) => t - p[i]), h = w * 0.5; if (Math.hypot(...v) < 1e-5) throw Error("Zero-length member in " + prefix);
  const u = norm(ortho(v, Math.abs(v[1]) > 0.95 * Math.hypot(...v) ? [1, 0, 0] : [0, 1, 0]), h), r = norm(ortho(v, u), h);
  for (const n of [u, r]) quad( k, p.map((f, i) => f - n[i]), q.map((f, i) => f - n[i]), q.map((f, i) => f + n[i]), p.map((f, i) => f + n[i]), c, 1, 1, 1, time );
 }
 const collisions = [];
 function block(x, z, w, d, note) {
  const bx = originX + x, bz = originZ + z; if (![bx, bz, w, d].every(Number.isFinite) || Math.min(w, d) <= 0) throw Error("Invalid " + note);
  a.block(bx, bz, w, d), collisions.push({ x: bx, z: bz, w, d, note });
 }
 function finish() {
  const report = { meshes: 0, triangles: 0, bytes: 0, collision: collisions }; for (const { kind, time, xyz, rgb, uv, ids } of buckets) {
   if (!a[time]) continue; const g = new T.BufferGeometry(); for (const [attr, list, n] of [["position", xyz, 3], ["color", rgb, 3], ["uv", uv, 2]])
    g.setAttribute(attr, new T.Float32BufferAttribute(list, n));
   g.setIndex(ids), g.computeVertexNormals(), g.computeBoundingSphere(); const mesh = new T.Mesh(g, mats.get(kind));
   mesh.name = prefix + kind + " / " + time, mesh.position.set(originX, 0, originZ), mesh.receiveShadow = !0, gradeAnchor && (mesh.userData.gradeAnchor = gradeAnchor), mesh.castShadow = ["steel", "roof", "shade", "ceramic"].includes(kind), a[time].add(mesh), report.meshes++, report.triangles += ids.length / 3, report.bytes += g.index.array.byteLength + Object.values(g.attributes).reduce((n, k) => n + k.array.byteLength, 0);
  }
  return report;
 }
 return { T, lite, rect, quad, rod, block, mat, mats, finish };
}
export { courtBatches };
