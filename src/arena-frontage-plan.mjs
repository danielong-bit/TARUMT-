import {gateLocal as gate} from './campus-packs/campus-road-plan.mjs';
import {publicGateWalkPoint} from './gate-bus-stop.mjs';

// Gate u increases eastwards, v faces Jalan Malinja. Both scales use this
// one-way axis. The walking view fits the full-size plinth and portico.
export const driveWidth=4.2, axis=9.75;
export const drive=[
 gate(0,axis),gate(12,axis),gate(23,axis),gate(40.7,axis),
 gate(43,10.05),gate(45,10.85),[27.4,38.35],[31,37.1],[35.1,36.9]
];
export const pagar=[
 gate(11.25,13.38),gate(34,12.95),gate(40,12.98),gate(43,13.35),
 gate(45,14.2),[27.7,41.44],[31,40.62],[35.25,40.36],[44,40.97],[54,41.95]
];
export const arenaExit=[33.24,35.84],courtExit=[30.25,33.46];
export const crossingBars=Array.from({length:5},(_,i)=>[33.58,8.61+i*.59,35.52]);
const [west,east]=arenaExit,[courtWest,courtEast]=courtExit;
export const overviewFence=[
 [pagar[0],gate(west,12.97)],
 [gate(east,12.96),...pagar.slice(2,6),[courtWest,40.81]],
 [[courtEast,40.46],pagar[7],[39.35,40.65]],
 [[45.85,41.15],pagar.at(-1)]
];

// Run behind the 2.12 m public sidewalk. Leave the two real pedestrian
// portals and the KL162 boarding apron clear.
export const frontageFenceRuns=[[10.6,16.1],[22.4,29.4]],frontageFenceOffset=10.81;
export function walkingFence(bend){
 const verge=u=>gate(u,13.31-.045*u);
 const at=t=>publicGateWalkPoint(bend,t,1.37+.73*Math.min(1,t/8));
 const end=at(8);
 const [[a,b],[c,d]]=frontageFenceRuns;
 const rail=t=>bend.at(t,frontageFenceOffset);
 return [
  [verge(12.76),verge(west)],
  [verge(east),verge(38),...[1.5,3,4.5,6,7,8].map(at),[courtWest,end[1]-.042]],
  [rail(a),rail(13.3),rail(b)],
  [c,24.7,27,d].map(rail)
 ];
}

// u, building side and public side. Keep a kerb beyond the asphalt, taper
// past the sign and meet the portico at the Gate 6 bend.
const half=driveWidth/2;
export const driveSections=[
 [13.91,axis-half,axis+half],[18.6,axis-half,axis+half],[23,axis-half,axis+half],
 [28,7.64,11.61],[31.6,8.17,11.45],[33.1,8.33,11.39],
 [34.6,7.95,11.32],[38,7.62,11.22],[40.7,7.43,11.27],
 [42.4,7.16,11.17],[44,6.99,10.68],[45.72,6.82,9.31],[46.65,6.12,8.47]
];
export const frontageWalk=[
 drive[1],drive[2],gate(30,axis),gate(36,axis),gate(40.7,9.45),
 gate(43,9.04),gate(45,8.44),gate(46.4,7.29),[25.7,34.99],[29.45,34.99],[30.1,35.69]
];

export function drawArenaDrive(w){
 const asphalt=0x585d5e,mark=0xf4f0dc;
 const strip=(u,v,U,V)=>w.top([gate(u,v),gate(u,V),gate(U,V),gate(U,v)],.055,0xc5bcab);
 for(let i=1;i<driveSections.length;i++){
  const [u,a,b]=driveSections[i-1],[U,A,B]=driveSections[i];
  w.top([gate(u,a),gate(u,b),gate(U,B),gate(U,A)],.078,asphalt);
 }
 // Paved edge to the sign and the two flush pedestrian thresholds.
 strip(13.92,7.25,18.35,7.66);
 strip(18.35,5.02,23.91,7.72);
 strip(20.95,.46,23.91,5.02);
 strip(23.91,1.82,26.53,6.16);
 strip(26.53,3.44,west,6.66);
 strip(23.91,6.16,26.53,7.72);
 strip(west,5.81,east,12.97);
 // Fillet the return to the service lane around the end of the bays.
 w.top([gate(44,10.68),gate(45.72,9.31),gate(46.65,8.47),[25.4,37.3]],.078,asphalt);
 w.top([[24.93,35.65],[25.4,37.3],[29.96,37.98],[30.22,35.81]],.078,asphalt);
 w.top([gate(44,10.68),[25.4,37.3],[25.25,38.53],[24.24,40.1]],.055,0xbcb5a4);
 w.top([[30,41.1],[33.7,41.1],[33.7,37.19],[30,37.19]],.055,0xbcb5a4);
 w.top([[25.25,36.1],[30,36.1],[30,38.53],[25.25,38.53]],.055,0xbcb5a4);
 // Mark the flush crossing from the court ramp to the sidewalk.
 for(let i=0;i<7;i++){
  const z=33.87+i*.54;
  w.line([30.9,z],[32.86,z-.28],.235,.091,mark);
 }
 w.line(gate(14.12,7.93),gate(14.12,11.37),.16,.093,mark);
 for(const u of [16.96,38.21]){
  const v=u<20?axis:9.47;
  w.line(gate(u+1.28,v),gate(u-1.08,v),.15,.093,mark);
  for(const side of [-1,1])w.line(gate(u-1.08,v),gate(u-.42,v+side*.51),.16,.093,mark);
 }
}
