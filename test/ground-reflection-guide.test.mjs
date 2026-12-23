import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {installDebris} from '../src/detail.mjs';
import {cacheReflection} from '../src/frame-budget.mjs';
import {guideStrokes,yumEntryStrokes} from '../src/guide-paths.mjs';
import {drawFootprints,drawBusBays, officialMapLandmarks} from '../src/guide-atlas.mjs';
import {createRoadIndex} from '../src/campus-packs/campus-road-math.mjs';

test('paper and stones follow sloped pavement, skip voids and ignore upstairs floors',()=>{
 const root=new T.Group(), height=(x,z)=>-.8+.02*x-.07*z;
 const field={at:(x,z)=>x>0?[]:[{id:'ground',y:height(x,z),groundSkin:3},{id:'upper',y:4}]};
 installDebris(T,root,[],false,field);
 for(const [i,mesh] of root.children.entries()){
  assert(mesh.count>0);
  const m=new T.Matrix4(),p=new T.Vector3();
  for(let j=0;j<mesh.count;j++){
   mesh.getMatrixAt(j,m);
   assert(m.elements[12]<0);
   let low=Infinity;
   const pos=mesh.geometry.attributes.position;
   for(let k=0;k<pos.count;k++){
    p.fromBufferAttribute(pos,k).applyMatrix4(m);
    const clearance=p.y-height(p.x,p.z);
    if(i===1||i===2) assert(Math.abs(clearance-.004)<1e-5);
    low=Math.min(low,clearance);
   }
   assert(low<.005);
  }
 }
});

test('Gate 1 mirror updates on every moving frame, including slow turns and fades',()=>{
 const mirror=new T.Mesh(), cam=new T.PerspectiveCamera(), state={time:0,blend:0,light:0};
 let passes=0;
 mirror.onBeforeRender=()=>passes++;
 cacheReflection(T,mirror,()=>state);
 for(let i=0;i<120;i++){
  state.time=i/120;
  if(i<40) cam.position.x+=.001;
  else if(i<80) cam.rotation.y+=.0001;
  else state.blend+=.001;
  mirror.onBeforeRender(null,null,cam);
 }
 assert.equal(passes,120);
 state.time+=1/120;
 mirror.onBeforeRender(null,null,cam);
 assert.equal(passes,120);
});

test('guide matches the built gates, bus bays and pedestrian passage past DTAR',()=>{
 const roads=createRoadIndex({recurve:true});
 const sites=officialMapLandmarks([],roads);
 for(const [gate,x,z] of [[4,98.2743,64.1805],[5,193.1377,-136.4974],[6,63.7344,40.8397]]){
  const {p}=sites.find(s=>s.label==='Gate '+gate);
  assert(Math.hypot(p[0]-x,p[1]-z)<.001);
 }
 const line=roads.byId.get('arena-east'), strokes=guideStrokes(line,true);
 assert.deepEqual(strokes.map(s=>s[0]),['road','walk','road']);
 assert.deepEqual(strokes.flatMap((s,i)=>s[1].slice(i?1:0)),line.p);
 assert.equal(guideStrokes(roads.byId.get('dtar-north'),true)[0][0],'road');
 const bays=[];
 drawBusBays((tag,a)=>{if(tag==='rect')bays.push(a)},(x,z)=>[x,z]);
 assert.deepEqual(bays.map(b=>b['data-map-bay']),[1,2,3,4,5]);
 assert(bays[0].y<bays[4].y);
});

test('Block L uses the slab outline and leaves its two street entrances open',()=>{
 const parts=[];
 drawFootprints((tag,p)=>{if(p['data-map-zone']==='yum-yum')parts.push(p)},
  [{id:'yum-yum',bounds:[-61.36,-23.35,-40.79,20.44]}],(x,z)=>[x,z]);
 const contains=(x,z)=>parts.some(p=>x>p.x&&x<p.x+p.width&&z>p.y&&z<p.y+p.height);
 assert(contains(-55,-19)&&contains(-49,2)&&contains(-44,15));
 assert(!contains(-60,15)&&!contains(-42,-19));
 assert(!contains(-42,7.5)&&!contains(-43,-3.75));
 const [stairs,ramp,aisle]=yumEntryStrokes();
 assert.equal(stairs[3],'roadside-stairs');
 assert.deepEqual(ramp[1].at(-1),aisle[1][0]);
});

test('DTAR hall, front porch and both side exits replace the undersized map box',()=>{
 const parts=[];
 drawFootprints((tag,p)=>{if(p['data-map-zone']==='teaching-dtar')parts.push(p)},
  [{id:'teaching-dtar',bounds:[38.5,-37.45,61.14,-12.21]}],(x,z)=>[x,z]);
 const hall=parts.find(p=>p['data-map-footprint']==='dtar-hall-floor');
 assert(Math.abs(hall.x+hall.width-66.4)<.001);
 for(const prefix of ['dtar-porch','dtar-exit-north','dtar-exit-south'])
  assert(parts.some(p=>p['data-map-footprint'].startsWith(prefix)));
});
