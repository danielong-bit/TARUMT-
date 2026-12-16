export const zones=[[-18,61,25,16],[-35,33,9,29],[-4,55,9,13],[-58,-2,11,17],[37,10,13,26]];
export function scatter(seed,zones,count,colliders=[]){
 let state=seed>>>0;const r=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/2**32);
 const result=[];
 for(const [cx,cz,w,d] of zones)for(let i=0;i<count;i++){
  const x=cx+(r()-.5)*w,z=cz+(r()-.5)*d,radius=.035+r()*.17,ang=r()*Math.PI*2,kind=Math.floor(r()*4);
  if(colliders.some(q=>{
   const u=x-q.x,v=z-q.z,c=q.yaw?Math.cos(q.yaw):1,s=q.yaw?Math.sin(q.yaw):0;
   return Math.abs(c*u-s*v)<q.w/2+.12&&Math.abs(s*u+c*v)<q.d/2+.12;
  }))continue;
  result.push([x,z,radius,ang,kind]);
 }
 return result;
}
