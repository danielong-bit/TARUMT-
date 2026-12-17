import { clamp01 } from "./math-util.mjs";
function createEraMaterials(present, after) {
 let last = -1; const apply = (materials, weight) => {
  const solid = weight > 0.999; for (const m of materials)
   m.depthWrite = solid && !m.userData.phaseKeepTransparent, m.opacity = weight * (m.userData.phaseOpacity ?? 1);
 }; return (blend) => { const v = clamp01(blend); return v === last ? !1 : (apply(after, v), apply(present, 1 - v), last = v, !0); };
}
export { createEraMaterials };
