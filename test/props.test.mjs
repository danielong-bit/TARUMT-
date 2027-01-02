import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera,Vector3} from 'three';
import {createSandbox} from '../src/sandbox/state.mjs';
import {installProps} from '../src/sandbox/props.mjs';
import {kitModel} from '../src/sandbox/kitModel.mjs';
import {changeKit} from '../src/sandbox/kit.mjs';
import {sandboxEvents} from '../src/sandbox/contracts.mjs';

function fixture(t){
 const state=createSandbox(),actors=new Set(),camera=new PerspectiveCamera(),world=new Group();
 const player=new Vector3(0,0,0),actions=new Map(),offers=new Map(),events=[];
 const p=state.player;
 state.scene.walking=true;
 camera.position.set(0,1.28,0);
 const mover={openSight:()=>true};
 const bins=new Set();
 const api=installProps({world,state,camera,actors,player,mover,bins,
  point:()=>new Vector3(0,0,-2),ground:()=>0,location:()=> 'Gate 1',
  action:(name,label,key,fn)=>actions.set(name,fn),
  offer:(name,label,point,fn)=>offers.set(name,fn)
 });
 for(const type of Object.values(sandboxEvents))state.on(type,data=>events.push([type,data]));
 function add(role,d){
  const root=new Group(),hits=[];
  root.position.z=-d;world.add(root);
  const record={root,role,actor:{},react:kind=>hits.push(kind),hits};
  actors.add(record);return record;
 }
 function frames(n=1){
  for(let i=0;i<n;i++){
   actions.clear();offers.clear();api.tick(1/60,true);
  }
 }
 function equip(item){
  changeKit(p,'away');p.held=item;state.emit('kit',item);frames();
 }
 t.after(()=>api.dispose());
 return {state,p,actors,actions,offers,player,mover,world,add,events,frames,equip,bins,camera};
}

test('a normal bin catches a thrown selipar, with no game or scoring prompt',t=>{
 const {bins,camera,equip,world,offers,frames,p,mover}=fixture(t);
 const bin=new Group();bin.position.z=-4;world.add(bin);bins.add(bin);
 camera.lookAt(0,.86,-4);equip('selipar');
 bin.visible=false;frames();assert.ok(!offers.has('prop-hit-selipar'));
 bin.visible=true;mover.openSight=()=>false;frames();assert.ok(!offers.has('prop-hit-selipar'));
 mover.openSight=()=>true;frames();offers.get('prop-hit-selipar')();frames(50);
 assert.equal(p.slippers,1);
 assert.ok(world.children[0].children.some(m=>m.visible&&m.position.z===-4&&Math.abs(m.position.y-.71)<.001));
 offers.get('pickup-shoe-0')();assert.equal(p.slippers,2);
});

test('tea spray checks walls, consumes one sip and stains only its target',t=>{
 const {p,actions,offers,add,mover,events,frames,equip}=fixture(t);
 const actor=add('guard',2.1),back=add('student',3.6);
 mover.openSight=()=>false;equip('tea');
 assert.equal(offers.has('prop-hit-tea'),false);
 mover.openSight=()=>true;frames();
 offers.get('prop-hit-tea')();actions.get('use-item')();
 assert.deepEqual(actor.hits,['spray']);assert.deepEqual(back.hits,[]);
 assert.equal(p.tea.remaining,2);
 assert.equal(events.filter(([key])=>key===sandboxEvents.spray).length,1);
});

test('sticky spill triggers a stumble, fades footprints, attracts a bug then releases the cleaner',t=>{
 const {world,p,actions,offers,events,add,frames,equip}=fixture(t);
 const student=add('student',1.56),cleaner=add('cleaner',4);
 equip('tea');actions.get('drop-tea')();frames(20);
 assert.equal(p.held,null);assert.equal(p.tea.remaining,0);
 assert.deepEqual(student.hits,['slip']);
 for(let i=0;i<4;i++){student.root.position.z-=.42;frames(8);}
 const footprints=world.children[0].children.find(m=>m.isInstancedMesh&&m.instanceMatrix.count===48);
 assert.equal(footprints.count,4);
 frames(136);
 assert.equal(events.filter(([key])=>key===sandboxEvents.roaches).length,1);
 const key=[...offers.keys()].find(k=>k.startsWith('stomp-'));
 offers.get(key)();frames();assert.equal(offers.has(key),false);
 frames(160);assert.ok(cleaner.cleanGoal);
 cleaner.root.position.copy(cleaner.cleanGoal);frames(134);
 assert.equal(cleaner.cleanGoal,null);assert.deepEqual(cleaner.hits,['mop']);
 assert.equal(footprints.count,0);
 assert.ok(events.some(([key,d])=>key===sandboxEvents.voice&&d.key==='mop'));
});

test('two bounded throwable slippers can be retrieved after impact',t=>{
 const {p,actions,add,offers,frames,equip}=fixture(t);
 const actor=add('student',2);
 equip('selipar');assert.equal(p.slippers,2);
 actions.get('use-item')();frames(2);assert.equal(p.slippers,1);
 assert.equal(changeKit(p,'show'),false);
 actions.get('use-item')();frames(60);
 assert.deepEqual(actor.hits,['slap','slap']);
 assert.equal(p.slippers,0);assert.equal(p.held,null);
 offers.get('pickup-shoe-0')();offers.get('pickup-shoe-1')();
 assert.equal(p.held,'selipar');assert.equal(p.slippers,2);
 assert.equal(changeKit(p,'show'),true);assert.equal(p.outfit,'violator');
});

test('extinguisher reaches a bystander, umbrella opens progressively and tissue has its own visual',t=>{
 const {offers,p,actions,add,frames,equip}=fixture(t);
 const actor=add('student',2.1);
 frames();offers.get('take-foam')();frames();actions.get('use-item')();frames();
 assert.deepEqual(actor.hits,['smoke']);
 equip('umbrella');changeKit(p,'show');frames();
 assert.equal(p.umbrellaOpen,true);
 changeKit(p,'away');frames();assert.equal(p.umbrellaOpen,false);
 const model=kitModel(),canopy=model.parcel('umbrella');
 canopy.open(true,.03);assert.ok(canopy.children[1].scale.x<1);
 canopy.open(true,.3);assert.equal(canopy.children[1].scale.x,1);
 assert.ok(model.parcel('tissue').children[0].geometry.attributes.position.count>0);
});
