// Pure/deterministic road clearance. Called *inside* buildEcology so app,
// offline bake and geometry tests use one version. No calls to the ecology RNG.
import {createRoadIndex} from './campus-road-math.mjs';
import {mapRoad,gateLocal} from './campus-road-plan.mjs';

const reserved=[
 [581.25,635,17.8,35.3],[568,581,17.1,18.2],[544.85,648.85,11.9,3.3],[561,691,3.3,5.6],[567,413,34.4,24.9],[876,552,31,27],[465,624,25,25],
 [388,508,21,25],[182,606,16,26],[623,795,14.3,18.3],[535,824,12.3,19.3],
 [576,773,12.3,17.3],[576,836,12.3,19.3],[527,874,10.3,11.3],
 [841,662,13.3,25.3],[882,664,15.3,24.3],[282,849,23,20],[362,986,45,35],
 [380,756,33,13],[262,723,29,16],[396,718,13.8,15],[565,493,28,20],
 [475,407,18,23],[477,510,15,16],[396,658,5,3.2]
].map(([x,z,w,d])=>[...mapRoad(x,z),w*.5,d*.5]);
const G=gateLocal(0,0),c=Math.cos(.559),s=Math.sin(.559);
function hardscape(x,z,r,verge){
 const u=(x-G[0])*c-(z-G[1])*s,v=(x-G[0])*s+(z-G[1])*c;
 // street.mjs lays the 2.12-wide tiled walk outside the indexed carriageway.
 // Keep the displaced trees on its campus side, behind the paving (including
 // fig buttresses and aerial roots), not on the drive island or shoplots.
 if(verge){
  const roots=Math.max(1.92,3*r); // room for fronds and the fig's flared root system
  if(u< -82||u>38||Math.abs(u)<18.45+r||v+.045*u>14.68-1.06-roots)return true;
  // Do not trade a clear pavement for a trunk on the Arena parking apron.
  if(x>3.94-roots&&x<13.84+roots&&z>42.99-roots&&z<49.06+roots)return true;
 }
 if(Math.abs(u)<14.65+r&&v>=-9-r&&v<=16.4+r)return true;
 if(Math.abs(u)<44.2+r&&v>33.8-u*.045-r&&v<46.4-u*.045+r)return true;
 if(u<-12.37+r&&u>-26.7-r&&v>-1-r&&v<15.9+r)return true;
 if(Math.hypot(x,Math.max(0,Math.abs(z)-12.5))<31+r)return true;
 if(x>-41-r&&x<-12+r&&z>29-r&&z<50+r)return true;
 if(x>-15-r&&x<16+r&&z>36-r&&z<47+r)return true;
 // Main sidewalk at the external Taman Melati line is covered separately.
 return reserved.some(([u,v,w,d])=>Math.abs(x-u)<w+r&&Math.abs(z-v)<d+r);
}
export function createRoadPlantFit({recurve=false,open=()=>true}={}){
 const routes=createRoadIndex({recurve}),moved=[],chosen=[];
 function fit(type,x,z,clearance){
  const req=Math.min(6.3,Math.max(.36,clearance));
  const avenue=routes.near([x,z],req+.15,null,'walk')||routes.near([x,z],req+.39,null,'road');
  if(!avenue){chosen.push([x,z,req]);return [x,z]}
  const initial=((Math.imul(Math.round(x*100),631)^Math.imul(Math.round(z*100),997))>>>0)*.034;
  let choice=null;
  const isBed=type==='bed';
  const verge=recurve&&avenue.id==='existing-jalan-malinja'&&(type==='fig'||type==='palm');
  // The original 26 rings can end on the pavers. Only these verge trees
  // need the extra reach and root spacing; retain the seeded order.
  for(let ring=1;ring<=(verge?38:26)&&!choice;ring++){
   const radius=ring*(isBed?1.03:.68),samples=12+ring*4;
   for(let j=0;j<samples;j++){
    const angle=initial+j*Math.PI*2/samples;
    const px=x+radius*Math.cos(angle),pz=z+radius*Math.sin(angle);
    if(px<=-315||px>=374||pz<=-144||pz>=143)continue;
    if(routes.near([px,pz],req+.36,null,'walk')||routes.near([px,pz],req+1.32,null,'road'))continue;
    if(hardscape(px,pz,req,verge)||!open(px,pz,req))continue;
    if(!isBed&&chosen.some(([a,b,r])=>Math.hypot(a-px,b-pz)<Math.max(req+r+.75,verge?3.35:0)))continue;
    choice=[px,pz];break;
   }
  }
  if(!choice)return [x,z];
  moved.push({type,from:[x,z],to:choice,road:avenue.id});chosen.push([...choice,req]);return choice;
 }
 return {fit,moved};
}

