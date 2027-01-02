import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera,Vector3} from 'three';
import {crowd,impact,bumpWindow} from '../src/sandbox/crowd.mjs';
import {atGate} from '../src/sandbox/checkpoint.mjs';
import {lostPhones} from '../src/sandbox/lostPhones.mjs';
import {createSandbox} from '../src/sandbox/state.mjs';
import {studentScreen} from '../src/sandbox/studentScreen.mjs';

test('only sprint impacts count, separating and cooling down rearms the same NPC',()=>{
 const n={hits:0,cool:0};
 assert.equal(impact(n,.5,false),null);
 assert.match(impact(n,.5,true),/watch out/);
 assert.equal(impact(n,.6,true),null);
 impact(n,2,true);
 assert.equal(impact(n,.5,true),null);
 n.cool=0;
 assert.match(impact(n,.6,true),/blind/);
 n.cool=0;
 assert.equal(impact(n,.6,true),null);
 impact(n,1,false);
 assert.match(impact(n,.5,true),/purpose/);
});

test('Confessions needs three distinct students inside seven seconds and resets',()=>{
 const bump=bumpWindow();
 for(const [id,t] of [['a',0],['a',1],['b',2],['c',8.5]])assert.equal(bump(id,t),false);
 assert.equal(bump('a',8.6),true);
 assert.equal(bump('b',9),false);
});

function canvas(){
 const labels=[];
 const ctx={fillRect(){},fillText(text){labels.push(text);},clearRect(){labels.length=0;},
  save(){},beginPath(){},roundRect(){},clip(){},fill(){},restore(){}};
 return {labels,getContext:()=>ctx};
}

test('each student app repaints its own content, retaining progress when campus time changes',()=>{
 for(const [type,before,after] of [[0,'Today’s attendance','Class check-in'],[1,'Self pick-up','1 × Teh ais'],
  [2,(1250).toLocaleString('en-US'),(1400).toLocaleString('en-US')]]){
  const surface=canvas(),app=studentScreen(surface,type,'Mei',0);
  app.draw(8.05);
  assert.ok(surface.labels.includes('08:03')&&surface.labels.includes(before));
  app.press();
  assert.ok(surface.labels.includes(after)&&!surface.labels.includes(before));
  app.draw(18.75);
  assert.ok(surface.labels.includes('18:45')&&surface.labels.includes(after));
 }
});

test('even far Gate 1 walkers, scrolling students and cleaner move on every simulation tick',t=>{
 globalThis.document={createElement:canvas};
 t.after(()=>{delete globalThis.document;});
 const state=createSandbox(),world=new Group(),camera=new PerspectiveCamera(),roots=[];
 Object.assign(state.player,atGate(0,32));
 const place=(root,u,v)=>{
  const p=atGate(u,v);root.position.set(p.x,.089,p.z);
  roots.push(root);world.add(root);return new Group();
 };
 const mover={move(p,dx,dz){p.x+=dx;p.z+=dz;},openSight:()=>true};
 const actors=crowd({students:[],state,place,mover,world,field:{at:()=>[]},audio:{speak(){},buzz(){}},incident(){}});
 t.after(()=>actors.dispose());
 const walkers=actors.people.map(n=>n.root),prev=walkers.map(o=>o.position.clone());
 for(let i=0;i<36;i++){
  actors.tick(1/60,camera,false,null);
  walkers.forEach((o,k)=>{
   const delta=prev[k].distanceTo(o.position);
   assert.ok(delta>.005&&delta<.025,'unexpected step '+delta);
   prev[k].copy(o.position);
  });
 }
 const owners=actors.people.filter(n=>n.item);
 assert.equal(owners.length,4);
 assert.equal(new Set(owners.map(n=>n.item.group)).size,4);
 for(const n of owners){
  Object.assign(state.player,{x:n.pos.x+.4,y:n.pos.y,z:n.pos.z,speed:4.8});
  actors.tick(1/60,camera,false,null);
  assert.equal(n.item.mode,'FALL',n.name);
 }
 state.player.speed=0;
 for(let i=0;i<36;i++)actors.tick(1/60,camera,false,null);
 assert.ok(owners.every(n=>n.item.mode==='GROUND'));
});

