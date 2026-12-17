import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {buildGateApronMotif} from '../src/gate-apron-motif.mjs';
import {buildGate} from '../src/gate.mjs';
import {gateAssembly,gateCenter,gatePoint} from '../src/gate-alignment.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';
import {campusProfile} from '../src/campus-height.mjs';
import {openAt} from '../src/motion.mjs';

test('Gate 1 motif is a single inset: offset indentations, upward winding and no underside slab',()=>{
 const m=buildGateApronMotif(T,new T.MeshBasicMaterial(),0,0);
 const p=m.geometry.attributes.position,n=m.geometry.attributes.normal;
 for(let i=0;i<p.count;i++){
  assert(Math.abs(p.getY(i)-.103)<1e-6&&n.getY(i)>.999);
  assert(Math.abs(p.getX(i))<2.60&&p.getZ(i)>4.40&&p.getZ(i)<13.75);
 }
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
 const hits=(x,z)=>{ray.ray.origin.set(x,1,z);return ray.intersectObject(m,false).length;};
 for(const z of [5,7,9,11,13])assert(hits(0,z),String(z));
 const z=t=>4.45+9.25*t;
 assert(hits(2.24,z(.625))&&!hits(2.24,z(.642)),'Arena edge must taper at the notch');
 assert(hits(-2.24,z(.582))&&!hits(-2.24,z(.601)),'west edge has a staggered notch');
 assert(hits(1.85,z(.601))&&!hits(-1.85,z(.601)),'stagger is not mirrored');
 for(const sign of [-1,1])assert(!hits(sign*4.50,z(.60)),'should not occupy vehicle lane');
});

for(const lite of [true,false])test('apron inset remains shared at Gate 1 with both travel lanes open, lite='+lite,()=>{
 const scene=new T.Group(),present=new T.Group(),after=new T.Group(),collision=[];
 const mat=new T.MeshStandardMaterial(),shape=new T.BoxGeometry(),plane=new T.PlaneGeometry();
 const api={scene,present,after,lite,rng:()=>.51,sign:()=>{},mat:()=>mat,canvasMat:()=>mat,
 box(x,y,z,w,h,d,m,yaw){const o=new T.Mesh(shape,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=yaw||0;scene.add(o);return o;},
 flat(x,z,w,d,m,y){const o=new T.Mesh(plane,m);o.position.set(x,y,z);o.scale.set(w,d,1);o.rotation.x=-Math.PI/2;scene.add(o);return o;},
 block:(x,z,w,d,yaw)=>collision.push({x,z,w,d,yaw})};
 const [gx,gz]=gateCenter;gateAssembly(T,api,gx,gz,buildGate,()=>{});
 gradeLegacyScene(T,{roots:[scene,present,after],grade:campusProfile,makeGround:false,lite});scene.updateMatrixWorld(true);
 const key='Gate 1 / angular pale apron paving',m=scene.getObjectByName(key);
 assert.ok(m&&!after.getObjectByName(key)&&!present.getObjectByName(key));
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0));
 for(const v of [5.01,7.06,9.11,11.15,13.14]){
  const [x,z]=gatePoint(gx+.13,gz+v),y=campusProfile(x,z);
  ray.ray.origin.set(x,y+2,z);const h=ray.intersectObject(m,false)[0];
  assert(Math.abs(h.point.y-y-.103)<.007);
 }
 for(const u of [-5.5,5.5])for(let v=4.5;v<14.5;v+=.10)assert(openAt(...gatePoint(gx+u,gz+v),collision));
});
