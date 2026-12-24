import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {rebuildQueue} from '../src/overview/rebuild-queue.mjs';
import {disposeModel} from '../src/overview/draft.mjs';
import {encodePhoto} from '../src/overview/album.mjs';

const deferred=()=>{let resolve;const promise=new Promise(r=>resolve=r);return {promise,resolve};};
test('overview edits are coalesced before build and only newest complete scene is published',async()=>{
 const pauses=[],building=[],published=[],discarded=[],busy=[];
 const queue=rebuildQueue({
  pause(){const p=deferred();pauses.push(p);return p.promise;},
  build(value){const p=deferred();building.push({value,...p});return p.promise;},
  publish:value=>published.push(value),discard:value=>discarded.push(value),
  busy:value=>busy.push(value)
 });
 const first=queue({edit:1});
 assert.equal(first,queue({edit:2}));
 pauses[0].resolve();await Promise.resolve();
 assert.deepEqual(building,[]);assert.equal(pauses.length,2);
 pauses[1].resolve();await Promise.resolve();
 assert.equal(building[0].value.edit,2);
 queue({edit:3});building[0].resolve('old');await Promise.resolve();
 assert.deepEqual(discarded,['old']);assert.equal(pauses.length,3);
 pauses[2].resolve();await Promise.resolve();
 assert.equal(building[1].value.edit,3);
 building[1].resolve('new');assert.equal(await first,true);
 assert.deepEqual(published,['new']);assert.deepEqual(busy,[true,false]);
});

test('overview disposal releases old-only textures and materials but retains live gate resources',()=>{
 const scene=new T.Scene(),keep=new T.Scene(),geo=new T.BoxGeometry();
 const texture=new T.Texture(),emissiveMap=new T.Texture(),otherGeo=new T.BoxGeometry();
 const stale=new T.MeshStandardMaterial({map:texture,emissiveMap});
 const live=new T.MeshStandardMaterial({map:texture});
 scene.add(new T.Mesh(geo,stale),new T.Mesh(otherGeo,stale));
 keep.add(new T.Mesh(geo,live));
 const disposed=[];
 for(const obj of [geo,texture,emissiveMap,otherGeo,stale,live])obj.addEventListener('dispose',()=>disposed.push(obj));
 disposeModel({scene},keep);
 assert.deepEqual(new Set(disposed),new Set([stale,emissiveMap,otherGeo]));
 assert.equal(disposed.length,3);
});

test('photo encoding returns the same JPEG data-url format without a synchronous base64 encode',async t=>{
 const original=globalThis.FileReader;
 t.after(()=>{if(original)globalThis.FileReader=original;else delete globalThis.FileReader;});
 const encode=deferred(),events=[];
 globalThis.FileReader=class{
  readAsDataURL(blob){events.push(blob);this.result='data:image/jpeg;base64,YQ==';this.onload();}
 };
 const canvas={
  toBlob(callback,type,quality){events.push(type,quality);encode.promise.then(callback);},
  toDataURL(){assert.fail('synchronous fallback should not run');}
 };
 const promise=encodePhoto(canvas,.91);
 assert.deepEqual(events,['image/jpeg',.91]);
 const blob=new Blob(['a'],{type:'image/jpeg'});encode.resolve(blob);
 assert.equal(await promise,'data:image/jpeg;base64,YQ==');assert.equal(events.at(-1),blob);
});
