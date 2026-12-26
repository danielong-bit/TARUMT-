import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {campusBusPose,installCampusBus} from '../src/life-campus-bus.mjs';
import {makeCoachPath,coachPlayerPath} from '../src/coach-boarding.mjs';
import {coachDoorZ} from '../src/coach-layout.mjs';
import {createCampusArrivals} from '../src/campus-packs/campus-road-arrivals.mjs';
import {roadWriter} from '../src/campus-packs/campus-road-geometry.mjs';
import {createRoadIndex} from '../src/campus-packs/campus-road-math.mjs';
import {openAt} from '../src/motion.mjs';

const bay=campusBusPose(0);
const step=(bus,p,dt=.04)=>bus.tick(0,dt,p);
const observer={x:-78.74,y:.1,z:74.85};
function atStop(bus,p=null){
 for(let i=0;i<500&&bus.stats().door<1;i++)step(bus,p);
 assert.equal(bus.stats().door,1);
}

test('walk to the coach from either side of the Bay 2 rails without cutting a post or a bench',()=>{
 const colliders=[],api={scene:new T.Group(),lite:true,block:(x,z,w,d,yaw=0)=>colliders.push({x,z,w,d,yaw})};
 createCampusArrivals(roadWriter(T,api),api,createRoadIndex({recurve:true}),{shuttles:false});
 assert(!openAt(-79.73,73.252,colliders));
 const bus=installCampusBus(T,new T.Scene(),{grade:()=>0,lite:true});
 atStop(bus);
 let starts=0;
 for(let i=0;i<=80;i++)for(let j=0;j<=140;j++){
  const x=-81+i*.05,z=69+j*.05;
  if(!openAt(x,z,colliders)||!bus.walkOpen(x,0,z)||!bus.canBoard({x,y:.1,z}))continue;
  const start={x:(x-bay.x)*bay.dz-(z-bay.z)*bay.dx,z:(x-bay.x)*bay.dx+(z-bay.z)*bay.dz,y:1.77};
  const path=makeCoachPath(coachPlayerPath(start));
  starts++;
  for(let k=0;k<=350;k++){
   const q=path.sample(k/350);
   // A start beyond the nose can lie inside the projected width.
   // Only permit entry into the actual body envelope at the door.
   if(q.x<1.48&&q.z<=3.86){assert(Math.abs(q.z-coachDoorZ)<.015,'early crossing '+JSON.stringify({start,x,z,k,q}));break;}
   const px=bay.x+q.x*bay.dz+q.z*bay.dx,pz=bay.z-q.x*bay.dx+q.z*bay.dz;
   assert(openAt(px,pz,colliders),'rail at '+[x,z,px,pz]);
   assert(bus.walkOpen(px,0,pz),'body at '+[x,z,px,pz]);
  }
 }
 assert(starts>4800);bus.dispose();
});

test('approaching the platform extends one visit, even late, without automatic boarding or infinite waiting',()=>{
 const bus=installCampusBus(T,new T.Scene(),{grade:()=>0,assistBoarding:true});
 atStop(bus);
 assert(!bus.atPlatform({x:-82.5,y:0,z:72}));
 for(let i=0;i<500&&bus.stats().dwell>1;i++)step(bus,null);
 assert(!bus.serviceState().held);
 step(bus,observer);
 assert(bus.serviceState().held&&bus.serviceState().boardSeconds>=11);
 assert(bus.canBoard(observer));
 for(let i=0;i<375;i++)step(bus,observer);
 assert(bus.stats().speed>0&&!bus.stats().passenger);
 bus.enable(false);assert(!bus.atPlatform(observer));bus.dispose();
});

test('turning rear corner yields to a stationary player until clear, even on long frames',()=>{
 const bus=installCampusBus(T,new T.Scene(),{grade:()=>0,lite:true});
 atStop(bus);
 for(let i=0;i<1200&&bus.stats().distance<56.0;i++)step(bus,null);
 const f=campusBusPose(bus.stats().distance);
 const p={x:f.x-f.dz*1.55-f.dx*1.85,z:f.z+f.dx*1.55-f.dz*1.85,y:0};
 assert(bus.walkOpen(p.x,p.y,p.z));
 for(let i=0;i<30;i++){step(bus,p,.15);assert(bus.walkOpen(p.x,p.y,p.z));}
 assert.equal(bus.stats().status,'yielding');assert.equal(bus.stats().speed,0);
 for(let i=0;i<15;i++)step(bus,null);
 assert(bus.stats().speed>0);bus.dispose();
});

test('boarding camera clears actual door mirror, overhead racks and cabin lights in both tiers',()=>{
 for(const lite of [true,false]){
  const scene=new T.Scene(),bus=installCampusBus(T,scene,{grade:()=>0,lite,reduce:lite});atStop(bus);
  const root=scene.getObjectByName('TAR UMT / living shuttle');scene.updateMatrixWorld(true);
  const inverse=root.matrixWorld.clone().invert();
  const path=makeCoachPath(coachPlayerPath({x:3.53,y:1.77,z:2.58}));
  const samples=Array.from({length:301},(_,i)=>path.sample(i/300)).filter(q=>q.x>=.25&&q.x<=1.65&&q.z>2)
   .map(q=>new T.Vector3(q.x,q.y,q.z));
  assert(samples.length>15);
  for(const name of ['sculpted lamps and mirrors','cabin trim and racks','cabin lighting']){
   const mesh=root.getObjectByName('Shuttle / '+name);assert(mesh);
   const g=mesh.geometry,mat=inverse.clone().multiply(mesh.matrixWorld);
   const points=Array.from({length:g.attributes.position.count},(_,i)=>new T.Vector3().fromBufferAttribute(g.attributes.position,i).applyMatrix4(mat));
   const t=new T.Triangle(),nearest=new T.Vector3(),extents=new T.Box3();
   for(let i=0;i<(g.index?.count??points.length);i+=3){
    const vertices=[0,1,2].map(j=>points[g.index?g.index.getX(i+j):i+j]);
    t.set(...vertices);extents.setFromPoints(vertices).expandByScalar(.12);
    for(const q of samples)if(extents.containsPoint(q))assert(t.closestPointToPoint(q,nearest).distanceTo(q)>.12,name);
   }
  }
  bus.dispose();
 }
});
