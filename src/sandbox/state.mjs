import {soften} from './phoneSystem.mjs';
export function inputMode(scene){
 if(scene.activity||scene.phase==='DRAG_OUT')return 'CUTSCENE';
 if(!scene.phone)return 'WORLD';
 return scene.phoneCamera?'PHONE_CAMERA':'PHONE_OPEN';
}
// One session per walking world. Events are local, never sent to friend rooms.
export function createSandbox(){
 const events=new EventTarget();
 const player={x:0,y:0,z:0,speed:0,focus:null,offenseCount:0,borrowed:false,outfit:'violator',held:null,showing:false,sprint:false};
 player.tea={remaining:3,elapsed:null};
 const scene={walking:false,phase:'PATROL',hour:0,era:0,phone:false,phoneCamera:false};
 return {
  get mode(){return inputMode(scene);},
  player,scene,
  on(type,fn){
   const receive=e=>fn(e.detail);
   events.addEventListener(type,receive);
   return ()=>events.removeEventListener(type,receive);
  },
  emit(type,detail){
   if(scene.kids&&(type==='subtitle'||type==='crowdLine')&&detail?.text)
    detail={...detail,text:soften(detail.text)};
   events.dispatchEvent(new CustomEvent(type,{detail}));
  },
  focus(id){
   if(id===player.focus)return;
   player.focus=id;
   this.emit('focus',id);
  },
  update(p,speed,walking,hour,era){
   player.x=p.x;player.y=p.y;player.z=p.z;player.speed=speed;
   scene.walking=walking;scene.hour=hour;scene.era=era;
   if(!walking)this.focus(null);
  }
 };
}
