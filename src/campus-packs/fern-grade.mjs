import { campusProfile } from "../campus-height.mjs";
function fernGrade(T, a, b) {
 const floor = (u, v) => campusProfile(...b.point(u, v)), [x, z] = b.point(0, 0), mesh = a.box(x, 0.037, z, 18.55, 0.104, 5.76, a.mat("Infill slab", "#8b9181"), 0.771); if (!mesh?.isMesh) return !1;
 const geometry = new T.BoxGeometry(), pos = [], uv = [], rgb = [], idx = [], span = (lo, hi, n = 1) => Array.from({ length: n + 1 }, (_, i) => lo + (hi - lo) * i / n);
 function prism(xs, z0, z1, bottom, top, hex, nz = 1) {
  const nx = xs.length - 1, box = nx === 1 && nz === 1 ? geometry : new T.BoxGeometry(1, 1, 1, nx, 1, nz), p = box.attributes.position, t = box.attributes.uv, color = new T.Color(hex), start = pos.length / 3;
  for (let i = 0; i < p.count; i++) {
   const u = xs[Math.round((p.getX(i) + 0.5) * nx)], v = z0 + (p.getZ(i) + 0.5) * (z1 - z0), y = (p.getY(i) > 0 ? top : bottom)(u, v);
   pos.push(u / 18.55, (y - 0.037) / 0.104, v / 5.76), uv.push(t.getX(i), t.getY(i)), rgb.push(color.r, color.g, color.b);
  }
  for (const i of box.index.array) idx.push(start + i);
 }
 const level = (lift) => (u, v) => floor(u, v) + lift; prism(span(-18.55 / 2, 18.55 / 2, 36), -5.76 / 2, 5.76 / 2, level(-0.117), level(0.035), "#8b9181", 10);
 const posts = Array.from({ length: 7 }, (_, i) => (i - 3) * 2.95), stations = [-9.475, ...posts, 9.475], ridge = stations.map((u) => floor(u, 0) + 3.59), canopy = (u, v) => {
  let i = 1; for (; i < stations.length - 1 && u > stations[i]; ) i++; return ridge[i - 1] + (ridge[i] - ridge[i - 1]) * (u - stations[i - 1]) / (stations[i] - stations[i - 1]) - 0.18 * Math.abs(v);
 }, below = (h) => (u, v) => canopy(u, v) - h; for (const side of [-1, 1]) {
  const mid = 1.74 * side, eave = 2.33 * side, L = Math.min(0, 2.77 * side), R = Math.max(0, 2.77 * side);
  prism(span(-9.35, 9.35, 31), mid - 0.455, mid + 0.455, level(-0.075), level(0.805), "#7b6758", 2), prism(stations, L, R, below(0.088), below(0), "#627976"); for (const u of posts)
   prism([u - 0.041, u + 0.041], eave - 0.041, eave + 0.041, level(-0.018), below(0.166), "#334951"), prism([u - 0.042, u + 0.042], L, R, below(0.223), below(0.069), "#788889");
 }
 const board = canopy(0, 2.77) - 0.323;
 return prism([-1.72, 1.72], 2.645, 2.787, () => board - 0.274, () => board + 0.274, "#334951"), b.word("FERNHOUSE  /  WALK", 0, board - floor(0, 2.792), 2.792, 3.34, 0.487), geometry.clearGroups(), geometry.setAttribute("position", new T.Float32BufferAttribute(pos, 3)), geometry.setAttribute("uv", new T.Float32BufferAttribute(uv, 2)), geometry.setAttribute("color", new T.Float32BufferAttribute(rgb, 3)), geometry.deleteAttribute("normal"), geometry.setIndex(idx), geometry.computeVertexNormals(), geometry.computeBoundingBox(), geometry.computeBoundingSphere(), mesh.geometry = geometry, mesh.name = "Fern House \xB7 fitted walk and shelter", mesh.material = mesh.material.clone(), mesh.material.color.setHex(16777215), mesh.material.vertexColors = !0, mesh.castShadow = !0, mesh.userData.leaveUnchanged = !0, !0;
}
export { fernGrade };
