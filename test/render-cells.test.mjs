import test from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';
import {gatherCells,splitRenderCells} from '../src/render-cells.mjs';
test('spatial batching retains every transform and tint without forcing off-camera batches',()=>{
 const r=new T.Group(),geo=new T.BoxGeometry(),m=new T.MeshStandardMaterial(),o=new T.InstancedMesh(geo,m,21),M=new T.Matrix4(),c=new T.Color();
 r.add(o);o.castShadow=true;o.receiveShadow=true;
 for(let i=0;i<o.count;i++){const x=(i%7)*30,z=(i%3)*45;o.setMatrixAt(i,M.makeTranslation(x,i,z));o.setColorAt(i,c.setRGB(.2,.25+i*.01,.8));}
 const qs=[];for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);o.getColorAt(i,c);qs.push([M.elements[12],M.elements[13],M.elements[14],...c.toArray()]);}
 const res=splitRenderCells(T,r,38);assert.equal(res.splits,1);assert.ok(res.drawables>3);
 const rs=[];for(const n of r.children){assert.ok(n.castShadow&&n.receiveShadow);for(let i=0;i<n.count;i++){n.getMatrixAt(i,M);n.getColorAt(i,c);rs.push([M.elements[12],M.elements[13],M.elements[14],...c.toArray()]);}}
 assert.deepEqual(rs.sort(),qs.sort());
 assert.equal(gatherCells([[-.1,0],[0,0],[20,10],[0,39]]).size,3);
});
