import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {readFileSync} from 'node:fs';
import {installCampusRoads,ROAD_NETWORK,ROAD_GATES,ROAD_CROSSINGS,mapRoad,gateLocal,createRoadIndex} from '../src/campus-packs/campus-roads.mjs';
import {streetPoint,STREET_CUT} from '../src/campus-packs/campus-road-plan.mjs';
import {createRoadPlantFit} from '../src/campus-packs/campus-road-ecology.mjs';
import {applyCampusPacks} from '../src/campus-packs/index.mjs';
import {buildWorld,map,landmarks} from '../src/world.mjs';
import {buildArena} from '../src/arena.mjs';
import {buildEcology} from '../src/ecology.mjs';
import {openAt,moveOnGrid,radius} from '../src/motion.mjs';
import {MELATI_PATH} from '../src/melati.mjs';
import {gatePoint} from '../src/gate-alignment.mjs';
import {campusGroundHeight,worldV7} from '../src/campus-height.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
import {oppositeWalkPoint} from '../src/arena-public-street.mjs';
import {publicGateWalkPoint} from '../src/gate-bus-stop.mjs';
import {parseGate} from '../src/gate-model.mjs';
const raw=readFileSync(new URL('../src/assets/gate1-blender.glb',import.meta.url));
const gateVisual=await parseGate(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength));
function measureRoutes(highRelief=false){
 const scene=new T.Group(),present=new T.Group(),after=new T.Group();
 const m=new T.MeshStandardMaterial(),g=new T.BoxGeometry(),p=new T.PlaneGeometry(),colliders=[];
 function box(x,y,z,w,h,d,material,angle=0){const o=new T.Mesh(g,material);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=angle;scene.add(o);return o}
 function flat(x,z,w,d,material,y=0){const o=new T.Mesh(p,material);o.position.set(x,y,z);o.scale.set(w,d,1);o.rotation.x=-Math.PI/2;scene.add(o);return o}
 const api={highRelief,scene,present,after,gateVisual,box,flat,mat:()=>m,canvasMat:()=>m,sign:()=>{},rng:()=>.43,
  block:(x,z,w,d,yaw)=>colliders.push({x,z,w,d,yaw})};
 buildWorld(T,api);buildArena(T,api);applyCampusPacks(T,api,{map,landmarks,lite:false,dem:highRelief});
 const cfg={contacts:false,sprays:false},main=readFileSync(new URL('../src/main.mjs',import.meta.url),'utf8');
 for(const [,key,list]of main.matchAll(/\b(palms|figs|groves|beds|debris|vines)\s*:\s*geo\((\[\[.*?\]\])\)/gs)){
  cfg[key]=[...list.matchAll(/\[([^\[\]]+)\]/g)].map(q=>{
   const [x,y,...opts]=q[1].split(',').map(s=>s.trim()==='Math.PI'?Math.PI:s.trim()==='Math.PI/2'?Math.PI/2:Number(s));
   return [...map(x,y),...opts];
  });
 }
 const nature=buildEcology(T,{...api,ecology:cfg});
 for(const {x,z,r,type} of nature.trunks)if(r>.13)colliders.push({x,z,w:r*1.15,d:r*1.15,type});
 return {scene,colliders,nature,index:createRoadIndex({recurve:!!scene.userData.campusMalinjaRecurve})};
}
// Same narrow-phase circle-vs-rectangle function as movement. Use an exact
// conservative circumradius broad phase so all route stations can run cheaply.
function clearanceSweep(index,colliders,{step=.10,offsets=[-.30,0,.30]}={}){
 const grid=new Map(),key=(x,z)=>Math.floor(x/8)+8192*Math.floor(z/8);
 for(const b of colliders){
  const reach=Math.hypot(b.w,b.d)*.5+radius+.00001;
  assert(Number.isFinite(reach)&&Number.isFinite(b.x)&&Number.isFinite(b.z),'non-finite collider');
  for(let x=Math.floor((b.x-reach)/8);x<=Math.floor((b.x+reach)/8);x++){
   for(let z=Math.floor((b.z-reach)/8);z<=Math.floor((b.z+reach)/8);z++){
    const k=x+8192*z;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(b);
   }
  }
 }
 let n=0,metres=0;
 for(const q of index.lines){
  metres+=q.length;
  for(const offset of offsets){
   const count=Math.ceil(q.length/step);
   for(let j=0;j<=count;j++){
    const [x,z]=q.at(j*q.length/count,offset),near=grid.get(key(x,z))||[];n++;
    if(!openAt(x,z,near)){
     const b=colliders.find(b=>!openAt(x,z,[b]));
     assert.fail(q.id+' offset '+offset+' blocked at '+x.toFixed(2)+','+z.toFixed(2)+' by '+JSON.stringify(b));
    }
   }
  }
 }
 return {n,metres,curves:index.lines.length};
}

