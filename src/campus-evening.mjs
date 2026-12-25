// Both views use the same lighting layout, evaluated against their own road
// alignment. No lights are added to Three's per-fragment PointLight loop.
import {distanceToLine} from './overview/perimeter.mjs';
import {arenaMasts,roofEdge} from './overview/arena-plan.mjs';
import {lane} from './lane.mjs';
import {gateLocal} from './campus-packs/campus-road-plan.mjs';
import {busBayFrame,busBayOffsets} from './bus-bays.mjs';
import {SKY,skyPath} from './sports-plan.mjs';
import {campusProfile as ground} from './campus-height.mjs';

export const evening={hour:21,weather:'wet',high:'#253876',horizon:'#af8499',fog:'#324063'};
export const masts=[-23,23].flatMap(x=>[-24.9,24.9].map(z=>[x,z,Math.atan2(-x,-z)]));
const deck=ground(0,0)+SKY.slab;

export function lightPlan(plan,level=ground,streets=[],lightReach=()=>1){
 const aerial=plan.roads.some(r=>r[3]==='arena-dropoff');
 const pools=[],posts=[],lights=[];
 const pool=(x,z,r,strength,cool=0,dx=0,dz=0)=>{const reach=lightReach(x,z);if(reach>0)pools.push({x,z,y:ground(x,z),r,strength:strength*reach,cool,dx,dz});};
 const lens=(x,y,z,size,cool=0)=>{const reach=lightReach(x,z);if(reach>0)lights.push([x,y,z,size*Math.sqrt(reach),cool]);};
 // Throw and spacing follow the surrounding OSM streets. These distant
 // pools have no fixtures or collisions in the playable scene.
 for(const [,w,pts] of streets){
  const line=lane(pts);
  if(!line||w<3.6)continue;
  for(let d=8;d<line.length;d+=19){
   const {x,z,dx,dz}=line.at(d);
   pool(x,z,11,.67,.07,dx,dz);
  }
 }
 const footprints=plan.wings.map(({x,z,w,d,yaw})=>({x,z,w,d,c:Math.cos(yaw),s:Math.sin(yaw)}));
 function obstructed(u,v){
  if(plan.roads.some(([,points,width])=>distanceToLine(u,v,points)<width*.5+.32))return true;
  return footprints.some(({x,z,w,d,c,s})=>
   Math.abs((u-x)*c-(v-z)*s)<w*.5+.75&&Math.abs((u-x)*s+(v-z)*c)<d*.5+.75);
 }
 for(const [kind,points,w,id] of plan.roads){
  const road=kind==='road',line=lane(points);
  if(!line||line.length<8||id==='gate1-apron')continue;
  const n=Math.max(1,Math.round(line.length/(road?17:13)));
  for(let i=0;i<n;i++){
   const side=i%2?-1:1,along=(i+.5)*line.length/n;
   const {x,z,dx,dz}=line.at(along,side*w*.26);
   const cool=(i%5===1?.28:.035);
   pool(x,z,road?10.4:5.9,road?.76:.44,cool,dx,dz);
   if(!road||w<4.1||id==='arena-dropoff')continue;
   const curb=line.at(along,side*(w*.5+.89));
   const u=curb.x,v=curb.z;
   if(Math.hypot(u,Math.max(0,Math.abs(v)-12.5))<31||
      plan.gates.some(({p,span})=>Math.hypot(p[0]-u,p[1]-v)<span*.67)||
      posts.some(p=>Math.hypot(p.x-u,p.z-v)<9)||obstructed(u,v))continue;
   const y=level(u,v),a=Math.atan2(-side*dx,-side*dz);
   posts.push({x:u,y,z:v,a});
   lens(u-side*dz*1.04,y+5.48,v+side*dx*1.04,2.65,cool);
  }
 }
 for(const {number,p:[x,z],bearing:a,span} of plan.gates){
  const c=Math.cos(a),s=Math.sin(a);
  for(const side of [-1,1]){
   const d=side*span*.24;
   pool(x+c*d,z-s*d,number===1?9.8:6.2,1.1,.06);
  }
 }
 for(const u of [-7.1,-4.2,4.2,7.1]){
  const [x,z]=gateLocal(u,1.5);
  lens(x,ground(...gateLocal(0,0))+5.52,z,2.5,.08);
  pool(x,z,5,.84,.14);
 }
 for(const [u,v,s] of [[-13.9,13.2,1],[20.8,13.1,-1],[-31.7,34.98,1],[25.7,32.36,-1],[-50,15,1],[-69,16,1]]){
  const [x,z]=gateLocal(u+s*1.05,v);
  pool(x,z,12,.85,.08);
  lens(x,level(x,z)+7.27,z,3.1,.09);
 }
 for(const offset of busBayOffsets){
  const [x,z]=busBayFrame(-.67,offset);
  pool(x,z,6,1,.36);lens(x,ground(x,z)+3.09,z,1.7,.4);
 }
 for(const {name,x,z,w,d,yaw,h,roof} of plan.wings){
  if(w<5||d<4)continue;
  const c=Math.cos(yaw),s=Math.sin(yaw);
  for(const side of [-1,1]){
   const n=Math.ceil(w/13),k=side*(d*.5+.94);
   for(let i=0;i<n;i++){
    const u=w*((i+.5)/n-.5);
    pool(x+u*c+k*s,z-u*s+k*c,7.8,h>7?.69:.48,roof==='solar'?.25:0);
   }
  }
  if(name==='Library'&&w<28){
   for(const i of [-4,4])pool(x+w/2+4,z+i,7,.84,.15);
  }
 }
 for(let i=0;i<(aerial?roofEdge.length:64);i+=2){
  const [x,z]=aerial?roofEdge[i]:skyPath(i+.5,28.7);
  pool(x,z,6.5,.96,i%6===0?.3:0);
 }
 for(const [x,z,yaw] of aerial?arenaMasts:masts){
  for(const col of [-1,0,1])lens(x+.29*Math.sin(yaw)+.72*col*Math.cos(yaw),deck+12.62,
   z+.29*Math.cos(yaw)-.72*col*Math.sin(yaw),6.2,1);
 }
 return {pools,posts,lights};
}

