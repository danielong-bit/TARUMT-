// Pure game clocks. Only the walking simulation advances them.
export const rounds=['Just One','Moving House','Flying Mode','Slippery Floor','Who Moves First'];
export const drinks=[['Teh Ice','Milo Ais'],['Less ice','Extra ice'],['Biasa','Kurang Manis'],['Plain','Pearls']];
export const arrows=['←','↑','↓','→'];
export const wave=[3,0,1,2,1,3,2,0,3,1,0,2,3,2,1,0];

export function session(kind,best=0){
 const s={kind,best,age:0,round:0,score:0,notice:'',until:0,result:'',next:0};
 if(kind==='stomp')Object.assign(s,{hits:0,duck:0,tile:0});
 if(kind==='bin')Object.assign(s,{streak:0,shot:null,distance:0});
 if(kind==='dance')Object.assign(s,{index:0,next:2,combo:0});
 if(kind==='shift')Object.assign(s,{recipe:[0,0,0,0],served:0,customer:0,wake:0,spill:0});
 return s;
}
export function order(s){
 const n=s.customer;
 return [n%2,(n>>1)%2,(n^(n>>2))%2,1-(n>>1)%2];
}
export function request(s){return order(s).map((choice,i)=>drinks[i][choice]).join(' · ');}
export function cue(s,text,seconds=1.3){
 s.notice=text;s.until=s.age+seconds;
}
function end(s,text){
 s.result=text;s.best=Math.max(s.best,s.score);
}
export function stompState(s){
 const age=s.age-s.next,flight=(age+2.7)%3.6;
 const slide=s.round===3;
 return {age,need:[1,6,4,5,5][s.round],time:Math.max(0,[18,21,23,19,18][s.round]-age),
  red:s.round===4&&age%3.1>1.92,flying:s.round===2&&flight>2.66,phase:flight,slide};
}
export function bugAt(s,i){
 const {age,red,slide,flying,phase}=stompState(s);
 // Freeze the chase during the red beat. Phase resumes continuously on green.
 const motion=s.round===4?Math.floor(age/3.1)*1.92+Math.min(age%3.1,1.92):age;
 const a=i*2.4+motion*(slide?2.5:1.8);
 const n=s.round===1?i:s.tile,x=(n%3-1)*.62,z=(Math.floor(n/3)-1)*.62;
 return {x:x+Math.sin(a)*.18,z:z+Math.cos(a*1.4)*.18,y:flying?.54*Math.sin((phase-2.66)/.94*Math.PI):0,red};
}
export function power(s){return .5-.5*Math.cos((s.age-s.next)*(2.65+s.round*.26));}
export function bullseye(s){return .33+.12*s.round;}
export function shoot(s,input){
 if(s.result)return;
 if(s.kind==='stomp'){
  const {red,flying,need}=stompState(s);
  if(input==='duck'){
   if(s.age<s.duck)return;
   s.duck=s.age+.95;cue(s,'Duck!',.5);return 'hit';
  }
  if(!Number.isInteger(input))return;
  if(red){end(s,'Caught moving on red!');return 'slap';}
  if(flying&&s.duck<s.age){end(s,'It flew straight at you!');return 'slap';}
  if(flying){cue(s,'Wait for landing',.45);return;}
  if(s.round===2&&!s.dodged){cue(s,'Duck as it swoops!',.5);return;}
  if(s.round===3&&s.age<s.slip){cue(s,'Slipping!',.28);return;}
  if(s.round===1?input>=6||input<0||s.hits&(1<<input):input!==s.tile){
   cue(s,'Missed lah!',.38);return 'slap';
  }
  if(s.round===1)s.hits|=1<<input;
  if(s.round===3)s.slip=s.age+.48;
  s.score++;s.cleared=(s.cleared??0)+1;
  s.tile=(s.tile+5+s.score%3)%9;
  if(s.cleared>=need){
   if(s.round===4)end(s,'All five rounds cleared!');
   else{s.next=s.age;s.round++;s.cleared=s.hits=0;cue(s,rounds[s.round],.7);}
  }
  return 'crunch';
 }
 if(s.kind==='bin'){
  if(s.shot||input!=='throw')return;
  const delta=power(s)-bullseye(s);
  s.shot={start:s.age,delta,hit:Math.abs(delta)<=.10};return 'slap';
 }
 if(s.kind==='dance'){
  if(!Number.isInteger(input)||s.pressed)return;
  const diff=Math.abs(s.age-s.next);
  if(diff>.38)return;
  s.pressed=true;
  if(wave[s.index]!==input){s.combo=0;cue(s,'Other foot!',.44);return 'slap';}
  s.combo++;s.score+=diff<=.18?2:1;cue(s,(diff<=.18?'Perfect':'Good')+' × '+s.combo,.44);return 'ping';
 }
 if(s.kind==='shift'){
  if(Number.isInteger(input)){s.recipe[input]^=1;return 'hit';}
  if(input==='nudge'){s.wake=s.age+6;cue(s,'Okay lah, phone away. I’ll help!');return 'hit';}
  if(input==='spill'){
   s.spill=s.age+2.4;cue(s,'Aiyo, my tutorial notes!');return 'splash';
  }
  if(input!=='serve')return;
  const correct=order(s).every((v,i)=>s.recipe[i]===v);
  const tip=s.age<s.wake?2:1;
  if(correct){s.score+=tip;s.served++;cue(s,'Sedap! +RM '+tip);}
  else cue(s,'Boss, wrong order lah!');
  s.customer++;
  if(s.customer===6)end(s,s.served+'/6 orders right · RM '+s.score+' tips');
  return correct?'ping':'slap';
 }
}
export function advance(s,dt){
 if(s.result)return;
 const wasFlying=s.kind==='stomp'&&stompState(s).flying;
 s.age+=dt;
 if(s.kind==='stomp'){
  const {time,flying,phase}=stompState(s);
  if(!time)end(s,'Time’s up!');
  else if(flying&&phase>3.37&&(!wasFlying||s.duck<s.age))end(s,'Duck when it flies!');
  else if(wasFlying&&!flying)s.dodged=true;
 }else if(s.kind==='bin'&&s.shot&&s.age-s.shot.start>=.86){
  const {hit,delta}=s.shot;
  s.shot=null;s.next=s.age;
  if(!hit){end(s,delta<0?'Too short!':'Over the bin!');return 'slap';}
  s.score++;s.streak++;s.best=Math.max(s.best,s.streak);
  if(s.round===4)end(s,'Five in a row!');
  else{s.round++;cue(s,'Masuk! Bin moving back…',.86);}
  return 'ping';
 }else if(s.kind==='dance'&&s.age>=s.next+.38){
  if(!s.pressed){s.combo=0;cue(s,'Miss',.26);}
  s.index++;s.next+=.85;s.pressed=false;
  if(s.index===wave.length)end(s,'Encore? '+s.score+' / '+wave.length*2);
  return 'hit';
 }
}
