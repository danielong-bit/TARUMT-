const EAST_PLANTING = {
 fig: [[1587, 520, 0.79], [1638, 521, 0.91], [1566, 565, 0.81]], palm: [[1695, 567, 0.86], [1558, 611, 0.72], [1645, 638, 0.81], [1551, 519, 0.71], [1663, 624, 0.67]],
 canopy: [
  [1610, 527, 0.97], [1651, 543, 0.83], [1702, 573, 0.72], [1628, 550, 0.76], [1555, 592, 0.85], [1588, 674, 0.92], [1570, 674, 0.88], [1522, 663, 0.9], [1537, 427, 0.88], [1499, 438, 0.92],
  [1511, 413, 0.92], [1543, 403, 0.74], [1453, 426, 0.76], [1696, 412, 0.82], [1644, 388, 0.81], [1451, 390, 0.68], [1385, 437, 0.78], [1451, 604, 0.71], [1765, 652, 0.97], [1407, 488, 0.83],
  [1575, 406, 0.87], [1658, 413, 0.86]
 ]
};
function addEastPlanting(T, nature, map) {
 const species = {
  palm: ["royal palms"], fig: ["strangler figs", "fig branchlets"], canopy: ["hillside canopy", "canopy branchlets"]
 }, lookup = new Map(nature.meshes.map((m) => [m.name, m])), s = (key) => lookup.get("Setapak \u2022 " + key), stem = [], reused = [], matrix = new T.Matrix4(), scale = new T.Vector3(), tone = new T.Color(), countBefore = nature.trunks.length;
 function add(key, pts) {
  const source = s(key); if (!source?.parent || !source.isInstancedMesh || !pts.length) return; const mesh = new T.InstancedMesh(source.geometry, source.material, pts.length);
  mesh.name = "Setapak \u2022 East court / " + key, mesh.castShadow = source.castShadow, mesh.receiveShadow = source.receiveShadow, mesh.renderOrder = source.renderOrder;
  for (const [i, p] of pts.entries())
   matrix.makeRotationY(p.r).scale(scale.set(p.sx, p.sy, p.sz)).setPosition(p.x, p.y, p.z), mesh.setMatrixAt(i, matrix), source.instanceColor && mesh.setColorAt(i, tone.setRGB(p.tint, p.tint, p.tint));
  mesh.computeBoundingSphere(), source.parent.add(mesh), reused.push(mesh);
 }
 for (const [kind, rows] of Object.entries(EAST_PLANTING)) {
  if (!s(species[kind][0])) continue; const pts = rows.map(([u, v, size]) => {
   const [x, z] = map(u, v), angle = u * 2.408 + v * 0.317, r = size * (kind === "palm" ? 0.25 : kind === "fig" ? 0.6 : 0.38); nature.trunks.push({ x, y: 0, z, r, type: kind });
   const t = { x, y: 0, z, r: angle, sx: size, sy: size * (1 + 0.075 * Math.sin(v)), sz: size, tint: 0.94 + 0.106 * Math.cos(u) }; return stem.push({ ...t, kind }), t;
  }); for (const key of species[kind]) add(key, pts);
 }
 const feet = stem.map((t) => ({ ...t, y: 0.026, sx: t.sx * (t.kind === "palm" ? 1.7 : 3.9), sz: t.sz * (t.kind === "palm" ? 1.43 : 3.2), sy: 1 })); add("soft contact shadows", feet);
 const leaves = stem.filter((t) => t.x > 274 && t.z < 8 && t.z > -45).flatMap((t) => [0, 1, 2].map((i) => {
  const a = t.r + i * 2.0944; return { ...t, x: t.x + 0.64 * Math.cos(a), z: t.z + 0.64 * Math.sin(a), r: a, sx: 0.76 * t.sx, sz: 0.76 * t.sz };
 }));
 add("bird\u2019s-nest ferns", leaves), add("wild ginger and velvet ferns", leaves.filter((_, i) => i % 2 === 0)), add("fallen palm fronds", stem.filter((t) => t.kind === "palm").map((t) => ({ ...t, y: 0.039 })));
 const previous = nature.dispose; return previous && (nature.dispose = function() {
  for (const clone of reused)
   clone.removeFromParent(), clone.dispose?.();
  return previous.call(this);
 }), { instances: stem.length, extraDrawGroups: reused.length, addedTrunks: nature.trunks.length - countBefore };
}
export { EAST_PLANTING, addEastPlanting };
