import test from 'node:test';
import assert from 'node:assert/strict';
import {makeCampusStory,STORY_KEY,STORY_ID,STORY_LIBRARY} from '../src/campus-story.mjs';
import {campusPlan} from '../src/overview/plan.mjs';
import {destinations,planWalk} from '../src/overview/navigate.mjs';
import {moreMenuEntries,openOverviewHelp,openPlayerMore,openStoryOverview,storyOverviewInfo} from '../src/overview/player-discovery.mjs';

const actor={storyId:STORY_ID};
function store(){
 const m=new Map();
 return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};
}
const places=campusPlan().places;
function ui(){
 const ctx={nodes:new Map(),html:'',section:'',title:'',head:{attrs:{},setAttribute(k,v){this.attrs[k]=v;},focus(args){this.focusArgs=args;}}};
 ctx.panel=(section,title,html)=>{
  ctx.section=section;ctx.title=title;ctx.html=html;ctx.nodes.clear();
  for(const [,id] of html.matchAll(/id="oa-([^"]+)"/g))ctx.nodes.set(id,{});
  return {querySelector:q=>q==='.oa-title strong'?ctx.head:null};
 };
 ctx.el=id=>ctx.nodes.get(id);
 return ctx;
}

test('public player menu comes first; owner dashboard remains first in its build',()=>{
 for(const protocol of ['http:','https:']){
  const publicMenu=moreMenuEntries({protocol,online:true});
  assert.equal(publicMenu.player[0][0],'story');
  assert.deepEqual(publicMenu.owner.map(x=>x[0]),['login']);
  assert.equal(publicMenu.ownerFirst,false);
  const ownerMenu=moreMenuEntries({owner:true,protocol,online:true});
  assert.deepEqual(ownerMenu.owner.map(x=>x[0]),['studio']);
  assert.equal(ownerMenu.ownerFirst,true);
 }
 for(const protocol of ['file:','blob:','data:','about:','']){
  const menu=moreMenuEntries({protocol});
  assert.equal(menu.owner.length,0);
  assert.equal(menu.offlineNote,true);
 }
 assert.equal(moreMenuEntries({protocol:'https:',online:false}).owner.length,0);
 assert.equal(moreMenuEntries({owner:true,protocol:'https:',online:false}).owner[0][0],'studio');
});

test('campus menu distinguishes walking starts, controls, map reports and administration',()=>{
 const hits=[],c=ui(),ids=['help','directions','story','bus','builders','fix','go-gate-1','go-arena-roof','go-classic','my-reports','login'];
 const actions=Object.fromEntries(ids.map(id=>[id,()=>hits.push(id)]));
 openPlayerMore(c,{protocol:'https:',resume:true,actions});
 assert.equal(c.title,'Campus menu');
 assert.deepEqual([...c.nodes.keys()],ids);
 assert.match(c.html,/<summary>More ways to walk<\/summary>/);
 assert.match(c.html,/Campus Builders[\s\S]*Help Map Campus/);
 assert.match(c.html,/<summary>Map info and reports<\/summary>/);
 assert.doesNotMatch(c.html,/Owner dashboard|Guided flight|Free flight/);
 for(const id of ids)c.el(id).onclick();
 assert.deepEqual(hits,ids);
 openPlayerMore(c,{protocol:'https:',resume:false,actions});
 assert.equal(c.el('go-gate-1'),undefined,'Gate 1 already has the primary walking button');
 openOverviewHelp(c,()=>hits.push('back'));
 assert.equal(c.title,'How to play');
 for(const [key,label] of [['M','Map'],['N','Route arrow'],['B','3D overview'],['X','Full campus view'],['U','Shuttle action'],['0','Mute or unmute']]){
  assert.ok(c.html.includes('<kbd>'+key+'</kbd></dt><dd>'+label+'</dd>'));
 }
 c.el('help-back').onclick();assert.equal(hits.at(-1),'back');
});

test('actual menu module binds existing player commands, puts admin after play, and omits dead offline admin',()=>{
 const actions=Object.fromEntries(['story','studio','login','bus','stats','help','fix','my-reports','full'].map(id=>[id,()=>hits.push(id)]));
 let hits=[];const c=ui();
 openPlayerMore(c,{owner:false,protocol:'https:',online:true,fullscreenEnabled:true,fullscreen:true,actions});
 assert.ok(c.html.indexOf('oa-story')<c.html.indexOf('oa-login'));
 for(const id of ['story','login','bus','stats','help','fix','my-reports','full'])c.el(id).onclick();
 assert.deepEqual(hits,['story','login','bus','stats','help','fix','my-reports','full']);
 assert.match(c.html,/Exit fullscreen/);
 assert.equal(c.head.attrs.role,'heading');assert.deepEqual(c.head.focusArgs,{preventScroll:true});
 openPlayerMore(c,{owner:false,protocol:'file:',online:true,fullscreenEnabled:false,actions});
 assert.equal(c.el('login'),undefined);
 assert.match(c.html,/Owner login requires the hosted campus site/);
 assert.equal(c.el('full'),undefined);
 openPlayerMore(c,{owner:true,protocol:'https:',online:true,actions});
 assert.ok(c.html.indexOf('oa-studio')<c.html.indexOf('oa-story'));
 c.el('studio').onclick();assert.equal(hits.at(-1),'studio');
});

