import {writeLocal} from './phoneStorage.mjs';
const key='tarumt.phone.wallpaper.1';
function apply(device,url){
 if(!device)return;
 if(url&&/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(url)){
  device.style.setProperty('--wall','url("'+url+'")');
  device.dataset.wall='yes';
 }else{
  device.style.removeProperty('--wall');
  delete device.dataset.wall;
 }
}
export function restoreWallpaper(device){
 try{apply(device,localStorage.getItem(key));}catch{}
}
export async function wallpaper(button,src){
 const phone=button.closest('.sb-phone'),msg=button.closest('.sg-photo').querySelector('span');
 button.disabled=true;
 try{
  if(!src){
   localStorage.removeItem(key);apply(phone,null);msg.textContent='Campus wallpaper restored';
   return;
  }
  const img=new Image();img.src=src;await img.decode();
  const c=document.createElement('canvas'),scale=Math.min(1,1024/Math.max(img.width,img.height));
  c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);
  c.getContext('2d').drawImage(img,0,0,c.width,c.height);
  const url=c.toDataURL('image/jpeg',.83);
  if(!writeLocal(key,url))throw Error('Full');
  apply(phone,url);msg.textContent='Wallpaper set';
 }catch{msg.textContent='Couldn’t save wallpaper';}
 finally{button.disabled=false;}
}
