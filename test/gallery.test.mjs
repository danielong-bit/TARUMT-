import test from 'node:test';
import assert from 'node:assert/strict';
import {createSandbox} from '../src/sandbox/state.mjs';
import {installGallery} from '../src/sandbox/gallery.mjs';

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

test('camera samples only on opening and shutter, throttles a double tap and saves in-session',t=>{
 const {gallery,frames,encoders,changes}=setup(t);
 const shutter=()=>gallery.click({dataset:{shutter:''}});
 gallery.capture();assert.equal(frames.length,0);
 assert.match(gallery.view(),/data-lens/);
 for(let i=0;i<60;i++)gallery.capture();
 assert.deepEqual(frames,[[800,450]]);
 shutter();gallery.capture();shutter();gallery.capture();
 assert.equal(frames.length,2);assert.equal(encoders.length,1);
 encoders[0](new Blob(['campus'],{type:'image/jpeg'}));
 assert.deepEqual(changes,['gallery']);
 assert.match(gallery.view(),/Camera at 12:30/);
 gallery.click({dataset:{shot:'1'}});
 assert.match(gallery.view(),/TAR-UMT-Camera-1230.jpg/);
 gallery.click({dataset:{roll:''}});
 assert.match(gallery.view(),/data-shutter/);
});

test('witness photos are local, deduplicated and capped with no external image loads',t=>{
 const {state,gallery}=setup(t);
 const receive=photo=>state.emit('witnessPhoto',{photo,time:'01:23'});
 receive('https://example.com');receive(null);
 assert.doesNotMatch(gallery.view(),/data-shot=/);
 for(let i=0;i<19;i++)receive('data:image/jpeg;base64,'+i);
 receive('data:image/jpeg;base64,18');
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
 assert.deepEqual(frames,[[400,800]]);
 encoders.shift()(null);
 shoot();encoders.shift()(new Blob(['campus']));
 const url=gallery.view().match(/src="(blob:[^"]+)"/)[1];
 assert.equal(await (await fetch(url)).text(),'campus');
 shoot();gallery.dispose();encoders.shift()(new Blob(['late']));
 await assert.rejects(fetch(url));
});
