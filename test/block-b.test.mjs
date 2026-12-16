// Restored regression checks for this closed historical facade.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createHash} from 'node:crypto';
import {installBlockB,B_COURT} from '../src/campus-packs/block-b.mjs';
import {openAt,moveOnGrid} from '../src/motion.mjs';
import {readFileSync} from 'node:fs';
const {walks,views:B_VIEWS}=JSON.parse(readFileSync(new URL('./block-b-walks.json',import.meta.url),'utf8'));
const B_WALKS=Object.fromEntries(walks.map(({id,points})=>[id,points]));
const occ={x:(396-725)*.34,z:(718-625)*.34,w:12.8,d:14,yaw:0};
function make(lite){
 const scene=new T.Group(),present=new T.Group(),after=new T.Group(),labels=[];
 const api={scene,present,after,lite,
  rng(){throw Error('No shared seed permitted');},block(){throw Error('Existing Block B collider must not be duplicated');},
  sign(name,x,y,z,w,h,options){labels.push({name,x,y,z,w,h,...options});}};
 const out=installBlockB(T,api,{lite});
 const meshes=[],layers={};
 for(const [name,g]of Object.entries({scene,present,after})){
  g.updateMatrixWorld(true);
  layers[name]=[];
  g.traverse(o=>{
   if(o.isMesh){meshes.push(o);layers[name].push(o);}
   assert(!o.isLight);
  });
 }
 const cast=(p,d,t)=>new T.Raycaster(new T.Vector3(...p),new T.Vector3(...d).normalize(),0,t).intersectObjects(meshes,false);
 return {...out,meshes,labels,cast,layers};
}
const full=make(false),lite=make(true);
test('Block B is a dated, exterior-only facade on the original diagram anchor',()=>{
 for(const m of [full,lite]){
  assert.deepEqual(m.zones,[B_COURT]);assert.equal(B_COURT.status,'photo-exterior');
  assert.match(B_COURT.reference,/2015/);assert.equal(B_COURT.id,'block-b');
  assert.deepEqual(m.site.anchor,[occ.x,occ.z]);assert.equal(m.site.collision.length,0);
  assert.equal(m.labels.length,1);const [p]=m.labels;
  assert.equal(p.name,'BLOCK B');assert.equal(p.yaw,-Math.PI/2);
  assert(Math.abs(p.x+118.376)<.00001&&Math.abs(p.z-35.963)<.00001);
  assert(m.layers.after.length>0&&m.layers.present.length>0);
 }
 assert.equal(openAt(occ.x,occ.z,[occ]),false);
 const p={x:-119.13,z:31.90};moveOnGrid(p,2,0,[occ]);
 assert(p.x< -118.56&&p.x> -118.72);
});
test('Every instance is finite, nondegenerate and inside the per-device mesh budget',()=>{
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),M=new T.Matrix4();
 for(const m of [full,lite]){
  let triangles=0;
  for(const o of m.meshes){
   const g=o.geometry,index=g.index,p=g.attributes.position;
   assert(o.material.isMaterial&&p);
   for(const attr of Object.values(g.attributes))assert(attr.array.every(Number.isFinite),o.name);
   if(o.isInstancedMesh){
    assert(o.instanceMatrix.array.every(Number.isFinite),o.name);
    assert(o.instanceColor.array.every(Number.isFinite),o.name);
    for(let i=0;i<o.count;i++){
     o.getMatrixAt(i,M);assert(M.determinant()>1e-10,o.name+' '+i);
    }
   }
   const n=index?.count??p.count,ix=i=>index?index.getX(i):i;
   for(let i=0;i<n;i+=3){
    a.fromBufferAttribute(p,ix(i));b.fromBufferAttribute(p,ix(i+1));c.fromBufferAttribute(p,ix(i+2));
    assert(a.sub(b).cross(c.sub(b)).lengthSq()>1e-16,o.name+' face '+i/3);
   }
   triangles+=n*(o.isInstancedMesh?o.count:1)/3;
  }
  assert.equal(triangles,m.site.stats.triangles);
  assert(triangles<=(m===lite?13500:18000));assert(m.meshes.length<=14);
 }
 assert(lite.site.stats.triangles<.78*full.site.stats.triangles);
});
test('Twin hipped roofs, canopy return, glazed doors and side bands resolve in real meshes',()=>{
 for(const m of [full,lite]){
  const roofZ=[27.76,31.62,35.48];
  const high=roofZ.map(z=>10-m.cast([occ.x,10,z],[0,-1,0],4)[0].distance);
  assert(high[0]>8.70&&high[2]>8.70&&high[1]<7.58);
  for(const z of [26.262,29.53,31.9,34.21,37.45,39.402]){
   const hits=m.cast([-120.1,1.68,z],[0,1,0],1.69);assert(hits.length,'covered at '+z);
   assert(hits[0].distance>1.01,'at least 2.69 m under walk at '+z);
  }
  for(const x of [-118.46,-118.74,-119.8,-120.83,-121.14]){
   const clearance=m.cast([x,.09,39.402],[0,1,0],3.35);
   assert(clearance.length&&clearance[0].distance>2.82,'A–B clearance '+x);
  }
  for(const z of [40.195,40.212]){
   assert.equal(m.cast([-119.8,.09,z],[0,1,0],4.5).length,0,'3cm reveal to KKB');
  }
  const fascia=m.cast([-121.6,8.29,31.61],[1,0,0],4);
  assert(fascia[0]?.object.material.name.endsWith('weathered deep fascia'));
  const west=m.cast([-119.68,1.65,32.31],[1,0,0],2);
  assert(west[0].object.material.name.endsWith('smoked window lights'));
  assert(west[0].distance>1.21&&west[0].distance<1.34);
  for(const y of [1.73,5.67]){
   const north=m.cast([-113.037,y,23.46],[0,0,1],1.36);
   assert(north.some(t=>t.object.material.name.endsWith('smoked window lights')));
  }
  const ac=m.cast([-112.9,3.70,23.46],[0,0,1],1.36);
  assert(ac[0].distance<.86);
 }
});
test('The public walks avoid the actual model from crouch to standing and remain reversible',()=>{
 for(const m of [full,lite]){
  for(const [id,path]of Object.entries(B_WALKS)){
   for(const reverse of [false,true]){
    const pts=reverse?[...path].reverse():path,p={x:pts[0][0],z:pts[0][1]};
    for(let i=1;i<pts.length;i++){
     const [x,z]=pts[i-1],[a,b]=pts[i],len=Math.hypot(a-x,b-z);
     assert(openAt(x,z,[occ]),id+' start');
     moveOnGrid(p,a-x,b-z,[occ]);assert(Math.hypot(p.x-a,p.z-b)<1e-6,id);
     if(!reverse)for(const h of [1.12,1.46,1.68,1.83]){
      const hits=m.cast([x,h,z],[a-x,0,b-z],len);
      assert.equal(hits.length,0,id+' @ '+h+' clipped '+hits[0]?.object.name);
     }
    }
   }
  }
  for(const [id,x,z]of B_VIEWS)assert(openAt(x,z,[occ]),id);
 }
});
test('All finishes are deterministic, local and suitable for the offline renderer',()=>{
 function snapshots(group){
  const maps=new Map();
  for(const o of group.meshes){
   const m=o.material;
   if(m.map&&!maps.has(m.map.name)){
    const {data,width,height}=m.map.image;
    assert(width===height&&width<=256);assert(data instanceof Uint8Array);assert(m.map.generateMipmaps);
    maps.set(m.map.name,createHash('sha256').update(data).digest('hex'));
   }
  }
  return maps;
 }
 assert.equal(snapshots(full).size,4);assert.deepEqual(snapshots(full),snapshots(make(false)));
 const glass=full.meshes.find(o=>o.material.name.endsWith('smoked window lights')).material;
 const source={fragmentShader:T.ShaderLib.standard.fragmentShader};
 glass.onBeforeCompile(source);
 assert.match(source.fragmentShader,/vec3 bRefl/);
 assert.match(source.fragmentShader,/#include <opaque_fragment>/);
});
