import test from 'node:test';
import assert from 'node:assert/strict';
import {studentLine,studentName,studentOptions,studentIntent,studentBumpLine,installStudentDialogue} from '../src/life-student-dialogue.mjs';

test('current task changes dialogue: a diner does not claim to be waiting in a bus bay',()=>{
 const eat={role:'eat',model:'Yuri'},wait={role:'wait',model:'Yuri'},read={role:'read',model:'Yuri'};
 assert.match(studentLine(eat,'place'),/Block L/);assert.match(studentLine(wait,'place'),/bus bays/);
 assert.match(studentLine(read,'place','zh'),/Main Library/);assert.match(studentLine(wait,'follow','zh'),/don’t know the exact time/);
 const roles=['eat','wait','read','talk','walk'];for(const l of ['en','zh']){
  assert.equal(new Set(roles.map(role=>studentLine({role},'activity',l))).size,5);
  assert.equal(new Set(roles.map(role=>studentBumpLine({role},l))).size,5);
  for(const role of roles){const a={role,model:'Mayu'},opts=studentOptions(a,l);
   assert.equal(opts.length,3);assert.equal(new Set(opts.map(o=>studentLine(a,o[0],l))).size,3);
   assert.deepEqual(opts,studentOptions(a,'en'));
   assert.equal(studentLine(a,'hello',l),studentLine(a,'hello','en'));
   assert.equal(studentBumpLine(a,l),studentBumpLine(a,'en'));
   assert.doesNotMatch(JSON.stringify(opts),/\p{Script=Han}/u);}
 }
 const follow=studentOptions(eat,'en','follow')[1];assert.equal(follow[0],'again');assert.match(follow[1],/queue/);assert.match(studentLine(eat,follow[0]),/another stall/);
 assert.notEqual(studentLine({role:'walk',model:'Mio'}),studentLine({role:'walk',model:'Mayu'}));
 assert.equal(studentName({model:'constructor'}),'Student');assert.doesNotThrow(()=>studentLine({role:'__proto__'}));
});

test('local typed messages match English, Chinese and common Malay phrases with a candid fallback',()=>{
 for(const [q,intent] of [['你好','hello'],['刚才不好意思','apology'],['Where can I get lunch?','food'],['Where do we catch the bus?','bus'],['图书馆在哪里？','library'],['where are we','place'],['Terima kasih','thanks'],['你在忙什么？','activity'],['jumpa lagi','bye'],['Tell me the future','unknown'],['business meeting','unknown']])assert.equal(studentIntent(q),intent,q);
 assert.match(studentLine({role:'wait'},'unknown','zh'),/not sure about that/);
 assert.match(studentLine({role:'wait'},'bus'),/don’t know the exact time/);
});

