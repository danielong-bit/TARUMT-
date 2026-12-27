import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {skyReflection} from './campus-materials.mjs';
import {coachExteriorGlass} from './coach-glazing.mjs';
import {coachDoorZ,coachDoorHalfWidth,coachDoorThreshold} from './coach-layout.mjs';

const pearl=0xe5e5df,axles=[-2.02,2.02],wheelY=.415;
export const coachWheelArchRadius=.457;
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,v)=>{const u=clamp((v-a)/(b-a));return u*u*(3-2*u);};
const archTop=z=>{const dz=Math.min(...axles.map(a=>Math.abs(z-a)));return dz<coachWheelArchRadius?wheelY+Math.sqrt(coachWheelArchRadius**2-dz**2):-Infinity;};
const bodySections=[
 [.465,1.055,3.66,-3.68,.16,.22],[.55,1.105,3.78,-3.77,.18,.23],[.65,1.135,3.81,-3.80,.18,.23],
 [.72,1.145,3.83,-3.82,.18,.23],[.83,1.16,3.85,-3.85,.18,.23],[1.04,1.16,3.85,-3.85,.19,.24],
 [1.28,1.16,3.85,-3.85,.19,.24],[1.52,1.155,3.79,-3.82,.18,.23],[1.685,1.148,3.72,-3.79,.17,.22]
];
function bandSurface(x,y,idxZ,sign){
 let j=1;while(j<bodySections.length-1&&y>bodySections[j][0])j++;
 const a=bodySections[j-1],b=bodySections[j],t=clamp((y-a[0])/(b[0]-a[0])),l=i=>a[i]+(b[i]-a[i])*t;
 const w=l(1),z=l(idxZ),rx=l(4),rz=l(5),c=clamp((Math.abs(x)-(w-rx))/rx);
 return z+sign*(rz*Math.sqrt(Math.max(0,1-c*c))-rz);
}
export const frontCoachSurface=(x,y)=>bandSurface(x,y,2,1);
export function rearCoachSurface(x,y){
 const corner=.17*clamp(Math.abs(x)/1.14)**5,top=.13*smooth(2.43,2.68,y),lower=.105*(1-smooth(.45,.79,y));
 const crease=2.057+.17*(Math.abs(x)/1.08)**4,inset=.042*smooth(crease,crease+.055,y)*(1-smooth(2.48,2.56,y))*(1-smooth(.94,1.03,Math.abs(x)));
 return -3.902+corner+top+lower+inset;
}
const rearOuter=(x,y)=>y<=1.685?Math.min(rearCoachSurface(x,y),bandSurface(x,y,3,-1)):rearCoachSurface(x,y);
function ring([y,w,f,r,rx,rz],n,nose){
 const out=[],cs=[[w-rx,f-rz],[w-rx,r+rz],[-w+rx,r+rz],[-w+rx,f-rz]];
 for(let j=0;j<4;j++)for(let i=0;i<=n;i++){const a=(j+i/n)*Math.PI/2;out.push([cs[j][0]+rx*Math.sin(a),y,cs[j][1]+rz*Math.cos(a)]);}
 if(nose&&y>1.28)for(const p of out)p[1]-=(y-1.28)*.63*clamp((p[2]-3.47)/.20);
 return out;
}
function band(T,sections,n,cutWells=false,rearOnly=false,nose=false){
 const rs=sections.map(s=>ring(s,n,nose)),m=rs[0].length,verts=rs.flat(2),idx=[];
 const push=v=>{const i=verts.length/3;verts.push(...v);return i;};
 for(let k=0;k<rs.length-1;k++)for(let j=0;j<m;j++){
  const i=k*m+j,h=k*m+(j+1)%m;
  if(rearOnly&&(j<n+1||j>=3*n+2))continue;
  if(!cutWells||j!==n&&j!==3*n+2){idx.push(i,h,h+m,i,h+m,i+m);continue;}
  const a=rs[k][j],b=rs[k][(j+1)%m],c=rs[k+1][j],d=rs[k+1][(j+1)%m],sg=Math.sign(a[0]);
  const lo=Math.max(Math.min(a[2],b[2]),Math.min(c[2],d[2])),hi=Math.min(Math.max(a[2],b[2]),Math.max(c[2],d[2])),zList=[];
  for(const ax of axles)if(ax-coachWheelArchRadius>lo&&ax+coachWheelArchRadius<hi)for(let q=0;q<=n*5;q++)zList.push(ax+coachWheelArchRadius*Math.cos(q*Math.PI/(n*5)));
  if(sg>0)for(const z of [coachDoorZ-coachDoorHalfWidth,coachDoorZ+coachDoorHalfWidth])if(z>lo&&z<hi)zList.push(z);
  const pts=[{lo:a[2],hi:c[2]},...[...new Set(zList)].sort((u,v)=>sg*(v-u)).map(z=>({lo:z,hi:z})),{lo:b[2],hi:d[2]}];
  const edge=p=>{const y0=a[1],y1=c[1],fl=Math.min(y1,Math.max(y0,archTop(p.lo))),t=(fl-y0)/(y1-y0);return {bottom:[a[0]+(c[0]-a[0])*t,fl,p.lo+(p.hi-p.lo)*t],top:[c[0],y1,p.hi]};};
  for(let q=0;q<pts.length-1;q++){
   const x=edge(pts[q]),y=edge(pts[q+1]),mid=(pts[q].lo+pts[q+1].lo)*.5;
   if(sg>0&&Math.abs(mid-coachDoorZ)<coachDoorHalfWidth-1e-4)for(const v of [x,y])if(v.top[1]>coachDoorThreshold){
    const h2=Math.max(v.bottom[1],coachDoorThreshold),f=(h2-v.bottom[1])/Math.max(1e-5,v.top[1]-v.bottom[1]);
    v.top=v.bottom.map((val,u)=>val+(v.top[u]-val)*f);
   }
   if(x.bottom[1]>=x.top[1]-1e-6&&y.bottom[1]>=y.top[1]-1e-6)continue;
   const v0=push(x.bottom),v1=push(y.bottom),v2=push(y.top),v3=push(x.top);idx.push(v0,v1,v2,v0,v2,v3);
  }
 }
 if(!cutWells&&!rearOnly)for(const [k,rev] of [[0,true],[rs.length-1,false]]){
  const ct=verts.length/3,s=sections[k];verts.push(0,s[0],(s[2]+s[3])*.5);
  for(let j=0;j<m;j++){const a=k*m+j,b=k*m+(j+1)%m;idx.push(ct,rev?b:a,rev?a:b);}
 }
 const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(verts,3)).setIndex(idx),w=mergeVertices(g,1e-5);g.dispose();w.computeVertexNormals();return w;
}
function mappedShape(T,sh,project,rev=false,segs=16){
 const g=new T.ShapeGeometry(sh,segs),p=g.attributes.position;
 for(let i=0;i<p.count;i++)p.setXYZ(i,...project(p.getX(i),p.getY(i)));
 if(rev&&g.index)for(let i=0;i<g.index.count;i+=3){const b=g.index.getX(i+1);g.index.setX(i+1,g.index.getX(i+2));g.index.setX(i+2,b);}
 g.computeVertexNormals();return g;
}
function panel(T,cols,rows,pt,rev=false){
 const xyz=[],idx=[];
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++)xyz.push(...pt(i/cols,j/rows));
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*(cols+1)+i,b=a+1,c=a+cols+1,d=c+1;idx.push(...(rev?[a,c,b,b,c,d]:[a,b,c,b,d,c]));}
 const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(xyz,3)).setIndex(idx);g.computeVertexNormals();return g;
}
export function addCoachExterior(T,shell,batch,resources,lite){
 const smoothBox=new RoundedBoxGeometry(1,1,1,lite?2:3,.22),lensRound=new T.SphereGeometry(.5,lite?8:14,lite?5:9);
 const m=new T.Matrix4(),q=new T.Quaternion(),pv=new T.Vector3(),sv=new T.Vector3(),eul=new T.Euler(),cA=new T.Color(0x233d50),cB=new T.Color(0x98b9cc),cT=new T.Color();
 const shape=(add,g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{q.setFromEuler(eul.set(rx,ry,rz));m.compose(pv.set(x,y,z),q,sv.set(w,h,d));add(g,c,m);};
 const phys=(o)=>{const mat=new T.MeshPhysicalMaterial({vertexColors:true,envMap:skyReflection(T),...o});resources.push(mat);return mat;};
 const bodyMat=phys({roughness:.34,metalness:.08,clearcoat:.5,clearcoatRoughness:.32,envMapIntensity:.38});
 const glassMat=coachExteriorGlass(T,{front:true});
 const reflectionMat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.10,depthWrite:false,side:T.DoubleSide});
 const lensMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.19,metalness:.10,emissive:0xc8daea,emissiveIntensity:.13});
 const redMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.23,metalness:.07,emissive:0xd82724,emissiveIntensity:.10});
 resources.push(reflectionMat,glassMat,lensMat,redMat);
 const make=(name,fn,mat=bodyMat,sh=true,cast=true)=>{const o=batch(shell,name,fn,sh);o.material=mat;o.castShadow=cast;o.receiveShadow=false;return o;};
 const segs=lite?4:8,geos=[
  [band(T,bodySections,segs,true,false,true),pearl],
  [band(T,[[1.63,1.145,3.73,-3.79,.18,.22],[1.94,1.145,3.66,-3.78,.17,.22],[2.37,1.14,3.53,-3.77,.17,.22],[2.51,1.138,3.46,-3.76,.18,.24]],segs,false,true),pearl],
  [band(T,[[2.49,1.148,3.52,-3.77,.18,.22],[2.58,1.145,3.49,-3.76,.19,.24],[2.67,1.102,3.40,-3.72,.21,.27],[2.745,1.023,3.29,-3.63,.23,.29]],segs),0xe1e4e2]
 ];
 make('Shuttle / rounded coach shell',(_b,_f,a)=>{for(const [g,c] of geos)a(g,c,m.identity());});for(const [g] of geos)g.dispose();
 const panePt=(x,y)=>[x,y+.145*(Math.abs(x)/1.08)**4*(1-(y-1.43)/1.065),3.865-(y-1.43)*.350-.130*(Math.max(0,Math.abs(x)-.65)/.43)**2];
 const glass=make('Shuttle / curved panorama glazing',(_b,f)=>{
  const nx=lite?12:24,ny=lite?4:8,sh=(x,y)=>cT.lerpColors(cA,cB,clamp((y-1.43)/1.065*.8+.12*Math.cos(x*2.1))).getHex();
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const y0=1.43+1.065*j/ny,y1=1.43+1.065*(j+1)/ny,x0=-1.09+2.18*i/nx,x1=-1.09+2.18*(i+1)/nx;f([panePt(x0,y0),panePt(x1,y0),panePt(x1,y1),panePt(x0,y1)],[sh(x0,y0),sh(x1,y0),sh(x1,y1),sh(x0,y1)]);}
 },glassMat,false,false);glass.renderOrder=4;
 make('Shuttle / continuous windshield surround',(_b,f)=>{
  const n=lite?14:28,pt=(x,y)=>{const p=panePt(x,y);p[2]+=.008;return p;};
  for(let i=0;i<n;i++){const a=-1.09+2.18*i/n,b=-1.09+2.18*(i+1)/n;f([pt(a,1.425),pt(b,1.425),pt(b,1.51),pt(a,1.51)],0x191f25);f([pt(a,2.315),pt(b,2.315),pt(b,2.50),pt(a,2.50)],0x141b21);}
  for(const s of [-1,1]){const q=[pt(s*1.015,1.45),pt(s*1.09,1.45),pt(s*1.09,2.495),pt(s*1.015,2.495)];f(s>0?q:q.reverse(),0x12191f);}
 },bodyMat,false,false);
 const wrapMat=phys({side:T.DoubleSide,roughness:.32,metalness:.05,clearcoat:.28,envMapIntensity:.21});
 make('Shuttle / swept A-pillar wrap',(_b,f)=>{
  for(const s of [-1,1]){
   const steps=lite?6:14,from=v=>{const p=panePt(s*1.09,1.43+1.065*v);p[2]+=.005;return p;},to=v=>[s*(1.157-.013*v),1.69+.80*v,3.43];
   for(let j=0;j<steps;j++){const q=[from(j/steps),to(j/steps),to((j+1)/steps),from((j+1)/steps)];f(s>0?q:q.reverse(),0x18232d);}
   const f0=panePt(s*1.09,1.43);f0[2]+=.02;const low=[[s*1.09,1.51,frontCoachSurface(s*1.09,1.51)+.025],[s*1.152,1.62,3.43],[s*1.157,1.69,3.43],f0];
   f(s>0?low:low.reverse(),0x121a21);
  }
 },wrapMat,false,false);
 make('Shuttle / full-width windshield lower cowl',(_b,f)=>{
  const n=lite?20:44,bot=x=>{const y=1.402+.108*(Math.abs(x)/1.09)**4;return [x,y,frontCoachSurface(x,y)+.026];},top=x=>{const p=panePt(x,1.49);p[2]+=.019;return p;};
  for(let i=0;i<n;i++){const a=-1.09+2.18*i/n,b=-1.09+2.18*(i+1)/n;f([bot(a),bot(b),top(b),top(a)],0x141c22);}
 },wrapMat,false,false).renderOrder=1;
 make('Shuttle / windshield sky glints',(_b,f)=>{
  const pt=(x,y)=>{const p=panePt(x,y);p[2]+=.003;return p;},yf=x=>2.31+.035*Math.cos(x*2.1);
  for(let i=0;i<12;i++){const a=-1.02+2.04*i/12,b=-1.02+2.04*(i+1)/12;f([pt(a,yf(a)),pt(b,yf(b)),pt(b,yf(b)+.11),pt(a,yf(a)+.11)],[0x8db1c7,0x9fbfce,0xc2dae7,0xb5d0df]);}
 },reflectionMat,false,false).renderOrder=5;
 const rearSkin=panel(T,lite?22:48,lite?12:28,(u,v)=>{const y=1.525+v*1.064,x=(u*2-1)*(1.127-.064*smooth(2.48,2.59,y));return [x,y,rearCoachSurface(x,y)];},true);
 make('Shuttle / continuous pressed rear body',(_b,_f,a)=>a(rearSkin,pearl,m.identity()));rearSkin.dispose();
 const bSh=new T.Shape();bSh.moveTo(-1.06,.68);bSh.quadraticCurveTo(-1.08,.48,-.96,.455);bSh.lineTo(.96,.455);bSh.quadraticCurveTo(1.08,.48,1.06,.68);bSh.quadraticCurveTo(1.065,.73,.99,.742);bSh.lineTo(-.99,.742);bSh.quadraticCurveTo(-1.065,.73,-1.06,.68);
 for(const x of [-.84,.84]){const h=new T.Path();h.absellipse(x,.535,.124,.063,0,Math.PI*2,true);bSh.holes.push(h);}
 const bGeo=mappedShape(T,bSh,(x,y)=>[x,y,rearCoachSurface(x,y)-.075],true,lite?8:20);
 make('Shuttle / sculpted rear bumper apertures',(_b,_f,a)=>a(bGeo,pearl,m.identity()));bGeo.dispose();
 make('Shuttle / real wheel well liners',(_b,f)=>{
  const wY=y=>y<=.55?1.055+(y-.465)/.085*.05:y<=.65?1.105+(y-.55)/.1*.03:y<=.83?1.135+(y-.65)/.18*.025:1.16;
  for(const s of [-1,1])for(const ax of axles){
   const circ=[],st=lite?20:40,n=lite?16:32,start=Math.asin((.465-wheelY)/coachWheelArchRadius),pt=(th,r,ins=0)=>{const y=wheelY+r*Math.sin(th);return [s*(wY(y)+.007-ins),y,ax+r*Math.cos(th)];};
   for(let k=0;k<=st;k++){const a=k*Math.PI/st;circ.push([s*1.06,wheelY+coachWheelArchRadius*Math.sin(a),ax+coachWheelArchRadius*Math.cos(a)]);}
   circ.push([s*1.06,wheelY,ax-coachWheelArchRadius]);f(s>0?circ.reverse():circ,0x22272a);
   for(let i=0;i<n;i++){
    const a=start+(Math.PI-2*start)*i/n,b=start+(Math.PI-2*start)*(i+1)/n,lip=[pt(a,coachWheelArchRadius),pt(a,.479),pt(b,.479),pt(b,coachWheelArchRadius)],lin=[pt(a,coachWheelArchRadius,.003),pt(a,coachWheelArchRadius,.17),pt(b,coachWheelArchRadius,.17),pt(b,coachWheelArchRadius,.003)];
    f(s>0?lip.reverse():lip,0xe0e2dd);f(s>0?lin:lin.reverse(),0x24292c);
   }
  }
 },bodyMat,false,false);
 make('Shuttle / sculpted lamps and mirrors',(b,f,a)=>{
  const rnd=(x,y,z,w,h,d,c,rx=0,ry=0,rz=0)=>shape(a,smoothBox,c,x,y,z,w,h,d,rx,ry,rz);
  rnd(0,.515,frontCoachSurface(0,.515)+.01,1.59,.033,.03,0xa7acaa);
  for(const s of [-1,1]){
   rnd(s*.51,1.54,3.844,.77,.025,.027,0x202932,-.32,s*-.08,s*.12);rnd(s*.75,1.575,3.814,.26,.021,.022,0x13191e,-.34,s*-.11,s*.17);
   const off=s>0?.5:0;rnd(s*1.226,2.18,3.08+off,.14,.40,.21,pearl);rnd(s*1.226,2.18,2.965+off,.11,.335,.027,0x445c69);rnd(s*1.226,2.33,2.98+off,.074,.019,.011,0x92adb9);
   for(const z of [-2.62,-1.52,-.42,.69]){
    const reach=Math.sqrt(coachWheelArchRadius**2-(.66-wheelY)**2)+.022;let spans=[[z-.415,z+.415]];
    for(const ax of axles)spans=spans.flatMap(([l,h])=>h<=ax-reach||l>=ax+reach?[[l,h]]:[[l,Math.min(h,ax-reach)],[Math.max(l,ax+reach),h]].filter(([u,v])=>v-u>.015));
    for(const [l,h] of spans)b(s*1.167,.66,(l+h)/2,.008,.010,h-l,0xb3b7b4);
    b(s*1.167,1.075,z,.008,.010,.83,0xb3b7b4);
    const bot=Math.max(.67,archTop(z-.38)+.024);if(bot<1.075)b(s*1.168,(bot+1.075)/2,z-.38,.008,1.075-bot,.010,0xaeb4b1);
    rnd(s*1.174,.99,z+.25,.018,.040,.105,0x737e83);
   }
   b(s*1.14,.49,-2.52,.038,.26,.15,0x252b31);
   const q=[[s*.67,1.84,-3.906],[s*1.025,1.89,-3.889],[s*1.02,1.815,-3.889],[s*.72,1.805,-3.906]];f(s<0?q.reverse():q,0x28323a);
  }
  rnd(0,.885,rearCoachSurface(0,.885)-.028,.15,.125,.04,0x253038);rnd(0,.785,rearCoachSurface(0,.785)-.012,.54,.148,.038,0x1b232c);
 },bodyMat,true,false);
 const tailGeos=[];
 for(const s of [-1,1])for(const [sc,dep,c] of [[1,.02,0x101a22],[.925,.03,0x687984],[.86,.041,0x17232d]])
  tailGeos.push([panel(T,lite?7:12,lite?14:32,(u,v)=>{const inn=.6+.246*smooth(0,.31,v)+.004*v,out=1.065-.025*smooth(.88,1,v),ax=.9+(inn+(out-inn)*u-.9)*sc,y=1.25+(.735+.031*u+(.92+.084*u)*v-1.25)*sc;return [s*ax,y,rearOuter(ax,y)-dep];},s>0),c]);
 make('Shuttle / curved sweeping tail light housings',(_b,_f,a)=>{for(const [g,c] of tailGeos)a(g,c,m.identity());},phys({roughness:.26,metalness:.23,clearcoat:.65,envMapIntensity:.45}));
 for(const [g] of tailGeos)g.dispose();
 make('Shuttle / tail lamp chrome sweeping inserts',(_b,f)=>{for(const s of [-1,1]){const P=(x,y)=>[s*x,y,rearOuter(x,y)-.053],q=[P(.85,1.285),P(1.032,1.36),P(1.032,1.32),P(.85,1.245)];f(s>0?q:q.reverse(),0x80929b);}},bodyMat,false,true);
 const iSh=new T.Shape();iSh.moveTo(-.48,.716);iSh.quadraticCurveTo(-.5,.646,-.4,.641);iSh.lineTo(.4,.641);iSh.quadraticCurveTo(.5,.646,.48,.716);iSh.quadraticCurveTo(0,.735,-.48,.716);
 const iGeo=mappedShape(T,iSh,(x,y)=>[x,y,frontCoachSurface(x,y)+.02],false,lite?8:16);
 make('Shuttle / lower front intake',(b,_f,a)=>{a(iGeo,0x17222b,m.identity());for(let j=0;j<3;j++)b(0,.655+j*.024,frontCoachSurface(0,.655+j*.024)+.028,.82,.009,.014,0x718089);});iGeo.dispose();
 const gr=new T.Shape();gr.moveTo(-.86,1.51);gr.quadraticCurveTo(0,1.53,.86,1.51);gr.bezierCurveTo(.83,1.34,.67,1.1,.45,1.005);gr.quadraticCurveTo(0,.953,-.45,1.005);gr.bezierCurveTo(-.67,1.1,-.83,1.34,-.86,1.51);
 const grGeo=mappedShape(T,gr,(x,y)=>[x,y,rearOuter(x,y)-.032],true,lite?12:24),bars=[[1.443,1.59],[1.314,1.47],[1.185,1.27],[1.056,1]].map(([y,w])=>panel(T,lite?22:42,4,(u,v)=>{const x=(u*2-1)*w/2,yy=y-.012*(1-smooth(.24,.37,Math.abs(u-.5)*2))+.052*(v-.5)*smooth(0,.028,Math.min(u,1-u));return [x,yy,rearOuter(x,yy)-.069];},true));
 make('Shuttle / curved four-slot engine cooling grille',(_b,_f,a)=>{a(grGeo,0x17222b,m.identity());for(const g of bars)a(g,pearl,m.identity());});grGeo.dispose();for(const g of bars)g.dispose();
 const sp=panel(T,lite?18:36,5,(u,v)=>{const x=(u*2-1)*(1.079-.064*v);return [x,2.56+.105*v,-3.793+.082*v+.122*(Math.abs(x)/1.08)**4];},true);
 make('Shuttle / integrated rear roof spoiler',(_b,_f,a)=>a(sp,pearl,m.identity()));sp.dispose();
 const lampOutline=sc=>{const sh=new T.Shape(),P=(x,y)=>[.69+(x-.69)*sc,1.075+(y-1.075)*sc];sh.moveTo(...P(.28,.962));sh.bezierCurveTo(...P(.42,1.03),...P(.78,1.205),...P(1.025,1.245));sh.bezierCurveTo(...P(1.019,1.165),...P(.96,1.08),...P(.82,1.013));sh.bezierCurveTo(...P(.59,.925),...P(.4,.915),...P(.28,.962));return sh;};
 const lGeos=[];for(const s of [-1,1])for(const [sc,z,c] of [[1,.012,0x111a21],[.92,.021,0x374853],[.82,.027,0x202e38]])lGeos.push([mappedShape(T,lampOutline(sc),(x,y)=>[s*x,y,frontCoachSurface(x,y)+z],s<0,lite?12:24),c]);
 make('Shuttle / curved swept headlamp pods',(_b,_f,a)=>{for(const [g,c] of lGeos)a(g,c,m.identity());},phys({roughness:.2,metalness:.3,clearcoat:.9,clearcoatRoughness:.12,envMapIntensity:.8}));for(const [g] of lGeos)g.dispose();
 const pTor=new T.TorusGeometry(.5,.063,lite?6:10,lite?14:26);
 make('Shuttle / inset polished front projectors',(_b,_f,a)=>{
  for(const s of [-1,1])for(let j=0;j<3;j++){
   const x=.525+j*.16,y=1.015+j*.053,z=frontCoachSurface(x,y)+.041,ry=s*.15;
   shape(a,pTor,0xaeb9c1,s*x,y,z,.092,.077,.028,-.12,ry);shape(a,lensRound,0x4d6474,s*x,y,z+.005,.071,.065,.026,-.12,ry);shape(a,lensRound,0x9fb9c7,s*x-.012,y+.013,z+.017,.026,.019,.012,-.12,ry);
  }
 },phys({roughness:.17,metalness:.42,clearcoat:.65,envMapIntensity:.68}));pTor.dispose();
 make('Shuttle / lower bumper fog recesses',(_b,_f,a)=>{
  for(const s of [-1,1]){const x=s*.79,y=.585,z=frontCoachSurface(x,y)+.012;shape(a,smoothBox,0x4b5962,x,y,z,.32,.105,.025,0,s*.1);shape(a,smoothBox,0x252f35,x,y,z+.015,.26,.075,.019,0,s*.1);shape(a,lensRound,0xadbfc7,x,y,z+.027,.12,.062,.021,0,s*.1);}
 });
 make('Shuttle / curved door mirror arms',(_b,_f,a)=>{
  for(const s of [-1,1]){const g=new T.TubeGeometry(new T.CatmullRomCurve3([[s*1.1,2.37,3.15],[s*1.26,2.4,s>0?3.41:3.2],[s*1.31,2.36,s>0?3.62:3.26],[s*1.27,2.23,s>0?3.62:3.15]].map(v=>new T.Vector3(...v))),lite?9:18,.037,lite?6:12,false);a(g,pearl,m.identity());g.dispose();}
 });
 const exT=new T.CylinderGeometry(.5,.48,1,lite?12:24,1,true),exR=new T.TorusGeometry(.45,.064,8,lite?16:32),exD=new T.CircleGeometry(.45,lite?12:24);exD.rotateY(Math.PI);
 const exM=new T.MeshStandardMaterial({vertexColors:true,metalness:.65,roughness:.27,side:T.DoubleSide});resources.push(exM);
 make('Shuttle / hollow exhaust outlets',(_b,_f,a)=>{for(const s of [-1,1]){const x=s*.84,z=rearCoachSurface(x,.535)-.075;shape(a,exT,0x575f64,x,.535,z+.055,.235,.13,.113,Math.PI/2);shape(a,exR,0xb4bdc2,x,.535,z-.006,.235,.113,.045);shape(a,exD,0x10171c,x,.535,z+.068,.223,.106,.035);}},exM);
 exT.dispose();exR.dispose();exD.dispose();
 const rL=new T.TorusGeometry(.5,.065,8,lite?14:24),rPos=s=>[[.947,1.575],[.947,1.405],[.933,1.19],[.914,1.005],[.858,.848]].map(([x,y])=>[s*x,y,rearOuter(x,y)-.06]);
 const rM=new T.MeshStandardMaterial({vertexColors:true,metalness:.62,roughness:.25});resources.push(rM);
 make('Shuttle / rear lamp chrome bezels',(_b,_f,a)=>{for(const s of [-1,1])for(const [x,y,z] of rPos(s)){shape(a,rL,0x9daab1,x,y,z,.143,.143,.052,0,-s*.25);shape(a,lensRound,0x17232b,x,y,z-.006,.142,.142,.047,0,-s*.25);}},rM);rL.dispose();
 make('Shuttle / illuminated exterior lenses',(_b,_f,a)=>{for(const s of [-1,1]){shape(a,smoothBox,0xcfa455,s*1.167,.99,s>0?2.41:2.94,.021,.061,.13);const [x,y,z]=rPos(s)[4];shape(a,lensRound,0xd5e0df,x,y,z-.025,.116,.116,.027);}},lensMat);
 make('Shuttle / amber rear indicators',(_b,_f,a)=>{for(const s of [-1,1])for(const i of [0,1]){const [x,y,z]=rPos(s)[i];shape(a,lensRound,0x9d5b13,x,y,z-.025,.116,.116,.027);shape(a,lensRound,0xd4912d,x-.014,y+.016,z-.036,.044,.04,.011);}},phys({metalness:.22,roughness:.26,clearcoat:.68,envMapIntensity:.4}));
 make('Shuttle / red tail and brake lenses',(_b,_f,a)=>{
  for(const s of [-1,1]){
   for(const i of [2,3]){const [x,y,z]=rPos(s)[i];shape(a,lensRound,0xa51c2a,x,y,z-.026,.116,.116,.027);shape(a,lensRound,0xd6424a,x-.015,y+.018,z-.036,.058,.042,.014);}
   shape(a,lensRound,0x3b3133,s*.91,2.61,-3.759,.121,.057,.03);shape(a,lensRound,0x9e3136,s*.91,2.61,-3.779,.096,.039,.02);
  }
  shape(a,smoothBox,0x851e25,0,2.61,-3.773,1.2,.047,.036);shape(a,smoothBox,0xc52432,0,2.61,-3.793,1.12,.026,.022);
 },redMat);
 smoothBox.dispose();lensRound.dispose();
 return {setNear(on){glassMat.opacity=on?.38:.88;},update(speed,door){redMat.emissiveIntensity=speed<.2||door>.2?.34:.07;}};
}
