// Read-only player discovery. Opening these map panels never changes the
// story, the selected era, the living-campus switch, or the player's position.
import {makeCampusStory} from '../campus-story.mjs';
import {JOURNAL_STOPS} from '../visit-journal.mjs';
import {destinations} from './navigate.mjs';
import {button} from './tools.mjs';

const heading=text=>'<p class="oa-menu-heading">'+text+'</p>';
function focusPanelTitle(panel){
 const title=panel?.querySelector?.('.oa-title strong');
 if(!title)return;
 title.setAttribute('role','heading');title.setAttribute('aria-level','2');title.tabIndex=-1;
 title.focus({preventScroll:true});
}

// Return keyboard focus only for these public exploration panels. Owner
// workspace/editor dismissal keeps its existing independent focus lifecycle.
export function restoreExplorerFocus(section,stage){
 if(!['search','place','nav'].includes(section)||!stage)return false;
 stage.focus({preventScroll:true});return true;
}

export function moreMenuEntries({owner=false,protocol='',online=true,fullscreenEnabled=false,fullscreen=false}={}){
 const player=[
  ['story','book','First Lunch · Campus story'],
  ['visits','target','Campus visit journal'],
  ['album','photo','Campus album'],
  ['bus','bus','Campus shuttle timetable'],
  ['help','help','Controls and help'],
  ...(fullscreenEnabled?[['full','full',fullscreen?'Exit fullscreen':'Fullscreen']]:[])
 ];
 const campus=[
  ['stats','stats','Campus statistics'],
  ['fix','edit','Report map issue'],
  ['my-reports','book','My local reports']
 ];
 // This is presentation only; the server's /admin authorization remains
 // unchanged. A downloaded file (or disconnected tab) cannot use that route.
 const login=!owner&&online!==false&&['http:','https:'].includes(protocol);
 return {owner:owner?[['studio','edit','Owner dashboard']]:login?[['login','edit','Admin login']]:[],player,campus,ownerFirst:owner,offlineNote:!owner&&!login};
}

export function openPlayerMore(ctx,{owner,protocol,online,fullscreenEnabled,fullscreen,actions}){
 const menu=moreMenuEntries({owner,protocol,online,fullscreenEnabled,fullscreen});
 const group=(title,rows)=>rows.length?heading(title)+rows.map(args=>button(...args)).join(''):'';
 const ownerGroup=group('Owner',menu.owner);
 const panel=ctx.panel('more','More options',(menu.ownerFirst?ownerGroup:'')+group('Explore & play',menu.player)+group('Campus tools',menu.campus)+(!menu.ownerFirst?ownerGroup:'')+
  (menu.offlineNote?'<p class="oa-offline-note">Owner login requires the hosted campus site and an internet connection.</p>':''));
 for(const [id] of [...menu.player,...menu.campus,...menu.owner]){
  const node=ctx.el(id);
  if(node&&typeof actions[id]==='function')node.onclick=actions[id];
 }
 focusPanelTitle(panel);
}

export function storyOverviewInfo(status={}){
 // The live game supplies a snapshot even if storage is blocked. Before the
 // walking world is ready, simply read (never modify) the saved story.
 const state=status.story??makeCampusStory().snapshot();
 const phase=['library','pending','lunch','complete'].includes(state.phase)?state.phase:'library';
 const meet=!!state.met,study=!!state.topics?.includes('study'),campus=!!state.topics?.includes('campus');
 const invited=phase!=='library',complete=phase==='complete';
 const score=[meet,study,campus,invited,complete].filter(Boolean).length;
 const goals=[
  ['Meet Yuqing',meet],
  ['Talk about studies',study],
  ['Talk about campus',campus],
  ['Arrange lunch',invited],
  ['Complete First Lunch',complete]
 ];
 let stage,objective,hint,arrival,place;
 if(phase==='library'){
  stage=study&&campus?'Ready to invite':meet?'Getting to know Yuqing':'First encounter';
  objective=study&&campus?'Invite Yuqing to lunch.':meet?'Chat with Yuqing by the Main Library.':'Meet Yuqing by the Main Library.';
  hint='Start at the Library’s east forecourt, then follow the approach to the reading student, Yuqing. Move close, face her and use E or the Talk button.';
  arrival='library';place='Library';
 }else if(phase==='pending'){
  stage='An invitation';objective='Head to Yum Yum for your lunch appointment.';
  hint='Leave the Library area so the next meeting can begin. Look for Yuqing at a table in the Yum Yum dining hall (Block L).';
  arrival='yum-yum';place='Yum Yum';
 }else if(phase==='lunch'){
  stage='Lunch together';objective='Meet Yuqing at Yum Yum and enjoy your lunch conversation.';
  hint='Look for Yuqing at a table in the Yum Yum dining hall (Block L). Discuss lunch and next time before saying goodbye. You’ve covered '+[state.dateTopics?.includes('lunch'),state.dateTopics?.includes('future')].filter(Boolean).length+' of 2 lunch topics.';
  arrival='yum-yum';place='Yum Yum';
 }else{
  stage='First Lunch complete';objective='You finished the First Lunch story.';
  hint='Continue exploring at your own pace. You can reset story progress later in the walking menu if you want to replay it.';
 }
 const notes=[];
 if(state.enabled===false)notes.push('Story is off. To continue, enter walking mode, open Menu → Scene options and turn Campus story · First Lunch on.');
 if(status.living===false)notes.push('Living campus is off. Turn it on in Menu → Scene options to meet students.');
 if(status.era===1)notes.push('You last visited 2126. If resuming that walk, switch back to 2026 to meet students (T on desktop or the era control in walking mode).');
 return {stage,objective,hint,arrival,place,goals,score,notes,complete,enabled:state.enabled!==false};
}

