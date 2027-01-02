import {visibleActor} from './floorChaos.mjs';
import {ConeGeometry,CylinderGeometry,Group,SphereGeometry} from 'three';
import {batch,discard,near} from './atmosphereArt.mjs';
import {sandboxEvents} from './contracts.mjs';

export function installFestival(ctx){
 const {state,actors,player,point,world}=ctx;
 const rows=['gate','red','yum'].map(key=>({
  center:point(key),
  lanterns:Array.from({length:11},(_,i)=>point(key,i*1.22-6.1,key==='gate'?12:4))
 }));
 const group=new Group();world.add(group);
 group.name='Festival · lantern avenues';
 const shades=batch(group,new SphereGeometry(1,12,8),33,true);
 const caps=batch(group,new CylinderGeometry(1,1,1,10),99,true);
 const supports=batch(group,new CylinderGeometry(1,1,1,6),12);
 const hats=batch(group,new ConeGeometry(1,1,10),30,true);
 const gold=0xffc04c,red=0xdc282e;
 let enabled=!!state.scene.festival,last=-1;
 const stop=state.on(sandboxEvents.festival,on=>state.scene.festival=enabled=!!on);
 function tick(dt,active){
  group.visible=active&&enabled&&state.scene.machine!=='night';
  if(!group.visible)return;
  let bits=0;
  for(let i=0;i<rows.length;i++)if(near(player,rows[i].center,55))bits|=1<<i;
  if(last!==bits){
   shades.clear();caps.clear();supports.clear();
   for(let j=0;j<rows.length;j++){
    if(!(bits&(1<<j)))continue;
    const row=rows[j];
    for(const i of [0,10]){
     const pos=row.lanterns[i];
     supports.put(pos.x,row.center.y+2.44,pos.z,0x874735,.06,4.88,.06);
    }
    row.lanterns.forEach(({x,z},i)=>{
     const y=row.center.y+3.75+(i-5)**2*.032;
     shades.put(x,y,z,i%2?red:0xf14729,.265,.315,.265);
     caps.put(x,y+.29,z,gold,.12,.065,.12);
     caps.put(x,y-.29,z,gold,.12,.065,.12);
     caps.put(x,y-.42,z,gold,.025,.22,.025);
    });
   }
   shades.flush();caps.flush();supports.flush();last=bits;
  }
  hats.clear();
  if(bits)for(const {root,role} of actors){
   if(!visibleActor(root)||!near(root.position,player,22)||role==='guard'||role==='night_entity')continue;
   if(!rows.some(row=>near(root.position,row.center,18)))continue;
   const {x,y,z}=root.position;
   hats.put(x,y+root.scale.y*1.925,z,red,.2,.28,.2,.08);
  }
  hats.flush();
 }
 return {tick,dispose(){stop();discard(group);}};
}
