const PI = Math.PI, TAU = 2 * PI, S2 = [-1, 1], mid = (a, b) => (a + b) * .5, clamp01 = (v) => Math.max(0, Math.min(1, v)), clamp255 = (v) => Math.max(0, Math.min(255, Math.round(v))), lcg = (s) => () => (s = Math.imul(1664525, s) + 1013904223 >>> 0) / 4294967296, local2 = (cx, cz, yaw = 0) => {
 const c = Math.cos(yaw), s = Math.sin(yaw); return (u, v) => [cx + u * c + v * s, cz - u * s + v * c];
}, putAll = (fn, rows) => { for (const r of rows) fn(...r); };
const gMap = new WeakMap();
function geoCache(T) {
 let c = gMap.get(T); if (c) return c; const get = (k, mk) => c.m.get(k) ?? (c.m.set(k, mk()), c.m.get(k));
 const hip = () => {
  const A = [-.5, 0, -.5], B = [.5, 0, -.5], C = [.5, 0, .5], D = [-.5, 0, .5], L = [-.3, 1, 0], R = [.3, 1, 0], f = [A, L, B, L, R, B, D, C, L, L, C, R, D, L, A, C, B, R, A, B, D, B, C, D];
  return makeGeo(T, { p: f.flat(), uv: f.flatMap(([x, , z]) => [x + .5, z + .5]) });
 };
 c = {
  m: new Map(), get box() { return get("b", () => new T.BoxGeometry()); }, get plane() { return get("p", () => new T.PlaneGeometry(1, 1)); }, get hip() { return get("h", hip); },
  cyl: (n, rb = .5, open = !1, st = 0) => get(`c:${n}:${rb}:${+open}:${st}`, () => new T.CylinderGeometry(.5, rb, 1, n, 1, open, st)),
  ico: (r = .5, d = 0) => get(`i:${r}:${d}`, () => new T.IcosahedronGeometry(r, d)),
  dodec: (r = .5, d = 0) => get(`d:${r}:${d}`, () => new T.DodecahedronGeometry(r, d)),
  shaded: (k, mk, fn) => get("s:" + k, () => {
   const g = mk(), p = g.attributes.position, n = g.attributes.normal, a = [];
   for (let i = 0; i < p.count; i++) { const v = fn(p.getY(i), n ? n.getY(i) : 0); a.push(v, v, v); }
   return g.setAttribute("color", new T.Float32BufferAttribute(a, 3)), g;
  })
 }; return gMap.set(T, c), c;
}
function makeGeo(T, { p, uv, c = undefined, n = undefined, idx = undefined, box = !1, sphere = !0 }) {
 const g = new T.BufferGeometry();
 if (p) g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
 if (uv) g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
 if (c) g.setAttribute("color", new T.Float32BufferAttribute(c, 3));
 if (n) g.setAttribute("normal", new T.Float32BufferAttribute(n, 3));
 if (idx) g.setIndex(idx);
 if (!n) g.computeVertexNormals();
 return box && g.computeBoundingBox(), sphere && g.computeBoundingSphere(), g;
}
function makeTex(T, data, w, h, { name = undefined, repeat = !0, srgb = !1, aniso = undefined, fmt = T.RGBAFormat, type = undefined, unpack = undefined } = {}) {
 const t = new T.DataTexture(data, w, h, fmt, type);
 if (name) t.name = name; if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping;
 if (srgb) t.colorSpace = T.SRGBColorSpace; if (aniso) t.anisotropy = aniso; if (unpack) t.unpackAlignment = unpack;
 return t.magFilter = T.LinearFilter, t.minFilter = T.LinearMipmapLinearFilter, t.generateMipmaps = !0, t.needsUpdate = !0, t;
}
function pixelTex(T, w, h, fn, opts) {
 const d = new Uint8Array(w * h * 4);
 for (let y = 0, k = 0; y < h; y++) for (let x = 0; x < w; x++) {
  const v = fn(x, y); if (Array.isArray(v)) { d[k++] = clamp255(v[0]); d[k++] = clamp255(v[1]); d[k++] = clamp255(v[2]); d[k++] = v.length > 3 ? clamp255(v[3]) : 255; }
  else { const q = clamp255(v); d[k++] = q; d[k++] = q; d[k++] = q; d[k++] = 255; }
 }
 return makeTex(T, d, w, h, opts);
}
function makeCanvasTex(T, w, h, draw, { name = undefined, aniso = 4, srgb = !0 } = {}) {
 if (typeof document > "u") return null; const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const ctx = cv.getContext("2d"); if (!ctx) return null;
 draw(ctx, w, h); const t = new T.CanvasTexture(cv);
 return name && (t.name = name), srgb && (t.colorSpace = T.SRGBColorSpace), aniso && (t.anisotropy = aniso), t.needsUpdate = !0, t;
}
function instancer(T) {
 const v = new T.Vector3(), s = new T.Vector3(), q = new T.Quaternion(), e = new T.Euler(), m = new T.Matrix4(), d = new T.Vector3(), up = new T.Vector3(0, 1, 0), cm = new Map();
 const col = (c) => cm.get(c) ?? (cm.set(c, new T.Color(c)), cm.get(c));
 const compose = (x, y, z, w, h, dep, yaw = 0, rx = 0, rz = 0) => (q.setFromEuler(e.set(rx, yaw, rz, "YXZ")), m.compose(v.set(x, y, z), q, s.set(w, h, dep)).clone());
 const beam = (a, b, w, flat = w) => { d.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]); const l = d.length(); return l < 1e-4 ? null : (q.setFromUnitVectors(up, d.normalize()), m.compose(v.set((a[0] + b[0]) * .5, (a[1] + b[1]) * .5, (a[2] + b[2]) * .5), q, s.set(w, l, flat)).clone()); };
 const emit = (parent, geom, mat, items, { name = undefined, cast = !0, recv = !0, frozen = !1, unchanged = !1, culled = !0 } = {}) => {
  if (!items.length) return null; const o = new T.InstancedMesh(geom, mat, items.length);
  for (let i = 0; i < items.length; i++) o.setMatrixAt(i, items[i][0]), o.setColorAt(i, typeof items[i][1] == "object" ? items[i][1] : col(items[i][1]));
  if (name) o.name = name; o.castShadow = cast; o.receiveShadow = recv; o.frustumCulled = culled;
  if (unchanged) o.userData.leaveUnchanged = !0; if (frozen) o.matrixAutoUpdate = !1, o.updateMatrix();
  return o.computeBoundingSphere(), parent && parent.add(o), o;
 };
 return { col, compose, beam, emit };
}
export { PI, TAU, S2, mid, clamp01, clamp255, lcg, local2, putAll, geoCache, makeGeo, makeTex, pixelTex, makeCanvasTex, instancer };
