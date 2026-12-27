import {aerialPath} from './aerial-path.mjs';
import {canEncode,fixedMovie} from './movie.mjs';
import {button,lineLayer,saveFile,selectOptions} from './tools.mjs';
import {validPosition} from './draft.mjs';

const mime=()=>window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream?['video/mp4;codecs=avc1.42001f','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(m=>MediaRecorder.isTypeSupported(m)):'';
function record(src,type,done){
 const c=document.createElement('canvas');c.width=1024;c.height=768;
 const g=c.getContext('2d',{alpha:false}),stream=c.captureStream(30),release=()=>stream.getTracks().forEach(t=>t.stop());
 try{
  const rec=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:5500000}),data=[];let keep=true;
  rec.ondataavailable=e=>{if(e.data.size)data.push(e.data);};
  rec.onstop=()=>{release();if(keep&&data.length)saveFile(new Blob(data,{type}),'Flight.'+(type.includes('mp4')?'mp4':'webm'));done(!!data.length&&keep);};
  rec.onerror=()=>{keep=false;release();done(false);};rec.start(1000);
  return {draw(){const w=Math.min(src.width,src.height*4/3),h=w*.75;g.drawImage(src,(src.width-w)/2,(src.height-h)/2,w,h,0,0,1024,768);},
   stop(save){keep=save;if(rec.state!=='inactive')rec.stop();else release();}};
 }catch(e){release();throw e;}
}

export function flightPanel(ctx){
 const {T,el,panel,camera,renderer}=ctx,type=mime();
 const box=panel('flight','Virtual flight','<label>Route<select id="oa-line"></select></label>'+
  '<div class="oa-choice">'+button('sketch','edit','Draw route on map')+button('waypoint-undo','undo','Undo')+'</div>'+
  '<label>Altitude<input id="oa-height" type="range" min="64" max="310" value="155"><output></output></label>'+
  '<label>Duration<input id="oa-seconds" type="range" min="6" max="90" value="30"><output></output></label>'+
  '<progress id="oa-progress" value="0" max="1"></progress><div class="oa-choice">'+button('hold','','Pause')+button('stop','','Reset')+'</div>'+
  button('preview','flight','Start flight')+button('capture','download','Record and download '+(type?.includes('mp4')?'MP4':'WebM')+' · 4∶3')+'<small role="status"></small>');
 const route=el('line'),height=el('height'),length=el('seconds'),progress=el('progress'),line=lineLayer(ctx),status=box.querySelector('[role=status]'),capBtn=el('capture'),custom=[];
 let running=false,paused=false,rec=null,closed=false,fixed=false;
 selectOptions(route,[['orbit','West campus loop'],['west','Main Gate · Library · Arena'],['east','East–west campus tour'],['custom','Custom route']]);
 capBtn.hidden=true;
 canEncode().then(ok=>{if(closed)return;fixed=ok;capBtn.hidden=!ok&&!type;if(ok)capBtn.lastChild.textContent='Export MP4 · 24 fps · 4∶3';});
 const idle={hidePins:true,tap(){}};
 function sync(){
  const sk=route.value==='custom';line.layer.hidden=!sk||running;el('waypoint-undo').hidden=!sk;el('waypoint-undo').disabled=!custom.length||running;
  for(const id of ['seconds','height','line','sketch','preview','capture'])if(el(id))el(id).disabled=running;
  el('hold').disabled=!running||!!rec;el('hold').textContent=paused?'Resume':'Pause';el('stop').textContent=rec?'Finish and save':'Reset';
  height.nextElementSibling.textContent=height.value+' m';length.nextElementSibling.textContent=length.value+' sec';
 }
 function draw(){
  line.set(custom,i=>String(i+1),(i,p)=>{if(validPosition({x:p[0],z:p[1]}))custom[i]=p;draw();});
  status.textContent=custom.length<2?'Click the map to add at least two waypoints':custom.length+' waypoints · Drag numbered points to adjust';sync();
 }
 function setup(){
  progress.value=0;status.textContent='';
  if(route.value==='custom'){
   camera.frame(custom.length>1?custom:[[-185,-115],[110,100]]);
   camera.overlay({hidePins:true,paint:line.paint,tap(p){if(validPosition(p)&&custom.length<32&&(!custom.length||Math.hypot(custom.at(-1)[0]-p.x,custom.at(-1)[1]-p.z)>2)){custom.push([p.x,p.z]);draw();}}});draw();
  }else{camera.overlay(idle);camera.view(aerialPath(T,route.value,custom,+height.value)(0));}
  sync();
 }
 const stop=save=>{if(rec){rec.stop(save);rec=null;}paused=running=false;camera.animation(null);camera.overlay(idle);ctx.root.classList.remove('oa-recording');sync();};
 function launch(capture){
  const path=aerialPath(T,route.value,custom,+height.value);if(!path){status.textContent='Add two waypoints first';return;}
  if(capture){
   try{const done=ok=>{if(!closed)status.textContent=ok?'Flight exported':'Recording incomplete';};rec=fixed?fixedMovie(renderer.domElement,+length.value,done):record(renderer.domElement,type,done);}
   catch{status.textContent='Recording is unavailable in this browser. You can still preview.';return;}
  }
  ctx.root.classList.add('oa-recording');running=true;paused=false;sync();
  status.textContent=capture?(fixed?'Exporting frames · Keep this window visible':'Recording · Keep this window visible'):'';
  let elapsed=0,last=0,atEnd=false;
  camera.overlay({hidePins:true,locked:true,afterDraw(){rec?.draw();if(atEnd&&rec?.complete!==false)stop(true);}});
  camera.view(path(0));
  el('hold').onclick=()=>{paused=!paused;last=0;sync();if(!paused)camera.schedule();};
  camera.animation((now,pose)=>{
   if(paused||!running)return false;if(last)elapsed+=Math.max(0,now-last);last=now;
   const t=rec?.fraction??Math.min(1,elapsed/(+length.value*1000));Object.assign(pose,path(t));progress.value=t;atEnd=t>=1;return !atEnd||rec?.complete===false;
  });
 }
 el('stop').onclick=()=>{stop(true);setup();};route.onchange=setup;el('sketch').onclick=()=>{route.value='custom';setup();};
 el('waypoint-undo').onclick=()=>{custom.pop();draw();};height.oninput=()=>{if(route.value!=='custom')setup();else sync();};
 length.oninput=sync;el('preview').onclick=()=>launch(false);el('capture').onclick=()=>launch(true);
 setup();return ()=>{closed=true;stop(false);line.remove();};
}
