import {campusProfile} from '../campus-height.mjs';

// World-space grid, with one shared time uniform and no per-frame mesh work.
const vertexShader=`
varying vec3 local;
void main(){
 local=position;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`;
const fragmentShader=`
uniform float clock;
uniform vec3 size;
varying vec3 local;
void main(){
 vec3 p=local+size*.5;
 vec3 q=p/vec3(3.,3.4,3.);
 vec3 aa=max(fwidth(q),vec3(.001));
 vec3 lines=1.-smoothstep(vec3(0.),aa*1.25,abs(fract(q+.5)-.5));
 vec3 edge=size*.5-abs(local);
 vec3 axis=step(vec3(.001),edge);
 float grid=max(max(lines.x*axis.x,lines.y*axis.y),lines.z*axis.z);
 float rim=1.-smoothstep(.0,.18,min(max(edge.x,edge.y),min(max(edge.x,edge.z),max(edge.y,edge.z))));
 float scan=1.-smoothstep(.0,1.35,abs(p.y-fract(clock*.22)*(size.y+4.)+2.));
 float glow=clamp(.54*grid+rim+.65*scan,0.,1.);
 gl_FragColor=vec4(mix(vec3(.005,.17,.65),vec3(.24,.96,1.),glow),.48+.5*glow);
 #include <colorspace_fragment>
}`;
export function blueprintLayer(T,scene,plan,clock){
 const meshes=[],replaced=new Set();
 for(const p of plan.places){
  if(p.status!=='unmapped')continue;
  const parts=plan.wings.filter(w=>w.name.toLowerCase()===p.label.toLowerCase()||
   (Math.abs(w.x-p.x)<.1&&Math.abs(w.z-p.z)<.1));
  for(const wing of parts.length?parts:[{x:p.x,z:p.z,w:14,d:12,h:p.h||8,...p.footprint}]){
   const {x,z,w,d,h,yaw=0}=wing;
   const material=new T.ShaderMaterial({uniforms:{clock,size:{value:new T.Vector3(w,h,d)}},
    vertexShader,fragmentShader,transparent:true,depthWrite:false});
   const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),material);
   mesh.name='Mapping · '+p.label;mesh.position.set(x,campusProfile(x,z)+h/2,z);
   mesh.rotation.y=yaw;mesh.userData.spot=p;scene.add(mesh);
   meshes.push(mesh);replaced.add(wing);
  }
 }
 return {
  renderPlan:{...plan,wings:plan.wings.filter(w=>!replaced.has(w))},
  pickBlueprint:ray=>ray.intersectObjects(meshes,false)[0]?.object.userData.spot
 };
}
