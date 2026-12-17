import {gateAngle,gateCenter} from './gate-alignment.mjs';

export const BOOM_PIVOT='Gate 1 / Arena-side boom hinge';
export const BOOM_ANCHOR=Object.freeze({u:3.02,v:-2.83,y:1.03,span:3.9});
const OPEN=1.33,cos=Math.cos(gateAngle),sin=Math.sin(gateAngle);
// A game-only proximity cue in the Arena lane. The opposite pedestrian
// opening never needs to use the arm. No actual security policy is simulated.
export function wantsGateBoomOpen(x,z,previouslyOpen=false){
 const dx=x-gateCenter[0],dz=z-gateCenter[1],u=dx*cos-dz*sin,v=dx*sin+dz*cos;
 const offset=previouslyOpen?.85:0;
 return u>BOOM_ANCHOR.u-.33-offset&&u<BOOM_ANCHOR.u+BOOM_ANCHOR.span+.95+offset&&
  Math.abs(v-BOOM_ANCHOR.v)<5.25+offset;
}
export function gateBoomAngle(angle,isOpen,seconds,reducedMotion=false){
 const target=isOpen?OPEN:0;
 if(reducedMotion)return target;
 const bounded=Math.max(0,Math.min(.1,Number.isFinite(seconds)?seconds:0));
 const step=bounded*(isOpen?2.45:1.33);
 return angle+Math.sign(target-angle)*Math.min(Math.abs(target-angle),step);
}
export function buildGateBoom(T){
 const group=new T.Group(),hinge=new T.Group(),unit=new T.BoxGeometry(1,1,1);
 group.name='Gate 1 / Arena-side automatic boom';
 const steel=new T.MeshStandardMaterial({color:'#4b5356',roughness:.67,metalness:.28});
 const finish=new T.MeshStandardMaterial({color:'#f2ece2',roughness:.53});
 const stripe=new T.MeshStandardMaterial({color:'#b3463d',roughness:.59});
 const add=(parent,m,s,x,y,z)=>{
  const q=new T.Mesh(unit,m);q.scale.set(...s);q.position.set(x,y,z);
  q.castShadow=q.receiveShadow=true;parent.add(q);return q;
 };
 group.position.set(BOOM_ANCHOR.u,0,BOOM_ANCHOR.v);
 const foot=add(group,steel,[.37,.075,.36],0,.124,0);
 foot.name='Gate 1 / boom base plate';
 add(group,steel,[.27,.91,.28],0,.59,0);
 add(group,finish,[.19,.24,.29],0,.94,0);
 hinge.name=BOOM_PIVOT;hinge.position.set(.08,BOOM_ANCHOR.y,.01);
 add(hinge,finish,[BOOM_ANCHOR.span,.086,.11],BOOM_ANCHOR.span/2,0,0);
 for(const x of [.30,1.17,2.04,2.91,3.73]){
  add(hinge,stripe,[.32,.090,.114],x,0,0);
 }
 add(hinge,steel,[.14,.12,.132],.04,0,0);
 group.add(hinge);return group;
}
