import test from 'node:test';
import assert from 'node:assert/strict';
import {focusOwnerTool,focusOwnerDock} from '../src/overview/owner-keyboard.mjs';
test('owner keyboard tool transition focuses the real visible editing or map control, not hidden or disabled controls',()=>{
 const calls=[],nodes=new Map(['part','sat-opacity','stage','close'].map(id=>[id,{disabled:false,getClientRects:()=>[{}],focus:options=>calls.push([id,options])}]));
 const el=id=>nodes.get(id);
 for(const id of ['models','align','explore','metrics'])assert.equal(focusOwnerTool(el,id),true);
 assert.deepEqual(calls.map(x=>x[0]),['part','sat-opacity','stage','close']);
 assert(calls.every(x=>x[1].preventScroll===true));
 nodes.get('part').disabled=true;nodes.get('sat-opacity').getClientRects=()=>[];
 assert.equal(focusOwnerTool(el,'models'),false);assert.equal(focusOwnerTool(el,'align'),false);
 assert.equal(focusOwnerTool(el,'inbox'),false);assert.equal(focusOwnerTool(el,'other'),false);
 assert.equal(calls.length,4);
});

test('keyboard return to Owner workspace uses only its visible enabled shortcut',()=>{
 const calls=[],make=tool=>({dataset:{tool},disabled:false,getClientRects:()=>[{}],focus:o=>calls.push([tool,o])});
 const dock={hidden:false,children:[make('inbox'),make('review'),make('local')]};
 assert(focusOwnerDock(dock,'review'));assert(focusOwnerDock(dock,'local'));
 assert.deepEqual(calls.map(x=>x[0]),['review','local']);assert(calls.every(x=>x[1].preventScroll));
 dock.children[1].disabled=true;assert(!focusOwnerDock(dock,'review'));dock.hidden=true;assert(!focusOwnerDock(dock,'local'));assert(!focusOwnerDock(dock,'missing'));assert(!focusOwnerDock(null,'review'));
});
