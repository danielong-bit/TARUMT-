import { campusProfile } from "../campus-height.mjs";
function fitVtarApron(T, a, b, datum) {
 const floor = (u, v) => campusProfile(...b.point(u, v)), P = [], U = [], I = [], range = (a2, b2, n) => Array.from({ length: n + 1 }, (_, i) => a2 + i * (b2 - a2) / n), vertex = (u, v, y) => {
  const p = b.point(u, v), id = P.length / 3; return P.push(p[0], y, p[1]), U.push(u / 7, v / 7), id;
 };
 function rows(vs, n, left2, right2, top) {
  const base = P.length / 3; vs.forEach((v, j) => range(left2(v), right2(v), n).forEach((u, i) => vertex(u, v, top(u, v))));
  for (let j = 0; j < vs.length - 1; j++) for (let i = 0; i < n; i++) { const k = base + j * (n + 1) + i; I.push(k, k + n + 1, k + 1, k + 1, k + n + 1, k + n + 2); }
 }
 function strip(points, top, bottom) {
  let last = -1; for (const [u, v] of points) { const y = top(u, v), id = vertex(u, v, y); vertex(u, v, bottom(u, v, y)), last >= 0 && I.push(last, id, last + 1, last + 1, id, id + 1), last = id; }
 }
 function flush(name, color) {
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(P.splice(0), 3)), g.setAttribute("uv", new T.Float32BufferAttribute(U.splice(0), 2)), g.setIndex(I.splice(0)), g.computeVertexNormals(), g.computeBoundingBox(), g.computeBoundingSphere();
  const m = a.mat(name, color).clone(); m.side = T.DoubleSide; const o = new T.Mesh(g, m); o.name = name, o.receiveShadow = !0, o.userData.leaveUnchanged = !0, a.scene.add(o);
 }
 const blend = (v, a2, b2) => Math.max(0, Math.min(1, (v - a2) / (b2 - a2))), left = (v) => -15.9 + 10.2 * blend(v, 7.55, 21), right = (v) => 15.9 - 10.2 * blend(v, 7.55, 21), apron = (u, v) => floor(u, v) + 0.036 + 0.025 * (1 - blend(v, 3.225, 4.55)), spans = [3.225, 3.8, 4.55, 5.2, 6, 6.7, 7.55, 8.4, 9.4, 10.4, 11.4, 12.4, 13.4, 14.4, 15.4, 16.4, 17.5, 18.65, 19.8, 21];
 rows(spans, 26, left, right, apron); for (const edge of [left, right]) strip(spans.map((v) => [edge(v), v]), apron, (u, v, y) => y - 0.149);
 strip(range(left(21), right(21), 26).map((u) => [u, 21]), apron, (u, v, y) => y - 0.149), flush("VTAR \xB7 fitted forecourt paving", "#777872"); const wallPaths = [
  range(-12.9, 16.22, 42).map((u) => [u, 3.219]), range(3.21, -3.2, 11).map((v) => [16.22, v]), range(-3.2, 3.21, 11).map((v) => [-16.19, v]), range(3.21, 12.474, 16).map((v) => [-16.217, v]),
  range(12.474, 3.21, 16).map((v) => [-10.603, v]), range(-16.217, -10.603, 11).map((u) => [u, 12.474])
 ]; for (const path of wallPaths) strip(path, () => datum + 0.186, (u, v, y) => Math.min(y - 0.025, floor(u, v) - 0.132));
 rows([3.219, 3.432], 13, () => -3.88, () => 4.95, (u, v) => floor(u, v) + 0.035 + (0.07 - 0.035) * (1 - blend(v, 3.219, 3.432))), flush("VTAR \xB7 grounded concrete skirting", "#a59b8a");
 for (const u of [-1.44, 2.44])
  rows(range(4.47, 8.55, 12), 1, () => u - 0.038, () => u + 0.038, (x, v) => apron(x, v) + 0.01), rows([8.51, 8.59], 5, () => u - 0.3, () => u + 0.3, (x, v) => apron(x, v) + 0.01);
 flush("VTAR \xB7 forecourt marking paint", "#a48b36");
}
export { fitVtarApron };
