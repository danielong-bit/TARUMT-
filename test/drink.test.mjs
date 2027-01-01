import test from 'node:test';
import assert from 'node:assert/strict';
import {createSandbox} from '../src/sandbox/state.mjs';
import {changeKit} from '../src/sandbox/kit.mjs';
import {stepDrink} from '../src/sandbox/drink.mjs';

test('three Teh Ais sips, no double-taps, visible depletion and explicit refill',()=>{
 const state=createSandbox(),{player}=state,lines=[];
 state.on('subtitle',({text})=>lines.push(text));
 const bag={fill(n){this.level=n;}};
 assert.equal(changeKit(player,'drink'),false);
 changeKit(player,'tea');
 for(let n=3;n>0;n--){
  assert.equal(changeKit(player,'drink'),true);
  assert.equal(changeKit(player,'drink'),false);
  assert.equal(stepDrink(state,.6,true,bag),1);
  assert.ok(bag.level<n/3&&bag.level>(n-1)/3);
  assert.equal(stepDrink(state,.7,true,bag),0);
  assert.equal(bag.level,(n-1)/3);
 }
 assert.deepEqual(lines,['Two sips left','One sip left','Habis!']);
 changeKit(player,'drink');
 stepDrink(state,.01,true,bag);
 assert.equal(bag.level,1);
 assert.equal(player.tea.elapsed,null);
});

test('interruption cancels an uncommitted sip, stowing retains completed sips',()=>{
 const state=createSandbox(),{player}=state,bag={fill(n){this.level=n;}};
 changeKit(player,'tea');
 changeKit(player,'drink');
 stepDrink(state,.5,true,bag);
 state.scene.phone=true;
 stepDrink(state,.5,true,bag);
 assert.equal(bag.level,1);
 assert.equal(player.tea.elapsed,null);
 state.scene.phone=false;
 changeKit(player,'drink');
 stepDrink(state,.98,true,bag);
 stepDrink(state,.2,true,bag);
 changeKit(player,'away');
 changeKit(player,'tea');
 stepDrink(state,.016,true,bag);
 assert.equal(bag.level,2/3);
 assert.equal(player.tea.elapsed,null);
});
