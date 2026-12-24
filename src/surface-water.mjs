const WET_AREAS = Object.freeze([
 [-22.2, 62, 5.4, 2.9], [-23, 68, 6.05, 2.76], [-21, 55, 4.5, 1.6], [-21, 49, 4, 1], [-5, 49, 5, 1.8],
 // The former (37,13) mask would now cover the fitted East sports court.
 [-40, 30, 6, 1.5], [-67, 53, 4, 1.6], [-100, 18, 4, 1.2], [1.35, 14.5, 6, 3], [-2.4, 6.15, 3.2, 1.45], [1.74, 18.4, 4.3, 1.1]
].map(Object.freeze));
function placeWater(grade, area, clearance, maxRelief = 0.045) {
 if (typeof grade != "function" || !Array.isArray(area) || area.length < 4) return null; const [x, z, w, d] = area;
 if (![x, z, w, d, clearance, maxRelief].every(Number.isFinite) || w <= 0 || d <= 0 || maxRelief < 0) return null; let high = -1 / 0, low = 1 / 0;
 for (const a of [-0.5, -0.25, 0, 0.25, 0.5]) for (const b of [-0.5, -0.25, 0, 0.25, 0.5]) {
  const y = grade(x + a * w, z + b * d); if (!Number.isFinite(y)) return null; y > high && (high = y), y < low && (low = y);
 }
 return high - low <= maxRelief ? { x, z, w, d, y: high + clearance } : null;
}
// Zero-alpha, non-shadow-casting decals with depthWrite disabled have no
// rendered contribution. Exclude only the exact zero endpoint; any positive
// authored opacity remains visible. Preparation still warms their resources.
function updateWetPatchOpacity(meshes,opacity){
 for(const mesh of meshes){
  mesh.material.opacity=opacity;
  mesh.visible=opacity!==0;
 }
}
async function prepareWetPatchMaterials(meshes,prepare){
 const hidden=meshes.filter(mesh=>!mesh.visible);
 for(const mesh of hidden)mesh.visible=true;
 try{return await prepare();}
 finally{for(const mesh of hidden)mesh.visible=false;}
}
export { WET_AREAS, placeWater, updateWetPatchOpacity, prepareWetPatchMaterials };
