import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {gateLocal as gate} from '../src/campus-packs/campus-road-plan.mjs';
import {createRoadIndex} from '../src/campus-packs/campus-road-math.mjs';
import {roadWriter} from '../src/campus-packs/campus-road-geometry.mjs';
import {roadPlayerBed} from '../src/road-player-bed.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';
import {campusProfile as grade} from '../src/campus-height.mjs';
import {buildArenaBoundary} from '../src/arena-boundary.mjs';
import {buildArena} from '../src/arena.mjs';
import {openAt,moveOnGrid} from '../src/motion.mjs';
import {drawArenaDrive,walkingFence,overviewFence,frontageWalk,driveSections} from '../src/arena-frontage-plan.mjs';

const bend=createRoadIndex({recurve:true}).byId.get('malinja-bend');
function walk(path,colliders){
 for(const points of [path,[...path].reverse()])for(const offset of [0,.32,-.32]){
  let p;
  for(let i=1;i<points.length;i++){
   const [x,z]=points[i-1],[a,b]=points[i],dx=a-x,dz=b-z,r=Math.hypot(dx,dz);
   const steps=Math.ceil(r/.058);
   for(let j=0;j<=steps;j++){
    const X=x+dx*j/steps+offset*dz/r,Z=z+dz*j/steps-offset*dx/r;
    p??={x:X,z:Z};
    moveOnGrid(p,X-p.x,Z-p.z,colliders);
    assert(Math.hypot(X-p.x,Z-p.z)<.0001&&openAt(X,Z,colliders),'snag at '+[X,Z]);
   }
  }
 }
}

test('Overview and street fence have the Arena crossing, court access and KL162 gaps',()=>{
 for(const runs of [overviewFence,walkingFence(bend)]){
  assert.equal(runs.length,4);
  for(let i=1;i<runs.length;i++){
   const [x,z]=runs[i-1].at(-1),[X,Z]=runs[i][0];
   assert(Math.hypot(X-x,Z-z)>[0,2.5,3.15,6.3][i]);
  }
  for(const run of runs) for(let i=1;i<run.length;i++)assert(run[i][0]>run[i-1][0]+.35);
 }
});
for(const lite of [true,false])test('Arena drive has real asphalt, pedestrian portals and a solid boundary, lite='+lite,()=>{
 const scene=new T.Group(),present=new T.Group(),after=new T.Group(),boxes=[],bed=roadPlayerBed();
 scene.userData.campusMalinjaRecurve=true;
 const api={scene,present,after,lite,highRelief:true,support(){},block(x,z,w,d,yaw){boxes.push({x,z,w,d,yaw});}};
 buildArena(T,api);
 buildArenaBoundary(T,api,bend);
 const writer=roadWriter(T,api);
 drawArenaDrive(writer);
 writer.finish();
 gradeLegacyScene(T,{roots:[scene,present,after],grade,lite,roadPlayerBed:bed,makeGround:false,
  pads:[{x:0,z:0,names:['Arena · colonnade','Arena · monsoon']}]});
 scene.updateMatrixWorld(true);
 const street=scene.children.filter(m=>m.name.startsWith('Campus streets / ')&&m.name.endsWith(':0'));
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,1.5);
 for(let i=1;i<driveSections.length;i++){
  const [u,a,b]=driveSections[i-1],[U,A,B]=driveSections[i];
  for(const t of [.1,.5,.9])for(const f of [.08,.5,.92]){
   const [x,z]=gate(u+t*(U-u),(a+t*(A-a))*(1-f)+(b+t*(B-b))*f);
   const y=grade(x,z),foot=bed.at(x,z,y);
   ray.ray.origin.set(x,y+1,z);
   const hit=ray.intersectObjects(street,false)[0];
   assert(foot&&hit&&Math.abs(hit.point.y-foot.y)<.02,'road foot mismatch '+[x,z]);
   assert(Math.abs(foot.y-y-.078)<.03);
  }
 }
 for(const run of walkingFence(bend))for(let i=1;i<run.length;i++){
  const [x,z]=run[i-1],[X,Z]=run[i];
  assert(!openAt((x+X)/2,(z+Z)/2,boxes));
 }
 walk(frontageWalk,boxes);
 walk([gate(34.54,13.1),gate(34.54,6.2)],boxes);
 walk([[31.9,41.2],[31.9,37.93],[27.54,37.93]],boxes);
});

