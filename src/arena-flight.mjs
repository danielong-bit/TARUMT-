// Optional, bounded PC flight slice. Coordinates are in the game model, not surveyed altitude.
import {gatePoint,gateCenter} from './gate-alignment.mjs';

export const FLIGHT_ROOF=Object.freeze({x:-17.45,z:5.2,id:'arena.sky-field'});
const [lx,lz]=gatePoint(gateCenter[0]-4.46,gateCenter[1]+14);
export const FLIGHT_LANDING=Object.freeze({x:lx,z:lz,radius:1.56,id:'ground'});
export const FLIGHT_HEADING=Math.atan2(FLIGHT_ROOF.x-lx,FLIGHT_ROOF.z-lz);
const ROOF_RADIUS=1.65, CRUISE=30.6, TOP=37.2;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const dist=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
const near=(x,z,q,r)=>(x-q.x)**2+(z-q.z)**2<=r*r;

export function flightInfo(p,flight,yaw,locked=false){
 const meters=dist(p,FLIGHT_LANDING),heading=Math.atan2(-(lx-p.x),-(lz-p.z))-yaw;
 const turn=Math.atan2(Math.sin(heading),Math.cos(heading));
 if(flight.phase==='landed')return '已落地 · WASD 继续走 · G 地图 · T 切换年代';
 const action=p.y<CRUISE-.05&&!near(p.x,p.z,FLIGHT_LANDING,FLIGHT_LANDING.radius)?'空格升到屋顶上方再向前飞':
  near(p.x,p.z,FLIGHT_LANDING,FLIGHT_LANDING.radius)?'松开方向键，按 Q 缓慢降落':
  meters<6?`已减速 · 落点还有 ${meters.toFixed(1)} m ${Math.abs(turn)<.24?'↑':turn<0?'→':'←'}`:
  `落点 ${meters.toFixed(0)} m ${Math.abs(turn)<.24?'↑':turn<0?'→':'←'} · 对准 Gate 1 门外`;
 return `${action}  |  WASD 飞行 · 空格/E 升 · Q 降 · ${locked?'鼠标转向':'拖动画面转向'}`;
}

export function newFlight(roofY){
 return {phase:'air',roofY,vx:0,vy:0,vz:0,buffer:0};
}
export function stopFlightVelocity(f){if(f){f.vx=0;f.vy=0;f.vz=0;f.buffer=0;}}

export function flyStep(p,f,{forward,strafe,up,yaw,dt,open,land}){
 if(f.phase!=='air'||!Number.isFinite(dt)||dt<=0)return;
 dt=Math.min(dt,.055);
 const meters=dist(p,FLIGHT_LANDING);
 const speed=(2.25+(10.8-2.25)*clamp((meters-2)/7,0,1))/Math.max(1,Math.hypot(forward,strafe));
 const wantedX=(-Math.sin(yaw)*forward+Math.cos(yaw)*strafe)*speed;
 const wantedZ=(-Math.cos(yaw)*forward-Math.sin(yaw)*strafe)*speed;
 const atLanding=near(p.x,p.z,FLIGHT_LANDING,FLIGHT_LANDING.radius);
 const atRoof=near(p.x,p.z,FLIGHT_ROOF,ROOF_RADIUS);
 const low=p.y<CRUISE;
 const ease=1-Math.exp(-dt*4.8),verticalEase=1-Math.exp(-dt*5.8);
 const ground=atLanding?land(p.x,p.z,false):null;
 // Briefly remember an early Q near the actual pad; the radius/clearance never expands.
 if(up>0||meters>3.5)f.buffer=0;
 else if(up<0&&meters>FLIGHT_LANDING.radius)f.buffer=.16;
 else f.buffer=Math.max(0,f.buffer-dt);
 const down=up<0||Number.isFinite(ground)&&f.buffer>0;
 const floor=Number.isFinite(ground)?ground:atRoof?f.roofY:CRUISE;
 const limit=up>0?6.2:down?-(Number.isFinite(ground)?clamp((p.y-ground)*.95,.28,5.4):5.4):0;
 f.vy+=(limit-f.vy)*verticalEase;
 f.vx+=((low||down&&atLanding?0:wantedX)-f.vx)*ease;
 f.vz+=((low||down&&atLanding?0:wantedZ)-f.vz)*ease;
 if(low)f.vx=f.vz=0;
 const n=Math.max(1,Math.ceil(Math.hypot(f.vx,f.vy,f.vz)*dt/.115));
 for(let i=0;i<n;i++){
  const y=clamp(p.y+dt*f.vy/n,floor,TOP);
  const x=clamp(p.x+dt*f.vx/n,-20.1,-11.9),z=clamp(p.z+dt*f.vz/n,3.1,70.4);
  const inColumn=(atLanding&&near(x,z,FLIGHT_LANDING,FLIGHT_LANDING.radius))||
    (atRoof&&near(x,z,FLIGHT_ROOF,ROOF_RADIUS));
  if((y>=CRUISE||inColumn)&&open(x,y,z)){p.x=x;p.y=y;p.z=z;}
  else if(open(p.x,y,p.z)){p.y=y;f.vx=f.vz=0;}
  else stopFlightVelocity(f);
 }
 if(down&&Number.isFinite(ground)&&p.y-ground<=.045&&land(p.x,p.z,true)!==null){
  stopFlightVelocity(f);f.phase='landed';
 }
}
