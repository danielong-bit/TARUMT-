import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {installArrivalBlocks} from '../src/campus-packs/campus-arrivals.mjs';
import {citcFrontage} from '../src/campus-packs/citc-frontage.mjs';
import {CITC} from '../src/campus-packs/citc-coordinates.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';
import {campusGroundHeight, campusProfile, worldV7} from '../src/campus-height.mjs';
import {createSupportField, createVerticalMover} from '../src/vertical-motion.mjs';
import {createRoadIndex} from '../src/campus-packs/campus-road-math.mjs';
import {guideArrivals,createGuideTravel} from '../src/guide-travel.mjs';

function fixture(lite) {
 const roots = [new T.Group(), new T.Group(), new T.Group()], [scene, present, after] = roots;
 const surfaces = [], colliders = [];
 const {built} = installArrivalBlocks(T, {
  scene, present, after, lite, gate2Street: true, citcSetback: true,
  support(s) { surfaces.push({...s, y: s.y + campusProfile(...s.gradeAnchor)}); },
  block(x,z,w,d,yaw=0,vertical) {
   const c = {x,z,w,d,yaw,...vertical};
   if (vertical) {
    const h = campusProfile(...c.gradeAnchor);
    c.minY += h;
    c.maxY += h;
   }
   colliders.push(c);
  }
 });
 const site = built[2], [x,z] = site.anchor, y = campusProfile(x,z);
 gradeLegacyScene(T, {roots, grade: campusProfile, makeGround: false, pads: [{x,z,names:['CITC · ']}]});
 const boxes = [];
 for (const root of roots) root.traverse(o => {
  if (!o.isInstancedMesh || !o.name.includes('arrival-citc')) return;
  o.geometry.computeBoundingBox();
  const m = new T.Matrix4();
  for (let i = 0; i < o.count; i++) {
   o.getMatrixAt(i,m);
   boxes.push(o.geometry.boundingBox.clone().applyMatrix4(m.premultiply(o.matrixWorld)));
  }
 });
 const field = createSupportField({surfaces,ground:campusGroundHeight});
 return {boxes,site,y,field,mover:createVerticalMover({field,colliders,world:worldV7})};
}

for (const lite of [true,false]) test('Graded CITC glass, piers and roof stay separate in both eras, lite='+lite, () => {
 const {boxes,site,y,mover} = fixture(lite);
 // Match the intended assembly to the final graded instanced geometry,
 // including both era layers and the adjacent legacy café and north portal.
 const delta = new T.Vector3(), intersection = new T.Box3();
 let checked = 0;
 citcFrontage({
  a:{support:true},block(){}, label(){}, vine(){}, inLayer(_,f){f();},
  box(u,h,v,w,height,d) {
   const [x,z] = site.world(u,v);
   const target = new T.Box3().setFromCenterAndSize(new T.Vector3(x,y+h,z),new T.Vector3(d,height,w));
   const piece = boxes.find(b => b.min.distanceTo(target.min)<1e-5 && b.max.distanceTo(target.max)<1e-5);
   assert.ok(piece,'lost contact with CITC pad at '+[u,h,v]);
   for (const b of boxes) {
    if (b===piece || !piece.intersectsBox(b)) continue;
    intersection.copy(b).intersect(piece).getSize(delta);
    assert.ok(Math.min(delta.x,delta.y,delta.z)<1e-5,'penetration at '+[u,h,v]);
   }
   checked++;
  }
 });
 assert.ok(checked>100);
 const pavilion = site.collision.find(b=>b.why==='CITC corner pavilion');
 assert.equal(mover.open(pavilion.x,y,pavilion.z),false);
 const name = site.labels.find(s=>s.id==='cyber');
 const [x,z] = site.world(name.u,name.v);
 const backing = boxes.filter(b=>b.min.x<=x && b.max.x>=x && b.min.y<=y+name.y && b.max.y>=y+name.y);
 const offset = z - Math.max(...backing.map(b=>b.max.z));
 assert.ok(offset>=.02 && offset<.10);
});

