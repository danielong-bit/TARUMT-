// Engineering QA only: reconstruct original rendered road/ground triangles, then
// compare actual feet of the production mover against their barycentric top.
// Pass an exported gradeSeamInputs() JSON for full supports + collision parity.
// Usage: node scripts/qa/v17-ingress-grade.mjs full [inventory.json|-] [out.json]
import * as T from 'three';
import fs from 'node:fs';
import {pathToFileURL} from 'node:url';
import {campusProfile,campusGroundHeight,worldV7,configureCampusCuts,groundGradeRefinements} from '../../src/campus-height.mjs';
import {gateKerbBase,gateFooting} from '../../src/pintu-paving.mjs';
import {roadPlayerBed} from '../../src/road-player-bed.mjs';
import {createSupportField,createVerticalMover} from '../../src/vertical-motion.mjs';
import {installCampusRoads} from '../../src/campus-packs/campus-roads.mjs';
import {gradeLegacyScene} from '../../src/grade-scene.mjs';
import {vehicleSpaceFixture} from './vehicle-space-fixture.mjs';
import {LOT_PLANS} from '../../src/campus-packs/official-parking-layout.mjs';
const gates=JSON.parse(fs.readFileSync(new URL('../../test/official-gate-approaches.json',import.meta.url))).walks.filter(q=>q.id.startsWith('pintu-'));
export const ingressRoutes=()=>[...gates.map(g=>({id:g.id,from:g.points[0],to:g.points.at(-1)})),...LOT_PLANS.map(({id,entry:{from,to}})=>{
 const d=Math.hypot(to[0]-from[0],to[1]-from[1]),ux=(to[0]-from[0])/d,uz=(to[1]-from[1])/d;
 return {id:'parking-mouth-'+id,from:[from[0]-ux*1.5,from[1]-uz*1.5],to:[to[0]+ux*1.5,to[1]+uz*1.5]};
})];
const terr=n=>n==='V7 · terrain mesh'||n==='Official parking / grade-registered ground'||/^Ground \/ -?\d+,-?\d+$/.test(n);
const road=n=>/^Campus streets \/ [^:]+:[^:]+:0$/.test(n);
const apron=n=>/^Pintu \d+ \/ graded verge apron/.test(n);
const key=(x,z)=>Math.floor(x/3)+65536*Math.floor(z/3),V=new T.Vector3();
function buildIndex(scene,areas){
 scene.updateMatrixWorld(true);const cells=new Map(),interesting=new Set();
 for(const [l,r,t,b] of areas){for(let i=Math.floor(l/3)-1;i<=Math.floor(r/3)+1;i++)for(let j=Math.floor(t/3)-1;j<=Math.floor(b/3)+1;j++)interesting.add(i+j*65536);}
 scene.traverse(o=>{
  const kind=terr(o.name)?'terrain':road(o.name)?'road':apron(o.name)?'apron':null;if(!kind||!o.isMesh||o.isInstancedMesh)return;
  const p=o.geometry.attributes.position,idx=o.geometry.index,cache=[];
  const coord=i=>cache[i]??(cache[i]=V.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).toArray());
  const first=o.geometry.drawRange.start,end=Math.min(idx?.count??p.count,first+o.geometry.drawRange.count);
  for(let k=first;k<end;k+=3){const A=coord(idx?idx.getX(k):k),B=coord(idx?idx.getX(k+1):k+1),C=coord(idx?idx.getX(k+2):k+2),
   dx=B[0]-A[0],dz=B[2]-A[2],ex=C[0]-A[0],ez=C[2]-A[2],det=dx*ez-dz*ex;if(det>=-1e-8)continue;
   const xmin=Math.floor(Math.min(A[0],B[0],C[0])/3),xmax=Math.floor(Math.max(A[0],B[0],C[0])/3),zmin=Math.floor(Math.min(A[2],B[2],C[2])/3),zmax=Math.floor(Math.max(A[2],B[2],C[2])/3);
   let row;for(let i=xmin;i<=xmax;i++)for(let j=zmin;j<=zmax;j++){let key=i+j*65536;if(!interesting.has(key))continue;row??=[A,dx,dz,ex,ez,1/det,B[1]-A[1],C[1]-A[1],kind,o.name,k/3];if(!cells.has(key))cells.set(key,[]);cells.get(key).push(row);}
  }
 });
 return(x,z)=>{let max=-Infinity,source=null,ground=-Infinity;
  for(const [A,dx,dz,ex,ez,rec,dy,ey,kind,name,face] of cells.get(key(x,z))??[]){const xx=x-A[0],zz=z-A[2],a=(xx*ez-zz*ex)*rec,b=(dx*zz-dz*xx)*rec;if(a<-.000001||b<-.000001||a+b>1.000001)continue;const y=A[1]+a*dy+b*ey;if(kind==='terrain')ground=Math.max(ground,y);if(y>max){max=y;source=name;}}
  return {top:max,ground,source};
 };
}
// Upright curb concrete and lamp plinths are designed to emerge above grade;
// check the rendered terrain lies inside each vertical side, never count the
// intentional embed as a buried building. Also check curb's designed +.108 m
// across its four top corners, independent of the driver's placement sampler.
function foundations(scene){
 let prisms=[];const lampColor=new T.Color(0x95958a),areas=[];
 scene.traverse(o=>{const lamp=/^Official lot gardens (\d+)$/.exec(o.name),kerb=/^Official lot curb (\d+)$/.exec(o.name);if(!lamp&&!kerb)return;
  const layer=o.geometry.attributes.position,c=o.geometry.attributes.color,src=n=>V.fromBufferAttribute(layer,n).applyMatrix4(o.matrixWorld).toArray();
  for(let i=0;i+29<layer.count;){if(lamp&&Math.max(Math.abs(c.getX(i)-lampColor.r),Math.abs(c.getY(i)-lampColor.g),Math.abs(c.getZ(i)-lampColor.b))>.001){i+=3;continue;}
   const top=[0,1,2,5].map(n=>src(i+n)),xmin=Math.min(...top.map(v=>v[0])),xmax=Math.max(...top.map(v=>v[0])),zmin=Math.min(...top.map(v=>v[2])),zmax=Math.max(...top.map(v=>v[2]));
   // prism() emits top triangles followed by four vertical quads, six vertices each.
   const shapes=[0,1,2,3].map(k=>({hi:top[k][1],xz:[top[k][0],top[k][2]],lo:src(i+6+6*k+1)[1]}));
   areas.push([xmin,xmax,zmin,zmax]);prisms.push({lot:Number((lamp??kerb)[1]),kind:lamp?'lamp':'curb',shapes});i+=30;
  }
 });return {prisms,areas};
}
export function auditIngress(scene,mover){
 const routes=ingressRoutes(),{prisms,areas}=foundations(scene);for(const {from:[x,z],to:[xx,zz]} of routes)areas.push([Math.min(x,xx)-1.6,Math.max(x,xx)+1.6,Math.min(z,zz)-1.6,Math.max(z,zz)+1.6]);
 scene.updateMatrixWorld(true);scene.traverse(o=>{if(apron(o.name)&&o.isMesh){const bb=new T.Box3().setFromObject(o);areas.push([bb.min.x,bb.max.x,bb.min.z,bb.max.z]);}});
 const surface=buildIndex(scene,areas),traces=[],failures=[],found=[],hist={},apronCenters=[];
 scene.traverse(o=>{if(!apron(o.name)||!o.isMesh)return;const p=o.geometry.attributes.position,idx=o.geometry.index;
  const row={name:o.name,total:0,occupied:0,reachable:0,missingSurface:0,over3cm:0,max:0,worst:null};
  for(let j=0;j<idx.count;j+=6){const vertices=[0,1,2,5].map(k=>new T.Vector3().fromBufferAttribute(p,idx.getX(j+k)).applyMatrix4(o.matrixWorld)),c=vertices.reduce((v,w)=>v.add(w),new T.Vector3()).divideScalar(4);
   const avatar={};row.total++;if(!mover.place(avatar,{x:c.x,z:c.z,id:'ground'})){row.occupied++;continue;}
   row.reachable++;mover.move(avatar,.00001,0);const {top}=surface(avatar.x,avatar.z),dv=top-avatar.y;
   if(!Number.isFinite(top)){row.missingSurface++;continue;}if(Math.abs(dv)>.030001)row.over3cm++;if(Math.abs(dv)>row.max){row.max=Math.abs(dv);row.worst={x:c.x,z:c.z,delta:dv};}
  }apronCenters.push(row);
 });
 for(const {id,from,to} of routes){const dx=to[0]-from[0],dz=to[1]-from[1],d=Math.hypot(dx,dz),n=Math.ceil(d/.015);for(const offset of [-.45,0,.45])for(const reverse of [false,true]){
  let rr={id,offset,reverse,samples:0,blocked:0,unmeasured:0,over3cm:0,max:0,worst:null};traces.push(rr);
  const pos=i=>[from[0]+dx*i/n-dz*offset/d,from[1]+dz*i/n+dx*offset/d],p={},[x0,z0]=pos(reverse?n:0);
  if(!mover.place(p,{x:x0,z:z0,id:'ground'})){rr.blocked++;failures.push({id,issue:'spawn blocked',at:[x0,z0],offset,reverse});continue;}
  for(let k=0;k<=n;k++){const [x,z]=pos(reverse?n-k:k);if(k)mover.move(p,x-p.x,z-p.z);rr.samples++;
   if(Math.hypot(p.x-x,p.z-z)>.002){rr.blocked++;failures.push({id,issue:'blocked route',offset,reverse,requested:[x,z],actual:[p.x,p.z]});break;}
   const {top,source}=surface(p.x,p.z);if(!Number.isFinite(top)){rr.unmeasured++;continue;}
   const delta=top-p.y,abs=Math.abs(delta);if(abs>.030001)rr.over3cm++;
   if(abs>rr.max){rr.max=abs;rr.worst={x:p.x,z:p.z,delta,source,sole:p.y,top};}
  }
 }}
 for(const {lot,kind,shapes} of prisms){const ys=shapes.map(({xz:[x,z]})=>surface(x,z).ground);const hiG=Math.max(...ys);
  for(let k=0;k<4;k++){const {hi,lo,xz}=shapes[k],h=ys[k],missing=!Number.isFinite(h),above=missing?null:Math.max(0,lo-h),below=missing?null:Math.max(0,h-hi),offset=missing?null:hi-(kind==='lamp'?hiG+.13:h+.108);
   const key=kind+'-'+lot,row=hist[key]??={lot,kind,corners:0,missing:0,over3cm:0,maxGap:0,maxBuried:0,maxTopDatumError:0};row.corners++;if(missing){row.missing++;continue;}
   row.maxGap=Math.max(row.maxGap,above);row.maxBuried=Math.max(row.maxBuried,below);row.maxTopDatumError=Math.max(row.maxTopDatumError,Math.abs(offset));
   if(above>.03||below>.03||Math.abs(offset)>.03){row.over3cm++;found.push({lot,kind,xz,ground:h,hi,lo,above,below,offset});}
  }}
 return {routes:routes.length,traces:traces.length,density:.015,lateralOffsets:[-.45,0,.45],moverSamples:traces.reduce((s,r)=>s+r.samples,0),blocked:traces.reduce((s,r)=>s+r.blocked,0),missingSurface:traces.reduce((s,r)=>s+r.unmeasured,0),soleTopOver3cm:traces.reduce((s,r)=>s+r.over3cm,0),maxSoleTop:Math.max(...traces.map(r=>r.max)),apronCenters,foundationPrisms:prisms.length,foundationCorners:4*prisms.length,foundationOver3cm:found.length,missingFoundation:Object.values(hist).reduce((s,r)=>s+r.missing,0),foundationSummary:Object.values(hist),foundationResiduals:found,failedWalks:failures,walks:traces};
}
export function replayIngress(lite,inv){
 const {scene,blocks}=vehicleSpaceFixture(lite,{graded:true});
 if(inv)configureCampusCuts(inv.cuts);
 const raw=new T.Group(),a={scene:raw,after:new T.Group(),present:new T.Group(),lite,highRelief:true};installCampusRoads(T,a,{recurveMalinja:true,arcade:true});
 const pavement=roadPlayerBed({kerbBase:gateKerbBase(campusProfile)});
 gradeLegacyScene(T,{roots:[raw],grade:campusProfile,lite,makeGround:false,roadPlayerBed:pavement,cutRects:inv?.cuts??[],refineRects:groundGradeRefinements});
 const field=createSupportField({pavement,ground:gateFooting(campusGroundHeight),surfaces:inv?.supports??[]}),mover=createVerticalMover({field,colliders:inv?.colliders??blocks,world:worldV7});
 return {tier:lite?'Lite':'Full',inventory:inv?'browser supports/colliders and source fixture geometry':'offline physical collider fixture (no exported walkSupports)',...auditIngress(scene,mover)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){const [, ,tier='full',input='-',output='/tmp/v17-ingress.json']=process.argv,r=replayIngress(tier==='lite',input==='-'?null:JSON.parse(fs.readFileSync(input)));fs.writeFileSync(output,JSON.stringify(r,null,2));const {walks,foundationResiduals,failedWalks,foundationSummary,...sum}=r;console.log(sum,walks.filter(w=>w.blocked||w.over3cm||w.unmeasured).map(w=>[w.id,w.reverse,w.offset,w.blocked,w.over3cm,w.worst?.delta]));if(r.blocked||r.soleTopOver3cm||r.missingSurface||r.foundationOver3cm||r.missingFoundation||r.apronCenters.some(r=>r.over3cm||r.missingSurface))process.exitCode=1;}
