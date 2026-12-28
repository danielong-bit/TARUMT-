import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
import {pickTalkTarget,visibleToPlayer,playerBumped,makeStudentSocial,makeSocialRig,makeStandRig} from '../src/life-student-social.mjs';
const player={x:0,y:0,z:0},view={x:0,y:0,z:1},front={id:0,x:0,y:0,z:1.95,role:'walk',model:'Mayu',location:'Block C'};
const field=createSupportField(),world={left:-10,right:10,near:-10,far:10};
const clear=createVerticalMover({field,world}).open;
const wall=createVerticalMover({field,world,colliders:[{x:0,z:.95,w:2,d:.12,minY:-.3,maxY:3}]}).open;
test('only visible, facing, same-level nearby students can be spoken to',()=>{
 const rear={...front,id:6,z:-.8},up={...front,id:7,y:2.8},far={...front,id:8,z:2.8};
 assert.equal(pickTalkTarget([rear,up,far,front],player,view,1.62,clear).id,0);
 assert.equal(pickTalkTarget([front],player,view,1.62,wall),null);
 assert.equal(pickTalkTarget([rear,up,far],player,view,1.62,clear),null);
 assert.equal(pickTalkTarget([front],player,{x:0,y:1,z:.02},1.62,clear),null);
 // The seat proxy at the very centre cannot hide a seated student from the aisle.
 const seated={...front,role:'eat'};
 assert(visibleToPlayer(seated,player,1.62,(x,y,z)=>z<front.z-.40));
 assert(!visibleToPlayer(seated,player,1.62,wall));
});
test('a conversation chooses the actual actor and terminates cleanly on exit, occlusion, forbidden mode or range',()=>{
 const s=makeStudentSocial(),tick=(t,a=[front],o={},v=view,open=clear)=>s.tick(t,a,player,v,1.62,open,o);
 tick(1);assert(!s.begin(511));assert(s.begin(0));assert(s.note(0));assert(!s.note(8));
 assert(s.state(0,1.1).nod>0);tick(2,[front],{},{x:1,y:0,z:0});assert.equal(s.active(),0);
 tick(3,[{...front,z:3.5}]);assert.equal(s.active(),null);assert.equal(s.target(),null);
 tick(4);assert(s.begin(0));tick(5,[front],{},view,wall);assert.equal(s.active(),null);
 tick(6);assert(s.begin(0));tick(7,[front],{interactionAllowed:false});assert.equal(s.active(),null);assert.equal(s.target(),null);
 tick(8);assert(s.begin(0));s.end();assert.equal(s.active(),null);
});
test('contact requires real approaching player movement, not proximity, moving away, a sideways near-miss, another floor or a teleport',()=>{
 const a={...front,z:.61},o={dx:0,dz:.23,walking:true};
 assert(playerBumped(a,player,o));assert(!playerBumped(a,player,{...o,walking:false}));assert(!playerBumped(a,player,{...o,dz:0}));
 assert(!playerBumped(a,player,{...o,dz:-.23}));assert(!playerBumped(a,player,{...o,dx:2,dz:2}));
 assert(!playerBumped({...a,x:.95},player,o));assert(!playerBumped({...a,y:1.4},player,o));
});
test('one short reaction per encounter, never in conversation; no stale events on disable',()=>{
 const s=makeStudentSocial(),a={...front,z:.62},o={walking:true,dx:0,dz:.19};
 const at=(t,list=[a],opt=o)=>s.tick(t,list,player,view,1.62,clear,opt);
 at(1);assert.equal(s.count(),1);let e=s.takeReaction();assert.equal(e.type,'bump');assert.equal(e.model,'Mayu');assert(e.text);
 assert.equal(s.takeReaction(),null);for(let i=0;i<80;i++)at(1+i*.1);assert.equal(s.count(),1);
 assert(s.begin(a.id));at(10,[{...a,z:1.9}]);at(11);assert.equal(s.count(),1);
 s.end();at(12,[{...a,z:1.9}]);at(13);assert.equal(s.count(),2);assert(s.state(0,13.1).flinch>0);
 at(14,[],{interactionAllowed:false});assert.equal(s.takeReaction(),null);
});
test('social bone movement and stride-to-stance overlay restore the original gait even after pool reuse',()=>{
 const pivot=new T.Group(),head=new T.Bone(),spine=new T.Bone(),leg=new T.Bone();
 head.name='head neck lower';spine.name='spine upper';leg.name='leg left knee';pivot.add(spine,leg);spine.add(head);
 const q1=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.84),q2=q1.clone().invert();
 const clip=new T.AnimationClip('Walk',1,[new T.QuaternionKeyframeTrack(leg.name+'.quaternion',[0,.5,1],[...q1.toArray(),...q2.toArray(),...q1.toArray()])]);
 const stance=makeStandRig(T,{pivot},clip),gaze=makeSocialRig(T,pivot);leg.quaternion.copy(q1);
 for(let i=0;i<7;i++){
  stance.apply(1);assert(leg.quaternion.angleTo(q1)>.4);
  gaze.apply(.64,.3,.25);assert(head.quaternion.angleTo(new T.Quaternion())>.2);
  gaze.restore();stance.restore();assert(head.quaternion.angleTo(new T.Quaternion())<1e-6);assert(leg.quaternion.angleTo(q1)<1e-6);
 }
});

test('Yum Yum dining proxy blocks movement but not an eye ray above the measured furniture; walls still block',()=>{
 const furniture={x:0,z:1.6,w:2.45,d:1.606,sightMaxY:.86};
 const a={...front,role:'eat',z:1.95};
 const mover=createVerticalMover({field,world,colliders:[furniture]});
 assert(!mover.open(0,0,1.6,1.76));
 assert(!mover.openSight(0,.6,1.6,.055));
 assert(visibleToPlayer(a,player,1.62,mover.openSight));
 const obstructed=createVerticalMover({field,world,colliders:[furniture,{x:0,z:.65,w:2,d:.10}]});
 assert(!visibleToPlayer(a,player,1.62,obstructed.openSight));
});

test('a passing student briefly acknowledges eye contact once, without a bump or conversation',()=>{
 const a={...front,heading:Math.PI-.55};
 const s=makeStudentSocial(),tick=(t,actors=[a])=>s.tick(t,actors,player,view,1.62,clear);
 tick(1);
 assert.equal(s.state(a.id,1).greeting,0);
 assert.ok(s.state(a.id,1.46).glance>.5);
 assert.ok(s.state(a.id,1.46).greeting>.8);
 assert.equal(s.active(),null);assert.equal(s.count(),0);
 tick(3);assert.equal(s.state(a.id,3.46).greeting,0);
 tick(4,[]);tick(5);assert.ok(s.state(a.id,5.46).greeting>0);
 assert.ok(s.begin(a.id));assert.equal(s.state(a.id,5.46).greeting,0);
});
test('no ambient greeting for reduced motion, walls, backs or students occupied with a book',()=>{
 const a={...front,heading:Math.PI};
 for(const [actor,open,reduce] of [[a,clear,true],[a,wall,false],[{...a,heading:0},clear,false],[{...a,role:'read'},clear,false]]){
  const s=makeStudentSocial(reduce);
  s.tick(1,[actor],player,view,1.62,open);
  assert.equal(s.state(a.id,1.46).greeting,0);
 }
});
