import {librarySteps,libraryRamp} from './arena-access.mjs';
import {campusPlan} from './plan.mjs';
import {directions} from './navigate.mjs';

export function walkMap(walk){
 const guide=(x,z,yaw)=>directions(walk,x,z,yaw);
 guide.points=walk.points;
 return guide;
}

const scale=3,half=160;
const colors={
 day:['#d4e6d6','#bbcbdc','#91a7be','#a9bac6','#fff','#fff8df','#87c899','#79cbed','#193650'],
 night:['#182e34','#345372','#466a89','#1c3348','#648097','#74908e','#265d50','#267797','#f2faff']
};

function bake(tone){
 const plan=campusPlan({walking:true});
 const map=document.createElement('canvas');
 map.width=740*scale;map.height=434*scale;
 const c=map.getContext('2d');
 c.scale(scale,scale);c.translate(330,194);
 const [grass,roof,edge,curb,road,walk,field,pool]=colors[tone];
 c.fillStyle=grass;c.fillRect(-330,-194,740,434);
 function stroke(points,width,color){
  c.beginPath();for(const [x,z] of points)c.lineTo(x,z);
  c.strokeStyle=color;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.stroke();
 }
 for(const [kind,pts,w] of plan.roads){
  if(kind==='walk')continue;
  const width=Math.min(w,7);
  stroke(pts,width+1,curb);stroke(pts,width,road);
 }
 for(const [kind,pts] of plan.roads)if(kind==='walk')stroke(pts,1.45,walk);
 for(const pts of [librarySteps,libraryRamp])stroke(pts,1.8,walk);
 function block({x,z,w,d,yaw=0},color){
  c.save();c.translate(x,z);c.rotate(-yaw);c.fillStyle=color;c.strokeStyle=edge;c.lineWidth=.45;
  c.fillRect(-w/2,-d/2,w,d);c.strokeRect(-w/2,-d/2,w,d);c.restore();
 }
 for(const b of plan.wings)block(b,roof);
 for(const b of plan.pools)block(b,pool);
 for(const b of plan.courts)block({...b,w:b.width,d:b.depth},field);
 c.beginPath();c.roundRect(-30,-41,55,75,25);c.fillStyle=field;c.fill();
 c.strokeStyle='#ce876c';c.lineWidth=4;c.stroke();
 return {map,places:plan.places};
}

export function nearbyName(places,x,z){
 let distance=49,name='';
 for(const p of places){
  const d=Math.hypot(p.x-x,p.z-z);
  if(d>=distance)continue;
  const label=p.label==='Bayu Walk'?'Arena':p.label==='Bus Stops 1–5'?'Bus stops':p.label;
  if(label.length>11)continue;
  distance=d;name=label;
 }
 return name;
}

export function createMinimap(){
 const button=document.createElement('button');
 button.type='button';button.id='walk-radar';button.hidden=true;
 button.setAttribute('aria-label','Open campus map');button.title='Campus map · M';
 button.innerHTML='<canvas width="320" height="320"></canvas><b>N</b><span></span>'+
  '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="15" fill="#1072ee38"/>'+
  '<path d="M16 3 26 26 16 22 6 26Z" fill="#096adc" stroke="white" stroke-width="2" stroke-linejoin="round"/></svg>';
 button.onclick=()=>document.getElementById('oa-guide')?.click();
 const c=button.firstChild.getContext('2d'),arrow=button.lastChild;
 document.body.append(button);
 const name=button.querySelector('span');
 let layer,path,tone,px,pz,angle;
 return (p,yaw,hidden,points)=>{
  if(button.hidden!==hidden)button.hidden=hidden;
  if(hidden)return;
  const style=document.documentElement.dataset.glass==='night'?'night':'day';
  const x=Math.round((330+p.x)*scale),z=Math.round((194+p.z)*scale);
  if(!layer||tone!==style){tone=style;layer=bake(style);px=null;}
  if(px!==x||pz!==z||path!==points){
   path=points;
   px=x;pz=z;
   c.fillStyle=colors[tone][0];c.fillRect(0,0,320,320);
   c.drawImage(layer.map,x-half,z-half,320,320,0,0,320,320);
   if(path?.length){
    c.save();c.translate(half-x,half-z);c.scale(scale,scale);c.translate(330,194);
    c.beginPath();for(const [a,b] of path)c.lineTo(a,b);
    c.lineJoin='round';c.strokeStyle='white';c.lineWidth=4;c.stroke();
    c.strokeStyle='#0874db';c.lineWidth=2.5;c.stroke();
    c.beginPath();c.arc(...path.at(-1),3,0,Math.PI*2);c.fillStyle='#e53850';c.fill();
    c.restore();
   }
   const label=nearbyName(layer.places,p.x,p.z);
   if(name.textContent!==label)name.textContent=label;
  }
  if(angle!==yaw){angle=yaw;arrow.style.transform='rotate('+(-yaw)+'rad)';}
 };
}
