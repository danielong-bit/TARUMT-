import * as T from "three";
function eastMeshProbe(root, { west = 253, east = 367, south = 13, north = -68, ceiling = 3 } = {}) {
 const matrix = new T.Matrix4(), local = new T.Matrix4(), inst = new T.Matrix4(), tri = [new T.Vector3(), new T.Vector3(), new T.Vector3()], tiles = /* @__PURE__ */ new Map(), key = (x, z) => Math.floor(x) + Math.floor(z) * 1e3;
 let count = 0;
 function submit(a, b, c, name) {
  const xmin = Math.min(a.x, b.x, c.x), xmax = Math.max(a.x, b.x, c.x), zmin = Math.min(a.z, b.z, c.z), zmax = Math.max(a.z, b.z, c.z);
  if (xmax < west || xmin > east || zmin > south || zmax < north || Math.min(a.y, b.y, c.y) > ceiling) return;
  const dx = b.x - a.x, dz = b.z - a.z, dy = b.y - a.y, ex = c.x - a.x, ez = c.z - a.z, ey = c.y - a.y, det = dx * ez - ex * dz; if (Math.abs(det) < 1e-8) return;
  const t = { x: a.x, y: a.y, z: a.z, dx, dz, dy, ex, ey, ez, k: 1 / det, name }; count++;
  for (let x = Math.floor(xmin); x <= xmax; x++) for (let z = Math.floor(zmin); z <= zmax; z++) { const k = key(x, z); tiles.has(k) || tiles.set(k, []), tiles.get(k).push(t); }
 }
 root.updateMatrixWorld(!0), root.traverse((o) => {
  if (!o.isMesh) return; const g = o.geometry, idx = g.index?.array, p = g.attributes.position; g.boundingBox || g.computeBoundingBox(); const box = new T.Box3();
  for (let j = 0; j < (o.isInstancedMesh ? o.count : 1); j++)
   if (matrix.copy(o.matrixWorld), o.isInstancedMesh && (o.getMatrixAt(j, inst), matrix.multiply(inst)), box.copy(g.boundingBox).applyMatrix4(matrix), !(box.max.x < west || box.min.x > east || box.min.z > south || box.max.z < north || box.min.y > ceiling))
    for (let i = 0; i < (idx?.length ?? p.count); i += 3) {
     for (let n = 0; n < 3; n++) tri[n].fromBufferAttribute(p, idx ? idx[i + n] : i + n).applyMatrix4(matrix); submit(...tri, o.name || o.material?.name || "surface");
    }
 });
 function at(x, z) {
  const out = []; for (const t of tiles.get(key(x, z)) ?? []) {
   const u = x - t.x, v = z - t.z, m = (u * t.ez - v * t.ex) * t.k, n = (t.dx * v - t.dz * u) * t.k;
   m >= -1e-7 && n >= -1e-7 && m + n <= 1 + 1e-7 && out.push({ y: t.y + m * t.dy + n * t.ey, name: t.name });
  }
  return out.sort((a, b) => b.y - a.y);
 }
 return { count, at };
}
export { eastMeshProbe };
