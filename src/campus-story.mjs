// A short fictional adult campus romance route. No backend, no real-student data.
// Only the explicitly designated original persona can enter this story.
export const STORY_ID='yuqing', STORY_AGE=21, STORY_KEY='tarumt.story.first-lunch.v1';
export const STORY_LIBRARY={x:-31.95,z:-81.13};
const validPhases=new Set(['library','pending','lunch','complete']);
const fresh=()=>({version:1,enabled:true,phase:'library',met:false,topics:[],dateTopics:[]});
const topicSet=new Set(['study','campus']),dateSet=new Set(['lunch','future']);
const pair=(en,zh)=>({en,zh});
const texts={
 hello:pair('Hi! I’m Yuqing, a second-year finance student. I like this quiet spot before lectures.','你好，我叫林雨晴，21 岁，读金融二年级。上课前我喜欢在这里看一会儿书。'),
 known:pair('Hey, you’re back! I kept thinking about our chat.','你又来啦！刚才聊的东西我还在想。'),
 study:pair('I study finance. It sounds serious, but I like the part where you figure out why people make decisions. What about you?','我读金融。听起来很严肃，不过我最喜欢研究人为什么会做某个决定。你呢？'),
 campus:pair('My favourite thing is the little walk after class. The campus feels completely different when the sky turns gold.','我最喜欢下课后在校园散散步。黄昏的时候，连平常经过的路都不一样了。'),
 early:pair('That’s sweet. Let’s get to know each other a little first, okay?','谢谢你呀，先多聊一会儿、熟悉一点，好吗？'),
 invite:pair('I’d like that! Meet me at Yum Yum later. I’ll save us a seat.','好呀！待会儿 Yum Yum 见，我给我们留个位子。'),
 pending:pair('I’ll see you at Yum Yum. Take your time getting there.','那我们等下在 Yum Yum 见，不用赶。'),
 lunchHello:pair('You made it! I saved you a spot. I was just watching the rain clouds drift past.','你来啦！位置帮你留着了。我刚才在看外面的云慢慢飘过去。'),
 lunch:pair('Sharing lunch makes a normal day feel unexpectedly nice. I’m glad we came.','原本普通的一天，两个人一起吃饭反而变得很开心。很高兴你来了。'),
 future:pair('Next time we can take the longer way past Rimba after class. I’d love that.','下次下课，我们可以绕 Rimba 散散步。我挺喜欢那样的。'),
 finishEarly:pair('Let’s stay a little longer; I haven’t finished enjoying this moment.','再坐一下吧，这一刻我还想多享受一会儿。'),
 completed:pair('I had a really nice time today. Let’s do this again.','今天真的很开心。下次再一起出来，好不好？'),
 other:pair('I’m enjoying getting to know you. Tell me a little about campus or what you study.','我很开心能认识你。我们可以聊聊学校，也可以聊聊上课的事。'),
 bye:pair('See you around campus.','校园里见。')
};
const keep=(items,set)=>[...new Set(Array.isArray(items)?items.filter(n=>set.has(n)):[])];
function normalize(raw){
 if(!raw||raw.version!==1)return fresh();
 const topics=keep(raw.topics,topicSet),met=!!raw.met||topics.length>0;
 let phase=validPhases.has(raw.phase)?raw.phase:'library';
 if(phase!=='library'&&topics.length<2)phase='library';
 const dateTopics=phase==='lunch'||phase==='complete'?keep(raw.dateTopics,dateSet):[];
 if(phase==='complete'&&dateTopics.length<2)phase='lunch';
 return {version:1,enabled:raw.enabled!==false,phase,met,topics,dateTopics};
}
const getLanguage=l=>l==='zh'?'zh':'en';
export function storyName(l='en'){return l==='zh'?'林雨晴':'Yuqing Lin';}
export function isStoryActor(actor){return actor?.storyId===STORY_ID;}
export function storyIntent(text,phase='library'){
 const s=String(text??'').normalize('NFKC').toLowerCase().trim();
 if(!s)return 'story:hello';
 const atLunch=phase==='lunch'||phase==='complete';
 if(atLunch){
  // Planning a future outing is a distinct topic from a parting promise.
  if(/下次再一起|下次见|再见面|see you next time|let[’']?s .*again|do this again/.test(s))return 'story:finish';
  if(/聊聊.*(?:下次|下一次)|以后|散步|rimba|future|walk|what.*next time|talk.*next time|next time[?？]/.test(s))return 'story:future';
  if(/下次|再一起|next time|again/.test(s))return 'story:finish';
 }
 if(/再见|拜拜|\bbye\b|see you/.test(s))return 'story:bye';
 if(atLunch){
  if(/吃|饭|午餐|makan|food|lunch/.test(s))return 'story:lunch';
 }else{
  if(/约|一起.*吃|吃饭|午餐|yum yum|lunch|coffee|date/.test(s))return 'story:invite';
  if(/金融|读|书|课|学习|study|finance|book|class/.test(s))return 'story:study';
  if(/校园|学校|黄昏|散步|campus|sunset|school|walk/.test(s))return 'story:campus';
 }
 if(/你好|嗨|hello|hi\b|hey/.test(s))return 'story:hello';
 return 'story:other';
}
export function makeCampusStory(storage){
 if(storage===undefined){try{storage=globalThis.localStorage;}catch{}}
 let state;try{state=normalize(JSON.parse(storage?.getItem(STORY_KEY)||'null'));}catch{state=fresh();}
 let revision=0;
 const save=()=>{revision++;try{storage?.setItem(STORY_KEY,JSON.stringify(state));}catch{/* private browsing still works for this session */}};
 const snapshot=()=>({...state,topics:[...state.topics],dateTopics:[...state.dateTopics]});
 const score=()=>Math.min(5,Number(state.met)+state.topics.length+Number(state.phase!=='library')+Number(state.phase==='complete'));
 const stage=()=>state.phase==='complete'?pair('First date complete','初次约会完成'):state.phase==='lunch'?pair('Lunch together','一起午餐'):state.phase==='pending'?pair('An invitation','午餐约定'):state.topics.length===2?pair('Getting close','渐渐熟悉'):pair('First encounter','初识');
 function start(actor){if(!state.enabled||!isStoryActor(actor))return false;if(!state.met){state.met=true;save();}return true;}
 function reply(actor,chosen){
  if(!state.enabled||!state.met||!isStoryActor(actor))return;
  const intent=chosen.replace(/^story:/,'');
  if(state.phase==='library'&&topicSet.has(intent)&&!state.topics.includes(intent)){state.topics.push(intent);save();}
  if(state.phase==='library'&&intent==='invite'&&state.topics.length===2){state.phase='pending';save();}
  if(state.phase==='lunch'&&dateSet.has(intent)&&!state.dateTopics.includes(intent)){state.dateTopics.push(intent);save();}
  if(state.phase==='lunch'&&intent==='finish'&&state.dateTopics.length===2){state.phase='complete';save();}
 }
 function tick(p,allowed=true,talking=false){
  // The appointment is a later meeting, not an onscreen teleport. Change stations
  // only once the player is beyond the visible campus pool's largest range (48m).
  if(state.enabled&&state.phase==='pending'&&allowed&&!talking&&Math.hypot(p.x-STORY_LIBRARY.x,p.z-STORY_LIBRARY.z)>60){state.phase='lunch';save();}
 }
 function view(actor,chosen='hello',language='en'){
  if(!state.enabled||!isStoryActor(actor))return null;
  const l=getLanguage(language),intent=chosen.replace(/^story:/,'');let key=intent;
  const atLunch=state.phase==='lunch'||state.phase==='complete';
  if(intent==='hello')key=state.phase==='complete'?'completed':atLunch?'lunchHello':state.phase==='pending'?'pending':state.topics.length?'known':'hello';
  if(intent==='invite')key=state.phase==='library'?'early':state.phase==='pending'?'invite':atLunch?'lunchHello':'other';
  if(intent==='finish')key=state.phase==='complete'?'completed':'finishEarly';
  if(!(key in texts))key='other';
  const options=atLunch?[
   ['story:lunch',pair('Enjoy lunch together','一起吃午饭')],['story:future',pair('Talk about next time','聊聊下一次见面')],['story:finish',pair('Say see you again','约定下次见')]]:[
   ['story:study',pair('Ask about her studies','聊聊她的专业')],['story:campus',pair('Talk about campus','聊聊校园')],['story:invite',pair('Invite her to lunch','约她一起吃午饭')]];
  return {name:storyName(l),line:texts[key][l],options:options.map(([id,label])=>[id,label[l]]),caption:(l==='zh'?'21 岁 · 金融系 · ':'21 · Finance · ')+stage()[l],score:score()};
 }
 function objective(l='en'){l=getLanguage(l);return !state.enabled?'':state.phase==='complete'?pair('First lunch completed · Explore freely','首次午餐完成 · 自由探索')[l]:state.phase==='pending'||state.phase==='lunch'?pair('Meet Yuqing at Yum Yum · G Map','去 Yum Yum 见雨晴 · G 地图')[l]:pair('Meet Yuqing by the Main Library · G Map','去图书馆外认识雨晴 · G 地图')[l];}
 return {snapshot,revision:()=>revision,score,stage,view,objective,start,reply,tick,
  setEnabled(v){if(state.enabled!==!!v){state.enabled=!!v;save();}},
  reset(){const enabled=state.enabled;state=fresh();state.enabled=enabled;save();}};
}
