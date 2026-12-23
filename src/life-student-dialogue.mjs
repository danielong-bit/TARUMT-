// On-device dialogue only. Lines describe the student's current activity, not a
// live bus timetable or unverified campus directions. No network or transcript log.
const pair=(en,zh)=>({en,zh});
const common={
 label:pair('Campus conversation','校园对话'),talk:pair('Talk to','和'),bye:pair('See you','再见'),
 activity:pair('What are you up to?','你在忙什么？'),place:pair('Ask about this place','问问这里'),input:pair('Or type a short question…','也可以打字问一句…'),
 send:pair('Send','发送'),guide:pair('G opens the campus map. Look for the place name there rather than guessing a turn.','按 G 可以打开校园地图。找地点名比较准，不用猜路口。'),
 thanks:pair('No worries. See you around!','不客气，校园里见！'),apology:pair('No worries, I’m okay.','没事，我没撞疼。'),byeLine:pair('See you around!','回头见！'),
 unknown:pair('Hmm, I’m not sure about that. Want to hear what I’m doing here?','这个我不太清楚。要不要聊聊我在这里做什么？')
};
const routines={
 eat:{
  place:pair('Yum Yum · Block L','Yum Yum · L 座'),
  greeting:pair('Hey! I’m halfway through lunch. Pull up a chair for a minute.','嗨！我饭吃到一半。来，坐一下。'),
  activity:pair('Lunch break. I keep telling myself to eat slowly, but the next spoonful is already in my hand.','在吃午饭。刚提醒自己慢慢吃，结果手上又舀了一口。'),
  question:pair('What’s good for lunch?','午饭吃什么好？'),
  follow:pair('I’d go for chicken rice today. I like picking a stall first, then finding a table where I can see my friends arrive.','今天我会选鸡饭。我喜欢先买好，再找个能看到朋友过来的位子。'),
  here:pair('This is the Yum Yum dining area in Block L. I’m staying at this table until I finish.','这里是 L 座的 Yum Yum 用餐区。我会在这桌慢慢吃完。')
 },
 wait:{
  place:pair('South court · bus bay','南侧候车区'),
  greeting:pair('Hey. Waiting for the bus too? I’m keeping an eye on the lane.','嗨，你也在等巴士吗？我在看它有没有进站。'),
  activity:pair('I’d rather wait here for a bit than miss the bus while looking at my phone.','我宁愿在这里多等一会儿，不想低头看手机时错过巴士。'),
  question:pair('Is the bus coming?','巴士来了吗？'),
  follow:pair('I don’t know the exact time. I watch the lane until it pulls into the bay.','我不确定几点到，通常是看它驶进站才知道。'),
  here:pair('These are the bus bays by the south court. I wait on the paving, off the lane.','这里是南侧的候车位。我站在人行道上等，不站在车道里。')
 },
 read:{
  place:pair('Main Library · approach','图书馆外'),
  greeting:pair('Hi! Let me keep my place on this page. What’s up?','嗨！等我把这页夹住。怎么啦？'),
  activity:pair('I’m rereading the same paragraph. Sometimes it makes more sense if I stop for a minute.','我在重读这一段。有时候停一下，再看就懂了。'),
  question:pair('Can you study out here?','在外面能专心吗？'),
  follow:pair('A few pages, yes. If I need to concentrate for longer, I’d rather go inside the library.','看几页还可以。真要坐下来温习，我还是会进图书馆。'),
  here:pair('We’re on the approach to the Main Library. I stopped outside to finish a page.','我们在去图书馆的路上。我停在外面看完这一页。')
 },
 talk:{
  place:pair('Block A/B · walkway','A/B 座步道'),
  greeting:pair('Hey, come join us. We were just catching up.','嗨，一起聊啊。我们刚好在这里碰到。'),
  activity:pair('We ran into each other between classes. One quick hello turned into a proper chat.','下课路上刚好碰到，原本只想打个招呼，一聊就停下来了。'),
  question:pair('What were you talking about?','刚才在聊什么？'),
  follow:pair('Where to eat after class. Funny how choosing lunch always takes longer than eating it.','在想下课去哪里吃。结果每次选午饭都比吃饭还久。'),
  here:pair('This is the walkway by Blocks A and B. We stepped to the side so people can pass.','这里是 A、B 座旁的步道。我们站旁边一点，让别人好走。')
 },
 walk:{
  place:pair('Campus · on the way','校园步道'),
  greeting:pair('Hey, how’s it going? I’ve got a moment.','嗨，怎么啦？我有空，可以聊一下。'),
  activity:pair('Just stretching my legs around campus. It feels good after sitting for so long.','刚坐太久了，出来走一走，活动一下。'),
  question:pair('Where to next?','接下来去哪里？'),
  follow:pair('I might stop for a bite at Yum Yum. No rush, though.','可能去 Yum Yum 吃点东西。还早，不赶。'),
  here:pair('We’re on a campus walking route. If you’re looking for a specific building, G brings up the map.','这是校内的步行路线。要找具体哪栋楼，可以按 G 看地图。')
 }
};
// Each activity-specific question opens one follow-up instead of looping a greeting.
const followUps={
 eat:[pair('Even if there’s a queue?','要排队也吃吗？'),pair('If I’m hungry enough! Otherwise I walk round once and choose another stall.','很想吃的话会排！不然就绕一圈，换一档。')],
 wait:[pair('How do you pass the time?','等的时候做什么？'),pair('People-watching. You can tell when someone’s spotted the bus: everybody starts checking their bags.','看看来来往往的人。有人看到巴士时，旁边的人也会开始翻包。')],
 read:[pair('Hard chapter?','这章很难吗？'),pair('Just one stubborn sentence. I mark it and come back after a few pages.','就有一句读不通。我先夹个记号，过几页再回来看。')],
 talk:[pair('Anyone decided yet?','有人选好了吗？'),pair('Not yet. First we all say “anything”, then suddenly everybody has an opinion.','还没。刚才个个都说“随便”，真的要选时，大家又都有想法。')],
 walk:[pair('Going there alone?','一个人去吗？'),pair('Maybe. It’s the kind of place where you sit down and spot someone you know two tables away.','可能吧。那种地方常常才刚坐下，就看到隔两桌有熟人。')]
};
const walkerFlavour={
 Mayu:[pair('Hey! Sorry, I almost walked right past you.','嗨！差点没看到你。'),pair('Taking a breather. I’ve been indoors most of the day.','出来透透气，今天大半天都待在室内。')],
 Mio:[pair('Oh, hi! I wasn’t expecting to see anyone I knew.','欸，嗨！没想到会在这里碰到人。'),pair('I’m walking a bit before deciding where to get lunch.','先走两步，再想午饭要去哪里吃。')]
};
const langOf=l=>l==='zh'?'zh':'en';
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
 case 'bus':p=r==='wait'?v.follow:pair('Try the south court bus bays. I don’t have an arrival time, though.','可以去南侧的巴士站位看看，不过我没有到站时间。');break;
 case 'food':p=r==='eat'?v.follow:pair('For lunch, Yum Yum is in Block L. It’s on the campus map under Yum Yum.','要吃午饭，可以找 L 座的 Yum Yum；校园地图上有标。');break;
 case 'library':p=r==='read'?v.here:pair('The Main Library is marked on the campus map. Press G to find it.','校园地图上有 Main Library，按 G 就能找。');break;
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
const bumpLines={eat:pair('Careful, my tray!','小心，我的餐盘！'),read:pair('Oops! Almost lost my page.','哎呀，差点找不到刚才那页。'),wait:pair('Oh! Go ahead.','喔！你先过。'),talk:pair('Ah, sorry. You go first.','啊，不好意思，你先过。'),walk:pair('Whoops, sorry!','哎呀，不好意思！')};
export function studentBumpLine(actor,l='en'){return bumpLines[roleOf(actor)][langOf(l)];}

