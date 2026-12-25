import {preparedTerrainTexture} from './prepared-terrain-texture.mjs';
import {buildNow} from '../build-stages.mjs';
import {installEvening} from '../campus-evening.mjs';
import {registerNightSigns} from '../campus-night-signs.mjs';
import {districtMaterial,terrainMaterial} from './pavement.mjs';
import {traffic} from '../traffic.mjs';
import {walkers} from './walkers.mjs';
import {junctionSignals} from './junction.mjs';
import {gateStreet,apron} from './frontage.mjs';
import {crownGeometry,foliageDetail} from './grove.mjs';
import {ttssFacade,libraryEntrance} from './landmarks.mjs';
import {citcOverviewRoof} from './citc-roof.mjs';
import {atmosphere} from './weather.mjs';
import {campusProfile as ground} from '../campus-height.mjs';
import {drawLibraryApproach,libraryOverviewGrade} from './library-approach.mjs';
import {ARENA_AERIAL,arenaAerialBuilders,arenaFrontageFence,roofServiceFence,AERIAL_TRACK,aerialTrackPath} from './arena-aerial-fit.mjs';
import {SKY,skyPath} from '../sports-plan.mjs';
import {busBayFrame,busBayOffsets} from '../bus-bays.mjs';
import {entrances,rail,boundaryMesh,terrainLevel} from './perimeter.mjs';
import {districtRoads} from './district.mjs';
import {campusLightWeight} from './night-reach.mjs';
import {landscapeStages} from './landscape.mjs';
import {arenaRoofDetails,sportsOverviewDetails} from './sports-detail.mjs';
import {arenaCurtains} from './arena-curtains.mjs';
import {rimbaCrossingOverview} from './rimba-crossing.mjs';

