// In-game student services only. No credentials, real schedules or payment records.
const services=[
 ['Attendance','Today’s attendance'],
 ['Billing','Account summary'],
 ['Announcements'],
 ['Class Timetable'],
 ['Examination Timetable'],
 ['Examination Result'],
 ['Google Classroom'],
 ['Helpline'],
 ['Facility Booking'],
 ['Lost and Found']
];
const info=[
 [['09:00 · DK X','Object Oriented Programming'],['14:00 · Block D','Tutorial 02']],
 [['Current balance','RM 0.00'],['No pending payments','Campus simulation']],
 [['Gate 1','Return lost phones to their owners.'],['Library reminder','Bring your student ID.']],
 [['08:00 · DK X','Programming lecture'],['11:00 · Block B','Computer lab'],['14:00 · Block D','Tutorial 02']],
 [['Examination timetable','No upcoming papers.']],
 [['Current semester','No results released yet.']],
 [['Programming','Lab worksheet · Week 3'],['Tutorial 02','Group presentation']],
 [['Campus security','Gate 1 guard post'],['Student enquiries']],
 [['Cyber Centre','Discussion Room'],['Library','Discussion Room / Individual Study Room'],['TAR UMT Arena','Discussion Room']],
 [['Gate 1','Look for the cleaner in a yellow vest.']]
];
import {portrait} from './portraits.mjs';
const glyph=i=>'<span class="ta-symbol" aria-hidden="true" style="background-position:'+i*100/9+'% center"></span>';
export function portalView(name,page,hasPhone,wearing,checked){
 const shell='<section class="ta-app">';
 const footer='<footer>TAR UMT · KL Campus &nbsp; / &nbsp; Game simulation</footer></section>';
 const attendance='<button data-check-in '+(checked?'disabled':'')+'>'+glyph(0)+
  (checked?'Checked in · '+checked:'Attendance Check-in')+'<span>'+(checked?'✓':'›')+'</span></button>';
 if(page<0){
  return shell+`<h2>TARCApp</h2><div class="ta-id">
   <div><i></i>Virtual Student ID</div>
   <header>${portrait(name,'ta-portrait')}<div><strong>${name}</strong>
    <small>KL Campus · Student</small><small>${wearing?'Student ID worn':'ID stored in phone'}</small></div></header>
   <div><small>GAME PASS · 001</small><span aria-hidden="true"></span></div>
  </div>`+attendance+'<p>Student services</p><div class="ta-services">'+
    services.map(([title],i)=>'<button data-service="'+i+'">'+glyph(i)+title+
     '<span>›</span></button>').join('')+'</div>'+footer;
 }
 if(page===2&&document.querySelector('meta[name="campus-board"]'))return shell+'<h3><button aria-label="Back to Student" data-service="-1">‹</button>Announcements</h3><campus-news></campus-news>'+footer;
 const rows=page===9&&hasPhone?[['Found phone · Gate 1','Aim at the owner and choose Return phone.']]:info[page];
 return shell+'<h3><button aria-label="Back to Student" data-service="-1">‹</button>'+services[page][0]+'</h3>'+
  '<p>'+(['Today','Student account','Campus updates','Today’s schedule'][page]??(page===8?'Available facilities':'KL Campus'))+'</p>'+
  (page===0?attendance:'')+rows.map(([a,b])=>'<div class="ta-row">'+glyph(page)+'<div>'+a+'<small>'+(b??'')+'</small></div></div>').join('')+footer;
}

import {apps,appTile} from './phoneIcons.mjs';
import './campusApps.css';

export function launcher(unread,messages){
 const badge={feed:unread?1:0,messages:messages.unseen};
 return `<section class="sb-launcher">
  <div class="os-widgets">
   <button data-app="shuttle"><b>T250</b><strong data-eta="T250">${messages.rows()[0].eta}</strong>
    <span>Gate 1 → Wangsa Maju</span></button>
   <button data-app="wear"><b>TAR UMT Almanac</b>
    <span>Good<strong>Long Pants</strong></span>
    <span>Avoid<strong>Selipar at Gate 1</strong></span></button>
  </div>
  <div class="sb-launch-icons">${apps.map(([id])=>appTile(id,badge[id])).join('')}</div>
  <button data-search><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8" cy="8" r="5.6"/><path d="m12 12 6 6"/></svg>Search</button>
  <div class="os-dock">${['feed','delivery','wear','gallery'].map(id=>appTile(id,badge[id],true)).join('')}</div>
 </section>`;
}

export function searchApps(){
 const names={gallery:'gallery photos camera',delivery:'food delivery teh ais',campus:'attendance timetable',wear:'outfit'};
 return `<section class="os-results"><input data-find type="search" aria-label="Search apps" placeholder="Search apps" autocomplete="off">
  ${apps.map(([id,title])=>appTile(id).replace('<button ',`<button data-keywords="${title.toLowerCase()} ${names[id]||''}" `)).join('')}
  <p class="os-empty" hidden>No apps found</p></section>`;
}
