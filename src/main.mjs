import {installLibraryLink} from './library-link.mjs';
import {createCampusRenderer,probeRendererCanvas,softwareGL} from './renderer-context.mjs';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {addLawnSplat} from './campus-packs/lawn-splat.mjs';
import {addEveningSky} from './evening-sky.mjs';
import {evening,installEvening} from './campus-evening.mjs';
import {installCampusLife,prepareCampusLifeRoutes} from './campus-life.mjs';
import {installStudentDialogue} from './life-student-dialogue.mjs';
import './life-student-dialogue.css';
import {makeCampusStory,isStoryActor,storyIntent,storyVisit} from './campus-story.mjs';
import './campus-story.css';
import './bus-ride.css';
import busBadgeUrl from './assets/gate-tar-umt.webp?inline';
import {vehiclePavementStages} from './vehicle-pavement.mjs';
import {installCampusBus} from './life-campus-bus.mjs';
import {installCampusCats} from './campus-cats.mjs';
import {installGateSandbox} from './sandbox/gate.mjs';
import {preferences,savePrefs,walkRatio} from './sandbox/phoneSystem.mjs';
import {firstPerson} from './sandbox/body.mjs';
import {installKit} from './sandbox/kit.mjs';
import './sandbox/kit.css';
import {POOL_PARKING_WALK} from './campus-packs/pool-layout.mjs';
import {traffic} from './traffic.mjs';
import {campusPlan} from './overview/plan.mjs';
import {prepareStudentModel} from './life-student-model.mjs';
import studentModel from './assets/student-yuri.glb?inline';
import {startGround} from './startup-ground.mjs';
import {afterPaint,buildInFrames,framePause} from './build-stages.mjs';
import {registerNightSigns,nightSignLevel} from './campus-night-signs.mjs';
import {BOOM_PIVOT,LEFT_PIVOT,wantsGateBoomOpen,gateBoomAngle} from './gate1-boom.mjs';
import {gateBoomFinalShadow} from './gate1-boom-shadow.mjs';
import {fitRain,standLights} from './last-light.mjs';
import {eveningSky} from './afterglow.mjs';
import {rainwood} from './rainwood.mjs';
import {reclaim} from './monsoon.mjs';
import {fitCanvas,frameBudget,baseRatio,tileTerrainStages,terrainRange,cacheReflection} from './frame-budget.mjs';
import {MALINJA_YUM,routeCompass} from './malinja-route.mjs';
import treeAtlas from './assets/rain-tree.webp?inline';
import {viewCellStages} from './visibility.mjs';
import {VTAR_VIEW} from './vtar-visit.mjs';
import {GATE7_VIEW} from './east-gate7-entry.mjs';
import {installYumRimbaSide,YUM_RIMBA_SIDE_PATH} from './yum-rimba-side.mjs';
import {installRimbaRoadsideReference} from './rimba-roadside-reference.mjs';
import {installYumRimbaCrossing} from './yum-rimba-crossing.mjs';
import {installYumRimbaApproach} from './yum-rimba-approach.mjs';
import {YUM_RIMBA_VIEW,YUM_TO_C_PATH} from './yum-rimba-route.mjs';
import {roadPlayerBed} from './road-player-bed.mjs';
import {installRimbaEastLink,RIMBA_EAST_PATH,BLOCK_C_VIEW} from './rimba-east-link.mjs';
import {RIMBA_DK_PATH,DK_WALK_VIEW} from './rimba-west-link.mjs';
import {installRimbaDistrictDetail} from './rimba-district-detail.mjs';
import {installOfficialParkingKit} from './campus-packs/official-parking-kit.mjs';
import {BLOCK_AB_LINK,BLOCK_B_VIEW,BLOCK_B_TO_RIMBA,installBlockBWalk} from './block-b-walk.mjs';
import {BLOCK_A_PATH,BLOCK_A_VIEW,installBlockAWalk} from './block-a-walk.mjs';
import {TTSS_WALK,TTSS_VIEW,installTTSSVisit} from './ttss-visit.mjs';
import {citcSound} from './campus-packs/citc-coordinates.mjs';
import {CITC_ORIGINAL,citcInset} from './citc-setback.mjs';
import {CITC_STREET_START,installCitcStreetview} from './citc-streetview.mjs';
import {gateFooting,gateKerbBase} from './pintu-paving.mjs';
import {MALINJA_START,MALINJA_ROAD,TUMBUHAN_LINK,MALINJA_WALK,installMalinjaStart} from './malinja-start.mjs';
import {seStudioSound} from './campus-packs/se-studios.mjs';
import {MALINJA_WALKS} from './campus-packs/malinja-profile.mjs';
import {wantsFrame,viewMotionActive} from './frame-policy.mjs';
import {createManualLookTime,lockedLook} from './manual-look-time.mjs';
import {walkBoundStages} from './walk-bounds.mjs';
import {freezeContainerMatrices} from './static-world.mjs';
import {clearStartupWarmup,prepareStartupView,prepareEraView,warmCampusIdle,drainGpu} from './startup-view.mjs';
import {retryStartupPreparation,waitForStartupContext,STARTUP_FENCE_TIMEOUT_MS} from './startup-readiness.mjs';
import {eraTransition,eraReadiness} from './era-transition.mjs';
import {placeWater,WET_AREAS,updateWetPatchOpacity,prepareWetPatchMaterials} from './surface-water.mjs';
import {installMalinja} from './campus-packs/malinja.mjs';
import {installCampusHorizon} from './horizon.mjs';
import {installSetapakEdge} from './setapak-edge.mjs';
import {DTAR_LIFT} from './teaching-courts/dtar-porch.mjs';
import {installWestGrade} from './west-grade.mjs';
import {duskNearRoute,duskSun} from './campus-dusk.mjs';
import {LIBRARY_ANCHOR} from './campus-library.mjs';
import {libraryMorningWeight,librarySun,libraryRainPools,rainFitsForecourt} from './library-look.mjs';
import {createRoadIndex} from './campus-packs/campus-road-math.mjs';
import {createWalkCaptions,deferredWalkNotice} from './walk-captions.mjs';
import {mountGuide,guideLandmarks,projectPoint} from './campus-guide.mjs';
import {guideStrokes,yumEntryStrokes,gateFrontageStrokes} from './guide-paths.mjs';
import {contourPathStages,addReliefLayer,terrainShadeGridStages} from './grade-contours.mjs';
import {applyCampusPacksStages} from './campus-packs/index.mjs';
import gateGLBGz from './assets/gate1-blender.glb?gz';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {gatePoint,gateAngle,gateEntranceSpawn,gateEntranceYaw} from './gate-alignment.mjs';
import {TOUR_WEATHER,TOUR_TIME,matchEntryLight,flightLighting,createTourWeather,installTourRain,installTourSky,tourAfterglowWeight,blendTourAfterglowShader} from './tour-weather.mjs';
import {TOUR_DURATION,tourPose,tourChapters} from './arena-tour.mjs';
import {CAMPUS_TOUR_START,createCampusTour} from './campus-tour.mjs';
import {freeStep,flightSpot} from './free-flight.mjs';
import {lightPreset,lightMode,nextLight} from './overview/clock.mjs';
import {connectMachine,machineAt} from './sandbox/timeMachine.mjs';
import {flightMenu,flightSelection} from './flight-menu.mjs';
import {createEraMaterials} from './era-materials.mjs';
import {FLIGHT_ROOF, FLIGHT_LANDING, FLIGHT_HEADING, newFlight, flightInfo, stopFlightVelocity} from './arena-flight.mjs';
import {gateInsideSpawn,gateInsideYaw,isAtGateApproach} from './gate-entry-guide.mjs';
import * as T from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import brickRaster from './assets/brick.webp?inline';
import concreteRaster from './assets/concrete.webp?inline';
import tileRaster from './assets/tile.webp?inline';
import fairFace from './assets/fairface.webp?inline';
import monsoon from './assets/monsoon-asphalt.webp?inline';
import rustRaster from './assets/rust-steel.webp?inline';
import wetPaver from './assets/wet-paver.webp?inline';
import asphaltRaster from './assets/asphalt.webp?inline';
import {MELATI_START,MELATI_PATH,registerMelatiFixturePower} from './melati.mjs';
import {buildWorldStages,map,landmarks} from './world.mjs';
import irradiance from './irradiance.json';
import {sampleBlend} from './probes.mjs';
import {createSpatialFill} from './lighting-v5.mjs';
import {buildArenaStages} from './arena.mjs';
import {buildEcology} from './ecology.mjs';
import cars from './assets/sound/cars.mp3?inline';
import steps from './assets/sound/steps.mp3?inline';
import dayAudio from './assets/sound/day.mp3?inline';
import nightAudio from './assets/sound/night.mp3?inline';
import rainAudio from './assets/sound/rain.mp3?inline';
import mapAudio from './assets/sound/map.mp3?inline';
import trainAudio from './assets/sound/train.mp3?inline';
import {loadAudioPreferences,storeAudioPreferences} from './player-audio-settings.mjs';
import {createAudio} from './audio.mjs';
import {installDebris} from './detail.mjs';
import {mixAt} from './motion.mjs';
import {createSupportField,createVerticalMover} from './vertical-motion.mjs';
import {campusGroundHeight,campusProfile,terrainAvailable,worldV7,configureCampusCuts,groundGradeRefinements,malinjaBase} from './campus-height.mjs';
import {gradeStages} from './grade-scene.mjs';
import {campusPositionSound} from './campus-listener.mjs';
import {sportsAt} from './sports-state.mjs';
import {bindGraphicsRecovery,discardLostShadowTargets} from './graphics-recovery.mjs';
import {campusCameraFov} from './camera-view.mjs';
import {moteMap} from './mote-mask.mjs';
import {canInstallCumulus,hasCumulus,installCumulus,removeCumulus} from './v7-cumulus.mjs';
import {campusSwatches,decodeImage,loadGateMark} from './campus-raster.mjs';
import {setCampusSwatches,swatchSample} from './campus-materials.mjs';
import {renderCellStages} from './render-cells.mjs';
import {campusRadiance,decodeProbes} from './campus-radiance.mjs';
import skyProbes from './assets/sky-probes.json';
import {flushRigDraw} from './startup-rig.mjs';
import {campusSurfaces} from './surface-finish.mjs';
import {mergeGatePaint} from './static-batching.mjs';
import {stageStaticMeshBatches} from './static-batching.mjs';
import {createCinematic} from './cinematic.mjs';
import {cameraFilm} from './film.mjs';
import {computeFilmGrade,quantizeReflectionLight} from './film-grade.mjs';
import {framePose} from './trailer-route.mjs';
import './theme.css';
import './guide-v7.css';
import {guideArrivals,createGuideTravel} from './guide-travel.mjs';
import {computeParallaxTarget,stepParallax,createCoverState} from './cover-stage.mjs';

import {walkMap} from './overview/walk-map.mjs';
import {follow,planWalk} from './overview/navigate.mjs';
import {klHour} from './student-flow.mjs';
import {periodAt} from './overview/weather.mjs';
import {takePhoto} from './overview/album.mjs';
import {roofStart} from './overview/handoff.mjs';
import {portalUI} from './overview/portal.mjs';
import {campusLoading,paintLoading,startsInOverview} from './loading/loading.mjs';
import {control as overviewControl,icon as overviewIcon} from './overview/ui.mjs';
import {createCorrections} from './overview/corrections.mjs';
// Player overrides must follow portal and owner stylesheet imports.
import './player-ux.css';
import {controlPanel} from './controls-panel.mjs';
import {openPhotoGuide} from './photo-guide.mjs';
import {walkBufferRatio,shadowCadence} from './smooth.mjs';
import {installFriends} from './friends/friends.mjs';
import {meetAtGate} from './friends/avatars.mjs';
import {stops as partyStops} from './friends/room.mjs';
import './compact.css';
import './glass.css';
import {walkTimetable} from './walk-bus.mjs';
import {glassTime,shortArrival} from './glass-time.mjs';
import {setupPostcard,postcardScale,printCard} from './postcard.mjs';

