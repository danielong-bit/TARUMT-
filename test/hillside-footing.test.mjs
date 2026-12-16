import test from 'node:test';
import {strict as assert} from 'node:assert';
import * as T from 'three';
import {map,buildWorld} from '../src/world.mjs';
import {campusProfile,campusGroundHeight,worldV7} from '../src/campus-height.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';

// Exercise the real procedural shell constructor. Exclude other districts
// from the local grade pass; the full-world contact harness is separate.
const targets=[['V',990,524,29,15,8.4],['M',565,493,27,19,11.5],['N',475,407,17,22,7]];
function generate(highRelief){
 const scene=new T.Group(),present=new T.Group(),after=new T.Group(),colliders=[];
 const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry();
 const mat=(name,color)=>new T.MeshBasicMaterial({name,color});
 let calls=0;
 const api={scene,present,after,highRelief,mat,canvasMat:mat,lite:true,rng:()=>{calls++;return .435;},
  block:(x,z,w,d,yaw=0)=>colliders.push({x,z,w,d,yaw}),
  box(x,y,z,w,h,d,m,angle=0){
   const o=new T.Mesh(cube,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=angle;scene.add(o);return o;
  },
  flat(x,z,w,d,m,y=0){
   const o=new T.Mesh(plane,m);o.position.set(x,y,z);o.scale.set(w,d,1);o.rotation.x=-Math.PI/2;scene.add(o);return o;
  },
  sign(text,x,y,z,w,h){
   const o=new T.Mesh(plane,mat('sign','#333333'));o.position.set(x,y,z);o.scale.set(w,h,1);scene.add(o);return o;
  }
 };
 buildWorld(T,api);
 const local=new T.Group();
 for(const mesh of scene.children.slice()){
  if(targets.some(([,u,v])=>{
   const [x,z]=map(u,v),p=mesh.userData.gradeAnchor;
   return p&&p[0]===x&&p[1]===z||mesh.position.x===x&&mesh.position.z===z;
  }))local.add(mesh);
 }
 if(highRelief)gradeLegacyScene(T,{roots:[local],grade:campusProfile,makeGround:false});
 local.updateMatrixWorld(true);
 return {local,colliders:colliders.filter(o=>targets.some(([,u,v])=>{const [x,z]=map(u,v);return o.x===x&&o.z===z;})),calls};
}
test('Hillside shell: sealed base below every sampled edge; no exposed tile more than .04 above or below ground',()=>{
 const normal=generate(false),fitted=generate(true);
 assert.deepEqual(fitted.colliders,normal.colliders);
 assert.equal(fitted.calls,normal.calls);
 const mover=createVerticalMover({field:createSupportField({ground:campusGroundHeight}),colliders:fitted.colliders,world:worldV7});
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
 for(const [code,u,v,w,d,h] of targets){
  const [x,z]=map(u,v),foot=fitted.local.getObjectByName('Hillside footing · '+code);
  assert(foot,code+' lost its retaining skirt');
  const below=new T.Box3().setFromObject(foot).min.y;
  const tile=fitted.local.children.find(o=>o.position.x===x&&o.position.z===z&&o.material.name==='walk tile');
  assert(tile);
  assert(tile.geometry.index.count/3<1500,'unbounded collar triangles');
  const rows=fitted.local.children.filter(o=>o.material.name==='fumed glass'&&o.userData.gradeAnchor?.[0]===x);
  assert(rows.length>=15);
  for(const win of rows){
   assert(win.position.y+.66<campusProfile(x,z)+h);
   assert(win.position.y-.66>campusProfile(win.position.x,win.position.z));
  }
  const half=[w/2,d/2];
  for(const side of [-1,1])for(const axis of [0,1]){
   let a=half[axis];
   for(let s=-a;s<=a;s+=.35){
    const point=offset=>axis?[x+side*(w/2+offset),z+s]:[x+s,z+side*(d/2+offset)];
    const [cx,cz]=point(0);
    assert(below<campusProfile(cx,cz)-.11);
    assert.equal(mover.open(cx,campusGroundHeight(cx,cz),cz),false);
    for(const offset of [.36,.68]){
     const [px,pz]=point(offset),p={};assert(mover.place(p,{x:px,z:pz,id:'ground'}));
     ray.ray.origin.set(px,31,pz);
     const top=ray.intersectObject(tile,false)[0]?.point.y;
     assert(Number.isFinite(top)&&Math.abs(top-p.y)<.04,code+' detached collar at '+px+','+pz);
    }
   }
  }
 }
});
