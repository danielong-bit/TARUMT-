import test from 'node:test';
import assert from 'node:assert/strict';
import {frontPocket,flight,ramp} from '../src/block-l/front-pocket.mjs';

test('Block L front rail remains exposed from its upper edge to the lower landing',()=>{
 const members=[];
 const noop=()=>{};
 frontPocket({a:{highRelief:true},counts:{risers:0},set:noop,box:noop,panel:noop,
  bar:(a,b,w)=>members.push({a,b,w}),solid:noop,support:noop,horizontal:noop,piece:noop,artFace:noop});
 for(const s of [ramp,flight])for(const z of [s.north,s.south]){
  const sign=z===s.north?1:-1;
  const m=members.find(q=>q.a[0]===s.west&&q.b[0]===s.east&&(q.a[2]-z)*sign>0&&(q.a[2]-z)*sign<.2);
  assert(m,'missing full flight/slope rail on its passage side');
  assert.equal(m.a[2],m.b[2]);
  assert((m.a[2]-z)*sign-.104*.5-m.w*.5>.02,'rail crosses the masonry');
  assert((m.a[2]-z)*sign+m.w*.5<.18,'rail protrudes into the certified walking line');
 }
});
