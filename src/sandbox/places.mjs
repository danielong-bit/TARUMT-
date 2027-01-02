import {Vector3} from 'three';
import {gateAngle,gateEntranceSpawn} from '../gate-alignment.mjs';
import {RIMBA_ARRIVAL} from '../campus-packs/rimba.mjs';
import {citcInset} from '../citc-setback.mjs';

// Origin = the existing map arrival. Offsets are in metres relative to the
// visitor looking into campus. Ground queries never substitute the Arena roof.
export const sites={
 gate:[...gateEntranceSpawn,gateAngle,'Gate 1'],
 library:[-31.707,-72.08,Math.PI/2,'Main Library'],
 arena:[10.93,54.45,.218,'TAR UMT Arena'],
 dtar:[32.6,-20.95,-1.458,'DTAR','dtar-porch-lower'],
 red:[-185.78,-21.22,-Math.PI,'Red Bricks'],
 yum:[-46.31,-3.75,Math.PI/2,'Yum Yum','yum-hall'],
 citc:[...citcInset(-99.8,120),Math.PI/2,'CITC'],
 bus:[-78.74,74.85,.82,'Bus Stop 2'],
 h:[-166.02,31.39,-1.461,'Block H'],
 rimba:[RIMBA_ARRIVAL.x,RIMBA_ARRIVAL.z,RIMBA_ARRIVAL.yaw,'The Rimba'],
 pool:[77.42,-81.77,.64,'Swimming Pool'],
 toilet:[-194.6,-20,-Math.PI,'Red Bricks washroom']
};
const walkways={library:/^(library-stair-|library-level-g$)/,citc:/^citc-(exterior|ground)$/,yum:/^yum-(hall|rear)$/,red:/^red-bricks-dining$/};
export function makePlaces(field){
 function ground(x,z,nearY=0){
  const rows=field.at(x,z);
  let y=nearY,delta=Infinity;
  for(const s of rows)if(Math.abs(s.y-nearY)<delta){y=s.y;delta=Math.abs(s.y-nearY);}
  return y;
 }
 function point(key,right=0,forward=0){
  const [ox,oz,a,,id='ground']=sites[key],c=Math.cos(a),s=Math.sin(a);
  const x=ox+c*right-s*forward,z=oz-s*right-c*forward;
  const rows=field.at(x,z);
  let top;
  const match=walkways[key];
  if(match)for(const s of rows)if(match.test(s.id)&&(!top||s.y>top.y))top=s;
  const y=(top??rows.find(s=>s.id===id)??rows.find(s=>s.id==='ground'))?.y??ground(x,z);
  return new Vector3(x,y,z);
 }
 function location(pos){
  let d=Infinity,label;
  for(const [x,z,,name] of Object.values(sites)){
   const r=(pos.x-x)**2+(pos.z-z)**2;
   if(r<d){label=name;d=r;}
  }
  return label;
 }
 return {point,ground,location};
}
