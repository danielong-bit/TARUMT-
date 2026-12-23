import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {roadPlayerBed} from '../src/road-player-bed.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
const slab=(a,b,y,delta=0)=>{
 const xs=[a,b,b,a],zs=[-2,-2,2,2],pos=(g)=>new T.Float32BufferAttribute(xs.flatMap((x,i)=>[x,y+g,zs[i]]),3);
 return [pos(0),pos(delta),new T.Uint16BufferAttribute([0,1,2,0,2,3],1),new T.Matrix4()];
};
test('indexed rendered carriageway and sidewalk preserve ground id and normal slow steps in both directions',()=>{
 const pavement=roadPlayerBed();pavement.collect(...slab(0,1,.066));pavement.collect(...slab(1,2,.112));pavement.collect(...slab(0,2,.081));
 assert.equal(pavement.count,4);assert.equal(pavement.at(-1,0,0),null);
 const field=createSupportField({ground:()=>0,surfaces:[],pavement}),mover=createVerticalMover({field});const p={};
 assert.ok(mover.place(p,{x:-.1,z:0,id:'ground'}));
 for(let n=0;n<220;n++){mover.move(p,.01,0);assert.ok(Math.abs(p.x-(-.1+(n+1)*.01))<.00001);}
 assert.equal(p.y,0);assert.equal(p.supportId,'ground');
 for(let n=0;n<165;n++)mover.move(p,-.01,0);assert.ok(Math.abs(p.y-.066)<.00001);assert.equal(p.supportId,'ground');
});
test('existing terrain cuts, higher named floors and hand-fitted Rimba or Gate 2 datum outrank lower rendered road skins',()=>{
 const pavement=roadPlayerBed();pavement.collect(...slab(0,2,.066));
 const field=createSupportField({ground:x=>x<.25?null:x>1?.21:0,pavement,surfaces:[{x:.7,z:0,w:.45,d:1,y:1.5,id:'deck',priority:8}]});
 assert.deepEqual(field.at(.1,0),[]);assert.equal(field.at(1.4,0)[0].y,.21);
 const mover=createVerticalMover({field}),p={};assert.ok(mover.place(p,{x:.7,z:0,id:'deck'}));mover.move(p,.01,.01);assert.equal(p.supportId,'deck');assert.equal(p.y,1.5);
});
