import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,mkdir,writeFile,mkdtemp,rm} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {pathToFileURL} from 'node:url';
import {campusMedia} from '../scripts/campus-media.mjs';
import {createSandbox} from '../src/sandbox/state.mjs';
import {sandboxEvents as events} from '../src/sandbox/contracts.mjs';
import {juiceCounter} from '../src/sandbox/juiceCounter.mjs';
import {progress} from '../src/sandbox/bucket.mjs';
import {readPhotos,storePhoto,writeLocal} from '../src/sandbox/phoneStorage.mjs';
import {voiceLine} from '../src/sandbox/voiceBank.mjs';
import {Scene,Group,Vector3} from 'three';
import {floorChaos} from '../src/sandbox/floorChaos.mjs';
import {installRain} from '../src/sandbox/rain.mjs';

test('rain, spill and insect pools reuse all geometry over 25 cycles',()=>{
 const state=createSandbox(),scene=new Scene(),world=new Group();
 scene.add(world);
 const ctx={state,scene,world,player:new Vector3(40,0,0),actors:new Set(),field:{at:()=>[]},ground:()=>0};
 const rain=installRain(ctx);
 let bugs=0;
 const floor=floorChaos(ctx,world,{tea:()=>Object.assign(new Group(),{fill(){}})},
  event=>{if(event===events.roaches)bugs++;},()=>{});
 const nodes=()=>{const ids=[];scene.traverse(n=>ids.push(n.uuid,n.geometry?.uuid));return ids;};
 const start=nodes();
 for(let i=0;i<25;i++){
  for(const key of ['auto','rush','lunch','rain','night']){
   state.scene.machine=key;rain.tick(.02,true);
  }
  floor.spill(new Vector3());
  for(let j=0;j<65;j++)floor.tick(.05);
  assert.deepEqual(nodes(),start);
 }
 assert.equal(floor.tasks.length,4);
 assert.equal(bugs,25);
 floor.dispose();rain.dispose();
});

function storage(t){
 const data=new Map();
 const error=Object.assign(Error('quota'),{name:'QuotaExceededError'});
 const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{
  limit:Infinity,getItem:k=>data.get(k)??null,removeItem:k=>data.delete(k),
  setItem(k,v){
   if(data.size>=this.limit&&!data.has(k))throw error;
   data.set(k,v);
  }
 }});
 t.after(()=>{if(old)Object.defineProperty(globalThis,'localStorage',old);else delete globalThis.localStorage;});
 return data;
}
test('six goals persist once, combine spray and roaches and never award a mere spill',t=>{
 storage(t);
 const state=createSandbox(),seen=[];
 let count;
 const changed=(done,name)=>{count=done.size;if(name)seen.push(name);};
 const list=progress(state,changed);
 state.emit(events.spill);assert.equal(count,0);
 for(const key of ['escortPost','bin','roaches','spray','bin','tissue','served','survived'])state.emit(events[key]);
 assert.equal(count,6);assert.equal(seen.length,6);
 list.dispose();
 const reopened=progress(state,changed);assert.equal(count,6);assert.equal(seen.length,6);
 reopened.reset();assert.equal(count,0);reopened.dispose();
 state.emit(events.tissue);assert.equal(count,0);
});
test('the real Yum Yum counter requires an apron, cancels on leaving and accepts both recipes',()=>{
 const state=createSandbox(),served=[];
 state.on(events.served,e=>served.push(e.correct));
 const player={x:-53.8,y:-.85,z:-18};
 const controls={};
 const run=juiceCounter({state,player,offer:(id,l,p,fn)=>controls[id]=fn,action:(id,l,k,fn)=>controls[id]=fn});
 const tick=()=>run.tick(.016,true);
 tick();controls.apron();tick();player.z=4;tick();controls.serve();
 assert.deepEqual(served,[]);player.z=-18;
 for(const key of ['serve','kaw','kaw']){
  tick();controls.apron();tick();controls[key]();
 }
 assert.deepEqual(served,[true,true,false]);run.dispose();
});
test('photos stay bounded, quota frees oldest first and never affects unrelated data',t=>{
 const data=storage(t);
 const save=i=>storePhoto('data:image/jpeg;base64,AA'+i,'12:30','Camera');
 for(let i=0;i<29;i++)save(i);
 assert.equal(readPhotos().length,18);assert.equal(data.size,19);
 assert.ok(readPhotos().at(-1).src.endsWith('11'));
 data.set('other','untouched');localStorage.limit=data.size;
 save(29);assert.equal(readPhotos().length,18);assert.ok(readPhotos().at(-1).src.endsWith('12'));
 assert.ok(writeLocal('wall','test'));assert.equal(readPhotos().length,17);assert.ok(readPhotos().at(-1).src.endsWith('13'));
 assert.equal(data.get('other'),'untouched');
 assert.equal(writeLocal('another','ok'),true);
});
test('voice manifest maps 20 unique working events, indexes only real files with MP3/OGG fallback',async t=>{
 const src=await readFile(new URL('../public/audio/voices/manifest.json',import.meta.url),'utf8');
 const entries=Object.entries(JSON.parse(src));
 assert.equal(entries.length,20);
 const root=await mkdtemp(join(tmpdir(),'campus-voice-test-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 const folder=join(root,'audio','voices');
 await mkdir(folder,{recursive:true});await writeFile(join(folder,'manifest.json'),src);
 const index=()=>campusMedia(pathToFileURL(root+'/')).index;
 assert.deepEqual(index().voiceMap,{});
 for(const [key,{event,files}] of entries){
  assert.ok(voiceLine(event)?.text);
  assert.deepEqual(files,[key+'.mp3',key+'.ogg']);
  await writeFile(join(folder,files[1]),'test');
 }
 assert.equal(Object.keys(index().voiceMap).length,20);
 assert.equal(index().voiceMap.warn,'audio/voices/guard_warn_1.ogg');
 await writeFile(join(folder,'guard_warn_1.mp3'),'test');
 assert.equal(index().voiceMap.warn,'audio/voices/guard_warn_1.mp3');
});
