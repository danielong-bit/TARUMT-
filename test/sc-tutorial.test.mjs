import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {installCampusInfill} from '../src/campus-packs/campus-infill.mjs';
import {installCampusRoads} from '../src/campus-packs/campus-roads.mjs';
import {routes} from '../src/campus-packs/infill-routes.mjs';
import {eastLocation} from '../src/campus-packs/infill-east.mjs';
import {eastMeshProbe} from './east-mesh-probe.mjs';
import {SC_TUTORIAL_VISIT,scTutorialCaption,withScTutorial} from '../src/campus-packs/sc-tutorial.mjs';
import {guideArrivals,createGuideTravel} from '../src/guide-travel.mjs';
import {campusGroundHeight,campusProfile,worldV7,groundGradeRefinements} from '../src/campus-height.mjs';
import {gradeLegacyScene,makeCampusGround} from '../src/grade-scene.mjs';
import {createVerticalMover,createSupportField} from '../src/vertical-motion.mjs';
import {EAST_PLANTING} from '../src/east-planting.mjs';
const map=(x,y)=>[(x-725)*.34,(y-625)*.34];
const local=(code,u,v)=>eastLocation(code,u,v,map);
const eastPins=()=>guideArrivals().filter(s=>['sa','sc','se004'].includes(s.key));
const near=(x,z,d=.0002)=>assert.ok(Math.abs(x-z)<d,x+' != '+z);
function create(lite){
 const colliders=[],labels=[],scene=new T.Group(),surfaces=[],mats=new Map(),boxGeo=new T.BoxGeometry();
 const api={lite,scene,after:new T.Group(),present:new T.Group(),highRelief:true,scTutorial:true,
  box(x,y,z,w,h,d,m,ang=0){const g=new T.Mesh(boxGeo,m);g.position.set(x,y,z);g.scale.set(w,h,d);g.rotation.y=ang;scene.add(g);return g;},
  sign:(label,x,y,z)=>labels.push([label,x,y,z]),
  mat:(name,color)=>{let m=mats.get(name+color);if(!m){m=new T.MeshStandardMaterial({name,color});mats.set(name+color,m);}return m;},
  block:(x,z,w,d,yaw=0,opts={})=>colliders.push({x,z,w,d,yaw,...opts}),
  support:s=>surfaces.push({...s})};
 const pack=installCampusInfill(T,api,{map,lite,dem:true});
 const cost=scene.children.filter(x=>x.isInstancedMesh||x.name==='Campus / tutorial joinery')
  .reduce((s,o)=>s+(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.count??1),0);
 const roads=installCampusRoads(T,api,{recurveMalinja:true,arcade:true});
 const stats=gradeLegacyScene(T,{roots:[scene],grade:campusProfile,lite});
 for(const c of colliders){
  const y=campusProfile(...(c.gradeAnchor??[c.x,c.z]));
  if(c.minY!==undefined)c.minY+=y;if(c.maxY!==undefined)c.maxY+=y;
 }
 for(const s of surfaces)s.y+=campusProfile(...s.gradeAnchor);
 for(const [name,list] of Object.entries(EAST_PLANTING)){
  for(const [u,v,size] of list){const [x,z]=map(u,v),r=size*(name==='palm'?.25:name==='fig'?.6:.38);
   colliders.push({x,z,w:r*1.15,d:r*1.15,yaw:0});}
 }
 const field=createSupportField({ground:campusGroundHeight,surfaces});
 const mover=createVerticalMover({field,colliders,world:worldV7});
 return {scene,cost,pack,stats,labels,colliders,surfaces,mover,field,lite,roads};
}
function walk({mover},route,speed=.068,bodyHeight=1.76){
 const {id,points}=route;
 const p={bodyHeight};
 assert.ok(mover.place(p,{x:points[0][0],z:points[0][1],id:route.idStart}),id+' blocked start '+points[0]);
 const poses=[{...p}];const trip=points.concat(points.slice(0,-1).reverse());
 for(let i=1;i<trip.length;i++){
  const a=trip[i-1],b=trip[i],dx=b[0]-a[0],dz=b[1]-a[1],n=Math.ceil(Math.hypot(dx,dz)/speed);
  for(let j=1;j<=n;j++){
   const x=a[0]+dx*j/n,z=a[1]+dz*j/n;
   mover.move(p,dx/n,dz/n);
   assert.ok(Math.hypot(p.x-x,p.z-z)<.00004,id+' drift at '+JSON.stringify({p,x,z,i,j}));
   poses.push({...p});
  }
 }
 near(poses[0].y,p.y,.12);return poses;
}
const sc=(x,z)=>local('SC',x,z),sid=v=>'sc-tutorial-'+v;
const sims=[create(true),create(false)];
const route=(v=0)=>({id:'SC-'+v,points:[
 [0,8],[0,7.09],[-21.19+v,7.09],[-21.19+v,-.845+v],
 [-19.21+v,-.845+v],[-19.21+v,4.226+v],[-10.072+v,4.226+v],
 [-10.072+v,-.69+v],[-16.985+v,-.69+v]
].map(p=>sc(...p))});
const circulation={id:'SC-loop',points:[
 [-16.998,-.69],[-16.998,-4.141],[-10.935,-4.141],[-10.935,2.834],
 [-16.998,2.834],[-16.998,-.69]
].map(p=>sc(...p)),idStart:sid('room')};
const circulationLow={id:'SC-under',points:[
 [0,.746],[-19.210,.746],[-19.21,-.815],[-22.97,-.815],
 [-22.97,6.98],[-19.21,6.98],[-19.21,.746]
].map(p=>sc(...p)),idStart:'east-sc-floor'};
const gallery={id:'SC-gallery',points:[[-19.21,4.226],[17.04,4.226]].map(p=>sc(...p)),idStart:sid('bridge')};
const old=routes.filter(r=>r.zoneID==='east-sc');

