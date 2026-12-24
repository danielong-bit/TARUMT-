import { skyPath } from "./sports-plan.mjs";
const RINGS = [18, 21.5, 23, 24.5, 26, 26.14, 27.5, 29, 29.83, 30.26, 30.28], FLOOR = 0.039;
function apronGeometry(delta, lite = !1) {
 const xyz = [], triangles = [], edges = /* @__PURE__ */ new Map(), groups = [[], [], []], eps = lite ? 0.014 : 9e-3, vertex = (x, z) => {
  const h = delta(x, z); if (!Number.isFinite(h)) throw Error("Non-finite Arena apron grade"); return xyz.push([x, h, z]) - 1;
 }, point = (i, r) => vertex(...skyPath(i, r)), middle = vertex(0, 0); let previous; for (const r of RINGS) {
  const rim = Array.from({ length: 64 }, (_, i) => point(i, r)), stripe = r === 26.14 ? 2 : r === 30.26 ? 1 : 0; for (let i = 0; i < 64; i++) {
   const j = (i + 1) % 64; previous ? triangles.push([previous[i], rim[i], rim[j], stripe], [previous[i], rim[j], previous[j], stripe]) : triangles.push([middle, rim[i], rim[j], stripe]);
  }
  previous = rim;
 }
 const key = (a, b) => a < b ? a * 65536 + b : b * 65536 + a, midpoint = (a, b) => {
  const k = key(a, b); let i = edges.get(k); if (i !== void 0) return i; const p = xyz[a], q = xyz[b]; return i = vertex((p[0] + q[0]) * 0.5, (p[2] + q[2]) * 0.5), edges.set(k, i), i;
 }, length = (a, b) => (xyz[a][0] - xyz[b][0]) ** 2 + (xyz[a][2] - xyz[b][2]) ** 2, check = /* @__PURE__ */ new Map();
 function bent(a, b) {
  const k = key(a, b); if (check.has(k)) return check.get(k); const [x, y, z] = xyz[a], [X, Y, Z] = xyz[b], d = length(a, b); if (d < 64e-4) return !1;
  let split = Math.abs(delta((x + X) * 0.5, (z + Z) * 0.5) - (y + Y) * 0.5) > eps;
  return !split && d > 0.42 && (split = Math.abs(delta((3 * x + X) / 4, (3 * z + Z) / 4) - (3 * y + Y) / 4) > eps || Math.abs(delta((x + 3 * X) / 4, (z + 3 * Z) / 4) - (y + 3 * Y) / 4) > eps), check.set(k, split), split;
 }
 // Split at the grade breaklines before adaptive refinement. The Gate 1
 // shoulder is west of x=-15; a long triangle spanning that line can otherwise
 // interpolate the ramp's height into the independently level inner slab.
 function splitAt(faces, axis, value) {
  const clipped = new Map(), out = [];
  function intersection(i, j) {
   const k = key(i, j); if (clipped.has(k)) return clipped.get(k);
   const a = xyz[i], b = xyz[j], t = (value - a[axis]) / (b[axis] - a[axis]);
   const x = axis === 0 ? value : a[0] + (b[0] - a[0]) * t;
   const z = axis === 2 ? value : a[2] + (b[2] - a[2]) * t;
   const id = vertex(x, z); clipped.set(k, id); return id;
  }
  for (const face of faces) {
   const ids = face.slice(0, 3), m = face[3], offsets = ids.map(i => xyz[i][axis] - value);
   if (Math.min(...offsets) >= 0 || Math.max(...offsets) <= 0) { out.push(face); continue; }
   const lower = [], upper = [];
   for (let i = 0; i < 3; i++) {
    const j = (i + 1) % 3;
    if (offsets[i] <= 0) lower.push(ids[i]);
    if (offsets[i] >= 0) upper.push(ids[i]);
    if (offsets[i] * offsets[j] < 0) { const v = intersection(ids[i], ids[j]); lower.push(v); upper.push(v); }
   }
   for (const q of [lower, upper]) for (let i = 1; i + 1 < q.length; i++) out.push([q[0], q[i], q[i + 1], m]);
  }
  return out;
 }
 let active = splitAt(splitAt(triangles, 2, 32), 0, -15), rounds = 0;
 for (; rounds < 13; rounds++) {
  const cuts = /* @__PURE__ */ new Set(); for (const [a, b, c] of active) {
   const A = bent(a, b), B = bent(b, c), C = bent(c, a);
   if (!A && !B && !C) { const p = xyz[a], q = xyz[b], r = xyz[c], error = delta((p[0] + q[0] + r[0]) / 3, (p[2] + q[2] + r[2]) / 3) - (p[1] + q[1] + r[1]) / 3; if (Math.abs(error) < eps) continue; }
   const ab = length(a, b), bc = length(b, c), ca = length(c, a), longest = Math.max(ab, bc, ca);
   longest < 64e-4 || ((A || ab === longest) && cuts.add(key(a, b)), (B || bc === longest) && cuts.add(key(b, c)), (C || ca === longest) && cuts.add(key(c, a)));
  }
  if (!cuts.size) break; const refined = []; for (const face of active) {
   let [a, b, c, m] = face; const order = [a, b, c], hits = order.map((v, i) => cuts.has(key(v, order[(i + 1) % 3]))), count = hits.filter(Boolean).length;
   if (!count) { refined.push(face); continue; }
   const start = count === 2 ? (hits.indexOf(!1) + 1) % 3 : hits.indexOf(!0); [a, b, c] = [order[start], order[(start + 1) % 3], order[(start + 2) % 3]]; const h = midpoint(a, b);
   if (count === 1) { refined.push([a, h, c, m], [h, b, c, m]); continue; }
   const k = midpoint(b, c); if (refined.push([h, b, k, m]), count === 2)
    length(h, c) < length(a, k) ? refined.push([a, h, c, m], [h, k, c, m]) : refined.push([a, h, k, m], [a, k, c, m]);
   else { const l = midpoint(c, a); refined.push([a, h, l, m], [l, k, c, m], [h, k, l, m]); }
  }
  if (xyz.length > 3e4) throw Error("Arena trim exceeded vertex budget"); active = refined;
 }
 for (const [a, b, c, m] of active) groups[m].push(a, b, c); return { xyz, groups, faces: active.length, rounds };
}
function buildArenaApron(T, root, grade, mats, lite = !1) {
 const base = grade(0, 0), delta = (x, z) => grade(x, z) - base, { xyz, groups, faces, rounds } = apronGeometry(delta, lite), p = [], uv = []; for (const [x, y, z] of xyz)
  p.push(x, y + FLOOR, z), uv.push(x / 4.6, z / 4.6);
 const g = new T.BufferGeometry();
 g.setAttribute("position", new T.Float32BufferAttribute(p, 3)), g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)), g.setIndex(groups.flat()), g.computeVertexNormals(), g.computeBoundingSphere();
 for (let i = 0; i < groups.length; i++) {
  const piece = new T.BufferGeometry(); for (const [name, attr] of Object.entries(g.attributes)) piece.setAttribute(name, attr);
  piece.setIndex(groups[i]), piece.boundingSphere = g.boundingSphere.clone(); const mesh = new T.Mesh(piece, mats[i]);
  mesh.name = "Arena / grade-following apron " + i, mesh.receiveShadow = !0, root.add(mesh);
 }
 const summary = { vertices: xyz.length, faces, rounds, base, paving: FLOOR }; root.userData.arenaApron = summary;
 function footing(x, z) {
  const y = delta(x, z); let low = y; for (let i = 0; i < 12; i++) { const a = Math.PI * i / 6; low = Math.min(low, delta(x + Math.cos(a) * 0.53, z + Math.sin(a) * 0.53)); }
  return { y, low: low - 0.025 };
 }
 function rim(i, r, y) { return y < 0.1 || y > 5.6 || r < 26.2 || r > 27 || i < 30 || i > 36 ? r : r - (i === 30 || i === 36 ? 0.27 : 1.01); }
 function groundShade(x, z) { const y = delta(x, z); for (const [u, v] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) if (Math.abs(delta(x + u, z + v) - y) > 0.045) return null; return y + 0.046; }
 function groundLeaves(growth) {
  const leaves = growth.getObjectByName("Bayu \xB7 post-monsoon runners"); if (!leaves) return; const g2 = leaves.geometry, v = g2.attributes.position;
  for (let i = 0; i < v.count; i++) { const x = v.getX(i), y = v.getY(i), z = v.getZ(i); z > 32 && y < 1.28 && v.setY(i, y + delta(x, z)); }
  v.needsUpdate = !0, g2.computeBoundingSphere(), g2.computeVertexNormals();
 }
 return { delta, footing, rim, groundShade, groundLeaves };
}
export { apronGeometry, buildArenaApron };
