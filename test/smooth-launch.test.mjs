import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {walkBufferRatio,overviewRatio,shadowCadence} from '../src/smooth.mjs';
import {frameBudget} from '../src/frame-budget.mjs';
import {campusServer} from '../scripts/serve-campus.mjs';
import {once} from 'node:events';
function launch(search='',hash='',saved){
 const els={},window={},storage=new Map([['tarumt.graphics',saved]]);
 const document={getElementById:id=>els[id]??={hidden:true,dataset:{},setAttribute(k,v){this[k]=v},focus(){},querySelector(){return this}}};
 runInNewContext(readFileSync(new URL('../src/loading/launch.js',import.meta.url),'utf8'),{window,document,location:{search,hash,pathname:'/'},URLSearchParams,localStorage:{getItem:k=>{if(saved instanceof Error)throw saved;return storage.get(k)},setItem:(k,v)=>storage.set(k,v)}});
 return {els,storage,choice:window.campusLaunch};
}
test('Start walk defaults to smooth and map respects quality selection',async()=>{
 const a=launch();a.els['kl-walk'].onclick();assert.equal((await a.choice).profile,'smooth');assert.equal((await a.choice).action,'walk');
 const b=launch();b.els['kl-quality'].onclick();b.els['kl-map'].onclick();assert.equal((await b.choice).profile,'quality');assert.equal((await b.choice).action,'map');
 for(const s of ['?qa=1','?overview','?autostart=1','?classic','?native'])assert.equal(await launch(s).choice,null);
 assert.equal(await launch('','#room=ABCDEFGH').choice,null);
});
test('direct entries reuse graphics without changing route or writing storage',async()=>{
 for(const [search,hash] of [['','#room=ABCDEFGH'],['','#public'],['?autostart=1'],['?overview=1'],['?classic']]){
  for(const saved of ['smooth','quality','invalid',new Error('storage unavailable')]){
   const {choice,storage}=launch(search,hash,saved);
   const result=await choice;
   if(saved==='smooth'||saved==='quality'){
    assert.equal(result.profile,saved);
    assert.equal(result.action,undefined);
   }else assert.equal(result,null);
   assert.equal(storage.get('tarumt.graphics'),saved);
  }
 }
 for(const flag of ['native','lite','qa','film','trailer','look']){
  for(const saved of ['smooth','quality']){
   assert.equal(await launch('?overview=1&'+flag+'=1','',saved).choice,null);
  }
 }
});
test('graphics buttons announce the saved choice and reflect changes before launch',async()=>{
 const {els,storage,choice}=launch('','','quality');
 assert.equal(els['kl-quality']['aria-pressed'],'true');
 els['kl-smooth'].onclick();
 assert.equal(els['kl-quality']['aria-pressed'],'false');
 assert.equal(els['kl-smooth']['aria-pressed'],'true');
 els['kl-walk'].onclick();
 assert.equal((await choice).profile,'smooth');
 assert.equal(storage.get('tarumt.graphics'),'smooth');
});
test('alternating late frames trigger a steady quality step without chasing one stall',()=>{
 const b=frameBudget(); for(let i=0;i<48;i++)b.sample(i===3?260:16.7);
 assert.equal(b.scale,1);for(let i=0;i<24;i++)b.sample(i%2?33.3:16.7);
 assert.equal(b.scale,.9);for(let i=0;i<20;i++)assert.equal(b.sample(64),false);
});
test('deferred shadows catch up, and fast motion never suppresses all updates',()=>{
 const draw=shadowCadence();
 assert.ok(draw(0,true,true));assert.ok(!draw(.1,true,true));assert.ok(draw(.22,false,true));assert.ok(!draw(.25,false,true));
 assert.ok(!draw(.26,true,true));assert.ok(draw(.27,false,false));
});
test('screen budgets leave native pixels alone and ease back while dragging',()=>{
 assert.equal(walkBufferRatio(1920,1080,2,1,{}),2);
 assert.ok(walkBufferRatio(1920,1080,1,1,{smooth:true})<.7);
 assert.ok(overviewRatio(390,844,3,{smooth:true,interacting:true})<overviewRatio(390,844,3,{smooth:true}));
});
test('host sends the launcher before the cached game module',async t=>{
 const js='await window.campusLaunch; // campus code';
 const server=campusServer('<head></head><body><script>window.campusLaunch=new Promise(()=>{})</script><script type="module">'+js+'</script></body>',null).listen(0,'127.0.0.1');
 await once(server,'listening');t.after(()=>server.shutdown());
 const base='http://127.0.0.1:'+server.address().port;
 const html=await (await fetch(base)).text();
 assert.ok(!html.includes('campus code'));
 const path=html.match(/import\("([^"]+)"/)[1];
 const res=await fetch(base+path);
 assert.equal(await res.text(),js);assert.match(res.headers.get('cache-control'),/immutable/);
});
