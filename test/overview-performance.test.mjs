import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {makeCamera} from '../src/overview/camera.mjs';
import {visibleMap} from '../src/overview/visible-map.mjs';
import {bottomUpRgba,orientWorkerPixels,preparedTerrainTexture} from '../src/overview/prepared-terrain-texture.mjs';

test('worker terrain reuses transferred bytes and retains top-down fallback at lower GL limits',()=>{
 for(const height of [1,3,4]){
  const width=7,pixels=new Uint8ClampedArray(width*height*4+12).subarray(4,-8);
  for(let i=0;i<pixels.length;i++)pixels[i]=i*17%256;
  const original=pixels.slice(),expected=bottomUpRgba(pixels,width,height);
  orientWorkerPixels(pixels,width,height);
  const prepared={pixels,width,height,bottomUp:true},texture=preparedTerrainTexture(T,prepared,4096);
  assert.equal(texture.image.data.buffer,pixels.buffer);
  assert.deepEqual(texture.image.data,expected);
  let restored;
  const fallback=preparedTerrainTexture(T,prepared,2,{
   createCanvas:()=>({getContext:()=>({putImageData:img=>{restored=img;}})}),
   createImageData:data=>data
  });
  assert.ok(fallback.isCanvasTexture);
  assert.deepEqual(restored,original);
  assert.deepEqual(texture.image.data,expected);
 }
});

test('map drag and photo markers hit the same graded triangles as a full mesh raycast',()=>{
 const g=new T.PlaneGeometry(59,47,59,47).rotateX(-Math.PI/2),pos=g.attributes.position;
 for(let i=0;i<pos.count;i++)pos.setY(i,Math.cos(i*.13)*2);
 const terrain=new T.Mesh(g,new T.MeshBasicMaterial()),{pick,update}=visibleMap(T,terrain);
 const camera=new T.OrthographicCamera(-3,3,2,-2,.1,50);
 camera.position.set(0,22,0);camera.lookAt(0,0,0);camera.updateMatrixWorld();update(camera);
 // Include partial tiles and locations outside the cropped draw indices.
 for(const side of [T.FrontSide,T.BackSide,T.DoubleSide]){
  terrain.material.side=side;
  for(const x of [-35,-29,-13.5,0,2.5,18.5,29,31])for(const z of [-23,0,11,23]){
   const ray=new T.Raycaster(new T.Vector3(x,24,z),new T.Vector3(.04,-1,-.1).normalize());
   const ref=ray.intersectObject(terrain)[0]?.point,hit=pick(ray);
   if(ref)assert.ok(hit&&Math.hypot(hit.x-ref.x,hit.z-ref.z)<1e-8);
   else assert.equal(hit,null);
   ray.far=1;assert.equal(pick(ray),null);
  }
 }
});

test('map orbit clips only offscreen face runs and keeps triangle order on zoom and return',()=>{
 const model=visibleMap(T,new T.Mesh(new T.PlaneGeometry(8,8,4,4).rotateX(-Math.PI/2)));
 const camera=new T.OrthographicCamera(-2,2,2,-2,.1,100);
 const batches=[false,true].map(indexed=>{
  const g=new T.PlaneGeometry(48,3,96,1),mesh=new T.Mesh(indexed?g:g.toNonIndexed());
  const {position}=mesh.geometry.attributes;
  const original=mesh.geometry.index?.array.slice()??Uint16Array.from({length:position.count},(_,i)=>i);
  model.registerFaces(mesh);
  return {g:mesh.geometry,position,original};
 });
 for(const x of [-20,0,6,17,60,-20]){
  camera.position.set(x,0,8);camera.updateMatrixWorld();model.update(camera);
  const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  for(const {g,position,original} of batches){
   assert.ok(g.drawRange.count<original.length);
   const visible=g.index.array.subarray(0,g.drawRange.count);
   let n=0;
   for(let i=0;i<original.length;i+=3){
    if(visible[n]===original[i]&&visible[n+1]===original[i+1]&&visible[n+2]===original[i+2]){n+=3;continue;}
    const box=new T.Box3();
    for(let j=i;j<i+3;j++)box.expandByPoint(new T.Vector3().fromBufferAttribute(position,original[j]));
    assert.equal(frustum.intersectsBox(box),false);
   }
   assert.equal(n,visible.length);
   const version=g.index.version;model.update(camera);assert.equal(g.index.version,version);
  }
 }
 for(const {position} of batches){
  for(let i=0;i<position.count;i++)position.setX(i,-20);
  position.needsUpdate=true;
 }
 model.update(camera);
 for(const {g,original} of batches){assert.deepEqual(g.index.array,original);assert.equal(g.drawRange.count,original.length);}
});

