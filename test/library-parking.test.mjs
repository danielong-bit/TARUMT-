import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {installCampusLibrary,LIBRARY_ANCHOR} from '../src/campus-library.mjs';

test('the two existing library parking strips have distinct actual surface geometry, not generic paint',async()=>{
 const {libraryParkingBands}=await import('../src/library-parking.mjs');
 const expected=libraryParkingBands(LIBRARY_ANCHOR);
 for(const lite of [true,false]){
  const scene=new T.Group();installCampusLibrary(T,{scene,lite,highRelief:true,block(){},support(){}});scene.updateMatrixWorld(true);
  const asphalt=[],paint=[];
  scene.traverse(o=>{if(o.isMesh&&o.material.name==='Library · east parking asphalt')asphalt.push(o);if(o.isMesh&&o.material.name==='Library · parking bay paint')paint.push(o);});
  assert.equal(asphalt.length,1);assert.equal(paint.length,1);
  const vector=new T.Vector3(),sideBounds=[new T.Box3(),new T.Box3()];
  const xe=LIBRARY_ANCHOR[0]+25,ze=LIBRARY_ANCHOR[1];
  for(const o of asphalt){const p=o.geometry.attributes.position;
   for(let i=0;i<p.count;i++){
    vector.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);
    assert.ok(vector.x>=xe-.001&&vector.x<=LIBRARY_ANCHOR[0]+49.4+.001);
    const sign=vector.z<ze?0:1;sideBounds[sign].expandByPoint(vector);
    assert.ok(Math.abs(vector.z-ze)>=3.39-.001&&Math.abs(vector.z-ze)<=7.55+.001);
   }
  }
  for(const band of expected){const xs=band.polygon.map(p=>p[0]),zs=band.polygon.map(p=>p[1]);
   const bounds=sideBounds[Math.min(...zs)<ze?0:1];
   for(const [a,b] of [[bounds.min.x,Math.min(...xs)],[bounds.max.x,Math.max(...xs)],[bounds.min.z,Math.min(...zs)],[bounds.max.z,Math.max(...zs)]])assert.ok(Math.abs(a-b)<.001,`${a} != ${b}`);
   assert.ok(band.markings.length>=8);
  }
 }
});


test('walking atlas and exported overview identify both real library strips with identical coordinates',async()=>{
 const {libraryParkingBands}=await import('../src/library-parking.mjs');
 const {drawFootprints}=await import('../src/guide-atlas.mjs');
 const {checkMap}=await import('../src/overview/proof.mjs');
 const {campusPlan}=await import('../src/overview/plan.mjs');
 const drawn=[];drawFootprints((tag,attrs)=>{if(attrs['data-map-library-parking'])drawn.push(attrs);},[],(x,z)=>[x,z]);
 const expected=libraryParkingBands(LIBRARY_ANCHOR);
 assert.equal(drawn.length,2);
 for(const {side,polygon} of expected){
  const shape=drawn.find(p=>p['data-map-library-parking']===side);
  assert.equal(shape.points,polygon.map(p=>p.join(',')).join(' '));
  assert.ok(checkMap(campusPlan()).includes(`data-library-parking="${side}"`));
 }
});
