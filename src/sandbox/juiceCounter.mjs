import {Vector3} from 'three';
import {juiceStall,top,tile} from '../block-l/placement.mjs';
import {sandboxEvents} from './contracts.mjs';

// Use the existing juice counter lip, on the customer side of its solid footprint.
export function juiceCounter({player,state,offer,action}){
 const [,x,z]=juiceStall;
 const target=new Vector3(x,top+tile+1.15,z+.52);
 let served=0;
 const say=text=>state.emit('subtitle',{speaker:'Yum Yum',text,duration:3});
 function start(){
  state.player.apron=true;
  say('Apron on · One teh ais '+(served%2?'kaw':'kurang manis')+', please!');
 }
 function finish(strong){
  if(!state.player.apron)return;
  const correct=strong===Boolean(served%2);
  state.player.apron=false;served++;
  say(correct?'Just right lah. Thanks!':'Eh, this one not my order lah!');
  state.emit(sandboxEvents.served,{correct});
 }
 return {tick(dt,active){
  const dx=player.x-target.x,dz=player.z-target.z;
  if(!active||dz<-.1||Math.abs(player.y-top)>1||dx*dx+dz*dz>9){
   state.player.apron=false;return;
  }
  if(!state.player.apron)offer('apron','Put on apron',target,start,3.5,1,6);
  else{
   offer('serve','Serve · Kurang manis',target,()=>finish(false),3.5,1.3,6);
   action('kaw','Serve · Kaw','KeyJ',()=>finish(true),6);
  }
 },dispose(){state.player.apron=false;}};
}
