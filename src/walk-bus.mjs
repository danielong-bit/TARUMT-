import {busSchedulePanel} from './overview/bus-schedule-panel.mjs';

export function walkTimetable(button,prepare){
 const dialog=document.createElement('dialog');
 dialog.id='walk-bus';dialog.setAttribute('aria-label','Campus shuttle timetable');
 document.body.append(dialog);
 let stop;
 button.onclick=()=>{
  if(dialog.open)return;
  prepare();
  stop=busSchedulePanel({panel(id,title,html){
   dialog.innerHTML='<header><strong>'+title+'</strong><button aria-label="Close timetable">×</button></header>'+html;
   dialog.querySelector('button').onclick=()=>dialog.close();
   return dialog;
  }});
  dialog.showModal();
 };
 dialog.onclose=()=>{stop?.();stop=null;};
 dialog.onkeydown=e=>e.stopPropagation();
 dialog.onclick=e=>{
  if(e.target!==dialog)return;
  const b=dialog.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
 };
}
