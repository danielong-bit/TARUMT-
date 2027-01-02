import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Vector3} from 'three';
import {makePlaces} from '../src/sandbox/places.mjs';
import {gateCheck} from '../src/sandbox/zones.mjs';
import {incidentCamera} from '../src/sandbox/incidentCamera.mjs';
import {sandboxEvents} from '../src/sandbox/contracts.mjs';
import {createSandbox} from '../src/sandbox/state.mjs';

const sites=makePlaces({at:()=>[{id:'ground',y:0},{id:'library-stair-1',y:.3},
 {id:'library-level-g',y:.85},{id:'library-upper',y:5}]});
test('library fixtures stay on the entrance floor, never on terrain beneath or an upper storey',()=>{
 assert.equal(sites.point('library').y,.85);
 assert.equal(sites.point('arena').y,0);
});

for(const name of ['library','arena','dtar']){
 test(name+' dress check in local coordinates and umbrella cover',()=>{
  assert.equal(gateCheck(name,sites.point(name),'violator'),null);
  const q=sites.point(name,0,1.9);
  assert.equal(gateCheck(name,q,'violator'),'warn');
  assert.equal(gateCheck(name,q,'compliant'),'allow');
  assert.equal(gateCheck(name,q,'violator',true),null);
  assert.equal(gateCheck(name,sites.point(name,0,3),'violator',true),'warn');
  assert.equal(gateCheck(name,sites.point(name,6,3),'violator'),null);
 });
}

test('incidents select a visible student, borrow one shot and always restore first person',async t=>{
 const world=new Group(),body=new Group(),student=new Group(),hidden=new Group(),culled=new Group();
 body.name='Local first person';world.add(body,student,culled);culled.visible=false;culled.add(hidden);
 student.position.set(5,0,0);hidden.position.set(4.6,0,0);
 const actors=[hidden,student].map(root=>({root,role:'student',actor:{root},device:true}));
 const state=createSandbox(),shots=[],posts=[];
 const camera=incidentCamera({state,actors,scene:world,world,player:new Vector3(),
  photo:{async snap(who,model){
   shots.push([who,model.visible,body.visible]);return 'jpeg';
  }},phone:{receive(post){posts.push(post);}}});
 t.after(()=>camera.dispose());
 const data={location:'Red Bricks',position:new Vector3(1,0,1)};
 for(const kind of ['spray','hit','spill','roaches','alarm']){
  state.emit(sandboxEvents[kind],data);
  assert.equal(actors[1].recording,true);
  const before=shots.length;camera.tick(.2,true);assert.equal(shots.length,before);
  camera.tick(.2,true);assert.equal(shots.length,before+1);
  assert.equal(body.visible,true);
  assert.deepEqual(shots.at(-1),[student,true,false]);
  const post=posts.at(-1);
  assert.equal(post.location,data.location);assert.equal(post.kind,kind);
  assert.equal(await post.photo,'jpeg');
  camera.tick(2,true);assert.equal(actors[1].recording,false);
 }
 state.scene.activity='escort';
 state.emit('zone:drag',{...data,subject:{root:new Group()},actor:{root:new Group()}});
 camera.tick(.93,true);assert.equal(shots.length,5);
 camera.tick(.12,true);assert.equal(shots.length,6);
 assert.equal(posts.at(-1).kind,'zone');
 camera.tick(.1,false);assert.equal(actors[1].recording,false);
});