function auditPath(path,colliders,info,step=.11){
 let n=0;
 for(let i=1;i<path.length;i++){
  const [x,z]=path[i-1],[xx,zz]=path[i],k=Math.max(1,Math.ceil(Math.hypot(xx-x,zz-z)/step));
  for(let j=0;j<=k;j++){
   const t=j/k,a=x+t*(xx-x),b=z+t*(zz-z);n++;
   assert(openAt(a,b,colliders),info+' blocked at ('+a.toFixed(2)+','+b.toFixed(2)+') in segment '+i);
  }
 }
 return n;
}

test('road plan: unique, complete, dimensions finite, no pavement through the seven courts',()=>{
 assert.equal(ROAD_GATES.length,7);
 assert.equal(new Set(ROAD_NETWORK.map(r=>r.id)).size,ROAD_NETWORK.length);
 for(const q of ROAD_NETWORK){
  assert(q.width>1.1&&q.width<20);
  assert(q.points.length>=2&&q.points.flat().every(Number.isFinite));
 }
 const r=createRoadIndex({recurve:true});
 for(const c of r.crossings)assert(c.distance<.30,c.id+' outside road');
 for(const [mx,my,w,d] of [[623,795,13,17],[535,824,11,18],[576,773,11,16],[576,836,11,18],
  [527,874,9,10],[841,662,12,24],[882,664,14,23]]){
  const [x,z]=mapRoad(mx,my);
  for(let a=0;a<=w*3;a++)for(let b=0;b<=d*3;b++)
   assert(!r.near([x-w/2+a/3,z-d/2+b/3],0,null,'road'),'drive through '+mx+','+my);
 }
});
test('road geometry: nondegenerate buffers, no external texture dependency and covered zebra under a true roof',()=>{
 const scene=new T.Group(),after=new T.Group(),present=new T.Group();
 const {stats,routes}=installCampusRoads(T,{scene,present,after,block(){},sign(){}},{recurveMalinja:true,arcade:true});
 assert(stats.triangles>1000&&stats.triangles<115000);
 assert(stats.drawables<150&&stats.bytes<10500000);
 const u=new T.Vector3(),v=new T.Vector3(),w=new T.Vector3();
 for(const group of [scene,after,present])group.traverse(o=>{
  if(!o.name.startsWith('Campus streets /'))return;
  const g=o.geometry,idx=g.index.array,p=g.attributes.position;
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite));
  for(let i=0;i<idx.length;i+=3){
   u.fromBufferAttribute(p,idx[i]);v.fromBufferAttribute(p,idx[i+1]);w.fromBufferAttribute(p,idx[i+2]);
   assert(v.sub(u).cross(w.sub(u)).lengthSq()>1e-16,'degenerate face in '+o.name);
  }
 });
 const ray=new T.Raycaster(),dir=new T.Vector3(0,-1,0),from=new T.Vector3();
 scene.updateMatrixWorld(true);
 function hits([x,z]){ray.set(from.set(x,8,z),dir);return ray.intersectObjects(scene.children,true).map(h=>h.point.y)}
 for(const c of routes.crossings){
  const levels=hits(c.p);
  assert(levels.some(y=>y>.038&&y<.20),c.id+' unsupported strip');
  if(c.id==='bayu-covered')assert(levels.some(y=>y>3.65&&y<4.2));
 }
 // Survey the junction between the retained V5 outer surface and its opt-in
 // extension every 20cm right across the moving lanes of the seam.
 for(let off=-5;off<=5;off+=.2)assert(hits(streetPoint(STREET_CUT+.33,off)).some(y=>y>.04&&y<.19));
});
test('road planting helper is deterministic and leaves a non-conflicting site intact',()=>{
 const one=createRoadPlantFit({recurve:true}),two=createRoadPlantFit({recurve:true});
 for(const p of [[-38.15,4],[10,60],[-72,62],[-300,122]]){
  const a=one.fit('palm',...p,.45),b=two.fit('palm',...p,.45);
  assert.deepEqual(a,b);
  if(p[0]===-300)assert.deepEqual(a,p);
 }
 assert(one.moved.length>=1);
});
test('combined entrances: both gate lanes, covered walk, DK crossing, cafeteria, library and the bus route stay connected',t=>{
 const {scene,colliders,index,nature}=measureRoutes(),curve=id=>index.byId.get(id).p;
 // Projection from the rendered objects, not just movement colliders. The
 // older lamp could be walked through, and the western background ridge used
 // to enclose the final spans of Melati at both standing and low eye heights.
 const lane=index.byId.get('student-parking'),poles=[],ridges=[];
 scene.updateMatrixWorld(true);
 scene.traverseVisible(q=>{
  if(!q.isMesh)return;
  if(q.geometry.type==='BoxGeometry'&&q.scale.x===.09&&q.scale.y===5.3&&q.scale.z===.09)poles.push(q);
  if(q.geometry.type==='SphereGeometry'&&q.position.x< -200&&q.scale.x>=30)ridges.push(q);
 });
 assert(poles.length>=11&&ridges.length>=1,'retain background terrain and streetlights');
 for(const pole of poles){
  const pos=pole.getWorldPosition(new T.Vector3());
  const {distance}=lane.nearest([pos.x,pos.z]);
  assert(distance>lane.half+lane.shoulder+radius,'streetlight protrudes into student parking: '+pos.toArray());
 }

 // Every retained pole must sit off both travel strips and footways. The
 // earlier centreline sweep alone missed light poles in the outer lanes.
 const [gx,gz]=gateLocal(0,0),ax=gateLocal(1,0).map((v,i)=>v-[gx,gz][i]);
 const ground=[],down=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.63);
 scene.traverseVisible(q=>{if(q.isMesh&&q.name.startsWith('Campus streets / ')&&q.name.endsWith(':0'))ground.push(q)});
 assert(ground.length>0,'road meshes missing');
 for(const pole of poles){
  const p=pole.getWorldPosition(new T.Vector3());
  for(const route of index.lines){
   const d=route.nearest([p.x,p.z]).distance;
   assert(d>route.half+route.shoulder+radius,'lamp inside drive / shoulder '+route.id+': '+p.toArray());
  }
  for(const dx of [-.06,0,.06])for(const dz of [-.06,0,.06]){
   down.ray.origin.set(p.x+dx,.55,p.z+dz);
   for(const h of down.intersectObjects(ground,false)){
    // The outer edge of the original Gate 1 apron is a paved hardstand,
    // not a moving lane: only its strip beyond the yellow X can host a lamp.
    const u=(h.point.x-gx)*ax[0]+(h.point.z-gz)*ax[1],v=(h.point.z-gz)*ax[0]-(h.point.x-gx)*ax[1];
    const edge=Math.abs(h.point.y-.073)<1e-5&&u>8.26+radius&&v> -17.93&&v< -7.55;
    assert(edge,'lamp over a rendered lane, kerb or footway: '+p.toArray());
   }
  }
 }
 for(const ridge of ridges){
  const bb=new T.Box3().setFromObject(ridge,true);
  const nearest=Math.min(...MELATI_PATH.map(p=>p[1]));
  assert(bb.max.z<nearest-4,'Melati walkway inside background mesh');
 }
 // Wangsa: a person can approach the shelter, not walk through the bench.
 {
  const [x,z]=mapRoad(806,734),curb=mapRoad(816,746),at=[x,z+.87];
  const part=(u,v,w)=>scene.children.find(o=>o.isMesh&&Math.hypot(o.position.x-x-u,o.position.z-z-v)<.001&&Math.abs(o.scale.x-w)<.001);
  const seat=part(0,0,3),roof=part(0,0,4.4);
  assert(seat&&roof&&!openAt(x,z,colliders));
  for(const side of [-1,1]){
   for(const [u,v,w,supported]of [[side*1.06,0,.20,seat],[side*1.93,-.48,.10,roof]]){
    const base=part(u,v,w);assert(base&&base.position.y-base.scale.y*.5<=-.032);
    assert(base.position.y+base.scale.y*.5>=supported.position.y-supported.scale.y*.5-1e-6);
    assert(!openAt(x+u,z+v,colliders));
   }
  }
  const floor=new T.Raycaster(new T.Vector3(curb[0],.95,curb[1]),new T.Vector3(0,-1,0),0,1.02);
  const top=floor.intersectObjects(scene.children,true)[0];
  assert(top&&top.point.y<.18&&top.point.y>.04,'Wangsa curb still obstructed');
  auditPath([curb,[32,41.18],[31.90,at[1]],at],colliders,'Wangsa boarding point to seat');
 }
 let samples=0;
 for(const x of [-24.23,-23.5,-15.38,-15.15,-14.94,-14.55]){
  const initial=gatePoint(x,80),last=gatePoint(x,46);
  samples+=auditPath([initial,last],colliders,'Gate 1 x='+x,.11);
  const p={x:initial[0],z:initial[1]};
  moveOnGrid(p,last[0]-p.x,last[1]-p.z,colliders);
  assert(Math.hypot(p.x-last[0],p.z-last[1])<.01);
 }
 // Keep the original diagonal through the north-east court opening as an
 // independent regression, but also walk the full public bend at its actual
 // geometric junctions. Vertex counts depend on filleting and cannot identify
 // the westbound bus-loop turnout.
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
 for(const [name,path]of Object.entries(routes))samples+=auditPath(path,colliders,name);
 const report=clearanceSweep(index,colliders);
 assert(report.curves>=54);assert(report.metres>4500);assert(report.n>135000);
 t.diagnostic(report.curves+' independent route centrelines; '+report.metres.toFixed(1)+' game metres; '+report.n+' samples, centre and ±0.30m, camera body radius '+radius);
 assert(nature.trunks.length>100);
 if(nature.roadPlantMoves)for(const b of nature.trunks)assert(!index.near([b.x,b.z],.30),b.type+' in path at '+b.x+','+b.z);
 t.diagnostic(samples+' intermediate walking samples; '+nature.trunks.length+' real generated trunks; '+ROAD_CROSSINGS.length+' road crossings.');
});

