// In-game student services only. No credentials, real schedules or payment records.
const services=[
 ['Attendance','M5 4h14v16H5zM8 9h8m-8 4 3 3 5-5','Today’s attendance'],
 ['Billing','M5 3h14v18l-3-2-4 2-4-2-3 2zM8 8h8m-8 4h6','Account summary'],
 ['Announcements','M3 10h5l12-5v14L8 14H3zM7 14l2 6'],
 ['Class Timetable','M4 5h16v15H4zM4 10h16M8 3v4m8-4v4M8 14h2m4 0h2'],
 ['Examination Timetable','M4 4h16v16H4zM7 8h10M7 12h5m-5 4h8'],
 ['Examination Result','M5 4h14v16H5zM8 16l4-9 4 9M9 13h6'],
 ['Google Classroom','M3 4h18v14H3zM8 21h8M12 18v3M8 9h8'],
 ['Helpline','M3 14v-2a9 9 0 0 1 18 0v5h-4v-6h4M3 11h4v6H3zM20 17q0 4-7 4'],
 ['Facility Booking','M4 21V6l10-3v18M8 9h2m-2 4h2M14 9h6v12H2'],
 ['Lost and Found','M16 16l6 6M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0']
];
const info=[
 [['09:00 · DK X','Object Oriented Programming'],['14:00 · Block D','Tutorial 02']],
 [['Current balance','RM 0.00'],['No pending payments','Campus simulation']],
 [['Gate 1','Return lost phones to their owners.'],['Library reminder','Bring your student ID.']],
 [['08:00 · DK X','Programming lecture'],['11:00 · Block B','Computer lab'],['14:00 · Block D','Tutorial 02']],
 [['Examination timetable','No upcoming papers.']],
 [['Current semester','No results released yet.']],
 [['Programming','Lab worksheet · Week 3'],['Tutorial 02','Group presentation']],
 [['Campus security','Gate 1 guard post'],['Student enquiries','Main administration office']],
 [['Cyber Centre','Discussion Room'],['Library','Discussion Room / Individual Study Room'],['TAR UMT Arena','Discussion Room']],
 [['Gate 1','Look for the cleaner in a yellow vest.']]
];
const glyph=i=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+services[i][1]+'"/></svg>';
export function portalView(name,page,hasPhone,wearing){
 const shell='<section class="ta-app">';
 const footer='<footer>TAR UMT · KL Campus &nbsp; / &nbsp; Game simulation</footer></section>';
 if(page<0){
  return shell+'<header><i>'+name[0]+'</i><div><strong>'+name+'</strong><small>KL Campus · Student</small><small>'+
    (wearing?'Student ID worn':'No ID displayed')+'</small></div></header><div class="ta-services">'+
    services.map(([title,_,sub],i)=>'<button data-service="'+i+'">'+glyph(i)+title+
     (sub?'<small>'+sub+'</small>':'<span>›</span>')+'</button>').join('')+'</div>'+footer;
 }
 const rows=page===9&&hasPhone?[['Found phone · Gate 1','Aim at the owner and choose Return phone.']]:info[page];
 return shell+'<h3><button aria-label="Back to Student" data-service="-1">‹</button>'+services[page][0]+'</h3>'+
  '<p>'+(['Today','Student account','Campus updates','Today’s schedule'][page]??(page===8?'Available facilities':'KL Campus'))+'</p>'+
  rows.map(([a,b])=>'<div class="ta-row">'+glyph(page)+'<div>'+a+'<small>'+b+'</small></div></div>').join('')+footer;
}
import badge from '../assets/gate-tar-umt.webp?inline';
import './campusApps.css';

export function launcher(icon,time,outfit,unread){
 const apps=[
  ['campus','TARCApp','<img alt="" src="'+badge+'">'],
  ['feed','Confessions',icon('posts')],
  ['wear','Wardrobe',icon('wardrobe')],
  ['service="0"','Attendance',glyph(0)],
  ['service="3"','Timetable',glyph(3)],
  ['service="9"','Lost & Found',glyph(9)]
 ];
 return `<section class="sb-launcher">
  <div class="sb-widgets"><div><small>KUALA LUMPUR</small><strong>${time}</strong><span>KL Campus</span></div>
  <button data-app="wear"><small>MY OUTFIT</small>${icon('wardrobe')}<span>${outfit==='compliant'?'ID worn':'No ID'}</span></button></div>
  <div class="sb-launch-icons">${apps.map(([target,title,picture])=>
   '<button '+(target.includes('=')?'data-'+target:'data-app="'+target+'"')+'><i>'+picture+
   (unread&&target==='feed'?'<b>1</b>':'')+'</i>'+title+'</button>').join('')}</div>
  <svg class="sb-city" viewBox="0 0 360 235" aria-hidden="true">
   <circle cx="121" cy="111" r="43" fill="#ffeab0"/>
   <path fill="#66587e" d="M0 117l35-9 40 13 66-12 63 15 74-22 82 16v117H0Z"/>
   <path fill="#39355e" d="M0 131h25v-24h14v31h26V96l19-32v63h14v-11h29v19h35v-22h14V85l-7-14h8l2-36 3 36h8l-7 14v41h58v-17h45v23h74v103H0Z"/>
   <g fill="#16223f">${[208,243].map(x=>'<path transform="translate('+x+' 0)" d="M0 167V71h3V50h4V32h4L13 3l2 29h4v18h4v21h3v96Z"/>').join('')}
   <path d="M228 82h19v6h-19zM0 157h42v-10h23v8h57v-12h12v8h40v-18h32v17h40v-8h41V89h23v34h50v124H0Z"/></g>
   <path d="M208 72h26m9 0h26M208 91h26m9 0h26M0 176h360M0 183h360" stroke="#ffc494" stroke-dasharray="4 3"/>
   <path d="M0 218q55-27 111-12t90-7 159-11v47H0Z" fill="#06102c"/>
  </svg></section>`;
}
