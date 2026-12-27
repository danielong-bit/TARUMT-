import {makeCampusStory} from '../campus-story.mjs';
import {destinations} from './navigate.mjs';
import {button} from './tools.mjs';

const focusTitle=p=>{const t=p?.querySelector?.('.oa-title strong');if(t){t.setAttribute('role','heading');t.setAttribute('aria-level','2');t.tabIndex=-1;t.focus({preventScroll:true});}};

export function moreMenuEntries({owner=false,protocol='',online=true,fullscreenEnabled=false,fullscreen=false}={}){
 const player=[['story','book','First Lunch · Campus story'],['bus','bus','Campus shuttle timetable'],['help','help','Controls and help'],...(fullscreenEnabled?[['full','full',fullscreen?'Exit fullscreen':'Fullscreen']]:[])];
 const campus=[['stats','stats','Campus statistics'],['fix','edit','Report map issue'],['my-reports','book','My local reports']];
 const login=!owner&&online!==false&&(protocol==='http:'||protocol==='https:');
 return {owner:owner?[['studio','edit','Owner dashboard']]:login?[['login','edit','Admin login']]:[],player,campus,ownerFirst:owner,offlineNote:!owner&&!login};
}
export function openPlayerMore(ctx,opts){
 const m=moreMenuEntries(opts),grp=(t,r)=>r.length?'<p class="oa-menu-heading">'+t+'</p>'+r.map(a=>button(...a)).join(''):'',own=grp('Owner',m.owner);
 const panel=ctx.panel('more','More options',(m.ownerFirst?own:'')+grp('Explore & play',m.player)+grp('Campus tools',m.campus)+(!m.ownerFirst?own:'')+(m.offlineNote?'<p class="oa-offline-note">Owner login requires the hosted campus site and an internet connection.</p>':''));
 for(const [id] of [...m.player,...m.campus,...m.owner]){const n=ctx.el(id);if(n&&typeof opts.actions[id]==='function')n.onclick=opts.actions[id];}
 focusTitle(panel);
}
export function storyOverviewInfo(status={}){
 const st=status.story??makeCampusStory().snapshot(),ph=['library','pending','lunch','complete'].includes(st.phase)?st.phase:'library';
 const meet=!!st.met,study=!!st.topics?.includes('study'),campus=!!st.topics?.includes('campus'),invited=ph!=='library',complete=ph==='complete';
 const goals=[['Meet Yuqing',meet],['Talk about studies',study],['Talk about campus',campus],['Arrange lunch',invited],['Complete First Lunch',complete]];
 const score=goals.filter(g=>g[1]).length,dt=[st.dateTopics?.includes('lunch'),st.dateTopics?.includes('future')].filter(Boolean).length;
 const meta={
  library:[study&&campus?'Ready to invite':meet?'Getting to know Yuqing':'First encounter',study&&campus?'Invite Yuqing to lunch.':meet?'Chat with Yuqing by the Main Library.':'Meet Yuqing by the Main Library.','Start at the Library’s east forecourt, then follow the approach to the reading student, Yuqing. Move close, face her and use E or the Talk button.','library','Library'],
  pending:['An invitation','Head to Yum Yum for your lunch appointment.','Leave the Library area so the next meeting can begin. Look for Yuqing at a table in the Yum Yum dining hall (Block L).','yum-yum','Yum Yum'],
  lunch:['Lunch together','Meet Yuqing at Yum Yum and enjoy your lunch conversation.',`Look for Yuqing at a table in the Yum Yum dining hall (Block L). Discuss lunch and next time before saying goodbye. You’ve covered ${dt} of 2 lunch topics.`,'yum-yum','Yum Yum'],
  complete:['First Lunch complete','You finished the First Lunch story.','Continue exploring at your own pace. You can reset story progress later in the walking menu if you want to replay it.']
 }[ph];
 const notes=[];
 if(st.enabled===false)notes.push('Story is off. To continue, enter walking mode, open Menu → Scene options and turn Campus story · First Lunch on.');
 if(status.living===false)notes.push('Living campus is off. Turn it on in Menu → Scene options to meet students.');
 if(status.era===1)notes.push('You last visited 2126. If resuming that walk, switch back to 2026 to meet students (T on desktop or the era control in walking mode).');
 return {stage:meta[0],objective:meta[1],hint:meta[2],arrival:meta[3],place:meta[4],goals,score,notes,complete,enabled:st.enabled!==false};
}
export function openStoryOverview(ctx,{status,places,onMap,onDirections,onBack,from='more'}){
 const info=storyOverviewInfo(status),loc=info.arrival&&places.find(p=>p.arrival===info.arrival),canRoute=loc&&destinations.includes(loc.arrival);
 const panel=ctx.panel('story','First Lunch',
  `<p class="oa-story-kicker">Optional campus story · 2026</p><div class="oa-story-card"><strong>${info.stage}</strong><p>${info.objective}</p><div class="oa-story-progress"><progress max="5" value="${info.score}" aria-label="Story milestones"></progress><span>${info.score} of 5</span></div></div><p>${info.hint}</p>`+
  info.notes.map(n=>`<p class="oa-story-note">${n}</p>`).join('')+(loc?button('story-map','map','Show '+info.place+' on map'):'')+(canRoute?button('story-route','path','Plan route to '+info.place):'')+
  (info.arrival&&!canRoute?'<p>Route unavailable in this build. Open the map and choose another entrance.</p>':'')+
  `<details class="oa-story-checklist"><summary>Story milestones</summary><ul>${info.goals.map(([l,d])=>`<li><span aria-hidden="true">${d?'✓':'○'}</span>${l}<small>${d?'Done':'Not yet'}</small></li>`).join('')}</ul></details><p>Fictional story · Story progress stays on this device. You can keep exploring without completing it.</p>`+
  button('story-back','arrow',from==='tour'?'Back to campus tours':'Back to More options'));
 if(loc)ctx.el('story-map').onclick=()=>onMap(loc);
 if(canRoute)ctx.el('story-route').onclick=()=>onDirections(loc.arrival);
 ctx.el('story-back').onclick=onBack;focusTitle(panel);return info;
}
