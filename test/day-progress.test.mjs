import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {campusDay} from '../src/day-progress.mjs';
import {campusProfile} from '../src/campus-height.mjs';
import {installCampusBus} from '../src/life-campus-bus.mjs';

const desk={supportId:'dk2-front',x:-157.4806,y:-.428,z:-27.1846};
const hall={supportId:'yum-hall',x:-46.31,y:-.718,z:-3.75};
const tree={supportId:'ground',x:-113.1,z:15.25};
test('campus day validates location, choices and era, restores a sealed note, and resets only itself',()=>{
 const values=new Map([['story',true]]),storage={getItem:k=>values.get(k),setItem:(k,v)=>values.set(k,v)};
 let day=campusDay(storage);
 assert.equal(day.choose('class',1,desk,1),null);
 assert.equal(day.choose('class',1,hall,0),null);
 assert.equal(day.choose('class',0,desk,0).complete,false);
 assert.equal(day.snapshot().count,0);
 assert(day.choose('class',1,desk,0).complete);
 assert.equal(day.choose('lunch',-1,hall,0),null);
 assert(day.choose('lunch',0,hall,0).complete);
 assert.equal(day.choose('lunch',1,hall,0),null);
 assert.equal(day.choose('letter',1,tree,1),null);
 assert(day.choose('letter',0,tree,0).complete);
 day=campusDay(storage);
 assert.equal(day.snapshot().lunch,0);assert.equal(day.snapshot().count,2);
 assert.equal(day.read(tree,0),null);assert.equal(day.read(hall,1),null);
 assert.match(day.read(tree,1),/shuttles/);
 assert.equal(day.choose('letter',1,tree,0),null);
 assert.equal(campusDay(storage).snapshot().count,3);
 day.reset();assert.equal(campusDay(storage).snapshot().count,0);
 assert.equal(values.get('story'),true);
});
test('invalid saves and blocked storage do not break play',()=>{
 for(const raw of ['bad',JSON.stringify({message:99,read:true,lunch:null,bus:1,class:'true'})]){
  const day=campusDay({getItem:()=>raw,setItem(){throw Error('quota')}});
  assert.equal(day.snapshot().count,0);assert(day.choose('lunch',1,hall,0).complete);
  assert.equal(day.snapshot().sessionOnly,true);
 }
});
test('actual Bay 2 shuttle awards one stamp after leaving the kerb, never during boarding',()=>{
 const day=campusDay(null),bus=installCampusBus(T,new T.Scene(),{grade:campusProfile});
 const start={x:-78.74,z:74.85,y:campusProfile(-78.74,74.85)};
 let boarded=false,awards=0;
 for(let i=0;i<1700;i++){
  bus.tick(i*.04,.04,boarded?null:start,null,0);
  if(!boarded&&bus.canBoard(start)){
   bus.setPassenger(true,{...start,y:start.y+1.68,yaw:.82});boarded=true;
  }
  if(boarded&&day.ride(start,{...bus.riderPose(),supportId:'campus-bus-passenger'},bus.boarding())){
   awards++;assert(!bus.boarding());assert(bus.stats().speed>0);
  }
 }
 assert(boarded);assert.equal(awards,1);assert.equal(day.snapshot().count,1);bus.dispose();
});

test('the journal opens in either era while the shuttle stays in 2026',async()=>{
 const {readFileSync}=await import('node:fs');
 const {runInNewContext}=await import('node:vm');
 const source=readFileSync(new URL('../src/main.mjs',import.meta.url),'utf8');
 const code=['walkActionsAvailable','busControlsAvailable','openDay'].map(name=>{
  const start=source.indexOf('function '+name+'(');
  assert(start>=0);
  return source.slice(start,source.indexOf('\n}',start)+2);
 }).join('\n');
 let opened=0;
 const scope={paused:false,trailer:false,reel:null,entryRevealRequired:false,entryRevealPending:false,
  overviewPending:false,eraController:{pending:false},eraGraphicsBlocked:false,capturePending:false,
  portal:{active:false},corrections:{active:false},studentDialogue:{isOpen:()=>false},
  $:()=>({open:false}),flight:null,busRide:null,journal:{open(){opened++;}},friends:null,
  graphics:{lost:()=>false},entryWarmPending:null,setPause(){},entryEl:{}};
 for(const year of [0,1]){
  scope.target=scope.blend=year;
  assert.equal(runInNewContext(code+'\nopenDay();busControlsAvailable()',scope),year===0);
 }
 assert.equal(opened,2);
 scope.eraController.pending=true;
 runInNewContext(code+'\nopenDay()',scope);assert.equal(opened,2);
});
