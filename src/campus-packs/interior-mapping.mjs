import { classroomAtlas } from './classroom-atlas.mjs';

// Block B uses the integer part of U for the room, its fractional part
// for continuous wall coordinates, including the gaps hidden by mullions.
export function roomPane(i,n,w,h,room) {
 const pitch=w/n;
 return [2+room+.5+(i*pitch-w*.5+.008)/4.8,.55-(h-.035)/6.6,
  (pitch-.016)/4.8,(h-.035)/3.3];
}

const transomVertex = `
 vRoomPane=vec3(uv,0.);
 #ifdef USE_INSTANCING
  vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  float width=abs(normal.x)>.5?size.z:size.x;
  if(width>.85 && size.y>1.2 && abs(normal.y)<.1){
   vRoomPane.z=fract(dot(instanceMatrix[3].xz,vec2(.37,.19)))+.01;
   vRoomSize=clamp(vec2(width,size.y),vec2(1.),vec2(4.,3.));
  }
 #endif`;
const transomMask = `
 vec2 borders=min(uvRoom,1.-uvRoom);
 float frame=min(min(borders.x,borders.y),min(abs(uvRoom.x-.5),abs(uvRoom.y-.78)));
 clarity*=smoothstep(.028,.05,frame);
 uvRoom=vec2(.5,.53)+(uvRoom-.5)*vRoomSize/vec2(4.8,3.3);`;

// Trace in metres in the local frame of a facade, then intersect a box
// and one mid-depth cutout. No geometry, scene copy or per-frame updates.
const roomFragment = `
{
 vec2 uvRoom=vRoomPane.xy;
 float clarity=1.-smoothstep(11.,32.,length(vViewPosition));
 #ifdef ROOM_TRANSOM
 ${transomMask}
 #endif
 if(vRoomPane.z>0. && clarity>0.){
  vec3 eye=vViewPosition*mat3(viewMatrix);
  vec3 outward=normal*mat3(viewMatrix);
  float facing=max(.01,dot(eye,outward));
  vec2 slope=-vec2(dot(eye,cross(vec3(0.,1.,0.),outward)),eye.y)/facing;
  clarity*=smoothstep(.15,.65,facing/length(eye));
  vec2 delta=slope*vec2(3.65/4.8,3.65/3.3);
  vec2 limits=mix(uvRoom,1.-uvRoom,step(vec2(0.),delta))/max(abs(delta),vec2(.00001));
  float depth=min(1.,min(limits.x,limits.y));
  vec2 hit=uvRoom+depth*delta;
  float seed=fract(vRoomPane.z*.618);
  vec3 room;
  if(depth>=1.){
   room=texture2D(uClassroom,vec2(hit.x,.006+hit.y*.488)).rgb;
  }else if(limits.x<limits.y){
   // Return walls with a dado rail and pin boards.
   room=mix(vec3(.106,.168,.17),vec3(.46,.421,.31),smoothstep(.33,.344,hit.y));
   vec2 board=abs(vec2(depth-.5,hit.y-.57));
   if(board.x<.265 && board.y<.16){
    room=vec3(.23,.109,.043);
    if(board.y<.11 && board.x<.22 && fract(depth*9.)>.19) room=vec3(.56,.526,.37);
   }
  }else{
   vec2 grid=fract(vec2(hit.x*6.,depth*5.));
   float seam=smoothstep(.0,.028,min(grid.x,grid.y));
   room=(hit.y>.5?vec3(.50,.51,.48):vec3(.20,.18,.135))*(.74+.26*seam);
   if(hit.y>.5 && abs(fract(depth*3.)-.5)<.075 && abs(fract(hit.x*2.)-.5)<.275)
    room=vec3(2.4,2.47,2.31);
  }
  float corners=min(min(hit.x,1.-hit.x),min(hit.y,1.-hit.y));
  room*=.62+.38*smoothstep(.0,.37,depth);
  room*=depth>=1.?.69+.31*smoothstep(0.,.16,corners):1.-.28*smoothstep(.83,1.,depth);
  vec2 desk=uvRoom+delta*.435;
  vec4 row=texture2D(uClassroom,vec2(clamp(desk.x,.005,.995),.506+.488*clamp(desk.y,0.,1.)));
  if(depth>.435)room=mix(room,row.rgb,row.a);
  vec3 tint=mix(vec3(.76,.91,1.),vec3(1.,.84,.60),seed);
  // Roller blinds sit just inside the glass. Keep the same height across a bay.
  float rail=seed<.33?.40:(seed>.79?.68:.87);
  float shade=smoothstep(rail-.005,rail+.005,uvRoom.y-.025*slope.y);
  float stripe=fract((uvRoom.y-.025*slope.y-rail)*42.);
  room=mix(room,vec3(.34,.38,.37)*(.66+.34*stripe),shade);
  float level=.15+.18*seed;
  #ifdef KL_GLASS
   level*=mix(1.,seed>.42?.85:.085,uEvening);
  #endif
  float edge=min(min(uvRoom.y,1.-uvRoom.y),min(uvRoom.x,1.-uvRoom.x));
  float reflection=.40+.23*(1.-smoothstep(.15,.47,edge));
  outgoingLight=mix(outgoingLight,outgoingLight*reflection+room*tint*level,clarity);
 }
}`;

export function addInteriors(T, material, transom=false) {
 const compile=material.onBeforeCompile, key=material.customProgramCacheKey();
 material.customProgramCacheKey=()=>key+'|campusDetail-room-'+Number(transom);
 material.onBeforeCompile=function(shader,renderer){
  compile.call(this,shader,renderer);
  if(!shader.vertexShader)return;
  shader.uniforms.uClassroom={value:typeof document==='undefined'?null:classroomAtlas(T)};
  const vary='varying vec3 vRoomPane;'+(transom?'varying vec2 vRoomSize;':'')+'\n';
  const coords=transom?'vRoomSize=vec2(1.);'+transomVertex:
   'vRoomPane=vec3(fract(uv.x),uv.y,max(0.,floor(uv.x)-1.));';
  shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+coords);
  const stage='#include <opaque_fragment>';
  shader.fragmentShader=(transom?'#define ROOM_TRANSOM\n':'')+vary+'uniform sampler2D uClassroom;\n'+
   shader.fragmentShader.replace(stage,roomFragment+'\n'+stage);
 };
 return material;
}
