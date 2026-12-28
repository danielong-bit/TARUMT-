// The teaching blocks share their fumed glass with bus and train windows.
// Only the taller, fixed panes have rooms behind them. Use the existing
// transform so each room retains its own lighting through batching and LOD.
const paneVertex = `
 vec4 paneOrigin=vec4(0.,0.,0.,1.);
 vec4 paneHeight=vec4(0.,1.,0.,0.);
 #ifdef USE_INSTANCING
  paneOrigin=instanceMatrix*paneOrigin;
  paneHeight=instanceMatrix*paneHeight;
 #endif
 vec3 paneCell=floor((modelMatrix*paneOrigin).xyz+.5);
 float paneSeed=fract(52.982*fract(dot(paneCell,vec3(.06711,.00584,.08137))));
 vCampusPane=vec3(uv,length((modelMatrix*paneHeight).xyz)>1.15 ? paneSeed : 0.);
`;
const paneFragment = `
 if(uRoomLevel>.001 && vCampusPane.z>.52){
  float room=vCampusPane.z;
  vec2 inset=abs(vCampusPane.xy-.5);
  float trim=1.-smoothstep(.425,.49,max(inset.x,inset.y));
  float shade=mix(.55,1.,smoothstep(.08,.84,vCampusPane.y));
  vec3 lamp=mix(vec3(1.,.51,.19),vec3(1.,.86,.64),fract(room*8.4));
  totalEmissiveRadiance+=lamp*trim*shade*uRoomLevel*(.25+.35*room)*smoothstep(.52,.62,room);
 }
`;

export function installCampusGlazing(materials){
 const level={value:0};
 for(const m of materials){
  if(!m.isMeshStandardMaterial)continue;
  // Towers already use the avenue shader for their occupied windows.
  if(m.name==='apartment glazing'){m.roughness=.31;continue;}
  if(m.name!=='fumed glass')continue;
  m.roughness=.27;
  const compile=m.onBeforeCompile,key=m.customProgramCacheKey()+'|classroom-glass-v1';
  m.customProgramCacheKey=()=>key;
  m.onBeforeCompile=function(shader,renderer){
   compile.call(this,shader,renderer);
   shader.uniforms.uRoomLevel=level;
   shader.vertexShader='varying vec3 vCampusPane;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+paneVertex);
   shader.fragmentShader='varying vec3 vCampusPane; uniform float uRoomLevel;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+paneFragment);
  };
  m.needsUpdate=true;
 }
 // The night sign curve already fades through dusk and switches off in 2126.
 return value=>{level.value=value;};
}
