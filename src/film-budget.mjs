// Reduce work in the intermediate blur and occlusion buffers before
// sustained load would force the whole walking viewport to shrink.
export function filmBudget(){
 let count=0,elapsed=0,light=false,fast=0;
 function clear(){count=elapsed=fast=0;}
 return {
  reset(){clear();light=false;},
  sample(dt,tier){
   if(tier>0){clear();return tier;}
   if(dt>0&&dt<.05){
    elapsed+=Math.min(dt,1/30);
    if(++count===36){
     const mean=elapsed/count;
     if(mean>1/57.5)light=true;
     fast=light&&mean<1/72?fast+1:0;
     if(fast>=5){light=false;fast=0;}
     count=elapsed=0;
    }
   }
   return light?1:0;
  }
 };
}