await openCampus();
async function openCampus(){

const $=x=>document.getElementById(x),C=s=>new T.Color(s),pressed=(el,v)=>el?.setAttribute('aria-pressed',String(v)),onEv=(el,evs,fn)=>{for(const ev of evs)el.addEventListener(ev,fn);},query=new URLSearchParams(location.search);
const touch=matchMedia('(pointer:coarse)').matches;
const phonePrefs=preferences(matchMedia('(prefers-reduced-motion:reduce)').matches);
let reduce=phonePrefs.reduceMotion;
const smallDevice=touch||Boolean(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<5);
const compact=smallDevice||query.has('lite');
const qa=__QA__&&query.has('qa'),fastCapture=qa&&query.has('fast');
const loading=campusLoading({reduce,qa});
if(!qa)await paintLoading();
const entryEl=$('entry'),worldEl=$('world'),routeMenu=document.querySelector('.entry-routes'),gateDirection=$('gate-direction');
const mapPreviewUrls=Object.fromEntries([...__CAMPUS_PREVIEWS__,...(import.meta.env.VITE_CAMPUS_MAP_PREVIEWS??'').split(';')].filter(s=>s.includes('|')).map(s=>{const i=s.indexOf('|');return [s.slice(0,i),s.slice(i+1)];}));
const corrections=createCorrections(),coverState=createCoverState(0);
let coverParallaxTarget={yaw:0,pitch:0},coverParallax={yaw:0,pitch:0},lastCoverEra=-1,lastCoverPanel=Symbol();
const showEntryNotice=text=>{const el=$('entry-help');if(el){el.textContent=text||'';el.hidden=!text;}};
const coverUi={seg:document.querySelector('.era-segment'),eraPresent:$('era-present'),future:$('future'),placesPop:$('places-popover'),optsPop:$('options-popover'),placesToggle:$('places-toggle'),optsToggle:$('options-toggle')};
function syncCoverUi(){
 const {era,openPanel:panel}=coverState;
 if(era!==lastCoverEra){
  lastCoverEra=era;
  if(coverUi.seg)coverUi.seg.dataset.era=String(era);
  pressed(coverUi.eraPresent,era===0);pressed(coverUi.future,era===1);
 }
 if(panel!==lastCoverPanel){
  lastCoverPanel=panel;
  const placesOpen=panel==='places',optsOpen=panel==='options';
  if(coverUi.placesPop)coverUi.placesPop.hidden=!placesOpen;
  if(coverUi.optsPop)coverUi.optsPop.hidden=!optsOpen;
  coverUi.placesToggle?.setAttribute('aria-expanded',String(placesOpen));
  coverUi.optsToggle?.setAttribute('aria-expanded',String(optsOpen));
 }
}
const ENTRY_LOCK_IDS=['enter','enter-campus','enter-gate1','enter-melati','return-gate','places-toggle','options-toggle','play-film','film-4k','roof-start','future','era-present','sky-mode','evening','living-campus'];
function lockEntry(lock){
 for(const key of ENTRY_LOCK_IDS)$(key).disabled=lock;
 $('enter-citc-street').disabled=lock||!terrainAvailable;
 for(const {action} of flightMenu){$(action).hidden=false;$(action).disabled=lock;}
 routeMenu.setAttribute('aria-busy','false');
 entryEl.dataset.coverState=lock?'unavailable':'ready';
}
const msg=s=>{lockEntry(true);showEntryNotice(s);};
// A software-only early canvas can be reused without changing its context
// attributes; hardware retains the real renderer's original default MSAA.
let renderer,isSoftwareGl=false,softwareCanvas=null;
if(!compact&&!fastCapture){
 ({software:isSoftwareGl,canvas:softwareCanvas}=probeRendererCanvas(!!qa));
 if(!qa&&!softwareCanvas)await paintLoading();
}
try {
 renderer=createCampusRenderer(T.WebGLRenderer,{canvas:softwareCanvas,antialias:!compact&&!fastCapture&&!isSoftwareGl,preserveDrawingBuffer:!!qa});
}
catch {
 $('campus-portal').hidden=true;
 if(!qa&&!__OWNER__)return openPhotoGuide(mapPreviewUrls);
 loading.fail('WebGL 2 is unavailable. Try current Chrome or Edge with hardware acceleration enabled.');
 throw Error('WebGL 2 required');
}
try{isSoftwareGl=softwareGL(renderer.getContext());}catch{/* Renderer identification is optional. */}
loading.monitor(renderer.domElement);
// Register Three's context events and the loading monitor before yielding.
if(!qa&&softwareCanvas)await paintLoading();
renderer.debug.checkShaderErrors=!!qa;
const route=routeCompass($('malinja-hint'),syncRouteControl),budget=frameBudget(),native=query.has('native');
// Choose scene detail once. The live frame budget adapts the drawing
// buffer without rebuilding geometry or changing how the camera moves.
const lite=compact||isSoftwareGl&&!native&&!qa;
const smooth=lite&&!native&&!qa;
const shouldRefreshShadow=shadowCadence();
function fitBuffer(){
 const base=baseRatio(innerWidth,innerHeight,devicePixelRatio,lite,native);
 const ratio=walkBufferRatio(innerWidth,innerHeight,base,budget.scale,{smooth,software:isSoftwareGl,
  detail:budget.detail,dpr:devicePixelRatio});
 fitCanvas(renderer,innerWidth,innerHeight,walkRatio(qa||native?'auto':phonePrefs.quality,ratio,
  innerWidth,innerHeight,devicePixelRatio,budget.scale,isSoftwareGl));
}
let fitOnDraw=false;
let friends=null,walkInitialized=false;
let busRide=null,autoWalk=null,portalWeather=false,walkHour=18.75,localClock=false;
function syncRouteControl(shown,planned){
 const button=$('oa-route');if(!button)return;
 button.setAttribute('aria-pressed',String(shown));
 button.title=(shown?'Hide':'Show')+(planned?' route arrow':' route to Yum Yum')+' · N';
 button.setAttribute('aria-label',button.title);
}
function toggleRoute(){
 if(paused||reel||flight?.phase==='air'||busRide)return;
 route.toggle();autoWalk=null;
}
$('malinja-hint').onclick=toggleRoute;
renderer.outputColorSpace=T.SRGBColorSpace;
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.06;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=isSoftwareGl?T.BasicShadowMap:T.PCFShadowMap;
$('world').append(renderer.domElement);
// The overview and first-person views share one WebGL renderer.
const initialOverview=startsInOverview(query,qa);
// Load the walk rig only for a close-up or a first-person visit. Both
// views instantiate from the same decoded GLB, including on mobile.
let studentAsset,studentReady;
const loadStudent=()=>studentAsset??=prepareStudentModel(T,studentModel).then(model=>{studentReady=model;return model;});
function student(schedule){
 if(!studentAsset)loadStudent().then(schedule).catch(()=>{});
 return studentReady;
}
if(!initialOverview)fitBuffer();
if(!initialOverview)loading.begin('world','Opening campus…');
// An authenticated inbox visit need not compile either walking era.
// The first real walk still uses the same handoff and renderer fences.
const ownerHome=__OWNER__&&initialOverview&&!qa&&location.pathname==='/admin';
async function loadCompressedGate(url){
 const res=await fetch(url);
 const buf=await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 const o=(await new GLTFLoader().parseAsync(buf,'')).scene;
 o.name='Gate 1 / Blender model';
 return o;
}
let gateSource;
const getGate=()=>gateSource??=loadCompressedGate(gateGLBGz);
// Keep the main thread free for map traffic and controls. Only independent
// assets and the ground worker may prepare ahead of an explicit walk request.
let walkRequested=!initialOverview,overviewReadyResolve=null,disposed=false;
const overviewShown=initialOverview&&!ownerHome?new Promise(resolve=>{overviewReadyResolve=resolve;}):Promise.resolve(true);
const portalLoading=overviewReadyResolve?{
 ...loading,
 get visible(){return loading.visible;},
 get failed(){return loading.failed;},
 rendered(sceneName){
  loading.rendered(sceneName);
  if(sceneName==='map')overviewReadyResolve(true);
 }
}:loading;
const lowRam=touch||Boolean(navigator.deviceMemory&&navigator.deviceMemory<=4);
const portalEl=document.getElementById('campus-portal');
let wakeBuild,overviewInteractingUntil=0;
const walkSignal=new Promise(resolve=>{wakeBuild=resolve;});
function requestWalk(requested){
 walkRequested=requested;
 if(requested)wakeBuild();
}
let syncMotion;
const portal=portalUI({T,getGate,renderer,loading:portalLoading,student,previews:mapPreviewUrls,lite,touch,motion:phonePrefs,setReduced(value){
 reduce=phonePrefs.reduceMotion=value;
 syncMotion?.(value);
 savePrefs(phonePrefs);
},smooth,software:isSoftwareGl,corrections,initial:initialOverview,preload:false,ownerHome,onWalkRequest:requestWalk});
// Fetch one shared rig while the landscape worker builds the terrain. A
// missing or slow optional model must never block either entry point.
if(!ownerHome&&!isSoftwareGl&&!qa)loadStudent().catch(()=>{});
const probesReady=isSoftwareGl||ownerHome?null:decodeProbes(skyProbes.rgba16f);
portal.boot.then(ok=>{overviewReadyResolve?.(ok);},()=>overviewReadyResolve?.(false));
if(initialOverview&&portalEl){
 const markBusy=()=>{overviewInteractingUntil=performance.now()+600;};
 for(const ev of ['pointerdown','wheel','touchstart','keydown','input','click'])portalEl.addEventListener(ev,markBusy,{passive:true,capture:true});
}
let takeGround;
function warmGround(){
 if(terrainAvailable)takeGround??=startGround(lite);
}
const lens=()=>campusCameraFov(innerWidth,innerHeight,{touch});
const scene=new T.Scene(), camera=new T.PerspectiveCamera(lens(),innerWidth/innerHeight,.065,1250);
camera.rotation.order='YXZ';
friends=installFriends({
 T,scene,camera,getModel:()=>studentReady,image:mapPreviewUrls['gate-1'],
 release(){
  if(!walkInitialized)return;
  clearWalkInput();hadLock=false;
  if(document.pointerLockElement===renderer.domElement)document.exitPointerLock?.();
 },
 travel(stage,auto){
  const action=stage?{...partyPath(stage),auto}:'gate-1';
  if(portal.active)portal.beginWalk(action);
  else enterWalk(action);
 },
 onStage(stage){
  // A shared checkpoint can change directions, never move another player.
  if(walkInitialized&&!paused&&stage>0&&stage<partyStops.length)route.guide(walkMap(partyPath(stage)));
 },
 requestFrame(){if(walkInitialized)forceFrame=true;}
});
async function waitForOverview(){
 if(!await portal.boot)throw Error('Campus overview preparation failed');
}
// Overlap the two independent terrain workers only on roomy machines.
if(initialOverview&&!ownerHome&&!lowRam&&!qa&&!isSoftwareGl&&navigator.hardwareConcurrency>=6)warmGround();
if(ownerHome)await waitForOverview();
else if(initialOverview){
 // Wait for the map to schedule walking construction. Hardware with
 // spare cores can prepare both datasets while the loading screen owns GL.
 if(!await overviewShown||loading.failed)throw Error('Campus overview preparation failed');
 if(!lowRam&&!qa)warmGround();
 if(!walkRequested&&!qa)await walkSignal;
}
warmGround();
const film=cameraFilm(T,renderer,camera,{lite:lite||query.get('film')==='0'});
let filmPrepared=false;
function ensureFilmPrepared(){
 if(!qa&&film&&!filmPrepared){filmPrepared=true;film.prepare();}
}
// The postprocessing passes don't depend on world geometry. Submit them
// while the ground worker is running, but only when we own the renderer.
if(!qa&&!initialOverview&&!isSoftwareGl&&film&&renderer.extensions.has('KHR_parallel_shader_compile')){
 ensureFilmPrepared();
 await afterPaint();
}
const fog=new T.FogExp2('#bfcbbe',.0051);scene.fog=fog;
const common=new T.Group(),present=new T.Group(),after=new T.Group();scene.add(common,present,after);
const hemi=new T.HemisphereLight('#d4e4df','#7d7052',1.18);scene.add(hemi);
const probeFill=new T.AmbientLight(0xffffff,Math.PI*.38),probeRGB=[0,0,0];if(lite)scene.add(probeFill);
const sun=new T.DirectionalLight('#fff0d4',2.1);sun.position.set(-74,54,23);sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-62,right:62,top:62,bottom:-62,near:5,far:230});sun.shadow.camera.updateProjectionMatrix();
sun.shadow.mapSize.set(isSoftwareGl?512:lite||fastCapture?1024:2048,isSoftwareGl?512:lite||fastCapture?1024:2048);sun.shadow.normalBias=lite?.027:.019;sun.shadow.bias=-.000065;
sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true; scene.add(sun,sun.target);
const radiance=campusRadiance(T,renderer,scene,sun,hemi,isSoftwareGl,await probesReady);
radiance.quality(phonePrefs.quality);
const skyU={high:{value:new T.Color('#6988a9')},horizon:{value:new T.Color('#d5c2a8')},sun:{value:new T.Vector3(-.8,.58,.25).normalize()},roofLight:{value:0},tourCloudCover:{value:0},tourNight:{value:0}};
const sky=new T.Mesh(new T.SphereGeometry(910,26,16),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:skyU, vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec3 v; uniform vec3 high; uniform vec3 horizon; uniform vec3 sun; uniform float roofLight;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(q),h(q+vec2(1,0)),f.x),mix(h(q+vec2(0,1)),h(q+1.),f.x),f.y);}
void main(){vec3 d=normalize(v);float y=max(d.y,0.);vec3 c=mix(horizon,high,pow(y,.48));vec2 p=d.xz/max(.12,d.y)*2.4;
float m=n(p)*.57+n(p*2.06)*.24+n(p*5.2)*.13+n(p*11.3)*.06;float cloud=smoothstep(.49,.74,m)*smoothstep(.015,.22,d.y);
c=mix(c,vec3(.97,.90,.80),cloud*.76);if(roofLight>0.0){
   float ray=pow(max(0.,dot(d,normalize(vec3(.61,.26,-.76)))),4.);
   float banks=smoothstep(.37,.66,m+.09*n(p*24.1))*smoothstep(.0,.16,y);
   float rim=clamp(1.-abs(m-.535)*9.,0.,1.);
   vec3 storm=mix(vec3(.94,.65,.41),vec3(.152,.365,.56),smoothstep(.0,.67,y));
   vec3 plumes=mix(vec3(.45,.459,.51),vec3(1.57,.89,.51),clamp(.65*ray+.49*rim,0.,1.));
   c=mix(c,mix(storm,plumes,banks)+vec3(.89,.31,.059)*ray*(.21+rim*.65),roofLight);
 }
float s=max(0.,dot(d,sun));c+=vec3(.96,.48,.19)*pow(s,27.)*.19+vec3(2.,1.3,.6)*smoothstep(.9990,.99955,s);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));
sky.renderOrder=10; scene.add(sky);
// One deadline across successive build stages, including a map-to-walk handoff.
const pauseStartup=framePause(touch||smooth?6:7),pauseBg=framePause(5);
async function yieldStartup(message,completed){
 if(qa)return Promise.resolve();
 // Count completed walking tasks, including work preserved across a cancelled entry.
 if(completed)portal.progress(message,completed/14);
 else if(message&&(walkRequested||!portal.active))portal.progress(message);
 if(!walkRequested&&portal.active){
  // Leave the main thread available for map controls and camera movement.
  while(!walkRequested&&portal.active&&!disposed){
   if(portal.cameraIdle&&performance.now()>=overviewInteractingUntil)break;
   await new Promise(resolve=>setTimeout(resolve,60));
  }
 }
 return walkRequested?pauseStartup():pauseBg(false);
}
if(!qa)yieldStartup.due=now=>walkRequested?pauseStartup.due(now):pauseBg.due(now);
camera.position.set(gateEntranceSpawn[0],1.68,gateEntranceSpawn[1]);
camera.rotation.set(.058,gateEntranceYaw,0,'YXZ');
sky.position.copy(camera.position);
await yieldStartup();
let forceFrame=true;
let entryWarmPending=null,walkingPrepared=false,preparedEntry=null,initialPrimed=false,eraGraphicsBlocked=false;
let entryRevealRequired=!qa,entryRevealPending=false,graphicsEpoch=0,overviewPending=false;
let idleWarmTask=null,idleWarmEpoch=0;
const preparedEraViews=eraReadiness();
let randomState=0x327e51;
function rng(){randomState ^= randomState<<13;randomState ^= randomState>>>17;randomState ^= randomState<<5;return (randomState>>>0)/4294967296;}
radiance.bake('rush');
const materialCache=new Map(), boxGeo=new T.BoxGeometry(1,1,1), planeGeo=new T.PlaneGeometry(1,1);
const colliders=[],walkSupports=[],terrainCuts=[];
function mark(mesh,shadow=true){mesh.receiveShadow=shadow;mesh.castShadow=shadow;common.add(mesh);return mesh;}
function texFrom(canvas){const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=isSoftwareGl?1:lite?2:8;return tex;}
function canvasMat(name,color,draw,reps=[1,1]){
 const c=document.createElement('canvas');c.width=c.height=256;const ctx=c.getContext('2d',{willReadFrequently:true});ctx.fillStyle=color;ctx.fillRect(0,0,256,256);draw?.(ctx,256,256);
 const pixels=ctx.getImageData(0,0,256,256),d=pixels.data;
 for(let i=0;i<d.length;i+=4){
  randomState^=randomState<<13;randomState^=randomState>>>17;randomState^=randomState<<5;
  const n=((randomState>>>0)/4294967296-.5)*19;
  d[i]+=n;d[i+1]+=n;d[i+2]+=n;
 }
 ctx.putImageData(pixels,0,0);
 const t=texFrom(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...reps);return new T.MeshStandardMaterial({name,map:t,roughness:.91,metalness:.015});
}
const stateClones=new WeakMap(),decodedAtlas={},rasterTexCache=new Map();
const atlas={brick:brickRaster,concrete:concreteRaster,tile:tileRaster,asphalt:asphaltRaster,fairFace,monsoon,rustRaster,wetPaver};
function applyRasterImage(m,kind,repeat,image){
 const key=kind+'|'+repeat.join(',');
 let entry=rasterTexCache.get(key);
 if(!entry){
  const tex=new T.Texture(image);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=isSoftwareGl?1:lite?2:8;tex.wrapS=tex.wrapT=T.MirroredRepeatWrapping;tex.repeat.set(...repeat);tex.needsUpdate=true;
  let bump=null;
  if(!isSoftwareGl){bump=tex.clone();bump.colorSpace=T.NoColorSpace;}
  entry={tex,bump};
  rasterTexCache.set(key,entry);
 }
 for(const item of [m,...(stateClones.get(m)||[])]){
  item.map=entry.tex;
  if(entry.bump){item.bumpMap=entry.bump;item.bumpScale=lite?.012:.028;}
  item.needsUpdate=true;
 }
}
function rasterFill(m,kind,repeat){
 if(decodedAtlas[kind]){applyRasterImage(m,kind,repeat,decodedAtlas[kind]);return;}
 const image=new Image();image.onload=()=>{applyRasterImage(m,kind,repeat,image);forceFrame=true;};
 image.src=atlas[kind];
}
T.DefaultLoadingManager.onLoad=()=>{forceFrame=true;};
const surfaces=/paving|asphalt|curb|cement|grass|laterite|roof|concrete|path|rust|court|moss/;
function rasterSpec(name){
 if(/gate curb|gate gray/.test(name))return ['fairFace',[2,1]];
 if(/cement|curb|concrete/.test(name))return ['concrete',[2,2]];
 if(name==='asphalt')return ['monsoon',[4,6]];
 if(/gate pavers/.test(name))return ['wetPaver',[1,1]];
 if(/gate stain rust|^rust$/.test(name))return ['rustRaster',[1,1]];
 return null;
}
function mat(name,color){
 const key=name+'|'+color;if(materialCache.has(key))return materialCache.get(key);
 const spec=rasterSpec(name);
 let m;
 if(spec&&decodedAtlas[spec[0]]){
  m=new T.MeshStandardMaterial({name,roughness:.91,metalness:.015});
  applyRasterImage(m,spec[0],spec[1],decodedAtlas[spec[0]]);
 }else if(name==='gate asphalt'){
  m=new T.MeshStandardMaterial({name,roughness:.91,metalness:.015});
  const g=document.createElement('canvas');g.width=g.height=256;const c=g.getContext('2d',{willReadFrequently:true}),img=c.createImageData(256,256),d=img.data;
  // Neutral, fine asphalt aggregate. No contrasty gravel photographs stretched over the road.
  for(let y=0;y<256;y++)for(let x=0;x<256;x++){
   let n=Math.imul(x+319,0x9e3779b9)^Math.imul(y+156,0xc2b2ae3d);n=(n^n>>>16)>>>0;
   const q=(y*256+x)*4,v=79+(n%11)-5+(swatchSample('road',x/256,y/256,66)-66)*.48+Math.sin(x*.061)*1.7;
   d[q]=v+2;d[q+1]=v+2;d[q+2]=v;d[q+3]=255;
  }
  c.putImageData(img,0,0);const t=texFrom(g);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(11,11);
  m.map=t;
 }else{
  m=surfaces.test(name)?canvasMat(name,color,(c,w,h)=>{for(let i=0;i<1800;i++){c.fillStyle=i%2?'rgba(225,208,166,.13)':'rgba(33,26,13,.12)';c.fillRect(rng()*w,rng()*h,rng()*2.3+.25,rng()*2+.25);}},name==='laterite'?[360,360]:[2,2]):new T.MeshStandardMaterial({name,color,roughness:/glass|metal/.test(name)?.38:.84});
  if(spec)rasterFill(m,spec[0],spec[1]);
 }
 if(name==='grass'||name==='campus grass verge'||name==='laterite')addLawnSplat(T,m);
 materialCache.set(key,m);return m;
}
function box(x,y,z,w,h,d,m,angle=0){const o=new T.Mesh(boxGeo,m);o.position.set(x,y,z);o.rotation.y=angle||0;o.scale.set(w,h,d);return mark(o,h>.11);}
function flat(x,z,w,d,m,y=0){const o=new T.Mesh(planeGeo,m);o.position.set(x,y,z);o.rotation.x=-Math.PI*.5;o.scale.set(w,d,1);common.add(o);o.receiveShadow=true;return o;}
function block(x,z,w,d,yaw=0,range={}){
 colliders.push({x,z,w,d,yaw,...(range.minY!==undefined?{minY:range.minY}:{}),...(range.maxY!==undefined?{maxY:range.maxY}:{}),...(range.gradeAnchor?{gradeAnchor:range.gradeAnchor}:{}),...(Number.isFinite(range.sightMaxY)?{sightMaxY:range.sightMaxY}:{})});
}
function support(s){
 const floor={...s};
 if(floor.yEnd!==undefined){
  if(!Number.isFinite(floor.yEnd)||!Number.isFinite(floor.y)||!['x','z'].includes(floor.axis)||(floor.yaw??0)!==0)throw Error('Invalid axis ramp');
  const d=floor.axis==='x'?floor.w:floor.d;
  const slope=(floor.yEnd-floor.y)/d;
  floor.y=(floor.yEnd+floor.y)/2;
  floor[floor.axis==='x'?'slopeX':'slopeZ']=slope;
 }
 walkSupports.push(floor);
}
function terrainCut(r){
 if(!r?.id||![r.x,r.z,r.w,r.d].every(Number.isFinite)||r.w<=0||r.d<=0||r.yaw)throw Error('Invalid terrain cut');
 terrainCuts.push({...r,feather:r.feather??.1,delta:null});
}
function sign(label,x,y,z,w,h,o={}){
 const c=document.createElement('canvas');c.width=512;c.height=o.busNumber?512:128;
 const ctx=c.getContext('2d');ctx.fillStyle=o.background||'#3c4032';
 if(o.busNumber){
  ctx.beginPath();ctx.arc(256,256,253,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#fff';ctx.textAlign='center';ctx.font='bold 65px Georgia';
  ctx.fillText('BUS STOP',256,158);
  ctx.font='bold 300px Georgia';ctx.fillText(String(o.busNumber),256,412);
 }else{
  ctx.fillRect(0,0,512,128);
  ctx.fillStyle=o.color||'#f9edd2';ctx.font='bold 62px Arial,sans-serif';ctx.textBaseline='middle';ctx.textAlign='center';
  if(o.aspect){
   const sx=4/o.aspect;
   ctx.save();ctx.translate(256,o.subtitle?44:68);ctx.scale(sx,1);
   ctx.fillText(label,0,0,475/sx);
   if(o.subtitle){ctx.font='bold 32px Arial,sans-serif';ctx.fillText(o.subtitle,0,52,455/sx);}
   ctx.restore();
  }else{
   ctx.fillText(label,256,o.subtitle?44:68,475);
   if(o.subtitle){
    ctx.font='bold 32px Arial,sans-serif';ctx.fillText(o.subtitle,256,96,455);
   }
  }
 }
 const m=new T.MeshStandardMaterial({map:texFrom(c),alphaTest:o.busNumber ? .5 : 0,roughness:.7,side:T.DoubleSide});
 const q=new T.Mesh(planeGeo,m);q.scale.set(w,h,1);q.position.set(x,y,z);q.rotation.y=o.yaw||0;q.receiveShadow=true;common.add(q);return q;
}
const api={scene:common,present,after,mat,box,flat,block,support,terrainCut,sign,highRelief:terrainAvailable,dk6:terrainAvailable,scTutorial:terrainAvailable,seStudios:terrainAvailable,d108:terrainAvailable,gate2Street:terrainAvailable,citcSetback:terrainAvailable,canvasMat:(name,color,draw,reps)=>{
 const kind=name==='brick'?'brick':name==='walk tile'?'tile':null,rep=name==='brick'?[2,1]:[3,4];
 if(kind&&decodedAtlas[kind]){
  const m=new T.MeshStandardMaterial({name,roughness:.91,metalness:.015});
  applyRasterImage(m,kind,rep,decodedAtlas[kind]);return m;
 }
 const m=canvasMat(name,color,draw,reps);
 if(kind)rasterFill(m,kind,rep);
 return m;
},rng};

const treeAtlasPromise=decodeImage(treeAtlas);
const assetsReady=Promise.all([
 campusSwatches(),loadGateMark(),getGate(),
 Promise.all(Object.entries(atlas).map(async([k,src])=>[k,await decodeImage(src)]))
]);
const samples=fastCapture?(query.has('lean')?4:8):isSoftwareGl?4:native?16:8;

const [surfaceInputs,gateMark,gateVisual,rasterRows]=await assetsReady;
for(const [k,img] of rasterRows)if(img)decodedAtlas[k]=img;
setCampusSwatches(surfaceInputs);api.gateMark=gateMark;api.gateVisual=gateVisual;api.lite=lite;
await yieldStartup('Loading buildings…',1);
const world=await buildInFrames(buildWorldStages(T,api),yieldStartup);
await yieldStartup('Building the arena…',2);
const arena=await buildInFrames(buildArenaStages(T,api),yieldStartup);
await yieldStartup('Loading streets…',3);
const campusZones=[...(world.zones??[]),...await buildInFrames(applyCampusPacksStages(T,api,{map,landmarks,lite,dem:terrainAvailable}),yieldStartup)];
await yieldStartup('Planting campus trees…',4);
const westGrade=installWestGrade(T,api);campusZones.unshift(...westGrade.zones);
await yieldStartup();
const geo=(arr)=>arr.map(([x,y,...opt])=>[...map(x,y),...opt]);
const nature=buildEcology(T,{...api,ecology:{shadows:!lite,sprays:true,palms:geo([[638,765,1],[755,801,.84],[603,740,.9],[639,687,1],[797,742,1],[922,744,.9],[530,569,.95],[496,750,1],[392,796,.9],[305,666,1],[331,727,.95],[666,460,1],[892,596,1],[982,673,1],[1018,804,1],[501,665,.82]]),
 figs:geo([[584,711,.94],[632,725,.81],[387,602,.88],[382,649,.68],[214,660,.84],[533,724,.96],[941,691,1.04],[852,828,1.02],[737,840,.84],[563,930,.9],[963,494,1.04],[1137,698,1.16],[1095,575,1.2],[272,813,1.07],[840,468,.95]]),
 beds:geo([[394,649,8,7],[416,656,6,8],[578,700,4,6,-0.032,0,1.1],[720,763,2.2,1.3,0,0.559,1],[797,742,1.9,0.9,0,0.559,1],[951,682,9,10],[469,800,8,6],[532,728,4,12]]),
 vines:geo([[648,790,6.25,2.7,2.95,0],[691,790,6.25,2.7,3.4,0],[667,787,5.91,2.65,2.7,0],[673,789,6.23,3.3,2.35,0],[844,591,9.36,6,7,0],[396,697,7.36,7,4.9,Math.PI],[579,682.5,3.78,3.3,2.2,0],[375,635,3.1,3,1.6,Math.PI/2]]),
 debris:geo([[682,807,2.8],[765,790,2.8],[547,748,2],[528,629,2.2],[876,718,2.1]]),
 groves:geo([[1131,523,81,115,84],[1225,331,53,64,47],[1419,715,67,42,38],[284,918,66,38,45],[310,261,55,52,36],[1690,282,100,40,43]])}});
function batchStaticMeshes(group){
 return stageStaticMeshBatches(T,group);
}
for(const {x,z,r} of (nature.trunks??[]))if(r>.13)block(x,z,r*1.15,r*1.15);
if(terrainCuts.length)configureCampusCuts(terrainCuts);
await yieldStartup('Preparing terrain…',5);
const preparedGround=await takeGround?.(terrainCuts);
takeGround=null;
const pavement=terrainAvailable?roadPlayerBed({kerbBase:gateKerbBase(campusProfile)}):null;
const gradeStats=(terrainAvailable||terrainCuts.length)?await buildInFrames(gradeStages(T,{preparedGround,roadPlayerBed:pavement,roots:[common,present,after],grade:campusProfile,lite,cutRects:terrainCuts,refineRects:groundGradeRefinements,pads:[
 {x:0,z:0,names:['Arena · colonnade','Arena · monsoon']},
 {x:-184.62,z:-6.46,names:['West Garden · ']},
 {x:citcInset(...CITC_ORIGINAL,terrainAvailable)[0],z:citcInset(...CITC_ORIGINAL,terrainAvailable)[1],names:['CITC · ']},
 {x:map(388,508)[0],z:map(388,508)[1],names:['Block D · Teaching court / ']},
 ...(terrainAvailable?[{x:51.34,z:-24.82,extraY:DTAR_LIFT,names:['DTAR · Block T / ']}]:[]),
]}),yieldStartup):null;
await yieldStartup('Loading Jalan Malinja…',6);
if(terrainAvailable){
 let adjusted=0;
 for(const s of walkSupports){
  s.y+=campusProfile(...(s.gradeAnchor??[s.x,s.z]));
  if(++adjusted%128===0&&yieldStartup.due?.(performance.now()))await yieldStartup();
 }
 for(const b of colliders){
  if(++adjusted%128===0&&yieldStartup.due?.(performance.now()))await yieldStartup();
  if(b.minY!==undefined||b.maxY!==undefined||b.sightMaxY!==undefined){
   const y=campusProfile(...(b.gradeAnchor??[b.x,b.z]));
   if(b.minY!==undefined)b.minY+=y;
   if(b.maxY!==undefined)b.maxY+=y;
   if(b.sightMaxY!==undefined)b.sightMaxY+=y;
  }
 }
}
await yieldStartup();
const decodedTree=await treeAtlasPromise;
if(terrainAvailable){
 campusZones.push(...installMalinja(T,api,{baseY:malinjaBase,grade:campusProfile}).zones);
 await yieldStartup();
 const vergeTexture=decodedTree?texFrom(decodedTree):new T.TextureLoader().load(treeAtlas);
 campusZones.unshift(installMalinjaStart(T,{...api,vergeTexture},campusProfile,{replaceGateApron:true}));
 await yieldStartup();
 installCitcStreetview(T,{...api,vergeTexture,pavement,streetObstacles:colliders},campusProfile);
}
await yieldStartup();
if(terrainAvailable){
 installLibraryLink(T,api,campusGroundHeight);
 installTTSSVisit(T,api,campusProfile);installBlockAWalk(T,api,campusProfile);installBlockBWalk(T,api,campusProfile);
 await yieldStartup();
 installRimbaEastLink(T,{...api,pavement},campusProfile);installYumRimbaApproach(T,api,campusProfile);
 installYumRimbaCrossing(T,{...api,pavement},campusProfile);installYumRimbaSide(T,api,campusProfile);
 installRimbaRoadsideReference(T,{...api,pavement},campusProfile);
}
const updateRimba=terrainAvailable?installRimbaDistrictDetail(T,api,campusProfile):null;
await yieldStartup();
if(terrainAvailable)installOfficialParkingKit(T,{...api,parkingObstacles:colliders},campusProfile);
await yieldStartup('Preparing campus views…',7);

mergeGatePaint(T,common,mergeGeometries);
await buildInFrames(batchStaticMeshes(common),yieldStartup);
portal.progress(null,8/14);
await buildInFrames(batchStaticMeshes(after),yieldStartup);
portal.progress(null,9/14);
await buildInFrames(batchStaticMeshes(present),yieldStartup);
const treeAnchors=rainwood(T,common,after,campusProfile);
await yieldStartup('Preparing paths…',10);
const renderCells=await buildInFrames(renderCellStages(T,scene),yieldStartup);
await yieldStartup();
renderCells.terrain=await buildInFrames(tileTerrainStages(T,scene,160),yieldStartup);

const updateTerrain=terrainRange(scene);
await yieldStartup();
const updateTrees=reclaim(T,scene,treeAnchors,campusProfile,lite,reduce,decodedTree);
await yieldStartup();
const updateVisibility=await buildInFrames(viewCellStages(T,[common,present,after,...updateTrees.groups],lite),yieldStartup);
if(terrainAvailable)installSetapakEdge(T,scene,{grade:campusProfile,lite});
await yieldStartup();
const baked=lite?null:createSpatialFill(T,common,irradiance,.41);
const afterMats=new Set(),presentMats=new Set();
const fade=(g,set)=>{const clones=new Map();g.traverse(o=>{if(!o.isMesh||!o.material)return;const clone=m=>{if(!clones.has(m)){const c=m.clone();c.userData.phaseWasOpaque=!m.transparent&&(m.opacity??1)>=1&&m.depthWrite!==false&&!m.alphaMap&&!m.userData?.phaseKeepTransparent;c.transparent=true;c.forceSinglePass=true;clones.set(m,c);set.add(c);const list=stateClones.get(m)||[];list.push(c);stateClones.set(m,list);}return clones.get(m);};o.material=Array.isArray(o.material)?o.material.map(clone):clone(o.material);});};
fade(after,afterMats);fade(present,presentMats);
function freezeStaticMatrices(roots){
 const skip=new Set([BOOM_PIVOT,LEFT_PIVOT,'Rimba · Sculta rotor']);
 const freezeNode=(o)=>{
  let dynamic=skip.has(o.name)||!!o.userData?.dynamic;
  const kids=o.children;
  for(let i=0;i<kids.length;i++)if(freezeNode(kids[i]))dynamic=true;
  if(!dynamic){o.updateMatrix();o.matrixAutoUpdate=false;}
  return dynamic;
 };
 for(const root of roots)freezeNode(root);
}
freezeStaticMatrices([common,present,after,...updateTrees.groups]);
freezeContainerMatrices(scene,[common,present,after]);
const renderInView=await buildInFrames(walkBoundStages(T,[common,present,after]),yieldStartup);
const updateNightSigns=registerNightSigns(scene);
const updateMelatiFixturePower=registerMelatiFixturePower(scene);
let activeNightSignLevel=0;
const applyEraMaterials=createEraMaterials(presentMats,afterMats);
await yieldStartup();
let phaseUpdates=0;
const field=createSupportField({pavement,ground:terrainAvailable?gateFooting(campusGroundHeight):campusGroundHeight,surfaces:walkSupports});
const debrisLayer=new T.Group();scene.add(debrisLayer);const updateDebris=installDebris(T,debrisLayer,colliders,lite,field);
const drizzleN=lite?350:890,pPos=new Float32Array(drizzleN*3),pBase=new Float32Array(drizzleN*3);
for(let i=0;i<pPos.length;i+=3){pBase[i]=rng()*51-25.5;pBase[i+1]=rng()*9.5;pBase[i+2]=rng()*51-25.5;}
const pd=new T.BufferGeometry();pd.setAttribute('position',new T.BufferAttribute(pPos,3));
const dust=new T.Points(pd,new T.PointsMaterial({map:moteMap(T),color:'#e5d9c0',size:lite?.044:.051,transparent:true,opacity:0,depthWrite:false}));
dust.visible=false;dust.frustumCulled=false;scene.add(dust);
const wetPatches=[],wet=WET_AREAS.map((area,i)=>placeWater(campusProfile,area,.116+i*.0008)).filter(Boolean);
const libraryWet=terrainAvailable?libraryRainPools.filter(rainFitsForecourt).map(({x,z,w,d,above})=>({x,z,w,d,y:campusProfile(...LIBRARY_ANCHOR)+above})):[];
wet.push(...libraryWet);
const libraryMirror=libraryWet[0]??null;
const mirrorPoint=gatePoint(-24.16,64.97);
const gateMirror=placeWater(campusProfile,[...mirrorPoint,6.7,2.92],.119);
const streetMirror=placeWater(campusProfile,[...gatePoint(-23.68,72.6),6.7,2.92],.092);
const bayuMirror=placeWater(campusProfile,[1.37,14.85,7.64,2.92],.138);
const spot = document.createElement('canvas');spot.width=256;spot.height=128;const cc=spot.getContext('2d');
let grad=cc.createRadialGradient(128,64,10,128,64,63);grad.addColorStop(0,'#fff');grad.addColorStop(.74,'#fff');grad.addColorStop(1,'#000');cc.save();cc.translate(128,0);cc.scale(1.92,1);cc.translate(-128,0);cc.fillStyle=grad;cc.fillRect(50,0,156,128);cc.restore();
const mask=new T.CanvasTexture(spot);
for(const {x,z,w,d,y} of wet){const m=new T.MeshStandardMaterial({color:'#687b6d',roughness:.12,metalness:.12,alphaMap:mask,transparent:true,depthWrite:false,opacity:0});
 const o=flat(x,z,w,d,m,y);o.renderOrder=4;wetPatches.push(o);
}
let mirror,entryWater;
if(!lite){
 const shape=new T.Shape();for(let i=0;i<26;i++){const an=i/26*Math.PI*2;const radius=.85+rng()*.16;const x=Math.cos(an)*3.35*radius,y=Math.sin(an)*1.46*radius;i?shape.lineTo(x,y):shape.moveTo(x,y);}shape.closePath();
 mirror=new Reflector(new T.ShapeGeometry(shape),{textureWidth:fastCapture||isSoftwareGl?320:448,textureHeight:fastCapture||isSoftwareGl?224:320,color:'#8c9d8f',clipBias:.003,multisample:0});mirror.rotation.x=-Math.PI*.5;mirror.position.set(-22.5,.143,61.8);mirror.visible=false;mirror.material.transparent=true;mirror.material.depthWrite=false;mirror.renderOrder=5;mirror.material.uniforms.opacity={value:0};mirror.material.uniforms.ripple={value:0};
mirror.material.vertexShader=mirror.material.vertexShader.replace('varying vec4 vUv;', 'varying vec4 vUv; varying vec2 patchUv; uniform bool onDeck;').replace('vUv = textureMatrix', 'patchUv = onDeck ? position.xy : uv; vUv = textureMatrix');
mirror.material.fragmentShader=mirror.material.fragmentShader.replace('uniform vec3 color;', 'uniform vec3 color; uniform float opacity; uniform float ripple; varying vec2 patchUv;').replace('texture2DProj( tDiffuse, vUv )','texture2D( tDiffuse, vUv.xy/vUv.w + vec2(sin(patchUv.y * 14. + ripple), sin(patchUv.x * 6. - ripple)) * .0011 )').replace('blendOverlay( base.rgb, color ), 1.0','mix(base.rgb,blendOverlay(base.rgb,color),.22), opacity * (1.-smoothstep(.62,1.02,length(patchUv/vec2(3.35,1.46))))');scene.add(mirror);
}
// Render both flat entrance puddles in one reflection pass. ShapeGeometry
// preserves local patch coordinates in UVs when translating the second copy.
if(mirror&&gateMirror&&streetMirror){
 const dx=streetMirror.x-gateMirror.x,dz=streetMirror.z-gateMirror.z;
 const c=Math.cos(gateAngle),s=Math.sin(gateAngle);
 const second=mirror.geometry.clone().translate(c*dx-s*dz,-(s*dx+c*dz)/1.39,streetMirror.y-gateMirror.y);
 entryWater=mergeGeometries([mirror.geometry,second]);
 second.dispose();
}
const cinematic=createCinematic(T,{scene,sun,lite,samples,adaptive:!qa&&!native});
const deckRain=mirror&&fitRain(T,mirror,cinematic.grain);
const reflState={time:0,blend:0,light:0,force:false,defer:false,minInterval:0,moveInterval:0};let reflForceOnce=false,reflLifeRoot=null,reflLifeVis=true,reflTreesVis=[];
if(mirror&&!native)cacheReflection(T,mirror,()=>{
 const forceNow=trailer||graphics.lost()||reflForceOnce;reflForceOnce=false;
 reflState.time=time;reflState.blend=blend;
 reflState.light=quantizeReflectionLight(skyU.evening.value,skyU.tourNight.value,skyU.tourCloudCover.value);
 reflState.force=forceNow;
 return reflState;
},{rejectInvisible:true,beforeDraw:()=>{
 cinematic.setShafts(false);
 if(reflLifeRoot){reflLifeVis=reflLifeRoot.visible;reflLifeRoot.visible=false;}
 if(updateTrees?.groups){for(let i=0;i<updateTrees.groups.length;i++){reflTreesVis[i]=updateTrees.groups[i].visible;updateTrees.groups[i].visible=false;}}
},afterDraw:()=>{
 cinematic.setShafts(true);
 if(reflLifeRoot)reflLifeRoot.visible=reflLifeVis;
 if(updateTrees?.groups&&reflTreesVis.length){for(let i=0;i<updateTrees.groups.length;i++)updateTrees.groups[i].visible=reflTreesVis[i];reflTreesVis.length=0;}
}});
const lightStand=standLights(T,arena);
let audioStorage;try{audioStorage=globalThis.localStorage;}catch{}
let playerAudio=loadAudioPreferences(audioStorage);
const sound=createAudio({cars,steps,day:dayAudio,night:nightAudio,rain:rainAudio,train:trainAudio,map:mapAudio});
sound.preferences(playerAudio);const trainAudioXY=[0,0];let soundSpace=null;
let zoneTimer=0;
const mover=createVerticalMover({field,colliders,world:worldV7});
const campusModels=(import.meta.env.VITE_CAMPUS_MODEL_URLS??'').split(';').filter(Boolean).map(s=>{const i=s.indexOf('|');return i<0?s:{label:s.slice(0,i),url:s.slice(i+1)};});
const preparedRoutes=await buildInFrames(prepareCampusLifeRoutes(mover),yieldStartup);
await yieldStartup('Adding campus life…',11);
const campusLife=installCampusLife(T,scene,{mover,lite,reduce,modelUrl:studentModel,modelUrls:campusModels,loadStudent,preparedRoutes,deferModel:initialOverview&&!qa,
 canWarm:()=>!qa&&!paused&&!disposed&&!graphics.lost()&&!isWalkWarmBusy()});
reflLifeRoot=scene.getObjectByName('Living campus · independent ambient scene');
await yieldStartup();
const drivePavement=await buildInFrames(vehiclePavementStages(T,scene,{west:-320,east:375,north:-145,south:245}),yieldStartup);
const roadSurface=(x,z)=>{
 const y=campusProfile(x,z);
 return drivePavement(x,z,y)??y+.066;
};
const pedestrianPlan=campusPlan({walking:true});
const avenues=installEvening(T,scene,pedestrianPlan,campusProfile,{lite});
const passingCars=traffic(T,scene,pedestrianPlan.roads,roadSurface,false,lite,drivePavement);
await yieldStartup();
const campusBus=installCampusBus(T,scene,{mover,field,grade:campusProfile,lite,reduce,motion:phonePrefs,badgeUrl:busBadgeUrl,loadStudent,pavementIndex:drivePavement,assistBoarding:true});
// Only the live player movement consults the bus. Static route verification
// and campus crowds must not bake a transient coach position into their paths.
function walkOpen(x,y,z,h,normal){
 return campusBus.walkOpen(x,y,z,h)&&(target!==0||blend>=.45||sandbox.open(p,x,y,z,normal));
}
const walkingMover={...mover,move:(p,dx,dz,dt)=>mover.move(p,dx,dz,dt,walkOpen)};
const mkBusBtn=(id,key,fn)=>{const b=document.createElement('button');b.id=id;b.type='button';b.setAttribute('aria-keyshortcuts',key);b.hidden=true;b.onclick=fn;document.body.append(b);return b;};
const busAction=mkBusBtn('campus-bus-action','U',requestBusRide);
const busSeatAction=mkBusBtn('campus-bus-seat','V',cycleBusSeat);
function cycleBusSeat(){if(!busRide||paused||campusBus.boarding())return;busRide.seat=busRide.seat===1?0:1;busRide.lookYaw=busRide.seat===1?-.70:.24;busRide.lookPitch=-.07;forceFrame=true;resetShadow();}
function releaseBusRide(){if(!busRide)return;busRide=null;campusBus.setPassenger(false);resetShadow();document.body.classList.remove('bus-riding');lifeSwitch.disabled=false;forceFrame=true;}
function busControlsAvailable(){
 return !paused&&!trailer&&!reel&&!entryRevealRequired&&!entryRevealPending&&!overviewPending&&!eraController.pending&&!eraGraphicsBlocked&&!capturePending&&!portal.active&&!corrections.active&&!studentDialogue.isOpen()&&!$('guide-dialog')?.open&&flight?.phase!=='air'&&target===0&&blend<.45;
}
function requestBusRide(){
 if(!busControlsAvailable())return;
 if(busRide){if(!campusBus.boarding()){busRide.exitRequested=!busRide.exitRequested;forceFrame=true;}return;}
 if(!campusBus.canBoard(p)){if(campusBus.requestStop(p))forceFrame=true;return;}
 const saved={x:p.x,y:p.y,z:p.z,supportId:p.supportId,bodyHeight:p.bodyHeight,yaw,pitch};
 const probe={};if(!mover.place(probe,{x:saved.x,z:saved.z,y:saved.y,id:saved.supportId,bodyHeight:saved.bodyHeight}))return;
 if(studentDialogue.isOpen())studentDialogue.close('bus');
 if(sandbox.state.scene.machine!=='night')
  sandbox.state.emit('mobileMessage',{from:'Jun',text:'You got on the shuttle! Save me a seat next time lah.'});
 busRide={saved,exitRequested:false,seat:0,lookYaw:.24,lookPitch:-.07};campusBus.setPassenger(true,{x:p.x,y:p.y+eye,z:p.z,yaw});resetShadow();document.body.classList.add('bus-riding');lifeSwitch.disabled=true;
 autoWalk=null;route.show(false);clearWalkInput();velX=velZ=0;crouch=false;p.bodyHeight=1.76;ey=eye;$('low').setAttribute('aria-pressed','false');distance=eyeStep=0;
 const q=campusBus.riderPose();yaw=vyaw=q.yaw;pitch=vpitch=0;forceFrame=true;
}
function currentBusRide(){
 if(!busRide)return false;
 if(busRide.exitRequested&&campusBus.canExit()){
  const a=busRide.saved;
  if(mover.place(p,{x:a.x,z:a.z,y:a.y,id:a.supportId,bodyHeight:a.bodyHeight})){
   yaw=vyaw=a.yaw;pitch=vpitch=a.pitch;crouch=a.bodyHeight<1.4;ey=crouch?1.12:eye;$('low').setAttribute('aria-pressed',String(crouch));footShown=p.y;lastPos.x=p.x;lastPos.z=p.z;distance=eyeStep=0;
   releaseBusRide();return false;
  }
 }
 const q=campusBus.riderPose(busRide.seat);p.x=q.x;p.z=q.z;p.y=q.y-eye;p.supportId='campus-bus-passenger';footShown=p.y;
 const desired=q.yaw+(campusBus.boarding()?0:busRide.lookYaw),d=Math.atan2(Math.sin(desired-yaw),Math.cos(desired-yaw));yaw+=d;vyaw=yaw;pitch=vpitch=campusBus.boarding()?-.06:busRide.lookPitch;ey=eye;
 return true;
}
let boardPrompt=false;
function syncBusAction(){
 const boarding=campusBus.canBoard(p),waiting=campusBus.atPlatform(p);
 const show=busControlsAvailable()&&(busRide||boarding||waiting);
 const ready=!!(show&&boarding);
 if(ready&&!boardPrompt)sound.arrivalCue();
 boardPrompt=ready;
 if(busAction.hidden===show)busAction.hidden=!show;
 const hideSeat=!show||!busRide||campusBus.boarding();
 if(busSeatAction.hidden!==hideSeat)busSeatAction.hidden=hideSeat;
 if(!show)return;
 const bus=campusBus.serviceState();
 const disabled=campusBus.boarding()||(!busRide&&!boarding&&(!waiting||bus.requested||bus.held));
 if(busAction.disabled!==disabled)busAction.disabled=disabled;
 if(!hideSeat){
  const label=busRide.seat===1?'Rear seat · V':'Front seat · V';
  if(busSeatAction.textContent!==label)busSeatAction.textContent=label;
 }
 let label;
 if(busRide){
  if(campusBus.boarding())label=bus.queueSeconds?'Boarding queue · '+bus.queueSeconds+'s':'Boarding…';
  else if(busRide.exitRequested)label='Exit requested · U cancel';
  else label=campusBus.canExit()?'Get off here · U':'Exit at next stop · U';
 }else if(boarding)label='Board TAR UMT bus · U · '+Math.max(1,bus.boardSeconds)+'s';
 else if(bus.requested)label='Bay 2 · Boarding requested';
 else if(bus.held)label=bus.boardSeconds?'Walk to front door · '+bus.boardSeconds+'s':'Bay 2 · Doors closing';
 else label=bus.atStop?'Bay 2 · Hold for boarding · U':'Bay 2 · Request boarding · U';
 if(busAction.textContent!==label)busAction.textContent=label;
}

const campusCats=installCampusCats(T,scene,{mover,lite,reduce,motion:phonePrefs,canvas:renderer.domElement,camera,
 active:()=>!paused&&!portal.active&&!studentDialogue.isOpen()&&!document.body.classList.contains('framing'),
 volume:()=>mute?0:playerAudio.volume});
const lifeSwitch=$('living-campus');lifeSwitch.checked=query.get('life')!=='0';lifeSwitch.onchange=()=>{if(busRide){lifeSwitch.checked=true;return;}campusLife.enable(lifeSwitch.checked);campusBus.enable(lifeSwitch.checked);campusCats.enable(lifeSwitch.checked);forceFrame=true;};campusLife.enable(lifeSwitch.checked);campusBus.enable(lifeSwitch.checked);campusCats.enable(lifeSwitch.checked);
const airMover=createVerticalMover({field,colliders:colliders.filter(b=>Number.isFinite(b.minY)&&Number.isFinite(b.maxY)),world:worldV7});
const tourEnv=$('tour-environment'),envLabel=$('tour-env-label'),envChoices=[...tourEnv.querySelectorAll('[data-env]')];
const tourWeather=createTourWeather(),tourRain=installTourRain(T,scene,lite);
const flightHud=$('flight-status'),tourUi=$('arena-tour-ui'),tourProgress=$('arena-tour-progress'),tourChapter=$('arena-tour-chapter');
const tourPlace=$('arena-tour-place'),tourClock=$('arena-tour-time'),tourHeight=$('arena-tour-height'),tourSpeed=$('arena-tour-speed'),tourPointer=$('arena-tour-pointer'),tourMute=$('arena-tour-mute');
let tourHudHidden=false;
const tourTools=$('tour-tools'),tourHelp=$('tour-help'),tourHelpPanel=$('tour-help-panel');
function showTourHelp(show){
 tourHelpPanel.hidden=!show;tourHelp.setAttribute('aria-expanded',String(show));
 if(show)tourEnv.open=false;
}
function toggleTourInterface(){
 if(paused||flight?.mode!=='tour'||flight.phase!=='air')return;
 tourHudHidden=!tourHudHidden;tourEnv.open=false;showTourHelp(false);syncTourHud();
 (tourHudHidden?$('tour-show-ui'):$('tour-hide-ui')).focus({preventScroll:true});
}
function syncTourHud(){
 const guided=flight?.mode==='tour',inAir=guided&&flight.phase==='air'&&!paused;
 document.body.classList.toggle('tour-airborne',inAir);
 document.body.classList.toggle('tour-landed',guided&&flight.phase==='landed'&&!paused);
 tourUi.hidden=tourPlace.hidden=!inAir||tourHudHidden;
 tourTools.hidden=!guided||paused||tourHudHidden;tourEnv.hidden=tourTools.hidden;
 $('tour-show-ui').hidden=!inAir||!tourHudHidden;
 document.body.classList.toggle('tour-hud-hidden',inAir&&tourHudHidden);
}
const tourTime=t=>String(Math.floor(t/60)).padStart(2,'0')+':'+String(Math.floor(t)%60).padStart(2,'0');
function renderTourProgress(t,y,speed){
 const duration=flight.tour?.duration??TOUR_DURATION;
 tourProgress.max=duration;$('arena-tour-duration').textContent=tourTime(duration);
 tourProgress.value=t;
 tourPointer.style.left=(100*t/duration)+'%';
 tourClock.textContent=tourTime(t);
 tourHeight.textContent=Math.max(0,y-flight.padY).toFixed(1);
 tourSpeed.textContent=Math.max(0,speed).toFixed(1);
}
function syncTourSound(){
 tourMute.textContent=mute?'♪̸':'♪';tourMute.setAttribute('aria-pressed',String(mute));
 tourMute.setAttribute('aria-label',mute?'Unmute audio':'Mute audio');
}
const flightPin=$('flight-pin'), flightPinPosition=new T.Vector3();
let pinLeft=Infinity,pinTop=Infinity;
function showFlightPin(){
 if(flight?.phase!=='air'||flight.mode==='tour'||paused||p.y<8||p.z<22){flightPin.hidden=true;return;}
 flightPinPosition.set(flight.landing.x,flight.padY,flight.landing.z);
 camera.updateMatrixWorld();
 flightPinPosition.project(camera);
 const {x,y,z}=flightPinPosition;
 flightPin.hidden=!(z<1&&z>-1&&Math.abs(x)<.91&&Math.abs(y)<.83);
 if(!flightPin.hidden){
  const left=(x+1)*innerWidth*.5,top=(1-y)*innerHeight*.5;
  if(Math.abs(left-pinLeft)>.35){flightPin.style.left=left+'px';pinLeft=left;}
  if(Math.abs(top-pinTop)>.35){flightPin.style.top=top+'px';pinTop=top;}
 }
}
let lastShadowX=Infinity,lastShadowZ=Infinity;
function resetShadow(){lastShadowX=lastShadowZ=Infinity;}
let flight=null, lastFlightHint=-Infinity;
function clearFlight(){
 if(!flight)return;
 flightButtons(false);tourHudHidden=false;flight=null;flightHud.hidden=flightPin.hidden=tourEnv.hidden=true;syncTourHud();tourEnv.open=false;$('play-film').disabled=false;
 resetShadow();film?.reset();
}
const initial={x:gateEntranceSpawn[0],z:gateEntranceSpawn[1],yaw:gateEntranceYaw,pitch:.058};

const p={x:initial.x,y:0,z:initial.z,supportId:'ground',bodyHeight:1.76},eye=1.68,keys=new Set(),joystick={x:0,y:0};
if(!mover.place(p,{x:p.x,z:p.z,id:'ground'})){
 loading.fail('The entry route could not load. Reopen this HTML file to try again.');
 throw Error('Initial walk is not available');
}
const entranceArms=[BOOM_PIVOT,LEFT_PIVOT].map((name,i)=>({
 hinge:scene.getObjectByName(name),side:i?-1:1,open:false,shadow:0
})).filter(a=>a.hinge);
const arenaEntranceArm=entranceArms.find(a=>a.side===1);
let footShown=p.y;
const manualLookTime=!native&&!qa?createManualLookTime():null;
let yaw=initial.yaw,pitch=initial.pitch,vyaw=yaw,vpitch=pitch,ey=eye,wasStarted=false,paused=true,crouch=false,target=0,blend=0,mute=playerAudio.muted,drag=null,stickID=null,time=0,last=performance.now(),distance=0,eyeStep=0,captionTimer,helpTimer,lastPos={x:p.x,z:p.z},lastWetOpacity=-1,lastDustOpacity=-1,lastDustTime=-1,lastDustX=Infinity,lastDustY=Infinity,lastDustZ=Infinity,lastMirrorWater=null,lastMirrorInside=null,lastMirrorAtLib=null,lastMirrorOpacity=-1,lastPx='',lastPy='';
let socialWasLocked=false;
const story=makeCampusStory(),storyHud=$('campus-story-hud'),storySwitch=$('campus-story'),storyLang='en';
let appliedStoryRevision=-1,metStudent=false;
function syncStory(){
 if(appliedStoryRevision===story.revision())return;
 appliedStoryRevision=story.revision();const state=story.snapshot();metStudent=state.met;campusLife.setStoryState(state);storySwitch.checked=state.enabled;
 $('campus-story-title').textContent=('Campus story · ')+story.stage()[storyLang];
 const destination=storyVisit(state);
 $('campus-story-objective').textContent=story.objective(storyLang).replace(' · M Map','');
 const button=$('campus-story-map');button.hidden=!destination;
 if(destination)button.setAttribute('aria-label','Show '+(destination==='library'?'Library':'Yum Yum')+' on map');
 $('story-menu-objective').textContent=state.enabled?story.objective(storyLang):'Story is off. Turn it on to start.';
}
syncStory();
storySwitch.onchange=()=>{story.setEnabled(storySwitch.checked);syncStory();forceFrame=true;};
$('story-reset').onclick=()=>{if(confirm('Reset the First Lunch story progress on this device?')){story.reset();syncStory();forceFrame=true;}};

function canChat(){return !busRide&&!paused&&!trailer&&!reel&&flight?.phase!=='air'&&target===0&&blend<.45&&lifeSwitch.checked;}
const studentDialogue=installStudentDialogue({
 onStart(actor){
  if(!canChat()||!campusLife.beginTalk(actor.id))return false;
  story.start(actor);syncStory();
  clearWalkInput();socialWasLocked=document.pointerLockElement===renderer.domElement;hadLock=false;
  if(socialWasLocked){try{document.exitPointerLock?.();}catch{}}
  if(touch)$('touch').hidden=true;forceFrame=true;return true;
 },
 onEnd(actor,reason){
  campusLife.endTalk();clearWalkInput();
  if(touch&&!paused)$('touch').hidden=false;
  const relock=socialWasLocked&&canChat()&&!['disabled','unavailable','paused','teleport','era','range','dispose'].includes(reason);
  socialWasLocked=false;
  if(relock){try{renderer.domElement.requestPointerLock?.()?.catch?.(()=>showLookMode(false));}catch{showLookMode(false);}}
  forceFrame=true;
 },
 onReply(actor,intent){story.reply(actor,intent);syncStory();campusLife.noteReply?.(actor.id,intent);forceFrame=true;},
 storyView:(actor,intent,lang)=>story.view(actor,intent,lang),
 storyTyped:(actor,input)=>isStoryActor(actor)?storyIntent(input,story.snapshot().phase):null
});
const sandboxAllowed=()=>!paused&&!portal.active&&!busRide&&!trailer&&!reel&&
 flight?.phase!=='air'&&flight?.mode!=='tour'&&!studentDialogue.isOpen()&&!friends?.modal&&
 !corrections.active&&!document.body.classList.contains('framing')&&!$('guide-dialog').open&&target===0&&blend<.45;
const sandbox=installGateSandbox(scene,field,sandboxAllowed,{
 camera,
 renderer,scene,mirror,mover,player:p,direct:!film,mobile:touch||compact,volume:()=>mute||paused?0:playerAudio.volume,
 lock(keepWalking=false){
  closeWalkTools();autoWalk=null;
  if(!keepWalking)clearWalkInput();
  hadLock=false;
  document.exitPointerLock?.();$('help').hidden=true;
 },
 restore(heading=gateAngle){
  clearWalkInput();yaw=vyaw=heading;pitch=vpitch=-.04;
  crouch=false;p.bodyHeight=1.76;ey=eye;$('low').setAttribute('aria-pressed','false');
  lastPos.x=p.x;lastPos.z=p.z;footShown=p.y;distance=eyeStep=0;
 }
});
const embodied=firstPerson(scene,sandbox.state,reduce,busBadgeUrl);
// The optional inline model can still be decoding when building finishes.
// Bound the wait so a missing visitor can never hold the loading screen.
if(campusCats.visitorsReady&&!qa){
 let deadline;
 try{await Promise.race([campusCats.visitorsReady,new Promise(resolve=>{deadline=setTimeout(resolve,180);})]);}
 finally{clearTimeout(deadline);}
}
const finishes=campusSurfaces(T,scene,lite);
const detailedSurfaces=()=>!isSoftwareGl&&phonePrefs.quality!=='low';
if(detailedSurfaces())for(let i=0;i<4;i++){finishes.prepare(i);await yieldStartup();}
finishes.quality(detailedSurfaces());
// Use the same yaw/pitch integrator as the exposed campus canvas.
sandbox.state.on('phone:aim',({dx,dy})=>{
 if(!sandbox.chaos.gallery.orbit(dx,dy))look(dx,dy);
});
sandbox.state.on('phone:typing',()=>{keys.clear();velX=velZ=0;});
syncMotion=value=>{sandbox.state.scene.reduceMotion=value;};
Object.assign(sandbox.state.scene,phonePrefs,{muted:mute,volume:playerAudio.volume});
sandbox.state.on('phone:volume',v=>{
 if(Number.isFinite(v)){playerAudio.volume=T.MathUtils.clamp(v,0,1);syncPlayerAudio();sandbox.chaos.audio.sync();}
});
sandbox.state.on('preference',key=>{
 const prefs=sandbox.state.scene;
 if(key==='muted'){if(mute!==prefs.muted)$('mute').click();return;}
 phonePrefs[key]=prefs[key];
 reduce=phonePrefs.reduceMotion;
 if(key==='quality'){
  fitOnDraw=true;finishes.quality(detailedSurfaces());radiance.quality(prefs.quality);
  preparedEraViews.clear();preparedEntry=null;forceFrame=true;
 }
});
sandbox.chaos.bindHand(embodied.sockets.right);
const kit=installKit(sandbox.state,sandboxAllowed,()=>crouch,toggleCrouch);
const trialBlue=C('#628288'),trialHorizon=C('#ffda9e'),trialHaze=C('#d3b989'),trialGround=C('#605547'),trialSun=C(duskSun.color),trialAmbient=C('#a1bec6'),trialDayAmbient=hemi.color.clone(),libraryWarm=C(librarySun.color),libraryCool=C('#c6dcec');
let trialDusk=0,trialShadow=-1,lastLibraryLight=-1;
skyU.dusk={value:0};
sky.material.fragmentShader=sky.material.fragmentShader
 .replace('uniform vec3 sun;', 'uniform vec3 sun; uniform float dusk;')
 .replace('vec3(.97,.90,.80),cloud*.76','mix(vec3(.97,.90,.80),mix(vec3(.37,.45,.44),vec3(1.18,.81,.50),pow(max(0.,dot(d,sun)),5.)),dusk),cloud*.76')
 .replace('pow(s,27.)*.19','pow(s,27.)*(.19+dusk*.16)');
skyU.roofLight={value:0};
const roofMist=C('#647c9c'),tourCloud=C('#6c8498'),tourCloudHorizon=C('#c2cfd8'),tourDuskSky=C('#475c92'),
 tourDuskHorizon=C('#ffb56e'),tourNightSky=C(evening.high),tourNightHorizon=C(evening.horizon),nightFog=C(evening.fog),
 tourDuskSun=C('#ffb668'),tourDuskCloudSun=C('#ff9a68'),tourDuskFill=C('#8eaee8'),
 tourClearDaySky=C('#448fe0'),tourClearDayHorizon=C('#cbe4f6'),tourClearDaySun=C('#fff1d4'),
 tourNightAmbient=C('#6d8fc0'),tourMistColor=C('#b8cad6'),tourMistDusk=C('#ad95b8'),tourMistNight=C('#273954'),
 tourMistBlend=new T.Color(),tourRainSky=C('#485e70'),tourRainHorizon=C('#859aa8'),tourDuskSunDir=new T.Vector3();
const addGateLamp=(color,dist,decay,gx,gz,y)=>{const l=new T.PointLight(color,0,dist,decay);const [x,z]=gatePoint(gx,gz);l.position.set(x,y,z);scene.add(l);return l;};
const tourGateLamp=addGateLamp('#dceeff',7.2,1.9,-19.04,54.95,5.12);
const tourBoothLamp=addGateLamp('#9eeeff',9.5,1.8,-19.04,53.65,2.22);
const tourTriLamp=addGateLamp('#ffe2a6',6.5,2.0,-13.55,53.30,5.05);
const glowSwitch=$('evening');
glowSwitch.checked=query.get("look")!=='original';
function setWalkLight(hour,weather,sync=false){
 walkHour=hour;localClock=sync;portalWeather=true;
 sandbox.state.scene.machine=machineAt(hour,weather,sync);
 sandbox.state.scene.hour=hour;
 const period=periodAt(hour);
 glowSwitch.checked=period==='dusk'&&weather==='wet';
 tourWeather.select('weather',weather);tourWeather.select('period',period);
 tourWeather.step(1/60,true);syncTourEnv();
}
function changeWalkLight(mode){
 if(entryRevealRequired||entryRevealPending)return;
 if(paused||flight?.mode==='tour'){glowSwitch.click();return;}
 mode??=nextLight({hour:sceneHour(),sync:portalWeather&&localClock});
 applyWalkPreset(lightPreset(mode));
}
function applyWalkPreset({hour,weather,sync}){
 setWalkLight(hour,weather,sync);portal.setLight(hour,weather,sync);
 resetShadow();film?.reset();reflForceOnce=true;forceFrame=true;
}
const disconnectMachine=connectMachine(sandbox.state,applyWalkPreset);
function matchFlightLight(){
 matchEntryLight(tourWeather,glowSwitch.checked);
 syncTourEnv();
}
glowSwitch.onchange=()=>{
 localClock=false;portalWeather=false;
 sandbox.state.scene.machine=null;
 if(flight?.mode==='tour')matchFlightLight();
 portal.setLight(glowSwitch.checked?18.75:14,glowSwitch.checked?'wet':'clear');
 updateWalkButton();
 resetShadow();film?.reset();forceFrame=true;};
addEventListener('keydown',e=>{
 if(studentDialogue.isOpen()||e.target?.closest?.('input,textarea,[contenteditable]'))return;
 if(portal.active||corrections.active)return;
 if(e.code==='KeyN'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)toggleRoute();
 if(e.code==='KeyL'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!reel&&!$('guide-dialog').open)changeWalkLight();
});
await yieldStartup();
skyU.detailed={value:0};skyU.evening={value:1};skyU.clock={value:0};

const afterglowSkyBlend=blendTourAfterglowShader(eveningSky);
let previousRoof=-1,previousTourSun=0,previousTourAfterglow=0,activeTourAfterglow=0,lastShadowTime=-Infinity;
const afterglowFog=new T.Color(),afterglowFogBase=C('#939ccc'),afterglowHemi=C('#a2baf4'),afterglowGround=C('#745c72'),afterglowSun=C('#ffca88'),afterglowDirection=new T.Vector3();
sky.material.fragmentShader='uniform float evening,clock,detailed; '+sky.material.fragmentShader.replace('gl_FragColor=',afterglowSkyBlend+'gl_FragColor=');
addEveningSky(sky.material);
const updateHorizon=terrainAvailable?installCampusHorizon(T,sky.material):()=>{};
installTourSky(sky.material);
sky.material.needsUpdate=true;
const colors={pFog:C('#c8d5d6'),aFog:C('#a3a69c'),pHi:C('#579cdf'),aHi:C('#687e7d'),pHo:C('#c8dfeb'),aHo:C('#c2c1ae'),pSun:C('#fff0d4'),aSun:C('#ffd29f'),pGround:C('#7d7052'),aGround:C('#676f57')};
function display(el,word,ms){el.textContent=word;el.classList.add('show');const f=()=>el.classList.remove('show');return setTimeout(f,ms);}
const zoneTitle=$('zone-caption'),zoneMeta=$('zone-caption-meta'),zoneName=$('zone-caption-name');
// The portal calls enter() before fit() owns the walking frame, so the map
// itself also counts as a covered entry. Once the fence succeeds the same
// caption styling/timeout and help animation start at the visible view.
const entryNoticeDeferred=()=>!qa&&(entryRevealRequired||portal.active);
const entryNotice=deferredWalkNotice(entryNoticeDeferred,notice=>{
 clearTimeout(captionTimer);
 if(notice.kind==='era'){
  captionTimer=display($('world-caption'),notice.text==='THE PRESENT'?'2026   /   SETAPAK':'2126   /   AFTER THE RAIN',notice.ms);
  return;
 }
 const {name,number}=notice;
 clearTimeout(zoneTimer);
 const v=flight?.mode==='tour'?tourWeather.target:null;
 $('world-caption').classList.remove('show');
 zoneMeta.textContent=[number!==null?String(number).padStart(2,'0'):null,
  target?'2126':'2026',v?TOUR_WEATHER[v.weather].label:null,v?TOUR_TIME[v.period]:null].filter(Boolean).join('  ·  ');
 zoneName.textContent=shortArrival(name);zoneTitle.classList.add('show');
 zoneTimer=setTimeout(()=>zoneTitle.classList.remove('show'),2450);
});
function locationTitle(name,number=null){
 if(!name){clearTimeout(zoneTimer);zoneTitle.classList.remove('show');return;}
 entryNotice.show({kind:'location',name,number});
}
const tourLocationNames=['Arena L6 · Skyfield','Arena rooftop','Gate 1 Main Entrance','Main entrance forecourt'];
const captions=createWalkCaptions(campusZones,(text,ms)=>{
 if(!['THE PRESENT','THE AFTERMATH'].includes(text)){locationTitle(text);return;}
 entryNotice.show({kind:'era',text,ms});
},locationTitle);
let showedHelp=false;
function showWalkHelp(expanded=false){
 if(showedHelp||(!expanded&&touch))return;
 showedHelp=true;$('help').classList.toggle('expanded',expanded);clearTimeout(helpTimer);$('help').hidden=false;
 helpTimer=setTimeout(()=>{$('help').hidden=true;},expanded?12000:6500);
}
function revealWalkUi(){
 if(paused||trailer)return;
 entryNotice.flush();
 if(flight?.phase!=='air')showWalkHelp();
}
$('enter-citc-street').onclick=()=>{
 const start=CITC_STREET_START;
 if(!terrainAvailable||!teleport(start.x,start.z,start.id)){ showEntryNotice('Gate 2 unavailable');return; }
 onArrive({...start,crouched:false,label:'Gate 2 · Jalan Malinja'});
 route.show(true);
};
$('enter-gate1').onclick=()=>{
 if(!teleport(MALINJA_START.x,MALINJA_START.z))return;
 yaw=vyaw=MALINJA_START.yaw;pitch=vpitch=MALINJA_START.pitch;$('enter').click();
};
$('enter-melati').onclick=()=>{
 if(!teleport(...MELATI_START))return;
 yaw=vyaw=-2.402;pitch=vpitch=.01;film?.reset();$('enter').click();
};
function applyEraChoice(era){
 if(flight?.phase!=='air')clearFlight();
 target=era;captions.era(target);
 if(flight?.mode==='tour')syncTourEnv();
 forceFrame=true;
}
let lastNightSignLevel=-1,lastAvenueNight=-1,lastAvenueWet=-1,lastMelatiNight=-1,lastMelatiBlend=-1,lastBakedBlend=-1,lastHorizonBlend=-1;
let lastMarkedEra=-1,lastMarkedKey='',lastMarkedSnapshot=null;
function eraPoseChanged(){
 const s=lastMarkedSnapshot;
 const pPeriod=tourWeather.target.period,pWeather=tourWeather.target.weather,det=skyU.detailed?.value??0,envUuid=scene.environment?.uuid,envVer=scene.environment?.version;
 if(s&&s[0]===p.x&&s[1]===p.y&&s[2]===p.z&&s[3]===p.supportId&&s[4]===p.bodyHeight&&s[5]===yaw&&s[6]===pitch&&s[7]===crouch&&
    s[8]===camera.fov&&s[9]===camera.aspect&&s[10]===innerWidth&&s[11]===innerHeight&&s[12]===walkHour&&s[13]===portalWeather&&
    s[14]===pPeriod&&s[15]===pWeather&&s[16]===glowSwitch.checked&&s[17]===det&&s[18]===lifeSwitch.checked&&s[19]===envUuid&&s[20]===envVer){
  return false;
 }
 lastMarkedSnapshot=[p.x,p.y,p.z,p.supportId,p.bodyHeight,yaw,pitch,crouch,camera.fov,camera.aspect,innerWidth,innerHeight,walkHour,portalWeather,pPeriod,pWeather,glowSwitch.checked,det,lifeSwitch.checked,envUuid,envVer];
 return true;
}
function eraPoseKey(){
 // Same deliberate player/view coordinates, actual projection and material
 // environment. Subpixel interpolation and adaptive pixel-buffer size do
 // not change those GPU resources. Reject a moving/unsettled view below.
 // This is a local resource stamp, never a whole-campus readiness claim.
 if(!eraPoseChanged()&&lastMarkedKey)return lastMarkedKey;
 lastMarkedKey=JSON.stringify([p.x,p.y,p.z,p.supportId,p.bodyHeight,yaw,pitch,crouch,
  camera.fov,camera.aspect,innerWidth,innerHeight,walkHour,portalWeather,tourWeather.target.period,tourWeather.target.weather,
  glowSwitch.checked,skyU.detailed?.value??0,lifeSwitch.checked,!!film,scene.environment?.uuid,scene.environment?.version]);
 return lastMarkedKey;
}
function eraViewStable(){
 return !drag&&!lookBusy()&&Math.abs(velX)<.01&&Math.abs(velZ)<.01&&flight?.phase!=='air'&&
  Math.abs(footShown-p.y)<.015&&Math.abs(ey-(crouch?1.12:eye))<.015&&Math.abs(coverParallax.yaw)<.001&&Math.abs(coverParallax.pitch)<.001;
}
function requestLiveEra(era){
 if(era===target)return;
 // Deterministic QA stills explicitly control renderer steps. A normal
 // moving/new view is prepared; a stationary exact already prepared or
 // previously rendered destination uses the original immediate transition.
 if(qa){applyEraChoice(era);return;}
 if(entryRevealRequired||entryRevealPending||overviewPending)return;
 if(!eraController.pending&&!eraGraphicsBlocked&&!graphics.lost()&&!portal.active&&!entryWarmPending&&!capturePending&&!reel&&!trailer&&
    eraViewStable()&&preparedEraViews.has(era,eraPoseKey())){
  performance.mark('campus-era-cached-view-'+era);applyEraChoice(era);return;
 }
 eraController.request(era).catch(error=>console.warn('Era transition:',error));
}
function setTourEra(era){
 if(flight?.mode==='tour')requestLiveEra(era);
}
function shift(){
 if(busRide)return;
 if(studentDialogue.isOpen())studentDialogue.close('era');
 if(flight?.mode==='tour'){setTourEra(1-target);return;}
 if(flight?.phase==='air')return;
 $('help').hidden=true;
 requestLiveEra(1-target);
}
function updateWalkButton(){
 const picker=$('oa-time');
 if(!picker)return;
 const mode=lightMode({hour:sceneHour(),sync:portalWeather&&localClock});
 picker.value=mode;
 picker.dataset.machine=sandbox.state.scene.machine??'';
 picker.previousElementSibling.innerHTML=overviewIcon(({auto:'clock',night:'moon',dusk:'sunset',day:'sun'})[mode]);
}
function syncTourEnv(){
 updateWalkButton();
 const v=tourWeather.target;
 envLabel.textContent=`${({clear:'☀',cloudy:'☁',wet:'◒',rain:'☂',mist:'≋'})[v.weather]}  ${TOUR_WEATHER[v.weather].label} · ${TOUR_TIME[v.period]} · ${target?2126:2026}`;
 for(const b of envChoices){const k=b.dataset.env;const pressed=k==='era'?Number(b.value)===target:k==='speed'?Number(b.value)===v.speed:b.value===v[k];b.setAttribute('aria-pressed',String(pressed));}
}
for(const b of envChoices)b.onclick=()=>{
 if(flight?.mode!=='tour')return;
 if(b.dataset.env==='era')setTourEra(Number(b.value));
 else if(tourWeather.select(b.dataset.env,b.value)){
  if(b.dataset.env!=='speed'){
   const {period,weather}=tourWeather.target;
   localClock=false;portalWeather=true;walkHour=({day:14,dusk:18.75,night:evening.hour})[period];
   sandbox.state.scene.machine=null;
   portal.setLight(walkHour,weather);glowSwitch.checked=period==='dusk'&&weather==='wet';
  }
  syncTourEnv();forceFrame=true;
 }
};
$('tour-env-map').onclick=()=>openGuide();
tourHelp.onclick=()=>showTourHelp(tourHelpPanel.hidden);
tourEnv.addEventListener('toggle',()=>{if(tourEnv.open)showTourHelp(false);});
$('tour-hide-ui').onclick=$('tour-show-ui').onclick=toggleTourInterface;
document.addEventListener('pointerdown',e=>{
 if(tourEnv.open&&!tourEnv.contains(e.target))tourEnv.open=false;
 if(!tourHelpPanel.hidden&&!tourTools.contains(e.target))showTourHelp(false);
});
$('tour-env-reset').onclick=()=>{
 tourWeather.select('speed',1);matchFlightLight();
 setTourEra(0);
};
if(!document.fullscreenEnabled)$('tour-env-fullscreen').hidden=true;
$('tour-env-fullscreen').onclick=()=>{
 const op=document.fullscreenElement?document.exitFullscreen?.():document.documentElement.requestFullscreen?.();
 op?.catch?.(()=>{ $('tour-env-fullscreen').title='Full screen is not available in this window'; });
};
document.addEventListener('fullscreenchange',()=>{
 const b=$('tour-env-fullscreen');b.title=document.fullscreenElement?'Exit full screen':'Enter full screen';b.setAttribute('aria-label',b.title);
});
function tryCapturePointer(element,id){
 if(id==null)return false;
 try{element?.setPointerCapture?.(id);return true;}catch{return false;}
}
function clearWalkInput(){
 manualLookTime?.reset();
 kit.reset();
 stopFlightVelocity(flight);keys.clear();joystick.x=joystick.y=0;velX=velZ=0;
 for(const [element,id] of [[$('stick'),stickID],[renderer.domElement,drag?.id]]){
  try{if(id!=null && element.hasPointerCapture?.(id))element.releasePointerCapture(id);}catch{}
 }
 stickID=null;drag=null;const knob=$('stick').firstElementChild;if(knob.style.transform)knob.style.transform='';
}
let closeWalkTools=()=>{};
let overPauseControls=false;
function bindPauseControls(element){
 element.addEventListener('pointerenter',()=>{
  if(!paused||touch)return;
  overPauseControls=true;
  // Hold the current camera pose across the gap between the two overlays.
  coverParallaxTarget=coverParallax;
  controlsChanged();
 });
 element.addEventListener('pointerleave',()=>{overPauseControls=false;});
}
let paintControls=false,controlsBusyUntil=0;
function controlsChanged(){
 paintControls=true;
 controlsBusyUntil=performance.now()+300;
}
function setPause(v){
 overPauseControls=false;
 if(v)controlsChanged();
 closeWalkTools();
 if(v)friends?.away();
 $('return-gate').hidden=!wasStarted;
 if($('oa-paused-map'))$('oa-paused-map').hidden=!wasStarted||!!busRide;
 if($('oa-issue'))$('oa-issue').hidden=!wasStarted;
 coverState.closePanels();coverState.setEra(target);syncCoverUi();
 paused=v;if(v){busAction.hidden=busSeatAction.hidden=flightPin.hidden=true;tourEnv.open=false;showTourHelp(false);locationTitle(null);if(studentDialogue.isOpen())studentDialogue.close('paused');}
 budget.reset();lastMenuRenderEnd=lastMenuRenderMs=0;forceFrame=true;clearWalkInput();
 tourEnv.hidden=v||flight?.mode!=='tour';flightHud.hidden=v||flight?.mode!=='manual'||flight.phase!=='air';syncTourHud();
 entryEl.classList.remove('cover-entering');entryEl.hidden=!v;gateDirection.hidden=true;$('touch').hidden=v||!touch;$('pause').hidden=$('mute').hidden=$('campus-guide').hidden=v;
 if(v){showEntryNotice('');hadLock=false;try{if(document.pointerLockElement===renderer.domElement)document.exitPointerLock?.();}catch{}$('enter').firstChild.nodeValue=wasStarted?'Continue ':'Enter ';}
 $('oa-walk-tools').hidden=v||trailer;$('help').hidden=true;
 if(!v&&flight?.phase!=='air'&&!entryNoticeDeferred())showWalkHelp();
 sound.mute(v||mute);
}
function resumeWalking(pose=null){
 showLookMode(false);coverState.closePanels();syncCoverUi();wasStarted=true;setPause(false);sound.start();
 if(!touch&&pose?.captureLook!==false&&!(flight?.mode==='tour'&&flight.phase==='air')){try{renderer.domElement.requestPointerLock?.()?.catch?.(()=>showLookMode(false));}catch{showLookMode(false);}}
 if(pose?.label)captions.arrive(p,pose.label);else if(entryNotice.pending)entryNotice.flush();else captions.era(target,2200);
}
$('enter').onclick=()=>resumeWalking();
$('enter-campus').onclick=()=>{if(!teleport(...gateInsideSpawn,'ground',1.76)){showEntryNotice('Inside Campus unavailable');return;}onArrive({yaw:gateInsideYaw,pitch:.046,crouched:false,label:'GATE 1 / CAMPUS'});};
function selectCoverEra(nextEra){if(busRide)return;coverState.setEra(nextEra);target=coverState.era;if(reduce)blend=target;syncCoverUi();forceFrame=true;}
$('era-present').onclick=()=>selectCoverEra(0);$('future').onclick=()=>selectCoverEra(1);
$('places-toggle').onclick=e=>{e.stopPropagation();coverState.togglePanel('places');syncCoverUi();};
$('options-toggle').onclick=e=>{e.stopPropagation();coverState.togglePanel('options');syncCoverUi();};
bindPauseControls(routeMenu);
entryEl.addEventListener('pointermove',e=>{
 if(!paused||touch||reduce||overPauseControls||e.target!==entryEl)return;
 coverParallaxTarget=computeParallaxTarget(e.clientX,e.clientY,innerWidth,innerHeight);
 if(lastMenuRenderMs<60||(performance.now()-lastMenuRenderEnd)>=lastMenuRenderMs)forceFrame=true;
});
entryEl.addEventListener('pointerleave',e=>{
 if(!paused||touch||reduce||e.relatedTarget?.closest?.('#oa-paused'))return;
 coverParallaxTarget={yaw:0,pitch:0};forceFrame=true;
});
entryEl.addEventListener('click',e=>{
 const isDirectBackdrop=e.target===entryEl;
 if(coverState.shouldBackdropEnter({isDirectBackdrop,hasOpenPanel:coverState.openPanel!==null,isDisabled:$('enter').disabled}))resumeWalking();
 else if(isDirectBackdrop)syncCoverUi();
});
$('return-gate').onclick=()=>{const pose=travel.jump('gate-1');if(pose)onArrive(pose);};
$('pause').onclick=()=>setPause(true);
function syncSoundButton(){
 const button=$('mute');
 sandbox.state.scene.muted=mute;
 button.innerHTML=overviewIcon(mute?'quiet':'sound');
 button.title=(mute?'Unmute audio':'Mute audio')+' · 0';button.setAttribute('aria-label',button.title);
}
function syncPlayerAudio(){
 sandbox.state.scene.volume=playerAudio.volume;
 playerAudio=storeAudioPreferences(audioStorage,playerAudio);sound.preferences(playerAudio);
 $('campus-atmosphere').checked=playerAudio.atmosphere;$('campus-volume').value=String(Math.round(playerAudio.volume*100));$('campus-volume-value').textContent=$('campus-volume').value+'%';
}
syncPlayerAudio();
$('campus-atmosphere').onchange=()=>{playerAudio.atmosphere=$('campus-atmosphere').checked;syncPlayerAudio();};
$('campus-volume').oninput=()=>{playerAudio.volume=Number($('campus-volume').value)/100;syncPlayerAudio();};
$('mute').onclick=()=>{mute=!mute;playerAudio.muted=mute;syncPlayerAudio();sound.mute(mute);sandbox.chaos.audio.sync();syncSoundButton();syncTourSound();};
function touchAction(id,action){const b=$(id);b.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'){e.preventDefault();action();}});b.addEventListener('click',e=>{if(e.pointerType!=='touch')action();});}
function toggleCrouch(){if(busRide||crouch&&!mover.open(p.x,p.y,p.z,1.76))return;kit.reset();crouch=!crouch;p.bodyHeight=crouch?1.18:1.76;pressed($('low'),crouch);}
const manualAir=()=>flight?.mode==='manual'&&flight.phase==='air';
touchAction('shift',()=>{if(!manualAir())shift();});touchAction('low',()=>{if(!manualAir())toggleCrouch();});
for(const [id,key] of [['shift','KeyE'],['low','KeyQ']]){
 const button=$(id);
 button.addEventListener('pointerdown',e=>{if(manualAir()){button.setPointerCapture(e.pointerId);keys.add(key);}});
 onEv(button,['lostpointercapture','pointercancel','pointerup'],()=>keys.delete(key));
}
const flightButtons=active=>{$('shift').hidden=!active;$('low').textContent=active?'Lower':'Crouch';};
addEventListener('keydown',e=>{const {code}=e;
 if(portal.active||corrections.active||sandbox.chaos.motionLocked)return;
 if(sandbox.state.scene.phone&&!['KeyW','KeyA','KeyS','KeyD','KeyC','ShiftLeft','ShiftRight'].includes(code))return;
 if((entryRevealRequired||entryRevealPending)&&code!=='Escape'&&code!=='KeyP')return;
 if(!reel&&!trailer&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!studentDialogue.isOpen()&&!e.target?.closest?.('input,textarea,select,[contenteditable]')){
  if((code==='KeyM'||code==='KeyG')&&!busRide){
   e.preventDefault();if($('guide-dialog').open)guide.resume();else openGuide();return;
  }
  if((code==='Digit0'||code==='Numpad0')&&!paused){e.preventDefault();$('mute').click();return;}
 }
 if(code==='KeyU'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey&&!e.target?.closest?.('input,textarea,select,[contenteditable]')&&busControlsAvailable()&&!busAction.hidden&&!busAction.disabled){e.preventDefault();requestBusRide();return;}
 if(busRide&&!paused&&!studentDialogue.isOpen()&&!$('guide-dialog')?.open&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target?.closest?.('input,textarea,select,[contenteditable]')){if(code==='KeyP'||code==='Escape'){e.preventDefault();setPause(true);}else if(code==='KeyV'&&!e.repeat){e.preventDefault();cycleBusSeat();}else if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(code)){e.preventDefault();look(code==='ArrowLeft'?-75:code==='ArrowRight'?75:0,code==='ArrowUp'?-45:code==='ArrowDown'?45:0);}return;}
 if(!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!reel&&!trailer&&!studentDialogue.isOpen()&&!$('guide-dialog').open&&!e.target?.closest?.('input,textarea,[contenteditable]')){
  if(!paused&&flight?.phase!=='air'&&code==='KeyK'&&friends){
   e.preventDefault();friends.open(code==='KeyK');return;
  }
  if(code==='KeyJ'&&!paused&&!e.shiftKey&&!storyHud.hidden&&!$('campus-story-map').hidden){
   e.preventDefault();openGuide(storyVisit(story.snapshot()));return;
  }
  if(code==='KeyB'||code==='KeyX'){e.preventDefault();return overviewFromWalk(code==='KeyX');}
  if(code==='KeyF'&&wasStarted){e.preventDefault();return correctWalk();}
 }
 if(studentDialogue.isOpen()){if(code==='Escape'){e.preventDefault();studentDialogue.close('escape');}return;}if(e.target?.closest?.('input,textarea,[contenteditable]'))return;if($('guide-dialog')?.open)return;if(reel){if(code==='Escape'||code==='KeyP'||code==='Space'){e.preventDefault();endFilm();}return;}if(paused){if(code==='Escape'&&coverState.openPanel){e.preventDefault();coverState.closePanels();syncCoverUi();return;}if(code==='Enter'&&!$('enter').disabled&&!e.target?.closest?.('button,input,label')){e.preventDefault();resumeWalking();return;}}if(code==='KeyH'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey){toggleTourInterface();return;}if(code==='Escape'&&(tourEnv.open||!tourHelpPanel.hidden)){e.preventDefault();tourEnv.open=false;showTourHelp(false);return;}if(code==='KeyP'||code==='Escape'){if(!paused){e.preventDefault();setPause(true);}return;}
 if(kit.key(e)){e.preventDefault();return;}
 if(code==='KeyE'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&sandbox.interact()){e.preventDefault();return;}
 if(code==='KeyE'&&flight?.phase!=='air'&&!e.repeat&&canChat()){const actor=campusLife.socialTarget();if(actor){e.preventDefault();studentDialogue.open(actor);return;}}
 if(code==='Space'&&e.target?.closest?.('#oa-walk-tools button,#mute,#pause,#tour-environment summary,#tour-environment button,#arena-tour-ui button,#tour-tools button,#tour-show-ui'))return;
 if(paused||e.repeat&&!keys.has(code))return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(code))e.preventDefault();
 if(!e.repeat&&code==='KeyT')shift();if(!e.repeat&&code==='KeyC'&&flight?.phase!=='air')toggleCrouch();keys.add(code);});addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',clearWalkInput);
