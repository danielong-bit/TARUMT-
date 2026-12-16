// Standing water is horizontal. Never stretch a mirror over an embankment.
// Include edge and interior samples: checking a centre alone misses curbs.
export const WET_AREAS = Object.freeze([
 [-22.2,62,5.4,2.9],[-23,68,6.05,2.76],[-21,55,4.5,1.6],[-21,49,4,1],[-5,49,5,1.8],
 // The former (37,13) mask would now cover the fitted East sports court.
 [-40,30,6,1.5],[-67,53,4,1.6],[-100,18,4,1.2],
 [1.35,14.5,6,3.0],[-2.4,6.15,3.2,1.45],[1.74,18.4,4.3,1.1],
].map(Object.freeze));

export function placeWater(grade,[x,z,w,d],clearance,maxRelief=.045) {
 let high=-Infinity,low=Infinity;
 for(const a of [-.5,-.25,0,.25,.5]) for(const b of [-.5,-.25,0,.25,.5]){
  const y=grade(x+a*w,z+b*d);
  if(!Number.isFinite(y))return null;
  high=Math.max(high,y);
  low=Math.min(low,y);
 }
 return high-low<=maxRelief?{x,z,w,d,y:high+clearance}:null;
}
