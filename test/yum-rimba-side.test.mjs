import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {campusGroundHeight as ground,campusProfile as grade,worldV7} from '../src/campus-height.mjs';
import {YUM_RIMBA_SIDE_PATH,installYumRimbaSide} from '../src/yum-rimba-side.mjs';
import {YUM_TO_C_PATH} from '../src/yum-rimba-route.mjs';
import {createVerticalMover,createSupportField} from '../src/vertical-motion.mjs';
import {installRimba,RIMBA_ARRIVAL} from '../src/campus-packs/rimba.mjs';
import {RIMBA_ROUTES} from './rimba-routes.mjs';
import {tile,top} from '../src/block-l/placement.mjs';
import {RIMBA_EAST_TOE,rimbaEastToeLevel} from '../src/rimba-east-toe.mjs';

function fixture(lite){
 const scene=new T.Group(),colliders=[],surfaces=[];
 const a={scene,lite,highRelief:true,present:new T.Group(),after:new T.Group(),
  support:s=>surfaces.push(s),
  block:(x,z,w,d,yaw=0,range={})=>colliders.push({x,z,w,d,yaw,...range})};
 installRimba(T,a);
 for(const s of surfaces)s.y+=grade(s.x,s.z);
 for(const b of colliders)for(const key of ['minY','maxY'])if(b[key]!=null)b[key]+=grade(b.x,b.z);
 const branch=new T.Group();
 const stats=installYumRimbaSide(T,{...a,scene:branch},grade);
 branch.updateMatrixWorld(true);
 const mover=createVerticalMover({field:createSupportField({ground,surfaces}),colliders,world:worldV7});
 return {mover,branch,stats,surfaces};
}

function roundtrip(mover,pts,step,observe=()=>{}){
 const p={};
 assert(mover.place(p,{x:pts[0][0],z:pts[0][1]}));
 const seen=[p.supportId];
 for(const [x,z] of pts.slice(1).concat(pts.slice(0,-1).reverse())){
  const ax=p.x,az=p.z,n=Math.ceil(Math.hypot(x-ax,z-az)/step);
  for(let i=1;i<=n;i++){
   const tx=ax+(x-ax)*i/n,tz=az+(z-az)*i/n;
   mover.move(p,tx-p.x,tz-p.z);
   assert(Math.hypot(p.x-tx,p.z-tz)<.00001,'blocked at '+[tx,tz]);
   if(p.supportId!==seen.at(-1))seen.push(p.supportId);
   observe(p);
  }
 }
 return seen;
}

test('Rimba east: canopy and two low steps align with feet; ground bypass and rear lane stay clear',()=>{
 assert.deepEqual(YUM_TO_C_PATH.at(-1),YUM_RIMBA_SIDE_PATH[0]);
 assert.deepEqual(YUM_RIMBA_SIDE_PATH.at(-1),[RIMBA_ARRIVAL.x,RIMBA_ARRIVAL.z]);
 const expected=['ground','yum-rimba-ramp','yum-rimba-landing','yum-rimba-step-1','yum-rimba-step-2','ground'];
 for(const lite of [true,false]){
  const {mover,branch,stats,surfaces}=fixture(lite);
  assert(stats.drawables<=2&&stats.triangles<3200);
  const [ramp,landing,first,last]=surfaces.slice(-4);
  assert(ramp.slopeZ>0&&ramp.slopeZ<.10);
  assert(top+tile>landing.y&&landing.y>first.y&&first.y>last.y);
  assert(Math.abs(last.y-ground(-108.87,9.47))<.00001);
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,2.8);
  for(const s of [ramp,landing,first,last]){
   for(const q of [-.33,-.12,.13,.34]){
    const x=s.x+s.w*q,z=s.z+s.d*q,y=s.y+s.d*q*s.slopeZ;
    ray.ray.origin.set(x,y+2.2,z);
    const hit=ray.intersectObject(branch,true)[0];
    assert(hit&&Math.abs(hit.point.y-y)<.014,'deck gap or low roof at '+[x,z]);
   }
  }
  for(const shift of [-.35,-.25,0,.25,.35]){
   const pts=YUM_RIMBA_SIDE_PATH.map(([x,z],i)=>[x+(i>0&&i<4?shift:0),z+(i===3||i===4?shift:0)]);
   for(const step of [.035,.085,.19]){
    const seq=roundtrip(mover,pts,step);
    assert.deepEqual(seq,[...expected,...expected.slice(0,-1).reverse()]);
   }
  }
  assert.deepEqual(roundtrip(mover,[[-103.35,.18],[-103.35,11.90],[-108.8,11.90]],.09),['ground']);
  roundtrip(mover,RIMBA_ROUTES['rimba-north-link'],.065);
 }
});

test('Rimba east toe: the new pavement and walking surface meet the unchanged ramp without a snap',()=>{
 const {x,blendNorth:n,rampNorth:s}=RIMBA_EAST_TOE;
 const level=rimbaEastToeLevel(grade);
 for(const lite of [true,false]){
  const {mover,branch}=fixture(lite);
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.4);
  for(const dx of [-.405,-.34,-.23,0,.19,.34,.405]){
   const u=x+dx;
   let prev=null;
   const ids=roundtrip(mover,[[u,n-.07],[u,s+.37]],.006,p=>{
    if(p.z>=n&&p.z<s+.12){
     ray.ray.origin.set(p.x,p.y+.21,p.z);
     const hit=ray.intersectObject(branch,true)[0];
     assert(hit&&Math.abs(hit.point.y-p.y)<.010,'paving out of contact at '+[p.x,p.z]);
    }
    if(prev!==null)assert(Math.abs(p.y-prev)<.004,'ramp toe height jump at '+[p.x,p.z]);
    prev=p.y;
   });
   assert.deepEqual(ids,['ground','yum-rimba-ramp','ground']);
   assert(Math.abs(ground(u,s-.0001)-level)<.00008);
  }
  // The lower approach stays open; no new sideways access between rails.
  for(const dx of [-.45,.45]){
   assert(mover.open(x+dx,ground(x+dx,n+.18),n+.18));
   assert(!mover.open(x+dx,ground(x+dx,s+.12),s+.12));
  }
  for(const stride of [.009,.023,.063,.191])
   assert.deepEqual(roundtrip(mover,[[x-1.25,3.746],[x+1.25,3.746]],stride),['ground']);
 }
});
