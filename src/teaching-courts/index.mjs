import {dtarSupports} from './dtar-porch.mjs';
import {installLectureQuadrangle} from './lecture.mjs';
import {installTeachingWings} from './teaching-wings.mjs';
import {installRedBricks,redBricksFloorSupport} from './red-bricks.mjs';
import {workshop} from './bay-kit.mjs';
import {installHall} from './hall.mjs';
export const teachingMap=(px,py)=>[(px-725)*.34,(py-625)*.34];
export function installTeachingCourts(T,a,context={}){
  const map=context.map??teachingMap;
  const kit=workshop(T,a,context);
  const hall=map(876,552),gradePorch=!!(a.highRelief&&a.support);
  installHall(kit,hall,{gradePorch});
  if(gradePorch)for(const s of dtarSupports(hall))a.support(s);
  const blockG=map(182,606);
  installRedBricks(kit,blockG);
  if(gradePorch)a.support(redBricksFloorSupport(blockG));
  const extraWings=installTeachingWings(kit,map,a);
  const lectureZones=installLectureQuadrangle(kit,map,gradePorch?a:null);
  return {...kit.finish(),zones:[
    {id:'teaching-dk-rep',displayName:'DK 2 · Representative lecture room',status:'map-only',bounds:[-164.42,-30.70,-155.58,-23.66]},
    ...lectureZones,
    {id:'teaching-c',displayName:'Block C · Teaching court',status:'photo-exterior',bounds:[-102.3,-12.34,-74.5,11.66]},
    {id:'teaching-d',displayName:'Block D · Teaching court',status:'map-only',bounds:[-127.98,-51.78,-101.18,-27.78]},
    ...extraWings,
    {id:'teaching-c002',displayName:'C002 · Building Workshop',status:'photo-interior',bounds:[-86.38,-12.04,-74.83,-5.55]},
    {id:'teaching-c004',displayName:'C004 · Structural Analysis',status:'photo-interior',bounds:[-101.97,4.87,-90.42,11.36]},
    {id:'teaching-c005',displayName:'C005 · Building Services',status:'photo-interior',bounds:[-86.38,4.87,-74.83,11.36]},
    {id:'teaching-dtar',displayName:'Dewan Tunku Abdul Rahman',status:'photo-interior',bounds:[38.5,-37.45,61.14,-12.21]},
    {id:'teaching-red-bricks',displayName:'The Red Bricks · Block G',status:'photo-interior',bounds:[-187.88,-18.18,-177.42,5.16]},
  ]};
}
