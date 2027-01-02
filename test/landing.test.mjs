import test from 'node:test';
import assert from 'node:assert/strict';
import {approachProgress,diveDuration} from '../src/overview/camera-pose.mjs';
import {gateStartup} from '../src/overview/gate-startup.mjs';
import {gateProgress} from '../src/loading/map-progress.mjs';
import {expectGate,preparingGate} from '../src/startup-idle.mjs';
import {wantsFrame} from '../src/frame-policy.mjs';
import {landingKeys} from '../src/overview/landing-keys.mjs';

test('interactive overview reaches 100% without a walking frame, then entry owns the renderer',async()=>{
 const renderer={},events=[],ratios=[];
 expectGate(renderer);
 const startup=gateStartup({enabled:true,background:true,renderer,
  loading:{progress(message,scene,n){assert.equal(scene,'map');ratios.push(n);}},
  boot:()=>events.push('boot'),request:()=>events.push('request')});
 const step=startup.start();
 for(const id of ['plan','gate','labels','landscape','terrain','buildings','arena','batches','entrance','camera','graphics'])step(id);
 startup.progress('walking',.3);
 await startup.prepare({then(){assert.fail('overview must not wait for walkReady');}});
 assert.equal(startup.drawing,false);
 assert.equal(preparingGate(renderer),false);
 assert.deepEqual(events,['boot','request']);
 assert.ok(ratios.at(-1)<1);
 step('frame');
 assert.equal(ratios.at(-1),1);
 assert.equal(startup.reveal(),false);
});

test('a ready gate retains the original timing and a late gate reserves the descent',()=>{
 const transition={start:100,duration:diveDuration};
 const at=(t,ready)=>approachProgress(transition,100+t*diveDuration,()=>ready);
 assert.equal(at(0,true),0);
 assert.equal(at(.5,true),.5);
 assert.equal(at(1,true),1);
 const mid=at(.7,false),late=at(1,false),slow=at(1.2,false);
 assert.ok(mid<late&&late<slow&&slow<.9);
 assert.equal(at(1.2,true),slow);
 assert.ok(at(1.3,true)>slow);
 assert.equal(at(1.6,true),1);
});

test('a stalled render loop never consumes the entire Gate 1 flight',()=>{
 const flight={start:0,lastDraw:0,duration:diveDuration};
 assert.equal(approachProgress(flight,16,()=>true),.01);
 const after=approachProgress(flight,2600,()=>true);
 assert.ok(after>.01&&after<.1);
 for(let now=2616;now<=4200;now+=16)approachProgress(flight,now,()=>true);
 assert.equal(approachProgress(flight,4216,()=>true),1);
});

function fixture(t){
 const target=new EventTarget(),replay=[];
 target.document=new EventTarget();
 const original=globalThis.KeyboardEvent;
 globalThis.KeyboardEvent=class extends Event{
  constructor(type,init){super(type);Object.assign(this,init);}
 };
 t.after(()=>{if(original)globalThis.KeyboardEvent=original;else delete globalThis.KeyboardEvent;});
 target.addEventListener('keydown',event=>{if(!event.physical)replay.push(event.code);});
 const keys=landingKeys(target);
 const send=(type,code,extra={})=>target.dispatchEvent(new KeyboardEvent(type,{physical:true,code,...extra}));
 keys.begin();
 return {keys,send,replay,flush:()=>wantsFrame({hidden:false,paused:false})};
}

test('only held movement reaches the ground, including releases during reveal',t=>{
 const {keys,send,replay,flush}=fixture(t);
 send('keydown','KeyW');send('keydown','ShiftLeft');
 send('keydown','KeyD');send('keydown','KeyM');
 send('keydown','KeyS',{ctrlKey:true});
 keys.reveal();send('keyup','KeyD');
 assert.equal(wantsFrame({hidden:true,paused:false}),false);
 assert.deepEqual(replay,[]);
 assert.equal(flush(),true);
 assert.deepEqual(replay,['KeyW','ShiftLeft']);
});

test('blur, cancellation and a superseding dive cannot leave movement stuck',t=>{
 const {keys,send,replay,flush}=fixture(t);
 send('keydown','KeyA');keys.reveal();keys.cancel();
 keys.begin();send('keydown','KeyD');keys.reveal();
 keys.begin();send('keydown','ArrowUp');send('blur');keys.reveal();
 flush();
 assert.deepEqual(replay,[]);
});

test('the opening map needs a retired Gate 1 frame and reports real preparation once',async()=>{
 const renderer={},events=[],ratios=[];
 const loading={progress(_,scene,n){assert.equal(scene,'map');if(n!=null)ratios.push(n);}};
 expectGate(renderer);
 const startup=gateStartup({enabled:true,renderer,loading,
  boot:()=>events.push('boot'),request:()=>events.push('build')});
 const step=startup.start();
 for(const task of ['plan','labels','landscape','terrain','buildings','arena','batches','gate','entrance','camera','graphics'])step(task);
 for(let i=1;i<=12;i++)startup.progress('',i/14);
 let done=false;
 const wait=startup.prepare(Promise.resolve({fit(){events.push('draw');}})).then(()=>{done=true;});
 await Promise.resolve();
 assert.deepEqual(events,['boot','build','draw']);
 assert.equal(preparingGate(renderer),true);
 assert.equal(startup.drawing,true);
 const graphics=gateProgress.get(renderer);
 graphics.layout(.6);graphics.layout(.3);graphics.layout(1);
 graphics.link(.5);graphics.link(1);graphics.textures();
 assert.equal(done,false);
 assert.equal(startup.reveal(),true);
 await wait;
 assert.equal(startup.drawing,false);
 assert.equal(startup.reveal(),false);
 assert.equal(preparingGate(renderer),false);
 assert.equal(gateProgress.has(renderer),false);
 assert.ok(ratios.at(-1)<1);
 step('frame');
 assert.deepEqual(ratios,Array.from({length:46},(_,i)=>(i+1)/46));
});

test('non-player and direct routes have no Gate 1 dependency',async()=>{
 const startup=gateStartup({enabled:false,renderer:{},loading:{progress(){}},
  boot:assert.fail,request:assert.fail});
 startup.start()('landscape');
 await startup.prepare(new Promise(()=>{}));
 assert.equal(startup.drawing,false);
 assert.equal(startup.reveal(),false);
});

test('a paused landing discards movement and a later frame never replays it',t=>{
 const {keys,send,replay,flush}=fixture(t);
 send('keydown','KeyW');
 keys.reveal();
 wantsFrame({paused:true,forced:true,hidden:false});
 flush();
 assert.deepEqual(replay,[]);
});

test('only the current dive can deliver movement, exactly once',t=>{
 const {keys,send,replay,flush}=fixture(t);
 send('keydown','KeyW');keys.reveal();keys.cancel();
 keys.begin();send('keydown','ArrowUp');keys.reveal();
 flush();flush();
 assert.deepEqual(replay,['ArrowUp']);
});
