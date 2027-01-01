import {arena} from './arena-plan.mjs';

// One clock for every map batch. The scan is evaluated in metres, so
// floors, fences and roofs change on the same vertical cut in 2D and 3D.
export const waveSeconds=1.2;
const flight=u=>-3+u*(154+420*u*u*u);

export function timeWave(T,[x,z]){
 const front=new T.Vector4(x,z,-3,0),years=new T.Vector2(2,2);
 const clock={value:0},uniforms={mapFront:{value:front},mapYears:{value:years},mapTime:clock};
 let start=null,queued=null;
 const batches=[];
 function show(){
  for(const [o,era] of batches)o.visible=era===years.x||era===years.y;
 }
 function change(to,t,instant=false){
  if(!Number.isInteger(to)||to<0||to>2)return;
  if(instant){
   queued=start=null;front.w=0;years.set(to,to);show();return;
  }
  if(start!==null){queued=to===years.y?null:to;return;}
  if(to===years.y)return;
  years.x=years.y;years.y=to;
  front.z=flight(0);front.w=1;start=t;show();
 }
 function tick(t){
  clock.value=t;
  if(start===null)return;
  const u=Math.max(0,(t-start)/waveSeconds);
  if(u<1){front.z=flight(u);return;}
  years.x=years.y;front.w=0;start=null;show();
  if(queued!==null){const next=queued;queued=null;change(next,t);}
 }
 const seen=new WeakSet();
 function surface(mat,era=-1,ground=false){
  if(seen.has(mat))return;
  seen.add(mat);
  const key=mat.customProgramCacheKey()+'|ripple-'+(era>=0)+'-'+ground;
  const compile=mat.onBeforeCompile;
  mat.customProgramCacheKey=()=>key;
  mat.onBeforeCompile=function(s,r){
   compile.call(this,s,r);
   Object.assign(s.uniforms,uniforms,{mapLayer:{value:era}});
   s.vertexShader='varying vec2 mapXZ;\n'+s.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    vec4 mvSite=vec4(transformed,1.);
    #ifdef USE_INSTANCING
     mvSite=instanceMatrix*mvSite;
    #endif
    mapXZ=(modelMatrix*mvSite).xz;`);
   if(ground)s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n'+groundPaint);
   s.fragmentShader=declarations+s.fragmentShader.replace('#include <clipping_planes_fragment>',
    '#include <clipping_planes_fragment>\n'+scan+(era>=0?'if(abs(mapLayer-siteYear)>.1)discard;':''))
    .replace('#include <opaque_fragment>',(ground?clouds:'')+rim+'\n#include <opaque_fragment>');
  };
 }
 function stage(mesh,era){
  surface(mesh.material,era);batches.push([mesh,era]);mesh.visible=era===2;
 }
 // Arena windows and high mast bulbs share batches with the rest of campus.
 // Clip fragments at the cut so a partially crossed window never stretches.
 function lights(material,mask){
  const key=material.customProgramCacheKey()+'|site-lights',compile=material.onBeforeCompile;
  material.customProgramCacheKey=()=>key;
  material.onBeforeCompile=function(s,r){
   compile.call(this,s,r);Object.assign(s.uniforms,uniforms);
   const site='varying vec3 lightSite;\n';
   s.vertexShader=site+s.vertexShader.replace(/}\s*$/, `
    lightSite=vec3(position.xz,(${mask})?1.:0.);
   }`);
   s.fragmentShader=site+'uniform vec4 mapFront;uniform vec2 mapYears;\n'+
    s.fragmentShader.replace(/void\s+main\s*\(\s*\)\s*\{/, `void main(){
     if(lightSite.z>.5 && (mapFront.w>.5 && distance(lightSite.xy,mapFront.xy)>mapFront.z ? mapYears.x:mapYears.y)<1.5)discard;
    `);
  };
 }
 return {tick,change,surface,stage,lights,clock,front,years,get selected(){return queued??years.y;}};
}
const declarations=`
 uniform vec4 mapFront;
 uniform vec2 mapYears;
 uniform float mapLayer,mapTime;
 varying vec2 mapXZ;
`;
const scan=`
 float siteD=mapFront.w>.5?distance(mapXZ,mapFront.xy)-mapFront.z:-1000.;
 float siteYear=siteD>0.?mapYears.x:mapYears.y;
`;
const rim=`
 if(mapFront.w>.5){
  float width=max(.32,1.12*fwidth(siteD));
  float edge=1.-smoothstep(.0,width*1.65,abs(siteD));
  float back=1.-smoothstep(.0,width,abs(siteD+3.5));
  float glow=1.-smoothstep(0.,8.+width,abs(siteD+1.));
  outgoingLight+=vec3(.005,.29,.99)*(glow*glow*.95+back*.42)+vec3(.42,1.2,1.45)*edge;
 }
`;
// Low-frequency interference gives soft cloud banks without a shadow map,
// scrolling texture or additional pass. Dusk retains a hint of movement.
// The shadow used to be painted permanently into the landscape texture.
// Use the same projection offset as that painting and fade at the roof edge.
const clouds=`
 if(siteYear>1.5){
  vec2 offset=mapXZ-vec2(${(arena.x+5).toFixed(3)},${(arena.z+3.1).toFixed(3)});
  vec2 axis=vec2(${Math.cos(arena.yaw).toFixed(6)},${Math.sin(arena.yaw).toFixed(6)});
  vec2 roof=vec2(dot(offset,vec2(axis.x,-axis.y)),dot(offset,axis.yx));
  vec2 split=max(abs(roof-vec2(2.,0.))-vec2(7.,25.),vec2(0.));
  outgoingLight*=mix(vec3(.54,.59,.64),vec3(1.),smoothstep(20.,22.,length(split)));
 }
 if(cityGlow<.99){
  vec2 drift=mapXZ*.037+vec2(-.058,.023)*mapTime;
  float bank=sin(drift.x+sin(drift.y))+.65*cos(drift.y*1.7+.3*drift.x)+.32*sin(dot(drift,vec2(2.7,1.8)));
  outgoingLight*=1.-.16*(1.-cityGlow)*smoothstep(-.37,1.1,bank);
 }
`;

// Paint the old pitch and construction soil in the actual terrain pass.
// A separate horizontal mesh exposes its side on the Gate 1 slope.
const groundPaint=`
 if(siteYear<1.5){
  vec2 delta=mapXZ-vec2(${arena.x},${arena.z});
  vec2 ax=vec2(${Math.cos(arena.yaw).toFixed(6)},${Math.sin(arena.yaw).toFixed(6)});
  vec2 uv=vec2(dot(delta,vec2(ax.x,-ax.y)),dot(delta,ax.yx));
  vec2 q=abs(uv);
  vec2 bend=vec2(q.x,max(q.y-24.,0.))/vec2(23.,19.);
  float aa=clamp(length(fwidth(uv))*.42,.025,1.);
  float border=(length(bend)-1.)*20.;
  if(border<aa){
   vec3 turf=vec3(.48,.24,.12);
   if(siteYear<.5){
    float mowing=smoothstep(-.06,.06,sin(uv.y*.785398));
    turf=mix(vec3(.095,.278,.102),vec3(.124,.332,.136),mowing);
    float chalk=min(abs(length(q)-4.9),max(q.y,q.x-16.));
    chalk=min(chalk,abs(max(q.x-16.,q.y-27.5)));
    chalk=min(chalk,abs(max(q.x-8.,abs(q.y-23.75)-3.75)));
    chalk=min(chalk,abs(max(q.x-3.5,abs(q.y-25.75)-1.75)));
    turf=mix(turf,vec3(.92,.92,.82),1.-smoothstep(.08-aa,.08+aa,chalk));
   }
   diffuseColor.rgb=mix(turf,diffuseColor.rgb,smoothstep(-aa,aa,border));
  }
 }
`;
