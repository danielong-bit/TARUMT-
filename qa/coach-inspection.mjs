import * as T from 'three';
import {installCampusBus} from '../src/life-campus-bus.mjs';
import {prepareStudentModel} from '../src/life-student-model.mjs';
import studentModel from '../src/assets/student-yuri.glb?inline';
import badgeUrl from '../src/assets/gate-tar-umt.webp?inline';
const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,innerWidth/innerHeight,.05,90);
scene.background=new T.Color(0xdbe5eb);
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
renderer.setPixelRatio(1);renderer.setSize(innerWidth,innerHeight);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.10;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;document.body.appendChild(renderer.domElement);
scene.add(new T.HemisphereLight(0xf1f6fc,0x94908a,2.1));
const sun=new T.DirectionalLight(0xfff5e7,3.0);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.1,far:35});sun.shadow.bias=-.0001;sun.shadow.normalBias=.018;scene.add(sun,sun.target);
const fill=new T.DirectionalLight(0xdfefff,.85);fill.position.set(-8,6,-8);scene.add(fill);
const plane=new T.Mesh(new T.PlaneGeometry(100,100),new T.MeshStandardMaterial({color:0x8a8f91,roughness:.96}));plane.rotation.x=-Math.PI/2;plane.receiveShadow=true;scene.add(plane);
let loaded;
const bus=installCampusBus(T,scene,{grade:()=>0,lite:new URLSearchParams(location.search).has('lite'),reduce:true,badgeUrl,loadStudent:()=>loaded??=prepareStudentModel(T,studentModel)});
const root=scene.getObjectByName('TAR UMT / living shuttle');root.position.set(0,0,0);root.rotation.set(0,0,0);
const rootShell=scene.getObjectByName('Shuttle / coachwork').parent,interior=scene.getObjectByName('Shuttle / passenger cabin');rootShell.rotation.set(0,0,0);interior.rotation.set(0,0,0);
function view(x,y,z,tx=0,ty=1.4,tz=0,fov=40){
 camera.position.set(x,y,z);camera.lookAt(tx,ty,tz);camera.fov=fov;camera.updateProjectionMatrix();sun.position.set(x*.85+3,9,z*.8+1);sun.target.position.set(0,1.0,0);renderer.render(scene,camera);
}
window.__coach={view,bus:()=>bus.stats(),root:()=>({draw:renderer.info.render.calls,triangles:renderer.info.render.triangles}),names:()=>{let n=[];root.traverse(o=>{if(o.isMesh)n.push(o.name)});return n;}};
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);view(7,3.3,10);});
view(7,2.8,10);
const timer=setInterval(()=>{if(bus.stats().occupants.driver){clearInterval(timer);view(7,2.8,10);}},100);
