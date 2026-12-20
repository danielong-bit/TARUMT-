// Keep architecture visible across the quad. Interior fittings and small
// rail/furniture batches do not need the same range as a building shell.
function viewRange(o,r,lite){
 const fine=/interiors|interior detail|near fixtures|furniture|study pods|lab desks/i.test((o.parent?.name??'')+' '+o.name+' '+(o.material?.name??''));
 const range=r<.55?32:r<2?49:r<7?74:r<19?111:r<32?148:199;
 return 10+(fine?Math.min(range,34+r):range)*(lite?.78:1);
}
function viewCells(T, roots, lite) {
 const bins = /* @__PURE__ */ new Map(), ball = new T.Sphere(); for (const root of roots)
  root.updateMatrixWorld(!0), root.traverse((o) => {
   if (!o.isMesh || o.isSkinnedMesh || o.layers.mask !== 1 || !o.frustumCulled || !o.geometry?.attributes?.position) return; const src = o.isInstancedMesh ? o : o.geometry;
   if (src.boundingSphere || src.computeBoundingSphere(), ball.copy(src.boundingSphere).applyMatrix4(o.matrixWorld), !Number.isFinite(ball.radius) || ball.radius > 62) return;
   const x = Math.round(ball.center.x / 12) * 12, z = Math.round(ball.center.z / 12) * 12, dist = viewRange(o,ball.radius,lite), key = x + " " + z + " " + dist;
   let bin = bins.get(key);
   if (!bin) { bin = { x, z, onR2: (dist + 6) ** 2, offR2: dist ** 2, list: [], on: !0 }; bins.set(key, bin); }
   bin.list.push(o);
  });
 const binList = [...bins.values()];
 let px = 1 / 0, pz = 1 / 0; return (x, z) => {
  if (!Number.isFinite(x) || !Number.isFinite(z) || (x - px) ** 2 + (z - pz) ** 2 < 4) return;
  px = x, pz = z;
  for (let i = 0; i < binList.length; i++) {
   const b = binList[i], dx = x - b.x, dz = z - b.z, on = dx * dx + dz * dz < (b.on ? b.onR2 : b.offR2);
   if (on !== b.on) { b.on = on; const mask = on ? 1 : 0; for (let j = 0; j < b.list.length; j++) b.list[j].layers.mask = mask; }
  }
 };
}
export { viewCells };
