import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {installCampusRoads, mapRoad} from '../src/campus-packs/campus-roads.mjs';
import {installCpusCourt} from '../src/campus-packs/cpus.mjs';
import {installTeachingCourts} from '../src/teaching-courts/index.mjs';
import {roadFoley} from '../src/campus-packs/road-foley.mjs';
import {campusProfile as grade,campusGroundHeight,worldV7,groundGradeRefinements} from '../src/campus-height.mjs';
import {gradeLegacyScene,makeCampusGround} from '../src/grade-scene.mjs';
import {createVerticalMover,createSupportField} from '../src/vertical-motion.mjs';
import {WEST_CUT} from '../src/west-grade.mjs';

// Walk the dotted path on the July KL plan, not the route under test's
// generated sample positions. Terrain collisions alone allowed grass to pass.
const line=[[213,568],[213,606],[213,637],[210,656],[208,697]].map(p=>mapRoad(...p));
for(const lite of [true,false])test('DK → east flank of Red Bricks → CPUS is paved both ways, lite='+lite,t=>{
 const scene=new T.Group(),colliders=[];
 const api={scene,present:new T.Group(),after:new T.Group(),lite,highRelief:true,sign(){},
  block:(x,z,w,d,yaw=0,opts={})=>colliders.push({x,z,w,d,yaw,...opts})};
 const {routes}=installCampusRoads(T,api,{recurveMalinja:true,arcade:true});
 installCpusCourt(T,api);installTeachingCourts(T,api);
 const paved=scene.children.filter(o=>o.name.startsWith('Campus streets / -3:')&&o.name.endsWith(':0'));
 const streets=new T.Group();streets.add(...paved);
 gradeLegacyScene(T,{roots:[streets],grade,lite,makeGround:false});
 streets.updateMatrixWorld(true);
 const step=lite?5:3.5,bounds=[-410+Math.floor(221/step)*step,-290+Math.floor(261/step)*step,-160,35];
 const terrain=makeCampusGround(T,grade,{bounds,near:bounds,step,cutRects:[WEST_CUT],refineRects:groundGradeRefinements});
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.6);
 const mover=createVerticalMover({world:worldV7,field:createSupportField({ground:campusGroundHeight}),colliders});
 let steps=0,casts=0,missing=0,first=null;
 for(const offset of [-.52,0,.52]){
  const p={},path=line.map(([x,z])=>[x+offset,z]);
  assert(mover.place(p,{x:path[0][0],z:path[0][1],id:'ground'}));
  for(const [u,v] of [...path.slice(1),...path.slice(0,-1).reverse()]){
   const a=p.x,b=p.z,n=Math.ceil(Math.hypot(u-a,v-b)/.072);
   for(let i=1;i<=n;i++){
    const x=a+(u-a)*i/n,z=b+(v-b)*i/n;
    mover.move(p,x-p.x,z-p.z);
    assert(Math.hypot(p.x-x,p.z-z)<1e-6&&p.supportId==='ground','stuck at '+[x,z]);
    steps++;
    if(i%3)continue;
    ray.ray.origin.set(x,p.y+.29,z);casts++;
    const stone=ray.intersectObjects(paved,false)[0]?.point.y;
    const grass=ray.intersectObject(terrain,false)[0]?.point.y;
    if(!(stone>grass+.002&&stone<=p.y+.11&&routes.surface(x,z)==='tile'&&roadFoley(x,z).surface==='concrete')){
     first??={x,z,stone,grass,sound:roadFoley(x,z).surface};missing++;
    }
   }
  }
 }
 t.diagnostic(JSON.stringify({steps,casts,missing,first}));
 assert.equal(missing,0,'Missing or buried paving: '+JSON.stringify(first));
});
