import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {connectMachine,machineAt,machineLight} from '../src/sandbox/timeMachine.mjs';
import {campusTime} from '../src/sandbox/studentScreen.mjs';
import {traffic} from '../src/traffic.mjs';
import {campusPlan} from '../src/overview/plan.mjs';
import {densityAt} from '../src/student-flow.mjs';
import {TOUR_WEATHER} from '../src/tour-weather.mjs';

test('phone lighting selections roundtrip via overview and separate manual overrides',()=>{
 const slots={rush:'08:00',lunch:'12:30',rain:'16:30',night:'01:23',auto:'00:15'};
 const now=Date.UTC(2026,6,12,16,15);
 for(const [key,time] of Object.entries(slots)){
  const {hour,sync,weather}=machineLight(key,now);
  assert.equal(campusTime(hour),time);
  assert.equal(machineAt(hour,weather,sync),key);
 }
 assert.equal(machineAt(21,'wet',false),null);
 assert.equal(machineAt(16.5,'clear',false),null);
 const sky=TOUR_WEATHER[machineLight('rain').weather];
 assert.equal(sky.rain*sky.cloud*sky.wet,1);
 assert.equal(densityAt(machineLight('lunch').hour,'Yum Yum'),1);
 assert.ok(densityAt(machineLight('night').hour,'Library')<.1);
});

test('machine accepts only known presets and disconnects',()=>{
 const events=new Map(),state={scene:{},on(k,fn){events.set(k,fn);return ()=>events.delete(k);}};
 const picks=[];
 const off=connectMachine(state,v=>picks.push(v));
 for(const key of ['toString','bad','lunch','rain'])events.get('machine')(key);
 assert.deepEqual(picks.map(v=>v.hour),[12.5,16.5]);off();
 assert.equal(events.size,0);
});

for(const lite of [true,false])test('morning adds safe gaps on existing Gate 1 batches, lite='+lite,()=>{
 const scene=new T.Scene(),plan=campusPlan({walking:true});
 const [x,z]=plan.gates[0].p,p={x,z,y:0};
 const tick=traffic(T,scene,plan.roads,()=>0,false,lite,()=>0);
 const cars=rush=>{
  tick(1,p,true,0,null,rush);
  assert.equal(scene.children.length,6);
  return scene.children.flatMap(b=>{
   assert.ok(b.count<=b.instanceMatrix.count);
   return Array.from({length:b.count},(_,i)=>Array.from(b.instanceMatrix.array.slice(i*16+12,i*16+15)).join());
  });
 };
 const first=cars(false),rush=cars(true);
 assert.ok(rush.length>first.length);
 assert.ok(first.every(car=>rush.includes(car)));
 assert.equal(rush.length,new Set(rush).size);
 assert.deepEqual(cars(false),first);
});