document.addEventListener('visibilitychange',()=>{
 // A phone can return from system UI without sending the original touchend.
 // Never keep walking with a stored joystick vector after tab restore.
 clearWalkInput();forceFrame=true;last=performance.now();
});
const hintLook=document.querySelector('#help .desktop-controls span:nth-child(2)');
function showLookMode(locked){
 if(!touch&&hintLook)hintLook.textContent=locked?'Mouse look':'Drag to look';
}
showLookMode(false);syncSoundButton();
document.addEventListener('pointerlockerror',()=>showLookMode(false));
let hadLock=false,skipLockMove=false,lastLookInput=-Infinity;document.addEventListener('pointerlockchange',()=>{manualLookTime?.reset();if(document.pointerLockElement===renderer.domElement){hadLock=true;skipLockMove=true;showLookMode(true);}else if(hadLock&&!paused&&!studentDialogue.isOpen()){if(eraController.pending){hadLock=false;showLookMode(false);}else setPause(true);}});
function lookBusy(now=performance.now()){return viewMotionActive(now,lastLookInput,yaw,vyaw,pitch,vpitch);}
function look(dx,dy){if(busRide){busRide.lookYaw=T.MathUtils.clamp(busRide.lookYaw-dx*.00245,-2.80,2.80);busRide.lookPitch=T.MathUtils.clamp(busRide.lookPitch-dy*.00235,-.4,.45);lastLookInput=performance.now();forceFrame=true;return;}if(studentDialogue.isOpen()||!dx&&!dy)return;if(flight?.mode==='tour'&&flight.phase==='air')return;lastLookInput=performance.now();yaw-=dx*.00245;pitch=T.MathUtils.clamp(pitch-dy*.00235,-1.43,1.43);manualLookTime?.input(yaw,pitch);forceFrame=true;}
document.addEventListener('mousemove',e=>{
 if(paused||studentDialogue.isOpen()||document.pointerLockElement!==renderer.domElement)return;
 if(skipLockMove){skipLockMove=false;return;}
 lockedLook(e.movementX,e.movementY,look);
});
renderer.domElement.addEventListener('pointerdown',e=>{if(drag||paused||studentDialogue.isOpen()||document.pointerLockElement)return;tryCapturePointer(renderer.domElement,e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY};});
renderer.domElement.addEventListener('pointermove',e=>{if(drag?.id===e.pointerId){look(e.clientX-drag.x,e.clientY-drag.y);drag.x=e.clientX;drag.y=e.clientY;}});
onEv(renderer.domElement,['pointerup','pointercancel','lostpointercapture'],e=>{if(e.pointerId===drag?.id)drag=null;});
const stick=$('stick');let stickRect=null;
const resetStick=()=>{stickID=null;stickRect=null;joystick.x=joystick.y=0;stick.firstElementChild.style.transform='';};
const steer=e=>{const r=stickRect||(stickRect=stick.getBoundingClientRect()),x=(e.clientX-r.left-r.width/2)/36,y=(e.clientY-r.top-r.height/2)/36,l=Math.max(1,Math.hypot(x,y));joystick.x=x/l;joystick.y=y/l;stick.firstElementChild.style.transform='translate('+joystick.x*32+'px,'+joystick.y*32+'px)';};
stick.addEventListener('pointerdown',e=>{if(paused||studentDialogue.isOpen()||stickID!==null)return;stickID=e.pointerId;stickRect=stick.getBoundingClientRect();tryCapturePointer(stick,e.pointerId);steer(e);});
stick.addEventListener('pointermove',e=>{if(stickID===e.pointerId)steer(e);});
onEv(stick,['pointerup','pointercancel','lostpointercapture'],e=>{if(stickID===e.pointerId)resetStick();});
onEv(window,['pointerup','pointercancel'],e=>{if(e.pointerId===drag?.id)drag=null;if(e.pointerId===stickID)resetStick();});
addEventListener('resize',()=>{stickRect=null;if(reel||portal.active)return;camera.aspect=innerWidth/innerHeight;camera.fov=lens();camera.updateProjectionMatrix();budget.reset();fitOnDraw=true;film?.reset();forceFrame=true;});
const has=(...seq)=>seq.some(k=>keys.has(k));
let frame=0,frameSum=0,framePeak=0,velX=0,velZ=0,lastSunBlend=-1,lastPresentVis=true,lastAfterVis=false,wasFadingEra=false;let trailer=false,trailerT=0,trailerBlend=null,trailerPose=null;
function flightGround(x,z,commit){
 const candidate={bodyHeight:1.76};
 if(!mover.place(candidate,{x,z,id:FLIGHT_LANDING.id}))return null;
 if(commit)Object.assign(p,candidate);
 return candidate.y;
}
function finishTour(){
 if(flight?.mode!=='tour'||flight.phase!=='air')return false;
 const {x,z}=flight.landing??FLIGHT_LANDING;
 if(!mover.place(p,{x,z,id:'ground',bodyHeight:1.76}))return false;
 clearWalkInput();flight.phase='landed';flight.landedAt=time;p.bodyHeight=1.76;flight.roll=0;
 const end=flight.tour?flight.tour.pose(flight.tour.duration,reduce,flight.poseScratch):tourPose(TOUR_DURATION,flight.roofY,flight.padY,false,flight);
 yaw=vyaw=end.yaw;pitch=vpitch=flight.tour?end.pitch:-.02;
 footShown=p.y;lastPos.x=x;lastPos.z=z;distance=eyeStep=0;
 tourHudHidden=false;syncTourHud();flightHud.hidden=true;showWalkHelp();$('play-film').disabled=false;showLookMode(false);
 $('world-caption').classList.remove('show');$('gate-direction').classList.remove('show');captions.arrive(p,'Gate 1 Main Entrance');
 $('gate-direction').hidden=true;forceFrame=true;
 return true;
}
function updateTour(dt){
 if(flight.hold)return;
 const duration=flight.tour?.duration??TOUR_DURATION;
 const next=Math.min(duration,flight.elapsed+dt*tourWeather.mix.speed),v=flight.tour?flight.tour.pose(next,reduce,flight.poseScratch):tourPose(next,flight.roofY,flight.padY,reduce,flight);
 const sweptDistance=Math.hypot(v.x-p.x,v.y-p.y,v.z-p.z);
 const n=Math.max(1,Math.ceil(sweptDistance/.105));
 for(let i=1;i<=n;i++){
  const at=flight.elapsed+(next-flight.elapsed)*i/n;
  const sample=flight.tour?flight.tour.pose(at,reduce,flight.sweepScratch):tourPose(at,flight.roofY,flight.padY,reduce,flight);
  if(!(flight.tour?mover:airMover).open(sample.x,sample.y,sample.z,1.76)){setPause(true);showEntryNotice('Flight path blocked');return;}
 }
 const speed=dt>0?sweptDistance/dt:0;
 Object.assign(p,{x:v.x,y:v.y,z:v.z});flight.elapsed=next;flight.roll=v.roll;yaw=v.yaw;pitch=v.pitch;
 if(v.chapter!==flight.chapter){flight.chapter=v.chapter;tourChapter.textContent=(flight.tour?.chapters??tourChapters)[v.chapter][1];locationTitle((flight.tour?.locationNames??tourLocationNames)[v.chapter],v.chapter+1);}
 if(next-flight.hudAt>.10||Math.floor(next)!==Math.floor(flight.hudAt)){renderTourProgress(next,v.y,speed);flight.hudAt=next;}
 if(next===duration&&!finishTour()){setPause(true);showEntryNotice('Landing spot unavailable');}
}
function updateFlight(dt,f=Number(has('KeyW','ArrowUp'))-Number(has('KeyS','ArrowDown')),s=Number(has('KeyD','ArrowRight'))-Number(has('KeyA','ArrowLeft'))){
 freeStep(p,flight,{forward:f,strafe:s,yaw,dt,world:worldV7,terrain:campusProfile,fast:has("ShiftLeft","ShiftRight"),
  up:Number(has('Space','KeyE'))-Number(has('KeyQ')),
  open:airMover.open,land:flightGround});
 if(flight.phase==='landed'){flightButtons(false);flightHud.hidden=true;showWalkHelp();$('play-film').disabled=false;p.bodyHeight=1.76;flight.landedAt=time;}
 if(flight.phase==='air'&&time-lastFlightHint>=.085){lastFlightHint=time;const hint=flightInfo(p,flight,yaw,document.pointerLockElement===renderer.domElement);if(flightHud.textContent!==hint)flightHud.textContent=hint;}
}
function cycle(t,prepare=false,preloading=false){
 if(fitOnDraw){fitOnDraw=false;fitBuffer();}
 const frameElapsed=Math.max(0,t-last);const ms=Math.min(50,frameElapsed);const dt=ms/1000;last=t;time+=dt;
 if(localClock&&portalWeather){
  const hour=klHour();
  if(hour!==walkHour){
   setWalkLight(hour,lightPreset().weather,true);resetShadow();reflForceOnce=true;
  }
 }
 const weather=(flight?.mode==='tour'||portalWeather)&&!trailer?tourWeather.step(dt,reduce):null;
 const {wx,glow,tourAfterglow}=flightLighting(glowSwitch.checked,weather);
 // The exposure meter uses persistent 1x1 targets. Keep its history across
 // adaptive resolution changes to avoid a brightness jump during movement.
 if(!capturePending&&!qa&&!native&&!isSoftwareGl&&!paused&&!reel&&!trailer&&
    budget.sample(frameElapsed,smooth&&devicePixelRatio>1&&innerWidth*innerHeight<=720000))fitBuffer();
 if(trailer){showShot(trailerT);trailerT+=1/24;}
 const airborne=flight?.phase==='air';
 const wasRiding=!!busRide;if(wasRiding){campusBus.tick(time,paused?0:dt,null,camera,blend);currentBusRide();}
 const queueBefore=!airborne&&!wasRiding&&!paused&&!trailer?campusLife.queueWalkStart(p):null;
 const hideGateDirection=paused||trailer||airborne||flight?.mode==='tour'||!isAtGateApproach(p.x,p.z);
 if(gateDirection.hidden!==hideGateDirection)gateDirection.hidden=hideGateDirection;
 if(!paused&&!trailer&&!busRide&&!studentDialogue.isOpen()&&!friends?.modal&&!sandbox.chaos.motionLocked){
  const f=Number(has('KeyW','ArrowUp'))-Number(has('KeyS','ArrowDown'))-joystick.y, s=Number(has('KeyD','ArrowRight'))-Number(has('KeyA','ArrowLeft'))+joystick.x;
  if(airborne){if(flight.mode==='tour')updateTour(dt);else updateFlight(dt,f,s);}
  else if(autoWalk&&!f&&!s){
   // The follower advances collision-checked 120 Hz ticks. Budget extra
   // ticks for a slow draw without fast-forwarding after a suspended tab.
   const heading=autoWalk(p,Math.min(frameElapsed,350)/1000,yaw);
   if(heading===null)autoWalk=null;
   else yaw=heading;
  }
  else{
  autoWalk=null;
  const sprint=has('ShiftLeft','ShiftRight')||sandbox.state.player.sprint;
  const len=Math.max(1,Math.hypot(f,s)),sp=(crouch?1.38:(sprint?5:3.12))/len;
  const inX=(-Math.sin(yaw)*f+Math.cos(yaw)*s)*sp,inZ=(-Math.cos(yaw)*f-Math.sin(yaw)*s)*sp;
  const ease=reduce?1:1-Math.exp(-dt*(Math.abs(f)+Math.abs(s)>0?16:23));
  velX+=(inX-velX)*ease;velZ+=(inZ-velZ)*ease;
  walkingMover.move(p,velX*dt,velZ*dt,dt);
  }
 }
 campusLife.resolveQueueWalk(p,queueBefore);
 const walkDx=p.x-lastPos.x,walkDz=p.z-lastPos.z;const walked=airborne||wasRiding?0:Math.hypot(walkDx,walkDz);lastPos.x=p.x;lastPos.z=p.z;distance=walked>1?0:distance+walked;eyeStep+=walked;
 for(const arm of entranceArms){
  // Keep the escorted lane clear even when the player was caught far inside.
  arm.open=blend<.985&&p.y<3.2&&(sandbox.chaos.escortSide===arm.side||wantsGateBoomOpen(p.x,p.z,arm.open,arm.side));
  const angle=gateBoomAngle(arm.hinge.rotation.z,arm.open,dt,reduce);
  arm.hinge.rotation.z=angle;
  const boomShadowAngle=arm.shadow;
  if(Math.abs(angle-boomShadowAngle)>.35||gateBoomFinalShadow(angle,boomShadowAngle,arm.open)){
   arm.shadow=angle;sun.shadow.needsUpdate=true;
  }
 }
 const trainXY=world.trainSound(trainAudioXY);
 const overTourDeck=p.y>=arena.position.y+20.48&&Math.hypot(p.x,Math.max(0,Math.abs(p.z)-12.5))<29.92;
 const sports=airborne&&!overTourDeck?null:sportsAt(p);
 skyU.roofLight.value=wx?0:T.MathUtils.smoothstep(p.y,15,21)*(.92-.55*blend);
 if(!paused&&!trailer){
  soundSpace=sports?.sound??citcSound(p.supportId,seStudioSound(p.supportId,campusPositionSound(p.x,p.z,vyaw,blend,trainXY[0],trainXY[1])));
  sound.position(soundSpace,weather?.night??0,weather?.rain??0);
 }
 // Match the accelerated game speeds (3.12 / 5 units per second) to
 // roughly two walking or three running footfalls per second.
 const running=!crouch&&walked>dt*3.8;
 const stride=crouch?.91:running?1.63:autoWalk?1.05:1.48;
 if(walked>.001&&distance>=stride){distance%=stride;const puddle=!sports?.above&&blend>.6&&wet.some(({x,z,w,d})=>Math.abs(x-p.x)<w*.5&&Math.abs(z-p.z)<d*.5);sound.step(puddle?'puddle':soundSpace?.surface??(p.z>45?'asphalt':'tile'),running,crouch);}
 const k=1-Math.exp(-dt*18);
 // Catch up after a slow draw without advancing movement or scripted views.
 const lookK=manualLookTime?.sample({now:performance.now(),dt,
  allowed:!prepare&&!preloading&&!paused&&!reel&&!trailer&&!airborne&&!autoWalk&&!studentDialogue.isOpen()&&!busRide,
  yaw,pitch,viewYaw:vyaw,viewPitch:vpitch}).alpha??k;
 vyaw+=(yaw-vyaw)*lookK;vpitch+=(pitch-vpitch)*lookK;ey+=((crouch?1.12:eye)-ey)*k;
 footShown=reduce||airborne||busRide?p.y:Math.max(p.y-.09,Math.min(p.y+.09,footShown+(p.y-footShown)*(1-Math.exp(-dt*19))));
 coverParallax=stepParallax(coverParallax,coverParallaxTarget,dt,paused&&!trailer&&!reduce);
 if(paused&&!trailer&&!reduce){const px=(coverParallax.yaw*150).toFixed(2)+'px',py=(-coverParallax.pitch*150).toFixed(2)+'px';if(px!==lastPx){entryEl.style.setProperty('--px',px);lastPx=px;}if(py!==lastPy){entryEl.style.setProperty('--py',py);lastPy=py;}}
 const gait=embodied.gait,walking=!paused&&!trailer&&!airborne&&!busRide&&!reel;
 gait.step(dt,walking?walked:0,stride,running,crouch,reduce);
 camera.position.set(p.x,(trailer&&trailerPose?p.y+trailerPose.height:footShown+ey)+(walking?gait.bob:0),p.z);
 camera.rotation.set(vpitch+coverParallax.pitch,vyaw+coverParallax.yaw,trailer&&trailerPose?trailerPose.roll:airborne&&flight?.mode==='tour'?flight.roll??0:walking?gait.roll:0,'YXZ');
 sandbox.state.scene.crouched=crouch;
 sandbox.tick(dt,p,camera,walked/Math.max(.001,dt),sceneHour(),target?2126:2026,!prepare&&!preloading&&!entryRevealPending&&!entryRevealRequired);
 showFlightPin();sky.position.copy(camera.position);
 blend=trailer&&trailerBlend!==null?trailerBlend:mixAt(blend,target,isSoftwareGl?Math.max(dt,.25):dt,reduce);updateDebris(blend);updateRimba?.(dt,blend,reduce,p.x,p.z);
 fog.color.copy(colors.pFog).lerp(colors.aFog,blend);fog.density=.00345+.0079*blend;
 skyU.high.value.copy(colors.pHi).lerp(colors.aHi,blend);skyU.horizon.value.copy(colors.pHo).lerp(colors.aHo,blend);if(blend!==lastHorizonBlend){lastHorizonBlend=blend;updateHorizon(blend);}
 hemi.groundColor.copy(colors.pGround).lerp(colors.aGround,blend);hemi.intensity=.96-.14*blend;if(baked){if(blend!==lastBakedBlend){lastBakedBlend=blend;baked.update(blend);}}else probeFill.color.setRGB(...sampleBlend(irradiance,blend,p.x,p.z,probeRGB));sun.color.copy(colors.pSun).lerp(colors.aSun,blend);
 trialDusk=blend*(.72+.28*duskNearRoute(p.x,p.z));skyU.dusk.value=trialDusk;
 fog.color.lerp(trialHaze,trialDusk*.72);fog.density+=.0016*trialDusk;
 skyU.high.value.lerp(trialBlue,trialDusk*.92);skyU.horizon.value.lerp(trialHorizon,trialDusk*.84);
 hemi.color.copy(trialDayAmbient).lerp(trialAmbient,trialDusk*.7);
 hemi.groundColor.lerp(trialGround,trialDusk*.54);hemi.intensity-=.055*trialDusk;
 sun.intensity=2.6+(duskSun.intensity-2.6)*blend;sun.color.lerp(trialSun,blend);
 const libraryLight=terrainAvailable?libraryMorningWeight(p.x,p.z):0;
 const amber=libraryLight*(1-.72*blend);
 sun.color.lerp(libraryWarm,amber*.74);hemi.color.lerp(libraryCool,amber*.60);
 sun.intensity-=amber*.22;
 const roof=T.MathUtils.smoothstep(p.y,12,20);
 activeTourAfterglow=tourAfterglowWeight(weather);
 route.update(p,vyaw,time,paused||airborne||trailer);
 const duskSkyMix=wx?wx.dusk*(.46+.44*wx.cloud+.14*wx.mist)*(1-wx.night):0;
 skyU.evening.value=glow?1:Math.min(1,Math.max(tourAfterglow,duskSkyMix));skyU.clock.value=reduce?0:time;
 if(glow){
  fog.color.copy(afterglowFogBase).lerp(colors.aHi,blend*.46);fog.density=.0087+.005*blend;
  if(roof>0){fog.color.lerp(roofMist,roof*.62);fog.density*=1-.25*roof;}
  hemi.color.copy(afterglowHemi);hemi.groundColor.copy(afterglowGround);hemi.intensity=.83+.29*roof-.16*blend;
  sun.color.copy(afterglowSun);sun.intensity=3.3-1.1*blend;
 }
 skyU.tourCloudCover.value=wx?.cloud??0;skyU.tourNight.value=wx?.night??0;
 const tourSun=(wx?.dusk??0)+(wx?.night??0)*.75;
 const tourSunSettled=(tourSun===0||tourSun===1||tourSun===.75)&&tourSun!==previousTourSun;
 const afterglowSettled=(tourAfterglow===0||tourAfterglow===1)&&tourAfterglow!==previousTourAfterglow;
 if(tourSunSettled||afterglowSettled||
    time-lastShadowTime>.16&&(Math.abs(tourSun-previousTourSun)>.16||Math.abs(tourAfterglow-previousTourAfterglow)>.22)){
  resetShadow();previousTourSun=tourSun;previousTourAfterglow=tourAfterglow;
 }
 if(wx){
  const dayClear=Math.max(0,(1-wx.dusk-wx.night)*(1-wx.cloud*.7-wx.mist*.5));
  skyU.high.value.lerp(tourClearDaySky,dayClear*.65).lerp(tourCloud,wx.cloud*.68).lerp(tourRainSky,wx.rain*.55).lerp(tourDuskSky,wx.dusk*.88).lerp(tourNightSky,wx.night*.98);
  skyU.horizon.value.lerp(tourClearDayHorizon,dayClear*.65).lerp(tourCloudHorizon,wx.cloud*.65).lerp(tourRainHorizon,wx.rain*.48).lerp(tourDuskHorizon,wx.dusk*(.94-wx.cloud*.28)).lerp(tourNightHorizon,wx.night*.96);
  tourMistBlend.copy(tourMistColor).lerp(tourMistDusk,wx.dusk*.86).lerp(tourMistNight,wx.night*.92);
  fog.color.lerp(tourMistBlend,wx.mist*.68+wx.cloud*.10).lerp(nightFog,wx.night*.97);
  fog.density+=wx.mist*.0072+wx.rain*.0022+wx.dusk*.0024*(1-wx.night);
  skyU.dusk.value=Math.max(trialDusk,wx.dusk*(.92-wx.cloud*.26),wx.night*.64);
  sun.color.lerp(tourClearDaySun,dayClear*.55).lerp(tourDuskSun,wx.dusk*(1-wx.cloud*.45)).lerp(tourDuskCloudSun,wx.dusk*wx.cloud*.65);
  const duskBoost=1+wx.dusk*(.42-wx.cloud*.28-wx.rain*.25);
  const dayBoost=1+dayClear*.24;
  sun.intensity*=Math.max(.05,dayBoost*duskBoost*(1-wx.cloud*.40)*(1-wx.rain*.18)*(1-wx.night*.95));
  hemi.color.lerp(tourDuskFill,wx.dusk*.62*(1-wx.night)).lerp(tourNightAmbient,wx.night*.84);
  hemi.intensity*=1-wx.night*.41-wx.dusk*.10;
  sun.color.lerp(tourNightAmbient,wx.night);
  hemi.groundColor.lerp(nightFog,wx.night*.74);
 }
 if(tourAfterglow>0){
  // Reuse V11's warm key / cool fill, but preserve more of the real tree/road
  // midground depth from the raised tour camera than the walking haze profile.
  afterglowFog.copy(afterglowFogBase).lerp(colors.aHi,blend*.46).lerp(roofMist,roof*.62);
  fog.color.lerp(afterglowFog,tourAfterglow);
  fog.density=T.MathUtils.lerp(fog.density,(.0087+.005*blend)*(1-.25*roof),tourAfterglow);
  hemi.color.lerp(afterglowHemi,tourAfterglow);hemi.groundColor.lerp(afterglowGround,tourAfterglow);
  hemi.intensity=T.MathUtils.lerp(hemi.intensity,.83+.29*roof-.16*blend,tourAfterglow);
  sun.color.lerp(afterglowSun,tourAfterglow);
  sun.intensity=T.MathUtils.lerp(sun.intensity,3.3-1.1*blend,tourAfterglow);
  skyU.dusk.value=T.MathUtils.lerp(skyU.dusk.value,trialDusk,tourAfterglow);
  skyU.roofLight.value=roof*tourAfterglow*(.92-.55*blend);
 }
 if((glow||tourAfterglow>0)&&Math.abs(previousRoof-roof)>.045){previousRoof=roof;resetShadow();}
 const noon=portalWeather&&walkHour>=11&&walkHour<14&&tourWeather.target.period==='day';
 if(noon)sun.intensity*=1.12;
 const lamps=Math.max(wx?Math.max(wx.night,wx.dusk*.34):0,glow?.34:0);
 activeNightSignLevel=nightSignLevel({night:wx?.night,dusk:wx?.dusk,afterglow:glow,era:blend});
 if(activeNightSignLevel!==lastNightSignLevel){lastNightSignLevel=activeNightSignLevel;updateNightSigns(activeNightSignLevel);}
 const avenueNight=(wx?.night??0)*(1-blend)**2,avenueWet=wx?.wet??0;
 if(avenueNight!==lastAvenueNight||avenueWet!==lastAvenueWet){lastAvenueNight=avenueNight;lastAvenueWet=avenueWet;avenues.update(avenueNight,avenueWet);}
 const melatiNight=wx?.night??0;
 if(melatiNight!==lastMelatiNight||blend!==lastMelatiBlend){lastMelatiNight=melatiNight;lastMelatiBlend=blend;updateMelatiFixturePower(melatiNight,blend);}
 const gateLightsOn=lamps>.018&&blend<.998;
 const gateLampScale=gateLightsOn?lamps*(1-blend):0;
 tourGateLamp.intensity=3.4*gateLampScale;
 tourBoothLamp.intensity=3.1*gateLampScale;
 tourTriLamp.intensity=1.9*gateLampScale;
 tourRain(wx?.rain??0,time,p,!(sandbox.state.scene.walking&&sandbox.state.scene.machine==='rain')&&!reduce&&!trailer&&(portalWeather||p.supportId==='arena.sky-field'||p.z>24&&p.z<79&&p.x>-26&&p.x<-11));
 present.visible=blend<.998;after.visible=blend>.002;
 const eraVisChanged=present.visible!==lastPresentVis||after.visible!==lastAfterVis;
 if(eraVisChanged){lastPresentVis=present.visible;lastAfterVis=after.visible;}
 const fadingEra=Math.abs(blend-target)>.005;
 if(wasFadingEra&&!fadingEra)reflForceOnce=true;
 wasFadingEra=fadingEra;
 if(applyEraMaterials(blend)&&qa)phaseUpdates++;
 const wetOpacity=Math.max(glow?.53+.47*blend:blend,wx?.wet*.72||0)*.78;
 if(Math.abs(wetOpacity-lastWetOpacity)>.0005||(wetOpacity===0||wetOpacity===.78)&&wetOpacity!==lastWetOpacity){
  lastWetOpacity=wetOpacity;updateWetPatchOpacity(wetPatches,wetOpacity);
 }
 const onDeck=sports?.zone.id==='arena-sky';
 lightStand(glow||tourAfterglow>.16||lamps>.20,blend,onDeck,renderer.domElement.height);
 if(mirror){
  const inside=Math.abs(p.x)<9.5&&p.z<36&&p.z>-8;
  const atLibrary=libraryLight>.18&&!!libraryMirror;
  const water=atLibrary?libraryMirror:inside?bayuMirror:(gateMirror??streetMirror);
  if(water!==lastMirrorWater||inside!==lastMirrorInside||atLibrary!==lastMirrorAtLib){
   lastMirrorWater=water;lastMirrorInside=inside;lastMirrorAtLib=atLibrary;
   mirror.rotation.set(-Math.PI*.5,inside||atLibrary?0:gateAngle,0,'YXZ');
   if(water)mirror.position.set(water.x,water.y,water.z);
   mirror.scale.set(atLibrary?water.w/6.7:inside?1.14:1,atLibrary?water.d/2.92:inside?1:1.39,1);
  }
  mirror.visible=!sports?.above&&!!water&&(glow||blend>.04||(wx?.wet??0)>.04)&&(atLibrary||inside||Math.hypot(p.x-water.x,p.z-water.z)<32);
  let nextMirrorOpacity=Math.max(glow?.66+.34*blend:blend,(wx?.wet??0)*.78)*(atLibrary?.53:inside?.72:.91);
  if(mirror.visible){
   const nextRipple=reduce?0:time*1.18;
   if(mirror.material.uniforms.ripple.value!==nextRipple)mirror.material.uniforms.ripple.value=nextRipple;
  }
  const onOverflightDeck=onDeck&&overTourDeck;
  const tourReflect=onOverflightDeck?tourAfterglow*(1-T.MathUtils.smoothstep(Math.abs(p.z),20.4,24.4)):0;
  deckRain((glow&&onDeck)||tourReflect>.025,arena.position.y);
  if(mirror.material.uniforms.onDeck.value){
   lastMirrorWater=null;
  }else if(water===gateMirror&&entryWater)mirror.geometry=entryWater;
  if(tourReflect>.025&&!glow)nextMirrorOpacity=tourReflect;
  if(nextMirrorOpacity!==lastMirrorOpacity){lastMirrorOpacity=nextMirrorOpacity;mirror.material.uniforms.opacity.value=nextMirrorOpacity;}
 }
 dust.visible=blend>.006;
 if(dust.visible){
  const nextDustOpacity=blend*.245;
  if(nextDustOpacity!==lastDustOpacity){lastDustOpacity=nextDustOpacity;dust.material.opacity=nextDustOpacity;}
  const drift=reduce?0:time;
  if(drift!==lastDustTime||p.x!==lastDustX||p.y!==lastDustY||p.z!==lastDustZ){
   lastDustTime=drift;lastDustX=p.x;lastDustY=p.y;lastDustZ=p.z;
   for(let i=0;i<pPos.length;i+=3){
    const bx=pBase[i];
    pPos[i]=bx+p.x+Math.sin(drift*.11+bx)*.65;
    pPos[i+1]=p.y+.18+((pBase[i+1]+drift*.12)%9.5);
    pPos[i+2]=pBase[i+2]+p.z;
   }
   pd.attributes.position.needsUpdate=true;
  }
 }
 if(!entryNoticeDeferred()&&!paused&&!trailer&&!airborne&&frame%18===0&&campusZones.length)captions.sample(p,sports);
 if(friends?.active&&!prepare&&!preloading){
  const visible=!paused&&!airborne&&!trailer&&!busRide&&!reel;
  friends.frame(visible?{x:p.x,y:p.y,z:p.z,yaw:vyaw,moving:walked>.002,era:target?2126:2026}:null,dt);
 }
 const socialAllowed=canChat()&&!sandbox.chaos.locked;
 story.tick(p,socialAllowed,studentDialogue.isOpen());syncStory();
 const showStory=socialAllowed&&storySwitch.checked&&!studentDialogue.isOpen()&&
  (!portalWeather||metStudent||Math.hypot(p.x+32,p.z+81)<18);if(storyHud.hidden===showStory)storyHud.hidden=!showStory;
 const campusHour=sceneHour();
 if(!portal.active)glassTime(campusHour);
 const afterHours=sandbox.state.scene.walking&&sandbox.state.scene.machine==='night';
 campusLife.tick(time,dt,p,camera,afterHours?1:blend,{reduce,hour:campusHour,interactionAllowed:socialAllowed&&!afterHours,walking:walked>.002,playerSpeed:walked/Math.max(.001,dt),dx:walkDx,dz:walkDz});
 if(studentDialogue.isOpen()&&campusLife.talkingId&&campusLife.talkingId()===null)studentDialogue.close('range');
 embodied.update(dt,camera,ey,walkDx,walkDz,sandbox.state.scene.walking&&sandbox.chaos.phase!=='DRAG_OUT'&&!sandbox.state.scene.activity);
 studentDialogue.update(campusLife.socialTarget(),{allowed:socialAllowed&&!sandbox.state.player.focus});
 const reaction=campusLife.takeReaction();if(reaction&&!studentDialogue.isOpen()&&socialAllowed)studentDialogue.bump({id:reaction.id,role:reaction.role,model:reaction.model,location:reaction.location,storyId:reaction.storyId,storyAge:reaction.storyAge});

 passingCars(time,p,lifeSwitch.checked&&blend<.45,activeNightSignLevel,null,sandbox.state.scene.machine==='rush');
 if(!wasRiding)campusBus.tick(time,paused||prepare||preloading?0:dt,p,camera,blend);syncBusAction();campusCats.tick(time,dt,p,camera,blend);
 world.tick(time);arena.userData.updateLighting(blend,time,p);
 if((lastShadowX-p.x)**2+(lastShadowZ-p.z)**2>49||eraVisChanged||(!glow&&time-lastShadowTime>.16&&(Math.abs(blend-lastSunBlend)>.48||Math.abs(trialShadow-trialDusk)>.48||Math.abs(lastLibraryLight-libraryLight)>.08))||blend!==lastSunBlend&&(blend===0||blend===1)){
  lastSunBlend=blend;trialShadow=trialDusk;lastLibraryLight=libraryLight;lastShadowX=p.x;lastShadowZ=p.z;lastShadowTime=time;sun.target.position.set(p.x,p.y,p.z);
  const sx=-74-4*blend,sy=54-30*blend,sz=23-40*blend;
  sun.position.set(p.x+sx+(librarySun.x-sx)*libraryLight,p.y+sy+(librarySun.y-sy)*libraryLight-tourSun*38,p.z+sz+(librarySun.z-sz)*libraryLight);
  if(noon)sun.position.set(p.x-13,p.y+90,p.z+10);
  const duskBacklight=glow?1:Math.max(tourAfterglow,(wx?.dusk??0)*(1-(wx?.night??0)));
  if(duskBacklight>0){
   const wxShift=(wx?.cloud??0)*14-(wx?.mist??0)*10;
   tourDuskSunDir.set(p.x-50+86*roof+wxShift,p.y+27-7*roof,p.z-82);
   sun.position.lerp(glow||tourAfterglow>.5?afterglowDirection.set(p.x-45+86*roof,p.y+29-7*roof,p.z-83):tourDuskSunDir,duskBacklight);
  }
  skyU.sun.value.subVectors(sun.position,sun.target.position).normalize();sun.shadow.needsUpdate=true;
 }
 radiance.update(walkHour,wx,dt,airborne||!!trailer,prepare);
 const filmTier=qa||native||reel||trailer?0:Math.max(smooth?1:0,budget.tier);
 updateVisibility(p.x,p.z,fog.density);updateTerrain(p.x,p.z,fog.density);updateTrees(blend,time,reduce);cinematic.update(blend,glow,wx?.night??0,filmTier);
 if(prepare)return prepareWetPatchMaterials(wetPatches,()=>prepareStartupView(T,renderer,scene,camera,!!film,{
  walking:true,reflection:mirror,software:isSoftwareGl,student:studentReady?.model,textures:[avenues.texture,cinematic.grain,...(detailedSurfaces()?finishes.maps:[])],
  ahead:isSoftwareGl?null:updateVisibility.ahead(p.x,p.z,yaw,20)
 }));
 if(frame>45&&frameElapsed<=2500){frameSum+=frameElapsed;framePeak=Math.max(framePeak,frameElapsed);}
 renderer.info.reset();renderer.info.autoReset=false;
 // Snapshot before Three clears shadow.needsUpdate in its shadow pass.
 const movingView=walked>.002||Math.abs(yaw-vyaw)>.002||Math.abs(pitch-vpitch)>.002||drag!==null;
 // Only defer a refresh briefly after a real shadow draw. A requested
 // update must survive the cooldown, including the last frame of a turn.
 sun.shadow.needsUpdate=shouldRefreshShadow(time,sun.shadow.needsUpdate,
  !isSoftwareGl&&(filmTier>=2||budget.heavy)&&movingView&&!eraVisChanged&&!entryRevealRequired&&!reflForceOnce);
 reflState.defer=sun.shadow.needsUpdate;
 reflState.minInterval=budget.heavy?.14:budget.tier>=2?.12:budget.scale<.85?.11:0;
 reflState.moveInterval=movingView&&!isSoftwareGl?(budget.heavy?.14:budget.tier>=2?.11:.065):0;
 const filmGrade=computeFilmGrade({filterOn:glowSwitch.checked||wx?.night>0,glow,wx,tourAfterglow});
 const filmPower=budget.heavy?0.58:budget.tier>=3?0.78:1;
 sandbox.chaos.gallery.frame(dt,()=>renderInView(scene,camera,mirror,sun,()=>{
  if(entryRevealRequired&&!film)flushRigDraw(T,renderer,camera,()=>renderer.render(scene,camera));
  if(film)film.render(scene,{dt,blend,light:filmGrade.shafts>.01?skyU.sun.value:null,grade:filmGrade,fast:!!qa&&query.has('fast'),power:filmPower,tier:filmTier});else renderer.render(scene,camera);
 }));
 sandbox.chaos.gallery.capture();
 sandbox.chaos.capture();
 if(!trailer&&blend===target&&eraViewStable()){
  if(target!==lastMarkedEra||eraPoseChanged()){lastMarkedEra=target;preparedEraViews.mark(target,eraPoseKey());}
 }
 if(frame===0)worldEl.classList.remove('preparing');
 if(!preloading&&!entryRevealRequired)portal.reveal();
 frame++;
}
let qaFrozen=false,reel=null;
function startFilm(){
 if(entryRevealRequired||entryRevealPending||overviewPending||reel||flight?.phase==='air'||!paused||graphics.lost())return;
 const four=$('film-4k').checked;
 reel={p:{...p},yaw,pitch,target,blend,crouch,ey,ratio:renderer.getPixelRatio(),elapsed:0,t:null,nextStep:0};
 clearWalkInput();clearTimeout(zoneTimer);clearTimeout(captionTimer);clearTimeout(helpTimer);
 for(const id of ['world-caption','zone-caption','help'])$(id).classList.remove('show');
 $('entry').hidden=true;$('stop-film').hidden=false;document.body.classList.add('in-film');
 trailer=true;trailerPose=null;trailerBlend=null;trailerT=0;p.bodyHeight=1.76;crouch=false;
 const w=four?3840:Math.max(320,Math.min(1920,Math.round(Math.min(innerWidth,innerHeight*16/9)*reel.ratio/16)*16));
 renderer.setPixelRatio(1);renderer.setSize(w,w*9/16,false);
 camera.aspect=16/9;camera.fov=49;camera.updateProjectionMatrix();
 sound.start();sound.mute(mute);film?.reset();
}
function endFilm(){
 if(!reel)return;
 const old=reel;reel=null;trailer=false;trailerBlend=null;trailerPose=null;
 Object.assign(p,old.p);yaw=vyaw=old.yaw;pitch=vpitch=old.pitch;target=old.target;blend=old.blend;
 crouch=old.crouch;ey=old.ey;footShown=p.y;lastPos.x=p.x;lastPos.z=p.z;distance=0;
 $('stop-film').hidden=true;document.body.classList.remove('in-film');
 budget.reset();fitBuffer();
 camera.fov=lens();camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
 film?.reset();resetShadow();last=performance.now();setPause(true);
}
$('play-film').onclick=startFilm;
$('stop-film').onclick=endFilm;
$('roof-start').onclick=()=>{const pose=travel.jump('track-bend');if(pose)onArrive(pose);};
function startArenaFlight(action){
 const course=flightSelection(action);if(!course)return false;
 const {guided,legacy,includeCITC}=course;
 const landing=flightSpot(FLIGHT_LANDING,q=>flightGround(q.x,q.z,false)!==null)??FLIGHT_LANDING;
 const ground=flightGround(landing.x,landing.z,false);
 if(guided&&ground===null){showEntryNotice('Landing spot unavailable');return false;}
 const origin=flightSpot(guided&&!legacy?CAMPUS_TOUR_START:FLIGHT_ROOF,q=>mover.place({},{...q,bodyHeight:1.76}));
 if(!origin)return false;
 if(!teleport(origin.x,origin.z,origin.id,1.76))return false;
 const tour=guided&&!legacy?(origin===CAMPUS_TOUR_START&&landing===FLIGHT_LANDING
  ?createCampusTour(p.y,ground,{includeCITC})
  :createCampusTour(p.y,ground,{includeCITC,origin,landing})):null;
 if(!guided){
  p.y=Math.max(p.y+13,34.5);
  p.supportId='free-air';
 }
 const start=tour?tour.pose(0,reduce):tourPose(0,p.y,ground??0,reduce,{origin,landing});
 onArrive({yaw:guided?start.yaw:FLIGHT_HEADING,pitch:guided?start.pitch:-.23,captureLook:!guided,crouched:false,label:tour?'Gate 1 Main Entrance':'ARENA L6 / Skyfield'});
 flight=Object.assign(newFlight(p.y),{mode:guided?'tour':'manual',course:course.action,landing,origin,tour,poseScratch:{},sweepScratch:{},padY:ground??0,elapsed:0,hudAt:0,roll:0,chapter:0});
 lastFlightHint=-Infinity;$('play-film').disabled=true;$('help').hidden=true;
 if(guided){matchFlightLight();tourEnv.hidden=false;tourChapter.textContent=(tour?.chapters??tourChapters)[0][1];renderTourProgress(0,p.y,0);locationTitle((tour?.locationNames??tourLocationNames)[0],1);$('arena-tour-pause').textContent='Pause';$('arena-tour-pause').setAttribute('aria-pressed','false');syncTourSound();syncTourHud();}
 else {flightButtons(true);flight.touch=touch;flightHud.textContent=flightInfo(p,flight,yaw);flightHud.hidden=false;}
 return true;
}
for(const {action} of flightMenu)$(action).onclick=()=>startArenaFlight(action);
$('arena-tour-pause').onclick=()=>{
 if(flight?.mode!=='tour'||flight.phase!=='air')return;
 flight.hold=!flight.hold;$('arena-tour-pause').textContent=flight.hold?'Resume':'Pause';
 if(flight.hold)renderTourProgress(flight.elapsed,p.y,0);
 $('arena-tour-pause').setAttribute('aria-pressed',String(flight.hold));
};
$('arena-tour-restart').onclick=()=>{if(flight?.mode==='tour')startArenaFlight(flight.course);};
tourMute.onclick=()=>$('mute').click();
$('arena-tour-skip').onclick=()=>{if(!finishTour()){setPause(true);showEntryNotice('Landing spot unavailable');}};

