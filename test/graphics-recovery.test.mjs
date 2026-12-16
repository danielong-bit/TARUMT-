import {test} from 'node:test';
import assert from 'node:assert/strict';
import {bindGraphicsRecovery} from '../src/graphics-recovery.mjs';

test('loss always permits restoration, pauses only once and does not reset on duplicate restores',()=>{
 const canvas=new EventTarget(),trace=[];
 const graphics=bindGraphicsRecovery(canvas,{pause:()=>trace.push('pause'),restored:()=>trace.push('resume available')});
 const event=name=>canvas.dispatchEvent(new Event('webglcontext'+name,{cancelable:true}));
 assert.equal(graphics.lost(),false);
 assert.equal(event('restored'),true);
 assert.equal(event('lost'),false);
 assert.equal(event('lost'),false);
 assert.equal(graphics.lost(),true);
 assert.deepEqual(trace,['pause']);
 event('restored');event('restored');
 assert.equal(graphics.lost(),false);
 assert.deepEqual(trace,['pause','resume available']);
 event('lost');event('restored');
 assert.deepEqual(trace,['pause','resume available','pause','resume available']);
});

test('a canvas lost during loading stays paused until a real restoration event',()=>{
 const canvas=new EventTarget(),trace=[];
 const monitor=bindGraphicsRecovery(canvas,{initiallyLost:true,pause:()=>trace.push('pause'),restored:()=>trace.push('restored')});
 assert.equal(monitor.lost(),true);
 assert.deepEqual(trace,['pause']);
 canvas.dispatchEvent(new Event('webglcontextrestored'));
 assert.equal(monitor.lost(),false);
 assert.deepEqual(trace,['pause','restored']);
});
