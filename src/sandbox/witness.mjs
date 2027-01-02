import {PerspectiveCamera,WebGLRenderTarget,Vector3} from 'three';
import {frameWitness,sightTest} from './witnessFrame.mjs';

export function polish(image,random=Math.random){
 // CSS contrast(1.06) then saturate(1.08) in sRGB. Fuse with a tiny
 // monochrome grain to avoid an extra canvas/readback on mobile Safari.
 const data=image.data;
 for(let i=0;i<data.length;i+=4){
  const grey=data[i]*.213+data[i+1]*.715+data[i+2]*.072;
  const bias=-.0848*grey-7.65+3.6*(random()-.5);
  for(let k=i;k<i+3;k++)data[k]=1.1448*data[k]+bias;
 }
}

// The film pipeline draws linear colour. Direct-to-screen phones already
// have tone-mapped sRGB programs and should never compile a second set.
export function witnessCamera(renderer,scene,mirror,{direct,mover,observers=[],onShot}){
 const w=360,h=450,camera=new PerspectiveCamera(37,w/h,.07,68);
 let booms;
 const lut=Uint8Array.from({length:256},(_,i)=>{
  if(direct)return i;
  const v=i/255;return Math.round(255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055));
 });
 let target,glass;
 function ensure(){
   if(!target){
    target=new WebGLRenderTarget(w,h,{generateMipmaps:false});
    if(direct){
     // Three's WebGLRenderer uses its display-target flag for both
     // tone mapping and output colour space (no XR session is started).
     target.isXRRenderTarget=true;
     target.texture.colorSpace=renderer.outputColorSpace;
     target.texture.internalFormat='RGBA8';
    }
   }

 }
 // Borrow the offscreen surface only while the bathroom is in use. Hide
 // both reflective meshes to prevent recursion and texture feedback.
 function mirrorFrame(view,mesh){
  if(!mesh||renderer.getRenderTarget()||renderer.xr?.isPresenting)return false;
  ensure();glass=mesh;
  const background=scene.background;
  if(!background&&scene.fog)scene.background=scene.fog.color;
  const old=renderer.getRenderTarget(),visible=mirror?.visible,show=mesh.visible;
  const shadows=renderer.shadowMap,auto=shadows.autoUpdate,dirty=shadows.needsUpdate,clear=renderer.autoClear;
  try{
   if(mirror)mirror.visible=false;
   mesh.visible=false;
   shadows.autoUpdate=shadows.needsUpdate=false;renderer.autoClear=true;
   renderer.setRenderTarget(target);renderer.render(scene,view);
   if(mesh.material.map!==target.texture){
    mesh.material.map=target.texture;mesh.material.needsUpdate=true;
   }
   return true;
  }finally{
   renderer.setRenderTarget(old);scene.background=background;mesh.visible=show;if(mirror)mirror.visible=visible;
   shadows.autoUpdate=auto;shadows.needsUpdate=dirty;renderer.autoClear=clear;
  }
 }
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 function encode(pixels){
  const ctx=canvas.getContext('2d'),image=ctx.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const dst=(y*w+x)*4,src=((h-1-y)*w+x)*4;
   for(let k=0;k<3;k++)image.data[dst+k]=lut[pixels[src+k]];
   image.data[dst+3]=255;
  }
  polish(image);ctx.putImageData(image,0,0);
  return new Promise((resolve,reject)=>{
   canvas.toBlob(blob=>{
    if(!blob)return resolve(null);
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);reader.onerror=reject;
    reader.readAsDataURL(blob);
   },'image/jpeg',.78);
  });
 }
 async function snap(witness,player,guard,kind){
  const old=renderer.getRenderTarget(),visible=mirror?.visible,shadow=renderer.shadowMap;
  const auto=shadow.autoUpdate,dirty=shadow.needsUpdate,clear=renderer.autoClear;
  if(!renderer.readRenderTargetPixelsAsync)return null;
  booms??=['Yum Yum','Arena'].map(side=>scene.getObjectByName('Gate 1 / '+side+'-side automatic boom')).filter(Boolean);
  const clearRay=sightTest(mover,booms);
  const eyes=(kind==='portrait'||!observers.includes(witness))?[witness]:[witness,...observers.filter(o=>o!==witness)];
  const actors=player.parent.children.filter(o=>o.visible&&o.isGroup&&o!==player&&o!==guard);
  const body=new Vector3(),ray=new Vector3(),relative=new Vector3();
  const sight=(eye,target,observer)=>{
   if(!clearRay(eye,target))return false;
   ray.subVectors(target,eye);
   for(const obj of actors){
    if(obj===observer)continue;
    relative.subVectors(obj.position,eye);
    const t=(relative.x*ray.x+relative.z*ray.z)/(ray.x**2+ray.z**2);
    if(t<0||t>.95)continue;
    body.copy(eye).addScaledVector(ray,t);
    if(body.y>obj.position.y+1.85||body.y<obj.position.y)continue;
    if((body.x-obj.position.x)**2+(body.z-obj.position.z)**2<.24**2)return false;
   }
   return true;
  };
  witness=frameWitness(camera,eyes,player,guard,kind,sight);
  if(!witness)return null;
  const recording=witness.visible,background=scene.background,wasGlass=glass?.visible;
  const pixels=new Uint8Array(w*h*4);
  let read;
  try{
   ensure();if(glass)glass.visible=false;
   // Match the horizon beyond the 68 m snapshot frustum without drawing the full campus.
   if(!background&&scene.fog)scene.background=scene.fog.color;
   witness.visible=false;if(mirror)mirror.visible=false;
   shadow.autoUpdate=shadow.needsUpdate=false;renderer.autoClear=true;
   renderer.setRenderTarget(target);renderer.render(scene,camera);
   read=renderer.readRenderTargetPixelsAsync(target,0,0,w,h,pixels);
  }finally{
   renderer.setRenderTarget(old);if(glass)glass.visible=wasGlass;scene.background=background;witness.visible=recording;if(mirror)mirror.visible=visible;
   shadow.autoUpdate=auto;shadow.needsUpdate=dirty;renderer.autoClear=clear;
  }
  onShot?.(witness);
  await read;return encode(pixels);
 }
 return {snap,mirrorFrame,dispose:()=>target?.dispose()};
}
