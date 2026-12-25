import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {handoff} from '../src/overview/handoff.mjs';
import {campusPlan} from '../src/overview/plan.mjs';
import {distanceToLine} from '../src/overview/perimeter.mjs';
import {evening,installEvening,lightAtlas,lightPlan} from '../src/campus-evening.mjs';
import {periodAt} from '../src/overview/weather.mjs';
import {traffic} from '../src/traffic.mjs';

function crossing(available=true){
 const frames=[],entries=[],states=[];
 const transfer=handoff({
  prepare(action,frame){frames.push(frame);},
  enter(action){entries.push(action);return available;},
  change(state){states.push(state);}
 });
 return {transfer,frames,entries,states};
}
test('aerial entry waits for both the camera and the world, including warm re-entry',()=>{
 const {transfer,frames,entries,states}=crossing();
 transfer.start('gate-1');transfer.start('library');
 assert.equal(frames.length,1);
 frames[0]();assert.ok(transfer.busy);
 assert.deepEqual(entries,[]);
 transfer.ready();assert.equal(transfer.busy,false);
 transfer.start('resume');
 assert.deepEqual(entries,['gate-1']);
 frames[1]();frames[1]();
 assert.deepEqual(entries,['gate-1','resume']);
 assert.deepEqual(states,['loading','entered','loading','entered']);
});
test('cancelled destinations cannot be resurrected by delayed loads or callbacks',()=>{
 const {transfer,frames,entries}=crossing();
 transfer.start('dtar');transfer.cancel();transfer.ready();
 const route={start:'library',auto:true};
 transfer.start(route);frames[0]();assert.deepEqual(entries,[]);
 frames[1]();assert.deepEqual(entries,[route]);
 const offline=crossing(false);
 offline.transfer.ready();offline.transfer.start('gate-1');offline.frames[0]();
 assert.equal(offline.states.at(-1),'unavailable');
 offline.transfer.cancel();assert.equal(offline.states.at(-1),'idle');
});
test('night fixtures clear every carriageway, walking line and teaching block in both projections',()=>{
 assert.equal(periodAt(evening.hour),'night');
 for(const walking of [false,true]){
  const plan=campusPlan({walking});
  const {lights,posts}=lightPlan(plan);
  assert.ok(posts.length>100);
  for(const {x,y,z,a} of posts){
   assert.ok([x,y,z,a].every(Number.isFinite));
   for(const [,pts,w,id] of plan.roads)assert.ok(distanceToLine(x,z,pts)>=w*.5+.32,id);
   for(const b of plan.wings){
    const c=Math.cos(b.yaw),s=Math.sin(b.yaw),u=x-b.x,v=z-b.z;
    assert.ok(Math.abs(c*u-s*v)>b.w*.5||Math.abs(s*u+c*v)>b.d*.5,b.name);
   }
   assert.ok(lights.some(([u,h,v])=>Math.hypot(u-x-Math.cos(a)*1.04,h-y-5.48,v-z+Math.sin(a)*1.04)<.001));
  }
  assert.equal(lights.filter(([,y,,size])=>y>30&&size>5).length,12);
 }
});
test('road light falls off with distance and encodes the ground level and colour temperature',()=>{
 const light={x:-320+100.5*.75,z:-216+100.5*.75,r:7.5,y:4,strength:1,cool:.25};
 const data=lightAtlas([light]),k=(100*1024+100)*4;
 assert.deepEqual([...data.slice(k,k+4)],[118,39,158,160]);
 assert.ok(data[k]>data[k+20]&&data[k+20]>0&&data[k+22]===0);
 assert.equal(data[k+40],0);
});
test('street fixtures are batched and night light can be turned off without rebuilding the map',()=>{
 const scene=new T.Scene();
 const street=new T.Mesh(new T.BoxGeometry(),new T.MeshLambertMaterial());
 scene.add(street);
 const plan=campusPlan();
 const lighting=installEvening(T,scene,plan,undefined,{map:true,lite:true});
 lighting.connect(street);
 assert.equal(scene.children.length,3);
 assert.equal(scene.children.filter(o=>o.isLight).length,0);
 const shader={uniforms:{},fragmentShader:T.ShaderLib.lambert.fragmentShader};
 street.material.onBeforeCompile(shader);
 assert.equal(shader.fragmentShader.split('uniform sampler2D uAvenues').length,2);
 const halos=scene.children.find(o=>o.isPoints);
 lighting.update(1,.6);assert.ok(halos.visible);
 assert.equal(shader.uniforms.uWetNight.value,.6);
 lighting.update(0,0);assert.ok(!halos.visible);
 assert.equal(shader.uniforms.uEvening.value,0);
 lighting.dispose();
});
test('moving vehicles carry front and rear light faces on their original instanced bodies',()=>{
 const scene=new T.Scene();
 const animate=traffic(T,scene,campusPlan().roads,()=>0,true,true);
 animate(0,null,true,1);
 assert.ok(scene.children.length>0);
 for(const mesh of scene.children){
  const {position,lamp}=mesh.geometry.attributes;
  assert.equal(position.count,lamp.count);
  assert.ok(lamp.array.includes(1)&&lamp.array.includes(-1));
  for(let i=0;i<lamp.count;i++)if(lamp.getX(i))assert.ok(lamp.getX(i)*position.getZ(i)>1.5);
 }
});

test('shadow and interval deferrals are bounded and never smear a moving reflection',async()=>{
 const {cacheReflection}=await import('../src/frame-budget.mjs');
 const mirror=new T.Mesh(),camera=new T.PerspectiveCamera();
 const state={time:0,light:1,blend:0,defer:true,minInterval:.11};
 let passes=0;
 mirror.onBeforeRender=()=>passes++;
 cacheReflection(T,mirror,()=>state);
 function render(t){state.time=t;mirror.onBeforeRender(null,null,camera);}
 render(0);render(.112);assert.equal(passes,1);
 render(.132);assert.equal(passes,2);
 state.defer=false;render(.232);assert.equal(passes,2);
 render(.251);assert.equal(passes,3);
 state.defer=true;camera.position.x+=.0001;render(.253);
 state.blend=.001;render(.255);
 state.force=true;render(.257);assert.equal(passes,6);
});

test('approach takes the short way across north and resumes above the previous floor',async()=>{
 const {approachFrame,roofStart}=await import('../src/overview/handoff.mjs');
 const origin={a:Math.PI-.08};
 const spot={x:33,z:-21,h:12,arrival:'resume'};
 const next=approachFrame(origin,spot,-Math.PI+.06);
 assert.ok(Math.abs(next.a-origin.a-.14)<1e-6);
 assert.equal(next.height,13.65);
 assert.equal(next.x,spot.x);assert.equal(next.z,spot.z);
 const roof=approachFrame({a:.05},{arrival:'arena-roof',x:0,z:0,h:20.53},roofStart.yaw);
 assert.ok(Math.abs(roof.a-roofStart.yaw)<1e-6&&roof.height>18);
});

test('map lamps spread along the road without widening across the verge',()=>{
 const light={x:-320+100.5*.75,z:-216+100.5*.75,r:7.5,y:4,strength:1,cool:0,dx:1,dz:0};
 const aerial=lightAtlas([light],true),walk=lightAtlas([light]),k=(100*1024+100)*4;
 assert.ok(aerial[k]<walk[k]);
 assert.ok(aerial[k+40]>0);
 assert.equal(aerial[k+40*1024],0);
 assert.equal(walk[k+40],0);
});
