import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {installRimbaRoadsideReference,RIMBA_ROADSIDE,isRimbaParkingMouth} from '../src/rimba-roadside-reference.mjs';
import {CROSSING_PORTAL,installYumRimbaCrossing} from '../src/yum-rimba-crossing.mjs';
import {cCross} from '../src/block-l/placement.mjs';
import {CAR_SPECS} from '../src/campus-packs/campus-road-cars.mjs';
import {campusProfile as grade,campusGroundHeight,worldV7} from '../src/campus-height.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
test('photo-fit parking stays in the empty south apron and off active carriageway, crossing posts do not block the road',()=>{
 const scene=new T.Group(),after=new T.Group(),colliders=[];
 const api={scene,after,lite:false,block:(x,z,w,d,yaw=0)=>colliders.push({x,z,w,d,yaw})};
 const info=installRimbaRoadsideReference(T,api,grade),r=RIMBA_ROADSIDE;
 assert.equal(info.parkingCars,4);
 const crossing=installYumRimbaCrossing(T,api,grade);assert(crossing.portal.minimumClearance>4.35);
 assert.equal(CROSSING_PORTAL.centerZ,cCross[1]);assert(CROSSING_PORTAL.north<cCross[1]&&CROSSING_PORTAL.south>cCross[1]);
 const roofs=[];scene.traverse(o=>{if(o.name==='Rimba crossing / shared high canopy')roofs.push(o)});assert.equal(roofs.length,1);
 for(const c of r.cars){
  const [w,l]=CAR_SPECS[c.variant],hx=Math.abs(Math.cos(c.yaw))*w+Math.abs(Math.sin(c.yaw))*l,hz=Math.abs(Math.sin(c.yaw))*w+Math.abs(Math.cos(c.yaw))*l;
  assert(c.x+hx+.1<r.roadWest);assert(c.z-hz>11.66);assert(c.z+hz<r.parking.south);
 }
 const field=createSupportField({ground:campusGroundHeight}),mover=createVerticalMover({field,colliders,world:worldV7});
 for(let z=-22.5;z<24;z+=.1)for(const x of [r.roadX-1.65,r.roadX,r.roadX+1.65])assert(mover.open(x,grade(x,z),z,1.76),'road obstructed '+[x,z]);
 assert(isRimbaParkingMouth('student-parking',r.roadWest,15));assert(!isRimbaParkingMouth('student-parking',r.roadX+2.7,15));assert(!isRimbaParkingMouth('student-parking',r.roadWest,2.65));
 assert(!isRimbaParkingMouth('gate1-to-library',-73.6,15));assert(info.triangles<22000);
});
