// Optional browser-only numerical control. Compare the production GPU volume
// function with a CPU calculation that reads the compact, unpadded source bytes.
import * as T from 'three';
import data from './surface-data.mjs';
import {createVolume,volumeHeader} from './volume.mjs';
import {createSpatialFill} from '../src/lighting-v5.mjs';

// Render the actual injected floor block against a known grid and hemisphere.
// The independent CPU reference samples the compact unpadded rows directly.
function checkFloor(renderer,camera){
  const baseline=[.13,.17,.19],hemisphere=[.19,.2,.21],gain=.41;
  const field={rgb:baseline};
  const grid={size:[1,1],bounds:[-70,-70,70,70],timelines:{present:field,after:field}};
  const g=new T.PlaneGeometry(2,2),m=new T.MeshStandardMaterial({name:'gate asphalt'});
  const group=new T.Group();group.add(new T.Mesh(g,m));
  const fill=createSpatialFill(T,group,grid,gain);
  const shader={fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}};
  m.onBeforeCompile(shader);
  const src=shader.fragmentShader,end=src.indexOf('#include <lights_fragment_maps>');
  const header=src.slice(0,src.indexOf('uniform sampler2D uCourtyardProbes;'));
  const body=src.slice(src.lastIndexOf('#if defined( RE_IndirectDiffuse )',end),end);
  if(!body.includes('walkFill')||!header.includes('uWalkLightmap'))throw Error('Stale floor GPU test hook');
  const raw=atob(data.rgba),area=data.charts.map(c=>c.size[0]*c.size[1]);
  const poses=[],expected=[];
  for(const [site,{bounds:[left,top,right,bottom],size:[w,h],floor=0}] of data.charts.entries()){
    const x=(left+right)/2,z=(top+bottom)/2;
    const positions=[
      [x,.02,z,0],[x,.02,z,1],[x+.31,.05,z+.03,.64],
      [x+1/6,.1,z+1/6,.38],[left+.79,.06,z,.45],[right-.73,.1,z+.15,1],
      [x,.02,top+.48,.25],[x,.02,bottom-.68,.7],[x,.02,bottom+.01,1],
      [x,.35,z,0],[x,-.07,z,1],[left-.1,.04,z,.7]
    ];
    for(const [a,y,b,t] of positions){
      poses.push(new T.Vector4(a,y+floor,b,t));
      const s=Math.min(1,Math.max(0,Math.min(a-left,right-a,b-top,bottom-b)/1.5));
      const fade=y<-.06||y>.34?0:s*s*(3-2*s);
      const row=Math.max(0,Math.min(h-1,(b-top)*h/(bottom-top)-.5));
      const col=Math.max(0,Math.min(w-1,(a-left)*w/(right-left)-.5));
      const light=[0,0,0,0];
      for(let era=0;era<2;era++)for(let v=0;v<2;v++)for(let u=0;u<2;u++){
        const fx=col%1,fz=row%1,weight=(era?t:1-t)*(u?fx:1-fx)*(v?fz:1-fz);
        if(!weight)continue;
        const idx=era*(area[0]+area[1])+(site?area[0]:0)+(Math.floor(row)+v)*w+Math.floor(col)+u;
        for(let c=0;c<4;c++)light[c]+=weight*raw.charCodeAt(idx*4+c)/255;
      }
      for(let c=0;c<3;c++){
        const before=baseline[c]+hemisphere[c];
        const after=hemisphere[c]*(.82+.18*light[3])+light[c]*data.scale*gain*Math.PI;
        expected.push(Math.round(255*(before*(1-fade)+after*fade)));
      }
      expected.push(255);
    }
  }
  const width=poses.length;
  const rt=new T.WebGLRenderTarget(width,1,{depthBuffer:false,stencilBuffer:false});
  const scene=new T.Scene();
  const mat=new T.ShaderMaterial({glslVersion:T.GLSL3,depthTest:false,depthWrite:false,toneMapped:false,
    uniforms:{...shader.uniforms,poses:{value:poses}},
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.0,1.0);}',
    fragmentShader:header+'\n#define RE_IndirectDiffuse 1\nuniform vec4 poses['+width+'];out vec4 result;\n'+
      'void main(){vec4 q=poses[int(gl_FragCoord.x)];vec3 courtyardWorld=q.xyz;float uCourtyardBlend=q.w;'+
      'vec3 geometryNormal=vec3(0.,1.,0.);float uCourtyardEnergy=1.0;'+
      'vec3 courtyardA=vec3(.13,.17,.19);vec3 courtyardB=courtyardA;'+
      'vec3 irradiance=courtyardA+vec3(.19,.2,.21);\n'+body+'\nresult=vec4(irradiance,1.0);}'});
  const quad=new T.Mesh(g,mat);quad.frustumCulled=false;scene.add(quad);
  renderer.setRenderTarget(rt);renderer.render(scene,camera);
  const actual=new Uint8Array(width*4);renderer.readRenderTargetPixels(rt,0,0,width,1,actual);
  const maxByteError=Math.max(...expected.map((v,i)=>Math.abs(v-actual[i])));
  const glError=renderer.getContext().getError();
  renderer.setRenderTarget(null);rt.dispose();mat.dispose();fill.dispose();m.dispose();g.dispose();
  return {samples:width,channels:expected.length,maxByteError,glError};
}
export function checkSampling(){
  const samples=[];
  const axes=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];
  const raw=atob(data.lobes),nPerSite=data.volumes.map(q=>q.size.reduce((a,b)=>a*b));
  const total=nPerSite[0]+nPerSite[1];
  for(let site=0;site<2;site++){
    const [w,h,d]=data.volumes[site].size;
    for(let i=0;i<6;i++){
      samples.push([site,[w-1,h-1,d-1],axes[i],i%2]);
      samples.push([site,[.34*w+.27,.58*h,.71*d+.36],axes[i],.375]);
    }
    // Oblique face: combines three different signed directions.
    samples.push([site,[.61*w,.43*h,.34*d],[-2,3,-4],.64]);
    // Force an invalid probe and an interpolation crossing its boundary.
    for(let i=0;i<nPerSite[site];i++){
      if(raw.charCodeAt(24*(i+(site?nPerSite[0]:0))+3)!==0)continue;
      const x=i%w,y=Math.floor(i/w)%h,z=Math.floor(i/(w*h));
      samples.push([site,[x,y,z],[1,1,1],0]);
      samples.push([site,[x+(x===w-1?-.45:.45),y+(y===h-1?-.25:.25),z],[-1,.3,.45],1]);
      break;
    }
  }
  const expected=[];
  for(const [site,[x,y,z],normal,phase] of samples){
    const [w,h,d]=data.volumes[site].size;
    const sum=normal.reduce((a,b)=>a+b*b,0),result=[0,0,0,0];
    for(let mask=0;mask<8;mask++){
      let portion=1;
      const [i,j,k]=[x,y,z].map((v,c)=>{
        const high=!!(mask&(1<<c)),frac=v-Math.floor(v);
        portion*=high?frac:1-frac;
        return Math.floor(v)+Number(high);
      });
      if(portion===0)continue;
      if(i>=w||j>=h||k>=d)throw Error('CPU sample outside volume');
      const id=(site?nPerSite[0]:0)+i+w*(j+h*k);
      for(let era=0;era<2;era++)for(let axis=0;axis<3;axis++){
        const face=axis*2+Number(normal[axis]<0);
        const weight=portion*(era?phase:1-phase)*normal[axis]**2/sum;
        const offset=(id+era*total)*24+face*4;
        for(let c=0;c<4;c++)result[c]+=weight*raw.charCodeAt(offset+c);
      }
    }
    expected.push(...result.map(Math.round));
  }
  const volume=createVolume(T,data,.41),width=samples.length;
  const rt=new T.WebGLRenderTarget(width,1,{depthBuffer:false,stencilBuffer:false});
  const camera=new T.OrthographicCamera(-1,1,1,-1,0,1),scene=new T.Scene();
  const material=new T.ShaderMaterial({glslVersion:T.GLSL3,
    depthTest:false,depthWrite:false,toneMapped:false,uniforms:{...volume.uniforms,
      cells:{value:samples.map(([site,[x,y,z],,t])=>new T.Vector4(x,y+site*6*data.volumes[0].size[1],z,t))},
      dirs:{value:samples.map(([,,n])=>new T.Vector3(...n).normalize())}},
    vertexShader:'void main(){gl_Position=vec4(position.xy,0.0,1.0);}',
    fragmentShader:volumeHeader+
      'uniform vec4 cells['+width+'];uniform vec3 dirs['+width+'];out vec4 result;'+
      'void main(){int i=int(gl_FragCoord.x);result=walkDirectional(cells[i].xyz,dirs[i],cells[i].w);}'});
  const rect=new T.PlaneGeometry(2,2),quad=new T.Mesh(rect,material);quad.frustumCulled=false;scene.add(quad);
  const renderer=new T.WebGLRenderer({antialias:false});renderer.setRenderTarget(rt);
  renderer.render(scene,camera);
  const actual=new Uint8Array(width*4);renderer.readRenderTargetPixels(rt,0,0,width,1,actual);
  const error=renderer.getContext().getError();
  const max=Math.max(...expected.map((v,i)=>Math.abs(v-actual[i])));
  const partial=expected.filter((v,i)=>i%4===3&&v>0&&v<255).length;
  renderer.setRenderTarget(null);rt.dispose();volume.texture.dispose();material.dispose();rect.dispose();
  const floor=checkFloor(renderer,camera);renderer.dispose();
  return {samples:width,channels:expected.length,partialCoverage:partial,maxByteError:max,glError:error,floor};
}
