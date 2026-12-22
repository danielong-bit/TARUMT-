import { clamp01 } from "./math-util.mjs";
function createEraMaterials(present, after) {
 let last = -1; const apply = (materials, weight) => {
  const solid = weight > 0.999; for (const m of materials) {
   // Night overlays already include era fading in nightSignLevel. Writing
   // weight here turned the booth's faint additive tint into an opaque shell.
   const sign = m.userData.campusNightSign;
   if (sign?.opacityBase != null && sign.opacityMax != null) {
    m.depthWrite = false;
    continue;
   }
   const keepTransparent = !!m.userData.phaseKeepTransparent;
   m.depthWrite = solid && !keepTransparent;
   if (m.userData.phaseWasOpaque && "transparent" in m) m.transparent = !solid;
   m.opacity = weight * (m.userData.phaseOpacity ?? 1);
  }
 }; return (blend) => { const v = clamp01(blend); return v === last ? !1 : (apply(after, v), apply(present, 1 - v), last = v, !0); };
}
export { createEraMaterials };
