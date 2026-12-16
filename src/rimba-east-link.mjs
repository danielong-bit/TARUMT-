import {campusProfile} from './campus-height.mjs';
import {roadWriter} from './campus-packs/campus-road-geometry.mjs';

// July 2026 KL diagram: the rear E–W link runs behind The Rimba and through
// Block C. Follow the inside of the existing canopy posts rather than
// sending the player through them. Units and pavement finish are game fits.
export const RIMBA_EAST_PATH=Object.freeze([
 [-120.36,2.57],[-116,2.57],[-111.6,1.33],[-106.4,.58],[-102.3,-.34],[-88.4,-.34]
].map(Object.freeze));
export const BLOCK_C_VIEW=Object.freeze({p:RIMBA_EAST_PATH.at(-2),yaw:-Math.PI/2,pitch:.065});

// Called by buildWorld before gradeLegacyScene: the long roof and each
// original post get different ground offsets. Fit the visible steel to the
// underside instead of leaving daylight at the eastern end. Keep original
// support centres, collision boxes and roof centre.
export function fitRimbaEastCanopy(a,{roof,concrete,steel}){
 const x=-102.51,z=-.34,dx=-10.37,dz=1.70,L=Math.hypot(dx,dz),yaw=Math.atan2(dx,dz);
 const cx=x+dx/2,cz=z+dz/2,base=campusProfile(cx,cz);
 const beam=(u,v,y,w,h,d,m,angle=yaw)=>{
  const q=a.box(u,y+base-campusProfile(u,v),v,w,h,d,m,angle);
  if(q)q.name='Rimba east / canopy';
 };
 // Both ends have a short overhang: no post projects past the eave.
 beam(cx,cz,3.08,3.85,.18,L+.34,roof);
 beam(cx,cz,2.95,3.58,.11,L+.32,concrete);
 for(let j=0;j<=L;j+=4.1){
  const px=x+(dx*j+dz*1.67)/L,pz=z+(dz*j-dx*1.67)/L;
  const height=base+2.935-campusProfile(px,pz);
  const p=a.box(px,(height-.085)*.5,pz,.23,height+.085,.23,steel);
  if(p)p.name='Rimba east / fitted post';
  a.block(px,pz,.26,.26);
  beam(px,pz,2.863,.31,.088,.31,steel);
 }
 // Slender dark fascia alongside the row of posts. It is decorative, not
 // a floating beam across the path or a new head-height obstacle.
 beam(cx+dz*1.68/L,cz-dx*1.68/L,2.866,.13,.084,L+.3,steel);
}

// Called AFTER gradeLegacyScene. The asphalt writer has cut the matching
// rectangle out of c-west / rimba-north. No additional collision or floor.
export function installRimbaEastLink(T,a,grade=campusProfile){
 const area=new T.Group();area.name='Rimba east / Block C crosswalk';a.scene.add(area);
 const writer=roadWriter(T,{scene:area,lite:a.lite},{cell:72});
 const W=-119.39,E=-102.30,N=1.26,S=2.94;
 const tint=[0xb3ada1,0xaaa99e,0xb5ada2,0xa9a69c,0xaeaa9e,0xb1ada2];
 const point=(x,z,h=0)=>[x,grade(x,z)+.055+h,z];
 const face=(x,z,u,v,c,h=0)=>writer.face([point(x,z,h),point(x,v,h),point(u,v,h),point(u,z,h)],c);
 // Tessellate the crossfall where the Rimba terrace meets C. Joints are
 // inlaid strips rather than another overlapping layer of pavement.
 const nz=[N,N+.109,N+.121,1.859,1.871,2.335,2.347,S-.121,S-.109,S];
 const bays=29,step=(E-W)/bays;
 for(let i=0;i<bays;i++){
  const x=W+i*step,u=W+(i+1)*step;
  const count=x>-106?6:2,lo=x+(i?.006:0),hi=u-(i+1<bays?.006:0);
  for(let j=0;j<nz.length-1;j++){
   const z=nz[j],v=nz[j+1],edge=j===0||j===8;
   const c=j%2?0x75756d:edge?0x949487:tint[(i*7+j*5+(i*j)%7)%tint.length];
   if(i)face(x-.006,z,lo,v,0x75756d);
   for(let k=0;k<count;k++){
    const b=lo+(hi-lo)*k/count,d=lo+(hi-lo)*(k+1)/count;
    face(b,z,d,v,c);
   }
  }
  // Close the reveal at the rear-wall margin and at the flush C seam.
  const n=5;
  for(let k=0;k<n;k++){
   const b=x+step*k/n,d=x+step*(k+1)/n;
   for(const z of [N,S]){
    const side=[point(b,z),point(d,z),point(d,z,-.15),point(b,z,-.15)];
    writer.face(z===N?side:side.reverse(),0x797a70);
   }
  }
 }
 for(const x of [W,E])for(let j=0;j<nz.length-1;j++){
  const z=nz[j],v=nz[j+1];
  writer.face([point(x,z),point(x,z,-.15),point(x,v,-.15),point(x,v)],0x74756c);
 }
 return writer.finish();
}

