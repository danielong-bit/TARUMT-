import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {letter} from '../src/time-letter.mjs';
import {guideArrivals,createGuideTravel} from '../src/guide-travel.mjs';
import {createVerticalMover,createSupportField} from '../src/vertical-motion.mjs';
import {campusGroundHeight as ground,campusProfile as grade,worldV7} from '../src/campus-height.mjs';
import {installRimba} from '../src/campus-packs/rimba.mjs';

test('the letter is reachable from the same support-checked garden arrival in both eras',()=>{
 const arrival=guideArrivals({gate:[0,0],gateYaw:0,melati:[0,0]}).find(n=>n.key===letter.visit);
 assert.equal(arrival.site,letter.place);
 for(const lite of [true,false]){
  const scene=new T.Group(),present=new T.Group(),after=new T.Group(),surfaces=[],colliders=[];
  installRimba(T,{scene,present,after,lite,highRelief:true,
   support:s=>surfaces.push({...s,y:s.y+grade(s.x,s.z)}),
   block(x,z,w,d,yaw=0,range={}){
    const b={x,z,w,d,yaw,...range};
    for(const key of ['minY','maxY'])if(b[key]!=null)b[key]+=grade(x,z);
    colliders.push(b);
   }});
  // Switching eras changes visibility while the same walk field remains live.
  const mover=createVerticalMover({world:worldV7,colliders,field:createSupportField({ground,surfaces})});
  const player={};
  const travel=createGuideTravel({mover,player,nodes:[arrival],readView:()=>arrival});
  for(const future of [false,true]){
   present.visible=!future;after.visible=future;
   assert.ok(travel.ready(letter.visit));
   assert.ok(mover.place(player,{x:arrival.x,z:arrival.z,id:arrival.supportId}));
   assert.ok(travel.jump(letter.visit));
   assert.ok(letter.near(player));
   assert.ok(!letter.near({...player,x:player.x+3.1}));
   assert.ok(!letter.near({...player,supportId:'rimba-gallery'}));
  }
 }
});

test('each keepsake has its own ending and invalid saved choices reveal nothing',()=>{
 assert.deepEqual(letter.choices,['A spare bus ticket','A Yum Yum receipt','A pressed leaf']);
 const endings=letter.choices.map((_,index)=>letter.read(index));
 assert.equal(new Set(endings).size,3);
 assert.match(endings[0],/shuttles/);
 assert.match(endings[1],/lunch/);
 assert.match(endings[2],/leaf/);
 for(const index of [-1,null,undefined,'0',1.5,3])assert.equal(letter.read(index),'');
});
