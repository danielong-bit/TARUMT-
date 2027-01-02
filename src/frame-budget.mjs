import {buildNow} from './build-stages.mjs';
import {makeTriangleClipReject,makePuddleScissor} from './clip-visibility.mjs';
// Keep the game's light, shadow and cloud presets intact when the GPU is busy.
// Change drawing-buffer size in infrequent steps, never the CSS size or camera.
export function baseRatio(width,height,dpr,lite,native=false){
 const ratio=Math.min(dpr,native?2:lite?1.05:1.75);
 if(native)return ratio;
 const budget=lite?1400000:2560*1440;
 return Math.min(ratio,Math.max(.55,Math.sqrt(budget/Math.max(1,width*height))));
}
export function frameBudget(){
 const levels=[1,.90,.80,.71];
 let level=0,slow=0,fast=0,settle=36,gpuSlow=0,gpuFast=0;
 let detail=false,backoff=0,late=0;
 let pressure=0,severe=0,hold=0,heavy=0,overloaded=false,frames=0,missed=0,elapsed=0;
 // A run of mildly slow, uneven frames may never hit the acute counters.
 // Sample two seconds of bounded intervals so a single GC stall cannot downshift.
 const recent=new Float64Array(90);
 let windowMs=0,windowFrames=0,cursor=0;
 function reset(){windowMs=windowFrames=cursor=frames=missed=elapsed=slow=fast=gpuSlow=gpuFast=pressure=severe=hold=0;settle=36;}
 function resize(next){
  level=next;reset();settle=70;hold=22;
  return true;
 }
 return {
  reset(){reset();heavy=0;overloaded=false;late=0;},
  get detail(){return detail;},
  get scale(){return levels[level];},
  get tier(){return level;},
  get heavy(){return overloaded;},
  // Software rasterizers can spend seconds completing a real GPU fence.
  // Normal frame-time sampling rejects long tab suspensions; use confirmed
  // completed fence durations instead, with a separate hysteresis.
  sampleGpu(ms){
   if(!Number.isFinite(ms)||ms<=0)return false;
   gpuSlow=ms>100?gpuSlow+1:Math.max(0,gpuSlow-1);
   gpuFast=ms<27?gpuFast+1:0;
   if(gpuSlow>=2&&level<levels.length-1)level++;
   else if(gpuFast>=48&&level>0)level--;
   else return false;
   reset();return true;
  },
  sample(ms,allowDetail=false){
   if(!(ms>0)||ms>500){reset();return false;}
   // Probe extra detail only after a stable baseline. Back off before the
   // regular resolution tiers, and avoid oscillating on marginal devices.
   if(backoff>0)backoff--;
   if(detail){
    late=ms>20?late+2:Math.max(0,late-1);
    if(!allowDetail||late>=10){
     detail=false;late=0;backoff=1800;reset();return true;
    }
   }
   // Track sustained >33 ms contention even at the floor DPR tier so callers
   // can relax secondary post-fx & reflection cadence without breaking DPR contract.
   heavy=ms>=33?Math.min(40,heavy+1):ms<24?Math.max(0,heavy-2):Math.max(0,heavy-1);
   // Use separate enter/exit thresholds so one good frame near 30 fps
   // cannot repeatedly flip reflection cadence and film strength.
   overloaded=heavy>=(overloaded?5:12);
   // A cold entry at 15–30 fps used to spend 64 frames at full size,
   // then another 98 per step. Act on a run of missed frames even while
   // settling, but ignore isolated upload/GC stalls and resize feedback.
   if(hold>0)hold--;
   else if(level<levels.length-1){
    if(windowFrames===recent.length)windowMs-=recent[cursor];
    else windowFrames++;
    recent[cursor]=Math.min(ms,40);windowMs+=recent[cursor];
    cursor=(cursor+1)%recent.length;
    if(windowFrames===recent.length&&windowMs>2000)return resize(level+1);
    pressure=ms>=28?pressure+1:Math.max(0,pressure-3);
    severe=ms>=55?severe+1:0;
    if(severe>=8)return resize(Math.min(level+2,levels.length-1));
    if(pressure>=12)return resize(level+1);
    // A missed refresh alternating with a good one never builds up
    // consecutive pressure. Bound the contribution of any single stall.
    frames++;elapsed+=Math.min(1000/30,ms);
    if(ms>22)missed++;
    if(frames===24){
     if(missed>=10&&elapsed>22*frames)return resize(level+1);
     frames=missed=elapsed=0;
    }
   }
   if(settle>0){settle--;return false;}
   slow=ms>22?slow+1:Math.max(0,slow-2);
   fast=ms<18.4?fast+1:Math.max(0,fast-6);
   if(slow>=28&&level<levels.length-1)return resize(level+1);
   if(fast>=165&&level>0)return resize(level-1);
   if(allowDetail&&!detail&&!backoff&&fast>=120){
    detail=true;reset();return true;
   }
   return false;
  }
 };
}

