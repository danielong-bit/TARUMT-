import {rainwood} from '../src/rainwood.mjs';
import {terrainAvailable,campusProfile,campusSiteHeight,configureCampusCuts,groundGradeRefinements} from '../src/campus-height.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';
import {installWestGrade} from '../src/west-grade.mjs';
import {DTAR_LIFT} from '../src/teaching-courts/dtar-porch.mjs';
import {duskSun,daySun} from '../src/campus-dusk.mjs';
import {bakeDuskLights} from '../src/bayu-lighting.mjs';
import {applyCampusPacks} from '../src/campus-packs/index.mjs';
import {parseGate} from '../src/gate-model.mjs';
// Offline entry point; no browser, photos, or fetched meshes are required.
// Rebuild the project's real world matrices and buffer attributes, then export
// all nearby opaque triangles. No boxes substituted for the generated meshes.
import * as T from 'three';
import {readFileSync} from 'node:fs';
import {buildWorld,map,landmarks} from '../src/world.mjs';
import {buildArena} from '../src/arena.mjs';
import {buildEcology} from '../src/ecology.mjs';
import {isReceiver} from './surface-receivers.mjs';

const graded=process.env.TAR_V7_GRADE!=='0'&&terrainAvailable;
const arenaFloor=graded?campusSiteHeight('arena'):0;
export const charts=[
  {name:'Gate 1 · apron and lanes',bounds:[-35,39,3,73],size:[114,102]},
  {name:'Arena · Bayu Walk',bounds:[-10,-21,10,graded?32:39],size:[60,graded?159:180],...(graded?{floor:arenaFloor}:{})}
];
// Absolute world coordinates. CPU rows and the 3D texture both vary X first,
// then Y, then Z. The shader samples only the six valid lobe slabs for one site.
// V7 capture is opt-in while the playable staging geometry changes. V6's
// shipped cache is independently retained until the new one is verified.
export const volumes=[
  {name:'Gate 1',origin:[-33,.43,41],step:[2,1.12,2],size:[17,6,15]},
  {name:'Bayu Walk',origin:[-8,.43+arenaFloor,-19],step:[2,1.12,2],size:[9,6,29]}
];
export const probePoints=volumes.flatMap(({origin,step,size})=>{
  const a=[];
  for(let z=0;z<size[2];z++)for(let y=0;y<size[1];y++)for(let x=0;x<size[0];x++)
    a.push(new T.Vector3(origin[0]+x*step[0],origin[1]+y*step[1],origin[2]+z*step[2]));
  return a;
});
export const scenes={
  present:{sun:daySun.direction,sunRGB:new T.Color(daySun.color).multiplyScalar(daySun.intensity).toArray(),sky:[.35,.415,.445]},
  after:{sun:duskSun.direction,sunRGB:new T.Color(duskSun.color).multiplyScalar(duskSun.intensity).toArray(),sky:[.165,.205,.258],lamps:bakeDuskLights(T).map(l=>[l[0],l[1]+arenaFloor,...l.slice(2)])}
};
// Read literal public placement tuples only. This does not execute main.mjs.
function ecology() {
  const main=readFileSync(new URL('../src/main.mjs',import.meta.url),'utf8');
  const cfg={contacts:false,sprays:false};
  for(const [,key,list] of main.matchAll(/\b(palms|figs|groves|beds|debris|vines)\s*:\s*geo\((\[\[.*?\]\])\)/gs)){
    cfg[key]=[...list.matchAll(/\[([^\[\]]+)\]/g)].map(m=>{
      const [x,y,...opt]=m[1].split(',').map(s=>{
        const v=s.trim();return v==='Math.PI'?Math.PI:v==='Math.PI/2'?Math.PI/2:Number(v);
      });
      if(![x,y,...opt].every(Number.isFinite))throw Error('Invalid ecology '+key);
      return [...map(x,y),...opt];
    });
  }
  for(const key of ['palms','figs','groves','beds','debris','vines'])if(!cfg[key]?.length)throw Error('Missing ecology '+key);
  return cfg;
}
const rawGate=readFileSync(new URL('../src/assets/gate1-blender.glb',import.meta.url));
const installedGate=await parseGate(rawGate.buffer.slice(rawGate.byteOffset,rawGate.byteOffset+rawGate.byteLength));
function generate() {
  const scene=new T.Group(),present=new T.Group(),after=new T.Group();
  const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry();
  let seed=0x327e51;
  function rng(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296;}
  const cache=new Map(),noop=()=>{};
  // Match consumption of the world seed by the 256² procedural material pass.
  function canvasMat(name,color,draw){
    draw?.({fillRect:noop},256,256);
    for(let i=0;i<65536;i++)rng();
    return new T.MeshStandardMaterial({name,color});
  }
  function mat(name,color){
    const k=name+'|'+color;if(cache.has(k))return cache.get(k);
    const noisy=/paving|asphalt|curb|cement|grass|laterite|roof|concrete|path|rust|court|moss/.test(name);
    const m=noisy?canvasMat(name,color,()=>{for(let i=0;i<7200;i++)rng();}):new T.MeshStandardMaterial({name,color});
    cache.set(k,m);return m;
  }
  function box(x,y,z,w,h,d,m,a=0){
    const o=new T.Mesh(cube,m);o.position.set(x,y,z);o.rotation.y=a;o.scale.set(w,h,d);scene.add(o);return o;
  }
  function flat(x,z,w,d,m,y=0){
    const o=new T.Mesh(plane,m);o.position.set(x,y,z);o.rotation.x=-Math.PI/2;o.scale.set(w,d,1);scene.add(o);return o;
  }
  function sign(label,x,y,z,w,h,opts={}){
    const o=new T.Mesh(plane,new T.MeshStandardMaterial({name:'Sign',color:opts.background||'#3c4032'}));
    o.position.set(x,y,z);o.scale.set(w,h,1);o.rotation.y=opts.yaw||0;scene.add(o);return o;
  }
  const cut=[];const api={scene,present,after,mat,canvasMat,box,flat,sign,block:noop,rng,gateVisual:installedGate};
  if(graded)Object.assign(api,{support:noop,terrainCut:r=>cut.push({...r,delta:null}),highRelief:true,gate2Street:true});
  buildWorld(T,api);buildArena(T,api);
  applyCampusPacks(T,api,{map,landmarks,lite:false,bake:true,dem:graded});
  if(graded)installWestGrade(T,api);
  buildEcology(T,{...api,ecology:ecology()});
  if(graded){
   configureCampusCuts(cut);
   gradeLegacyScene(T,{roots:[scene,present,after],grade:campusProfile,cutRects:cut,refineRects:groundGradeRefinements,pads:[
    {x:0,z:0,names:['Arena · colonnade','Arena · monsoon']},
    {x:-184.62,z:-6.46,names:['West Garden · ']},
    {x:51.34,z:-24.82,extraY:DTAR_LIFT,names:['DTAR · Block T / ']},
   ]});
  }
  if(graded)rainwood(T,scene,after,campusProfile);
  return {scene,present,after};
}
export const crop=[-65,-53,45,99]; // 30 m or more around both charts.
// The V5 capture predates the extra Gate 3 branch's final west paving strip.
// Omit this single, out-of-chart connector (over 26 m from either receiver)
// for deterministic replay of the exported capture; not a hole in the game.
const westLink=map((537+616)/2,(558+555)/2);
const area=new T.Box3(new T.Vector3(crop[0],-1,crop[1]),new T.Vector3(crop[2],60,crop[3]));
function extract(root,shared,bushIDs){
  root.updateMatrixWorld(true);
  const matrix=new T.Matrix4(),part=new T.Matrix4(),box=new T.Box3();
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),ab=new T.Vector3(),ac=new T.Vector3();
  const color=new T.Color(),tint=new T.Color(),albedo=new T.Color();
  let count=0,receivers=0,instances=0;
  const receiverNames=new Set(),blocked=new Set(),lamps=[];
  const local=new T.Vector3(),inverse=new T.Matrix4(),holder=new T.Box3();
  function maskInterior(g,matrix,bounds){
    // Closed primitive tests in their actual local frames. Keep loose props
    // and slender columns from injecting invalid interior lighting into the grid.
    const {type,parameters:p}=g;
    const cylinder=type==='CylinderGeometry'&&!p.openEnded;
    if(type!=='BoxGeometry'&&!cylinder&&type!=='SphereGeometry')return;
    holder.copy(bounds).expandByScalar(.018);
    inverse.copy(matrix).invert();
    const e=inverse.elements;
    const localPadding=i=>.018*Math.hypot(e[i],e[i+4],e[i+8]);
    const ax=localPadding(0),ay=localPadding(1),az=localPadding(2);
    for(let i=0;i<probePoints.length;i++){
      if(!holder.containsPoint(probePoints[i]))continue;
      local.copy(probePoints[i]).applyMatrix4(inverse);
      const {x,y,z}=local;
      if(cylinder){
        if(Math.abs(y)>p.height*.5+ay)continue;
        const t=Math.max(0,Math.min(1,y/p.height+.5)),r=p.radiusBottom*(1-t)+p.radiusTop*t;
        if((x/(r+ax))**2+(z/(r+az))**2>1)continue;
      }else if(type==='BoxGeometry'){
        if(Math.abs(x)>p.width*.5+ax||Math.abs(y)>p.height*.5+ay||Math.abs(z)>p.depth*.5+az)continue;
      }else if(local.length()>p.radius+Math.max(ax,ay,az))continue;
      blocked.add(i);
    }
  }
  const chunks=[];let data=new Float32Array(13*4096),cursor=0;
  function flush(){chunks.push(Buffer.from(data.buffer,0,cursor*4));data=new Float32Array(13*4096);cursor=0;}
  root.traverse(o=>{
    if(o.isPointLight){
      lamps.push([...o.getWorldPosition(new T.Vector3()).toArray(),...o.color.clone().multiplyScalar(o.intensity).toArray(),o.distance,o.decay]);
      return;
    }
    if(!o.isMesh||!o.visible)return;
    const m=o.material,g=o.geometry;
    // Thin cutout cards must not become opaque black curtains. Omit these,
    // animated/translucent objects, phase glass, procedural decal pads and nets.
    if(!m.color||m.transparent||m.alphaTest>0||m.isMeshBasicMaterial||
       /Arena \/ (wild creepers|curtains of vines|roof ball-stop net|arena wordmark)/i.test(m.name))return;
    if(!g.boundingBox)g.computeBoundingBox();
    const {position:p,color:vc}=g.attributes,idx=g.index,len=idx?.count??p.count;
    const isArenaBush=o.name==='Arena / IcosahedronGeometry';
    const receiver=shared&&isReceiver(m);
    if(receiver)receiverNames.add(m.name);
    // Albedo = base tint × instance/vertex colour, plus representative texture
    // reflectance for materials that use white as their multiplicative tint.
    color.copy(m.color);
    if(m.map?.isDataTexture&&m.map.image.data instanceof Uint8Array){
      const pixels=m.map.image.data,rgb=new T.Color(0,0,0),sample=new T.Color();
      const cs=m.map.colorSpace||T.LinearSRGBColorSpace;
      for(let i=0;i<pixels.length;i+=4)rgb.add(sample.setRGB(pixels[i]/255,pixels[i+1]/255,pixels[i+2]/255,cs));
      color.multiply(rgb.multiplyScalar(4/pixels.length));
    }
    for(let j=0;j<(o.isInstancedMesh?o.count:1);j++){
      matrix.copy(o.matrixWorld);
      if(o.isInstancedMesh){o.getMatrixAt(j,part);matrix.multiply(part);}
      if(!box.copy(g.boundingBox).applyMatrix4(matrix).intersectsBox(area))continue;
      if(m.name==='paving'&&Math.abs(matrix.elements[12]-westLink[0])<.001&&
         Math.abs(matrix.elements[14]-westLink[1])<.001&&box.max.y<.06)continue;
      maskInterior(g,matrix,box);
      tint.copy(color);
      if(o.isInstancedMesh&&o.instanceColor){o.getColorAt(j,albedo);tint.multiply(albedo);}
      if(m.metalness)tint.multiplyScalar(1-m.metalness);
      instances++;
      for(let i=0;i+2<len;i+=3){
        const ia=idx?idx.getX(i):i,ib=idx?idx.getX(i+1):i+1,ic=idx?idx.getX(i+2):i+2;
        a.fromBufferAttribute(p,ia).applyMatrix4(matrix);
        b.fromBufferAttribute(p,ib).applyMatrix4(matrix);
        c.fromBufferAttribute(p,ic).applyMatrix4(matrix);
        if(!box.makeEmpty().expandByPoint(a).expandByPoint(b).expandByPoint(c).intersectsBox(area))continue;
        const n=ab.subVectors(b,a).cross(ac.subVectors(c,a)),len2=n.lengthSq();
        if(len2<1e-16)continue;
        const inBayu=graded&&(box.min.z+box.max.z)*.5<34;
        const offset=inBayu?arenaFloor:0;
        const side=receiver&&n.y*n.y>len2*.9999&&box.max.y<=offset+.34&&box.min.y>=offset-.06;
        albedo.copy(tint);
        if(m.vertexColors&&vc){
          albedo.r*=(vc.getX(ia)+vc.getX(ib)+vc.getX(ic))/3;
          albedo.g*=(vc.getY(ia)+vc.getY(ib)+vc.getY(ic))/3;
          albedo.b*=(vc.getZ(ia)+vc.getZ(ib)+vc.getZ(ic))/3;
        }
        if(cursor===data.length)flush();
        a.toArray(data,cursor);b.toArray(data,cursor+3);c.toArray(data,cursor+6);
        data[cursor+9]=Math.min(.94,albedo.r);data[cursor+10]=Math.min(.94,albedo.g);data[cursor+11]=Math.min(.94,albedo.b);
        if(bushIDs&&isArenaBush)bushIDs.add(count);
        data[cursor+12]=Number(side);cursor+=13;count++;receivers+=Number(side);
      }
    }
  });
  flush();
  if(shared&&(!receiverNames.has('gate asphalt')||![...receiverNames].some(s=>/terrazzo/i.test(s))))throw Error('Missing Gate or Arena paving receiver');
  return {buffer:Buffer.concat(chunks),count,receivers,instances,lamps,blocked:[...blocked].sort((a,b)=>a-b)};
}
export function capture(audit){
  const roots=generate();
  return Object.fromEntries(Object.entries(roots).map(([name,root])=>{
    const bushes=audit?audit[name]=new Set():null;
    return [name,extract(root,name==='scene',bushes)];
  }));
}
