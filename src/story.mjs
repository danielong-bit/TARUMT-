import {MALINJA_YUM} from './malinja-route.mjs';
import {forecourt} from './block-l/placement.mjs';

// Reuse Block L's cross-aisle in reverse, then take the central aisle
// into the hall. Free roam's street walk still ends on the landing.
export const storyRoute=Object.freeze([
  ...MALINJA_YUM, ...forecourt.slice(5,-1).reverse(),
  [-49.75,-3.75],[-46.31,-3.75]
].map(point=>Object.freeze([...point])));
const path=storyRoute;

// A checkpoint is an index on the existing collision-tested walk, not a
// second set of campus coordinates. Times belong to the prints, not the sky.
export const frames = [
  {at:1, place:'Gate 2', shot:'pintu', bird:[70,54], era:0, time:'12:10', word:'THE',
   clue:'Someone tucked a paper crane by the guard post.',
   note:'My first day. I stood at Pintu 2, pretending to read the map. You folded it into a bird and said, “Come on. Lunch.”'},
  {at:6, place:'Bus 5', shot:'bays', bird:[62.5,66.8], era:1, time:'18:05', word:'SEAT',
   clue:'Check the benches under the bus shelter.',
   note:'A hundred years later the paint has come off the bench. The two little birds we scratched underneath are still there.'},
  {at:8, place:'The courts', shot:'court', bird:[36,43], era:0, time:'07:10', word:'SAVE',
   clue:'Look across the courts, just above the fence.',
   note:'You always got here before me. You’d leave your bag on the ground and take one picture of the empty court, just to prove it.'},
  {at:11, place:'Block C', shot:'block', bird:[23,43], era:1, time:'15:35', word:'WINDOW',
   clue:'A bright fold is caught in the palms on the left.',
   note:'The path to Block C is almost gone. I follow it anyway. Every time I look through your camera, I can see where you went.'},
  {at:13, place:'West stairs', shot:'steps', bird:[44,67], era:0, time:'09:45', word:'ME',
   clue:'The last bird is waiting on the handrail.',
   note:'On graduation morning you gave me the camera. “If you ever come back without me, develop the roll. Read it by the clock.”'}
].map(Object.freeze);
export const destination = Object.freeze({at:MALINJA_YUM.length-1, place:'Yum Yum', shot:'yum', era:1});
export const table = Object.freeze({at:path.length-1, place:'Window table', shot:'table', era:1});
export const endings = {
  send: {title:'See you at noon.',
    text:'The shutter clicks. Back in 2026, a print slides out of the camera: a table by the window, two iced teas, and a hand waving you over. For once, you’re early.'},
  leave: {title:'A seat for two.',
    text:'You set the camera on the windowsill in 2126. Outside, a new student stops to study a map. You fold it into a bird. “Come on,” you say. “Lunch.”'}
};

export const goal = stage => frames[stage] ?? (stage>frames.length?table:destination);
export const checkpoint = stage => stage ? goal(stage-1).at : 0;
export const frameAligned = offset => Number.isFinite(offset)&&Math.abs(offset)<=2;
export const year = era => era === 1 ? 2126 : 2026;
export const saveKey = 'tar-umt.last-roll.v1';
export const newRoll = () => ({count:0, started:false, ending:null, unlocked:[]});

export function restoreRoll(raw) {
  try {
    const s = JSON.parse(raw);
    const valid = key => typeof key==='string'&&Object.hasOwn(endings,key);
    if (s?.started!==true || !Number.isInteger(s.count) || s.count<0 || s.count>frames.length) return newRoll();
    const unlocked = Array.isArray(s.unlocked) ? s.unlocked.filter(valid) : [];
    const ending = s.count===frames.length && valid(s.ending) ? s.ending : null;
    if (ending) unlocked.push(ending);
    const developed=s.count===frames.length&&(s.developed===true||ending);
    return {count:s.count, started:true, ending, unlocked:[...new Set(unlocked)],...(developed?{developed:true}:{})};
  } catch { return newRoll(); }
}

export function inOrder(order) {
  return order.length === frames.length && order.every((idx,i) =>
    Number.isInteger(idx) && !!frames[idx] && (!i || frames[order[i-1]].time < frames[idx].time));
}

export function canShoot(count, p, era) {
  const stop = goal(count), [x,z] = path[stop.at];
  if(stop===table)return p.supportId==='yum-hall'&&Math.hypot(x-p.x,z-p.z)<=1.45;
  return era === stop.era && Math.hypot(x-p.x,z-p.z) <= (stop===destination ? 1.7 : 3.2)
    && (stop===destination ? ['yum-south','yum-west-head'].includes(p.supportId) : p.supportId==='ground');
}

// Project onto the route up to this objective. A missed stop must point
// back towards the negative, never ahead to the next bend.
export function directions(count, p, yaw) {
  const end=goal(count).at;
  let gap=Infinity, leg=0, closest, left=0, distance=0;
  for(let i=end-1; i>=checkpoint(count); i--){
    const [u,v]=path[i], dx=path[i+1][0]-u, dz=path[i+1][1]-v;
    const len=Math.hypot(dx,dz);
    const t=Math.max(0,Math.min(1,((p.x-u)*dx+(p.z-v)*dz)/(len*len)));
    const x=u+t*dx, z=v+t*dz, d=Math.hypot(x-p.x,z-p.z);
    if(d<gap){gap=d;leg=i;closest=[x,z];distance=d+(1-t)*len+left;}
    left+=len;
  }
  let next=leg+1;
  if (next<end && Math.hypot(path[next][0]-p.x,path[next][1]-p.z)<.7) next++;
  const [x,z]=gap>1.4 ? closest : path[next];
  const dx=x-p.x,dz=z-p.z;
  return {distance:Math.ceil(distance),gap,closest,leg,angle:Math.atan2(dx*Math.cos(yaw)-dz*Math.sin(yaw),-dx*Math.sin(yaw)-dz*Math.cos(yaw)),x,z};
}

// Assist only moves via the game's collision solver. Stop at corners
// instead of cutting across kerbs, walls or stair supports.
export function followPath(count,p,move) {
  const d=directions(count,p,0), end=goal(count).at;
  const points=[d.closest,...path.slice(d.leg+1,end+1)];
  let next=0;
  return function step(dt) {
    let distance=4.8*dt;
    while(next<points.length&&distance>0) {
      const [x,z]=points[next],dx=x-p.x,dz=z-p.z,len=Math.hypot(dx,dz);
      if(len<.0001){next++;continue;}
      const amount=Math.min(len,distance);
      move(p,dx*amount/len,dz*amount/len,dt);
      if(Math.hypot(x-p.x,z-p.z)>len-amount+.005)return null;
      distance-=amount;
      if(amount<len)break;
      next++;
    }
    if(next===points.length)return null;
    return Math.atan2(p.x-points[next][0],p.z-points[next][1]);
  };
}