test('Covered cars sit in marked bays between the columns, away from the pedestrian crossing',async()=>{
 const {arenaBays,baySurface}=await import('../src/arena-forecourt.mjs');
 const {CAR_SPECS}=await import('../src/campus-packs/campus-road-cars.mjs');
 const scene=new T.Group(),boxes=[];
 const arena=buildArena(T,{scene,present:new T.Group(),after:new T.Group(),highRelief:true,support(){},
  block(x,z,w,d,yaw,range){
   // The ground-level grid must exclude the Sky Field perimeter overhead.
   if((range?.minY??0)<1.76)boxes.push({x,z,w,d,yaw});
  }});
 arena.position.y=grade(0,0);
 scene.updateMatrixWorld(true);
 const paving=arena.getObjectByName('Arena / Arena side road');
 const glass=arena.getObjectByName('Arena / cool laminated glass');
 const cars=arena.getObjectByName('Arena / covered parking');
 const pos=cars.geometry.attributes.position,colors=cars.geometry.attributes.color;
 assert([...pos.array,...colors.array].every(Number.isFinite));
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,8);
 for(const {u,v,variant} of arenaBays){
  const [x,z]=gate(u,v),y=grade(x,z);
  assert(!openAt(x,z,boxes));
  ray.ray.origin.set(x,y+7,z);
  const roof=ray.intersectObject(glass,false)[0],car=ray.intersectObject(cars,false)[0];
  assert(roof&&car&&roof.point.y>car.point.y+1.5);
  const [W,L]=CAR_SPECS[variant];
  for(const side of [-1,1])for(const end of [-1,1]){
   const [X,Z]=gate(u+side*(W-.0585),v+end*L*.64);
   ray.ray.origin.set(X,y+1,Z);
   const road=ray.intersectObject(paving,false)[0];
   assert(road&&Math.abs(road.point.y-grade(X,Z)-baySurface)<.004);
   let gap=Infinity;
   for(let i=0;i<pos.count;i++){
    const dx=pos.getX(i)-X,dz=pos.getZ(i)-Z;
    if(Math.hypot(dx,dz)<.22)gap=Math.min(gap,pos.getY(i)+arena.position.y-grade(pos.getX(i),pos.getZ(i))-baySurface);
   }
   assert(Math.abs(gap)<.004,'wheel to paving gap '+gap);
  }
 }
 walk([gate(34.54,9.82),gate(34.54,5.61),gate(33.13,5.38),gate(33.13,1.34)],boxes);
 walk([gate(35,1.3),gate(45,1.3)],boxes);
});

test('Arena has no Wangsa Maju stop in either guide and old pink trees load as rain trees',async()=>{
 const {campusPlan}=await import('../src/overview/plan.mjs');
 const {emptyDraft,readDraft,editGroups}=await import('../src/overview/draft.mjs');
 const {landmarks}=await import('../src/world.mjs');
 assert(!landmarks.some(({name})=>/Wangsa Maju/i.test(name)));
 for(const walking of [true,false]){
  const plan=campusPlan({walking});
  assert(!plan.places.some(p=>/Wangsa Maju/i.test(p.label+p.title+p.keywords)));
  assert(plan.places.some(p=>p.label==='Bus Stops 1–5'&&p.kind==='bus'));
  assert(plan.places.some(p=>p.title==='Taman Melati LRT Station'));
  const draft=emptyDraft();
  draft.trees.push({x:8,z:45,type:'pink'});
  assert.deepEqual(readDraft(draft,plan,editGroups(plan)).trees,[{x:8,z:45,type:'green'}]);
 }
});
