/**
 * Signed separation between all overlapping projected triangle pairs.
 * Sutherland-Hodgman clipping adapted from the Arena apron contact proof.
 * Differences between two height planes are affine: a minimum over each
 * overlap occurs at a corner, including crossings between triangle edges.
 * All lengths and areas are in the fitted game coordinate frame. UV seams,
 * edge contacts of zero projected area and numeric overlaps below 1e-10
 * are excluded. This checks the street writer's 4 layers, not all props.
 * CLI: node scripts/ground-contact.mjs . /tmp/terrain.json (from game root).
 * WINDOW=x0,z0,x1,z1 and POINT=x,z restrict optional diagnostic probes.
 * NO_ADAPTIVE=1 compares against the original ground lattice.
 * REQUIRE_MATCH=1 also requires paint clearance.
 */
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {writeFileSync,existsSync} from 'node:fs';
import {createRequire} from 'node:module';
const game=resolve(process.argv[2]||'.'),src=n=>import(pathToFileURL(resolve(game,'src',n+'.mjs')).href);
const T=createRequire(resolve(game,'package.json'))('three');
const {campusProfile:grade,worldV7:bounds,groundGradeRefinements:refineRects,configureCampusCuts}=await src('campus-height');
const {installCampusRoads}=await src('campus-packs/campus-roads');
const {gradeLegacyScene}=await src('grade-scene');
const {WEST_CUT}=await src('west-grade');
const [left,near,right,far]=(process.env.WINDOW??'').split(',').map(Number);
const world=process.env.WINDOW?{left,near,right,far}:bounds;
if(!(world.left<world.right&&world.near<world.far))throw Error('Bad X/Z window');
const holes=[WEST_CUT];
if(process.env.BLOCK_L!=='0'&&existsSync(resolve(game,'src/block-l/placement.mjs'))){
 const {riseWest,riseYard}=await src('block-l/placement');holes.push(riseWest,riseYard);
 const {entryCuts}=await src('block-l/front-pocket');holes.push(...entryCuts);
}
const cutRects=holes.map(c=>({...c,feather:.1,delta:null}));configureCampusCuts(cutRects);
const corners=[[world.left,world.near],[world.right,world.near],[world.right,world.far],[world.left,world.far]];
const threshold=1e-6;
function halfspace(P,dist){
 const out=[];
 for(let i=0;i<P.length;i++){
  const a=P[i],b=P[(i+1)%P.length],da=dist(a[0],a[1]),db=dist(b[0],b[1]);
  if(da>=0)out.push(a);
  if(da*db<0){
   const q=da/(da-db);out.push([a[0]+q*(b[0]-a[0]),a[1]+q*(b[1]-a[1])]);
  }
 }
 return out;
}
function clip(P,bounds){
 let out=P;
 for(let k=0;k<bounds.length;k++){
  const [ax,az]=bounds[k],[bx,bz]=bounds[(k+1)%bounds.length],dx=bx-ax,dz=bz-az;
  out=halfspace(out,(x,z)=>dx*(z-az)-dz*(x-ax));
  if(out.length<3)return [];
 }
 return out;
}
function area(P){
 if(P.length<3)return 0;
 const [x,z]=P[0];let a=0;
 for(let i=2;i<P.length;i++)a+=(P[i-1][0]-x)*(P[i][1]-z)-(P[i][0]-x)*(P[i-1][1]-z);
 return Math.abs(a)*.5;
}
// Road beds may overlap at a junction. Subtract each covering convex polygon
// from the remaining parts of a stripe so a pair is never counted twice
// when measuring unpainted gaps. Separation checks still visit every pair.
function subtract(P,bounds){
 const out=[];
 let inside=P;
 for(let k=0;k<bounds.length;k++){
  const [ax,az]=bounds[k],[bx,bz]=bounds[(k+1)%bounds.length],dx=bx-ax,dz=bz-az;
  const dist=(x,z)=>dx*(z-az)-dz*(x-ax);
  const extra=halfspace(inside,(x,z)=>-dist(x,z));
  if(area(extra)>1e-11)out.push(extra);
  inside=halfspace(inside,dist);
  if(inside.length<3)break;
 }
 return out;
}
const rims=cutRects.map(r=>{
 const [a,b,c,d]=[r.x-r.w/2,r.z-r.d/2,r.x+r.w/2,r.z+r.d/2].map(Math.fround);
 return {id:r.id,P:[[a,b],[c,b],[c,d],[a,d]]};
});
function polygons(g,terrain,sets){
 const c=g.attributes.position,I=g.index.array;
 const datum=terrain?null:Float64Array.from({length:c.count},(_,i)=>c.getY(i)-grade(c.getX(i),c.getZ(i)));
 for(let k=0;k<I.length;k+=3){
  const i=I[k],j=I[k+1],l=I[k+2];
  let type='ground';
  if(!terrain){
   const y=datum[i];
   if(Math.abs(y-datum[j])>1e-5||Math.abs(y-datum[l])>1e-5)continue;
   if(Math.abs(y-.055)<1e-5)type='walk';
   else if(Math.abs(y-.066)<1e-5)type='drive';
   else if(Math.abs(y-.08)<1e-5||Math.abs(y-.081)<1e-5||Math.abs(y-.0865)<1e-5||Math.abs(y-.0875)<1e-5)type='lane';
   else if(Math.abs(y-.087)<1e-5)type='crossing';
   else continue;
  }
  const x=c.getX(i),y=c.getY(i),z=c.getZ(i),u=c.getX(j),v=c.getZ(j),s=c.getX(l),q=c.getZ(l);
  const x0=Math.min(x,u,s),x1=Math.max(x,u,s),z0=Math.min(z,v,q),z1=Math.max(z,v,q);
  if(x1<=world.left||x0>=world.right||z1<=world.near||z0>=world.far)continue;
  const det=(u-x)*(q-z)-(v-z)*(s-x);if(Math.abs(det)<1e-11)continue;
  const dy=c.getY(j)-y,dy2=c.getY(l)-y,dx=(dy*(q-z)-dy2*(v-z))/det,dz=(dy2*(u-x)-dy*(s-x))/det;
  const h=(a,b)=>y+(a-x)*dx+(b-z)*dz;
  let P=det>0?[[x,z],[u,v],[s,q]]:[[x,z],[s,q],[u,v]];
  if(x0<world.left||x1>world.right||z0<world.near||z1>world.far)P=clip(P,corners);
  if(area(P)<1e-10)continue;
  sets[type].push({P,x0,x1,z0,z1,h});
 }
}
function bins(t,fn){
 for(let i=Math.floor(t.x0/3);i<=Math.floor(t.x1/3);i++)for(let j=Math.floor(t.z0/3);j<=Math.floor(t.z1/3);j++)fn(i*2048+j);
}
function index(polys){
 const cells=new Map();
 for(const p of polys)bins(p,key=>{if(!cells.has(key))cells.set(key,[]);cells.get(key).push(p);});
 return cells;
}
function compare(top,cells,tag,routes,paint=false){
 const report={tag,triangles:top.length,projectedArea:0,coveredByBoth:0,intersectionPolygons:0,corners:0,min:Infinity,max:-Infinity,negativePolygons:0,obscuredArea:0};
 const candidates=new Set();
 let uncovered=0;
 if(!paint)report.overCuts=Object.fromEntries(rims.map(r=>[r.id,0]));
 for(const a of top){
  report.projectedArea+=area(a.P);
  let residual=paint?[a.P]:null;
  if(!paint)for(const r of rims)report.overCuts[r.id]+=area(clip(a.P,r.P));
  candidates.clear();bins(a,key=>{for(const b of cells.get(key)??[])candidates.add(b);});
  for(const b of candidates){
   if(a.x0>=b.x1||a.x1<=b.x0||a.z0>=b.z1||a.z1<=b.z0)continue;
   const portion=clip(a.P,b.P),mass=area(portion);if(mass<1e-10)continue;
   report.coveredByBoth+=mass;report.intersectionPolygons++;
   if(paint&&residual.length)residual=residual.flatMap(p=>subtract(p,b.P));
   let below=false;
   for(const [x,z] of portion){
    const gap=a.h(x,z)-b.h(x,z);
    report.corners++;
    if(gap< -threshold)below=true;
    if(gap<report.min){report.min=gap;report.worst={x,z,upper:a.h(x,z),lower:b.h(x,z)};}
    report.max=Math.max(report.max,gap);
   }
   if(below){
    report.negativePolygons++;
    report.obscuredArea+=area(halfspace(portion,(x,z)=>b.h(x,z)-a.h(x,z)-threshold));
   }
  }
  if(paint)for(const polygon of residual)uncovered+=area(polygon);
 }
 if(report.worst)report.worst.id=routes.near([report.worst.x,report.worst.z],1.15)?.id;
 if(paint){
  report.repeatedAtJunction=Math.max(0,report.coveredByBoth-report.projectedArea+uncovered);
  report.unmatchedArea=uncovered;
 }else report.unmatchedArea=report.projectedArea-report.coveredByBoth-Object.values(report.overCuts).reduce((a,b)=>a+b,0);
 return report;
}
const rows=[];
for(const lite of [true,false]){
 const scene=new T.Group(),after=new T.Group(),present=new T.Group(),a={scene,after,present,lite,highRelief:true,block:()=>{}};
 const {routes}=installCampusRoads(T,a,{recurveMalinja:true,arcade:true});
 const base=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({name:'laterite'}));base.scale.set(1500,1500,1);base.rotation.x=-Math.PI/2;scene.add(base);
 const adaptiveGround=!process.env.NO_ADAPTIVE;
 const stats=gradeLegacyScene(T,{roots:[scene,present,after],grade,lite,cutRects,refineRects,adaptiveGround});
 const sets={ground:[],drive:[],walk:[],lane:[],crossing:[]};
 for(const o of scene.children){
  const terrain=o.name==='V7 · terrain mesh';
  if(terrain){
   const g=o.geometry;
   stats.upload={vertices:g.attributes.position.count,indices:g.index.array.constructor.name,triangles:g.index.count/3,
    bytes:g.index.array.byteLength+Object.values(g.attributes).reduce((n,a)=>n+a.array.byteLength,0),draws:Math.max(1,g.groups.length)};
  }
  if(terrain||o.name.startsWith('Campus streets / ')&&o.name.endsWith(':0'))polygons(o.geometry,terrain,sets);
 }
 const ground=index(sets.ground),drive=compare(sets.drive,ground,'asphalt above turf',routes),walk=compare(sets.walk,ground,'walk above turf',routes);
 const asphalt=index(sets.drive);
 const lane=compare(sets.lane,asphalt,'lane paint above asphalt',routes,true);
 const crossing=compare(sets.crossing,asphalt,'crosswalk paint above asphalt',routes,true);
 const point=process.env.POINT?.split(',').map(Number),spot={};
 if(point){
  const [x,z]=point;
  for(const [type,tris] of Object.entries(sets)){
   const hits=tris.filter(t=>t.P.every(([a,b],k,P)=>{const [c,d]=P[(k+1)%P.length];return (c-a)*(z-b)-(d-b)*(x-a)>=-1e-8;}));
   if(hits.length)spot[type]=hits.map(t=>t.h(x,z));
  }
  console.log(lite?'lite':'full','point',point,JSON.stringify(spot));
 }
 rows.push({lite,adaptiveGround,world,point,spot,stats,drive,walk,lane,crossing});
 console.log(lite?'lite':'full','terrain',sets.ground.length,'tris');
 for(const m of [drive,walk,lane,crossing])console.log(m.tag,JSON.stringify({gap:m.min,worst:m.worst,negative:m.negativePolygons,area:m.obscuredArea,unmatched:m.unmatchedArea,pairs:m.intersectionPolygons,corners:m.corners}));
}
writeFileSync(process.argv[3]||'ground-contact.json',JSON.stringify(rows,null,2)+'\n');
for(const r of rows){
 if(!process.env.WINDOW){
  assert.ok(r.drive.projectedArea>19000&&r.walk.projectedArea>5000&&r.lane.projectedArea>60&&r.crossing.projectedArea>45,'incomplete street geometry');
  for(const m of [r.drive,r.walk,r.lane,r.crossing])assert.ok(m.corners>500&&Number.isFinite(m.min),'missing pair coverage: '+m.tag);
  for(const m of [r.drive,r.walk])assert.ok(Math.abs(m.unmatchedArea)<.00001,'paving coverage changed outside known terrain cuts: '+m.tag);
 }
 if(!r.adaptiveGround)continue;
 assert.equal(r.stats.groundMeshes,1);assert.equal(r.stats.upload.draws,1);
 assert.equal(r.stats.ground.capped,false);assert.equal(r.stats.roads.capped,false);
 assert.ok(r.stats.upload.vertices<=(r.lite?65500:95000));
 assert.ok(r.stats.upload.bytes<=(r.lite?3700000:6600000));
 if(r.lite)assert.equal(r.stats.upload.indices,'Uint16Array');
 for(const m of [r.drive,r.walk,...(process.env.REQUIRE_MATCH?[r.lane,r.crossing]:[])])assert.equal(m.negativePolygons,0,m.tag+' has negative gap');
}
