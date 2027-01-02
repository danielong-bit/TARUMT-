import {makeCampusStory} from '../campus-story.mjs';
import {flightMenu} from '../flight-menu.mjs';
import {control} from './icons.mjs';
import {destinations} from './navigate.mjs';
import {button} from './tools.mjs';

const focusTitle=p=>{const t=p?.querySelector?.('.oa-title strong');if(t){t.setAttribute('role','heading');t.setAttribute('aria-level','2');t.tabIndex=-1;t.focus({preventScroll:true});}};

export function moreMenuEntries({owner=false,protocol='',online=true,fullscreenEnabled=false,fullscreen=false,resume=false,reduced=false}={}){
 const player=[['story','book','First Lunch story'],['bus','bus','Shuttle times and boarding'],['builders','friends','Campus Builders'],['fix','spark','Help Map Campus']];
 const controls=[['help','help','How to play'],['directions','path','Get walking directions']];
 const walking=[...(resume?[['go-gate-1','walk','Walk from Gate 1']]:[]),['go-arena-roof','sport','Walk from Sky Field'],['go-classic','layers','Walking menu · 2026 / 2126']];
 const display=fullscreenEnabled?[['full','full',fullscreen?'Exit fullscreen':'Fullscreen']]:[];
 display.unshift(['motion','camera','Reduce Motion · '+(reduced?'On':'Off')]);
 const campus=[['stats','stats','Campus statistics'],['my-reports','book','My saved reports']];
 const login=!owner&&online!==false&&(protocol==='http:'||protocol==='https:');
 return {owner:owner?[['studio','edit','Owner dashboard']]:login?[['login','','Admin login']]:[],controls,player,walking,display,campus,ownerFirst:owner,offlineNote:!owner&&!login};
}
export function openPlayerMore(ctx,opts){
 const m=moreMenuEntries(opts),actions=opts.actions;
 const rows=list=>list.filter(([id])=>typeof actions[id]==='function').map(a=>button(...a)).join('');
 const group=(title,list)=>{
  const content=rows(list);
  return content?'<details class="oa-submenu"><summary>'+title+'</summary>'+content+'</details>':'';
 };
 const panel=ctx.panel('more','Campus menu',
  (m.ownerFirst?rows(m.owner):'')+rows(m.controls)+rows(m.player)+rows(m.display)+
  group('More ways to walk',m.walking)+group('Map info and reports',m.campus)+
  (!m.ownerFirst?rows(m.owner):'')+
  (m.offlineNote?'<p class="oa-offline-note">Owner login requires the hosted campus site.</p>':''));
 for(const [id] of [...m.controls,...m.player,...m.walking,...m.display,...m.campus,...m.owner]){
  const n=ctx.el(id);if(n)n.onclick=actions[id];
 }
 focusTitle(panel);
}
export function openCampusTours(ctx){
 const flights=guided=>flightMenu.filter(f=>f.guided===guided).map(({action,icon,label})=>{
  const [name,time]=label.split(' · ');
  return control('go-'+action,icon,label,name+(time?'<span class="oa-duration">'+time+'</span>':''));
 }).join('');
 const panel=ctx.panel('tour','Campus tours',
  '<p class="oa-menu-heading">Guided flights</p>'+flights(true)+
  '<p class="oa-menu-heading">Fly it yourself</p>'+flights(false));
 for(const {action} of flightMenu)ctx.el('go-'+action).onclick=()=>ctx.start(action);
 focusTitle(panel);
}
export function openOverviewHelp(ctx,back){
 const panel=ctx.panel('help','How to play',
  '<p class="oa-menu-heading">3D overview</p>'+
  '<p>Drag to pan. Right-drag to rotate. Scroll or pinch to zoom. Press <kbd>X</kbd> to see the whole campus.</p>'+
  '<p>Choose a place to walk from there, or select <b>Walk from Gate 1</b>. For a flyover, choose <b>Tours</b>.</p>'+
  '<p class="oa-menu-heading">While walking</p>'+
  '<p>Move with <kbd>WASD</kbd> or the joystick. Drag to look around.</p>'+
  '<dl class="oa-keys">'+[['M','Map'],['N','Route arrow'],['B','3D overview'],['X','Full campus view'],['U','Shuttle action'],['L','Lighting'],['0','Mute or unmute']].map(([key,label])=>'<dt><kbd>'+key+'</kbd></dt><dd>'+label+'</dd>').join('')+'</dl>'+
  button('help-back','arrow','Back to menu'));
 ctx.el('help-back').onclick=back;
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
  button('story-back','arrow',from==='tour'?'Back to campus tours':'Back to menu'));
 if(loc)ctx.el('story-map').onclick=()=>onMap(loc);
 if(canRoute)ctx.el('story-route').onclick=()=>onDirections(loc.arrival);
 ctx.el('story-back').onclick=onBack;focusTitle(panel);return info;
}
