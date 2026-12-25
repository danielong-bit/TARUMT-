// Headless ray/contact screen of actual grade-tessellated street meshes.
// Optional --inventory <QA gradeSeamInputs JSON> uses the real cut registry.
import * as T from 'three';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {createRoadIndex,installCampusRoads} from '../../src/campus-packs/campus-roads.mjs';
import {gradeLegacyScene,makeCampusGround} from '../../src/grade-scene.mjs';
import {campusProfile,campusGroundHeight,configureCampusCuts,groundGradeRefinements,worldV7} from '../../src/campus-height.mjs';
import {roadPlayerBed} from '../../src/road-player-bed.mjs';
import {vehiclePavement} from '../../src/vehicle-pavement.mjs';
import {createSupportField,createVerticalMover} from '../../src/vertical-motion.mjs';
import {eastMeshProbe} from '../../test/east-mesh-probe.mjs';

const bounds={west:-224,east:-145,north:-43,south:-14,ceiling:20};
const footwayTags=new Set(['0.055','0.058','0.060']);
const n=v=>Number(v.toFixed(8));

function tagStreetCaps(scene){
 const all=new T.Group();
 for(const o of scene.children.filter(m=>m.material?.name==='asphalt')){
  const geom=o.geometry,box=geom.boundingBox;
  if(box.max.x<bounds.west||box.min.x>bounds.east||box.max.z<bounds.north||box.min.z>bounds.south)continue;
  const pos=geom.attributes.position,idx=geom.index.array,groups=new Map();
  const tags=Array.from({length:pos.count},(_,i)=>(pos.getY(i)-campusProfile(pos.getX(i),pos.getZ(i))).toFixed(3));
  for(let i=0;i<idx.length;i+=3){
   const [a,b,c]=[idx[i],idx[i+1],idx[i+2]],name=tags[a];
   if(tags[b]!==name||tags[c]!==name||Number(name)>.2||Number(name)<-.12)continue;
   const list=groups.get(name)||[];list.push(a,b,c);groups.set(name,list);
  }
  for(const [key,indices] of groups){
   const g=new T.BufferGeometry();
   g.setAttribute('position',geom.attributes.position);
   g.setIndex(indices);
   const m=new T.Mesh(g,o.material);m.name=key;all.add(m);
  }
 }
 return all;
}

