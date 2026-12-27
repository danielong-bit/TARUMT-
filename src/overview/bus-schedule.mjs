import {BUS_TIMETABLE_DATA as data} from './bus-schedule-data.mjs';

export const BUS_TIMEZONE='Asia/Kuala_Lumpur',BUS_SOURCE=data.sourcePage;
const BASE='https://www.tarc.edu.my/';
export const BUS_SERVICE_SOURCE=BASE+'dsa/a/transportation/university-college-bus-service/';
export const BUS_ROUTE_SOURCE=BASE+'dsa/a/transportation/bus-routes/';
export const BUS_CALENDAR_SOURCE=BASE+'admissions/new-student/academic-calendar/';

const titles={
 exam_dec24_28_29:'Exam · Dec 24, 28 & 29, 2026',exam_dec21_22_23:'Exam · Dec 21–23, 2026',
 exam_dec25:'No service · Dec 25, 2026 (Christmas)',exam_dec26:'No service · Dec 26, 2026',
 exam_dec27:'No service · Dec 27, 2026 (Sunday)',exam_dec30_31:'Unconfirmed · Dec 30–31, 2026',
 semester_mon_thu:'Semester · Mon–Thu, Nov–Dec 2026',semester_friday:'Semester · Friday, Nov–Dec 2026',
 semester_saturday:'Semester · Saturday, Nov–Dec 2026',holiday_oct:'Semester holiday · Oct 12–31, 2026',
 orientation_mon_thu:'Orientation · Jun 8–11, 2026',orientation_friday:'Orientation · Jun 12, 2026',
 study_may:'Study leave · May 4–5, 2026'
};
export const BUS_SCHEDULE_OPTIONS=[['today','Today · KL'],...Object.entries(titles)];
const routeIds=Object.keys(data.routeZones),commonRoutes=routeIds.slice(0,4);
const clockFmt=new Intl.DateTimeFormat('en-GB',{timeZone:BUS_TIMEZONE,year:'numeric',month:'2-digit',day:'2-digit',hourCycle:'h23',hour:'2-digit',minute:'2-digit',second:'2-digit'});
const dow=d=>new Date(d+'T00:00:00Z').getUTCDay();
const dayPlus=(d,n)=>new Date(Date.parse(d+'T00:00:00Z')+n*864e5).toISOString().slice(0,10);
const datedIds=['exam_dec24_28_29','exam_dec21_22_23','exam_dec30_31','orientation_mon_thu','orientation_friday','study_may'];
const inboundPts={wangsaMaju:'Wangsa Maju / LRT area',melatiUtama:'Melati Utama / junction area',pv18TerataiGK:'PV18 / Teratai corridor',pv10_12:'PV12 / PV10 residential area',combinedMelatiPv:'Melati Utama / PV residential area'};

