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

test('Overview and street fence have the Arena crossing, Wangsa Maju and KL162 gaps',()=>{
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
