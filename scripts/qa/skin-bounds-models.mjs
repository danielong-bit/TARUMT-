// Local Vite-only QA fixture for the original three supplied GLBs. Actual
// GLTFLoader, original texture decode, skeleton/clip and Three WebGL; no
// synthetic actor geometry. Full packed-campus tests remain separate.
import * as T from 'three';
import {prepareStudentModel} from '../../src/life-student-model.mjs';
import {prepareStudentSkinBounds,makeStudentSkinBoundsUpdater} from '../../src/student-skin-bounds.mjs';
import {makeActivityRig,activityBeat} from '../../src/life-student-activities.mjs';
import {makeStandRig,makeSocialRig} from '../../src/life-student-social.mjs';
import yuriUrl from '../../src/assets/student-yuri.glb?url';
const status=document.getElementById('status'),canvas=document.getElementById('view');
const report={models:[],errors:[]};window.__skinRigResult={done:false,report};
const renderer=new T.WebGLRenderer({canvas,antialias:false,preserveDrawingBuffer:true});renderer.setSize(320,240,false);renderer.setClearColor(0x536d8e);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(44,320/240,.03,100);
scene.add(new T.HemisphereLight(0xf0f7ff,0x776355,2.2));const sun=new T.DirectionalLight(0xffffff,2.1);sun.position.set(2,4,3);scene.add(sun);
const point=new T.Vector3(),models=[];
const bytes=()=>new Uint8Array(renderer.getContext().drawingBufferWidth*renderer.getContext().drawingBufferHeight*4);
const pixel=()=>{const gl=renderer.getContext(),out=bytes();gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,out);return out;};
function compare(a,b){let diff=0,max=0;for(let i=0;i<a.length;i++){const d=Math.abs(a[i]-b[i]);if(d)diff++;max=Math.max(max,d);}return {componentsDiffering:diff,maxComponentDifference:max};}
(async()=>{
 let reference=null;
 try{
 for(const [name,url] of [['Yuri',yuriUrl],['Mio','/characters/mio.glb'],['Mayu','/characters/mayu.glb']]){
  status.textContent='Loading '+name;const template=await prepareStudentModel(T,url,reference);models.push(template);reference??=template;
  const start=performance.now(),prepared=prepareStudentSkinBounds(T,template.model),prepareMs=performance.now()-start;
  const av=template.instantiate();scene.add(av.wrapper);av.wrapper.position.set(8,1,-5);av.wrapper.scale.setScalar(1.68/template.originalHeight);
  const meshes=[];av.pivot.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o);});
  const updater=makeStudentSkinBoundsUpdater(T,prepared,av.pivot);
  const row={name,originalHeight:template.originalHeight,meshCount:meshes.length,prepareMs,prepared:!!prepared,updater:!!updater,vertexCount:prepared?.vertexCount??0,envelopes:prepared?.envelopes.length??0,phases:[],renders:[]};
  const stand=makeStandRig(T,av,template.walk),social=makeSocialRig(T,av.pivot),activity=makeActivityRig(T,av);
  function verify(label){
   scene.updateMatrixWorld(true);const begin=performance.now(),bounded=updater?.update()??false,updateMs=performance.now()-begin;let vertices=0,maxOutside=0;
   for(const mesh of meshes)if(mesh.frustumCulled){const world=mesh.boundingSphere.clone().applyMatrix4(mesh.matrixWorld);for(let i=0;i<mesh.geometry.attributes.position.count;i++){mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld);maxOutside=Math.max(maxOutside,world.distanceToPoint(point));vertices++;}}
   row.phases.push({label,bounded,vertices,maxOutside,updateMs});
   if(updater&&(!bounded||maxOutside>1e-6||!vertices))throw Error(name+' bound failure '+label+' '+maxOutside);
   if(!updater&&meshes.some(m=>m.frustumCulled))throw Error('unsupported rig not fail-open');
  }
  for(let i=0;i<8;i++){
   stand.restore();social.restore();av.action.reset().play();av.mixer.setTime(template.walk.duration*i/8);
   av.wrapper.rotation.y=i*.52;av.wrapper.position.x=8+i*.13;
   if(i%2===1){stand.apply(i/8);social.apply(.8,.5,.3);}
   verify('walk/social '+i);
  }
  stand.restore();social.restore();
  if(name==='Yuri'&&activity.usable){av.action.stop();av.wrapper.rotation.y=.37;
   const tray={x:av.wrapper.position.x+.15,y:av.wrapper.position.y+1.0,z:av.wrapper.position.z+.5};
   for(const station of [{kind:'queue',position:0},{kind:'queue',position:1},{kind:'read'},{kind:'wait'},{kind:'eat',seat:.44,tray},{kind:'ride',seat:.42},{kind:'drive',seat:.46,wheel:{x:0,y:.7,z:.7},radius:.15}]){
    // Both broad beats and actual authored activity solver joints are tested.
    activity.reset();for(const t of [0,3.2,7.4]){
     const beat={...activityBeat(station.kind,t,3,false,true),lift:t===0?0:t===3.2?.8:.3,look:.17,breath:.009,steer:.2};
     activity.pose(station,beat);verify(station.kind+' '+t);
    }
   }activity.reset();
  }
  av.wrapper.position.set(0,0,0);av.wrapper.rotation.set(0,0,0);av.action.reset().play();av.mixer.setTime(template.walk.duration*.37);verify('render pose');
  const flags=meshes.map(m=>m.frustumCulled);
  for(const [label,target] of [['face',[0,.85,0]],['away',[0,.85,6]]]){
   camera.position.set(0,.85,3);camera.lookAt(...target);camera.updateMatrixWorld(true);
   for(const m of meshes)m.frustumCulled=false;renderer.render(scene,camera);const raw=pixel(),before={calls:renderer.info.render.calls,triangles:renderer.info.render.triangles};
   for(let i=0;i<meshes.length;i++)meshes[i].frustumCulled=flags[i];renderer.render(scene,camera);const bounded=pixel(),after={calls:renderer.info.render.calls,triangles:renderer.info.render.triangles};
   row.renders.push({label,before,after,pixels:compare(raw,bounded)});
  }
  report.models.push(row);if(updater){if(row.renders.some(r=>r.pixels.componentsDiffering))throw Error(name+' visible pixels changed');if(!(row.renders[0].after.calls>0&&row.renders[1].after.calls<row.renders[1].before.calls))throw Error(name+' renderer culling evidence missing');}
  av.clear();av.wrapper.removeFromParent();status.textContent=name+' checked';
 }
 report.pass=true;
 }catch(e){report.pass=false;report.errors.push(String(e?.stack||e));}
 finally{for(const m of models)m.dispose();renderer.dispose();window.__skinRigResult={done:true,report};status.textContent=JSON.stringify(report,null,2);}
})();
