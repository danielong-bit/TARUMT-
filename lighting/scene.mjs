// Optional source-scene refresh. Run after npm ci in the parent campus project.
// Consumes the actual world builder through its public mesh-factory API.
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
import {dirname,join,resolve} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url));
const source=resolve(process.argv[2]||join(here,'../src'));
const world=pathToFileURL(join(source,'world.mjs'));
const T=createRequire(world)('three');
const {buildWorld,map}=await import(world.href);
const {bounds}=await import(pathToFileURL(join(source,'motion.mjs')));
const {buildEcology}=await import(pathToFileURL(join(source,'ecology.mjs')));
const {left,near,right,far}=bounds;
const round=n=>Math.round(n*100000)/100000;
const color=(hex,gain=1)=>new T.Color(hex).multiplyScalar(gain).toArray().map(round);
const sun=[-74,54,23];
const scene={
  description:'Static campus box proxies from buildWorld; strip approximation of the Arena; trunk and canopy boxes from buildEcology. No small props, animated trains, translucent foliage, or measured lighting.',
  bounds:[left,near,right,far],size:[49,25],y:1.2,spp:768,bounces:5,seed:1969,
  boxes:[],
  timelines:{
    present:{sun,sunColor:color('#ffe0a7',2.6),sky:[.35,.415,.445],ground:color('#858068'),boxes:[]},
    after:{sun,sunColor:color('#ffd29f',1.92),sky:[.217,.285,.26],ground:color('#626b4c'),boxes:[]}
  }
};
function boxAt(name,x,y,z,w,h,d,albedo,target=scene.boxes) {
  const min=[x-w*.5,y-h*.5,z-d*.5].map(round);
  const max=[x+w*.5,y+h*.5,z+d*.5].map(round);
  if(min[0]>right+80||max[0]<left-80||min[2]>far+80||max[2]<near-80)return;
  target.push({name,min,max,albedo});
}
// Build the actual transformed object graph but avoid canvases, texture allocations,
// rendering and RNG-dependent detail meshes. Only large fixed occluders are kept.
const roots={scene:new T.Group(),present:new T.Group(),after:new T.Group()};
const shape=new T.BoxGeometry(1,1,1);
const material=(name,c)=>new T.MeshBasicMaterial({name,color:c});
const box=(x,y,z,w,h,d,m,angle=0)=>{
  const o=new T.Mesh(shape,m);
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=angle;
  roots.scene.add(o);return o;
};
const noop=()=>{};
buildWorld(T,{...roots,box,mat:material,canvasMat:material,block:noop,sign:noop,flat:noop,rng:()=>.5});
for (const [layer,root] of Object.entries(roots)) {
  root.updateMatrixWorld(true);
  const destination=layer==='scene'?scene.boxes:scene.timelines[layer].boxes;
  root.traverse(o=>{
    if(o.geometry!==shape) return;
    const [w,h,d]=o.scale.toArray();
    const isPier=w>=.22&&d>=.22&&h>=2.5;
    if(h<.11||o.position.y+h*.5<.8||(!isPier&&w*d<2.3)) return;
    // Dynamic trains are children of a travelling body group.
    if(layer!=='scene'&&o.parent!==root)return;
    const label='World · '+o.material.name;
    const albedo=o.material.color.toArray().map(round);
    const e=o.matrixWorld.elements;
    const n=Math.abs(e[8])>.001&&Math.abs(e[10])>.001?Math.ceil(d/2.5):1;
    for(let i=0;i<n;i++) {
      const t=(i+.5)/n-.5;
      const a=Math.abs(e[0])+Math.abs(e[8])/n, b=Math.abs(e[2])+Math.abs(e[10])/n;
      boxAt(label,e[12]+e[8]*t,e[13],e[14]+e[10]*t,a,h,b,albedo,destination);
    }
  });
}
// The walkable Arena is a capsule, not a solid building. Approximate its curves
// with short strips and leave cardinal entrances and atrium open below the roof.
const cement=color('#c8bfad'), brick=color('#9d6355'), rail=color('#7d8176');
for(let i=-11;i<11;i++){
  const step=86/22,z=(i+.5)*step;
  const radius=Math.sqrt(Math.max(0,30.5**2-Math.max(0,Math.abs(z)-12.5)**2));
  boxAt('Arena · roof',0,20.5,z,radius*2,.42,step,cement);
}
for(let i=-10;i<10;i++){
  const step=78/20,z=(i+.5)*step;
  const radius=Math.sqrt(Math.max(0,26.5**2-Math.max(0,Math.abs(z)-12.5)**2));
  const gap=Math.abs(z)<18?8:0;
  for(const s of [-1,1])boxAt('Arena · gallery',s*(gap+radius)*.5,4.4,z,radius-gap,.32,step,cement);
}
for(const sx of [-1,1])for(const sz of [-1,1]){
  boxAt('Arena · kiosk',sx*13,2.2,sz*15,9,4.4,12,cement);
  boxAt('Arena · tower',sx*23,10.25,sz*12,4,20.5,5,brick);
}
for(const side of [-1,1]) {
  for(let i=0;i<12;i++){
    const a=(i+.5)*Math.PI/12;
    boxAt('Arena · column',28.7*Math.cos(a),10.25,side*(12.5+28.7*Math.sin(a)),.84,20.5,.84,cement);
  }
  for(const z of [-12,-6,6,12])boxAt('Arena · column',side*28.7,10.25,z,.84,20.5,.84,cement);
}
boxAt('Arena · canopy',24,25,0,8,.45,30,rail);
// Read literal placement arrays only. No evaluation of the client entry point.
// An exported trunks JSON may be supplied instead if the project changes format.
let trunks;
if(process.argv[3]) trunks=JSON.parse(readFileSync(process.argv[3],'utf8'));
else {
  const main=readFileSync(join(source,'main.mjs'),'utf8');
  const config={};
  for(const [,key,literal] of main.matchAll(/\b(palms|figs|groves)\s*:\s*geo\((\[\[.*?\]\])\)/gs)){
    config[key]=[...literal.matchAll(/\[([^\[\]]+)\]/g)].map(m=>{
      const [x,y,...etc]=m[1].split(',').map(Number);
      if(![x,y,...etc].every(Number.isFinite))throw Error('Non-numeric placement in '+key);
      return [...map(x,y),...etc];
    });
  }
  if(!config.palms||!config.figs||!config.groves) throw Error('Placement format changed. Pass a trunks JSON as second argument.');
  trunks=buildEcology(T,{scene:new T.Group(),present:new T.Group(),after:new T.Group(),ecology:config}).trunks;
}
for(const {x,z,r,type} of trunks){
  const [baseR,radius,mid,half] = type==='palm'?[.25,3,7.3,.7]:type==='fig'?[.6,5,6.6,2.2]:[.38,4,7.3,2.4];
  const k=r/baseR;
  boxAt('Canopy · '+type,x,mid*k,z,radius*1.67*k,2*half*k,radius*1.67*k,color('#687245'));
  boxAt('Trunk · '+type,x,mid*k*.5,z,r*1.5,mid*k,r*1.5,color('#605144'));
}
console.log('World, Arena and ecology:',scene.boxes.length,'shared boxes;',trunks.length,'trees.');
writeFileSync(join(here,'scene.json'),JSON.stringify(scene,null,0)+'\n');
