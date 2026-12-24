import {BUS_TIMETABLE_DATA as data} from './bus-schedule-data.mjs';

export const BUS_TIMEZONE='Asia/Kuala_Lumpur';
export const BUS_SOURCE=data.sourcePage;
export const BUS_SERVICE_SOURCE='https://www.tarc.edu.my/dsa/a/transportation/university-college-bus-service/';
export const BUS_ROUTE_SOURCE='https://www.tarc.edu.my/dsa/a/transportation/bus-routes/';
export const BUS_CALENDAR_SOURCE='https://www.tarc.edu.my/admissions/new-student/academic-calendar/';

const titles={
 exam_dec24_28_29:'Exam · Dec 24, 28 & 29, 2026',
 exam_dec21_22_23:'Exam · Dec 21–23, 2026',
 exam_dec25:'No service · Dec 25, 2026 (Christmas)',
 exam_dec26:'No service · Dec 26, 2026',
 exam_dec27:'No service · Dec 27, 2026 (Sunday)',
 exam_dec30_31:'Unconfirmed · Dec 30–31, 2026',
 semester_mon_thu:'Semester · Mon–Thu, Nov–Dec 2026',
 semester_friday:'Semester · Friday, Nov–Dec 2026',
 semester_saturday:'Semester · Saturday, Nov–Dec 2026',
 holiday_oct:'Semester holiday · Oct 12–31, 2026',
 orientation_mon_thu:'Orientation · Jun 8–11, 2026',
 orientation_friday:'Orientation · Jun 12, 2026',
 study_may:'Study leave · May 4–5, 2026'
};
export const BUS_SCHEDULE_OPTIONS=[['today','Use today in Kuala Lumpur'],...Object.entries(titles)];
const routeIds=Object.keys(data.routeZones);
const commonRoutes=routeIds.slice(0,4);
const clockFormat=new Intl.DateTimeFormat('en-GB',{
 timeZone:BUS_TIMEZONE,year:'numeric',month:'2-digit',day:'2-digit',hourCycle:'h23',
 hour:'2-digit',minute:'2-digit',second:'2-digit'
});
const dayOfWeek=date=>new Date(date+'T00:00:00Z').getUTCDay();
const dayPlus=(date,days)=>new Date(Date.parse(date+'T00:00:00Z')+days*86400000).toISOString().slice(0,10);
const inRange=(date,a,b)=>date>=a&&date<=b;
export function klBusClock(now=Date.now()){
 const d=Object.fromEntries(clockFormat.formatToParts(now).map(({type,value})=>[type,value]));
 const date=d.year+'-'+d.month+'-'+d.day,time=d.hour+':'+d.minute+':'+d.second;
 return {date,time,weekday:dayOfWeek(date),secondOfDay:+d.hour*3600+ +d.minute*60+ +d.second};
}
function selected(id){
 const schedule=data[id];
 return {id,schedule,status:schedule?.noService?'no-service':schedule?.unknown?'unconfirmed':schedule?'scheduled':'unconfirmed',
  label:titles[id]??'Unconfirmed service'};
}
// No automatic extrapolation beyond an official date range. December exam
// rows have explicit dates, not a generic Mon–Thu recurrence.
export function scheduleForDate(date){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date+'T00:00:00Z'))||dayPlus(date,0)!==date)return selected('');
 const day=dayOfWeek(date);
 if(date==='2026-12-25')return selected('exam_dec25');
 if(date==='2026-12-26')return selected('exam_dec26');
 if(date==='2026-12-27')return selected('exam_dec27');
 if(date==='2026-11-09')return {id:'',status:'unconfirmed',label:'Potential Deepavali replacement holiday · Service not verified',source:BUS_SERVICE_SOURCE};
 if(day===0)return {id:'',status:'no-service',label:'Sunday · No university shuttle',source:BUS_SERVICE_SOURCE};
 for(const id of ['exam_dec24_28_29','exam_dec21_22_23','exam_dec30_31','orientation_mon_thu','orientation_friday','study_may']){
  if(data[id].dates.includes(date))return selected(id);
 }
 if(inRange(date,'2026-11-02','2026-12-20'))return selected(day===6?'semester_saturday':day===5?'semester_friday':'semester_mon_thu');
 if(inRange(date,'2026-10-12','2026-10-31')){
  if(day===6)return {id:'',status:'no-service',label:'Semester holiday · No Saturday service',source:data.holiday_oct.source.replace('#page=1','#page=2')};
  return selected('holiday_oct');
 }
 return {id:'',status:'unconfirmed',label:'No verified timetable for this date',source:BUS_SOURCE};
}
export function resolveBusSchedule(selection='today',now=Date.now()){
 const clock=klBusClock(now),today=scheduleForDate(clock.date);
 const resolved=selection==='today'?today:selected(selection);
 const mode=selection==='today'||resolved.id===today.id&&!!resolved.id?'dated':'template';
 return {...resolved,clock,mode,source:resolved.schedule?.source??resolved.source??BUS_SOURCE};
}
export function routesForSchedule(id){
 const schedule=data[id];
 return schedule&&!schedule.noService&&!schedule.unknown?
  routeIds.filter(key=>schedule[key]?.inbound?.length||schedule[key]?.outbound?.length):[...commonRoutes];
}
export function routeLabel(route){return data.routeZones[route]?.name??'';}
function boardingPoint(id,route,direction,qualifier,variant){
 if(direction==='inbound')return ({
  wangsaMaju:'Wangsa Maju / LRT area',melatiUtama:'Melati Utama / junction area',
  pv18TerataiGK:'PV18 / Teratai corridor',pv10_12:'PV12 / PV10 residential area',
  combinedMelatiPv:'Melati Utama / PV residential area'
 })[route]??'External route';
 if(qualifier==='Arena')return 'Arena South Entrance Drop-off 2';
 if(id==='holiday_oct'&&['pv18TerataiGK','combinedMelatiPv'].includes(route))return 'Arena South Entrance Drop-off 2 (then campus stops)';
 if(id==='semester_saturday'&&route==='pv10_12')return 'Bus Stop 3 (then Bus Stop 1)';
 return data.routeZones[route]?.outboundMain??'';
}
export function routeDescription(id,route,direction){
 const zone=data[id]?.[route];
 if(!zone)return '';
 const point=boardingPoint(id,route,direction);
 const extra=direction==='inbound'?'Inbound times are departures from the residential route, not campus arrival times.':'Outbound times refer to the first listed campus boarding point, not every downstream stop.';
 const pv=route==='pv10_12'?' PV15 and PV16 pickup/drop-off are not served per DSA notice.':'';
 return (point?point+'. ':'')+extra+pv+(zone.notes?' '+zone.notes:'');
}
const minuteOf=time=>+time.slice(0,2)*60+ +time.slice(3,5);
export function scheduledDepartures(id,route,direction){
 const schedule=data[id],zone=schedule?.[route];
 if(!zone||!routeIds.includes(route)||!['inbound','outbound'].includes(direction))return [];
 const groups=direction==='inbound'?[[zone.inbound,'primary']]:[
  [zone.outbound,'primary'],[zone.outboundSecondRoute,'secondary'],[zone.outboundLate,'late']
 ];
 const rows=groups.flatMap(([entries,variant])=>(entries??[]).map(entry=>{
  const time=entry.slice(0,5),qualifier=entry.slice(5).replace(/^\(|\)$/g,'');
  const conflict=direction==='outbound'&&(
   id==='semester_friday'&&route==='wangsaMaju'&&time==='14:05'||
   id==='holiday_oct'&&route==='wangsaMaju'&&time==='17:00'
  );
  return {time,minutes:minuteOf(time),qualifier,variant,conflict,boarding:boardingPoint(id,route,direction,qualifier,variant)};
 }));
 const duplicates=new Map();
 for(const row of rows)duplicates.set(row.time,(duplicates.get(row.time)??0)+1);
 return rows.sort((a,b)=>a.minutes-b.minutes).map(row=>({...row,duplicate:duplicates.get(row.time)>1}));
}
export function nextScheduledDeparture({selection='today',route='wangsaMaju',direction='outbound',now=Date.now()}={}){
 const resolved=resolveBusSchedule(selection,now);
 const find=(id,minSeconds=0)=>scheduledDepartures(id,route,direction)
  .find(row=>!row.conflict&&row.minutes*60>=minSeconds);
 if(resolved.mode==='template'){
  const row=find(resolved.id,resolved.clock.secondOfDay);
  return row?{status:'template',id:resolved.id,row,date:null,secondsUntil:row.minutes*60-resolved.clock.secondOfDay}:null;
 }
 const start=resolved.clock.date;
 // Today plus subsequent explicitly resolved dates may be compared. Stop at
 // the first uncertainty, so an unverified day is not silently skipped.
 for(let i=0;i<8;i++){
  const date=dayPlus(start,i),schedule=scheduleForDate(date);
  if(schedule.status==='unconfirmed')return null;
  if(schedule.status!=='scheduled')continue;
  const row=find(schedule.id,i===0?resolved.clock.secondOfDay:0);
  if(!row)continue;
  const departure=Date.parse(date+'T'+row.time+':00+08:00');
  return {status:'scheduled',id:schedule.id,row,date,secondsUntil:Math.max(0,Math.ceil((departure-Number(now))/1000))};
 }
 return null;
}
