import {makeNightMask,nightSign} from './campus-night-signs.mjs';
import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';

export async function parseGate(data){
 const asset=await new GLTFLoader().parseAsync(data,'');
 const o=asset.scene;
 o.name='Gate 1 / Blender model';
 return o;
}
export async function loadCampusGate(inlineAsset){
 if(!inlineAsset.startsWith('data:'))throw Error('Gate model must be embedded in the offline build');
 return parseGate(await (await fetch(inlineAsset)).arrayBuffer());
}
// Paint the existing guard-island riser, not the top or any travel lane.
// Colour per triangle keeps a hard boundary without extra objects/draws.
function stripeIsland(n){
 const geo=n.geometry.toNonIndexed(),p=geo.attributes.position,normal=geo.attributes.normal;
 const base=n.material.color.clone(),light=new T.Color('#d6d3c7'),dark=new T.Color('#343938');
 const rgb=new Float32Array(p.count*3);
 for(let i=0;i<p.count;i+=3){
  let c=base;
  if(Math.abs(normal.getY(i))<.08){
   const x=p.getX(i)+p.getX(i+1)+p.getX(i+2),z=p.getZ(i)+p.getZ(i+1)+p.getZ(i+2);
   const angle=(Math.atan2(z/3.18,x/2.71)+2*Math.PI)%(2*Math.PI);
   c=(Math.floor(angle*12/Math.PI)%2)?dark:light;
  }
  for(let j=i;j<i+3;j++)c.toArray(rgb,j*3);
 }
 geo.setAttribute('color',new T.BufferAttribute(rgb,3));n.geometry=geo;
 n.material.color.setHex(0xffffff);n.material.vertexColors=true;
}
export function gatePlacement(gate,gx,gz,lite=false,mark=null){
 const root=gate.clone(true);
 root.position.set(gx,0,gz);
 root.traverse(n=>{
  if(!n.isMesh)return;
  n.material=n.material.clone();const m=n.material;
  if(n.name==='Gate1__Cast_concrete'&&n.geometry.index&&n.geometry.attributes.normal)stripeIsland(n);
  const glass=/teal laminated/i.test(m.name);
  if(glass){
   m.transmission=0;m.roughness=Math.max(.42,m.roughness);m.transparent=true;m.opacity=lite?.62:.55;m.depthWrite=false;
   m.userData.phaseOpacity=m.opacity;m.userData.phaseKeepTransparent=true;n.renderOrder=3;
  }
  n.castShadow=!glass;n.receiveShadow=true;
 });
 // Optical print on the physical Blender signboard, not a photo background.
 if(mark&&typeof document!=='undefined'){
  const c=document.createElement('canvas');c.width=1024;c.height=256;
  const ctx=c.getContext('2d');ctx.fillStyle='#232831';ctx.fillRect(0,0,c.width,c.height);
  const sc=Math.min(960/mark.width,248/mark.height);
  ctx.drawImage(mark,(1024-mark.width*sc)*.5,(256-mark.height*sc)*.5,mark.width*sc,mark.height*sc);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=lite?2:8;
  const plane=new T.Mesh(new T.PlaneGeometry(3.50,.827),new T.MeshStandardMaterial({map:tex,color:'#ffffff',roughness:.74,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
  const ink=makeNightMask(T,1024,256,ctx=>ctx.drawImage(mark,(1024-mark.width*sc)*.5,(256-mark.height*sc)*.5,mark.width*sc,mark.height*sc));
  if(ink)nightSign(plane.material,1.85,{mask:ink});
  plane.name='Gate 1 lettering and crest print';plane.position.set(0,5.36,1.727);plane.receiveShadow=true;root.add(plane);
 }
 return root;
}
