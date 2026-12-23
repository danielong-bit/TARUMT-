import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {installClubPool} from '../src/campus-packs/club-pool.mjs';
import {installPoolBoundary,POOL_PARKING_WALL} from '../src/campus-packs/pool-boundary.mjs';
import {POOL_PARKING_WALK as route} from '../src/campus-packs/pool-layout.mjs';
import {installUaSports} from '../src/ua-sports.mjs';
import {createGuideTravel} from '../src/guide-travel.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
import {campusGroundHeight,campusProfile,worldV7} from '../src/campus-height.mjs';

for(const lite of [false,true]){
 test('Car park → UA west entrance → pool deck and back follows solid dry grade ('+(lite?'Lite':'Full')+')',()=>{
  const scene=new T.Scene(),colliders=[],signs=[];
  const api={scene,lite,block(x,z,w,d,yaw=0,r={}){colliders.push({x,z,w,d,yaw,...r});},
    sign(...args){signs.push(args); const m=new T.Mesh();scene.add(m);return m;}};
  installClubPool(T,api,{map:(x,z)=>[(x-725)*.34,(z-625)*.34],lite});
  installUaSports(T,api);installPoolBoundary(T,api);
  for(const c of colliders)for(const k of ['minY','maxY'])if(Number.isFinite(c[k]))c[k]+=campusProfile(...c.gradeAnchor??[c.x,c.z]);
  const field=createSupportField({ground:campusGroundHeight}),mover=createVerticalMover({field,colliders,world:worldV7});
  const nodes=[['pool-apron',...route[0],0,-.06],['pool-deck',...route.at(-1),.64,-.14]].map(([key,x,z,yaw,pitch])=>({
    key,x,z,yaw,pitch,site:'Swimming Pool',label:key,detail:'dry arrival',supportId:'ground'}));
  const player={bodyHeight:1.76};
  const guide=createGuideTravel({mover,player,readView:()=>({yaw:0,pitch:0}),nodes});
  assert(nodes.every(({key})=>guide.ready(key)),'arrival pad + forward/back body test');
  assert.equal(signs[0][0],'←  SWIMMING POOL');assert.equal(signs[0][6].yaw,-Math.PI/2);
  const p={bodyHeight:1.76};assert(mover.place(p,{x:route[0][0],z:route[0][1],id:'ground'}));
  for(const points of [route,[...route].reverse()])for(let i=1;i<points.length;i++){
    const [x,z]=points[i-1],[X,Z]=points[i],steps=Math.ceil(Math.hypot(X-x,Z-z)/.08);
    for(let s=1;s<=steps;s++){
      const tx=x+(X-x)*s/steps,tz=z+(Z-z)*s/steps,lastHeight=p.y;mover.move(p,tx-p.x,tz-p.z);
      assert(Math.hypot(tx-p.x,tz-p.z)<1e-5,'blocked at '+tx+','+tz);
      assert.equal(p.supportId,'ground');assert(Math.abs(lastHeight-p.y)<.08,'discontinuous grade');
    }
  }
  for(const z of [-100,-91,-82])assert(!mover.place({}, {x:POOL_PARKING_WALL.x,z,id:'ground'}),'perimeter must remain solid');
 });
}
