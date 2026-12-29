import {pagar} from './arena-access.mjs';
import {isEastRamp} from './approaches.mjs';
import {gateLocal} from '../campus-packs/campus-road-plan.mjs';
import {makeCurve} from '../campus-packs/campus-road-math.mjs';
import {MELATI_PATH} from '../melati.mjs';
import {campusProfile as ground} from '../campus-height.mjs';

export const gateTwo=[-92.6,127.4],gateThree=MELATI_PATH[0];
export const gateThreeYaw=Math.atan2(-221.63-gateThree[0],-20.03-gateThree[1]);
const kerb=u=>gateLocal(u,14.6-.045*u);
export const perimeter=[
 [-213.18,-24.14],[-206,-7],[-191,24],[-174,64],[-166,87],[-156,130],[-150,144],[-144,153],[-122,146],[-109,139],[-100,133],[-97,127.4],gateTwo,
 [-87.3,124.7],[-79.4,113.6],kerb(-76),kerb(-42),kerb(-12),kerb(12),...pagar.slice(1).map(([x,z])=>[x+.26,z+.55]),
 [57,43.1],[67,46],[75,49.8],[81,53.3],[85.5,54],[90,57.3],[99.2,64.2],[106,71],[111,84],[123,96],[137,106],[152,114],[157,114],[170,103],[201,76],[217,54.6],[237,46],
 [258,30],[274,21],[286,18],[316,18.4],[334,18],[351,10],[370,4],[392,0],[386,-11],[387,-23],[386,-38],[382,-56],[375,-69],[368,-76],[390,-116],
 [379,-127],[368,-125],[341,-88],[330,-74],[316,-76],[315,-146],[177,-149],[102,-151],[22,-144],[-36,-146],[-105,-146],[-141,-133],[-185,-106],[-189,-93],
 [-221,-59],[-231.7,-52],[-224.2,-41.3],[-217.5,-27],gateThree
];
export function distanceToLine(x,z,pts){
 let min=Infinity;
 for(let i=1;i<pts.length;i++){
  const [a,b]=pts[i-1],dx=pts[i][0]-a,dz=pts[i][1]-b;
  const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1))),u=x-a-t*dx,v=z-b-t*dz;
  const d=u*u+v*v;if(d<min)min=d;
 }
 return Math.sqrt(min);
}
export function entrancePaint(rect){
 rect(-92.6,128.6,7.45,5.3,'#868880');
 for(let j=0;j<4;j++)rect(-94.22,129.2+j*.53,2.67,.24,'#f5cd55');
 rect(-90.97,125.73,2.61,.24,'#f8f2db');rect(-92.6,128.9,.14,5.5,'#f8d169');
 const [x,z]=gateThree,c=Math.cos(gateThreeYaw),s=Math.sin(gateThreeYaw);
 rect(x,z,5.64,4.6,'#808a87',gateThreeYaw);
 for(const h of [1.32,1.93,2.54])rect(x+s*h,z+c*h,4.64,.22,'#f3ce68',gateThreeYaw);
 for(let i=-6;i<=6;i++)rect(-239.3+i*.61,-63.5+i*.68,.48,2.6,'#f6f4e7',-.84);
}
export function terrainLevel(terrain){
 const {width,height,widthSegments:nx,heightSegments:nz}=terrain.geometry.parameters,arr=terrain.geometry.attributes.position.array;
 const stride=nx+1,x0=arr[0],z0=arr[2],sx=nx/width,sz=nz/height,s3=stride*3;
 const level=(x,z)=>{
  const u=(x-x0)*sx,v=(z-z0)*sz,i=u|0,j=v|0,k=(j*stride+i)*3,a=u-i,b=v-j;
  return a+b<1?arr[k+1]*(1-a-b)+arr[k+4]*a+arr[k+s3+1]*b:arr[k+s3+4]*(a+b-1)+arr[k+4]*(1-b)+arr[k+s3+1]*(1-a);
 };
 // The terrain is fixed after grading. A convex interpolation on each
 // triangle cannot leave the range of its vertices. Only traffic needs
 // these bounds, so other consumers do not scan the whole grid.
 level.heightBounds=()=>{
  const geo=terrain.geometry;
  if(!geo.boundingBox)geo.computeBoundingBox();
  return geo.boundingBox;
 };
 return level;
}
export function boundaryMesh(T,terrain,plan,streets=[]){
 const level=terrainLevel(terrain),roads=plan.roads.filter(([k])=>k==='road');
 for(const [id,w,pts] of streets)if(isEastRamp(id))roads.push(['road',pts,w+1.7]);
 const corridors=roads.map(([,pts,w])=>{
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,r=w*.5+.33;
  for(const [x,z] of pts){if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z;}
  return {pts,r,left:x0-r,right:x1+r,top:z0-r,bottom:z1+r};
 });
 const offsets=[],indices=[],colors=[],normals=[],bands=[];
 const glow=new T.Color('#5495be'),core=new T.Color('#569dca'),rim=new T.Color('#386583'),ink=new T.Color('#008ff0'),border=new T.Color('#f5fdff');
 function quad(x,z,X,Z,c,s,l,r,tint){
  const j=offsets.length/4;
  for(const [a,b,e] of [[x,z,l],[x,z,r],[X,Z,r],[X,Z,l]]){
   offsets.push(a,b,c*e,s*e);bands.push(tint===ink?0:tint===border?1:Math.abs(e));
   colors.push(tint.r,tint.g,tint.b,1);normals.push(0,1,0);
  }
  indices.push(j,j+1,j+2,j,j+2,j+3);
 }
 for(let i=1,step=0;i<perimeter.length;i++){
  const [a,b]=perimeter[i-1],[u,v]=perimeter[i],dx=u-a,dz=v-b,len=Math.hypot(dx,dz),n=Math.ceil(len/.5),c=dz/len,s=-dx/len;
  for(let k=0;k<n;k++,step++){
   const x=a+dx*k/n,z=b+dz*k/n,X=x+dx/n,Z=z+dz/n,mx=(x+X)/2,mz=(z+Z)/2;
   if(corridors.some(q=>mx>=q.left&&mx<=q.right&&mz>=q.top&&mz<=q.bottom&&distanceToLine(mx,mz,q.pts)<q.r))continue;
   if(plan.gates.some(({p,span})=>(p[0]-mx)**2+(p[1]-mz)**2<(span/2+.45)**2))continue;
   if(step%11<8){quad(x,z,X,Z,c,s,-.74,-.45,border);quad(x,z,X,Z,c,s,-.45,.45,ink);quad(x,z,X,Z,c,s,.45,.74,border);}
   else quad(x,z,X,Z,c,s,-.74,.74,border);
   quad(x,z,X,Z,c,s,-1.55,-.74,glow);quad(x,z,X,Z,c,s,.74,1.55,glow);
  }
 }
 const offArr=new Float32Array(offsets),bandArr=new Float32Array(bands);
 const posArr=new Float32Array(normals.length),colArr=new Float32Array(colors);
 const geo=new T.BufferGeometry(),pos=new T.BufferAttribute(posArr,3),col=new T.BufferAttribute(colArr,4);
 geo.setIndex(indices);geo.setAttribute('position',pos);geo.setAttribute('color',col);geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
 const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
 mesh.material.forceSinglePass=true;mesh.name='Campus · dashed perimeter';
 const blueTmp=new T.Color(),trimTmp=new T.Color();
 let lastGlow=-1,prior=0;
 function setGlow(gain){
  if(gain===lastGlow)return;lastGlow=gain;
  blueTmp.copy(ink).lerp(core,gain);trimTmp.copy(border).lerp(rim,gain);
  const a0=1-.38*gain,a1=1-.7*gain,a2=.09*gain;
  for(let i=0,n=bandArr.length;i<n;i++){
   const bd=bandArr[i],tint=bd===0?blueTmp:bd===1?trimTmp:glow,j=i*4;
   colArr[j]=tint.r;colArr[j+1]=tint.g;colArr[j+2]=tint.b;colArr[j+3]=bd===0?a0:bd===1?a1:bd<1?a2:0;
  }
  col.needsUpdate=true;
 }
 function resize(d,h){
  const sc=Math.min(1.8,Math.max(.15,2.05*d/h));if(Math.abs(sc-prior)<.06)return;prior=sc;
  for(let k=0,j=0,len=offArr.length;k<len;k+=4,j+=3){
   const x=offArr[k]+sc*offArr[k+2],z=offArr[k+1]+sc*offArr[k+3];
   posArr[j]=x;posArr[j+1]=level(x,z)+.052;posArr[j+2]=z;
  }
  pos.needsUpdate=true;
 }
 setGlow(0);resize(330,760);
 return {mesh,resize,setGlow};
}

