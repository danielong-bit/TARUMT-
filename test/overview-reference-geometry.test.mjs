import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {campusPlan} from '../src/overview/plan.mjs';
import {gateTwo,coveredWalk,coveredWalkGeometry} from '../src/overview/perimeter.mjs';
import {citcInset} from '../src/citc-setback.mjs';
import {buildMelati,MELATI_PATH} from '../src/melati.mjs';
import {campusProfile} from '../src/campus-height.mjs';
import {makeCurve} from '../src/campus-packs/campus-road-math.mjs';

const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
const point=(a,b)=>a.forEach((x,i)=>near(x,b[i]));

test('CITC overview applies the walking setback once to the original three wings and pin',()=>{
 const originals=[[-124.5,118.8,40.6,21.1,11,'solar'],[-122.7,105.8,24,5.1,8,'flat'],[-122.7,132.1,24,5,8,'flat']];
 for(const walking of [false,true]){
  const plan=campusPlan({walking}),wings=plan.wings.filter(w=>w.name==='CITC');
  assert.equal(wings.length,3);
  for(let i=0;i<wings.length;i++){
   const {x,z,w,d,h,roof,yaw}=wings[i], [X,Z,...dims]=originals[i];
   point([x,z],citcInset(X,Z));assert.deepEqual([w,d,h,roof],dims);assert.equal(yaw,0);
  }
  const pin=plan.places.find(p=>p.label==='CITC');point([pin.x,pin.z],citcInset(...originals[0].slice(0,2)));
  assert.equal(pin.arrival,'citc');assert.equal(pin.preview,'citc');assert.deepEqual(plan.gates[1].p,gateTwo);
 }
});

function walkingKit(){
 const scene=new T.Group(),present=new T.Group(),after=new T.Group(),geometry=new T.BoxGeometry(),mats=new Map(),rows=[];
 const mat=(name,color)=>{if(!mats.has(name))mats.set(name,new T.MeshStandardMaterial({name,color}));return mats.get(name);};
 buildMelati(T,{scene,present,after,mat,highRelief:false,lite:true,block:()=>{},sign:()=>{},box(x,y,z,w,h,d,m,a=0){
  const obj=new T.Mesh(geometry,m);obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.y=a;scene.add(obj);
  rows.push([x,y,z,w,h,d,m.name,a]);return obj;
 }});
 return rows;
}
const fixture=()=>{const boxes=[],quads=[];coveredWalkGeometry((...args)=>boxes.push(args),(...args)=>quads.push(args));return {boxes,quads};};
function panels(){
 const out=[],stations=[];
 for(let i=1;i<coveredWalk.length;i++){
  const [x,z]=coveredWalk[i-1],[u,v]=coveredWalk[i],dx=u-x,dz=v-z,L=Math.hypot(dx,dz),n=Math.ceil(L/4.1);
  const at=t=>[x+dx*t,z+dz*t],ang=Math.atan2(dx,dz);
  for(let k=0;k<n;k++){
   const t=k/n,r=(k+1)/n,mid=x+dx*(t+r)/2;
   if(mid< -233.6&&mid> -245.5)continue;
   out.push({i,t,r,L,at});stations.push({p:at(t),ang});
   if((mid>=-233.6&&mid+dx/n< -233.6)||(i===coveredWalk.length-1&&k===n-1))stations.push({p:at(r),ang});
  }
 }
 return {out,stations};
}

test('aerial cantilever uses the real walking kit dimensions, a single fence-side row and unchanged station coverage',()=>{
 const rows=walkingKit(),walkPosts=rows.filter(a=>a[3]===.12&&a[5]===.13&&a[6]==='walkway galvanized metal');
 const walkRoofs=rows.filter(a=>a[3]===3.62&&a[4]===.09&&a[6]==='walkway corrugated roofing');
 const walkBeams=rows.filter(a=>a[3]===3.6&&a[4]===.113&&a[5]===.1);
 assert.equal(walkPosts.length,21);assert.ok(walkRoofs.length>0);assert.equal(walkBeams.length,walkPosts.length);
 const walkingCurve=makeCurve({points:MELATI_PATH,width:3.11,round:0});
 for(const [x,y,z,,h,, ,ang] of walkPosts){
  near(y+h/2,2.7);
  const p=[x+1.49*Math.cos(ang),z-1.49*Math.sin(ang)];near(walkingCurve.nearest(p).distance,0);
 }
 for(const [,y,,,h] of walkRoofs)near(y+h/2,2.815);
 for(const [,y] of walkBeams)near(y,2.649);
 const {boxes}=fixture(),posts=boxes.filter(a=>a[3]===.12&&a[5]===.13),beams=boxes.filter(a=>a[3]===3.6&&a[4]===.113&&a[5]===.1),{stations}=panels();
 assert.equal(posts.length,33);assert.equal(beams.length,33);assert.equal(boxes.length,66);assert.equal(stations.length,33);
 for(let i=0;i<stations.length;i++){
  const {p:[x,z],ang}=stations[i],g=campusProfile(x,z),[X,Y,Z,,H,,,A]=posts[i],beam=beams[i];
  point([X,Z],[x-1.49*Math.cos(ang),z+1.49*Math.sin(ang)]);near(A,ang);near(Y+H/2,g+2.7);
  assert.ok(Y-H/2<=campusProfile(X,Z)-.46+1e-8);
  point(beam.slice(0,3),[x+.1*Math.cos(ang),g+2.649,z-.1*Math.sin(ang)]);
 }
});

test('flat aerial canopy keeps the same 31 covered panels, joins at bends and leaves the public road open',()=>{
 const {quads}=fixture(),tops=quads.filter(q=>q[4]==='#a5b9b7'),undersides=quads.filter(q=>q[4]==='#bac8c4');
 const {out}=panels(),curve=makeCurve({points:coveredWalk,width:3.62,round:0});
 assert.equal(out.length,31);assert.equal(tops.length,31);assert.equal(undersides.length,31);assert.equal(quads.length,128);
 for(let i=0;i<out.length;i++){
  const {i:j,t,r,L,at}=out[i],top=tops[i],under=undersides[i];
  const edge=(f,side,h)=>{const [x,z]=curve.at(curve.s[j-1]+L*f,side);return [x,campusProfile(...at(f))+h,z];};
  for(const [k,f,s] of [[0,t,-1.71],[1,r,-1.71],[2,r,1.91],[3,t,1.91]]){
   point(top[k],edge(f,s,2.815));point(under[3-k],edge(f,s,2.725));near(top[k][1]-under[3-k][1],.09);
  }
  if(i>0){const prev=out[i-1];if(Math.hypot(...at(t).map((x,k)=>x-prev.at(prev.r)[k]))<1e-8){point(tops[i-1][1],top[0]);point(tops[i-1][2],top[3]);}}
 }
 const before=out.findLast(p=>p.at(p.t)[0]>-233.6),after=out.find(p=>p.at(p.t)[0]<-245.5);
 near(before.at(before.r)[0],-234.53333333333333);near(after.at(after.t)[0],-246.75714285714287);
});
