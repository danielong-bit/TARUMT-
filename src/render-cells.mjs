import {buildNow} from './build-stages.mjs';
function gatherCells(positions, cell = 38) {
 const bins = /* @__PURE__ */ new Map();
 for (let i = 0; i < positions.length; i++) {
  const [x, z] = positions[i], k = Math.floor(x / cell) + ":" + Math.floor(z / cell);
  let b = bins.get(k);
  if (!b) bins.set(k, b = []);
  b.push(i);
 }
 return bins;
}
function hasInstancedAttr(attrs) {
 for (const k in attrs) if (attrs[k]?.isInstancedBufferAttribute) return true;
 return false;
}
function splitRenderCells(T, root, cell = 38) {
 return buildNow(renderCellStages(T,root,cell));
}
export function* renderCellStages(T,root,cell=38) {
 const candidates = [];
 root.traverse((o) => {
  if (o.isInstancedMesh && o.count >= 14 && !o.parent?.userData?.dynamic && !o.morphTexture && !o.children.length && !hasInstancedAttr(o.geometry.attributes)) {
   candidates.push(o);
  }
 });
 const M = new T.Matrix4(), C = new T.Color();
 let splits = 0, drawables = 0;
 yield;
 let processed=0;
 for (const src of candidates) {
  if(++processed%16===0)yield;
  const parent = src.parent;
  if (!parent) continue;
  const bins = new Map(), arr = src.instanceMatrix.array;
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
  for (let i = 0, off = 12; i < src.count; i++, off += 16) {
   if(i&&i%2048===0)yield;
   const px = arr[off], pz = arr[off + 2];
   if (px < minX) minX = px; if (px > maxX) maxX = px;
   if (pz < minZ) minZ = pz; if (pz > maxZ) maxZ = pz;
   const k = Math.floor(px / cell) + ":" + Math.floor(pz / cell);
   let b = bins.get(k);
   if (!b) bins.set(k, b = []);
   b.push(i);
  }
  if (bins.size < 3 || (maxX - minX < cell * 1.3 && maxZ - minZ < cell * 1.3)) continue;
  for (const [k, ids] of bins) {
   const o = new T.InstancedMesh(src.geometry, src.material, ids.length);
   o.name = (src.name || "Campus") + " / cell " + k;
   o.castShadow = src.castShadow; o.receiveShadow = src.receiveShadow; o.renderOrder = src.renderOrder;
   o.visible = src.visible; o.layers.mask = src.layers.mask;
   o.matrix.copy(src.matrix); o.matrixAutoUpdate = src.matrixAutoUpdate;
   o.position.copy(src.position); o.quaternion.copy(src.quaternion); o.scale.copy(src.scale);
   for (let i = 0; i < ids.length; i++) {
    const from = ids[i];
    src.getMatrixAt(from, M); o.setMatrixAt(i, M);
    if (src.instanceColor) { src.getColorAt(from, C); o.setColorAt(i, C); }
   }
   o.computeBoundingSphere(); parent.add(o); drawables++;
   if(drawables%16===0)yield;
  }
  src.removeFromParent(); splits++;
 }
 return { splits, drawables };
}
export { gatherCells, splitRenderCells };
