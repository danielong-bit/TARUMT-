import { malinjaPoint, MALINJA_TURN } from "./malinja-profile.mjs";
const tau = 2 * Math.PI, seeded = (state = 129943) => () => (state = Math.imul(state, 1664525) + 1013904223 >>> 0) / 4294967296, add = (a, b, d = 1) => a.map((n, k) => n + b[k] * d), unit = (a) => {
 const k = Math.hypot(...a) || 1; return a.map((n) => n / k);
}, cross = ([x, y, z], [u, v, w]) => [y * w - z * v, z * u - x * w, x * v - y * u];
function texture(T) {
 const rgba = new Uint8Array(65536), rng = seeded(88217); for (let i = 0; i < 16384; i++) { const a = 218 + 32 * rng() - (rng() < 0.02 ? 36 : 0); rgba.set([a + 2, a + 1, a, 255], i * 4); }
 const tex = new T.DataTexture(rgba, 128, 128, T.RGBAFormat);
 return tex.wrapS = tex.wrapT = T.RepeatWrapping, tex.generateMipmaps = !0, tex.minFilter = T.LinearMipmapLinearFilter, tex.magFilter = T.LinearFilter, tex.name = "Malinja / seeded mineral flecks", tex.needsUpdate = !0, tex;
}
function malinjaKit(T, a, baseY = 0) {
 const groups = [a.scene, a.after ?? a.scene].map((root, i) => {
  const g = new T.Group();
  return g.name = "Malinja / " + (i ? "rain" : "public street"), g.position.y = baseY, g.userData.malinja = !0, g.userData.leaveUnchanged = !0, g.userData.fixedSitePad = !0, root.add(g), g;
 }), grain = texture(T), bins = /* @__PURE__ */ new Map(), tints = /* @__PURE__ */ new Map(), rng = seeded(4671383), mats = [
  new T.MeshStandardMaterial({ name: "Jalan Malinja 2 / paving", map: grain, vertexColors: !0, side: T.DoubleSide, roughness: 0.94 }),
  new T.MeshStandardMaterial({ name: "Taman Bunga Raya / plaster & leaves", map: grain, vertexColors: !0, side: T.DoubleSide, roughness: 0.84 }),
  new T.MeshStandardMaterial({ name: "Malinja / coated frames", vertexColors: !0, side: T.DoubleSide, roughness: 0.42, metalness: 0.12 }),
  new T.MeshStandardMaterial({ name: "Malinja / wet verge", map: grain, vertexColors: !0, side: T.DoubleSide, roughness: 0.2, metalness: 0.09 })
 ]; a.scene.traverse?.((o) => { !mats[4] && o.material?.map?.name === "Arrival \xB7 raintree sprays" && o.material.vertexColors && (mats[4] = o.material); });
 const stats = { triangles: 0, drawables: 0, vertices: 0, bytes: 0, barriers: 0, signs: 0 };
 function face(c, pts, m = 1, gain = 1) {
  const key = (pts[0][2] < 38 ? 0 : pts[0][2] < 73 ? 1 : 2) + ":" + m; bins.has(key) || bins.set(key, { p: [], uv: [], rgb: [], ix: [], m });
  const { p, uv, rgb, ix } = bins.get(key), n = p.length / 3; tints.has(c) || tints.set(c, new T.Color(c)); const col = tints.get(c); let i = 0; for (const [r, y, s] of pts) {
   const [x, z] = malinjaPoint(r, s), k = Array.isArray(gain) ? gain[i++] : gain;
   if (m === 4) { const j = p.length / 3 - n; uv.push(+(j === 1 || j === 2), +(j > 1)); } else uv.push((r + 0.13 * s + 0.42 * y) / 2.4, (s - 0.13 * r + 0.73 * y) / 2.4);
   p.push(x, y, z), rgb.push(col.r * k, col.g * k, col.b * k);
  }
  for (let j = 2; j < pts.length; j++) ix.push(n, n + j - 1, n + j);
 }
 function box(r, y, s, w, h, d, c, m = 1, v = 1) {
  const x = r - w / 2, X = r + w / 2, z = s - d / 2, Z = s + d / 2, L = y - h / 2, H = y + h / 2, A = [x, L, z], B = [x, L, Z], C = [X, L, Z], D = [X, L, z], E = [x, H, z], F = [x, H, Z], G = [X, H, Z], I = [X, H, z];
  face(c, [E, F, G, I], m, v), face(c, [D, C, B, A], m, v * 0.58), face(c, [A, B, F, E], m, v * 0.92), face(c, [D, I, G, C], m, v * 0.94), face(c, [A, E, I, D], m, v), face(c, [B, C, G, F], m, v * 0.91);
 }
 function rod(a2, b, r, c, m = 1, n = 5, r2 = r) {
  const axis = unit(add(b, a2, -1)), u = unit(cross(axis, Math.abs(axis[1]) > 0.875 ? [1, 0, 0] : [0, 1, 0])), v = cross(axis, u), q = (p, k, w) => add(add(p, u, w * Math.cos(k * tau / n)), v, w * Math.sin(k * tau / n));
  for (let k = 0; k < n; k++) face(c, [q(a2, k, r), q(a2, k + 1, r), q(b, k + 1, r2), q(b, k, r2)], m, 0.98 - 0.062 * (k % 3));
 }
 function block(r, s, w, d, angle = 0) { const [x, z] = malinjaPoint(r, s); a.block?.(x, z, w, d, MALINJA_TURN + angle), stats.barriers++; }
 function sign(label, r, y, s, w, h, background, color = "#fffcec", angle = Math.PI) {
  const [x, z] = malinjaPoint(r, s), obj = a.sign?.(label, x, y, z, w, h, { background, color, yaw: MALINJA_TURN + angle });
  obj?.isObject3D && (obj.name = "Malinja / " + label, groups[0].add(obj), stats.signs++);
 }
 function finish() {
  for (const [key, { p, uv, rgb, ix, m }] of bins) {
   const geo = new T.BufferGeometry(); geo.setAttribute("position", new T.Float32BufferAttribute(p, 3)), geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
   const colors = new Uint8Array(rgb.length); for (let i = 0; i < rgb.length; i++) colors[i] = Math.round(Math.min(1, Math.max(0, rgb[i])) * 255);
   geo.setAttribute("color", new T.BufferAttribute(colors, 3, !0)), geo.setIndex(ix), geo.computeVertexNormals(); const values = geo.attributes.normal.array, normals = new Int8Array(values.length);
   for (let i = 0; i < values.length; i++) normals[i] = Math.round(values[i] * 127);
   geo.setAttribute("normal", new T.BufferAttribute(normals, 3, !0)), geo.computeBoundingBox(), geo.computeBoundingSphere(); const mesh = new T.Mesh(geo, mats[m]);
   mesh.name = "Malinja / batch " + key, mesh.receiveShadow = !0, mesh.castShadow = m === 1 || m === 2, groups[m === 3 ? 1 : 0].add(mesh), stats.drawables++, stats.triangles += ix.length / 3, stats.vertices += p.length / 3, stats.bytes += geo.index.array.byteLength + Object.values(geo.attributes).reduce((n, attr) => n + attr.array.byteLength, 0);
  }
  return stats;
 }
 return { face, box, rod, block, sign, rng, groups, finish, sprays: !!mats[4], lite: !!a.lite };
}
export { malinjaKit, seeded };
