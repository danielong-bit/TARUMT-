// Desktop CPU screen for holes and vertical discrepancies in generated road
// and walk corridors. Does not claim the surveyed alignment or body clearance;
// Arena and other independently drawn/legacy overlays require their own probes.
import * as T from 'three';
import {writeFileSync} from 'node:fs';
import {roadWriter} from '../src/campus-packs/campus-road-geometry.mjs';
import {createRoadIndex} from '../src/campus-packs/campus-road-math.mjs';
import {createSurfaces,SURFACE} from '../src/campus-packs/campus-road-surfaces.mjs';
import {gradeLegacyScene,makeCampusGround} from '../src/grade-scene.mjs';
import {campusProfile as grade,groundGradeRefinements} from '../src/campus-height.mjs';

function surfaceSamples(meshes,cell=5){
 const cells=new Map(),p=new T.Vector3(), key=(i,j)=>i+':'+j;
 for(const mesh of meshes){
  const geo=mesh.geometry,ix=geo.index?.array,xyz=geo.attributes.position;
  if(!ix||!xyz)continue;
  const world=mesh.matrixWorld,pts=Array.from({length:xyz.count},(_,i)=>p.fromBufferAttribute(xyz,i).applyMatrix4(world).toArray());
  for(let i=0;i<ix.length;i+=3){
   const A=pts[ix[i]],B=pts[ix[i+1]],C=pts[ix[i+2]];
   const ux=B[0]-A[0],uz=B[2]-A[2],vx=C[0]-A[0],vz=C[2]-A[2];
   const d=ux*vz-uz*vx;if(Math.abs(d)<1e-9)continue;
   const bx=[A[0],B[0],C[0]],bz=[A[2],B[2],C[2]];
   const tri=[A,ux,uz,vx,vz,d,B[1]-A[1],C[1]-A[1]];
   for(let x=Math.floor(Math.min(...bx)/cell);x<=Math.floor(Math.max(...bx)/cell);x++)
    for(let z=Math.floor(Math.min(...bz)/cell);z<=Math.floor(Math.max(...bz)/cell);z++){
     const k=key(x,z),b=cells.get(k);if(b)b.push(tri);else cells.set(k,[tri]);
    }
  }
 }
 return (x,z,want=null)=>{
  let y=null;
  for(const [A,ux,uz,vx,vz,d,uy,vy] of cells.get(key(Math.floor(x/cell),Math.floor(z/cell)))??[]){
   const dx=x-A[0],dz=z-A[2],u=(dx*vz-dz*vx)/d,v=(dz*ux-dx*uz)/d;
   if(u<-.000001||v<-.000001||u+v>1.000001)continue;
   const h=A[1]+u*uy+v*vy;
   if(y===null||(want===null?h>y:Math.abs(h-want)<Math.abs(y-want)))y=h;
  }
  return y;
 };
}
const round=n=>+n.toFixed(3);
const rows=[];
for(const lite of [true,false]){
 const scene=new T.Group(),routes=createRoadIndex({recurve:true});
 const w=roadWriter(T,{scene,lite,highRelief:true});
 createSurfaces(w,routes);w.finish();
 gradeLegacyScene(T,{roots:[scene],grade,makeGround:false,lite});
 scene.updateMatrixWorld(true);
 const ground=makeCampusGround(T,grade,{step:lite?5:3.5,refineRects:groundGradeRefinements});
 ground.updateMatrixWorld(true);
 const onDeck=surfaceSamples(scene.children.filter(m=>m.name.endsWith(':0'))),onGround=surfaceSamples([ground]);
 for(const q of routes.lines){
  const v={tier:lite?'Lite':'Full',id:q.id,kind:q.kind,stations:0,samples:0,missing:0,missingPoints:[],badHeight:0,buried:0,raised:0,worstHeight:null,worstTerrain:null};
  const n=Math.max(2,Math.ceil(q.length/1.25));
  for(let i=1;i<n;i++){
   const s=q.length*i/n;v.stations++;
   for(const u of [0,-q.half*.82,q.half*.82]){
    const [x,z]=q.at(s,u),expected=grade(x,z)+(q.kind==='walk'?SURFACE.walk:SURFACE.drive);
    const deck=onDeck(x,z,expected),terrain=onGround(x,z);
    v.samples++;
    if(deck===null){v.missing++;v.missingPoints.push([round(s),round(u),round(x),round(z)]);continue;}
    const d=deck-expected;
    if(Math.abs(d)>.07)v.badHeight++;
    if(!v.worstHeight||Math.abs(d)>Math.abs(v.worstHeight.error))v.worstHeight={error:round(d),x:round(x),z:round(z)};
    if(terrain!==null){
     const sep=deck-terrain;
     if(sep<-.05)v.buried++;
     if(sep>.19)v.raised++;
     if(!v.worstTerrain||Math.abs(sep-.085)>Math.abs(v.worstTerrain.separation-.085))v.worstTerrain={separation:round(sep),x:round(x),z:round(z)};
    }
   }
  }
  rows.push(v);
 }
}
const result={scope:'Generated road and walk surface triangles + tessellated terrain without site cuts or legacy/area-specific overlays. Flags are screening candidates, not measured site defects. Endpoints, body clearance and appearance are separately verified.',rows};
const dest=process.argv[2];if(dest)writeFileSync(dest,JSON.stringify(result,null,2)+'\n');
for(const tier of ['Lite','Full']){
 const r=rows.filter(x=>x.tier===tier),sum=k=>r.reduce((a,x)=>a+x[k],0);
 console.log(tier,r.length+' corridors',sum('samples')+' samples','missing '+sum('missing'),'height '+sum('badHeight'),'buried '+sum('buried'),'raised '+sum('raised'));
 for(const x of r.filter(x=>x.missing||x.badHeight||x.buried||x.raised))
  console.log(x.id,'flags',x.missing,x.badHeight,x.buried,x.raised,x.worstTerrain);
}
