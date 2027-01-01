export const surfaceLight=`
 if(uEvening>0.001){
  vec3 ray=-vViewPosition*mat3(viewMatrix);
  vec3 at=cameraPosition+ray;
  vec3 N=normal*mat3(viewMatrix);
  vec2 uv=(at.xz+vec2(320.,216.))/vec2(768.,480.);
  vec4 pool=texture2D(uAvenues,uv);
  float dy=at.y-pool.w*31.875+16.;
  float fade=1.-smoothstep(3.2,9.,abs(dy));
  if(any(greaterThan(abs(uv-.5),vec2(.5))))fade=0.;
  vec3 warm=vec3(1.,.47,.155),cool=vec3(.69,.88,1.);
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
   energy+=vec3(.35,.21,.10)*(.4+.6*tier)*(1.-smoothstep(26.,30.6,rim));
  }
  vec3 albedo=diffuseColor.rgb;
  float facing=.48+.52*max(N.y,0.);
  vec3 lit=(albedo*.84+.026)*energy*facing;
  #ifdef KL_GLASS
   if(abs(N.y)<.28){
    vec2 pane=vec2((abs(N.x)>.64?at.z:at.x)*.64,at.y*.31);
    vec2 id=floor(pane);
    // A room shares a colour temperature across adjacent panes.
    float wall=floor(dot(at.xz,abs(N.xz))*.3);
    vec2 room=vec2(floor(id.x*.5),id.y)+wall*vec2(3.,7.);
    float occupied=fract(52.982*fract(dot(room,vec2(.06711,.00584))));
    float tone=fract(dot(room,vec2(.38197,.7137)));
    vec3 glass=mix(vec3(1.,.61,.26),vec3(1.,.85,.58),smoothstep(.15,.65,tone));
    glass=mix(glass,vec3(.52,.78,1.),smoothstep(.74,.82,tone));
    float inset=1.-smoothstep(.42,.50,abs(fract(pane.x)-.5));
    float curtains=.73+.27*fract(id.x*.619+wall*.53);
    lit+=glass*smoothstep(.51,.66,occupied)*(.10+.64*inset)*curtains;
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
