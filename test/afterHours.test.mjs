import assert from 'node:assert/strict';
import test from 'node:test';
import {BoxGeometry, Group, Mesh, MeshStandardMaterial, PerspectiveCamera, Scene, Vector3} from 'three';
import {createSandbox} from '../src/sandbox/state.mjs';
import {makePlaces} from '../src/sandbox/places.mjs';
import {createTorch,installAtmosphere} from '../src/sandbox/atmosphere.mjs';
import {reflectEye} from '../src/sandbox/toiletMirror.mjs';
import {phoneAnomalyEvents as phone,sandboxEvents as events} from '../src/sandbox/contracts.mjs';
import {nightSignal,brokenRule} from '../src/sandbox/afterHours.mjs';
import {lightCells} from '../src/sandbox/nightPatrol.mjs';
import {coversRain,rainCount,wetRoads} from '../src/sandbox/rain.mjs';

test('rain quality, shielding and reversible surface response',()=>{
 assert.ok(rainCount('high')>rainCount('auto'));
 assert.ok(rainCount('low')>rainCount('high',true));
 assert.ok(coversRain({held:'umbrella',showing:true}));
 assert.ok(!coversRain({held:'tea',showing:true}));
 const m=new MeshStandardMaterial({roughness:.91,metalness:.03});m.name='asphalt';
 const scene=new Scene();scene.add(new Mesh(new BoxGeometry(),m));
 const reset=wetRoads(scene);assert.ok(m.roughness<.3);reset();
 assert.deepEqual([m.roughness,m.metalness],[.91,.03]);
});

test('reflect eye follows the player off-axis, with near plane at mirror and a 5 m cutoff',()=>{
 const view=new PerspectiveCamera(),mirror=new Group();
 assert.equal(reflectEye(view,mirror,new Vector3(0,0,5.01)),false);
 assert.equal(reflectEye(view,mirror,new Vector3(0,0,-1)),false);
 assert.ok(reflectEye(view,mirror,new Vector3(.65,.3,2)));
 assert.deepEqual(view.position.toArray(),[.65,.3,-2]);
 assert.ok(view.near>2);
 const point=new Vector3(.56,.7,0).project(view);
 assert.ok(Math.abs(point.x+1)<.01&&Math.abs(point.y-1)<.01);
});

test('night rules obey kids mode, actor priority, completion and alternating lights',()=>{
 const danger={phase:'PATROL',dark:true};
 assert.ok(brokenRule(danger));
 for(const condition of [{kids:true},{phase:'CHASE'},{done:5}])assert.equal(brokenRule({...danger,...condition}),'');
 assert.deepEqual([0,2,4,6,8,10].map(lightCells),[3,2,1,1,2,3]);
 assert.match(nightSignal(80,false),/78/);assert.doesNotMatch(nightSignal(80,true),/behind/);
});

test('walking modes emit phone effects, sign all checks, gate the mirror and clean up',t=>{
 const ctx2=new Proxy({measureText:()=>({width:235})},{get:(o,k)=>o[k]??(()=>{})});
 globalThis.document={createElement:()=>({getContext:()=>ctx2})};
 t.after(()=>{delete globalThis.document;});
 const scene=new Scene(),world=new Group(),camera=new PerspectiveCamera(),state=createSandbox();
 const field={at:()=>[{id:'ground',y:0}]},places=makePlaces(field);
 const player=places.point('gate'),actors=new Set(),offered=new Map(),alerts=[];
 scene.add(world);let frames=0;
 for(const name of Object.values(phone))state.on(name,value=>alerts.push([name,value]));
 const ctx={scene,world,state,actors,player,camera,field,...places,torch:createTorch(scene),
  offer:(id,label,pos,fn)=>{if(player.distanceTo(pos)<5)offered.set(id,fn);},
  action(){},mover:{place:()=>false},mirrorFrame:()=>{frames++;return true;}};
 const fx=installAtmosphere(ctx);
 t.after(()=>fx.dispose());
 function tick(t=1){camera.position.copy(player);camera.position.y+=1.62;offered.clear();fx.tick(t,true);}
 state.emit(events.festival,true);tick();
 assert.ok(world.getObjectByName('Festival · lantern avenues').visible);
 state.scene.machine='rain';tick();
 assert.ok(world.getObjectByName('KL · monsoon streaks').visible);
 state.scene.machine='night';tick(4);
 assert.ok(alerts.some(([name])=>name===phone.island));
 state.emit(phone.flashlight,true);
 for(const key of ['library','rimba','dtar','h','pool']){
  player.copy(places.point(key));tick();assert.equal(offered.size,1);offered.values().next().value();
 }
 assert.equal(alerts.at(-1)[0],phone.ghost);
 assert.equal(alerts.at(-1)[1],false);
 player.copy(places.point('toilet'));state.scene.machine='auto';camera.rotation.y=Math.PI;
 state.scene.quality='low';tick();assert.equal(frames,0);
 state.scene.quality='auto';tick();assert.equal(frames,1);
 player.z-=7;tick();assert.equal(frames,1);
});
