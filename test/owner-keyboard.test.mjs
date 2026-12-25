import test from 'node:test';
import assert from 'node:assert/strict';
import {focusOwnerTool} from '../src/overview/owner-keyboard.mjs';
test('owner keyboard tool transition focuses the real visible editing or map control, not hidden or disabled controls',()=>{
 const calls=[],nodes=new Map(['part','sat-opacity','stage'].map(id=>[id,{disabled:false,getClientRects:()=>[{}],focus:options=>calls.push([id,options])}]));
 const el=id=>nodes.get(id);
 for(const id of ['models','align','explore'])assert.equal(focusOwnerTool(el,id),true);
 assert.deepEqual(calls.map(x=>x[0]),['part','sat-opacity','stage']);
 assert(calls.every(x=>x[1].preventScroll===true));
 nodes.get('part').disabled=true;nodes.get('sat-opacity').getClientRects=()=>[];
 assert.equal(focusOwnerTool(el,'models'),false);assert.equal(focusOwnerTool(el,'align'),false);
 assert.equal(focusOwnerTool(el,'inbox'),false);assert.equal(focusOwnerTool(el,'other'),false);
 assert.equal(calls.length,3);
});
