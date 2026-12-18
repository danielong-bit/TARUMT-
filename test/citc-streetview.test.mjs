import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {streetBoundsIntersect} from '../src/citc-road-frontage.mjs';
import {CITC_STREET_START,installCitcStreetview} from '../src/citc-streetview.mjs';
import {campusGroundHeight,campusProfile,worldV7} from '../src/campus-height.mjs';
import {createRoadIndex} from '../src/campus-packs/campus-road-math.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';

for(const lite of [true,false])test('Street View Gate 2 entrance stays at actual ground and keeps a walkable center '+lite,()=>{
 const scene=new T.Group(),colliders=[];
 const {root,stats}=installCitcStreetview(T,{scene,lite,block(x,z,w,d,yaw=0){colliders.push({x,z,w,d,yaw});}},campusProfile);
 assert(stats.triangles>0&&stats.drawables<12);
 const field=createSupportField({ground:campusGroundHeight});
 const mover=createVerticalMover({field,colliders,world:worldV7}),p={...CITC_STREET_START,bodyHeight:1.76};
 assert(mover.place(p,CITC_STREET_START));
 const y=p.y;
 for(let i=0;i<152;i++)mover.move(p,0,-.05);
 assert(Math.abs(p.z-(CITC_STREET_START.z-7.6))<.001);
 for(let i=0;i<152;i++)mover.move(p,0,.05);
 assert(Math.abs(p.z-CITC_STREET_START.z)<.001&&Math.abs(p.y-y)<.001);
 const road=createRoadIndex().byId.get('gate1-to-gate2'),t=road.nearest([-92.6,138.38]).t;
 // Street dressing must not encroach on the actual through lanes.
 for(const side of [-1,1])for(let n=0;n<70;n++){
  const [x,z]=road.at(t-n*.2,side*1.4);
  assert(mover.place({bodyHeight:1.76},{x,z,id:'ground'}),[x,z].join(','));
 }
 const trees=root.children.filter(o=>o.name==='Jalan Malinja / verge planting');
 assert(trees.length>0&&trees.length<=5&&trees.every(t=>t.isInstancedMesh));
 const apron=root.getObjectByName('Gate 2 / grade-following interlocking apron');
 const points=apron.geometry.attributes.position;
 for(let i=0;i<points.count;i++)assert(Math.abs(points.getY(i)-campusProfile(points.getX(i),points.getZ(i))-.134)<1e-5);
});

test('formerly intersecting Gate 2 parking slot is gone; new solid props keep independent footprints',()=>{
 const scene=new T.Group(),colliders=[];
 const {street}=installCitcStreetview(T,{scene,lite:true,streetObstacles:colliders,block(x,z,w,d,yaw=0){colliders.push({x,z,w,d,yaw});}},campusProfile);
 assert(street.length>0,'an empty scene is not a passing overlap test');
 for(const prop of street)assert(Math.hypot(prop.x+88.8812,prop.z-127.7033)>1.1,'former cabinet-overlapping slot');
 for(let i=0;i<street.length;i++)for(let j=i+1;j<street.length;j++)assert(!streetBoundsIntersect(street[i],street[j]));
});
