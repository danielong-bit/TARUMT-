import { addTerraces, HOME_START, HOME_PITCH, HOME_COUNT } from "./malinja-homes.mjs";
import { addMalinjaStreet } from "./malinja-street.mjs";
import { MALINJA_LANDING, MALINJA_TURN, malinjaPoint } from "./malinja-profile.mjs";
import { TAU, clamp255, lcg, makeTex } from "./pack-util.mjs";
const add = (a, b, d = 1) => a.map((n, k) => n + b[k] * d);
const unit = (a) => { const k = Math.hypot(...a) || 1; return a.map((n) => n / k); };
const cross = ([x, y, z], [u, v, w]) => [y * w - z * v, z * u - x * w, x * v - y * u];
function malinjaKit(T, a, baseY) {
 const groups = [a.scene, a.after ?? a.scene].map((root, i) => {
  const g = new T.Group(); g.name = "Malinja / " + (i ? "rain" : "public street");
  g.position.y = baseY; g.userData.malinja = g.userData.leaveUnchanged = g.userData.fixedSitePad = true;
  return root.add(g), g;
 });
 const rgba = new Uint8Array(65536), gr = lcg(88217);
 for (let i = 0; i < 16384; i++) { const v = 218 + 32 * gr() - (gr() < .02 ? 36 : 0); rgba.set([v + 2, v + 1, v, 255], i * 4); }
 const grain = makeTex(T, rgba, 128, 128, { name: "Malinja / seeded mineral flecks", repeat: true });
 const bins = new Map(), tints = new Map(), rng = lcg(4671383);
 const mats = [
  new T.MeshStandardMaterial({ name: "Jalan Malinja 2 / paving", map: grain, vertexColors: true, side: T.DoubleSide, roughness: .94 }),
  new T.MeshStandardMaterial({ name: "Taman Bunga Raya / plaster & leaves", map: grain, vertexColors: true, side: T.DoubleSide, roughness: .84 }),
  new T.MeshStandardMaterial({ name: "Malinja / coated frames", vertexColors: true, side: T.DoubleSide, roughness: .42, metalness: .12 }),
  new T.MeshStandardMaterial({ name: "Malinja / wet verge", map: grain, vertexColors: true, side: T.DoubleSide, roughness: .2, metalness: .09 })
 ];
 a.scene.traverse?.((o) => { !mats[4] && o.material?.map?.name === "Arrival \xB7 raintree sprays" && o.material.vertexColors && (mats[4] = o.material); });
 const stats = { triangles: 0, drawables: 0, vertices: 0, bytes: 0, barriers: 0, signs: 0 };
 const face = (c, pts, m = 1, gain = 1) => {
  const key = (pts[0][2] < 38 ? 0 : pts[0][2] < 73 ? 1 : 2) + ":" + m;
  let bn = bins.get(key); if (!bn) bins.set(key, bn = { p: [], uv: [], rgb: [], ix: [], m });
  const { p, uv, rgb, ix } = bn, n = p.length / 3;
  let col = tints.get(c); if (!col) tints.set(c, col = new T.Color(c));
  pts.forEach(([r, y, s], i) => {
   const [x, z] = malinjaPoint(r, s), k = Array.isArray(gain) ? gain[i] : gain;
   m === 4 ? uv.push(+(i === 1 || i === 2), +(i > 1)) : uv.push((r + .13 * s + .42 * y) / 2.4, (s - .13 * r + .73 * y) / 2.4);
   p.push(x, y, z); rgb.push(col.r * k, col.g * k, col.b * k);
  });
  for (let j = 2; j < pts.length; j++) ix.push(n, n + j - 1, n + j);
 };
 const box = (r, y, s, w, h, d, c, m = 1, v = 1) => {
  const x = r - w / 2, X = r + w / 2, z = s - d / 2, Z = s + d / 2, L = y - h / 2, H = y + h / 2;
  const A = [x, L, z], B = [x, L, Z], C = [X, L, Z], D = [X, L, z], E = [x, H, z], F = [x, H, Z], G = [X, H, Z], I = [X, H, z];
  face(c, [E, F, G, I], m, v); face(c, [D, C, B, A], m, v * .58); face(c, [A, B, F, E], m, v * .92);
  face(c, [D, I, G, C], m, v * .94); face(c, [A, E, I, D], m, v); face(c, [B, C, G, F], m, v * .91);
 };
 const rod = (a2, b, r, c, m = 1, n = 5, r2 = r) => {
  const ax = unit(add(b, a2, -1)), u = unit(cross(ax, Math.abs(ax[1]) > .875 ? [1, 0, 0] : [0, 1, 0])), v = cross(ax, u);
  const q = (p, k, w) => add(add(p, u, w * Math.cos(k * TAU / n)), v, w * Math.sin(k * TAU / n));
  for (let k = 0; k < n; k++) face(c, [q(a2, k, r), q(a2, k + 1, r), q(b, k + 1, r2), q(b, k, r2)], m, .98 - .062 * (k % 3));
 };
 const block = (r, s, w, d, ang = 0) => { const [x, z] = malinjaPoint(r, s); a.block?.(x, z, w, d, MALINJA_TURN + ang); stats.barriers++; };
 const sign = (lbl, r, y, s, w, h, bg, fg = "#fffcec", ang = Math.PI) => {
  const [x, z] = malinjaPoint(r, s), o = a.sign?.(lbl, x, y, z, w, h, { background: bg, color: fg, yaw: MALINJA_TURN + ang });
  o?.isObject3D && (o.name = "Malinja / " + lbl, groups[0].add(o), stats.signs++);
 };
 const finish = () => {
  for (const [key, { p, uv, rgb, ix, m }] of bins) {
   const g = new T.BufferGeometry(), cols = new Uint8Array(rgb.length);
   for (let i = 0; i < rgb.length; i++) cols[i] = clamp255(rgb[i] * 255);
   g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
   g.setAttribute("color", new T.BufferAttribute(cols, 3, true)); g.setIndex(ix); g.computeVertexNormals();
   const vals = g.attributes.normal.array, norms = new Int8Array(vals.length);
   for (let i = 0; i < vals.length; i++) norms[i] = Math.round(vals[i] * 127);
   g.setAttribute("normal", new T.BufferAttribute(norms, 3, true)); g.computeBoundingBox(); g.computeBoundingSphere();
   const mesh = new T.Mesh(g, mats[m]); mesh.name = "Malinja / batch " + key; mesh.receiveShadow = true; mesh.castShadow = m === 1 || m === 2;
   groups[m === 3 ? 1 : 0].add(mesh); stats.drawables++; stats.triangles += ix.length / 3; stats.vertices += p.length / 3;
   stats.bytes += g.index.array.byteLength + Object.values(g.attributes).reduce((n, at) => n + at.array.byteLength, 0);
  }
  return stats;
 };
 return { face, box, rod, block, sign, rng, groups, finish, sprays: !!mats[4], lite: !!a.lite };
}
export function installMalinja(T, a, { baseY = 0, grade = null } = {}) {
 if (!Number.isFinite(baseY) || !a?.scene?.add || !T?.BufferGeometry) throw Error("Invalid Gate 2 scene or height");
 const k = malinjaKit(T, a, baseY); k.apron = (r, s) => grade ? grade(...malinjaPoint(r, s)) - baseY : 0;
 const homes = addTerraces(k), parked = addMalinjaStreet(k), end = HOME_START + HOME_PITCH * HOME_COUNT;
 const cn = [-21.47, 21.47].flatMap((r) => [8.1, end].map((s) => malinjaPoint(r, s))), xs = cn.map((q) => q[0]), zs = cn.map((q) => q[1]);
 return { groups: k.groups, zones: [{ id: MALINJA_LANDING.id, displayName: MALINJA_LANDING.name, status: "photo-exterior", bounds: [Math.max(-97, Math.min(...xs)), Math.max(144, Math.min(...zs)), Math.min(-34, Math.max(...xs)), Math.min(196, Math.max(...zs))] }], stats: { ...k.finish(), homes, parked } };
}
