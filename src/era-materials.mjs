// Once an era settles its exact material values remain valid until blend changes.
export function createEraMaterials(present,after){
 let last=-1;
 const apply=(materials,weight)=>{
  const solid=weight>.999;
  for(const m of materials){
   m.depthWrite=solid&&!m.userData.phaseKeepTransparent;
   m.opacity=weight*(m.userData.phaseOpacity??1);
  }
 };
 return blend=>{
  if(blend===last)return false;
  apply(after,blend);
  apply(present,1-blend);
  last=blend;
  return true;
 };
}
