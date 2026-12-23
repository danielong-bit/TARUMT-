import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {auditSupports,auditCourtContact} from '../scripts/grade-seam-audit.mjs';
import {map} from '../src/world.mjs';
import {installSouthCourts,installGateCourt} from '../src/south-courts.mjs';
import {installArenaEastCourts} from '../src/arena-east-courts.mjs';
import {campusProfile,configureCampusCuts} from '../src/campus-height.mjs';

test('surface scanner distinguishes buried open surfaces, deliberate terrain cuts and elevated levels',()=>{
 const supports=[{id:'buried',x:0,z:0,w:2,d:2,y:-.04},{id:'basement',x:5,z:0,w:2,d:2,y:-1},{id:'upper',x:9,z:0,w:2,d:2,y:4}];
 const a=auditSupports({supports},{ground:(x)=>Math.abs(x-5)<1.1?null:0,visualGround:()=>0});
 assert.ok(a.rows[0].below>0);assert.equal(a.rows[1].below,0);assert.ok(a.rows[1].excluded>0);assert.ok(a.rows[2].above>0);
 assert.equal(a.perimeter.length,3);
});
test('ramp endpoint search checks rotated supports and signed 18 cm steps',()=>{
 const ramp={id:'ramp',x:0,z:0,w:2,d:4,y:.40,slopeX:.2,yaw:Math.PI/2,priority:2};
 const ground=(x,z)=>x<-1.99?0:x>1.99?1.03:-5;
 const r=auditSupports({supports:[ramp]},{visualGround:ground,ground});
 assert.equal(r.counts.slopedEndpoints,2);const ends=r.slopedJoins.map(j=>j.points[1]);assert.ok(ends.some(p=>p.status==='joined'));
 assert.ok(ends.some(p=>p.status==='unverified-edge-drop'&&p.delta>.18));
});
test('feet rest on the 9 actual painted sports courts, not 4.9–8.6 cm inside the acrylic',()=>{
 configureCampusCuts([]);
 const supports=[],colliders=[],a={scene:new T.Group(),present:new T.Group(),after:new T.Group(),highRelief:true,lite:false,canvasMat(){return null;},
 support(s){supports.push({...s,y:s.y+campusProfile(...(s.gradeAnchor||[s.x,s.z]))});},
 block(x,z,w,d,yaw=0,range={}){const g=campusProfile(...(range.gradeAnchor||[x,z]));colliders.push({x,z,w,d,yaw,...(range.minY==null?{}:{minY:g+range.minY}),...(range.maxY==null?{}:{maxY:g+range.maxY})});}};
 installSouthCourts(T,a,map);installGateCourt(T,a,0,0);installArenaEastCourts(T,a,map);
 const before=auditCourtContact({supports:[],colliders}),after=auditCourtContact({supports,colliders});
 assert.equal(after.length,9);assert.equal(supports.length,8);
 for(let i=0;i<9;i++){assert.ok(before[i].violations>0&&before[i].maxAbs>.03,before[i].id);assert.equal(after[i].noSurface,0);assert.ok(after[i].samples>=15);assert.equal(after[i].violations,0,after[i].id);assert.ok(after[i].maxAbs<.001);}
});

test('court shadow pass uses back faces only; visible roof, post and concrete remain two-sided',()=>{
 const a={scene:new T.Group(),present:new T.Group(),after:new T.Group(),lite:true,highRelief:true,canvasMat(){return null;},block(){}};
 installSouthCourts(T,a,map);const relevant=[];
 a.scene.traverse(m=>{if(m.isMesh&&['steel','shade','ceramic','roof'].some(s=>m.name.includes(' / '+s+' / ')))relevant.push(m);});
 assert.ok(relevant.length>=10);for(const m of relevant){assert.equal(m.material.side,T.DoubleSide);assert.equal(m.material.shadowSide,T.BackSide);assert.ok(m.castShadow&&m.receiveShadow);}
});

import {auditRoadFeet} from '../scripts/qa/road-foot-contact.mjs';
import {createSupportField,createVerticalMover} from '../src/vertical-motion.mjs';
test('road scanner ignores paint and vertical faces; reports the real difference strictly above 3 cm',()=>{
 const g=new T.BufferGeometry(), points=[];
 const append=(z,h)=>points.push(0,h,z,1,h,z,0,h,z+1);
 append(0,.066);append(2,.055);append(4,.178);append(6,.081);
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));
 const o=new T.Mesh(g);o.name='Campus streets / 0:0:0';const root=new T.Group();root.add(o);root.updateMatrixWorld(true);
 const field=createSupportField({ground:()=>0,surfaces:[]}),mover=createVerticalMover({field});
 const r=auditRoadFeet(root,()=>0,field,mover);
 assert.equal(r.allFaces,4);assert.equal(r.mixedHeightOrNonSurface,1);
 assert.equal(r.rows.carriageway.meanSigned,.066);assert.equal(r.rows.footway.meanSigned,.055);assert.equal(r.rows.kerb.meanSigned,.178);
 assert.equal(r.rows.carriageway.underBy3cm,1);
});
