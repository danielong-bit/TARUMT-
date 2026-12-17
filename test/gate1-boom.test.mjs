import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {BOOM_PIVOT,buildGateBoom,gateBoomAngle,wantsGateBoomOpen} from '../src/gate1-boom.mjs';
import {gateCenter,gatePoint,gateEntranceSpawn,gateAngle} from '../src/gate-alignment.mjs';
const world=(u,v)=>gatePoint(gateCenter[0]+u,gateCenter[1]+v);
test('Arena-side lever is a sharp geometric assembly; only its single hinge moves',()=>{
 const model=buildGateBoom(T);
 const arm=model.getObjectByName(BOOM_PIVOT);
 assert(arm?.isGroup&&arm.children.length===7);
 assert.deepEqual(model.children.filter(o=>!o.isGroup).length,3);
 assert(arm.children.every(child=>child.isMesh&&child.geometry.type==='BoxGeometry'));
});
test('only the Arena approach trips the proximity cue, including from either side of the arm',()=>{
 assert.equal(wantsGateBoomOpen(...gateEntranceSpawn),false);
 for(const z of [-8,-6,-2,0,2,4,8])assert.equal(wantsGateBoomOpen(...world(-4.46,z)),false);
 assert.equal(wantsGateBoomOpen(...world(4.49,1.4)),true);
 assert.equal(wantsGateBoomOpen(...world(4.49,-5)),true);
 assert.equal(wantsGateBoomOpen(...world(4.49,2.7)),false);
 assert.equal(wantsGateBoomOpen(...world(4.49,2.7),true),true);
 assert(Number.isFinite(gateAngle));
});
test('arm rises then eases back without an angle overshoot at normal PC frame times',()=>{
 let angle=0;
 for(let i=0;i<38;i++){const next=gateBoomAngle(angle,true,1/60);assert(next>=angle&&next<=1.33);angle=next;}
 assert.equal(angle,1.33);
 for(let i=0;i<62;i++){const next=gateBoomAngle(angle,false,1/60);assert(next<=angle&&next>=0);angle=next;}
 assert.equal(angle,0);
 assert.equal(gateBoomAngle(0,true,1/60,true),1.33);
});
