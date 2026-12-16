import {SKY} from './sports-plan.mjs';

// PlaneGeometry faces +Z. After the quarter-turn its local Y points north.
// Use the same stadium distance as the paint and footstep systems.
export const footprint = `
float ovalRadius(vec2 p) {
 return length(vec2(p.x,max(abs(p.y)-${SKY.halfStraight},0.)));
}
float rubberMask(vec2 p){
 float r=ovalRadius(p);
 return smoothstep(${SKY.inner-.07},${SKY.inner},r) *
    (1.-smoothstep(${SKY.inner+SKY.laneWidth*SKY.lanes},${SKY.inner+SKY.laneWidth*SKY.lanes+.07},r));
}
`;

// The original street and library puddles and the track are mutually
// exclusive. Keep one virtual camera, depth buffer and colour target.
export function fitRain(T,mirror,grain) {
 const street=mirror.geometry,track=new T.PlaneGeometry(40,65);
 const mat=mirror.material;
 Object.assign(mat.uniforms,{onDeck:{value:false},rainField:{value:grain}});
 mat.fragmentShader=mat.fragmentShader.replace('void main() {',`
 uniform bool onDeck;
 uniform sampler2D rainField;
 ${footprint}
 void main() {
 if(onDeck){
   vec2 p=patchUv*vec2(1.,-1.);
   float ring=rubberMask(p);
   if(ring<.001)discard;
   vec3 low=texture2D(rainField,p*vec2(.17,.29)).rgb;
   vec3 high=texture2D(rainField,p*.71+low.rr*.07).rgb;
   float wet=smoothstep(.40,.64,.59*low.r+.25*high.r+.16*high.g);
   vec2 wind=vec2(sin(42.*p.y+low.r*13.+ripple),cos(60.*p.x+high.r*6.-ripple));
   vec2 shift=((high.gb-.5)*.019+wind*.0014)*(1.2-.72*wet);
   vec2 uv=clamp(vUv.xy/vUv.w+shift,.002,.998);
   vec3 light=texture2D(tDiffuse,uv).rgb;
   light=.54*light+.23*(texture2D(tDiffuse,uv+vec2(0.,.005)).rgb+texture2D(tDiffuse,uv-vec2(0.,.005)).rgb);
   float grazing=smoothstep(1.,10.,length(cameraPosition.xz-p));
   float sheen=(.094+.55*wet)*(.48+.52*grazing)*(.53+.78*high.g+.16*high.b);
   gl_FragColor=vec4(light*vec3(1.09,.94,.86),ring*sheen*opacity);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   return;
 }
 `);
 return (enabled,height)=>{
   mat.uniforms.onDeck.value=enabled;
   mirror.geometry=enabled?track:street;
   if(enabled){
     mirror.position.set(0,height+SKY.slab+.023,0);
     mirror.rotation.set(-Math.PI/2,0,0);
     mirror.scale.setScalar(1);
     mirror.visible=true;
     mat.uniforms.opacity.value=1;
   }
 };
}

// Camera-facing glow confined to the seven actual canopy downlights.
// The depth test still lets the brick return and roof beams occlude them.
export function standLights(T,arena) {
 const coords=[],fixtures=new Set();
 arena.traverse(o=>{
   if(o.material?.name==='Arena · east grandstand / sealed stair luminaires')fixtures.add(o.material);
 });
 for(let i=-3;i<=3;i++)coords.push(23.31,SKY.slab+5.386,i*4.85);
 const positions=new T.BufferGeometry();
 positions.setAttribute('position',new T.Float32BufferAttribute(coords,3));
 const power={value:1},pixels={value:540};
 const halos=new T.Points(positions,new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{power,pixels},
  vertexShader:`uniform float pixels;
   void main(){
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    gl_PointSize=clamp(pixels*projectionMatrix[1][1]*.73/max(gl_Position.w,.1),2.,200.);
   }`,
  fragmentShader:`uniform float power;
   void main(){
    vec2 uv=gl_PointCoord-.5;
    float r=length(uv);
    float halo=exp(-r*8.)*(1.-smoothstep(.32,.5,r));
    float core=exp(-length(uv*vec2(.62,1.8))*46.);
    gl_FragColor=vec4(vec3(1.,.43,.105)*halo*.4+vec3(3.2,1.86,.74)*core,power);
   }`
 }));
 halos.name='Sky Field · under-canopy lamps';
 arena.add(halos);
 return (evening,era,onRoof,height)=>{
   for(const m of fixtures)m.emissiveIntensity=(evening?1.96:.84)*(1-era);
   halos.visible=evening&&onRoof&&era<.98;
   power.value=1.-era;pixels.value=height;
 };
}