const cream='#f7f3dc',stone='#e2decf',glass='#476674',white='#fffef5',trim='#bcc3c1';
function* buildArena(T,scene,worldBox,worldFace){
 const {box,face}=arenaAerialBuilders(worldBox,worldFace);
 const y=ground(0,0),H=y+SKY.roof;
 const ring=(i,r,h)=>{const [x,z]=skyPath(i,r);return [x,h,z];};
 for(let i=0;i<64;i++){
  if(i%8===0)yield;
  const band=(r,a,s,b,color)=>face(ring(i,r,a),ring(i+1,r,a),ring(i+1,s,b),ring(i,s,b),color);
  band(25,y-1,25,H,'#344e56');
  for(const base of SKY.heights.slice(1,-1)){
   const h=base+y;
   band(25,h,27.1,h,trim);band(27.1,h,27.1,h+.74,cream);
  }
  band(26.3,H-.86,30.6,H-.86,stone);band(30.6,H-.86,30.6,H,white);
  const [x,z]=skyPath(i,27.6);
  box(x,y+9.4,z,.82,21,.84,cream);
  const [u,v]=skyPath(i,SKY.net);
  box(u,H+1.44,v,.126,2.88,.126,'#556070');
  band(SKY.net,H+2.83,SKY.net,H+2.95,'#6f7e79');
 }
 const c=document.createElement('canvas');c.width=768;c.height=1060;
 const g=c.getContext('2d');g.translate(384,530);g.scale(12,12);
 g.lineWidth=.117;
 function oval(r,fill,stroke,path=skyPath){
  g.beginPath();
  for(let i=0;i<64;i++)g.lineTo(...path(i,r));
  g.closePath();
  if(fill){g.fillStyle=fill;g.fill();}
  if(stroke){g.strokeStyle=stroke;g.stroke();}
 }
 oval(30.6,'#d7d6c5');oval(29.5,'#d5d5c3');oval(28.6,'#dcd7c6');
 const t=AERIAL_TRACK,track=t.inner+t.lanes*t.laneWidth;
 oval(track+.46,'#bd523b',null,aerialTrackPath);oval(t.inner,'#589b53',null,aerialTrackPath);
 for(let l=0;l<=t.lanes;l++)oval(t.inner+l*t.laneWidth,null,'#ffd7b5',aerialTrackPath);
 // A longer, west-offset eight-lane track fills the roof with only the
 // actual east grandstand margin. Keep the north service apron terracotta.
 g.save();oval(t.inner,null,null,aerialTrackPath);g.clip();g.fillStyle='#b9654b';g.fillRect(-35,-44,70,18.7);g.restore();
 g.save();g.translate(t.centerX,0);
 const u=t.pitchW/2,v=t.pitchD/2;
 for(let i=0;i<10;i++){
  g.fillStyle=i%2?'#459356':'#51a261';g.fillRect(-u,-v+v*i/5,2*u,v/5);
 }
 g.lineWidth=.18;g.strokeStyle='#fffde9';g.strokeRect(-u,-v,2*u,2*v);
 g.beginPath();g.moveTo(-u,0);g.lineTo(u,0);g.stroke();g.beginPath();g.arc(0,0,3.35,0,Math.PI*2);g.stroke();
 for(const sign of [-1,1]){
  g.strokeRect(-6,sign*v,12,-sign*5.5);g.strokeRect(-3,sign*v,6,-sign*2);
  box(t.centerX,H+.59,sign*(v+.22),4,.16,1,white);
  for(const a of [-2,2])box(t.centerX+a,H+.29,sign*v,.12,.74,.12,white);
 }
 g.restore();
 const cap=new T.ShapeGeometry(new T.Shape(Array.from({length:64},(_,i)=>{const [x,z]=skyPath(i,30.6);return new T.Vector2(x,-z);})));
 const {uv,position:p}=cap.attributes;
 for(let i=0;i<p.count;i++)uv.setXY(i,.5+p.getX(i)*12/c.width,.5+p.getY(i)*12/c.height);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 const {sx,sz,yaw,x,z}=ARENA_AERIAL;
 scene.add(new T.Mesh(cap.rotateX(-Math.PI/2).scale(sx,1,sz).rotateY(yaw).translate(x,H,z),new T.MeshLambertMaterial({map:tex,toneMapped:false})));
 // The rooftop structure uses the same crown, seating, solar banks and
 // facade details as the walking model, batched for distant viewing.
 yield* arenaRoofDetails(box,face,H,{controlRoomOffset:[-4,-7.1]});
 roofServiceFence(box,face,H);
 // Maintained vine curtains use the same bay mask and coordinates as walking.
 yield* arenaCurtains(face,y);
}

