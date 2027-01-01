import {openContribution} from '../contribute/dialog.mjs';
import {selectOptions} from './tools.mjs';
import {BUS_SCHEDULE_OPTIONS,BUS_SOURCE,BUS_SERVICE_SOURCE,BUS_ROUTE_SOURCE,
 resolveBusSchedule,routesForSchedule,routeLabel,routeDescription,scheduledDepartures,nextScheduledDeparture} from './bus-schedule.mjs';

const duration=seconds=>{
 const d=Math.floor(seconds/86400),h=Math.floor(seconds%86400/3600),m=Math.floor(seconds%3600/60),s=seconds%60;
 return (d?d+'d ':'')+[h,m,s].map(n=>String(n).padStart(2,'0')).join(':');
};
const routeMeaning=row=>[
 row.qualifier,
 row.variant==='secondary'?'Alt loop':row.variant==='late'?'Late route':'',
 row.duplicate?'Duplicate':row.conflict?'Conflict (excluded)':''
].filter(Boolean).join(' · ');

export function routeGroups(resolved,direction){
 const published=routesForSchedule(resolved.id);
 if(resolved.status==='no-service')return {confirmed:published,unknown:[]};
 const confirmed=published.filter(r=>scheduledDepartures(resolved.id,r,direction).some(row=>!row.conflict));
 const unknown=[...new Set([...published,...routesForSchedule('')])].filter(r=>!confirmed.includes(r));
 return {confirmed,unknown};
}