// A texel stores warm/cool irradiance, a narrow reflection source, and the
// elevation of its strongest contributor. Reading this in world space keeps
// light on sloped asphalt and steps without near-coplanar transparent planes.
const width=1024,height=640,scale=4/3;
export function lightAtlas(pools,map=false){
 const data=new Uint8Array(width*height*4);
 for(const {x,z,y,r,strength,cool,dx=0,dz=0} of pools){
  // Spread aerial road light along the lane, conserving total energy.
  const stretch=map&&(dx||dz)?1.8:1;
  const cx=(x+320)*scale-.5,cz=(z+216)*scale-.5,radius=r*scale,extent=radius*stretch;
  for(let j=Math.max(0,Math.ceil(cz-extent));j<=Math.min(height-1,cz+extent);j++){
   for(let i=Math.max(0,Math.ceil(cx-extent));i<=Math.min(width-1,cx+extent);i++){
    const along=(i-cx)*dx+(j-cz)*dz;
    const d=((i-cx)**2+(j-cz)**2-(1-1/(stretch*stretch))*along*along)/(radius*radius);
    if(d>=1)continue;
    const k=4*(j*width+i),energy=strength*(1-d)**3*158/stretch;
    if(energy>Math.max(data[k],data[k+1]))data[k+3]=Math.min(255,Math.max(0,Math.round((y+16)*8)));
    data[k]=Math.min(255,data[k]+energy*(1-cool));
    data[k+1]=Math.min(255,data[k+1]+energy*cool);
    data[k+2]=Math.max(data[k+2],Math.min(255,energy*Math.max(0,1-d*4)**2));
   }
  }
 }
 return data;
}

