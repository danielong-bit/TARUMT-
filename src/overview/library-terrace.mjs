import {rod} from './sports-detail.mjs';
import {librarySteps} from './arena-access.mjs';

const cream='#f5dfbf',rose='#bf7664',steel='#929c9b',tile='#894545';
const bays=(w,d,side,draw)=>{
 for(const a of [-1,1]){draw(a*w*.255,side*d/2,1,0,side,1.04);draw(a*w/2,0,0,1,a,.82);}
 draw(0,side*d/2,1,0,side,.78);
};
export function libraryFront(part,w,d,h,side){
 for(const [y,dw,bh,c] of [[h/2-1.4,0,h+2.8,cream],[h*.31-.91,.08,h*.62+1.82,rose],[h*.62,.2,.22,'#e5bba0'],[h-.46,.34,.35,cream],[.32,.17,.46,'#c39c7c']])
  part(0,y,0,w+dw,bh,d+dw,c);
 if(!side)return;
 bays(w,d,side,(x,z,dx,dz,sign,s)=>{
  const add=(a,b,q,l,m,n,c)=>part(x+a*dx+dz*q*sign,b,z+a*dz+dx*q*sign,dx?l:n,m,dx?n:l,c);
  for(const i of [-1,1]){
   add(i*3.54*s,h*.49,.14,.44,h*.98,.5,cream);add(i*3.54*s,h-.7,.16,.64,.32,.59,'#e9cbad');
   add(i*1.85*s,h*.476,.086,1.42*s,h*.768,.142,'#395566');
   for(let j=-1;j<=1;j++)add((i*1.85+j*.46)*s,h*.476,.18,.042,h*.768,.05,steel);
   for(let j=0;j<=10;j++)add(i*1.85*s,h*(.092+j*.0768),.18,1.43*s,.039,.047,steel);
  }
  add(0,h*.816,.09,2.32*s,h*.087,.129,'#3e5c67');
  for(let j=-2;j<=2;j++)add(j*.46*s,h*.816,.18,.043,h*.87*.1,.05,steel);
  add(0,h*.778,.17,2.32*s,.057,.064,steel);add(0,h*.768,.12,1.75*s,.15,.16,cream);
 });
 if(side<0)return;
 const v=d/2+1.66;
 part(.95,2.61,v,w+2.7,.27,2.42,tile);part(.95,2.45,v,w+2.68,.07,2.39,'#d2b595');
 for(let j=0;j<=8;j++)part(-w/2+.46+j*(w-2.23)/8,1.08,v+1,.13,2.85,.13,cream);
 part(w/2+1.32,2.6,.29,1.94,.27,d+.5,tile);
 for(const k of [-3.44,.16,3.93,6.72])part(w/2+2.09,1.07,k,.154,2.87,.154,cream);
}
export function libraryLights(p,window,w,d,h,side){
 if(!side)return;
 bays(w,d,side,(x,z,dx,dz,sign,s)=>{
  const pos=(a,b)=>p(x+a*s*dx+dz*.165*sign,b,z+a*s*dz+dx*.165*sign);
  for(const k of [-1,1])for(let j=0;j<5;j++)if((Math.round(x)+j*3+k)%4){
   const y=h*(.1+j*.1536);window(pos(k*1.85-.67,y),pos(k*1.85+.67,y),h*.139,.66);
  }
 });
}
export function stairTreads(level,pts=librarySteps){
 const [[x,z],[,foot]]=pts,top=level(x,z-.96)+.09,count=10,run=.3,first=foot-count*run,rise=(top-level(x,foot)-.07)/(count+1);
 const steps=[[x,z-.96,first,top]];
 for(let i=0;i<count;i++){const a=first+i*run;steps.push([x,a,a+run,top-(i+1)*rise]);}
 return steps;
}
export function terraceStairs(plan,box,face,level,support=()=>{},block=()=>{}){
 const walk=plan.roads.find(r=>r[3]==='library-steps'),ramp=plan.roads.find(r=>r[3]==='library-ramp')?.[1];
 if(!walk||!ramp)return;
 const steps=stairTreads(level,walk[1]),[x,back,first,top]=steps[0],z=back+.96,r=.96,ex=ramp[1][0],north=ramp[2][1];
 const rail=(a,b)=>{
  const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz),n=Math.ceil(len/1.48);
  for(let i=0;i<=n;i++){const [u,h,v]=a.map((k,j)=>k+(b[j]-k)*i/n);box(u,h+.4,v,.055,.83,.055,'#667477');}
  for(const h of [.45,.83])rod(face,[a[0],a[1]+h,a[2]],[b[0],b[1]+h,b[2]],.053,'#667477');
  block((a[0]+b[0])/2,(a[2]+b[2])/2,len,.075,Math.atan2(-dz,dx),{minY:Math.min(a[1],b[1])-.85,maxY:Math.max(a[1],b[1])+.86});
 };
 steps.forEach(([u,a,b,y],i)=>{
  const depth=Math.max(.38,y-level(u,b)+.28);
  box(u,y-depth/2,(a+b)/2,2*r,depth,b-a,'#d4c8b7');box(u,y-.04,b,1.91,.075,.038,'#f5e8cc');
  support({id:'m-link-step-'+i,x:u,z:(a+b)/2,w:2*r,d:b-a,y,priority:45,stair:true});
 });
 const [,,foot,base]=steps.at(-1),bend=top+.23,finish=level(ex,north)+.07;
 for(const s of [-1,1]){const u=x+s*.93;rail([u,top,z+s*.93],[u,top,first]);rail([u,top,first],[u,base,foot]);}
 const slab=(id,l,ri,lo,hi,h,sx=0,sz=0)=>{
  const pt=(u,v)=>[u,h+(u-l)*sx+(v-lo)*sz,v],p=[pt(l,lo),pt(l,hi),pt(ri,hi),pt(ri,lo)];
  face(...p,'#d4c8b7');
  for(let i=0;i<4;i++){const a=p[i],b=p[(i+1)%4];face(a,b,[b[0],b[1]-1.1,b[2]],[a[0],a[1]-1.1,a[2]],'#bcaf9f');}
  support({id:'m-link-'+id,x:(l+ri)/2,z:(lo+hi)/2,w:ri-l,d:hi-lo,y:(p[0][1]+p[2][1])/2,slopeX:sx,slopeZ:sz,priority:45});
 };
 slab('east',x+r,ex-r,z-r,z+r,top,(bend-top)/(ex-x-2*r));
 slab('turn',ex-r,ex+r,z-r,z+r,bend);
 slab('north',ex-r,ex+r,north,z-r,finish,0,(bend-finish)/(z-r-north));
 for(const s of [-1,1]){const a=z+s*.93,u=ex+s*.93;rail([x+s*.93,top,a],[u,bend,a]);rail([u,bend,a],[u,finish,north]);}
}
