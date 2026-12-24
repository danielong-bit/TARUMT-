import test from 'node:test';
import assert from 'node:assert/strict';
import {archive} from '../src/overview/reports.mjs';

test('transient IndexedDB open errors can be retried; a version-changed connection can reopen',async t=>{
 const original=Object.getOwnPropertyDescriptor(globalThis,'indexedDB');
 let opens=0,closed=0,db;
 Object.defineProperty(globalThis,'indexedDB',{configurable:true,value:{open(){
  const req={};opens++;
  queueMicrotask(()=>{
   if(opens===1){req.error=new Error('transient storage failure');req.onerror();return;}
   db={close(){closed++;},transaction(){const tx={objectStore(){return {getAll(){const op={result:[]};queueMicrotask(()=>tx.oncomplete());return op;}};}};return tx;}};
   req.result=db;req.onsuccess();
  });return req;
 }}});
 t.after(()=>original?Object.defineProperty(globalThis,'indexedDB',original):delete globalThis.indexedDB);
 await assert.rejects(archive('getAll',undefined,'retry-proof'),/transient storage failure/);
 assert.deepEqual(await archive('getAll',undefined,'retry-proof'),[]);
 assert.equal(opens,2);
 db.onversionchange();assert.equal(closed,1);
 assert.deepEqual(await archive('getAll',undefined,'retry-proof'),[]);assert.equal(opens,3);
});