function fakeDocument(){
 const doc={createElement(tag){return {
  tag,ownerDocument:doc,children:[],handlers:{},attrs:{},isConnected:true,value:'',
  append(child){this.children.push(child);child.parent=this;},setAttribute(k,v){this.attrs[k]=v;},
  addEventListener(k,fn){this.handlers[k]=fn;},fire(type,extra={}){this.handlers[type]?.({key:'',preventDefault(){},stopPropagation(){},...extra});},
  contains(e){return !!e&&(e===this||this.children.some(c=>c.contains(e)));},focus(){doc.activeElement=this;},blur(){doc.activeElement=doc.body;},remove(){this.isConnected=false;},
 };}};
 doc.body=doc.createElement('body');doc.activeElement=doc.body;
 const find=(el,cls)=>el.className==='student-dialogue-'+cls?el:el.children.reduce((r,c)=>r||find(c,cls),null);
 doc.find=cls=>find(doc.body,cls);
 return doc;
}
test('interaction opens once, holds actor despite lost gaze, handles replies, escape and disabled modes',()=>{
 const document=fakeDocument(),events=[];
 const d=installStudentDialogue({document,language:'zh',onStart:a=>events.push('start:'+a.id),onReply:(a,i)=>events.push('reply:'+a.id+':'+i),onEnd:(a,r)=>events.push('end:'+a.id+':'+r)});
 const actor={id:0,role:'eat',model:'Yuri',location:'Yum Yum · lunch'};
 assert.equal(d.open(),false);d.update(actor);assert.equal(document.find('prompt').hidden,false);
 document.find('prompt').fire('click');assert.equal(d.isOpen(),true);assert.equal(d.current(),actor);
 assert.equal(document.find('prompt').hidden,true);assert.equal(d.open(actor),false);
 d.update(null);assert.equal(d.isOpen(),true);assert.equal(d.bump(actor),false);
 document.find('choice').fire('click');assert.match(document.find('line').textContent,/Lunch break/);
 // Old Chinese locale and multilingual typed input cannot switch the
 // English presentation. The dialog remains keyboard-operable without a
 // language button and wraps its actual first/last controls.
 assert.equal(document.find('lang'),null);assert.match(document.find('panel').attrs['aria-label'],/Campus conversation: Yuri/);
 assert.equal(document.find('input').placeholder,'Or type a short question…');
 document.find('exit').focus();document.find('panel').fire('keydown',{key:'Tab',shiftKey:true});assert.equal(document.activeElement,document.find('send'));
 document.find('panel').fire('keydown',{key:'Tab'});assert.equal(document.activeElement,document.find('exit'));
 document.find('input').value='谢 谢'.replace(' ','');document.find('form').fire('submit');assert.match(document.find('line').textContent,/No worries/);
 document.find('panel').fire('keydown',{key:'Escape'});assert.equal(d.isOpen(),false);
 assert.deepEqual(events,['start:0','reply:0:activity','reply:0:thanks','end:0:escape']);
 d.update(actor);assert.equal(d.bump(actor),true);assert.match(document.find('bump').textContent,/Yuri.*tray/);
 d.open();d.update(null,{allowed:false});assert.deepEqual(events.slice(-2),['start:0','end:0:unavailable']);
 assert.equal(d.open(actor),false);assert.equal(d.bump(actor),false);assert.equal(document.find('bump').hidden,true);d.dispose();
});
test('caller can reject a stale actor, no DOM input after disposal',()=>{
 const document=fakeDocument(),d=installStudentDialogue({document,onStart:()=>false});
 d.update({id:7,role:'walk',model:'Mio'});assert.equal(d.open(),false);assert.equal(d.isOpen(),false);
 d.dispose();assert.equal(d.open({id:8}),false);
});
test('phase switch that hides a selected option preserves keyboard focus',()=>{
 const document=fakeDocument();let updated=false;
 const d=installStudentDialogue({document,onReply(){updated=true;},storyView:()=>({name:'Yuqing',line:'A meeting',caption:'Finance',score:4,options:updated?[['story:hello','Confirm']]:[['story:study','Study'],['story:campus','Campus'],['story:invite','Invite']]})});
 const actor={id:12,storyId:'yuqing',model:'Yuri',role:'read'};d.update(actor);d.open(actor);
 const buttons=document.find('choices').children;buttons[2].focus();buttons[2].fire('click');
 assert.equal(buttons[2].hidden,true);assert.equal(document.activeElement,buttons[0]);assert.equal(document.find('rapport').attrs['aria-live'],'polite');d.dispose();
});

test('food queue actor speaks about ordering and uses a relevant local food reply',()=>{
 const actor={role:'queue',model:'Yuri',location:'Yum Yum · food queue'};
 assert.match(studentLine(actor,'hello'),/waiting for my food/);
 assert.match(studentLine(actor,'activity'),/prepare the next order/);
 assert.match(studentLine(actor,'place'),/Block L/);
 assert.match(studentLine(actor,'food'),/rice/);
 assert.equal(studentOptions(actor)[1][1],'What are you ordering?');
 assert.match(studentLine(actor,'again'),/empty seat/);
 assert.match(studentBumpLine(actor),/aisle/);
});

test('friendship grows once per actual conversation, with distinct memories for identical models',()=>{
 const document=fakeDocument(),d=installStudentDialogue({document}),a={id:0,role:'walk',model:'Mio'};
 d.open(a);d.close();d.open(a);assert.equal(document.find('rapport').textContent,'First meeting');
 d.reply('activity');d.reply('place');d.close();d.open(a);
 assert.match(document.find('line').textContent,/remember you/);
 d.reply('food');d.close();d.open({...a,id:1});
 assert.equal(document.find('rapport').textContent,'First meeting');
 d.close();d.open(a);assert.match(document.find('line').textContent,/good to see/);
 d.reply('activity');d.close();d.open(a);assert.equal(document.find('rapport').textContent,'Campus friend');
 d.dispose();
});

test('optional lunch poll requires two other distinct students and leaves story choices alone',()=>{
 const document=fakeDocument(),d=installStudentDialogue({document,storyView:a=>a.storyId?{name:'Yuqing',line:'Hello',score:2,options:[['story:hello','Hello']]}:null});
 const talk=id=>{d.close();d.open({id,role:'walk',model:'Yuri'});};
 const extra=document.find('choices').children[3];
 talk(0);extra.fire('click');assert.match(document.find('rapport').textContent,/0\/2/);
 assert.equal(d.reply('vote'),false);talk(1);extra.fire('click');assert.match(document.find('rapport').textContent,/1\/2/);
 talk(1);assert.equal(d.reply('vote'),false);d.close();d.open({id:5,storyId:'yuqing'});
 assert.equal(extra.hidden,true);assert.equal(document.find('rapport').textContent,'Rapport 2/5');
 talk(2);extra.fire('click');assert.match(document.find('line').textContent,/noodles.*fried rice/);
 talk(0);assert.equal(document.find('rapport').textContent,'Campus friend · Lunch poll complete');
 extra.fire('click');assert.match(document.find('line').textContent,/tie/);d.dispose();
});
