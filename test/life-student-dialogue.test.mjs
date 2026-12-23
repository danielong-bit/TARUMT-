import test from 'node:test';
import assert from 'node:assert/strict';
import {studentLine,studentName,studentOptions,studentIntent,studentBumpLine,installStudentDialogue} from '../src/life-student-dialogue.mjs';

test('current task changes dialogue: a diner does not claim to be waiting in a bus bay',()=>{
 const eat={role:'eat',model:'Yuri'},wait={role:'wait',model:'Yuri'},read={role:'read',model:'Yuri'};
 assert.match(studentLine(eat,'place'),/Block L/);assert.match(studentLine(wait,'place'),/bus bays/);
 assert.match(studentLine(read,'place','zh'),/图书馆/);assert.match(studentLine(wait,'follow','zh'),/不确定/);
 const roles=['eat','wait','read','talk','walk'];for(const l of ['en','zh']){
  assert.equal(new Set(roles.map(role=>studentLine({role},'activity',l))).size,5);
  assert.equal(new Set(roles.map(role=>studentBumpLine({role},l))).size,5);
  for(const role of roles){const a={role,model:'Mayu'},opts=studentOptions(a,l);
   assert.equal(opts.length,3);assert.equal(new Set(opts.map(o=>studentLine(a,o[0],l))).size,3);}
 }
 const follow=studentOptions(eat,'en','follow')[1];assert.equal(follow[0],'again');assert.match(follow[1],/queue/);assert.match(studentLine(eat,follow[0]),/another stall/);
 assert.notEqual(studentLine({role:'walk',model:'Mio'}),studentLine({role:'walk',model:'Mayu'}));
 assert.equal(studentName({model:'constructor'}),'Student');assert.doesNotThrow(()=>studentLine({role:'__proto__'}));
});

test('local typed messages match English, Chinese and common Malay phrases with a candid fallback',()=>{
 for(const [q,intent] of [['你好','hello'],['刚才不好意思','apology'],['Where can I get lunch?','food'],['Where do we catch the bus?','bus'],['图书馆在哪里？','library'],['where are we','place'],['Terima kasih','thanks'],['你在忙什么？','activity'],['jumpa lagi','bye'],['Tell me the future','unknown'],['business meeting','unknown']])assert.equal(studentIntent(q),intent,q);
 assert.match(studentLine({role:'wait'},'unknown','zh'),/不太清楚/);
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
 const d=installStudentDialogue({document,language:'en',onStart:a=>events.push('start:'+a.id),onReply:(a,i)=>events.push('reply:'+a.id+':'+i),onEnd:(a,r)=>events.push('end:'+a.id+':'+r)});
 const actor={id:0,role:'eat',model:'Yuri',location:'Yum Yum · lunch'};
 assert.equal(d.open(),false);d.update(actor);assert.equal(document.find('prompt').hidden,false);
 document.find('prompt').fire('click');assert.equal(d.isOpen(),true);assert.equal(d.current(),actor);
 assert.equal(document.find('prompt').hidden,true);assert.equal(d.open(actor),false);
 d.update(null);assert.equal(d.isOpen(),true);assert.equal(d.bump(actor),false);
 document.find('choice').fire('click');assert.match(document.find('line').textContent,/Lunch break/);
 document.find('lang').fire('click');assert.match(document.find('line').textContent,/午饭/);
 document.find('input').value='谢 谢'.replace(' ','');document.find('form').fire('submit');assert.match(document.find('line').textContent,/不客气/);
 document.find('panel').fire('keydown',{key:'Escape'});assert.equal(d.isOpen(),false);
 assert.deepEqual(events,['start:0','reply:0:activity','reply:0:thanks','end:0:escape']);
 d.update(actor);assert.equal(d.bump(actor),true);assert.match(document.find('bump').textContent,/Yuri.*餐盘/);
 d.open();d.update(null,{allowed:false});assert.deepEqual(events.slice(-2),['start:0','end:0:unavailable']);
 assert.equal(d.open(actor),false);assert.equal(d.bump(actor),false);assert.equal(document.find('bump').hidden,true);d.dispose();
});
test('caller can reject a stale actor, no DOM input after disposal',()=>{
 const document=fakeDocument(),d=installStudentDialogue({document,onStart:()=>false});
 d.update({id:7,role:'walk',model:'Mio'});assert.equal(d.open(),false);assert.equal(d.isOpen(),false);
 d.dispose();assert.equal(d.open({id:8}),false);
});
