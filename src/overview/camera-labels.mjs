import {campusProfile as ground} from '../campus-height.mjs';
import {fadeLabel} from './proof.mjs';
const primary=new Set(['gate-1','library','arena-roof','dtar','rimba','sa','hostel','gate-2','gate-3','gate-7']);
const landingPins=new Set(['gate-1','arena-roof','library','dtar','rimba']);
const tier2Pins=new Set(['library','arena-roof','dtar','hostel','sa']);

export function cameraLabels({plan,pins,excluded,panelEl,pinsEl,markerEl,v}){
 const heights=new WeakMap(),pinState=new WeakMap();
 const priority=[...plan.places].sort((a,b)=>Number(/^gate-[123]$/.test(b.arrival))-Number(/^gate-[123]$/.test(a.arrival)));
 function pinHeight(p){
  let val=heights.get(p);
  if(!val||val.x!==p.x||val.z!==p.z)heights.set(p,val={x:p.x,z:p.z,y:ground(p.x,p.z)});
  return val.y;
 }
 function opacity(p,scale,{pose,flat,camera,selected}){
  const tier=p.kind==='gate'||tier2Pins.has(p.arrival)?2:p.arrival?1:0;
  const dist=flat?pose.d:camera.position.distanceTo(v.set(p.x,pinHeight(p)+p.h,p.z));
  return p===selected?1:fadeLabel(dist*scale,tier);
 }
 function hidePin(pin){const st=pinState.get(pin);if(st?.h===true)return;pin.hidden=true;pinState.set(pin,{h:true});}
 function arrange({pose,flat,camera,selected,atHome,spot,overlay,headH,panelBox,dockBox}){
  const w=innerWidth,h=innerHeight,narrow=w<680,head=headH,scale=Math.min(1,w/h,810/pose.d);
  const boxes=[[0,0,narrow?w-75:332,head+60],[w-86,0,w,head+92],[w-75,h-(narrow?264:245),w,h],[w/2-202,h-108,w/2+202,h]];
  if(panelBox)boxes.push(panelBox);
  if(dockBox)boxes.push(dockBox);
  const overlap=([l,t,r,b])=>boxes.some(([x,y,u,z])=>l<u&&r>x&&t<z&&b>y);
  if(markerEl){
   let showM=false;
   if(spot&&!overlay?.hidePins){
    v.set(spot.x,spot.y,spot.z).project(camera);const x=Math.round((v.x+1)*w/2),y=Math.round((1-v.y)*h/2);
    if(v.z<1&&v.z>-1){
     showM=true;const st=pinState.get(markerEl);
     if(!st||st.h||Math.abs(st.x-x)>=.5||Math.abs(st.y-y)>=.5){markerEl.style.left=x+'px';markerEl.style.top=y+'px';markerEl.hidden=false;pinState.set(markerEl,{h:false,x,y});}
     boxes.push([x-15,y-15,x+15,y+15]);
    }
   }
   if(!showM)hidePin(markerEl);
  }
  const hidePins=!!overlay?.hidePins;
  if(pinsEl&&pinsEl.hidden!==hidePins)pinsEl.hidden=hidePins;
  if(hidePins)return;
  const ordered=selected?[selected,...priority.filter(p=>p!==selected)]:priority,pad=pose.d<155?6:narrow?6:16;
  const panelOpen=panelEl&&!panelEl.hidden,placeOpen=panelOpen&&panelEl.dataset.section==='place';
  for(const p of ordered){
   const pin=pins.get(p),hide=atHome==='opening'?!landingPins.has(p.arrival):pose.d>195&&!primary.has(p.arrival);
   if((hide||selected&&pose.d<160)&&p!==selected||selected===p&&!p.detail&&placeOpen){hidePin(pin);continue;}
   const alpha=opacity(p,scale,{pose,flat,camera,selected});
   if((pose.t<.36&&selected?.arrival==='gate-1'&&p!==selected&&!flat)||alpha<.23||excluded.has(p.kind)&&p!==selected){hidePin(pin);continue;}
   v.set(p.x,pinHeight(p)+p.h,p.z).project(camera);
   const x=Math.round((v.x+1)*w/2),y=Math.round((1-v.y)*h/2),hw=p.width/2,box=[x-hw-pad,y-61-pad*.6,x+hw+pad,y+6];
   if(x-hw<5||x+hw>w-5||y<head+64||y>h-12||v.z>1||v.z<-1||(p!==selected&&overlap(box))){hidePin(pin);continue;}
   const aStr=alpha.toFixed(2),inert=alpha<.38,chosen=p===selected,st=pinState.get(pin);
   if(!st||st.h||st.x!==x||st.y!==y)pin.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-100%)';
   if(!st||st.a!==aStr)pin.style.opacity=aStr;
   if(!st||st.i!==inert)pin.inert=inert;
   if(!st||st.h)pin.hidden=false;
   if(!st||st.c!==chosen)pin.classList.toggle('oa-chosen',chosen);
   pinState.set(pin,{h:false,x,y,a:aStr,i:inert,c:chosen});boxes.push(box);
  }
 }
 return {arrange,opacity,pinHeight};
}
