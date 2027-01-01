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
const glyph=i=>'<span class="ta-symbol" aria-hidden="true" style="background-position:'+i*100/9+'% center"></span>';
export function portalView(name,page,hasPhone,wearing){
 const shell='<section class="ta-app">';
 const footer='<footer>TAR UMT · KL Campus &nbsp; / &nbsp; Game simulation</footer></section>';
 if(page<0){
  return shell+'<header><i>'+name[0]+'</i><div><strong>'+name+'</strong><small>KL Campus · Student</small><small>'+
    (wearing?'Student ID worn':'No ID displayed')+'</small></div></header><div class="ta-services">'+
    services.map(([title,sub],i)=>'<button data-service="'+i+'">'+glyph(i)+title+
     (sub?'<small>'+sub+'</small>':'<span>›</span>')+'</button>').join('')+'</div>'+footer;
 }
 const rows=page===9&&hasPhone?[['Found phone · Gate 1','Aim at the owner and choose Return phone.']]:info[page];
 return shell+'<h3><button aria-label="Back to Student" data-service="-1">‹</button>'+services[page][0]+'</h3>'+
  '<p>'+(['Today','Student account','Campus updates','Today’s schedule'][page]??(page===8?'Available facilities':'KL Campus'))+'</p>'+
  rows.map(([a,b])=>'<div class="ta-row">'+glyph(page)+'<div>'+a+'<small>'+b+'</small></div></div>').join('')+footer;
}

import badge from '../assets/tarcapp.png?inline';
import hub from '../assets/confessionhub.png?inline';
import './campusApps.css';

export function launcher(time,outfit,unread){
 return `<section class="sb-launcher">
  <div class="sb-local"><span>Kuala Lumpur</span><strong>${time}</strong></div>
  <div class="sb-launch-icons">
   <button data-app="campus"><img src="${badge}" alt="">TARCApp</button>
   <button data-app="feed"><img src="${hub}" alt="">Confessions${unread?'<b>1</b>':''}</button>
  </div>
  <button class="sb-dresser" data-app="wear">
   <span>Wardrobe<small>${outfit==='compliant'?'Long pants · ID worn':'Short pants · Selipar'}</small></span>
   <strong>Change ›</strong>
  </button>
 </section>`;
}
