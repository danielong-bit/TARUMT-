import {strict as assert} from 'node:assert';
import test from 'node:test';
import {GATE_VAULT,SOUTH_FLOORS} from '../src/south-courts.mjs';
import {readFile} from 'node:fs/promises';
import * as T from 'three';
import {buildWorld,map,landmarks} from '../src/world.mjs';
import {buildArena} from '../src/arena.mjs';
import {applyCampusPacks} from '../src/campus-packs/index.mjs';
import {buildEcology} from '../src/ecology.mjs';
import {parseGate} from '../src/gate-model.mjs';
import {gatePoint,gateAngle,gateCenter} from '../src/gate-alignment.mjs';
import {openAt,moveOnGrid} from '../src/motion.mjs';
import {createRoadIndex} from '../src/campus-packs/campus-roads.mjs';
const bytes=await readFile(new URL('../src/assets/gate1-blender.glb',import.meta.url));
const gateVisual=await parseGate(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
const main=await readFile(new URL('../src/main.mjs',import.meta.url),'utf8');
const inputs={};
for(const [,k,a] of main.matchAll(/(palms|figs|beds|vines|groves|debris):geo\((\[\[.*?\]\])\)/g)){
 inputs[k]=JSON.parse(a.replace(/Math\.PI\/2/g,''+Math.PI/2).replace(/Math\.PI/g,''+Math.PI).replace(/([\[,-])\./g,'$10.')).map(([u,v,...opts])=>[...map(u,v),...opts]);
}
const env=(lite=false)=>{
 const scene=new T.Group(),present=new T.Group(),after=new T.Group(),colliders=[],cube=new T.BoxGeometry(),plane=new T.PlaneGeometry();
 const m=new T.MeshStandardMaterial();let seed=0x327e51;
 const rng=()=>((seed^=seed<<13,seed^=seed>>>17,seed^=seed<<5,seed>>>0)/4294967296);
 const api={scene,present,after,lite,gateVisual,rng,
  box(x,y,z,w,h,d,m,a=0){const o=new T.Mesh(cube,m);o.rotation.y=a;o.scale.set(w,h,d);o.position.set(x,y,z);scene.add(o);return o;},
  flat(x,z,w,d,m,y=0){const o=new T.Mesh(plane,m);o.rotation.x=-Math.PI/2;o.scale.set(w,d,1);o.position.set(x,y,z);scene.add(o);return o;},
  block:(x,z,w,d,yaw=0)=>colliders.push({x,z,w,d,yaw}),mat:()=>m,canvasMat:()=>m,sign(){}};
 const world=buildWorld(T,api);buildArena(T,api);applyCampusPacks(T,api,{map,landmarks,lite});
 const nature=buildEcology(T,{...api,ecology:{...inputs,sprays:true,shadows:!lite}});
 for(const {x,z,r} of nature.trunks)if(r>.13)api.block(x,z,r*1.15,r*1.15);
 const root=new T.Group();root.add(scene,present,after);root.updateMatrixWorld(true);
 return {colliders,root,nature};
};
const L=(u,v)=>gatePoint(gateCenter[0]+u,gateCenter[1]+v);
const toL=([x,z])=>{const s=Math.sin(gateAngle),c=Math.cos(gateAngle);return [(x-gateCenter[0])*c-(z-gateCenter[1])*s,(x-gateCenter[0])*s+(z-gateCenter[1])*c]};

function probeMesh(root,walks){
 const vec=(...a)=>new T.Vector3(...a);
 const tubes=walks.flatMap(({id,points})=>points.slice(1).map(([x,z],i)=>{
   const [u,v]=points[i],dx=x-u,dz=z-v,d=Math.hypot(dx,dz),c=dx/d,s=dz/d;
   return{key:id+'/'+(i+1),x:u,z:v,c,s,
    tube:new T.Box3(vec(-.19,.293,-.26),vec(d+.19,1.78,.26)),
    coarse:new T.Box3(vec(Math.min(x,u)-.41,.293,Math.min(z,v)-.41),vec(Math.max(x,u)+.41,1.78,Math.max(z,v)+.41))};
 }));
 let triangles=0,meshes=0,degenerate=0,clashes=0,bytes=0;
 const examples=[];
 const tri=new T.Triangle(),test=new T.Triangle(),bb=new T.Box3(),n=vec();
 root.updateMatrixWorld(true);
 root.traverse(o=>{
  if(!o.isMesh||!o.name.startsWith('South Courts / '))return;
  meshes++;
  const g=o.geometry,ids=g.index.array,points=g.attributes.position;
  bytes+=ids.byteLength+Object.values(g.attributes).reduce((s,j)=>s+j.array.byteLength,0);
  for(const [key,v] of Object.entries(g.attributes))if(!v.array.every(Number.isFinite))throw Error('invalid '+o.name+key);
  for(let i=0;i<ids.length;i+=3){
   for(const [ix,v] of [tri.a,tri.b,tri.c].entries())v.fromBufferAttribute(points,ids[i+ix]).applyMatrix4(o.matrixWorld);
   triangles++;
   if(tri.getNormal(n).lengthSq()<.01)degenerate++;
   if(Math.min(tri.a.y,tri.b.y,tri.c.y)>1.78||Math.max(tri.a.y,tri.b.y,tri.c.y)<.293)continue;
   bb.makeEmpty().expandByPoint(tri.a).expandByPoint(tri.b).expandByPoint(tri.c);
   for(const q of tubes){
    if(!q.coarse.intersectsBox(bb))continue;
    for(const u of ['a','b','c']){
     const x=tri[u].x-q.x,z=tri[u].z-q.z;
     test[u].set(x*q.c+z*q.s,tri[u].y,z*q.c-x*q.s);
    }
    if(q.tube.intersectsTriangle(test)){
     clashes++;
     if(examples.length<6)examples.push([q.key,o.name,tri.getMidpoint(n).toArray().map(v=>+v.toFixed(3))]);
    }
   }
  }
 });
 return {meshes,triangles,bytes,degenerate,clashes,examples};
}
function probeMovement(colliders,walks){
 let probes=0,paths=0,count=0;
 const fails=[];
 for(const {id,points} of walks)for(const points0 of [points,points.slice().reverse()]){
  const p={x:points0[0][0],z:points0[0][1]};paths++;
  for(let i=1;i<points0.length;i++){
   const [x,z]=points0[i-1],[u,v]=points0[i];
   const steps=Math.ceil(Math.hypot(u-x,v-z)/.041);
   if(points===points0)for(let n=0;n<=steps;n++){
    const a=x+(u-x)*n/steps,b=z+(v-z)*n/steps;probes++;
    if(!openAt(a,b,colliders)&&fails.length<8)fails.push([id,i,a,b]);
   }
   const n=Math.ceil(Math.hypot(u-x,v-z)/.109);
   for(let k=0;k<n;k++){moveOnGrid(p,(u-x)/n,(v-z)/n,colliders);count++;}
   if(Math.hypot(p.x-u,p.z-v)>.0002&&fails.length<8)fails.push([id,i,p.x,p.z]);
  }
 }
 return {probes,paths,steps:count,fails};
}

const proof=JSON.parse(await readFile(new URL('./south-routes.json',import.meta.url),'utf8'));
const look=new T.Vector3(0,1,0),down=new T.Vector3(0,-1,0);
function cast(root,x,z,dir=look){
 const ray=new T.Raycaster(new T.Vector3(x,1.68,z),dir,.01,15);
 return ray.intersectObject(root,true).filter(h=>h.object.name.startsWith('South Courts / '));
}
test('South: retained map rectangles, rotated gate-vault outline and roadway separation',()=>{
 assert.deepEqual(GATE_VAULT,{x:-19.2,z:6.95,width:13.1,depth:14.4,eave:4.28,rise:2.65});
 assert.deepEqual(SOUTH_FLOORS.map(s=>s.slice(1)),[[535,824,11,18],[576,773,11,16],[576,836,11,18],[527,874,9,10]]);
 const index=createRoadIndex({recurve:true});
 for(const [id,px,py,w,d] of SOUTH_FLOORS){
  const [x,z]=map(px,py);
  for(let i=0;i<=w*6;i++)for(let j=0;j<=d*6;j++){
   const p=[x+i/6-w/2,z+j/6-d/2];
   assert(!index.near(p,0,null,'road'),id+' intrudes on a public lane');
  }
 }
 for(let i=-6;i<=6;i++)for(let j=0;j<=14;j++)assert(!index.near(L(-19.2+i,j),0,null,'road'));
});
for(const lite of [false,true]){
 const {root,colliders}=env(lite),mode=lite?'touch':'desktop';
 test('South '+mode+': actual two-way movement, old blocked point freed; physical obstructions retained',t=>{
  const result=probeMovement(colliders,proof.walks);
  assert(!result.fails.length,JSON.stringify(result.fails));assert.equal(result.paths,24);
  assert(result.probes>11000);t.diagnostic(JSON.stringify(result));
  assert(openAt(...L(-20.8,5.5),colliders));
  for(const {p,label} of proof.negative)assert(!openAt(...p,colliders),label+' should be solid');
  for(const u of [-24.23,-23.5,-15.38,-15.15,-14.94,-14.55]){
   const [x,z]=gatePoint(u,80),[x1,z1]=gatePoint(u,46),p={x,z};
   moveOnGrid(p,x1-x,z1-z,colliders);
   assert(Math.hypot(p.x-x1,p.z-z1)<.01,'vehicle lane '+u);
  }
 });
 test('South '+mode+': real triangles clear 52 cm shoulder width up to 1.78 m, both eras',t=>{
  const result=probeMesh(root,proof.walks);
  t.diagnostic(JSON.stringify(result));assert.equal(result.degenerate,0);
  assert.equal(result.clashes,0,JSON.stringify(result.examples));
  assert(result.meshes<=30&&result.triangles<(lite?15000:23500)&&result.bytes<2400000);
 });
 test('South '+mode+': real courts under the correct roofs, one uncovered 3×3 and no duplicate at the map glyph',()=>{
  const contains=(hits,part)=>hits.some(h=>h.object.name.includes('/ '+part+' /'));
  for(const [x,z] of [L(-20.8,5.5),[-64.6,66.34],[-50.66,51.93],[-50.66,73.34]]){
   assert(contains(cast(root,x,z),'roof'),'roof at '+x+','+z);
   assert(contains(cast(root,x,z,down),'acrylic'),'paint at '+x+','+z);
  }
  assert(!contains(cast(root,-67.32,84.66),'roof'));
  assert(contains(cast(root,-67.32,84.66,down),'acrylic'));
  assert(!contains(cast(root,...map(623,795),down),'acrylic'));
  const peak=cast(root,...L(-19.20,6.95)).filter(h=>h.object.name.includes('/ roof /'));
  assert(Math.abs(Math.max(...peak.map(h=>h.point.y))-6.93)<.025,'preserve the gate roof silhouette');
  assert(!cast(root,...L(-5.62,23.82)).length);
 });
}
