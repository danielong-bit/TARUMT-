import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {installCampusRoads} from '../src/campus-packs/campus-roads.mjs';
import {SURFACE} from '../src/campus-packs/campus-road-surfaces.mjs';
import {campusProfile as grade,groundGradeRefinements} from '../src/campus-height.mjs';
import {gradeLegacyScene,makeCampusGround} from '../src/grade-scene.mjs';

// DK → Rimba bends into the same pavement as G → H. A successful mover
// trace alone cannot catch doubled meshes and out-of-phase slab joints.
for(const lite of [true,false])test('one paved slab bed from north CPUS to the Rimba corner, lite='+lite,t=>{
 const scene=new T.Group();
 const api={scene,present:new T.Group(),after:new T.Group(),lite,highRelief:true,sign(){},block(){}};
 const {routes}=installCampusRoads(T,api,{recurveMalinja:true,arcade:true});
 const paved=scene.children.filter(o=>/^Campus streets \/ -[23]:0:0$/.test(o.name));
 const streets=new T.Group();streets.add(...paved);streets.updateMatrixWorld(true);
 const step=lite?5:3.5,bounds=[-410+Math.floor(243/step)*step,-290+Math.floor(309/step)*step,-115,33];
 const terrain=makeCampusGround(T,grade,{bounds,near:bounds,step,refineRects:groundGradeRefinements});
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.6);
 let casts=0,missing=0,stacked=0,collision=0,buried=0;
 for(const graded of [false,true]){
  if(graded){
   gradeLegacyScene(T,{roots:[streets],grade,lite,makeGround:false});
   streets.updateMatrixWorld(true);
  }
  for(const z of [23.78,24.48,24.82,25.51]){
   for(let x=-161.023;x<=-124.42;x+=.197){
    const y=graded?grade(x,z):0;
    ray.ray.origin.set(x,y+.29,z);casts++;
    const hits=ray.intersectObjects(paved,false);
    if(!graded){
     const count=hits.filter(h=>Math.abs(h.point.y-SURFACE.walk)<1e-6).length;
     if(!count)missing++;
     if(count>1)stacked++;
    }else{
     const grass=ray.intersectObject(terrain,false)[0]?.point.y;
     if(!(hits[0]?.point.y>grass+.002))buried++;
     if(routes.surface(x,z)!=='tile')collision++;
    }
   }
  }
 }
 t.diagnostic(JSON.stringify({casts,missing,stacked,buried,collision}));
 assert.deepEqual({missing,stacked,buried,collision},{missing:0,stacked:0,buried:0,collision:0});
});
