export function clockLabel(hour){
 const minutes=Math.round(hour*60)%1440;
 return [Math.floor(minutes/60),minutes%60].map(n=>String(n).padStart(2,'0')).join(':');
}

export function postcardScale(w,h,limit,mobile){
 return Math.min(limit/Math.max(w,h),(mobile?2400:3200)/Math.max(w,h),Math.sqrt((mobile?3500000:6400000)/(w*h)));
}

// Copy the WebGL frame before this task yields. Only the photograph and
// stamp enter the PNG; the viewfinder and controls stay in the document.
export function printCard(source,hour,blur,cssWidth){
 const {width:w,height:h}=source;
 const out=document.createElement('canvas');out.width=w;out.height=h;
 const ctx=out.getContext('2d');
 ctx.drawImage(source,0,0);
 if(blur>0&&'filter' in ctx){
  const layer=document.createElement('canvas');layer.width=w;layer.height=h;
  const fx=layer.getContext('2d');
  fx.filter='blur('+blur*w/cssWidth+'px)';fx.drawImage(source,0,0);fx.filter='none';
  const mask=fx.createLinearGradient(0,0,0,h);
  for(const [pos,c] of [[0,'black'],[.37,'transparent'],[.63,'transparent'],[1,'black']])mask.addColorStop(pos,c);
  fx.globalCompositeOperation='destination-in';fx.fillStyle=mask;fx.fillRect(0,0,w,h);
  ctx.drawImage(layer,0,0);layer.width=0;
 }
 const n=Math.min(w/27,h/22),x=w-n,y=h-n;
 const gradient=ctx.createLinearGradient(0,h-4*n,0,h);
 gradient.addColorStop(0,'transparent');gradient.addColorStop(1,'rgba(1,13,31,.62)');
 ctx.fillStyle=gradient;ctx.fillRect(0,h-4*n,w,4*n);
 ctx.fillStyle='#fffdf7';ctx.textAlign='right';ctx.font='500 '+n*.82+'px Georgia,serif';
 ctx.fillText('TAR UMT · Kuala Lumpur Campus · '+clockLabel(hour),x,y,w-2*n);
 ctx.fillRect(x-n*1.7,y+n*.36,n*1.7,Math.max(1,n*.026));
 return out;
}
export function setupPostcard({button,enter,canOpen,capture}){
 const panel=document.createElement('section');
 panel.id='postcard';panel.hidden=true;panel.setAttribute('aria-label','Postcard camera');
 panel.innerHTML=`<div class="pc-frame"></div><div class="pc-bar">
 <button class="pc-exit" aria-label="Exit photo mode" title="Exit photo mode (Esc)">×</button>
 <label>Tilt blur<input type="range" min="0" max="8" value="0" step=".5"></label>
 <button class="pc-save">Save Postcard</button></div><output aria-live="polite"></output>`;
 document.body.append(panel);
 const exit=panel.querySelector('.pc-exit'),save=panel.querySelector('.pc-save');
 const slider=panel.querySelector('input'),status=panel.querySelector('output');
 if(!('filter' in document.createElement('canvas').getContext('2d')))slider.parentElement.hidden=true;
 let timer;
 const close=()=>{
  if(save.disabled)return;
  panel.hidden=true;document.body.classList.remove('framing');button.focus({preventScroll:true});
 };
 function open(){
  if(!canOpen())return;
  enter();panel.hidden=false;status.textContent='';
  document.body.classList.add('framing');exit.focus({preventScroll:true});
 }
 button.onclick=open;exit.onclick=close;
 slider.oninput=()=>panel.style.setProperty('--defocus',slider.value+'px');
 window.addEventListener('keydown',e=>{
  if(panel.hidden){
   if(e.code!=='KeyO'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||button.parentElement.hidden||
      e.target.closest?.('input,textarea,[contenteditable],dialog')||!canOpen())return;
   e.preventDefault();e.stopImmediatePropagation();open();return;
  }
  if(e.code==='Escape'){e.preventDefault();close();}
  e.stopImmediatePropagation();
 },true);
 save.onclick=async()=>{
  save.disabled=exit.disabled=slider.disabled=true;clearTimeout(timer);
  status.textContent='Developing postcard…';
  try{
   const canvas=await capture(+slider.value);
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
   if(!blob)throw Error('PNG unavailable');
   const a=document.createElement('a');a.download='TAR-UMT-'+Date.now()+'.png';
   a.href=URL.createObjectURL(blob);document.body.append(a);a.click();a.remove();
   setTimeout(()=>URL.revokeObjectURL(a.href),60000);
   status.textContent='Postcard ready · '+canvas.width+' × '+canvas.height;
   canvas.width=0;
  }catch{status.textContent='Could not save. Please try again.';}
  finally{save.disabled=exit.disabled=slider.disabled=false;timer=setTimeout(()=>status.textContent='',3100);}
 };
}
