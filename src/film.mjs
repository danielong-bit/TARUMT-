function cameraFilm(T, renderer, camera, { lite } = {}) {
 if (lite || !renderer.extensions.has("EXT_color_buffer_float")) return null;
 const rt = new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, format: T.RGBAFormat, minFilter: T.LinearFilter, magFilter: T.LinearFilter, depthBuffer: !0, stencilBuffer: !1 });
 rt.depthTexture = new T.DepthTexture(1, 1, T.UnsignedIntType);
 const ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), screen = new T.Scene(), vertex = new T.PlaneGeometry(2, 2), surface = new T.Mesh(vertex); surface.frustumCulled = !1, screen.add(surface);
 const vertexShader = "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}";
 let history = [new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, depthBuffer: !1 }), new T.WebGLRenderTarget(1, 1, { type: T.HalfFloatType, depthBuffer: !1 })], i = 0, initialized = !1;
 const meter = new T.ShaderMaterial({ vertexShader, depthTest: !1, depthWrite: !1, toneMapped: !1, uniforms: {
  colorTex: { value: rt.texture }, prev: { value: null }, dt: { value: 0 }, fresh: { value: 1 }
  }, fragmentShader: `
varying vec2 vUv;uniform sampler2D colorTex,prev;uniform float dt,fresh;
void main(){
 float accum=0.; float den=0.;
 for(int y=0;y<5;y++)for(int x=0;x<7;x++){
  vec2 uv=vec2(.077+float(x)*.141,.092+float(y)*.194);
  float g=dot(texture2D(colorTex,uv).rgb,vec3(.2126,.7152,.0722));
  float w=1.-.69*min(1.,length((uv-.5)*1.35));
  accum+=log(max(.045,min(g,2.2)))*w;den+=w;
 }
 float dest=clamp(.30/exp(accum/den),.77,1.29), prior=texture2D(prev,vec2(.5)).x;
 float f=mix(1.-exp(-min(dt,.08)*1.86),1.,fresh);
 gl_FragColor=vec4(mix(prior,dest,f),0.,0.,1.);
}` }), composite = new T.ShaderMaterial({ vertexShader, depthTest: !1, depthWrite: !1, toneMapped: !1, uniforms: {
  colorTex: { value: rt.texture }, dep: { value: rt.depthTexture }, meterTex: { value: null }, size: { value: new T.Vector2() }, sunUV: { value: new T.Vector3() }, evening: { value: 0 },
  zRange: { value: new T.Vector2(camera.near, camera.far) }, blend: { value: 0 }, power: { value: 1 }
  }, fragmentShader: `
varying vec2 vUv;uniform sampler2D colorTex,dep,meterTex;uniform vec2 size,zRange;uniform float blend,power,evening;uniform vec3 sunUV;
float depth(vec2 uv){float n=zRange.x,f=zRange.y;float z=texture2D(dep,uv).r;return n*f/max(.00001,f-z*(f-n));}
vec3 aces(vec3 c){return clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);}
vec3 hot(vec2 p){vec3 c=texture2D(colorTex,p).rgb;return c*smoothstep(1.04,2.7,dot(c,vec3(.2126,.7152,.0722)));}
void main(){
 vec2 lens=vUv-.5;
 vec2 uv=clamp(.5+lens*(1.0+.016*dot(lens,lens)),vec2(.0002),vec2(.9998)),px=1./size;
 vec3 color=texture2D(colorTex,uv).rgb;
 float z=depth(uv),ao=0.;
 // Opposite-sided samples reject a constant depth slope, to retain planar paving.
 float rad=clamp(58./max(2.,z),1.4,13.0)*max(1.,size.y/1100.);
 if(z<76.){
  for(int j=0;j<4;j++){
   if(j>1&&power<.75)break;
   float a=(float(j)+.5)*.785398;vec2 d=vec2(cos(a),sin(a))*rad*px;
   float q=depth(uv+d),r=depth(uv-d),t=min(q,r);
   float diff=max(0.,z-t);
   float local=.021+z*.0062;
   float bend=max(0.,z-(q+r)*.5);
   ao+=smoothstep(local,local*4.,diff)*smoothstep(local*.14,local*.99,bend)*(1.-smoothstep(.36,1.4,diff));
  }
 }
 color*=1.-min(.31,ao*.091)*power;
 vec3 bloom=hot(uv+px*vec2(8.,0.))+hot(uv-px*vec2(8.,0.))+hot(uv+px*vec2(0.,8.))+hot(uv-px*vec2(0.,8.));
 color+=bloom*.046*power;
 if(evening>.5){
   float shade=1.-smoothstep(.035,.46,dot(color,vec3(.21,.72,.07)));
   color*=mix(vec3(1.02,.94,.94),vec3(.67,.84,1.15),shade);
   color+=vec3(.004,.009,.024)*shade;
   // Sample toward the projected sun. Occluding roofs and branches cut the beams.
   if(sunUV.z>0.){
     vec2 delta=sunUV.xy-uv;
     float rays=0.;
     for(int i=0;i<12;i++){
       vec2 probe=uv+delta*((float(i)+.5)/12.);
       float openSky=smoothstep(150.,420.,depth(probe));
       rays+=openSky*min(1.,texture2D(colorTex,probe).r*.7);
     }
     color+=vec3(1.,.57,.30)*rays*.012*sunUV.z*exp(-3.6*length(delta))*smoothstep(1.,8.,z);
   }
 }
 float exposure=texture2D(meterTex,vec2(.5)).x;
 color*=exposure*mix(1.,.99,blend);
 color=mix(color,color*vec3(1.046,1.009,.937),.20+.31*blend);
 color*=1.-.10*pow(min(1.,length((uv-.5)*vec2(1.16,1.37))),1.85);
 gl_FragColor=vec4(aces(max(color,0.)),1.);
 #include <colorspace_fragment>
}` }), sz = new T.Vector2();
 function resize() { renderer.getDrawingBufferSize(sz), (rt.width !== sz.x || rt.height !== sz.y) && (rt.setSize(sz.x, sz.y), composite.uniforms.size.value.copy(sz)); }
 return {
  render(scene, { dt, blend, light, fast = !1 } = {}) {
   resize(), renderer.setRenderTarget(rt), renderer.clear(), renderer.render(scene, camera), composite.uniforms.evening.value = +!!light; const uv = composite.uniforms.sunUV.value;
   light && (uv.copy(light).transformDirection(camera.matrixWorldInverse), uv.z < -0.12 ? (uv.applyMatrix4(camera.projectionMatrix).multiplyScalar(0.5).addScalar(0.5), uv.z = 1 - T.MathUtils.smoothstep(Math.max(Math.abs(uv.x - 0.5), Math.abs(uv.y - 0.5)), 0.42, 0.5)) : uv.z = 0);
   const next = 1 - i;
   meter.uniforms.prev.value = history[i].texture, meter.uniforms.dt.value = dt || 1 / 60, meter.uniforms.fresh.value = initialized ? 0 : 1, surface.material = meter, renderer.setRenderTarget(history[next]), renderer.render(screen, ortho), i = next, initialized = !0, composite.uniforms.meterTex.value = history[i].texture, composite.uniforms.blend.value = blend || 0, composite.uniforms.power.value = fast ? 0.54 : 1, surface.material = composite, renderer.setRenderTarget(null), renderer.render(screen, ortho);
  }, reset() { initialized = !1; }, dispose() { rt.dispose(), history.forEach((s) => s.dispose()), meter.dispose(), composite.dispose(), vertex.dispose(); }
 };
}
export { cameraFilm };
