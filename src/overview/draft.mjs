export const revision='tarumt-kl-2026.1';
export const emptyDraft=()=>({revision,buildings:{},roads:{},trees:[]});
const aliases={TTSS:'Tun Tan Siew Sin',SA:'FAFB',SC:'Casuarina Café',SE:'SE004','DTAR porch':'DTAR'};
const inRange=(n,l,h)=>Number.isFinite(n)&&n>=l&&n<=h;
export const validPosition=p=>p&&inRange(p.x,-315,382)&&inRange(p.z,-155,224);

export function editGroups(base){
 const groups=new Map();let key='',hostel=0;
 base.wings.forEach((w,i)=>{
  if(w.name==='Malinja')return;
  if(w.name)key=w.name==='Hostel'?'宿舍 · '+(++hostel):aliases[w.name]??w.name.replace('BLOCK','Block');
  if(!groups.has(key))groups.set(key,{key,parts:[],pin:base.places.findIndex(p=>p.label===key)});
  groups.get(key).parts.push(i);
 });
 for(const g of groups.values()){
  const pin=base.places[g.pin],mean=ax=>g.parts.reduce((s,i)=>s+base.wings[i][ax],0)/g.parts.length;
  g.x=pin?.x??mean('x');g.z=pin?.z??mean('z');g.h=Math.max(...g.parts.map(i=>base.wings[i].h));
 }
 return groups;
}
function roadPoints(road,pts){
 const target=road[1].length;
 if(!Array.isArray(pts)||pts.length!==target&&!(road[3]==='bus-loop'&&target===56&&(pts.length===49||pts.length===52)))return null;
 if(!pts.every(a=>Array.isArray(a)&&a.length===2&&validPosition({x:a[0],z:a[1]})))return null;
 const copy=pts.map(a=>a.slice());
 while(copy.length<target){
  let split=42,max=-1;
  for(let i=42;i<copy.length;i++){const d=Math.hypot(copy[i][0]-copy[i-1][0],copy[i][1]-copy[i-1][1]);if(d>max){max=d;split=i;}}
  copy.splice(split,0,copy[split].map((v,j)=>(v+copy[split-1][j])/2));
 }
 return copy;
}
export function readDraft(obj,base,groups){
 const out=emptyDraft(),rec=v=>v&&typeof v==='object'&&!Array.isArray(v);
 if(obj?.revision!==revision||!rec(obj.buildings)||!rec(obj.roads)||!Array.isArray(obj.trees)||obj.trees.length>350)return null;
 for(const [k,v] of Object.entries(obj.buildings)){
  if(!groups.has(k)||!validPosition(v)||!inRange(v.scale,.5,2))return null;
  out.buildings[k]={x:v.x,z:v.z,scale:v.scale};
 }
 for(const [id,r] of Object.entries(obj.roads)){
  const road=base.roads[id],pts=/^\d+$/.test(id)&&road&&inRange(r?.width,.5,24)?roadPoints(road,r.points):null;
  if(!pts)return null;
  out.roads[id]={width:r.width,points:pts};
 }
 for(const t of obj.trees){
  if(!validPosition(t)||!['green','pink','gold'].includes(t.type))return null;
  out.trees.push({x:t.x,z:t.z,type:t.type==='pink'?'green':t.type});
 }
 return out;
}
export function applyDraft(plan,base,groups,draft){
 plan.wings=base.wings.map(w=>({...w}));
 plan.roads=base.roads.map((r,i)=>draft.roads[i]?[r[0],draft.roads[i].points,draft.roads[i].width,r[3]]:r);
 plan.trees=draft.trees;
 plan.places.forEach((p,i)=>Object.assign(p,base.places[i],{baseX:base.places[i].x}));
 for(const [k,{x,z,scale}] of Object.entries(draft.buildings)){
  const g=groups.get(k);
  for(const i of g.parts){const w=plan.wings[i];w.x+=x-g.x;w.z+=z-g.z;w.h*=scale;}
  const p=plan.places[g.pin];if(p){p.x=x;p.z=z;p.h*=scale;}
 }
}
function resources(scene,visit){
 scene?.traverse(o=>{
  if(o.geometry)visit(o.geometry);
  for(const m of Array.isArray(o.material)?o.material:[o.material])if(m){
   visit(m);for(const v of Object.values(m))if(v?.isTexture)visit(v);
  }
 });
}
export function disposeModel(model,keep){
 model.release?.();
 const shared=new Set(),retained=new Set();
 resources(keep,p=>retained.add(p));
 model.scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();});
 resources(model.scene,p=>shared.add(p));
 for(const p of shared)if(!retained.has(p))p.dispose();
}
