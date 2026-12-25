// Audit actual moving-car tire vertices in the complete rendered road fixture.
import * as T from 'three';
import {vehicleSpaceFixture} from './vehicle-space-fixture.mjs';
import {vehiclePavement} from '../../src/vehicle-pavement.mjs';
import {traffic,trafficRoutes} from '../../src/traffic.mjs';
import {campusPlan} from '../../src/overview/plan.mjs';
import {campusProfile,configureCampusCuts} from '../../src/campus-height.mjs';
import {pathToFileURL} from 'node:url';
export function movingTrafficGroundAudit(lite=true){
 const {scene}=vehicleSpaceFixture(lite,{graded:true});
 const road=vehiclePavement(T,scene,{west:-320,east:375,north:-145,south:245});
 const level=(x,z)=>road(x,z,campusProfile(x,z))??campusProfile(x,z)+.066;
 const layer=new T.Group(),roads=campusPlan({walking:true}).roads,update=traffic(T,layer,roads,level,false,lite);
 const route=trafficRoutes(roads,false)[0],duration=route.line.length/route.speed;
 const v=new T.Vector3(),m=new T.Matrix4();let probes=0,wheels=0,missing=0,missingWheels=0,maxGap=0,maxPenetration=0;
 for(let t=0;t<duration;t+=.7){
  update(t);
  for(const mesh of layer.children){
   const {tyreContacts}=mesh.geometry.userData,offsets=mesh.geometry.getAttribute('tyreLift').array;
   for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,m);
    for(let w=0;w<4;w++){
     let gap=Infinity;
     for(const [x,y,z] of tyreContacts[w]){
      v.set(x,y+offsets[i*4+w],z).applyMatrix4(m);
      const h=road(v.x,v.z,campusProfile(v.x,v.z));probes++;
      if(h===null){missing++;continue;}
      gap=Math.min(gap,v.y-h);
     }
     wheels++;
     if(!Number.isFinite(gap))missingWheels++;
     else {maxGap=Math.max(maxGap,gap);maxPenetration=Math.max(maxPenetration,-gap);}
    }
   }
  }
 }
 configureCampusCuts([]);
 return {lite,routeMetres:route.line.length,probes,wheels,missing,missingWheels,maxGap,maxPenetration};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)console.log(JSON.stringify([movingTrafficGroundAudit(true),movingTrafficGroundAudit(false)],null,2));
