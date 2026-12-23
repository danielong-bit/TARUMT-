import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {readFileSync} from 'node:fs';
import {mapRoad} from '../src/campus-packs/campus-road-plan.mjs';
import {createRoadIndex} from '../src/campus-packs/campus-road-math.mjs';
import {roadWriter} from '../src/campus-packs/campus-road-geometry.mjs';
import {createSurfaces} from '../src/campus-packs/campus-road-surfaces.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';
import {campusProfile} from '../src/campus-height.mjs';
import {roadPlayerBed} from '../src/road-player-bed.mjs';
import {drawFootprints} from '../src/guide-atlas.mjs';
import {workshop} from '../src/teaching-courts/bay-kit.mjs';
import {installTeachingWings} from '../src/teaching-courts/teaching-wings.mjs';
import {northDriveEnd} from '../src/campus-packs/north-drive-end.mjs';
const route=JSON.parse(readFileSync(new URL('./block-m-connector-walks.json',import.meta.url))).walks[0];
function roadFixture(lite,ids){
 const scene=new T.Group(),index=createRoadIndex({recurve:true}),bed=roadPlayerBed(),w=roadWriter(T,{scene,lite,highRelief:true});
 createSurfaces(w,{...index,lines:ids.map(id=>index.byId.get(id))});
 w.finish();gradeLegacyScene(T,{roots:[scene],grade:campusProfile,lite,makeGround:false,roadPlayerBed:bed});
 scene.updateMatrixWorld(true);
 const down=new T.Vector3(0,-1,0),ray=new T.Raycaster();
 function surface(x,z){
  ray.set(new T.Vector3(x,99,z),down);return ray.intersectObjects(scene.children).at(0)?.point.y;
 }
 return {index,bed,surface};
}
for(const lite of [true,false]){
 test('Block M: 51 sampled points on the connected rendered footway + player bed, '+(lite?'Lite':'Full'),()=>{
  const {index,bed,surface}=roadFixture(lite,[route.id,'student-parking','d-east']),q=index.byId.get(route.id);
  assert(Math.abs(q.length-30.1314)<.01);assert.equal(q.kind,'walk');
  for(const [id,t] of [['d-east',0],['student-parking',q.length]])assert(index.byId.get(id).nearest(q.at(t)).distance<=index.byId.get(id).half);
  for(let i=0;i<51;i++){
   const [x,z]=q.at(q.length*(i+.5)/51),g=campusProfile(x,z),hit=surface(x,z),support=bed.at(x,z,g);
   assert(Number.isFinite(hit)&&support,'missing walking surface '+[x,z]);
   assert(Math.abs(hit-support.y)<.03,'different drawn/walked elevation '+[x,z,hit,support.y]);
  }
 });
 test('P/Q: tip has physical road and bed, outside PDF arc stays unfilled, '+(lite?'Lite':'Full'),()=>{
  const {bed,surface}=roadFixture(lite,['p-q-drive']);
  for(const [x,z] of [[-110.657,-123.84],[-111.1,-123.77],[-110.657,-121.8],[-110.657,-121.5]]){
   const hit=surface(x,z),foot=bed.at(x,z,campusProfile(x,z));
   assert(Number.isFinite(hit)&&foot,'missing '+[x,z]);
   assert(Math.abs(hit-foot.y)<.025);
  }
  for(const [x,z] of [[-111.52,-123.828],[-112.88,-122.469],[-112.88,-121.790]])assert.equal(surface(x,z),undefined,'should remain outside '+[x,z]);
 });
}
test('map leaves C/D open courts uncovered and roofs correspond to raycast heights',()=>{
 const rows=[];drawFootprints((tag,data)=>rows.push({tag,...data}),['c','d'].map(l=>({id:'teaching-'+l,bounds:[1,2,3,4]})),(x,z)=>[x,z]);
 const scene=new T.Group(),present=new T.Group(),after=new T.Group();
 const kit=workshop(T,{scene,present,after,block:()=>{},lite:true});installTeachingWings(kit,mapRoad);
 scene.updateMatrixWorld(true);
 const ray=new T.Raycaster(),dir=new T.Vector3(0,-1,0);
 for(const [letter,coords] of [['C',[465,624]],['D',[388,508]]]){
  const shapes=rows.filter(row=>row['data-map-footprint']==='Block '+letter);
  assert.equal(shapes.length,3);
  assert(!rows.some(r=>r['data-map-zone']==='teaching-'+letter.toLowerCase()));
  const [x,z]=mapRoad(...coords);
  const target=scene.children.filter(o=>o.name.startsWith('Block '+letter+' · Teaching court /'));
  for(const [dx,dz,expected] of [[0,7.5,true],[0,-7.5,true],[10,7.5,true],[-10,-7.5,true],[0,0,true],[9,0,false],[-9,0,false],[0,14,false],[15,0,false]]){
   const [wx,wz]=[x+dx,z+dz],covered=shapes.some(s=>wx>=s.x&&wx<=s.x+s.width&&wz>=s.y&&wz<=s.y+s.height);
   ray.set(new T.Vector3(wx,50,wz),dir);const roof=ray.intersectObjects(target,false).some(h=>h.point.y>9.4);
   assert.equal(covered,expected);assert.equal(roof,covered,letter+' at '+[dx,dz]);
  }
 }
 assert.deepEqual(rows.find(r=>r['data-map-road-end']==='p-q-drive').points,northDriveEnd.map(p=>p.join(',')).join(' '));
});
test('atlas uses nonempty physical parking throats, without counting a 13th parcel',async()=>{
 const {OFFICIAL_PARKING}=await import('../src/campus-packs/official-parking.mjs'),{parkingThroat}=await import('../src/campus-packs/official-parking-layout.mjs');
 const rows=[];drawFootprints((t,r)=>rows.push(r),[],(x,z)=>[x,z]);
 assert.equal(rows.filter(r=>r['data-map-parking']).length,12);
 const expected=OFFICIAL_PARKING.filter(l=>l.handling==='registered').filter(l=>parkingThroat(l).length);
 const actual=rows.filter(r=>r['data-map-parking-throat']);
 assert(expected.length>0);assert.equal(actual.length,expected.length);
 for(const lot of expected)assert.deepEqual(actual.find(a=>a['data-map-parking-throat']===lot.sourceSeq)?.points,parkingThroat(lot).map(p=>p.join(',')).join(' '));
});