export function klBusClock(now=Date.now()){
 const d=Object.fromEntries(clockFmt.formatToParts(now).map(({type,value})=>[type,value]));
 const date=`${d.year}-${d.month}-${d.day}`;
 return {date,time:`${d.hour}:${d.minute}:${d.second}`,weekday:dow(date),secondOfDay:+d.hour*3600+ +d.minute*60+ +d.second};
}
const selected=id=>{
 const s=data[id];
 return {id,schedule:s,status:s?.noService?'no-service':s?.unknown?'unconfirmed':s?'scheduled':'unconfirmed',label:titles[id]??'Unconfirmed service'};
};
export function scheduleForDate(date){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date+'T00:00:00Z'))||dayPlus(date,0)!==date)return selected('');
 const day=dow(date),fixed={'2026-12-25':'exam_dec25','2026-12-26':'exam_dec26','2026-12-27':'exam_dec27'}[date];
 if(fixed)return selected(fixed);
 if(date==='2026-11-09')return {id:'',status:'unconfirmed',label:'Potential Deepavali replacement holiday · Service not verified',source:BUS_SERVICE_SOURCE};
 if(day===0)return {id:'',status:'no-service',label:'Sunday · No university shuttle',source:BUS_SERVICE_SOURCE};
 for(const id of datedIds)if(data[id].dates.includes(date))return selected(id);
 if(date>='2026-11-02'&&date<='2026-12-20')return selected(day===6?'semester_saturday':day===5?'semester_friday':'semester_mon_thu');
 if(date>='2026-10-12'&&date<='2026-10-31')return day===6?{id:'',status:'no-service',label:'Semester holiday · No Saturday service',source:data.holiday_oct.source.replace('#page=1','#page=2')}:selected('holiday_oct');
 return {id:'',status:'unconfirmed',label:'No verified timetable for this date',source:BUS_SOURCE};
}
export function resolveBusSchedule(selection='today',now=Date.now()){
 const clock=klBusClock(now),today=scheduleForDate(clock.date),res=selection==='today'?today:selected(selection);
 return {...res,clock,mode:selection==='today'||res.id===today.id&&!!res.id?'dated':'template',source:res.schedule?.source??res.source??BUS_SOURCE};
}
export function routesForSchedule(id){
 const s=data[id];
 return s&&!s.noService&&!s.unknown?routeIds.filter(k=>s[k]?.inbound?.length||s[k]?.outbound?.length):[...commonRoutes];
}
export const routeLabel=route=>data.routeZones[route]?.name??'';
function boardingPoint(id,route,dir,qualifier){
 if(dir==='inbound')return inboundPts[route]??'External route';
 if(qualifier==='Arena')return 'Arena South Entrance Drop-off 2';
 if(id==='holiday_oct'&&(route==='pv18TerataiGK'||route==='combinedMelatiPv'))return 'Arena South Entrance Drop-off 2 (then campus stops)';
 if(id==='semester_saturday'&&route==='pv10_12')return 'Bus Stop 3 (then Bus Stop 1)';
 return data.routeZones[route]?.outboundMain??'';
}
export function routeDescription(id,route,dir){
 const zone=data[id]?.[route];if(!zone)return '';
 const pt=boardingPoint(id,route,dir);
 return (pt?pt+'. ':'')+(dir==='inbound'?'Inbound times are departures from the residential route, not campus arrival times.':'Outbound times refer to the first listed campus boarding point, not every downstream stop.')+(route==='pv10_12'?' PV15 and PV16 pickup/drop-off are not served per DSA notice.':'')+(zone.notes?' '+zone.notes:'');
}
export function scheduledDepartures(id,route,dir){
 const zone=data[id]?.[route];
 if(!zone||!routeIds.includes(route)||dir!=='inbound'&&dir!=='outbound')return [];
 const groups=dir==='inbound'?[[zone.inbound,'primary']]:[[zone.outbound,'primary'],[zone.outboundSecondRoute,'secondary'],[zone.outboundLate,'late']];
 const rows=groups.flatMap(([list,variant])=>(list??[]).map(e=>{
  const time=e.slice(0,5),qualifier=e.slice(5).replace(/^\(|\)$/g,'');
  const conflict=dir==='outbound'&&route==='wangsaMaju'&&(id==='semester_friday'&&time==='14:05'||id==='holiday_oct'&&time==='17:00');
  return {time,minutes:+time.slice(0,2)*60+ +time.slice(3,5),qualifier,variant,conflict,boarding:boardingPoint(id,route,dir,qualifier)};
 }));
 const dups=new Map();for(const r of rows)dups.set(r.time,(dups.get(r.time)??0)+1);
 return rows.sort((a,b)=>a.minutes-b.minutes).map(r=>({...r,duplicate:dups.get(r.time)>1}));
}
export function nextScheduledDeparture({selection='today',route='wangsaMaju',direction='outbound',now=Date.now()}={}){
 const res=resolveBusSchedule(selection,now);
 const find=(id,minS=0)=>scheduledDepartures(id,route,direction).find(r=>!r.conflict&&r.minutes*60>=minS);
 if(res.mode==='template'){const row=find(res.id,res.clock.secondOfDay);return row?{status:'template',id:res.id,row,date:null,secondsUntil:row.minutes*60-res.clock.secondOfDay}:null;}
 for(let i=0;i<8;i++){
  const date=dayPlus(res.clock.date,i),s=scheduleForDate(date);
  if(s.status==='unconfirmed')return null;
  if(s.status!=='scheduled')continue;
  const row=find(s.id,i?0:res.clock.secondOfDay);
  if(row)return {status:'scheduled',id:s.id,row,date,secondsUntil:Math.max(0,Math.ceil((Date.parse(`${date}T${row.time}:00+08:00`)-Number(now))/1000))};
 }
 return null;
}
