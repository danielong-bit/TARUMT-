import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {startsInOverview} from '../src/loading/loading.mjs';
import {walkBufferRatio,overviewRatio,shadowCadence} from '../src/smooth.mjs';
import {frameBudget} from '../src/frame-budget.mjs';
import {campusServer} from '../scripts/serve-campus.mjs';
import {once} from 'node:events';
test('the default player goes directly to the map without a launch menu',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.doesNotMatch(html,/kl-(quality|smooth|walk|map)|campus-start/);
 assert.match(html,/data-campus-entry="map"/);
 for(const s of ['','?v=123','?overview','?lite','?native','?autostart=0']){
  assert.equal(startsInOverview(new URLSearchParams(s)),true);
 }
});
test('explicit walking, classic and QA routes retain their starting view',()=>{
 for(const s of ['?autostart=1','?classic'])assert.equal(startsInOverview(new URLSearchParams(s)),false);
 assert.equal(startsInOverview(new URLSearchParams('?qa=1'),true),false);
 assert.equal(startsInOverview(new URLSearchParams('?qa=1&overview'),true),true);
});
test('host delivers the map module immediately without waiting for input',async t=>{
 const js='// automatic campus overview';
 const server=campusServer('<head></head><body><section data-campus-entry="map"></section><script type="module">'+js+'</script></body>',null).listen(0,'127.0.0.1');
 await once(server,'listening');t.after(()=>server.shutdown());
 const base='http://127.0.0.1:'+server.address().port;
 const html=await (await fetch(base)).text();
 assert.doesNotMatch(html,/campusLaunch|automatic campus overview/);
 const path=html.match(/<script type="module" src="([^"]+)"><\/script>/)[1];
 const res=await fetch(base+path);
 assert.equal(await res.text(),js);
 assert.match(res.headers.get('cache-control'),/immutable/);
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
test('older packed players still receive the launcher before their cached module',async t=>{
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
