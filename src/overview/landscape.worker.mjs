import {Vector2,ShapeUtils,CanvasTexture,PlaneGeometry,SRGBColorSpace,Mesh,MeshLambertMaterial} from 'three';
const T={Vector2,ShapeUtils,CanvasTexture,PlaneGeometry,SRGBColorSpace,Mesh,MeshLambertMaterial};
import {createRoadIndex} from '../campus-packs/campus-road-math.mjs';
import {landscapeStages} from './landscape.mjs';
import {orientWorkerPixels} from './prepared-terrain-texture.mjs';

// The survey/road/pixel pipeline remains identical; only Canvas2D raster work,
// planting and terrain construction move off the animation/input thread.
self.onmessage=({data:{plan,lite,streets}})=>{
 try{
  self.postMessage({progress:'start'});
  plan.index=createRoadIndex({recurve:true});
  self.postMessage({progress:'road index'});
  let seed=3433;
  const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const blocks=[],plants=[],faces=[],exterior=[];
  const stage=landscapeStages(T,plan,lite,rng,(...x)=>blocks.push(x),(...x)=>plants.push(x),
   (...x)=>faces.push(x),streets,(...x)=>exterior.push(x),{value:0},()=>new OffscreenCanvas(1,1));
  let step,count=0;
  do{
   const before=performance.now();step=stage.next();count++;
   if(performance.now()-before>300||count%150===0)self.postMessage({progress:'landscape',count,stepMs:performance.now()-before});
  }while(!step.done);
  const terrain=step.value;
  self.postMessage({progress:'landscape complete',count});
  const geometry=terrain.geometry,canvas=terrain.material.map.image;
  const pixels=canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
  orientWorkerPixels(pixels,canvas.width,canvas.height);
  const position=geometry.attributes.position.array,normal=geometry.attributes.normal.array,uv=geometry.attributes.uv.array,index=geometry.index.array;
  self.postMessage({blocks,plants,faces,exterior,pixels,bottomUp:true,width:canvas.width,height:canvas.height,parameters:geometry.parameters,position,normal,uv,index},
   [pixels.buffer,position.buffer,normal.buffer,uv.buffer,index.buffer]);
 }catch(error){self.postMessage({error:String(error)});}
};
