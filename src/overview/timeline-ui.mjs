const phases=[['2025','Before','Open field'],['2025','After','Under construction'],['2026','Present','TAR UMT Arena']];
export function bindTimeline(root,model,schedule,motion){
 if(!model.timeline)return ()=>{};
 const rail=document.createElement('div');
 rail.id='oa-timeline';
 rail.setAttribute('role','group');
 rail.setAttribute('aria-label','Arena timeline · illustrated map views');
 rail.innerHTML='<i aria-hidden="true"></i>'+phases.map(([year,name,detail],i)=>
  `<button type="button" data-year="${i}" title="${year} · ${detail}${i<2?' (illustration)':''}" aria-label="${year} ${name} · ${detail}">
    <b>${year}</b> ${name}</button>`).join('')+'<output role="status" aria-atomic="true"></output>';
 root.append(rail);
 const buttons=rail.querySelectorAll('button'),toast=rail.querySelector('output');
 let clear;
 function select(i,reset=false){
  const wave=model.timeline;
  if(!reset&&wave.selected===i)return;
  const [year,name,detail]=phases[i];
  wave.change(i,performance.now()/1000,reset||motion.reduceMotion);
  rail.style.setProperty('--step',i);
  buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(i===n)));
  root.classList.toggle('oa-history',i!==2);
  clearTimeout(clear);
  toast.hidden=reset;
  if(reset){toast.textContent='';return;}
  toast.innerHTML=`<strong>${year} · ${name}</strong><span>${detail}${i===2?'':' · Illustration'}</span>`;
  clear=setTimeout(()=>{toast.hidden=true;},2400);
  schedule();
 }
 buttons.forEach((b,i)=>b.onclick=()=>select(i));
 const reset=()=>select(2,true);
 reset();
 return reset;
}
