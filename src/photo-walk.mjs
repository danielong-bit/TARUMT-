import {storyRoute as path, canShoot, checkpoint, directions, followPath, frames, goal, year,table} from './story.mjs';

const $=id=>document.getElementById(id);
export function createPhotoWalk({story, player:p, mover, camera, touch, point, controls}) {
  let step=null, lastLabel='', blocked=false;
  const hud=$('walk-story'), action=$('story-action'), journal=$('journal');
  const pin=document.createElement('div');
  pin.id='photo-pin';pin.setAttribute('aria-hidden','true');
  pin.innerHTML='<svg viewBox="0 0 24 24"><path d="M3 7h4l2-3h6l2 3h4v13H3z"/><circle cx="12" cy="13" r="4"/></svg>';
  hud.append(pin);
  const near=()=>canShoot(story.stage,p,goal(story.stage).era);
  function spawn(count,era){
    const i=checkpoint(count),[x,z]=path[i],[a,b]=path[i+1];
    step=null;blocked=false;
    controls.place({x,z,yaw:Math.atan2(x-a,z-b),era,id:count>frames.length?'yum-south':'ground'});
  }
  story.connect({spawn,...controls});
  function show(on){
    hud.hidden=!on;
    document.body.classList.toggle('on-roll',on);
    if(!on){step=null;pin.hidden=true;}
    if(on)draw();
  }
  function interact(){
    if(!story.active||hud.hidden)return;
    if(near())return story.open('camera',controls.era());
    if(step){step=null;draw();return;}
    const nav=directions(story.stage,p,camera.rotation.y);
    if(blocked||nav.gap>4)return spawn(story.stage,controls.era());
    controls.stop();
    step=followPath(story.stage,p,mover.move);
    draw();
  }
  function draw() {
    if(hud.hidden)return;
    const i=story.stage, goalNow=goal(i), ready=near(), era=controls.era();
    const d=directions(i,p,camera.rotation.y);
    const label=ready?'Open camera':step?'Stop walking':blocked||d.gap>4?'Back to checkpoint':'Auto-walk';
    const task=ready?(goalNow===table?'Final exposure':'Search both years'):d.gap>4?'Off route':d.distance+' m';
    const key=[i,era,task,label].join('|');
    if(key!==lastLabel){
      lastLabel=key;
      journal.textContent='Roll · '+story.count+'/'+frames.length;
      $('story-stop').textContent=goalNow.place;
      $('story-task').textContent=year(era)+'  /  '+task;
      $('bearing').textContent=ready?'◎':'↑';
      action.innerHTML=(touch?'':'<kbd>E</kbd>')+label;
    }
    $('bearing').style.transform='rotate('+(ready?0:d.angle)+'rad)';
    const [x,z]=path[goalNow.at];
    const floor=mover.field.at(x,z).find(s=>s.id===(goalNow===table?'yum-hall':i===frames.length?'yum-south':'ground'));
    pin.hidden=true;
    if(!floor||ready||d.distance>50)return;
    camera.updateMatrixWorld();
    point.set(x,floor.y+1.72,z).project(camera);
    if(point.z<0||point.z>=1||Math.abs(point.x)>.93||Math.abs(point.y)>.73)return;
    pin.hidden=false;
    pin.style.left=((1+point.x)*50)+'%';
    pin.style.top=((1-point.y)*50)+'%';
  }
  journal.onclick=()=>story.open('journal',controls.era());
  action.onclick=interact;
  return {
    show,draw,interact,
    get walking(){return step!==null;},
    key(e){
      if(!story.active||hud.hidden||e.repeat||e.altKey||e.ctrlKey||e.metaKey)return false;
      if(e.code==='KeyJ'){journal.click();return true;}
      if(e.code==='KeyE'){interact();return true;}
      return false;
    },
    advance(dt,moving){
      if(!story.active||hud.hidden)return false;
      if(moving){step=null;blocked=false;}
      if(!step)return false;
      const heading=step(dt);
      if(heading===null){step=null;blocked=!near();}
      else controls.look(heading,dt);
      return true;
    }
  };
}
