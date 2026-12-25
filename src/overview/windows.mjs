import {campusProfile as ground} from '../campus-height.mjs';
import {libraryLights} from './library-terrace.mjs';
import {SKY} from '../sports-plan.mjs';
import {outline,arenaWorld,coreBrick,coreInset} from './arena-plan.mjs';

// Put the luminous part of a room behind the mullions of its own bay.
// Fixed occupancy prevents a window changing tenant when the camera moves.
export function windowLight(T,scene,plan){
 const positions=[],colors=[];
 let seed=642;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function window(a,b,height,intensity){
  const blue=random()<.18;
  for(const [p,k] of [[a,0],[b,0],[b,1],[a,0],[b,1],[a,1]]){
   positions.push(p[0],p[1]+height*k,p[2]);
   const i=intensity*(k?.96:.45);
   colors.push((blue?.59:1)*i,(blue?.82:.67)*i,(blue?1:.28)*i);
  }
 }
 for(const {x,z,w,d,h,yaw,name,roof,facade} of plan.wings){
  if(w<4||d<4||name==='DTAR porch')continue;
  const c=Math.cos(yaw),s=Math.sin(yaw),base=ground(x,z);
  const p=(u,y,v)=>[x+c*u+s*v,y+base,z-s*u+c*v];
  if(roof==='library'){libraryLights(p,window,w,d,h,facade);continue;}
  if(name==='TTSS'){
   const point=(j,y)=>p(22.95*Math.sin(j/22.85),y*h/17.46,6.63-22.85+22.95*Math.cos(j/22.85));
   for(let f=0;f<5;f++)for(let i=0;i<20;i++){
    if(random()>.43)continue;
    const a=-9.3+17.05*i/20,y=4.14+2.44*f;
    window(point(a+.08,y),point(a+.81,y),1.39*h/17.46,random()+.51);
   }
   continue;
  }
  const floors=roof==='hall'?2:Math.max(1,Math.round(h/3.45)),dy=h/floors;
  const bays=Math.max(1,Math.round(w/2.45)),step=w/bays;
  for(let j=0;j<floors;j++)for(const side of [-1,1]){
   const y=dy*(j+.32),k=side*(d/2+.101);
   for(let i=0;i<bays;i++){
    if(random()>(j===0?.64:roof==='hostel'?.51:.28))continue;
    const a=i*step-w/2+.23,b=a+step-.46;
    const intensity=.4+random()*.94;
    for(const u of [a,(a+b)/2+.044])window(p(u,y,k),p(u+(b-a)/2-.044,y,k),dy*.463,intensity);
   }
   if(d>5)for(let i=-1;i<=1;i++){
    if(random()>.35)continue;
    const u=side*(w/2+.102);
    window(p(u,y+.14,i*d*.18-.076*d),p(u,y+.14,i*d*.18+.076*d),dy*.381,.6+random()*.6);
   }
  }
 }
 const wall=outline(coreInset-.065).map(p=>arenaWorld(...p));
 const ring=(i,y)=>{const [x,z]=wall[i%wall.length];return [x,ground(0,0)+y,z];};
 for(let j=0;j<SKY.heights.length-1;j++)for(let i=0;i<wall.length;i++){
  if(random()>(j===0?.85:.44)||coreBrick(i))continue;
  const y=SKY.heights[j]+1.17;
  window(ring(i,y),ring(i+1,y),j?.88:2.5,.35+random()*.79);
 }
 const geo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(positions,3))
  .setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const panes=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,toneMapped:false,
  polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
 panes.name='Campus · evening windows';
 scene.add(panes);
 return (gain)=>{panes.visible=gain>.02;panes.material.color.setScalar(gain);};
}
