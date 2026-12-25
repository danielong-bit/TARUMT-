// Merely indexes already-emitted walking surfaces: no terrain of its own.
// Cuts, level IDs and intentional profile-replacing aprons keep their precedence.
// Last datum is the Arena drop-off, just above the existing sign apron.
const DATUMS=[.066,.055,.037,.112,.121,.178,.078];
const kind=y=>{for(let k=0;k<DATUMS.length;k++)if(Math.abs(DATUMS[k]-y)<.000008)return k+1;return 0;};
const cell=4, key=(x,z)=>Math.floor(x/cell)*512+Math.floor(z/cell);
export function roadPlayerBed({kerbBase=null}={}){
 const bins=new Map();let total=0;
 // The render writer fans each polygon using Float32 world positions. Late
 // site installers register the exact same cap, never trim, paint or walls.
 function authoredFace(points,datum){
  const k=kind(datum); if(!k||points.length<3)return;
  const verts=points.map(p=>p.map(Math.fround));
  for(let i=1;i<verts.length-1;i++)indexTriangle(...verts[0],...verts[i],...verts[i+1],k);
 }
 function indexTriangle(x,y,z,bx,by,bz,cx,cy,cz,k,bevelLo=null,bevelHi=null){
  const u=bx-x,v=bz-z,w=cx-x,t=cz-z,det=u*t-v*w;
   if(Math.abs(det)<1e-5)return;
   const tri={x,y,z,u,v,w,t,inv:1/det,dy:by-y,dv:cy-y,k,bevelLo,bevelHi};
   const xs=[x,x+u,x+w],zs=[z,z+v,z+t];
   for(let xx=Math.floor(Math.min(...xs)/cell);xx<=Math.floor(Math.max(...xs)/cell);xx++)for(let zz=Math.floor(Math.min(...zs)/cell);zz<=Math.floor(Math.max(...zs)/cell);zz++){
    const key=xx*512+zz,a=bins.get(key);if(a)a.push(tri);else bins.set(key,[tri]);}
   total++;
 }
 function collect(pos0,pos1,idx,mat){
  const m=mat.elements; const tags=new Uint8Array(pos0.count),verts=new Float64Array(pos1.count*3);
  for(let i=0;i<pos1.count;i++){
   const b=3*i,x=pos1.getX(i),y=pos1.getY(i),z=pos1.getZ(i);
   tags[i]=kind(pos0.getY(i));verts[b]=m[0]*x+m[4]*y+m[8]*z+m[12];verts[b+1]=m[1]*x+m[5]*y+m[9]*z+m[13];verts[b+2]=m[2]*x+m[6]*y+m[10]*z+m[14];
  }
  const N=idx?.count??pos1.count;
  for(let i=0;i<N;i+=3){
   const A=idx?idx.getX(i):i,B=idx?idx.getX(i+1):i+1,C=idx?idx.getX(i+2):i+2;
   const a=3*A,b=3*B,c=3*C;let k=tags[A],bevelLo=null,bevelHi=null;
   if(!k||tags[B]!==k||tags[C]!==k){
    // Actual DTAR approach bevels only: never paint, walls or remote kerbs.
    if(![a,b,c].every(j=>verts[j]>=22&&verts[j]<=27&&verts[j+2]>=-35&&verts[j+2]<=-30))continue;
    const ys=[A,B,C].map(j=>pos0.getY(j));
    const band=[[.152,.178,6],[.108,.121,5]].find(([lo,hi])=>ys.every(h=>h>=lo-.000008&&h<=hi+.000008));
    if(!band||Math.max(...ys)-Math.min(...ys)<.000008)continue;
    [bevelLo,bevelHi,k]=band;
   }
   indexTriangle(verts[a],verts[a+1],verts[a+2],verts[b],verts[b+1],verts[b+2],verts[c],verts[c+1],verts[c+2],k,bevelLo,bevelHi);
  }
 }
 return {collect,authoredFace,get count(){return total;},at(x,z,g){
  const candidates=bins.get(key(x,z));if(!candidates)return null;let top=null;
  for(const tri of candidates){const X=x-tri.x,Z=z-tri.z,a=(X*tri.t-Z*tri.w)*tri.inv,b=(tri.u*Z-tri.v*X)*tri.inv;
   if(a<-.000001||b<-.000001||a+b>1.000001)continue;
   const y=tri.y+a*tri.dy+b*tri.dv;
   // Respect underground cutouts and hand-fitted near-gate / Rimba steps.
   if(y<g-.015)continue;
   if(tri.bevelLo!==null){if(y-g<tri.bevelLo-.03||y-g>tri.bevelHi+.03)continue;}
   else if(Math.abs((y-g)-DATUMS[tri.k-1])>.03){
    if(tri.k!==6||y<=g||!kerbBase)continue;
    const datum=kerbBase(x,z);if(datum==null||Math.abs(y-datum-DATUMS[tri.k-1])>.03)continue;
   }
   if(!top||y>top.y)top={id:'ground',priority:-1,y,groundSkin:tri.k};
  }return top;
 }};
}
