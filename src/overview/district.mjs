import {eastExit,eastEntry,roundBends} from './approaches.mjs';
import {setapakBlocks} from '../setapak-edge.mjs';
import {perimeter} from './perimeter.mjs';
import {streets,lots} from './district-map.mjs';
import {campusProfile as ground} from '../campus-height.mjs';
import {buildNow} from '../build-stages.mjs';

const replaced=new Set([775123230,775123231,1229619631,1340534026,776301723]);
const roadPatch={
 608825823:p=>[4.7,[eastExit,[380.5,-123.3],...p]],
 1095166353:p=>[4.5,[...p,[390,-125.2],eastEntry]],
 1163528286:(p,w)=>[w,[...p,[-243.2,-54.1],[-248.1,-52.1]]],
 1229619637:(p,w)=>[w,[[-250.67,-55.53],[-246.1,-60.1],...p]],
 1030849181:(p,w)=>[w,[p[0],[-243.8,-47.5]]],
 131315827:(p,w)=>[w,[...p,[81.7,62.1]]],
 931300600:(p,w)=>[w,[...p.slice(0,2),[-249.8,-69],[-262,-84],[-279,-103],[-299.11,-123.75]]],
 241417051:p=>[6,p],
 776309684:(p,w)=>[w,[[-152.3,197],...p.slice(2)]]
};
export function districtRoads(){
 return streets.filter(([id])=>!replaced.has(id)).map(([id,w,pts])=>{
  const [rw,rp]=roadPatch[id]?roadPatch[id](pts,w):[w,pts];
  return [id,rw,roundBends(rp,3.8)];
 });
}
export function district(T,g,face,path,noise){return buildNow(districtStages(T,g,face,path,function*(){noise();}));}
export function* districtStages(T,g,face,path,noise){
 g.fillStyle='#dce3df';g.fillRect(-510,-360,1080,730);
 path(perimeter);g.closePath();g.fillStyle='#a9c581';g.fill();
 g.strokeStyle='#eeeada';g.lineWidth=1.55;g.stroke();
 g.save();g.clip();
 try{yield* noise();}finally{g.restore();}
 // Pre-filter tall lots once instead of scanning all 1,490 lots per block.
 const tallLots=lots.filter(([,h])=>h>9).map(([,,pts])=>pts);
 let n=0;
 for(const [x,z,a,w,d,h] of setapakBlocks()){
  if((n++&31)===0)yield;
  if(h<20||z<-352||z>352||tallLots.some(pts=>pts.some(([u,v])=>(u-x)**2+(v-z)**2<625)))continue;
  const base=ground(x,z),c=Math.cos(a),s=Math.sin(a);
  const ring=(y,span)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
   const u=i*w*span/2,v=j*d*span/2;return [x+c*u+s*v,base+y,z-s*u+c*v];
  });
  for(const [y,bot,sc,tint] of [[h,-4,1,'#aab3c2'],[h+.7,h,1.03,'#d9e1e5'],[h+2.6,h+.7,.52,'#87929d']]){
   const lo=ring(bot,sc),hi=ring(y,sc);
   for(let j=0;j<4;j++){const k=(j+1)&3;face(lo[j],lo[k],hi[k],hi[j],tint);}
   face(...hi,tint);
  }
 }
 const roofs=['#dce3e5','#d6dfe1','#e1e6e7','#d5dddf'],byH=new Map(),allPts=[];
 const trace=pts=>{g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.closePath();};
 n=0;
 for(const [id,rise,foot] of lots){
  if((n++&31)===0)yield;
  const points=id===1033054285?[foot[0],[-253.89,-84.26],[-246.34,-74.94],...foot.slice(3)]:foot;
  allPts.push(points);
  let grp=byH.get(rise);if(!grp)byH.set(rise,grp=[]);grp.push(points);
  const fp=points.map(([x,z])=>new T.Vector2(x,z));
  const bases=points.map(([x,z])=>ground(x,z)),eave=Math.max(...bases)+rise;
  const top=points.map(([x,z])=>[x,eave,z]),low=points.map(([x,z],i)=>[x,bases[i]-1.4,z]);
  for(let j=0;j<top.length;j++){const k=(j+1)%top.length;face(low[j],low[k],top[k],top[j],'#c1cccf');}
  for(const [i,j,k] of T.ShapeUtils.triangulateShape(fp,[]))face(top[i],top[j],top[k],null,roofs[id%4]);
 }
 // Batch 1,490 lot shadows (7 height groups), strokes (1 call) and fills (1 call).
 g.fillStyle='#7c91984a';
 for(const [rise,group] of byH){
  g.save();g.translate(rise*.39,rise*.27);g.beginPath();
  for(const pts of group)trace(pts);g.fill();g.restore();
 }
 g.beginPath();for(const pts of allPts)trace(pts);
 g.strokeStyle='#a7b5b33d';g.lineWidth=1.6;g.stroke();
 g.fillStyle='#c3cfce';g.fill();
}