document.addEventListener('visibilitychange',()=>{if(reel){reel.t=null;sound.mute(document.hidden||mute);}});

 let lastMenuRenderEnd=0,lastMenuRenderMs=0,lastGpuEnd=0,lastGpuMs=0,pendingSync=null,pendingStart=0,lastFencePaused=false;
 let capturePending=false;
 function pollGpuSync(now){
  if(!pendingSync)return true;
  const gl=renderer.getContext();
  const status=gl?.getSyncParameter?.(pendingSync,gl.SYNC_STATUS);
  if(status===gl.UNSIGNALED)return false;
  try{gl?.deleteSync?.(pendingSync);}catch{}
  pendingSync=null;
  const dur=now-pendingStart;
  lastGpuEnd=now;
  lastGpuMs=dur;
  if(isSoftwareGl&&!qa&&!lastFencePaused&&!native&&!reel&&!trailer&&!document.hidden&&budget.sampleGpu(dur)){fitOnDraw=true;forceFrame=true;}
  if(lastFencePaused){
   lastMenuRenderEnd=now;
   lastMenuRenderMs=dur;
  }
  return true;
 }
 function markGpuFence(start,wasPaused){
  if(!wasPaused&&!isSoftwareGl)return;
  const gl=renderer.getContext();
  if(typeof gl?.fenceSync!=='function')return;
  if(pendingSync){try{gl.deleteSync(pendingSync);}catch{}pendingSync=null;}
  pendingSync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
  pendingStart=start;
  lastFencePaused=wasPaused;
  gl.flush();
 }
 function renderTick(t){
  if(disposed||portal.active||overviewPending||entryWarmPending||entryRevealPending||eraController.pending||eraGraphicsBlocked||capturePending||corrections.active)return;
  if(reel){
    if(graphics.lost()||document.hidden)return;
    if(reel.t!==null)reel.elapsed+=Math.max(0,t-reel.t)*.001;
    reel.t=t;if(reel.elapsed>=20){endFilm();return;}
    trailerT=reel.elapsed;cycle(t);return;
  }
  if(trailer||graphics.lost()||qaFrozen)return;
  // The opaque atlas covers a paused scene. Keep the last image, and never
  // charge the time spent browsing the map to the first resumed frame.
  if(paused&&panel.open){last=t;return;}
  const now=performance.now();
  if(!pollGpuSync(now))return;
  if(paused&&overPauseControls&&!entryRevealRequired&&!forceFrame&&blend===target){last=t;return;}
  // Let the browser present the new panel before spending a frame on
  // its 3D background. Never skip the first frame or a camera transition.
  if(paintControls){
   paintControls=false;
   if(!entryRevealRequired&&now<controlsBusyUntil&&!flight&&!drag&&!keys.size&&!autoWalk&&!busRide&&
      !joystick.x&&!joystick.y&&!lookBusy(now)&&Math.abs(velX)<.01&&Math.abs(velZ)<.01&&blend===target)return;
  }
  const menuIdleWait=isSoftwareGl&&paused&&!forceFrame&&lastMenuRenderMs>450&&lastMenuRenderEnd&&(now-lastMenuRenderEnd)<Math.min(12000,lastMenuRenderMs*3);
  if(menuIdleWait)return;
  const walkActive=!paused&&(!!autoWalk||!!busRide||keys.size>0||joystick.x!==0||joystick.y!==0||drag!==null||lookBusy(now)||flight?.phase==='air'||Math.abs(velX)>.01||Math.abs(velZ)>.01||Math.abs(blend-target)>.05);
  if(isSoftwareGl&&!paused&&!forceFrame&&!walkActive&&lastGpuMs>450&&lastGpuEnd&&(now-lastGpuEnd)<Math.min(4000,lastGpuMs*1.5))return;
  const elapsed=paused?(lastMenuRenderEnd?now-lastMenuRenderEnd:Infinity):t-last;
  const renderMs=paused?lastMenuRenderMs:0;
  if(!wantsFrame({hidden:document.hidden,paused,elapsed,forced:forceFrame,renderMs}))return;
  const wasForced=forceFrame;
  forceFrame=false;
  const renderStart=now;
  cycle(t);
  const renderEnd=performance.now();
  if(entryRevealRequired){
   entryRevealPending=true;
   const gl=renderer.getContext(),epoch=graphicsEpoch;
   const stopped=()=>disposed||graphics.lost()||portal.active||renderer.getContext()!==gl||graphicsEpoch!==epoch;
   void retryStartupPreparation(async()=>({ready:await drainGpu(gl,{stopped,timeoutMs:STARTUP_FENCE_TIMEOUT_MS}),reason:'entry-render-fence'}),{stopped,onRetry:()=>loading.progress('Still preparing the first walking frame…')}).then(result=>{
    if(result.ready&&!disposed&&!graphics.lost()&&!portal.active&&graphicsEpoch===epoch){
     performance.mark('campus-walking-frame-submitted-and-warmup-drained');
     entryRevealRequired=false;portal.reveal();revealWalkUi();startIdleWarm();
    }else if(!disposed&&!graphics.lost()&&!portal.active&&result.reason!=='cancelled'){
     eraGraphicsBlocked=true;loading.fail('First walking frame did not complete. Reopen to retry.');
    }
   }).catch(error=>{console.warn('First walking frame:',error);if(!disposed&&!graphics.lost()){eraGraphicsBlocked=true;loading.fail('First walking frame did not complete. Reopen to retry.');}})
    .finally(()=>{entryRevealPending=false;last=performance.now();forceFrame=true;if(graphicsEpoch!==epoch&&!disposed&&!graphics.lost()&&!portal.active&&!entryWarmPending)warmWalkEntry();});
   return;
  }
  markGpuFence(renderStart,paused);
  if(!pendingSync){lastGpuEnd=renderEnd;lastGpuMs=renderEnd-renderStart;}
  if(paused){
   lastMenuRenderEnd=renderEnd;
   if(!pendingSync)lastMenuRenderMs=renderEnd-renderStart;
   if(!reduce&&lastMenuRenderMs<60&&!wasForced&&(Math.abs(blend-target)>0.002||Math.abs(coverParallax.yaw-coverParallaxTarget.yaw)>0.0005||Math.abs(coverParallax.pitch-coverParallaxTarget.pitch)>0.0005)){
    forceFrame=true;
   }
  }
 }
