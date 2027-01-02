const fileName='tarumt-confessions.png';
// Fit the complete portrait in a 4:5 poster. The photograph never gets cropped.
export async function renderCard({src,place,text,replies,likes}){
 const image=new Image();
 image.src=src;await image.decode();
 const canvas=document.createElement('canvas');
 canvas.width=1080;canvas.height=1350;
 const c=canvas.getContext('2d');
 function round(x,y,w,h,r,color){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=color;c.fill();
 }
 function line(value,x,y,size,weight,color='#12171d',width=940){
  c.font=weight+' '+size+'px system-ui,sans-serif';c.fillStyle=color;
  c.fillText(String(value),x,y,width);
 }
 try{
  round(0,0,1080,1350,0,'#eef1f5');
  round(26,26,1028,1298,46,'white');
  round(66,62,88,88,44,'#10151c');
  line('@',83,122,56,730,'white');
  line('TAR UMT Confessions',176,98,37,760);
  line('@tarumt.confessions',176,139,27,500,'#606875');
  line('📍 '+(place||'Gate 1'),736,112,29,630,'#364256',270);
  line(text,68,212,36,610);
  c.save();
  round(220,248,640,800,32,'#e5e7eb');c.clip();
  c.drawImage(image,220,248,640,800);c.restore();
  line('♥',68,1105,40,700,'#e33458');
  line(likes+' likes',118,1104,31,700);
  replies.slice(0,2).forEach((msg,i)=>{
   const y=1161+47*i;
   line(i?'tehping':'kai_kl',68,y,29,740);
   line(msg,205,y,29,470,'#202630',790);
  });
  round(66,1247,946,2,0,'#e5e7eb');
  line('TAR UMT Campus Chaos',68,1298,25,690,'#506072');
  return await new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('PNG')),'image/png'));
 }finally{canvas.width=canvas.height=0;}
}

export async function shareCard(button,data){
 if(button.disabled)return;
 button.disabled=true;
 let result='Save / Share';
 try{
  const blob=await renderCard(data);
  const share={files:[new File([blob],fileName,{type:'image/png'})]};
  if(matchMedia('(pointer: coarse)').matches&&navigator.share){
   try{if(navigator.canShare?.(share)){await navigator.share(share);result='Shared';return;}}
   catch(e){if(e.name==='AbortError')return;}
  }
  const url=URL.createObjectURL(blob);
  try{
   const a=document.createElement('a');a.href=url;a.download=fileName;
   document.body.append(a);a.click();a.remove();
   result='Saved to device';
  }finally{setTimeout(()=>URL.revokeObjectURL(url),0);}
 }catch{result='Try again';}
 finally{
  const device=button.closest('.sb-phone');
  if(device&&result!=='Save / Share'){
   device.querySelector('.cf-receipt')?.remove();
   const toast=document.createElement('span');
   toast.className='cf-receipt';toast.setAttribute('role','status');toast.textContent=result;
   device.append(toast);setTimeout(()=>toast.remove(),1850);
  }
  button.textContent=result;
  button.disabled=false;
  if(result!=='Save / Share')setTimeout(()=>button.textContent='Save / Share',1900);
 }
}
