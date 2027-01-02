import test from 'node:test';
import assert from 'node:assert/strict';
import {confessions,incident,likes} from '../src/sandbox/confessions.mjs';

test('Confessions keeps Gate 1 escalation, distinct crowd posts and Kids Mode replies',()=>{
 assert.match(incident({count:1}).text,/selipar/);
 assert.match(incident({count:2}).text,/Part two/);
 assert.equal(incident({count:4}).replies.length,4);
 assert.match(incident({kind:'bumps'}).text,/sprint/);
 assert.match(incident({kind:'bin'}).replies[0],/DSA/);
 assert.doesNotMatch(incident({kind:'bin'},true).replies.join(' '),/DSA/);
});

test('a player like adds one without resetting the rising count',()=>{
 const item={since:10};
 assert.equal(likes(item,10),12);
 const n=likes(item,75010);
 assert.ok(n>12);
 assert.equal(likes({...item,liked:true},75010),n+1);
 assert.equal(likes({base:42,liked:true}),43);
});

test('delayed witness photos attach to the correct post after another mention arrives',()=>{
 const entry={count:1,time:'09:00'},feed=[entry];
 const imageSlot={},screen={querySelector:key=>key==='[data-post="1"] .cf-image'?imageSlot:null};
 const app=confessions(screen,feed,{});
 app.open();
 assert.match(screen.innerHTML,/tarumt_confessionhub/);
 assert.match(screen.innerHTML,/anonymous_student/);
 assert.match(screen.innerHTML,/For You/);
 assert.match(screen.innerHTML,/Mentioned You <span class="cf-badge">1/);
 assert.match(screen.innerHTML,/cf-comment cf-child/);
 const badge={textContent:''};
 const repost={dataset:{},closest:()=>({dataset:{post:'0'}}),hasAttribute:k=>k==='data-repost',
  setAttribute(){},querySelector:()=>badge};
 app.click(repost);
 assert.equal(entry.reposted,true);
 assert.equal(badge.textContent,'Reposted');
 app.click(repost);assert.equal(entry.reposted,false);
 assert.doesNotMatch(screen.innerHTML,/class="sb-photo"/);
 feed.unshift({kind:'bin',time:'09:01'});
 entry.photo='data:image/jpeg;base64,abc';
 app.attach(entry);
 assert.ok(imageSlot.innerHTML.includes(entry.photo));
});
