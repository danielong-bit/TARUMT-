import {destinations,planWalk} from './navigate.mjs';
import {button,lineLayer,selectOptions} from './tools.mjs';

export function routePanel(ctx,target='library'){
 const {panel,el,base,camera,start,changed}=ctx;
 const places=new Map(base.places.map(p=>[p.arrival,p.title]));
 places.set('arena-sign','Arena · 地面入口');
 const pairs=destinations.map(key=>[key,places.get(key)]).sort((a,b)=>a[1].localeCompare(b[1],'zh'));
 panel('nav','路线导航',
  '<label>起点<select id="oa-from"></select></label><label>终点<select id="oa-to"></select></label>'+
  button('swap','path','交换起终点')+'<div class="oa-distance"></div>'+
  button('follow','walk','沿路线漫游')+button('manual','target','自己走 · 方向指引')+
  (changed()?'<small>按原版步行地图导航</small>':''));
 const line=lineLayer(ctx);
 const from=el('from'),to=el('to'),result=el('panel').querySelector('.oa-distance');
 const destination=target==='arena-roof'?'arena-sign':target;
 selectOptions(from,pairs,destination==='gate-1'?'library':'gate-1');
 selectOptions(to,pairs,destination);
 camera.overlay({hidePins:true,paint:line.paint,tap(){}});
 function update(){
  const walk=planWalk(from.value,to.value,places.get(to.value));
  for(const id of ['follow','manual'])el(id).disabled=!walk;
  if(!walk){result.textContent='请选择两个不同的地点';line.set([],()=>null);return;}
  result.innerHTML='<b>'+Math.ceil(walk.length)+' m</b> · 约 '+Math.ceil(walk.length/3.12)+' 秒 <small>游戏内</small>';
  camera.frame(walk.points);
  line.set(walk.points,i=>i===0?'起':i===walk.points.length-1?'终':'');
  el('follow').onclick=()=>start({...walk,auto:true});
  el('manual').onclick=()=>start({...walk,auto:false});
 }
 from.onchange=to.onchange=update;
 el('swap').onclick=()=>{const v=to.value;to.value=from.value;from.value=v;update();};
 update();
 return line.remove;
}
