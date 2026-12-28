import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {buildWorld,buildWorldStages} from '../src/world.mjs';
import {parseGate} from '../src/gate-model.mjs';

const source=readFileSync(new URL('../src/assets/gate1-blender.glb',import.meta.url));
const gate=()=>parseGate(source.buffer.slice(source.byteOffset,source.byteOffset+source.byteLength));
function fixture(gateVisual,lite){
 const scene=new T.Group(),present=new T.Group(),after=new T.Group(),blocks=[],supports=[],cuts=[],signs=[],operations=[];
 const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry(),materials=new Map();let seed=0x327e51,rngCalls=0;
 const material=(name,color)=>{const key=name+'|'+color;operations.push(['mat',key]);if(!materials.has(key))materials.set(key,new T.MeshStandardMaterial({name,color}));return materials.get(key);};
 const add=(g,x,y,z,w,h,d,m,yaw=0)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=yaw;scene.add(o);return o;};
 const api={scene,present,after,gateVisual,lite,highRelief:true,mat:material,canvasMat:material,
  rng(){rngCalls++;seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return(seed>>>0)/4294967296;},
  box(x,y,z,w,h,d,m,yaw=0){operations.push(['box',x,y,z,w,h,d,m?.name,yaw]);return add(cube,x,y,z,w,h,d,m,yaw);},
  flat(x,z,w,d,m,y=0){operations.push(['flat',x,z,w,d,m?.name,y]);const o=add(plane,x,y,z,w,d,1,m);o.rotation.x=-Math.PI/2;return o;},
  block(x,z,w,d,yaw=0,extra={}){blocks.push({x,z,w,d,yaw,...extra});operations.push(['block',blocks.length]);},
  support(s){supports.push({...s});operations.push(['support',supports.length]);},
  terrainCut(s){cuts.push({...s});operations.push(['cut',cuts.length]);},
  sign(...args){signs.push(args);operations.push(['sign',signs.length]);}};
 const state=()=>({blocks,supports,cuts,signs,operations,rngCalls,seed});return {api,state};
}
const typed=(h,a)=>{if(a?.array)h.update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength));};
function snapshot(f,result){
 const h=createHash('sha256'),geom=new Map(),materials=new Map();let nodes=0,meshes=0,instances=0;
 const json=v=>h.update(JSON.stringify(v)+'\n');
 const geometry=(g)=>{if(!g)return -1;if(geom.has(g))return geom.get(g);const i=geom.size;geom.set(g,i);json([i,g.type,g.name,g.drawRange,g.groups]);typed(h,g.index);for(const [key,a] of Object.entries(g.attributes).sort(([a],[b])=>a.localeCompare(b))){json([key,a.itemSize,a.normalized,a.count]);typed(h,a);}return i;};
 const material=m=>{if(!m)return -1;if(materials.has(m))return materials.get(m);const i=materials.size;materials.set(m,i);json([i,m.name,m.type,m.color?.getHex(),m.emissive?.getHex(),m.roughness,m.metalness,m.side,m.transparent,m.opacity,m.depthWrite,m.alphaTest]);if(m.map?.image?.data){json([m.map.image.width,m.map.image.height,m.map.colorSpace,m.map.repeat?.toArray()]);const a=m.map.image.data;h.update(Buffer.from(a.buffer,a.byteOffset,a.byteLength));}return i;};
 const visit=o=>{nodes++;if(o.isMesh)meshes++;if(o.isInstancedMesh)instances+=o.count;json([o.name,o.type,o.position.toArray(),o.quaternion.toArray(),o.scale.toArray(),o.visible,o.castShadow,o.receiveShadow,o.children.length,o.renderOrder,geometry(o.geometry),Array.isArray(o.material)?o.material.map(material):material(o.material)]);typed(h,o.instanceMatrix);typed(h,o.instanceColor);for(const child of o.children)visit(child);};
 for(const root of [f.api.scene,f.api.present,f.api.after])visit(root);
 const state=f.state();json(state);json([result.zones,f.api.scene.userData.campusBusArcade]);return {hash:h.digest('hex'),nodes,meshes,instances,geometry:geom.size,materials:materials.size,blocks:state.blocks.length,supports:state.supports.length,cuts:state.cuts.length,signs:state.signs.length,rngCalls:state.rngCalls};
}
test('world construction scheduled at every yield preserves exact geometry/material/order/collider stream',async()=>{
 for(const lite of [false,true]){
  const sync=fixture(await gate(),lite),syncResult=buildWorld(T,sync.api),expected=snapshot(sync,syncResult);
  const staged=fixture(await gate(),lite),completed=[],iterator=buildWorldStages(T,staged.api,(name,count)=>completed.push([name,count]));let step,yields=0;
  do{step=iterator.next();if(!step.done){yields++;await new Promise(resolve=>setImmediate(resolve));}}while(!step.done);
  assert.ok(yields>=140,'large buildings, towers and streets must have internal pause points');
  assert.deepEqual(completed.map(([,count])=>count),[1,2,3,4,5,6,7,8]);
  assert.equal(completed[0][0],'Gate 1');
  assert(expected.meshes>100&&expected.blocks>50&&expected.rngCalls>100,'must exercise real campus construction');
  assert.deepEqual(snapshot(staged,step.value),expected,`mode ${lite?'lite':'full'}`);
 }
});
