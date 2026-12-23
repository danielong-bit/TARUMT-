import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { buildStreet } from '../src/street.mjs';
import { gateAssembly, gatePoint } from '../src/gate-alignment.mjs';
import { gradeLegacyScene } from '../src/grade-scene.mjs';

test('Gate 1 wayfinding graphics stay on their portrait board through rotated datum and terrain grading',()=>{
 const [gx,gz]=[-19.04,53.38], scene=new T.Group(),present=new T.Group(),after=new T.Group(),mat=new T.MeshStandardMaterial(),unit=new T.BoxGeometry();
 const boxes=(x,y,z,w,h,d)=>{const m=new T.Mesh(unit,mat);m.position.set(x,y,z);m.scale.set(w,h,d);scene.add(m);return m;};
 const signs=(text,x,y,z,w,h)=>{const p=new T.Mesh(new T.PlaneGeometry(w,h),mat);p.position.set(x,y,z);p.name=text;scene.add(p);return p;};
 gateAssembly(T,{scene,present,after,flat:()=>{},box:boxes,mat:()=>mat,block:()=>{},sign:signs,canvasMat:()=>mat,rng:()=>.43},gx,gz,()=>{},buildStreet);
 const board=scene.getObjectByName('Gate 1 / west wayfinding'), backing=scene.getObjectByName('Gate 1 / wayfinding plate'), face=scene.getObjectByName('Gate 1 / wayfinding print');
 assert.ok(board && backing && face,'one named physical assembly holds the face and plate');
 assert.equal(backing.parent,board);assert.equal(face.parent,board);
 const [x,z]=gatePoint(gx-10.7,gz-1);
 const grade=(x,z)=>.06*x-.025*z;
 gradeLegacyScene(T,{roots:[scene,present,after],grade,makeGround:false});
 scene.updateMatrixWorld(true);
 const plate=backing.getWorldPosition(new T.Vector3()),decal=face.getWorldPosition(new T.Vector3());
 assert.ok(Math.hypot(plate.x-x,plate.z-z)<.0001,'do not relocate the installed board');
 assert.ok(Math.abs(plate.y-(backing.position.y+grade(x,z)))<1e-6);
 assert.ok(decal.distanceTo(plate)<.035,'print rests on plate and cannot drift across the campus');
 const local=backing.worldToLocal(decal.clone());
 assert.ok(local.z>.5 && local.z<.56,'print sits just proud of the road-facing plate');
 assert.ok(Math.abs(local.x)+Math.abs(local.y)<1e-7);
 assert.ok(backing.scale.y>backing.scale.x*1.12,'portrait, not landscape');
});
