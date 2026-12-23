import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import {map} from '../src/world.mjs';
import {campusGroundHeight,campusProfile,configureCampusCuts} from '../src/campus-height.mjs';
import {groundData} from '../src/ground-data.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';
import {installClubPool} from '../src/campus-packs/club-pool.mjs';
import {POOL_ORIGIN,DECK_SIZE,BASINS,POOL_DECK_Y,POOL_WATER_Y,poolCuts,dryDeckCells} from '../src/campus-packs/pool-layout.mjs';
import {installPoolBoundary,POOL_PARKING_WALL} from '../src/campus-packs/pool-boundary.mjs';
import {openAt,moveOnGrid} from '../src/motion.mjs';

const [X,Z]=map(...POOL_ORIGIN), [W,D]=DECK_SIZE;
const routes=JSON.parse(fs.readFileSync(new URL('./pool-walks.json',import.meta.url),'utf8')).walks;
test('Pool deck contains exactly the dry area; real terrain and liner holes remain separate',()=>{
 const area=dryDeckCells().reduce((s,[a,b,c,d])=>s+(c-a)*(d-b),0);
 assert(Math.abs(area-(W*D-BASINS.reduce((s,p)=>s+p.w*p.d,0)))<1e-7);
 assert.deepEqual(poolCuts(),poolCuts(map),'worker and actual map cuts must match');
 const cuts=poolCuts().map(p=>({...p,feather:.1,delta:null}));
 configureCampusCuts(cuts);
 try {
  const g=groundData(campusProfile,{bounds:[52,-104,86,-79],near:[52,-104,86,-79],step:1,adaptiveGround:false,cutRects:cuts});
  for(const cut of cuts){
   assert.equal(campusGroundHeight(cut.x,cut.z),null);
   for(let i=0;i<g.index.length;i+=3) {
    let x=0,z=0;
    for(let j=0;j<3;j++){const k=g.index[i+j]*3;x+=g.position[k]/3;z+=g.position[k+2]/3;}
    assert(!(Math.abs(x-cut.x)<cut.w/2-1e-5&&Math.abs(z-cut.z)<cut.d/2-1e-5),'terrain crosses basin');
   }
  }
  assert(Number.isFinite(campusGroundHeight(63.22,-91.65)));
 }finally{configureCampusCuts([]);}
});
test('Both quality tiers have a lowered animated waterline, dry deck holes, liner and same collision',()=>{
 for(const lite of [false,true]){
  const scene=new T.Scene(),cuts=[],solids=[];
  installClubPool(T,{scene,block:(x,z,w,d,yaw)=>solids.push({x,z,w,d,yaw}),terrainCut:r=>cuts.push(r)},{map,lite});
  assert.deepEqual(cuts,poolCuts(map)); scene.updateMatrixWorld(true);
  const deck=scene.getObjectByName('Campus / club deck');
  const ray=new T.Raycaster();
  for(const p of BASINS){
   const water=scene.getObjectByName('Campus / '+p.name+' basin');assert(water.userData.poolWater);
   assert.equal(water.position.y,POOL_WATER_Y);assert(water.position.y<POOL_DECK_Y);
   ray.set(new T.Vector3(X+p.x,10,Z+p.z),new T.Vector3(0,-1,0));
   assert.equal(ray.intersectObject(deck).length,0);
   assert(ray.intersectObject(water).some(i=>Math.abs(i.point.y-POOL_WATER_Y)<1e-5));
   ray.set(new T.Vector3(X+p.x,POOL_WATER_Y-.02,Z+p.z),new T.Vector3(0,-1,0));
   const liner=ray.intersectObject(scene.getObjectByName('Campus / coping and shelter'));
   assert(liner.some(i=>Math.abs(i.point.y-(POOL_WATER_Y-p.depth))<1e-5),'recessed floor absent or solid paving still inside');
   const material=water.material, shader={uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'#include <map_fragment>\n#include <normal_fragment_maps>'};
   material.onBeforeCompile(shader);
   assert(shader.fragmentShader.includes('refract('));assert(shader.fragmentShader.includes('poolTime'));assert.equal(shader.uniforms.poolDepth.value,p.depth);assert.equal(shader.uniforms.poolLanes.value.x,p.floorLanes);assert(shader.fragmentShader.includes('fwidth(lineDist)'));
   assert(!openAt(X+p.x,Z+p.z,solids));
  }
 }
});
test('Verified parking separator stops crossing, leaves UA and both dry paths open',()=>{
 const scene=new T.Scene(),solids=[];
 const api={scene,block:(x,z,w,d,yaw)=>solids.push({x,z,w,d,yaw})};
 installClubPool(T,api,{map,lite:true});installPoolBoundary(T,api);
 const w=POOL_PARKING_WALL;
 assert(!openAt(w.x,(w.z0+w.z1)/2,solids));
 for(const z of [-100,-91,-82]){
  const p={x:w.x-1,z};moveOnGrid(p,2,0,solids);assert(p.x<w.x,'parking crossing penetrated wall');
  const q={x:w.x+1,z};moveOnGrid(q,-2,0,solids);assert(q.x>w.x,'pool crossing penetrated wall');
 }
 for(const {id,points} of routes){
  const [[x,z]]=points,p={x,z};
  for(const [u,v] of [...points,...points.slice().reverse()]){
   moveOnGrid(p,u-p.x,v-p.z,solids);assert(Math.hypot(p.x-u,p.z-v)<1e-6,id);
  }
 }
 assert(openAt(60.12,-102.93,solids));
});

test('Parking apron follows the current terrain and the separator is grounded',()=>{
 const scene=new T.Scene();installPoolBoundary(T,{scene,block(){}});
 gradeLegacyScene(T,{roots:[scene],grade:campusProfile,makeGround:false,lite:false});
 scene.updateMatrixWorld(true);
 const parking=scene.getObjectByName('Campus / pool-side parking apron');
 const v=parking.geometry.attributes.position, q=new T.Vector3();
 let min=Infinity,max=-Infinity;
 for(let i=0;i<v.count;i++){
  q.fromBufferAttribute(v,i).applyMatrix4(parking.matrixWorld);
  const h=q.y-campusProfile(q.x,q.z);min=Math.min(min,h);max=Math.max(max,h);
 }
 assert(min>=.015&&max<.055,'parking or paint does not follow local grade');
 assert(Math.abs(campusProfile(52.2,-102.7)-campusProfile(52.2,-80.9))<.06,'divider needs a fitted step');
});
