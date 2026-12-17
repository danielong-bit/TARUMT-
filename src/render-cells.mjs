function gatherCells(positions, cell = 38) {
 const bins = /* @__PURE__ */ new Map();
 for (let i = 0; i < positions.length; i++) { const [x, z] = positions[i], k = Math.floor(x / cell) + ":" + Math.floor(z / cell); bins.has(k) || bins.set(k, []), bins.get(k).push(i); }
 return bins;
}
function splitRenderCells(T, root, cell = 38) {
 const candidates = []; root.traverse((o) => {
  o.isInstancedMesh && o.count >= 14 && !o.morphTexture && !o.children.length && !Object.values(o.geometry.attributes).some((a) => a.isInstancedBufferAttribute) && candidates.push(o);
 }); const M = new T.Matrix4(), C = new T.Color(); let splits = 0, drawables = 0; for (const src of candidates) {
  const parent = src.parent, positions = []; if (!parent) continue; for (let i = 0; i < src.count; i++)
   src.getMatrixAt(i, M), positions.push([M.elements[12], M.elements[14]]);
  const bins = gatherCells(positions, cell); if (bins.size < 3) continue; const x = positions.map((p) => p[0]), z = positions.map((p) => p[1]);
  if (!(Math.max(...x) - Math.min(...x) < cell * 1.3 && Math.max(...z) - Math.min(...z) < cell * 1.3)) {
   for (const [k, ids] of bins) {
    const o = new T.InstancedMesh(src.geometry, src.material, ids.length);
    o.name = (src.name || "Campus") + " / cell " + k, o.castShadow = src.castShadow, o.receiveShadow = src.receiveShadow, o.renderOrder = src.renderOrder, o.visible = src.visible, o.layers.mask = src.layers.mask, o.matrix.copy(src.matrix), o.matrixAutoUpdate = src.matrixAutoUpdate, o.position.copy(src.position), o.quaternion.copy(src.quaternion), o.scale.copy(src.scale), ids.forEach((from, i) => {
     src.getMatrixAt(from, M), o.setMatrixAt(i, M), src.instanceColor && (src.getColorAt(from, C), o.setColorAt(i, C));
    }), o.computeBoundingSphere(), parent.add(o), drawables++;
   }
   src.removeFromParent(), splits++;
  }
 }
 return { splits, drawables };
}
export { gatherCells, splitRenderCells };
