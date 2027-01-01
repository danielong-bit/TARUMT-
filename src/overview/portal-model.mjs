import {openArrivalLane} from './frontage.mjs';
import {gatePlacement} from '../gate-model.mjs';
import crestFile from '../assets/gate-tar-umt.webp?inline';
import {modelStages} from './model.mjs';
import {districtRoads} from './district.mjs';
import {prepareOverviewLandscape} from './landscape-preload.mjs';
import {buildInFrames,framePause} from '../build-stages.mjs';
import {disposeModel} from './draft.mjs';
import {rebuildQueue} from './rebuild-queue.mjs';
import {paintLoading} from '../loading/loading.mjs';

export async function prepareMap({T,plan,lite,renderer,getGate,step,loading,buildPanel,student}){
 const pause=framePause();
  const streets=districtRoads(),landscape=prepareOverviewLandscape(plan,lite,streets);
  step('plan');
  // Decode and isolate the map's Gate 1 vertices while the landscape cooks.
  // The walking scene keeps the unmodified shared gate.
  const imgLoad=async url=>{const i=new Image();i.src=url;await i.decode();return i;};
  const entranceReady=Promise.allSettled([getGate(),imgLoad(crestFile)]).then(([gate,crest])=>{
   if(!gate.value)return;
   const copy=gate.value.clone();copy.traverse(o=>{if(o.isMesh)o.geometry=o.geometry.clone();});
   const entrance=openArrivalLane(T,copy);
   return ()=>gatePlacement(entrance,0,0,lite,crest.value);
  });
  entranceReady.then(()=>step('gate'),()=>{});
 await buildPanel(pause);
 const assets={student,streets};
 step('labels');
 loading.progress('Loading campus terrain…','map');let prepared=await landscape;
 step('landscape');
 const phases=['terrain','buildings','arena','batches'];
  loading.progress('Building the campus map…','map');
  const [built,entrance]=await Promise.all([
   buildInFrames(modelStages(T,plan,lite,assets,prepared,renderer.capabilities.maxTextureSize,()=>step(phases.shift())),pause),entranceReady
  ]);
 const model=built;prepared=null;
  if(entrance){assets.entrance=entrance;model.upgrade(assets);}
  step('entrance');
  await pause();
 return {model,assets,streets};
}

export function mapRebuild({T,root,model,assets,plan,streets,lite,renderer,lighting,badge}){
  const requestRebuild=rebuildQueue({
   pause:paintLoading,
   build:async snap=>buildInFrames(modelStages(T,snap,lite,assets,await prepareOverviewLandscape(snap,lite,streets),renderer.capabilities.maxTextureSize),framePause()),
   publish(next){const old={...model};next.timeline.change(old.timeline.selected,0,true);Object.assign(model,next);disposeModel(old,next.scene);lighting();badge();},
   discard(next){disposeModel(next,model.scene);},busy(v){root.setAttribute('aria-busy',v?'true':'false');},failed(e){console.warn('Map draft rebuild failed',e);badge();}
  });
 return ()=>requestRebuild({...plan,places:plan.places.map(p=>({...p}))});
}
