export const outfits=Object.freeze({
 violator:{shirt:'tee',pants:'shorts',shoes:'selipar',lanyard:false},
 compliant:{shirt:'tee',pants:'trousers',shoes:'trainers',lanyard:true}
});

export function changeKit(player,command){
 switch(command){
  case 'outfit':
   player.outfit=player.outfit==='violator'?'compliant':'violator';
   if(player.held==='id')player.held=null;
   break;
  case 'id':case 'tea':
   player.held=player.held===command?null:command;
   break;
  case 'away':player.held=null;break;
  case 'drink':
   if(player.held!=='tea'||player.tea.elapsed!==null)return false;
   if(!player.tea.remaining)player.tea.remaining=3;
   else player.tea.elapsed=0;
   return true;
  case 'show':
   if(player.held==='selipar'){
    if(player.slippers===1)return false;
    player.slippers=0;
    player.outfit='violator';player.held=null;player.showing=false;return true;
   }
   if(player.held!=='id'&&player.held!=='umbrella')return false;
   player.showing=!player.showing;return true;
  case 'sprint':player.sprint=!player.sprint;return true;
  default:return false;
 }
 player.showing=false;
 if(player.held!=='tea')player.tea.elapsed=null;
 return true;
}
const shortcuts={KeyI:'phone',Digit1:'id',Digit2:'tea',Digit3:'drink',KeyR:'show',KeyQ:'away'};
const icons={
 phone:'<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M10 5h4M11 19h2"/>',
 id:'<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="11" r="2"/><path d="M5 16q3-5 6 0m3-6h5m-5 4h4"/>',
 tea:'<path d="M4 7h16M6 7l2 14h8l2-14m-6 0 2-5h4M7 13q2-2 5 0t5 0"/>'
};
const control=(id,key,text)=>`<button type="button" data-kit="${id}" aria-keyshortcuts="${key}">${icons[id]?
 `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[id]}</svg>`:''}<span>${text}</span><kbd>${key}</kbd></button>`;

export function installKit(state,allowed,crouched,toggleCrouch){
 const hud=document.getElementById('sandbox-hud'),player=state.player;
 const bar=document.createElement('div');bar.className='sb-kit';
 bar.innerHTML=`<div class="sb-held" hidden>${control('show','R','Show ID')}${control('drink','3','Drink')}${control('away','Q','Put away')}</div>
 <div class="sb-items" role="group" aria-label="Phone and inventory">
 ${control('phone','I','Phone')}${control('id','1','ID')}${control('tea','2','Teh Ais')}</div>`;
 hud.append(bar);
 const sprint=document.createElement('button');sprint.type='button';sprint.id='sb-sprint';sprint.textContent='Sprint';
 document.querySelector('#low').before(sprint);
 const get=name=>/** @type {HTMLButtonElement} */(bar.querySelector('[data-kit='+name+']'));
 function sync(){
  get('phone').setAttribute('aria-expanded',String(!!state.scene.phone));
  for(const item of ['tea','id'])get(item).setAttribute('aria-pressed',String(player.held===item));
  get('show').hidden=!player.borrowed&&(!['id','selipar','umbrella'].includes(player.held)||
   (player.held==='selipar'&&player.slippers===1));
  get('show').querySelector('span').textContent=player.borrowed?'View phone':
   player.held==='selipar'?'Wear pair':player.held==='umbrella'?(player.showing?'Fold':'Open'):player.showing?'Lower ID':'Show ID';
  const drink=get('drink');
  drink.hidden=player.held!=='tea';
  drink.disabled=player.tea.elapsed!==null;
  drink.querySelector('span').textContent=drink.disabled?'Sipping…':player.tea.remaining?'Drink':'Refill';
  get('away').hidden=!player.held;
  get('away').parentElement.hidden=!player.held&&!player.borrowed;
  sprint.setAttribute('aria-pressed',String(player.sprint));
 }
 function act(command){
  if(hud.hidden||!allowed()||document.querySelector('dialog[open]'))return false;
  if(command==='phone'){state.emit('phone');return true;}
  if(player.borrowed&&command==='show'){state.emit('inspect');return true;}
  if(command==='show'&&player.held==='tea')command='drink';
  if(player.borrowed&&command==='id'){
   state.emit('subtitle',{speaker:'Hands full',text:'Return the phone or find a bin.'});return true;
  }
  if(command==='sprint'&&crouched()){
   toggleCrouch();
   if(crouched())return false;
  }
  if(!changeKit(player,command))return false;
  if(command==='drink'&&player.tea.elapsed===null)
   state.emit('subtitle',{speaker:'Teh Ais',text:'Fresh bag, extra ice!',duration:1.2});
  if(command==='outfit')state.emit('subtitle',{speaker:'Outfit',text:player.outfit==='violator'?
   'Shorts · Selipar · No ID':'Long pants · Trainers · Student ID',duration:1.55});
  state.emit('kit',command);sync();return true;
 }
 const off=state.on('wardrobe',name=>{if(outfits[name]&&name!==player.outfit)act('outfit');});
 const refresh=state.on('phoneSync',sync);
 const sip=state.on('sipEnd',sync);
 bar.onclick=e=>{if(!(e.target instanceof Element))return;const b=e.target.closest('[data-kit]');if(b instanceof HTMLElement)act(b.dataset.kit);};
 sprint.onclick=()=>act('sprint');sync();
 return {
  key(e){
   if(e.ctrlKey||e.metaKey||e.altKey||e.repeat||!shortcuts[e.code])return false;
   return act(shortcuts[e.code]);
  },
  reset(){if(player.sprint){player.sprint=false;sync();}},
  dispose(){off();refresh();sip();bar.remove();sprint.remove();}
 };
}
