// Standalone CPU diagnostic for the actually generated static meshes in both eras.
// Usage: node scripts/road-sight-audit.mjs . [--lite] [--strict] [--save=hits.json] [--routes=path/to/gate-transits.json]
// Unlike broad colliders this sees sign planes, crossbars and clipped canopies.
// Generated grass, vines, and soft billboards are NOT wall intersections.
import {readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const flags=process.argv.slice(2),root=resolve(flags.find(f=>!f.startsWith('--'))||'.'),lite=flags.includes('--lite');
const from=f=>import(pathToFileURL(resolve(root,f)).href);
const T=await from('node_modules/three/build/three.module.js');
const {applyCampusPacks}=await from('src/campus-packs/index.mjs');
const {buildWorld,map,landmarks}=await from('src/world.mjs');
const {parseGate}=await from('src/gate-model.mjs');
const {buildArena}=await from('src/arena.mjs');
const {buildEcology}=await from('src/ecology.mjs');
const {createRoadIndex,gateLocal}=await from('src/campus-packs/campus-roads.mjs');
const {gatePoint}=await from('src/gate-alignment.mjs');
const {MELATI_PATH}=await from('src/melati.mjs');
const {openAt}=await from('src/motion.mjs');
// Matches the geometry construction order and seeded draw budget of lighting/surface-scene.mjs.
function ecology() {
  const main=readFileSync(resolve(root,'src/main.mjs'),'utf8');
  const cfg={contacts:false,sprays:false};
  for(const [,key,list] of main.matchAll(/\b(palms|figs|groves|beds|debris|vines)\s*:\s*geo\((\[\[.*?\]\])\)/gs)){
    cfg[key]=[...list.matchAll(/\[([^\[\]]+)\]/g)].map(m=>{
      const [x,y,...opt]=m[1].split(',').map(s=>{
        const v=s.trim();return v==='Math.PI'?Math.PI:v==='Math.PI/2'?Math.PI/2:Number(v);
      });
      if(![x,y,...opt].every(Number.isFinite))throw Error('Invalid ecology '+key);
      return [...map(x,y),...opt];
    });
  }
  for(const key of ['palms','figs','groves','beds','debris','vines'])if(!cfg[key]?.length)throw Error('Missing ecology '+key);
  return cfg;
}
const rawGate=readFileSync(resolve(root,'src/assets/gate1-blender.glb'));
const installedGate=await parseGate(rawGate.buffer.slice(rawGate.byteOffset,rawGate.byteOffset+rawGate.byteLength));
function generate() {
  const colliders=[];
  const scene=new T.Group(),present=new T.Group(),after=new T.Group();
  const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry();
  let seed=0x327e51;
  function rng(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296;}
  const cache=new Map(),noop=()=>{};
  // Match consumption of the world seed by the 256² procedural material pass.
  function canvasMat(name,color,draw){
    draw?.({fillRect:noop},256,256);
    for(let i=0;i<65536;i++)rng();
    return new T.MeshStandardMaterial({name,color});
  }
  function mat(name,color){
    const k=name+'|'+color;if(cache.has(k))return cache.get(k);
    const noisy=/paving|asphalt|curb|cement|grass|laterite|roof|concrete|path|rust|court|moss/.test(name);
    const m=noisy?canvasMat(name,color,()=>{for(let i=0;i<7200;i++)rng();}):new T.MeshStandardMaterial({name,color});
    cache.set(k,m);return m;
  }
  function box(x,y,z,w,h,d,m,a=0){
    const o=new T.Mesh(cube,m);o.position.set(x,y,z);o.rotation.y=a;o.scale.set(w,h,d);scene.add(o);return o;
  }
  function flat(x,z,w,d,m,y=0){
    const o=new T.Mesh(plane,m);o.position.set(x,y,z);o.rotation.x=-Math.PI/2;o.scale.set(w,d,1);scene.add(o);return o;
  }
  function sign(label,x,y,z,w,h,opts={}){
    const o=new T.Mesh(plane,new T.MeshStandardMaterial({name:'Sign',color:opts.background||'#3c4032'}));
    o.name=String(label);o.position.set(x,y,z);o.scale.set(w,h,1);o.rotation.y=opts.yaw||0;scene.add(o);return o;
  }
  const api={scene,present,after,mat,canvasMat,box,flat,sign,lite,block:(x,z,w,d,yaw=0)=>colliders.push({x,z,w,d,yaw}),rng,gateVisual:installedGate};
  buildWorld(T,api);buildArena(T,api);applyCampusPacks(T,api,{map,landmarks,lite});const nature=buildEcology(T,{...api,ecology:ecology()});
  for(const {x,z,r,type}of nature.trunks)if(r>.13)colliders.push({x,z,w:r*1.15,d:r*1.15,type});
  return {scene,present,after,colliders};
}

const {scene,present,after,colliders}=generate();
const index=createRoadIndex({recurve:!!scene.userData.campusMalinjaRecurve}),curve=id=>index.byId.get(id).p;
const loop=index.byId.get('bus-loop'),west=curve('tun-tan-citc')[0],turn=loop.nearest(west);
 const fromBayu=curve('gate1-to-library').filter(p=>p[1]>=-.471&&p[1]<=loop.p[0][1]+.001).reverse();
 assert(Math.hypot(...fromBayu.at(-1).map((v,i)=>v-loop.p[0][i]))<.002);
 assert(turn.distance<.45&&turn.t>65&&turn.t<74,'detached parking loop');
 const throughBend=loop.p.filter((_,i)=>i>0&&loop.s[i]<turn.t);
 assert(throughBend.some(([x,z])=>x< -49&&x> -54&&z<36),'must skirt the north end of the volleyball courts');
 const routes={
  'Taman Melati to Gate 3 to Arena':[...MELATI_PATH.slice().reverse(),...curve('red-bricks-avenue').slice(1),[-38.15,-.47],[-34,0],[-27,0],[0,0]],
  'Gate 1 to Library':[gateLocal(-5.19,23.82),gateLocal(-5.19,-13.2),...curve('gate1-to-library').slice(1),[1.02,-72.08],[-36.68,-72.08]],
  'Yum Yum covered crossing':[[-49.75,6.16],[-46.29,6.04],[-43.51,7.51],[-40.78,8.06],[-36.20,7.33],[-31.54,6.11],[-30.30,6],[-30.30,0],[-26.8,0],[0,0]],
  'DTAR public approach':[[-38.15,-.47],...curve('gate1-to-library').filter(p=>p[1]<-.47),...curve('arena-east').slice(1).filter(q=>q[1]<-24.82),[29.4,-24.82],[32.0,-24.82]],
  'Gate 1 to Gate 2 via stops':curve('bus-loop'),
  'Gate 4 to Library':curve('library-to-east').slice().reverse(),
  'Gate 1 to CITC across the bay exit':[gateLocal(-5.19,23.82),gateLocal(-5.19,-13.2),...curve('bus-loop').slice(1).filter(p=>p[1]<119.8),[-92.6,120],[-96.6,120]],
  'Gate 2 to CITC across the forecourt':[[-92.6,134.24],[-92.6,124.4],[-92.6,120],[-96.6,120]],
  'All five queue approaches':curve('bus-stops'),
  'Arena via Bayu crossing, full bus-loop bend and Block A to parking':[[0,0],[-26.8,0],[-29.85,-.14],...fromBayu,...throughBend,west,...curve('a-dropoff')],
  'Arena to Block A and back to the parking loop':[...curve('bus-loop').slice(0,9),[-83.6,59.23],[-112.54,59.50],...curve('a-dropoff').slice(1)]
 };

const cell=7.0,grid=new Map(),eps=1e-6,low=1.102,high=1.698;
const snap=n=>Math.round(10000*n)/10000;
const stats={lite,extraWalks:0,routes:index.lines.length,journeys:Object.keys(routes).length,approaches:0,segments:0,dist:0,visibleParts:0,excludedSoftOrTransparent:0,parts:0,triangles:0,eyeTriangles:0,clipped:0,contactCount:0};
const coord=x=>Math.floor(x/cell);
function add(id,P,offset=0){
 for(let i=1;i<P.length;i++){
  const [x,z]=P[i-1],[x1,z1]=P[i],len=Math.hypot(x1-x,z1-z);
  if(len<eps)continue;
  const seg={id,offset,x,z,len,i,dx:(x1-x)/len,dz:(z1-z)/len,minX:Math.min(x,x1)-eps,maxX:Math.max(x,x1)+eps,minZ:Math.min(z,z1)-eps,maxZ:Math.max(z,z1)+eps,seen:-1};
  for(let j=coord(seg.minX);j<=coord(seg.maxX);j++){
   for(let k=coord(seg.minZ);k<=coord(seg.maxZ);k++){
    const key=j+k*8192;
    if(!grid.has(key))grid.set(key,[]);
    grid.get(key).push(seg);
   }
  }
  stats.segments++;stats.dist+=len;
 }
}
for(const q of index.lines)for(const d of [0,-.30,.30])add(q.id,q.s.map(s=>q.at(s,d)),d);
for(const [id,p] of Object.entries(routes))add(id,p);
for(const src of flags.filter(s=>s.startsWith('--routes='))){
 const input=src.slice(9);
 const {walks}=JSON.parse(readFileSync(input,'utf8'));
 assert(Array.isArray(walks)&&walks.length,'missing walks: '+input);
 for(const {id,points}of walks){
  assert(id&&Array.isArray(points)&&points.length>=2&&points.every(p=>p.length===2&&p.every(Number.isFinite)),'invalid route: '+id);
  add('walk:'+id,points);stats.extraWalks++;
 }
}
for(const x of [-24.66,-24.23,-23.5,-15.38,-15.15,-14.94,-14.55]){
 add('Gate 1 x='+x,[gatePoint(x,80),gatePoint(x,46)]);stats.approaches++;
}
// Clip a triangle in route-aligned axes: travel in [0,length], signed offset
// in ±1 µm, and eye height in the standing, crouched and transition bands.
// A segment lying directly in a face or touching a triangle edge is retained.
function clip(points,axis,bound,sign){
 if(!points.length)return points;
 const out=[];let p=points.at(-1),u=(p[axis]-bound)*sign;
 for(const q of points){
  const v=(q[axis]-bound)*sign;
  if((u<0)!==(v<0)){
   const f=u/(u-v);
   out.push([p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f,p[2]+(q[2]-p[2])*f]);
  }
  if(v>=0)out.push(q);
  p=q;u=v;
 }
 return out;
}
function intersect(seg,A,B,C){
 const {x,z,dx,dz,len}=seg;
 const da=(A.x-x)*dz-(A.z-z)*dx,db=(B.x-x)*dz-(B.z-z)*dx,dc=(C.x-x)*dz-(C.z-z)*dx;
 if((da>eps&&db>eps&&dc>eps)||(da< -eps&&db< -eps&&dc< -eps))return;
 const V=(p,d)=>[(p.x-x)*dx+(p.z-z)*dz,p.y,d];
 let poly=[V(A,da),V(B,db),V(C,dc)];
 for(const [axis,d,sign] of [[2,-eps,1],[2,eps,-1],[0,-eps,1],[0,len+eps,-1],[1,low,1],[1,high,-1]]){
  poly=clip(poly,axis,d,sign);if(!poly.length)return;
 }
 return poly;
}
const sample={x:0,z:0,dx:1,dz:0,len:1};
const V=(x,y,z)=>({x,y,z});
assert(intersect(sample,V(.5,0,-1),V(.5,2.5,-1),V(.5,2.5,1)));
assert(intersect(sample,V(.5,1.11,0),V(3,1.13,0),V(4,1.15,0)));
assert(!intersect(sample,V(.5,2,-1),V(.5,2.5,-1),V(.5,2.5,1)));
assert(!intersect(sample,V(.5,0,.02),V(.5,2.5,.001),V(.5,2.5,1)));
assert(!intersect(sample,V(1.10,0,-1),V(1.10,2.5,-1),V(1.10,2.5,1)));
const contacts=[],groups=new Map(),M=new T.Matrix4(),Bbox=new T.Box3();
const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();
const soft=/foliage|billboard|twig|leaf|leaves|frond|fern|creeper|vines?|fernery|grass|bush|petal|cloud|smoke|shrub|flower|leaflet|hand.coloured foliage/i;
function inspect(node,era,mat,matrix,start,end,instance){
 const g=node.geometry;
 if(!g.boundingBox)g.computeBoundingBox();
 Bbox.copy(g.boundingBox).applyMatrix4(matrix);
 if(Bbox.min.y>high||Bbox.max.y<low)return;
 const idx=g.index?.array,p=g.attributes.position;
 if(!p||!Number.isFinite(Bbox.min.y))throw new Error('missing geometry');
 const name=[node.parent?.name,node.name,mat.name].filter(Boolean).join(' / ')||g.type;
 const get=(v,n)=>v.fromBufferAttribute(p,idx?idx[n]:n).applyMatrix4(matrix);
 stats.parts++;
 for(let i=start;i<end;i+=3){
  const ti=++stats.triangles;
  get(a,i);get(b,i+1);get(c,i+2);
  if(Math.min(a.y,b.y,c.y)>high||Math.max(a.y,b.y,c.y)<low)continue;
  stats.eyeTriangles++;
  const minX=Math.min(a.x,b.x,c.x),maxX=Math.max(a.x,b.x,c.x),minZ=Math.min(a.z,b.z,c.z),maxZ=Math.max(a.z,b.z,c.z);
  for(let j=coord(minX);j<=coord(maxX);j++)for(let k=coord(minZ);k<=coord(maxZ);k++){
   const list=grid.get(j+k*8192);if(!list)continue;
   for(const seg of list){
    if(seg.seen===ti)continue;seg.seen=ti;
    if(seg.maxX<minX||seg.minX>maxX||seg.maxZ<minZ||seg.minZ>maxZ)continue;
    stats.clipped++;
    const poly=intersect(seg,a,b,c);if(!poly)continue;
    const lo=Math.min(...poly.map(v=>v[1])),hi=Math.max(...poly.map(v=>v[1]));
    const phase=lo<=1.138&&hi>=1.662?'both':lo<=1.138?'crouch':hi>=1.662?'stand':'transition';
    const target=phase==='both'||phase==='stand'?1.68:phase==='crouch'?1.12:(lo+hi)/2;
    const y=Math.max(lo,Math.min(hi,target));
    const witness=clip(clip(poly,1,y-.00001,1),1,y+.00001,-1);
    const W=witness.length?witness:poly;
    const t=W.reduce((sum,v)=>sum+v[0],0)/W.length,x=seg.x+t*seg.dx,z=seg.z+t*seg.dz;
    const walkable=openAt(x,z,colliders),point=[snap(x),snap(y),snap(z)];
    const row={line:seg.id,offset:seg.offset,segment:seg.i,era,phase,point,walkable,name,mesh:node.id,instance,tri:i/3,hitY:[snap(lo),snap(hi)]};
    const key=[seg.id,seg.offset,era,phase,name,walkable].join('|');const prev=groups.get(key);
    if(prev){prev.triangles++;prev.to=point}else groups.set(key,{...row,triangles:1});
    contacts.push(row);
   }
  }
 }
}
for(const [era,group]of Object.entries({shared:scene,present,after})){
 group.updateMatrixWorld(true);group.traverseVisible(node=>{
  if(!node.isMesh)return;
  const g=node.geometry,count=g.index?.count||g.attributes.position.count;
  const parts=Array.isArray(node.material)?g.groups.map(h=>[node.material[h.materialIndex],h.start,h.start+h.count]):[[node.material,0,count]];
  for(const [mat,start,end]of parts){
   if(!mat?.visible)continue;stats.visibleParts++;
   const name=[node.parent?.name,node.name,mat.name].join(' ');
   if((mat.transparent&&mat.opacity<.95)||mat.alphaTest>0||soft.test(name)){stats.excludedSoftOrTransparent++;continue}
   const start0=Math.max(start,g.drawRange.start),end0=Math.min(end,g.drawRange.start+g.drawRange.count,count);
   if(node.isInstancedMesh){
    for(let i=0;i<node.count;i++){node.getMatrixAt(i,M);M.premultiply(node.matrixWorld);inspect(node,era,mat,M,start0,end0,i)}
   }else inspect(node,era,mat,node.matrixWorld,start0,end0,-1);
  }
 });
}
stats.contactCount=contacts.length;stats.dist=snap(stats.dist);stats.groups=groups.size;
const hits=[...groups.values()];
console.log(JSON.stringify(stats));
for(const h of hits.slice(0,30))console.log(JSON.stringify(h));
const file=flags.find(f=>f.startsWith('--save='))?.slice(7);
if(file)writeFileSync(file,JSON.stringify({stats,hits,contacts},null,2)+'\n');
assert(stats.routes>=54&&stats.journeys>=11&&stats.approaches===7,'missing public journeys');
assert(stats.dist>16000&&stats.eyeTriangles>35000,'unexpectedly empty world');
if(flags.includes('--strict')&&stats.contactCount)process.exitCode=1;
