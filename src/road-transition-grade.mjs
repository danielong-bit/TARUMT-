// Scoped game-road blends. Keep the existing bends, surface widths and site
// elevations. The macro DEM is coarse, so do not interpret these as surveyed
// grades. These strips remove the abrupt transitions introduced by the
// fitted terrace/court masks, rather than flattening campus hills.
import {smooth} from './grade-field.mjs';

export const ROAD_TRANSITIONS=Object.freeze([
 // East perimeter: the original terrace change spans only about two metres
 // diagonally across the carriageway. Retain both terrace datums.
 {id:'east-campus',x:360.97,z:-52.08,dx:.515,dz:.857,from:-5.5,to:7.5,half:3.25,feather:2.7},
 // Same perimeter road passes the next fitted terrace seam, not a speed
 // bump; leave the curve and the grade's neighbouring level intact.
 {id:'east-campus-south',x:367.21,z:-35.99,dx:.196,dz:.981,from:-5.5,to:6.5,half:3.35,feather:2.7},
 // The tight drop-off return crosses the TTSS/H pad feather. Fit only
 // the north-south lane; the west building and the Block A walk stay out.
 {id:'a-dropoff',x:-145.52,z:53.05,dx:0,dz:1,from:-4.1,to:8.5,half:2.15,feather:2.5,corner:0,cornerHalf:1.05},
 // SB-front road is separate from the stepped east teaching court.
 {id:'sb-front',x:253.15,z:-35.11,dx:.196,dz:.981,from:-7.7,to:8,half:2.9,feather:3},
 // Arena east straight: the north court shoulder blends sharply into the
 // existing DTAR driveway. Keep court level, bank and turn intact.
 {id:'arena-east',x:56.48,z:-5.3,dx:1,dz:0,from:-8.5,to:4.5,half:2.45,feather:1.5}
].map(q=>{
 const n=Math.hypot(q.dx,q.dz),dx=q.dx/n,dz=q.dz/n;
 return Object.freeze({...q,dx,dz,reach:Math.max(Math.abs(q.from),Math.abs(q.to))+q.half+q.feather});
}));

export function createRoadTransitions(baseline){
 if(typeof baseline!=='function')throw Error('Road transition baseline required');
 const sample=.04;
 return (x,z,y)=>{
  if(!Number.isFinite(x)||!Number.isFinite(z)||!Number.isFinite(y))return y;
  for(const q of ROAD_TRANSITIONS){
   const X=x-q.x,Z=z-q.z;
   if(Math.abs(X)>q.reach||Math.abs(Z)>q.reach)continue;
   const u=X*q.dx+Z*q.dz,v=X*q.dz-Z*q.dx,
    a=q.from,b=q.to,extent=q.half+q.feather;
   if(u<=a||u>=b||Math.abs(v)>=extent)continue;
   const at=t=>baseline(q.x+t*q.dx+v*q.dz,q.z+t*q.dz-v*q.dx),
    slope=t=>(at(t+sample)-at(t-sample))/(2*sample);
   let start=a,end=b,m0=slope(a),m1=slope(b),A=at(a),B=at(b);
   if(q.corner!==undefined){
    // This existing 90-degree turn needs a level longitudinal tangent
    // at the corner, not another hard knee when heading changes. Keep
    // the authored corner height and the original external endpoints.
    const left=q.corner-q.cornerHalf,right=q.corner+q.cornerHalf,C=at(q.corner);
    if(u<left){end=left;m1=0;B=C;}else if(u>right){start=right;m0=0;A=C;}else{
     const w=1-smooth((Math.abs(v)-q.half)/q.feather);y+=(C-baseline(x,z))*w;continue;
    }
   }
   const length=end-start,t=(u-start)/length,t2=t*t,t3=t2*t;
   // Match the existing grade and longitudinal tangent at each end, for
   // every lateral offset. Only blend the difference in the strip so a
   // separate ground cut can keep its original relative elevation.
   const fit=(2*t3-3*t2+1)*A+(t3-2*t2+t)*length*m0+(-2*t3+3*t2)*B+(t3-t2)*length*m1,
    w=1-smooth((Math.abs(v)-q.half)/q.feather);
   y+=(fit-baseline(x,z))*w;
  }
  return y;
 };
}
