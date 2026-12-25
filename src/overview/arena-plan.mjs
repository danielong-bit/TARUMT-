// Overview only. Local X runs across the field, Z toward Gate 1.
// Esri z19 field edges have ~8.5 degrees of lean. Keep the campus's
// compressed scale and leave space for the fixed courts and approach.
export const arena = {
 x:-2.75,z:-3.2,yaw:8*Math.PI/180,west:-26.35,east:30.6,end:46.5,
 straight:25,inner:18.4,bend:14,lane:.695,lanes:8,pitchW:34,pitchD:52.8
};
const c=Math.cos(arena.yaw),s=Math.sin(arena.yaw);
export function arenaWorld(u,v){
 return [arena.x+u*c+v*s,arena.z-u*s+v*c];
}
export function arenaLocal(x,z){
 return [(x-arena.x)*c-(z-arena.z)*s,(x-arena.x)*s+(z-arena.z)*c];
}

// The west edge follows the track. The east edge flares into the
// grandstand, then returns more sharply at the south service block.
export function outline(inset=0){
 const w=arena.west+inset,e=arena.east-inset,l=arena.end-inset;
 let prev=[w,25];
 const a=[prev];
 function bend(n,b,d,q){
  for(let i=1;i<=n;i++){
   const t=i/n,k=1-t;
   a.push(q.map((x,j)=>k**3*prev[j]+3*k*k*t*b[j]+3*k*t*t*d[j]+t**3*x));
  }
  prev=q;
 }
 function side(x,start,end){
  for(let i=1;i<=14;i++)a.push([x,start+(end-start)*i/14]);
  prev=a.at(-1);
 }
 bend(11,[w,39-inset*.5],[-15,l],[0,l]);
 bend(9,[10,l],[17,41.8-inset],[23.8-inset*.4,38.1-inset]);
 bend(4,[29-inset,35-inset],[e,34-inset],[e,30-inset*.3]);
 side(e,30-inset*.3,-24);
 bend(12,[e,-39+inset],[16,-l],[0,-l]);
 bend(11,[-15,-l],[w,-38+inset],[w,-25]);
 side(w,-25,25);
 a.pop();
 return a;
}
export const roofEdge=outline().map(p=>arenaWorld(...p));
export function trackRing(lane){
 const {inner,bend,straight,lane:width}=arena;
 return Array.from({length:130},(_,i)=>{
  const angle=(i%65)*Math.PI/64,sign=i<65?1:-1;
  return [-sign*Math.cos(angle)*(inner+lane*width),sign*(straight+Math.sin(angle)*(bend+lane*width))];
 });
}

export const floodlights=[21.1,36.1];
export const arenaMasts=[-1,1].flatMap(a=>[-1,1].map(b=>{
 const x=a*floodlights[0],z=b*floodlights[1];
 return [...arenaWorld(x,z),arena.yaw+Math.atan2(-x,-z)];
}));
export const coreInset=8.1;
export function coreBrick(i){return (i>=65&&i<=68)||(i>=40&&i<=45);}
