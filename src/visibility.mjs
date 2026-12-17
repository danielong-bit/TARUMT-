function viewCells(T, roots, lite) {
 const bins = /* @__PURE__ */ new Map(), ball = new T.Sphere(); for (const root of roots)
  root.updateMatrixWorld(!0), root.traverse((o) => {
   if (!o.isMesh || o.isSkinnedMesh || o.layers.mask !== 1 || !o.frustumCulled || !o.geometry?.attributes?.position) return; const src = o.isInstancedMesh ? o : o.geometry;
   if (src.boundingSphere || src.computeBoundingSphere(), ball.copy(src.boundingSphere).applyMatrix4(o.matrixWorld), !Number.isFinite(ball.radius) || ball.radius > 62) return;
   const x = Math.round(ball.center.x / 12) * 12, z = Math.round(ball.center.z / 12) * 12, dist = (ball.radius < 0.55 ? 48 : ball.radius < 2 ? 76 : ball.radius < 7 ? 110 : ball.radius < 19 ? 154 : 220) * (lite ? 0.78 : 1) + 10, key = x + " " + z + " " + dist;
   bins.has(key) || bins.set(key, { x, z, dist, list: [], on: !0 }), bins.get(key).list.push(o);
  });
 let px = 1 / 0, pz = 1 / 0; return (x, z) => {
  if (!(!Number.isFinite(x) || !Number.isFinite(z)) && !((x - px) ** 2 + (z - pz) ** 2 < 4)) {
   px = x, pz = z;
   for (const b of bins.values()) { const on = (x - b.x) ** 2 + (z - b.z) ** 2 < (b.dist + (b.on ? 6 : 0)) ** 2; if (on !== b.on) { b.on = on; for (const o of b.list) o.layers.mask = on ? 1 : 0; } }
  }
 };
}
export { viewCells };
