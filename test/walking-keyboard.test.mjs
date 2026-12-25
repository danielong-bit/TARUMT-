import test from 'node:test';
import assert from 'node:assert/strict';
import {walkingButtonSpace} from '../src/walking-keyboard.mjs';
test('native Space owns only a keyboard-focused enabled walking button, not game movement or flight',()=>{
 const button={matches:selector=>selector==='button:not(:disabled):focus-visible'};
 const event={code:'Space',target:button};
 assert.equal(walkingButtonSpace(event),true);
 assert.equal(walkingButtonSpace(event,true),false);
 for(const modifier of ['ctrlKey','metaKey','altKey','shiftKey'])assert.equal(walkingButtonSpace({...event,[modifier]:true}),false);
 for(const change of [{code:'Enter'},{target:null},{target:{matches:()=>false}}])assert.equal(walkingButtonSpace({...event,...change}),false);
});
