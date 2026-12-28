// Fade only fragments in front of the walker, not every instance that
// happens to share a campus material. The same ordered coverage is used
// for both faces of a wall and for overlapping layers of leaves.
const header=`
uniform vec4 uSightEye;
uniform vec4 uSightPixels;
uniform vec4 uSightBody;
uniform float uSightFloor;
`;
const cut=`
if(uSightEye.w>0.0 && gl_FragCoord.w>uSightEye.w && all(lessThan(abs(cameraPosition-uSightEye.xyz),vec3(.001))) && WALK_FACE){
 vec2 ray=gl_FragCoord.xy*uSightPixels.xy-uSightPixels.zw;
 float t=clamp((ray.y-uSightBody.x)/max(.001,uSightBody.y-uSightBody.x),0.,1.);
 float actorDepth=mix(uSightBody.z,uSightBody.w,t);
 vec2 delta=vec2(ray.x,ray.y-mix(uSightBody.x,uSightBody.y,t))*actorDepth;
 // Dot the view ray with transformed world-up to recover height.
 // This also works on road meshes with shared building materials.
 float altitude=cameraPosition.y+dot(viewMatrix[1].xyz,vec3(ray,-1.))/gl_FragCoord.w;
 delta.x*=1.10;
 float d2=dot(delta,delta);
 if(altitude>uSightFloor && d2<1.0 && gl_FragCoord.w*(actorDepth-.12)>1.0){
  // Keep the center clear. Restrict stable screen-space stippling
  // to a narrow transition ring, even for many layers of foliage.
  if(d2<.59)discard;
  float hole=1.-smoothstep(.59,1.,d2);
  vec2 pixel=floor(gl_FragCoord.xy);
  float threshold=fract(52.982*fract(dot(pixel,vec2(.06711056,.00583715))));
  if(threshold<hole)discard;
 }
}
`;

export function installCutaway(T,roots){
 const originals=new Map(),eye=new T.Vector4(0,0,0,0),pixels=new T.Vector4(),body=new T.Vector4();
 const uniforms={uSightFloor:{value:0},uSightEye:{value:eye},uSightPixels:{value:pixels},uSightBody:{value:body}};
 const a=new T.Vector3(),b=new T.Vector3(),size=new T.Vector2();
 function bind(m){
  if(!m||originals.has(m)||!(m.isMeshStandardMaterial||m.isMeshLambertMaterial||m.isMeshPhongMaterial||m.isMeshBasicMaterial))return;
  const old=m.onBeforeCompile,cache=m.customProgramCacheKey;
  const trees=/monsoon|tree|foliage|leaf|leaves|shrub|verge|fern|palm|hedge|grass/i.test(m.name);
  const solid=/\b(?:asphalt|pavement|floor|stairs?|treads?|road|roadway|shuttle|coach|bus)\b/i.test(m.name);
  const key=cache.call(m)+'|walk-cut-'+(solid?'solid':trees?'plant':'wall');
  originals.set(m,{old,cache});
  m.onBeforeCompile=function(shader,renderer){
   old.call(this,shader,renderer);
   // Materials may be shared by walls and ramps. Use the geometric
   // normal before normal mapping so horizontal faces stay intact.
   const lit=!trees&&!solid&&shader.fragmentShader.includes('#include <normal_fragment_begin>');
   const point=lit?'#include <normal_fragment_begin>':'#include <clipping_planes_fragment>';
   if(!shader.fragmentShader.includes(point))return;
   Object.assign(shader.uniforms,uniforms);
   const face=lit?'abs(dot(normal,viewMatrix[1].xyz))<.72':'true';
   shader.fragmentShader=header+(solid?shader.fragmentShader:shader.fragmentShader.replace(point,point+cut.replace('WALK_FACE',face)));
  };
  m.customProgramCacheKey=()=>key;
  m.needsUpdate=true;
 }
 for(const root of roots)root.traverse(o=>{
  if(!o.isMesh||o.isSkinnedMesh)return;
  if(Array.isArray(o.material))o.material.forEach(bind);else bind(o.material);
 });
 return {
  update(renderer,camera,p,active){
   if(!active){eye.w=0;return;}
   uniforms.uSightFloor.value=p.y+.115;
   camera.updateMatrixWorld();
   renderer.getDrawingBufferSize(size);
   const proj=camera.projectionMatrix.elements;
   pixels.set(2/(size.x*proj[0]),2/(size.y*proj[5]),1/proj[0],1/proj[5]);
   a.set(p.x,p.y+.24,p.z).applyMatrix4(camera.matrixWorldInverse);
   b.set(p.x,p.y+1.85,p.z).applyMatrix4(camera.matrixWorldInverse);
   body.set(-a.y/a.z,-b.y/b.z,-a.z,-b.z);
   eye.copy(camera.position);eye.w=1/Math.max(.01,-a.z,-b.z);
  },
  dispose(){
   for(const [m,{old,cache}] of originals){
    m.onBeforeCompile=old;m.customProgramCacheKey=cache;m.needsUpdate=true;
   }
   originals.clear();
  }
 };
}

// Only a student's own copy is affected. The same GLB materials are used
// by the player, cafeteria visitors and non-obstructing students.
export function betweenPlayerAndEye(actor,p,camera){
 const c=camera.position,dx=c.x-p.x,dz=c.z-p.z;
 const denom=dx*dx+dz*dz;
 if(denom<.01)return false;
 const x=actor.x-p.x,z=actor.z-p.z,t=(dx*x+dz*z)/denom;
 if(t<=0||t>1.10||(x-dx*t)**2+(z-dz*t)**2>.53**2)return false;
 const line=p.y+.86+t*(c.y-p.y-.86);
 return actor.y<line+.30&&actor.y+1.80>line-.35;
}

