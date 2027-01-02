import test from 'node:test';
import assert from 'node:assert/strict';
import {Scene,PerspectiveCamera} from 'three';
import {createSandbox} from '../src/sandbox/state.mjs';
import {firstPerson} from '../src/sandbox/body.mjs';
import {installDelivery} from '../src/sandbox/delivery.mjs';
import {checkout,deliveryView,products} from '../src/sandbox/deliveryMenu.mjs';
import {changeKit} from '../src/sandbox/kit.mjs';

function setup(t){
 const ctx=new Proxy({},{get:()=>()=>{}});
 const el=()=>({getContext:()=>ctx,remove(){},append(){}});
 globalThis.document={querySelector:el,createElement:el};globalThis.Image=class{};
 const state=createSandbox(),scene=new Scene(),cam=new PerspectiveCamera(70,.55,.01,100);
 const rig=firstPerson(scene,state,false,'');
 const delivery=installDelivery(state,scene,cam);
 state.scene.walking=true;
 const click=dataset=>delivery.click({dataset});
 const advance=(seconds)=>{
  for(let i=0;i<Math.ceil(seconds*60);i++){
   delivery.tick(1/60);rig.update(1/60,cam,1.68,0,0,true);
  }
 };
 t.after(()=>{delivery.dispose();rig.dispose();delete globalThis.document;delete globalThis.Image;});
 return {state,p:state.player,scene,cam,rig,delivery,click,advance};
}
test('catalog, drop, reply, rating and exact reorder have one live parcel',t=>{
 const {state,p,scene,delivery,click,advance}=setup(t);
 const messages=[];
 state.on('mobileMessage',m=>messages.push(m));
 assert.equal(delivery.view().match(/data-product=/g).length,5);
 click({sugar:'Kaw'});p.tea.remaining=0;p.borrowed=true;
 click({order:'tea'});click({order:'pants'});advance(2);
 assert.equal(scene.children.length,2);assert.equal(p.held,null);
 state.scene.walking=false;advance(2);assert.equal(scene.children[1].visible,false);
 state.scene.walking=true;advance(2);
 assert.equal(scene.children.length,1);assert.equal(p.held,'tea');assert.equal(p.tea.sugar,'Kaw');
 assert.equal(p.tea.remaining,3);assert.equal(p.borrowed,true);
 assert.match(delivery.view(),/Same as usual/);click({reply:'0'});click({rating:'5'});
 assert.match(delivery.view(),/5 stars/);assert.ok(messages.some(m=>m.text==='Thanks Auntie!'));
 click({sugar:'Biasa'});click({reorder:''});advance(4);
 assert.equal(p.tea.sugar,'Kaw');assert.match(delivery.view(),/#430/);
});
test('ordering and rating through chat keep the phone open, then ease the prop into view',t=>{
 const {state,rig,click,delivery,p,advance}=setup(t);
 let closes=0;state.on('phoneClose',()=>closes++);
 state.scene.phone=true;click({order:'tea'});advance(4);
 assert.equal(closes,0);assert.equal(p.held,'tea');
 assert.equal(rig.sockets.left.parent.visible,false);
 state.emit('delivery:rate','4');
 assert.match(delivery.view(),/4 stars/);
 state.scene.phone=false;advance(.05);
 const wrist=rig.sockets.left.parent;
 assert.ok(wrist.visible);
 const halfway=wrist.position.clone();advance(.4);
 assert.ok(wrist.position.distanceTo(halfway)>.1);
 state.scene.phone=true;advance(.04);assert.ok(wrist.visible);
 advance(.4);assert.equal(wrist.visible,false);
});
test('borrowed pants protect immediately, preserve borrowed phone, selipar are wearable',t=>{
 const {state,p,cam,click,advance}=setup(t);
 cam.rotation.x=1;p.borrowed=true;click({order:'pants'});
 state.scene.phase='CHASE';advance(5);assert.equal(p.outfit,'violator');
 state.scene.phase='PATROL';advance(2.75);
 assert.equal(p.held,'pants');assert.equal(p.outfit,'compliant');assert.equal(p.borrowed,true);
 advance(.55);assert.equal(p.held,null);p.borrowed=false;
 click({order:'selipar'});advance(3);assert.equal(p.held,'selipar');
 changeKit(p,'show');assert.equal(p.outfit,'violator');assert.equal(p.held,null);
});
test('umbrella folds, reuses socket and stows without removing ID',t=>{
 const {p,click,advance,rig}=setup(t);
 p.outfit='compliant';click({order:'umbrella'});advance(4);
 assert.equal(p.held,'umbrella');const prop=rig.sockets.left.children.at(-1);
 assert.ok(prop.visible);changeKit(p,'show');advance(.3);
 assert.ok(prop.children[1].visible);changeKit(p,'away');advance(.5);
 assert.equal(prop.visible,false);assert.equal(p.outfit,'compliant');
 click({reorder:''});advance(4);assert.equal(rig.sockets.left.children.at(-1),prop);
 assert.equal(prop.children[1].visible,false);
});
test('product previews have their own checkout, tea options and no premature order',()=>{
 const html=deliveryView(null);
 assert.doesNotMatch(html,/data-order=|data-reorder/);
 assert.equal(html.match(/class="yy-art"/g).length,5);
 for(const key of Object.keys(products)){
  const view=checkout(key,'Kaw');
  assert.ok(view.includes('data-order="'+key+'"'));
  assert.match(view,/<s>RM .*<\/s><b>RM 0<\/b>/);
  if(key==='tea')assert.match(view,/data-sugar="Kaw" aria-pressed="true"/);
  else assert.doesNotMatch(view,/data-sugar/);
 }
});
test('in-flight items cannot be reordered through the menu',()=>{
 const order={id:429,item:'tea',sugar:'Kurang Manis',delivered:false,line:'On the way'};
 const menu=deliveryView(order);
 assert.equal(menu.match(/disabled/g).length,5);
 assert.doesNotMatch(menu,/data-reorder/);
 assert.match(deliveryView({...order,delivered:true}),/Ikat Tepi Teh Ice · Kurang Manis/);
});

test('a tissue order moves from the overhead parcel to the hand and supports reorder',t=>{
 const {p,scene,rig,click,advance,state}=setup(t);
 const messages=[];state.on('mobileMessage',m=>messages.push(m.text));
 click({order:'tissue'});advance(2);
 assert.equal(scene.children.length,2);
 advance(2);
 assert.equal(scene.children.length,1);
 assert.equal(p.held,'tissue');
 const pack=rig.sockets.left.children.at(-1);
 assert.ok(pack.visible);
 assert.ok(messages.some(text=>text.includes("Tissue Pack delivered")));
 changeKit(p,'away');advance(.5);
 assert.equal(pack.visible,false);
 click({reorder:''});advance(4);
 assert.equal(p.held,'tissue');
 assert.equal(rig.sockets.left.children.at(-1),pack);
});