function* buildings(plan,box,face,rng){
 const aerialGround=libraryOverviewGrade(plan);
 for(const {x,z,w,d,yaw,roof,h,name} of plan.wings){
  yield;
  const c=Math.cos(yaw),s=Math.sin(yaw),base=aerialGround(x,z);
  const pos=(a,b,k)=>[x+a*c+k*s,base+b,z-a*s+k*c];
  const part=(a,b,k,l,m,n,color)=>box(...pos(a,b,k),l,m,n,color,yaw);
  if(name==='TTSS'){ttssFacade(part,pos,face,h);continue;}
  if(roof==='library'&&w<28)libraryEntrance(part,w,h);
  if(roof==='library'){
   // East facade: visible tall dark-glass bays, slender white mullions.
   const bays=w<28?4:Math.max(3,Math.floor(d/1.37));
   const low=w<28?h*.49:.85,high=h-.78,step=(d-.62)/bays;
   for(let j=0;j<bays;j++){const z=-d/2+.31+(j+.5)*step;
    part(w/2+.115,(low+high)/2,z,.17,high-low,step-.16,'#466574');
    part(w/2+.23,(low+high)/2,z-step/2+.05,.15,high-low+.15,.105,'#e9e5d8');
    for(let y=low+2.55;y<high-.1;y+=2.55)part(w/2+.245,y,z,.15,.09,step-.1,'#e1ddd1');
   }
  }
  const brick=name.includes('Red Bricks'),isHall=roof==='hall';
  const wall=brick?'#bb7151':roof==='hostel'?'#edc166':roof==='library'?cream:rng()<.43?'#f3e1c2':'#eeeade';
  part(0,h*.5-1.6,0,w,h+3.2,d,wall);
  if(w>3&&d>3){
   const floors=isHall?2:Math.max(1,Math.round(h/3.45)),dy=h/floors;
   for(const side of [-1,1]){
    for(let i=0;i<floors;i++){
     const y=dy*(i+.56),v=side*(d/2+.04),u=side*(w/2+.04);
     part(0,y,v,w-.85,dy*.53,.11,glass);
     part(0,y-dy*.28,v,w-.5,.22,.57,stone);
     if(d>5)part(u,y,0,.1,dy*.46,d*.6,'#587585');
    }
    const bays=Math.max(1,Math.round(w/2.45));
    for(let i=1;i<bays;i++){
     part((i/bays-.5)*w,h*.49,side*(d/2+.16),i%3===0?.43:.18,h,.26,wall);
    }
    for(let i=1;i<d/3-1;i++)part(side*(w/2+.18),h*.48,(i*3-d/2)*.67,.35,h,.34,wall);
    if(w>9)part((w/2-1.4)*side,h*.5,side*d*.5,1.4,h,.44,brick?'#8f4b37':stone);
   }
  }
  part(0,h-.12,0,w+.68,.36,d+.68,white);
  const a=w/2+.34,b=d/2+.34;
  if(['tile','hostel','library','brown'].includes(roof)&&w>3&&d>3){
   const deep=d>w,brow=Math.min(a,b),ridge=Math.max(a,b)-brow*.88,k=h+Math.min(2.3,brow*.4);
   const p=(u,y,v)=>deep?pos(v,y,u):pos(u,y,v);
   const color=roof==='library'?'#a55a40':roof==='brown'?'#735c4d':roof==='hostel'?'#827368':rng()<.56?'#bd674b':'#d47e5d';
   const l=Math.max(a,b);
   for(const s of [-1,1]){
    face(p(-l,h,s*brow),p(l,h,s*brow),p(ridge,k,0),p(-ridge,k,0),color);
    face(p(s*l,h,-brow),p(s*l,h,brow),p(s*ridge,k,0),null,color);
   }
   // The south-facing teaching wings have a narrow photovoltaic bank.
   if((name==='Block C'&&z>1||name==='Block D'&&z>-36)&&w>20){
    for(let i=-5;i<=5;i++){
     const panel=(u,v)=>pos(i*1.72+u,k+(h-k)*v/b+.11,v);
     face(panel(-.8,.45),panel(.8,.45),panel(.8,3.55),panel(-.8,3.55),'#3a5975');
    }
   }
   part(0,k,0,deep?.22:ridge*2,.15,deep?ridge*2:.22,'#edb599');
  }else if(roof==='tennis'){
   for(let j=-1;j<=1;j++)court(box,x+w*j/3,z,base+h+.12,w/3-.15,d-.4,'#53a580','#cb7962');
  }else{
   part(0,h+.11,0,w,.14,d,roof==='metal'?'#c5d0d1':isHall?'#e2c5a7':'#d2d1c5');
   for(const sign of [-1,1]){
    part(0,h+.28,sign*b,w+.8,.42,.24,white);
    part(sign*a,h+.28,0,.24,.42,d+.8,white);
   }
   if(name==='CITC'&&roof==='solar')citcOverviewRoof(w,d,h,part,pos,face);
   else if(roof==='solar'||roof==='skylight'){
    const cols=Math.max(1,Math.floor(w/3.2)),rows=Math.max(1,Math.floor(d/2));
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
     part((j-(cols-1)/2)*(w-.8)/cols,h+.43,(i-(rows-1)/2)*(d-1)/rows,
      (w-.8)/cols-.1,.28,(d-1)/rows-.12,roof==='skylight'?(i%3?'#618291':'#cae1e0'):'#486886');
    }
   }else if(w>6&&d>4){
    if(roof==='metal'||isHall)for(let i=1;i<w;i+=1.65)part(i-w/2,h+.26,0,.11,.22,d,'#e8ece9');
    if(isHall){
     for(const side of [-1,1])for(const row of [-2,-1,1,2]){
      for(let i=-3;i<=3;i++)part(side*6.84+i*1.66,h+.54,Math.sign(row)*(Math.abs(row)*5-2),1.54,.25,4.12,'#486582');
     }
    }else{
     part(-w*.25,h+.78,d*.24,3.2,1.45,1.99,trim);
     part(-w*.25,h+1.56,d*.24,3.37,.18,2.13,white);
     for(let j=0;j<Math.min(5,w/4);j++)part(w*.36-j*1.15,h+.55,-d*.3,.88,.76,1.15,'#f6f7eb');
    }
   }
  }
 }
}
function court(box,x,z,y,w,d,color,edge='#639478'){
 const stripe=(u,v,l,m)=>box(x+u,y+.115,z+v,l,.07,m,white);
 box(x,y-.05,z,w,.16,d,edge);box(x,y+.052,z,w*.8,.08,d*.81,color);
 for(const s of [-1,1]){
  stripe(s*w*.39,0,.11,d*.8);stripe(0,s*d*.4,w*.79,.11);stripe(0,s*d*.19,w*.65,.11);
 }
 stripe(0,0,w*.92,.16);stripe(0,0,.11,d*.39);
}
function* amenities(plan,box,face){
 yield* sportsOverviewDetails(plan,box,face,ground);
 rimbaCrossingOverview(box,ground); yield;
 // Continuous roof over the five numbered bus bays and the LRT link.
 for(const offset of busBayOffsets){
  const [x,z]=busBayFrame(0,offset),y=ground(x,z);
  box(x,y+3.3,z,3.5,.22,7.4,'#647f86');
  box(x,y-.27,z,3.54,.77,7.48,'#c4c4b7');
  box(x+.79,y+.55,z,.52,.35,4.56,'#a59b85');
  box(x+1.48,y+1.21,z,.13,1.12,7.34,'#829fa0');
  box(x-1.75,y+3.17,z,.1,.32,7.32,'#264454');
  for(let j=-3;j<=3;j++)box(x+j*.51,y+3.43,z,.067,.07,7.41,'#adbcbd');
  for(const side of [-1,1])box(x+side*1.43,y+1.55,z,.14,3.62,.14,stone);
 }
 for(const {p:[x,z],bearing:a,number:n,span} of plan.gates){
  if(n<=3)continue;
  const walk=n===5,r=span*.45,h=walk?3.24:4.34,y=ground(x,z);
  const part=(i,j,k,b,t,l,color)=>box(x+Math.cos(a)*i+Math.sin(a)*k,y+j,z-Math.sin(a)*i+Math.cos(a)*k,b,t,l,color,a);
  const blue='#244962',gold='#dcab52';
  for(const s of [-1,1]){
   const u=s*r,base=ground(x+Math.cos(a)*u,z-Math.sin(a)*u)-y;
   part(u,(h+base)/2-.35,0,.43,h-base+.7,.56,cream);
   part(u,base-.16,0,.78,.93,2.68,stone);
   for(let i=-2;i<=2;i++)part(u,base+.34,i*.51,.81,.16,.49,i%2?white:blue);
   part(u,h-.36,0,.7,.23,2.72,blue);
   if(!walk){
    part(u-s*.52,base+.35,.3,.27,1.49,.39,gold);
    for(let i=0;i<8;i++)part(u-s*.52,base+1.2+i*.31,.3,.11,.31,.13,i%2?'#cb3f39':white);
   }
  }
  const width=span+.7,depth=walk?3.5:2.88;
  part(0,h,0,width,.68,depth,blue);
  part(0,h-.23,0,width+.04,.085,depth+.08,gold);
  part(0,h+.41,0,width+.18,.18,depth+.28,walk?'#537fa0':'#a4b3b6');
  for(let k=-5;k<=5;k++)part(k*width*.094,h+.54,0,.065,.09,depth+.22,'#dce5e4');
  if(walk)for(const side of [-1,1]){
   part(side*1.29,1.25,0,.18,2.6,2.64,'#44798c');
   part(side*1.29,2.62,0,.21,.17,2.68,white);
  }
 }
}

