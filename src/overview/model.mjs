import {blueprintLayer} from '../contribute/blueprint.mjs';
import {visibleMap} from './visible-map.mjs';
import {preparedTerrainTexture} from './prepared-terrain-texture.mjs';
import {buildNow} from '../build-stages.mjs';
import {installEvening} from '../campus-evening.mjs';
import {registerNightSigns} from '../campus-night-signs.mjs';
import {districtMaterial,terrainMaterial} from './pavement.mjs';
import {traffic} from '../traffic.mjs';
import {walkers} from './walkers.mjs';
import {junctionSignals} from './junction.mjs';
import {gateStreet,apron,gateFascia} from './frontage.mjs';
import {crownGeometry,foliageDetail} from './grove.mjs';
import {ttssFacade,libraryEntrance} from './landmarks.mjs';
import {libraryFront,terraceStairs} from './library-terrace.mjs';
import {citcOverviewRoof} from './citc-roof.mjs';
import {atmosphere} from './weather.mjs';
import {campusProfile as ground} from '../campus-height.mjs';
import {arenaDrive} from './arena-drive.mjs';
import {buildArena} from './arena-model.mjs';
import {historicSite} from './arena-history.mjs';
import {timeWave} from './time-wave.mjs';
import {scanSection} from './scan-section.mjs';
import {shuttleLoop} from './shuttle-loop.mjs';
import {busBayFrame,busBayOffsets} from '../bus-bays.mjs';
import {entrances,rail,boundaryMesh,terrainLevel} from './perimeter.mjs';
import {districtRoads} from './district.mjs';
import {campusLightWeight} from './night-reach.mjs';
import {landscapeStages} from './landscape.mjs';
import {landscapeFaces,prependFloats} from './landscape-faces.mjs';
import {sportsOverviewDetails} from './sports-detail.mjs';
import {wingFoundation} from './wing-foundation.mjs';

