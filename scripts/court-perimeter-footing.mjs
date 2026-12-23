// Independent rendered-terrain contact check: actual court underside ray vs the actual
// triangulated render surface (including grade refinements), at 25 cm perimeter intervals.
// Not the mathematical ground-height predictor used for movement.
import * as T from 'three';
import {southCourtFootprints,installSouthCourts,installGateCourt} from '../src/south-courts.mjs';
import {map} from '../src/world.mjs';
import {campusProfile,groundGradeRefinements} from '../src/campus-height.mjs';
import {groundData} from '../src/ground-data.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';
export function courtPerimeterFooting({cuts=[],lite=false}={}){
 const scene=new T.Group(),present=new T.Group(),after=new T.Group();
 const a={scene,present,after,highRelief:true,lite,block(){},canvasMat(){return null;}};
 installSouthCourts(T,a,map);installGateCourt(T,a,0,0);
 gradeLegacyScene(T,{roots:[scene,present,after],grade:campusProfile,makeGround:false});scene.updateMatrixWorld(true);
 const {position,index}=groundData(campusProfile,{step:lite?5:3.5,cutRects:cuts,refineRects:groundGradeRefinements});
 const area=[],v=i=>position.subarray(3*i,3*i+3);
 for(let j=0;j<index.length;j+=3){
  const a=v(index[j]),b=v(index[j+1]),c=v(index[j+2]);
  if(Math.min(a[0],b[0],c[0])>-30||Math.max(a[0],b[0],c[0])< -80||Math.min(a[2],b[2],c[2])>95||Math.max(a[2],b[2],c[2])<39)continue;
  area.push(...a,...b,...c);
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(area,3));
 const ground=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide}));
 const slabs=[];scene.traverse(o=>{if(o.isMesh&&o.name.includes('/ shade /'))slabs.push(o)});
 const down=new T.Vector3(0,-1,0),up=new T.Vector3(0,1,0),r=new T.Raycaster();
 const records=[];
 for(const c of southCourtFootprints(map)){
  const apron=c.sport==='volleyball'?0:.08,w=c.width+apron,d=(c.slabDepth||c.depth)+apron;
  const out={id:c.id,n:0,uncovered:0,airOver3cm:0,topBurialOver3cm:0,maxAir:0,maxIntrusion:0,minSink:Infinity,maxSink:-Infinity};
  for(const axis of [0,1])for(const s of [-1,1]){
   const n=Math.ceil((axis?w:d)/.25);
   for(let i=0;i<=n;i++){
    const u=(i/n-.5)*.999,v=s*.499, x=c.x+(axis?u:v)*w, z=c.z+(axis?v:u)*d, y=campusProfile(x,z);
    r.set(new T.Vector3(x,y+4,z),down);r.near=0;r.far=8;const h=r.intersectObject(ground)[0]?.point.y;
    r.set(new T.Vector3(x,y-2,z),up);r.near=0;r.far=4;const low=r.intersectObjects(slabs)[0]?.point.y;
    r.set(new T.Vector3(x,y+2,z),down);r.near=0;r.far=4;const hi=r.intersectObjects(slabs)[0]?.point.y;
    if(![h,low,hi].every(Number.isFinite)){out.uncovered++;continue;}
    const gap=low-h,burial=h-hi;out.n++;if(gap>.03)out.airOver3cm++;if(burial>.03)out.topBurialOver3cm++;
    out.maxAir=Math.max(out.maxAir,gap);out.maxIntrusion=Math.max(out.maxIntrusion,burial);out.minSink=Math.min(out.minSink,-gap);out.maxSink=Math.max(out.maxSink,-gap);
   }
  }
  for(const key of ['maxAir','maxIntrusion','minSink','maxSink'])out[key]=+out[key].toFixed(5);
  records.push(out);
 }
 return records;
}
