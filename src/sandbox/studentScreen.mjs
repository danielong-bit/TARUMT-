// Render once into the actual prop texture. The inspection view reuses this same canvas.
export function campusTime(hour){
 const minutes=Math.floor(hour*60+.001)%1440;
 return [Math.floor(minutes/60),minutes%60].map(n=>String(n).padStart(2,'0')).join(':');
}

export function studentScreen(canvas,type,owner,hour){
 const c=canvas.getContext('2d');
 const food=type===1,game=type===2;
 const theme=food?'#008856':game?'#7647ef':'#1164ce';
 const ink='#132339',muted='#62738a',white='#fff',night='#15133e';
 let page=-1,detail=false,score=1250,round=0;
 const rect=(x,y,w,h,r,fill)=>{
  c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
 };
 const label=(text,x,y,size=18,color=ink,weight=600,align='left')=>{
  c.font=weight+' '+size+'px "Segoe UI",system-ui,sans-serif';
  c.fillStyle=color;c.textAlign=align;c.fillText(text,x,y);
 };
 const center=(str,y,size,color,weight)=>label(str,200,y,size,color,weight,'center');
 function status(){
  const color=food?ink:white;
  label(campusTime(hour),35,35,18,color,700);
  for(let i=0;i<4;i++)rect(294+i*6,33-i*3,4,5+i*3,1,color);
  rect(329,22,29,14,4,color);rect(360,26,3,6,1,color);
  rect(351,24,5,10,2,game?night:white);
  rect(145,12,110,31,16,'#04050b');rect(231,20,14,14,7,'#162439');rect(235,23,5,5,3,'#455377');
  rect(132,844,136,5,3,color);
 }
 function student(){
  rect(0,0,400,194,0,'#073774');
  rect(26,71,82,82,41,'#ccdff7');
  label(owner[0],67,127,41,'#154282',700,'center');
  label(owner,128,99,25,white,750);
  label('KL Campus · Student',128,128,17,'#deeaff');
  rect(0,173,400,690,28,white);
  const tile=(x,y,w,h,title,badge,note)=>{
   rect(x,y,w,h,16,'#d1deed');rect(x+1,y+1,w-2,h-2,15,'#f0f4fa');
   rect(x+13,y+14,35,35,10,'#104b99');
   label(badge,x+30,y+39,21,white,600,'center');
   label(title,x+57,y+38,17,ink,650);
   if(note)label(note,x+14,y+81,15,muted,500);
   else label('›',x+w-26,y+40,22,muted);
  };
  tile(15,194,179,102,'Attendance','✓','Today’s attendance');
  tile(206,194,179,102,'Billing','≡','Account summary');
  ['Announcements','Class Timetable','Examination Timetable','Examination Result','Facility Booking','Lost and Found']
   .forEach((title,i)=>tile(15,312+74*i,370,63,title,['◁','▦','▤','✓','⌂','⌕'][i]));
  center('Student  ·  Campus simulation',801,15,muted);
  rect(133,820,134,5,3,ink);
  return 'Student';
 }
 function attendance(){
  rect(0,0,400,126,0,'#104b99');
  label('‹    Student',23,99,23,white,700);
  const topics=['Attendance','Billing','Announcements','Class Timetable','Examination Timetable','Examination Result','Facility Booking','Lost and Found'];
  label(topics[page],24,174,27,ink,750);
  if(page!==0&&page!==3){
   const lines=({1:['No outstanding balance'],2:['Remember your student ID'],4:['No upcoming exams'],5:['No new results'],
    6:['Cyber Centre · Discussion Room','Library · Study Room','TAR UMT Arena · Discussion Room'],7:['Missing phone','Last seen near Gate 1']})[page];
   lines.forEach((str,i)=>{rect(20,212+85*i,360,72,14,white);label(str,36,256+85*i,17);});
   return 'Back to Student';
  }
  rect(23,206,354,165,24,theme);
  label('BACS 2023    /    LECTURE',45,248,16,'#d8ecff',700);
  label('Object Oriented',45,294,30,white,700);
  label('Programming',45,330,30,white,700);
  rect(23,391,354,310,24,white);
  label(detail?'Today’s schedule':'Class check-in',44,440,24);
  const data=detail?[['08:00','Programming · DK X'],['11:00','Lab · Block B'],['14:00','Tutorial · Block D']]:
    [['Student',owner],['Venue','DK X'],['Group','Tutorial 02']];
  data.forEach(([key,value],i)=>{
   const y=499+i*60;
   rect(44,y-33,312,1,0,'#dce5f1');label(key,44,y,18,muted);
   label(value,354,y,19,ink,650,'right');
  });
  rect(43,646,161,35,17,'#fff2cf');label('Pending check-in',56,670,16,'#986114',700);
  return detail?'Back to class':'View timetable';
 }
 function delivery(){
  label('GrabFood',24,106,35,theme,800);
  label('#GF-042',372,102,18,muted,600,'right');
  label('Preparing your food',24,170,31,ink,750);
  label('Pick up in 8–12 min',25,211,21,theme,650);
  for(let i=0;i<4;i++)rect(24+i*90,239,81,7,4,i<2?theme:'#c7dcd6');
  rect(22,278,356,212,22,'#d8eee3');
  for(let i=0;i<4;i++)rect(69+i*74,283,9,202,2,white);
  rect(26,341,347,14,3,white);rect(26,422,347,14,3,white);
  rect(142,342,10,92,5,theme);rect(142,424,159,10,5,theme);
  for(const [x,y] of [[147,347],[299,429]]){
   rect(x-15,y-15,30,30,15,white);rect(x-10,y-10,20,20,10,theme);
  }
  rect(60,294,174,38,17,ink);label('Yum Yum Café',80,320,17,white);
  rect(22,515,356,182,22,white);
  const lines=detail?['1 × Nasi lemak','1 × Teh ais','Total']:['Yum Yum Café','Self pick-up','Order total'];
  const totals=detail?['RM 7.50','RM 2.50','RM 10.00']:['2 items','Counter 3','RM 10.00'];
  lines.forEach((v,i)=>{
   label(v,42,563+51*i,19);label(totals[i],356,563+51*i,18,i===2?theme:muted,600,'right');
  });
  return detail?'Track order':'Order details';
 }
 function tiles(){
  center('TILE DASH',128,46,white,900);
  center('LEVEL  08',166,17,'#d4bdff',700);
  center(score.toLocaleString('en-US'),248,54,'#ffdb65',850);
  rect(18,289,364,364,28,'#29235b');
  const shades=['#46deb6','#fc648e','#f9bd4d','#78a3ff','#af85ff'];
  for(let j=0;j<6;j++)for(let i=0;i<6;i++){
   const x=34+i*56,y=305+j*56;
   const shade=shades[(i*i+j+Math.floor(i*j/2)+round)%5];
   rect(x,y,51,51,13,shade);rect(x+7,y+5,36,6,3,'#ffffff65');
   rect(x+17,y+18,17,17,9,'#ffffff90');
  }
  center('Match three tiles of the same colour',697,17,'#cccaf8');
  return 'Play next move';
 }
 function paint(){
  c.clearRect(0,0,400,860);c.save();c.beginPath();c.roundRect(0,0,400,860,47);c.clip();
  rect(0,0,400,860,0,game?night:food?'#f0f7f4':'#eff4fc');
  const title=game?tiles():food?delivery():page<0?student():attendance();
  if(title!=='Student'){
  rect(23,742,354,64,22,theme);center(title,783,22,white,700);
  }
  status();c.restore();
  return title;
 }
 return {
  owner,title:game?'Tile Dash':food?'GrabFood':'Student intranet',canvas,
  draw(time){hour=time;return paint();},
  press(x=90,y=235){
   if(game){score+=150;round++;}
   else if(food)detail=!detail;
   else if(page<0){
    if(y>=194&&y<=296)page=x<200?0:1;
    else if(y>=312&&y<756)page=Math.floor((y-312)/74)+2;
    detail=page===3;
   }else if(y<=130||page!==0&&page!==3)page=-1;
   else detail=!detail;
   return paint();
  }
 };
}
