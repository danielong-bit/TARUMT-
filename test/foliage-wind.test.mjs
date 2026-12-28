import test from 'node:test';
import assert from 'node:assert/strict';
import {Vector2} from 'three';
import {sampleBreeze} from '../src/foliage-wind.mjs';

test('shared breeze changes pace continuously and stays within existing bend limits',()=>{
 const wind=new Vector2();
 let weakest=1,strongest=0,lastPhase=0;
 for(let i=1;i<=1800;i++){
  assert.equal(sampleBreeze(wind,i/60,false),wind);
  assert.ok(wind.x>lastPhase&&wind.x-lastPhase<.04);
  lastPhase=wind.x;
  weakest=Math.min(weakest,wind.y);
  strongest=Math.max(strongest,wind.y);
 }
 assert.ok(weakest>=.46&&strongest<=1&&strongest-weakest>.45);
});

test('reduced motion immediately removes wind without carrying over prior gusts',()=>{
 const wind=sampleBreeze(new Vector2(),15,false);
 for(const t of [15,22,1800]){
  sampleBreeze(wind,t,true);
  assert.deepEqual(wind.toArray(),[0,0]);
 }
});