const panel=$('guide-dialog');
const hasZone=id=>campusZones.some(z=>z.id===id),hasPool=hasZone('club-pool');
const hasField=(id,spec=true)=>field.ids.includes(id)?spec:null;
const travel=createGuideTravel({mover,player:p,readView:()=>({yaw,pitch,crouched:crouch}),
 nodes:guideArrivals({v9:true,gateWayfinding:terrainAvailable,hostel:hasZone('student-hostel')?{id:'ground',x:246,z:-116.6,yaw:-.535,pitch:-.095}:null,pool:hasPool?{id:'ground',x:77.42,z:-81.77,yaw:.64,pitch:-.14}:null,poolParking:hasPool&&terrainAvailable?{id:'ground',x:46.8,z:-91,yaw:0,pitch:-.06}:null,heritage:hasZone('heritage-court')?{p:[77.42,-88.8],yaw:Math.PI,pitch:.054}:null,gate7:terrainAvailable?GATE7_VIEW:null,vtar:terrainAvailable?VTAR_VIEW:null,yumRimba:hasField('yum-south',YUM_RIMBA_VIEW),blockC:terrainAvailable?BLOCK_C_VIEW:null,dkWalk:terrainAvailable?DK_WALK_VIEW:null,blockB:terrainAvailable?BLOCK_B_VIEW:null,blockA:terrainAvailable?BLOCK_A_VIEW:null,ttss:terrainAvailable?TTSS_VIEW:null,streetStart:terrainAvailable?MALINJA_START:null,yumCrossing:!!hasField('yum-front-slope'),gate:gateEntranceSpawn,gateYaw:gateEntranceYaw,melati:MELATI_START,roof:roofStart,west:hasField('west-g-garden',{id:'west-g-garden',x:-184.62,z:18.7,yaw:0,pitch:-.055,label:'Red Bricks · garden stairs'}),citcSetback:terrainAvailable,citcExterior:!!hasField('citc-exterior'),citc:hasField('citc-east-gallery',{id:'citc-east-gallery',x:-109.74,z:122.09,yaw:Math.PI/2,pitch:-.19}),d108:hasField('d108-gallery',{id:'d108-gallery',x:-117.306,z:-35.59,yaw:-Math.PI/2,pitch:-.055}),dk2:hasField('dk2-front',{id:'dk2-front',x:-157.4806,z:-27.1846,yaw:Math.PI/2,pitch:.028}),dk6:hasField('dk6-front',{id:'dk6-front',x:-162.5256,z:-60.065,yaw:-1.323,pitch:-.078}),se108:hasField('east-se108-left',{id:'east-se108-left',x:331.77288,z:-37.26768,yaw:.843,pitch:-.087}),scTutorial:hasField('sc-tutorial-room',{id:'sc-tutorial-room',x:267.956,z:-49.259,yaw:-Math.PI/2,pitch:.14}),sports:{id:'ground',x:47.3,z:-115.6,yaw:-Math.PI/2,pitch:.098},malinja:{id:'taman-bunga-raya',p:[-86.922624,148.25083],yaw:-2.405593,pitch:.024}})});
