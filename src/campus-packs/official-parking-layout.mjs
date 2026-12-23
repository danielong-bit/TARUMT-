// Game-scale fit inside the registered PDF fills, not surveyed stall dimensions.
// Model convention: local +v is the long axis of a parked vehicle.
const raw=[
[3,Math.PI/2,2.35,5.6,[[-97.85,28.38,3]],2,'student-parking',[-79.56,25.62],[-73.216,23.936],true],
[23,Math.PI/2,2.4,5.8,[[-98.7,-92.1,4]],3,'student-parking',[-105.447,-89.729],[-105.457,-89.635],true],
[171,0,2.4,5.65,[[-109.85,73.54,4]],2,'tun-tan-citc',[-106.54,95.88],[-106.54,98.701],true],
[174,0,2.6,4.9,[[17.75,-110.23,9],[17.75,-99.65,9],[17.75,-89.07,9]],6,'library-to-east',[16.32,-109.82],[12.882,-110.774]],
[180,0,2.6,4.9,[[7.105,-60.888,12],[43.505,-60.888,2],[51.305,-60.888,10],[46.105,-48.468,11]],6,'arena-east',[11.922,-52.259],[11.831,-52.085]],
[185,2.865,2.6,4.9,[[208.524,-57.234,6],[205.508,-46.614,5],[202.24,-35.109,2]],3,'library-to-east',[196.862,-79.166],[196.944,-79.374]],
[192,.965,2.6,4.9,[[353.78748,-69.58433,3]],2,'east-campus',[362.002,-4.922],[361.935,-4.972]],
[193,-2.169,2.6,4.9,[[359.667,-102.662,7]],2,'sri-rampai-edge',[353.644,-86.675],[353.685,-86.644]],
[195,.006,1.18,2.35,[[101.423,50.949,27],[94.311,45.934,13]],4,'library-to-east',[124.772,58.067],[124.772,58.12]],
[354,.818,2.6,4.9,[[-220.116,-63.301,19],[-214.168,-54.173,4],[-201.731,-67.461,9]],6,'gate3-spur',[-205.439,-59.247],[-205.25,-59.421]],
[356,-.232,2.6,4.9,[[213.374,-31.783,4],[210.941,-21.486,4],[208.508,-11.19,1]],3,'library-to-east',[206.606,-4.72],[205.161,-5.075]],
[891,0,2.6,4.9,[[-122.922,-72.993,9],[-122.922,-62.413,5]],4,'student-parking',[-100.008,-73.143],[-99.85,-73.143]]
];
export function localPoint(x,z,yaw,u,v){return [x+Math.cos(yaw)*u+Math.sin(yaw)*v,z-Math.sin(yaw)*u+Math.cos(yaw)*v];}
export const LOT_PLANS=raw.map(([id,yaw,w,d,rows,occupancy,road,from,to,parallel])=>({id,yaw,w,d,occupancy,entry:{road,from,to},bays:rows.flatMap(([x,z,n])=>Array.from({length:n},(_,i)=>{const [cx,cz]=localPoint(x,z,yaw,parallel?0:w*i,parallel?d*i:0);return {x:cx,z:cz,w,d,yaw};}))}));
export function parkingThroat(lot){const e=LOT_PLANS.find(p=>p.id===(lot?.sourceSeq??lot?.id??lot))?.entry;if(!e)return [];const [x,z]=e.from,dx=e.to[0]-x,dz=e.to[1]-z,L=Math.hypot(dx,dz);if(L<.3)return [];return [[-.35,2.05],[L,2.05],[L,-2.05],[-.35,-2.05]].map(([s,t])=>[x+(s*dx-t*dz)/L,z+(s*dz+t*dx)/L]);}
export function bayCorners(b){return [[-.5,-.5],[-.5,.5],[.5,.5],[.5,-.5]].map(([u,v])=>localPoint(b.x,b.z,b.yaw,u*b.w,v*b.d));}
