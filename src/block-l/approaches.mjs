import {campusSiteHeight} from "../campus-height.mjs";
import {riseWest,riseYard,top} from "./placement.mjs";
import {CT,MT,PL,RB,SH,boxes} from "./kit.mjs";
const cream=0xe3dcca;
function approaches(k){
 const {a,box,bar,solid,support,horizontal,counts}=k,low=a.highRelief?campusSiteHeight("yum-c-landing")-top:0,yard=a.highRelief?campusSiteHeight("yum-yard-landing")-top:0;
 k.set(SH);const flat=(id,x0,x1,z0,z1,y)=>{box((x0+x1)/2,y-.109,(z0+z1)/2,x1-x0,.21,z1-z0,0xb6b3a6,CT);horizontal(x0,x1,z0,z1,y,0xf6f2e8);support(id,x0,x1,z0,z1,y);};
 flat("yum-c-tile",-68.02,-65.76,2.06,6.95,low);flat("yum-c-foot",-68.02,-64.9,6.95,9.27,low);
 for(const [x,z] of [[-67.97,2.11],[-65.85,2.11],[-67.97,5.84],[-65.85,5.84],[-67.97,9.22],[-65.06,9.22],[-65.06,7]]){boxes(k,[[x,low+1.4,z,.087,2.8,.087,cream,MT],[x,low+.17,z,.158,.34,.158,0xb2aa96,CT]]);solid(x,z,.163,.163);}
 for(const [x,z,len,sd] of [[-67.97,6.55,5.32,1],[-65.85,4.48,4.8,1],[-66.56,9.21,2.78,0]]){
  const w=sd?.074:len,d=sd?len:.074;solid(x,z,w,d);boxes(k,[[x,low+.06,z,w,.12,d,0x777368,CT],[x,low+.41,z,w,.051,d,0xd8d6b5,MT],[x,low+.81,z,w,.051,d,0xd8d6b5,MT]]);
  for(let i=0;i<4;i++)box(x+(1-sd)*(i/3-.5)*len,low+.427,z+sd*(i/3-.5)*len,.048,.86,.048,0xc5c6ac,MT);
 }
 const ox=[0xb44932,0xb04a36,0x9f412e,0xa54431];
 function hood(x0,x1,z0,z1,y,i){
  const x=(x0+x1)/2,z=(z0+z1)/2,w=x1-x0,d=z1-z0,n=Math.ceil(w/.24),ln=Math.ceil(w/.251);
  boxes(k,[[x,y-.102,z,w,.112,d,0xd5d1c9],[x,y-4e-3,z,w+.1,.07,d+.08,ox[i%4],RB],[x,y-.224,z,.062,.152,d,0xc4c4af]],MT);
  for(const s of [-1,1]){boxes(k,[[x,y-.14,z+s*(d*.5+.027),w+.12,.32,.055,0x98473a],[x+s*(w*.5+.025),y-.14,z,.046,.32,d,0x8b4035]],MT);for(let j=0;j<n;j++)box(x0+w*(j+.5)/n,y-.14,z+s*(d*.5+.065),.021,.3,.018,0x76352c,MT);}
  for(let j=0;j<ln;j++)box(x0+w*(j+.5)/ln,y+.045,z,.018,.035,d+.08,0xc35d3d,MT);
 }
 hood(-68.18,-65.62,1.92,6.76,low+2.91,0);hood(-68.18,-64.46,6.71,9.49,low+2.95,1);
 if(a.highRelief)for(const q of [riseWest,riseYard])a.terrainCut?.({...q,id:q.id+"-cut"});
 function steps(sp,lo,west){
  const cnt=west?12:10,len=west?sp.w:sp.d,wd=west?sp.d:sp.w,ld=west?.68:0,tl=west?.85:0,md=west?1.18:0,tr=(len-ld-tl-md)/cnt,dy=-lo/cnt,A=west?sp.x-len/2:sp.z+len/2;
  const lv=i=>lo+i*dy,loc=(u,v)=>west?[A+u,sp.z+v]:[sp.x+v,A-u],spn=(du,dv)=>west?[du,dv]:[dv,du];
  const pl=(u,v,y,l,w,h,c,s=CT)=>{const [x0,z0]=loc(u,v),[dx,dz]=spn(l,w);box(x0,y,z0,dx,h,dz,c,s);};
  const seg=(id,u,l,h,isT=false)=>{
   const [x,z]=loc(u+l*.5,0),[w,d]=spn(l,wd),dp=h-lo+.29;box(x,h-dp*.5-2e-3,z,w,dp,d,0xbebbae,CT);horizontal(x-w/2,x+w/2,z-d/2,z+d/2,h,isT?0xe2e0dc:0xfcf6eb);support(`${sp.id}-${id}`,x-w/2,x+w/2,z-d/2,z+d/2,h,{stair:isT});
   if(isT){pl(u+.032,0,h+3e-3,.06,wd-.19,5e-3,0x737366,MT);pl(u+.085,0,h+3e-3,.016,wd-.19,5e-3,0xaaa480,MT);for(const s of [-1,1])pl(u+l*.5,s*(wd/2-.081),h+.065,l,.147,.129,0xe3e0d0);counts.risers++;}
  };
  if(ld)seg("start",0,ld,lo);if(md)seg("landing",ld+tr*6,md,lv(6));if(tl)seg("head",len-tl,tl,0);
  for(let i=0;i<cnt;i++)seg(String(i+1).padStart(2,"0"),ld+i*tr+(i>=6?md:0),tr,lv(i+1),true);
  for(const s of [-1,1]){
   const v=s*(wd*.5-.069),[x,z]=loc(len/2,v),[w,d]=spn(len,.139);solid(x,z,w,d);
   const post=(u,y,h=.92)=>{pl(u,v,y+h/2-.074,.063,.074,h+.164,cream,MT);if(west&&h>1.7)pl(u,v,y+.085,.156,.155,.226,0xb3ad9c,MT);};
   const rl=(u0,u1,h0,h1,n)=>{const [x0,z0]=loc(u0,v),[x1,z1]=loc(u1,v);for(const [h,r] of [[.42,.038],[.899,.058]])bar([x0,h0+h,z0],[x1,h1+h,z1],r,cream,MT,r,"stem");for(let i=0;i<n;i++)post(u0+(u1-u0)*i/n,h0+(h1-h0)*i/n);};
   if(west){for(const r of [[0,ld,lo,lo,1],[ld,ld+6*tr,lo,lv(6),3],[ld+6*tr,ld+6*tr+md,lv(6),lv(6),1],[ld+6*tr+md,len-tl,lv(6),0,3],[len-tl,len,0,0,1]])rl(...r);post(len,0);for(const [u,y] of [[.61,lo],[ld+6*tr+.13,lv(6)],[len-tl,0]])post(u,y,2.94);}
   else{rl(0,len,lo,0,5);post(len,0);}
  }
  if(west)for(let i=0;i<5;i++){const u=len/5,st=A+u*i,h=lv(Math.min(12,i*3+1))+3;hood(st-.048,st+u+.056,sp.z-1.4,sp.z+1.4,h,i);if(i){const g=Math.max(.06,lv(Math.min(12,i*3+1))-lv((i-1)*3+1));box(st,h-.08-g*.5,sp.z,.036,g+.08,2.8,0x9c412d,RB);}}
 }
 steps(riseWest,low,true);steps(riseYard,yard,false);flat("yum-yard-foot",-57.07,-54.52,24.54,25.99,yard);
 if(a.highRelief){boxes(k,[[-65.26,low+.306,5.83,.495,.81,.48,0x2e7654,PL],[-65.26,low+.745,5.83,.545,.095,.515,0xe6b833,PL],[-65.26,low+.578,6.074,.24,.16,.012,0xe6e1be]]);solid(-65.26,5.83,.545,.515);}
}
export{approaches};