const cream='#f7f3dc',stone='#e2decf',glass='#476674',white='#fffef5',trim='#bcc3c1';
function* buildings(plan,box,face,rng,terrain){
 for(const {x,z,w,d,yaw,roof,h,name,facade} of plan.wings){
  yield;
  const c=Math.cos(yaw),s=Math.sin(yaw),base=ground(x,z);
  const pos=(a,b,k)=>[x+a*c+k*s,base+b,z-a*s+k*c],part=(a,b,k,l,m,n,col)=>box(...pos(a,b,k),l,m,n,col,yaw);
  if(name==='TTSS'){ttssFacade(part,pos,face,h);continue;}
  if(roof==='library'&&w<28)libraryEntrance(part,w,h);
  const brick=name.includes('Red Bricks'),isHall=roof==='hall',blockM=name==='Block M';
  const wall=brick?'#bb7151':roof==='hostel'?'#edc166':roof==='library'?cream:rng()<.43?'#f3e1c2':'#eeeade';
  if(roof==='library')libraryFront(part,w,d,h,facade);
  else part(0,h*.5-1.6,0,w,h+3.2,d,blockM?'#b5654f':wall);
  const footing=wingFoundation(terrain,{x,z,w,d,yaw},base,roof==='library'?2.8:3.2);
  if(footing)part(0,footing.y-base,0,w,footing.height,d,'#b8b4a5');
  if(roof!=='library'&&w>3&&d>3){
   const floors=isHall?2:Math.max(1,Math.round(h/3.45)),dy=h/floors,bays=Math.max(1,Math.round(w/2.45));
   for(const side of [-1,1]){
    for(let i=0;i<floors;i++){
     const y=dy*(i+.56),v=side*(d/2+.04),u=side*(w/2+.04);
     part(0,y,v,w-.85,dy*.53,.11,glass);part(0,y-dy*.28,v,w-.5,.22,.57,blockM?cream:stone);
     if(blockM&&side>0)part(0,dy*i,0,w+.37,.32,d+.37,cream);
     if(d>5)part(u,y,0,.1,dy*.46,d*.6,'#587585');
    }
    for(let i=1;i<bays;i++)part((i/bays-.5)*w,h*.49,side*(d/2+.16),i%3===0?.43:.18,h,.26,blockM?cream:wall);
    for(let i=1;i<d/3-1;i++)part(side*(w/2+.18),h*.48,(i*3-d/2)*.67,.35,h,.34,wall);
    if(w>9)part((w/2-1.4)*side,h*.5,side*d*.5,1.4,h,.44,brick?'#8f4b37':blockM?cream:stone);
   }
  }
  part(0,h-.12,0,w+.68,.36,d+.68,white);
  const a=w/2+.34,b=d/2+.34;
  if(['tile','hostel','library','brown'].includes(roof)&&w>3&&d>3){
   const deep=d>w,brow=Math.min(a,b),l=Math.max(a,b),ridge=l-brow*.88,k=h+Math.min(2.3,brow*.4);
   const p=(u,y,v)=>deep?pos(v,y,u):pos(u,y,v);
   const col=roof==='library'?'#877062':roof==='brown'?'#735c4d':roof==='hostel'?'#827368':rng()<.56?'#bd674b':'#d47e5d',tile=blockM?'#b86962':col;
   for(const s of [-1,1]){face(p(-l,h,s*brow),p(l,h,s*brow),p(ridge,k,0),p(-ridge,k,0),tile);face(p(s*l,h,-brow),p(s*l,h,brow),p(s*ridge,k,0),null,tile);}
   if((name==='Block C'&&z>1||name==='Block D'&&z>-36)&&w>20){
    for(let i=-5;i<=5;i++){const q=(u,v)=>pos(i*1.72+u,k+(h-k)*v/b+.11,v);face(q(-.8,.45),q(.8,.45),q(.8,3.55),q(-.8,3.55),'#3a5975');}
   }
   part(0,k,0,deep?.22:ridge*2,.15,deep?ridge*2:.22,'#edb599');
  }else if(roof==='tennis'){
   for(let j=-1;j<=1;j++)court(box,x+w*j/3,z,base+h+.12,w/3-.15,d-.4,'#53a580','#cb7962');
  }else{
   part(0,h+.11,0,w,.14,d,roof==='metal'?'#c5d0d1':isHall?'#e2c5a7':'#d2d1c5');
   for(const s of [-1,1]){part(0,h+.28,s*b,w+.8,.42,.24,white);part(s*a,h+.28,0,.24,.42,d+.8,white);}
   if(name==='CITC'&&roof==='solar')citcOverviewRoof(w,d,h,part,pos,face);
   else if(roof==='solar'||roof==='skylight'){
    const cols=Math.max(1,Math.floor(w/3.2)),rows=Math.max(1,Math.floor(d/2));
    for(let i=0;i<rows;i++)for(let j=0;j<cols;j++)
     part((j-(cols-1)/2)*(w-.8)/cols,h+.43,(i-(rows-1)/2)*(d-1)/rows,(w-.8)/cols-.1,.28,(d-1)/rows-.12,roof==='skylight'?(i%3?'#618291':'#cae1e0'):'#486886');
   }else if(w>6&&d>4){
    if(roof==='metal'||isHall)for(let i=1;i<w;i+=1.65)part(i-w/2,h+.26,0,.11,.22,d,'#e8ece9');
    if(isHall)for(const s of [-1,1])for(const r of [-2,-1,1,2])for(let i=-3;i<=3;i++)part(s*6.84+i*1.66,h+.54,Math.sign(r)*(Math.abs(r)*5-2),1.54,.25,4.12,'#486582');
    else{
     part(-w*.25,h+.78,d*.24,3.2,1.45,1.99,trim);part(-w*.25,h+1.56,d*.24,3.37,.18,2.13,white);
     for(let j=0;j<Math.min(5,w/4);j++)part(w*.36-j*1.15,h+.55,-d*.3,.88,.76,1.15,'#f6f7eb');
    }
   }
  }
 }
}
function court(box,x,z,y,w,d,col,edge='#639478'){
 const st=(u,v,l,m)=>box(x+u,y+.115,z+v,l,.07,m,white);
 box(x,y-.05,z,w,.16,d,edge);box(x,y+.052,z,w*.8,.08,d*.81,col);
 for(const s of [-1,1]){st(s*w*.39,0,.11,d*.8);st(0,s*d*.4,w*.79,.11);st(0,s*d*.19,w*.65,.11);}
 st(0,0,w*.92,.16);st(0,0,.11,d*.39);
}
function* amenities(plan,box,face){
 yield* sportsOverviewDetails(plan,box,face,ground);
 for(const off of busBayOffsets){
  const [x,z]=busBayFrame(0,off),y=ground(x,z);
  box(x,y+3.3,z,3.5,.22,7.4,'#647f86');box(x,y-.27,z,3.54,.77,7.48,'#c4c4b7');
  box(x+.79,y+.55,z,.52,.35,4.56,'#a59b85');box(x+1.48,y+1.21,z,.13,1.12,7.34,'#829fa0');box(x-1.75,y+3.17,z,.1,.32,7.32,'#264454');
  for(let j=-3;j<=3;j++)box(x+j*.51,y+3.43,z,.067,.07,7.41,'#adbcbd');
  for(const s of [-1,1])box(x+s*1.43,y+1.55,z,.14,3.62,.14,stone);
 }
 for(const {p:[x,z],bearing:a,number:n,span} of plan.gates){
  if(n<=3)continue;
  const walk=n===5,r=span*.45,h=walk?3.24:4.34,y=ground(x,z),co=Math.cos(a),si=Math.sin(a),blue='#244962',gold='#dcab52';
  const part=(i,j,k,b,t,l,col)=>box(x+co*i+si*k,y+j,z-si*i+co*k,b,t,l,col,a);
  for(const s of [-1,1]){
   const u=s*r,base=ground(x+co*u,z-si*u)-y;
   part(u,(h+base)/2-.35,0,.43,h-base+.7,.56,cream);part(u,base-.16,0,.78,.93,2.68,stone);part(u,h-.36,0,.7,.23,2.72,blue);
   for(let i=-2;i<=2;i++)part(u,base+.34,i*.51,.81,.16,.49,i%2?white:blue);
   if(!walk){part(u-s*.52,base+.35,.3,.27,1.49,.39,gold);for(let i=0;i<8;i++)part(u-s*.52,base+1.2+i*.31,.3,.11,.31,.13,i%2?'#cb3f39':white);}
  }
  const w=span+.7,d=walk?3.5:2.88;
  part(0,h,0,w,.68,d,blue);part(0,h-.23,0,w+.04,.085,d+.08,gold);part(0,h+.41,0,w+.18,.18,d+.28,walk?'#537fa0':'#a4b3b6');
  for(let k=-5;k<=5;k++)part(k*w*.094,h+.54,0,.065,.09,d+.22,'#dce5e4');
  if(walk)for(const s of [-1,1]){part(s*1.29,1.25,0,.18,2.6,2.64,'#44798c');part(s*1.29,2.62,0,.21,.17,2.68,white);}
 }
}

