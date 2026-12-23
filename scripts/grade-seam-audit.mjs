// Run on the data emitted by a QA build, not a hand-authored replica of the campus.
// node scripts/grade-seam-audit.mjs --url file:///.../qa.html --json report.json
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';
import {configureCampusCuts,campusProfile,campusGroundHeight,worldV7} from '../src/campus-height.mjs';
import {gateFooting} from '../src/pintu-paving.mjs';
import * as T from 'three';
import {map} from '../src/world.mjs';
import {courtPerimeterFooting} from './court-perimeter-footing.mjs';
import {installGateCourt,installSouthCourts,southCourtFootprints} from '../src/south-courts.mjs';
import {arenaEastCourtFootprints,installArenaEastCourts} from '../src/arena-east-courts.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
const rnd=n=>+(n.toFixed(5));
const aabbPoint=(s,u,v)=>{const c=Math.cos(s.yaw||0),r=Math.sin(s.yaw||0);return [s.x+c*u+r*v,s.z-r*u+c*v];};
const level=(s,x,z)=>s.y+(s.slopeX||0)*(x-s.x)+(s.slopeZ||0)*(z-s.z);
const isStep=s=>s.stair||/(?:step|riser|tread|stair|flight)[-.]?\d+/i.test(s.id);
const limit={contact:.03,edge:.18};
export function auditSupports({supports,colliders=[],cuts=[]}, {ground=gateFooting(campusGroundHeight),visualGround=campusProfile,world=worldV7}={}){
 if(!Array.isArray(supports)||!supports.length||supports.some(s=>!s.id||!Number.isFinite(s.y))||new Set(supports.map(s=>s.id)).size!==supports.length)throw Error('Invalid or empty support inventory');
 const field=createSupportField({ground,surfaces:supports}),mover=createVerticalMover({field,colliders,world});
 const byId=new Map(supports.map(s=>[s.id,s]));
 const rows=[],joins=[],perimeter=[],counts={supports:supports.length,colliders:colliders.length,cutouts:cuts.length,samples:0,noGround:0,solidOrWall:0,replacedGround:0,overlay:0,aboveThreshold:0,belowThreshold:0,withinThreshold:0,edgeSamples:0,slopedEndpoints:0};
 for(const s of supports){
  const row={id:s.id,above:0,below:0,on:0,excluded:0,low:null,high:null,samples:0};
  const nu=Math.max(1,Math.ceil(s.w)),nv=Math.max(1,Math.ceil(s.d));
  const sample=(u,v)=>{
   const [x,z]=aabbPoint(s,u,v),y=level(s,x,z),g=ground(x,z);counts.samples++;row.samples++;
   if(g==null){counts.noGround++;row.excluded++;return;}
   if(!mover.open(x,y,z)){counts.solidOrWall++;row.excluded++;return;}
   if(s.replacesGround){counts.replacedGround++;row.excluded++;return;}
   // A higher, overlapping *nearby* tread/landing covers the lower registered support.
   // Do not suppress a different storey merely because its footprint overlaps.
   if(field.at(x,z).some(o=>o.id!=='ground'&&o.id!==s.id&&o.y>y+.001&&o.y-y<.26&&o.priority>=(s.priority||0))){counts.overlay++;row.excluded++;return;}
   const h=y-visualGround(x,z);
   if(row.low===null||h<row.low.dy)row.low={dy:rnd(h),x:rnd(x),z:rnd(z)};
   if(row.high===null||h>row.high.dy)row.high={dy:rnd(h),x:rnd(x),z:rnd(z)};
   if(h < -limit.contact){counts.belowThreshold++;row.below++;}
   else if(h > limit.contact){counts.aboveThreshold++;row.above++;}
   else {counts.withinThreshold++;row.on++;}
  };
  for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++)sample((i/nu-.5)*s.w*.999,(j/nv-.5)*s.d*.999);
  sample(0,0);rows.push(row);
  // Every rectangular support edge, not just ramp endpoints. A drop at a
  // roof parapet, balcony, retaining wall or stair side is not an entrance.
  // Keep unresolved exposed edges in the report rather than silently passing them.
  const edges={id:s.id,classes:{},largestUnresolved:null};
  for(const axisU of [true,false])for(const sign of [-1,1]){
   const half=(axisU?s.w:s.d)/2,lateral=axisU?s.d:s.w,n=Math.max(1,Math.ceil(lateral/.75));
   for(let i=0;i<n;i++){
    const v=((i+.5)/n-.5)*lateral,xy=t=>aabbPoint(s,axisU?sign*(half+t):v,axisU?v:sign*(half+t));
    const [x,z]=xy(-.002),[nx,nz]=xy(.002),y=level(s,x,z);
    let kind='solid-or-wall';
    if(mover.open(x,y,z)){
     const near=field.at(nx,nz).filter(o=>o.id!==s.id&&mover.open(nx,o.y,nz)).sort((a,b)=>Math.abs(y-a.y)-Math.abs(y-b.y));
     if(!near.length)kind='no-open-neighbour';
     else{
      const o=near[0],dy=o.y-y;
      if(Math.abs(dy)<=limit.edge)kind='connected';
      else if(isStep(s)||isStep(byId.get(o.id)||{id:o.id}))kind='stair-side-or-end-review';
      else{
       kind='unverified-perimeter-drop';
       if(!edges.largestUnresolved||Math.abs(dy)>Math.abs(edges.largestUnresolved.dy))edges.largestUnresolved={x:rnd(x),z:rnd(z),dy:rnd(dy),next:o.id};
      }
     }
    }
    edges.classes[kind]=(edges.classes[kind]||0)+1;
   }
  }
  perimeter.push(edges);
  // Opposite short ends of real ramp only. An exposed side of an
  // elevated walkway is not a broken transition merely because it has a drop.
  const c=Math.cos(s.yaw||0),r=Math.sin(s.yaw||0),
   gu=(s.slopeX||0)*c-(s.slopeZ||0)*r,gv=(s.slopeX||0)*r+(s.slopeZ||0)*c;
  if(Math.max(Math.abs(gu),Math.abs(gv))<.001)continue;
  for(const sign of [-1,1]){
   const alongU=Math.abs(gu)>Math.abs(gv),half=(alongU?s.w:s.d)/2,lateral=alongU?s.d:s.w;
   const points=[];counts.slopedEndpoints++;
   for(const f of [-.25,0,.25]){
    const xy=t=>aabbPoint(s,alongU?sign*(half+t):lateral*f,alongU?lateral*f:sign*(half+t));
    const [x,z]=xy(-.002),[nx,nz]=xy(.002),y=level(s,x,z);
    counts.edgeSamples++;
    if(!mover.open(x,y,z)){points.push({status:'occupied'});continue;}
    const near=field.at(nx,nz).filter(q=>q.id!==s.id&&mover.open(nx,q.y,nz)).sort((a,b)=>Math.abs(a.y-y)-Math.abs(b.y-y));
    if(!near.length){points.push({status:'no-open-neighbour'});continue;}
    const o=near[0],delta=o.y-y,step=isStep(s)||isStep(byId.get(o.id)||{id:o.id});
    points.push({x:rnd(x),z:rnd(z),delta:rnd(delta),next:o.id,status:Math.abs(delta)<=limit.edge?'joined':step?'explicit-stair-review':'unverified-edge-drop'});
   }
   joins.push({id:s.id,end:sign,points});
  }
 }
 return {tolerances:limit,counts,rows,slopedJoins:joins,perimeter};
}

