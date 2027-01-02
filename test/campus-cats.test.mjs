import test from 'node:test';
import assert from 'node:assert/strict';
import {CAT_SPOTS,selectCatSpots,catVisible} from '../src/campus-cats.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
test('at most two stable cats, on supported unblocked ground, never in 2126 or beyond range',()=>{
 const field=createSupportField({ground:()=>2}),world={left:-300,right:300,near:-300,far:300};
 const clear=createVerticalMover({field,world});const a=selectCatSpots(clear);
 assert.equal(a.length,2);assert(a.every(c=>c.y===2&&c.supportId==='ground'));
 const blocked=createVerticalMover({field,world,colliders:CAT_SPOTS.flatMap(s=>s.candidates.map(([x,z])=>({x,z,w:1.5,d:1.5})))});
 assert.equal(selectCatSpots(blocked).length,0);
 assert(catVisible(true,0,1,0));assert(!catVisible(true,1,1,0));assert(!catVisible(false,0,1,0));assert(!catVisible(true,0,26,0,true));assert(!catVisible(true,0,1,6));
});
test('cat paws land on a finished walk slab rather than the raw earth under it',()=>{
 const [x,z]=CAT_SPOTS[0].candidates[0];
 const field=createSupportField({ground:()=>2,surfaces:[{id:'library-apron',x,z,w:2,d:2,y:2.132}]});
 const mover=createVerticalMover({field,world:{left:-300,right:300,near:-300,far:300}});
 const spot=selectCatSpots(mover)[0];assert.equal(spot.supportId,'library-apron');assert.equal(spot.y,2.132);
});

test('companion waits across Malinja, follows the player inside and stays out of the collectible count',async t=>{
 const T=await import('three');
 const {catHunt,dens}=await import('../src/cat-hunt.mjs');
 const scene=new T.Group(),camera=new T.PerspectiveCamera();
 const mover=createVerticalMover({field:createSupportField()});
 const p={x:-11,y:0,z:79,supportId:'ground'};
 const toast={remove(){}};
 const previous=globalThis.document;
 globalThis.document={createElement:()=>toast,body:{append(){}}};
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document;});
 const hunt=catHunt(T,scene,[],{canvas:new EventTarget(),camera,active:()=>true,mover});
 t.after(()=>hunt.dispose());
 hunt.tick(0,p,.016);
 const cat=scene.getObjectByName('Campus companion');
 assert.ok(cat.visible&&cat.position.z<75);
 const start=cat.position.clone();
 for(let i=1;i<=300;i++){
  p.z-=.05;
  hunt.tick(i/60,p,1/60);
 }
 assert.ok(cat.position.distanceTo(start)>6);
 assert.ok(Math.abs(cat.position.z-p.z)<2);
 assert.equal(dens.length,5);
});
