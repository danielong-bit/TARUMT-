import {frame} from './campus-packs/campus-road-geometry.mjs';

// These are the existing numbered campus bus bays, counted from the
// courts back toward Gate 2. No new shuttle route or timetable is assumed.
export const busBayFrame=frame([-78.2,79.56]);
export const busBayOffsets=Object.freeze([-2,-1,0,1,2].map(i=>i*7.48));
export function dressBusBays(w,a,grade){
 const f=busBayFrame,blue=0x214259,amber=0xe0af45;
 const at=(u,v)=>grade(...f(u,v));
 const box=(u,v,h,du,dv,dh,c)=>w.box(f,u,v,at(u,v)+h,du,dv,dh,c);
 const stroke=(u,v,du,dv,h,c)=>{
  w.face([[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,j])=>{
   const [x,z]=f(u+i*du*.5,v+j*dv*.5);
   return [x,grade(x,z)+h,z];
  }),c);
 };
 for(let n=0;n<busBayOffsets.length;n++){
  const v=busBayOffsets[n],end=v+3.48;
  // Number blades on the soffit also face people entering from the end.
  for(const u of [.652,1.324])box(u,end,2.82,.029,.039,.326,0x606660);
  box(.99,end,2.423,1.01,.067,.52,blue);
  box(.99,end+.036,2.184,1.01,.013,.052,amber);
  const [x,z]=f(.99,end+.038);
  a.sign?.('BUS '+(n+1),x,grade(x,z)+2.44,z,.94,.403,{background:'#214259',color:'#fff9e4'});
  // Slatted seats, seat divisions and a drain beside the existing posts.
  for(const u of [1.061,1.178,1.295,1.412])box(u,v,.617,.094,3.12,.028,0x9c9583);
  for(const s of [-1.045,0,1.045]){
   box(1.239,v+s,.692,.345,.046,.045,0x576064);
   box(1.374,v+s,.65,.046,.046,.117,0x576064);
  }
  box(1.743,v+1.89,1.606,.094,.129,2.916,0x737e82);
  for(const h of [.281,1.962])box(1.743,v+1.89,h,.146,.157,.057,0x4c5558);
  for(let j=0;j<15;j++){
   const q=v-3.48+j*.497;
   stroke(-.72,q,.292,.49,.119,0xc9a14f);
   for(const k of [-.073,0,.073])stroke(-.72+k,q,.038,.437,.125,0xe3bf69);
  }
  for(const h of [-1.25,1.38]){
   stroke(-1.094,v+h,.358,.386,.12,amber);
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
    stroke(-1.094+i*.093,v+h+j*.103,.044,.044,.127,0xf5ce78);
  }
 }
}