// Same indexed triangles, UVs, normals and colours as the graded terrain.
// Small index buffers share the vertex attributes. Keep boundary triangles
// whole and bound them using all three vertices, including cuts and ramps.
// Keep consecutive index runs, so a partial tile can be drawn with the
// original ordering, one draw call and no new buffer or re-upload.
export const terrainRunSize=128*3;
export const terrainRuns=new WeakMap();
export function tileTerrain(T,scene,size=120){
 return buildNow(tileTerrainStages(T,scene,size));
}
export function* tileTerrainStages(T,scene,size=120){
 const src=scene.getObjectByName('V7 · terrain mesh');
 const g=src?.geometry;
 if(!g?.index||!src.parent)return 0;
 const group=new T.Group();
 group.name=src.name+' / tiles';
 group.position.copy(src.position);group.quaternion.copy(src.quaternion);group.scale.copy(src.scale);
 const sources=[src,...src.children.filter(o=>o.isMesh&&o.userData.parkingMask)];
 let count=0;
 for(const surface of sources){
  const geo=surface.geometry,p=geo.attributes.position,idx=geo.index.array,bins=new Map(),v=new T.Vector3();
  for(let i=0;i<idx.length;i+=3){
   if(i&&i%6144===0)yield;
   const a=idx[i],b=idx[i+1],c=idx[i+2];
   const x=Math.round((p.getX(a)+p.getX(b)+p.getX(c))/(size*3));
   const z=Math.round((p.getZ(a)+p.getZ(b)+p.getZ(c))/(size*3));
   const key=x+','+z;let chunk=bins.get(key);
   if(!chunk){chunk={index:[],runs:[]};bins.set(key,chunk);}
   if(chunk.index.length%terrainRunSize===0)chunk.runs.push(new T.Box3());
   const box=chunk.runs[chunk.runs.length-1];
   chunk.index.push(a,b,c);
   for(let j=i;j<i+3;j++)box.expandByPoint(v.fromBufferAttribute(p,idx[j]));
  }
  yield;
  for(const [key,{index,runs}] of bins){
   const tile=new T.BufferGeometry(),box=new T.Box3();
   for(const run of runs)box.union(run);
   for(const [name,attribute] of Object.entries(geo.attributes))tile.setAttribute(name,attribute);
   tile.setIndex(index);tile.boundingBox=box;tile.boundingSphere=box.getBoundingSphere(new T.Sphere());
   const mesh=new T.Mesh(tile,surface.material);mesh.name=surface===src?'Ground / '+key:surface.name+' / '+key;
   if(runs.length>1)terrainRuns.set(mesh,{geometry:tile,runs});
   if(surface.userData.parkingMask)mesh.userData.parkingMask=surface.userData.parkingMask;
   mesh.receiveShadow=surface.receiveShadow;mesh.castShadow=surface.castShadow;group.add(mesh);count++;
   if(count%8===0)yield;
  }
 }
 src.parent.add(group);src.removeFromParent();
 return count;
}

// Terrain farther than 2.65 exponential fog lengths is effectively the fog
// colour. Test nearest point in the tile bounds, not the centre of the tile.
export function terrainRange(scene){
 const tiles=(scene.getObjectByName('V7 · terrain mesh / tiles')?.children??[]).map(tile=>{
  const {min,max}=tile.geometry.boundingBox;
  return {tile,minX:min.x,maxX:max.x,minZ:min.z,maxZ:max.z,on:tile.visible};
 });
 let lastX=Infinity,lastZ=Infinity,lastRadius=-1;
 return (x,z,density)=>{
  const r=2.65/Math.max(.001,density);
  if(Math.abs(lastRadius-r)<3&&(x-lastX)**2+(z-lastZ)**2<9)return;
  lastX=x;lastZ=z;lastRadius=r;
  const r2=r*r,rOn2=(r+12)*(r+12);
  for(let i=0;i<tiles.length;i++){
   const t=tiles[i];
   const dx=Math.max(t.minX-x,0,x-t.maxX),dz=Math.max(t.minZ-z,0,z-t.maxZ);
   const on=dx*dx+dz*dz<(t.on?rOn2:r2);
   if(on!==t.on){t.on=on;t.tile.visible=on;}
  }
 };
}

// A wet Gate 1 has two separated puddles in one broad bounding sphere.
// Use the exact same triangle rejection policy in the pre-render bounds
// pass, but only while our own reflector callback is installed.
const clipTests=new WeakMap();
export function reflectionClipped(mirror,camera){
 return !!clipTests.get(mirror.onBeforeRender)?.(mirror.geometry,camera,mirror.matrixWorld);
}

