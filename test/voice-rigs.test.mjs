import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';
import {Bone,BoxGeometry,Group,Mesh,PerspectiveCamera,Vector3} from 'three';
import {CharacterAdapter} from '../src/sandbox/characterAdapter.mjs';
import {roleSpec} from '../src/sandbox/rigLibrary.mjs';
import {campusMedia} from '../scripts/campus-media.mjs';
import {campusAudio,spatialPool} from '../src/sandbox/voices.mjs';
import {voiceFiles,voiceLine} from '../src/sandbox/voiceBank.mjs';
import {createSandbox} from '../src/sandbox/state.mjs';
import {campusSfx} from '../src/sandbox/campusSfx.mjs';

test('only present files enter the media index or packaged host',async t=>{
 const root=await mkdtemp(join(tmpdir(),'campus-media-'));
 t.after(()=>rm(root,{recursive:true,force:true}));
 const model=join(root,'models','characters'),audio=join(root,'audio','voices');
 await mkdir(model,{recursive:true});await mkdir(audio,{recursive:true});
 await writeFile(join(model,'manifest.json'),JSON.stringify({
  roles:{guard:{url:'guard.glb'},cleaner:{url:'missing.glb'}},animations:{Idle:'missing.glb'}
 }));
 await writeFile(join(model,'guard.glb'),'model');
 await writeFile(join(audio,'warn.ogg'),'voice');
 const {index,serve}=campusMedia(pathToFileURL(root+'/'));
 assert.equal(roleSpec({role:'guard'},index).url,'models/characters/guard.glb');
 assert.equal(roleSpec({role:'cleaner'},index),null);
 assert.deepEqual(index.animations,{});
 assert.deepEqual(voiceFiles(index.voices),{warn:'audio/voices/warn.ogg'});
 const res={writeHead(status,headers){this.headers=headers;},end(data){this.data=data;}};
 assert.equal(await serve('/play/audio/voices/warn.ogg',{method:'GET'},res),true);
 assert.equal(res.headers['Content-Type'],'audio/ogg');
 assert.equal(String(res.data),'voice');
 assert.equal(await serve('/models/characters/../../secret.glb',{},res),false);
});

test('shared Mixamo source, independent no-fingers poses and retained hand props',async()=>{
 const scene=new Group(),mesh=new Mesh(new BoxGeometry(1,2,1));
 scene.add(mesh);
 for(const name of ['Hips','Head','LeftHand','RightHand','LeftUpLeg','RightUpLeg']){
  const b=new Bone();b.name='mixamorig:'+name;scene.add(b);
 }
 let loads=0,released=0;
 mesh.geometry.addEventListener('dispose',()=>released++);
 const loader={async loadAsync(){loads++;return {scene,animations:[]};}};
 const a=new CharacterAdapter(),b=new CharacterAdapter();
 const prop=new Group();a.sockets.right.add(prop);
 assert.deepEqual(await Promise.all([a.load('model',{loader}),b.load('model',{loader})]),[true,true]);
 assert.equal(loads,1);
 assert.equal(prop.parent,a.sockets.right);
 assert.equal(prop.getWorldScale(new Vector3()).x,1);
 assert.notEqual(a.animation.bones.get('head'),b.animation.bones.get('head'));
 a.update(.22,5.5);assert.equal(a.animation.name,'Sprint');assert.equal(b.animation.name,'Idle');
 a.update(.22);assert.equal(a.animation.name,'Idle');
 a.dispose();assert.equal(released,0);
 b.dispose();assert.equal(released,1);
});

test('subtitle-only routing, Kids Mode variants, PA and disposal without Web Audio',()=>{
 const state=createSandbox(),seen=[];
 state.on('subtitle',e=>seen.push(e));
 const audio=campusAudio(()=>0,{},state);
 state.emit('voice:play',{key:'tissue'});
 state.scene.kids=true;
 state.emit('voice:play',{key:'warn',text:'adult'});
 assert.equal(seen[0].speaker,'From the stall');
 assert.equal(seen[1].text,voiceLine('warn',true).text);
 assert.equal(voiceLine('warn',true).variant,'warn-kids');
 state.emit('mobileEvent',{app:'shuttle'});assert.equal(seen[2].speaker,'Campus PA');
 audio.dispose();state.emit('voice:play',{key:'mop'});assert.equal(seen.length,3);
});

function fakeAudio(){
 const param={setTargetAtTime(){},setValueAtTime(){},linearRampToValueAtTime(){},cancelScheduledValues(){},exponentialRampToValueAtTime(){}};
 const node=()=>({connect:n=>n,disconnect(){},start(){},stop(){},gain:param,playbackRate:param,detune:param,frequency:param,
  setPosition(x,y,z){this.xyz=[x,y,z];},setOrientation(){}});
 const sources=[],pans=[];
 return {pans,sources,context:{currentTime:0,sampleRate:44100,createGain:node,createOscillator:node,createBiquadFilter:node,
  createBuffer:()=>({getChannelData:()=>new Float32Array(32)}),
  createBufferSource(){sources.push(node());return sources.at(-1);},
  createPanner(){pans.push(node());return pans.at(-1);}
 },getInput:node};
}

test('three spatial slots, relative position, per-speaker cooldown and voice reuse',()=>{
 const listener=fakeAudio(),pool=spatialPool(listener),eye=new PerspectiveCamera();
 eye.position.set(2,0,0);pool.tick(eye);
 const pos=new Vector3(8,1,3);
 assert.equal(pool.play({},pos,'a'),true);
 assert.deepEqual(listener.pans[0].xyz,[6,1,3]);
 listener.sources[0].onended();
 assert.equal(pool.play({},pos,'a'),false);
 listener.context.currentTime=.5;
 for(const id of ['a','b','c'])assert.equal(pool.play({},pos,id),true);
 assert.equal(pool.play({},pos,'d'),false);
 assert.equal(listener.pans.length,3);
 pool.dispose();
});

test('procedural effects schedule with one reusable source per continuous bed',()=>{
 const listener=fakeAudio(),sfx=campusSfx(listener.context,listener.getInput());
 for(const key of ['rain','music','drone']){
  sfx.play(key);sfx.play(key);
 }
 assert.equal(listener.sources.length,3);sfx.tick();
 for(const key of ['alarm','slap','splash','hiss','crunch','knock','squirt','pop','hit','whistle','ping','buzz','thunder']){
  sfx.play(key);listener.context.currentTime++;
 }
 for(const key of ['rain','music','drone'])sfx.play(key,false);
 sfx.dispose();
});
