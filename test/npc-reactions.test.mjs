import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera,Scene,Vector3} from 'three';
import {createSandbox} from '../src/sandbox/state.mjs';
import {CharacterAdapter} from '../src/sandbox/characterAdapter.mjs';
import {crowdCapture} from '../src/sandbox/crowdCapture.mjs';
import {witnessFlash} from '../src/sandbox/witnessFlash.mjs';
import {glance} from '../src/life-student-social.mjs';

test('glances respect walls and return to neutral without changing the route',()=>{
 const slot={},from=new Vector3(),p=new Vector3(2,0,3);
 const tick=open=>glance(slot,1,1/60,from,p,1.62,()=>open,0,true);
 assert.equal(tick(false),0);
 for(let i=0;i<35;i++)tick(true);
 assert.ok(slot.gaze>.35&&slot.gaze<.65);
 for(let i=0;i<145;i++)tick(true);
 assert.equal(slot.gaze,0);
 p.z=-3;
 for(let i=0;i<75;i++)assert.equal(tick(true),0);
 assert.equal(from.length(),0);
});

test('one short depth-tested flash follows the chosen phone, never fires with reduced motion',()=>{
 const actors=[0,1].map(()=>({actor:{root:new Group()},device:new Group()}));
 const scene={walking:true};
 const fx=witnessFlash(actors,scene),[a,b]=actors;
 fx.fire(b.actor.root);
 assert.equal(a.device.children.length,0);
 const light=b.device.children[0];
 assert.ok(light.material.depthTest&&!light.material.depthWrite);
 fx.tick(.05);fx.tick(.08);assert.ok(light.material.opacity<1);
 fx.tick(.18);assert.equal(light.parent,null);
 scene.reduceMotion=true;fx.fire(b.actor.root);assert.equal(light.parent,null);
 fx.dispose();
});

test('portrait waits for eye contact, respects obstruction and saves only one local photo',async t=>{
 const state=createSandbox(),world=new Group(),scene=new Scene(),camera=new PerspectiveCamera();
 scene.add(world);camera.position.set(0,1.6,0);camera.updateMatrixWorld();state.scene.walking=true;
 const actor=new CharacterAdapter({role:'student'});
 actor.root.position.set(0,0,-5);world.add(actor.root);
 let shots=0,posts=0,photos=0,open=false;
 const photo={async snap(who,subject,focus,kind){
  assert.equal(who,actor.root);assert.equal(kind,'portrait');assert.ok(subject.visible);
  shots++;return 'data:image/jpeg;base64,AAAA';
 }};
 const report=crowdCapture({state,world,scene,students:[{i:0,actor}],photo,
  mover:{openSight:()=>open},phone:{receive(){posts++;}}});
 t.after(()=>{report.dispose();actor.dispose();});
 state.on('witnessPhoto',p=>{if(p.portrait)photos++;});
 function run(n,free=true){for(let i=0;i<n;i++){report.step(1/60,camera,free);report.capture(camera);}}
 run(90);assert.equal(report.recorder,undefined);
 open=true;camera.aspect=.48;camera.updateProjectionMatrix();
 actor.root.position.x=2;run(90);assert.equal(report.recorder,undefined);
 actor.root.position.x=0;state.player.speed=4;run(110);assert.equal(shots,0);
 state.player.speed=0;run(50);assert.equal(actor.animation.name,'Record');
 run(200);await new Promise(resolve=>setImmediate(resolve));
 assert.equal(shots,1);assert.equal(photos,1);assert.equal(posts,0);
 assert.equal(report.recorder,null);
});
