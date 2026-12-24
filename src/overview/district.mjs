import {eastExit,eastEntry,roundBends} from './approaches.mjs';
import {setapakBlocks} from '../setapak-edge.mjs';
import {perimeter} from './perimeter.mjs';
import {streets,lots} from './district-map.mjs';
import {campusProfile as ground} from '../campus-height.mjs';
import {buildNow} from '../build-stages.mjs';

// Match the streets that cross from the outside map into the walking model.
// These named approaches stay editable in the existing map editor.
export function districtRoads(){
 const replaced=new Set([775123230,775123231,1229619631,1340534026,776301723]);
 return streets.filter(([id])=>!replaced.has(id)).map(([id,w,pts])=>{
  // Join the two parking aisles separately to the Sri Rampai slip roads.
  if(id===608825823)return [id,4.7,[eastExit,[380.5,-123.3],...pts]];
  if(id===1095166353)return [id,4.5,[...pts,[390,-125.2],eastEntry]];
  // Align the Jalan Tumbuhan approaches with the signal junction.
  if(id===1163528286)return [id,w,[...pts,[-243.2,-54.1],[-248.1,-52.1]]];
  if(id===1229619637)return [id,w,[[-250.67,-55.53],[-246.1,-60.1],...pts]];
  if(id===1030849181)return [id,w,[pts[0],[-243.8,-47.5]]];
  if(id===131315827)return [id,w,[...pts,[81.7,62.1]]];
  // Keep the service drive on the road side of the covered pedestrian link.
  if(id===931300600)return [id,w,[...pts.slice(0,2),[-249.8,-69],[-262,-84],[-279,-103],[-299.11,-123.75]]];
  if(id===241417051)return [id,6,pts];
  if(id===776309684)return [id,w,[[-152.3,197],...pts.slice(2)]];
  return [id,w,pts];
 }).map(([id,w,pts])=>[id,w,roundBends(pts,3.8)]);
}

export function district(T,g,face,path,noise){
 return buildNow(districtStages(T,g,face,path,function*(){noise();}));
}
export function* districtStages(T,g,face,path,noise){
 g.fillStyle='#dce3df';g.fillRect(-510,-360,1080,730);
 path(perimeter);g.closePath();g.fillStyle='#a9c581';g.fill();
 g.strokeStyle='#eeeada';g.lineWidth=1.55;g.stroke();
 g.save();g.clip();
 try{yield* noise();}finally{g.restore();}
 // Use measured lot heights where present. The walking model supplies
 // the missing northern apartment groups at the same compressed scale.
 let n=0;
 for(const [x,z,a,w,d,h] of setapakBlocks()){
  if((n++&31)===0)yield;
  if(h<20||z<-352||z>352)continue;
  if(lots.some(([,height,pts])=>height>9&&pts.some(([u,v])=>Math.hypot(u-x,v-z)<25)))continue;
  const base=ground(x,z),c=Math.cos(a),s=Math.sin(a);
  const ring=(y,span)=>[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
   const u=i*w*span/2,v=j*d*span/2;
   return [x+c*u+s*v,base+y,z-s*u+c*v];
  });
  for(const [y,bottom,scale,tint] of [[h,-4,1,'#aab3c2'],[h+.7,h,1.03,'#d9e1e5'],[h+2.6,h+.7,.52,'#87929d']]){
   const lo=ring(bottom,scale),hi=ring(y,scale);
   for(let j=0;j<4;j++){
    const k=(j+1)%4;
    face(lo[j],lo[k],hi[k],hi[j],tint);
   }
   face(...hi,tint);
  }
 }
 const roofs=['#dce3e5','#d6dfe1','#e1e6e7','#d5dddf'];
 n=0;
 for(const [id,height,foot] of lots){
  if((n++&15)===0)yield;
  // Clip the southwest corner to the Melati shelter setback in game coordinates.
  const points=id===1033054285?[foot[0],[-253.89,-84.26],[-246.34,-74.94],...foot.slice(3)]:foot;
  const footprint=points.map(([x,z])=>new T.Vector2(x,z));
  const bases=points.map(([x,z])=>ground(x,z));
  const rise=height;
  const eave=Math.max(...bases)+rise;
  const top=points.map(([x,z])=>[x,eave,z]);
  const low=points.map(([x,z],i)=>[x,bases[i]-1.4,z]);
  path(points);g.closePath();g.strokeStyle='#a7b5b33d';g.lineWidth=1.6;g.stroke();
  g.save();g.translate(rise*.39,rise*.27);
  path(points);g.closePath();g.fillStyle='#7c91984a';g.fill();g.restore();
  for(let j=0;j<top.length;j++){
   const k=(j+1)%top.length;
   face(low[j],low[k],top[k],top[j],'#c1cccf');
  }
  for(const [i,j,k] of T.ShapeUtils.triangulateShape(footprint,[])){
   face(top[i],top[j],top[k],null,roofs[id%roofs.length]);
  }
  path(points);g.closePath();g.fillStyle='#c3cfce';g.fill();
 }
}
