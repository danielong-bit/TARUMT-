import {PerspectiveCamera,WebGLRenderTarget,Vector3} from 'three';

// One frame per incident, no continuous second view. Read in linear colour,
// then transfer to sRGB for the browser's JPEG encoder.
export function witnessCamera(renderer,scene,mirror){
 const w=320,h=400,camera=new PerspectiveCamera(32,w/h,.07,130);
 const look=new Vector3(),pixels=new Uint8Array(w*h*4);
 const lut=Uint8Array.from({length:256},(_,i)=>{
  const v=i/255;return Math.round(255*(v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055));
 });
 let target;
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
 function encode(){
  const ctx=canvas.getContext('2d'),image=ctx.createImageData(w,h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const dst=(y*w+x)*4,src=((h-1-y)*w+x)*4;
   for(let k=0;k<3;k++)image.data[dst+k]=lut[pixels[src+k]];
   image.data[dst+3]=255;
  }
  ctx.putImageData(image,0,0);
  return canvas.toDataURL('image/jpeg',.87);
 }
 async function snap(witness,player,guard){
  const old=renderer.getRenderTarget(),visible=mirror?.visible,shadow=renderer.shadowMap;
  const auto=shadow.autoUpdate,dirty=shadow.needsUpdate,clear=renderer.autoClear;
  const recording=witness.visible;
  let read;
  try{
   target??=new WebGLRenderTarget(w,h);
   camera.position.copy(witness.position);camera.position.y+=1.59;
   look.copy(player.position).lerp(guard.position,.42);look.y=guard.position.y+.87;
   camera.fov=360/Math.PI*Math.atan(1.44/camera.position.distanceTo(look));
   camera.lookAt(look);camera.updateProjectionMatrix();
   witness.visible=false;if(mirror)mirror.visible=false;
   shadow.autoUpdate=shadow.needsUpdate=false;renderer.autoClear=true;
   renderer.setRenderTarget(target);renderer.render(scene,camera);
   if(renderer.readRenderTargetPixelsAsync)read=renderer.readRenderTargetPixelsAsync(target,0,0,w,h,pixels);
   else renderer.readRenderTargetPixels(target,0,0,w,h,pixels);
  }finally{
   renderer.setRenderTarget(old);witness.visible=recording;if(mirror)mirror.visible=visible;
   shadow.autoUpdate=auto;shadow.needsUpdate=dirty;renderer.autoClear=clear;
  }
  await read;return encode();
 }
 return {snap,dispose:()=>target?.dispose()};
}