// The water surface itself still animates every frame. When the camera and
// lighting hold still, normally reuse the last planar view for 90 ms. A concurrent
// shadow pass may postpone a stationary view, bounded to avoid starvation.
export function cacheReflection(T,mirror,readState,hooks){
 const draw=mirror.onBeforeRender,clipped=hooks?.rejectInvisible?makeTriangleClipReject(T):null;
 const scissor=clipped&&mirror.isReflector?makePuddleScissor(T):null;
 const rect=new T.Vector4(),priorRect=new T.Vector4(),world=new T.Matrix4();
 let stamp=-Infinity,lastBlend,lastLight,lastGeometry,away=false,wasPartial=false;
 function outside(geometry,camera,matrix){
  if(!clipped(geometry,camera,matrix))return false;
  away=true;return true;
 }
 const eye=new T.Vector3(),rot=new T.Quaternion(),pos=new T.Vector3(),projection=new T.Matrix4();
 mirror.onBeforeRender=function(renderer,scene,camera,geometry,material,group){
  if(clipped&&outside(geometry??mirror.geometry,camera,mirror.matrixWorld))return;
  const {time,blend,light,force,defer=false,minInterval=0,moveInterval=0}=readState();
  const sameContext=stamp>-Infinity&&!away&&lastLight===light&&lastBlend===blend&&lastGeometry===mirror.geometry&&
   pos.equals(mirror.position)&&world.equals(mirror.matrixWorld)&&projection.equals(camera.projectionMatrix);
  if(!force&&sameContext&&time>=stamp){
   const dt=time-stamp;
   // A fixed 65–140 ms hold produces visible jumps while jogging. Allow
   // only tiny motion within two 60 Hz frames. Fast pans and near-ground
   // translation must update the image and its projective matrix together.
   // A changed view can expose new texels beyond a partial draw.
   if(!wasPartial&&moveInterval>0&&dt+1e-6<Math.min(moveInterval,1/30)&&
      eye.distanceToSquared(camera.position)<.06*.06&&Math.abs(rot.dot(camera.quaternion))>.99996)return;
   const interval=Math.min(.14,Math.max(.09,minInterval,defer?.125:0));
   if(dt<interval&&eye.equals(camera.position)&&rot.equals(camera.quaternion))return;
  }
  hooks?.beforeDraw?.();
  // The primary WebGL render has already updated the world matrices.
  // Reflector changes only the nested camera; no scene transform is changed
  // inside our reflection hooks. Avoid a duplicate full-scene traversal,
  // not a duplicate reflection image. Always restore the exact previous flag.
  const autoWorld=scene?.matrixWorldAutoUpdate;
  const skipNestedWorld=renderer?.isWebGLRenderer===true&&typeof autoWorld==='boolean';
  const target=scissor&&renderer?.isWebGLRenderer?mirror.getRenderTarget():null;
  const partial=target&&scissor(mirror,camera,target,rect);
  if(partial){
   priorRect.copy(target.scissor);
   target.scissor.copy(rect);target.scissorTest=true;
  }
  if(skipNestedWorld)scene.matrixWorldAutoUpdate=false;
  try{draw.call(this,renderer,scene,camera,geometry,material,group);}
  finally{
   if(partial){target.scissor.copy(priorRect);target.scissorTest=false;}
   if(skipNestedWorld)scene.matrixWorldAutoUpdate=autoWorld;
   hooks?.afterDraw?.();
  }
  eye.copy(camera.position);rot.copy(camera.quaternion);pos.copy(mirror.position);
  world.copy(mirror.matrixWorld);away=false;wasPartial=!!partial;
  projection.copy(camera.projectionMatrix);lastGeometry=mirror.geometry;
  stamp=time;lastBlend=blend;lastLight=light;
 };
 if(clipped)clipTests.set(mirror.onBeforeRender,outside);
}

// WebGLRenderer.setPixelRatio also calls setSize. Resizing the drawing
// buffer twice discards the visible frame and reallocates GPU memory.
// Resizing clears the default framebuffer. Keep the last walking request
// until its first draw owns the screen, leaving aerial resize independent.
const suspended=new WeakMap();
export function deferWalkFit(renderer){
 const pending={};
 suspended.set(renderer,pending);
 return (apply=true)=>{
  if(suspended.get(renderer)!==pending)return;
  suspended.delete(renderer);
  if(apply&&pending.size)fitCanvas(renderer,...pending.size);
 };
}
export function fitCanvas(renderer,width,height,ratio,aerial=false){
 const pending=!aerial&&suspended.get(renderer);
 if(pending){pending.size=[width,height,ratio];return;}
 const canvas=renderer.domElement;
 if(renderer.getPixelRatio()!==ratio||canvas.width!==Math.floor(width*ratio)||canvas.height!==Math.floor(height*ratio)){
  renderer.setDrawingBufferSize(width,height,ratio);
 }
 canvas.style.width='100%';canvas.style.height='100%';
}
