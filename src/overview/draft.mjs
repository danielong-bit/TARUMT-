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
// Pintu 2 acquired a smoother return to the carriageway. Keep all knots
// explicitly saved by the owner, splitting only the old final spans. This
// preserves the exact edited polyline and leaves unrelated drafts strict.
function roadPoints(road,points){
 const target=road[1].length;
 if(!Array.isArray(points))return null;
 const legacy=road[3]==='bus-loop'&&target===56&&(points.length===49||points.length===52);
 if(points.length!==target&&!legacy)return null;
 if(!points.every(a=>Array.isArray(a)&&a.length===2&&validPosition({x:a[0],z:a[1]})))return null;
 const copy=points.map(a=>a.slice());
 while(copy.length<target){
  let split=42,max=-1;
  for(let i=42;i<copy.length;i++){
   const [x,z]=copy[i],d=Math.hypot(x-copy[i-1][0],z-copy[i-1][1]);
   if(d>max){max=d;split=i;}
  }
  copy.splice(split,0,copy[split].map((v,j)=>(v+copy[split-1][j])/2));
 }
 return copy;
}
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
  if(!/^\d+$/.test(id)||!road||!inRange(r?.width,.5,24))return null;
  const points=roadPoints(road,r.points);
  if(!points)return null;
  out.roads[id]={width:r.width,points};
 }
 for(const t of obj.trees){
  if(!validPosition(t)||!['green','pink','gold'].includes(t.type))return null;
  // Keep tree positions when importing older landscape drafts.
  out.trees.push({x:t.x,z:t.z,type:t.type==='pink'?'green':t.type});
 }
 return out;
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
