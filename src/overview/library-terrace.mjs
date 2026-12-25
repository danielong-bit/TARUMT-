import {rod} from './sports-detail.mjs';

import {librarySteps} from './arena-access.mjs';
const cream='#f5dfbf',rose='#bf7664',steel='#929c9b',tile='#894545';

function bays(w,d,side,draw){
 // Long outer wall, plus the ends of the two projecting wings.
 for(const along of [-1,1]){
  draw(along*w*.255,side*(d/2),1,0,side,1.04);
  draw(along*w/2,0,0,1,along,.82);
 }
 draw(0,side*(d/2),1,0,side,.78);
}
export function libraryFront(part,w,d,h,side){
 part(0,h/2-1.4,0,w,h+2.8,d,cream);
 part(0,h*.31-.91,0,w+.08,h*.62+1.82,d+.08,rose);
 part(0,h*.62,0,w+.2,.22,d+.2,'#e5bba0');
 part(0,h-.46,0,w+.34,.35,d+.34,cream);
 part(0,.32,0,w+.17,.46,d+.17,'#c39c7c');
 if(!side)return;
 bays(w,d,side,(x,z,dx,dz,sign,s)=>{
  const add=(a,b,q,l,m,n,color)=>part(x+a*dx+dz*q*sign,b,z+a*dz+dx*q*sign,dx?l:n,m,dx?n:l,color);
  for(const i of [-1,1]){
   add(i*3.54*s,h*.49,.14,.44,h*.98,.5,cream);
   add(i*3.54*s,h-.7,.16,.64,.32,.59,'#e9cbad');
   add(i*1.85*s,h*.476,.086,1.42*s,h*.768,.142,'#395566');
   for(let j=-1;j<=1;j++)add((i*1.85+j*.46)*s,h*.476,.18,.042,h*.768,.05,steel);
   for(let j=0;j<=10;j++)add(i*1.85*s,h*(.092+j*.0768),.18,1.43*s,.039,.047,steel);
  }
  add(0,h*.816,.09,2.32*s,h*.087,.129,'#3e5c67');
  for(let j=-2;j<=2;j++)add(j*.46*s,h*.816,.18,.043,h*.087,.05,steel);
  add(0,h*.778,.17,2.32*s,.057,.064,steel);
  add(0,h*.768,.12,1.75*s,.15,.16,cream);
 });
 if(side<0)return;
 // Burgundy link roof around the southeast corner. Keep the stairs clear.
 const v=d/2+1.66;
 part(.95,2.61,v,w+2.7,.27,2.42,tile);
 part(.95,2.45,v,w+2.68,.07,2.39,'#d2b595');
 for(let j=0;j<=8;j++)part(-w/2+.46+j*(w-2.23)/8,1.08,v+1,.13,2.85,.13,cream);
 part(w/2+1.32,2.6,.29,1.94,.27,d+.5,tile);
 for(const k of [-3.44,.16,3.93,6.72])part(w/2+2.09,1.07,k,.154,2.87,.154,cream);
}

// Night panes follow the tall windows rather than generic lecture strips.
export function libraryLights(p,window,w,d,h,side){
 if(!side)return;
 bays(w,d,side,(x,z,dx,dz,sign,s)=>{
  const pos=(a,b)=>p(x+a*s*dx+dz*.165*sign,b,z+a*s*dz+dx*.165*sign);
  for(const k of [-1,1])for(let j=0;j<5;j++){
   if((Math.round(x)+j*3+k)%4===0)continue;
   const y=h*(.1+j*.1536);
   window(pos(k*1.85-.67,y),pos(k*1.85+.67,y),h*.139,.66);
  }
 });
}

export function stairTreads(level,points=librarySteps){
 const [[x,z],[,end]]=points;
 // Carry the upper terrace across the gentle bank, then descend in
 // two uniform flights. Both ends meet the original paths.
 const start=z+.9,foot=end-.42,top=level(x,start)+.088;
 const count=6,run=.305,rest=.98,first=foot-2*count*run-rest;
 const rise=(top-level(x,foot)-.09)/(2*count+1);
 const treads=[[x,start,first,top]];
 let a=first;
 for(let i=1;i<=2*count+1;i++){
  const b=a+(i===count+1?rest:run);
  treads.push([x,a,b,top-i*rise]);
  a=b;
 }
 return treads;
}

export function terraceStairs(plan,box,face,level){
 const walk=plan.roads.find(r=>r[3]==='library-steps');
 if(!walk)return;
 const steps=stairTreads(level,walk[1]);
 const ramp=plan.roads.find(r=>r[3]==='library-ramp')?.[1];
 if(ramp){
  // Return the landing rail across the uphill edge, leaving the right exit clear.
  for(const side of [-1,1]){
   let prev;
   for(let i=0;i<ramp.length-1;i++){
    const [x,z]=ramp[i],a=ramp[Math.max(0,i-1)],b=ramp[Math.min(i+1,ramp.length-1)];
    const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
    if(!i&&side<0)prev=[x-.94,steps[0][3]+.78,z+.9];
    const u=x-side*.93*Math.sin(angle)+(i===0?side*.94:0),v=z+side*.93*Math.cos(angle);
    const y=level(u,v),at=[u,y+.79,v];
    box(u,y+.37,v,.056,.85,.056,'#697a7c');
    if(prev)rod(face,prev,at,.063,'#768688');
    prev=at;
   }
  }
 }
 for(const [x,a,b,y] of steps){
  const depth=Math.max(.42,y-level(x,b)+.24);
  box(x,y-depth/2,(a+b)/2,1.92,depth,b-a+.005,'#d4c8b7');
  box(x,y-.041,b,1.91,.075,.038,'#f5e8cc');
 }
 for(const side of [-1,1]){
  let prev;
  for(let i=0;i<steps.length;i++){
   const [x,a,b,y]=steps[i],u=x+side*.94;
   box(u,y-.096,(a+b)/2,.14,.44,b-a+.007,'#baaca1');
   const n=Math.ceil((b-a)/1.6);
   if(n>1||i%3===0||i===steps.length-1)for(let j=0;j<=(n>1?n:0);j++){
    const at=[u,y+.78,n>1?a+j*(b-a)/n:(a+b)/2];
    box(u,y+.39,at[2],.05,.82,.05,'#667477');
    if(prev)rod(face,prev,at,.062,'#879699');
    prev=at;
   }
  }
 }
}
