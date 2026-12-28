// Scale only the 3D draw buffer. DOM controls, the camera and collision
// distances stay in CSS pixels and metres whatever the backbuffer size.
export function walkBufferRatio(w,h,base,scale,{smooth,software}){
 if(software)return Math.max(.55,.78*scale);
 if(!smooth)return base*scale;
 const cap=Math.sqrt(1080000/Math.max(1,w*h));
 return Math.min(base,Math.max(.5,cap))*.91*scale;
}

export function overviewRatio(w,h,dpr,{software,smooth,interacting}){
 const pixels=Math.max(1,w*h);
 const base=Math.min(software?.78:smooth?1.22:1.75,Math.max(1,dpr),Math.sqrt((smooth?1460000:3250000)/pixels));
 if(software||!interacting)return base;
 return smooth?Math.min(base,.94,Math.sqrt(960000/pixels)):Math.min(base,pixels>1400000?.9:1);
}

export function shadowCadence(){
 let pending=false,last=-Infinity;
 return (time,request,busy)=>{
  if(!pending&&!request)return false;
  if(busy&&time>=last&&time-last<.21){pending=true;return false;}
  pending=false;last=time;return true;
 };
}

// A 40 fps device can be refresh-limited. First shed secondary work,
// then require another full window of sustained pressure before resizing.
// Each lower resolution needs stronger evidence. Recovery is deliberately
// slower so one quiet turn does not cause another buffer allocation.
export function smoothBudget(){
 const levels=[1,.9,.8,.71],down=[30,37,45,Infinity],up=[0,26,31,37];
 let level=0,busy=false,count=0,sum=0,quiet=0,stable=0;
 function reset(){busy=false;count=sum=quiet=stable=0;}
 return {
  reset,
  get tier(){return level;},
  get scale(){return levels[level];},
  get busy(){return busy;},
  get heavy(){return busy&&level>=2;},
  sample(ms){
   if(!(ms>0&&ms<=500)){reset();return false;}
   sum+=Math.min(ms,60);
   if(++count<16)return false;
   const mean=sum/count;
   count=sum=0;
   if(!busy&&mean>22){busy=true;quiet=stable=0;return false;}
   quiet=mean<20?quiet+1:0;
   if(quiet>=3)busy=false;
   stable=mean<up[level]?stable+1:0;
   if(busy&&mean>down[level])level++;
   else if(stable>=8)level--;
   else return false;
   stable=0;
   return true;
  }
 };
}
