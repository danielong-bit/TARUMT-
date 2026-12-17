// Use the signs already on the modern campus; only their printed strokes emit.
export function makeNightMask(T,w,h,draw){
 if(typeof document==='undefined')return null;
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const ctx=c.getContext('2d');ctx.fillStyle='#000';ctx.fillRect(0,0,w,h);draw(ctx,w,h);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;return map;
}
export function nightSign(material,max,{mask=null,colour='#ffffff',base=0}={}){
 material.emissive.set(colour);
 if(mask)material.emissiveMap=mask;
 material.emissiveIntensity=base;
 material.userData.campusNightSign={base,max};
 return material;
}
export function nightSignLevel({night=0,dusk=0,afterglow=false,era=0}={}){
 return Math.max(night,.58*dusk,afterglow?.58:0)*Math.max(0,1-era)**2;
}
export function registerNightSigns(scene){
 const materials=new Set();
 scene.traverse(o=>{for(const m of Array.isArray(o.material)?o.material:[o.material]){
  if(m?.userData?.campusNightSign)materials.add(m);
 }});
 let last=-1;
 return level=>{
  if(level===last)return;
  last=level;
  for(const m of materials){
   const {base,max}=m.userData.campusNightSign;
   m.emissiveIntensity=base+(max-base)*level;
  }
 };
}