function onArrive(pose){
 manualLookTime?.reset();releaseBusRide();
 autoWalk=null;route.show(false);clearFlight();yaw=vyaw=pose.yaw;pitch=vpitch=pose.pitch;crouch=pose.crouched;ey=crouch?1.12:eye;
 $('low').setAttribute('aria-pressed',String(crouch));
 footShown=p.y;lastPos.x=p.x;lastPos.z=p.z;distance=eyeStep=0;
 // A pre-rendered Gate 1 start already owns the exact shadow/reflection
 // cache for this pose. Teleports, changed weather and revisits still reset.
 if(!initialPrimed||preparedEntry!==entrySignature()){reflForceOnce=true;resetShadow();}
 film?.reset();last=performance.now();
 resumeWalking(pose);
}
await yieldStartup();
const guideRoads=createRoadIndex({recurve:common.userData.campusMalinjaRecurve===true});
await yieldStartup();
const guide=mountGuide({highRelief:terrainAvailable,roads:guideRoads,dialog:panel,travel,onArrive,zones:campusZones,landmarks,previews:mapPreviewUrls,referenceUrl:mapPreviewUrls['official-campus-map']??'',svg:$('guide-svg'),list:$('guide-stops'),reader:()=>[p.x,p.z,yaw,p.y,p.supportId],field,stops:guideLandmarks(landmarks.map(o=>o.name.startsWith('CITC')?{...o,p:citcInset(...o.p,terrainAvailable)}:o)),
 regionButtons:[...document.querySelectorAll('[data-guide-region]')],
 paths:[['west',MELATI_PATH],...(terrainAvailable?[['road',MALINJA_WALKS[0].points.slice(2)],['road',MALINJA_ROAD],['road',TUMBUHAN_LINK],['walk',[citcInset(...TTSS_WALK[0]),...TTSS_WALK]],['walk',[TTSS_WALK.at(-4),...BLOCK_A_PATH]],['walk',BLOCK_AB_LINK],['walk',BLOCK_B_TO_RIMBA],['walk',RIMBA_DK_PATH],['walk',RIMBA_EAST_PATH],['walk',YUM_TO_C_PATH],['walk',YUM_RIMBA_SIDE_PATH],...(hasPool?[['walk',POOL_PARKING_WALK]]:[]),['walk',[...MALINJA_WALK,[-92.6,134.24],[-92.6,120],citcInset(-99.8,120)]]]:[]),...guideRoads.lines.flatMap(line=>guideStrokes(line,terrainAvailable)),...(terrainAvailable?[...gateFrontageStrokes(),...yumEntryStrokes(),['malinja',MALINJA_YUM]]:[])],
 onResume:()=>{if(wasStarted)$('enter').click();},
 onClose:()=>{if(wasStarted){$('entry').hidden=false;$('enter').focus();}}});
