import {smooth} from '../grade-field.mjs';
import {branch,riseWest,riseYard} from './placement.mjs';

const mix=(a,b,t)=>a+(b-a)*t;
const westFoot=riseWest.x-riseWest.w*.5,westHead=riseWest.x+riseWest.w*.5;
const yardHead=riseYard.z-riseYard.d*.5,yardFoot=riseYard.z+riseYard.d*.5;
const yardMid=branch.yardPad[1],yardEnd=yardMid+branch.yardPad[3]*.5;
const yardLeft=branch.yardPad[0]-branch.yardPad[2]*.5;
const serviceEdge=branch.rear[0]-branch.rear[2]*.5;
const serviceEnd=branch.rear[1]+branch.rear[3]*.5;

// A near-linear bank with rounded ends. At the ten-riser flight, a pure
// smoothstep bows high enough to bury the outer edge of a tread in turf.
function bank(t){
 const end=.15;
 return t<end?t*t/(2*end*(1-end)):t>1-end?1-(1-t)*(1-t)/(2*end*(1-end)):(t-end*.5)/(1-end);
}

// Fit the **banks beside** the two existing staircase cuts. No new steps,
// absolute levels, pad changes or route offsets. The inputs are hypothesised
// game-space grades, not measured campus heights. Always pass the raw,
// non-recursive pad field so render triangles and player support agree.
export function yumApproachGrade(x,z,y,raw){
 if(x<=-69||x>=-46||z<=-12||z>=37)return y;
 if(x<westHead&&z<18){
  // Follow the inset at the service annex; don't tilt its footings.
  const turn=smooth((-1-z)/(-1-serviceEnd));
  const lo=westFoot-3.9*turn,hi=mix(westHead,serviceEdge,turn);
  if(x<=lo||x>=hi)return y;
  const u=x-lo;
  // Match the level dogleg and the half landing in approaches.mjs.
  // Taper the terrace out into one broad bank away from the railing.
  const lead=.68,tail=.85,mid=1.18,run=(riseWest.w-lead-tail-mid)/2;
  const flights=.5*(smooth((u-lead)/run)+smooth((u-lead-run-mid)/run));
  const side=1-smooth((Math.abs(z-riseWest.z)-1.4)/4.4);
  const t=mix(smooth(u/(hi-lo)),flights,side);
  const target=mix(raw(lo,z),raw(hi,z),t);
  return mix(y,target,smooth(Math.min((z+12)/(serviceEnd+12),(18-z)/7)));
 }
 if(x> -66&&z>yardHead){
  // First drop from the high apron to the lawn, then rise gradually to
  // the existing route south of the bus bend. Preserve the level foot.
  const foot=raw(x,yardMid);
  const target=z<yardFoot?mix(raw(x,yardHead),foot,bank((z-yardHead)/riseYard.d)):
   z<=yardEnd?foot:mix(foot,raw(x,37),smooth((z-yardEnd)/(37-yardEnd)));
  return mix(y,target,smooth(Math.min((x+66)/(yardLeft+66),(-46-x)/5)));
 }
 return y;
}

