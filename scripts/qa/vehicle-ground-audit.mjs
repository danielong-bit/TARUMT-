// Offline contact inspection of the shipped THREE vertices (not collision points).
import * as T from 'three';
import {pathToFileURL} from 'node:url';
import {vehicleSpaceFixture} from './vehicle-space-fixture.mjs';
import {installCampusBus,busCircuitLength,campusBusPose} from '../../src/life-campus-bus.mjs';
import {campusProfile,configureCampusCuts} from '../../src/campus-height.mjs';
const c=new T.Color(),V=new T.Vector3(),M=new T.Matrix4(),L=new T.Matrix4(),col=n=>new T.Color(n);
const near=(x,y,e=.00001)=>Math.abs(x.r-y.r)<e&&Math.abs(x.g-y.g)<e&&Math.abs(x.b-y.b)<e;
const tread=col(2368810),lib=col('#202329'),start=col('#292d2b'),street=col(2237991),shadow=col(3356730);
const projected=new T.Vector3(), key=(x,z)=>Math.floor(x/8)+':'+Math.floor(z/8);
function occupied(map,b){for(let x=Math.floor((b.x-6)/8);x<=Math.floor((b.x+6)/8);x++)for(let z=Math.floor((b.z-6)/8);z<=Math.floor((b.z+6)/8);z++){const k=x+':'+z;if(!map.has(k))map.set(k,[]);map.get(k).push(b);}}
function groundIndex(roots,places){
 const grid=new Map([...places.keys()].map(k=>[k,[]]));
 for(const root of roots)root.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh)return;const m=o.material,name=m?.name||'',label=o.name||'';
  if(!(name==="Registered campus parking / terrain"||/asphalt|Gate 1 terracotta setts|Malinja 2 \/ paving/i.test(name)||label.endsWith("outer / matte")||/Melati.*(?:asphalt|street bed|road)/i.test(label)))return;
  o.updateWorldMatrix(true,false);const g=o.geometry,p=g.attributes.position,j=g.index,col=g.attributes.color;
  const v=(i)=>new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
  for(let i=0;i<(j?.count??p.count);i+=3){
   const ii=k=>j?j.getX(i+k):i+k,ia=ii(0);if(col&&near(c.fromBufferAttribute(col,ia),shadow))continue;
   const a=v(ia),b=v(ii(1)),d=v(ii(2));
   const det=(b.x-a.x)*(d.z-a.z)-(b.z-a.z)*(d.x-a.x);if(Math.abs(det)<1e-8)continue;
   for(let x=Math.floor(Math.min(a.x,b.x,d.x)/8);x<=Math.floor(Math.max(a.x,b.x,d.x)/8);x++)for(let z=Math.floor(Math.min(a.z,b.z,d.z)/8);z<=Math.floor(Math.max(a.z,b.z,d.z)/8);z++)grid.get(x+':'+z)?.push({a,b,d,det,name:label||name});
  }
 });
 return (x,z,approx)=>{let hi=-Infinity;
  for(const {a,b,d,det} of grid.get(key(x,z))??[]){const X=x-a.x,Z=z-a.z,u=(X*(d.z-a.z)-Z*(d.x-a.x))/det,v=((b.x-a.x)*Z-(b.z-a.z)*X)/det;if(u<-.000001||v<-.000001||u+v>1.000001)continue;const h=a.y+u*(b.y-a.y)+v*(d.y-a.y);if(h>hi&&Math.abs(h-approx)<.55)hi=h;}
  return Number.isFinite(hi)?hi:null;
 }
}
export function vehicleGroundAudit(lite=true){
 const {scene,present,after,blocks}=vehicleSpaceFixture(lite,{graded:true}),vehicles=blocks.filter(b=>b.group),grid=new Map();for(const b of vehicles){occupied(grid,b);b.points=Array.from({length:b.group.endsWith('motorcycle')?2:4},()=>new Map());}
 for(const r of [scene,present,after])r.updateWorldMatrix(true,true);
 const ground=groundIndex([scene],grid),groups={
   parcel:['parcel-car','parcel-motorcycle'],compact:['Rimba-cars','CITC-bays','Gate2-streetview'],lib:['Library-car','Library-motorcycle'],start:['Malinja-start'],town:['Malinja-residential'],display:['Arena-display','Melati-display'],coach:['legacy-coach']};
 for(const r of [scene,present])r.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry,p=g.attributes.position,cl=g.attributes.color;let type;
  if(o.name.startsWith('V17 lot tyre + shell '))type='parcel';
  else if(/Campus streets \/ .*:2$/.test(o.name))type='compact';
  else if(/Malinja \/ batch .*:2$/.test(o.name))type='town';
  else if(o.isInstancedMesh&&o.name==='Malinja / parked vehicles')type='start';
  else if(o.isInstancedMesh&&o.name?.endsWith('outer / matte / disc'))type='lib';
  else if(g.type==='CylinderGeometry'&&g.parameters.radialSegments===28&&r===present)type='display';
  else if(g.type==='CylinderGeometry'&&g.parameters.radialSegments===12&&Math.abs(g.parameters.radiusTop-.43)<1e-5&&r===present)type='coach';
  else return;
  for(let k=0;k<(o.isInstancedMesh?o.count:1);k++){
   M.copy(o.matrixWorld);if(o.isInstancedMesh){o.getColorAt(k,c);if(!near(c,type==='lib'?lib:start,.0001))continue;o.getMatrixAt(k,L);M.multiply(L);}
   if(type==='display'&&Math.abs(o.scale.x-.301)>.01)continue;
   for(let i=0;i<p.count;i++){
    if((type==='compact'||type==='parcel')&&(!cl||!near(c.fromBufferAttribute(cl,i),tread)))continue;
    if(type==='town'&&(!cl||!near(c.fromBufferAttribute(cl,i),street,.0021)))continue;
    const {x,y,z}=V.fromBufferAttribute(p,i).applyMatrix4(M);
    for(const b of grid.get(key(x,z))??[]){
     if(!groups[type].includes(b.group))continue;
     let yaw=b.yaw;
     if(type==='display'){const g=o.parent;if(Math.hypot(g.position.x-b.x,g.position.z-b.z)>.1)continue;yaw=g.rotation.y;}
     const u=(x-b.x)*Math.cos(yaw)-(z-b.z)*Math.sin(yaw),v=(x-b.x)*Math.sin(yaw)+(z-b.z)*Math.cos(yaw);
     if(Math.abs(u)>b.w/2+.16||Math.abs(v)>b.d/2+.16)continue;
     if(type==='compact'&&(Math.abs(v)<b.d*.22||Math.abs(v)>b.d*.40||Math.abs(u)<b.w*.28))continue;
     if(type==='town'&&(Math.abs(v)<b.d*.20||Math.abs(v)>b.d*.42||Math.abs(u)<b.w*.27))continue;
     const wi=(b.points.length===2?0:(u>0?2:0))+(v>0?1:0),pts=b.points[wi],k=x.toFixed(6)+':'+z.toFixed(6);
     if(!pts.has(k)||y<pts.get(k)[1])pts.set(k,[x,y,z]);
    }
   }
  }
 });
 const rows=vehicles.map(b=>({id:b.id,group:b.group,x:b.x,z:b.z,gaps:b.points.map(pts=>{
   let gap=Infinity;for(const [x,y,z] of pts.values()){const h=ground(x,z,campusProfile(x,z));if(h!==null)gap=Math.min(gap,y-h);}return Number.isFinite(gap)?+gap.toFixed(5):null;
 })}));
 configureCampusCuts([]);
 return rows;
}
export function shuttleGroundAudit(lite=true){
 const {scene}=vehicleSpaceFixture(lite,{graded:true}), poses=new Map();
 for(let d=0;d<busCircuitLength;d+=2)occupied(poses,campusBusPose(d));
 const pavement=groundIndex([scene],poses),bus=installCampusBus(T,scene,{lite}),root=scene.getObjectByName("TAR UMT / living shuttle");
 const wheels=root.children.filter(o=>o.name==="Shuttle / tyre");
 const colour=col(0x262627),vertices=wheels[0].geometry.attributes.position,colors=wheels[0].geometry.attributes.color;
 const samples=[],set=new Set(),points=[];
 for(let i=0;i<vertices.count;i++){
  if(!near(c.fromBufferAttribute(colors,i),colour,.002))continue;
  const p=new T.Vector3().fromBufferAttribute(vertices,i),key=p.toArray().map(j=>j.toFixed(6)).join(',');
  if(!set.has(key)){set.add(key);points.push(p);}
 }
 for(let t=0,last=-1;t<3800;t++){
  bus.tick(t*.1,.1,null,null,0);const {totalDistance,distance}=bus.stats();if(totalDistance>busCircuitLength+2)break;
  if(totalDistance-last<.30)continue;last=totalDistance;root.updateWorldMatrix(true,true);
  const gaps=wheels.map(o=>{let low=Infinity;
   for(const p of points){const q=V.copy(p).applyMatrix4(o.matrixWorld),ref=campusProfile(q.x,q.z),h=pavement(q.x,q.z,ref);if(h!==null)low=Math.min(low,q.y-h);}
   return Number.isFinite(low)?+low.toFixed(5):null;});
  samples.push({metres:+distance.toFixed(3),gaps});
 }
 configureCampusCuts([]);return {circumference:busCircuitLength,verticesPerTire:points.length,samples};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)console.log(JSON.stringify(process.argv.includes('bus')?shuttleGroundAudit(!process.argv.includes('full')):vehicleGroundAudit(!process.argv.includes('full')),null,2));