const mapBadge=document.createElement('img');
mapBadge.alt='TAR UMT';mapBadge.src=busBadgeUrl;
panel.querySelector('.guide-kicker').replaceChildren(mapBadge);
let reliefAdded=false,reliefPromise=null;
function ensureGuideRelief(){
 if(!terrainAvailable||reliefAdded||disposed)return reliefPromise;
 if(reliefPromise)return reliefPromise;
 const bounds=[-320,-155,390,201];
 reliefPromise=(async()=>{
  await afterPaint();if(disposed)return;
  const paths=await buildInFrames(contourPathStages({sample:campusProfile,bounds,step:7,interval:2,project:projectPoint}),afterPaint);
  if(disposed)return;
  const shade=await buildInFrames(terrainShadeGridStages({sample:campusProfile,bounds,step:5}),afterPaint);
  if(disposed)return;
  if(!addReliefLayer($('guide-svg'),paths,shade,projectPoint))throw Error('Guide relief layer not mounted');
  reliefAdded=true;
 })().catch(error=>console.error('Campus map relief:',error)).finally(()=>{reliefPromise=null;});
 return reliefPromise;
}
if(terrainAvailable&&!qa&&!smooth){
 const schedule=window.requestIdleCallback||(fn=>setTimeout(fn,1200));
 overviewShown.then(()=>{if(!disposed)schedule(()=>ensureGuideRelief(),{timeout:6000});});
}
function openGuide(visitKey=null){
 if(busRide||entryRevealRequired||entryRevealPending||panel.open||paused&&!wasStarted)return;
 sound.mapCue();setPause(true);$('entry').hidden=true;guide.open(typeof visitKey==='string'?visitKey:null);
 ensureGuideRelief();
}
// Respond to a real touch even if the joystick just ended a drag.
// Desktop and keyboard still use the ordinary button click.
touchAction('campus-guide',openGuide);
$('campus-story-map').onclick=()=>openGuide(storyVisit(story.snapshot()));
const onlineRooms=!!document.querySelector('meta[name="campus-friends"][content="enabled"]');
const keyCap=key=>'<kbd aria-hidden="true">'+key+'</kbd>';
$('oa-walk-tools').innerHTML=overviewControl('guide','fold','Campus map · M','<span>Map</span>'+keyCap('M'))+
 overviewControl('route','path','Route arrow · N','<span>Route</span>'+keyCap('N'))+
 overviewControl('postcard','camera','Postcard camera · O')+
 overviewControl('actions','more','More walking options','<span>More</span>')+
 '<div id="walk-actions" hidden>'+
 overviewControl('hints','help','Show controls','<span>How to play</span>')+
 overviewControl('back','layers','3D overview · B','<span>3D overview</span>'+keyCap('B'))+
 overviewControl('walk-year','clock','Switch year · T','<span>Switch year</span>'+keyCap('T'))+
 overviewControl('schedule','bus','Shuttle timetable','<span>Shuttle timetable</span>')+
 (onlineRooms?overviewControl('join-room','friends','Multiplayer · K','<span>Multiplayer</span>'):'')+
 '<label class="walk-light"><span aria-hidden="true"></span><select id="oa-time" aria-label="Lighting" title="Lighting · L">'+
 '<option value="auto">Malaysia time · Auto</option><option value="day">Day</option>'+
 '<option value="dusk">Afterglow</option><option value="night">Night</option></select></label>'+
 overviewControl('shoot-walk','photo','Save to campus album','<span>Take photo</span>')+
 overviewControl('report','edit','Report issue · F','<span>Report issue</span>'+keyCap('F'))+'</div>';
syncRouteControl(false,false);
$('oa-route').onclick=toggleRoute;
closeWalkTools=controlPanel($('oa-actions'),$('walk-actions'));
$('oa-actions').addEventListener('click',controlsChanged);
$('oa-time').onchange=e=>{changeWalkLight(e.target.value);closeWalkTools();$('oa-actions').focus({preventScroll:true});};
updateWalkButton();
$('oa-guide').onclick=openGuide;
$('oa-back').onclick=()=>overviewFromWalk();
if(onlineRooms)$('oa-join-room').onclick=()=>friends?.open();
$('oa-hints').onclick=()=>{closeWalkTools();showedHelp=false;showWalkHelp(true);};
$('oa-walk-year').onclick=()=>{closeWalkTools();shift();};
if(__OWNER__){
 $('walk-actions').insertAdjacentHTML('beforeend',overviewControl('walk-studio','book','Owner Studio','<span>Owner Studio</span>'));
 $('oa-walk-studio').onclick=()=>overviewFromWalk(false,true);
}
$('oa-report').onclick=correctWalk;
walkTimetable($('oa-schedule'),()=>{closeWalkTools();clearWalkInput();});
function sceneHour(){
 return flight?.mode==='tour'?({day:14,dusk:18.75,night:21})[tourWeather.target.period]
  :portalWeather?walkHour:glowSwitch.checked?18.75:15;
}
const photoReady=()=>!disposed&&!paused&&!portal.active&&!graphics.lost()&&!overviewPending&&!entryWarmPending&&
 !eraController.pending&&!eraGraphicsBlocked&&!studentDialogue.isOpen()&&!document.querySelector('dialog[open]');
