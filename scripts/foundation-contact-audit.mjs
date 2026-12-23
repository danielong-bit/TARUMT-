import * as T from 'three';
import {pathToFileURL} from 'node:url';
import {buildWorld,map} from '../src/world.mjs';
import {installCampusInfill} from '../src/campus-packs/campus-infill.mjs';
import {campusProfile,groundGradeRefinements} from '../src/campus-height.mjs';
import {gradeLegacyScene,makeCampusGround} from '../src/grade-scene.mjs';
import {eastMeshProbe} from '../test/east-mesh-probe.mjs';
const targets=[
 ['M',...map(565,493),27,19],['N',...map(475,407),17,22],['V',...map(990,524),29,15],
 ['DK A',...map(477,510),14,15],['P',...map(356,329),16,26],['DK B',...map(205,487),10,10],
 ['Club House',...map(936-9/.34,409),14,13],...[[-108,-157],[-135,-177],[-95,-174],[-155,-165]].map(([x,z],i)=>['Tower '+(i+1),x,z,19,15])
];
function perimeter(x,z,w,d,fn){
 for(const sign of [-1,1])for(const [sx,sz] of [[w,0],[0,d]]){
  const length=sx?d:w, n=Math.ceil(length/.4);
  for(let i=0;i<=n;i++){const t=i/n-.5;fn(x+(sx?sign*w/2:w*t),z+(sz?sign*d/2:d*t));}
 }
}
export function emittedCampus(lite){
 const scene=new T.Group(),one=new T.BoxGeometry(),tile=new T.PlaneGeometry(),cuts=[];
 const matte=(name,color)=>new T.MeshBasicMaterial({name,color});
 const api={scene,lite,highRelief:true,dk6:true,scTutorial:true,seStudios:true,d108:true,gate2Street:true,citcSetback:true,
  present:new T.Group(),after:new T.Group(),mat:matte,canvasMat:matte,rng:()=>.45,block(){},support(){},terrainCut:r=>cuts.push(r),
  box(x,y,z,w,h,d,m,yaw=0){const o=new T.Mesh(one,m);o.scale.set(w,h,d);o.position.set(x,y,z);o.rotation.y=yaw;scene.add(o);return o;},
  flat(x,z,w,d,m,y=0){const o=new T.Mesh(tile,m);o.scale.set(w,d,1);o.position.set(x,y,z);o.rotation.x=-Math.PI/2;scene.add(o);return o;},
  sign(txt,x,y,z,w,h,op={}){const o=new T.Mesh(tile,matte('sign','#333'));o.scale.set(w,h,1);o.position.set(x,y,z);o.rotation.y=op?.yaw??0;scene.add(o);return o;}
 };
 buildWorld(T,api);installCampusInfill(T,api,{map,lite,dem:true});
 return {scene,cuts,matte};
}
export function auditFoundations(lite){
 const {scene,cuts,matte}=emittedCampus(lite);
 // Isolate the real emitted shell or retaining footing before applying the same
 // rendering grade; not a list of idealised test boxes or collision rectangles.
 const close=(a,b)=>Math.abs(a-b)<1e-4, selected=targets.map(([id,x,z,w,d])=>{
  const foot=scene.getObjectByName('Hillside footing · '+id);
  const shell=scene.children.find(o=>o.isMesh&&o.material?.name===(id.startsWith('Tower ')?'apartment panel':'brick')&&close(o.position.x,x)&&close(o.position.z,z)&&close(o.scale.x,w)&&close(o.scale.z,d));
  if(!shell)throw Error('Missing emitted physical mesh: '+id); return {id,x,z,w,d,shell,foot:foot??shell};
 });
 const bodies=new T.Group();for(const v of selected){bodies.add(v.shell);if(v.foot!==v.shell)bodies.add(v.foot);}
 gradeLegacyScene(T,{roots:[bodies],grade:campusProfile,lite,makeGround:false});
 const terrain=makeCampusGround(T,campusProfile,{step:lite?5:3.5,cutRects:cuts,refineRects:groundGradeRefinements,material:matte('terrain','#ccc')});
 const sample=eastMeshProbe(terrain,{west:-190,east:109,north:-193,south:-21,ceiling:35});
 const results=selected.map(({id,x,z,w,d,foot,shell})=>{
  const skirt=new T.Box3().setFromObject(foot),body=new T.Box3().setFromObject(shell);let signedMax=-Infinity,min=Infinity,count=0,profileDelta=0;
  perimeter(x,z,w,d,(px,pz)=>{
   const g=sample.at(px,pz)[0]?.y;
   if(!Number.isFinite(g))throw Error('Missing rendered terrain below '+id+' at '+[px,pz]);
   const gap=skirt.min.y-g;signedMax=Math.max(signedMax,gap);min=Math.min(min,gap);count++;
   profileDelta=Math.max(profileDelta,Math.abs(g-(campusProfile(px,pz)-.032)));
  });
  return {id,samples:count,foot:foot!==shell,maxAir:+Math.max(signedMax,0).toFixed(4),signedMax:+signedMax.toFixed(4),minGap:+min.toFixed(4),bodyToFoundation:+(body.min.y-skirt.max.y).toFixed(4),terrainInterpolation:+profileDelta.toFixed(4)};
 });return results;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)for(const lite of [false,true])console.log((lite?'Lite':'Full')+': '+JSON.stringify(auditFoundations(lite)));
