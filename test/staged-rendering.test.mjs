import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {buildInFrames} from '../src/build-stages.mjs';
import {frameBudget,tileTerrainStages} from '../src/frame-budget.mjs';
import {viewCellStages} from '../src/visibility.mjs';
import {renderCellStages} from '../src/render-cells.mjs';

test('terrain stays attached until the tiles are ready',async()=>{
 const scene=new T.Scene(),geo=new T.PlaneGeometry(700,700,128,128);
 geo.rotateX(-Math.PI/2);
 const ground=new T.Mesh(geo);ground.name='V7 · terrain mesh';scene.add(ground);
 let pauses=0;
 await buildInFrames(tileTerrainStages(T,scene),()=>{pauses++;assert.equal(ground.parent,scene)},0);
 assert.ok(pauses>=16);
 assert.equal(ground.parent,null);
 assert.equal(scene.children[0].children.reduce((sum,o)=>sum+o.geometry.index.count,0),geo.index.count);
});

test('sliced instance and visibility work preserves all instances and layer changes',async()=>{
 const root=new T.Group(),mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),128);
 root.add(mesh);
 for(let i=0;i<128;i++)mesh.setMatrixAt(i,new T.Matrix4().makeTranslation(50*i,0,0));
 let pauses=0;
 const pause=()=>pauses++;
 const stats=await buildInFrames(renderCellStages(T,root),pause,0);
 assert.equal(stats.drawables,128);
 assert.ok(pauses>=8);
 pauses=0;
 const update=await buildInFrames(viewCellStages(T,[root],false),pause,0);
 assert.ok(pauses>=3);
 update(0,0);assert.equal(root.children.at(-1).layers.mask,0);
 update(6350,0);assert.equal(root.children.at(-1).layers.mask,1);
});

test('film and reflections stay stable when frame times straddle 33 ms',()=>{
 const budget=frameBudget();
 for(let i=0;i<12;i++)budget.sample(34);
 for(let i=0;i<40;i++){budget.sample(i%2?34:32);assert.ok(budget.heavy)}
 for(let i=0;i<5;i++)budget.sample(16);
 assert.ok(!budget.heavy);
});
