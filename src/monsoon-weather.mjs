// A single broad cloud glow followed by distant thunder. Use the game clock
// so a tab switch cannot deliver a backlog of delayed sounds.
export function monsoonWeather(){
 let elapsed=0,next=5,delay=0,index=0,age=2;
 const intervals=[19,27,16,23],distances=[2.1,3.7,2.6,4.2];
 const state={light:0,thunder:false,wind:0};
 return (dt,rain,reduce=false)=>{
  state.light=state.wind=0;state.thunder=false;
  if(!(rain>.65)){
   elapsed=delay=index=0;age=2;next=5;
   return state;
  }
  const step=Number.isFinite(dt)?Math.min(.15,Math.max(0,dt)):0;
  elapsed+=step;age+=step;
  if(delay>0){
   delay-=step;
   if(delay<=0)state.thunder=true;
  }
  if(elapsed>=next){
   age=0;delay=distances[index];next+=intervals[index];
   index=(index+1)%intervals.length;
  }
  if(!reduce){
   if(age<1.25)state.light=.16*rain*Math.sin(Math.PI*age/1.25)**2;
   state.wind=.06*Math.sin(elapsed*.73)+.03*Math.sin(elapsed*1.61);
  }
  return state;
 };
}
