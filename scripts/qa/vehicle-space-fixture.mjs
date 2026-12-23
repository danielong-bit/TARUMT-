// QA only: capture the shipped collider stream with producer names, including optional street packs.
import * as T from 'three';
import {buildWorld,map,landmarks} from '../../src/world.mjs';
import {buildArena} from '../../src/arena.mjs';
import {applyCampusPacks} from '../../src/campus-packs/index.mjs';
import {installWestGrade} from '../../src/west-grade.mjs';
import {installOfficialParkingKit} from '../../src/campus-packs/official-parking-kit.mjs';
import {gradeLegacyScene,makeCampusGround} from '../../src/grade-scene.mjs';
import {campusProfile,malinjaBase,configureCampusCuts,groundGradeRefinements} from '../../src/campus-height.mjs';
import {installMalinja} from '../../src/campus-packs/malinja.mjs';
import {installMalinjaStart} from '../../src/malinja-start.mjs';
import {installCitcStreetview} from '../../src/citc-streetview.mjs';
import {installTTSSVisit} from '../../src/ttss-visit.mjs';
import {installBlockAWalk} from '../../src/block-a-walk.mjs';
import {installBlockBWalk} from '../../src/block-b-walk.mjs';
import {installRimbaEastLink} from '../../src/rimba-east-link.mjs';
import {installYumRimbaApproach} from '../../src/yum-rimba-approach.mjs';
import {installYumRimbaCrossing} from '../../src/yum-rimba-crossing.mjs';
import {installYumRimbaSide} from '../../src/yum-rimba-side.mjs';
import {installRimbaRoadsideReference} from '../../src/rimba-roadside-reference.mjs';
import {installRimbaDistrictDetail} from '../../src/rimba-district-detail.mjs';
import {parseGate} from '../../src/gate-model.mjs';
import {readFileSync} from 'node:fs';
const file=readFileSync(new URL('../../src/assets/gate1-blender.glb',import.meta.url)),gateVisual=await parseGate(file.buffer.slice(file.byteOffset,file.byteOffset+file.byteLength));
function classify(s,q){
 if(q.parkingVehicle)return q.parkingVehicle;
 if(/at bus \(.*world\.mjs/.test(s))return 'legacy-coach';
 if(s.includes('at campusCompact '))return s.includes('melati-streetscape')?'Melati-display':'Arena-display';
 if(s.includes('at compact ')&&s.includes('at parkingRow '))return 'CITC-bays';
 if(s.includes('at parked ')&&s.includes('malinja-street.mjs'))return 'Malinja-residential';
 if(s.includes('at vehicle ')&&s.includes('malinja-start.mjs'))return 'Malinja-start';
 if(s.includes('at car ')&&s.includes('library-approach.mjs'))return 'Library-car';
 if(s.includes('at bike ')&&s.includes('library-approach.mjs'))return 'Library-motorcycle';
 if(s.includes('addCITCStreetEdges')&&s.includes('citc-road-frontage.mjs')&&q.w>1.4&&q.d>3.5)return 'Gate2-streetview';
 if((s.includes('at compact ')||s.includes('at groundedCompact '))&&s.includes('RimbaRoadside'))return 'Rimba-cars';
 return null;
}
export function vehicleSpaceFixture(lite=true,{graded=false}={}){
 const scene=new T.Group(), present=new T.Group(),after=new T.Group(),cuts=[],blocks=[],cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),mat=(name,color)=>new T.MeshStandardMaterial({name,color});
 const mesh=(g,x,y,z,m)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);scene.add(o);return o;};
 const api={scene,present,after,gateVisual,lite,highRelief:true,mat,canvasMat:mat,rng:()=>.43,sign(){},support(){},terrainCut(q){cuts.push({...q,feather:q.feather??.1,delta:null})},
  block(x,z,w,d,yaw=0,o={}){ const q={x,z,w,d,yaw,...o},stack=(new Error).stack; q.group=classify(stack,q);q.caller=stack.split('\n').slice(2,7).map(s=>s.replace(/.*src\//,'').replace(/.* at /,'').replace(/\)$/,'')).join(' ');blocks.push(q);},
  box(x,y,z,w,h,d,m,yaw=0){const o=mesh(cube,x,y,z,m);o.rotation.y=yaw;o.scale.set(w,h,d);return o;},
  flat(x,z,w,d,m,y=0){const o=mesh(plane,x,y,z,m);o.rotation.x=-Math.PI/2;o.scale.set(w,d,1);return o;}};
 buildWorld(T,api);buildArena(T,api);applyCampusPacks(T,api,{map,landmarks,lite,dem:true});installWestGrade(T,api);
 if(graded){configureCampusCuts(cuts);gradeLegacyScene(T,{roots:[scene,present,after],grade:campusProfile,lite,makeGround:false,cutRects:cuts,refineRects:groundGradeRefinements,pads:[{x:0,z:0,names:["Arena · colonnade","Arena · monsoon"]}]});}
 for(const b of blocks)if(b.minY!==undefined||b.maxY!==undefined){const h=campusProfile(...(b.gradeAnchor??[b.x,b.z]));if(b.minY!==undefined)b.minY+=h;if(b.maxY!==undefined)b.maxY+=h;}
 installMalinja(T,api,{baseY:malinjaBase,grade:campusProfile});
 installMalinjaStart(T,api,campusProfile,{replaceGateApron:true}); installCitcStreetview(T,{...api,streetObstacles:blocks},campusProfile);
 for(const setup of [installTTSSVisit,installBlockAWalk,installBlockBWalk,installRimbaEastLink,installYumRimbaApproach,installYumRimbaCrossing,installYumRimbaSide,installRimbaRoadsideReference,installRimbaDistrictDetail])setup(T,api,campusProfile);
 if(graded){scene.add(makeCampusGround(T,campusProfile,{step:lite?5:3.5,material:mat('laterite',0x817968),cutRects:cuts,refineRects:groundGradeRefinements}));}
 installOfficialParkingKit(T,{...api,parkingObstacles:blocks},campusProfile);
 const counts={};for(const b of blocks)if(b.group)b.id=b.group+'-'+(counts[b.group]=(counts[b.group]??0)+1);
 return {blocks,counts,scene,present,after};
}
