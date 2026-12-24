import test from 'node:test';
import assert from 'node:assert/strict';
import {campusPlan} from '../src/overview/plan.mjs';
import {citcRoofLocal,citcRoofBounds,citcOverviewRoof} from '../src/overview/citc-roof.mjs';
import {CITC_ORIGINAL,citcInset} from '../src/citc-setback.mjs';
import {ARRIVAL_ANCHORS} from '../src/campus-packs/campus-arrivals.mjs';
import {SKY,roofAt} from '../src/campus-packs/citc-optics.mjs';
import {readFileSync} from 'node:fs';
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,`${a} != ${b}`);
const plan=campusPlan(),main=plan.wings.find(w=>w.name==='CITC'&&w.roof==='solar');
const [X,Z]=citcInset(...CITC_ORIGINAL),yaw=ARRIVAL_ANCHORS[2].angle;
const world=(u,v)=>[X+Math.cos(yaw)*u+Math.sin(yaw)*v,Z+Math.cos(yaw)*v-Math.sin(yaw)*u];
const glassColour=c=>c==='#a6c6cc'||c==='#82aab8';
function fixture(wing=main){const boxes=[],quads=[];citcOverviewRoof(wing.w,wing.d,wing.h,(...a)=>boxes.push(a),(x,y,z)=>[wing.x+x,y,wing.z+z],(...q)=>quads.push(q));return {boxes,quads};}
test('CITC roof glass reserve uses the existing walking anchor and angle once with unchanged wing footprints, gate and pin',()=>{
 const expected=[[-130.1,116.4,40.6,21.1,11,'solar',0],[-128.3,103.4,24,5.1,8,'flat',0],[-128.3,129.7,24,5,8,'flat',0]];
 for(const walking of [false,true]){
  const p=campusPlan({walking}),wings=p.wings.filter(w=>w.name==='CITC');assert.equal(wings.length,3);
  wings.forEach((w,i)=>{near(w.x,expected[i][0]);near(w.z,expected[i][1]);assert.deepEqual([w.w,w.d,w.h,w.roof,w.yaw],expected[i].slice(2));});
  const pin=p.places.find(p=>p.label==='CITC');near(pin.x,expected[0][0]);near(pin.z,expected[0][1]);assert.equal(pin.arrival,'citc');assert.deepEqual(p.gates.find(g=>g.number===2).p,[-92.6,127.4]);
 }
 for(const u of [SKY.lo,(SKY.lo+SKY.hi)/2,SKY.hi])for(const v of [SKY.b,(SKY.b+SKY.f)/2,SKY.f]){
  const [a,b]=citcRoofLocal(u,v),[x,z]=world(u,v);near(main.x+a,x);near(main.z+b,z);
 }
 near(main.x+citcRoofBounds.left,-145.84);near(main.x+citcRoofBounds.right,-113.52);near(main.z+citcRoofBounds.top,113.346);near(main.z+citcRoofBounds.bottom,124.554);
});
test('all PV panels stay outside mapped glass area, both side zones retained; actual curved glass spans the reserved band',()=>{
 const {boxes,quads}=fixture(),glass=quads.filter(q=>glassColour(q[4])),bounds=citcRoofBounds;
 assert.equal(boxes.length,58);assert.equal(glass.length,132);assert.equal(quads.length,307);
 let sides=[0,0];
 for(const [x,y,z,w,h,d,color] of boxes){assert.equal(color,'#486886');assert(w>0&&h>0&&d>0);near(y,main.h+.43);
  assert(x-w/2>=-main.w/2&&x+w/2<=main.w/2&&z-d/2>=-main.d/2&&z+d/2<=main.d/2);
  assert(x+w/2+.15<=bounds.left+1e-8||x-w/2-.15>=bounds.right-1e-8||z+d/2+.15<=bounds.top+1e-8||z-d/2-.15>=bounds.bottom-1e-8);
  if(z+d/2<=bounds.top)sides[0]++;if(z-d/2>=bounds.bottom)sides[1]++;
 }assert(sides.every(Boolean),'PV bank missing on one flank');
 const vertices=glass.flatMap(q=>q.slice(0,4));
 const xmin=Math.min(...vertices.map(p=>p[0])),xmax=Math.max(...vertices.map(p=>p[0])),zmin=Math.min(...vertices.map(p=>p[2])),zmax=Math.max(...vertices.map(p=>p[2]));
 near(xmin,-145.84);near(xmax,-113.52);near(zmin,113.346);near(zmax,124.554);
 for(const [x,y,z] of vertices){const u=(X-x)*-Math.cos(yaw)+(Z-z)*Math.sin(yaw);near(y,main.h+.19+roofAt((u-SKY.lo)/(SKY.hi-SKY.lo))-SKY.base);assert(y>=main.h+.19-1e-8&&y<=main.h+.19+SKY.rise+1e-8);}
 near(Math.max(...vertices.map(p=>p[1]))-Math.min(...vertices.map(p=>p[1])),SKY.rise);
});
test('glass and PV remain local to translated/height-adjusted overview wing; model only opts in CITC solar main wing',()=>{
 const a=fixture(),b=fixture({...main,x:main.x+8,z:main.z-3,h:main.h+1.4});
 a.quads.forEach((q,i)=>{assert.equal(q[4],b.quads[i][4]);q.slice(0,4).forEach((p,j)=>{const n=b.quads[i][j];near(n[0]-p[0],8);near(n[1]-p[1],1.4);near(n[2]-p[2],-3);});});
 assert.equal(a.boxes.length,b.boxes.length);a.boxes.forEach((p,i)=>{near(b.boxes[i][1]-p[1],1.4);assert.deepEqual([...p.slice(0,1),...p.slice(2)],[...b.boxes[i].slice(0,1),...b.boxes[i].slice(2)]);});
 const model=readFileSync(new URL('../src/overview/model.mjs',import.meta.url),'utf8');assert.equal((model.match(/citcOverviewRoof\(w,d,h,part,pos,face\)/g)||[]).length,1);
 assert.match(model,/if\(name==='CITC'&&roof==='solar'\)citcOverviewRoof\(w,d,h,part,pos,face\);\s*else if\(roof==='solar'\|\|roof==='skylight'\)/);
});
