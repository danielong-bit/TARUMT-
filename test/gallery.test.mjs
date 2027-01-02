import test from 'node:test';
import assert from 'node:assert/strict';
import {createSandbox} from '../src/sandbox/state.mjs';
import {installGallery,copyFrame} from '../src/sandbox/gallery.mjs';

function setup(t){
 const state=createSandbox(),frames=[],encoders=[],changes=[];
 state.scene.hour=12.5;state.scene.phone=true;
 state.on('phoneRefresh',app=>changes.push(app));
 const canvas=()=>({
  getContext:()=>({drawImage:(...args)=>frames.push(args.slice(-2))}),
  toBlob:(cb,kind)=>{assert.equal(kind,'image/jpeg');encoders.push(cb);}
 });
 const old=globalThis.document;
 globalThis.document={createElement:canvas,querySelector:canvas};
 const renderer={domElement:{width:1920,height:1080}};
 const gallery=installGallery(state,null,null,renderer);
 t.after(()=>{gallery.dispose();if(old)globalThis.document=old;else delete globalThis.document;});
 return {gallery,frames,encoders,changes,state,renderer};
}

test('mounted camera uses the main frame, unmount stops all live copies',t=>{
 const {gallery,frames}=setup(t);
 gallery.view();gallery.mount(document.createElement('canvas'));
 for(let i=0;i<3;i++)gallery.capture();
 assert.deepEqual(frames,[[410,512],[410,512],[410,512]]);
 gallery.mount(null);gallery.capture();assert.equal(frames.length,3);
});

test('unmounted preview samples once, throttles a double tap and saves in-session',t=>{
 const {gallery,frames,encoders,changes}=setup(t);
 const shutter=()=>gallery.click({dataset:{shutter:''}});
 gallery.capture();assert.equal(frames.length,0);
 assert.match(gallery.view(),/data-lens/);
 for(let i=0;i<60;i++)gallery.capture();
 assert.deepEqual(frames,[[640,800]]);
 shutter();gallery.capture();shutter();gallery.capture();
 assert.equal(frames.length,2);assert.equal(encoders.length,1);
 encoders[0](new Blob(['campus'],{type:'image/jpeg'}));
 assert.deepEqual(changes,['gallery']);
 assert.match(gallery.view(),/Camera at 12:30/);
 gallery.click({dataset:{shot:'1'}});
 assert.match(gallery.view(),/TAR-UMT-Camera-1230.jpg/);
 gallery.click({dataset:{roll:''}});
 assert.match(gallery.view(),/Recents/);
 gallery.click({dataset:{camera:''}});
 assert.match(gallery.view(),/data-shutter/);
});

test('witness photos are local, deduplicated and capped with no external image loads',t=>{
 const {state,gallery}=setup(t);
 const receive=photo=>state.emit('witnessPhoto',{photo,time:'01:23'});
 receive('https://example.com');receive(null);
 assert.doesNotMatch(gallery.view(),/data-shot=/);
 for(let i=0;i<19;i++)receive('data:image/jpeg;base64,'+i);
 receive('data:image/jpeg;base64,18');
 gallery.click({dataset:{roll:''}});
 assert.equal(gallery.view().match(/data-shot=/g).length,18);
 assert.doesNotMatch(gallery.view(),/data-shot="1"/);
 gallery.click({dataset:{shot:'19'}});
 assert.match(gallery.view(),/Confessions · 01:23/);
 state.scene.phone=false;state.emit('phoneSync');
 assert.match(gallery.view(),/data-shutter/);
});

test('failed or interrupted captures allow retry, preserve aspect and clean up object URLs',async t=>{
 const {renderer,gallery,frames,encoders}=setup(t);
 const shoot=()=>{gallery.click({dataset:{shutter:''}});gallery.capture();};
 renderer.domElement.width=0;shoot();
 assert.match(gallery.view(),/Try again/);
 renderer.domElement.width=540;shoot();
 assert.deepEqual(frames,[[540,675]]);
 encoders.shift()(null);
 shoot();encoders.shift()(new Blob(['campus']));
 const url=gallery.view().match(/src="(blob:[^"]+)"/)[1];
 assert.equal(await (await fetch(url)).text(),'campus');
 shoot();gallery.dispose();encoders.shift()(new Blob(['late']));
 await assert.rejects(fetch(url));
});
test('camera uses the same centred 2x crop and fill flash for preview and JPEG',()=>{
 const frames=[],ctx={drawImage:(source,...rect)=>frames.push(rect)};
 const canvas={getContext:()=>ctx};
 for(const zoom of [1,2])copyFrame({width:1920,height:1080},canvas,{zoom,ratio:4/5,flash:true});
 assert.deepEqual(frames,[[528,0,864,1080,0,0,640,800],[744,270,432,540,0,0,432,540]]);
 assert.match(ctx.filter,/brightness/);
});
test('back from a photo returns to Recents, home resets the camera and retains the roll',t=>{
 const {gallery,state}=setup(t);
 state.emit('witnessPhoto',{photo:'data:image/jpeg;base64,AAAA',time:'01:23'});
 gallery.click({dataset:{roll:''}});
 assert.match(gallery.view(),/data-shot="1"/);
 gallery.click({dataset:{shot:'1'}});
 assert.match(gallery.view(),/Save JPEG/);
 gallery.click({dataset:{roll:''}});
 assert.match(gallery.view(),/Recents/);
 gallery.reset();assert.match(gallery.view(),/Confessions at 01:23/);
});

test('ghost exposure follows the anomaly signal, reset and Kids Mode',t=>{
 const {state,gallery}=setup(t);
 let silhouettes=0;
 const ctx={
  drawImage(){},save(){},restore(){},scale(){},translate(){},beginPath(){},
  moveTo(){},lineTo(){},bezierCurveTo(){},fill(){silhouettes++;},fillRect(){}
 };
 globalThis.document.querySelector=()=>({getContext:()=>ctx});
 gallery.view();
 state.emit('anomaly:ghost',true);gallery.capture();gallery.capture();
 assert.equal(silhouettes,1);
 state.emit('anomaly:reset');gallery.capture();
 assert.equal(silhouettes,1);
 state.scene.kids=true;state.emit('anomaly:ghost',true);gallery.capture();
 assert.equal(silhouettes,1);
});
