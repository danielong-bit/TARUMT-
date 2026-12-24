// A short fictional adult campus romance route. No backend, no real-student data.
// Only the explicitly designated original persona can enter this story.
export const STORY_ID='yuqing', STORY_AGE=21, STORY_KEY='tarumt.story.first-lunch.v1';
export const STORY_LIBRARY={x:-31.95,z:-81.13};
const validPhases=new Set(['library','pending','lunch','complete']);
const fresh=()=>({version:1,enabled:true,phase:'library',met:false,topics:[],dateTopics:[]});
const topicSet=new Set(['study','campus']),dateSet=new Set(['lunch','future']);
// Legacy language arguments remain accepted, but all displayed copy is English.
const pair=en=>({en,zh:en});
const texts={
 hello:pair('Hi! I’m Yuqing, a second-year finance student. I like this quiet spot before lectures.'),
 known:pair('Hey, you’re back! I kept thinking about our chat.'),
 study:pair('I study finance. It sounds serious, but I like the part where you figure out why people make decisions. What about you?'),
 campus:pair('My favourite thing is the little walk after class. The campus feels completely different when the sky turns gold.'),
 early:pair('That’s sweet. Let’s get to know each other a little first, okay?'),
 invite:pair('I’d like that! Meet me at Yum Yum later. I’ll save us a seat.'),
 pending:pair('I’ll see you at Yum Yum. Take your time getting there.'),
 lunchHello:pair('You made it! I saved you a spot. I was just watching the rain clouds drift past.'),
 lunch:pair('Sharing lunch makes a normal day feel unexpectedly nice. I’m glad we came.'),
 future:pair('Next time we can take the longer way past Rimba after class. I’d love that.'),
 finishEarly:pair('Let’s stay a little longer; I haven’t finished enjoying this moment.'),
 completed:pair('I had a really nice time today. Let’s do this again.'),
 other:pair('I’m enjoying getting to know you. Tell me a little about campus or what you study.'),
 bye:pair('See you around campus.')
};
const keep=(items,set)=>[...new Set(Array.isArray(items)?items.filter(n=>set.has(n)):[])];
function normalize(raw){
 if(!raw||raw.version!==1)return fresh();
 return {version:1,enabled:raw.enabled!==false,phase:validPhases.has(raw.phase)?raw.phase:'library',met:!!raw.met,topics:keep(raw.topics,topicSet),dateTopics:keep(raw.dateTopics,dateSet)};
}
const getLanguage=()=> 'en';
export function storyName(_language='en'){return 'Yuqing Lin';}
export function isStoryActor(actor){return actor?.storyId===STORY_ID;}
export function storyIntent(text,phase='library'){
 const s=String(text??'').normalize('NFKC').toLowerCase().trim();
 if(!s)return 'story:hello';
 if(/再见|拜拜|\bbye\b|see you/.test(s))return 'story:bye';
 if(phase==='lunch'||phase==='complete'){
  if(/下次|再一起|next time|again/.test(s))return 'story:finish';
  if(/以后|散步|rimba|future|walk/.test(s))return 'story:future';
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
 const stage=()=>state.phase==='complete'?pair('First date complete'):state.phase==='lunch'?pair('Lunch together'):state.phase==='pending'?pair('An invitation'):state.topics.length===2?pair('Getting close'):pair('First encounter');
 function start(actor){if(!state.enabled||!isStoryActor(actor))return false;if(!state.met){state.met=true;save();}return true;}
 function reply(actor,chosen){
  if(!state.enabled||!isStoryActor(actor))return;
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
   ['story:lunch',pair('Enjoy lunch together')],['story:future',pair('Talk about next time')],['story:finish',pair('Say see you again')]]:[
   ['story:study',pair('Ask about her studies')],['story:campus',pair('Talk about campus')],['story:invite',pair('Invite her to lunch')]];
  return {name:storyName(l),line:texts[key][l],options:options.map(([id,label])=>[id,label[l]]),caption:'21 · Finance · '+stage()[l],score:score()};
 }
 function objective(l='en'){l=getLanguage(l);return !state.enabled?'':state.phase==='complete'?pair('First lunch completed · Explore freely')[l]:state.phase==='pending'||state.phase==='lunch'?pair('Meet Yuqing at Yum Yum · G Map')[l]:pair('Meet Yuqing by the Main Library · G Map')[l];}
 return {snapshot,revision:()=>revision,score,stage,view,objective,start,reply,tick,
  setEnabled(v){if(state.enabled!==!!v){state.enabled=!!v;save();}},
  reset(){const enabled=state.enabled;state=fresh();state.enabled=enabled;save();}};
}