test('SC: controlled campus data: same supports in both modes and usable on-frame label budget',t=>{
 const [light,full]=sims;
 assert.deepEqual(light.surfaces,full.surfaces);
 assert.deepEqual(light.colliders,full.colliders);
 for(const sim of sims){
  const deck=sim.surfaces.filter(s=>s.id.startsWith(sid('')));
  assert.equal(deck.length,29);
  const labels=sim.labels.filter(([v])=>v.includes('TUTORIAL ROOM'));
  assert.equal(labels.length,2);
  assert.ok(labels.every(([v])=>/Illustrative|Representative/.test(v)));
  const chairs=sim.scene.getObjectByName('Campus / infill tutorial shells');
  assert.equal(chairs.count,32);
  assert.ok(chairs.instanceColor.array.every(Number.isFinite));
  const joinery=sim.scene.getObjectByName('Campus / tutorial joinery');
  assert.ok(sim.cost<(sim.lite?116000:151000),'triangle budget '+sim.cost);
  assert.ok(sim.pack.stats.count+chairs.count<9300);
  for(const trim of [chairs.geometry,joinery.geometry]){
   for(const a of Object.values(trim.attributes))assert.ok(a.array.every(Number.isFinite));
   const pt=trim.attributes.position,idx=trim.index,p=new T.Vector3(),q=new T.Vector3(),r=new T.Vector3();
   for(let j=0;j<idx.count;j+=3){
    p.fromBufferAttribute(pt,idx.getX(j));q.fromBufferAttribute(pt,idx.getX(j+1));r.fromBufferAttribute(pt,idx.getX(j+2));
    assert.ok(q.sub(p).cross(r.sub(p)).lengthSq()>1e-18);
   }
  }
  const h=(3+Math.ceil(sim.pack.stats.labels/5))*104;
  assert.ok(h<=2048);
  t.diagnostic([sim.lite?'lite':'full',sim.cost+' triangles',(sim.pack.stats.count+chairs.count)+' instances',h+' px signage'].join(' / '));
 }
});
test('SC: from the original café pin to a classroom and back via each of two flights',t=>{
 let n=0,worst=0;
 for(const sim of sims)for(const body of [1.18,1.76])for(const v of [-.165,0,.165])for(const speed of [.076,.191]){
  const poses=walk(sim,route(v),speed,body);
  n+=poses.length;
  const steps=poses.filter((p,i)=>p.supportId!==poses[i-1]?.supportId).map(p=>p.supportId);
  const expect=['ground',sid('toe'),...Array.from({length:12},(_,j)=>sid('step-'+(j+1))),sid('turn'),
   ...Array.from({length:12},(_,j)=>sid('step-'+(j+13))),sid('bridge'),sid('gallery'),sid('room')];
  assert.deepEqual(steps,expect.concat(expect.slice(0,-1).reverse()));
  const change=p=>p.y-poses[0].y;
  near(Math.max(...poses.map(change)),4.21);
  for(let j=1;j<poses.length;j++)worst=Math.max(worst,Math.abs(poses[j].y-poses[j-1].y));
 }
 assert.ok(worst<.179);
 t.diagnostic(n+' samples across two 12-step flights, both directions; largest height change '+worst.toFixed(4));
});
test('SC: door, central and window aisles, café, gallery + underpass; no head clips or unrendered raised contacts',t=>{
 for(const sim of sims){
  sim.scene.add(makeCampusGround(T,campusProfile,{step:sim.lite?5:3.5,refineRects:groundGradeRefinements}));
  const check=eastMeshProbe(sim.scene);
  let hits=0,base=0,err=0;
  const [cx,cz]=sc(0,0);
  for(const r of [route(),route(-.169),route(.169),circulation,circulationLow,gallery,...old]){
   const poses=walk(sim,r,.065);
   for(const p of poses){
    if(r===circulationLow||old.includes(r)){
     const onSlab=Math.abs(p.x-cx)<=18.04+.00001&&Math.abs(p.z-cz)<=5.495+.00001;
     assert.equal(p.supportId,onSlab?'east-sc-floor':'ground');
     if(onSlab)near(p.y,campusProfile(cx,cz)+.099);
    }
    const visible=check.at(p.x,p.z);hits++;
    const head=visible.find(v=>v.y>p.y+.199&&v.y<p.y+1.762);
    assert.ok(!head,r.id+' head clip : '+JSON.stringify({p,head}));
    const contact=visible.find(v=>v.y<=p.y+.199);
    assert.ok(contact,r.id+' gap below: '+JSON.stringify(p));
    const e=Math.abs(contact.y-p.y);
    if(p.supportId!=='ground'){
     err=Math.max(err,e);
     assert.ok(e<.011,r.id+' unsupported: '+JSON.stringify({p,contact}));
    }else {base=Math.max(base,e);assert.ok(e<.124,r.id+' ground miss '+e);}
   }
  }
  t.diagnostic(hits+' visual checks; biggest slab/support contact error '+err.toFixed(4)+' m, ground '+base.toFixed(4)+' m');
 }
});
test('SC: ordinary lower-level movement remains possible below the returning flight; no stair shortcuts or clipping through the desks',()=>{
 for(const {mover} of sims){
  function place(u,v,id='ground'){
   const [x,z]=sc(u,v),p={};
   return mover.place(p,{x,z,id})?p:null;
  }
  for(const [u,v] of [[-21.19,.75],[-20.224,.76],[-15.35,2.37],[-4.4,4.41]])assert.equal(place(u,v),null);
  for(const [u,v] of [[-19.21,.746],[-19.21,-.76],[-21.19,-.76],[-19.21,4.352]])assert.ok(place(u,v));
  for(const [u,v] of [[-12.19,1.32],[-13.53,-2.79],[-9.8,-3.16],[-16.06,1.6]])assert.equal(place(u,v,sid('room')),null);
  for(const [u,v] of [[-14.139,-.69],[-16.91,-.69],[-10.217,2.02]])assert.ok(place(u,v,sid('room')));
  const p=place(-21.19,2.551,sid('step-4'));
  assert.ok(p);mover.move(p,2.35,0);assert.ok(p.x<sc(-20.6,0)[0]);assert.equal(p.supportId,sid('step-4'));
  const below=place(-19.21,.746);
  mover.move(below,-2.4,0);assert.ok(below.x>sc(-19.879,0)[0]);assert.equal(below.supportId,'ground');
 }
});
test('SC: map arrival works on its own deck only; stale support rejected; jump and return to the stair',()=>{
 const [x,z]=sc(-16.998,-.69);
 const node=SC_TUTORIAL_VISIT;
 near(node.x,x);near(node.z,z);assert.equal(node.supportId,sid('room'));
 assert.equal(scTutorialCaption('ground'),null);
 assert.equal(scTutorialCaption(node.supportId).displayName,node.label);
 assert.equal(scTutorialCaption('east-se-landing'),null);
 assert.match(scTutorialCaption(sid('step-12')).displayName,/Illustrative/);
 const unmodified=eastPins();
 assert.equal(withScTutorial(unmodified,{ids:['ground']}),unmodified);
 for(const {mover} of sims){
  const first=walkStart();
  const p={};assert.ok(mover.place(p,first));
  const view=()=>({yaw:0,pitch:0,crouched:false});
  const nodes=withScTutorial(unmodified,mover.field);
  assert.equal(withScTutorial(nodes,mover.field),nodes);
  assert.equal(nodes.length,unmodified.length+1);
  assert.deepEqual(nodes.slice(0,-1),unmodified);
  const [ground,upper]=nodes.filter(n=>n.site===node.site);
  assert.equal(ground.key,'sc');assert.equal(ground.supportId,'ground');assert.equal(upper,node);
  const tr=createGuideTravel({mover,player:p,readView:view,nodes:[...nodes,{...node,key:'old',supportId:sid('absent')}]});
  for(const next of [...eastPins(),node]){
   assert.ok(tr.ready(next.key));assert.ok(tr.jump(next.key));assert.equal(p.supportId,next.supportId);
   assert.equal(tr.jump('old'),null);
   assert.ok(tr.back());near(p.x,first.x);near(p.z,first.z);assert.equal(p.supportId,first.id);
  }
 }
 function walkStart(){const [x,z]=sc(-19.21,.746);return {x,z,id:sid('step-15')};}
});
test('SC: the East loop and south covered walk remain open after side stair installation',t=>{
 let n=0;
 for(const id of ['east-campus','east-cafe']){
  const q=sims[0].roads.routes.byId.get(id);
  for(const offset of [-.3,0,.3])n+=walk(sims[0],{id,points:q.s.map(s=>q.at(s,offset))},.099).length;
 }
 t.diagnostic(n+' path/road samples');
});
