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
 const [[x,z],[,foot]]=points;
 const start=z+.96,top=level(x,z-.96)+.09;
 const count=10,run=.30,first=foot-count*run;
 // The toe is the eleventh rise, not an additional .07 m lip.
 // Distribute the existing total height evenly while retaining the marked
 // foot, ten tread runs, top landing and the east/north connection.
 const rise=(top-level(x,foot))/(count+1);
 const steps=[[x,z-.96,first,top]];
 for(let i=0;i<count;i++){
  const a=first+i*run;
  steps.push([x,a,a+run,top-(i+1)*rise]);
 }
 return steps;
}

// Structural surfaces, rails and walking supports share the same coordinates.
// The upper landing turns east once, then the path bends north at the tree.
export function terraceStairs(plan,box,face,level,support=()=>{},block=()=>{}){
 const walk=plan.roads.find(r=>r[3]==='library-steps');
 const ramp=plan.roads.find(r=>r[3]==='library-ramp')?.[1];
 if(!walk||!ramp)return;
 const steps=stairTreads(level,walk[1]),[x,back,first,top]=steps[0];
 const z=back+.96,r=.96,ex=ramp[1][0],north=ramp[2][1];
 const steel='#667477',stone='#d4c8b7';
 function rail(a,b){
  const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
  const n=Math.ceil(len/1.48);
  for(let i=0;i<=n;i++){
   const [u,h,v]=a.map((k,j)=>k+(b[j]-k)*i/n);
   box(u,h+.4,v,.055,.83,.055,steel);
  }
  for(const height of [.45,.83])rod(face,[a[0],a[1]+height,a[2]],[b[0],b[1]+height,b[2]],.053,steel);
  block((a[0]+b[0])/2,(a[2]+b[2])/2,len,.075,Math.atan2(-dz,dx),{minY:Math.min(a[1],b[1])-.85,maxY:Math.max(a[1],b[1])+.86});
 }
 steps.forEach(([u,a,b,y],i)=>{
  const depth=Math.max(.38,y-level(u,b)+.28);
  box(u,y-depth/2,(a+b)/2,2*r,depth,b-a,stone);
  box(u,y-.04,b,1.91,.075,.038,'#f5e8cc');
  support({id:'m-link-step-'+i,x:u,z:(a+b)/2,w:2*r,d:b-a,y,priority:45,stair:true});
 });
 const [, ,foot,base]=steps.at(-1);
 for(const side of [-1,1]){
  const u=x+side*.93;
  rail([u,top,z+side*.93],[u,top,first]);
  rail([u,top,first],[u,base,foot]);
 }
 const bend=top+.23,finish=level(ex,north)+.07;
 function slab(id,left,right,lo,hi,h,slopeX=0,slopeZ=0){
  const point=(u,v)=>[u,h+(u-left)*slopeX+(v-lo)*slopeZ,v];
  const p=[point(left,lo),point(left,hi),point(right,hi),point(right,lo)];
  face(...p,stone);
  for(let i=0;i<4;i++){
   const a=p[i],b=p[(i+1)%4],bottom=([u,y,v])=>[u,y-1.1,v];
   face(a,b,bottom(b),bottom(a),'#bcaf9f');
  }
  support({id:'m-link-'+id,x:(left+right)/2,z:(lo+hi)/2,w:right-left,d:hi-lo,
   y:(p[0][1]+p[2][1])/2,slopeX,slopeZ,priority:45});
 }
 slab('east',x+r,ex-r,z-r,z+r,top,(bend-top)/(ex-x-2*r));
 slab('turn',ex-r,ex+r,z-r,z+r,bend);
 slab('north',ex-r,ex+r,north,z-r,finish,0,(bend-finish)/(z-r-north));
 for(const side of [-1,1]){
  const a=z+side*.93,u=ex+side*.93;
  rail([x+side*.93,top,a],[u,bend,a]);
  rail([u,bend,a],[u,finish,north]);
 }
}
