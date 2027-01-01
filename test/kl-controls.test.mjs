import test from 'node:test';
import assert from 'node:assert/strict';
import {lightMode,lightPreset,nextLight} from '../src/overview/clock.mjs';
import {freeStep,flightSpot} from '../src/free-flight.mjs';
import {newFlight,FLIGHT_LANDING} from '../src/arena-flight.mjs';
import {worldV7} from '../src/campus-height.mjs';
import {createCampusTour} from '../src/campus-tour.mjs';

test('KL clock crosses midnight and manual presets override time',()=>{
 for(const [utc,hour,weather] of [[1,9,'clear'],[4,12,'clear'],[10,18,'wet'],[13,21,'wet'],[16,0,'wet']]){
  const e=lightPreset('auto',Date.UTC(2026,6,1,utc));
  assert.equal(e.hour,hour);assert.equal(e.weather,weather);assert.equal(lightMode(e),'auto');
 }
 assert.equal(lightMode({sync:false,hour:12}),'day');
 for(const [utc,sequence] of [[4,['dusk','night','auto']],[10,['night','day','auto']],[13,['day','dusk','auto']]]){
  const now=Date.UTC(2026,6,1,utc);
  let state=lightPreset('auto',now);
  for(const mode of sequence){
   assert.equal(nextLight(state,now),mode);
   const next=lightPreset(mode,now);
   assert.notEqual(lightMode({hour:next.hour}),lightMode({hour:state.hour}));
   assert.equal(lightMode(next),mode);state=next;
  }
 }
 assert.equal(lightPreset('dusk').weather,'wet');
});
test('flight uses validated alternative points and honors them throughout the tour',()=>{
 const origin=flightSpot({x:-11,z:76,id:'ground'},q=>q.x>-10);
 assert.ok(origin);assert.equal(flightSpot(origin,()=>false),null);
 const landing={...FLIGHT_LANDING,x:-15};
 const a=createCampusTour(0,0,{origin,landing});
 assert.equal(a.pose(0).x,origin.x);assert.equal(a.pose(a.duration).x,landing.x);
});
test('free flight crosses old limits, respects obstacles and lands at Gate 1',()=>{
 const p={x:-17,y:34.5,z:5},f=newFlight(21);
 const step=opts=>freeStep(p,f,{forward:0,strafe:0,up:0,yaw:0,dt:.05,open:x=>x<50,land:()=>0,terrain:()=>0,world:worldV7,...opts});
 for(let i=0;i<140;i++)step({strafe:1,forward:1,up:1});
 assert(p.x>48&&p.x<50&&p.z<-10&&p.y>38);
 Object.assign(p,{x:FLIGHT_LANDING.x,z:FLIGHT_LANDING.z,y:34});
 for(let i=0;i<80;i++)step({up:-1});
 assert.equal(f.phase,'landed');
});