test('Gate 1 public walk: both planted verges clear to head height and KL162 remains reachable',()=>{
 const {index,colliders,nature}=measureRoutes(true);
 const [gx,gz]=gateLocal(0,0),ax=gateLocal(1,0).map((v,i)=>v-[gx,gz][i]);
 const mover=createVerticalMover({field:createSupportField({ground:campusGroundHeight}),colliders,world:worldV7});
 // The isolated Gate 1 fixture does not include the campus trees. Replay
 // the actual blocked V8 diagonal, plus both separate tiled verge paths.
 const bend=index.byId.get('malinja-bend');
 const checkWalk=(name,points)=>{
  const p={};
  assert(mover.place(p,{x:points[0][0],z:points[0][1],id:'ground'}));
  for(const path of [points,[...points].reverse()])for(let i=1;i<path.length;i++){
   const [a,b]=path[i-1],[c,d]=path[i],n=Math.ceil(Math.hypot(c-a,d-b)/.065);
   for(let j=1;j<=n;j++){
    const x=a+(c-a)*j/n,z=b+(d-b)*j/n;
    mover.move(p,x-p.x,z-p.z);
    assert(Math.hypot(p.x-x,p.z-z)<.001,name+' snag at '+[x,z]);
   }
  }
 };
 checkWalk('Gate 1–KL162 diagonal',[gateLocal(10,19),gateLocal(16,13.96),gateLocal(36,13.06),
  ...Array.from({length:97},(_,i)=>publicGateWalkPoint(bend,i*.2))]);
 for(const [lo,hi] of [[-82,-14.03],[14.03,38]])for(const off of [-.42,0,.42]){
  checkWalk('Gate 1 verge '+lo+' / '+off,[lo,hi].map(u=>gateLocal(u,14.68-.045*u+off)));
 }
 // The separate frontage fixture cannot catch a campus tree on the house-side walk.
 for(const lane of [.2,.5,.8])checkWalk('KL162 opposite '+lane,
  Array.from({length:461},(_,i)=>oppositeWalkPoint(bend,i*.1,lane)));
 // A narrow collider is not the whole fig. Bound each rendered triangle
 // reaching below head height, including root tips and dangling aerial roots.
 const moved=nature.roadPlantMoves.filter(m=>m.road==='existing-jalan-malinja'&&m.type!=='bed');
 assert.deepEqual(moved.map(m=>m.type).sort(),['fig','fig','palm']);
 const mat=new T.Matrix4(),vertex=new T.Vector3();let inspected=0;
 const pc=Math.cos(.246),ps=Math.sin(.246); // actual Arena parking footprint
 for(const {to:[x,z]} of moved){
  const u=(x-8.23)*pc-(z-43.39)*ps,v=(x-8.23)*ps+(z-43.39)*pc;
  assert(Math.abs(u)>4.6+1.9||v<.75-1.9||v>4.682+1.9,'tree on Arena parking apron');
 }
 for(const ob of nature.meshes){
  if(!/strangler figs|royal palms/.test(ob.name))continue;
  for(let i=0;i<ob.count;i++){
   ob.getMatrixAt(i,mat);vertex.setFromMatrixPosition(mat);
   if(!moved.some(({to})=>Math.hypot(to[0]-vertex.x,to[1]-vertex.z)<.001))continue;
   inspected++;
   const pos=ob.geometry.attributes.position;
   for(let j=0;j<pos.count;j+=3){
    let low=Infinity,outer=-Infinity;
    for(let k=j;k<j+3;k++){
     vertex.fromBufferAttribute(pos,k).applyMatrix4(mat);
     const x=vertex.x-gx,z=vertex.z-gz,u=x*ax[0]+z*ax[1],v=z*ax[0]-x*ax[1];
     low=Math.min(low,vertex.y);outer=Math.max(outer,v+.045*u);
    }
    assert(low>2.15||outer<14.68-1.06-.10,ob.name+' over Gate 1 tiles');
   }
  }
 }
 assert.equal(inspected,moved.length);
});
