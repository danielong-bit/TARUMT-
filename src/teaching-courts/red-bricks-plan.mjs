import {B,M} from "./bay-kit.mjs";
export const redBricksRoof=Object.freeze({w:15.715,d:25.631}),roofMetal="#c2c8ce",parapet="#a44a3f";
const w=+((150.2-123.5)/(197.4-150.2)*redBricksRoof.w).toFixed(2),d=+((596-559.2)/(618.1-535.9)*redBricksRoof.d).toFixed(2);
export const redBricksWing=Object.freeze({x:-(redBricksRoof.w+w)/2,z:+((559.2+596-535.9-618.1)/2/(618.1-535.9)*redBricksRoof.d).toFixed(2),w,d});
export const redBricksFootprints=pm=>{const [x,z]=pm(182,606),{x:wx,z:wz,w:ww,d:wd}=redBricksWing;return[{id:"red-bricks-hall",x,z,...redBricksRoof},{id:"red-bricks-west-wing",x:x+wx,z:z+wz,w:ww,d:wd}];};
export function solarRows(k,x,y,z,off,len){
 for(const s of [-1,1]){const r=x+s*off;k.box(r,y+.06,z,2.06,.12,len,"#99a9b6",M);for(let i=0;i<len;i++){const m=z-len/2+i+.5;k.box(r,y+.144,m,1.98,.048,.958,"#1e3a5f",M);if(!k.lite)k.plane("U",r,y+.17,m,.018,.958,"#718ea4",M);}}
}
export function installWestOutline(k){
 const {x,z,w:ww,d:wd}=redBricksWing,out=x-ww/2+.17;
 k.solid((out-7.27)/2,1.445,z,-7.27-out,4.05,wd-.34,"#eee3da",B);k.box(x,3.55,z,ww,.19,wd,parapet,B);k.box(x+.045,3.685,z,ww-.09,.08,wd-.09,roofMetal,M);solarRows(k,x,3.725,z,1.95,9);
}