export function createModel(...args){return buildNow(modelStages(...args));}
export function* modelStages(T,plan,lite,assets={},prepared=null,maxTextureSize,step){
 const scene=new T.Scene(),sun=new T.DirectionalLight('#fff0d3',2.05),sky=new T.HemisphereLight('#fffefa','#cfdfef',1.66);
 sun.position.set(-.47,1,-.29);scene.fog=new T.Fog('#f3f6f4',200,500);scene.background=scene.fog.color;scene.add(sky,sun);
 let seed=3433;const rng=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const blocks=[],plants=[],verts=[],colors=[],color=new T.Color(),palette=new Map();
 const linear=tint=>{if(typeof tint!=='string')return color.set(tint);let v=palette.get(tint);if(!v)palette.set(tint,v=new T.Color(tint));return v;};
 function face(a,b,c,d,tint){
  const {r,g,b:bl}=linear(tint);
  verts.push(a[0],a[1],a[2],b[0],b[1],b[2],c[0],c[1],c[2]);colors.push(r,g,bl,r,g,bl,r,g,bl);
  if(d){verts.push(c[0],c[1],c[2],d[0],d[1],d[2],a[0],a[1],a[2]);colors.push(r,g,bl,r,g,bl,r,g,bl);}
 }
 const box=(...a)=>blocks.push(a),streets=assets.streets??districtRoads(),exterior=[],cityGlow={value:0},outerFace=(...a)=>exterior.push(a);
 yield;
 let terrain;
 if(prepared){
  const tex=preparedTerrainTexture(T,prepared,maxTextureSize),geo=new T.BufferGeometry();geo.parameters=prepared.parameters;
  geo.setAttribute('position',new T.BufferAttribute(prepared.position,3));geo.setAttribute('normal',new T.BufferAttribute(prepared.normal,3));
  geo.setAttribute('uv',new T.BufferAttribute(prepared.uv,2));geo.setIndex(new T.BufferAttribute(prepared.index,1));
  terrain=new T.Mesh(geo,terrainMaterial(T,tex,cityGlow));
  for(const [i,row] of prepared.blocks.entries()){if((i&255)===0)yield;blocks.push(row);}
  for(const [i,row] of prepared.plants.entries()){if((i&255)===0)yield;plants.push(row);}
  // Older prepared landscapes and the in-thread fallback still use rows.
  if(prepared.faces)for(const [i,row] of prepared.faces.entries()){if((i&511)===0)yield;face(...row);}
  if(prepared.exterior)for(const [i,row] of prepared.exterior.entries()){if((i&511)===0)yield;outerFace(...row);}
 }else terrain=yield* landscapeStages(T,plan,lite,rng,box,(...a)=>plants.push(a),face,streets,outerFace,cityGlow);
 yield;
 const boundary=boundaryMesh(T,terrain,plan,streets),visibility=visibleMap(T,terrain);
 const timeline=timeWave(T,plan.gates[0].p);
 const section=scanSection(T,scene,timeline);
 timeline.surface(terrain.material,-1,true);
 timeline.surface(boundary.mesh.material);
 visibility.registerFaces(boundary.mesh);
 scene.add(visibility.surface,boundary.mesh,apron(T,plan.gates[0],lite));
 seed=13887;step?.();yield;
 const {renderPlan,pickBlueprint}=blueprintLayer(T,scene,plan,timeline.clock);
 yield* buildings(renderPlan,box,face,rng,terrain);
 terraceStairs(plan,box,face,terrainLevel(terrain));
 yield* amenities(plan,box,face);step?.();yield;
 entrances(T,scene,box,face);rail(T,plan,streets,box,face);gateStreet(plan,box);
 const arenaBlocks=[],arenaBox=(...a)=>arenaBlocks.push(a);
 yield* arenaDrive(T,scene,box,face,terrainLevel(terrain),plan.gates[0].bearing,timeline,arenaBox);
 junctionSignals(box);yield;
 const start=scene.children.length,split=verts.length;
 yield* buildArena(T,scene,arenaBox,face);step?.();yield;
 for(const mesh of scene.children.slice(start))timeline.stage(mesh,2);
 const shell=new T.BufferGeometry();
 shell.setAttribute('position',new T.Float32BufferAttribute(verts.splice(split),3));
 shell.setAttribute('color',new T.Float32BufferAttribute(colors.splice(split),3));
 shell.computeVertexNormals();
 const facade=new T.Mesh(shell,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false}));
 facade.name='Arena · 2026 facade';visibility.registerFaces(facade);scene.add(facade);timeline.stage(facade,2);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(prependFloats(prepared?.curbBuffers?.position,verts),3));
 geo.setAttribute('color',new T.BufferAttribute(prependFloats(prepared?.curbBuffers?.color,colors),3));
 geo.computeVertexNormals();
 const buildingsMesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false}));
 timeline.surface(buildingsMesh.material);visibility.registerFaces(buildingsMesh);scene.add(buildingsMesh);
 verts.length=colors.length=0;yield;
 const district=prepared?.districtBuffers??(yield* landscapeFaces(T,exterior,true));
 const outside=new T.BufferGeometry();
 for(const [name,array] of Object.entries(district))outside.setAttribute(name,new T.BufferAttribute(array,name==='nightNear'?1:3));
 const districtMesh=new T.Mesh(outside,districtMaterial(T,cityGlow));
 visibility.registerFaces(districtMesh);scene.add(districtMesh);
 function* batch(list,g,foliage=false,phase=-1){
  const cells=new Map(),mat=new T.MeshLambertMaterial({toneMapped:false,vertexColors:foliage});
  if(foliage)foliageDetail(mat,timeline.clock);
  if(phase<0)timeline.surface(mat);
  let n=0;
  for(const row of list){
   if((n++&511)===0)yield;
   const k=phase>=0?0:Math.floor(row[0]/72)*64+Math.floor(row[2]/72);let b=cells.get(k);if(!b)cells.set(k,b=[]);b.push(row);
  }
  const m=new T.Matrix4(),p=new T.Vector3(),s=new T.Vector3(),q=new T.Quaternion(),up=new T.Vector3(0,1,0);
  for(const rows of cells.values()){
   yield;const mesh=new T.InstancedMesh(g,mat,rows.length);
   for(const [i,[x,y,z,w,h,d,tint,yaw=0]] of rows.entries()){
    if((i&255)===0)yield;
    if(yaw===0)m.makeScale(w,h,d).setPosition(x,y,z);else m.compose(p.set(x,y,z),q.setFromAxisAngle(up,yaw),s.set(w,h,d));
    mesh.setMatrixAt(i,m);mesh.setColorAt(i,linear(tint));
   }
   // Blocks, street furniture and trees share the same fixed world-space
   // instance layout. Clip each cell while keeping its original ID order.
   if(phase>=0)timeline.stage(mesh,phase);
   visibility.registerInstances(mesh);scene.add(mesh);
  }
 }
 yield;yield* batch(blocks,new T.BoxGeometry());yield;yield* batch(plants,crownGeometry(T,lite),true);
 yield* batch(arenaBlocks,new T.BoxGeometry(),false,2);
 for(const phase of [0,1]){
  yield* batch(historicSite(phase),new T.BoxGeometry(),false,phase);
 }
 step?.();
 const {p:[x,z],bearing}=plan.gates[0],entry=new T.Group();
 entry.name='Gate 1 · Main Entrance';entry.position.set(x,ground(x,z),z);entry.rotation.y=bearing;scene.add(entry);
 const fallback=new T.Mesh(new T.CylinderGeometry(1,1,.66,36),new T.MeshLambertMaterial({color:0xe5e5de}));
 fallback.scale.set(10.1,1,3.65);fallback.position.y=6.31;entry.add(fallback);
 const booth=new T.Mesh(new T.BoxGeometry(3.4,6,4.1),new T.MeshLambertMaterial({color:0x285a62}));
 booth.position.y=3;entry.add(booth);
 const level=terrainLevel(terrain);yield;
 const avenues=installEvening(T,scene,renderPlan,level,{map:true,lite,streets,lightReach:campusLightWeight,timeline});
 let updateGate,gatePower=0;
 const gateLighting=power=>{cityGlow.value=gatePower=power;updateGate?.(power);};
 function upgrade({entrance}){
  if(!entrance)return;
  const gate=entrance();gateFascia(T,gate);
  for(const mesh of [fallback,booth]){entry.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();}
  entry.add(gate);avenues.connect(gate);updateGate=registerNightSigns(gate);updateGate(gatePower);
 }
 yield;upgrade(assets);yield;
 const cars=traffic(T,scene,plan.roads,level,true,lite),students=walkers(T,scene,level,assets,lite);
 const shuttles=shuttleLoop(T,scene,level);
 return {scene,terrain,pickBlueprint,pick:visibility.pick,upgrade,boundary,timeline,life(time,cam){
  timeline.tick(time);section();visibility.update(cam);shuttles(time);
  cars(time,null,true,cityGlow.value,cam);students.update(time,cam,this.hour);
 },startupTextures:[avenues.texture],release:students.release,haze:0,gateLighting,light:atmosphere(T,scene,sky,sun,plan,lite,avenues,timeline)};
}
