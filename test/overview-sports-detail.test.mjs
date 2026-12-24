import test from 'node:test';
import assert from 'node:assert/strict';
import {arenaRoofDetails,sportsOverviewDetails} from '../src/overview/sports-detail.mjs';
import {campusPlan} from '../src/overview/plan.mjs';
import {campusProfile} from '../src/campus-height.mjs';
import {BASINS,POOL_DECK_Y,POOL_WATER_Y} from '../src/campus-packs/pool-layout.mjs';
import {FOYER_VAULT} from '../src/south-courts.mjs';
import {POOL_PARKING_WALL} from '../src/campus-packs/pool-boundary.mjs';

const H=20.53,near=(a,b)=>Math.abs(a-b)<1e-6;
function collect(run){
 const blocks=[],faces=[];let steps=0;
 for(const ignored of run((...row)=>blocks.push(row),(...row)=>faces.push(row)))steps++;
 for(const row of blocks)assert(row.slice(0,6).every(Number.isFinite)&&row.slice(3,6).every(x=>x>0));
 for(const row of faces){
  assert.equal(row.length,5);assert(row.slice(0,4).every(x=>x.length===3&&x.every(Number.isFinite)));
  const [a,b,c]=row,u=b.map((x,i)=>x-a[i]),v=c.map((x,i)=>x-a[i]);
  assert(Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])>1e-9,'no degenerate face');
 }
 return {blocks,faces,steps};
}
test('overview east stand retains exact structure, all 315 seat bottoms and stage yielding',()=>{
 const {blocks,faces,steps}=collect((box,face)=>arenaRoofDetails(box,face,H));
 assert.equal(blocks.filter(r=>near(r[3],.466)&&near(r[4],.141)&&near(r[5],.446)).length,315);
 assert.equal(blocks.filter(r=>near(r[3],.894)&&near(r[5],27.89)).length,7);
 assert.equal(blocks.filter(r=>near(r[0],26.69)&&near(r[4],4.35)).length,7);
 assert.equal(blocks.filter(r=>near(r[3],2.14)&&near(r[4],1.84)).length,3);
 assert.equal(blocks.filter(r=>near(r[3],2.12)&&near(r[4],1.84)).length,2);
 const seatZ=blocks.filter(r=>near(r[3],.466)&&near(r[4],.141)).map(r=>r[2]);assert(seatZ.every(z=>Math.abs(z)<13));
 assert.equal(blocks.filter(r=>near(r[4],11.94)&&Math.abs(r[0])===23).length,4);
 assert(faces.length>1500&&steps>=10);
});
test('overview sports follows registered court and pool layouts, no duplicate pickleball canopies',()=>{
 const plan=campusPlan(),{blocks,faces,steps}=collect((box,face)=>sportsOverviewDetails(plan,box,face,campusProfile));
 const east=plan.courts.find(c=>c.id==='pickleball-middle'),futsal=plan.courts.find(c=>c.id==='futsal-netball');
 assert.equal(blocks.filter(r=>near(r[0],east.x-6.26)&&near(r[4],6.72)).length,5,'single continuous west canopy supports');
 assert.equal(blocks.filter(r=>near(r[0],futsal.x)&&near(r[2],futsal.z)&&near(r[3],14.47)&&near(r[5],23.48)).length,1,'futsal roof');
 assert.equal(blocks.filter(r=>near(r[0],FOYER_VAULT.x+FOYER_VAULT.width/2)&&near(r[4],FOYER_VAULT.eave)).length,5);
 const half=plan.courts.find(c=>c.id==='west-half');
 assert(!faces.some(row=>row.slice(0,4).every(([x,y,z])=>Math.abs(x-half.x)<half.width/2+.1&&Math.abs(z-half.z)<half.depth/2+.1&&y>campusProfile(x,z)+4.1)));
 const {x,z}=plan.pools[0],Y=campusProfile(x,z)+.16;
 for(const basin of BASINS){
  const surface=blocks.find(r=>near(r[0],x+basin.x)&&near(r[2],z+basin.z)&&near(r[3],basin.w)&&near(r[5],basin.d)&&near(r[1],Y+POOL_WATER_Y));
  assert(surface&&surface[1]<Y+POOL_DECK_Y,'water remains below deck');
 }
 assert.equal(blocks.filter(r=>near(r[3],.489)&&near(r[4],.02)&&near(r[5],.413)).length,8);
 assert.equal(blocks.filter(r=>near(r[0],POOL_PARKING_WALL.x)&&near(r[3],POOL_PARKING_WALL.w)&&near(r[4],POOL_PARKING_WALL.h)).length,POOL_PARKING_WALL.bays);
 assert(steps>=40&&faces.length>3000);
});
