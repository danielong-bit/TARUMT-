// Parked everyday campus transport, deliberately no branding or readable plates.
// All profiles and shaded glass bevels are original runtime geometry. Local +z
// is the nose. Paint stays in one metallic batch per cell; the storm timeline
// adds oxidised seams and wet deposits, not a second fleet of duplicate meshes.
import {frame,pt} from './campus-road-geometry.mjs';

export const CAR_SPECS=[
 // half-width, half-length, roof rise, wheel radius, forward roof, rear slope
 [.845,1.88,1.51,.286,.57,-1.29],  // short hatch
 [.89,2.21,1.44,.302,.51,-1.03],   // sedan
 [.92,2.15,1.70,.332,.68,-1.49],   // small crossover
 [.88,2.06,1.56,.302,.60,-1.34],   // tall hatch
];
const tyre=0x24252a, trim=0x283338, cabin=0x37505a, bright=0xbed0d2, hub=0x989d9b;
const palette=[0x8a2624,0xa7a9ac,0x3f484f,0xebe9d8,0x28313a,0x715347,0x859599,0x2f454d,0x979695,0x3a5c71];
// A transverse face ring, rim and air holes. Shared with the shuttle hubs.
export function wheel(w,f,x,z,y,r,side,{bus=false}={}){
 const m=bus?14:11,depth=bus?.22:.205,back=x-side*depth;
 const P=(u,theta,amount=1)=>pt(f(u,z+r*amount*Math.cos(theta)),y+r*amount*Math.sin(theta));
 const h=x+.007*side;
 for(let i=0;i<m;i++){
  const a=Math.PI*2*i/m,b=Math.PI*2*(i+1)/m;
  if(!bus)w.face([P(x,a),P(x,b),P(back,b),P(back,a)],tyre,2);
  const k=bus?.61:.635;
  if(!bus)w.face([P(x,a),P(x,b),P(h,b,k),P(h,a,k)],tyre,2,.80+.18*Math.cos(a));
  w.face([P(h,a,k),P(h,b,k),P(h+.018*side,b,k*.76),P(h+.018*side,a,k*.76)],hub,2,.67+.34*Math.sin(a));
  w.face([P(h+.018*side,a,k*.76),P(h+.018*side,b,k*.76),pt(f(h+.018*side,z),y)],i%2?0x5d6468:0x384044,2);
  if(i%2===0)w.face([P(h+.02*side,a,.52),P(h+.02*side,a+.16,.52),P(h+.02*side,b,.115),P(h+.02*side,a,.115)],0xacb4b4,2);
 }
}
function compact(w,a,x,z,yaw,variant,colour){
 const f=frame([x,z],yaw),[W,L,H,r,front,rear]=CAR_SPECS[variant],paint=palette[colour%palette.length];
 const P=(u,v,h)=>pt(f(u,v),h+.061);
 const box=(u,v,h,sw,sl,sh,c,m=2)=>w.box(f,u,v,h+.061,sw,sl,sh,c,m);
 const ax=L*.64,sill=.21,mid=H*.54,cap=H*.59,sideRise=.09;
 const bulk=[
  [-L,W*.83,mid-.10],[-L*.88,W*.98,cap-.06],[-L*.62,W,cap+.03],[0,W,cap],
  [L*.56,W,cap-.026],[L*.87,W*.96,cap-.126],[L,W*.8,mid-.135]
 ];
 for(let i=0;i<bulk.length-1;i++){
  const [z0,w0,h0]=bulk[i],[z1,w1,h1]=bulk[i+1];
  for(const side of [-1,1]){
   const u=w0*side,v=w1*side;
   w.face([P(u*.82,z0,sill),P(v*.82,z1,sill),P(v,z1,sill+.105),P(u,z0,sill+.105)],trim,2);
   w.face([P(u,z0,sill+.105),P(v,z1,sill+.105),P(v,z1,h1-sideRise),P(u,z0,h0-sideRise)],paint,2,[.42,.48,.90,.88]);
   w.face([P(u,z0,h0-sideRise),P(v,z1,h1-sideRise),P(v*.92,z1,h1),P(u*.92,z0,h0)],paint,2,[.87,.98,1.18,1.20]);
  }
  w.face([P(-w0*.92,z0,h0),P(w0*.92,z0,h0),P(w1*.92,z1,h1),P(-w1*.92,z1,h1)],paint,2);
 }
 for(const end of [bulk[0],bulk.at(-1)]){
  const [v,rim,t]=end;
  w.face([P(-rim,v,sill+.105),P(rim,v,sill+.105),P(rim*.92,v,t),P(-rim*.92,v,t)],paint,2,[.63,.63,.96,.99]);
 }
 const x1=W*.88,x2=W*.728,zF=L*.595,zB=(variant===1?-.70:-.808)*L,h=H-.109,t=cap+.023;
 // Split side windows, windscreens and a narrow highlighted rear quarter panel.
 for(const side of [-1,1]){
  const u=side*x1,v=side*x2;
  const sideGlass=(a,b,c,d,color,scale=1)=>{
   w.face([P(u,a,t),P(u,b,t),P(v,c,h),P(v,d,h)],color,2,[.55*scale,.48*scale,1.58*scale,1.67*scale]);
  };
  sideGlass(zB+.11,-.2,-.18,rear+.06,cabin,.88);sideGlass(-.12,zF-.05,front-.045,-.1,cabin);
  sideGlass(-.2,-.12,-.1,-.18,trim);
  w.face([P(u,zB,t),P(u,zB+.11,t),P(v,rear+.06,h),P(v,rear,h)],paint,2);
  w.face([P(u,zF-.05,t),P(u,zF,t),P(v,front,h),P(v,front-.045,h)],paint,2);
  w.face([P(v,rear,h),P(v,front,h),P(v*.925,front-.05,H-.035),P(v*.925,rear+.08,H-.035)],paint,2);
  w.face([P(u,zB,t),P(u,zF,t),P(u,zF,t-.084),P(u,zB,t-.074)],trim,2);
  box(side*(W+.016),0,.38,.038,ax*1.48,.061,trim);
  box(side*(W+.005),-.14,.57,.006,.012,.36,trim);
  for(const along of [-.82,.17])box(side*(W+.012),along,t-.172,.03,.146,.035,bright);
  box(side*(W+.033),zF-.29,t+.088,.196,.206,.082,paint);
  box(side*(W+.038),zF-.36,t+.107,.181,.051,.063,trim);
  for(const along of [-ax,ax])wheel(w,f,side*(W+.044),along,r+.067,r,side);
  box(side*W*.565,L+.017,mid-.204,W*.44,.046,.098,bright);
  box(side*W*.59,-L-.016,mid-.177,W*.41,.044,.13,0x8b2420);
  box(side*W*.59,-L-.039,mid-.173,W*.36,.009,.027,0xe66849);
  // Patchy oxidation underneath the doors just in the unoccupied timeline.
  box(side*(W+.026),-.51,.445,.013,.4,.08,0x6e5141,3);
  box(side*(W+.014),-.48,.525,.009,.22,.125,0x845942,3);
  box(side*(W+.016),-.39,.616,.006,.067,.09,0x554841,3);
 }
 w.face([P(-x1,zF,t),P(x1,zF,t),P(x2,front,h),P(-x2,front,h)],0x526774,2,[.38,.50,1.72,1.64]);
 w.face([P(-x1,zB,t),P(x1,zB,t),P(x2,rear,h),P(-x2,rear,h)],cabin,2,[.42,.49,1.38,1.33]);
 w.face([P(-x2*.925,rear+.08,H-.035),P(x2*.925,rear+.08,H-.035),P(x2*.925,front-.05,H-.035),P(-x2*.925,front-.05,H-.035)],paint,2);
 for(const [v,u] of [[front,-.05],[rear,.08]])w.face([P(-x2,v,h),P(x2,v,h),P(x2*.925,v+u,H-.035),P(-x2*.925,v+u,H-.035)],trim,2);
 box(0,L+.022,.483,.717,.067,.221,trim);
 for(const side of [-1,1]){
  box(0,side*(L+.052),.475,.375,.03,.112,0x23262a);
  box(.0,side*(L+.071),.48,.29,.012,.017,0xadb0b0);
  box(.0,side*(L+.021),.345,1.198,.05,.093,tyre);
 }
 // Contact shadow under the chassis. Receives the environment sun too.
 w.rect(f,0,0,W*1.92,L*1.78,.075,0x33383a);
 a.block?.(x,z,2*W+.10,2*L+.08,yaw);
}
export function parkingRow(w,a){
 const parked=[
  [0,0,3],[1,2,2],[2,1,4],[3,3,6],[5,0,0],[6,1,3],[7,0,7],[8,2,6],[10,2,5],[11,1,1],[12,3,9]
 ];
 for(const [n,variant,tone]of parked){
  const z=64.84+n*2.535;
  const x=-91.58+Math.sin(n*18.312)*.195;
  const yaw=(n%4===2?-1:1)*Math.PI*.5+.025*Math.sin(n*11);
  compact(w,a,x,z,yaw,variant,tone);
 }
}

