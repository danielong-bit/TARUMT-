import test from 'node:test';
import assert from 'node:assert/strict';
import {arrivals,inbox,phoneTime,walkRatio,lockScreen,settings,wardrobe,shuttle} from '../src/sandbox/phoneSystem.mjs';
import {createSandbox} from '../src/sandbox/state.mjs';

test('phone clock uses Malaysia time only when following the real clock',()=>{
 assert.equal(phoneTime({machine:'auto'},Date.UTC(2025,1,1,17,23)),'01:23');
 assert.equal(phoneTime({machine:'lunch',hour:12.5},0),'12:30');
 const lock=lockScreen({machine:'night',hour:1+23/60});
 assert.equal(lock.match(/data-preset=/g).length,5);
 assert.match(lock,/data-os-clock>01:23/);
 assert.match(lock,/TAR UMT · Gate 1/);
 assert.match(lock,/data-preset="night" aria-pressed="true"/);
 assert.doesNotMatch(lock,/Time Machine|Unlock phone/);
});
test('T250 alerts and messages are bounded and safe to display',()=>{
 assert.deepEqual([0,60,105,125].map(s=>arrivals(s)[0].eta),['2 min','1 min','Due','8 min']);
 const s=createSandbox(),mail=inbox(s);
 s.scene.walking=true;
 for(let i=0;i<105;i++)mail.tick(1);
 const screen={querySelector:()=>null};
 const open=thread=>mail.click({dataset:{thread},closest:()=>screen});
 assert.match(mail.view(),/Yum Yum Auntie/);
 open('Shuttle');assert.match(mail.view(),/pulling in/);
 open('Jun');open('Mei');
 assert.equal(mail.unseen,0);
 for(let n=0;n<52;n++)s.emit('mobileMessage',{from:'Student',text:'<photo>'});
 open('Student');
 const page=mail.view();
 assert.equal(page.match(/class="im-line"/g).length,36);
 assert.doesNotMatch(page,/<photo>/);
 mail.dispose();
});
test('Kids Mode covers the crowd and security channels without muting normal text',()=>{
 const s=createSandbox(),lines=[];
 for(const name of ['subtitle','crowdLine'])s.on(name,e=>lines.push(e.text));
 s.scene.kids=true;
 s.emit('subtitle',{text:'Follow me to DSA!'});
 s.emit('crowdLine',{text:'Oi, blind ah?!'});
 s.emit('subtitle',{text:'Habis!'});
 assert.doesNotMatch(lines.join(' '),/DSA|blind/);
 assert.equal(lines[2],'Habis!');
 assert.match(settings(s.scene),/data-pref="kids" aria-checked="true"/);
});
test('quality preferences alter walk pixels and still allow adaptive fallback',()=>{
 const ratio=(mode,scale=1)=>walkRatio(mode,.95*scale,390,844,3,scale,false);
 assert.equal(ratio('auto'),.95);
 assert.ok(ratio('low')<ratio('auto'));
 assert.ok(ratio('high')>ratio('auto'));
 assert.ok(ratio('high',.71)<ratio('high'));
});
test('Auntie and student quick replies remain in their own local conversations',()=>{
 const s=createSandbox(),mail=inbox(s),screen={querySelector:()=>null};
 const click=dataset=>mail.click({dataset,closest:()=>screen});
 s.emit('mobileMessage',{from:'You',text:'Jangan tumpah'});
 click({quick:'0'});
 assert.match(mail.view(),/im-out/);
 assert.match(mail.view(),/Welcome, come again/);
 click({inbox:''});assert.match(mail.view(),/Campus Shuttle/);
 click({thread:'Jun'});click({quick:'2'});
 assert.match(mail.view(),/Where got!/);
 assert.doesNotMatch(mail.view(),/Jangan tumpah<time/);
 mail.reset();assert.doesNotMatch(mail.view(),/Got lah, check/);
 mail.dispose();
});
test('Sound is the inverse of mute and the three quality levels share one choice',()=>{
 for(const muted of [true,false])for(const quality of ['auto','low','high']){
  const ui=settings({quality,muted,kids:true,reduceMotion:false});
  assert.equal(ui.match(/role="switch"/g).length,4);
  assert.match(ui,new RegExp('data-pref="muted" aria-checked="'+!muted+'"'));
  assert.match(ui,/data-pref="reduceMotion" aria-checked="false"/);
  assert.equal(ui.match(/aria-pressed="true"/g).length,1);
  assert.ok(ui.includes('data-quality="'+quality+'" aria-pressed="true"'));
 }
});
test('Wardrobe marks only the current outfit and offers the other one',()=>{
 for(const current of ['violator','compliant']){
  const ui=wardrobe(current,'shorts.webp','pants.webp');
  assert.equal(ui.match(/Wear Now/g).length,1);
  assert.ok(ui.includes('data-wear="'+current+'" aria-pressed="true" disabled'));
  assert.match(ui,/Guard Risk.*shorts.webp/);
  assert.match(ui,/Gate 1 Safe.*pants.webp/);
 }
});
test('Shuttle renders every live arrival under its existing update key',()=>{
 for(const elapsed of [0,105,315,478]){
  const rows=arrivals(elapsed),ui=shuttle(rows);
  for(const {line,eta,to} of rows){
   assert.ok(ui.includes('data-eta="'+line+'" aria-live="polite">'+eta));
   assert.ok(ui.includes(to));
  }
  assert.match(ui,/Block H/);
  assert.match(ui,/Campus Loop A/);
 }
});

test('Festival follows saved preferences and shuttle warnings remain text',()=>{
 const ui=settings({festival:true});
 assert.match(ui,/data-pref="festival" aria-checked="true"/);
 assert.match(shuttle(arrivals(8),'After hours <check>'),/After hours &lt;check>/);
 const s=createSandbox(),mail=inbox(s);
 s.emit('mobileMessage',{from:'Unknown',text:'Who turned the lights off?'});
 mail.reset();
 assert.match(mail.view(),/turned the lights off/);
 mail.dispose();
});
