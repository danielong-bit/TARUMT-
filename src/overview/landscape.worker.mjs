import {Vector2,ShapeUtils,PlaneGeometry,Color,BufferAttribute,BufferGeometry} from 'three';
const T={Vector2,ShapeUtils,PlaneGeometry,Color,BufferAttribute,BufferGeometry};
import {createRoadIndex} from '../campus-packs/campus-road-math.mjs';
import {landscapeCanvas,landscapeGrid,landscapeRoads} from './landscape.mjs';
import {landscapeFaces} from './landscape-faces.mjs';
import {orientWorkerPixels} from './prepared-terrain-texture.mjs';
import {openLandscapeCache,terrainBuffers} from './landscape-cache.mjs';

// The survey/road/pixel pipeline remains identical; only Canvas2D raster work,
// planting and terrain construction move off the animation/input thread.
function run(stage){
 let step,count=0;
 do{
  const before=performance.now();step=stage.next();count++;
  if(performance.now()-before>300||count%150===0)self.postMessage({progress:'landscape',count});
 }while(!step.done);
 return step.value;
}

self.onmessage=async({data:{plan,lite,streets,part,version}})=>{
 try{
  self.postMessage({progress:'start'});
  let cache;
  if(part==='canvas'&&version){
   try{
    cache=await openLandscapeCache(version);
    const saved=await cache?.read(),buffers=terrainBuffers(saved);
    if(buffers){
     cache.close();
     self.postMessage({...saved,cacheHit:true},buffers);
     return;
    }
   }catch{cache?.close();cache=null;}
  }
  const roads=landscapeRoads(plan.roads),result={},transfers=[];
  if(part!=='grid'){
   plan.index=createRoadIndex({recurve:true});
   let seed=3433;
   const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
   const blocks=[],plants=[],exterior=[];
   const canvas=run(landscapeCanvas(T,plan,lite,rng,(...x)=>blocks.push(x),(...x)=>plants.push(x),
    streets,(...x)=>exterior.push(x),()=>new OffscreenCanvas(1,1),roads));
   const pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
   orientWorkerPixels(pixels,canvas.width,canvas.height);
   const districtBuffers=run(landscapeFaces(T,exterior,true));
   Object.assign(result,{blocks,plants,pixels,bottomUp:true,width:canvas.width,height:canvas.height,districtBuffers});
   transfers.push(pixels,...Object.values(districtBuffers));
   canvas.width=canvas.height=1;
  }
  if(part!=='canvas'){
   const faces=[];
   const geo=run(landscapeGrid(T,roads,lite,(...x)=>faces.push(x)));
   const curbBuffers=run(landscapeFaces(T,faces));
   const position=geo.attributes.position.array,normal=geo.attributes.normal.array,uv=geo.attributes.uv.array,index=geo.index.array;
   Object.assign(result,{parameters:geo.parameters,position,normal,uv,index,curbBuffers});
   transfers.push(position,normal,uv,index,...Object.values(curbBuffers));
  }
  // Start the copy before transferring ownership, but never hold up the
  // first map frame for the disk transaction or a storage quota error.
  const saving=cache?.write(result).catch(()=>{});
  if(saving)result.saving=true;
  self.postMessage(result,transfers.map(a=>a.buffer));
  if(saving){
   await Promise.race([saving,new Promise(resolve=>setTimeout(resolve,4000))]);
   cache.close();self.close();
  }
 }catch(error){self.postMessage({error:String(error)});}
};
