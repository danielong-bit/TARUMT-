// One vertical cycle per footfall, one roll cycle per left/right pair.
export const MAX_BOB=.018;
export const MAX_ROLL=.003;

export function createWalkCamera(){
 let phase=0,weight=0;
 return {
  bob:0,roll:0,
  reset(){
   phase=weight=this.bob=this.roll=0;
  },
  advance(distance,dt,stride,crouch,enabled){
   if(distance>1){this.reset();return false;}
   // Accumulate fractions of a step so changing gait never jumps phase.
   // Footsteps still play when the player opts out of camera motion.
   const next=phase+distance/stride;
   const strike=Math.floor(next)>Math.floor(phase);
   phase=next%2;
   if(!enabled){
    weight=this.bob=this.roll=0;
   }else if(dt>0){
    const speed=distance/dt;
    const target=crouch?.35*Math.min(1,speed/1.38):Math.min(1,speed/5);
    weight+=(target-weight)*(1-Math.exp(-dt*12));
    if(weight<.0001)weight=0;
    this.bob=-Math.cos(phase*2*Math.PI)*MAX_BOB*weight;
    this.roll=Math.sin(phase*Math.PI)*MAX_ROLL*weight;
   }
   return strike;
  }
 };
}
