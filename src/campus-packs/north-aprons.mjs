// Render-only repair on ray-tested game footprints. The walking
// field, collider count, ecology rectangles and teaching-wing counts do not
// change. These are sealed map shells, not measured façades or added floors.
import {campusProfile} from '../campus-height.mjs';

// Existing horizontal map anchors, not new waypoints. Q/R/S/W/X/Y/K/PA,
// DK C/D/E. Scope each correction to the shells with failed apron tests.
const wings=new Set([462.9,570.5,980.9,1028,1034.4,1070.2,841.4,123.6,118.9,254.4,297.9,1131]);
const halls=new Set([
 1021.1,648.4,696.4,
 645,700, // paired exterior footprints: DK W/X and DK Z/Y
 1150.2,1219,1275.3 // the three paired halls on the southeast slope
]);

// Keep a private BoxGeometry and its original transform for the ecology pass,
// but use only a narrow rim: a full rectangular tessellation is never visible
// through the solid building. Local Y is pre-bent; gradeLegacyScene skips it.
function drawRim(T,a,base,theta,w,d,W,D,color,top,height,label){
 const thick=.104,cy=top-thick/2,[cx,cz]=base.point(0,0);
 const deck=a.box(cx,cy,cz,W,thick,D,a.mat('Infill slab',color),theta);
 if(!deck?.isMesh)return;
 const g=new T.BoxGeometry(),pos=[],uv=[],idx=[];
 function corner([x,z,y],offset){
  pos.push(x/W,(y+offset-cy)/thick,z/D);
  uv.push((x+W/2)/W,(z+D/2)/D);
 }
 const ix=w/2-.046,iz=d/2-.046;
 const corners=[[-1,1],[1,1],[1,-1],[-1,-1]];
 for(let edge=0;edge<4;edge++){
  const [x,z]=corners[edge],[X,Z]=corners[(edge+1)%4];
  // Coalesce straight runs on both lips of the strip; keep the original
  // vertices at curved shoulders. Also bound the non-planar quad's
  // diagonal error: even two straight edges can twist in opposite ways.
  const length=edge%2?D:W, n=Math.ceil(length/.39), rings=[];
  const at=(x,z)=>[x,z,height(x,z)];
  for(let i=0;i<=n;i++){
   const u=x+(X-x)*i/n,v=z+(Z-z)*i/n;
   rings.push([at(u*W/2,v*D/2),at(u*ix,v*iz)]);
  }
  function flat(i,j){
   if(length*(j-i)/n>3.1)return false;
   const A=rings[i],B=rings[j],twist=Math.abs(A[0][2]-A[1][2]-B[0][2]+B[1][2])*.25;
   for(let k=i+1;k<j;k++)for(let side=0;side<2;side++){
    const y=A[side][2]+(B[side][2]-A[side][2])*(k-i)/(j-i);
    if(Math.abs(y-rings[k][side][2])+twist>.0035)return false;
   }
   return true;
  }
  for(let i=0;;){
   const [outer,inner]=rings[i],p=pos.length/3;
   corner(outer,.037);corner(inner,.037);
   // Outer return has its own split normal; it dies below the ground.
   corner(outer,-.142);corner(outer,.037);
   if(i)idx.push(p-4,p,p+1,p-4,p+1,p-3,p-2,p+2,p+3,p-2,p+3,p-1);
   if(i===n)break;
   let next=i+1;
   while(next<n&&flat(i,next+1))next++;
   i=next;
  }
 }
 g.clearGroups();g.setIndex(idx);g.deleteAttribute('normal');
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 deck.geometry=g;deck.name='North plinth / '+label;deck.userData.leaveUnchanged=true;
}

// On a hillside, fix all parts of ONE opaque shell to the same datum so
// its windows stay in their openings. Downhill faces have a closed retaining
// skirt; all joints remain strictly inside the player's .31 collision margin.
function skirt(b,w,d,depth,datum,height){
 const y=-depth/2;
 b.put(0,y,0,w+.031,depth+.06,d+.031,'#8f8777');
 b.put(0,.038,0,w+.19,.15,d+.19,'#bebbb0');
 const rows=Math.floor((depth-.24)/1.05);
 for(let i=1;i<=rows;i++)b.put(0,-1.05*i,0,w+.083,.046,d+.083,'#686a61');
 const panels=(span,face,swapped)=>{
  const n=Math.ceil(span/4.5);
  for(let j=0;j<=n;j++)for(const sign of [-1,1]){
   const s=(span-.19)*(j/n-.5),v=(face/2+.053)*sign;
   const x=swapped?v:s,z=swapped?s:v;
   if(datum-height(x,z)>.65)b.put(x,y,z,.113,depth,.113,'#aaa391');
  }
 };
 panels(w,d,false);panels(d,w,true);
}

// A single site-pinned assembly, on top of the unchanged sloping grade.
// The runtime already supports per-instance grade anchors. The same pin is
// used by the title in the shared sign atlas, not just by the 3D sign back.
export function onNorthApron(T,a,kit,row,isHall=false){
 const [label,x,z,theta,w,d]=row;
 if(!(isHall?halls:wings).has(x))return kit.local(x,z,theta);
 // The flat fallback needs the same AC clearance, not a terrain correction.
 if(!a.highRelief||!T)return {...kit.local(x,z,theta),compactAc:true};
 const normal=kit.local(x,z,theta),height=(s,t)=>campusProfile(...normal.point(s,t));
 const W=w+(isHall?.69:.53),D=d+(isHall?.64:.84);
 let low=Infinity,high=-Infinity;
 const read=(s,t)=>{const y=height(s,t);low=Math.min(low,y);high=Math.max(high,y);};
 for(const sign of [-1,1]){
  const nx=Math.ceil(W/.5),nz=Math.ceil(D/.5);
  for(let i=0;i<=nx;i++)read(W*(i/nx-.5),sign*(d*.5+.54));
  for(let i=0;i<=nz;i++)read(sign*W*.5,D*(i/nz-.5));
 }
 // Leave room over the approach at the highest eave. A two-course plinth
 // is preferable to moving an entrance or introducing a fictitious floor.
 const datum=high-.125;
 const rigid=kit.local(x,z,theta,datum-height(0,0),true);
 skirt(rigid,w,d,Math.max(.34,datum-low+.28),datum,height);
 // The glass map already has a central sash. Only duplicate it as an
 // embossed bar on reachable eye-level glazing. Keep all transom texture.
 rigid.closePane=(u,v,row)=>row===0&&datum-height(u,v)<1.0;
 if(isHall)rigid.highSill=u=>datum-height(u,d/2+.32)>.27;
 rigid.slab=(s,t,W,D,c,h)=>drawRim(T,a,normal,theta,w,d,W,D,c,h,height,label||'return');
 rigid.compactAc=true;
 return rigid;
}
