import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { OFFICIAL_PARKING, parkingContains,parkingRings } from '../src/campus-packs/official-parking.mjs';
import { parkingMask,sampleParkingMask } from '../src/campus-packs/parking-mask.mjs';
import { mapRoad } from '../src/campus-packs/campus-road-plan.mjs';
import { tileTerrain,terrainRange } from '../src/frame-budget.mjs';
import { makeCampusGround } from '../src/grade-scene.mjs';
import { campusProfile,campusGroundHeight,worldV7,groundGradeRefinements } from '../src/campus-height.mjs';
const registered=OFFICIAL_PARKING.filter(p=>p.handling==='registered');
test('official legend and physical localization distinguish realized and unresolved parking',()=>{
  assert.equal(OFFICIAL_PARKING.length,15);
  assert.deepEqual(registered.map(q=>q.sourceSeq),[3,23,171,174,180,185,192,193,195,354,356,891]);
  assert.deepEqual(OFFICIAL_PARKING.filter(q=>q.handling==='footprint-conflict').map(q=>q.sourceSeq),[894,896]);
  // All new hardstand vertices are strictly inside the official parcel.
  // The occupied road/booth/deck edges are deliberately NOT reclassified.
  for(const [seq,center,unmodified] of [[3,[459,703],[425,684]],[171,[408,869],[460,850]],[174,[809,340],[870,340]]]){
    const parcel=registered.find(p=>p.sourceSeq===seq);assert(parcel.polygon.every(pt=>parkingContains(parcel.sourcePolygon,...pt)));
    assert(sampleParkingMask(parkingMask(),...mapRoad(...center))===128,'plain asphalt, not inferred bay paint');
    assert(!sampleParkingMask(parkingMask(),...mapRoad(...unmodified)),'preserve adjacent tested game geometry');
  }
  assert.equal(registered.find(q=>q.sourceSeq===195).kind,'motorcycle');
  assert.deepEqual(registered.find(q=>q.sourceSeq===354).polygon[0],mapRoad(64.22,441.71));
  assert.equal(sampleParkingMask(parkingMask(),...mapRoad(1315,461)),0,'preserve fixed lamp pad');
  assert.equal(sampleParkingMask(parkingMask(),...mapRoad(725,625)),0,'never tint unrelated terrain');
});
for(const lite of [true,false])test('registered parking uses the shipped physical ground, with no duplicate surfaces / triangles ('+(lite?'Lite':'Full')+')',t=>{
 const settings={step:lite?5:3.5,refineRects:groundGradeRefinements};
 const plain=makeCampusGround(T,campusProfile,settings);
 const ground=makeCampusGround(T,campusProfile,{...settings,material:new T.MeshStandardMaterial({name:'laterite'})}),patch=ground.getObjectByName('Official parking / grade-registered ground');
 assert(patch);const g=patch.geometry,m=ground.geometry,p=g.getAttribute('position'),I=g.index.array;
 assert.equal(g.attributes.position,m.attributes.position);
 const excess=ground.userData.parkingGradeExtraFaces;assert.equal(g.index.count+m.index.count,plain.geometry.index.count+3*excess);assert(excess>0&&excess<1600,"terrain refinement exceeded the local budget: "+excess);
 const declared=patch.userData.parkingMask,mask=parkingMask();
 assert.equal(declared.texture.image.data,mask.bytes);
 // Use exactly the vertex positions/indexed triangles the renderer uses. Cell
 // lookup only accelerates the downward ray intersection. No guessed elevation.
 const cells=new Map(),cell=(x,z)=>Math.floor(x/4)+'/'+Math.floor(z/4);
 for(let k=0;k<I.length;k+=3){const a=I[k],b=I[k+1],c=I[k+2],xs=[p.getX(a),p.getX(b),p.getX(c)],zs=[p.getZ(a),p.getZ(b),p.getZ(c)];
  for(let x=Math.floor(Math.min(...xs)/4);x<=Math.floor(Math.max(...xs)/4);x++)for(let z=Math.floor(Math.min(...zs)/4);z<=Math.floor(Math.max(...zs)/4);z++){
    const key=x+'/'+z; if(!cells.has(key))cells.set(key,[]);cells.get(key).push([xs,zs,[p.getY(a),p.getY(b),p.getY(c)]]);
  }
 }
 function surfaceAt(x,z){for(const [xs,zs,ys] of cells.get(cell(x,z))??[]){const [a,b,c]=xs,[d,e,f]=zs,den=(e-f)*(a-c)+(c-b)*(d-f);if(Math.abs(den)<1e-12)continue;
   const u=((e-f)*(x-c)+(c-b)*(z-f))/den,v=((f-d)*(x-c)+(a-c)*(z-f))/den;if(u>=-1e-6&&v>=-1e-6&&u+v<=1.000001)return u*ys[0]+v*ys[1]+(1-u-v)*ys[2];}return NaN;}
 let total=0,peak=0,under=0,above=0,painted=0;let worst;const byLot={};
 for(const lot of registered){const rings=parkingRings(lot),xs=rings.flat().map(v=>v[0]),zs=rings.flat().map(v=>v[1]);let count=0;
  for(let x=Math.min(...xs)+.59;x<Math.min(Math.max(...xs),worldV7.right-.31);x+=.84)for(let z=Math.min(...zs)+.53;z<Math.max(...zs);z+=.81){
   const maskVal=sampleParkingMask(mask,x,z);if(!maskVal||!rings.some(r=>parkingContains(r,x,z)))continue;const foot=campusGroundHeight(x,z);if(!Number.isFinite(foot))continue;
   const y=surfaceAt(x,z);assert(Number.isFinite(y),'missing triangle '+[lot.sourceSeq,x,z]);
   const d=y-foot;above=Math.max(above,d);under=Math.min(under,d);if(Math.abs(d)>peak){peak=Math.abs(d);worst=[lot.sourceSeq,x,z,d]}
   painted+=maskVal>145?1:0;count++;total++;
  }
  assert(count>40);byLot[lot.sourceSeq]=count;
 }
 t.diagnostic(JSON.stringify({lite,total,byLot,painted,peak,under,above,worst,extraTriangles:excess,maskBytes:mask.bytes.length}));
 assert(peak<=.03);assert(painted>40);
 const targetCount=g.index.count,site=new T.Group();site.add(ground);tileTerrain(T,site);
 const grouped=site.getObjectByName('V7 · terrain mesh / tiles');
 const pieces=grouped.children.filter(o=>o.userData.parkingMask);
 assert(pieces.length>0&&pieces.length<24,'single-file runtime must retain the parking sampler after terrain tiling');
 assert.equal(pieces.reduce((n,o)=>n+o.geometry.index.count,0),targetCount);
 assert(pieces.every(o=>o.material===patch.material&&o.userData.parkingMask.texture===declared.texture));
 terrainRange(site)(-196,-80,.013);
 assert(pieces.some(o=>o.visible),'Block K parking vanished in actual terrain culling');
});

test('pool-west supplemental asphalt stays inside independently verified bare ground and does not add bays',async()=>{
 const {parkingRings}=await import('../src/campus-packs/official-parking.mjs');
 const lot=registered.find(q=>q.sourceSeq===174),rings=parkingRings(lot);
 assert.equal(rings.length,2);assert.ok(rings[1].every(pt=>parkingContains(lot.sourcePolygon,...pt)));
 for(let u=745.5;u<767;u+=1)for(let v=331.5;v<407;v+=1)assert.equal(sampleParkingMask(parkingMask(),...mapRoad(u,v)),128);
 assert.equal(sampleParkingMask(parkingMask(),...mapRoad(741,360)),0);
 assert.equal(sampleParkingMask(parkingMask(),...mapRoad(769,400)),0);
});
