import {destinations,planWalk} from './navigate.mjs';
import {button,lineLayer,selectOptions} from './tools.mjs';

export function routePanel(ctx,target='library'){
 const {panel,el,base,plan,camera,start,changed}=ctx;
 // Owner drafts use the immutable reference; public builds deliberately have
 // no owner draft base. Their published plan is already the reference.
 const places=new Map((base??plan).places.map(p=>[p.arrival,p.title]));
 places.set('arena-sign','Arena · Ground entrance');
 const pairs=destinations.map(key=>[key,places.get(key)]).sort((a,b)=>a[1].localeCompare(b[1],'en'));
 panel('nav','Route planner',
  '<label>From<select id="oa-from"></select></label><label>To<select id="oa-to"></select></label>'+
  button('swap','path','Swap start and destination')+'<div class="oa-distance"></div>'+
  button('follow','walk','Follow route automatically')+button('manual','target','Walk yourself · Directions')+
  (changed()?'<small>Uses the original walking map</small>':''));
 const line=lineLayer(ctx);
 const from=el('from'),to=el('to'),result=el('panel').querySelector('.oa-distance');
 const destination=target==='arena-roof'?'arena-sign':target;
 selectOptions(from,pairs,destination==='gate-1'?'library':'gate-1');
 selectOptions(to,pairs,destination);
 camera.overlay({hidePins:true,paint:line.paint,tap(){}});
 function update(){
  const walk=planWalk(from.value,to.value,places.get(to.value));
  for(const id of ['follow','manual'])el(id).disabled=!walk;
  if(!walk){result.textContent='Choose two different places';line.set([],()=>null);return;}
  result.innerHTML='<b>'+Math.ceil(walk.length)+' m</b> · About '+Math.ceil(walk.length/3.12)+' sec <small>in-game</small>';
  camera.frame(walk.points);
  line.set(walk.points,i=>i===0?'S':i===walk.points.length-1?'E':'');
  el('follow').onclick=()=>start({...walk,auto:true});
  el('manual').onclick=()=>start({...walk,auto:false});
 }
 from.onchange=to.onchange=update;
 el('swap').onclick=()=>{const v=to.value;to.value=from.value;from.value=v;update();};
 update();
 return line.remove;
}
