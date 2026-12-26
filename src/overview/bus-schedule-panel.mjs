import {selectOptions} from './tools.mjs';
import {BUS_SCHEDULE_OPTIONS,BUS_SOURCE,BUS_SERVICE_SOURCE,BUS_ROUTE_SOURCE,
 resolveBusSchedule,routesForSchedule,routeLabel,routeDescription,scheduledDepartures,nextScheduledDeparture} from './bus-schedule.mjs';

const duration=seconds=>{
 const days=Math.floor(seconds/86400),hours=Math.floor(seconds%86400/3600),
  minutes=Math.floor(seconds%3600/60),rest=seconds%60;
 return (days?days+'d ':'')+[hours,minutes,rest].map(n=>String(n).padStart(2,'0')).join(':');
};
function routeMeaning(row){
 const labels={primary:'',secondary:'Via alternate residential loop',late:'Late route'};
 return [row.qualifier,labels[row.variant],row.duplicate?'Multiple listed departures at this minute':'',
  row.conflict?'Conflicting printed entry — not used for countdown':''].filter(Boolean).join(' · ');
}
// Root wires this as a normal overview dock panel. No geometry, routing or
// rendering is modified; this is an offline reference, not live travel advice.
export function busSchedulePanel(ctx,target){
 const {panel}=ctx;
 const box=panel('bus','Campus shuttle timetable',
  (ctx.start?'<div class="oa-shuttle-game"><small>In game · Campus loop</small>'+
   (ctx.canRide?.()===false?'<p>Turn on Living campus to ride.</p>':
    '<button type="button" data-bus="ride">Start at Bus Stop 2 <span aria-hidden="true">→</span></button>')+'</div>':'')+
  '<label>Timetable<select data-bus="schedule" aria-label="Published timetable"></select></label>'+
  '<label>Route<select data-bus="route" aria-label="Shuttle route"></select></label>'+
  '<label>Direction<select data-bus="direction" aria-label="Travel direction"></select></label>'+
  '<small data-bus="clock"></small><p data-bus="status"></p>'+
  '<div class="oa-distance oa-bus-next"><small data-bus="heading">Next departure</small><strong data-bus="next"></strong><p data-bus="countdown"></p>'+
  '<small>Published departure only · Not a live ETA</small></div>'+
  '<p data-bus="description"></p><details data-bus="details"><summary>All published departures</summary>'+
  '<ul data-bus="rows" style="max-height:12rem;overflow:auto;padding-left:1.3em;font-size:12px"></ul></details>'+
  '<small data-bus="notice"></small><div class="oa-links">'+
  '<a data-bus="source" target="_blank" rel="noopener noreferrer">Open official timetable PDF ↗</a>'+
  '<a href="'+BUS_SOURCE+'" target="_blank" rel="noopener noreferrer">DSA bus schedule ↗</a>'+
  '<a href="'+BUS_ROUTE_SOURCE+'" target="_blank" rel="noopener noreferrer">DSA route maps ↗</a>'+
  '<a href="'+BUS_SERVICE_SOURCE+'" target="_blank" rel="noopener noreferrer">DSA service policy ↗</a></div>');
 const get=name=>box.querySelector('[data-bus="'+name+'"]');
 const ride=get('ride');
 if(ride)ride.onclick=()=>ctx.start('bus-bay-2');
 const selection=get('schedule'),route=get('route'),direction=get('direction');
 selectOptions(selection,BUS_SCHEDULE_OPTIONS,'today');
 selectOptions(direction,[['outbound','From campus'],['inbound','To campus']],'outbound');
 let routeChoice=typeof target==='string'?target:'wangsaMaju',lastKey='';
 function update(){
  const now=Date.now(),resolved=resolveBusSchedule(selection.value,now);
  const routes=routesForSchedule(resolved.id);
  const desired=routes.includes(routeChoice)?routeChoice:routes[0],routeKey=routes.join('|');
  if(route.dataset.routes!==routeKey){selectOptions(route,routes.map(key=>[key,routeLabel(key)]),desired);route.dataset.routes=routeKey;}
  if(route.value!==desired)route.value=desired;
  get('clock').textContent='Kuala Lumpur · '+resolved.clock.date+' '+resolved.clock.time+' MYT (UTC+8)';
  const key=[resolved.id,resolved.label,resolved.mode,resolved.clock.date,route.value,direction.value].join('|');
  if(key!==lastKey){
   lastKey=key;
   get('status').textContent=resolved.label+(resolved.mode==='template'?' · Historical / selected reference':'');
   get('description').textContent=routeDescription(resolved.id,route.value,direction.value);
   const rows=scheduledDepartures(resolved.id,route.value,direction.value),list=get('rows');
   const items=rows.map(row=>{
    const li=document.createElement('li'),meaning=routeMeaning(row);
    li.textContent=row.time+(meaning?' · '+meaning:'');return li;
   });
   list.replaceChildren(...items);
   get('details').hidden=!rows.length;
   const notice=[];
   if(resolved.status==='no-service')notice.push('No shuttle service in this timetable.');
   if(resolved.status==='unconfirmed')notice.push('No verified timetable for this date. No departures are inferred.');
   if(resolved.mode==='template')notice.push('Reference comparison uses the current Kuala Lumpur time of day, not actual service on this date.');
   if(resolved.schedule?.servicePause)notice.push('Friday prayer pause: '+resolved.schedule.servicePause+'.');
   if(rows.some(row=>row.duplicate))notice.push('Printed duplicate times retained, not assumed to be separate buses.');
   if(rows.some(row=>row.conflict))notice.push('Conflicting printed times are shown but excluded from countdown.');
   if(resolved.status==='scheduled')notice.push('Timetable may change. Check DSA for latest updates.');
   get('notice').textContent=notice.join(' ');
   const source=get('source');source.href=resolved.source;
   source.textContent=resolved.schedule?.source?.includes('.pdf')?'Open official timetable PDF ↗':'Open official source ↗';
  }
  const next=nextScheduledDeparture({selection:selection.value,route:route.value,direction:direction.value,now});
  get('heading').textContent=resolved.mode==='template'?'Next in template':'Next departure';
  if(next){
   get('next').textContent=
    (next.date&&next.date!==resolved.clock.date?next.date+' ':'')+next.row.time+
    (next.row.qualifier?' ('+next.row.qualifier+')':'');
   get('countdown').textContent=(next.status==='template'?'Time-of-day comparison · ':'Countdown · ')+duration(next.secondsUntil)+
    (next.row.boarding?' · '+next.row.boarding:'');
  }else{
   get('next').textContent=resolved.status==='no-service'?'No shuttle service':resolved.status==='unconfirmed'?'Service unconfirmed':
    resolved.mode==='template'?'No later listed departure in this template':'No next verified departure';
   get('countdown').textContent='';
  }
 }
 selection.onchange=direction.onchange=update;
 route.onchange=()=>{routeChoice=route.value;update();};
 update();
 const timer=setInterval(update,1000);
 return ()=>clearInterval(timer);
}