export const coveredWalk=[[-214.81,-27.7],...MELATI_PATH.slice(1)];
export function coveredWalkGeometry(box,face){
 const curve=makeCurve({points:coveredWalk,width:3.62,round:0});
 for(let i=1;i<coveredWalk.length;i++){
  const [x,z]=coveredWalk[i-1],[u,v]=coveredWalk[i],dx=u-x,dz=v-z,len=Math.hypot(dx,dz),ang=Math.atan2(dx,dz),n=Math.ceil(len/4.1);
  const at=(t,s,h)=>[x+dx*t+dz*s/len,ground(x+dx*t,z+dz*t)+h,z+dz*t-dx*s/len];
  const rAt=(t,s,h)=>{const [X,Z]=curve.at(curve.s[i-1]+len*t,s);return [X,ground(x+dx*t,z+dz*t)+h,Z];};
  const sup=t=>{const [X,Y,Z]=at(t,-1.49,0),ft=Math.min(Y,ground(X,Z))-.46;box(X,(Y+2.7+ft)/2,Z,.12,Y+2.7-ft,.13,'#657675',ang);box(...at(t,.1,2.649),3.6,.113,.1,'#657675',ang);};
  const cov=k=>{const m=x+dx*(k+.5)/n;return !(m<-233.6&&m>-245.5);};
  for(let k=0;k<n;k++){
   if(!cov(k))continue;
   const t=k/n,r=(k+1)/n;
   face(rAt(t,-1.71,2.815),rAt(r,-1.71,2.815),rAt(r,1.91,2.815),rAt(t,1.91,2.815),'#a5b9b7');
   face(rAt(t,1.91,2.725),rAt(r,1.91,2.725),rAt(r,-1.71,2.725),rAt(t,-1.71,2.725),'#bac8c4');
   face(rAt(t,-1.71,2.725),rAt(r,-1.71,2.725),rAt(r,-1.71,2.815),rAt(t,-1.71,2.815),'#597678');
   face(rAt(t,1.91,2.815),rAt(r,1.91,2.815),rAt(r,1.91,2.725),rAt(t,1.91,2.725),'#597678');
   if((i===1&&k===0)||(k>0&&!cov(k-1)))face(rAt(t,-1.71,2.815),rAt(t,1.91,2.815),rAt(t,1.91,2.725),rAt(t,-1.71,2.725),'#597678');
   if((i===coveredWalk.length-1&&k===n-1)||(k<n-1&&!cov(k+1)))face(rAt(r,1.91,2.815),rAt(r,-1.71,2.815),rAt(r,-1.71,2.725),rAt(r,1.91,2.725),'#597678');
   sup(t);
   const m=x+dx*(t+r)/2;if((m>=-233.6&&m+dx/n<-233.6)||(i===coveredWalk.length-1&&k===n-1))sup(r);
  }
 }
}

