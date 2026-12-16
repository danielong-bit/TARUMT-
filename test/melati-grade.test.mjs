// Regression: a valid Map pose is not proof the VISIBLE deck meets the player.
// Exercise actual triangles after gradeLegacyScene; don't sample a second
// analytic curve in place of the rendered concrete.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {buildMelati,MELATI_PATH,MELATI_START} from '../src/melati.mjs';
import {campusGroundHeight,campusProfile,worldV7} from '../src/campus-height.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';
import {guideArrivals,createGuideTravel} from '../src/guide-travel.mjs';
import {makeCurve} from '../src/campus-packs/campus-road-math.mjs';
import {installCampusRoads} from '../src/campus-packs/campus-roads.mjs';

function fixture(lite,highRelief=true){
 const scene=new T.Group(),present=new T.Group(),after=new T.Group(),walls=[];
 const cube=new T.BoxGeometry(),materials=new Map();
 const mat=(name,color)=>{const k=name+color;
  if(!materials.has(k))materials.set(k,new T.MeshStandardMaterial({name,color}));
  return materials.get(k);
 };
 const api={scene,present,after,highRelief,lite,mat,
  box(x,y,z,w,h,d,m,ang=0){
   const o=new T.Mesh(cube,m);o.position.set(x,y,z);o.rotation.y=ang;
   o.scale.set(w,h,d);scene.add(o);return o;
  },
  block:(x,z,w,d,yaw=0)=>walls.push({x,z,w,d,yaw}),sign:()=>{}};
 buildMelati(T,api);
 const localWalls=walls.slice();
 if(!highRelief)return {scene,localWalls};
 installCampusRoads(T,api,{recurveMalinja:true,arcade:true});
 // Keep the real Gate 3 intersection, not hundreds of distant road cells.
 const roots=[scene,present,after];
 const district=new T.Box3(new T.Vector3(-340,-25,-150),new T.Vector3(-180,18,0));
 for(const g of roots)for(const o of g.children.slice()){
  if(o.isMesh&&o.name.startsWith('Campus streets / ')&&!district.intersectsBox(new T.Box3().setFromObject(o)))g.remove(o);
 }
 gradeLegacyScene(T,{roots,lite,grade:campusProfile,makeGround:false});
 for(const g of roots)g.updateMatrixWorld(true);
 const field=createSupportField({ground:campusGroundHeight});
 return {scene,roots,localWalls,walls,mover:createVerticalMover({field,world:worldV7,colliders:walls})};
}

// Index the generated mesh faces locally so testing both quality levels stays
// cheap. Intersect the actual world triangles, including instanced props.
function columns(roots){
 const cells=new Map(),key=(x,z)=>Math.floor(x)*256+Math.floor(z);
 const area=new T.Box3(new T.Vector3(-312,-11,-133),new T.Vector3(-205,0,-17));
 const transform=new T.Matrix4(),instance=new T.Matrix4(),bounds=new T.Box3();
 for(const root of roots)root.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry,p=g.attributes.position;
  if(!g.boundingBox)g.computeBoundingBox();
  for(let i=0;i<(o.isInstancedMesh?o.count:1);i++){
   if(o.isInstancedMesh){o.getMatrixAt(i,instance);transform.multiplyMatrices(o.matrixWorld,instance);}
   else transform.copy(o.matrixWorld);
   if(!bounds.copy(g.boundingBox).applyMatrix4(transform).intersectsBox(area))continue;
   const vertex=k=>new T.Vector3().fromBufferAttribute(p,g.index?g.index.getX(k):k).applyMatrix4(transform);
   for(let k=0;k<(g.index?.count??p.count);k+=3){
    const a=vertex(k),b=vertex(k+1),c=vertex(k+2);
    bounds.makeEmpty().expandByPoint(a).expandByPoint(b).expandByPoint(c).intersect(area);
    if(bounds.isEmpty())continue;
    const tri={a,b,c,name:o.name,material:o.material?.name};
    for(let x=Math.floor(bounds.min.x);x<=bounds.max.x;x++)for(let z=Math.floor(bounds.min.z);z<=bounds.max.z;z++){
     const id=key(x,z);if(!cells.has(id))cells.set(id,[]);cells.get(id).push(tri);
    }
   }
  }
 });
 const hit=new T.Vector3(),down=new T.Ray(new T.Vector3(),new T.Vector3(0,-1,0));
 return (x,y,z,post=false)=>{
  down.origin.set(x,y+1.76,z);let deck=-Infinity,drive=-Infinity,highest=-Infinity,base=Infinity,top='';
  for(const tri of cells.get(key(x,z))??[]){
   if(!down.intersectTriangle(tri.a,tri.b,tri.c,!post,hit))continue;
   const delta=hit.y-y;
   if(delta>highest){highest=delta;top=tri.name||tri.material;}
   if(tri.material==='walkway curb concrete')deck=Math.max(deck,delta);
   if(tri.material==='gate asphalt')drive=Math.max(drive,delta);
   if(post&&/^(walkway galvanized metal|Campus street fixtures)$/.test(tri.material))base=Math.min(base,delta);
  }
  return {deck,drive,highest,base,top};
 };
}

