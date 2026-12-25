// Small gameplay-fit correction for the existing DTAR south exit. The macro
// terrain bank had left its first tread ~0.36 units above the center approach.
// Keep all five real modeled treads and floor levels. Fit only the ground and
// a short paver cap in the existing verge, not the road or hall footprint.
// These are game coordinates, not claimed surveyed site measurements.
import {dtarSupports} from './teaching-courts/dtar-porch.mjs';
import {smooth} from './math-util.mjs';
const bottom=dtarSupports([51.34,-24.82]).find(s=>s.id==='dtar-exit-south-step-5');
const west=bottom.x-bottom.w/2,east=bottom.x+bottom.w/2,foot=bottom.z+bottom.d/2,end=foot+1.55,shoulder=1.28,back=foot-.84;
const cap=.055,rise=.185;
export const dtarSouthToe=Object.freeze({x:bottom.x,west,east,foot,end,shoulder,back,cap,rise});
export const insideDtarSouthToe=(x,z)=>x>west-shoulder&&x<east+shoulder&&z>back&&z<end;
export function fitDtarSouthToe(x,z,y,hallDatum,underlying){
 if(!insideDtarSouthToe(x,z))return y;
 const side=1-smooth(Math.max(west-x,x-east,0)/shoulder),toe=hallDatum+bottom.y-rise-cap;
 if(z<foot)return y+Math.max(0,toe-y)*side*smooth((z-back)/(foot-back));
 // Sample the original bank at both ends rather than adding its slope
 // twice. Match the outer ground tangent and flatten only the upper join.
 const span=end-foot,t=(z-foot)/span,t2=t*t,t3=t2*t;
 const start=Math.max(toe,underlying(x,foot)),finish=underlying(x,end);
 const tangent=(underlying(x,end+.01)-underlying(x,end-.01))/.02;
 const fit=(2*t3-3*t2+1)*start+(-2*t3+3*t2)*finish+(t3-t2)*tangent*span;
 return y+Math.max(0,fit-y)*side;
}
