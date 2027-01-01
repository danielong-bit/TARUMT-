import {setEraBlend} from './frame-policy.mjs';
import { clamp01 } from "./math-util.mjs";
// r185 does not check material.transparent in setProgram's fast path; changing
// the OPAQUE shader define must invalidate the binding, but not every fade frame.
const phaseChangesTransparency=m=>!!m.userData?.phaseWasOpaque&&"transparent" in m&&!(m.userData.campusNightSign?.opacityBase!=null&&m.userData.campusNightSign?.opacityMax!=null);
const phaseVersions=new WeakMap();
// Separate genuine phase changes from unrelated material edits, so a retained
// program for the already-prepared variant can still be reused after T.
const eraFeatureVersion=m=>Number.isFinite(m.version)?m.version-(phaseVersions.get(m)??0):m.version;
function setEraTransparent(m,transparent){
 if(m.transparent===transparent)return false;
 const version=m.version;
 m.transparent=transparent;
 m.needsUpdate=true;
 if(Number.isFinite(version)&&m.version===version+1)phaseVersions.set(m,(phaseVersions.get(m)??0)+1);
 return true;
}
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
   if (phaseChangesTransparency(m)) setEraTransparent(m,!solid);
   m.opacity = weight * (m.userData.phaseOpacity ?? 1);
  }
 };
 return blend=>{
  const v=clamp01(blend);
  setEraBlend(v);
  if(v===last)return false;
  apply(after,v);apply(present,1-v);
  last=v;return true;
 };
}
export { createEraMaterials,phaseChangesTransparency,setEraTransparent,eraFeatureVersion };
