// CITC has both the original glass atrium (TAR UC prospectus p.35) and
// photovoltaic panels (university energy page, installation Nov 2024).
// Retain the existing map wing envelope: only represent its rooftop surface.
import {CITC_ORIGINAL,citcInset} from '../citc-setback.mjs';
import {ARRIVAL_ANCHORS} from '../campus-packs/campus-arrivals.mjs';
import {SKY,roofAt} from '../campus-packs/citc-optics.mjs';
const [X,Z]=citcInset(...CITC_ORIGINAL),[cx,cz]=citcInset(-124.5,118.8);
const angle=ARRIVAL_ANCHORS[2].angle,c=Math.cos(angle),s=Math.sin(angle);
// Convert the existing walking kit local coordinates into the unchanged
// aerial main wing's local frame. The plan editor translates that whole wing.
export const citcRoofLocal=(u,v)=>[X+c*u+s*v-cx,Z+c*v-s*u-cz];
const corners=[SKY.lo,SKY.hi].flatMap(u=>[SKY.b,SKY.f].map(v=>citcRoofLocal(u,v)));
const bounds={left:Math.min(...corners.map(p=>p[0])),right:Math.max(...corners.map(p=>p[0])),
 top:Math.min(...corners.map(p=>p[1])),bottom:Math.max(...corners.map(p=>p[1]))};
export const citcRoofBounds=Object.freeze(bounds);
export function citcOverviewRoof(w,d,h,part,pos,face){
 const pitchX=(w-.8)/Math.max(1,Math.floor(w/3.2)),pitchZ=(d-1)/Math.max(1,Math.floor(d/2)),gap=.15;
 // Existing stylised panel pitch fitted into four non-overlapping solid
 // roof strips. A narrow flank can take one slightly shorter row; actual
 // PV count/position/sizes are inferred rather than measured.
 const minX=-w/2+.4,maxX=w/2-.4,minZ=-d/2+.5,maxZ=d/2-.5;
 const bank=(l,r,b,f)=>{
  if(r-l<1.1||f-b<1.1)return;
  const cols=Math.max(1,Math.floor((r-l)/pitchX+1e-8)),rows=Math.max(1,Math.floor((f-b)/pitchZ+1e-8)),dx=(r-l)/cols,dz=(f-b)/rows;
  for(let i=0;i<rows;i++)for(let j=0;j<cols;j++)part(l+dx*(j+.5),h+.43,b+dz*(i+.5),dx-.1,.28,dz-.12,'#486886');
 };
 bank(minX,maxX,minZ,bounds.top-gap);
 bank(minX,maxX,bounds.bottom+gap,maxZ);
 bank(minX,bounds.left-gap,bounds.top-gap,bounds.bottom+gap);
 bank(bounds.right+gap,maxX,bounds.top-gap,bounds.bottom+gap);
 // Preserve the walking roof's horizontal location and .877m arch rise.
 // Relative eave sits on this aerial wing's existing roof datum, which is
 // intentionally simplified (not a claim of absolute measured elevation).
 const eave=h+.19,n=12,bays=SKY.bays,du=(SKY.hi-SKY.lo)/n,dv=(SKY.f-SKY.b)/bays;
 const p=(u,v,offset=0)=>{const [a,b]=citcRoofLocal(u,v);return pos(a,eave+roofAt((u-SKY.lo)/(SKY.hi-SKY.lo))-SKY.base+offset,b);};
 const quad=(a,b,U,V,color,offset=0)=>face(p(a,b,offset),p(a,V,offset),p(U,V,offset),p(U,b,offset),color);
 // Broad glass panes use muted blue-grey and existing walking rib spacing.
 // Thin, batched line quads are enough for the simplified overview rather
 // than importing a full interior or transparent/shadow-heavy materials.
 for(let i=0;i<n;i++)for(let j=0;j<bays;j++){
  const a=SKY.lo+du*i,b=SKY.b+dv*j;
  quad(a,b,a+du,b+dv,(i+j)%3===0?'#a6c6cc':'#82aab8');
 }
 for(let i=0;i<=n;i+=2){const u=SKY.lo+du*i;quad(Math.max(SKY.lo,u-.045),SKY.b,Math.min(SKY.hi,u+.045),SKY.f,'#d4e1df',.021);}
 for(let j=0;j<=bays;j++){
  const v=SKY.b+dv*j,B=Math.max(SKY.b,v-.035),F=Math.min(SKY.f,v+.035);
  for(let i=0;i<n;i++){const u=SKY.lo+du*i;quad(u,B,u+du,F,'#d4e1df',.021);}
 }
 for(const v of [SKY.b,SKY.f])for(let i=0;i<n;i++){
  const u=SKY.lo+du*i,U=u+du,lo=p(u,v),hi=p(U,v),base=a=>{const [x,z]=citcRoofLocal(a,v);return pos(x,eave-.01,z);};
  face(base(u),base(U),hi,lo,'#9cbdc3');
 }
}
