import {campusProfile as ground} from '../campus-height.mjs';
import {libraryLights} from './library-terrace.mjs';
import {SKY} from '../sports-plan.mjs';
import {outline,arenaWorld,coreBrick,coreInset} from './arena-plan.mjs';

export function windowLight(T,scene,plan,timeline){
 const pos=[],col=[];let seed=642;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const win=(a,b,h,I)=>{
  const blue=rnd()<.18;
  for(const [p,k] of [[a,0],[b,0],[b,1],[a,0],[b,1],[a,1]]){
   pos.push(p[0],p[1]+h*k,p[2]);const i=I*(k?.96:.45);
   col.push((blue?.59:1)*i,(blue?.82:.67)*i,(blue?1:.28)*i);
  }
 };
 for(const {x,z,w,d,h,yaw,name,roof,facade} of plan.wings){
  if(w<4||d<4||name==='DTAR porch')continue;
  const c=Math.cos(yaw),s=Math.sin(yaw),base=ground(x,z),p=(u,y,v)=>[x+c*u+s*v,y+base,z-s*u+c*v];
  if(roof==='library'){libraryLights(p,win,w,d,h,facade);continue;}
  if(name==='TTSS'){
   const pt=(j,y)=>p(22.95*Math.sin(j/22.85),y*h/17.46,6.63-22.85+22.95*Math.cos(j/22.85));
   for(let f=0;f<5;f++)for(let i=0;i<20;i++)if(rnd()<=.43){const a=-9.3+17.05*i/20,y=4.14+2.44*f;win(pt(a+.08,y),pt(a+.81,y),1.39*h/17.46,rnd()+.51);}
   continue;
  }
  const floors=roof==='hall'?2:Math.max(1,Math.round(h/3.45)),dy=h/floors,bays=Math.max(1,Math.round(w/2.45)),step=w/bays;
  for(let j=0;j<floors;j++)for(const s of [-1,1]){
   const y=dy*(j+.32),k=s*(d/2+.101);
   for(let i=0;i<bays;i++)if(rnd()<=(j?roof==='hostel'?.51:.28:.64)){
    const a=i*step-w/2+.23,b=a+step-.46,I=.4+rnd()*.94;
    for(const u of [a,(a+b)/2+.044])win(p(u,y,k),p(u+(b-a)/2-.044,y,k),dy*.463,I);
   }
   if(d>5)for(let i=-1;i<=1;i++)if(rnd()<=.35){const u=s*(w/2+.102);win(p(u,y+.14,i*d*.18-.076*d),p(u,y+.14,i*d*.18+.076*d),dy*.381,.6+rnd()*.6);}
  }
 }
 const firstArena=pos.length/3;
 const wall=outline(coreInset-.065).map(p=>arenaWorld(...p)),ring=(i,y)=>{const [x,z]=wall[i%wall.length];return [x,ground(0,0)+y,z];};
 for(let j=0;j<SKY.heights.length-1;j++)for(let i=0;i<wall.length;i++)
  if(rnd()<=(j?.44:.85)&&!coreBrick(i)){const y=SKY.heights[j]+1.17;win(ring(i,y),ring(i+1,y),j?.88:2.5,.35+rnd()*.79);}
 const panes=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pos,3)).setAttribute('color',new T.Float32BufferAttribute(col,3)),
  new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
 panes.name='Campus · evening windows';scene.add(panes);
 timeline?.lights(panes.material,'gl_VertexID>='+firstArena);
 return g=>{panes.visible=g>.02;panes.material.color.setScalar(g);};
}
