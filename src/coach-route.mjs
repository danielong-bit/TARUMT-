import {CatmullRomCurve3,Vector3} from 'three';
// +Z points toward Gate 2. Pull in to the east kerb at Bay 2, move out BEFORE
// the permanently parked coach in the higher-numbered bays, then return via the
// existing CITC/TTSS single-lane drive. The join is a driving arc, not a reset.
export const boardingBay=Object.freeze([-82.44,69.8]);
const marks=[boardingBay,[-82.42,73.0],[-83.12,78],[-85.02,84],[-85.06,95],[-84.35,104],[-84.6,110.8],[-85.55,115.05],[-86.86,117.12],[-88.62,118.33],[-90.25,118.21],[-91.65,117.07],[-92.43,115.19],[-92.7,112.97],[-93.35,111.32],[-97.5,104.6],[-100.8,101.55],[-109,101.24],[-117,101.24],[-121,100.4],[-124.15,96.5],[-124.6,93.35],[-122.6,87],[-119.2,77],[-115.75,65.2],[-113.5,61.1],[-109.3,59.48],[-96,59.45],[-90.2,59.48],[-88.00,59.78],[-85.97,60.88],[-84.46,62.53],[-83.62,64.7],[-82.65,67.6]];
const curve=new CatmullRomCurve3(marks.map(([x,z])=>new Vector3(x,0,z)),true,'centripetal');curve.arcLengthDivisions=marks.length*80;curve.updateArcLengths();
export const busCircuitLength=curve.getLength();
const cycle=s=>(s%busCircuitLength+busCircuitLength)%busCircuitLength, vec=new Vector3(),prior=new Vector3(),next=new Vector3();
export function campusBusPose(s,out={}){
 const len=busCircuitLength;curve.getPointAt(cycle(s)/len,vec);curve.getPointAt(cycle(s-.34)/len,prior);curve.getPointAt(cycle(s+.34)/len,next);
 const ds=Math.hypot(next.x-prior.x,next.z-prior.z);
 out.x=vec.x;out.z=vec.z;out.dx=(next.x-prior.x)/ds;out.dz=(next.z-prior.z)/ds;
 out.yaw=Math.atan2(out.dx,out.dz);return out;
}
