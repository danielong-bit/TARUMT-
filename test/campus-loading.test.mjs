import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {campusLoading} from '../src/loading/loading.mjs';
import {handoff} from '../src/overview/handoff.mjs';
import config from '../vite.config.mjs';

function fixture(t,reduce=true){
 const label={},cancel={hidden:true,focus(){},click(){this.onclick?.();}},retry={hidden:true};
 const view={
  open:true,dataset:{},hasAttribute(){return 'error' in this.dataset;},
  showModal(){assert.equal(this.open,false);this.open=true;},
  close(){this.open=false;}
 };
 const meter={setAttribute(k,v){this[k]=v;}};
 const controls={'loading-view':view,'loading-status':label,'loading-cancel':cancel,'loading-retry':retry,'loading-percent':meter};
 const doc=new EventTarget();
 doc.getElementById=id=>controls[id];
 const original=globalThis.document;
 globalThis.document=doc;
 t.after(()=>{if(original)globalThis.document=original;else delete globalThis.document;});
 const loading=campusLoading({reduce});
 return {loading,view,label,cancel,retry,doc,meter};
}

test('the percentage and flight advance together and wait for the correct first frame',t=>{
 const {loading,view,meter,label}=fixture(t);
 const steps=[];
 view.setFlightProgress=p=>steps.push(p);
 loading.begin('map','Preparing');
 loading.progress('Terrain','map',3/12);
 loading.progress('Walk','world',.8);
 loading.progress(null,'map',.1);
 assert.equal(label.textContent,'Terrain');
 assert.equal(meter.textContent,'25%');
 assert.equal(meter['aria-valuenow'],'25');
 loading.progress(null,'map',1);
 loading.rendered('world');
 assert.equal(meter.textContent,'99%');
 loading.rendered('map');
 loading.begin('world','Starting');
 loading.progress('Views','world',7/14);
 loading.begin('world','Preparing graphics…',{fraction:12/14});
 loading.rendered('world');
 assert.deepEqual(steps,[0,25,99,100,0,50,86,100]);
});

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
test('only the opening waits for the remaining logo reveal and it can be skipped',t=>{
 const {loading,view}=fixture(t,false);
 const delays=[];
 view.querySelector=selector=>{
  assert.equal(selector,'.kl-original');
  return {getAnimations:()=>[{currentTime:650,effect:{getComputedTiming:()=>({endTime:2000})}}]};
 };
 view.animate=(_,options)=>{delays.push(options.delay);return {cancel(){}};};
 loading.begin('map','Opening');
 assert.equal(view.onclick,null);
 loading.rendered('map');
 view.onclick();
 assert.ok(!view.open);
 loading.begin('world','Entering');
 loading.rendered('world');
 assert.deepEqual(delays,[1350,0]);
 view.onclick();
});
test('the inline animation reveals one unmodified Gate 1 image and works offline',()=>{
 const read=path=>readFileSync(new URL(path,import.meta.url));
 const plugin=config.plugins.find(p=>p.name==='tar-umt-opening');
 const html=plugin.transformIndexHtml(read('../index.html').toString());
 const svg=html.match(/<svg [^>]*class="kl-mark"[\s\S]*?<\/svg>/)[0];
 const ids=new Set([...svg.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]));
 const images=[...svg.matchAll(/ href="(?!#)([^"]+)"/g)];
 assert.equal(images.length,1);
 const [,data]=images[0][1].match(/^data:image\/webp;base64,(.+)$/);
 assert.deepEqual(Buffer.from(data,'base64'),read('../src/assets/gate-tar-umt.webp'));
 assert.equal(svg.match(/class="kl-letter"/g).length,6);
 for(const [,ref] of svg.matchAll(/(?: href="|url\()#([^")]+)/g))assert.ok(ids.has(ref),ref);
 assert.match(svg,/<use class="kl-original" href="#kl-source"/);
 assert.match(svg,/prefers-reduced-motion:no-preference/);
 assert.doesNotMatch(svg,/<script|@import/);
 assert.match(html,/class="kl-skyline"/);
});

test('overview and walking reports cannot overwrite each other during initial preload',t=>{
 const {loading,label,view}=fixture(t);
 loading.begin('map','Opening campus');
 loading.progress('Preparing terrain map','map');
 assert.equal(label.textContent,'Preparing terrain map');
 loading.progress('Stale walking update');
 assert.equal(label.textContent,'Preparing terrain map');
 loading.begin('world','Preparing walk');
 loading.progress('Stale map update','map');
 assert.equal(label.textContent,'Preparing walk');
 loading.rendered('map');assert.ok(view.open);
 loading.progress('Walking geometry ready');
 assert.equal(label.textContent,'Walking geometry ready');
 loading.rendered('world');assert.equal(view.open,false);
});

test('late WebGL restore never hides the reload action or clears the terminal error',t=>{
 const {loading,view,retry,label}=fixture(t),canvas=new EventTarget();
 loading.monitor(canvas);
 loading.begin('world','Preparing');
 canvas.dispatchEvent(new Event('webglcontextlost',{cancelable:true}));
 loading.fail('Graphics recovery timed out. Reopen to retry.');
 canvas.dispatchEvent(new Event('webglcontextrestored'));
 assert.equal(view.hasAttribute('data-error'),true);assert.equal(loading.failed,true);
 assert.equal(retry.hidden,false);
 assert.equal(label.textContent,'Graphics recovery timed out. Reopen to retry.');
 loading.rendered('world');
 assert.equal(view.open,true);
});
