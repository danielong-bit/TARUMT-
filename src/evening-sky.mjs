import {installCampusHorizon} from './horizon.mjs';
import {evening} from './campus-evening.mjs';

// Linear colours. A narrow pink belt of sky survives over the dark Setapak
// ridges, below a layer of blue rain clouds. Same compass bearing in both views.
const twilight=`
float klHash(vec2 p) {
 vec3 q=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
 q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);
}
float klNoise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(klHash(i),klHash(i+vec2(1,0)),f.x),
            mix(klHash(i+vec2(0,1)),klHash(i+1.),f.x),f.y);
}
vec3 blueHour(vec3 d,float weather){
 float up=max(0.,d.y);
 float west=.5+.5*dot(d,normalize(vec3(-.82,.03,-.56)));
 float band=exp(-10.*abs(up-.047));
 vec3 veil=mix(vec3(.113,.121,.274),vec3(.409,.199,.285),west);
 vec3 top=mix(vec3(.041,.074,.245),vec3(.007,.016,.067),smoothstep(.17,.75,up));
 vec3 c=mix(top,veil,exp(-6.2*up));
 c+=vec3(.23,.086,.034)*band*west;
 vec2 p=(d.xz+vec2(.05,0.))/(up+.085)*vec2(1.65,2.28);
 float n=.46*klNoise(p)+.3*klNoise(p*2.04)+.15*klNoise(p*4.23)+.09*klNoise(p*9.18);
 float cloud=smoothstep(.46-.13*weather,.74,n);
 vec3 tint=mix(vec3(.16,.14,.23),vec3(.027,.046,.101),smoothstep(.0,.4,up));
 c=mix(c,tint,cloud*(.63+.27*weather));
 c+=vec3(.042,.033,.052)*exp(-abs(n-.51)*17.)*smoothstep(.035,.23,up);
 return mix(c,vec3(.07,.092,.15),weather*weather*.55);
}
`;

export function addEveningSky(material){
 const marker='gl_FragColor=vec4(c,1.);';
 material.fragmentShader=twilight+material.fragmentShader.replace(marker,
  'if(tourNight>.001)c=mix(c,blueHour(d,tourCloudCover),tourNight);'+marker);
}

export function citySky(T,scene){
 const material=new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,toneMapped:false,
  uniforms:{high:{value:new T.Color(evening.high)},horizon:{value:new T.Color(evening.horizon)},
   tourNight:{value:1},tourCloudCover:{value:0},haze:{value:scene.fog.color}},
  vertexShader:`varying vec3 direction;
   void main(){
    direction=position;
    vec4 v=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
    gl_Position=v.xyww;
   }`,
  fragmentShader:`varying vec3 direction;
  uniform vec3 high,horizon,haze;
  uniform float tourCloudCover,tourNight;
  void main(){
   vec3 d=normalize(direction);
   vec3 c=mix(horizon,high,1.-exp(-max(0.,d.y)*6.2));
   if(tourNight<.5){
    vec2 p=d.xz/(max(0.,d.y)+.12);
    float n=.68*klNoise(p*2.3)+.32*klNoise(p*5.7);
    float cloud=smoothstep(.52-.28*tourCloudCover,.85,n);
    c=mix(c,horizon,cloud*.51+tourCloudCover*.18);
   }
   gl_FragColor=vec4(c,1.);
   gl_FragColor.rgb=mix(gl_FragColor.rgb,haze,1.-smoothstep(-.094,.034,d.y));
   #include <colorspace_fragment>
  }`
 });
 addEveningSky(material);installCampusHorizon(T,material);
 const shell=new T.Mesh(new T.SphereGeometry(1,32,16),material);
 shell.name='Setapak · evening';shell.renderOrder=40;shell.frustumCulled=false;
 scene.add(shell);
 const tint=new T.Color();
 return (night,cloud,dusk)=>{
  night=Number(night);dusk=Number(dusk);
  const sunset=night===1?0:Math.min(1,dusk/(1-night));
  const u=material.uniforms;
  u.tourNight.value=Number(night);u.tourCloudCover.value=cloud;
  u.high.value.set('#5d9cde').lerp(tint.set('#5267a5'),sunset).lerp(tint.set(evening.high),night);
  u.horizon.value.set('#d8e9f6').lerp(tint.set('#f19b6d'),sunset).lerp(tint.set(evening.horizon),night);
  material.userData.campusHorizon(cloud*.55);
 };
}
