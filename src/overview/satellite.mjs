import {localLoading} from '../loading/loading.mjs';
import {button} from './tools.mjs';
import {perimeter} from './perimeter.mjs';
import {imagery,screenMatrix,visibleTiles} from './registration.mjs';

const service='https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer';
const fields=[['east','Shift east',-500,500,.5,' m'],['north','Shift north',-650,650,.5,' m'],['angle','Rotation',-180,180,.1,'°'],['scale','Scale',15,400,1,'%']];
const range=(id,title,min,max,step)=>'<label>'+title+'<input id="oa-sat-'+id+'" type="range" min="'+min+'" max="'+max+'" step="'+step+'"><output></output></label>';
export const satelliteControls='<div class="oa-choice">'+button('satellite','layers','Satellite comparison')+button('campus-fit','','Full campus')+button('arena-fit','','Arena')+'</div>'+
 '<div id="oa-sat-controls" hidden>'+range('opacity','Imagery opacity',0,100,1)+'<div id="oa-sat-info"><small role="status" id="oa-sat-status"></small>'+button('sat-retry','','Retry')+'</div>'+
 '<details><summary>Calibrate imagery · Import screenshot</summary><div class="oa-choice">'+button('sat-esri','','Esri satellite')+button('sat-local','','Local image')+button('sat-reset','','Reset calibration')+'</div>'+
 '<input id="oa-sat-file" hidden type="file" accept="image/png,image/jpeg,image/webp"><small id="oa-sat-hint" role="status">Only imagery moves · Buildings and roads stay unchanged</small>'+
 fields.map(f=>range(...f)).join('')+'</details></div>';

