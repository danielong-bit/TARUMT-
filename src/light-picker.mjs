import {nextLight,lightPreset} from './overview/clock.mjs';
import {icon} from './overview/icons.mjs';
import {withLightFade} from './light-transition.mjs';

const choices={auto:['clock','Auto'],day:['sun','Day'],dusk:['sunset','Afterglow'],night:['moon','Night']};
export function malaysiaTime(now=Date.now()){
 return new Date(now+8*3600000).toISOString().slice(11,16)+' MYT';
}
let selected='auto';
const views=[];
export function showLightMode(mode){
 selected=mode;
 const [glyph,label]=choices[mode];
 for(const {trigger,menu} of views){
  if(trigger.dataset.mode!==mode){
   trigger.dataset.mode=mode;
   trigger.innerHTML=icon(glyph)+'<span>'+label+'</span>'+icon('arrow');
   trigger.title='Time of day · '+label;
   trigger.setAttribute('aria-label',trigger.title);
  }
  for(const b of menu.children)b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
 }
}
function mount(trigger,menu){
 trigger.classList.add('time-trigger');menu.classList.add('time-menu');
 views.push({trigger,menu});
 for(const [key,[glyph,name]] of Object.entries(choices)){
  const item=menu.querySelector('#oa-'+key)||document.createElement('button');
  item.type='button';item.dataset.mode=key;
  item.innerHTML=icon(glyph)+name+(key==='auto'?'<small></small>':'')+icon('check');
  item.setAttribute('aria-label',name);
  if(!item.parentNode)menu.append(item);
 }
 const time=menu.querySelector('small');
 const refresh=()=>{time.textContent=malaysiaTime();};
 refresh();trigger.addEventListener('click',refresh);
 setInterval(()=>{if(!menu.hidden)refresh();},10000);
 showLightMode(selected);
}
export function installPicker(trigger,menu,disclose){
 if(menu.id==='oa-lights')mount(trigger,menu);
 if(menu.id!=='walk-actions')return;
 const picker=menu.querySelector('#oa-time');
 if(!picker)return;
 picker.parentElement.hidden=true;
 const holder=document.createElement('div');holder.id='walk-clock';
 holder.innerHTML='<button type="button"></button><div id="walk-times" hidden></div>';
 document.body.append(holder);
 const button=holder.firstChild,list=holder.lastChild;
 // Keep the existing L shortcut and the toolbar on the same selection path.
 document.addEventListener('keydown',e=>{
  if(e.code!=='KeyL'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||e.defaultPrevented||
    !holder.getClientRects().length||document.querySelector('dialog[open]')||
    e.target.closest?.('input,textarea,select,[contenteditable]'))return;
  const current=picker.value||selected;
  const mode=nextLight({hour:lightPreset(current).hour,sync:current==='auto'});
  e.preventDefault();e.stopPropagation();
  list.querySelector('[data-mode="'+mode+'"]').click();
 },true);
 mount(button,list);disclose(button,list);
 button.addEventListener('click',()=>showLightMode(picker.value||selected));
 for(const item of list.children)item.onclick=()=>{
  const mode=item.dataset.mode;
  // Return from e.g. 16:30 rain to ordinary Day even though both show the sun.
  if(mode===picker.value&&(!picker.dataset.machine||mode==='auto'))return;
  picker.value=mode;
  withLightFade(()=>picker.dispatchEvent(new Event('change')));
  button.focus({preventScroll:true});
 };
}
