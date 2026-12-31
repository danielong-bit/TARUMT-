import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {traffic} from '../src/traffic.mjs';
import {installCampusBus} from '../src/life-campus-bus.mjs';
import {campusPlan} from '../src/overview/plan.mjs';
import {terrainLevel} from '../src/overview/perimeter.mjs';

function sameCars(a,b){
 for(const [index,mesh] of a.children.entries()){
  const actual=b.children[index];
  assert.equal(mesh.count,actual.count);
  for(const get of [o=>o.instanceMatrix,o=>o.geometry.attributes.tyreLift]){
   const len=mesh.count*get(mesh).itemSize;
   assert.deepEqual(get(mesh).array.subarray(0,len),get(actual).array.subarray(0,len));
  }
 }
}
const versions=s=>s.children.map(o=>[o.instanceMatrix.version,o.geometry.attributes.tyreLift.version]);

test('Gate 1 traffic draws the current frame on uneven steps and still brakes at a crossing',()=>{
 const map=campusPlan({walking:true}),scene=new T.Scene(),ref=new T.Scene();
 const [x,z]=map.gates[0].p,player={x,y:0,z};
 const update=traffic(T,scene,map.roads,()=>0,false,false);
 const clock=traffic(T,ref,map.roads,()=>0,false,false);
 const rows=m=>Array.from({length:m.count},(_,i)=>Array.from(m.instanceMatrix.array.subarray(i*16,i*16+16)));
 let time=0;
 for(const dt of [0,.017,.044,.006,.023,.05,.014,.034,.012,.008]){
  time+=dt;
  update(time,player);clock(time);
  for(const [i,m] of scene.children.entries()){
   const expected=rows(ref.children[i]).filter(a=>Math.hypot(a[12]-x,a[14]-z)<=110);
   assert.deepEqual(rows(m),expected);
  }
 }
 const batch=scene.children.find(m=>m.count>0),car=rows(batch)[0];
 const crossing={x:car[12]+3*car[8],z:car[14]+3*car[10],y:0};
 for(let i=0;i<10;i++){
  update(time+=.05,crossing);
  assert.ok(rows(batch).some(a=>a[12]===car[12]&&a[14]===car[14]));
 }
 update(time+=.02,player);
 assert.ok(!rows(batch).some(a=>a[12]===car[12]&&a[14]===car[14]));
});

test('Walking traffic keeps exact wheel offsets with a pavement index, including gaps and deck changes',()=>{
 const scene=new T.Scene(),ref=new T.Scene(),roads=campusPlan({walking:true}).roads;
 const road=(x,z)=>.012*x+.021*z+.04*Math.sin(z*.75)*Math.cos(x*.63);
 let grades=0,points=0,missing=0,raised=0;
 const pavement=(x,z,ref)=>{
  points++;
  if(z<90){missing++;return null;}
  if(x>0){raised++;return ref+.4;}
  return road(x,z);
 };
 const update=traffic(T,scene,roads,(x,z)=>{grades++;return road(x,z);},false,false,pavement);
 const original=traffic(T,ref,roads,road,false,false);
 update(0);original(0);sameCars(ref,scene);
 const n=scene.children.reduce((acc,m)=>acc+m.count,0);
 assert.ok(points>n*16&&missing&&raised&&missing+raised<points);
 assert.equal(grades,n*4+missing+raised);
 const initial=versions(scene);
 grades=0;points=0;
 update(0,null,false);update(0,null,true,.75);
 assert.equal(grades+points,0);
 assert.deepEqual(versions(scene),initial);
 sameCars(ref,scene);
 // The GPU applies a separate lift per tyre. Check actual emitted vertices
 // against the new per-batch sphere, including steep grades and compaction.
 const matrix=new T.Matrix4(),v=new T.Vector3();
 for(let k=0;k<10;k++){
  const player={x:-15+18*k,y:0,z:70+Math.sin(k)*45};
  update(k*.05,player);original(k*.05,player);sameCars(ref,scene);
  for(const batch of scene.children){
   assert.ok(batch.frustumCulled);
   const {position,tyreIndex,tyreLift}=batch.geometry.attributes;
   for(let i=0;i<batch.count;i++){
    batch.getMatrixAt(i,matrix);
    for(let j=0;j<position.count;j++){
     v.fromBufferAttribute(position,j);
     const tyre=tyreIndex.getX(j);
     if(tyre)v.y+=tyreLift.array[4*i+tyre-1];
     assert.ok(batch.boundingSphere.containsPoint(v.applyMatrix4(matrix)));
    }
   }
  }
 }
});

test('Overview terrain bounds skip hidden tyre probes while orbiting and keep the same visible instances',()=>{
 const grid=new T.PlaneGeometry(1060,704,104,68).rotateX(-Math.PI/2).translate(30,0,0);
 const p=grid.attributes.position;
 for(let i=0;i<p.count;i++)p.setY(i,2*Math.sin(.07*p.getX(i))+.013*p.getZ(i));
 const terrain=terrainLevel(new T.Mesh(grid)),roads=campusPlan().roads;
 const ref=new T.Scene(),scene=new T.Scene();
 let all=0,probes=0;
 const level=(x,z)=>{probes++;return terrain(x,z);};
 level.heightBounds=terrain.heightBounds;
 const original=traffic(T,ref,roads,(x,z)=>{all++;return terrain(x,z);},true,false);
 const update=traffic(T,scene,roads,level,true,false);
 const cam=new T.OrthographicCamera(-100,100,80,-80,.1,2000);
 for(let i=0;i<48;i++){
  const x=Math.cos(i*.27)*130,z=Math.sin(i*.18)*70+35;
  cam.position.set(x,400,z+.01);cam.lookAt(x,0,z);cam.updateMatrixWorld();
  const t=i<12?i*.15:i<24?2:0;
  original(t,null,true,0,cam);update(t,null,true,0,cam);sameCars(ref,scene);
 }
 assert.ok(probes<all*.45,'avoid detailed offscreen probes');
 const prior=versions(scene);
 update(0,null,true,.5,cam);
 assert.deepEqual(versions(scene),prior);
 // Zooming out after a fixed-time orbit restores even cars with no solved
 // suspension from an earlier, narrower view.
 original(0);update(0);sameCars(ref,scene);
});

test('Shuttle skips the distant cabin and fully restores its mesh transforms when boarding',()=>{
 const world=new T.Scene(),bus=installCampusBus(T,world,{lite:true,grade:()=>0});
 const seat=world.getObjectByName('Shuttle / reclining seats');
 const needle=world.getObjectByName('Shuttle / speedometer needle');
 const old=seat.updateMatrixWorld;
 let visits=0;
 seat.updateMatrixWorld=function(force){visits++;return old.call(this,force);};
 const far={x:50,y:0,z:0};
 for(let i=0;i<30;i++){bus.tick(i*.04,.04,far);world.updateMatrixWorld();}
 assert.equal(visits,0);
 bus.setPassenger(true);
 bus.tick(1.2,.04,null);
 world.updateMatrixWorld();
 assert.equal(visits,1);
 assert.ok(needle.matrixAutoUpdate&&!seat.matrixAutoUpdate);
 const expected=seat.matrixWorld.clone();
 seat.updateWorldMatrix(true,false);
 assert.ok(expected.equals(seat.matrixWorld));
 assert.ok(expected.elements[12]<-70);
 bus.dispose();
});
