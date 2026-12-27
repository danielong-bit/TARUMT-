import {busBayFrame,busBayOffsets} from '../bus-bays.mjs';
import {routeLabel} from './bus-schedule.mjs';

const NON_ASCII=/[^\x20-\x7e]/;

// Detail pins live under the two existing map groups. Roofs and bus shelters
// are meaningful search results, but are not new pathfinding endpoints.
export function numberPlaces(places,wings){
 const halls=places.find(p=>p.arrival==='dk-walk');
 halls.details=wings.filter(w=>/^DK [1-8]$/.test(w.name)).map(({name,x,z,h})=>{
  const n=Number(name.slice(-1)),room=n===2||n===6;
  return {label:name,title:'Lecture Hall '+n,kind:'study',x,z,h,
   start:room?'dk'+n:halls.arrival,route:halls.arrival,
   walk:room?'Enter '+name:'Walk from the DK approach',
   detail:room?(n===2?'Representative room':'2023 room model')+' · Directions end at the shared DK walkway.':
    'Marks '+name+' · Directions end at the shared DK walkway.'};
 }).sort((a,b)=>a.label.localeCompare(b.label));
 const bays=places.find(p=>p.label==='Bus Stops 1–5');
 bays.start='bus-bay-2';bays.walk='Walk from Bus Stop 2';
 bays.details=busBayOffsets.map((offset,i)=>{
  const n=i+1,[x,z]=busBayFrame(0,offset);
  return {label:'BUS '+n,title:'Bus Stop '+n,kind:'bus',x,z,h:3,start:'bus-bay-2',
   walk:n===2?'Walk from here':'Walk from Bus Stop 2',
   detail:n===2?'Campus loop · Start at the boarding kerb.':
    'From Stop 2, follow numbered signs toward '+(n===1?'the courts.':'Gate 2.')};
 });
}

export const searchKey=value=>{
 if(!value)return '';
 const s=NON_ASCII.test(value)?value.normalize('NFKC'):value;
 return s.toLowerCase().replace(/[\s–\-·.号號]/g,'').replaceAll('門','门').replace(/^pintu(?=\d)/,'gate');
};

export function numberedResult(places,key){
 const hall=/^(?:dk|lecturehalls?|dewankuliah|阶梯教室|階梯教室)0?([1-8])$/.exec(key);
 if(hall)return places.find(p=>p.arrival==='dk-walk')?.details?.[Number(hall[1])-1];
 const stop=/^(?:bus|busstops?|busbay|bay|perhentianbas|巴士站)0?([1-5])$/.exec(key);
 if(stop)return places.find(p=>p.label==='Bus Stops 1–5')?.details?.[Number(stop[1])-1];
}

// Tool shortcuts authored statically and pre-normalized once for instant search.
const shortcuts=[
 {action:'student',kind:'study',title:'Orientation & class timetable',label:'Student Intranet · KL Campus',
  terms:['orientation','orientation schedule','class timetable','timetable','student intranet','new student','新生','迎新','课表','課表']},
 {action:'shuttle',kind:'bus',title:'Campus shuttle timetable',label:'Published bus schedules',
  terms:['timetable','bus timetable','shuttle timetable','bus schedule','bus routes','shuttle','校车','校車','巴士时间表']},
 ...[
  ['wangsaMaju','Wangsa Maju',['LRT Wangsa Maju','Wangsa Maju LRT','Wangsa Maju LRT Station','Bus Stop LRT Wangsa Maju']],
  ['melatiUtama','Melati Utama',[]],
  ['pv18TerataiGK','PV18',['Teratai','Teratai Residency','Genting Klang']],
  ['pv10_12','PV10',['PV12','PV13','PV15','PV16']]
 ].map(([route,name,aliases])=>({action:'shuttle',kind:'bus',route,title:routeLabel(route),label:'Campus shuttle timetable',terms:[name,...aliases]}))
].map(s=>({...s,keys:s.terms.map(searchKey)}));

export function searchShortcuts(key){
 if(key.length<2)return [];
 return shortcuts.filter(s=>s.keys.some(word=>word===key||key.length>=3&&word.startsWith(key)));
}
