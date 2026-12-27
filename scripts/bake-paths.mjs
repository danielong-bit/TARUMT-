// Run in a local Vite QA page (classic, stills, lean). Both directions must
// pass the same support, stair and wall tests as an upright walking player.
import gateTransits from '../test/gate-transits.json';
import {MALINJA_ROUTE} from '../src/malinja-start.mjs';
import {routes} from '../src/campus-packs/infill-routes.mjs';
import {walks} from '../test/d108-routes.mjs';
import {campusPlan} from '../src/overview/plan.mjs';
import {MALINJA_YUM} from '../src/malinja-route.mjs';

export function bakePaths(mover,nodes){
 // The overview simplifies the Arena bend. The walking layer has the
 // drop-off junction beyond the rail where a player can actually turn.
 const plan=campusPlan({walking:true}),points=[],edges=[],stops={},cells=new Map();
 const length=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
 const cell=(x,z)=>Math.floor(x/6)*256+Math.floor(z/6);
 function add(x,z,cost,id,key){
  const p={};
  const choices=mover.field.at(x,z).sort((a,b)=>b.priority-a.priority);
  if(!choices.some(s=>(id?s.id===id:s.y-choices.at(-1).y<2.6)&&mover.place(p,{x,z,id:s.id})))return;
  const k=cell(x,z),near=cells.get(k)??[];
  const duplicate=near.find(i=>length(points[i],p)<.55&&Math.abs(points[i].y-p.y)<.2);
  if(duplicate!==undefined&&!key)return;
  if(key)stops[key]=points.length;
  near.push(points.length);cells.set(k,near);
  points.push({...p,cost,key});edges.push([]);
 }
 const arrivals=new Set(plan.places.map(p=>p.arrival));
 for(const n of nodes)if((arrivals.has(n.key)&&n.key!=='arena-roof')||n.key==='arena-sign')add(n.x,n.z,1,n.supportId,n.key);
 // The Block D gallery is above a second walkable surface in the same X/Z cell.
 for(const x of [-116,-112,-109,-107.8])add(x,-35.59,1,'d108-gallery');
 add(-107.8,-38.34,1,'d108-landing');
 // Bias the north turn 25 cm inside the junction before sampling the roads.
 // The exact intersection falls on a paving seam that blocks short final steps.
 add(1.02,-54.15,1,'ground');
 for(const [kind,pts] of [['walk',MALINJA_YUM],['walk',MALINJA_ROUTE],...[...gateTransits.walks,...walks.slice(0,4),...routes].map(r=>['walk',r.points]),...plan.roads].sort(([a],[b])=>b.localeCompare(a))){
  for(let i=1;i<pts.length;i++){
   const [x,z]=pts[i-1],dx=pts[i][0]-x,dz=pts[i][1]-z;
   const count=Math.ceil(Math.hypot(dx,dz)/3.2);
   for(let j=i===1?0:1;j<=count;j++)add(+(x+dx*j/count).toFixed(3),+(z+dz*j/count).toFixed(3),kind==='road'?1.18:1);
  }
 }
 for(const [x0,z0,w,h] of [[-171,24,32,18],[215,-124,37,34],[-118,-41,22,7],[308,-43,30,18]]){
  for(let x=x0;x<x0+w;x+=2.4)for(let z=z0;z<z0+h;z+=2.4)add(+x.toFixed(2),+z.toFixed(2),1.5);
 }
 function can(a,b){
  const q=mover.move({...a},b.x-a.x,b.z-a.z);
  return length(q,b)<.003&&Math.abs(q.y-b.y)<.085;
 }
 const parent=points.map((_,i)=>i);
 function group(i){return parent[i]===i?i:parent[i]=group(parent[i]);}
 function connect(i,j){
  const a=points[i],b=points[j];
  if(!can(a,b)||!can(b,a))return;
  const test=(a,b)=>{
   const q={...a},n=Math.ceil(length(a,b)/.152);
   for(let i=0;i<n;i++)mover.move(q,(b.x-a.x)/n,(b.z-a.z)/n);
   return length(q,b)<.003&&Math.abs(q.y-b.y)<.085;
  };
  if(!test(a,b)||!test(b,a))return;
  parent[group(i)]=group(j);
  edges[i].push(j);edges[j].push(i);
 }
 for(let i=0;i<points.length;i++){
  const p=points[i],k=cell(p.x,p.z);
  for(const a of [-256,0,256])for(const b of [-1,0,1]){
   for(const j of cells.get(k+a+b)??[])if(j<i&&length(p,points[j])<5.3)connect(i,j);
  }
 }
 // Connect short gaps between surveyed paths, only across open ground.
 const links=[];
 for(let i=0;i<points.length;i++)for(let j=0;j<i;j++){
  if(group(i)===group(j))continue;
  const d=length(points[i],points[j]);
  if(d<19)links.push([i,j,d]);
 }
 for(const [i,j] of links.sort((a,b)=>a[2]-b[2]))if(group(i)!==group(j))connect(i,j);
 const components={};
 for(const [key,i] of Object.entries(stops))(components[group(i)]??=[]).push(key);
 console.log('components',JSON.stringify(components));
 const rows=points.map(({x,z,cost},i)=>[x,z,cost,...edges[i].filter(j=>j>i)]);
 return {stops,rows};
}
