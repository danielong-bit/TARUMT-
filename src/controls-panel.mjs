import {installPicker} from './light-picker.mjs';
// A disclosure keeps ordinary button navigation and tab order. Don't trap
// focus or take over the game's Escape shortcut when the panel is closed.
export function controlPanel(trigger,box){
 installPicker(trigger,box,controlPanel);
 trigger.setAttribute('aria-controls',box.id);
 const setOpen=open=>{
  box.hidden=!open;
  trigger.setAttribute('aria-expanded',String(open));
 };
 setOpen(false);
 trigger.onclick=()=>setOpen(box.hidden);
 const outside=e=>{
  if(!box.hidden&&!trigger.contains(e.target)&&!box.contains(e.target))setOpen(false);
 };
 document.addEventListener('pointerdown',outside,true);
 document.addEventListener('focusin',outside);
 document.addEventListener('keydown',e=>{
  if(box.hidden||e.key!=='Escape')return;
  e.preventDefault();e.stopPropagation();setOpen(false);trigger.focus({preventScroll:true});
 },true);
 box.addEventListener('click',e=>{
  if(!e.target.closest('button'))return;
  if(box.contains(document.activeElement))trigger.focus({preventScroll:true});
  setOpen(false);
 });
 return ()=>setOpen(false);
}
