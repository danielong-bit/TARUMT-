import {filmBudget} from './film-budget.mjs';
function cameraFilm(T, renderer, camera, { lite } = {}) {
 if (lite || !renderer.extensions.has("EXT_color_buffer_float")) return null;
 const budget=filmBudget();
 const rt = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: !0, stencilBuffer: !1 });
 rt.depthTexture = new T.DepthTexture(1, 1, T.UnsignedIntType);
 const ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), screen = new T.Scene(), vertex = new T.PlaneGeometry(2, 2), surface = new T.Mesh(vertex); surface.frustumCulled = !1, screen.add(surface);
 const vertexShader = "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}";
 let history = [new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, depthBuffer: !1 }), new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, depthBuffer: !1 })], i = 0, initialized = !1;
 const bloomOpts = { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: !1, stencilBuffer: !1 };
 const bloomA = new T.WebGLRenderTarget(1, 1, bloomOpts), bloomB = new T.WebGLRenderTarget(1, 1, bloomOpts);
 // Only AO and shaft brightness are consumed. EXT_color_buffer_float,
 // checked above, makes RG16F renderable without two unused channels.
 const fxHalf = new T.WebGLRenderTarget(1, 1, { ...bloomOpts, format: T.RGFormat });
 const fxPass = new T.ShaderMaterial({ vertexShader, depthTest: !1, depthWrite: !1, toneMapped: !1, uniforms: {
  colorTex: { value: rt.texture }, dep: { value: rt.depthTexture }, size: { value: new T.Vector2(1, 1) }, zRange: { value: new T.Vector2(camera.near, camera.far) },
  sunUV: { value: new T.Vector3() }, sw: { value: 0 }, power: { value: 1 }
 }, fragmentShader: `
varying vec2 vUv;uniform sampler2D colorTex,dep;uniform vec2 size,zRange;uniform vec3 sunUV;uniform float sw,power;
float depth(vec2 uv){float n=zRange.x,f=zRange.y;float z=texture2D(dep,uv).r;return n*f/max(.00001,f-z*(f-n));}
vec3 sane(vec3 c){return vec3((c.r>0.&&c.r<65000.)?min(c.r,16.):0.,(c.g>0.&&c.g<65000.)?min(c.g,16.):0.,(c.b>0.&&c.b<65000.)?min(c.b,16.):0.);}
void main(){
 vec2 px=1./size;
 float z=depth(vUv),ao=0.;
 // Opposite-sided samples reject a constant depth slope, to retain planar paving.
 float rad=clamp(58./max(2.,z),1.4,13.0)*max(1.,size.y/1100.);
 if(z<76.){
  int taps=power<.65?2:4;
  for(int j=0;j<4;j++){
   if(j>=taps)break;
   float a=(float(j)+.5)*.785398;vec2 d=vec2(cos(a),sin(a))*rad*px;
   float q=depth(vUv+d),r=depth(vUv-d),t=min(q,r);
   float diff=max(0.,z-t);
   float local=.014+z*.0054;
   float bend=max(0.,z-(q+r)*.5);
   ao+=smoothstep(local,local*4.,diff)*smoothstep(local*.14,local*.99,bend)*(1.-smoothstep(.39,1.35,diff));
  }
 }
 float aoFactor=1.-min(.34,ao*(power<.65?.207:.104))*power;
 float rays=0.;
 if(sunUV.z>0.&&sw>.01){
  vec2 delta=sunUV.xy-vUv;
  float rayMask=exp(-3.6*length(delta))*smoothstep(1.,8.,z);
  if(rayMask>.004){
   int steps=power<.65?6:12;
   float stepW=power<.65?2.:1.;
   for(int i=0;i<12;i++){
    if(i>=steps)break;
    vec2 probe=vUv+delta*((float(i)+.5)/float(steps));
    float openSky=smoothstep(150.,420.,depth(probe));
    if(openSky>0.0)rays+=openSky*min(1.,sane(texture2D(colorTex,probe).rgb).r*.7);
   }
   rays*=stepW*.0035*sw*sunUV.z*rayMask;
  }
 }
 gl_FragColor=vec4(aoFactor,rays,0.,1.);
}` });
 const bloomExtract = new T.ShaderMaterial({ vertexShader, depthTest: !1, depthWrite: !1, toneMapped: !1, uniforms: {
  colorTex: { value: rt.texture }, px: { value: new T.Vector2(1, 1) }
 }, fragmentShader: `
varying vec2 vUv;uniform sampler2D colorTex;uniform vec2 px;
vec3 sane(vec3 c){return vec3((c.r>0.&&c.r<65000.)?min(c.r,16.):0.,(c.g>0.&&c.g<65000.)?min(c.g,16.):0.,(c.b>0.&&c.b<65000.)?min(c.b,16.):0.);}
vec3 hot(vec2 p){
 vec3 c=sane(texture2D(colorTex,clamp(p,vec2(.001),vec2(.999))).rgb);
 float luma=dot(c,vec3(.2126,.7152,.0722));
 float peak=max(c.r,max(c.g,c.b));
 float energy=max(luma,peak*.80);
 return c*smoothstep(1.32,2.65,energy);
}
void main(){
 vec2 h=px*.5;
 vec3 c=(hot(vUv+vec2(-h.x,-h.y))+hot(vUv+vec2(h.x,-h.y))+hot(vUv+vec2(-h.x,h.y))+hot(vUv+vec2(h.x,h.y)))*.25;
 gl_FragColor=vec4(sane(c),1.);
}` }), bloomBlur = new T.ShaderMaterial({ vertexShader, depthTest: !1, depthWrite: !1, toneMapped: !1, uniforms: {
  tex: { value: bloomA.texture }, dir: { value: new T.Vector2(1, 0) }, compact: { value: false }
 }, fragmentShader: `
varying vec2 vUv;uniform sampler2D tex;uniform vec2 dir;uniform bool compact;
void main(){
 if(compact){
  // Linear sampling spreads the two side taps over adjacent texels.
  vec3 c=texture2D(tex,vUv).rgb*.4;
  c+=(texture2D(tex,vUv+dir).rgb+texture2D(tex,vUv-dir).rgb)*.3;
  gl_FragColor=vec4(c,1.);
  return;
 }
 vec3 c=texture2D(tex,vUv).rgb*.22;
 // Combine the .19 and .13 weights using the sampler's linear filter.
 vec2 nearTap=dir*1.40625;
 c+=(texture2D(tex,vUv+nearTap).rgb+texture2D(tex,vUv-nearTap).rgb)*.32;
 c+=(texture2D(tex,vUv+dir*3.).rgb+texture2D(tex,vUv-dir*3.).rgb)*.07;
 gl_FragColor=vec4(c,1.);
}` });
 const meter = new T.ShaderMaterial({ vertexShader, depthTest: !1, depthWrite: !1, toneMapped: !1, uniforms: {
  colorTex: { value: rt.texture }, prev: { value: null }, dt: { value: 0 }, fresh: { value: 1 }
  }, fragmentShader: `
varying vec2 vUv;uniform sampler2D colorTex,prev;uniform float dt,fresh;
vec3 sane(vec3 c){return vec3((c.r>0.&&c.r<65000.)?min(c.r,16.):0.,(c.g>0.&&c.g<65000.)?min(c.g,16.):0.,(c.b>0.&&c.b<65000.)?min(c.b,16.):0.);}
void main(){
 float accum=0.; float den=0.;
 for(int y=0;y<5;y++)for(int x=0;x<7;x++){
  vec2 uv=vec2(.077+float(x)*.141,.092+float(y)*.194);
  float g=dot(sane(texture2D(colorTex,uv).rgb),vec3(.2126,.7152,.0722));
  float w=1.-.69*min(1.,length((uv-.5)*1.35));
  accum+=log(max(.045,min(g,2.2)))*w;den+=w;
 }
 float dest=clamp(.30/exp(accum/den),.77,1.29), rawPrior=texture2D(prev,vec2(.5)).x;
 float prior=(rawPrior>=.77&&rawPrior<=1.29)?rawPrior:1.;
 float f=mix(1.-exp(-min(dt,.08)*1.86),1.,fresh);
 gl_FragColor=vec4(mix(prior,dest,f),0.,0.,1.);
}` }), composite = new T.ShaderMaterial({ vertexShader, depthTest: !1, depthWrite: !1, toneMapped: !1, uniforms: {
  colorTex: { value: rt.texture }, fxTex: { value: fxHalf.texture }, meterTex: { value: null }, bloomTex: { value: bloomA.texture }, size: { value: new T.Vector2() },
  sceneExposure: { value: 1 }, evening: { value: 0 }, gradeStrength: { value: 0 }, gradeWarmth: { value: 1 }, gradeNight: { value: 0 }, gradeShafts: { value: 0 }, gradeClarity: { value: 0 },
  blend: { value: 0 }, power: { value: 1 }
  }, fragmentShader: `
varying vec2 vUv;uniform sampler2D colorTex,fxTex,meterTex,bloomTex;uniform vec2 size;uniform float sceneExposure,blend,power,evening,gradeStrength,gradeWarmth,gradeNight,gradeShafts,gradeClarity;
bool ok1(float v){return v>=0.&&v<65000.;}
bool ok3(vec3 c){return ok1(c.r)&&ok1(c.g)&&ok1(c.b);}
vec3 sane(vec3 c){return vec3((c.r>0.&&c.r<65000.)?min(c.r,16.):0.,(c.g>0.&&c.g<65000.)?min(c.g,16.):0.,(c.b>0.&&c.b<65000.)?min(c.b,16.):0.);}
vec3 aces(vec3 c){return clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);}
void main(){
 // The scene target is already the size of the final buffer. Sample texel
 // centres so tiny lettering and foliage survive the final colour grade.
 vec2 uv=vUv,px=1./size;
 vec3 raw=texture2D(colorTex,uv).rgb;
 vec3 color;
 if(ok3(raw)){
  color=min(raw,vec3(16.));
 }else{
  vec3 acc=vec3(0.);float wt=0.;
  vec3 n0=texture2D(colorTex,clamp(uv+vec2(px.x,0.),vec2(.0002),vec2(.9998))).rgb;if(ok3(n0)){acc+=min(n0,vec3(16.));wt+=1.;}
  vec3 n1=texture2D(colorTex,clamp(uv-vec2(px.x,0.),vec2(.0002),vec2(.9998))).rgb;if(ok3(n1)){acc+=min(n1,vec3(16.));wt+=1.;}
  vec3 n2=texture2D(colorTex,clamp(uv+vec2(0.,px.y),vec2(.0002),vec2(.9998))).rgb;if(ok3(n2)){acc+=min(n2,vec3(16.));wt+=1.;}
  vec3 n3=texture2D(colorTex,clamp(uv-vec2(0.,px.y),vec2(.0002),vec2(.9998))).rgb;if(ok3(n3)){acc+=min(n3,vec3(16.));wt+=1.;}
  color=wt>0.?acc/wt:vec3(0.);
 }
 vec2 fx=texture2D(fxTex,uv).rg;
 color*=ok1(fx.x)?clamp(fx.x,0.6,1.0):1.0;
 vec3 bloom=sane(texture2D(bloomTex,uv).rgb*0.407);
 color+=bloom*(1.0+.38*gradeNight)*power;
 float gs=max(gradeStrength,evening);
 if(gs>.001){
   float luma=dot(color,vec3(.21,.72,.07));
   float shade=1.-smoothstep(.035,.48,luma);
   vec3 hiTint=mix(mix(vec3(1.03,.98,.94),vec3(1.02,.94,.94),gradeWarmth),vec3(1.07,.95,.89),gradeNight);
   vec3 loTint=mix(mix(vec3(.75,.88,1.13),vec3(.67,.84,1.15),gradeWarmth),vec3(.80,.91,1.13),gradeNight);
   vec3 graded=color*mix(hiTint,loTint,shade)+mix(vec3(.003,.007,.018),vec3(.004,.009,.024),gradeWarmth)*shade;
   // Preserve crisp contrast and color richness through rain and mist haze.
   if(gradeClarity>.001){
     float gl=dot(graded,vec3(.2126,.7152,.0722));
     vec3 dehazed=mix(vec3(gl),graded,1.+.14*gradeClarity);
     dehazed=max(vec3(0.),(dehazed-vec3(.028*gradeClarity))/(1.-.04*gradeClarity));
     graded=mix(graded,dehazed,gradeClarity);
   }
   graded+=gradeNight*shade*vec3(.002,.003,.004);
   color=mix(color,graded,gs);
   if(ok1(fx.y)&&fx.y>0.0)color+=vec3(1.,.57,.30)*fx.y;
 }
 float rawExp=texture2D(meterTex,vec2(.5)).x;
 float exposure=(rawExp>=.77&&rawExp<=1.29)?rawExp:1.;
 color*=exposure*mix(sceneExposure,.99,blend);
 color=mix(color,color*vec3(1.046,1.009,.937),.20+.31*blend);
 color*=1.-.10*pow(min(1.,length((uv-.5)*vec2(1.16,1.37))),1.85);
 gl_FragColor=vec4(aces(sane(color)),1.);
 #include <colorspace_fragment>
}` }), sz = new T.Vector2();
 let meterFrame = 0, divisor = 0, bScale = 1;
 function resize(tier) {
  renderer.getDrawingBufferSize(sz);
  // Follow the settled drawing-buffer tier, not individual slow frames.
  // Keep the full scene, metering history and final grade independent.
  const next = tier >= 2 ? 4 : tier >= 1 ? 3 : 2;
  if (rt.width !== sz.x || rt.height !== sz.y || next !== divisor) {
   divisor = next;
   rt.setSize(sz.x, sz.y), composite.uniforms.size.value.copy(sz);
   const bw = Math.max(1, Math.floor(sz.x / divisor)), bh = Math.max(1, Math.floor(sz.y / divisor));
   bloomA.setSize(bw, bh), bloomB.setSize(bw, bh), fxHalf.setSize(bw, bh);
   fxPass.uniforms.size.value.copy(sz);
   bloomExtract.uniforms.px.value.set(.5 * divisor / Math.max(1, sz.x), .5 * divisor / Math.max(1, sz.y));
   bloomBlur.uniforms.compact.value = divisor > 2;
   // Approximately preserve screen-space blur variance. The original
   // kernel's second moment is 2.68, the compact one's is 0.60.
   bScale = Math.max(.85, sz.y / 900) * (divisor > 2 ? (2 / divisor) * Math.sqrt(2.68 / .60) : 1);
  }
 }
 function prepare(){
   // Both full-screen passes and half-res bloom/AO/shafts are independent of campus meshes.
   const prior=renderer.getRenderTarget(), priorMaterial=surface.material;
   try{
    const passes=[[bloomExtract,bloomA],[bloomBlur,bloomB],[fxPass,fxHalf],[meter,history[0]],[composite,null]];
    for(const [material,target] of passes){
     surface.material=material;
     renderer.setRenderTarget(target);
     renderer.compile(screen,ortho);
    }
   }finally{
    surface.material=priorMaterial;
    renderer.setRenderTarget(prior);
   }
 }
 // Submit independent effects while the walking geometry is building.
 // The normal prepare call still handles a restored WebGL context.
 if(renderer.isWebGLRenderer&&renderer.extensions.has('KHR_parallel_shader_compile'))prepare();
 return {
  prepare,
  render(scene, { dt, blend, light, grade, fast = !1, power = 1, tier = 0 } = {}) {
   resize(budget.sample(dt,tier));
   renderer.setRenderTarget(rt);
   if (!renderer.autoClear || !renderer.autoClearColor || !renderer.autoClearDepth) renderer.clear();
   renderer.render(scene, camera);
   const u = composite.uniforms, fu = fxPass.uniforms;
   u.sceneExposure.value=(renderer.toneMappingExposure??1.06)/1.06;
   if (grade) {
    u.evening.value = 0;
    u.gradeStrength.value = grade.strength ?? 0;
    u.gradeWarmth.value = grade.warmth ?? 1;
    u.gradeNight.value = grade.night ?? 0;
    u.gradeShafts.value = grade.shafts ?? 0;
    u.gradeClarity.value = grade.clarity ?? 0;
   } else {
    u.evening.value = +!!light;
    u.gradeStrength.value = +!!light;
    u.gradeWarmth.value = 1;
    u.gradeNight.value = 0;
    u.gradeShafts.value = +!!light;
    u.gradeClarity.value = 0;
   }
   const pwr = fast ? 0.54 : Math.max(0.45, Math.min(1, power));
   const uv = fu.sunUV.value;
   if (light) {
    uv.copy(light).transformDirection(camera.matrixWorldInverse);
    uv.z < -0.12 ? (uv.applyMatrix4(camera.projectionMatrix).multiplyScalar(0.5).addScalar(0.5), uv.z = 1 - T.MathUtils.smoothstep(Math.max(Math.abs(uv.x - 0.5), Math.abs(uv.y - 0.5)), 0.42, 0.5)) : uv.z = 0;
   } else {
    uv.z = 0;
   }
   const gs = Math.max(u.gradeStrength.value, u.evening.value);
   fu.sw.value = gs > .001 ? Math.max(u.gradeShafts.value, u.evening.value) : 0;
   fu.power.value = pwr;
   surface.material = fxPass, renderer.setRenderTarget(fxHalf), renderer.render(screen, ortho);
   surface.material = bloomExtract, renderer.setRenderTarget(bloomA), renderer.render(screen, ortho);
   bloomBlur.uniforms.tex.value = bloomA.texture, bloomBlur.uniforms.dir.value.set(bScale / bloomA.width, 0), surface.material = bloomBlur, renderer.setRenderTarget(bloomB), renderer.render(screen, ortho);
   bloomBlur.uniforms.tex.value = bloomB.texture, bloomBlur.uniforms.dir.value.set(0, bScale / bloomB.height), surface.material = bloomBlur, renderer.setRenderTarget(bloomA), renderer.render(screen, ortho);
   if (!initialized || (meterFrame++ & 3) === 0) {
    const next = 1 - i;
    meter.uniforms.prev.value = history[i].texture, meter.uniforms.dt.value = Math.min(0.08, (dt || 1 / 60) * (initialized ? 4 : 1)), meter.uniforms.fresh.value = initialized ? 0 : 1, surface.material = meter, renderer.setRenderTarget(history[next]), renderer.render(screen, ortho), i = next, initialized = !0;
   }
   u.meterTex.value = history[i].texture, u.bloomTex.value = bloomA.texture, u.fxTex.value = fxHalf.texture, u.blend.value = blend || 0, u.power.value = pwr, surface.material = composite, renderer.setRenderTarget(null), renderer.render(screen, ortho);
  }, reset() { budget.reset(); initialized = !1; meterFrame = 0; }, dispose() { rt.dispose(), fxHalf.dispose(), bloomA.dispose(), bloomB.dispose(), history.forEach((s) => s.dispose()), bloomExtract.dispose(), bloomBlur.dispose(), fxPass.dispose(), meter.dispose(), composite.dispose(), vertex.dispose(); }
 };
}
export { cameraFilm };
