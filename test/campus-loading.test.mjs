import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {campusLoading} from '../src/loading/loading.mjs';
import {handoff} from '../src/overview/handoff.mjs';

function fixture(t){
 const label={},cancel={hidden:true,focus(){},click(){this.onclick?.();}},retry={hidden:true};
 const view={
  open:true,dataset:{},hasAttribute(){return 'error' in this.dataset;},
  showModal(){assert.equal(this.open,false);this.open=true;},
  close(){this.open=false;}
 };
 const controls={'loading-view':view,'loading-status':label,'loading-cancel':cancel,'loading-retry':retry};
 const doc=new EventTarget();
 doc.getElementById=id=>controls[id];
 const original=globalThis.document;
 globalThis.document=doc;
 t.after(()=>{if(original)globalThis.document=original;else delete globalThis.document;});
 const loading=campusLoading({reduce:true});
 return {loading,view,label,cancel,retry,doc};
}

test('the first frame must come from the requested scene, including direct game entry',t=>{
 const {loading,view}=fixture(t);
 for(const scene of ['map','world']){
  loading.begin(scene,'Opening');
  loading.rendered(scene==='map'?'world':'map');
  assert.ok(view.open);
  loading.rendered(scene);
  assert.equal(view.open,false);
 }
});
test('cancelling a cold walk ignores background progress and allows a warm retry',async t=>{
 const {loading,view,label,cancel}=fixture(t);
 loading.begin('map','Opening');
 loading.rendered('map');
 const entries=[];
 const next=handoff({
  prepare(action,arrived){
   arrived();
   if(next.busy)loading.begin('world','Entering',{onCancel:next.cancel});
  },
  enter(action){entries.push(action);loading.begin('world','Graphics',{delay:10});return true;},
  change(state){if(state==='idle')loading.cancel();}
 });
 next.start('gate-1');loading.progress('Terrain');
 assert.equal(label.textContent,'Terrain');
 assert.ok(view.open&&!cancel.hidden);
 loading.rendered('map');assert.ok(view.open);
 cancel.click();loading.progress('Buildings');next.ready();
 assert.equal(view.open,false);assert.equal(label.textContent,'Terrain');
 next.start('library');loading.rendered('world');
 await new Promise(r=>setTimeout(r,20));
 assert.deepEqual(entries,['library']);assert.equal(view.open,false);
});
test('handoff to the first rendered frame keeps the same animation and releases cancel',t=>{
 const {loading,view,cancel}=fixture(t);
 loading.begin('map','Opening');loading.rendered('map');
 loading.begin('world','Terrain',{onCancel:()=>assert.fail()});
 assert.ok(view.open&&!cancel.hidden);
 loading.begin('world','Graphics',{delay:320});
 assert.ok(view.open&&cancel.hidden);
 loading.rendered('world');assert.ok(!view.open);
});
test('a lost context waits for a restored frame and terminal errors retain reload',t=>{
 const {loading,view,retry,label}=fixture(t),canvas=new EventTarget();
 loading.monitor(canvas);
 loading.begin('map','Opening');loading.rendered('map');
 const lost=new Event('webglcontextlost',{cancelable:true});
 canvas.dispatchEvent(lost);loading.rendered('map');
 assert.ok(lost.defaultPrevented&&view.open&&!retry.hidden);
 canvas.dispatchEvent(new Event('webglcontextrestored'));
 assert.ok(view.open&&retry.hidden);
 loading.rendered('map');assert.ok(!view.open);
 loading.fail('WebGL unavailable');loading.rendered('world');loading.progress('Terrain');
 assert.ok(view.open&&!retry.hidden);assert.equal(label.textContent,'WebGL unavailable');
});
test('the animated emblem is self-contained, supports reduced motion and resolves every path',()=>{
 const svg=readFileSync(new URL('../src/loading/tar-umt.svg',import.meta.url),'utf8');
 const ids=new Set([...svg.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]));
 assert.equal(svg.match(/class="kl-glyph"/g).length,6);
 for(const [,ref] of svg.matchAll(/ href="([^"]+)"/g))assert.ok(ref.startsWith('#')&&ids.has(ref.slice(1)),ref);
 assert.match(svg,/prefers-reduced-motion:reduce/);
 assert.doesNotMatch(svg,/<script|<image|@import/);
});