// Synchronous callers and staged browser construction share the exact
// same seeded model; the overview and its editor use the staged path.
export function createModel(...args){return buildNow(modelStages(...args));}
export function* modelStages(T,plan,lite,assets={},prepared=null,maxTextureSize){
 const scene=new T.Scene(),sun=new T.DirectionalLight('#fff0d3',2.05),sky=new T.HemisphereLight('#fffefa','#cfdfef',1.66);
 sun.position.set(-.47,1,-.29);
 scene.fog=new T.Fog('#f3f6f4',200,500);
 scene.background=scene.fog.color;
 scene.add(sky,sun);
 let seed=3433;
 const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const blocks=[],plants=[],verts=[],colors=[],color=new T.Color();
 function face(a,b,c,d,tint){
  color.set(tint);
  for(const p of d?[a,b,c,c,d,a]:[a,b,c]){verts.push(...p);colors.push(color.r,color.g,color.b);}
 }
 const box=(...args)=>blocks.push(args);
 const streets=districtRoads();
 const exterior=[],cityGlow={value:0},outerFace=(...args)=>exterior.push(args);
 yield;
 let terrain;
 if(prepared){
  const tex=preparedTerrainTexture(T,prepared,maxTextureSize);
  const geometry=new T.BufferGeometry();geometry.parameters=prepared.parameters;
  geometry.setAttribute('position',new T.BufferAttribute(prepared.position,3));
  geometry.setAttribute('normal',new T.BufferAttribute(prepared.normal,3));
  geometry.setAttribute('uv',new T.BufferAttribute(prepared.uv,2));
  geometry.setIndex(new T.BufferAttribute(prepared.index,1));
  terrain=new T.Mesh(geometry,terrainMaterial(T,tex,cityGlow));
  for(const [i,row] of prepared.blocks.entries()){if((i&255)===0)yield;blocks.push(row);}
  for(const [i,row] of prepared.plants.entries()){if((i&255)===0)yield;plants.push(row);}
  for(const [i,row] of prepared.faces.entries()){if((i&511)===0)yield;face(...row);}
  for(const [i,row] of prepared.exterior.entries()){if((i&511)===0)yield;outerFace(...row);}
 }else terrain=yield* landscapeStages(T,plan,lite,rng,box,(...args)=>plants.push(args),face,streets,outerFace,cityGlow);
 yield;
 const boundary=boundaryMesh(T,terrain,plan,streets);
 scene.add(terrain,boundary.mesh,apron(T,plan.gates[0],lite));
 // Keep roof colours independent from the plants rejected by the grass mask.
 seed=13887;
 yield;
 yield* buildings(plan,box,face,rng);
 drawLibraryApproach(plan,box,face,terrainLevel(terrain));
 yield* amenities(plan,box,face);
 yield;
 entrances(T,scene,box,face);
 rail(T,plan,streets,box,face);
 gateStreet(plan,box);
 arenaFrontageFence(plan,box,face,terrainLevel(terrain));
 junctionSignals(box);
 yield;
 yield* buildArena(T,scene,box,face);
 yield;
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geo.computeVertexNormals();
 scene.add(new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false})));
 verts.length=colors.length=0;
 yield;
 const nightNear=[],reachCache=new Map();
 const nightWeight=(p)=>{const key=p[0]+':'+p[2];if(!reachCache.has(key))reachCache.set(key,campusLightWeight(p[0],p[2]));return reachCache.get(key);};
 for(const [i,args] of exterior.entries()){
  if((i&255)===0)yield;
  face(...args);
  for(const p of args[3]?[args[0],args[1],args[2],args[2],args[3],args[0]]:args.slice(0,3))nightNear.push(nightWeight(p));
 }
 const outside=new T.BufferGeometry();
 outside.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 outside.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 outside.setAttribute('nightNear',new T.Float32BufferAttribute(nightNear,1));
 outside.computeVertexNormals();
 scene.add(new T.Mesh(outside,districtMaterial(T,cityGlow)));
 function* batch(list,geo,foliage=false){
  // Small shared-geometry batches let Three reject whole off-screen blocks.
  const cells=new Map(),material=new T.MeshLambertMaterial({toneMapped:false,vertexColors:foliage});
  if(foliage)foliageDetail(material);
  let n=0;
  for(const row of list){
   if((n++&511)===0)yield;
   const key=Math.floor(row[0]/72)*64+Math.floor(row[2]/72);
   if(!cells.has(key))cells.set(key,[]);
   cells.get(key).push(row);
  }
  const transform=new T.Object3D();
  for(const rows of cells.values()){
   yield;
   const mesh=new T.InstancedMesh(geo,material,rows.length);
   for(const [i,[x,y,z,w,h,d,tint,yaw=0]] of rows.entries()){
    if((i&255)===0)yield;
    transform.position.set(x,y,z);transform.scale.set(w,h,d);transform.rotation.y=yaw;transform.updateMatrix();
    mesh.setMatrixAt(i,transform.matrix);mesh.setColorAt(i,color.set(tint));
   }
   scene.add(mesh);
  }
 }
 yield;
 yield* batch(blocks,new T.BoxGeometry());
 yield;
 const canopy=crownGeometry(T,lite);
 yield* batch(plants,canopy,true);
 const {p:[x,z],bearing}=plan.gates[0];
 const entry=new T.Group();
 entry.name='Gate 1 · Main Entrance';
 entry.position.set(x,ground(x,z),z);entry.rotation.y=bearing;scene.add(entry);
 // A simple, recognisable fallback while the entrance asset loads.
 const fallback=new T.Mesh(new T.CylinderGeometry(1,1,.66,36),new T.MeshLambertMaterial({color:0xe5e5de}));
 fallback.scale.set(10.1,1,3.65);fallback.position.y=6.31;entry.add(fallback);
 const booth=new T.Mesh(new T.BoxGeometry(3.4,6,4.1),new T.MeshLambertMaterial({color:0x285a62}));
 booth.position.y=3;entry.add(booth);
 const level=terrainLevel(terrain);
 yield;
 const avenues=installEvening(T,scene,plan,level,{map:true,lite,streets,lightReach:campusLightWeight});
 let updateGate,gatePower=0;
 function gateLighting(power){cityGlow.value=gatePower=power;updateGate?.(power);}
 function upgrade({entrance}){
  if(entrance){
   const gate=entrance();
   for(const mesh of [fallback,booth]){entry.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();}
   entry.add(gate);avenues.connect(gate);updateGate=registerNightSigns(gate);updateGate(gatePower);
  }
 }
 yield;
 upgrade(assets);
 yield;
 const cars=traffic(T,scene,plan.roads,level,true,lite);
 const students=walkers(T,scene,level,assets,lite);
 function life(time,camera){cars(time,null,true,cityGlow.value,camera);students.update(time,camera,this.hour);}
 return {scene,terrain,upgrade,boundary,life,startupTextures:[avenues.texture],release:students.release,haze:0,gateLighting,light:atmosphere(T,scene,sky,sun,plan,lite,avenues)};
}