setupPostcard({
 button:$('oa-postcard'),canOpen:()=>!capturePending&&photoReady(),
 enter(){closeWalkTools();clearWalkInput();hadLock=false;document.exitPointerLock?.();},
 async capture(blur){
  capturePending=true;
  let changed=false;
  try{
   if(!await readyForCapture(photoReady))throw Error('View unavailable');
   const ratio=postcardScale(innerWidth,innerHeight,renderer.capabilities.maxTextureSize,touch);
   fitOnDraw=false;changed=true;
   fitCanvas(renderer,innerWidth,innerHeight,ratio);
   cycle(performance.now());
   return printCard(renderer.domElement,sceneHour(),blur,innerWidth);
  }finally{
   capturePending=false;forceFrame=true;
   if(changed){fitBuffer();cycle(performance.now());}
  }
 }
});
async function readyForCapture(allowed){
 // Paint the status immediately. Do not submit another GPU frame while the
 // previous one is outstanding on software/low-end systems.
 await afterPaint();
 const safe=()=>allowed()&&!entryRevealRequired&&!entryRevealPending;
 while(safe()&&!pollGpuSync(performance.now()))await afterPaint();
 return safe();
}
function isWalkWarmBusy(){
 return overPauseControls||panel.open||portal.active||overviewPending||entryRevealRequired||entryRevealPending||!!entryWarmPending||
  eraController.pending||eraGraphicsBlocked||performance.now()<controlsBusyUntil||
  !paused&&(!!busRide||keys.size>0||drag!==null||lookBusy()||joystick.x!==0||joystick.y!==0||
   Math.abs(velX)>.01||Math.abs(velZ)>.01||Math.abs(blend-target)>.01||flight?.phase==='air');
}
function startIdleWarm(){
 if(qa||disposed||graphics.lost()||reel||idleWarmTask||eraGraphicsBlocked)return;
 const epoch=++idleWarmEpoch;
 const task=warmCampusIdle(T,renderer,scene,camera,!!film,{
  software:isSoftwareGl,idleMs:isSoftwareGl?120:850,skipShadowPrecompile:!isSoftwareGl,batchSize:isSoftwareGl?4:2,
  priorityRoots:[after,updateTrees.groups[1],debrisLayer,dust],
  isStopped:()=>disposed||graphics.lost()||epoch!==idleWarmEpoch,
  isBusy:isWalkWarmBusy
 }).catch(()=>{});
 idleWarmTask=task;
 task.finally(()=>{if(idleWarmTask===task)idleWarmTask=null;});
}
// Also ensure Overview trickle-warm yields immediately while orbiting/zooming.
function startOverviewTrickleWarm(){
 if(qa||disposed||graphics.lost()||reel||idleWarmTask||eraGraphicsBlocked||!portal.active||isSoftwareGl)return;
 // Never contend with a dive, a map gesture or another WebGL context.
 for(const [index,sky] of ['lunch','rain','night'].entries()){
  setTimeout(()=>{
   if(!disposed&&portal.active&&portal.cameraIdle&&!overviewPending&&!entryWarmPending&&
      !graphics.lost()&&performance.now()>=overviewInteractingUntil)radiance.bake(sky);
  },350+index*425);
 }
 const epoch=++idleWarmEpoch;
 const task=warmCampusIdle(T,renderer,scene,camera,!!film,{
  software:false,idleMs:600,skipShadowPrecompile:true,batchSize:1,
  priorityRoots:[present,common,after,updateTrees.groups[1],debrisLayer,dust],
  isStopped:()=>disposed||graphics.lost()||epoch!==idleWarmEpoch||!portal.active,
  isBusy:()=>overviewPending||!!entryWarmPending||eraController.pending||eraGraphicsBlocked||!portal.active||!portal.cameraIdle||performance.now()<overviewInteractingUntil
 }).catch(()=>{});
 idleWarmTask=task;
 task.finally(()=>{if(idleWarmTask===task)idleWarmTask=null;});
}
async function stopIdleWarm(){
 const task=idleWarmTask;
 if(!task)return !disposed&&!graphics.lost();
 ++idleWarmEpoch;await task;
 if(disposed||graphics.lost())return false;
 // A cancellation may follow a completed compile slice. Fence its actual
 // submitted commands before an exclusive warm-up owns the renderer.
 if(await drainGpu(renderer.getContext()))return true;
 if(!disposed&&!graphics.lost()&&await drainGpu(renderer.getContext()))return true;
 if(!disposed&&!graphics.lost()){
  eraGraphicsBlocked=true;loading.fail('Graphics preparation timed out. Reload to retry.');
 }
 return false;
}
async function prepareCurrentEra(to,stopped){
 let result;
 try{
  result=await prepareWetPatchMaterials(wetPatches,()=>prepareEraView(T,renderer,scene,camera,!!film,{
   present,after,presentRoots:[updateTrees.groups[0]],afterRoots:[updateTrees.groups[1],debrisLayer,dust],
   to,reflection:mirror,software:isSoftwareGl,textures:[avenues.texture,cinematic.grain],isStopped:stopped
  }));
 }catch(error){
  console.warn('Era graphics preparation:',error);
  result={ready:false,drained:false,reason:'preparation-exception'};
 }
 // Never hand an undrained GL queue back to the live animation loop.
 // The helper already attempts cancellation-independent cleanup.
 if(!result.drained&&!disposed&&!graphics.lost()){
  loading.progress('Finishing graphics…');
  result.drained=await drainGpu(renderer.getContext());
  if(!result.drained&&!graphics.lost()){
   eraGraphicsBlocked=true;
   loading.fail('Graphics preparation timed out. Reload to retry.');
  }
 }
 if(result.ready&&!stopped())preparedEraViews.mark(to,eraPoseKey());
 return result;
}
const eraController=eraTransition({
 read:()=>target,
 canCommit:()=>!disposed&&!graphics.lost()&&!eraGraphicsBlocked&&!portal.active&&!overviewPending&&!entryRevealRequired&&!entryRevealPending&&!entryWarmPending&&!capturePending&&!reel&&!trailer,
 begin(to,cancel){
  clearWalkInput();performance.mark('campus-era-request-'+to);
  loading.begin('world',to?'Preparing 2126 graphics…':'Preparing 2026 graphics…',{delay:120,onCancel:cancel});
 },
 async prepare(to,stopped){
  await afterPaint();
  if(!await stopIdleWarm())return {ready:false,drained:false,reason:'idle-renderer-unavailable'};
  while(!stopped()&&!pollGpuSync(performance.now()))await afterPaint();
  if(stopped())return {ready:false,drained:true,reason:'cancelled-before-work'};
  loading.progress(null,'world',1/3);
  return prepareCurrentEra(to,stopped);
 },
 commit(to,result){
  if(!result?.ready)console.warn('Era preparation incomplete; using normal transition:',result?.reason);
  performance.mark('campus-era-preparation-complete-'+to);
  loading.progress(null,'world',2/3);
  applyEraChoice(to);
 },
 cancelling(){loading.progress('Returning to the current campus…');},
 onError(error){console.warn('Era preparation failed:',error);},
 finish({committed}){
  if(!committed&&!eraGraphicsBlocked)loading.cancel();
  last=performance.now();forceFrame=true;startIdleWarm();
 }
});
$('oa-shoot-walk').onclick=async()=>{
 const button=$('oa-shoot-walk');
 if(button.disabled||paused||disposed||overviewPending||entryRevealRequired||entryRevealPending||entryWarmPending||eraController.pending||eraGraphicsBlocked||capturePending)return;
 button.disabled=true;button.setAttribute('aria-busy','true');capturePending=true;
 captions.arrive(p,'Taking photo…');
 try{
  if(!await readyForCapture(()=>!disposed&&!paused&&!portal.active&&!graphics.lost()))return;
  cycle(performance.now());
  // takePhoto copies the live frame synchronously, then encodes asynchronously.
  const saving=takePhoto(renderer.domElement);
  capturePending=false;
  const saved=await saving;
  captions.arrive(p,saved?'Saved to campus album':'Photo downloaded');
 }catch(error){captions.arrive(p,'Photo failed. Please try again.');}
 finally{capturePending=false;button.disabled=false;button.removeAttribute('aria-busy');forceFrame=true;}
};
const mapActions=document.createElement('nav');
mapActions.id='oa-paused';mapActions.lang='en';
mapActions.setAttribute('aria-label','Campus navigation');
bindPauseControls(mapActions);
const pauseBadge=document.createElement('img');
pauseBadge.className='pause-badge';pauseBadge.alt='TAR UMT';pauseBadge.src=busBadgeUrl;
entryEl.prepend(pauseBadge);
mapActions.innerHTML=overviewControl('paused-map','fold','Campus map · M','Map'+keyCap('M'))+
 overviewControl('overview','layers','3D overview · B','3D overview'+keyCap('B'))+
 overviewControl('issue','edit','Report issue · F','Report issue');
const pausedMap=mapActions.querySelector('#oa-paused-map');
pausedMap.hidden=!wasStarted||!!busRide;
pausedMap.onclick=openGuide;
document.body.append(mapActions);
$('oa-overview').onclick=()=>overviewFromWalk();
$('oa-issue').onclick=correctWalk;
$('oa-issue').hidden=!wasStarted;
async function overviewFromWalk(all=false,openStudio=false){
 if(busRide)return;
 if(disposed||overviewPending||portal.active||entryRevealRequired||entryRevealPending||eraController.pending||eraGraphicsBlocked||capturePending||corrections.active)return;
 overviewPending=true;
 if(!paused)setPause(true);
 try{
  // A keyboard shortcut can arrive before the delayed entry modal appears.
  // The shared renderer must not draw the overview until warm-up has returned.
  if(entryWarmPending)await entryWarmPending;
  const allowed=()=>!disposed&&!graphics.lost()&&!eraGraphicsBlocked&&!entryWarmPending&&!entryRevealRequired&&!entryRevealPending;
  if(!allowed()||portal.active||!await stopIdleWarm()||!allowed()||portal.active)return;
  await portal.show(wasStarted?{x:p.x,y:p.y,z:p.z,yaw,h:p.y-campusProfile(p.x,p.z)}:null,all===true,false,()=>readyForCapture(allowed));
  if(__OWNER__&&openStudio&&portal.active)portal.openStudio();
 }catch(error){console.warn('Campus overview failed',error);showEntryNotice('Campus overview could not open. Please try again.');}
 finally{overviewPending=false;}
}
async function correctWalk(){
 if(busRide)return;
 if(disposed||overviewPending||entryRevealRequired||entryRevealPending||entryWarmPending||eraController.pending||eraGraphicsBlocked||capturePending||corrections.active||graphics.lost())return;
 const resume=!paused;
 capturePending=true;
 // A normal WebGL frame may already be discarded when a click arrives.
 // Freeze movement, paint the real status, and then capture the live scene.
 if(resume)setPause(true);
 showEntryNotice('Preparing screenshot…');
 try{
  if(!await readyForCapture(()=>!disposed&&paused&&!portal.active&&!graphics.lost()))return;
  cycle(performance.now());
  corrections.open({
   source:renderer.domElement,view:{mode:'walk',x:p.x,y:p.y,z:p.z,yaw,pitch,era:target?2126:2026,support:p.supportId},
   onClose:()=>{if(resume)resumeWalking();}
  });
 }finally{
  capturePending=false;showEntryNotice('');forceFrame=true;
 }
}

function teleport(x,z,id='ground',bodyHeight){
 if(!mover.place(p,{x,z,id,bodyHeight}))return false;
 manualLookTime?.reset();releaseBusRide();
 if(studentDialogue.isOpen())studentDialogue.close('teleport');
 autoWalk=null;route.show(false);clearFlight();
 if(bodyHeight!==undefined)p.bodyHeight=bodyHeight;
 footShown=p.y;lastPos.x=x;lastPos.z=z;distance=0;
 velX=velZ=0;reflForceOnce=true;resetShadow();film?.reset();return true;
}
function showShot(t){
 const pos=framePose(t);
 const deck=pos.cut===1?field.at(pos.x,pos.z).find(q=>q.id.startsWith('arena.rim.')||q.id==='arena.sky-field'):null;
 const id=deck?.id??'ground';
 const cut=pos.cut!==trailerPose?.cut;
 if(pos.cut===1&&!deck||!(cut?teleport(pos.x,pos.z,id):mover.place(p,{x:pos.x,z:pos.z,id})))throw new Error('Cinematic camera collided at '+t.toFixed(3));
 footShown=p.y;
 if(reel){
   const surface=sportsAt(p)?.sound??campusPositionSound(p.x,p.z,pos.yaw,pos.phase,0,0);
   sound.position(surface);
   if(t>=reel.nextStep){sound.step(surface.surface);reel.nextStep=t+.46;}
 }
 yaw=vyaw=pos.yaw;pitch=vpitch=pos.pitch;target=pos.phase>.5?1:0;trailerBlend=pos.phase;trailerPose=pos;
}

if(__QA__&&qa){
 const [{auditRoadFeet,renderedContactProof},{auditDtarGrid}]=await Promise.all([
  import('../scripts/qa/road-foot-contact.mjs'),
  import('../scripts/qa/dtar-grid.mjs')
 ]);
 window.__audit={mover,T,common,present,after,scene,renderer};
 window.__campus={
  arrivals:()=>travel.nodes.map(n=>({...n,ready:travel.ready(n.key)})),
  supportsAt:(x,z)=>field.at(x,z),
  roadContactProof:rows=>renderedContactProof(T,scene,rows),
  roadFootAudit:()=>auditRoadFeet(scene,campusProfile,field,mover),
  dtarGrid:()=>auditDtarGrid(scene,mover),
  gradeSeamInputs:()=>({supports:walkSupports.map(s=>({...s})),cuts:terrainCuts.map(c=>({...c})),colliders:colliders.map(b=>({...b}))}),
  tick:(dt=.04)=>{if(query.has('stills')&&!trailer)cycle(last+1000*dt);},
  state:()=>({flight:flight?.phase??null,flightMode:flight?.mode??null,tourSeconds:flight?.elapsed??null,tourKind:flight?.mode==='tour'?(flight.course==='extended-flight'?'campus-extended':flight.tour?'campus':'arena'):null,tourDuration:flight?.mode==='tour'?(flight.tour?.duration??TOUR_DURATION):null,renderYaw:vyaw,renderPitch:vpitch,tourAfterglow:activeTourAfterglow,nightSignLevel:activeNightSignLevel,trackReflection:mirror?.visible&&mirror.material.uniforms.onDeck.value===true,tourWeather:{...tourWeather.target},weatherMix:{...tourWeather.mix},campusLife:campusLife.stats(),campusBus:campusBus.stats(),campusCats:campusCats.stats(),studentDialogue:{open:studentDialogue.isOpen(),current:studentDialogue.current()},campusStory:{...story.snapshot(),score:story.score()},phaseUpdates,phaseMaterials:presentMats.size+afterMats.size,campusZones,gradeStats,gateBlenderMounted:!!scene.getObjectByName('Gate 1 / Blender model'),gateBoomAngle:arenaEntranceArm?.hinge.rotation.z??null,gateBoomOpen:arenaEntranceArm?.open??false,gateBoomArms:entranceArms.map(a=>({side:a.side,angle:a.hinge.rotation.z,open:a.open})),soundSpace,renderCells,film:!!film,x:p.x,y:p.y,z:p.z,supportId:p.supportId,yaw,pitch,crouched:crouch,height:p.bodyHeight,eyeY:camera.position.y,timeline:target?'after':'present',target,blend,started:wasStarted,paused,busRiding:!!busRide,busSeat:busRide?.seat??null,busExitRequested:!!busRide?.exitRequested,colliders,frame,meanMs:frameSum/Math.max(1,frame-46),framePeak,landmarks,drawCalls:renderer.info.render.calls,triangles:renderer.info.render.triangles}),
  busStep:(frames=1)=>{if(query.has('stills')&&!paused){for(let i=0;i<Math.min(240,frames);i++){campusBus.tick(time,.04,busRide?null:p,camera,blend);if(busRide)currentBusRide();}syncBusAction();}},
  flightStep:(frames=1)=>{if(query.has('stills')&&!paused&&flight?.phase==='air'){for(let i=0;i<Math.min(180,frames)&&flight.phase==='air';i++)flight.mode==='tour'?updateTour(.04):updateFlight(.04);}},
  teleport,view:(y,k)=>{yaw=vyaw=y;pitch=vpitch=k;},move:(x,z)=>walkingMover.move(p,x,z),switchTimeline:shift,
  step:(ms=1000/60)=>{if(query.has("stills")&&Number.isFinite(ms)&&ms>0&&ms<=55){trailer=false;cycle(last+ms);}},
  freeze:(on=true)=>{qaFrozen=!!on;last=performance.now();},
  capture:t=>{if(!trailer){trailer=true;setPause(false);$('mute').hidden=true;$('campus-guide').hidden=true;$('touch').hidden=true;$('pause').hidden=true;clearTimeout(captionTimer);clearTimeout(helpTimer);$('help').classList.remove('show');$('world-caption').classList.remove('show');}trailerT=t;cycle(last+1000/24);},
  still:(x,z,ang,tilt,era,w,h,id='ground')=>{if(!trailer)window.__campus.capture(0);trailer=false;if(!teleport(x,z,id))throw Error('QA pose blocked or unknown floor: '+id);yaw=vyaw=ang;pitch=vpitch=tilt;blend=target=era;reflForceOnce=true;resetShadow();if(w&&h)window.__campus.resized(w,h);cycle(last+1000/60);trailer=true;},
  lens:(f)=>{camera.fov=f;camera.updateProjectionMatrix();film?.reset();},
  resized:(w,h)=>{camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setPixelRatio(1);renderer.setSize(w,h,false);}
 };
}

// Only allow entry once geometry, collision, controls and map are available.
lockEntry(false);syncCoverUi();
portal.progress('Preparing graphics…',12/14);
if(query.get('autostart')==='1')resumeWalking();

// Attach after map and input are ready; Three.js handles the GPU objects first.
const graphics=bindGraphicsRecovery(renderer.domElement,{
 initiallyLost:renderer.getContext().isContextLost(),
 pause(){
  if(disposed)return;
  graphicsEpoch++;eraController.cancel();
  discardLostShadowTargets(sun.shadow);
  // A WebGLSync from the lost context cannot certify a restored frame.
  pendingSync=null;pendingStart=0;lastFencePaused=false;
  lastMenuRenderEnd=lastMenuRenderMs=lastGpuEnd=lastGpuMs=0;
  if(reel)endFilm();
  if(panel.open)panel.close();
  setPause(true);
  velX=velZ=0;
  msg('Graphics paused. Waiting for WebGL to recover.');
 },
 restored(){
  if(disposed)return;
  radiance.clear();
  clearStartupWarmup(renderer);preparedEraViews.clear();eraGraphicsBlocked=false;lastMarkedEra=-1;lastMarkedSnapshot=null;
  initialPrimed=false;preparedEntry=null;walkingPrepared=false;filmPrepared=false;entryRevealRequired=!qa;
  if(loading.failed){eraGraphicsBlocked=true;return;}
  lockEntry(false);film?.reset();sun.shadow.needsUpdate=true;resetShadow();
  forceFrame=true;last=performance.now();
  showEntryNotice('');
  if(wasStarted)$('enter').focus({preventScroll:true});
  if(!portal.active&&!qa&&!entryWarmPending&&!entryRevealPending)warmWalkEntry();
 }
});

// Keep gameplay uncluttered and weak devices on the existing sky. The
// optional desktop control lives only in the cover / pause panel.
const skyMode=$('sky-mode'), skyQuality={lite,reduce,film:!!film};
if(terrainAvailable&&canInstallCumulus(T,sky.material,skyQuality)){
 skyMode.hidden=false;
 const chooseDetailed=on=>{
  if(graphics.lost())return;
  if(on)installCumulus(T,sky.material,{...skyQuality,enabled:true});
  else removeCumulus(sky.material);
  skyU.detailed.value=Number(hasCumulus(sky.material));
  skyMode.setAttribute('aria-pressed',String(hasCumulus(sky.material)));
  film?.reset();forceFrame=true;
 };
 skyMode.onclick=()=>chooseDetailed(!hasCumulus(sky.material));
 if(query.get('sky')==='cumulus')chooseDetailed(true);
}
function teardownScene(){
 if(disposed)return;
 disposed=true;
 friends?.dispose();
 renderer.setAnimationLoop(null);
 if(pendingSync){try{renderer.getContext()?.deleteSync?.(pendingSync);}catch{}pendingSync=null;}
 sound.dispose();
 studentDialogue.dispose();campusLife.dispose();campusBus.dispose();campusCats.dispose();
 disconnectMachine();sandbox.dispose();
 kit.dispose();embodied.dispose();
 film?.dispose();
 finishes.dispose();radiance.dispose();
 avenues.dispose();
 cinematic?.dispose();
 baked?.dispose?.();
 entryWater?.dispose();
 mirror?.dispose?.();
 clearStartupWarmup(renderer);
 renderer.dispose();
}
addEventListener('pagehide',teardownScene);
addEventListener('beforeunload',teardownScene);
// The transition owns the shared renderer until preparation is finished. The
// loading dialog and CSS curtain can keep painting while shaders link. Subsequent
// warm visits reuse the same material/program/texture caches.
const entrySignature=()=>JSON.stringify([p.x,p.y,p.z,p.supportId,p.bodyHeight,crouch,yaw,pitch,target,walkHour,portalWeather,tourWeather.target.weather,tourWeather.target.period,glowSwitch.checked,skyU.detailed?.value??0,innerWidth,innerHeight]);

function startupOptions(){return {lost:()=>graphics.lost()||renderer.getContext().isContextLost(),
 waitForRestore:()=>waitForStartupContext(renderer.domElement,()=>graphics.lost()||renderer.getContext().isContextLost()),
 stopped:()=>disposed,onRetry:()=>loading.progress('Still preparing campus graphics. Retrying…')};}
function warmWalkEntry(preloading=false){
 const allowed=()=>!disposed&&!graphics.lost()&&(!portal.active||preloading)&&!reel;
 if(qa)return Promise.resolve({ready:true,reason:'qa-bypass'});
 if(!allowed())return Promise.resolve({ready:false,reason:'cancelled'});
 if(!preloading&&walkingPrepared&&preparedEntry===entrySignature())return Promise.resolve({ready:true,reason:'cached'});
 if(entryWarmPending)return entryWarmPending;
 const attempt=async()=>{
  await afterPaint();
  if(eraGraphicsBlocked||!allowed()||!await stopIdleWarm()||!allowed()||eraGraphicsBlocked)return {ready:false,reason:'cancelled'};
  ensureFilmPrepared();
  let signature=entrySignature();
  try{
   let result=await cycle(last,true,preloading);
   if(result?.ready&&allowed()&&signature!==entrySignature()){
    signature=entrySignature();result=await cycle(last,true,preloading);
   }
   if(result?.ready&&allowed()&&signature===entrySignature()){
    walkingPrepared=true;preparedEntry=signature;performance.mark('campus-walking-shaders-ready');
    if(!preloading)loading.progress('Opening the walking view…','world',13/14);
    return result;
   }
   return {ready:false,reason:result?.ready?'pose-changed':result?.reason??'unconfirmed'};
  }catch(error){console.warn('Shader warm-up:',error);return {ready:false,reason:'preparation-exception'};}
 };
 entryWarmPending=(async()=>{
  walkingPrepared=false;preparedEntry=null;
  const result=preloading?await attempt():await retryStartupPreparation(attempt,{...startupOptions(),stopped:()=>disposed||portal.active||!!reel});
  if(!result.ready&&!preloading&&!disposed&&!graphics.lost()&&!portal.active&&!reel){
   eraGraphicsBlocked=true;loading.fail('Walking graphics did not prepare. Reopen to retry.');
  }
  return result;
 })().finally(()=>{entryWarmPending=null;last=performance.now();forceFrame=true;if(!preloading&&walkingPrepared&&!entryRevealRequired)startIdleWarm();});
 return entryWarmPending;
}
function enterWalk(action,applyLight){
 const walk=typeof action==='object'?action:null;
 const pose=travel.jump(walk?walk.start:action);
 if(!pose)return false;
 selectCoverEra(0);blend=0;applyLight?.();
 if(walk){
  const [x,z]=walk.points[1];
  onArrive({...pose,yaw:Math.atan2(p.x-x,p.z-z),pitch:-.06,captureLook:false});
  route.guide(walkMap(walk));
  if(walk.auto)autoWalk=follow(walk,walkingMover);
 }else if(action==='gate-1'&&friends?.slot!=null){
  onArrive({...pose,yaw:meetAtGate(mover,p,friends.slot),pitch:-.07,captureLook:false});
 }else onArrive({...pose,captureLook:false});
 return true;
}
function partyPath(stage){
 const stop=partyStops[stage];
 return planWalk(partyStops[stage-1].key,stop.key,stop.name);
}
walkInitialized=true;
portal.ready({
 arrivals:travel.nodes,
 prepareGround:()=>warmWalkEntry(true).then(result=>{
  if(result.ready&&portal.cameraIdle)startOverviewTrickleWarm();
  return result;
 }),
 // Expose only local gameplay state; the map's optional story guide is read-only.
 storyStatus:()=>({story:story.snapshot(),living:lifeSwitch.checked,era:target}),
 enter(action,environment){
  walkRequested=true;
  const applyLight=()=>setWalkLight(environment.hour,environment.weather,environment.sync);
  if(graphics.lost()||disposed)return false;
  if(action==='classic'){portalWeather=false;sandbox.state.scene.machine=null;glowSwitch.checked=query.get('look')!=='original';updateWalkButton();setPause(true);return true;}
  if(action==='resume'){applyLight();resumeWalking({captureLook:false});return true;}
  if(flightSelection(action)){
   const started=startArenaFlight(action);if(started)applyLight();return started;
  }
  return enterWalk(action,applyLight);
 },
 fit(){
  camera.aspect=innerWidth/innerHeight;camera.fov=lens();camera.updateProjectionMatrix();
  budget.reset();fitOnDraw=true;film?.reset();
  if(!initialPrimed||preparedEntry!==entrySignature()){resetShadow();reflForceOnce=true;}
  initialPrimed=false;last=performance.now();forceFrame=true;entryRevealRequired=!qa;
  if(!qa)warmWalkEntry();
 }
});
performance.mark('campus-walking-geometry-ready');
// Share the decoded student asset with the walking actors.
if(!qa&&!disposed){
 overviewShown.then(()=>{
  if(!disposed){
   campusLife.prepareModel().then(()=>{performance.mark('campus-actors-ready');forceFrame=true;}).catch(()=>{});
   if(portal.active&&!isSoftwareGl)portal.prepareGround();
  }
 });
}

if(!qa){
 if(!portal.active&&!eraGraphicsBlocked)await warmWalkEntry();
 if(!disposed&&!graphics.lost()&&!reel&&!eraGraphicsBlocked){
  if(!portal.active&&!entryRevealRequired)startIdleWarm();
  last=performance.now();
 }
}
if(!disposed&&(!qa||!query.has('stills')))renderer.setAnimationLoop(renderTick);
else if(qa&&!portal.active)loading.rendered('world');

}