function fixture(t){
 globalThis.document={createElement:canvas};
 t.after(()=>{delete globalThis.document;});
 const state=createSandbox(),world=new Group(),hand=new Group(),cam=new PerspectiveCamera();
 const actor=()=>({sockets:{right:new Group()},play(){}});
 const owner={name:'Mei',pos:new Vector3(0,.09,-.55),job:'scroll',actor:actor()};
 const cleaner={pos:new Vector3(4,0,1),actor:actor()};
 const posts=[],lines=[],bins=[];
 const api=lostPhones({state,people:[owner],world,cleaner,
  place(bin){world.add(bin);bin.position.set(-1,0,-1.45);bins.push(bin);},
  field:{at:()=>[{id:'ground',y:0}]},incident:k=>posts.push(k),audio:{buzz(){}},
  say:(_,line)=>lines.push(line)});
 t.after(()=>api.dispose());
 const tick=dt=>api.tick(dt,cam,true);
 const aim=pos=>{cam.lookAt(pos);tick(.016);};
 cam.position.y=1.65;
 api.bindHand(hand);
 const item=owner.item;
 api.drop(owner,cam);tick(.6);
 assert.equal(item.mode,'GROUND');
 assert.ok(item.ring.visible);
 aim(item.to);
 assert.equal(api.target.id,'pickup');
 return {api,owner,cleaner,lines,state,hand,item,posts,aim,tick,bins};
}

test('inspection uses the held mesh texture and clears the device on leaving Gate 1',t=>{
 const {api,state,item}=fixture(t);
 const screen=item.group.children.find(o=>o.material.map).material.map.image;
 let found;
 state.on('foundDevice',value=>{found=value;});
 state.emit('interact','pickup');
 assert.equal(found,item);
 assert.equal(found.app.canvas,screen);
 const original=screen.labels.slice();
 found.app.press();
 assert.notDeepEqual(screen.labels,original);
 api.leave();
 assert.equal(found,null);
});

test('same lit prop transfers to player and back, or arcs into bin with one post',t=>{
 const {api,owner,state,hand,item,posts,aim,tick,bins}=fixture(t);
 const changes=[];
 state.on('foundDevice',device=>changes.push(device?.owner.name??null));
 state.emit('interact','pickup');
 assert.equal(owner.mode,'FOLLOW_BEGGING');
 assert.equal(item.group.parent,hand);
 aim(new Vector3(0,1.27,-.55));
 assert.equal(api.target.id,'return');
 state.emit('interact','return');
 assert.equal(item.group.parent,owner.actor.sockets.right);
 assert.equal(state.player.borrowed,false);
 const cam=new PerspectiveCamera();
 api.drop(owner,cam);tick(.6);aim(item.to);state.emit('interact','pickup');
 aim(bins[0].position);
 assert.equal(api.target.id,'toss');
 state.emit('interact','toss');tick(.42);tick(.43);
 assert.equal(state.player.borrowed,false);
 assert.equal(owner.mode,'BIN');
 assert.ok(item.group.position.distanceTo(bins[0].position)<.9);
 assert.deepEqual(posts,['bin']);
 assert.deepEqual(changes,['Mei',null,'Mei',null]);
 tick(10);assert.equal(owner.mode,'PATROL');
});

test('cleaner waits for space, collects, then resumes patrol',t=>{
 const {item,state,cleaner,lines,tick}=fixture(t);
 state.player.z=-1;tick(11);
 assert.notEqual(cleaner.mode,'FETCH');
 state.player.z=3;tick(.1);
 assert.equal(cleaner.mode,'FETCH');
 cleaner.pos.copy(item.to);tick(.1);tick(.6);
 assert.equal(item.group.parent,cleaner.actor.sockets.right);
 assert.ok(lines.some(line=>line.includes('Aiya')));
 tick(3);assert.equal(cleaner.mode,'PATROL');
 assert.equal(item.mode,'OWNED');
});

test('leaving Gate 1 clears the borrowed item and focused action',t=>{
 const {api,state,item}=fixture(t);
 state.emit('interact','pickup');api.leave();
 assert.equal(state.player.borrowed,false);
 assert.equal(item.mode,'OWNED');
 assert.equal(api.target,undefined);
});
