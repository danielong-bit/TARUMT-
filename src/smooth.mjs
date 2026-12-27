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
