import {campusProfile as ground} from '../campus-height.mjs';

// Jalan 1/23E × Persiaran Pertahanan / Jalan Tumbuhan. OSM marks signalised
// crossings (1445483306, 1445483316, 1445483295, 11382771008). Fit the box
// and posts to the divided carriageways, not to individual surveyed poles.
const yaw=.71;
function at(u,v){
 return [-251.36+u*Math.cos(yaw)+v*Math.sin(yaw),-50.88-u*Math.sin(yaw)+v*Math.cos(yaw)];
}
export function junctionPaint(g,line){
 const paint=(u,v,x,z,w,color='#f4f1db')=>line([at(u,v),at(x,z)],w,color);
 const yellow='#f1c355';
 g.save();g.lineCap='butt';
 for(const s of [-1,1]){
  paint(-5.3,s*5.3,5.3,s*5.3,.29,yellow);
  paint(s*5.3,-5.3,s*5.3,5.3,.29,yellow);
  paint(-5.3,s*5.3,5.3,-s*5.3,.24,yellow);
  for(let i=-6;i<=6;i++){
   paint(i*.8,s*5.95,i*.8,s*8.2,.45);
   paint(s*5.95,i*.8,s*8.2,i*.8,.45);
  }
  paint(s*.25,s*9.3,s*5.1,s*9.3,.38);
  paint(s*9.3,-s*.25,s*9.3,-s*5.1,.38);
 }
 g.restore();
}

// Static signal aspects for the aerial illustration. All poles, hoods and
// lenses share the existing campus instance batches. No additional lights.
export function signalPositions(){
 const posts=[];
 for(const side of [-1,1])for(const end of [-1,1]){
  const radius=side>0?8.55:end>0?8:7.1;
  const [x,z]=at(side*radius,end*radius);
  const a=yaw+(side===end?(end>0?0:Math.PI):side*Math.PI/2);
  posts.push({x,z,a,lit:side===end?0:2});
 }
 return posts;
}
export function junctionSignals(box){
 for(const {x,z,a,lit} of signalPositions()){
  const base=ground(x,z);
  const part=(u,h,v,w,b,d,tint)=>box(x+u*Math.cos(a)+v*Math.sin(a),base+h,z-u*Math.sin(a)+v*Math.cos(a),w,b,d,tint,a);
  const dark='#243038';
  part(0,-.06,0,.68,.94,.68,'#b8bcb2');
  part(0,2.44,0,.19,5.15,.19,dark);
  for(const y of [.62,1.15,1.68])part(0,y,0,.204,.29,.204,'#f3ba35');
  part(-2.12,4.99,0,4.43,.2,.21,dark);
  for(const [u,h] of [[0,3.25],[-4.18,4.95]]){
   part(u,h,.13,.76,1.82,.26,'#f0d362');
   part(u,h,.2,.68,1.72,.31,dark);
   for(let i=0;i<3;i++){
    const y=h+.51-i*.51;
    part(u,y,.39,.35,.35,.1,i===lit?(i===0?'#ff3626':'#18ed89'):['#6b342e','#756138','#25534a'][i]);
    part(u,y+.22,.51,.49,.06,.38,dark);
   }
  }
  part(.22,2.24,.06,.38,.62,.24,dark);
  part(.22,2.25,.2,.18,.27,.055,lit===0?'#22ed99':'#ff4c36');
 }
}
