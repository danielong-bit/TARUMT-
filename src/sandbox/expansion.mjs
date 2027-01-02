import {Group} from 'three';
import {makePlaces} from './places.mjs';
import {campusActions} from './campusActions.mjs';
import {installProps,createPropRack} from './props.mjs';
import {createTorch,installAtmosphere} from './atmosphere.mjs';
import {installZones} from './zones.mjs';
import {campusFixtures} from './fixtures.mjs';
import {incidentCamera} from './incidentCamera.mjs';
import {sandboxEvents as events} from './contracts.mjs';
import './campusActions.css';
import {bucket} from './bucket.mjs';
import {juiceCounter} from './juiceCounter.mjs';
import './bucket.css';

export function expansion(ctx){
 const {state,scene,hud,community,guard,photo}=ctx,env=state.scene;
 const world=new Group();world.name='Campus activities';scene.add(world);
 const commands=campusActions(ctx);
 const actors=new Set(community.people);
 const security={role:'guard',actor:guard,root:guard.root,react(){
  if(env.phase==='PATROL')guard.play('Stumble');
 }};
 actors.add(security);
 const places=makePlaces(ctx.field);
 Object.assign(ctx,places,{torch:createTorch(scene),world,actors,bins:new Set(community.bins),
  offer:commands.offer,action:commands.action,mirrorFrame:photo.mirrorFrame});
 // These seats are geometry-only until tick. Build before shader warmup
 // so the first turn towards Rimba never has to compile the bench layout.
 const fixtures=campusFixtures(ctx);
 // CITC can see the rack on its first turn. Only create its static mesh
 // here. Input, sound and spill logic still start on the first walk.
 const rack=createPropRack(ctx);
 const modules=[];
 let mode,activity,focus=null;
 const off=state.on(events.festival,on=>env.festival=!!on);
 const wash=places.point('toilet');
 // Keep only the washroom walls solid, with a wide open entrance on the south side.
 function open(p,x,y,z,normal){
  if(!world.visible||Math.abs(y-wash.y)>2||Math.abs(x-wash.x)>3.2||Math.abs(z-wash.z)>2.4)return true;
  const r=wash.x-x,f=z-wash.z;
  for(const [l,h,a,b] of [[-1.56,-1.4,-1.55,1.86],[2.4,2.56,-1.55,1.86],[-1.56,2.56,1.78,1.94],[-.94,.44,1.24,1.86],[1,2.2,.45,1.8]]){
   const dx=r-Math.max(l,Math.min(r,h)),dz=f-Math.max(a,Math.min(f,b));
   if(dx*dx+dz*dz>.085)continue;
   if((x-p.x)*-dx+(z-p.z)*dz>0)continue;
   normal.x=-dx;normal.z=dz;return false;
  }
  return true;
 }
 function tick(dt,active){
  world.visible=active;
  // Construct only on first entry, after the preset and audio state are bound.
  if(active&&!modules.length){
   for(const factory of [bucket,juiceCounter,installZones,campusFixtures,installProps,installAtmosphere,incidentCamera])
    modules.push(factory===campusFixtures?fixtures:factory===installProps?installProps(ctx,rack):factory(ctx));
  }
  if(mode!==env.machine){mode=env.machine;state.emit(events.time,mode);}
  const usable=active&&!env.phone&&!env.activity&&env.phase==='PATROL';
  commands.begin(dt,usable);
  for(const mod of modules)mod.tick(dt,active);
  if(activity!==env.activity){
   activity=env.activity;
   if(activity)hud.dataset.activity=activity;else delete hud.dataset.activity;
  }
  focus=commands.end();
 }
 return {tick,open,get target(){return focus;},dispose(){
  off();commands.dispose();for(const mod of modules.reverse())mod.dispose();
  if(!modules.length){rack.dispose();fixtures.dispose();ctx.torch.removeFromParent();ctx.torch.target.removeFromParent();ctx.torch.dispose();}
  actors.clear();world.removeFromParent();
 }};
}
