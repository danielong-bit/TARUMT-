import test from 'node:test';
import assert from 'node:assert/strict';
import {makeCampusStory,STORY_ID,STORY_AGE,STORY_LIBRARY,storyIntent} from '../src/campus-story.mjs';
const adult={id:42,storyId:STORY_ID,storyAge:STORY_AGE,model:'Yuri',role:'read'};
function disk(){const items=new Map();return {setItem:(k,v)=>items.set(k,v),getItem:k=>items.get(k)||null};}
test('only the designated adult persona gains relationship progress; repeated replies do not farm points',()=>{
 const st=makeCampusStory(disk());assert.equal(st.start({id:0,model:'Mayu'}),false);st.reply({model:'Mio'},'story:study');assert.equal(st.score(),0);
 assert(st.start(adult));assert.equal(st.score(),1);st.reply(adult,'story:invite');assert.equal(st.snapshot().phase,'library');
 assert.match(st.view(adult,'story:invite','zh').line,/get to know each other a little first/);
 st.reply(adult,'story:study');st.reply(adult,'story:study');assert.equal(st.score(),2);
 st.reply(adult,'story:campus');assert.equal(st.score(),3);st.reply(adult,'story:invite');assert.equal(st.snapshot().phase,'pending');
 assert.equal(st.score(),4);assert.equal(st.objective('zh'),'Meet Yuqing at Yum Yum · G Map');
});
test('a planned rendezvous switches only after leaving visible distance, then both date topics unlock a mutual promise',()=>{
 const store=disk(),st=makeCampusStory(store);st.start(adult);st.reply(adult,'story:study');st.reply(adult,'story:campus');st.reply(adult,'story:invite');
 st.tick({x:STORY_LIBRARY.x+61,z:STORY_LIBRARY.z},true,true);assert.equal(st.snapshot().phase,'pending');
 st.tick({x:STORY_LIBRARY.x+45,z:STORY_LIBRARY.z},true,false);assert.equal(st.snapshot().phase,'pending');
 st.tick({x:-50,z:1},false,false);assert.equal(st.snapshot().phase,'pending');
 st.tick({x:-50,z:1},true,false);assert.equal(st.snapshot().phase,'lunch');
 st.reply(adult,'story:finish');assert.equal(st.snapshot().phase,'lunch');
 st.reply(adult,'story:lunch');st.reply(adult,'story:future');st.reply(adult,'story:finish');assert.equal(st.snapshot().phase,'complete');assert.equal(st.score(),5);
 const same=makeCampusStory(store);assert.equal(same.snapshot().phase,'complete');assert.equal(same.score(),5);same.setEnabled(false);assert.equal(same.view(adult,'hello'),null);same.reset();assert.equal(same.score(),0);assert.equal(same.snapshot().enabled,false);
});
test('local story typed prompts and view describe adult fictional character',()=>{
 assert.equal(storyIntent('what are you studying?'),'story:study');assert.equal(storyIntent('我们一起吃饭吧'),'story:invite');assert.equal(storyIntent('下次再一起','lunch'),'story:finish');assert.equal(storyIntent('hi'),'story:hello');
 const st=makeCampusStory(disk());const v=st.view(adult,'hello','zh');assert.match(v.caption,/21 · Finance/);assert.equal(v.name,'Yuqing Lin');
 assert.deepEqual(v,st.view(adult,'hello','en'));
 assert.doesNotMatch(JSON.stringify(v),/\p{Script=Han}/u);
 assert.equal(st.view({model:'Mayu'},'hello','en'),null);
});
test('story options expose progress, keep rendezvous dialogue coherent and distinguish a future plan from farewell',()=>{
 const s=makeCampusStory(disk());s.start(adult);
 assert.match(s.view(adult).options[2][1],/chat first/);
 s.reply(adult,'story:study');assert.match(s.view(adult).options[0][1],/done/);
 s.reply(adult,'story:campus');assert.equal(s.view(adult).options[2][1],'Invite her to lunch');
 s.reply(adult,'story:invite');
 assert.deepEqual(s.view(adult).options.map(x=>x[0]),['story:hello','story:bye']);
 assert.match(s.view(adult,'study').line,/Yum Yum/);
 s.tick({x:STORY_LIBRARY.x+61,z:STORY_LIBRARY.z});
 assert.equal(storyIntent('let’s walk again next time','lunch'),'story:future');
 assert.equal(storyIntent('see you again','lunch'),'story:finish');
 assert.equal(storyIntent('see you','lunch'),'story:bye');
 assert.equal(storyIntent('sushi','library'),'story:other');
 s.reply(adult,'story:finish');assert.equal(s.snapshot().phase,'lunch');
 s.reply(adult,'story:lunch');s.reply(adult,'story:future');s.reply(adult,'story:finish');
 assert.equal(s.snapshot().phase,'complete');assert.doesNotThrow(()=>s.reply(adult,null));
});
