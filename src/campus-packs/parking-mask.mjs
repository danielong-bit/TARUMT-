// Bake once per JS process. One byte per texel, shared between both eras:
// 0 = original terrain, 128 = asphalt, 255 = bay paint (filtered at edges).
import { OFFICIAL_PARKING, parkingContains, parkingStrokes, parkingRings } from './official-parking.mjs';
import { parkingThroat } from './official-parking-layout.mjs';
let cache;
export function parkingMask(){
 if(cache)return cache;
 const scale=14,width=2048,pad=2,rows=parkingStrokes();
 const tiles=OFFICIAL_PARKING.filter(p=>p.handling==='registered').map(p=>{
  const throat=parkingThroat(p),outline=[...parkingRings(p).flat(),...throat];const x=outline.map(p=>p[0]),z=outline.map(p=>p[1]),x0=Math.min(...x),z0=Math.min(...z),x1=Math.max(...x),z1=Math.max(...z);
  return {...p,throat,x0,z0,x1,z1,w:Math.ceil((x1-x0)*scale)+2*pad,h:Math.ceil((z1-z0)*scale)+2*pad};
 }).sort((a,b)=>b.h-a.h);
 let u=0,v=0,row=0;for(const t of tiles){if(u+t.w>width){u=0;v+=row;row=0;}t.u=u+pad;t.v=v+pad;u+=t.w;row=Math.max(row,t.h);}
 const height=v+row,bytes=new Uint8Array(width*height);
 for(const t of tiles){
   const xmax=t.w-pad*2,zmax=t.h-pad*2;
   for(let j=0;j<zmax;j++){const z=t.z0+(j+.5)/scale;for(let i=0;i<xmax;i++){const x=t.x0+(i+.5)/scale;if((parkingContains(t.polygon,x,z)||t.extraPolygons.some(r=>parkingContains(r,x,z))||parkingContains(t.throat,x,z))&&!t.holes.some(h=>parkingContains(h,x,z)))bytes[(t.v+j)*width+t.u+i]=128;}}
   for(const [a,b] of rows[t.sourceSeq]??[]){
     const dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz;
     const x0=Math.max(0,Math.floor((Math.min(a[0],b[0])-.18-t.x0)*scale)),z0=Math.max(0,Math.floor((Math.min(a[1],b[1])-.18-t.z0)*scale));
     const x1=Math.min(xmax,Math.ceil((Math.max(a[0],b[0])+.18-t.x0)*scale)),z1=Math.min(zmax,Math.ceil((Math.max(a[1],b[1])+.18-t.z0)*scale));
     for(let j=z0;j<z1;j++)for(let i=x0;i<x1;i++){const n=(t.v+j)*width+t.u+i;if(!bytes[n])continue;
        const x=t.x0+(i+.5)/scale,z=t.z0+(j+.5)/scale,k=Math.min(1,Math.max(0,((x-a[0])*dx+(z-a[1])*dz)/l));
        const aCoverage=Math.min(1,Math.max(0,(.060-Math.hypot(x-a[0]-k*dx,z-a[1]-k*dz))*scale+.5));bytes[n]=Math.max(bytes[n],128+Math.round(127*aCoverage));
     }
   }
 }
 return cache={width,height,scale,tiles,bytes};
}
export function sampleParkingMask(mask,x,z){
 let value=0;
 for(const t of mask.tiles){if(x<t.x0||x>t.x1||z<t.z0||z>t.z1)continue;value=Math.max(value,mask.bytes[(t.v+Math.floor((z-t.z0)*mask.scale))*mask.width+t.u+Math.floor((x-t.x0)*mask.scale)]);}
 return value;
}
export function parkingShader(mask){
 const f=n=>n.toFixed(7);
 return `uniform sampler2D tarLots; varying vec2 vTarLots;
 float tarLot(vec2 p){float result=0.;`+mask.tiles.map(t=>`
 if(p.x>=${f(t.x0)}&&p.x<=${f(t.x1)}&&p.y>=${f(t.z0)}&&p.y<=${f(t.z1)}){
  result=max(result,texture2D(tarLots,(vec2(${f(t.u)},${f(t.v)})+(p-vec2(${f(t.x0)},${f(t.z0)}))*${f(mask.scale)})/vec2(${f(mask.width)},${f(mask.height)})).r);
 }`).join('')+'return result;}\n';
}
