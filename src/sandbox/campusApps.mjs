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


const lines={
 delivery:'M3 13h18M5 13a7 7 0 0 1 14 0M12 4V2M4 17h16M7 20h10',
 gallery:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
 shuttle:'M5 18V6q0-3 3-3h8q3 0 3 3v12H5M6 12h12M8 15h1m6 0h1M7 18v3m10-3v3',
 settings:'M4 6h6m4 0h6M4 12h10m4 0h2M4 18h2m4 0h10M10 4h4v4h-4zM14 10h4v4h-4zM6 16h4v4H6z',
 messages:'M21 12a9 9 0 0 1-12 8l-6 1 1-5a9 9 0 1 1 17-4M8 12h.2m3.7 0h.2m3.7 0h.2',
 wear:'M4 17l8-6 8 6v2H4zM10 7a2 2 0 1 1 2 2v2',
 lock:'M6 10h12v11H6zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3'
};
const glyphOS=id=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+lines[id]+'"/></svg>';
export function launcher(time,outfit,unread,messages){
 const apps=[
  ['campus','TARCApp',badge],['feed','Confessions',hub,unread?1:0],['delivery','YumYum Delivery'],
  ['gallery','Camera & Gallery'],['messages','Messages',null,messages.unseen],['shuttle','Shuttle'],
  ['wear','Wardrobe'],['settings','Settings']
 ];
 return `<section class="sb-launcher">
  <button class="os-key" data-app="lock">${glyphOS('lock')} Time Machine <span>›</span></button>
  <div class="os-widgets">
   <button data-app="shuttle"><small>T250 · Shuttle</small><strong data-eta="T250">${messages.rows()[0].eta}</strong><span>Gate 1 · Sim</span></button>
   <button data-app="wear"><small>Campus Almanac</small><span>Good · Long pants</span><span>Avoid · Selipar at Gate 1</span></button>
  </div>
  <div class="sb-launch-icons">${apps.map(([id,title,src,n])=>
    '<button data-app="'+id+'"><i>'+(src?'<img src="'+src+'" alt="">':glyphOS(id))+
    (n?'<b>'+n+'</b>':'')+'</i><span>'+title+'</span></button>').join('')}</div>
  <button data-app="lock" class="os-local"><strong data-os-clock>${time}</strong>
   <span>Kuala Lumpur<small>${outfit==='compliant'?'Student ID worn':'No ID displayed'}</small></span></button>
 </section>`;
}