export function studentFade(){
 const copies=new Map();
 let parts=null,weight=0,owner=null;
 function reset(){
  if(parts)for(const {mesh,base} of parts)mesh.material=base;
  parts=null;weight=0;owner=null;
 }
 return {
  reset,
  update(root,blocked,dt,reduce){
   if(owner&&owner!==root)reset();
   if(!blocked&&!parts)return;
   weight=blocked?1:reduce?0:Math.max(0,weight-dt/.30);
   if(!weight){reset();return;}
   if(!parts){
    parts=[];owner=root;
    function clone(base){
     let ghost=copies.get(base);
     if(!ghost){
      ghost=base.clone();ghost.transparent=true;ghost.depthWrite=false;
      copies.set(base,ghost);
     }
     return ghost;
    }
    root.traverse(mesh=>{
     if(!mesh.isMesh||!mesh.material)return;
     const base=mesh.material;
     mesh.material=Array.isArray(base)?base.map(clone):clone(base);
     parts.push({mesh,base});
    });
   }
   for(const [base,ghost] of copies)ghost.opacity=base.opacity*(1-.88*weight);
  },
  dispose(){reset();for(const m of copies.values())m.dispose();copies.clear();}
 };
}

// A small silhouette pass draws only the local rig, never a second copy
// of the campus. No GPU readback. Reuse its actual pose and skin bindings.
export function playerOutline(T,scene,reduce){
 let target,quad,mask,ink,weight=0,coach=false;
 function init(){
  target=new T.WebGLRenderTarget(1,1,{depthBuffer:false,generateMipmaps:false});
  mask=new T.Scene();mask.background=new T.Color(0);
  ink=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false,side:T.DoubleSide,depthTest:false,depthWrite:false});
  mask.overrideMaterial=ink;
  const material=new T.ShaderMaterial({
   transparent:true,depthWrite:false,toneMapped:false,
   uniforms:{silhouette:{value:target.texture},pixel:{value:new T.Vector2()},eye:{value:new T.Vector3()},
    crop:{value:new T.Vector2()},intensity:{value:0},zMask:{value:0},fill:{value:0}},
   vertexShader:`
    uniform vec3 eye;uniform vec2 crop;uniform float zMask;varying vec2 maskUv;
    void main(){
     vec2 clip=position.xy*crop+vec2(0.,crop.y-1.);
     maskUv=clip*.5+.5;
     gl_Position=distance(cameraPosition,eye)<.002?vec4(clip,zMask,1.):vec4(3.,3.,0.,1.);
    }`,
   fragmentShader:`
    uniform sampler2D silhouette;uniform vec2 pixel;uniform float intensity,fill;varying vec2 maskUv;
    void main(){
     float a=texture2D(silhouette,maskUv).r;
     float x=texture2D(silhouette,maskUv+vec2(pixel.x,0.)).r;
     float y=texture2D(silhouette,maskUv-vec2(pixel.x,0.)).r;
     float z=texture2D(silhouette,maskUv+vec2(0.,pixel.y)).r;
     float w=texture2D(silhouette,maskUv-vec2(0.,pixel.y)).r;
     // Include the center for narrow details (strands and fingertips).
     float edge=smoothstep(.04,.90,max(a,max(max(x,y),max(z,w)))-min(a,min(min(x,y),min(z,w))));
     float opacity=intensity*max(edge*.96,a*fill);
     if(opacity<.01)discard;
     gl_FragColor=vec4(mix(vec3(.035,.58,.64),vec3(.76,1.,.98),edge),opacity);
     #include <colorspace_fragment>
    }`
  });
  quad=new T.Mesh(new T.PlaneGeometry(2,2),material);
  quad.name='Walker · occlusion outline';quad.frustumCulled=false;quad.renderOrder=990;
  scene.add(quad);
 }
 const center=new T.Vector3();
 return {
  update(renderer,camera,view,dt){
   const block=view.occluder;
   if(block){weight=1;coach=block==='coach';}
   else weight=!view.active||reduce?0:Math.max(0,weight-dt/.30);
   if(weight<.001){if(quad)quad.visible=false;return;}
   if(!target)init();
   const h=Math.min(512,Math.round(576/Math.max(1,camera.aspect))),w=Math.max(1,Math.round(h*camera.aspect));
   target.setSize(w,h);
   const u=quad.material.uniforms;
   u.eye.value.copy(camera.position);u.pixel.value.set(.86/w,.86/h);
   u.intensity.value=weight*(coach?1:.82);u.fill.value=coach ? .30 : 0;
   // A coach remains opaque. Only pixels with nearer geometry receive
   // the silhouette, so a partial obstruction doesn't tint the visible body.
   center.copy(view.body.position);center.y+=.90;center.applyMatrix4(camera.matrixWorldInverse);
   center.z=Math.min(-camera.near,center.z+.45);
   const lens=camera.projectionMatrix.elements;
   u.crop.value.set(Math.min(1,lens[0]*.87/-center.z),.71);
   u.zMask.value=center.applyMatrix4(camera.projectionMatrix).z;
   quad.material.depthFunc=coach?T.GreaterDepth:T.AlwaysDepth;
   quad.visible=true;
   const previous=renderer.getRenderTarget();
   // Borrow the existing rig for this synchronous pass. Its real parent
   // remains the scene, with an identity world transform.
   mask.children.push(view.body);
   try{renderer.setRenderTarget(target);renderer.render(mask,camera);}
   finally{mask.children.pop();renderer.setRenderTarget(previous);}
  },
  dispose(){
   if(!quad)return;
   quad.removeFromParent();quad.geometry.dispose();quad.material.dispose();target.dispose();ink.dispose();
  }
 };
}
