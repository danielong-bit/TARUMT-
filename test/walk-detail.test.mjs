import test from 'node:test';
import assert from 'node:assert/strict';
import {frameBudget} from '../src/frame-budget.mjs';
import {walkBufferRatio} from '../src/smooth.mjs';

test('compact walking adds detail only after sustained spare frames',()=>{
 const q=frameBudget();
 for(let i=0;i<150;i++)q.sample(16.67,true);
 assert.equal(q.detail,false);
 for(let i=0;i<12;i++)q.sample(16.67,true);
 assert.equal(q.detail,true);
 q.sample(110,true);q.sample(16,true);q.sample(16,true);
 assert.equal(q.detail,true);
 for(let i=0;i<20;i++)q.sample(i%2?33:16,true);
 assert.equal(q.detail,false);
 assert.equal(q.scale,1);
 for(let i=0;i<1600;i++)q.sample(16.67,true);
 assert.equal(q.detail,false);
 for(let i=0;i<300;i++)q.sample(16.67,true);
 assert.equal(q.detail,true);
 for(let i=0;i<25;i++)q.sample(40,true);
 assert.equal(q.detail,false);
 assert.ok(q.scale<1);
});

test('detail obeys pixel budget, physical DPR and software fallback',()=>{
 const opts={smooth:true,dpr:3,detail:true};
 assert.equal(walkBufferRatio(390,844,1.05,1,opts),1.25);
 assert.equal(walkBufferRatio(390,844,1.05,1,{...opts,dpr:1.1}),1.1);
 assert.ok(walkBufferRatio(700,1000,1.05,1,opts)**2*700000<=860001);
 assert.equal(walkBufferRatio(390,844,1.05,1,{...opts,software:true}),.78);
 assert.equal(walkBufferRatio(390,844,1.05,.8,opts),1.05*.91*.8);
});
