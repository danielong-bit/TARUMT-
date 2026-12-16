import {westSpans} from './campus-packs/west-apron.mjs';
import {campusProfile as grade,RIMBA_RUN} from './campus-height.mjs';

// The original CPUS and DK shelters were drawn on flat ground. On V7 each
// box is raised independently by gradeLegacyScene. Build to common end
// levels *before* that pass so every column reaches its own roof. The short
// pitches are a game fit, not a surveyed campus roof profile.
export function fitWestShelters(a,{roof,concrete,steel},map){
 function line(label,start,finish,stations){
  const [x,z]=map(...start),[u,v]=map(...finish);
  const length=Math.hypot(u-x,v-z),yaw=Math.atan2(u-x,v-z);
  const at=(s,offset=0)=>[x+(u-x)*s/length+Math.cos(yaw)*offset,z+(v-z)*s/length-Math.sin(yaw)*offset];
  const fit=stations(length,s=>grade(...at(s)));
  function span(s0,y0,s1,y1,first,last){
   const pitch=Math.atan2(y1-y0,s1-s0);
   function beam(name,offset,height,width,depth,material){
    const from=s0-(first ? .32 : .025),to=s1+(last ? .18 : .025),s=(from+to)*.5;
    const [px,pz]=at(s,offset);
    const local=y0+(s-s0)*(y1-y0)/(s1-s0)-grade(px,pz);
    const mesh=a.box(px,local+height,pz,width,depth,(to-from)/Math.cos(pitch),material,yaw);
    if(mesh){
     mesh.rotation.set(-pitch,yaw,0,'YXZ');
     mesh.name=label+' / '+name;
    }
   }
   beam('roof',0,3.08,3.85,.18,roof);
   beam('soffit',0,2.95,3.60,.11,concrete);
   beam('fascia',1.67,2.85,.137,.108,steel);
  }
  for(let k=1;k<fit.length;k++)span(...fit[k-1],...fit[k],k===1,k===fit.length-1);
  // Keep the exact legacy collider stations, even on a pitched span.
  for(let s=0;s<=length;s+=4.1){
   const t=s/length,px=x+(u-x)*t+Math.cos(yaw)*1.67,pz=z+(v-z)*t-Math.sin(yaw)*1.67;
   const k=fit.findIndex(([end],i)=>i&&end>=s);
   const [s0,y0]=fit[k-1],[s1,y1]=fit[k];
   const top=y0+(s-s0)*(y1-y0)/(s1-s0)+2.94-grade(px,pz);
   const post=a.box(px,(top-.10)*.5,pz,.23,top+.10,.23,steel);
   if(post)post.name=label+' / upright';
   const shoe=a.box(px,-.015,pz,.26,.30,.26,concrete);
   if(shoe)shoe.name=label+' / shoe';
   a.block(px,pz,.26,.26);
  }
 }
 // The H link meets the low south end of Rimba’s west walk, climbs
 // over the game ridge, then settles at the established CPUS pad.
 const low=grade(-120.36,RIMBA_RUN.south)-.032;
 line('CPUS north',...westSpans[0],(l,h)=>[[0,low],[8.2,h(8.2)],[16.4,h(16.4)],[l,h(l)]]);
 // Offset nested eaves slightly so the two decks meet but do not flicker.
 const corner=grade(...map(292,570));
 line('DK south',...westSpans[1],l=>[[0,corner],[l,corner]]);
 line('DK return',...westSpans[2],(l,h)=>[[0,corner+.031],[1.34,corner+.031],[11,h(11)],[l,h(11)]]);
}