function sign(T,scene,at,a,n,w){
 const c=document.createElement('canvas');c.width=640;c.height=80;
 const g=c.getContext('2d');g.fillStyle='#17405a';g.fillRect(0,0,640,80);g.fillStyle='#f5fbfa';g.textAlign='center';g.textBaseline='middle';g.font='bold 51px sans-serif';g.fillText('TAR UMT    •    PINTU '+n,320,42);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const plate=new T.Mesh(new T.PlaneGeometry(w,w/8),new T.MeshBasicMaterial({map,toneMapped:false}));
 plate.position.set(...at);plate.rotation.y=a;plate.name='Pintu '+n+' · fascia';scene.add(plate);
}
function fence(pts,box){
 for(let j=1;j<pts.length;j++){
  const [x,z]=pts[j-1],dx=pts[j][0]-x,dz=pts[j][1]-z,a=Math.atan2(-dz,dx),len=Math.hypot(dx,dz),n=Math.ceil(len/2.6);
  const part=(k,h,w,b,d,col)=>{const u=x+dx*k/n,v=z+dz*k/n;box(u,ground(u,v)+h,v,w,b,d,col,a);};
  for(let i=0;i<=n;i++){
   part(i,.69,.26,2.3,.28,'#dedfd8');part(i,1.88,.34,.13,.38,'#f4f1dd');if(i===n)break;
   part(i+.5,-.16,len/n,.99,.19,'#ced1ca');
   for(const h of [.47,1.52])part(i+.5,h,len/n,.09,.1,'#586769');
   for(let k=1;k<=8;k++)part(i+k/9,1,.05,1.21,.06,'#6b8081');
  }
 }
}
export function entrances(T,scene,box,face){
 coveredWalkGeometry(box,face);
 const refuge=[[-89.13,128.7],[-89.13,122.4],[-85.3,119.2],[-83.9,120.35],[-86.2,125.9],[-88.5,128.7]];
 const pt=([x,z],h)=>[x,ground(x,z)+h,z];
 for(let i=0;i<refuge.length;i++){
  const a=refuge[i],b=refuge[(i+1)%refuge.length],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz),cnt=Math.ceil(len/.58);
  face(pt(a,.17),pt(b,.17),pt([-87,124],.17),null,'#d5d2bd');
  for(let j=0;j<cnt;j++){const t=(j+.5)/cnt,x=a[0]+t*dx,z=a[1]+t*dz;box(x,ground(x,z)-.04,z,len/cnt+.01,.53,.15,j%2?'#384652':'#eee8da',Math.atan2(-dz,dx));}
 }
 for(const f of [[[-110,139.9],[-101.5,135],[-98.9,129.5],[-96.58,127.4]],[[-86.4,123],[-79.4,113.6],[-75,111.1]],[[-210,-18.4],[-208,-12],[-204,-2],[-199,8.6]]])fence(f,box);
 for(const [n,[x,z],a,r] of [[2,gateTwo,0,3.79],[3,gateThree,gateThreeYaw,3.15]]){
  const y=ground(x,z),c=Math.cos(a),s=Math.sin(a),pos=(u,h,v)=>[x+u*c+v*s,y+h,z-u*s+v*c],part=(u,h,v,w,b,d,col)=>box(...pos(u,h,v),w,b,d,col,a);
  const white='#e7e8df',blue='#27485b';
  for(const side of [-1,1]){
   const u=side*r,[px,,pz]=pos(u,0,0),rise=ground(px,pz)-y;
   part(u,rise-.15,0,.74,.91,3.05,'#b6baba');part(u,1.91,0,.44,4.5,.65,white);part(u,1.73,.35,.26,3.37,.08,blue);part(u,3.8,0,.8,.22,1.88,'#607576');
   for(let i=-2;i<=2;i++)part(u,rise+.22,i*.57,.77,.18,.55,i%2?white:blue);
   part(u-side*.42,.47+rise*.5,.29,.29,1.41-rise,.35,'#e29c3d');
   for(let i=0;i<7;i++)part(u-side*.42,1.25+i*.34,.29,.085,.34,.085,i%2?white:'#c53c36');
  }
  part(0,4.14,0,2*r+.68,.73,2.04,blue);part(0,3.82,1.04,2*r+.68,.076,.075,'#deb24e');part(0,4.56,0,2*r+.99,.16,2.54,'#819b9e');
  for(let j=-5;j<=5;j++)part(j*r*.193,4.66,0,.065,.067,2.53,'#c3d1cf');
  sign(T,scene,pos(0,4.19,1.028),a,n,4.43);
  const booth=r+1.69,sb=n===2?2.3:0,[bx,,bz]=pos(booth,0,-.88-sb),lift=ground(bx,bz)-y;
  const st=(u,h,v,...rest)=>part(u,h+lift,v-sb,...rest);
  st(booth,-.19,-.88,3.05,1.14,3.23,'#aeb1a4');st(booth,.87,-.88,2.55,1.05,2.63,n===2?'#c46942':'#d4dcca');st(booth,2.06,-.88,2.57,1.37,2.65,'#42676d');
  for(const side of [-1,1])for(const end of [-1,1])st(booth+1.23*side,2.07,-.88+end*1.28,.16,1.56,.16,white);
  st(booth,2.11,.48,.08,1.5,.08,white);
  for(const h of [1.36,2.75])st(booth,h,-.88,2.69,.1,2.71,white);
  st(booth,2.91,-.88,2.69,.38,2.78,white);st(booth,3.19,-.88,3.31,.25,3.48,blue);st(booth,3.34,-.88,3.12,.06,3.27,'#9aafaf');
 }
}

