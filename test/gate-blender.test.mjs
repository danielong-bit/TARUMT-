import test from 'node:test';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import * as T from 'three';
import {parseGate,gatePlacement} from '../src/gate-model.mjs';
import {gatePoint,gateAngle} from '../src/gate-alignment.mjs';

test('embedded Blender export is metric, uses 11 batches, and supplies two clear lanes',async()=>{
 const bytes=readFileSync(new URL('../src/assets/gate1-blender.glb',import.meta.url));
 assert(bytes.length<1_550_000);
 const src=await parseGate(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength));
 const root=gatePlacement(src,0,0,true), box=new T.Box3().setFromObject(root), size=box.getSize(new T.Vector3());
 let batches=0,panes=0;
 root.traverse(o=>{
  if(!o.isMesh)return;
  batches++;
  if(o.material.name.includes('Teal laminated')){panes++;assert.equal(o.material.transmission,0);assert(o.material.opacity<1);assert(!o.material.depthWrite);}
 });
 assert.equal(batches,11);assert.equal(panes,1);
 assert(size.x>21&&size.x<24);assert(size.y>6.5&&size.y<6.8);
 const y=1.68,ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,0,-1));
 root.updateMatrixWorld(true);
 for(const x of [-4.44,4.49]){
  ray.ray.origin.set(x,y,20);assert.equal(ray.intersectObject(root,true).length,0);
 }
 ray.ray.origin.set(0,y,20);assert(ray.intersectObject(root,true).length>0);
 const p=gatePoint(-19.04,53.38+24);
 assert(gateAngle>.55&&p[0]>-7&&p[1]>73);
});
