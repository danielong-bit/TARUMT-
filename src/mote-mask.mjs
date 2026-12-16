// A tiny deterministic alpha mask softens the old perfectly square specks.
// Seed, point positions and the two-era geometry stay unchanged.
export const MOTE_RES=16;
export function motePixels(){
 const data=new Uint8Array(MOTE_RES*MOTE_RES*4);
 for(let y=0;y<MOTE_RES;y++)for(let x=0;x<MOTE_RES;x++){
  const dx=(x+.5)*2/MOTE_RES-1,dy=(y+.5)*2/MOTE_RES-1;
  const r=Math.min(1,Math.max(0,(dx*dx+dy*dy-.018)/.73));
  const a=1-r*r*(3-2*r), i=(y*MOTE_RES+x)*4;
  data[i]=data[i+1]=data[i+2]=255;data[i+3]=Math.round(a*a*255);
 }
 return data;
}
export function moteMap(T){
 const map=new T.DataTexture(motePixels(),MOTE_RES,MOTE_RES,T.RGBAFormat);
 map.magFilter=map.minFilter=T.LinearFilter;
 map.generateMipmaps=false;map.needsUpdate=true;return map;
}
