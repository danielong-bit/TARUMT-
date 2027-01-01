import {createMinimap} from './overview/walk-map.mjs';
import {YUM_TO_C_PATH} from './yum-rimba-route.mjs';

// Gate 2 through the sheltered side of all five campus bus bays. Enter
// Block L on foot using the existing C crossing and the west stairs.
export const MALINJA_YUM=Object.freeze([
 [-92.6,140],[-92.6,133.1],[-92.6,124.4],[-84.54,116.18],[-83.6,112.9],
 [-83.6,103],[-78.2,99],[-78.2,61.5],[-78.2,52.55],[-72.41,47.9],
 [-60.18,39.44],[-66.64,30.6],[-70.91,30.6],...YUM_TO_C_PATH.slice(0,7).reverse()
].map(p=>Object.freeze([...p])));
const stages=[[1,'Gate 2 · Enter campus'],[2,'CITC · Entrance'],[5,'Bus bays · Cross the zebra crossing'],[7,'Bus 5 → 1 · Covered walkway'],[10,'Sports courts · Follow the bend'],[12,'Car park · Turn left'],[13,'Block C · Walkway'],[15,'Yum Yum · West stairs'],[19,'Yum Yum · Go upstairs']];
const legs=MALINJA_YUM.slice(1).map(([x,z],i)=>{
 const [a,b]=MALINJA_YUM[i],dx=x-a,dz=z-b,len=Math.hypot(dx,dz);
 return {a,b,dx,dz,len,invLen2:1/(len*len)};
});
const suffixLen=new Float64Array(legs.length);
for(let i=legs.length-2;i>=0;i--)suffixLen[i]=suffixLen[i+1]+legs[i+1].len;
const lastLeg=legs.length-1,[endX,endZ]=MALINJA_YUM.at(-1);
export const routeLength=suffixLen[0]+legs[0].len;
export function routeHint(x,z,yaw){
 let near=Infinity,best=0,t=0;
 for(let i=0;i<legs.length;i++){
  const l=legs[i];
  const u=Math.max(0,Math.min(1,((x-l.a)*l.dx+(z-l.b)*l.dz)*l.invLen2));
  const gap=Math.hypot(x-l.a-u*l.dx,z-l.b-u*l.dz);
  if(gap<=near){best=i;near=gap;t=u;}
 }
 const arrived=Math.hypot(x-endX,z-endZ)<1.15;
 const remaining=suffixLen[best]+(1-t)*legs[best].len;
 const next=best<lastLeg&&(1-t)*legs[best].len<1.15?best+1:best;
 const l=legs[next],u=near>3?t:Math.min(1,(best===next?t:0)+3/l.len);
 const dx=l.a+l.dx*u-x,dz=l.b+l.dz*u-z;
 const cy=Math.cos(yaw),sy=Math.sin(yaw);
 const angle=Math.atan2(dx*cy-dz*sy,-dx*sy-dz*cy);
 let label;
 if(arrived)label='Yum Yum · Arrived';
 else if(near>5)label='Return to route';
 else{for(let i=0;i<stages.length;i++)if(next<stages[i][0]){label=stages[i][1];break;}}
 return {angle,label,remaining:arrived?0:Math.ceil(remaining+near),arrived};
}
export function routeCompass(el,onChange=()=>{}){
 const minimap=typeof document==='undefined'?null:createMinimap();
 const arrow=el.querySelector('i'),line=el.querySelector('span'),dist=el.querySelector('b');
 let custom=null,shown=false,lastTime=-1,lastArrow='',lastTransform='';
 return {
  guide(fn){custom=fn;el.classList.add('planned');this.show(true);},
  show(on,keepPath=false){
   if(!on&&!keepPath){custom=null;el.classList.remove('planned');}
   shown=on;el.hidden=!on;lastTime=-1;onChange(shown,!!custom);
  },
  toggle(){this.show(!shown,true);},
  update(p,yaw,time,hidden){
   minimap?.(p,yaw,!!hidden,shown?(custom?custom.points:MALINJA_YUM):null);
   if(!shown||hidden){if(!el.hidden)el.hidden=true;return;}
   if(time-lastTime<.075&&!el.hidden)return;
   el.hidden=false;lastTime=time;
   const hint=custom?custom(p.x,p.z,yaw):routeHint(p.x,p.z,yaw);
   const glyph=hint.arrived?'✓':'↑';
   if(lastArrow!==glyph){lastArrow=glyph;arrow.textContent=glyph;}
   const tf='rotate('+(hint.arrived?0:hint.angle)+'rad)';
   if(lastTransform!==tf){lastTransform=tf;arrow.style.transform=tf;}
   if(line.textContent!==hint.label)line.textContent=hint.label;
   const text=hint.remaining+' m';
   if(dist.textContent!==text)dist.textContent=text;
  }
 };
}
