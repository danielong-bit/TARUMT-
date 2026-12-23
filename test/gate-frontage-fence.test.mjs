import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as T from 'three';
import {gateAngle,gateCenter,gatePoint,gateAssembly} from '../src/gate-alignment.mjs';
import {FENCE_RUNS,fenceV,fencePanelPlan,buildGateFrontageFence} from '../src/gate-frontage-fence.mjs';
import {gradeLegacyScene} from '../src/grade-scene.mjs';
import {clearPath} from '../scripts/gate-transits.mjs';
const [gx,gz]=gateCenter;
test('white west boundary occupies the back of the sidewalk and leaves the existing court entrance',()=>{
 const plans=fencePanelPlan();assert(plans.length>=10);
 assert.equal(FENCE_RUNS[0][1],-20.75);assert.equal(FENCE_RUNS[1][0],-17.65);
 // Sidewalk inner edge is street kerb guide minus 2.38.
 for(const p of plans)for(const u of p)assert(fenceV(u)<16-.045*u-2.38);
 assert(plans.every(([a,b])=>a<b&&b<=-14.8&&!(a<-19.2&&b>-19.2)));
});
test('fence panels and masonry piers grade together; no registered public path is blocked',()=>{
 const scene=new T.Group(),present=new T.Group(),after=new T.Group(),coll=[];
 gateAssembly(T,{scene,present,after,block:(x,z,w,d,yaw)=>coll.push({x,z,w,d,yaw})},gx,gz,()=>{},buildGateFrontageFence);
 assert(coll.length>20);
 const grade=(x,z)=>.04*x-.03*z;
 gradeLegacyScene(T,{roots:[scene,present,after],grade,makeGround:false});scene.updateMatrixWorld(true);
 const q=scene.getObjectByName('Gate 1 / west boundary vertical iron panel'),[lo,hi]=q.userData.fencePanel,u=(lo+hi)/2;
 const [x,z]=gatePoint(gx+u,gz+fenceV(u));
 const origin=q.getWorldPosition(new T.Vector3());
 assert(Math.hypot(origin.x-x,origin.z-z)<1e-5);
 assert(Math.abs(origin.y-grade(x,z))<1e-5);
 const batches=[];scene.traverse(o=>{if(o.isInstancedMesh&&o.name.startsWith('Gate 1 / west fence batched'))batches.push(o);});
 assert.equal(batches.length,3);
 const bars=batches.find(o=>o.material.name.includes('bars')),matrix=new T.Matrix4();bars.getMatrixAt(0,matrix);
 const bar=new T.Vector3().setFromMatrixPosition(matrix).applyMatrix4(bars.matrixWorld);
 const pad=bars.userData.instanceGradePads[0];
 assert(Math.abs(bar.y-grade(...pad)-.34)<1e-4);

 let count=0;
 for(const f of fs.readdirSync(new URL('.',import.meta.url)).filter(n=>n.endsWith('.json'))){
  const o=JSON.parse(fs.readFileSync(new URL(f,import.meta.url)));
  for(const w of o.walks||[])if(Array.isArray(w.points)){count++;assert(clearPath(w.points,coll).pass,`${f}/${w.id}`);}
 }
 assert(count>60);
});