export function satelliteLayer({el,camera}){
 const layer=document.createElement('div'),credit=document.createElement('a');
 layer.className='oa-satellite';layer.setAttribute('aria-hidden','true');
 credit.className='oa-credit oa-imagery';credit.href=service;credit.target='_blank';credit.rel='noopener noreferrer';
 credit.textContent='Esri · Vantor · Earthstar Geographics · GIS User Community';
 el('stage').prepend(layer);el('stage').after(credit);
 const toggle=el('satellite'),controls=el('sat-controls'),status=el('sat-status'),retry=el('sat-retry'),file=el('sat-file'),hint=el('sat-hint'),opacity=el('sat-opacity'),tiles=new Map();
 let enabled=false,closed=false,local=null,initial=imagery,fit={...imagery},req=0,pending=null,lastView='',timer;
 const feedback=(m,fail=false)=>{if(status.textContent!==m)status.textContent=m;retry.hidden=!fail;};
 const waiting=()=>{if(!status.querySelector('.kl-local'))localLoading(status,'Loading Esri imagery…');retry.hidden=true;};
 function updateStatus(){
  if(!enabled||local||closed||!camera.pose().flat)return;
  const loaded=[...tiles.values()].filter(i=>i.complete);
  if(!tiles.size)feedback('Outside imagery bounds · Select Full campus to return');
  else if(loaded.some(i=>!i.naturalWidth))feedback('Imagery incomplete · You can import a screenshot',true);
  else if(loaded.length<tiles.size)waiting();
  else feedback(fields.some(([k])=>fit[k]!==imagery[k])?'Esri · Manual calibration':'Esri · Arena-aligned approximate position');
 }
 const clear=()=>{clearTimeout(timer);lastView='';for(const i of tiles.values())i.onload=i.onerror=null;tiles.clear();layer.replaceChildren();};
 function load(vis){
  const keep=new Set(vis.map(t=>t.key));
  for(const [k,i] of tiles)if(!keep.has(k)){i.onload=i.onerror=null;i.remove();tiles.delete(k);}
  for(const {key,x,y,size} of vis){
   if(tiles.has(key))continue;
   const img=new Image();img.alt='';img.referrerPolicy='no-referrer';
   Object.assign(img.style,{left:x+'px',top:y+'px',width:size+'px',height:size+'px',visibility:'hidden'});
   img.onload=()=>{img.style.visibility='visible';updateStatus();};img.onerror=updateStatus;
   tiles.set(key,img);layer.append(img);img.src=service+'/tile/'+key;
  }
  updateStatus();
 }
 function paint(project){
  if(!enabled)return;const flat=camera.pose().flat;
  layer.hidden=!flat;credit.hidden=!flat||!!local||opacity.value==='0';
  if(!flat){clearTimeout(timer);lastView='';feedback('Paused · Select 2D to resume comparison');return;}
  const m=screenMatrix(project,fit);layer.style.transform='matrix('+m.join(',')+')';
  if(local){feedback('Local screenshot · Visible only in this comparison');return;}
  const view=m.join(',')+','+innerWidth+','+innerHeight;if(lastView===view)return;lastView=view;
  clearTimeout(timer);timer=setTimeout(()=>load(visibleTiles(m,innerWidth,innerHeight)),90);
 }
 function activate(on){enabled=on;controls.hidden=layer.hidden=!on;credit.hidden=true;toggle.setAttribute('aria-pressed',on);if(on)camera.view({},true);else{clearTimeout(timer);lastView='';}}
 function reset(){
  fit={...initial};
  for(const [k,,,,,u] of fields){
   const inp=el('sat-'+k);inp.value=fit[k];const show=()=>inp.nextElementSibling.value=inp.value+u;show();
   inp.oninput=()=>{show();fit[k]=Number(inp.value);paint(camera.project);};
  }
  camera.schedule();
 }
 const discard=()=>{if(local)URL.revokeObjectURL(local.src);local=null;},cancel=()=>{req++;if(pending)URL.revokeObjectURL(pending);pending=null;};
 toggle.onclick=()=>activate(!enabled);el('campus-fit').onclick=()=>camera.frame(perimeter,true,6000);el('arena-fit').onclick=()=>camera.frame([[-54,-65],[66,66]]);
 opacity.value=55;opacity.oninput=()=>{layer.style.opacity=opacity.value/100;opacity.nextElementSibling.value=opacity.value+'%';credit.hidden=!enabled||!!local||!camera.pose().flat||opacity.value==='0';};opacity.oninput();
 retry.onclick=()=>{clear();camera.schedule();};el('sat-reset').onclick=reset;el('sat-local').onclick=()=>file.click();
 el('sat-esri').onclick=()=>{cancel();clear();discard();initial=imagery;reset();hint.textContent='Only imagery moves · Buildings and roads stay unchanged';waiting();};
 file.onchange=async()=>{
  const src=file.files[0];file.value='';if(!src)return;cancel();const tok=req;
  if(!/^image\/(jpeg|png|webp)$/.test(src.type)||src.size>16*1024*1024){hint.textContent='Choose a JPG, PNG or WebP image under 16 MB';return;}
  const img=new Image();img.alt='';localLoading(hint,'Loading imagery…');img.src=pending=URL.createObjectURL(src);
  try{
   await img.decode();if(closed||req!==tok)return;if(img.naturalWidth*img.naturalHeight>32e6)throw Error();
   const {x,z,d,a}=camera.pose(),unit=d*2*Math.tan(17*Math.PI/180)*.88/Math.max(img.naturalHeight,img.naturalWidth*innerHeight/innerWidth);
   initial={x:img.naturalWidth/2,y:img.naturalHeight/2,unit,east:Math.round(x*2)/2,north:Math.round(-z*2)/2,angle:Math.round(-Math.atan2(Math.sin(a),Math.cos(a))*1800/Math.PI)/10,scale:100};
   pending=null;clear();discard();local=img;layer.append(img);credit.hidden=true;reset();hint.textContent='Shown locally only · Not uploaded or saved with draft';
  }catch{if(req===tok){cancel();hint.textContent='Image too large or unreadable. Choose another image.';}}
 };
 activate(false);reset();
 return {paint,open(){activate(true);camera.frame([[-105,-108],[107,84]]);},setOpen(on){if(enabled!==on)activate(on);},get enabled(){return enabled;},remove(){closed=true;cancel();clear();discard();layer.remove();credit.remove();}};
}
