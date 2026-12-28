// On-device dialogue only. Lines describe the student's current activity, not a
// live bus timetable or unverified campus directions. No network or transcript log.
// Legacy language arguments remain accepted, but all displayed copy is English.
const pair=en=>({en,zh:en});
const common={
 label:pair('Campus conversation'),talk:pair('Talk to'),bye:pair('See you'),
 activity:pair('What are you up to?'),place:pair('Ask about this place'),input:pair('Or type a short question…'),
 send:pair('Send'),guide:pair('G opens the campus map. Look for the place name there rather than guessing a turn.'),
 thanks:pair('No worries. See you around!'),apology:pair('No worries, I’m okay.'),byeLine:pair('See you around!'),
 unknown:pair('Hmm, I’m not sure about that. Want to hear what I’m doing here?')
};
const routines={
 eat:{
  place:pair('Yum Yum · Block L'),
  greeting:pair('Hey! I’m halfway through lunch. Pull up a chair for a minute.'),
  activity:pair('Lunch break. I keep telling myself to eat slowly, but the next spoonful is already in my hand.'),
  question:pair('What’s good for lunch?'),
  follow:pair('I’d go for chicken rice today. I like picking a stall first, then finding a table where I can see my friends arrive.'),
  here:pair('This is the Yum Yum dining area in Block L. I’m staying at this table until I finish.')
 },
 queue:{
  place:pair('Yum Yum · food queue'),
  greeting:pair('Hey! I’m just waiting for my food. There’s room to pass behind us.'),
  activity:pair('I’m watching the stall prepare the next order. I’ll find a table when mine is ready.'),
  question:pair('What are you ordering?'),
  follow:pair('Probably rice with something warm. If one stall is busy, I check the next one.'),
  here:pair('These are the food counters in Block L. The aisle beside the dining tables is for people walking through.')
 },
 wait:{
  place:pair('South court · bus bay'),
  greeting:pair('Hey. Waiting for the bus too? I’m keeping an eye on the lane.'),
  activity:pair('I’d rather wait here for a bit than miss the bus while looking at my phone.'),
  question:pair('Is the bus coming?'),
  follow:pair('I don’t know the exact time. I watch the lane until it pulls into the bay.'),
  here:pair('These are the bus bays by the south court. I wait on the paving, off the lane.')
 },
 read:{
  place:pair('Main Library · approach'),
  greeting:pair('Hi! Let me keep my place on this page. What’s up?'),
  activity:pair('I’m rereading the same paragraph. Sometimes it makes more sense if I stop for a minute.'),
  question:pair('Can you study out here?'),
  follow:pair('A few pages, yes. If I need to concentrate for longer, I’d rather go inside the library.'),
  here:pair('We’re on the approach to the Main Library. I stopped outside to finish a page.')
 },
 talk:{
  place:pair('Block A/B · walkway'),
  greeting:pair('Hey, come join us. We were just catching up.'),
  activity:pair('We ran into each other between classes. One quick hello turned into a proper chat.'),
  question:pair('What were you talking about?'),
  follow:pair('Where to eat after class. Funny how choosing lunch always takes longer than eating it.'),
  here:pair('This is the walkway by Blocks A and B. We stepped to the side so people can pass.')
 },
 walk:{
  place:pair('Campus · on the way'),
  greeting:pair('Hey, how’s it going? I’ve got a moment.'),
  activity:pair('Just stretching my legs around campus. It feels good after sitting for so long.'),
  question:pair('Where to next?'),
  follow:pair('I might stop for a bite at Yum Yum. No rush, though.'),
  here:pair('We’re on a campus walking route. If you’re looking for a specific building, G brings up the map.')
 }
};
// Each activity-specific question opens one follow-up instead of looping a greeting.
const followUps={
 queue:[pair('Where can I sit?'),pair('I look for an empty seat in the dining hall after collecting my meal.')],
 eat:[pair('Even if there’s a queue?'),pair('If I’m hungry enough! Otherwise I walk round once and choose another stall.')],
 wait:[pair('How do you pass the time?'),pair('People-watching. You can tell when someone’s spotted the bus: everybody starts checking their bags.')],
 read:[pair('Hard chapter?'),pair('Just one stubborn sentence. I mark it and come back after a few pages.')],
 talk:[pair('Anyone decided yet?'),pair('Not yet. First we all say “anything”, then suddenly everybody has an opinion.')],
 walk:[pair('Going there alone?'),pair('Maybe. It’s the kind of place where you sit down and spot someone you know two tables away.')]
};
const walkerFlavour={
 Mayu:[pair('Hey! Sorry, I almost walked right past you.'),pair('Taking a breather. I’ve been indoors most of the day.')],
 Mio:[pair('Oh, hi! I wasn’t expecting to see anyone I knew.'),pair('I’m walking a bit before deciding where to get lunch.')]
};
const langOf=()=> 'en';
const roleOf=a=>Object.hasOwn(routines,a?.role)?a.role:'walk';
export function studentName(a){return a?.storyId==='yuqing'?'Yuqing':['Yuri','Mayu','Mio'].includes(a?.model)?a.model:'Student';}
const nearPlace=a=>typeof a?.location==='string'?a.location.trim().slice(0,72):'';
export function studentLine(actor,intent='hello',language='en'){
 const l=langOf(language),r=roleOf(actor),v=routines[r],f=r==='walk'&&walkerFlavour[studentName(actor)];
 let p;
 switch(intent){
 case 'hello':p=f?.[0]||v.greeting;break;
 case 'activity':p=f?.[1]||v.activity;break;
 case 'place':p=v.here;break;
 case 'follow':p=v.follow;break;
 case 'again':p=followUps[r][1];break;
 case 'bus':p=r==='wait'?v.follow:pair('Try the south court bus bays. I don’t have an arrival time, though.');break;
 case 'food':p=r==='eat'||r==='queue'?v.follow:pair('For lunch, Yum Yum is in Block L. It’s on the campus map under Yum Yum.');break;
 case 'library':p=r==='read'?v.here:pair('The Main Library is marked on the campus map. Press G to find it.');break;
 case 'guide':case 'thanks':case 'apology':case 'unknown':p=common[intent];break;
 case 'bye':p=common.byeLine;break;
 default:p=common.unknown;
 }return p[l];
}
export function studentIntent(text){
 const s=String(text??'').slice(0,160).normalize('NFKC').toLowerCase().trim();
 if(/不好意思|抱歉|对不起|對不起|\b(?:sorry|maaf)\b/.test(s))return 'apology';
 if(/谢谢|謝謝|感谢|多谢|\b(?:thanks?|thank you|terima kasih)\b/.test(s))return 'thanks';
 if(/再见|再見|拜拜|\b(?:bye|goodbye|see you|jumpa lagi)\b/.test(s))return 'bye';
 if(/巴士|公车|公交|\b(?:bus|bas|shuttle)\b/.test(s))return 'bus';
 if(/图书馆|圖書館|\blibrary\b|\bperpustakaan\b/.test(s))return 'library';
 if(/吃|午饭|食堂|餐厅|\b(?:makan|lunch|food|eat|canteen|yum yum)\b/.test(s))return 'food';
 if(/去哪|去哪里|怎么走|地图|\b(?:map|direction|directions|lost|gate)\b/.test(s))return 'guide';
 if(/这里|這裡|这是什么地方|\b(?:this place|where are we|where is this)\b/.test(s))return 'place';
 if(/做什么|干嘛|忙什么|在干|上哪|\b(?:doing|up to|busy)\b/.test(s))return 'activity';
 if(/你好|您好|早安|嗨|哈喽|\b(?:hi|hello|hey|hai|apa khabar)\b/.test(s))return 'hello';
 return 'unknown';
}
export function studentOptions(actor,language='en',lastIntent='hello'){
 const l=langOf(language),r=roleOf(actor),v=routines[r],next=lastIntent==='follow';
 return [['activity',common.activity[l]],next?['again',followUps[r][0][l]]:['follow',v.question[l]],['place',common.place[l]]];
}
const bumpLines={queue:pair('Sorry! The aisle’s behind us.'),eat:pair('Careful, my tray!'),read:pair('Oops! Almost lost my page.'),wait:pair('Oh! Go ahead.'),talk:pair('Ah, sorry. You go first.'),walk:pair('Whoops, sorry!')};
export function studentBumpLine(actor,l='en'){return bumpLines[roleOf(actor)][langOf(l)];}