// Offline shuttle timetable reference inside the overview dock panel.
export function busSchedulePanel(ctx,target){
 const box=ctx.panel('bus','Campus shuttle timetable',
  '<div class="oa-bus-controls">'+
  '<label>Timetable<select data-bus="schedule" aria-label="Published timetable"></select></label>'+
  '<label>Route<select data-bus="route" aria-label="Shuttle route"></select></label>'+
  '<label>Direction<select data-bus="direction" aria-label="Travel direction"></select></label></div>'+
  '<div class="oa-distance oa-bus-next"><div class="oa-bus-head"><small data-bus="heading">Next departure</small><small data-bus="clock"></small></div>'+
  '<strong data-bus="next"></strong><p data-bus="countdown"></p><small class="oa-bus-meta">Scheduled · Not live ETA</small></div>'+
  (ctx.start?'<div class="oa-shuttle-game">'+
   (ctx.canRide?.()===false?'<p>Enable Living campus to ride the shuttle.</p>':
    '<button type="button" data-bus="ride">Start at Bus Stop 2 <span aria-hidden="true">→</span></button>')+'</div>':'')+
  '<button type="button" class="tip-route" data-bus="update"></button>'+
  '<details data-bus="unverified"><summary></summary><div></div></details>'+
  '<p data-bus="status"></p><p data-bus="description"></p>'+
  '<details data-bus="details"><summary>All published departures</summary><ul data-bus="rows"></ul></details>'+
  '<small data-bus="notice"></small><div class="oa-links">'+
  '<a data-bus="source" target="_blank" rel="noopener noreferrer">Official timetable PDF ↗</a>'+
  '<a href="'+BUS_SOURCE+'" target="_blank" rel="noopener noreferrer">DSA bus schedule ↗</a>'+
  '<a href="'+BUS_ROUTE_SOURCE+'" target="_blank" rel="noopener noreferrer">DSA route maps ↗</a>'+
  '<a href="'+BUS_SERVICE_SOURCE+'" target="_blank" rel="noopener noreferrer">DSA service policy ↗</a></div>');
 const get=name=>box.querySelector('[data-bus="'+name+'"]');
 const ride=get('ride'),fold=get('unverified'),help=get('update');
 function improve(routeId){
  const info=resolveBusSchedule(selection.value);
  const when=selection.value==='today'?info.clock.date:info.label;
  openContribution({kind:'bus',locationId:'shuttle-'+(routeId||'all')+'-'+direction.value,
   locationName:[routeLabel(routeId)||'Campus shuttle',direction.selectedOptions[0].text,when].join(' · ')});
 }
 if(ride)ride.onclick=()=>ctx.start('bus-bay-2');
 const selection=get('schedule'),route=get('route'),direction=get('direction'),details=get('details'),list=get('rows');
 selectOptions(selection,BUS_SCHEDULE_OPTIONS,'today');
 selectOptions(direction,[['outbound','From campus'],['inbound','To campus']],'outbound');
 let routeChoice=typeof target==='string'?target:'',groupKey='',unknown=[],lastKey='',lastHighlight='',currentRows=[];
 details.ontoggle=()=>{
  if(details.open)list.querySelector('.oa-bus-upcoming')?.scrollIntoView({block:'nearest'});
 };
 function update(){
  const now=Date.now(),resolved=resolveBusSchedule(selection.value,now);
  const group=[selection.value,resolved.id,resolved.status,direction.value].join('|');
  if(groupKey!==group){
   groupKey=group;
   const groups=routeGroups(resolved,direction.value),routes=groups.confirmed;
   unknown=groups.unknown;
   selectOptions(route,routes.map(key=>[key,routeLabel(key)]),routes.includes(routeChoice)?routeChoice:routes[0]);
   route.parentNode.hidden=!routes.length;
   fold.hidden=!unknown.length;fold.open=false;
   fold.querySelector('summary').textContent='Help verify routes ('+unknown.length+')';
   fold.querySelector('div').replaceChildren(...unknown.map(id=>{
    const b=document.createElement('button');b.type='button';b.className='tip-route';
    b.textContent=routeLabel(id)+' →';b.onclick=()=>improve(id);return b;
   }));
   const unverified=!routes.length&&unknown.includes(routeChoice)?routeChoice:'';
   help.textContent=!routes.length||unverified?'Timing unconfirmed · Know the latest bus time? Help update →':'Help update this route →';
   help.onclick=()=>improve(unverified||route.value);
   get('next').parentNode.hidden=!routes.length;
   get('status').hidden=!routes.length&&selection.value!=='today'&&!unverified;
  }
  get('clock').textContent='KL · '+resolved.clock.time+' MYT';
  const key=[resolved.id,resolved.label,resolved.mode,resolved.clock.date,route.value,direction.value,groupKey].join('|');
  if(key!==lastKey){
   lastKey=key;lastHighlight='';
   const routeStatus=unknown.includes(routeChoice)?routeLabel(routeChoice):'';
   get('status').textContent=route.value
    ?resolved.label+(resolved.mode==='template'?' · Template':resolved.label.includes(resolved.clock.date)?'':' · '+resolved.clock.date)
    :[routeStatus,selection.value==='today'?resolved.clock.date+' · Kuala Lumpur':''].filter(Boolean).join(' · ');
   get('description').textContent=routeDescription(resolved.id,route.value,direction.value);
   currentRows=scheduledDepartures(resolved.id,route.value,direction.value);
   list.replaceChildren(...currentRows.map(row=>{
    const li=document.createElement('li'),time=document.createElement('b'),meaning=routeMeaning(row);
    time.textContent=row.time;li.append(time);
    if(meaning){const note=document.createElement('small');note.textContent=meaning;li.append(note);}
    return li;
   }));
   details.hidden=!currentRows.length;
   const notice=[];
   if(resolved.status==='no-service')notice.push('No shuttle service in this timetable.');
   if(resolved.status==='unconfirmed')notice.push('Choose a published timetable above to browse past departures.');
   if(resolved.mode==='template'&&currentRows.length)notice.push('Template compared against current KL time.');
   if(resolved.schedule?.servicePause)notice.push('Friday prayer pause: '+resolved.schedule.servicePause+'.');
   if(currentRows.some(r=>r.duplicate))notice.push('Duplicate printed times kept.');
   if(currentRows.some(r=>r.conflict))notice.push('Conflicting entries excluded from countdown.');
   if(resolved.status==='scheduled')notice.push('Subject to DSA updates.');
   get('notice').textContent=notice.join(' ');
   const source=get('source');source.href=resolved.source;
   source.textContent=resolved.schedule?.source?.includes('.pdf')?'Official timetable PDF ↗':'Official source ↗';
  }
  const next=route.value&&nextScheduledDeparture({selection:selection.value,route:route.value,direction:direction.value,now});
  get('heading').textContent=resolved.mode==='template'?'Next in template':'Next departure';
  if(next){
   get('next').textContent=(next.date&&next.date!==resolved.clock.date?next.date+' ':'')+next.row.time+(next.row.qualifier?' ('+next.row.qualifier+')':'');
   get('countdown').textContent='In '+duration(next.secondsUntil)+(next.row.boarding?' · '+next.row.boarding:'');
  }else{
   get('next').textContent=resolved.status==='no-service'?'No shuttle service':
    resolved.mode==='template'?'No later departure in template':'No next verified departure';
   get('countdown').textContent='';
  }
  const sameDay=next&&(!next.date||next.date===resolved.clock.date),nowMin=Math.floor(resolved.clock.secondOfDay/60);
  const hlKey=(sameDay?next.row.time:'')+'|'+nowMin+'|'+resolved.mode;
  if(hlKey!==lastHighlight&&currentRows.length){
   lastHighlight=hlKey;
   let marked=false;
   for(let i=0;i<currentRows.length;i++){
    const row=currentRows[i],li=list.children[i];
    const isNext=!marked&&sameDay&&row.time===next.row.time&&!row.conflict;
    if(isNext)marked=true;
    li.classList.toggle('oa-bus-upcoming',isNext);
    li.classList.toggle('oa-bus-past',!isNext&&row.minutes<nowMin);
   }
  }
 }
 selection.onchange=direction.onchange=update;
 route.onchange=()=>{routeChoice=route.value;update();};
 update();
 const timer=setInterval(update,1000);
 return ()=>clearInterval(timer);
}
