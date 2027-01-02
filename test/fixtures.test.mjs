import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera} from 'three';
import {makePlaces} from '../src/sandbox/places.mjs';
import {sandboxEvents as events} from '../src/sandbox/contracts.mjs';
import {campusActions} from '../src/sandbox/campusActions.mjs';
import {campusFixtures} from '../src/sandbox/fixtures.mjs';

function fixture(t){
 const prior={window:globalThis.window,document:globalThis.document};
 function element(){
  return {append(){},remove(){},style:{},firstChild:{},lastChild:{},getContext(){return {fillRect(){},fillText(){}};}};
 }
 globalThis.window=new EventTarget();
 globalThis.document={createElement:element};
 const list=[],listeners=new Map(),controls=[];
 const state={scene:{phase:'PATROL'},player:{},
  on(id,fn){listeners.set(id,fn);return ()=>listeners.delete(id);},
  emit(id,value){list.push([id,value]);listeners.get(id)?.(value);}
 };
 const {point}=makePlaces({at:()=>[{id:'ground',y:0}]});
 const camera=new PerspectiveCamera(),world=new Group(),player=point('red');
 const ctx={camera,world,player,state,point,lock(){},mover:{openSight:()=>true},hud:{append:b=>controls.push(b)}};
 const commands=campusActions(ctx);
 const items=campusFixtures({...ctx,...commands});
 t.after(()=>{
  items.dispose();commands.dispose();Object.assign(globalThis,prior);
  assert.equal(world.children.length,0);
 });
 function tick(dt=.4,active=true){
  commands.begin(dt,active&&!state.scene.activity);items.tick(dt,active);
  return commands.end();
 }
 function aim(site,x,z,y){
  player.copy(point(site,x,z-1.45));
  camera.position.copy(player);camera.position.y=1.63;
  const target=point(site,x,z);target.y=y;camera.lookAt(target);
  return tick();
 }
 function key(code){
  const e=new Event('keydown');e.code=code;window.dispatchEvent(e);
 }
 return {state,world,player,camera,aim,tick,key,controls,
  use:target=>state.emit('interact',target.id),
  sent:id=>list.filter(([type])=>type===id).map(([,event])=>event)};
}

test('alarms require a lifted cover before ringing and emitting one local incident',t=>{
 const {aim,use,tick,sent}=fixture(t);
 for(const [site,x,z] of [['red',-.95,1.4],['dtar',-1.2,1.15],['library',-1.6,1]]){
  const action=aim(site,x,z,1.33);
  assert.equal(action.label,'Lift alarm cover');
  const n=sent(events.alarm).length;
  use(action);assert.equal(sent(events.alarm).length,n);
  const raised=tick();assert.equal(raised.label,'Press fire alarm');
  use(raised);assert.equal(sent(events.alarm).length,n+1);
  assert.equal(sent(events.sfx).at(-1).key,'alarm');
  assert.notEqual(tick()?.id,action.id);
  assert.equal(tick(11).label,'Lift alarm cover');
 }
});

test('occupied stall calls out once, takes only tissues, syncs inventory and retires',t=>{
 const {aim,use,tick,sent,state}=fixture(t);
 state.player.held='tea';
 use(aim('toilet',1.6,.4,1.3));tick();
 assert.equal(state.player.held,'tea');
 assert.equal(sent(events.voice).length,1);
 state.player.held='tissue';
 const pass=tick();assert.match(pass.label,/Pass tissue/);
 use(pass);assert.equal(state.player.held,null);
 assert.equal(sent('phoneSync').length,1);
 assert.equal(sent(events.voice).length,2);
 assert.equal(tick(20),null);
});

test('bench and chair move only the camera, then release on E, tap or exit',t=>{
 const {aim,use,tick,key,state,controls,camera,player}=fixture(t);
 for(const [site,x,z,stop] of [['rimba',-2,1.7,()=>key('KeyE')],['yum',-1.12,4.70,()=>controls.at(-1).onclick()],
  ['library',2.4,-1,()=>tick(.1,false)],['yum',-6.70,4.70,()=>key('Escape')]]){
  const a=aim(site,x,z,.62);assert.match(a.label,/Sit on/);
  const start=camera.position.clone(),feet=player.clone();
  use(a);tick();assert.equal(state.scene.activity,'seat');
  assert.equal(camera.position.y,1.25);assert.deepEqual(player,feet);
  stop();assert.equal(state.scene.activity,null);assert.deepEqual(camera.position,start);
 }
});

test('Red Bricks cat responds to aimed pet and contextual feed, with recovery',t=>{
 const {aim,use,tick,key,sent}=fixture(t);
 const a=aim('red',-1.7,-.2,.27);
 assert.equal(a.label,'Pet Kopi');use(a);
 assert.match(sent('subtitle')[0].text,/Purrr/);
 tick(2);key('KeyY');
 assert.match(sent('subtitle')[1].text,/crunch/);
 assert.equal(tick(5).label,'Pet Kopi');
});
