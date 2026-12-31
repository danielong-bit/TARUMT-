import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {walkBufferRatio,overviewRatio,shadowCadence} from '../src/smooth.mjs';
import {frameBudget} from '../src/frame-budget.mjs';
import {campusServer} from '../scripts/serve-campus.mjs';
import {once} from 'node:events';
function launch(search='',hash=''){
 const els={},window={},storage=new Map([['tarumt.graphics','smooth']]),access=[];
 const document={getElementById:id=>els[id]??={hidden:true,dataset:{},setAttribute(k,v){this[k]=v},focus(){},querySelector(){return this}}};
 runInNewContext(readFileSync(new URL('../src/loading/launch.js',import.meta.url),'utf8'),{window,document,location:{search,hash,pathname:'/'},URLSearchParams,localStorage:{getItem(k){access.push(k);return storage.get(k);},setItem(k,v){access.push(k);storage.set(k,v);}}});
 return {els,choice:window.campusLaunch,access};
}
test('both entry points use automatic graphics and ignore a previously stored preset',async()=>{
 assert.doesNotMatch(readFileSync(new URL('../index.html',import.meta.url),'utf8'),/kl-(quality|smooth)/);
 for(const action of ['walk','map']){
  const {els,choice,access}=launch();
  assert.equal(els['kl-quality'],undefined);
  assert.equal(els['kl-smooth'],undefined);
  els['kl-'+action].onclick();
  assert.deepEqual({...await choice},{action});
  assert.deepEqual(access,[]);
 }
});
test('direct links still bypass the launcher',async()=>{
 for(const s of ['?qa=1','?overview','?autostart=1','?classic','?native'])assert.equal(await launch(s).choice,null);
 assert.equal(await launch('','#room=ABCDEFGH').choice,null);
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
 assert.ok(html.includes('hint.rel="modulepreload";hint.href="'+path+'"'));
 assert.ok(html.includes('!network?.saveData'));
 assert.ok(html.includes('await window.campusLaunch;await import('));
 const res=await fetch(base+path);
 assert.equal(await res.text(),js);assert.match(res.headers.get('cache-control'),/immutable/);
});
