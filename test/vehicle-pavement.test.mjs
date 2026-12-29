import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {vehiclePavement,vehiclePavementStages} from '../src/vehicle-pavement.mjs';

const bounds={west:-8,east:8,north:-8,south:8};
function ramp(x,z,{indexed=false,name='asphalt'}={}){
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([0,0,0, 2,.25,0, 0,.5,2],3));
 if(indexed)g.setIndex([0,1,2]);
 const m=new T.Mesh(g,new T.MeshBasicMaterial({name}));
 m.position.set(x,0,z);
 return m;
}

test('pavement retains triangle edge tolerance across both axes of a subdivided cell',()=>{
 for(const origin of [-2,2]){
  const hit=vehiclePavement(T,ramp(origin,origin),bounds);
  const d=2**-20;
  assert.equal(hit(origin-d,origin+.5,0),.125-d*.125);
  assert.equal(hit(origin+.5,origin-d,0),.0625-d*.25);
  assert.equal(hit(origin-3*d,origin+.5,0),null);
  assert.equal(hit(origin+.5,origin-3*d,0),null);
 }
 // Original coarse bins still bound the padding and clipping envelope.
 assert.equal(vehiclePavement(T,ramp(4,0),bounds)(4-1e-6,.5,0),null);
 const clipped=vehiclePavement(T,ramp(-1,0),{...bounds,west:.4});
 assert.equal(clipped(-.25,.25,0),null);
 assert.equal(clipped(0,.25,0),.1875);
});

test('wheel probes select the highest matching road and ignore shadows and unrelated geometry',()=>{
 const scene=new T.Group();scene.position.set(-5,1,3);
 const road=ramp(0,0,{indexed:true,name:'gate asphalt'});
 const upper=ramp(0,0,{name:'Gate 1 terracotta setts'});upper.position.y=.25;
 const shadow=ramp(0,0);shadow.position.y=.3;
 const c=new T.Color(3356730).toArray();
 shadow.geometry.setAttribute('color',new T.Float32BufferAttribute([...c,...c,...c],3));
 const roof=ramp(0,0,{name:'roof'});roof.position.y=.35;
 scene.add(road,upper,shadow,roof);
 const hit=vehiclePavement(T,scene,bounds);
 assert.equal(hit(-4.5,3.5,1),1.4375);
 assert.equal(hit(-4.5,3.5,.8),1.1875);
 assert.equal(hit(-4.5,3.5,0),null);
 assert.equal(hit(-4.5,3.5,2),null);
 assert.equal(hit(-4.5,3.5,1),1.4375);
 assert.equal(hit(-4.5,-20,1),null);
 assert.equal(vehiclePavement(T,new T.Group(),bounds)(0,0,0),null);
});

test('large pavement meshes yield during indexing without publishing partial road data',()=>{
 const mesh=ramp(-1,0);
 mesh.geometry.setIndex(Array.from({length:4096*3},(_,i)=>i%3));
 const stages=vehiclePavementStages(T,mesh,bounds);
 let chunks=0,next;
 while(!(next=stages.next()).done){
  assert.equal(next.value,undefined);
  chunks++;
 }
 assert.ok(chunks>=3);
 assert.equal(next.value(-.5,.5,0),.1875);
 assert.equal(next.value(3,2,0),null);
});
