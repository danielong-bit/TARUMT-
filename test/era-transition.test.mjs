import test from 'node:test';
import assert from 'node:assert/strict';
import {eraTransition,eraReadiness} from '../src/era-transition.mjs';

const deferred=()=>{let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return {promise,resolve,reject};};
function fixture(){
 let target=0,allowed=true;const events=[],work=deferred();
 const e=eraTransition({read:()=>target,canCommit:()=>allowed,begin:(to)=>events.push(['begin',to]),prepare:(to,stopped)=>{events.push(['prepare',to,stopped]);return work.promise;},commit:(to,result)=>{target=to;events.push(['commit',to,result]);},finish:v=>events.push(['finish',v]),cancelling:to=>events.push(['cancel',to]),onError:()=>events.push(['error'])});
 return {e,events,work,get target(){return target;},disable(){allowed=false}};
}
test('era waits for actual prep, rejects duplicate requests and commits exactly once',async()=>{
 const f=fixture(),p=f.e.request(1);assert.equal(f.e.pending,true);assert.equal(f.target,0);assert.equal(await f.e.request(1),false);
 f.work.resolve({ready:true});assert.equal(await p,true);assert.equal(f.target,1);assert.equal(f.e.pending,false);
 assert.deepEqual(f.events.map(x=>x[0]),['begin','prepare','commit','finish']);assert.equal(await f.e.request(1),false);
});
test('cancel does not race the resource owner or commit the requested era',async()=>{
 const f=fixture(),p=f.e.request(1);assert.equal(f.e.cancel(),true);assert.equal(f.events[1][2](),true);assert.equal(f.e.pending,true);assert.equal(f.target,0);assert.equal(f.e.cancel(),false);
 f.work.resolve({ready:false,reason:'cancelled'});assert.equal(await p,false);assert.equal(f.e.pending,false);assert.equal(f.target,0);
 assert.deepEqual(f.events.map(x=>x[0]),['begin','prepare','cancel','finish']);
});
test('lost/disposed renderer cannot commit; nonfatal preparation error preserves transition',async()=>{
 const a=fixture(),p=a.e.request(1);a.disable();a.work.resolve({ready:false,reason:'context-lost'});assert.equal(await p,false);assert.equal(a.target,0);assert.equal(a.e.pending,false);
 const b=fixture(),q=b.e.request(1);b.work.reject(Error('preparation unavailable'));assert.equal(await q,true);assert.equal(b.target,1);assert.deepEqual(b.events.map(x=>x[0]),['begin','prepare','error','commit','finish']);
});

test('era cache skips only the exact last prepared or rendered camera key for that destination',()=>{
 const cache=eraReadiness();
 assert.equal(cache.has(1,'gate1'),false);
 cache.mark(1,'gate1');assert.equal(cache.has(1,'gate1'),true);assert.equal(cache.has(0,'gate1'),false);
 cache.mark(0,'gate1');assert.equal(cache.has(0,'gate1'),true);
 cache.mark(1,'gate2');assert.equal(cache.has(1,'gate1'),false);assert.equal(cache.has(1,'gate2'),true);
 assert.equal(cache.has(0,'gate1'),true);
 cache.clear();assert.equal(cache.has(0,'gate1'),false);assert.equal(cache.has(1,'gate2'),false);
});
