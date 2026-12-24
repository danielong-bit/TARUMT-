import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {buildArena} from '../src/arena.mjs';
import {campusProfile} from '../src/campus-height.mjs';
import {arenaCurtains} from '../src/overview/arena-curtains.mjs';

test('204 overview panels exactly match primary maintained walking vine planes on all four levels',()=>{
 const root=new T.Group(),present=new T.Group(),after=new T.Group();
 const arena=buildArena(T,{scene:root,present,after,lite:true,highRelief:true,block(){},support(){}});
 const curtain=arena.getObjectByName('Arena / curtains of vines');
 assert(curtain,'walking oracle mesh');
 const pos=curtain.geometry.attributes.position,idx=curtain.geometry.index;
 // Every station emits the exact primary quad followed by its close-up secondary quad.
 assert.equal(pos.count,204*8);assert.equal(idx.count,204*12);
 const y=campusProfile(0,0);arena.position.y=y;root.updateMatrixWorld(true);
 const rows=[];let yields=0;
 for(const _ of arenaCurtains((...row)=>rows.push(row),y))yields++;
 assert.equal(rows.length,204);assert.equal(yields,32);
 const colors=new Set(),levels=new Map(),p=new T.Vector3();
 for(let i=0;i<rows.length;i++){
  const row=rows[i];colors.add(row[4]);
  for(let k=0;k<4;k++){
   const a=row[k],b=p.fromBufferAttribute(pos,8*i+k).applyMatrix4(curtain.matrixWorld).toArray();
   for(let j=0;j<3;j++)assert(Math.abs(a[j]-b[j])<2.1e-6,'walking/overview world mismatch: '+[i,k,j,a[j],b[j]]);
  }
  const top=row[2][1],bottom=row[0][1];assert(Math.abs(top-bottom-2.42)<1e-8);
  levels.set(top,(levels.get(top)||0)+1);
  assert(Math.abs(Math.hypot(row[1][0]-row[0][0],row[1][2]-row[0][2])-2.44)<1e-8||Math.abs(Math.hypot(row[1][0]-row[0][0],row[1][2]-row[0][2])-2.82)<1e-8);
 }
 assert.equal(colors.size,4);assert.deepEqual([...levels.values()],[51,51,51,51]);
 assert.equal(curtain.castShadow,false);
});
