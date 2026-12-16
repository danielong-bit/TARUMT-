// Existing game-space eaves, not new real-world route or survey claims.
// Keep roof geometry and rain cover on one pair of map anchors per run.
import {mapRoad} from './campus-road-plan.mjs';
export const westSpans=[
 [[365,700],[272,701]],[[252,570],[332,570]],[[337,573],[337,641]]
];
const spans=westSpans.map(([a,b])=>{
 const [x,z]=mapRoad(...a),[u,v]=mapRoad(...b),len=Math.hypot(u-x,v-z);
 return {x,z,len,dx:(u-x)/len,dz:(v-z)/len};
});
export function westCover(x,z){
 if(x< -162||x> -121||z< -21.2||z>28.4)return 0;
 let gap=Infinity;
 for(const s of spans){
  const u=x-s.x,v=z-s.z,t=u*s.dx+v*s.dz,across=u*s.dz-v*s.dx;
  gap=Math.min(gap,Math.max(-.32-t,t-s.len-.18,Math.abs(across)-1.925));
 }
 const k=Math.max(0,Math.min(1,.5-gap/.85));
 return k*k*(3-2*k);
}

// Fill just the already-covered L and the narrow verge to the existing
// avenue. No road-network insertion, planting shift, collision or map change.
// DK 1 & 4 have closed doors. Stop the transverse run beneath their sills.
const west=-161.14,corner=-133.48,east=-130.36,front=-17.235,end=5.62;
export const onDkApron=(x,z)=>x>=west&&x<=east&&z>=-20.6&&z<=(x<corner?front:end);

// Meet both existing tapered curb edges exactly: use the actual miter
// vertices from the street writer, rather than layering two paving grids.
function mouth(index){
 const edge=(id,x)=>{
  const q=index.byId.get(id),p=q.s.map(t=>q.at(t,-q.half));
  const k=p.findIndex(([u],i)=>i&&p[i-1][0]<=x&&u>x);
  const [a,b]=p[k-1],[c,d]=p[k],m=(d-b)/(c-a);
  return {x:a,m,h:b-a*m};
 };
 const a=edge('red-bricks-avenue',west),b=edge('red-bricks-avenue',corner+1);
 const c=edge('dk-to-c',east),join=(c.h-b.h)/(b.m-c.m);
 return {breaks:[b.x,join],at:x=>{
  const line=x<b.x?a:x<join?b:c;
  return line.h+x*line.m;
 }};
}
export function drawDkApron(w,index){
 const lip=mouth(index);
 // Adjacent tiles and joints share graded vertices, never layered planes.
 // Return end faces run under the turf, so the low side of the graded turn never shows daylight.
 const height=.041,edge=.011/(east-corner),rows=[0,edge,.5-edge,.5+edge,1-edge,1];
 function rim(p,q){
  w.face([[p[0],height,p[1]],[p[0],-.104,p[1]],[q[0],-.104,q[1]],[q[0],height,q[1]]],0x847d6d);
 }
 function section(a,b,count,point,first,second){
  const cuts=[a,...lip.breaks.filter(x=>x>a&&x<b),b];
  for(let i=0;i<count;i++){
   const left=a+(b-a)*i/count,right=a+(b-a)*(i+1)/count;
   const strips=[left,left+.011,...cuts.filter(x=>x>left&&x<right),right-.011,right].sort((x,y)=>x-y);
   for(let k=1;k<strips.length;k++){
    const x=strips[k-1],y=strips[k];
    if(y-x<1e-6)continue;
    if(first)rim(point(x,0),point(y,0));
    if(second)rim(point(x,1),point(y,1));
    for(let row=1;row<rows.length;row++){
     const l=rows[row-1],h=rows[row],joint=row%2||x<left+.011||y>right-.011;
     const tone=joint?1:[.985,1.014,1,.966,1.022][(i*3+row/2-1)%5];
     w.top([point(x,l),point(y,l),point(y,h),point(x,h)],height,joint?0x756e62:0xb1ab9b,0,tone);
    }
   }
  }
 }
 function cap(fn,x){for(let i=1;i<rows.length;i++)rim(fn(x,rows[i-1]),fn(x,rows[i]))}
 const across=(x,t)=>[x,lip.at(x)*(1-t)+front*t];
 const along=(z,t)=>[corner+(east-corner)*t,z];
 section(west,corner,20,across,false,true);
 section(corner,east,2,across,false,false);
 section(front,end,16,along,true,true);
 cap(across,west);cap(across,east);cap(along,end);
}
