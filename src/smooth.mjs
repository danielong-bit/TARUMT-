// Scale only the 3D draw buffer. DOM controls, the camera and collision
// distances stay in CSS pixels and metres whatever the backbuffer size.
export function walkBufferRatio(w,h,base,scale,{smooth,software,detail=false,dpr=1}){
 if(software)return Math.max(.55,.78*scale);
 if(!smooth)return base*scale;
 const cap=Math.sqrt(1080000/Math.max(1,w*h));
 const normal=Math.min(base,Math.max(.5,cap))*.91*scale;
 // A small high-density phone previously topped out at 0.956 CSS pixels.
 // Spend spare time only on compact canvases, below the old pixel ceiling.
 if(!detail||scale<1)return normal;
 const limit=Math.sqrt(860000/Math.max(1,w*h));
 return Math.max(normal,Math.min(dpr,1.25,limit));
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