export function gate3SeamScreen(lite,{cuts=[],terrain=true}={}){
 configureCampusCuts(cuts);
 const routes=createRoadIndex({recurve:true}),road=routes.byId.get('gate3-spur'),walk=routes.byId.get('red-bricks-avenue');
 const scene=new T.Group(),present=new T.Group(),after=new T.Group(),pavement=roadPlayerBed(),colliders=[];
 const api={scene,present,after,lite,highRelief:true,block(x,z,w,d,yaw=0,o={}){colliders.push({x,z,w,d,yaw,...o});},sign(){}};
 installCampusRoads(T,api,{arcade:true,recurveMalinja:true});
 const stats=gradeLegacyScene(T,{roots:[scene,present,after],grade:campusProfile,roadPlayerBed:pavement,lite,makeGround:false});
 const taggedRoot=tagStreetCaps(scene),tagged=eastMeshProbe(taggedRoot,bounds);
 // Both the actual vehicle surface and roadPlayerBed consume the same
 // emitted street meshes. A redundant light surface must never be nearer.
 scene.updateMatrixWorld(true);
 const vehicle=vehiclePavement(T,scene,{west:worldV7.left,east:worldV7.right,north:worldV7.near,south:worldV7.far});
 let motorSamples=0,missingMotor=0,walkOverlapCount=0,protrusions=0,maxProtrusion=0,maxPlayerVehicleGap=0,maxPlayerMotorGap=0,sample=null;
 for(let t=9.3;t<27;t+=.05)for(let u=-road.half+.15;u<road.half-.14;u+=.1){
  const [x,z]=road.at(t,u),hits=tagged.at(x,z),asph=hits.find(h=>h.name==='0.066');
  motorSamples++;
  if(!asph){missingMotor++;continue;}
  const ped=hits.find(h=>footwayTags.has(h.name));
  if(ped){
   walkOverlapCount++;const diff=ped.y-asph.y;
   if(diff>.0005){protrusions++;if(diff>maxProtrusion){maxProtrusion=diff;sample={x,z,t,u,footwayDatum:Number(ped.name),over:n(diff)};}}
  }
  const foot=pavement.at(x,z,campusGroundHeight(x,z)),drive=vehicle(x,z,campusProfile(x,z));
  if(foot&&drive!==null){maxPlayerVehicleGap=Math.max(maxPlayerVehicleGap,Math.abs(foot.y-drive));maxPlayerMotorGap=Math.max(maxPlayerMotorGap,Math.abs(foot.y-asph.y));}
  else missingMotor++;
 }
 // The pedestrian path that peels away east remains rendered and supported.
 // Filter by actual motor cap (not an approximate nearest-distance formula).
 let exposedSamples=0,missingExposed=0,invalidExposedFoot=0;
 for(let t=.5;t<=55;t+=.25)for(const u of [-.75,0,.75]){
  const [x,z]=walk.at(t,u),hits=tagged.at(x,z);
  if(hits.some(h=>h.name==='0.066'))continue;
  exposedSamples++;
  if(!hits.some(h=>h.name==='0.055'))missingExposed++;
  const foot=pavement.at(x,z,campusGroundHeight(x,z));
  if(!foot)invalidExposedFoot++;
 }
 // Physical bidirectional ingress must remain normal, including the part
 // where the concrete path diverges from the motor drive.
 const field=createSupportField({ground:campusGroundHeight,surfaces:[],pavement}),mover=createVerticalMover({field,world:worldV7,colliders});
 let movementSamples=0,blocked=0,maxMoveRise=0;
 for(const dir of [1,-1]){
  const start=dir===1?0:45,end=dir===1?45:0,[x,z]=walk.at(start),p={bodyHeight:1.76};
  if(!mover.place(p,{x,z,id:'ground'})){blocked++;continue;}
  const steps=Math.ceil(Math.abs(end-start)/.06);
  for(let i=1;i<=steps;i++){
   const [a,b]=walk.at(start+(end-start)*i/steps),prev=p.y;mover.move(p,a-p.x,b-p.z);movementSamples++;
   if(Math.hypot(a-p.x,b-p.z)>.002)blocked++;
   maxMoveRise=Math.max(maxMoveRise,Math.abs(p.y-prev));
  }
 }
 // Reproject the exact Gate 3 review screenshot pose onto the authored
 // street caps. These rays distinguish overlapping materials, not lighting.
 const camera=new T.PerspectiveCamera(60,640/400,.065,1250);
 camera.position.set(-213.18,-1.9797702107461344,-24.14);camera.rotation.set(.07,-1.4,0,'YXZ');camera.updateMatrixWorld(true);
 const pixelRay=new T.Raycaster(),pixelProbes=[];
 taggedRoot.updateMatrixWorld(true);
 for(const [px,py] of [[190,351],[314,307],[429,310],[167,324],[237,359],[350,365],[387,383],[570,343]]){
  pixelRay.setFromCamera(new T.Vector2((px+.5)/640*2-1,1-(py+.5)/400*2),camera);
  const hits=pixelRay.intersectObject(taggedRoot,true);
  const top=hits[0],cap=hits.find(h=>h.object.name==='0.066');
  pixelProbes.push({pixel:[px,py],topDatum:top?Number(top.object.name):null,
   point:top?top.point.toArray().map(n):null,motorBehind:cap?Number(cap.object.name):null});
 }
 let terrainEvidence=null;
 if(terrain){
  const ground=makeCampusGround(T,campusProfile,{step:lite?5:3.5,material:new T.MeshStandardMaterial({name:'laterite'}),cutRects:cuts,refineRects:groundGradeRefinements});
  const soil=eastMeshProbe(ground,bounds);
  let probes=0,missing=0,pokes=0,minGap=Infinity;
  for(let t=.15;t<=30;t+=.25)for(let u=-road.half+.15;u<road.half-.14;u+=.25){
   const [x,z]=road.at(t,u),asph=tagged.at(x,z).find(h=>h.name==='0.066'),earth=soil.at(x,z)[0];
   if(!asph||!earth){missing++;continue;}
   const gap=asph.y-earth.y;probes++;minGap=Math.min(minGap,gap);if(gap<0)pokes++;
  }
  terrainEvidence={probes,missing,pokes,minGap:n(minGap)};
 }
 return {lite,motorSamples,missingMotor,walkOverlapCount,protrusions,maxProtrusion:n(maxProtrusion),sample,maxPlayerVehicleGap:n(maxPlayerVehicleGap),maxPlayerMotorGap:n(maxPlayerMotorGap),exposedSamples,missingExposed,invalidExposedFoot,movementSamples,blocked,maxMoveRise:n(maxMoveRise),terrain:terrainEvidence,pixelProbes,roadRefinement:{addedFaces:stats.roads.addedFaces,capped:stats.roads.capped}};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const at=process.argv.indexOf('--inventory'),cuts=at<0?[]:JSON.parse(readFileSync(process.argv[at+1])).cuts;
 console.log(JSON.stringify([true,false].map(lite=>gate3SeamScreen(lite,{cuts,terrain:!process.argv.includes('--no-terrain')})),null,2));
}
