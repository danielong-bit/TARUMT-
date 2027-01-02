import {YUM_SERVICE_STALLS} from "./counters.mjs";
import {radius as playerRadius} from "../motion.mjs";
export const YUM_QUEUE_PERSON_RADIUS=.34;
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),smooth=x=>{const v=clamp(x,0,1);return v*v*(3-2*v);};
const floorAt=(f,x,z)=>f.at(x,z).find(s=>/^yum-rear(?:-\d+)?$/.test(s.id));
/** @param {readonly number[]} stall */
function wp(stall,u,v){
 const [,x,z,,y]=stall;
 return {x:x+Math.cos(y)*u+Math.sin(y)*v,z:z-Math.sin(y)*u+Math.cos(y)*v};
}
export const yumServiceOpen=h=>h==null||((h%24+24)%24>=7.5&&(h%24+24)%24<17);
export function locateYumQueues(mv){
 const out=[];for(const ly of YUM_SERVICE_STALLS.filter(([id])=>id===3||id===1)){
  const [stall,,,,yaw]=ly,line=[];for(let pos=0;pos<2;pos++){const p=wp(ly,.63,.97+pos*.94),fl=floorAt(mv.field,p.x,p.z),ft={bodyHeight:1.76};if(!fl||!mv.place(ft,{...p,id:fl.id}))break;line.push({kind:"queue",label:"Yum Yum \xB7 food queue",x:ft.x,z:ft.z,y:ft.y,heading:yaw+Math.PI,stall,position:pos});}
  if(line.length===2&&Math.abs(line[0].y-line[1].y)<.01)out.push(...line);
 }return out;
}
export const yumQueueScheduled=(hr,st)=>yumServiceOpen(hr)&&(!st.position||hr==null||((hr%24+24)%24>=10.5&&(hr%24+24)%24<16));
export const yumQueueMayDraw=(d,sep,was)=>sep>=.75||d>=.69||was&&d>=.49;
export function yumQueueBeat(st,time,red=false){
 const clk=red?0:time,t=((clk+st.stall*1.71+st.position*3.1)%16+16)%16,ord=!st.position,lf=ord?smooth((t-1.2)/1.1)*(1-smooth((t-4.9)/1.1)):smooth((t-8)/1.2)*(1-smooth((t-11)/1.1))*.65;
 return{action:ord?(lf>.2?"placing an order":t<8?"collecting lunch":"reading the menu"):(lf>.2?"checking time":"waiting to order"),lift:lf,look:(red?0:Math.sin(t*.29))*.14,breath:red?0:Math.sin(clk*1.45+st.stall)*.009};
}
export function yumQueueStepClear(st,en,actors,br=playerRadius){
 const dx=en.x-st.x,dz=en.z-st.z,l2=dx*dx+dz*dz;if(l2<1e-12)return true;const rr=(br+YUM_QUEUE_PERSON_RADIUS)**2;
 for(const a of actors){
  if(a.role!=="queue"&&a.kind!=="queue"||Math.abs(a.y-st.y)>.75&&Math.abs(a.y-en.y)>.75)continue;
  const ax=st.x-a.x,az=st.z-a.z,bx=en.x-a.x,bz=en.z-a.z,at=ax*ax+az*az;if(at<rr&&bx*bx+bz*bz>=at&&ax*dx+az*dz>=0)continue;
  const f=clamp(-(ax*dx+az*dz)/l2,0,1),x=ax+f*dx,z=az+f*dz;if(x*x+z*z<rr-1e-8)return false;
 }return true;
}
export function resolveYumQueueStep(mv,pl,bf,actors){
 if(!bf||!actors.length||yumQueueStepClear(bf,pl,actors))return false;
 const dx=pl.x-bf.x,dz=pl.z-bf.z,alts=[{...bf},{...bf}];mv.move(alts[0],dx,0);mv.move(alts[1],0,dz);
 const r=alts.filter(p=>yumQueueStepClear(bf,p,actors)).sort((a,b)=>Math.hypot(b.x-bf.x,b.z-bf.z)-Math.hypot(a.x-bf.x,a.z-bf.z))[0]??bf;
 for(const k of ["x","y","z","supportId","groundSkin"])pl[k]=r[k];return true;
}
export function yumStaffPose(t,ph,red=false){
 const a=(red?0:t)*1.46+ph,tr=smooth((Math.sin(a)+.45)/1.28),lf=.5+.5*Math.sin(a-.12);
 return{right:[-.13+.043*Math.sin(a*2)+.193*tr,1.267+.112*lf,-.336+.041*Math.cos(a)],left:[.166+.012*Math.sin(a*.8),1.209+.009*Math.cos(a),-.318],head:.075+.095*lf,turn:.16*Math.sin(a)-.04};
}
export function installYumStaff(T,host,mv,lite,red){
 const staff=new T.Group();staff.name="Block L / active food service";host.add(staff);staff.visible=false;
 const geo={box:new T.BoxGeometry(),sphere:new T.SphereGeometry(1,lite?8:12,8),cyl:new T.CylinderGeometry(1,1,1,8)},mat=new T.MeshStandardMaterial({roughness:.76}),col=new T.Color(),ws=[],parts=[];
 const cols={skinA:0xb58463,skinB:0xcba080,hair:0x252323,shirtA:0xe3e6e2,shirtB:0x769797,apronA:0x25554b,apronB:0x424751,trousers:0x292e35,shoe:0x1c2329,cap:0xe9e5d9,mask:0xd3e7df,steel:0x939fa8,wood:0x935e3d,eye:0x352827,plate:0xf0e8da,rice:0xffebbc,food:0xb25a25};
 const up=new T.Vector3(0,1,0),va=new T.Vector3(),vb=new T.Vector3(),v=new T.Vector3(),loc=new T.Matrix4();
 const msh=(par,kd,mt,x,y,z,w,h,d)=>{const m=new T.Object3D();m.position.set(x,y,z);m.scale.set(w,h,d);parts.push({kd,mt,m,par});return m;};
 const lnk=(m,A,B,r)=>{va.fromArray(A);vb.fromArray(B);v.subVectors(vb,va);m.position.copy(va).addScaledVector(v,.5);m.scale.set(r,v.length(),r);m.quaternion.setFromUnitVectors(up,v.normalize());};
 const bind=wk=>{
  const bt=Object.entries(geo).map(([kd,g])=>{const ls=parts.filter(p=>p.kd===kd),dr=new T.InstancedMesh(g,mat,ls.length);dr.name="Yum Yum / "+kd;dr.instanceMatrix.setUsage(T.DynamicDrawUsage);ls.forEach(({mt},i)=>dr.setColorAt(i,col.set(cols[mt])));wk.add(dr);return{dr,ls};});
  parts.length=0;return{bt,upd(){for(const {dr,ls} of bt){for(let i=0;i<ls.length;i++){const {m,par}=ls[i];m.updateMatrix();dr.setMatrixAt(i,par===wk?m.matrix:loc.multiplyMatrices(par.matrix,m.matrix));}dr.instanceMatrix.needsUpdate=true;dr.boundingBox=dr.boundingSphere=null;}}};
 };
 for(const ly of YUM_SERVICE_STALLS.filter(([id])=>id===3||id===1)){
  const [id,,,w,yaw]=ly,p=wp(ly,-.36,-.62),fl=floorAt(mv.field,p.x,p.z);if(!fl||w<2.3)continue;
  const wk=new T.Group(),at=wp(ly,-.36,0),hd=new T.Group(),ds=new T.Group(),sk=id===1?"skinB":"skinA",ap=id===1?"apronB":"apronA",sh=id===1?"shirtB":"shirtA";
  wk.name="Yum Yum / preparation worker "+id;wk.position.set(at.x,fl.y,at.z);wk.rotation.y=yaw;staff.add(wk);hd.position.set(0,1.648,-.607);
  for(const r of [[wk,"sphere","trousers",0,.834,-.636,.174,.155,.117],[wk,"sphere",sh,0,1.205,-.62,.201,.314,.124],[wk,"box",ap,0,1.185,-.502,.312,.5,.045],[wk,"box",ap,0,.888,-.495,.335,.13,.035],[wk,"cyl",sk,0,1.525,-.62,.063,.143,.067],[hd,"sphere",sk,0,0,0,.111,.151,.106],[hd,"sphere","hair",0,.067,-.031,.114,.099,.097],[hd,"cyl","cap",0,.124,-.008,.119,.075,.116],[hd,"box","cap",0,.106,.085,.19,.023,.092],[hd,"sphere",sk,0,-.015,.103,.02,.025,.022],[hd,"box","mask",0,-.068,.081,.157,.065,.038],[ds,"cyl","plate",0,0,0,.109,.024,.109],[ds,"sphere","rice",-.022,.014,0,.056,.029,.057],[ds,"sphere","food",.051,.014,.007,.031,.021,.048]])msh(...r);
  const arms=[-1,1].map(s=>{for(const r of [[wk,"cyl","trousers",s*.091,.413,-.64,.073,.755,.074],[wk,"sphere","shoe",s*.092,.075,-.595,.086,.075,.14],[wk,"box",ap,s*.1,1.462,-.525,.034,.13,.034],[hd,"sphere",sk,s*.108,-.002,-.002,.021,.034,.021],[hd,"sphere","eye",s*.043,.011,.091,.012,.008,.008]])msh(...r);return{s,sl:msh(wk,"cyl",sh,0,0,0,1,1,1),fa:msh(wk,"cyl",sk,0,0,0,1,1,1),hn:msh(wk,"sphere",sk,0,0,0,.044,.035,.071)};});
  const ut=msh(wk,"cyl","wood",0,0,0,.011,.18,.011),sc=msh(wk,"sphere","steel",0,0,0,.035,.012,.049);wk.visible=false;ws.push({wk,hd,arms,ut,sc,ds,ph:id*.91,rn:bind(wk)});
 }
 let last=-Infinity,on=false;
 return{
  tick(t,p,era,hr,en=true,reduced=red){
   const vis=en&&era<.45&&yumServiceOpen(hr)&&Math.abs(p.y-(ws[0]?.wk.position.y??0))<5&&Math.hypot(p.x+58.28,p.z+13)<22;staff.visible=vis;if(!vis){on=false;return;}if(on&&(reduced||t-last<1/12))return;last=t;on=true;
   for(const w of ws){const ps=yumStaffPose(t,w.ph,reduced);w.wk.visible=true;w.hd.rotation.set(ps.head,ps.turn,0);w.hd.updateMatrix();w.ds.position.set(ps.left[0],ps.left[1]+.041,ps.left[2]+.074);w.ds.updateMatrix();for(const a of w.arms){const wr=a.s<0?ps.right:ps.left;lnk(a.sl,[a.s*.188,1.42,-.62],[a.s*.205,1.18,-.5],.058);lnk(a.fa,[a.s*.205,1.18,-.5],wr,.038);a.hn.position.fromArray(wr);}const [x,y,z]=ps.right,ed=[x,y-.074,z+.105];lnk(w.ut,ps.right,ed,.012);w.sc.position.fromArray(ed);w.rn.upd();}
  },
  hide(){staff.visible=false;on=false;},stats:()=>({workers:ws.length,visible:staff.visible?ws.length:0}),
  dispose(){staff.removeFromParent();for(const g of Object.values(geo))g.dispose();for(const w of ws)for(const {dr} of w.rn.bt)dr.dispose();mat.dispose();}
 };
}
