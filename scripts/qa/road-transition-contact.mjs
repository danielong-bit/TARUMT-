// Indexed/raycast contacts from the true road writer and grade tessellator.
// This is a local surface test, not a terrain survey or an image reconstruction.
import * as T from 'three';
import {pathToFileURL} from 'node:url';
import {installCampusRoads,createRoadIndex} from '../../src/campus-packs/campus-roads.mjs';
import {gradeLegacyScene,makeCampusGround} from '../../src/grade-scene.mjs';
import {campusProfile,baselineCampusProfile,campusGroundHeight,groundGradeRefinements,worldV7} from '../../src/campus-height.mjs';
import {eastMeshProbe} from '../../test/east-mesh-probe.mjs';
import {roadPlayerBed} from '../../src/road-player-bed.mjs';
import {vehiclePavement} from '../../src/vehicle-pavement.mjs';
import {createSupportField,createVerticalMover} from '../../src/vertical-motion.mjs';

export const roadHotspots=[
 ['east-campus',[360.97,-52.08],[-8,10]],
 ['east-campus',[367.21,-35.99],[-7,8],'east-campus-south'],
 ['a-dropoff',[-145.52,53.05],[-8,10]],
 ['sb-front',[253.15,-35.11],[-6,8]],
 ['arena-east',[56.48,-5.30],[-10,4]]
];
const round=(v,d=4)=>+v.toFixed(d);
export function roadTransitionContact(lite,{baseline=false,terrain=true}={}){
 const grade=baseline?baselineCampusProfile:campusProfile,groundAt=baseline?(x,z)=>{const y=campusGroundHeight(x,z);return y==null?null:y-campusProfile(x,z)+baselineCampusProfile(x,z);}:campusGroundHeight;
 const scene=new T.Group(),present=new T.Group(),after=new T.Group(),colliders=[],pavement=roadPlayerBed();
 const api={scene,present,after,lite,highRelief:true,block(x,z,w,d,yaw=0,o={}){colliders.push({x,z,w,d,yaw,...o});},sign(){}};
 installCampusRoads(T,api,{arcade:true,recurveMalinja:true});
 gradeLegacyScene(T,{roots:[scene,present,after],grade,roadPlayerBed:pavement,lite,makeGround:false});
 scene.updateMatrixWorld(true);
 const surface=vehiclePavement(T,scene,{west:worldV7.left,east:worldV7.right,north:worldV7.near,south:worldV7.far}),field=createSupportField({ground:groundAt,surfaces:[],pavement}),mover=createVerticalMover({field,world:worldV7,colliders});
 const rows=[],routes=createRoadIndex({recurve:true});
 const terrainProbe=terrain?eastMeshProbe(makeCampusGround(T,grade,{step:lite?5:3.5,material:new T.MeshStandardMaterial({name:'laterite',color:0x817968}),refineRects:groundGradeRefinements}),{west:-160,east:380,north:-65,south:66,ceiling:20}):null;
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,2);
 const asphalt=scene.children.filter(x=>x.material?.name==='asphalt');
 for(const [id,point,[lo,hi],label=id] of roadHotspots){
  const road=routes.byId.get(id),t=road.nearest(point).t;
  let capChecks=0,peakGrade=0,secondDiff=0,atSecond=null,maxContact=0,maxVehicleSurface=0,blocked=0,maxWalkStep=0,missing=0,minTerrainGap=Infinity,maxTerrainGap=-Infinity,terrainMissing=0,terrainPokes=0,atTerrainMin=null,atTerrainMax=null;
  for(const side of [-1,0,1]){
   const lateral=side*Math.min(road.half*.45,1.3),samples=[];
   for(let d=lo;d<=hi+.01;d+=.5){
    const [x,z]=road.at(t+d,lateral),base=grade(x,z),feet=pavement.at(x,z,groundAt(x,z)),drive=surface(x,z,base);
    if(!feet||drive==null){missing++;continue;}
    // Independent Three.js downward ray against the containing asphalt tile,
    // respecting paint caps (slightly higher) separately from the road bed.
    ray.ray.origin.set(x,base+1,z);const hits=ray.intersectObjects(asphalt,false);
    const hit=hits.find(q=>Math.abs(q.point.y-feet.y)<.001);
    if(!hit){missing++;continue;}
    capChecks++;maxContact=Math.max(maxContact,Math.abs(hit.point.y-feet.y));maxVehicleSurface=Math.max(maxVehicleSurface,Math.abs(drive-feet.y));
    if(terrainProbe){const hit=terrainProbe.at(x,z)[0];if(!hit)terrainMissing++;else{const gap=feet.y-hit.y;if(gap<minTerrainGap){minTerrainGap=gap;atTerrainMin=[x,z];}if(gap>maxTerrainGap){maxTerrainGap=gap;atTerrainMax=[x,z];}if(gap<-.001)terrainPokes++;}}
    samples.push({d,x:round(x),z:round(z),h:feet.y,profile:base,skin:feet.groundSkin});
   }
   for(let i=1;i<samples.length;i++){
    const a=samples[i-1],b=samples[i];if(b.d-a.d!==.5)continue;
    const dist=Math.hypot(b.x-a.x,b.z-a.z);
    if(dist>1e-5)peakGrade=Math.max(peakGrade,Math.abs(b.h-a.h)/dist);
    if(i>1&&b.d-samples[i-2].d===1){const k= Math.abs(b.h-2*a.h+samples[i-2].h);if(k>secondDiff){secondDiff=k;atSecond={side,stations:[samples[i-2],a,b]};}}
   }
   const n=Math.ceil((hi-lo)/.1);
   for(const dir of [1,-1]){
    const start=dir===1?lo:hi,end=dir===1?hi:lo,[x,z]=road.at(t+start,lateral);const p={bodyHeight:1.76};
    if(!mover.place(p,{x,z,id:'ground'})){blocked++;continue;}
    for(let i=1;i<=n;i++){
     const [a,b]=road.at(t+start+(end-start)*i/n,lateral),before=p.y;mover.move(p,a-p.x,b-p.z);
     if(Math.hypot(a-p.x,b-p.z)>2e-4)blocked++;
     maxWalkStep=Math.max(maxWalkStep,Math.abs(p.y-before));
    }
   }
  }
  rows.push({id:label,lite,capChecks,missing,peakGrade:round(peakGrade*100,2),secondDiff:round(secondDiff),atSecond,maxContact:round(maxContact,7),maxVehicleSurface:round(maxVehicleSurface),blocked,maxWalkStep:round(maxWalkStep),...(terrainProbe?{terrainMissing,terrainPokes,minTerrainGap:round(minTerrainGap),maxTerrainGap:round(maxTerrainGap),atTerrainMin,atTerrainMax}:{})});
 }
 return rows;
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const baseline=process.argv.includes('--baseline'),terrain=!process.argv.includes('--no-terrain');
 console.log(JSON.stringify([true,false].flatMap(lite=>roadTransitionContact(lite,{baseline,terrain})),null,2));
}
