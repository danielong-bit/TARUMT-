import {BoxGeometry,CircleGeometry,MeshBasicMaterial,Vector3} from 'three';
import {batch,block,discard,label,near,sign,solid,station} from './atmosphereArt.mjs';

export const patrol=[
 ['gate','Gate 1 / Library','22:12','Normal. Even the cat is here.','Turn on your torch before signing.'],
 ['rimba','The Rimba','23:40','Footsteps, always two behind.','Walk. Do not run under the trees.'],
 ['dtar','DTAR corridor','00:08','Three lights. Two. One.','Stay inside the lit circles.'],
 ['h','Block H lift','00:43','It opens on its own.','Do not step inside the lift.'],
 ['pool','Swimming Pool','01:01',"Still here. I didn’t look back.",'Keep your back to the water.']
];
export function logArt(id,lit,signed,kids){
 return (c,w,h)=>{
  const [,area,time,note,rule]=patrol[id];
  c.fillStyle='#f4efdb';c.fillRect(0,0,w,h);
  c.fillStyle='#11293b';c.fillRect(0,0,w,84);c.fillStyle='white';
  c.font='bold 29px system-ui';c.fillText('NIGHT PATROL    /    0'+(id+1),29,53);
  c.fillStyle='#11293b';c.font='bold 37px system-ui';c.fillText(area,28,145,448);
  c.lineWidth=2;c.strokeStyle='#87999e';
  for(let j=0;j<7;j++){c.beginPath();c.moveTo(29,245+43*j);c.lineTo(w-29,245+43*j);c.stroke();}
  c.font='bold 24px monospace';c.fillText(time+'  •  PREVIOUS SHIFT',30,213);
  c.fillStyle='#215a96';c.font='italic 26px cursive';
  const words=kids?'Quiet campus. All clear.':note;
  const scale=Math.min(1,440/c.measureText(words).width);
  c.save();c.translate(32,277);c.scale(scale,1);
  let x=0;
  for(const ch of words){
   const shake=kids?0:id*Math.sin(x*12.5);
   c.fillText(ch,x,shake);x+=c.measureText(ch).width;
  }
  c.restore();
  c.fillStyle='#9e362a';c.font='bold 24px system-ui';c.fillText('RULE 0'+(id+1),30,359);
  c.fillStyle='#172a40';c.font='24px system-ui';c.fillText(rule,30,406,450);
  c.font='bold 25px monospace';c.fillText('LIGHTS',30,492);
  for(let i=0;i<3;i++){
   c.fillStyle=i<lit?'#12845e':'#b8b4a8';c.fillRect(155+i*41,467,28,28);
  }
  c.fillStyle='#54626b';c.font='bold 20px system-ui';c.fillText(signed?'SIGNED  /  01:23':'SIGN BELOW',30,551);
  c.beginPath();c.moveTo(32,h-41);c.lineTo(w-32,h-41);c.stroke();
  if(signed){
   c.strokeStyle='#1453ad';c.lineWidth=4;c.beginPath();
   for(let i=0;i<197;i++)c.lineTo(68+i*1.4+Math.sin(i*.6)*13,h-68+14*Math.cos(i*.22)+Math.sin(i*.6)*18+Math.sin(i*3)*2);
   c.stroke();
  }
 };
}

function eye(c,w,h){
 c.fillStyle='#080d18';c.fillRect(0,0,w,h);c.fillStyle='#efe8cb';
 c.beginPath();c.moveTo(20,h*.47);c.quadraticCurveTo(w/2,0,w-20,h*.47);c.quadraticCurveTo(w/2,h*.97,20,h*.47);c.fill();
 c.fillStyle='#8a2225';c.beginPath();c.arc(w*.5,h*.47,h*.21,0,Math.PI*2);c.fill();
 c.fillStyle='#000';c.beginPath();c.arc(w*.5,h*.47,h*.137,0,Math.PI*2);c.fill();
 c.fillStyle='white';c.font='bold 22px monospace';c.textAlign='center';c.fillText('WHO SIGNED FOR YOU?',w*.5,h*.91);
}

export function lightCells(t){return [3,2,1,1,2,3][Math.floor(t/2)%6];}

export function patrolStations(ctx,onSign){
 const {state,player,offer}=ctx;
 const stations=[...patrol.map(([key],id)=>[key,id]),['library',0]].map(([key,id])=>{
  const group=key==='gate'?station(ctx,key,-2,11):station(ctx,key,1.45,key==='dtar'?.85:2.2);
  group.name='Night patrol · '+key;
  group.visible=false;
  block(group,0x253952,0,.62,0,.085,1.24,.085);
  block(group,0x26384b,0,.04,0,.55,.08,.39);
  block(group,0x253952,0,1.35,0,.89,1.13,.08);
  const paper=sign(group,0,1.36,.045,.81,1.05,logArt(id,3,false,false));
  block(group,0x8795a7,0,1.893,.056,.21,.07,.09);
  const target=paper.getWorldPosition(new Vector3());
  const plaque=sign(group,0,1.35,-.046,.82,.6,eye,384);
  plaque.rotation.y=Math.PI;
  const signed=()=>onSign(id);
  return {group,id,target,paper,plaque,signed,version:''};
 });
 const corridor=station(ctx,'dtar');
 const lamps=batch(corridor,new BoxGeometry(),12,true),spots=[];
 for(let i=0;i<3;i++){
  const pos=ctx.point('dtar',0,i*2.8);
  const spot=solid(corridor,new CircleGeometry(1.58,24),new MeshBasicMaterial({
   transparent:true,opacity:.28,depthWrite:false,color:0xffec9a,toneMapped:false
  }),0,pos.y-corridor.position.y+.035,-i*2.8);
  spot.rotation.x=-Math.PI/2;spots.push({spot,pos});
 }
 let last=-1;
 function tick(active,t,done){
  const lit=state.scene.kids||state.scene.reduceMotion?3:lightCells(t);
  for(const s of stations){
   s.group.visible=active&&near(player,s.group.position,24);
   if(!s.group.visible)continue;
   const has=done.has(s.id),version=lit+':'+has+':'+state.scene.kids;
   if(version!==s.version){
    s.paper.paint(logArt(s.id,lit,has,state.scene.kids));s.version=version;
    s.plaque.visible=!state.scene.kids;
   }
   if(!has)offer('patrol-'+s.id,'Sign Logbook · '+done.size+'/5',s.target,s.signed,4,.67,8);
  }
  corridor.visible=active&&near(player,corridor.position,25);
  if(!corridor.visible)return false;
  if(last!==lit){
   lamps.clear();
   spots.forEach(({spot},i)=>{
    lamps.put(0,3.15,-2.8*i,i<lit?0xfff1ad:0x1e2436,1.2,.055,.22);
    spot.visible=i<lit;
   });lamps.flush();last=lit;
  }
  return spots.some(({pos},i)=>i>=lit&&near(player,pos,1.48))&&!spots.some(({pos},i)=>i<lit&&near(player,pos,1.58));
 }
 return {tick,dispose(){for(const s of stations)discard(s.group);discard(corridor);}};
}
