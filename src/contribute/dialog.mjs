import {icon} from '../overview/icons.mjs';
import {categories,compressPhoto,destination,submitContribution,pendingTips,removeTip} from '../services/contributionService.js';
import {general,builderCredits} from './landmarks.mjs';

let current;
export const contributing=()=>!!current?.open;
function element(tag,parent,content,cls=''){
 const el=document.createElement(tag);el.className=cls;el.textContent=content;parent.append(el);return el;
}
function button(parent,text,handler,cls=''){
 const b=element('button',parent,text,cls);b.type='button';b.onclick=handler;return b;
}
function sheet(title,after){
 const dialog=current=document.createElement('dialog');dialog.className='tip-sheet';
 dialog.setAttribute('aria-labelledby','tip-title');
 dialog.innerHTML='<header>'+icon('spark')+'<h2 id="tip-title">'+title+'</h2></header>';
 const close=button(dialog.firstChild,'×',()=>dialog.close(),'tip-close');
 close.setAttribute('aria-label','Close');
 dialog.onkeydown=e=>e.stopPropagation();
 dialog.onclose=()=>{dialog.remove();after?.();};
 document.body.append(dialog);dialog.showModal();return dialog;
}
function saveFile(tip){
 const a=document.createElement('a');
 a.download='campus-tip-'+tip.id+'.json';
 a.href=URL.createObjectURL(new Blob([JSON.stringify(tip,null,2)],{type:'application/json'}));
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
}
function receipt(parent,result){
 parent.replaceChildren();
 const done=result.status==='sent';
 element('h3',parent,done?'Thanks! Your tip is queued for review & credit.':'Saved on this device only');
 element('p',parent,done?'The map team will check your update before publishing it.':
  'You can export this tip from Campus Builders or retry when a submission service is available.');
 if(!done)button(parent,'Export tip',()=>saveFile(result.tip));
 button(parent,'Done',()=>current.close(),'tip-primary').focus();
}
export function openContribution(spot=general,{onClose,annotate}={}){
 if(contributing())return;
 let next=onClose,busy=false,selected=spot;
 const dialog=sheet('Help Map Campus',()=>next?.());
 const form=element('form',dialog,'');
 form.innerHTML=`<div class="tip-target">${icon('fold')}<strong></strong></div>
 <input hidden name="website" autocomplete="off">
 <fieldset><legend>What can you add?</legend>
 <div class="tip-grid">${Object.entries(categories).map(([id,[glyph,name]])=>
  '<label><input type="radio" name="category" value="'+id+'">'+icon(glyph)+'<span>'+name+'</span></label>').join('')}</div>
 </fieldset>
 <label>Short note<textarea name="note" required maxlength="480" rows="3"></textarea></label>
 <label hidden>Reference photo<input type="file" accept="image/jpeg,image/png,image/webp" name="photo">
 <small>Use your own photo. Avoid identifiable people and private information.</small></label>
 <label>Credit handle <small>· Optional</small><input name="handle" maxlength="48" placeholder="Name or @Instagram" autocomplete="off">
 <small>We’ll credit you on the map if your tip is published.</small></label>
 <p role="status"></p><button class="tip-primary" type="submit"></button>`;
 const {category,note,photo,handle,website}=form.elements;
 const send=form.querySelector('[type="submit"]'),status=form.querySelector('[role="status"]');
 const target=form.querySelector('.tip-target');
 const label=target.querySelector('strong');
 function update(){
  label.textContent=selected.locationName;target.dataset.locationId=selected.locationId;
  note.placeholder=categories[category.value][2];
  photo.required=category.value==='photo';photo.parentNode.hidden=!photo.required;
 }
 if(spot.locationId!==general.locationId){
  const change=button(target,general.locationName,()=>{
   selected=selected===spot?general:spot;change.textContent=selected===spot?general.locationName:'Use original spot';update();
  });
 }
 category.value=spot.kind==='bus'?'bus':spot.kind==='food'||spot===general?'shops':'indoor';
 for(const radio of category)radio.onchange=update;
 update();
 const hasTarget=!!destination();
 send.textContent=hasTarget?'Submit for review':'Save on this device';
 if(!hasTarget)status.textContent='Offline collection · Export your tip to share it with the map team.';
 if(annotate)button(form,'Mark a screenshot instead',()=>{next=annotate;dialog.close();},'tip-secondary');
 dialog.oncancel=e=>{if(busy)e.preventDefault();};
 form.onsubmit=async e=>{
  e.preventDefault();if(busy)return;
  const file=photo.required?photo.files[0]:null;
  const {locationId,locationName,x,z}=selected;
  const data={locationId,locationName,x,z,category:category.value,note:note.value,handle:handle.value,website:website.value};
  busy=true;form.inert=true;dialog.querySelector('.tip-close').disabled=true;
  try{
   if(file){status.textContent='Optimizing photo…';data.photo=await compressPhoto(file);}
   status.textContent=hasTarget?'Sending…':'Saving…';
   const result=await submitContribution(data);
   form.inert=false;receipt(form,result);
  }catch(error){status.textContent=error.message;}
  finally{busy=false;form.inert=false;dialog.querySelector('.tip-close').disabled=false;}
 };
}
export function spotFooter(parent,spot,options){
 parent.querySelector('.tip-footer')?.remove();
 const foot=element('footer',parent,'','tip-footer'),mapping=spot.status==='unmapped';
 if(mapping)element('p',foot,'Area currently being mapped — have photos or floor info for '+spot.locationName+'? Help unlock it!');
 button(foot,mapping?'Help unlock '+spot.locationName+' →':'Missing details or outdated? Help improve this spot →',()=>openContribution(spot,options));
 if(spot.contributors?.length)element('small',foot,'Data contributed by '+spot.contributors.join(', '));
}
export async function openBuilders(places){
 if(contributing())return;
 const dialog=sheet('Campus Builders');
 const credits=builderCredits(places);
 if(!credits.size)element('p',dialog,'Be the first to help. Published tips with a credit handle will appear here.');
 for(const [handle,spots] of credits){
  const row=element('article',dialog,'');element('strong',row,handle);element('small',row,[...spots].join(' · '));
 }
 button(dialog,'Help Map Campus',()=>{dialog.close();openContribution();},'tip-primary');
 const list=element('section',dialog,'');
 element('h3',list,'Saved on this device');
 try{
  const tips=await pendingTips();
  if(!tips.length)element('small',list,'No pending tips');
  for(const tip of tips){
   const row=element('article',list,'');
   element('strong',row,tip.locationName);element('p',row,tip.note);
   if(tip.photo)element('small',row,'Reference photo attached');
   const status=element('small',row,'');status.setAttribute('role','status');
   const controls=element('div',row,'');
   if(destination())button(controls,'Retry',async()=>{
    controls.inert=true;status.textContent='Sending…';
    try{
     const result=await submitContribution(tip,{retry:true});
     if(result.status==='sent'){controls.remove();status.textContent='Sent for review.';}
     else status.textContent='Delivery unconfirmed. Still saved here.';
    }catch(e){status.textContent=e.message;}finally{controls.inert=false;}
   });
   button(controls,'Export',()=>saveFile(tip));
   const del=button(controls,'Delete',async()=>{
    if(del.textContent==='Delete'){del.textContent='Confirm delete';return;}
    try{await removeTip(tip.id);row.remove();}catch{status.textContent='Unable to remove this tip.';}
   });
  }
 }catch{element('small',list,'Browser storage unavailable.');}
}