export function installStudentDialogue({onStart=()=>{},onEnd=()=>{},onReply=()=>{},storyView=()=>null,storyTyped=()=>null,document:doc=globalThis.document,language}={}){
 const el=(tag,cls,par)=>{const n=doc.createElement(tag);if(cls)n.className='student-dialogue-'+cls;if(par)par.append(n);return n;};
 const btn=(cls,par,click)=>{const n=el('button',cls,par);n.type='button';n.addEventListener('click',click);return n;};
 const root=el('div','root',doc.body),prompt=btn('prompt',root,()=>open()),key=el('kbd','key',prompt),promptLabel=el('span',null,prompt);
 const note=el('div','bump',root);note.setAttribute('role','status');note.setAttribute('aria-live','polite');
 const panel=el('section','panel',root);panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.tabIndex=-1;
 const header=el('div','header',panel),title=el('div',null,header),eyebrow=el('small','eyebrow',title),name=el('h2','name',title),rapport=el('div','rapport',title);rapport.hidden=true;
 const langButton=btn('lang',header,()=>{l=l==='en'?'zh':'en';paint();}),exit=btn('exit',header,()=>close('dismiss'));exit.textContent='×';
 const line=el('p','line',panel);line.setAttribute('aria-live','polite');
 const choices=el('div','choices',panel),opts=[0,1,2].map(i=>btn('choice',choices,()=>{if(displayOptions[i])reply(displayOptions[i][0]);}));
 const form=el('form','form',panel),input=el('input','input',form);input.type='text';input.maxLength=160;input.autocomplete='off';
 const send=el('button','send',form);send.type='submit';
 let l=langOf(language||(/^zh\b/i.test(globalThis.navigator?.language||'')?'zh':'en')),near=null,active=null,intent='hello',allowed=true,timer,prev,disposed=false,displayOptions=[];
 const label=()=>{promptLabel.textContent=l==='zh'?'和 '+studentName(near)+' 聊天':'Talk to '+studentName(near);};
 function promptState(){prompt.hidden=!allowed||!near||!!active;if(!prompt.hidden)label();}
 function paint(){if(!active)return;
  const story=storyView(active,intent,l),speaker=story?.name||studentName(active);
  panel.setAttribute('aria-label',common.label[l]+': '+speaker);
  eyebrow.textContent=story?.caption||(l==='en'&&nearPlace(active)?nearPlace(active):routines[roleOf(active)].place[l]);name.textContent=speaker;
  rapport.hidden=!story;rapport.textContent=story?(l==='zh'?'熟悉度 ':'Rapport ')+story.score+'/5':'';
  langButton.textContent=l==='en'?'中文':'EN';langButton.setAttribute('aria-label',l==='en'?'用中文聊天':'Speak in English');
  exit.setAttribute('aria-label',common.bye[l]);line.textContent=story?.line||studentLine(active,intent,l);
  displayOptions=story?.options||studentOptions(active,l,intent);opts.forEach((button,i)=>{button.hidden=!displayOptions[i];if(displayOptions[i])button.textContent=displayOptions[i][1];});
  input.placeholder=common.input[l];input.setAttribute('aria-label',common.input[l]);send.textContent=common.send[l];
 }
 function open(actor=near){if(disposed||!allowed||!actor||active||onStart(actor)===false)return false;
  prev=doc.activeElement;active=actor;intent='hello';input.value='';note.hidden=true;panel.hidden=false;promptState();paint();opts[0].focus({preventScroll:true});return true;
 }
 function close(reason='dismiss'){if(!active)return false;const old=active;active=null;panel.hidden=true;input.value='';promptState();
  if(panel.contains(doc.activeElement)){doc.activeElement.blur?.();if(prev?.isConnected&&!prev.hidden&&prev!==doc.body)prev.focus?.({preventScroll:true});}
  onEnd(old,reason);return true;
 }
 function reply(chosen){if(!active)return false;intent=chosen;onReply(active,chosen);paint();return true;}
 function update(actor,{allowed:can=true}={}){if(disposed)return;const next=can?actor||null:null;
  const dirty=can!==allowed||near?.id!==next?.id||near?.model!==next?.model||!!near!==!!next;
  allowed=can;near=next;if(!allowed){if(active)close('unavailable');note.hidden=true;}if(dirty)promptState();
 }
 function bump(actor,text){if(disposed||!allowed||active)return false;const str=typeof actor==='string'?actor:studentName(actor)+': '+(text?.[l]||text||actor?.text?.[l]||actor?.text||studentBumpLine(actor,l));
  clearTimeout(timer);note.textContent=str;note.hidden=false;timer=setTimeout(()=>{note.hidden=true;},2300);return true;
 }
 form.addEventListener('submit',e=>{e.preventDefault();if(!input.value.trim())return;const chosen=storyTyped(active,input.value)||studentIntent(input.value);input.value='';reply(chosen);});
 panel.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.isComposing){e.preventDefault();e.stopPropagation();close('escape');}
  else if(e.key==='Tab'){const items=[langButton,exit,...opts,input,send],first=items[0],last=items.at(-1);
   if(e.shiftKey&&doc.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&doc.activeElement===last){e.preventDefault();first.focus();}}
 });
 key.textContent='E';prompt.hidden=panel.hidden=note.hidden=true;
 return {open,close,update,bump,reply,isOpen:()=>!!active,current:()=>active,dispose(){disposed=true;allowed=false;close('dispose');clearTimeout(timer);root.remove();}};
}
