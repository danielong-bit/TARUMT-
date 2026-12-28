import {buildNow} from "../build-stages.mjs";
import {dtarSupports} from "./dtar-porch.mjs";
import {installLectureQuadrangleStages} from "./lecture.mjs";
import {installTeachingWingsStages} from "./teaching-wings.mjs";
import {installRedBricks,redBricksFloorSupport} from "./red-bricks.mjs";
import {workshop} from "./bay-kit.mjs";
import {installHallStages} from "./hall.mjs";
const teachingMap=(px,py)=>[(px-725)*.34,(py-625)*.34],Z=(id,displayName,status,bounds)=>({id,displayName,status,bounds});
function installTeachingCourts(...args){return buildNow(installTeachingCourtsStages(...args));}
export function* installTeachingCourtsStages(T,a,ctx={}){
 const map=ctx.map??teachingMap,kit=workshop(T,a,ctx),hall=map(876,552),gp=!!(a.highRelief&&a.support),bg=map(182,606);
 yield;
 yield* installHallStages(kit,hall,{gradePorch:gp});if(gp)for(const s of dtarSupports(hall))a.support(s);
 yield;
 installRedBricks(kit,bg);if(gp)a.support(redBricksFloorSupport(bg));
 yield;
 const ew=yield* installTeachingWingsStages(kit,map,a);
 const lz=yield* installLectureQuadrangleStages(kit,map,gp?a:null);
 return{...kit.finish(),zones:[
  Z("teaching-dk-rep","DK 2 \xB7 Representative lecture room","map-only",[-164.42,-30.7,-155.58,-23.66]),...lz,
  Z("teaching-c","Block C \xB7 Teaching court","photo-exterior",[-102.3,-12.34,-74.5,11.66]),
  Z("teaching-d","Block D \xB7 Teaching court","map-only",[-127.98,-51.78,-101.18,-27.78]),...ew,
  Z("teaching-c002","C002 \xB7 Building Workshop","photo-interior",[-86.38,-12.04,-74.83,-5.55]),
  Z("teaching-c004","C004 \xB7 Structural Analysis","photo-interior",[-101.97,4.87,-90.42,11.36]),
  Z("teaching-c005","C005 \xB7 Building Services","photo-interior",[-86.38,4.87,-74.83,11.36]),
  Z("teaching-dtar","Dewan Tunku Abdul Rahman","photo-interior",[38.5,-37.45,61.14,-12.21]),
  Z("teaching-red-bricks","The Red Bricks \xB7 Block G","photo-interior",[-187.88,-18.18,-177.42,5.16])
 ]};
}
export{installTeachingCourts,teachingMap};
