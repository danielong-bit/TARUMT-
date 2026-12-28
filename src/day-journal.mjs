import {activities} from './day-activities.mjs';
import {letter} from './time-letter.mjs';
import {campusDay} from './day-progress.mjs';

const bus={id:'bus',title:'Ride the campus shuttle',visit:'bus-bay-2',place:'Bus Stop 2'};
const tasks=[...activities,bus,{...letter,id:'letter'}];
function node(parent,tag,text,cls){
 const el=document.createElement(tag);
 if(cls)el.className=cls;
 if(text)el.textContent=text;
 parent.append(el);return el;
}
function button(parent,text,run,cls){
 const b=node(parent,'button',text,cls);
 b.type='button';b.onclick=run;return b;
}
export function dayJournal({player,era,atStop,life,visit,arrive,resume,shift,trigger}){
 const progress=campusDay(),dialog=node(document.body,'dialog'),toast=node(document.body,'div');
 dialog.id='day-journal';dialog.setAttribute('aria-labelledby','day-title');
 toast.id='day-alert';toast.hidden=true;toast.setAttribute('role','status');
 let timer;
 function alert(text){
  clearTimeout(timer);toast.textContent=text;toast.hidden=false;
  timer=setTimeout(()=>toast.hidden=true,4500);
 }
 function sync(){
  const {count}=progress.snapshot();
  trigger.querySelector('span').textContent='Campus day · '+count+'/4';
  trigger.setAttribute('aria-label','Campus day · '+count+' of 4 · I');
 }
 function leave(){
  dialog.close();resume();
 }
 function render(focusId){
  const s=progress.snapshot(),year=era();
  sync();
  dialog.replaceChildren();
  const sheet=node(dialog,'div','','day-sheet'),header=node(sheet,'header'),title=node(header,'div');
  node(title,'small','TAR UMT  /  '+(year?2126:2026));
  node(title,'h2',s.count===4?'A day to remember':'My campus day').id='day-title';
  button(header,'×',leave,'day-close').setAttribute('aria-label','Close campus day');
  const bar=node(sheet,'progress');bar.max=4;bar.value=s.count;bar.setAttribute('aria-label','Campus activities');
  const summary=node(sheet,'p',s.count+'/4 complete · '+(s.count===4?'Campus explorer badge earned!':'Visit a spot, then reopen Campus day to take part.'),'day-summary');
  summary.setAttribute('role','status');
  let selected;
  for(const task of tasks){
   const id=task.id,isLetter=id==='letter',isBus=id==='bus';
   const done=isLetter?s.read:id==='lunch'?s.lunch!==null:s[id];
   const near=isBus?atStop():task.near(player);
   const needFuture=isLetter&&s.message!==null;
   const wrongEra=Number(needFuture)!==year;
   const card=node(sheet,'section','', 'day-card'+(done?' is-done':near?' is-near':''));
   card.dataset.task=id;
   node(card,'small',task.place+(done?' · Complete':near?' · Here':''));
   const label=node(card,'h3',task.title);
   if(id===focusId){label.tabIndex=-1;selected=label;}
   const text=node(card,'p');text.setAttribute('aria-live','polite');
   const actions=node(card,'div','','day-actions');
   if(done){
    text.textContent=isLetter?letter.read(s.message):isBus?'You caught the shuttle from Bay 2.':id==='class'?'RM200 × 5% = RM10 in interest. Class dismissed!':task.result(s.lunch).text;
   }else if(wrongEra){
    text.textContent=needFuture?'Your envelope is waiting at The Rimba, a century from now.':'Return to 2026 for this activity.';
    button(actions,needFuture?'Switch to 2126':'Return to 2026',()=>{leave();shift();},'primary');
   }else if(isBus&&!life()){
    text.textContent='Enable Living campus in Scene options to run the shuttle.';
   }else if(!near){
    text.textContent=isBus?'Wait at the kerb and board the shuttle.':isLetter?(needFuture?'Find your envelope on the garden walk.':'Leave a keepsake for someone in 2126.'):id==='class'?'Solve a one-question finance quiz in DK 2.':'Choose a dish at the round tables in Block L.';
    button(actions,'Visit '+task.place.split(' · ')[0],()=>{
     const pose=visit(task.visit);
     if(!pose){text.textContent='This spot is unavailable right now. Try walking there from Places.';return;}
     dialog.close();arrive(pose);
     alert(isBus?'Wait at the kerb. Tap the boarding prompt or press U.':'Open … → Campus day or press I to continue.');
    },'primary');
   }else if(isBus){
    text.textContent='Close the journal and tap the bus prompt or press U. Stay aboard until the shuttle leaves the bay.';
    button(actions,'Back to the stop',leave,'primary');
   }else if(needFuture){
    text.textContent='You find the envelope with your '+letter.choices[s.message].toLowerCase()+'.';
    button(actions,'Open the envelope',()=>{progress.read(player,year);render(id);},'primary');
   }else{
    text.textContent=task.question;
    task.choices.forEach((choice,i)=>button(actions,choice,()=>{
     const result=progress.choose(id,i,player,year);
     if(result?.complete)render(id);
     else if(result)text.textContent=task.question+' '+result.text;
    }));
   }
  }
  const footer=node(sheet,'footer');
  node(footer,'span',s.sessionOnly?'Progress lasts for this session.':'Progress saves in this browser.');
  button(footer,'Reset day',()=>{
   if(confirm('Reset these four activities and the envelope? Your other stories will stay saved.')){
    progress.reset();render();dialog.querySelector('.day-close').focus();
   }
  });
  if(selected){selected.focus({preventScroll:true});selected.closest('section').scrollIntoView({block:'nearest'});}
 }
 dialog.addEventListener('keydown',event=>{
  event.stopPropagation();
  if(event.code==='KeyI'&&!event.repeat){event.preventDefault();leave();}
 });
 dialog.addEventListener('cancel',event=>{event.preventDefault();leave();});
 sync();
 return {
  open(){toast.hidden=true;render();dialog.showModal();dialog.scrollTop=0;},
  ride(start,p,boarding){

   if(progress.ride(start,p,boarding)){
    sync();alert(progress.snapshot().count===4?'Campus explorer · 4/4 complete!':'Shuttle ride complete · Request your exit with U.');
    return true;
   }
  },
  dispose(){clearTimeout(timer);dialog.remove();toast.remove();}
 };
}
