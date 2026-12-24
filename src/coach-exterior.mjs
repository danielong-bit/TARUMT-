// Coachwork from rounded horizontal sections. Nominal travel envelope stays
// 2.34 x 7.72 m; additional badges/lights stay within prior trim dimensions.
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js';
const pearl=0xe5e5df,ink=0x17202a,chrome=0xb3b9bb;
function ring(section,n){
 const [y,w,front,rear,rx,rz]=section,out=[];
 const corners=[[w-rx,front-rz], [w-rx,rear+rz],[-w+rx,rear+rz],[-w+rx,front-rz]];
 for(let j=0;j<4;j++)for(let i=0;i<=n;i++){const a=(j+i/n)*Math.PI/2;out.push([corners[j][0]+rx*Math.sin(a),y,corners[j][1]+rz*Math.cos(a)]);}
 return out;
}
// Through-cut wheel wells join the side skin instead of painting a floating arch.
export const coachWheelArchRadius=.457;
const axles=[-2.02,2.02],wheelY=.415;
const archTop=z=>{const dz=Math.min(...axles.map(a=>Math.abs(z-a)));return dz<coachWheelArchRadius?wheelY+Math.sqrt(coachWheelArchRadius**2-dz**2):-Infinity;};
function band(T,sections,n,cutWells=false){
 const rs=sections.map(s=>ring(s,n)),m=rs[0].length,vertices=rs.flat(2),idx=[];
 const push=v=>{const i=vertices.length/3;vertices.push(...v);return i;};
 for(let k=0;k<rs.length-1;k++)for(let j=0;j<m;j++){
  const i=k*m+j,h=k*m+(j+1)%m;
  if(!cutWells||(j!==n&&j!==3*n+2)){idx.push(i,h,h+m,i,h+m,i+m);continue;}
  const a=rs[k][j],b=rs[k][(j+1)%m],c=rs[k+1][j],d=rs[k+1][(j+1)%m],sign=Math.sign(a[0]);
  // Absolute axle locations remain identical on every horizontal section.
  const low=Math.max(Math.min(a[2],b[2]),Math.min(c[2],d[2])),high=Math.min(Math.max(a[2],b[2]),Math.max(c[2],d[2]));
  let zList=[];
  for(const axle of axles){
   if(axle-coachWheelArchRadius>low&&axle+coachWheelArchRadius<high)
    for(let k=0;k<=n*5;k++)zList.push(axle+coachWheelArchRadius*Math.cos(k*Math.PI/(n*5)));
  }
  zList=[...new Set(zList)].sort((a,b)=>sign*(b-a));
  const points=[{lo:a[2],hi:c[2]},...zList.map(z=>({lo:z,hi:z})),{lo:b[2],hi:d[2]}];
  const edge=p=>{const y0=a[1],y1=c[1],floor=Math.min(y1,Math.max(y0,archTop(p.lo))),t=(floor-y0)/(y1-y0);return {bottom:[a[0]+(c[0]-a[0])*t,floor,p.lo+(p.hi-p.lo)*t],top:[c[0],y1,p.hi]};};
  for(let q=0;q<points.length-1;q++){
   const x=edge(points[q]),y=edge(points[q+1]);
   if(x.bottom[1]>=x.top[1]-1e-6&&y.bottom[1]>=y.top[1]-1e-6)continue;
   const v0=push(x.bottom),v1=push(y.bottom),v2=push(y.top),v3=push(x.top);
   idx.push(v0,v1,v2,v0,v2,v3);
  }
 }
 // Open underside and inner wheel wells; roof and upper body still closed.
 if(!cutWells)for(const [k,reverse] of [[0,true],[rs.length-1,false]]){
  const centre=vertices.length/3,s=sections[k];vertices.push(0,s[0],(s[2]+s[3])*.5);
  for(let j=0;j<m;j++){const a=k*m+j,b=k*m+(j+1)%m;idx.push(centre,reverse?b:a,reverse?a:b);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(idx);const welded=mergeVertices(g,1e-5);g.dispose();welded.computeVertexNormals();return welded;
}
export function addCoachExterior(T,shell,batch,resources,lite){
 const smoothBox=new RoundedBoxGeometry(1,1,1,lite?2:3,.22),lensRound=new T.SphereGeometry(.5,lite?8:14,lite?5:9),m=new T.Matrix4(),q=new T.Quaternion(),p=new T.Vector3(),s=new T.Vector3();
 const shape=(add,g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{q.setFromEuler(new T.Euler(rx,ry,rz));m.compose(p.set(x,y,z),q,s.set(w,h,d));add(g,c,m);};
 const bodyMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.14});
 const glassMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.18,metalness:.16,emissive:0x284762,emissiveIntensity:.14});
 const lensMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.19,metalness:.10,emissive:0xc8daea,emissiveIntensity:.13});
 const redMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.23,metalness:.07,emissive:0xd82724,emissiveIntensity:.18});resources.push(bodyMat,glassMat,lensMat,redMat);
 const geometry=[
  [band(T,[[.465,1.055,3.66,-3.68,.16,.22],[.55,1.105,3.78,-3.77,.18,.23],[.72,1.145,3.83,-3.82,.18,.23]],lite?3:5,true),pearl],
  [band(T,[[.65,1.135,3.81,-3.80,.18,.23],[.83,1.16,3.85,-3.85,.18,.23],[1.28,1.16,3.85,-3.85,.19,.24],[1.52,1.155,3.79,-3.82,.18,.23],[1.685,1.148,3.72,-3.79,.17,.22]],lite?3:5,true),pearl],
  [band(T,[[1.63,1.145,3.73,-3.79,.18,.22],[1.94,1.145,3.66,-3.78,.17,.22],[2.37,1.14,3.53,-3.77,.17,.22],[2.51,1.138,3.46,-3.76,.18,.24]],lite?3:5),ink],
  [band(T,[[2.49,1.148,3.52,-3.77,.18,.22],[2.58,1.145,3.49,-3.76,.19,.24],[2.67,1.102,3.40,-3.72,.21,.27],[2.745,1.023,3.29,-3.63,.23,.29]],lite?3:5),0xdfe1de]
 ];
 const body=batch(shell,'Shuttle / rounded coach shell',(_b,_f,a)=>{for(const [g,c] of geometry)a(g,c,m.identity());},true);
 body.material=bodyMat;body.castShadow=true;body.receiveShadow=false;for(const [g] of geometry)g.dispose();
 function panePoint(x,y){const v=(y-1.45)/1.049,edge=.12*Math.pow(Math.abs(x)/1.08,4);return [x,y+edge*(1-v),3.845-(y-1.45)*.258-.145*Math.pow(Math.max(0,Math.abs(x)-.74)/.34,2)];}
 const glass=batch(shell,'Shuttle / curved panorama glazing',(_b,f)=>{
  const nx=lite?10:18,ny=lite?3:6;
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const y0=1.45+1.049*j/ny,y1=1.45+1.049*(j+1)/ny,x0=-1.07+2.14*i/nx,x1=-1.07+2.14*(i+1)/nx;
   const shade=(x,y)=>{const v=Math.pow((y-1.45)/1.049,.75),r=Math.max(0,Math.cos((x+.52)*2.0))*.22;return new T.Color().lerpColors(new T.Color(0x152b3a),new T.Color(0x60839b),Math.min(1,v*.75+r)).getHex();};
   f([panePoint(x0,y0),panePoint(x1,y0),panePoint(x1,y1),panePoint(x0,y1)],[shade(x0,y0),shade(x1,y0),shade(x1,y1),shade(x0,y1)]);
  }
  // One continuous soft sky reflection ribbon follows the swept windshield.
  for(let i=0;i<nx;i++){const x0=-1.04+2.08*i/nx,x1=-1.04+2.08*(i+1)/nx,y=x=>2.22+.055*Math.cos(x*2.2);
   const pp=(x,y)=>{const p=panePoint(x,y);p[2]+=.003;return p;};f([pp(x0,y(x0)),pp(x1,y(x1)),pp(x1,y(x1)+.038),pp(x0,y(x0)+.038)],0x6c91a8);
  }
 });glass.material=glassMat;glass.receiveShadow=false;
 const well=batch(shell,'Shuttle / real wheel well liners',(_b,f)=>{
  const width=y=>y<=.55?1.055+(y-.465)/.085*.05:y<=.65?1.105+(y-.55)/.1*.03:y<=.83?1.135+(y-.65)/.18*.025:1.16;
  for(const side of [-1,1])for(const axle of axles){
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
  rounded(0,.61,3.79,2.14,.29,.175,0xe3e5e1);
  rounded(0,.51,3.80,1.78,.051,.13,0xb0b5b3);
  for(const side of [-1,1]){rounded(side*.75,.657,3.887,.37,.116,.027,0xbfc6c5,0,side*.11);rounded(side*.75,.657,3.91,.27,.061,.027,0x777f82,0,side*.11);}
  rounded(0,.77,3.882,.88,.110,.018,ink);
  for(let j=0;j<3;j++)b(0,.733+j*.031,3.895,.81,.011,.009,0x87969c);
  // The front upper/lower rubber windshield seals and paired parked wipers.
  for(const side of [-1,1]){
   rounded(side*.55,1.452,3.861,1.02,.052,.024,ink,-.18,side*-.08);
   rounded(side*.53,2.491,3.495,1.02,.052,.045,ink,-.28,side*-.09);
   rounded(side*.49,1.515,3.855,.70,.018,.015,0x202932,-.25,side*-.08,side*.13);
   // Sleek light surround wrapping around the front corner.
   const X=x=>side*x,poly=(pts,c)=>{let p=pts.map(([x,y,z])=>[X(x),y,z+.055]);if(side>0)p.reverse();f(p,c);};
   poly([[.27,.955,3.857],[.33,1.090,3.857],[.91,1.175,3.807],[1.055,1.140,3.735],[.92,.997,3.807],[.52,.945,3.855]],ink);
   poly([[.35,.982,3.864],[.39,1.070,3.864],[.90,1.15,3.817],[1.015,1.123,3.758],[.89,1.021,3.817],[.52,.972,3.862]],chrome);
   rounded(side*.90,.859,3.778,.21,.074,.028,0x9eaaac,0,side*.17);
   // Rounded arm and black mirror glass, no larger than the previous side appendages.
   rounded(side*1.12,2.31,3.13,.27,.081,.15,ink,0,side*.12);
   rounded(side*1.226,2.18,3.08,.14,.40,.21,pearl);
   rounded(side*1.226,2.18,2.965,.11,.335,.027,0x445c69);
   rounded(side*1.226,2.33,2.98,.074,.019,.011,0x92adb9);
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
   // Black sculpted swept tail housing, pointed inward at lower tip.
   let lamp=[[side*.83,1.70,-3.915],[side*1.07,1.68,-3.886],[side*1.07,.75,-3.886],[side*.65,.73,-3.915],[side*.83,.96,-3.915]];
   if(side<0)lamp.reverse();f(lamp,ink);
   rounded(side*.956,1.26,-3.914,.18,.92,.043,0x34383b);
   // Tyre-adjacent mud flap and a concise rear bumper reflector recess.
   b(side*1.14,.49,-2.52,.038,.26,.15,0x252b31);
   rounded(side*.91,.59,-3.855,.48,.15,.058,0x76342f);
  }
  rounded(0,2.108,-3.822,2.14,.80,.13,pearl);
  rounded(0,2.15,-3.895,1.78,.53,.035,0xd8dcd6);
  rounded(0,1.819,-3.875,1.95,.085,.025,0x343d43);
  rounded(0,1.84,-3.898,1.42,.36,.038,pearl);
  // Broad curved rear engine recess with four white cross bars.
  f([[-.83,1.51,-3.93],[-.73,1.24,-3.93],[-.49,.95,-3.93],[.49,.95,-3.93],[.73,1.24,-3.93],[.83,1.51,-3.93]].reverse(),0x26323a);
  for(let j=0;j<4;j++)rounded(0,0.994+j*.132,-3.948,1.01+j*.18,.055,.025,pearl);
  rounded(0,.83,-3.895,.50,.115,.045,0x253038);
  rounded(0,.78,-3.92,.43,.07,.025,0x1b232c);
  rounded(0,.61,-3.82,2.13,.25,.15,pearl);
  for(const side of [-1,1])rounded(side*.83,.51,-3.908,.25,.107,.035,0x6e7476);
  b(0,2.657,-3.796,1.30,.065,.026,0x722e35);
  rounded(0,.77,-3.84,.51,.12,.034,0x222c33);
 },true);
 trim.material=bodyMat;trim.castShadow=false;trim.receiveShadow=false;
 const lamps=batch(shell,'Shuttle / illuminated exterior lenses',(b,f,a)=>{
  for(const side of [-1,1]){
   const X=x=>side*x,poly=(pts,c)=>{let p=pts.map(([x,y,z])=>[X(x),y,z+.055]);if(side>0)p.reverse();f(p,c);};
   poly([[.43,1.007,3.872],[.46,1.055,3.872],[.88,1.122,3.825],[.96,1.11,3.784],[.85,1.055,3.825],[.56,1.005,3.870]],0x3c454a);
   for(let j=0;j<3;j++)shape(a,smoothBox,0xd8e5de,side*(.52+j*.15),1.045+j*.019,3.936-j*.025,.101,.052,.025,0,side*.13);
   poly([[.42,.992,3.875],[.90,1.035,3.825],[.94,1.015,3.814],[.50,.982,3.873]],0xb5d4dd);
   shape(a,smoothBox,0xeac16b,side*.99,1.092,3.831,.083,.069,.035,0,side*.33);
   // Amber marker in the side reflector and solid clear reverse lens.
   shape(a,smoothBox,0xcfa455,side*1.167,.99,2.94,.021,.061,.13);
   shape(a,lensRound,0xd4e1db,side*.956,.87,-3.945,.125,.125,.035);
   for(const y of [1.57,1.40])shape(a,lensRound,0xf5b34b,side*.956,y,-3.945,.126,.126,.035);
  }
 },true);lamps.material=lensMat;lamps.receiveShadow=false;
 const rear=batch(shell,'Shuttle / red tail and brake lenses',(b,_f,a)=>{
  for(const side of [-1,1])for(const y of [1.22,1.05]){
   shape(a,lensRound,0xc92e3b,side*.956,y,-3.945,.128,.128,.037);
  }
  b(0,2.659,-3.816,1.23,.037,.018,0xd33743);
 },true);rear.material=redMat;rear.receiveShadow=false;
 smoothBox.dispose();lensRound.dispose();
 return {update(speed,door){redMat.emissiveIntensity=speed<.2||door>.2?.75:.20;}};
}
