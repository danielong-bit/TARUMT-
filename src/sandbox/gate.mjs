import {
 BoxGeometry,CanvasTexture,CircleGeometry,Group,Mesh,MeshBasicMaterial,
 MeshStandardMaterial,PlaneGeometry,SRGBColorSpace,Vector3
} from 'three';
import {gateAngle,gateCenter,gatePoint} from '../gate-alignment.mjs';
import {CharacterAdapter} from './characterAdapter.mjs';
import {createSandbox} from './state.mjs';
import {gateFootprint} from './footprint.mjs';
import {interactionHud,targetBox} from './interaction.mjs';
import './hud.css';
import {installChaos} from './chaos.mjs';

function callBox(){
 const post=new Group(),steel=new MeshStandardMaterial({color:0x193650});
 function block(w,h,d,y){
  const piece=new Mesh(new BoxGeometry(w,h,d),steel);
  piece.position.y=y;post.add(piece);
 }
 block(.16,1.25,.14,.625);block(.38,.56,.18,1.32);block(.34,.08,.32,.04);
 const panel=document.createElement('canvas');panel.width=128;panel.height=192;
 const ctx=panel.getContext('2d');
 ctx.fillStyle='#0654a5';ctx.fillRect(0,0,128,192);
 ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='700 24px sans-serif';ctx.fillText('GATE 1',64,36);
 for(let i=0;i<4;i++)ctx.fillRect(32,52+i*7,64,3);
 ctx.fillStyle='#6efffa';ctx.beginPath();ctx.arc(64,129,38,0,2*Math.PI);ctx.fill();
 ctx.fillStyle='#082443';ctx.font='bold 20px sans-serif';ctx.fillText('CALL',64,136);
 const map=new CanvasTexture(panel);map.colorSpace=SRGBColorSpace;
 const face=new Mesh(new PlaneGeometry(.36,.54),new MeshBasicMaterial({map,toneMapped:false}));
 face.position.set(0,1.32,.092);post.add(face);return post;
}

export function installGateSandbox(scene,field,allowed,options){
 const state=createSandbox(),guard=new CharacterAdapter(),station=callBox(),group=new Group();
 group.name='Gate 1 · security desk';group.visible=false;scene.add(group);
 const pad=document.createElement('canvas');pad.width=pad.height=64;
 const ctx=pad.getContext('2d'),falloff=ctx.createRadialGradient(32,32,1,32,32,32);
 falloff.addColorStop(0,'#fff');falloff.addColorStop(.43,'rgba(255,255,255,.82)');
 falloff.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=falloff;ctx.fillRect(0,0,64,64);
 const shade=new MeshBasicMaterial({map:new CanvasTexture(pad),color:0x100d0a,transparent:true,opacity:.49,depthWrite:false});
 const disc=new CircleGeometry(1,20);
 function place(obj,u,v,size){
  const [x,z]=gatePoint(gateCenter[0]+u,gateCenter[1]+v);
  const floor=field.at(x,z).find(s=>s.id==='ground');
  // The stone apron in gate.mjs sits 89 mm above the terrain support.
  obj.position.set(x,(floor?.y??0)+.089,z);obj.rotation.y=gateAngle;
  const shadow=new Mesh(disc,shade);
  shadow.rotation.x=-Math.PI/2;shadow.scale.set(size*1.34,size,1);
  shadow.position.copy(obj.position);shadow.position.y+=.012;
  group.add(obj,shadow);
  return shadow;
 }
 const guardShade=place(guard.root,-1.65,3.55,.41);
 place(station,-.27,3.76,.3);
 const pos=guard.root.position;
 const targets=[
  targetBox('guard','Greet guard',pos,.62,1.88,.39,gateAngle),
  targetBox('intercom','Call guard',station.position,.42,1.63,.22,gateAngle)
 ];
 const hud=interactionHud(state,targets,allowed);
 const chaos=installChaos(state,guard,place,field,options);
 const off=state.on('interact',id=>{
  if(id==='guard'){
   if(guard.play('Whistle'))state.emit('subtitle',{speaker:'Guard',text:'Selamat datang! Student ID ready?'});
  }else if(id==='intercom'&&guard.play('Point')){
   state.emit('subtitle',{speaker:'Gate 1',text:'Security desk connected.',duration:.8});
   state.emit('subtitle',{speaker:'Guard',text:'Walk past the booth, sebelah kiri.'});
  }
 });
 const front=new Vector3(Math.sin(gateAngle),0,Math.cos(gateAngle));
 const gateOpen=gateFootprint(pos,station.position);
 return {
  state,chaos,interact:hud.interact,open:(...args)=>gateOpen(...args)&&chaos.open(...args),
  tick(dt,p,camera,speed,hour,era,live){
   const active=live&&allowed();
   state.update(p,speed,active,hour,era);
   chaos.tick(dt,p,camera,active,(p.x-pos.x)**2+(p.z-pos.z)**2<36*36);
   const patrol=chaos.phase==='PATROL';
   const dx=p.x-pos.x,dz=p.z-pos.z,d2=dx*dx+dz*dz;
   group.visible=active&&(!patrol||d2<36*36&&state.scene.machine!=='night');
   const near=group.visible&&patrol&&!chaos.locked&&d2<7*7&&Math.abs(p.y-pos.y)<2&&dx*front.x+dz*front.z>-.38;
   hud.tick(dt,camera,active,near,active&&patrol&&!chaos.locked?chaos.target:null);
   if(group.visible){
    guardShade.position.copy(pos);guardShade.position.y+=.012;
    if(patrol){
     const angle=near?Math.atan2(dx,dz):gateAngle;
     const diff=angle-guard.root.rotation.y;
     guard.root.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-7*dt));
    }
    if(chaos.phase!=='DRAG_OUT')guard.update(dt,chaos.phase==='CHASE'?6:chaos.phase==='RELEASE'?3:0);
   }
  },
  dispose(){
   chaos.dispose();off();hud.dispose();group.removeFromParent();guard.dispose();shade.map.dispose();shade.dispose();disc.dispose();
   station.traverse(o=>{if(!(o instanceof Mesh))return;o.geometry?.dispose();o.material?.map?.dispose();o.material?.dispose();});
  }
 };
}
