import {gateAngle,gatePoint} from './gate-alignment.mjs';
// Eye-level camera rails for preview and offline recording. Actual engine renders each sample.
// Each beat is continuous within its cut, not a teleport during normal play.
const tracks=[
 [[0,-21.93,77.2,-.074,.055],[2,-22.68,73.0,-.136,.061],[4.9,-23.63,66.7,-.171,.085],[7.6,-23.85,60.6,-.235,.112]],
 [[7.6,7.81,29.72,-.625,.135],[9.35,10.68,28.12,-.495,.118],[11.48,13.55,25.71,-.29,.086]],
 [[11.48,1.17,27.6,.083,.05],[13.60,1.17,23.2,.10,.14],[16.40,1.25,17.6,.126,.20],[20,1.55,10.7,.23,.174]]
];
const cubic=(a,b,c,d,t)=>.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t*t*t);
export function framePose(sec){
 const t=Math.min(20,Math.max(0,sec)), cut=t<7.6?0:t<11.48?1:2, q=tracks[cut];
 let i=q.findIndex((k,j)=>j+1<q.length&&t>=k[0]&&t<q[j+1][0]);
 if(i<0)i=q.length-2;
 const a=q[Math.max(0,i-1)],b=q[i],c=q[i+1],d=q[Math.min(q.length-1,i+2)],f=(t-b[0])/(c[0]-b[0]);
 const [x,z,yaw,pitch]=b.slice(1).map((_,j)=>cubic(a[j+1],b[j+1],c[j+1],d[j+1],f));
 const z1=Math.max(0,Math.min(1,(t-5.2)/1.20)),phase=z1*z1*(3-2*z1);
 const pos=cut===0?gatePoint(x,z):[x,z];
 return {x:pos[0],z:pos[1],yaw:cut===0?yaw+gateAngle:yaw,pitch,cut,phase,height:1.68+.010*Math.sin(t*12.1),roll:.0017*Math.sin(t*6.05)};
}
