import {campusProfile as ground} from '../campus-height.mjs';

const yaw=.71,c=Math.cos(yaw),s=Math.sin(yaw);
const at=(u,v)=>[-251.36+u*c+v*s,-50.88-u*s+v*c];
export function junctionPaint(g,line){
 const paint=(u,v,x,z,w,col='#f4f1db')=>line([at(u,v),at(x,z)],w,col),yel='#f1c355';
 g.save();g.lineCap='butt';
 for(const k of [-1,1]){
  paint(-5.3,k*5.3,5.3,k*5.3,.29,yel);paint(k*5.3,-5.3,k*5.3,5.3,.29,yel);paint(-5.3,k*5.3,5.3,-k*5.3,.24,yel);
  for(let i=-6;i<=6;i++){paint(i*.8,k*5.95,i*.8,k*8.2,.45);paint(k*5.95,i*.8,k*8.2,i*.8,.45);}
  paint(k*.25,k*9.3,k*5.1,k*9.3,.38);paint(k*9.3,-k*.25,k*9.3,-k*5.1,.38);
 }
 g.restore();
}
export function signalPositions(){
 const posts=[];
 for(const side of [-1,1])for(const end of [-1,1]){
  const r=side>0?8.55:end>0?8:7.1,[x,z]=at(side*r,end*r);
  posts.push({x,z,a:yaw+(side===end?(end>0?0:Math.PI):side*Math.PI/2),lit:side===end?0:2});
 }
 return posts;
}
export function junctionSignals(box){
 const dark='#243038';
 for(const {x,z,a,lit} of signalPositions()){
  const base=ground(x,z),ca=Math.cos(a),sa=Math.sin(a),part=(u,h,v,w,b,d,t)=>box(x+u*ca+v*sa,base+h,z-u*sa+v*ca,w,b,d,t,a);
  part(0,-.06,0,.68,.94,.68,'#b8bcb2');part(0,2.44,0,.19,5.15,.19,dark);part(-2.12,4.99,0,4.43,.2,.21,dark);
  for(const y of [.62,1.15,1.68])part(0,y,0,.204,.29,.204,'#f3ba35');
  for(const [u,h] of [[0,3.25],[-4.18,4.95]]){
   part(u,h,.13,.76,1.82,.26,'#f0d362');part(u,h,.2,.68,1.72,.31,dark);
   for(let i=0;i<3;i++){const y=h+.51-i*.51;part(u,y,.39,.35,.35,.1,i===lit?(i?'#18ed89':'#ff3626'):['#6b342e','#756138','#25534a'][i]);part(u,y+.22,.51,.49,.06,.38,dark);}
  }
  part(.22,2.24,.06,.38,.62,.24,dark);part(.22,2.25,.2,.18,.27,.055,lit?'#ff4c36':'#22ed99');
 }
}
