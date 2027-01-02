import test from 'node:test';
import assert from 'node:assert/strict';
import {session,advance,order,shoot,stompState,bullseye,wave} from '../src/sandbox/gamesRules.mjs';
import {stands,buildStand} from '../src/sandbox/gamesStage.mjs';
import {Group,PerspectiveCamera} from 'three';
import {makePlaces} from '../src/sandbox/places.mjs';
test('all five rounds enforce dodge, slide recovery and the stop signal',()=>{
 const s=session('stomp');shoot(s,0);
 for(let i=0;i<6;i++)shoot(s,i);
 assert.equal(s.round,2);shoot(s,s.tile);assert.equal(s.round,2);
 shoot(s,'duck');for(let i=0;i<60;i++)advance(s,1/60);
 for(let i=0;i<4;i++)shoot(s,s.tile);
 assert.equal(s.round,3);
 for(let i=0;i<5;i++){shoot(s,s.tile);advance(s,.6);}
 assert.equal(s.round,4);
 const red={...s};advance(red,1.45);assert.ok(stompState(red).red);
 shoot(red,red.tile);assert.match(red.result,/red/);
 for(let i=0;i<5;i++)shoot(s,s.tile);
 assert.equal(s.score,21);assert.ok(s.result);
 const fly=session('stomp');fly.round=2;
 for(let i=0;i<80;i++)advance(fly,1/60);
 assert.match(fly.result,/Duck/);
});
test('five consecutive basket timings, a miss and perfect dance',()=>{
 const s=session('bin');
 for(let i=0;i<5;i++){
  advance(s,Math.acos(1-2*bullseye(s))/(2.65+i*.26));shoot(s,'throw');advance(s,.87);
 }
 assert.equal(s.best,5);
 const again=session('bin',s.best);shoot(again,'throw');advance(again,.87);assert.ok(again.result);
 assert.equal(again.best,5);
 const dance=session('dance');
 for(const v of wave){advance(dance,dance.next-dance.age);shoot(dance,v);advance(dance,.39);}
 assert.equal(dance.score,32);assert.ok(dance.result);
});
test('shift checks ingredients, nudge, sabotage and tips',()=>{
 const s=session('shift');shoot(s,'nudge');shoot(s,'spill');assert.ok(s.spill>0);
 for(let i=0;i<6;i++){s.recipe=order(s);shoot(s,'serve');}
 assert.equal(s.score,12);assert.equal(s.served,6);assert.ok(s.result);
});
test('each campus stand has a valid camera pose and releases all actors',t=>{
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},strokeRect(){},fillText(){}})})};
 t.after(()=>delete globalThis.document);
 const ctx={world:new Group(),actors:new Set(),camera:new PerspectiveCamera(68,.55,.04,100),
  ...makePlaces({at:()=>[{id:'ground',y:0}]}),mover:{open:()=>true},state:{scene:{festival:true}}};
 for(const stand of stands){
  const stage=buildStand(ctx,stand);stage.tick(.02,session(stage.kind),0);
  assert.ok(ctx.camera.position.toArray().every(Number.isFinite));stage.tick(.02,null,4);stage.dispose();
  assert.equal(ctx.actors.size,0);assert.equal(ctx.world.children.length,0);
 }
});
