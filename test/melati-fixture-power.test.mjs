import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { buildMelati, MELATI_PATH, registerMelatiFixturePower } from '../src/melati.mjs';
import { stageStaticMeshBatches } from '../src/static-batching.mjs';

function fixture(highRelief=false){
 const scene=new T.Group(),present=new T.Group(),after=new T.Group(),cube=new T.BoxGeometry(),materials=new Map();
 const mat=(name,color)=>{const k=name+'|'+color;if(!materials.has(k))materials.set(k,new T.MeshStandardMaterial({name,color,roughness:.84}));return materials.get(k);};
 buildMelati(T,{scene,present,after,highRelief,mat,block:()=>{},sign:()=>{},box(x,y,z,w,h,d,m,a=0){
  const o=new T.Mesh(cube,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=a;scene.add(o);return o;
 }});
 return {scene,present,after,roadPaint:mat('off-white fixture','#bbbdb0')};
}

test('Melati powers only the original ceiling lens locations, preserving dimensions/housings/road paint and batching',()=>{
 const {scene,present,after,roadPaint}=fixture();
 const lenses=scene.children.filter(o=>o.material?.userData?.melatiPoweredLens), expected=[];
 for(let i=3;i<MELATI_PATH.length-1;i++){
  const [x,z]=MELATI_PATH[i],[xx,zz]=MELATI_PATH[i+1],dx=xx-x,dz=zz-z,L=Math.hypot(dx,dz),a=Math.atan2(dx,dz),n=Math.ceil(L/4.1);
  for(let j=0;j<n;j++){
   const f=(j+.14)/n;expected.push([x+dx*f-.2*Math.cos(a),2.555,z+dz*f+.2*Math.sin(a)]);
  }
 }
 assert.equal(lenses.length,expected.length);
 assert.equal(lenses.length,21);
 const material=lenses[0].material;
 assert.notEqual(material,roadPaint);assert.equal(material.color.getHex(),roadPaint.color.getHex());
 assert.equal(material.roughness,roadPaint.roughness);assert.equal(material.emissiveIntensity,0);
 const housings=scene.children.filter(o=>o.isMesh&&o.material?.name==='walkway galvanized metal'&&o.scale.x===1.06&&o.scale.y===.04&&o.scale.z===.148);
 assert.equal(housings.length,expected.length);
 for(let i=0;i<lenses.length;i++){
  const o=lenses[i];assert.equal(o.material,material);assert.deepEqual(o.scale.toArray(),[.98,.025,.13]);
  assert.ok(o.position.distanceTo(new T.Vector3(...expected[i]))<1e-9);
  assert.ok(Math.abs(housings[i].position.x-o.position.x)<1e-9);
  assert.ok(Math.abs(housings[i].position.z-o.position.z)<1e-9);
  assert.equal(housings[i].position.y,2.582);
 }
 const markings=scene.children.filter(o=>o.material===roadPaint);assert.ok(markings.length>0);
 scene.add(present,after);assert.equal(scene.children.filter(o=>o.isLight).length,0);
 for(const _ of stageStaticMeshBatches(T,scene))void _;
 const batch=scene.children.filter(o=>o.material===material);
 assert.equal(batch.length,1);assert.ok(batch[0].isInstancedMesh);assert.equal(batch[0].count,lenses.length);
 const matrix=new T.Matrix4();for(let i=0;i<batch[0].count;i++){
  batch[0].getMatrixAt(i,matrix);const p=new T.Vector3().setFromMatrixPosition(matrix);assert.ok(p.distanceTo(new T.Vector3(...expected[i]))<2e-5);
 }
 const version=material.version,power=registerMelatiFixturePower(scene),matVersion=roadPaint.version;
 assert.equal(power(0,0),true);assert.equal(material.emissiveIntensity,0);
 assert.equal(power(1,0),true);assert.equal(material.emissiveIntensity,1.25);
 assert.equal(power(1,0),false);assert.equal(material.emissiveIntensity,1.25);
 assert.equal(power(.5,.2),true);assert.ok(Math.abs(material.emissiveIntensity-.4)<1e-12);
 assert.equal(power(1,1),true);assert.equal(material.emissiveIntensity,0);
 assert.equal(power(0,0),false);assert.equal(material.emissiveIntensity,0);
 assert.equal(material.version,version);assert.equal(roadPaint.version,matVersion);assert.equal(roadPaint.emissive.getHex(),0);assert.equal(roadPaint.emissiveIntensity,1);
});

test('Melati high-relief roof bands also retain the same 21 common lens positions and unpowered abandoned fixtures',()=>{
 const {scene,present,after}=fixture(true);
 const lenses=scene.children.filter(o=>o.material?.userData?.melatiPoweredLens);
 assert.equal(lenses.length,21);
 assert.equal(present.children.filter(o=>o.material?.userData?.melatiPoweredLens).length,0);
 assert.equal(after.children.filter(o=>o.material?.userData?.melatiPoweredLens).length,0);
 assert.ok(scene.children.some(o=>o.name==='Melati / shelter'));
 const update=registerMelatiFixturePower(scene), m=lenses[0].material;
 update(1,0);assert.equal(m.emissiveIntensity,1.25);
 update(1,1);assert.equal(m.emissiveIntensity,0);
 assert.ok(lenses.every(o=>o.visible&&o.material===m&&o.parent===scene));
});