test('CITC waiting seats touch the landing and leave a clear aisle to the doorway', () => {
 const {site,y,boxes,mover,field} = fixture(false);
 const row=site.collision.find(c=>c.why==='CITC foyer seats');
 assert.ok(row&&!mover.open(row.x,y+CITC.floor,row.z));
 const counter=site.collision.find(c=>c.why==='FM Café counter');
 const [doorX,doorZ]=site.world(CITC.entry,18.48);
 // Facing west, screen right is north (decreasing world Z).
 assert.ok(row.z>doorZ && counter.z<doorZ);
 assert.ok(!mover.open(counter.x,y+CITC.floor,counter.z));
 for (const i of [-1,0,1]) {
  const [x,z]=site.world(-2.81+i*1.16,19.12);
  const tile=field.at(x,z).find(s=>s.id==='citc-exterior');
  assert.ok(boxes.some(b=>b.min.x<x&&b.max.x>x&&b.min.z<z&&b.max.z>z&&Math.abs(b.min.y-tile.y)<.001));
 }
 for(let u=CITC.entry;u>=-5.0;u-=.08) for (const v of [19.85,20.60,21.35]) {
  const [x,z]=site.world(u,v);
  assert.ok(mover.open(x,y+CITC.floor,z),'aisle blocked at '+[u,v]);
  assert.ok(!boxes.some(b=>b.min.x<x&&b.max.x>x&&b.min.z<z&&b.max.z>z&&b.max.y>y+.14&&b.min.y<y+CITC.floor+2.4));
 }
});

test('CITC map jump and return use the tiled landing when installed', () => {
 const {field,mover} = fixture(true);
 const player = {bodyHeight:1.76};
 assert.ok(mover.place(player,{x:-92.6,z:120,id:'ground'}));
 const nodes = guideArrivals({citcSetback:true,citcExterior:field.ids.includes('citc-exterior')});
 const guide = createGuideTravel({mover,player,nodes,readView:()=>({yaw:0,pitch:0})});
 assert.equal(guide.ready('citc'),true);
 assert.equal(guide.jump('citc').supportId,'citc-exterior');
 assert.equal(guide.back().supportId,'ground');
 assert.equal(guideArrivals().find(n=>n.key==='citc').supportId,'ground');
});

test('Gate 2 lanes clear the graded soffit and CITC landing connects without a lip', () => {
 const {site,boxes,y,mover} = fixture(false);
 const roads = createRoadIndex().byId;
 let samples=0;
 for (const id of ['tun-tan-citc','bus-loop']) {
  const road=roads.get(id);
  for (let i=0;i<=40;i++) for (const offset of [-.95,-.65,-.2,0,.2,.65,.95]) {
   const [x,z]=road.at(road.length-i*.7,road.half*offset);
   const [u,v]=site.ground(x,z);
   if (u< -6.48 || u>11.66 || v<24 || v>36.36) continue;
   const surface=campusProfile(x,z)+.134;
   const hits=boxes.filter(b=>b.min.x<=x && b.max.x>=x && b.min.z<=z && b.max.z>=z && b.max.y>surface);
   const clearance=Math.min(...hits.map(b=>b.min.y))-surface;
   assert.ok(clearance>=4.5 && clearance<5.5,'lane clearance '+[x,z,clearance]);
   samples++;
  }
 }
 assert.ok(samples>=20);
 const [x,z] = site.world(CITC.entry,28), p={};
 assert.ok(mover.place(p,{x,z,id:'ground'}));
 for (const sign of [-1,1]) for (let i=0;i<200;i++) {
  const h=p.y;
  mover.move(p,sign*.05,0);
  assert.ok(Math.abs(p.y-h)<.01);
  if (sign===-1 && i===199) assert.ok(p.supportId==='citc-ground' && Math.abs(p.y-y-CITC.floor)<.001);
 }
 assert.ok(p.supportId==='ground' && Math.abs(p.x-x)<.001);
});
