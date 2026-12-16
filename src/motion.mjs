export const bounds={left:-316,right:375,near:-145,far:144};
export const radius=.31;
export function openAt(x,z,colliders){
 if(x<bounds.left+radius||x>bounds.right-radius||z<bounds.near+radius||z>bounds.far-radius)return false;
 return !colliders.some(b=>{
  let u=x-b.x,v=z-b.z;
  if(b.yaw){
   const c=Math.cos(b.yaw),s=Math.sin(b.yaw),ax=u;
   u=c*u-s*v;v=s*ax+c*v;
  }
  const xx=Math.max(Math.abs(u)-b.w*.5,0),zz=Math.max(Math.abs(v)-b.d*.5,0);
  return xx*xx+zz*zz<radius*radius;
 });
}
export function moveOnGrid(p,dx,dz,colliders){
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.145)), sx=dx/n, sz=dz/n;
 for(let i=0;i<n;i++){if(openAt(p.x+sx,p.z,colliders))p.x+=sx;if(openAt(p.x,p.z+sz,colliders))p.z+=sz;} return p;
}
export const mixAt=(current,to,dt,reduce=false)=>reduce?to:current>to?Math.max(to,current-dt*1.7):Math.min(to,current+dt*1.7);
