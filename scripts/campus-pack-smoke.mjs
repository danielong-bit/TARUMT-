/** Offline motion smoke test. From the source root:
 * node scripts/campus-pack-smoke.mjs test/pool-walks.json [more-fixtures.json] [--lite]
 * Each fixture supplies {walks:[{id,points:[[x,z],...]}]}.
 * Optional solid checks: blocked:[[x,z]], negative:[{p:[x,z]}], or walk.negative.
 * Uses the actual movement routine and a continuous 2-D disk sweep, not visual frames.
 * Optional --snapshot=file.json compares ordered game colliders to the browser QA state.
 * The seeded CPU scene setup matches scripts/road-sight-audit.mjs.
 */
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const flags=process.argv.slice(2),root=process.cwd(),lite=flags.includes('--lite');
const from=f=>import(pathToFileURL(resolve(root,f)).href);
const T=await from('node_modules/three/build/three.module.js');
const {applyCampusPacks}=await from('src/campus-packs/index.mjs');
const {buildWorld,map,landmarks}=await from('src/world.mjs');
const {parseGate}=await from('src/gate-model.mjs');
const {buildArena}=await from('src/arena.mjs');
const {buildEcology}=await from('src/ecology.mjs');
const {openAt}=await from('src/motion.mjs');
// Matches the geometry construction order and seeded draw budget of lighting/surface-scene.mjs.
function ecology() {
  const main=readFileSync(resolve(root,'src/main.mjs'),'utf8');
  const cfg={contacts:false,sprays:false};
  for(const [,key,list] of main.matchAll(/\b(palms|figs|groves|beds|debris|vines)\s*:\s*geo\((\[\[.*?\]\])\)/gs)){
    cfg[key]=[...list.matchAll(/\[([^\[\]]+)\]/g)].map(m=>{
      const [x,y,...opt]=m[1].split(',').map(s=>{
        const v=s.trim();return v==='Math.PI'?Math.PI:v==='Math.PI/2'?Math.PI/2:Number(v);
      });
      if(![x,y,...opt].every(Number.isFinite))throw Error('Invalid ecology '+key);
      return [...map(x,y),...opt];
    });
  }
  for(const key of ['palms','figs','groves','beds','debris','vines'])if(!cfg[key]?.length)throw Error('Missing ecology '+key);
  return cfg;
}
const rawGate=readFileSync(resolve(root,'src/assets/gate1-blender.glb'));
const installedGate=await parseGate(rawGate.buffer.slice(rawGate.byteOffset,rawGate.byteOffset+rawGate.byteLength));
function generate() {
  const colliders=[];
  const scene=new T.Group(),present=new T.Group(),after=new T.Group();
  const cube=new T.BoxGeometry(),plane=new T.PlaneGeometry();
  let seed=0x327e51;
  function rng(){seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;return (seed>>>0)/4294967296;}
  const cache=new Map(),noop=()=>{};
  // Match consumption of the world seed by the 256² procedural material pass.
  function canvasMat(name,color,draw){
    draw?.({fillRect:noop},256,256);
    for(let i=0;i<65536;i++)rng();
    return new T.MeshStandardMaterial({name,color});
  }
  function mat(name,color){
    const k=name+'|'+color;if(cache.has(k))return cache.get(k);
    const noisy=/paving|asphalt|curb|cement|grass|laterite|roof|concrete|path|rust|court|moss/.test(name);
    const m=noisy?canvasMat(name,color,()=>{for(let i=0;i<7200;i++)rng();}):new T.MeshStandardMaterial({name,color});
    cache.set(k,m);return m;
  }
  function box(x,y,z,w,h,d,m,a=0){
    const o=new T.Mesh(cube,m);o.position.set(x,y,z);o.rotation.y=a;o.scale.set(w,h,d);scene.add(o);return o;
  }
  function flat(x,z,w,d,m,y=0){
    const o=new T.Mesh(plane,m);o.position.set(x,y,z);o.rotation.x=-Math.PI/2;o.scale.set(w,d,1);scene.add(o);return o;
  }
  function sign(label,x,y,z,w,h,opts={}){
    const o=new T.Mesh(plane,new T.MeshStandardMaterial({name:'Sign',color:opts.background||'#3c4032'}));
    o.name=String(label);o.position.set(x,y,z);o.scale.set(w,h,1);o.rotation.y=opts.yaw||0;scene.add(o);return o;
  }
  const api={scene,present,after,mat,canvasMat,box,flat,sign,lite,block:(x,z,w,d,yaw=0)=>colliders.push({x,z,w,d,yaw}),rng,gateVisual:installedGate};
  buildWorld(T,api);buildArena(T,api);applyCampusPacks(T,api,{map,landmarks,lite});const nature=buildEcology(T,{...api,ecology:ecology()});
  for(const {x,z,r}of nature.trunks)if(r>.13)api.block(x,z,r*1.15,r*1.15);
  return colliders;
}


const {clearPath,walkBack}=await from('scripts/gate-transits.mjs');
const {createHash}=await import('node:crypto');
const files=flags.filter(f=>!f.startsWith('--'));
assert.ok(files.length,'Expected one or more test/*walks.json fixtures');
const colliders=generate();
let count=0,commands=0,controls=0;
for(const file of files){
  const fixture=JSON.parse(readFileSync(file,'utf8'));
  assert.ok(fixture.walks?.length,'No walks: '+file);
  const blocked=[...(fixture.blocked||[]),...(fixture.negative||[])];
  for(const {id,points,negative=[]} of fixture.walks){
    const ref=file+': '+id;
    assert.ok(id&&points.length>1&&points.every(p=>p.length===2&&p.every(Number.isFinite)),ref);
    assert.ok(openAt(...points[0],colliders),'Blocked origin: '+ref);
    const proof=clearPath(points,colliders);
    assert.ok(proof.pass,ref+' sweep: '+JSON.stringify(proof));
    const motion=walkBack(points,colliders);
    assert.ok(motion.pass,ref+' return: '+JSON.stringify(motion));
    commands+=motion.steps;count++;blocked.push(...negative);
  }
  for(const point of blocked){
    const p=point.p||point;
    assert.ok(p.length===2&&p.every(Number.isFinite),'Invalid negative check: '+file);
    assert.equal(openAt(...p,colliders),false,file+' should be solid at '+p);
    controls++;
  }
}
// V8 and Chromium can differ in the last few binary digits of trig functions.
const solids=rows=>rows.map(({x,z,w,d,yaw=0})=>[x,z,w,d,yaw].map(n=>Math.round(n*1e7)));
const digest=rows=>createHash('sha256').update(JSON.stringify(solids(rows))).digest('hex');
const colliderSHA=digest(colliders);
const source=flags.find(s=>s.startsWith('--snapshot='))?.slice(11);
if(source){
  const browser=JSON.parse(readFileSync(source,'utf8')).state.colliders;
  assert.equal(browser.length,colliders.length,'Collider count does not match browser');
  assert.equal(digest(browser),colliderSHA,'Geometry does not match the browser to 1e-7');
}
console.log(JSON.stringify({lite,walks:count,commands,blockedControls:controls,colliders:colliders.length,colliderSHA}));