test('read-only story overview follows all real phases and shows actual milestones, including paused/disabled settings',()=>{
 const disk=store(),s=makeCampusStory(disk);
 const current=opts=>storyOverviewInfo({story:s.snapshot(),...opts});
 assert.equal(current().arrival,'library');assert.equal(current().score,0);
 assert.match(current().hint,/east forecourt/);
 s.start(actor);assert.equal(current().score,1);assert.match(current().stage,/Getting to know/);
 s.reply(actor,'story:study');assert.equal(current().score,2);
 s.reply(actor,'story:campus');assert.equal(current().score,3);assert.match(current().objective,/Invite/);
 s.reply(actor,'story:invite');assert.equal(current().arrival,'yum-yum');assert.equal(current().score,4);
 assert.match(current().hint,/Leave the Library/);
 s.tick({x:STORY_LIBRARY.x+65,z:STORY_LIBRARY.z},true,false);
 assert.match(current().stage,/Lunch together/);assert.match(current().hint,/0 of 2/);
 s.reply(actor,'story:lunch');assert.match(current().hint,/1 of 2/);
 s.reply(actor,'story:future');assert.match(current().hint,/2 of 2/);
 s.reply(actor,'story:finish');assert.equal(current().complete,true);assert.equal(current().score,5);
 assert.equal(current().arrival,undefined);
 s.setEnabled(false);const before=disk.getItem(STORY_KEY),revision=s.revision();
 const disabled=current({living:false,era:1});
 assert.equal(disabled.notes.length,3);
 assert.match(disabled.notes.join(' '),/Story is off/);assert.match(disabled.notes.join(' '),/Living campus is off/);
 assert.match(disabled.notes.join(' '),/2126/);
 assert.equal(disk.getItem(STORY_KEY),before);assert.equal(s.revision(),revision);
});

test('actual story panel routes to registered map arrivals; no arrival starts or progress changes on open',()=>{
 const ctx=ui(),s=makeCampusStory(store()),hits=[];
 const open=()=>openStoryOverview(ctx,{status:{story:s.snapshot(),living:true,era:0},places,onMap:p=>hits.push(['map',p.arrival]),onDirections:k=>hits.push(['route',k]),onBack:()=>hits.push(['back']),from:'tour'});
 const info=open();assert.equal(info.place,'Library');assert.equal(hits.length,0);
 assert.match(ctx.html,/Optional campus story · 2026/);
 assert.match(ctx.html,/<progress max="5" value="0"/);
 assert.match(ctx.html,/Back to campus tours/);
 assert.equal(ctx.title,'First Lunch');
 for(const id of ['story-map','story-route','story-back'])ctx.el(id).onclick();
 assert.deepEqual(hits,[['map','library'],['route','library'],['back']]);assert.equal(s.revision(),0);
 s.start(actor);s.reply(actor,'story:study');s.reply(actor,'story:campus');s.reply(actor,'story:invite');
 open();ctx.el('story-map').onclick();ctx.el('story-route').onclick();
 assert.deepEqual(hits.slice(-2),[['map','yum-yum'],['route','yum-yum']]);
 for(const key of ['library','yum-yum']){
  assert.ok(places.some(p=>p.arrival===key));assert.ok(destinations.includes(key));
  assert.ok(planWalk('gate-1',key,key)?.length>0);
 }
 const missing=ui();
 openStoryOverview(missing,{status:{story:s.snapshot()},places:[],onMap:()=>assert.fail(),onDirections:()=>assert.fail(),onBack:()=>{}});
 assert.equal(missing.el('story-map'),undefined);assert.equal(missing.el('story-route'),undefined);
 assert.match(missing.html,/Route unavailable/);
});
test('before game readiness, story overview reads saved progress without writing local storage',()=>{
 const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage'),disk=store(),s=makeCampusStory(disk);
 s.start(actor);s.reply(actor,'story:study');s.reply(actor,'story:campus');s.reply(actor,'story:invite');
 const raw=disk.getItem(STORY_KEY);let writes=0;
 Object.defineProperty(globalThis,'localStorage',{configurable:true,get:()=>({getItem:disk.getItem,setItem(){writes++;}})});
 try{
  const info=storyOverviewInfo();
  assert.equal(info.arrival,'yum-yum');assert.equal(info.score,4);
  assert.equal(writes,0);assert.equal(disk.getItem(STORY_KEY),raw);
 }finally{
  if(previous)Object.defineProperty(globalThis,'localStorage',previous);
  else delete globalThis.localStorage;
 }
});
