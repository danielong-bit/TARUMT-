import fs from 'node:fs';
const base='/workspace/scratch/41431f647353/tarumt-living-site/source/src/';
const {createSupportField,createVerticalMover}=await import(base+'vertical-motion.mjs'),{configureCampusCuts,campusGroundHeight,worldV7}=await import(base+'campus-height.mjs'),{gateFooting}=await import(base+'pintu-paving.mjs');
const d=JSON.parse(fs.readFileSync('/tmp/late-138-input.json'));configureCampusCuts(d.cuts);const field=createSupportField({ground:gateFooting(campusGroundHeight),surfaces:d.supports}),m=createVerticalMover({field,colliders:d.colliders,world:worldV7}),rows=[],n=x=>+x.toFixed(5);
for(const s of d.supports.filter(s=>['yum-east','yum-east-1','citc-entry-mezzanine'].includes(s.id))){
 const c=Math.cos(s.yaw||0),r=Math.sin(s.yaw||0);
 for(const au of [true,false])for(const sign of [-1,1]){
  const h=(au?s.w:s.d)/2,span=au?s.d:s.w,N=Math.max(1,Math.ceil(span/.75));
  for(let i=0;i<N;i++){const l=((i+.5)/N-.5)*span;
   const xy=t=>{const u=au?sign*(h+t):l,v=au?l:sign*(h+t);return [s.x+c*u+r*v,s.z-r*u+c*v]};
   const [x,z]=xy(-.002),[X,Z]=xy(.002);if(!m.open(x,s.y,z))continue;
   const near=field.at(X,Z).filter(a=>a.id!==s.id&&m.open(X,a.y,Z)).sort((a,b)=>Math.abs(a.y-s.y)-Math.abs(b.y-s.y));
   if(!near.length||Math.abs(near[0].y-s.y)<=.18)continue;const k=near[0],walk=(a,b,id)=>{const P=xy(a),Q=xy(b),p={};
    if(!m.place(p,{x:P[0],z:P[1],id}))return 'start occupied';
    const dx=(Q[0]-P[0])/60,dz=(Q[1]-P[1])/60;
    let high=0;for(let i=0;i<60;i++){const y=p.y;m.move(p,dx,dz);high=Math.max(high,Math.abs(p.y-y));}
    return {arrived:n(Math.hypot(p.x-Q[0],p.z-Q[1]))<.004,x:n(p.x),z:n(p.z),ended:p.supportId,maxStep:n(high)};
   };
   rows.push({s:s.id,x:n(x),z:n(z),dy:n(k.y-s.y),next:k.id,insideY:n(s.y),outsideY:n(k.y),out:walk(-.3,.3,s.id),back:walk(.3,-.3,k.id),directOut:walk(-.005,.045,s.id),directIn:walk(.005,-.045,k.id)});
  }
 }
}
console.log(JSON.stringify(rows));fs.writeFileSync('/tmp/perimeter14-detailed.json',JSON.stringify(rows,null,2));
