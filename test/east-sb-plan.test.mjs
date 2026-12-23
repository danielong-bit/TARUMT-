import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {SB_OUTLINE,installSbShell} from '../src/campus-packs/east-sb-shell.mjs';
import {eastLocation} from '../src/campus-packs/infill-east.mjs';
import {mapRoad} from '../src/campus-packs/campus-road-plan.mjs';

// Measured original PDF vertices, not using the renderer to compute expected results.
const sourceShape=[[1185.74,409.72],[1204.07,409.97],[1204.02,416.97],[1216.67,416.86],[1217.24,489.87],[1203.51,489.98],[1203.47,496.63],[1185.14,496.38],[1178.17,451.52]];
test('official SB: all plan breaks register to existing scene datum while street-level remains open',()=>{
 for(let i=0;i<sourceShape.length;i++){
  const q=mapRoad(...sourceShape[i].map(v=>v*1900/1496));
  const r=eastLocation('SB',...SB_OUTLINE[i],mapRoad);
  assert.ok(Math.hypot(q[0]-r[0],q[1]-r[1])<.012);
 }
 const scene=new T.Group(),walls=[];
 const kit=new Proxy({point:()=>[270.878,-16.864],wall:(...v)=>walls.push(v)}, {get:(o,k)=>o[k]??(()=>{})});
 installSbShell(T,kit,{scene});
 assert.equal(walls.length,1);assert.deepEqual(walls[0].slice(3,6),[34.6,3.58,13.5]);
 const g=scene.children[0].geometry, pos=g.getAttribute('position'), normal=g.getAttribute('normal');
 let roof=0,upperExtent=Infinity;
 for(let i=0;i<pos.count;i+=3){
  const p=new T.Vector3().fromBufferAttribute(pos,i),q=new T.Vector3().fromBufferAttribute(pos,i+1),r=new T.Vector3().fromBufferAttribute(pos,i+2);
  const cross=q.sub(p).cross(r.sub(p));assert.ok(cross.lengthSq()>1e-9);
  upperExtent=Math.min(upperExtent,p.y);
  if(normal.getY(i)>.9 && p.y>7.43) roof+=cross.y/2;
 }
 assert.ok(Math.abs(roof-534.53)<.3,'triangulated top area (game units²)');assert.ok(upperExtent>=3.76);
});
