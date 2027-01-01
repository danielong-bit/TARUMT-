import {MathUtils} from 'three';

// The sip commits once the straw leaves the mouth. Interruptions before then
// restore the liquid. Walking away or opening the phone cannot waste a drink.
export function stepDrink(state,dt,active,bag){
 const {player,scene}=state,{tea}=player;
 if(tea.elapsed===null){
  if(player.held==='tea')bag.fill(tea.remaining/3);
  return 0;
 }
 if(!active||scene.phone||player.held!=='tea'){
  tea.elapsed=null;
  bag.fill(tea.remaining/3);
  state.emit('sipEnd');
  return 0;
 }
 const last=tea.elapsed,t=tea.elapsed+=dt;
 const end=.89;
 if(last<end&&t>=end){
  tea.remaining--;
  state.emit('subtitle',{speaker:'Teh Ais',text:['Habis!','One sip left','Two sips left'][tea.remaining],duration:1.15});
 }
 const consumed=t<end?MathUtils.smoothstep(t,.38,end):0;
 bag.fill((tea.remaining-consumed)/3);
 if(t>=1.25){
  tea.elapsed=null;
  state.emit('sipEnd');
  return 0;
 }
 return MathUtils.smoothstep(t,0,.38)*(1-MathUtils.smoothstep(t,end,1.25));
}