const surfaceLight=`
 if(uEvening>0.001){
  vec3 ray=-vViewPosition*mat3(viewMatrix);
  vec3 at=cameraPosition+ray;
  vec3 N=normal*mat3(viewMatrix);
  vec2 uv=(at.xz+vec2(320.,216.))/vec2(768.,480.);
  vec4 pool=texture2D(uAvenues,uv);
  float dy=at.y-pool.w*31.875+16.;
  float fade=1.-smoothstep(3.2,9.,abs(dy));
  if(any(greaterThan(abs(uv-.5),vec2(.5))))fade=0.;
  vec3 warm=vec3(1.,.545,.225),cool=vec3(.69,.88,1.);
  vec3 energy=(warm*pool.r+cool*pool.g)*fade;
  #ifdef KL_MAP
   // Direct overhead views see diffuse spill, with less contrast at each fixture.
   energy*=isOrthographic?.52:.90;
  #endif
  vec2 infield=vec2(at.x,max(0.,abs(at.z)-12.5));
  float rim=length(infield);
  if(rim<31. && at.y>17.){
   // Roof athletics and east stand sit 20.5 m above the lower passages.
   vec2 d=(abs(at.xz)-vec2(12.,16.))/vec2(19.,22.);
   float flood=.22+.72*max(0.,1.-dot(d,d));
   energy=cool*flood*(1.-smoothstep(21.,30.,rim))*(1.-smoothstep(24.,34.,at.y));
   energy+=vec3(1.,.78,.51)*smoothstep(19.,22.,at.x)*(1.-smoothstep(15.,18.,abs(at.z)))*.34;
  }
  if(rim>20. && rim<30.6 && at.y>3.8 && at.y<20.75){
   float tier=fract((at.y-5.18)/3.22);
   energy+=vec3(.31,.19,.09)*(.4+.6*tier)*(1.-smoothstep(26.,30.6,rim));
  }
  vec3 albedo=diffuseColor.rgb;
  float facing=.48+.52*max(N.y,0.);
  vec3 lit=(albedo*.76+.019)*energy*facing;
  #ifdef KL_GLASS
   if(abs(N.y)<.28){
    vec2 pane=vec2((abs(N.x)>.64?at.z:at.x)*.72,at.y*.31);
    vec2 id=floor(pane);
    float occupied=fract(52.982*fract(dot(id,vec2(.06711,.00584))));
    float edge=smoothstep(.015,.08,abs(fract(pane.x)-.5));
    lit+=vec3(1.,.73,.39)*smoothstep(.62,.74,occupied)*(.21+edge*.34);
   }
  #endif
  if(fade>0. && uWetNight>.01 && N.y>.86 && abs(dy)<1.2 && abs(albedo.g-albedo.r)<.095){
   // Reflected lamp footprint is compressed toward the viewer on wet ground.
   vec3 grain=fract(floor(at.xzx*35.)*vec3(.1031,.103,.0973));
   grain+=dot(grain,grain.yzx+33.33);
   vec2 ripple=fract((grain.xx+grain.yz)*grain.zy)-.5;
   vec2 drift=ray.xz/max(1.6,-ray.y)*4.6;
   float metallic=1.-smoothstep(.035,.095,abs(albedo.g-albedo.r));
   float asphalt=1.-smoothstep(.27,.48,albedo.r);
   float strip=texture2D(uAvenues,uv+(drift+1.15*ripple)/vec2(768.,480.)).b;
   float fresnel=1.-clamp(-ray.y/max(.01,length(ray)),0.,1.);
   lit+=vec3(.82,.54,.29)*uWetNight*strip*fresnel*fresnel*(.065+.022*ripple.y)*metallic*asphalt;
  }
  outgoingLight+=lit*uEvening;
 }`;