test('opening at the current pose stays idle and panel changes only repaint labels',async t=>{
 const elements=new Map(),raf=new Map(),times=[];let seq=0,draws=0,ratio=1,camera;
 t.after(()=>camera?.hold());
 const globals={innerWidth:1200,innerHeight:820,devicePixelRatio:2,addEventListener(){},
  document:{hidden:true,addEventListener(){}},
  requestAnimationFrame:fn=>{raf.set(++seq,fn);return seq;},cancelAnimationFrame:key=>raf.delete(key)};
 for(const [key,value] of Object.entries(globals)){
  const prior=globalThis[key];globalThis[key]=value;
  t.after(()=>{if(prior===undefined)delete globalThis[key];else globalThis[key]=prior;});
 }
 function querySelector(id){
  if(!elements.has(id))elements.set(id,{style:{},hidden:true,offsetHeight:0,dataset:{},setAttribute(){},addEventListener(){},setPointerCapture(){}});
  return elements.get(id);
 }
 const gl={ALREADY_SIGNALED:1,TIMEOUT_EXPIRED:2,fenceSync:()=>1,flush(){},isContextLost:()=>false,deleteSync(){},clientWaitSync:()=>1};
 const domElement={addEventListener(){},style:{},width:0,height:0};
 const renderer={info:{reset(){}},getContext:()=>gl,getPixelRatio:()=>ratio,domElement,render(){draws++;},
  setDrawingBufferSize(w,h,v){ratio=v;domElement.width=Math.floor(w*v);domElement.height=Math.floor(h*v);}};
 const scene=new T.Scene();scene.fog=new T.Fog(0xffffff,200,500);
 camera=makeCamera({T,root:{querySelector},renderer,model:{scene,haze:0,boundary:{resize(){}},life(time){times.push(time);}},
  plan:{places:[]},pins:new Map(),reduce:false,smooth:false,software:false,choose(){},dismiss(){},rendered(){}});
 const step=(now=performance.now())=>{const callbacks=[...raf.values()];raf.clear();for(const fn of callbacks)fn(now);};
 camera.show(null);camera.opening();step();await new Promise(r=>setImmediate(r));step();
 assert.equal(camera.idle,true);assert.equal(raf.size,0);
 const start=draws;
 camera.overlay({hidePins:true});camera.layout();camera.layout();
 assert.equal(raf.size,1);step();assert.equal(querySelector('#oa-pins').hidden,true);
 camera.overlay(null);camera.clear();step();assert.equal(querySelector('#oa-pins').hidden,false);
 assert.equal(draws,start);
 const stage=querySelector('#oa-stage'),yaw=camera.pose().a;
 stage.onpointerdown({target:{closest:()=>null},button:2,pointerId:1,clientX:20,clientY:40});
 for(let x=30;x<=200;x+=10)stage.onpointermove({pointerId:1,clientX:x,clientY:40});
 assert.equal(raf.size,1);step();assert.equal(draws,start+1);
 assert.ok(Math.abs(camera.pose().a-(yaw-180*.006))<1e-8);
 stage.onpointermove({pointerId:1,clientX:200,clientY:40});
 assert.equal(raf.size,0);stage.onpointerup({pointerId:1});
 camera.home();assert.equal(camera.idle,false);step();assert.equal(draws,start+2);
 // A visible map keeps one frame for traffic, including while holding a
 // stationary pointer. Further input shares the pending frame.
 document.hidden=false;camera.view({d:80});
 const n=times.length;
 for(let i=0;i<120;i++){
  if(i===30)stage.onpointerdown({target:{closest:()=>null},button:2,pointerId:2,clientX:10,clientY:40});
  if(i>=30&&i<50)stage.onpointermove({pointerId:2,clientX:20+i,clientY:40});
  if(i===90)stage.onpointerup({pointerId:2});
  assert.equal(raf.size,1);
  step(1000+i*1000/60);
  assert.equal(times[n+i],(1000+i*1000/60)/1000);
 }
 document.hidden=true;step();
 assert.equal(times.length,n+120);assert.equal(raf.size,0);
});
