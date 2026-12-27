import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {WebSocket} from 'ws';
import {campusServer} from '../scripts/serve-campus.mjs';

const page='<html><head></head><body>Campus</body></html>';
async function host(t,html=page,dir=null,student){
 const server=campusServer(html,dir,student).listen(0,'127.0.0.1');
 await once(server,'listening');
 t.after(()=>{if(server.listening)server.shutdown();});
 return {server,url:'http://127.0.0.1:'+server.address().port};
}

test('hosted previews and sounds are requested separately, preserve exact bytes and stay embedded offline',async t=>{
 const pic=Buffer.from('campus preview'),clip=Buffer.from('footsteps');
 const preview='data:image/webp;base64,'+pic.toString('base64');
 const audio='data:audio/mpeg;base64,'+clip.toString('base64');
 const source=page.replace('Campus',JSON.stringify(['library|'+preview,'gate-1|'+preview,preview,audio,'official-campus-map|'+preview]));
 const shared=await host(t,source),local=await host(t,source,'inbox');
 const values=async url=>JSON.parse((await (await fetch(url)).text()).split('<body>')[1].split('</body>')[0]);
 const [library,gate,other,sound,map]=await values(shared.url);
 const path=library.split('|')[1];
 assert.match(path,/^\/campus-assets\/preview-[\w-]{43}\.webp$/);
 assert.equal(map,'official-campus-map|'+path);
 assert.match(sound,/^\/campus-assets\/sound-[\w-]{43}\.mp3$/);
 assert.equal(gate,'gate-1|'+preview);assert.equal(other,preview);
 for(const [url,content,type] of [[path,pic,'image/webp'],[sound,clip,'audio/mpeg']]){
  const response=await fetch(shared.url+url);
  assert.equal(response.headers.get('content-type'),type);
  assert.match(response.headers.get('cache-control'),/immutable/);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()),content);
  assert.equal((await fetch(shared.url+url,{headers:{'If-None-Match':response.headers.get('etag')}})).status,304);
  assert.equal((await fetch(shared.url+url+'-other')).status,404);
  assert.equal((await fetch(local.url+url)).status,404);
 }
 assert.deepEqual(await values(local.url),['library|'+preview,gate,other,audio,'official-campus-map|'+preview]);
});

test('game revalidation covers both encodings and all routes, but changes on update or feature change',async t=>{
 const {url}=await host(t);
 const first=await fetch(url,{headers:{'Accept-Encoding':'gzip'}});
 const tag=first.headers.get('etag');
 assert.match(tag,/^W\/"[^"]+"$/);
 assert.equal(first.headers.get('cache-control'),'private, no-cache');
 assert.equal(first.headers.get('content-encoding'),'gzip');
 assert.match(await first.text(),/campus-friends/);
 for(const path of ['/','/index.html','/play/','/play/index.html?classic=1']){
  for(const candidate of [tag,'*','"old", '+tag.slice(2)]){
   const response=await fetch(url+path,{headers:{'If-None-Match':candidate,'Accept-Encoding':'identity'}});
   assert.equal(response.status,304);
   assert.equal(response.headers.get('etag'),tag);
   assert.equal(response.headers.get('vary'),'Accept-Encoding');
   assert.equal(await response.text(),'');
  }
 }
 for(const other of [await host(t,page+'<!-- update -->'),await host(t,page,'private')]){
  const next=await fetch(other.url,{headers:{'If-None-Match':tag}});
  assert.equal(next.status,200);
  assert.notEqual(next.headers.get('etag'),tag);
  await next.text();
 }
});

test('negotiation respects disabled compression, explicit weights and HEAD',async t=>{
 const {url}=await host(t);
 for(const [encoding,expected] of [
  ['GZip','gzip'],['br, gzip;q=0, *;q=1',null],['identity;q=1, gzip;q=0.1',null],['*','gzip'],['identity',null]
 ]){
  const head=await fetch(url,{method:'HEAD',headers:{'Accept-Encoding':encoding}});
  assert.equal(head.status,200);
  assert.equal(head.headers.get('content-encoding'),expected);
  assert.ok(Number(head.headers.get('content-length'))>0);
  assert.equal(await head.text(),'');
 }
 assert.equal((await fetch(url,{headers:{'Accept-Encoding':'identity;q=0,gzip;q=0'}})).status,406);
});

test('health probes stay small, anonymous and uncached, other APIs never reuse the game validator',async t=>{
 const {url}=await host(t);
 const response=await fetch(url+'/healthz');
 assert.equal(response.status,200);
 assert.deepEqual(await response.json(),{ok:true});
 const headers={'If-None-Match':'*'};
 for(const path of ['/healthz','/api/corrections','/api/friends','/not-here']){
  const head=await fetch(url+path,{method:'HEAD',headers});
  assert.equal(head.status,path==='/healthz'?200:404);
  assert.equal(head.headers.get('etag'),null);
  assert.equal(head.headers.get('cache-control'),'no-store');
 }
});

test('server shutdown sends restart to both waiting sockets and active players',async t=>{
 const {url,server}=await host(t);
 const sockets=await Promise.all([1,2].map(async()=>{
  const ws=new WebSocket(url.replace('http','ws')+'/api/friends',{origin:url});
  await once(ws,'open');
  return ws;
 }));
 sockets[0].send(JSON.stringify({type:'create',name:'Host'}));
 await once(sockets[0],'message');
 const closed=sockets.map(socket=>once(socket,'close'));
 const stopped=once(server,'close');
 server.shutdown();
 for(const [code] of await Promise.all(closed))assert.equal(code,1012);
 await stopped;
 assert.equal(server.listening,false);
});

test('only the matching student asset is served separately and keeps its URL across page changes',async t=>{
 const model=Buffer.from('glTF student fixture');
 const embedded='"data:model/gltf-binary;base64,'+model.toString('base64')+'"';
 const html=page.replace('Campus','<script type="module">const student='+embedded+'</script>');
 const {url}=await host(t,html,null,model);
 const root=await fetch(url);
 const link=root.headers.get('link');
 assert.match(link,/^<\/campus-assets\/student-[\w-]+\.glb>; rel=related; type="model\/gltf-binary"$/);
 const path=link.slice(1,link.indexOf('>'));
 const body=await root.text();
 assert.equal(body.includes(embedded),false);
 assert.ok(body.includes(JSON.stringify(path)));
 const preload='<link rel="preload" href="'+path+'" as="fetch" crossorigin>';
 assert.ok(body.indexOf(preload)>body.lastIndexOf('</script>'));
 const asset=await fetch(url+path);
 assert.equal(asset.headers.get('content-type'),'model/gltf-binary');
 assert.match(asset.headers.get('cache-control'),/immutable/);
 assert.deepEqual(Buffer.from(await asset.arrayBuffer()),model);
 const changed=await host(t,html+'<!-- new release -->',null,model);
 const updated=await fetch(changed.url,{method:'HEAD'});
 assert.notEqual(updated.headers.get('etag'),root.headers.get('etag'));
 assert.equal(updated.headers.get('link'),link);
 const validated=await fetch(changed.url+path,{headers:{'If-None-Match':asset.headers.get('etag')}});
 assert.equal(validated.status,304);
 assert.equal((await fetch(url+path+'-other')).status,404);
 for(const fallback of [await host(t,html,null,Buffer.from('different model')),await host(t,html,'inbox',model)]){
  const res=await fetch(fallback.url);
  assert.equal(res.headers.has('link'),false);
  assert.ok((await res.text()).includes(embedded));
  assert.equal((await fetch(fallback.url+path)).status,404);
 }
});
