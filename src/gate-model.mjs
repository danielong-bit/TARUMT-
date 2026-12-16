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
export function gatePlacement(gate,gx,gz,lite=false,mark=null){
 const root=gate.clone(true);
 root.position.set(gx,0,gz);
 root.traverse(n=>{
  if(!n.isMesh)return;
  n.material=n.material.clone();const m=n.material;
  const glass=/teal laminated/i.test(m.name);
  if(glass){
   m.transmission=0;m.transparent=true;m.opacity=lite?.62:.55;m.depthWrite=false;
   m.userData.phaseOpacity=m.opacity;m.userData.phaseKeepTransparent=true;n.renderOrder=3;
  }
  n.castShadow=!glass;n.receiveShadow=true;
 });
 // Optical print on the physical Blender signboard, not a photo background.
 if(mark&&typeof document!=='undefined'){
  const c=document.createElement('canvas');c.width=1024;c.height=256;
  const ctx=c.getContext('2d');ctx.fillStyle='#ece9e0';ctx.fillRect(0,0,c.width,c.height);
  const sc=Math.min(960/mark.width,228/mark.height);
  ctx.drawImage(mark,(1024-mark.width*sc)*.5,(256-mark.height*sc)*.5,mark.width*sc,mark.height*sc);
  const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=lite?2:8;
  const plane=new T.Mesh(new T.PlaneGeometry(3.50,.827),new T.MeshStandardMaterial({map:tex,color:'#e8e7e1',roughness:.74,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
  plane.name='Gate 1 lettering and crest print';plane.position.set(0,5.36,1.727);plane.receiveShadow=true;root.add(plane);
 }
 return root;
}
