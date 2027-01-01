import {PerspectiveCamera,WebGLRenderTarget,Vector3} from 'three';

// The film pipeline draws linear colour. Direct-to-screen phones already
// have tone-mapped sRGB programs and should never compile a second set.
export function witnessCamera(renderer,scene,mirror,{direct,mobile}){
 const w=mobile?256:320,h=mobile?320:400,camera=new PerspectiveCamera(32,w/h,.07,68);
 const look=new Vector3();
 const lut=Uint8Array.from({length:256},(_,i)=>{
  if(direct)return i;
  const v=i/255;return Math.round(255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055));
 });
 let target;
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 function encode(pixels){
  const ctx=canvas.getContext('2d'),image=ctx.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const dst=(y*w+x)*4,src=((h-1-y)*w+x)*4;
   for(let k=0;k<3;k++)image.data[dst+k]=lut[pixels[src+k]];
   image.data[dst+3]=255;
  }
  ctx.putImageData(image,0,0);
  return new Promise((resolve,reject)=>{
   canvas.toBlob(blob=>{
    if(!blob)return resolve(null);
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);reader.onerror=reject;
    reader.readAsDataURL(blob);
   },'image/jpeg',.86);
  });
 }
 async function snap(witness,player,guard,kind){
  const old=renderer.getRenderTarget(),visible=mirror?.visible,shadow=renderer.shadowMap;
  const auto=shadow.autoUpdate,dirty=shadow.needsUpdate,clear=renderer.autoClear;
  const recording=witness.visible,background=scene.background;
  if(!renderer.readRenderTargetPixelsAsync)return null;
  const pixels=new Uint8Array(w*h*4);
  let read;
  try{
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
   camera.position.copy(witness.position);camera.position.y+=1.59;
   look.copy(player.position).lerp(guard.position,kind?.5:.42);look.y=guard.position.y+.87;
   const span=kind?Math.max(1.55,player.position.distanceTo(guard.position)*.75+1):1.44;
   camera.fov=Math.min(105,360/Math.PI*Math.atan(span/camera.position.distanceTo(look)));
   camera.lookAt(look);camera.updateProjectionMatrix();
   // Match the horizon beyond the 68 m snapshot frustum without drawing the full campus.
   if(!background&&scene.fog)scene.background=scene.fog.color;
   witness.visible=false;if(mirror)mirror.visible=false;
   shadow.autoUpdate=shadow.needsUpdate=false;renderer.autoClear=true;
   renderer.setRenderTarget(target);renderer.render(scene,camera);
   read=renderer.readRenderTargetPixelsAsync(target,0,0,w,h,pixels);
  }finally{
   renderer.setRenderTarget(old);scene.background=background;witness.visible=recording;if(mirror)mirror.visible=visible;
   shadow.autoUpdate=auto;shadow.needsUpdate=dirty;renderer.autoClear=clear;
  }
  await read;return encode(pixels);
 }
 return {snap,dispose:()=>target?.dispose()};
}