// Independently raycast the production court meshes against the same support field
// and player collision as the running game. Never call a higher unrelated floor
// a suitable match; use the surface the grounded mover actually settles onto.
export function auditCourtContact(inputs){
 const {supports,colliders}=inputs,scene=new T.Group(),present=new T.Group(),after=new T.Group(),roots=[scene,present,after];
 const a={scene,present,after,highRelief:true,lite:false,block(){},canvasMat(){return null;}};
 installSouthCourts(T,a,map);installGateCourt(T,a,0,0);installArenaEastCourts(T,a,map);
 gradeLegacyScene(T,{roots,grade:campusProfile,makeGround:false});scene.updateMatrixWorld(true);
 const courtMeshes=[],down=new T.Vector3(0,-1,0);scene.traverse(o=>{if(o.isMesh && o.name.includes('acrylic'))courtMeshes.push(o);});
 const field=createSupportField({ground:gateFooting(campusGroundHeight),surfaces:supports}),mover=createVerticalMover({field,colliders,world:worldV7});
 return [...southCourtFootprints(map),...arenaEastCourtFootprints(map)].map(court=>{
  const r={id:court.id,samples:0,occupied:0,noSurface:0,violations:0,maxAbs:0};
  for(const u of [-.39,-.195,0,.195,.39])for(const v of [-.39,-.195,0,.195,.39]){
   const x=court.x+u*court.width,z=court.z+v*court.depth,g=campusProfile(x,z);
   const hit=new T.Raycaster(new T.Vector3(x,g+.5,z),down,0,1).intersectObjects(courtMeshes)[0];
   if(!hit){r.noSurface++;continue;}
   const p={};if(!mover.place(p,{x,z,id:'ground'})){r.occupied++;continue;}
   mover.move(p,.00001,0);
   const d=hit.point.y-p.y;r.samples++;r.maxAbs=Math.max(r.maxAbs,rnd(Math.abs(d)));
   if(Math.abs(d)>limit.contact)r.violations++;
  }
  return r;
 });
}

async function capture(url,output){
 const require=createRequire(import.meta.url);
 const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try {const p=await b.newPage({viewport:{width:640,height:360}});await p.goto(url);await p.waitForFunction(()=>!!window.__campus?.gradeSeamInputs,null,{timeout:240000});
  const data=await p.evaluate(roads=>({...window.__campus.gradeSeamInputs(),...(roads?{roadFeet:window.__campus.roadFootAudit()}: {})}),process.argv.includes('--roads'));if(output)writeFileSync(output,JSON.stringify(data));return data;
 }finally{await b.close();}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const arg=k=>{const i=process.argv.indexOf(k);return i<0?null:process.argv[i+1];};
 const input=arg('--input'),url=arg('--url');
 if(!input&&!url)throw Error('Use --input inventory.json or --url <QA HTML URL>');
 const data=input?JSON.parse(readFileSync(input)):await capture(url,arg('--save-input'));
 configureCampusCuts(data.cuts);
 const result=auditSupports(data);result.courtFeet=auditCourtContact(data);if(data.roadFeet)result.roadFeet=data.roadFeet;
 if(process.argv.includes('--court-rims'))result.courtPerimeters={full:courtPerimeterFooting({cuts:data.cuts}),lite:courtPerimeterFooting({cuts:data.cuts,lite:true})};
 if(arg('--json'))writeFileSync(arg('--json'),JSON.stringify(result,null,2));
 console.log(JSON.stringify(result.counts));
}
