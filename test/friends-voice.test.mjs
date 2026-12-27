import test from 'node:test';
import assert from 'node:assert/strict';
import {roomVoice} from '../src/friends/voice.mjs';
import {inviteCode} from '../src/friends/room.mjs';
import {micActivity} from '../src/friends/mic-activity.mjs';

function client(t,getUserMedia,{secure=true}={}){
 const messages=[],notices=[],updates=[];
 for(const [key,value] of Object.entries({
  window:{isSecureContext:secure,RTCPeerConnection:class {}},
  navigator:{mediaDevices:{getUserMedia}}
 })){
  const old=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{configurable:true,value});
  t.after(()=>{if(old)Object.defineProperty(globalThis,key,old);else delete globalThis[key];});
 }
 const voice=roomVoice({id:'guest',send:m=>messages.push(m),changed:m=>updates.push(m),notice:m=>notices.push(m)});
 t.after(()=>voice.dispose());
 return {messages,notices,updates,voice};
}
function microphone(){
 const track={stops:0,stop(){this.stops++;}};
 const stream={getTracks:()=>[track],getAudioTracks:()=>[track]};
 return {track,stream};
}

test('local mic feedback ignores low noise, bridges syllables and clears when capture stops',t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const changes=[],meter=micActivity(on=>changes.push(on));
 const samples=level=>meter.sample(new Float32Array(600).fill(level));
 samples(0);samples(.004);samples(-.009);
 assert.deepEqual(changes,[]);
 samples(-.06);samples(.04);samples(0);
 t.mock.timers.tick(150);
 samples(.009);
 t.mock.timers.tick(150);
 assert.deepEqual(changes,[true]);
 t.mock.timers.tick(100);
 assert.deepEqual(changes,[true,false]);
 samples(.05);meter.stop();samples(.05);t.mock.timers.tick(300);
 assert.deepEqual(changes,[true,false,true,false]);
});

test('a direct call meters the original mic locally and emits no extra room updates',async t=>{
 t.mock.timers.enable({apis:['setInterval','setTimeout']});
 const {stream,track}=microphone();
 const {voice,messages}=client(t,async()=>stream);
 let level=0,disconnected=false,closed=false;
 window.AudioContext=class {
  state='running';
  createAnalyser(){return {getFloatTimeDomainData(data){data.fill(level);}};}
  createMediaStreamSource(source){
   assert.equal(source,stream);
   return {connect(){},disconnect(){disconnected=true;}};
  }
  async resume(){}
  async close(){closed=true;}
 };
 await voice.toggleMic();
 const count=messages.length;
 t.mock.timers.tick(50);assert.equal(voice.model().speaking,false);
 level=.04;t.mock.timers.tick(50);assert.equal(voice.model().speaking,true);
 level=0;t.mock.timers.tick(300);assert.equal(voice.model().speaking,false);
 assert.equal(voice.model().on,true);assert.equal(messages.length,count);
 level=.25;t.mock.timers.tick(50);track.onended();
 assert.ok(closed&&disconnected);
 assert.equal(voice.model().speaking,false);
 assert.equal(voice.model().on,false);
});

test('an invitation can fill the code field without joining',()=>{
 assert.equal(inviteCode('#room=taru2mt3'),'TARU2MT3');
 for(const invalid of ['#room=I1O0','room=ABCDEFGH99','#room=ABCD%3Cg%3EFG','#other=ABCDEFGH'])
  assert.equal(inviteCode(invalid),'');
});

test('joining and listening never request a microphone, mute stops capture',async t=>{
 const attempts=[],{track,stream}=microphone();
 const {messages,voice}=client(t,async opts=>{attempts.push(opts);return stream;});
 voice.sync([]);
 assert.equal(voice.model().listening,false);
 assert.deepEqual(messages,[]);
 voice.listen();
 assert.deepEqual(attempts,[]);
 await voice.toggleMic();
 assert.equal(attempts.length,1);
 assert.equal(attempts[0].video,false);
 assert.equal(voice.model().on,true);
 assert.equal(track.stops,0);
 await voice.toggleMic();
 assert.equal(track.stops,1);
 assert.deepEqual(messages.at(-1),{type:'mic',enabled:false,listening:true});
 voice.leave();
 assert.deepEqual(messages.at(-1),{type:'mic',enabled:false,listening:false});
});

test('late permission after cancel, leaving voice or disconnect never transmits',async t=>{
 for(const action of ['toggleMic','leave','dispose'])await t.test(action,async t=>{
  const {track,stream}=microphone();
  let approve;
  const {voice,messages}=client(t,()=>new Promise(resolve=>{approve=resolve;}));
  const waiting=voice.toggleMic();
  assert.equal(voice.model().pending,true);
  await voice[action]();
  approve(stream);await waiting;
  assert.equal(track.stops,1);
  assert.ok(!messages.some(msg=>msg.enabled));
  assert.equal(voice.model().on,false);
  assert.equal(voice.model().pending,false);
 });
});

test('permission denial keeps listen-only voice available',async t=>{
 const {voice,notices}=client(t,async()=>{throw new DOMException('Denied','NotAllowedError');});
 await voice.toggleMic();
 assert.equal(voice.model().listening,true);
 assert.equal(voice.model().on,false);
 assert.match(notices.at(-1),/access/i);
});

test('voice stays off on an insecure LAN origin',async t=>{
 let called=false;
 const {voice,notices,messages}=client(t,()=>{called=true;},{secure:false});
 await voice.toggleMic();
 assert.equal(voice.model().listening,false);
 assert.equal(called,false);
 assert.equal(messages.length,0);
 assert.match(notices.at(-1),/HTTPS/);
});

test('closing an active connection stops the mic and releases the track',async t=>{
 const {track,stream}=microphone();
 const {voice}=client(t,async()=>stream);
 await voice.toggleMic();voice.dispose();
 assert.equal(track.stops,1);
 assert.equal(track.onended,null);
 assert.equal(voice.model().listening,false);
 assert.equal(voice.model().on,false);
});

test('50 ms mono voice frames are bounded, suppress silence and preserve speech levels',async()=>{
 const {encodeFrame,decodeFrame,audioBytes,rate,samples}=await import('../src/friends/relay.mjs');
 const silent=new Float32Array(samples),output=new Float32Array(samples);
 assert.equal(samples/rate,.05);
 assert.equal(encodeFrame(silent),null);
 const input=Float32Array.from(silent,(_,i)=>2*i/(samples-1)-1);
 const frame=encodeFrame(input);
 assert.equal(frame.length,audioBytes);assert.equal(frame[0],0);
 decodeFrame(frame,output);
 assert.ok(output.every((sample,i)=>Math.abs(sample-input[i])<.025));
 frame.fill(0);decodeFrame(frame,output);assert.ok(output.every(s=>s===-1));
});
