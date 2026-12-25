// A draft is a sparse set of offsets from this particular footprint survey.
// Nothing from a file can supply HTML, meshes, arbitrary URLs or executable code.
export const revision='tarumt-kl-2026.1';
export const emptyDraft=()=>({revision,buildings:{},roads:{},trees:[]});
const aliases={TTSS:'Tun Tan Siew Sin',SA:'FAFB',SC:'Casuarina Café',SE:'SE004','DTAR porch':'DTAR'};
export function editGroups(base){
 const groups=new Map();
 let key='',hostel=0;
 base.wings.forEach((w,i)=>{
  if(w.name==='Malinja')return;
  if(w.name)key=w.name==='Hostel'?'宿舍 · '+(++hostel):aliases[w.name]??w.name.replace('BLOCK','Block');
  if(!groups.has(key))groups.set(key,{key,parts:[],pin:base.places.findIndex(p=>p.label===key)});
  groups.get(key).parts.push(i);
 });
 for(const g of groups.values()){
  const pin=base.places[g.pin];
  const mean=axis=>g.parts.reduce((s,i)=>s+base.wings[i][axis],0)/g.parts.length;
  g.x=pin?.x??mean('x');g.z=pin?.z??mean('z');
  g.h=Math.max(...g.parts.map(i=>base.wings[i].h));
 }
 return groups;
}
const inRange=(n,l,h)=>Number.isFinite(n)&&n>=l&&n<=h;
export const validPosition=p=>p&&inRange(p.x,-315,382)&&inRange(p.z,-155,224);
export function readDraft(obj,base,groups){
 const out=emptyDraft();
 const record=v=>v&&typeof v==='object'&&!Array.isArray(v);
 if(obj?.revision!==revision||!record(obj.buildings)||!record(obj.roads)||!Array.isArray(obj.trees)||obj.trees.length>350)return null;
 for(const [key,val] of Object.entries(obj.buildings)){
  if(!groups.has(key)||!validPosition(val)||!inRange(val.scale,.5,2))return null;
  const {x,z,scale}=val;out.buildings[key]={x,z,scale};
 }
 for(const [id,r] of Object.entries(obj.roads)){
  const road=base.roads[id];
  if(!/^\d+$/.test(id)||!road||!Array.isArray(r?.points)||r.points.length!==road[1].length||!inRange(r.width,.5,24))return null;
  if(!r.points.every(a=>Array.isArray(a)&&a.length===2&&validPosition({x:a[0],z:a[1]})))return null;
  out.roads[id]={width:r.width,points:r.points.map(a=>a.slice())};
 }
 for(const t of obj.trees){
  if(!validPosition(t)||!['green','pink','gold'].includes(t.type))return null;
  out.trees.push({x:t.x,z:t.z,type:t.type});
 }
 return out;
}
// Effective draft identity: key order and explicit no-op offsets are not
// changes to the scene. Tree order is retained because it is an editor index.
export function draftFingerprint(draft,base,groups){
 const buildings=Object.entries(draft.buildings).filter(([key,val])=>{
  const g=groups.get(key);return val.x!==g.x||val.z!==g.z||val.scale!==1;
 }).sort(([a],[b])=>a<b?-1:a>b?1:0);
 const roads=Object.entries(draft.roads).filter(([id,r])=>{
  const original=base.roads[id];return r.width!==original[2]||r.points.some(([x,z],i)=>x!==original[1][i][0]||z!==original[1][i][1]);
 }).sort(([a],[b])=>Number(a)-Number(b));
 return JSON.stringify([draft.revision,buildings,roads,draft.trees]);
}
export function applyDraft(plan,base,groups,draft){
 plan.wings=base.wings.map(w=>({...w}));
 plan.roads=base.roads.map((r,i)=>{
  const edit=draft.roads[i];
  return edit?[r[0],edit.points,edit.width,r[3]]:r;
 });
 plan.trees=draft.trees;
 plan.places.forEach((p,i)=>Object.assign(p,base.places[i],{baseX:base.places[i].x}));
 for(const [key,{x,z,scale}] of Object.entries(draft.buildings)){
  const group=groups.get(key);
  for(const i of group.parts){
   const w=plan.wings[i];
   w.x+=x-group.x;w.z+=z-group.z;w.h*=scale;
  }
  const p=plan.places[group.pin];
  if(p){p.x=x;p.z=z;p.h*=scale;}
 }
}
function resources(scene,visit){
 scene?.traverse(o=>{
  if(o.geometry)visit(o.geometry);
  for(const m of Array.isArray(o.material)?o.material:[o.material]){
   if(!m)continue;
   visit(m);
   // Covers map, emissiveMap (Gate 1 lettering), normal/roughness maps
   // and other ordinary Three.js texture slots, even when reused.
   for(const value of Object.values(m))if(value?.isTexture)visit(value);
  }
 });
}
export function disposeModel(model,keep){
 model.release?.();
 const shared=new Set(),retained=new Set();
 resources(keep,part=>retained.add(part));
 model.scene.traverse(o=>{
  if(o.isInstancedMesh)o.dispose();
 });
 resources(model.scene,part=>shared.add(part));
 for(const part of shared)if(!retained.has(part))part.dispose();
}
