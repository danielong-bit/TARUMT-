import { SKY } from "./sports-plan.mjs";
const footprint = `
float ovalRadius(vec2 p) {
 return length(vec2(p.x,max(abs(p.y)-${SKY.halfStraight},0.)));
}
float rubberMask(vec2 p){
 float r=ovalRadius(p);
 return smoothstep(${SKY.inner - 0.07},${SKY.inner},r) *
    (1.-smoothstep(${SKY.inner + SKY.laneWidth * SKY.lanes},${SKY.inner + SKY.laneWidth * SKY.lanes + 0.07},r));
}
`;
function fitRain(T, mirror, grain) {
 const street = mirror.geometry, track = new T.PlaneGeometry(40, 65), mat = mirror.material;
  return Object.assign(mat.uniforms, { onDeck: { value: !1 }, rainField: { value: grain } }), mat.fragmentShader = mat.fragmentShader.replace("void main() {", `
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
 `), (enabled, height) => {
  mat.uniforms.onDeck.value = enabled, mirror.geometry = enabled ? track : street, enabled && (mirror.position.set(0, height + SKY.slab + 0.023, 0), mirror.rotation.set(-Math.PI / 2, 0, 0), mirror.scale.setScalar(1), mirror.visible = !0, mat.uniforms.opacity.value = 1);
 };
}
function standLights(T, arena) {
 const coords = [], fixtures = /* @__PURE__ */ new Set(); arena.traverse((o) => { o.material?.name === "Arena \xB7 east grandstand / sealed stair luminaires" && fixtures.add(o.material); });
 for (let i = -3; i <= 3; i++) coords.push(23.31, SKY.slab + 5.386, i * 4.85); const positions = new T.BufferGeometry(); positions.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
 const power = { value: 1 }, pixels = { value: 540 }, halos = new T.Points(positions, new T.ShaderMaterial({
  transparent: !0, depthWrite: !1, blending: T.AdditiveBlending, uniforms: { power, pixels },
    vertexShader: `uniform float pixels;
   void main(){
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    gl_PointSize=clamp(pixels*projectionMatrix[1][1]*.73/max(gl_Position.w,.1),2.,200.);
   }`,
    fragmentShader: `uniform float power;
   void main(){
    vec2 uv=gl_PointCoord-.5;
    float r=length(uv);
    float halo=exp(-r*8.)*(1.-smoothstep(.32,.5,r));
    float core=exp(-length(uv*vec2(.62,1.8))*46.);
    gl_FragColor=vec4(vec3(1.,.43,.105)*halo*.4+vec3(3.2,1.86,.74)*core,power);
   }`
 })); let lastEm = -1; return halos.name = "Sky Field \xB7 under-canopy lamps", arena.add(halos), (evening, era, onRoof, height) => {
  const em = (evening ? 1.96 : 0.84) * (1 - era);
  if (em !== lastEm) { lastEm = em; for (const m of fixtures) m.emissiveIntensity = em; }
  halos.visible = evening && onRoof && era < 0.98, power.value = 1 - era, pixels.value = height;
 };
}
export { fitRain, footprint, standLights };
