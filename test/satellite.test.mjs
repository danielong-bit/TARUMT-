import test from 'node:test';
import assert from 'node:assert/strict';
import {imagery,register,screenMatrix,visibleTiles} from '../src/overview/registration.mjs';
import {campusPlan} from '../src/overview/plan.mjs';

test('Arena stays fixed and nearby landmarks roughly align in the original game grid',()=>{
 const map=register(imagery);
 assert.ok(Math.hypot(...map(68,114))<1e-8);
 const places=campusPlan().places;
 for(const [name,u,v] of [['DTAR',150,80],['Swimming Pool',178,-22]]){
  const p=places.find(p=>p.label===name);
  const [x,z]=map(u,v);
  assert.ok(Math.hypot(x-p.x,z-p.z)<6,name);
 }
});
test('alignment controls stay in campus coordinates as the camera moves and rotates',()=>{
 const fit={...imagery,east:-42,north:17,scale:150,angle:60};
 const map=register(fit);
 assert.deepEqual(map(68,114),[-42,-17]);
 for(const project of [(x,z)=>[300+4*x,320+4*z],(x,z)=>[211-z,156+x]]){
  const [a,b,c,d,e,f]=screenMatrix(project,fit);
  for(const [u,v] of [[-5,120],[68,114],[260,-60]]){
   const [x,y]=project(...map(u,v));
   assert.ok(Math.hypot(x-(a*u+c*v+e),y-(b*u+d*v+f))<1e-8);
  }
 }
});
test('tile selection respects server row/column order, zoom and campus limits',()=>{
 for(const [zoom,key,size] of [[1,'17/64364/102574',256],[2,'18/128728/205148',128],[4,'19/257456/410296',64]]){
  const tiles=visibleTiles([zoom,0,0,zoom,-8,-8],210,210);
  assert.equal(tiles.length,1);
  assert.equal(tiles[0].key,key);assert.equal(tiles[0].size,size);
 }
 const tilted=visibleTiles([0,1,-1,0,200,-10],170,170);
 assert.equal(tilted[0].key,'17/64364/102574');
 assert.deepEqual(visibleTiles([1,0,0,1,3000,3000],640,480),[]);
 assert.deepEqual(visibleTiles([0,0,0,0,0,0],640,480),[]);
 assert.ok(visibleTiles([.01,0,0,.01,500,500],1024,768).length<=24);
});
