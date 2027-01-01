import {arena} from './arena-plan.mjs';
import {SKY} from '../sports-plan.mjs';
import {campusProfile} from '../campus-height.mjs';

// Close the open cut through the hollow stadium with a moving section.
// A fixed arc faces the Arena from Gate 1. Only its radius changes.
export function scanSection(T,scene,wave){
 const {front,years}=wave;
 const geo=new T.CylinderGeometry(1,1,1,96,1,true,Math.PI/2,Math.PI);
 const mat=new T.ShaderMaterial({
  uniforms:{
   edge:{value:front},years:{value:years},
   pad:{value:new T.Vector4(arena.x,arena.z,Math.cos(arena.yaw),Math.sin(arena.yaw))},
   floorY:{value:campusProfile(0,0)},height:{value:SKY.roof}
  },
  toneMapped:false,side:T.DoubleSide,
  vertexShader:`
   uniform vec4 edge,pad;
   uniform vec2 years;
   uniform float floorY,height;
   varying vec3 site;
   void main(){
    vec2 p=edge.xy+position.xz*edge.z;
    vec2 local=mat2(pad.z,pad.w,-pad.w,pad.z)*(p-pad.xy);
    float h=(position.y+.5)*(max(years.x,years.y)>1.5?height:8.95);
    site=vec3(local,h);
    gl_Position=projectionMatrix*viewMatrix*vec4(p.x,h+floorY,p.y,1.);
   }`,
  fragmentShader:`
   uniform vec2 years;
   uniform float height;
   varying vec3 site;
   void main(){
    bool full=max(years.x,years.y)>1.5;
    vec2 d=full?max(abs(site.xy)-vec2(4.,24.),0.):max(abs(site.xy)-vec2(13.,26.),0.);
    float border=(full?21.:6.)-length(d);
    if(border<0.)discard;
    vec2 grid=vec2((site.x+.53*site.y)/3.,site.z/4.1);
    vec2 line=abs(fract(grid+.5)-.5)/max(fwidth(grid),vec2(.001));
    float beams=1.-smoothstep(.18,1.,min(line.x,line.y));
    float lip=min(border,min(site.z,(full?height:8.95)-site.z));
    vec3 ink=mix(vec3(.006,.075,.26),vec3(.015,.33,.62),.5+.5*sin(site.z*.42));
    gl_FragColor=vec4(ink+vec3(.08,.62,1.)*(.41*beams+exp(-abs(lip)*1.22)),1.);
    #include <colorspace_fragment>
   }`
 });
 const arc=new T.Mesh(geo,mat);
 arc.name='Arena · scan cross section';
 // Precompile with the overview. Never submit geometry outside the sweep.
 arc.frustumCulled=false;geo.setDrawRange(0,0);
 scene.add(arc);
 return ()=>{arc.visible=front.w>0&&front.z>0&&front.z<121;if(arc.visible)geo.setDrawRange(0,geo.index.count);};
}