const path=makeCurve({points:MELATI_PATH,width:3.11,round:0});
const baseline=fixture(true,false);
for(const lite of [false,true])test('Melati ground, visible slab, standing clearance and campus return · '+(lite?'Lite':'Full'),t=>{
 const {roots,mover,localWalls,walls}=fixture(lite);
 assert.deepEqual(localWalls,baseline.localWalls);
 const at=columns(roots),p={bodyHeight:1.76};
 const start=guideArrivals({melati:MELATI_START}).find(a=>a.key==='melati');
 assert.equal(start.label,'Taman Melati');assert.equal(start.supportId,'ground');
 const [x,z]=MELATI_PATH[0];assert(mover.place(p,{x,z,id:'ground'}));
 const gate={...p},travel=createGuideTravel({mover,player:p,nodes:[start],readView:()=>({yaw:0,pitch:0})});
 const pose=travel.jump(start.key);assert(pose);
 assert.deepEqual([pose.x,pose.z],MELATI_START);
 let rays=0,peak=0;
 function check(q){
  const {deck,highest,top}=at(q.x,q.y,q.z);
  assert(Math.abs(deck)<.012,'visible slab '+deck+' vs foot at '+q.x+', '+q.z);
  assert(highest<.09,'obstruction '+top+' at '+q.x+', '+q.z+': '+highest);
  peak=Math.max(peak,Math.abs(deck));rays++;
 }
 check(p);assert(travel.back());assert.deepEqual([p.x,p.y,p.z],[gate.x,gate.y,gate.z]);
 for(const u of [-.95,-.31,0,.31,.95]){
  const [x,z]=path.at(0,u);assert(mover.place(p,{x,z,id:'ground'}));check(p);
  for(const rev of [false,true]){
   const pts=(rev?path.s.slice().reverse():path.s).map(s=>path.at(s,u));
   for(const [x,z] of pts.slice(1)){
    const vx=x-p.x,vz=z-p.z,n=Math.ceil(Math.hypot(vx,vz)/.123);
    for(let j=0;j<n;j++){mover.move(p,vx/n,vz/n);check(p);}
    assert(Math.hypot(x-p.x,z-p.z)<1e-6&&p.supportId==='ground');
   }
  }
 }
 // Probe the actual rendered sole at each collision centre. A supporting
 // beam high overhead or a steel pedestal suspended above the slab fails.
 const posts=walls.filter(q=>q.w>.14&&q.w<.16&&q.d>=.14&&q.d<.17&&path.nearest([q.x,q.z]).distance<1.53);
 assert.equal(posts.length,36);
 for(const {x,z} of posts){
  const v=at(x,campusGroundHeight(x,z),z,true);
  assert(Number.isFinite(v.base)&&v.base<=v.deck,'floating Melati post at '+x+', '+z);
 }
 // Samples stay on the original service road outside the grass verge.
 for(let s=path.s[3]+1;s<path.length-.5;s+=.27)for(const u of [7.2,9.4,11.6]){
  const [x,z]=path.at(s,u),d=at(x,campusGroundHeight(x,z),z).drive;
  assert(d>.05&&d<.065,'service drive lost grade at '+x+', '+z+': '+d);
 }
 assert(gate.y-pose.y>5,'the slope should not be flattened');
 t.diagnostic(rays+' standing columns; maximum |concrete − foot| '+peak.toFixed(5));
});
