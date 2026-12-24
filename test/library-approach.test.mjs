import test from "node:test";
import assert from "node:assert/strict";
import * as T from "three";
import { LIBRARY_ANCHOR, installCampusLibrary } from "../src/campus-library.mjs";
import { LIBRARY_STAIR_FRONT, libraryTreads } from "../src/library-entry-grade.mjs";
import { campusProfile } from "../src/campus-height.mjs";
import { gradeLegacyScene } from "../src/grade-scene.mjs";
import { openAt } from "../src/motion.mjs";

const [x,z]=LIBRARY_ANCHOR;
for(const lite of [true,false])test("Library graded carpark and striped pedestrian axis, lite="+lite,()=>{
 const scene=new T.Group(), walls=[];
 const {outer,collision}=installCampusLibrary(T,{
  scene,lite,highRelief:true,block(x,z,w,d,yaw){walls.push({x,z,w,d,yaw})},support(){}
 });
 gradeLegacyScene(T,{roots:[scene],grade:campusProfile,makeGround:false,lite});
 scene.updateMatrixWorld(true);
 const treads=libraryTreads(),landing=treads.find(p=>p.landing);
 assert(landing.d>=1.5 && landing.w>=1.5);
 for(let i=1;i<treads.length;i++)assert(Math.abs(treads[i-1].v-treads[i].v-(treads[i-1].d+treads[i].d)/2)<1e-6);
 const path=outer.children.find(o=>o.name.endsWith("outer / matte")&&!o.isInstancedMesh);
 const deck=scene.children.find(o=>o.name.includes("east steps"));
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.6);
 for(const u of [-.87,0,.87]){
  for(let v=LIBRARY_STAIR_FRONT+.035;v<49.35;v+=.119){
   const X=x+v,Z=z-u,y=campusProfile(X,Z);
   assert(openAt(X,Z,walls),"axis blocked at "+[u,v]);
   ray.ray.origin.set(X,y+.31,Z);
   const hit=ray.intersectObjects([path,...deck.children],false)[0];
   assert(hit && Math.abs(hit.point.y-y)<=.01,"foot residual "+[u,v,hit?.point.y-y]);
  }
 }
 const parking=outer.children.find(o=>o.material?.name==="Library · east parking asphalt"&&!o.isInstancedMesh);
 assert(parking,"dedicated parking surface missing");
 const wheels=outer.children.find(o=>o.name.endsWith("outer / matte / disc"));
 const mx=new T.Matrix4(),pt=new T.Vector3(),pos=wheels.geometry.attributes.position;
 let tyres=0;
 for(let i=0;i<wheels.count;i++){
  wheels.getMatrixAt(i,mx);
  pt.setFromMatrixPosition(mx);
  if(pt.z<25)continue;
  const radius=Math.hypot(mx.elements[0],mx.elements[1],mx.elements[2])/2;
  if(radius<.26)continue;
  mx.premultiply(wheels.matrixWorld);
  let low=Infinity;
  for(let j=0;j<pos.count;j++){
   pt.fromBufferAttribute(pos,j).applyMatrix4(mx);
   low=Math.min(low,pt.y);
  }
  pt.setFromMatrixPosition(mx);
  ray.ray.origin.set(pt.x,low+.1,pt.z);
  const road=ray.intersectObject(parking,false)[0];
  assert(road && Math.abs(low-road.point.y)<.006,"tyre contact "+[pt.x,pt.z,low-road?.point.y]);
  tyres++;
 }
 const cars=collision.filter(c=>c.why==="library parking"),bikes=collision.filter(c=>c.why==="library motorcycle");
 assert(cars.length>=5 && bikes.length>=4);
 assert.equal(tyres,4*cars.length+2*bikes.length);
 for(const c of [...cars,...bikes])assert(!openAt(c.x,c.z,walls));
});
