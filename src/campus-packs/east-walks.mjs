import { campusProfile } from "../campus-height.mjs";
import { COURT_NODES, LINKS } from "./infill-links.mjs";
function installEastWalks(T, kit, a, map, seFront) {
 const v = [], colors = [], indices = [], paint = new T.Color(), quad = (p, q, r, s, ink) => {
  const k = v.length / 3; paint.set(ink); for (const t of [p, q, r, s])
   v.push(...t), colors.push(paint.r, paint.g, paint.b);
  indices.push(k, k + 1, k + 2, k, k + 2, k + 3);
 }, drop = (t, y) => [t[0], t[1] - y, t[2]], tile = (p, q, r, s, thick, top, side, first = !1, last = !1) => {
  quad(p, q, r, s, top); const [a2, b, c, d] = [p, q, r, s].map((t) => drop(t, thick));
  quad(a2, d, c, b, side), quad(p, a2, b, q, side), quad(s, r, c, d, side), first && quad(p, s, d, a2, side), last && quad(q, b, c, r, side);
 }; for (const [i, [from, to]] of LINKS.entries()) {
  const A = COURT_NODES[from], B = COURT_NODES[to], [x0, z0] = map(...A), [x1, z1] = map(...B), dx = x1 - x0, dz = z1 - z0, L = Math.hypot(dx, dz), sn = dx / L, cs = dz / L, b = kit.local((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, Math.atan2(dx, dz)), P = (u, t, h2, level = !1) => {
   const x = x0 + t * sn + u * cs, z = z0 + t * cs - u * sn; return [x, h2 + campusProfile(level ? x0 + t * sn : x, level ? z0 + t * cs : z), z];
  }, n = Math.max(4, Math.ceil(L / (a.lite ? 0.88 : 0.68))), h = 2.899 + 0.023 * i, edge = 0.09; for (let j = 0; j < n; j++) {
   const lo = -edge + (L + edge * 2) * j / n, hi = -edge + (L + edge * 2) * (j + 1) / n, span = (u1, u2, y1, y2, thick, top, side, level = !1) => tile(P(u1, lo, y1, level), P(u1, hi, y1, level), P(u2, hi, y2, level), P(u2, lo, y2, level), thick, top, side, j === 0, j === n - 1), floor = 0.067 + i * 24e-4;
   for (let k = 0; k < 4; k++) span(-1.35 + 0.675 * k, -1.35 + 0.675 * (k + 1), floor, floor, 0.136, j % 3 ? "#b9ae9a" : "#b7ab99", "#a19684"); for (const side of [-1, 1]) {
    const u1 = side * 1.493, u2 = side * 1.392;
    side < 0 ? (span(u1, 0, h - 0.124, h + 0.103, 0.099, "#a6aba9", "#8a938c", !0), span(u1, u2, h - 0.121, h - 0.121, 0.194, "#858f8e", "#788482", !0)) : (span(0, u1, h + 0.103, h - 0.124, 0.099, "#a6aba9", "#8a938c", !0), span(u2, u1, h - 0.121, h - 0.121, 0.194, "#858f8e", "#788482", !0));
   }
   span(-0.061, 0.061, h + 0.132, h + 0.132, 0.058, "#b9bcb6", "#9c9e99", !0);
  }
  if (to === "se" && seFront) {
   const [building, front] = seFront, [ox, oz] = building.point(0, 0), [ex, ez] = building.point(1, 0), across = (x, z) => (x - ox) * (ex - ox) + (z - oz) * (ez - oz), forward = (x, z) => -(x - ox) * (ez - oz) + (z - oz) * (ex - ox), floorY = 0.067 + i * 24e-4, last = L + edge, rim = [
    ...Array.from({ length: n + 1 }, (_, j) => P(1.35, -edge + (L + edge * 2) * j / n, floorY)), ...[0.675, 0, -0.675, -1.35].map((u) => P(u, last, floorY))
   ], left = -1.02, right = 0.37, columns = [left, ...rim.map(([x, y, z]) => across(x, z)).filter((u) => u > left && u < right), right].sort((x, y) => x - y), boundary = (u) => {
    const hits = []; for (let j = 1; j < rim.length; j++) {
     const p = rim[j - 1], q = rim[j], pa = across(p[0], p[2]), qa = across(q[0], q[2]); if (u < Math.min(pa, qa) - 1e-9 || u > Math.max(pa, qa) + 1e-9 || Math.abs(pa - qa) < 1e-9) continue;
     const t = (u - pa) / (qa - pa); hits.push(p.map((v2, k) => v2 + t * (q[k] - v2)));
    }
    return hits.sort((p, q) => forward(p[0], p[2]) - forward(q[0], q[2]))[0];
   }, edges = columns.map(boundary), [sx, sz] = building.point(0, front), slabTop = campusProfile(ox, oz) + 0.095; if (edges.every(Boolean)) {
    const point = (j, t) => {
     const p = edges[j], u = columns[j]; if (t === 1) return p; const [x, z] = building.point(u, front + (forward(p[0], p[2]) - front) * t), [ax, az] = building.point(u, front);
     return [x, campusProfile(x, z) + (slabTop - campusProfile(ax, az)) * (1 - t) + (p[1] - campusProfile(p[0], p[2])) * t, z];
    }, rows = Math.ceil(Math.max(...edges.map((p) => Math.hypot(p[0] - sx, p[2] - sz))) / 0.25); for (let j = 1; j < columns.length; j++) for (let row = 0; row < rows; row++) {
     const lo = row / rows, hi = (row + 1) / rows; tile( point(j - 1, lo), point(j - 1, hi), point(j, hi), point(j, lo), 0.136, "#b9ae9a", "#a19684", row === 0, !1 );
    }
   }
  }
  const posts = Math.max(1, Math.round((L - 2.05) / 4.145)); for (let j = 0; j < posts; j++) {
   const along = L * ((j + 0.5) / posts), v2 = along - L / 2, hy = P(0, along, h - 0.182)[1];
   for (const side of [-1, 1]) { const u = 1.127 * side, H = hy - P(u, along, 0)[1]; b.wall(u, H / 2, v2, 0.093, H + 0.072, 0.093, "#687573"), b.put(u, 0.226, v2, 0.169, 0.314, 0.169, "#dbd5c4"); }
   b.put(0, h - 0.237, v2, 2.395, 0.121, 0.144, "#ccc7ba"), b.put(0, h - 0.304, v2, 0.776, 0.037, 0.114, "#faefcf");
  }
 }
 for (const key of ["west", "east", "garden", "model"]) {
  const b = kit.local(...COURT_NODES[key]), g = (u, v2) => { const [x, z] = b.point(u, v2); return [x, campusProfile(x, z) + 0.094, z]; }; for (let i = -2; i < 2; i++) for (let j = -2; j < 2; j++) {
   const x = i * 0.845, z = j * 0.845; tile(g(x, z), g(x, z + 0.845), g(x + 0.845, z + 0.845), g(x + 0.845, z), 0.143, "#b3a593", "#95866f", j === -2, j === 1);
  }
  b.put(0, 3.218, 0, 3.57, 0.127, 3.57, "#a7aaac"), b.roof(0, 3.267, 0, 3.582, 0.41, 3.582, "#8c9390");
 }
 const geometry = new T.BufferGeometry();
 geometry.setAttribute("position", new T.Float32BufferAttribute(v, 3)), geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3)), geometry.setIndex(indices), geometry.computeVertexNormals(), geometry.computeBoundingSphere(), geometry.computeBoundingBox();
 const material = new T.MeshStandardMaterial({ name: "East / walkway cement", vertexColors: !0, roughness: 0.829, side: T.DoubleSide, shadowSide: T.BackSide }), mesh = new T.Mesh(geometry, material);
 return mesh.name = "East \xB7 shaded longitudinal court", mesh.castShadow = mesh.receiveShadow = !0, mesh.userData.leaveUnchanged = !0, a.scene.add(mesh), mesh;
}
export { installEastWalks };