export function openStoryOverview(ctx,{status,places,onMap,onDirections,onBack,from='more'}){
 const info=storyOverviewInfo(status);
 const location=info.arrival&&places.find(p=>p.arrival===info.arrival);
 const canRoute=location&&destinations.includes(location.arrival);
 // All markup text is from the fixed story model above; no user input or
 // arbitrary saved labels are inserted into HTML.
 const panel=ctx.panel('story','First Lunch',
  '<p class="oa-story-kicker">Optional campus story · 2026</p>'+
  '<div class="oa-story-card"><strong>'+info.stage+'</strong><p>'+info.objective+'</p><div class="oa-story-progress"><progress max="5" value="'+info.score+'" aria-label="Story milestones"></progress><span>'+info.score+' of 5</span></div></div>'+
  '<p>'+info.hint+'</p>'+
  info.notes.map(note=>'<p class="oa-story-note">'+note+'</p>').join('')+
  (location?button('story-map','map','Show '+info.place+' on map'):'')+
  (canRoute?button('story-route','path','Plan route to '+info.place):'')+
  (info.arrival&&!canRoute?'<p>Route unavailable in this build. Open the map and choose another entrance.</p>':'')+
  '<details class="oa-story-checklist"><summary>Story milestones</summary><ul>'+info.goals.map(([label,done])=>'<li><span aria-hidden="true">'+(done?'✓':'○')+'</span>'+label+'<small>'+(done?'Done':'Not yet')+'</small></li>').join('')+'</ul></details>'+
  '<p>Fictional story · Story progress stays on this device. You can keep exploring without completing it.</p>'+
  button('story-back','arrow',from==='tour'?'Back to campus tours':'Back to More options'));
 if(location)ctx.el('story-map').onclick=()=>onMap(location);
 if(canRoute)ctx.el('story-route').onclick=()=>onDirections(location.arrival);
 ctx.el('story-back').onclick=onBack;
 focusPanelTitle(panel);
 return info;
}

// One optional journal inside the existing map sheet. Unlike the campus album
// it stores only visited arrival IDs, not images or a location log.
export function openVisitJournal(ctx,{journal,places,onDirections,onBack,from='more',confirmClear=()=>globalThis.confirm('Clear the visit journal on this device?')}){
 function render(){
  const state=journal.snapshot();
  const stops=JOURNAL_STOPS.filter(s=>(state.available===null||state.available.includes(s.key))&&places.some(p=>p.arrival===s.key)&&destinations.includes(s.key));
  const done=stops.filter(s=>state.visited.includes(s.key)).length;
  const next=stops.find(s=>!state.visited.includes(s.key));
  const panel=ctx.panel('visits','Campus visit journal',
   '<p class="oa-story-kicker">Optional exploration · Both eras</p>'+
   '<div class="oa-story-card"><strong>'+(stops.length===0?'No stops in this build':!next?'Campus tour complete':state.enabled?'Visit tracking on':done?'Visit tracking paused':'Explore at your own pace')+'</strong><p>'+
   (next?'Next suggestion: '+next.label+'.':stops.length?'All available stops visited. Keep exploring freely.':'Keep exploring the campus map.')+'</p>'+
   (stops.length?'<div class="oa-story-progress"><progress max="'+stops.length+'" value="'+done+'" aria-label="Campus visits"></progress><span>'+done+' of '+stops.length+'</span></div>':'')+'</div>'+
   '<p>Start tracking, then walk to each marked arrival or use the map to enter there. Either year counts once. No timer, no photo required.</p>'+
   (stops.length?button('visit-toggle',state.enabled?'close':'check',state.enabled?'Pause tracking':done?'Resume tracking':'Start tracking'):'')+
   (state.enabled&&next?button('visit-next','path','Plan route to '+next.label):'')+
   '<details class="oa-story-checklist" '+(!state.enabled?'open':'')+'><summary>Campus stops</summary><ul>'+stops.map(s=>'<li><span aria-hidden="true">'+(state.visited.includes(s.key)?'✓':'○')+'</span><div>'+s.label+'<small class="oa-visit-detail">'+s.detail+'</small></div><small>'+(state.visited.includes(s.key)?'Visited':'Not yet')+'</small></li>').join('')+'</ul></details>'+
   '<p>'+(state.persistent?'Visit IDs and tracking preference stay on this device.':'Local storage is unavailable. Visits are kept only for this session.')+' This does not change First Lunch, photos or walking controls.</p>'+
   (state.visited.length?button('visit-clear','undo','Clear visit history'):'')+
   button('visit-back','arrow',from==='tour'?'Back to campus tours':'Back to More options'));
  const toggle=ctx.el('visit-toggle');if(toggle)toggle.onclick=()=>{journal.setEnabled(!state.enabled);render();};
  const nextButton=ctx.el('visit-next');if(nextButton)nextButton.onclick=()=>onDirections(next.key);
  const clear=ctx.el('visit-clear');if(clear)clear.onclick=()=>{if(confirmClear()){journal.clear();render();}};
  ctx.el('visit-back').onclick=onBack;
  focusPanelTitle(panel);
  return {done,total:stops.length,next:next?.key,enabled:state.enabled};
 }
 return render();
}
