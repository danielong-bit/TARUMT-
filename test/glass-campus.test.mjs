import {test} from 'node:test';
import assert from 'node:assert/strict';
import {clockLabel,postcardScale} from '../src/postcard.mjs';
import {collection,dens} from '../src/cat-hunt.mjs';
import {shortArrival} from '../src/glass-time.mjs';
import {campusLifeRoutes} from '../src/life-routes.mjs';
import {stops} from '../src/campus-visitors.mjs';

test('entrance pedestrians stay campus-side, outside the Gate 1 lanes and the public road',()=>{
 const c=Math.cos(.559),s=Math.sin(.559);
 function check(x,z){
  const u=(x+19.04)*c-(z-53.38)*s,v=(x+19.04)*s+(z-53.38)*c;
  assert.ok(v<4&&u>7.1,[u,v].join(','));
 }
 for(const [,path] of campusLifeRoutes.slice(0,3))for(const [x,z] of path)check(x,z);
 for(const [,x,z] of stops.slice(0,2))check(x,z);
 for(const [x,z] of dens[0][2])check(x,z);
});
test('the cat album counts each spot once across loads and handles restricted storage',()=>{
 let value='bad json';
 const store={getItem:()=>value,setItem:(k,v)=>{value=v;}};
 const find=collection(store);
 assert.equal(find('Gate 1'),1);
 assert.equal(find('Gate 1'),1);
 assert.equal(collection(store)('Library'),2);
 for(const [key] of dens)collection(store)(key);
 assert.equal(collection(store)('Rimba'),5);
 assert.equal(collection({getItem(){throw Error();},setItem(){throw Error();}})('Gate 1'),1);
});
test('arrival caption and simulated time use display labels, portrait capture respects GPU limits',()=>{
 assert.equal(shortArrival('Gate 1 Main Entrance'),'Gate 1');
 assert.equal(shortArrival('TAR UMT Arena'),'Arena');
 assert.equal(clockLabel(18.75),'18:45');
 assert.equal(clockLabel(0),'00:00');
 for(const [w,h] of [[390,844],[1880,900],[640,360]]){
  const r=postcardScale(w,h,2048,true);
  assert.ok(Math.max(w,h)*r<=2048&&w*h*r*r<=3500001);
 }
});