export function installEvening(T,scene,plan,level,{map=false,lite=false,streets=[],lightReach}={}){
 const {pools,posts,lights}=lightPlan(plan,level,streets,lightReach);
 const atlas=new T.DataTexture(lightAtlas(pools,map),width,height);
 atlas.minFilter=atlas.magFilter=T.LinearFilter;atlas.needsUpdate=true;
 const power={value:0},wet={value:0},materials=new Set();
 const uniforms={uEvening:power,uWetNight:wet,uAvenues:{value:atlas}};
 function illuminate(m){
  if(!m||materials.has(m)||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial))return;
  materials.add(m);
  const window=!map&&/Teaching \/ glass|upper blue glass|tinted curtain wall|opaque curtained glass|shaded glazing|smoked window lights|Infill \/ transom|apartment glazing/.test(m.name);
  const key=m.customProgramCacheKey()+'|evening-'+Number(window)+'-'+Number(map);
  const compile=m.onBeforeCompile;
  m.onBeforeCompile=function(shader,renderer){
   compile.call(this,shader,renderer);
   Object.assign(shader.uniforms,uniforms);
   const stage='#include <opaque_fragment>';
   shader.fragmentShader=(map?'#define KL_MAP\n':'')+(window?'#define KL_GLASS\n':'')+
    'uniform sampler2D uAvenues;uniform float uEvening,uWetNight;\n'+
    shader.fragmentShader.replace(stage,surfaceLight+'\n'+stage);
  };
  m.customProgramCacheKey=()=>key;
  m.needsUpdate=true;
 }
 function connect(root){
  root.traverse(o=>{if(o.isMesh)Array.isArray(o.material)?o.material.forEach(illuminate):illuminate(o.material);});
 }
 connect(scene);
 // One draw for poles and luminaires. Use actual mast positions from crown().
 const rows=[];
 for(const {x,y,z,a} of posts){
  rows.push([x,y+2.68,z,.098,5.72,.098,a],[x+Math.cos(a)*.52,y+5.67,z-Math.sin(a)*.52,1.18,.078,.1,a],
   [x+Math.cos(a)*1.04,y+5.59,z-Math.sin(a)*1.04,.54,.13,.29,a]);
 }
 // The aerial grandstand kit already builds the four mast structures.
 const poles=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:'#64717a'}),rows.length);
 const tmp=new T.Object3D();
 rows.forEach(([x,y,z,w,h,d,a],i)=>{
  tmp.position.set(x,y,z);tmp.rotation.y=a;tmp.scale.set(w,h,d);tmp.updateMatrix();poles.setMatrixAt(i,tmp.matrix);
 });
 poles.name='Campus · street lighting';scene.add(poles);
 const positions=[],lenses=[];
 for(const [x,y,z,r,cool] of lights){positions.push(x,y,z);lenses.push(r,cool);}
 const geo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(positions,3))
  .setAttribute('lens',new T.Float32BufferAttribute(lenses,2));
 const pixels={value:640};
 const halos=new T.Points(geo,new T.ShaderMaterial({
  defines:map?{KL_MAP:1}:{},uniforms:{power,pixels},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`
   uniform float pixels;attribute vec2 lens;varying vec2 source;
   void main(){
    vec4 eye=modelViewMatrix*vec4(position,1.);
    gl_Position=projectionMatrix*eye;
    float px=lens.x*pixels*projectionMatrix[1][1]/max(.1,gl_Position.w);
    gl_PointSize=clamp(px,5.,145.);
    source=vec2(lens.y,smoothstep(.1,1.,-eye.z)*min(1.,px*.22));
   }`,
  fragmentShader:`
   uniform float power;varying vec2 source;
   void main(){
    vec2 uv=gl_PointCoord-.5;
    float r=dot(uv,uv);
    float bloom=.42*exp(-r*29.)+1.3*exp(-r*390.)+2.3*exp(-r*2400.);
    #ifdef KL_MAP
     // No direct view of downward-facing bulbs from above. Limit additive
     // overlap of the three lenses on each stadium mast in perspective.
     bloom=isOrthographic?0.:(.22*exp(-r*22.)+.58*exp(-r*180.))*mix(1.,.42,source.x);
    #endif
    gl_FragColor=vec4(mix(vec3(1.,.67,.32),vec3(.68,.85,1.),source.x)*bloom,power*source.y);
   }`
 }));
 halos.name='Campus · lamp halation';halos.renderOrder=6;
 halos.onBeforeRender=renderer=>{pixels.value=renderer.domElement.height*(lite?.77:1);};
 scene.add(halos);
 halos.material.addEventListener('dispose',()=>atlas.dispose());
 return {texture:atlas,connect,update(value,rain){
  power.value=value;wet.value=rain;halos.visible=value>.01;
 },dispose(){atlas.dispose();}};
}
