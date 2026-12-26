// Coachwork from rounded horizontal sections. Nominal travel envelope stays
// 2.34 x 7.72 m; additional badges/lights stay within prior trim dimensions.
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
import {skyReflection} from './campus-materials.mjs';
import {coachExteriorGlass} from './coach-glazing.mjs';
import {coachDoorZ,coachDoorHalfWidth,coachDoorThreshold} from './coach-layout.mjs';
const pearl=0xe5e5df,ink=0x17202a,chrome=0xb3b9bb;
function ring(section,n,nose=false){
 const [y,w,front,rear,rx,rz]=section,out=[];
 const corners=[[w-rx,front-rz], [w-rx,rear+rz],[-w+rx,rear+rz],[-w+rx,front-rz]];
 for(let j=0;j<4;j++)for(let i=0;i<=n;i++){const a=(j+i/n)*Math.PI/2;out.push([corners[j][0]+rx*Math.sin(a),y,corners[j][1]+rz*Math.cos(a)]);}
 if(nose&&y>1.28)for(const p of out){
  const f=Math.max(0,Math.min(1,(p[2]-3.47)/.20));
  p[1]-=(y-1.28)*.63*f;
 }
 return out;
}
// Through-cut wheel wells join the side skin instead of painting a floating arch.
export const coachWheelArchRadius=.457;
const axles=[-2.02,2.02],wheelY=.415;
const archTop=z=>{const dz=Math.min(...axles.map(a=>Math.abs(z-a)));return dz<coachWheelArchRadius?wheelY+Math.sqrt(coachWheelArchRadius**2-dz**2):-Infinity;};
function band(T,sections,n,cutWells=false,rearOnly=false,nose=false){
 const rs=sections.map(s=>ring(s,n,nose)),m=rs[0].length,vertices=rs.flat(2),idx=[];
 const push=v=>{const i=vertices.length/3;vertices.push(...v);return i;};
 for(let k=0;k<rs.length-1;k++)for(let j=0;j<m;j++){
  const i=k*m+j,h=k*m+(j+1)%m;
  if(rearOnly&&(j<n+1||j>=3*n+2))continue;
  if(!cutWells||(j!==n&&j!==3*n+2)){idx.push(i,h,h+m,i,h+m,i+m);continue;}
  const a=rs[k][j],b=rs[k][(j+1)%m],c=rs[k+1][j],d=rs[k+1][(j+1)%m],sign=Math.sign(a[0]);
  // Absolute axle locations remain identical on every horizontal section.
  const low=Math.max(Math.min(a[2],b[2]),Math.min(c[2],d[2])),high=Math.min(Math.max(a[2],b[2]),Math.max(c[2],d[2]));
  let zList=[];
  for(const axle of axles){
   if(axle-coachWheelArchRadius>low&&axle+coachWheelArchRadius<high)
    for(let k=0;k<=n*5;k++)zList.push(axle+coachWheelArchRadius*Math.cos(k*Math.PI/(n*5)));
  }
  if(sign>0)for(const z of [coachDoorZ-coachDoorHalfWidth,coachDoorZ+coachDoorHalfWidth])if(z>low&&z<high)zList.push(z);
  zList=[...new Set(zList)].sort((a,b)=>sign*(b-a));
  const points=[{lo:a[2],hi:c[2]},...zList.map(z=>({lo:z,hi:z})),{lo:b[2],hi:d[2]}];
  const edge=p=>{const y0=a[1],y1=c[1],floor=Math.min(y1,Math.max(y0,archTop(p.lo))),t=(floor-y0)/(y1-y0);return {bottom:[a[0]+(c[0]-a[0])*t,floor,p.lo+(p.hi-p.lo)*t],top:[c[0],y1,p.hi]};};
  for(let q=0;q<points.length-1;q++){
   const x=edge(points[q]),y=edge(points[q+1]),mid=(points[q].lo+points[q+1].lo)*.5;
   if(sign>0&&Math.abs(mid-coachDoorZ)<coachDoorHalfWidth-.0001){
    // Keep only the sill below the doorway. Panel and moving leaves are elsewhere.
    for(const v of [x,y])if(v.top[1]>coachDoorThreshold){
     const h=Math.max(v.bottom[1],coachDoorThreshold),f=(h-v.bottom[1])/Math.max(.00001,v.top[1]-v.bottom[1]);
     v.top=v.bottom.map((a,i)=>a+(v.top[i]-a)*f);
    }
   }
   if(x.bottom[1]>=x.top[1]-1e-6&&y.bottom[1]>=y.top[1]-1e-6)continue;
   const v0=push(x.bottom),v1=push(y.bottom),v2=push(y.top),v3=push(x.top);
   idx.push(v0,v1,v2,v0,v2,v3);
  }
 }
 // Open underside and inner wheel wells; roof and upper body still closed.
 if(!cutWells&&!rearOnly)for(const [k,reverse] of [[0,true],[rs.length-1,false]]){
  const centre=vertices.length/3,s=sections[k];vertices.push(0,s[0],(s[2]+s[3])*.5);
  for(let j=0;j<m;j++){const a=k*m+j,b=k*m+(j+1)%m;idx.push(centre,reverse?b:a,reverse?a:b);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(idx);const welded=mergeVertices(g,1e-5);g.dispose();welded.computeVertexNormals();return welded;
}
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const smooth=(a,b,v)=>{const u=clamp((v-a)/(b-a));return u*u*(3-2*u);};
const bodySections=[
 [.465,1.055,3.66,-3.68,.16,.22],[.55,1.105,3.78,-3.77,.18,.23],
 [.65,1.135,3.81,-3.80,.18,.23],[.72,1.145,3.83,-3.82,.18,.23],
 [.83,1.16,3.85,-3.85,.18,.23],[1.04,1.16,3.85,-3.85,.19,.24],
 [1.28,1.16,3.85,-3.85,.19,.24],[1.52,1.155,3.79,-3.82,.18,.23],
 [1.685,1.148,3.72,-3.79,.17,.22]
];
export function frontCoachSurface(x,y){
 let j=1;while(j<bodySections.length-1&&y>bodySections[j][0])j++;
 const a=bodySections[j-1],b=bodySections[j],t=clamp((y-a[0])/(b[0]-a[0])),lerp=i=>a[i]+(b[i]-a[i])*t;
 const w=lerp(1),z=lerp(2),rx=lerp(4),rz=lerp(5);
 const corner=clamp((Math.abs(x)-(w-rx))/rx);
 return z-rz+rz*Math.sqrt(Math.max(0,1-corner*corner));
}
export function rearCoachSurface(x,y){
 const corner=.17*Math.pow(clamp(Math.abs(x)/1.14),5);
 const top=.13*smooth(2.43,2.68,y),lower=.105*(1-smooth(.45,.79,y));
 const crease=2.057+.17*Math.pow(Math.abs(x)/1.08,4);
 const inset=.042*smooth(crease,crease+.055,y)*(1-smooth(2.48,2.56,y))*(1-smooth(.94,1.03,Math.abs(x)));
 return -3.902+corner+top+lower+inset;
}
function rearBandSurface(x,y){
 let j=1;while(j<bodySections.length-1&&y>bodySections[j][0])j++;
 const a=bodySections[j-1],b=bodySections[j],t=clamp((y-a[0])/(b[0]-a[0])),lerp=i=>a[i]+(b[i]-a[i])*t;
 const w=lerp(1),z=lerp(3),rx=lerp(4),rz=lerp(5),corner=clamp((Math.abs(x)-(w-rx))/rx);
 return z+rz-rz*Math.sqrt(Math.max(0,1-corner*corner));
}
const rearOuter=(x,y)=>y<=1.685?Math.min(rearCoachSurface(x,y),rearBandSurface(x,y)):rearCoachSurface(x,y);
function mappedShape(T,shape,project,reverse=false,segments=16){
 const g=new T.ShapeGeometry(shape,segments),p=g.attributes.position;
 for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setXYZ(i,...project(x,y));}
 if(reverse&&g.index)for(let i=0;i<g.index.count;i+=3){const b=g.index.getX(i+1);g.index.setX(i+1,g.index.getX(i+2));g.index.setX(i+2,b);}
 g.computeVertexNormals();return g;
}
function panel(T,cols,rows,point,reverse=false){
 const xyz=[],indices=[];
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++)xyz.push(...point(i/cols,j/rows));
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const a=j*(cols+1)+i,b=a+1,c=a+cols+1,d=c+1;indices.push(...(reverse?[a,c,b,b,c,d]:[a,b,c,b,d,c]));}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(indices);g.computeVertexNormals();return g;
}
function bumperOutline(T){
 const sh=new T.Shape();sh.moveTo(-1.06,.68);sh.quadraticCurveTo(-1.08,.48,-.96,.455);sh.lineTo(.96,.455);sh.quadraticCurveTo(1.08,.48,1.06,.68);sh.quadraticCurveTo(1.065,.73,.99,.742);sh.lineTo(-.99,.742);sh.quadraticCurveTo(-1.065,.73,-1.06,.68);return sh;
}
function rearExhaustPath(T,x,y){const p=new T.Path();p.absellipse(x,y,.124,.063,0,Math.PI*2,true);return p;}
export function addCoachExterior(T,shell,batch,resources,lite){
 const smoothBox=new RoundedBoxGeometry(1,1,1,lite?2:3,.22),lensRound=new T.SphereGeometry(.5,lite?8:14,lite?5:9),m=new T.Matrix4(),q=new T.Quaternion(),p=new T.Vector3(),s=new T.Vector3();
 const shape=(add,g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{q.setFromEuler(new T.Euler(rx,ry,rz));m.compose(p.set(x,y,z),q,s.set(w,h,d));add(g,c,m);};
 const bodyMat=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.34,metalness:.08,clearcoat:.5,clearcoatRoughness:.32,envMap:skyReflection(T),envMapIntensity:.38});
 const glassMat=coachExteriorGlass(T,{front:true});
 const reflectionMat=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.10,depthWrite:false,side:T.DoubleSide});resources.push(reflectionMat);
 const lensMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.19,metalness:.10,emissive:0xc8daea,emissiveIntensity:.13});
 const redMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.23,metalness:.07,emissive:0xd82724,emissiveIntensity:.10});resources.push(bodyMat,glassMat,lensMat,redMat);
 const geometry=[
  [band(T,bodySections,lite?4:8,true,false,true),pearl],
  [band(T,[[1.63,1.145,3.73,-3.79,.18,.22],[1.94,1.145,3.66,-3.78,.17,.22],[2.37,1.14,3.53,-3.77,.17,.22],[2.51,1.138,3.46,-3.76,.18,.24]],lite?4:8,false,true),pearl],
  [band(T,[[2.49,1.148,3.52,-3.77,.18,.22],[2.58,1.145,3.49,-3.76,.19,.24],[2.67,1.102,3.40,-3.72,.21,.27],[2.745,1.023,3.29,-3.63,.23,.29]],lite?4:8),0xe1e4e2]
 ];
 const body=batch(shell,'Shuttle / rounded coach shell',(_b,_f,a)=>{for(const [g,c] of geometry)a(g,c,m.identity());},true);
 body.material=bodyMat;body.castShadow=true;body.receiveShadow=false;for(const [g] of geometry)g.dispose();
 function panePoint(x,y){const v=(y-1.43)/1.065,edge=.145*Math.pow(Math.abs(x)/1.08,4);return [x,y+edge*(1-v),3.865-(y-1.43)*.350-.130*Math.pow(Math.max(0,Math.abs(x)-.65)/.43,2)];}
 const glass=batch(shell,'Shuttle / curved panorama glazing',(_b,f)=>{
  const nx=lite?12:24,ny=lite?4:8;
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const y0=1.43+1.065*j/ny,y1=1.43+1.065*(j+1)/ny,x0=-1.09+2.18*i/nx,x1=-1.09+2.18*(i+1)/nx;
   const shade=(x,y)=>new T.Color().lerpColors(new T.Color(0x233d50),new T.Color(0x98b9cc),Math.max(0,Math.min(1,(y-1.43)/1.065*.8+.12*Math.cos(x*2.1)))).getHex();
   f([panePoint(x0,y0),panePoint(x1,y0),panePoint(x1,y1),panePoint(x0,y1)],[shade(x0,y0),shade(x1,y0),shade(x1,y1),shade(x0,y1)]);
  }
 });glass.material=glassMat;glass.receiveShadow=false;glass.renderOrder=4;
 const seals=batch(shell,'Shuttle / continuous windshield surround',(_b,f)=>{
  const n=lite?14:28;
  const pt=(x,y)=>{const p=panePoint(x,y);p[2]+=.008;return p;};
  for(let i=0;i<n;i++){
   const a=-1.09+2.18*i/n,b=-1.09+2.18*(i+1)/n;
   // Broad lower smoked ceramic band and thinner roof-edge rubber gasket.
   f([pt(a,1.425),pt(b,1.425),pt(b,1.51),pt(a,1.51)],0x191f25);
   f([pt(a,2.315),pt(b,2.315),pt(b,2.50),pt(a,2.50)],0x141b21);
  }
  for(const side of [-1,1]){
   const q=[pt(side*1.015,1.45),pt(side*1.09,1.45),pt(side*1.09,2.495),pt(side*1.015,2.495)];
   f(side>0?q:q.reverse(),0x12191f);
  }
 });seals.material=bodyMat;seals.receiveShadow=false;
 const cabWrap=batch(shell,'Shuttle / swept A-pillar wrap',(_b,f)=>{
  for(const side of [-1,1]){
   const steps=lite?6:14;
   for(let j=0;j<steps;j++){
    const v0=j/steps,v1=(j+1)/steps,from=v=>{const p=panePoint(side*1.09,1.43+1.065*v);p[2]+=.005;return p;},
     to=v=>[side*(1.157-.013*v),1.69+.80*v,3.43];
    const q=[from(v0),to(v0),to(v1),from(v1)];f(side>0?q:q.reverse(),0x18232d);
   }
   // Continue the ceramic cowl into the side shoulder, with no open corner.
   const f0=panePoint(side*1.09,1.43);f0[2]+=.020;
   const stemY=1.405+.105;
   const bot=[side*1.09,stemY,frontCoachSurface(side*1.09,stemY)+.025];
   const low=[bot,[side*1.152,1.62,3.43],[side*1.157,1.69,3.43],f0];
   f(side>0?low:low.reverse(),0x121a21);
  }
 });cabWrap.material=new T.MeshPhysicalMaterial({vertexColors:true,side:T.DoubleSide,roughness:.32,metalness:.05,clearcoat:.28,envMap:skyReflection(T),envMapIntensity:.21});resources.push(cabWrap.material);cabWrap.receiveShadow=false;
 // Full-width actual cowl closes the depth between the white nose and sloped
 // glazing. It follows both surfaces instead of leaving the cab floor exposed.
 const cowl=batch(shell,'Shuttle / full-width windshield lower cowl',(_b,f)=>{
  const n=lite?20:44,bot=x=>{const y=1.402+.108*Math.pow(Math.abs(x)/1.09,4);return [x,y,frontCoachSurface(x,y)+.026];},
   top=x=>{const p=panePoint(x,1.49);p[2]+=.019;return p;};
  for(let i=0;i<n;i++){const a=-1.09+2.18*i/n,b=-1.09+2.18*(i+1)/n;f([bot(a),bot(b),top(b),top(a)],0x141c22);}
 });cowl.material=cabWrap.material;cowl.renderOrder=1;cowl.receiveShadow=false;
 const reflection=batch(shell,'Shuttle / windshield sky glints',(_b,f)=>{
   for(let i=0;i<12;i++){const a=-1.02+2.04*i/12,b=-1.02+2.04*(i+1)/12,y=x=>2.31+.035*Math.cos(x*2.1),pt=(x,y)=>{const p=panePoint(x,y);p[2]+=.003;return p;};
    f([pt(a,y(a)),pt(b,y(b)),pt(b,y(b)+.11),pt(a,y(a)+.11)],[0x8db1c7,0x9fbfce,0xc2dae7,0xb5d0df]);
   }
 });reflection.material=reflectionMat;reflection.renderOrder=5;reflection.receiveShadow=false;
 const rearSkin=panel(T,lite?22:48,lite?12:28,(u,v)=>{
  const y=1.525+v*1.064,x=(u*2-1)*(1.127-.064*smooth(2.48,2.59,y));
  return [x,y,rearCoachSurface(x,y)];
 },true);
 const bulkhead=batch(shell,'Shuttle / continuous pressed rear body',(_b,_f,a)=>a(rearSkin,pearl,m.identity()),true);bulkhead.material=bodyMat;bulkhead.receiveShadow=false;rearSkin.dispose();
 // The exhaust outlets are true holes in the bumper skin, with a tube inside.
 const rearOutline=bumperOutline(T);
 for(const x of [-.84,.84])rearOutline.holes.push(rearExhaustPath(T,x,.535));
 const bumperGeo=mappedShape(T,rearOutline,(x,y)=>[x,y,rearCoachSurface(x,y)-.075],true,lite?8:20);
 const backBumper=batch(shell,'Shuttle / sculpted rear bumper apertures',(_b,_f,a)=>a(bumperGeo,pearl,m.identity()),true);backBumper.material=bodyMat;backBumper.receiveShadow=false;bumperGeo.dispose();
 const well=batch(shell,'Shuttle / real wheel well liners',(_b,f)=>{
  const width=y=>y<=.55?1.055+(y-.465)/.085*.05:y<=.65?1.105+(y-.55)/.1*.03:y<=.83?1.135+(y-.65)/.18*.025:1.16;
  for(const side of [-1,1])for(const axle of axles){
   // Painted inner wheel tub is behind the tread, masking cabin trim above it.
   const circle=[],steps=lite?20:40;
   for(let k=0;k<=steps;k++){const a=k*Math.PI/steps;circle.push([side*1.06,wheelY+coachWheelArchRadius*Math.sin(a),axle+coachWheelArchRadius*Math.cos(a)]);}
   circle.push([side*1.06,wheelY,axle-coachWheelArchRadius]);f(side>0?circle.reverse():circle,0x22272a);
   const n=lite?16:32,start=Math.asin((.465-wheelY)/coachWheelArchRadius),
    pt=(theta,r,inset=0)=>{const y=wheelY+r*Math.sin(theta);return [side*(width(y)+.007-inset),y,axle+r*Math.cos(theta)];};
   for(let i=0;i<n;i++){
    const a=start+(Math.PI-2*start)*i/n,b=start+(Math.PI-2*start)*(i+1)/n;
    const lip=[pt(a,coachWheelArchRadius),pt(a,.479),pt(b,.479),pt(b,coachWheelArchRadius)];
    f(side>0?lip.reverse():lip,0xe0e2dd);
    const liner=[pt(a,coachWheelArchRadius,.003),pt(a,coachWheelArchRadius,.17),pt(b,coachWheelArchRadius,.17),pt(b,coachWheelArchRadius,.003)];
    f(side>0?liner:liner.reverse(),0x24292c);
   }
  }
 });well.receiveShadow=false;well.material=bodyMat;
 // Contoured front fascia, rounded mirror shells, cargo-panel seams and rear lamp housings.
 const trim=batch(shell,'Shuttle / sculpted lamps and mirrors',(b,f,a)=>{
  const rounded=(x,y,z,w,h,d,c,rx=0,ry=0,rz=0)=>shape(a,smoothBox,c,x,y,z,w,h,d,rx,ry,rz);
  rounded(0,.515,frontCoachSurface(0,.515)+.010,1.59,.033,.03,0xa7acaa);
  // The front upper/lower rubber windshield seals and paired parked wipers.
  for(const side of [-1,1]){
   rounded(side*.51,1.54,3.844,.77,.025,.027,0x202932,-.32,side*-.08,side*.12);
   rounded(side*.75,1.575,3.814,.26,.021,.022,0x13191e,-.34,side*-.11,side*.17);
   // The tapered front lamp pods are built as their own curved geometry below.
   // Rounded arm and black mirror glass, no larger than the previous side appendages.
   
   // Keep the nearside mirror ahead of the open doorway, clear of heads on the stairs.
   const offset=side>0?.50:0;
   rounded(side*1.226,2.18,3.08+offset,.14,.40,.21,pearl);
   rounded(side*1.226,2.18,2.965+offset,.11,.335,.027,0x445c69);
   rounded(side*1.226,2.33,2.98+offset,.074,.019,.011,0x92adb9);
   // Access-panel seams and recessed grabs, drawn on the real side surface.
   for(const z of [-2.62,-1.52,-.42,.69]){
    const y=.66,lo=z-.415,hi=z+.415,reach=Math.sqrt(coachWheelArchRadius**2-(y-wheelY)**2)+.022;
    let spans=[[lo,hi]];
    for(const a of axles)spans=spans.flatMap(([l,h])=>h<=a-reach||l>=a+reach?[[l,h]]:[[l,Math.min(h,a-reach)],[Math.max(l,a+reach),h]].filter(([l,h])=>h-l>.015));
    for(const [l,h] of spans)b(side*1.167,y,(l+h)/2,.008,.010,h-l,0xb3b7b4);
    b(side*1.167,1.075,z,.008,.010,.83,0xb3b7b4);
    const bottom=Math.max(.67,archTop(z-.38)+.024);if(bottom<1.075)b(side*1.168,(bottom+1.075)/2,z-.38,.008,1.075-bottom,.010,0xaeb4b1);
    rounded(side*1.174,.99,z+.25,.018,.040,.105,0x737e83);
   }
   // Tyre-adjacent mud flap.
   b(side*1.14,.49,-2.52,.038,.26,.15,0x252b31);

  }

  // Two narrow dark accent exits, separated by untouched white logo paint.
  for(const side of [-1,1]){
   let q=[[side*.67,1.84,-3.906],[side*1.025,1.89,-3.889],[side*1.02,1.815,-3.889],[side*.72,1.805,-3.906]];if(side<0)q.reverse();f(q,0x28323a);
  }
  rounded(0,.885,rearCoachSurface(0,.885)-.028,.15,.125,.04,0x253038);
  rounded(0,.785,rearCoachSurface(0,.785)-.012,.54,.148,.038,0x1b232c);
 },true);
 trim.material=bodyMat;trim.castShadow=false;trim.receiveShadow=false;
 // Dense curved tail housings conform to the same rear surface under the lenses.
 // Their outer edge rises, inner edge sweeps toward the centre at the lower tip.
 const housingGeos=[];
 for(const side of [-1,1])for(const [scale,depth,c] of [[1,.020,0x101a22],[.925,.030,0x687984],[.86,.041,0x17232d]]){
  const g=panel(T,lite?7:12,lite?14:32,(u,v)=>{
   const inner=.60+.246*smooth(0,.31,v)+.004*v,outer=1.065-.025*smooth(.88,1,v);
   const ax=.90+(inner+(outer-inner)*u-.90)*scale;
   const bottom=.735+.031*u,top=1.655+.115*u,y=1.25+(bottom+(top-bottom)*v-1.25)*scale;
   return [side*ax,y,rearOuter(ax,y)-depth];
  },side>0);
  housingGeos.push([g,c]);
 }
 const tailHousing=batch(shell,'Shuttle / curved sweeping tail light housings',(_b,_f,a)=>{for(const [g,c] of housingGeos)a(g,c,m.identity());},true);
 tailHousing.material=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.26,metalness:.23,clearcoat:.65,envMap:skyReflection(T),envMapIntensity:.45});resources.push(tailHousing.material);tailHousing.receiveShadow=false;for(const [g] of housingGeos)g.dispose();
 const tailAccents=batch(shell,'Shuttle / tail lamp chrome sweeping inserts',(_b,f)=>{
  for(const side of [-1,1]){const P=(x,y)=>[side*x,y,rearOuter(x,y)-.053],q=[P(.85,1.285),P(1.032,1.36),P(1.032,1.32),P(.85,1.245)];f(side>0?q:q.reverse(),0x80929b);}
 });tailAccents.material=bodyMat;tailAccents.receiveShadow=false;
 const intakeShape=new T.Shape();intakeShape.moveTo(-.48,.716);intakeShape.quadraticCurveTo(-.50,.646,-.40,.641);intakeShape.lineTo(.40,.641);intakeShape.quadraticCurveTo(.50,.646,.48,.716);intakeShape.quadraticCurveTo(0,.735,-.48,.716);
 const intakeGeo=mappedShape(T,intakeShape,(x,y)=>[x,y,frontCoachSurface(x,y)+.020],false,lite?8:16);
 const grilleFront=batch(shell,'Shuttle / lower front intake',(b,_f,a)=>{
  a(intakeGeo,0x17222b,m.identity());for(let j=0;j<3;j++)b(0,.655+j*.024,frontCoachSurface(0,.655+j*.024)+.028,.82,.009,.014,0x718089);
 },true);grilleFront.material=bodyMat;grilleFront.receiveShadow=false;intakeGeo.dispose();
 const grille=new T.Shape();grille.moveTo(-.86,1.51);grille.quadraticCurveTo(0,1.53,.86,1.51);
 grille.bezierCurveTo(.83,1.34,.67,1.10,.45,1.005);grille.quadraticCurveTo(0,.953,-.45,1.005);
 grille.bezierCurveTo(-.67,1.10,-.83,1.34,-.86,1.51);
 const grilleGeo=mappedShape(T,grille,(x,y)=>[x,y,rearOuter(x,y)-.032],true,lite?12:24),barGeo=[];
 for(const [y,w] of [[1.443,1.59],[1.314,1.47],[1.185,1.27],[1.056,1.00]]){
  const g=panel(T,lite?22:42,4,(u,v)=>{
   const x=(u*2-1)*w/2,edge=Math.min(u,1-u),round=smooth(0,.028,edge),dip=.012*(1-smooth(.24,.37,Math.abs(u-.5)*2));
   const yy=y-dip+(.052*(v-.5)*round);
   return [x,yy,rearOuter(x,yy)-.069];
  },true);barGeo.push(g);
 }
 const rearGrille=batch(shell,'Shuttle / curved four-slot engine cooling grille',(_b,_f,a)=>{a(grilleGeo,0x17222b,m.identity());for(const g of barGeo)a(g,pearl,m.identity());},true);rearGrille.material=bodyMat;rearGrille.receiveShadow=false;grilleGeo.dispose();for(const g of barGeo)g.dispose();
 // Small integrated roof spoiler, recessed brake strip and two upper clearance lamps.
 const spoiler=panel(T,lite?18:36,5,(u,v)=>{
  const x=(u*2-1)*(1.079-.064*v),y=2.56+.105*v;return [x,y,-3.793+.082*v+.122*Math.pow(Math.abs(x)/1.08,4)];
 },true);
 const roofSpoiler=batch(shell,'Shuttle / integrated rear roof spoiler',(_b,_f,a)=>a(spoiler,pearl,m.identity()),true);roofSpoiler.material=bodyMat;roofSpoiler.receiveShadow=false;spoiler.dispose();
 // Genuine rounded almond-shaped headlamps: integrated into the sloped face.
 function lampOutline(scale=1){
  const sh=new T.Shape(),cx=.69,cy=1.075,P=(x,y)=>[cx+(x-cx)*scale,cy+(y-cy)*scale];
  sh.moveTo(...P(.28,.962));sh.bezierCurveTo(...P(.42,1.03),...P(.78,1.205),...P(1.025,1.245));
  sh.bezierCurveTo(...P(1.019,1.165),...P(.960,1.080),...P(.82,1.013));
  sh.bezierCurveTo(...P(.59,.925),...P(.40,.915),...P(.28,.962));return sh;
 }
 const lampGeo=[];
 for(const side of [-1,1])for(const [sc,zoff,c] of [[1,.012,0x111a21],[.92,.021,0x374853],[.82,.027,0x202e38]]){
  const g=mappedShape(T,lampOutline(sc),(x,y)=>[side*x,y,frontCoachSurface(x,y)+zoff],side<0,lite?12:24);lampGeo.push([g,c]);
 }
 const headPods=batch(shell,'Shuttle / curved swept headlamp pods',(_b,_f,a)=>{for(const [g,c] of lampGeo)a(g,c,m.identity());},true);
 headPods.material=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.20,metalness:.30,clearcoat:.9,clearcoatRoughness:.12,envMap:skyReflection(T),envMapIntensity:.8});resources.push(headPods.material);headPods.receiveShadow=false;for(const [g] of lampGeo)g.dispose();
 const projectorTorus=new T.TorusGeometry(.5,.063,lite?6:10,lite?14:26);
 const projectors=batch(shell,'Shuttle / inset polished front projectors',(_b,_f,a)=>{
  for(const side of [-1,1])for(let j=0;j<3;j++){
   const x=.525+j*.16,y=1.015+j*.053,z=frontCoachSurface(x,y)+.041,rx=-.12,ry=side*.15;
   shape(a,projectorTorus,0xaeb9c1,side*x,y,z,.092,.077,.028,rx,ry);
   shape(a,lensRound,0x4d6474,side*x,y,z+.005,.071,.065,.026,rx,ry);
   shape(a,lensRound,0x9fb9c7,side*x-.012,y+.013,z+.017,.026,.019,.012,rx,ry);
  }
 },true);projectors.material=new T.MeshPhysicalMaterial({vertexColors:true,roughness:.17,metalness:.42,clearcoat:.65,envMap:skyReflection(T),envMapIntensity:.68});resources.push(projectors.material);projectors.receiveShadow=false;projectorTorus.dispose();
 // Fog-light recesses sit tightly in the lower chin rather than projecting as blocks.
 const fog=batch(shell,'Shuttle / lower bumper fog recesses',(_b,_f,a)=>{
  for(const side of [-1,1]){
   const x=side*.79,y=.585,z=frontCoachSurface(x,y)+.012;
   shape(a,smoothBox,0x4b5962,x,y,z,.32,.105,.025,0,side*.10);
   shape(a,smoothBox,0x252f35,x,y,z+.015,.26,.075,.019,0,side*.10);
   shape(a,lensRound,0xadbfc7,x,y,z+.027,.12,.062,.021,0,side*.10);
  }
 },true);fog.material=bodyMat;fog.receiveShadow=false;
 // Hollow oval pipe outlets, visible inner wall and deliberately recessed end.
 const mirrors=batch(shell,'Shuttle / curved door mirror arms',(_b,_f,a)=>{
  for(const side of [-1,1]){
   const curve=new T.CatmullRomCurve3([[side*1.10,2.37,3.15],[side*1.26,2.40,side>0?3.41:3.20],[side*1.31,2.36,side>0?3.62:3.26],[side*1.27,2.23,side>0?3.62:3.15]].map(v=>new T.Vector3(...v)));
   const g=new T.TubeGeometry(curve,lite?9:18,.037,lite?6:12,false);a(g,pearl,m.identity());g.dispose();
  }
 },true);mirrors.material=bodyMat;mirrors.receiveShadow=false;
 const exhaustTube=new T.CylinderGeometry(.5,.48,1,lite?12:24,1,true);
 const exhaustRing=new T.TorusGeometry(.45,.064,8,lite?16:32);
 const exhaustDisc=new T.CircleGeometry(.45,lite?12:24);exhaustDisc.rotateY(Math.PI);
 const exhaust=batch(shell,'Shuttle / hollow exhaust outlets',(_b,_f,a)=>{
  for(const side of [-1,1]){
   const x=side*.84,y=.535,z=rearCoachSurface(x,y)-.075;
   shape(a,exhaustTube,0x575f64,x,y,z+.055,.235,.13,.113,Math.PI/2);
   shape(a,exhaustRing,0xb4bdc2,x,y,z-.006,.235,.113,.045);
   shape(a,exhaustDisc,0x10171c,x,y,z+.068,.223,.106,.035);
  }
 },true);exhaust.material=new T.MeshStandardMaterial({vertexColors:true,metalness:.65,roughness:.27,side:T.DoubleSide});resources.push(exhaust.material);exhaust.receiveShadow=false;
 exhaustTube.dispose();exhaustRing.dispose();exhaustDisc.dispose();
 const ringLens=new T.TorusGeometry(.5,.065,8,lite?14:24);
 const rearPositions=side=>[[.947,1.575],[.947,1.405],[.933,1.19],[.914,1.005],[.858,.848]].map(([x,y])=>[side*x,y,rearOuter(x,y)-.060]);
 const lampRings=batch(shell,'Shuttle / rear lamp chrome bezels',(_b,_f,a)=>{
  for(const side of [-1,1])for(const [x,y,z] of rearPositions(side)){
   shape(a,ringLens,0x9daab1,x,y,z,.143,.143,.052,0,-side*.25);
   shape(a,lensRound,0x17232b,x,y,z-.006,.142,.142,.047,0,-side*.25);
  }
 },true);lampRings.material=new T.MeshStandardMaterial({vertexColors:true,metalness:.62,roughness:.25});resources.push(lampRings.material);lampRings.receiveShadow=false;
 ringLens.dispose();
 const lamps=batch(shell,'Shuttle / illuminated exterior lenses',(b,f,a)=>{
  for(const side of [-1,1]){
   // Amber marker in the side reflector and solid clear reverse lens.
   shape(a,smoothBox,0xcfa455,side*1.167,.99,side>0?2.41:2.94,.021,.061,.13);
   const [x,y,z]=rearPositions(side)[4];shape(a,lensRound,0xd5e0df,x,y,z-.025,.116,.116,.027);
  }
 },true);lamps.material=lensMat;lamps.receiveShadow=false;
 const amber=batch(shell,'Shuttle / amber rear indicators',(_b,_f,a)=>{
  for(const side of [-1,1])for(const i of [0,1]){
   const [x,y,z]=rearPositions(side)[i];shape(a,lensRound,0x9d5b13,x,y,z-.025,.116,.116,.027);
   shape(a,lensRound,0xd4912d,x-.014,y+.016,z-.036,.044,.040,.011);
  }
 },true);amber.material=new T.MeshPhysicalMaterial({vertexColors:true,metalness:.22,roughness:.26,clearcoat:.68,envMap:skyReflection(T),envMapIntensity:.40});resources.push(amber.material);amber.receiveShadow=false;
 const rear=batch(shell,'Shuttle / red tail and brake lenses',(b,_f,a)=>{
  for(const side of [-1,1])for(const i of [2,3]){
   const [x,y,z]=rearPositions(side)[i];shape(a,lensRound,0xa51c2a,x,y,z-.026,.116,.116,.027);
   shape(a,lensRound,0xd6424a,x-.015,y+.018,z-.036,.058,.042,.014);
  }
  shape(a,smoothBox,0x851e25,0,2.61,-3.773,1.20,.047,.036);
  shape(a,smoothBox,0xc52432,0,2.61,-3.793,1.12,.026,.022);
  for(const side of [-1,1]){shape(a,lensRound,0x3b3133,side*.91,2.61,-3.759,.121,.057,.030);shape(a,lensRound,0x9e3136,side*.91,2.61,-3.779,.096,.039,.020);}
 },true);rear.material=redMat;rear.receiveShadow=false;
 smoothBox.dispose();lensRound.dispose();
 return {setNear(on){glassMat.opacity=on?.38:.88;},update(speed,door){redMat.emissiveIntensity=speed<.2||door>.2?.34:.07;}};
}