export function installStudentDialogue({onStart=()=>{},onEnd=()=>{},onReply=()=>{},storyView=()=>null,storyTyped=()=>null,document:doc=globalThis.document,language}={}){
 const el=(tag,cls,par)=>{const n=doc.createElement(tag);if(cls)n.className='student-dialogue-'+cls;if(par)par.append(n);return n;};
 const btn=(cls,par,click)=>{const n=el('button',cls,par);n.type='button';n.addEventListener('click',click);return n;};
 const root=el('div','root',doc.body),prompt=btn('prompt',root,()=>open()),key=el('kbd','key',prompt),promptLabel=el('span',null,prompt);
 const note=el('div','bump',root);note.setAttribute('role','status');note.setAttribute('aria-live','polite');
 const panel=el('section','panel',root);panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.tabIndex=-1;
 const header=el('div','header',panel),title=el('div',null,header),eyebrow=el('small','eyebrow',title),name=el('h2','name',title),rapport=el('div','rapport',title);rapport.hidden=true;rapport.setAttribute('aria-live','polite');
 const exit=btn('exit',header,()=>close('dismiss'));exit.textContent='×';
 const line=el('p','line',panel);line.setAttribute('aria-live','polite');
 const choices=el('div','choices',panel),opts=[0,1,2,3].map(i=>btn('choice',choices,()=>{if(displayOptions[i])reply(displayOptions[i][0]);}));
 const form=el('form','form',panel),input=el('input','input',form);input.type='text';input.maxLength=160;input.autocomplete='off';
 const send=el('button','send',form);send.type='submit';
 const l=langOf(language);
 let near=null,active=null,intent='hello',allowed=true,timer,prev,disposed=false,displayOptions=[];
 // IDs belong to this campus instance. Model names repeat, and route IDs
 // can differ across graphics profiles, so keep these friendships in memory.
 const friendships=new Map(),votes=new Map();
 let organiser=null,friend=null,credited=false,inStory=false;
 function remember(actor){
  credited=false;
  if(actor.storyId||!Number.isInteger(actor.id)||actor.id<0)return null;
  if(!friendships.has(actor.id))friendships.set(actor.id,{chats:0});
  return friendships.get(actor.id);
 }
 function lunchOption(){
  if(organiser===null)return ['poll','Help with a lunch poll'];
  if(votes.size===2)return ['results','See lunch results'];
  if(active.id===organiser||votes.has(active.id))return ['reminder','Who else should I ask?'];
  return ['vote','Ask for a lunch vote'];
 }
 function socialLine(){
  if(intent==='hello'){
   if(friend.chats>=3)return 'Hey, you! Got time for a proper catch-up?';
   if(friend.chats===2)return 'Hey, good to see you again. How’s your day going?';
   if(friend.chats===1)return 'Oh hey, I remember you! How’s it going?';
  }
  if(intent==='poll')return 'I’m picking lunch for our group. Ask two other students what they’d order at Yum Yum. You can see the results after the second vote.';
  if(intent==='reminder')return votes.size?'One more vote! Try someone you haven’t asked yet.':'Ask two other students around campus. Look for “Ask for a lunch vote” when you talk.';
  if(intent==='vote'||intent==='results'){
   const [a,b]=votes.values();
   if(!b)return 'I’d go for '+a+'. Ask one more student and we’ll have both votes.';
   const result=a===b?'Both votes went to '+a+'!':'One vote for '+a+' and one for '+b+'. Looks like a tie!';
   return (intent==='vote'?'My pick is '+b+'. ':'')+result;
  }
 }
 const label=()=>{promptLabel.textContent='Talk to '+studentName(near);};
 function promptState(){prompt.hidden=!allowed||!near||!!active;if(!prompt.hidden)label();}
 function paint(){if(!active)return;
  const story=storyView(active,intent,l),speaker=story?.name||studentName(active);
  inStory=!!story;
  panel.setAttribute('aria-label',common.label[l]+': '+speaker);
  eyebrow.textContent=story?.caption||(nearPlace(active)||routines[roleOf(active)].place[l]);name.textContent=speaker;
  rapport.hidden=!story&&!friend;
  rapport.textContent=story?'Rapport '+story.score+'/5':friend?
   ['First meeting','Familiar face','Acquaintance','Campus friend'][friend.chats]+
   (organiser===null?'':votes.size===2?' · Lunch poll complete':' · Lunch votes '+votes.size+'/2'):'';
  exit.setAttribute('aria-label',common.bye[l]);line.textContent=story?.line||(!story&&friend&&socialLine())||studentLine(active,intent,l);
  displayOptions=story?.options||studentOptions(active,l,intent);
  if(!story&&friend)displayOptions.push(lunchOption());
  opts.forEach((button,i)=>{button.hidden=!displayOptions[i];if(displayOptions[i])button.textContent=displayOptions[i][1];});
  // The invitation can shrink the option set. Keep keyboard focus on the
  // visible conversation rather than leaving it on a hidden third choice.
  if(opts.includes(doc.activeElement)&&doc.activeElement.hidden)(opts.find(b=>!b.hidden)||exit).focus({preventScroll:true});
  input.placeholder=common.input[l];input.setAttribute('aria-label',common.input[l]);send.textContent=common.send[l];
 }
 function open(actor=near){if(disposed||!allowed||!actor||active||onStart(actor)===false)return false;
  prev=doc.activeElement;active=actor;friend=remember(actor);intent='hello';input.value='';note.hidden=true;panel.hidden=false;promptState();paint();opts[0].focus({preventScroll:true});return true;
 }
 function close(reason='dismiss'){if(!active)return false;const old=active;active=null;panel.hidden=true;input.value='';promptState();
  if(panel.contains(doc.activeElement)){doc.activeElement.blur?.();if(prev?.isConnected&&!prev.hidden&&prev!==doc.body)prev.focus?.({preventScroll:true});}
  onEnd(old,reason);return true;
 }
 function reply(chosen){
  if(!active)return false;
  if(friend&&!inStory){
   if(['poll','vote','reminder','results'].includes(chosen)&&chosen!==lunchOption()[0])return false;
   if(chosen==='poll')organiser=active.id;
   if(chosen==='vote'){
    votes.set(active.id,['chicken rice','noodles','fried rice'][active.id%3]);
    if(votes.size===2)friendships.get(organiser).chats=3;
   }
   if(!credited&&!['hello','unknown','bye','reminder','results'].includes(chosen)){
    friend.chats=Math.min(3,friend.chats+1);credited=true;
   }
  }
  intent=chosen;onReply(active,chosen);paint();return true;
 }
 function update(actor,{allowed:can=true}={}){if(disposed)return;const next=can?actor||null:null;
  const dirty=can!==allowed||near?.id!==next?.id||near?.model!==next?.model||!!near!==!!next;
  allowed=can;near=next;if(!allowed){if(active)close('unavailable');note.hidden=true;}if(dirty)promptState();
 }
 function bump(actor,text){if(disposed||!allowed||active)return false;const str=typeof actor==='string'?actor:studentName(actor)+': '+(text?.[l]||text||actor?.text?.[l]||actor?.text||studentBumpLine(actor,l));
  clearTimeout(timer);note.textContent=str;note.hidden=false;timer=setTimeout(()=>{note.hidden=true;},2300);return true;
 }
 form.addEventListener('submit',e=>{e.preventDefault();if(!input.value.trim())return;const chosen=storyTyped(active,input.value)||studentIntent(input.value);input.value='';reply(chosen);});
 panel.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.isComposing){e.preventDefault();e.stopPropagation();close('escape');}
  else if(e.key==='Tab'){const items=[exit,...opts.filter(o=>!o.hidden),input,send],first=items[0],last=items.at(-1);
   if(e.shiftKey&&doc.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&doc.activeElement===last){e.preventDefault();first.focus();}}
 });
 key.textContent='E';prompt.hidden=panel.hidden=note.hidden=true;
 return {open,close,update,bump,reply,isOpen:()=>!!active,current:()=>active,dispose(){disposed=true;allowed=false;close('dispose');clearTimeout(timer);root.remove();}};
}
