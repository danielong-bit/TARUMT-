// Local-datum structural proof. Run in the game root: node scripts/sports-proof.mjs [--lite].
// Uses the same reference seed and assembly order as campus-pack-smoke.mjs.
// Actual graded, merged runtime must also be checked via the offline HTML.
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const flags=process.argv.slice(2),root=process.cwd(),lite=flags.includes('--lite');
const from=f=>import(pathToFileURL(resolve(root,f)).href);
const T=await from('node_modules/three/build/three.module.js');
const {applyCampusPacks}=await from('src/campus-packs/index.mjs');
const {buildWorld,map,landmarks}=await from('src/world.mjs');
const {parseGate}=await from('src/gate-model.mjs');
const {buildArena}=await from('src/arena.mjs');
const {buildEcology}=await from('src/ecology.mjs');
const {openAt}=await from('src/motion.mjs');
// Matches the geometry construction order and seeded draw budget of lighting/surface-scene.mjs.
function ecology() {
  const main=readFileSync(resolve(root,'src/main.mjs'),'utf8');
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
const rawGate=readFileSync(resolve(root,'src/assets/gate1-blender.glb'));
const installedGate=await parseGate(rawGate.buffer.slice(rawGate.byteOffset,rawGate.byteOffset+rawGate.byteLength));
function generate() {
  let component='world'; const colliders=[],surfaces=[];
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
    o.name=String(label);o.position.set(x,y,z);o.scale.set(w,h,1);o.rotation.y=opts.yaw||0;scene.add(o);return o;
  }
  const api={scene,present,after,mat,canvasMat,box,flat,sign,lite,support:s=>surfaces.push(s),block:(x,z,w,d,yaw=0,range={})=>colliders.push({x,z,w,d,yaw,...range,component}),rng,gateVisual:installedGate};
  buildWorld(T,api);component='arena';const arena=buildArena(T,api);component='packs';applyCampusPacks(T,api,{map,landmarks,lite});component='nature';const nature=buildEcology(T,{...api,ecology:ecology()});
  for(const {x,z,r}of nature.trunks)if(r>.13)api.block(x,z,r*1.15,r*1.15);
  return {colliders,scene,present,after,arena,surfaces};
}


import {skyStairWalk,trackLap,SKY_ARRIVAL,skySteps} from '../src/sports-plan.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
const {colliders,surfaces,arena,scene,present,after}=generate();
const field=createSupportField({surfaces}), mover=createVerticalMover({field,colliders});
let p={};assert(mover.place(p,SKY_ARRIVAL));const metrics=arena.userData.skyField.metrics;
function follow(points,p,log=false,step=.087){
 let total=0; 
 for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[u,v]=points[i];
   const n=Math.ceil(Math.hypot(u-x,v-z)/step);
   for(let j=1;j<=n;j++){
     total++;mover.move(p,(u-x)/n,(v-z)/n);
     if(Math.hypot(p.x-(x+(u-x)*j/n),p.z-(z+(v-z)*j/n))>.0001){
       console.error('blocked',{i,j,p,source:points[i-1],target:points[i],step:[(u-x)/n,(v-z)/n],near:colliders.filter(b=>Math.abs(b.x-p.x)<b.w/2+.55&&Math.abs(b.z-p.z)<b.d/2+.55&&b.maxY>=p.y&&b.minY<=p.y+1.76)});return false;
     }
   }
   if(log)console.log(i,p.x.toFixed(3),p.z.toFixed(3),p.y.toFixed(3),p.supportId);
 }
 return total;
}
let stairs=skyStairWalk();

assert(mover.place(p,{x:0,z:0,id:'ground'}));
const up=follow(stairs,p);assert(up);assert.equal(p.supportId,SKY_ARRIVAL.id);assert(Math.abs(p.y-20.53)<1e-5);
const down=follow([...stairs].reverse(),p);assert(down);assert.equal(p.supportId,'ground');
let lapCommands=0;
for(let lane=1;lane<=8;lane++){
 const lap=trackLap(lane);p={};
 assert(mover.place(p,{x:lap[0][0],z:lap[0][1],y:20.53}));
 for(const points of [lap,[...lap].reverse()]){
   const n=follow(points,p);assert(n,'blocked lane '+lane);lapCommands+=n;
   assert(Math.abs(p.y-20.53)<1e-5);
 }
}

const samples=[];
p={};mover.place(p,{x:0,z:0,id:'ground'});
for(let i=1;i<stairs.length;i++){
 const [x,z]=stairs[i-1],[u,v]=stairs[i],n=Math.ceil(Math.hypot(u-x,v-z)/.073);
 for(let j=0;j<n;j++){mover.move(p,(u-x)/n,(v-z)/n);samples.push({...p});}
}
const cube=(x,y,z,a,h,b)=>new T.Box3(new T.Vector3(x-a,y,z-b),new T.Vector3(x+a,y+h,z+b));
const idx=samples.map(({x,y,z})=>cube(x,y+.38,z,.20,1.42,.20));
let tested=0,touched=0;
const near=cube(-11,-.1,7,15,25,8),errors=[],groups={};
const tmp=new T.Matrix4(),matrix=new T.Matrix4(),bounds=new T.Box3(),tri=new T.Triangle();
[scene,present,after].forEach(layer=>{
  layer.updateMatrixWorld(true);
  layer.traverse(o=>{
   if(!o.isMesh||o.material.transparent||o.material.alphaTest>.1&&o.material.name.includes('creeper'))return;
   const g=o.geometry,src=g.attributes.position,index=g.index;if(!g.boundingBox)g.computeBoundingBox();
   for(let n=0;n<(o.isInstancedMesh?o.count:1);n++){
     matrix.copy(o.matrixWorld);
     if(o.isInstancedMesh){o.getMatrixAt(n,tmp);matrix.multiply(tmp);}
     bounds.copy(g.boundingBox).applyMatrix4(matrix);if(!near.intersectsBox(bounds))continue;
     const active=idx.flatMap((b,t)=>b.intersectsBox(bounds)?[t]:[]);
     if(!active.length)continue;
     const v=(a,i)=>a.fromBufferAttribute(src,index?index.getX(i):i).applyMatrix4(matrix);
     const space=new T.Box3();
     for(let i=0;i<(index?.count??src.count);i+=3){
       v(tri.a,i);v(tri.b,i+1);v(tri.c,i+2);space.setFromPoints([tri.a,tri.b,tri.c]);tested++;
       if(!near.intersectsBox(space))continue;
       const k=active.find(t=>idx[t].intersectsBox(space)&&idx[t].intersectsTriangle(tri));if(k===undefined)continue;
       touched++;const name=o.material.name||o.name;
       groups[name]=(groups[name]||0)+1;
       if(groups[name]<4)errors.push([name,k,samples[k],space.min.toArray(),space.max.toArray()]);
     }
   }
  });
});
assert(!touched,JSON.stringify(errors));
console.log(JSON.stringify({lite,metrics,arenaSurfaces:arena.userData.skyField.count,guards:arena.userData.skyField.guards,up,down,lapCommands,meshSweep:{samples:samples.length,triangles:tested,hits:touched}},null,2));

