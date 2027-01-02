import {Vector3} from 'three';
import {sandboxEvents} from './contracts.mjs';
import {session,advance,shoot,stompState,rounds,arrows,wave,drinks,request,bullseye,power} from './gamesRules.mjs';
import {stands,buildStand} from './gamesStage.mjs';
import './games.css';

const mode={stomp:'Play Cockroach Stomp',dance:'Dance challenge',bin:'Play Selipar Hoops',shift:'Put on apron'};
const button=(name,key,cls='')=>'<button class="'+cls+'" data-game="'+key+'">'+name+'</button>';
const record=kind=>'tarumt.games.'+kind;
function readBest(kind){
 try{return Math.max(0,Number(localStorage.getItem(record(kind)))||0);}catch{return 0;}
}

export function installGames(ctx){
 const {state,camera,hud}=ctx;
 const stations=stands.map(desc=>({desc,stage:null,anchor:ctx.point(...[desc[0],desc[2],desc[3]])}));
 let stage=null,s=null,screen='',lastHint='',lastScore='',lastFeedback='',lastBeat=-1;
 const panel=document.createElement('section');
 panel.className='cc-games';panel.hidden=true;panel.setAttribute('aria-label','Campus games');
 panel.innerHTML='<div class="cg-title"><div><b></b><span></span></div>'+button('Exit','exit')+'</div>'+
  '<div class="cg-targets"></div><div class="cg-lower"><div class="cg-feedback" role="status"></div><div class="cg-hint"></div><div class="cg-controls"></div></div>';
 hud.append(panel);
 const find=q=>panel.querySelector(q);
 const title=find('b'),score=find('span'),controls=find('.cg-controls'),hint=find('.cg-hint');
 const feedback=find('.cg-feedback'),exit=find('[data-game=exit]'),targets=find('.cg-targets');
 const v=new Vector3();
 function sound(key){
  if(key)state.emit(sandboxEvents.sfx,{key,position:stage.root.position});
 }
 function save(){
  if(!s)return;
  const best=Math.max(s.score,s.best);
  if(best>s.best||s.result)try{localStorage.setItem(record(s.kind),String(best));}catch{}
 }
 function start(next){
  if(!s&&(state.scene.activity||state.scene.phone||state.scene.phase!=='PATROL'))return;
  ctx.lock();state.scene.activity='games';
  stage=next;s=session(next.kind,readBest(next.kind));
  screen=lastHint=lastFeedback=lastScore='';lastBeat=-1;
  panel.hidden=false;panel.dataset.kind=s.kind;
  exit.textContent=s.kind==='shift'?'Hang apron':'Exit';
  title.textContent=stage.title;
  panel.classList.toggle('cg-festival',!!state.scene.festival);
  panel.classList.toggle('cg-still',!!state.scene.reduceMotion);
  stage.tick(0,s,0);draw();
 }
 function finish(quit=true){
  if(!s)return;
  save();
  if(quit&&s.kind==='shift'){
   state.emit('crowdLine',{speaker:'Coworker',text:'Eh, leaving me with the whole queue ah?'});
  }
  stage.tick(0,null,0);panel.hidden=true;
  if(state.scene.activity==='games')state.scene.activity=null;
  stage=s=null;
 }
 function action(input){
  if(!s)return;
  if(input==='exit')return finish();
  if(input==='again'&&s.result){save();start(stage);return;}
  if(s.result)return;
  const name=/^\d$/.test(input)?Number(input):input;
  const tone=shoot(s,name);
  if(tone)sound(tone);
  if(s.result)save();
  draw();
 }
 function openScreen(key){
  screen=key;targets.replaceChildren();controls.replaceChildren();
  if(s.result){
   controls.innerHTML=button('Play again · R','again','cg-primary');
   return;
  }
  switch(s.kind){
   case 'stomp':
    targets.innerHTML=stage.tiles.map((_,i)=>button(i+1,i,'cg-tile')).join('');
    if(s.round===2)controls.innerHTML=button('Duck · C','duck','cg-primary');
    break;
   case 'bin':
    controls.innerHTML='<div class="cg-meter"><i></i><b></b></div>'+button('Toss · Space','throw','cg-primary');
    break;
   case 'dance':
    controls.innerHTML='<div class="cg-meter"><i></i><b></b></div><div class="cg-arrows">'+arrows.map((a,i)=>button(a,i)).join('')+'</div>';
    break;
   case 'shift':
    targets.innerHTML=button('Hang apron','exit','cg-hook')+button('Nudge','nudge','cg-nudge');
    controls.innerHTML='<div class="cg-options">'+s.recipe.map((_,i)=>button('',i)).join('')+'</div>'+
     '<div class="cg-serve">'+button('Spill · X','spill')+button('Nudge · N','nudge')+button('Serve · E','serve','cg-primary')+'</div>';
    break;
  }
 }
 function follow(el,position,dy=0){
  v.copy(position);v.y+=dy;stage.root.localToWorld(v);v.project(camera);
  el.style.left=s.kind==='shift'?'clamp(62px, '+(50+v.x*50)+'%, calc(100% - 62px))':(50+v.x*50)+'%';el.style.top=(50-v.y*50)+'%';
 }
 function draw(){
  const id=s.kind+s.round+!!s.result;
  if(screen!==id)openScreen(id);
  let label='',points='Score '+s.score+'  ·  Best '+Math.max(s.best,s.score);
  if(s.result){
   label=s.result;
  }else if(s.kind==='stomp'){
   const flags=stompState(s);
   points=(s.round+1)+'/5 · '+rounds[s.round]+' · '+Math.ceil(flags.time)+'s · '+s.score+' pts';
   label=flags.red?'RED • Freeze!':flags.flying?'Flying! Duck now!':s.round===4?'GREEN • Stomp now':
    s.round===3?'Slippery! Follow the moving target':'Tap the bug or press its number';
   targets.classList.toggle('cg-red',flags.red);
   for(let i=0;i<9;i++){
    const key=targets.children[i],active=s.round===1?i<6&&!(s.hits&(1<<i)):i===s.tile;
    key.classList.toggle('cg-active',active);
    follow(key,stage.tiles[i].position,.08);
   }
   if(s.round===2)controls.firstChild.textContent=s.duck>s.age?'Ducking…':'Duck · C';
  }else if(s.kind==='bin'){
   label=s.shot?'Watch the rim':'Release inside the green zone';
   points='Round '+(s.round+1)+'/5 · Streak '+s.streak+' · Best '+s.best;
   controls.querySelector('i').style.left=(100*bullseye(s)-10)+'%';
   controls.querySelector('b').style.left=100*(s.shot?s.shot.delta+bullseye(s):power(s))+'%';
  }else if(s.kind==='dance'){
   points='Beat '+(s.index+1)+'/16 · '+s.score+' pts · Best '+s.best;
   label='Hit '+arrows[wave[s.index]]+' in green   ·   Next '+(arrows[wave[s.index+1]]??'finish');
   controls.querySelector('b').style.left=Math.max(0,50+100*(s.age-s.next)/.85)+'%';
   if(s.index!==lastBeat){
    lastBeat=s.index;
    Array.from(controls.querySelectorAll('button')).forEach((el,i)=>el.classList.toggle('cg-primary',i===wave[s.index]));
   }
  }else{
   label=request(s);points='Apron on · Order '+(s.customer+1)+'/6 · RM '+s.score;
   const options=controls.firstChild.children;
   for(let i=0;i<s.recipe.length;i++){
    const choice=drinks[i][s.recipe[i]];
    if(options[i].textContent!==choice)options[i].textContent=choice;
   }
   follow(targets.firstChild,stage.hook);
   follow(targets.lastChild,stage.shop.coworker.root.position,1.4);
   targets.lastChild.hidden=s.wake>s.age;
  }
  if(points!==lastScore)score.textContent=lastScore=points;
  if(label!==lastHint)hint.textContent=lastHint=label;
  const line=s.age<s.until?s.notice:'';
  if(line!==lastFeedback)feedback.textContent=lastFeedback=line;
 }
 const keys={ArrowLeft:0,ArrowUp:1,ArrowDown:2,ArrowRight:3,KeyA:0,KeyW:1,KeyS:2,KeyD:3};
 function key(e){
  if(!s||e.metaKey||e.ctrlKey||e.altKey)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.repeat||e.type!=='keydown')return;
  const c=e.code;
  if(c==='Escape')return action('exit');
  if(c==='KeyR'&&s.result)return action('again');
  if(s.kind==='dance')return action(keys[c]);
  if(c==='Space'&&s.kind==='bin')return action('throw');
  if(c==='KeyC'&&s.kind==='stomp'&&s.round===2)return action('duck');
  if(s.kind==='shift'){
   if(c==='KeyE')return action('serve');
   if(c==='KeyX')return action('spill');
   if(c==='KeyN')return action('nudge');
  }
  if((s.kind==='shift'||s.kind==='stomp')&&/^Digit[1-9]$/.test(c)){
   const index=Number(c.slice(-1))-1;
   if(s.kind==='stomp'||index<4)action(index);
  }
 }
 panel.onclick=e=>{
  if(!(e.target instanceof Element))return;
  const b=e.target.closest('[data-game]');
  if(b instanceof HTMLElement)action(b.dataset.game);
 };
 for(const name of ['keydown','keyup'])window.addEventListener(name,key,true);
 function tick(dt,active){
  if(!active||state.scene.machine==='night'||state.scene.phase!=='PATROL'||s&&state.scene.activity!=='games'){
   finish(false);for(const a of stations)if(a.stage)a.stage.root.visible=false;return;
  }
  for(const a of stations){
   const distance=Math.hypot(a.anchor.x-ctx.player.x,a.anchor.z-ctx.player.z);
   if(distance<25&&!a.stage)a.stage=buildStand(ctx,a.desc);
   const game=a.stage;if(!game)continue;
   if(stage===game){
    const done=!!s.result;
    sound(advance(s,dt));if(!done&&s.result)save();
    game.tick(dt,s,distance);draw();
   }else{
    game.tick(dt,null,distance);
    if(!s&&distance<9&&Math.abs(ctx.player.y-game.root.position.y)<1.8)
     ctx.offer('game-'+a.desc[0]+game.kind,game.kind==='shift'?'Apron · '+game.title:mode[game.kind],game.target,()=>start(game),5.6,1.13,2);
   }
  }
 }
 return {tick,dispose(){
  finish(false);panel.remove();
  for(const type of ['keydown','keyup'])window.removeEventListener(type,key,true);
  for(const a of stations)a.stage?.dispose();
 }};
}