export const railPath=[[-497,-361],[-485,-341],[-451,-303],[-414,-247],[-389,-214],[-328,-137],[-265,-57],[-255,-45],[-247,-35],[-238,-21],[-229,-6],[-224,8],[-200,73],[-193,88],[-182,111],[-178,121],[-153,201],[-147,239],[-142,258],[-136,275],[-127,299],[-115,321],[-100,345],[-75,375]];
export function rail(T,plan,streets,box,face){
 const path=new T.CatmullRomCurve3(railPath.map(([x,z])=>new T.Vector3(x,ground(x,z)+6.2,z)));
 const count=Math.ceil(path.getLength()/3.1),points=path.getSpacedPoints(count);
 const roads=[...streets.map(([,w,p])=>[w/2+.71,p]),...plan.roads.map(([,p,w])=>[w/2+.71,p])].map(([r,p])=>{
  let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const [x,z] of p){if(x<x0)x0=x;if(x>x1)x1=x;if(z<z0)z0=z;if(z>z1)z1=z;}
  return [r,p,x0-r,x1+r,z0-r,z1+r];
 });
 const at=(i,s,h)=>{const v=points[i],d=points[Math.min(count,i+1)].clone().sub(points[Math.max(0,i-1)]).normalize();return [v.x+d.z*s,v.y+h,v.z-d.x*s];};
 for(let i=0,last=-8;i<count;i++){
  const {x,y,z}=points[i],strip=(a,b,h,k,col)=>face(at(i,a,h),at(i+1,a,h),at(i+1,b,k),at(i,b,k),col);
  strip(-1.69,1.69,0,0,'#bac4c4');strip(1.69,-1.69,-.55,-.55,'#9ca7a9');
  for(const s of [-1,1]){
   strip(s*1.69,s*1.69,-.55,.14,'#97a7a8');strip(s*1.69,s*1.52,.14,.14,'#e8eee7');
   for(const r of [.48,1.13])strip(s*(r-.06),s*(r+.06),.04,.04,'#738586');
  }
  if(i-last>=6&&roads.every(([r,p,x0,x1,z0,z1])=>x<x0||x>x1||z<z0||z>z1||distanceToLine(x,z,p)>r)){
   const foot=ground(x,z)-1;box(x,(y+foot)/2,z,.83,y-foot,.83,'#aebbb9');last=i;
  }
 }
}
