// July 2026 plan: east of H to the west side of B. Keep clear of the
// existing palm at (-133.96,34.68) and the low lamp at (-122.10,35.18).
// Width and terrain fit are game estimates, not a measured site profile.
export const CPUS_B=Object.freeze([[-140,34.85],[-138.58,34.85],[-134.60,31.90],[-120.36,31.90]].map(Object.freeze));
const clamp=t=>Math.max(0,Math.min(1,t));
const soft=t=>{const v=clamp(t);return v*v*(3-2*v)};
export function cpusBGrade(x,z,y,base){
 if(x<=-139||x>=-121.55||z<=27.9||z>=38.85)return y;
 const [[,west],[a],[b,east]]=CPUS_B;
 const centre=west+(east-west)*clamp((x-a)/(b-a)),side=Math.abs(z-centre);
 // Ease onto the original grasses; end the blend just before the palm.
 const width=z<centre?4:2.74+1.20*soft(Math.abs(x+133.96)/3.5);
 if(side>=width)return y;
 const blend=(1-soft((side-1.14)/(width-1.14)))*soft((x+139)/1.95)*soft((-121.55-x)/1.9);
 const start=base(-139,west),end=base(-122,east);
 const line=start+(end-start)*clamp((x+139)/17);
 const target=.6*line+.4*base(x,centre);
 return y+blend*(target-y);
}
