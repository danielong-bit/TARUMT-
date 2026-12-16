import {SKY} from './sports-plan.mjs';

// A ground road, puddle or roofed walkway can occupy the same X/Z as the
// playing field. Resolve the supported floor before consulting ground foley.
// Freeze and share the states: no allocations or scene traversal per step.
const roof=Object.freeze({id:'arena-sky',displayName:'Sky Field  ·  Arena L6'});
const stairs=Object.freeze({id:'arena-link',displayName:'Sky Field  ·  Game stair'});
const hall=Object.freeze({id:'ua-concourse',displayName:'Sports Complex  ·  Block UA'});
const place=(zone,surface,cover,above=true)=>Object.freeze({
 zone,above,sound:Object.freeze({surface,roof:cover,bayu:0,train:0,lateral:0})
});
const turf=place(roof,'turf',0),running=place(roof,'rubber-track',0);
const edge=place(roof,'concrete',0),covered=place(roof,'roofed-concrete',.91);
const link=place(stairs,'stairs',.27),veranda=place(hall,'tile',.91,false);

function fieldSound(x,z){
 const dz=Math.max(Math.abs(z)-SKY.halfStraight,0);
 const r=Math.hypot(x,dz); 
 const inner=SKY.inner,outer=inner+SKY.laneWidth*SKY.lanes;
 if(r>=inner-.132&&r<=outer+.072)return running;
 if(r<inner-.132)return turf;
 if(x>20.36&&x<29.34&&Math.abs(z)<15.2)return covered;
 return edge;
}
export function sportsAt({x,z,supportId:id}){
 if(id==='ground'){
  if(x>=53.35&&x<=61.98&&
    ((z>=-120.38&&z<=-111.9)||(x>=57.98&&z>=-121.8&&z<=-108.14)))return veranda;
  return null;
 }
 if(typeof id!=='string'||!id.startsWith('arena.'))return null;
 if(id==='arena.sky-field'||id.startsWith('arena.rim.')||
    id==='arena.rim-west'||id==='arena.rim-west-edge')return fieldSound(x,z);
 if(id.startsWith('arena.flight.')||id.startsWith('arena.north.')||id.startsWith('arena.south.'))return link;
 return null;
}
