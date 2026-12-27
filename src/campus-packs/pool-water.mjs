import { skyReflection } from "../campus-materials.mjs";
export function opticalWater(T, mat, spec, lite) {
 const reduced = typeof matchMedia == "function" ? matchMedia("(prefers-reduced-motion: reduce)") : null, t0 = performance.now();
 const time = { value: 0 }, span = { value: new T.Vector2(spec.w, spec.d) }, depth = { value: spec.depth }, offset = { value: new T.Vector2(spec.x ?? 0, spec.z ?? 0) }, lanes = { value: new T.Vector3(spec.floorLanes ?? spec.lanes ?? 1, spec.lanes ? .067 : .048, spec.lanes ? .75 : .5) };
 Object.assign(mat, { envMap: skyReflection(T), envMapIntensity: .36, roughness: .18, metalness: 0 });
 mat.onBeforeCompile = (s) => {
  Object.assign(s.uniforms, { poolTime: time, poolSpan: span, poolDepth: depth, poolOffset: offset, poolLanes: lanes });
  s.vertexShader = "varying vec3 vPoolWorld;\n" + s.vertexShader.replace("#include <project_vertex>", "#include <project_vertex>\nvPoolWorld=(modelMatrix*vec4(transformed,1.0)).xyz;");
  const sun = T.ShaderChunk.lights_fragment_begin.replace(/directLight\.color \*= \( directLight\.visible && receiveShadow \) \? getShadow\( directionalShadowMap[^;]+;/,
   `{vec3 sunW=transformDirectionByInverseViewMatrix(directLight.direction,viewMatrix);vec2 sh=lp+sunW.xz*(4.65/max(sunW.y,.08));float roof=(1.-smoothstep(5.45,6.55,abs(sh.x)))*smoothstep(-9.35,-8.25,sh.y)*(1.-smoothstep(.6,1.85,sh.y));vec2 sSh=lp+sunW.xz*(2.76/max(sunW.y,.08));float awn=smoothstep(-14.,-13.1,sSh.x)*(1.-smoothstep(-6.6,-5.8,sSh.x))*smoothstep(-9.,-8.3,sSh.y)*(1.-smoothstep(-.2,.55,sSh.y));directLight.color*=1.-.60*max(roof,awn)*smoothstep(.02,.18,sunW.y);}`);
  s.fragmentShader = "varying vec3 vPoolWorld;\nuniform float poolTime,poolDepth;\nuniform vec2 poolSpan,poolOffset;\nuniform vec3 poolLanes;\n" + s.fragmentShader.replace("#include <map_fragment>", `vec2 p=vMapUv*poolSpan;vec2 bend=vec2(sin(p.y*.87+p.x*.59+poolTime*.38),cos(p.x*.96-p.y*.45-poolTime*.34));vec2 wp=p+vec2(.27,.23)*bend;
float a=dot(wp,vec2(3.15,.97))-poolTime*1.12,b=dot(wp,vec2(-1.32,4.15))+poolTime*1.31,c=dot(wp,vec2(10.6,4.2))-poolTime*1.67+.48*sin(b),d=dot(wp,vec2(-4.6,15.1))+poolTime*1.91+.56*cos(a),e=dot(wp,vec2(25.5,11.8))-poolTime*2.12+.82*sin(c),f=dot(wp,vec2(-11.8,31.1))+poolTime*2.40+.62*sin(d);
float fineE=${lite ? "0." : "1.-smoothstep(.55,2.65,fwidth(e))"},fineF=${lite ? "0." : "1.-smoothstep(.55,2.65,fwidth(f))"};
vec2 poolSlope=vec2(.046*cos(a)+.033*sin(c)-.013*cos(d)+.022*fineE*sin(e),.042*cos(b)+.026*cos(d)+.012*sin(c)+.021*fineF*cos(f));
vec3 poolN=normalize(vec3(poolSlope.x,1.,poolSlope.y)),poolV=normalize(cameraPosition-vPoolWorld),poolR=refract(-poolV,normalize(vec3(poolSlope.x*.79,1.,poolSlope.y*.79)),.750);
vec2 ray=vec2(poolR.x,-poolR.z),wallT=mix(p,poolSpan-p,step(vec2(0.),ray))/max(abs(ray),vec2(.0001));
float floorT=poolDepth/max(-poolR.y,.24),path=min(floorT,min(wallT.x,wallT.y)),wall=smoothstep(-.016,.016,floorT-min(wallT.x,wallT.y));
vec2 floorP=clamp(p+ray*path,vec2(0.),poolSpan),tilePos=mix(floorP,vec2(mix(floorP.x,floorP.y,step(wallT.x,wallT.y)),-poolR.y*path),wall),linerUV=clamp(floorP/poolSpan,vec2(.0001),vec2(.9999));
vec3 poolBottom=texture2D(map,linerUV).rgb;vec2 tile=tilePos/.24,tileAA=max(fwidth(tile),vec2(.001)),joins=(1.-smoothstep(vec2(0.),.016+tileAA,.5-abs(fract(tile)-.5)))*(1.-smoothstep(.12,.6,tileAA));
poolBottom*=1.-.095*max(joins.x,joins.y);poolBottom=mix(poolBottom,poolBottom*vec3(.62,.86,.94),wall);
float lineDist=abs(fract(linerUV.x*poolLanes.x)-.5)*poolSpan.x/poolLanes.x,edgeDist=min(linerUV.y,1.-linerUV.y)*poolSpan.y,lineAA=max(.006,.7*fwidth(lineDist)),endAA=max(.007,.7*fwidth(edgeDist));
float longMark=(1.-smoothstep(poolLanes.y-lineAA,poolLanes.y+lineAA,lineDist))*smoothstep(poolLanes.z-.07-endAA,poolLanes.z-.07+endAA,edgeDist),tHalf=poolLanes.x>4.?.29:.21,endMark=(1.-smoothstep(tHalf-lineAA,tHalf+lineAA,lineDist))*(1.-smoothstep(.062-endAA,.062+endAA,abs(edgeDist-poolLanes.z)));
poolBottom=mix(poolBottom,vec3(.013,.055,.13),max(longMark,endMark)*.96*(1.-wall));
vec2 cw=tilePos*vec2(4.2,5.7)+.44*bend;float ca=sin(cw.x+.87*sin(cw.y+poolTime*.67)+poolTime*.75)+.68*cos(cw.y-.68*sin(cw.x-poolTime*.49)),caustic=(1.-smoothstep(.025,.27+fwidth(ca),abs(ca)))*(1.-smoothstep(.22,1.0,fwidth(ca)));
poolBottom*=.95+.24*caustic;float poolF=.02+.98*pow(1.-clamp(dot(poolV,poolN),0.,1.),5.);
vec2 lp=vec2((vMapUv.x-.5)*poolSpan.x,(.5-vMapUv.y)*poolSpan.y)+poolOffset;vec3 rr=reflect(-poolV,poolN);vec2 hit=lp+rr.xz*(4.65/max(rr.y,.06));
float canopy=(1.-smoothstep(5.9,6.43,abs(hit.x)))*smoothstep(-9.05,-8.65,hit.y)*(1.-smoothstep(.92,1.55,hit.y))*smoothstep(.015,.09,rr.y),rd=abs(fract((hit.y+8.5)/1.56+.5)-.5),ribs=(1.-smoothstep(.018,.080+fwidth(rd),rd))*(1.-smoothstep(.14,.49,fwidth(rd)));
float pt=((rr.x<0.?-6.072:6.072)-lp.x)/(abs(rr.x)>.0001?rr.x:.0001),pz=lp.y+rr.z*pt,py=rr.y*pt,pZ=abs(fract((pz+8.5)/1.56+.5)-.5)*1.56,post=(1.-smoothstep(.05,.13+fwidth(pZ),pZ))*step(0.,pt)*smoothstep(-8.7,-8.45,pz)*(1.-smoothstep(.88,1.08,pz))*(1.-smoothstep(3.45,3.65,py));
vec3 rt=mix(vec3(.52,.72,.81),vec3(.20,.38,.55),smoothstep(.025,.64,rr.y));rt=mix(rt,mix(vec3(.24,.32,.37),vec3(.08,.16,.22),ribs*.76),canopy);rt=mix(rt,vec3(.025,.075,.13),post*.93);
vec3 ab=exp(-vec3(.60,.20,.095)*path);diffuseColor.rgb*=mix(vec3(.018,.21,.275)*(1.-ab)+poolBottom*ab,rt,poolF);`)
   .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\nnormal=normalize(normal+mat3(viewMatrix)*vec3(poolSlope.x,0.,poolSlope.y));")
   .replace("#include <lights_fragment_begin>", sun).replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\nreflectedLight.directSpecular*=.095;");
 };
 mat.customProgramCacheKey = () => "club-pool-optics-v6-" + (lite ? "lite" : "full");
 return (mesh) => { mesh.userData.poolDepth = spec.depth; mesh.userData.poolWater = !0; mesh.onBeforeRender = () => { time.value = reduced?.matches ? 0 : (performance.now() - t0) * .001; }; };
}
