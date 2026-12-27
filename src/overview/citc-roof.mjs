import {CITC_ORIGINAL,citcInset} from '../citc-setback.mjs';
import {ARRIVAL_ANCHORS} from '../campus-packs/campus-arrivals.mjs';
import {SKY,roofAt} from '../campus-packs/citc-optics.mjs';

const [X,Z]=citcInset(...CITC_ORIGINAL),[cx,cz]=citcInset(-124.5,118.8),ang=ARRIVAL_ANCHORS[2].angle,c=Math.cos(ang),s=Math.sin(ang);
export const citcRoofLocal=(u,v)=>[X+c*u+s*v-cx,Z+c*v-s*u-cz];
const corners=[SKY.lo,SKY.hi].flatMap(u=>[SKY.b,SKY.f].map(v=>citcRoofLocal(u,v)));
export const citcRoofBounds=Object.freeze({
 left:Math.min(...corners.map(p=>p[0])),right:Math.max(...corners.map(p=>p[0])),
 top:Math.min(...corners.map(p=>p[1])),bottom:Math.max(...corners.map(p=>p[1]))
});
export function citcOverviewRoof(w,d,h,part,pos,face){
 const px=(w-.8)/Math.max(1,Math.floor(w/3.2)),pz=(d-1)/Math.max(1,Math.floor(d/2)),g=.15,b=citcRoofBounds;
 const minX=-w/2+.4,maxX=w/2-.4,minZ=-d/2+.5,maxZ=d/2-.5;
 const bank=(l,r,lo,hi)=>{
  if(r-l<1.1||hi-lo<1.1)return;
  const cols=Math.max(1,Math.floor((r-l)/px+1e-8)),rows=Math.max(1,Math.floor((hi-lo)/pz+1e-8)),dx=(r-l)/cols,dz=(hi-lo)/rows;
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++)part(l+dx*(j+.5),h+.43,lo+dz*(i+.5),dx-.1,.28,dz-.12,'#486886');
 };
 bank(minX,maxX,minZ,b.top-g);bank(minX,maxX,b.bottom+g,maxZ);bank(minX,b.left-g,b.top-g,b.bottom+g);bank(b.right+g,maxX,b.top-g,b.bottom+g);
 const eave=h+.19,n=12,bays=SKY.bays,du=(SKY.hi-SKY.lo)/n,dv=(SKY.f-SKY.b)/bays;
 const p=(u,v,o=0)=>{const [a,z]=citcRoofLocal(u,v);return pos(a,eave+roofAt((u-SKY.lo)/(SKY.hi-SKY.lo))-SKY.base+o,z);};
 const quad=(a,lo,U,hi,col,o=0)=>face(p(a,lo,o),p(a,hi,o),p(U,hi,o),p(U,lo,o),col);
 for(let i=0;i<n;i++)for(let j=0;j<bays;j++){const a=SKY.lo+du*i,lo=SKY.b+dv*j;quad(a,lo,a+du,lo+dv,(i+j)%3?'#82aab8':'#a6c6cc');}
 for(let i=0;i<=n;i+=2){const u=SKY.lo+du*i;quad(Math.max(SKY.lo,u-.045),SKY.b,Math.min(SKY.hi,u+.045),SKY.f,'#d4e1df',.021);}
 for(let j=0;j<=bays;j++){const v=SKY.b+dv*j,B=Math.max(SKY.b,v-.035),F=Math.min(SKY.f,v+.035);for(let i=0;i<n;i++){const u=SKY.lo+du*i;quad(u,B,u+du,F,'#d4e1df',.021);}}
 for(const v of [SKY.b,SKY.f])for(let i=0;i<n;i++){const u=SKY.lo+du*i,U=u+du,base=a=>{const [x,z]=citcRoofLocal(a,v);return pos(x,eave-.01,z);};face(base(u),base(U),p(U,v),p(u,v),'#9cbdc3');}
}
