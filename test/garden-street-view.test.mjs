// No destinations, entries or player movement. Only existing public-road
// cameras and the two outward-facing foundation edges already in the scene.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {map} from '../src/world.mjs';
import {campusGroundHeight as ground,campusProfile} from '../src/campus-height.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';
import {installCampusInfill} from '../src/campus-packs/campus-infill.mjs';
import {installCampusRoads} from '../src/campus-packs/campus-roads.mjs';
import {createRoadIndex} from '../src/campus-packs/campus-road-math.mjs';
import {BLOCK_LAYOUT} from '../src/campus-packs/infill-surround.mjs';

for(const lite of [true,false])test('Map-only garden exteriors stay grounded from public road, lite='+lite,t=>{
 const scene=new T.Group(),box=new T.BoxGeometry(),wall=[];
 const a={scene,lite,highRelief:true,after:new T.Group(),present:new T.Group(),sign(){},support(){},
  mat:(name,color)=>new T.MeshBasicMaterial({name,color}),
  block:(x,z,w,d,yaw=0)=>wall.push([x,z,w,d,yaw]),
  box(x,y,z,w,h,d,m,r=0){const o=new T.Mesh(box,m);o.position.set(x,y,z);o.rotation.y=r;o.scale.set(w,h,d);scene.add(o);return o;}};
 const {zones}=installCampusInfill(T,a,{map,lite,dem:true});
 const roads=createRoadIndex({recurve:true});
 installCampusRoads(T,a,{recurveMalinja:true,arcade:true});
 gradeLegacyScene(T,{roots:[scene],grade:campusProfile,lite,makeGround:false});
 scene.updateMatrixWorld(true);
 assert.equal(zones.find(q=>q.id==='surround-cece')?.status,'map-only');
 const cast=new T.Raycaster(),seen=[];
 for(const [road,t0,u,side] of [['library-to-east',481,2.73,-1],['malinja-bend',142,5.86,1]]){
  const q=roads.byId.get(road),[x,z]=q.at(t0,u);
  assert(roads.surface(x,z)==='asphalt'&&q.nearest([x,z]).distance<q.half);
  const [,ax,az,r,w,d]=BLOCK_LAYOUT.find(row=>row[7]==='garden'&&Math.cos(row[3])*side>.99);
  const [cx,cz]=map(ax,az),deck=scene.children.find(o=>o.isMesh&&o.material?.name==='Infill slab'&&Math.hypot(o.position.x-cx,o.position.z-cz)<.0001);
  assert.deepEqual(wall.find(([a,b])=>a===cx&&b===cz),[cx,cz,w,d,r]);
  // Observe from the road; do not add routes or stand on the grounds.
  const tx=cx+w/2-.1,tz=cz+side*(d/2+.4),y=ground(tx,tz);
  const eye=new T.Vector3(x,ground(x,z)+1.68,z);
  cast.set(eye,new T.Vector3(tx,y+.031,tz).sub(eye).normalize());
  cast.far=eye.distanceTo(new T.Vector3(tx,y+.031,tz))+.4;
  const hit=cast.intersectObjects(scene.children,false)[0];
  assert(hit?.object===deck,road+' lip not visible at grade; got '+hit?.object?.name);
  const gap=hit.point.y-ground(hit.point.x,hit.point.z);
  assert(gap>.008&&gap<.06,road+' unsupported footing '+gap);seen.push(gap.toFixed(3));
 }
 t.diagnostic('2 public-road exterior hits at '+seen.join(', '));
});