// Wind carries blossoms out from the ruined east return. Anchor each spray at
// the stem, never at the centre of the transparent atlas. All offsets are
// relative to the raised arena, including the resting petals.
export function reclaimStand(T,arena,sprig,flowers,petal,lite,reduce){
 let seed=2126;
 const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const n=lite?62:136,N=lite?160:515,H=SKY.slab;
 const tree=new T.InstancedMesh(sprig,flowers,n);
 const drift=new T.InstancedMesh(petal,new T.MeshBasicMaterial({side:T.DoubleSide}),N);
 const o=new T.Object3D(),c=new T.Color();
 const stems=[];
 for(let i=0;i<n;i++){
   const front=i%4===0,ledge=i%4===1;
   const x=front?20.77+rnd()*6.8:20.41,z=front?20.01:ledge?16+rnd()*3.6:-14.8+rnd()*29.4;
   const y=H+(front||ledge?3.83:6.12);
   const w=(front||ledge?1.9:1.45)*(.48+1.35*rnd());
   o.position.set(x,y,z);
   o.rotation.set(rnd()*.98-.49,front?rnd()*2-1:-.44-rnd()*2.55,(i%5===0?.32:-1.34)+rnd()*1.5-.75,'YXZ');
   o.scale.set(w,w*.665,w);o.updateMatrix();stems.push([o.position.clone(),o.quaternion.clone(),w]);
   tree.setColorAt(i,c.setScalar(.58+rnd()*1.4));
 }
 const windSeeds=Array.from({length:N},(_,i)=>{
   drift.setColorAt(i,c.set(['#ff899b','#ffe1b6','#ee6486','#aa435f','#ffb2ae'][i%5]));
   return [rnd(),rnd()*6.28,.04+rnd()*.046,.017+rnd()*.041,8+rnd()*21];
 });
 tree.receiveShadow=true;tree.frustumCulled=drift.frustumCulled=false;
 arena.add(tree,drift);
 let previous=-1;
 return (on,t,era)=>{
   const k=T.MathUtils.smoothstep(era,.1,.99);
   tree.visible=drift.visible=on&&k>0;
   if(!tree.visible||reduce&&k===previous)return;
   previous=k;
   if(reduce)t=0;
   for(let i=0;i<n;i++){
     const [p,q,w]=stems[i];
     o.position.copy(p);o.quaternion.copy(q);o.rotateZ(.034*Math.sin(t*1.64+p.z*.65));
     o.scale.set(k*w,k*w*.665,k*w);o.updateMatrix();tree.setMatrixAt(i,o.matrix);
   }
   for(let i=0;i<N;i++){
     const [phase,angle,speed,r,z]=windSeeds[i];
     const settled=i%3===0,u=settled?phase:(phase+t*speed)%1,a=t*1.3+angle;
     const x=20.26-u*13.2+(settled?0:Math.sin(a)*.74);
     const h=settled?.034:.04+(1.-u)*(5.2+.8*Math.cos(a));
     o.position.set(x,H+h,z+u*3.5+(settled?0:Math.sin(a*.67)*1.55));
     o.rotation.set(settled?-1.57:a*1.38,angle,settled?0:a*.82,'YXZ');
     o.scale.setScalar(r*k*(settled?1:Math.min(1,u*8,(1-u)*13)));
     o.updateMatrix();drift.setMatrixAt(i,o.matrix);
   }
   tree.instanceMatrix.needsUpdate=drift.instanceMatrix.needsUpdate=true;
 };
}
