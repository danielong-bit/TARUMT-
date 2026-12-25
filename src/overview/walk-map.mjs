import {librarySteps,libraryRamp} from './arena-access.mjs';
import {campusPlan} from './plan.mjs';
import {directions} from './navigate.mjs';

// Bake the street layer only when a planned walk starts. The moving crop
// follows the player in north-up coordinates using the same X/Z as the HUD.
export function walkMap(walk){
 const plan=campusPlan({walking:true});
 const map=document.createElement('canvas');
 map.width=2220;map.height=1300;
 const c=map.getContext('2d');
 c.scale(3,3);c.translate(330,194);
 c.fillStyle='#172f35';c.fillRect(-330,-194,740,434);
 for(const {x,z,w,d,yaw} of plan.wings){
  c.save();c.translate(x,z);c.rotate(-yaw);c.fillStyle='#3b5960';c.fillRect(-w/2,-d/2,w,d);c.restore();
 }
 function stroke(pts,width,tint){
  c.beginPath();for(const p of pts)c.lineTo(...p);
  c.strokeStyle=tint;c.lineWidth=width;c.lineJoin='round';c.lineCap='round';c.stroke();
 }
 stroke([[0,-12],[0,12]],57,'#34615b');
 for(const [kind,pts,w] of plan.roads)stroke(pts,kind==='walk'?1.5:Math.min(w,6.5),kind==='walk'?'#637678':'#4b6367');
 for(const path of [librarySteps,libraryRamp])stroke(path,1.9,"#637678");
 stroke(walk.points,3.4,'#183845');stroke(walk.points,2,'#63e1ff');
 c.beginPath();c.arc(...walk.points.at(-1),3,0,Math.PI*2);c.fillStyle='#ff8a79';c.fill();
 let canvas=document.getElementById('oa-minimap');
 if(!canvas){
  canvas=document.createElement('canvas');canvas.id='oa-minimap';
  canvas.width=312;canvas.height=218;canvas.setAttribute('aria-label','Walking route');document.body.append(canvas);
 }
 const g=canvas.getContext('2d');
 return (x,z,yaw)=>{
  g.fillStyle='#172f35';g.fillRect(0,0,312,218);
  g.drawImage(map,(330+x)*3-156,(194+z)*3-109,312,218,0,0,312,218);
  g.fillStyle='#bce1e7';g.font='bold 18px system-ui';g.fillText('N',13,25);
  g.save();g.translate(156,109);g.rotate(-yaw);
  g.beginPath();g.moveTo(0,-15);g.lineTo(10,10);g.lineTo(0,6);g.lineTo(-10,10);g.closePath();
  g.strokeStyle='#15344e';g.lineWidth=4;g.stroke();g.fillStyle='#fff';g.fill();g.restore();
  return directions(walk,x,z,yaw);
 };
}
