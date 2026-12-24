// Coachwork from rounded horizontal sections. Nominal travel envelope stays
// 2.34 x 7.72 m; additional badges/lights stay within prior trim dimensions.
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
const pearl=0xe5e5df,ink=0x17202a,chrome=0xb3b9bb;
function ring(section,n){
 const [y,w,front,rear,rx,rz]=section,out=[];
 const corners=[[w-rx,front-rz], [w-rx,rear+rz],[-w+rx,rear+rz],[-w+rx,front-rz]];
 for(let j=0;j<4;j++)for(let i=0;i<=n;i++){const a=(j+i/n)*Math.PI/2;out.push([corners[j][0]+rx*Math.sin(a),y,corners[j][1]+rz*Math.cos(a)]);}
 return out;
}
function band(T,sections,n){
 const rs=sections.map(s=>ring(s,n)),m=rs[0].length,vertices=rs.flat(2),idx=[];
 for(let k=0;k<rs.length-1;k++)for(let j=0;j<m;j++){const i=k*m+j,h=k*m+(j+1)%m;idx.push(i,h,h+m,i,h+m,i+m);}
 for(const [k,reverse] of [[0,true],[rs.length-1,false]]){
  const centre=vertices.length/3,s=sections[k];vertices.push(0,s[0],(s[2]+s[3])*.5);
  for(let j=0;j<m;j++){const a=k*m+j,b=k*m+(j+1)%m;idx.push(centre,reverse?b:a,reverse?a:b);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(idx);g.computeVertexNormals();return g;
}
export function addCoachExterior(T,shell,batch,resources,lite){
 const smoothBox=new RoundedBoxGeometry(1,1,1,lite?2:3,.22),lensRound=new T.SphereGeometry(.5,lite?8:14,lite?5:9),m=new T.Matrix4(),q=new T.Quaternion(),p=new T.Vector3(),s=new T.Vector3();
 const shape=(add,g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>{q.setFromEuler(new T.Euler(rx,ry,rz));m.compose(p.set(x,y,z),q,s.set(w,h,d));add(g,c,m);};
 const bodyMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.14});
 const glassMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.18,metalness:.16,emissive:0x284762,emissiveIntensity:.14});
 const lensMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.19,metalness:.10,emissive:0xc8daea,emissiveIntensity:.13});
 const redMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.23,metalness:.07,emissive:0xd82724,emissiveIntensity:.18});resources.push(bodyMat,glassMat,lensMat,redMat);
 const geometry=[
  [band(T,[[.465,1.055,3.66,-3.68,.16,.22],[.55,1.105,3.78,-3.77,.18,.23],[.72,1.145,3.83,-3.82,.18,.23]],lite?3:5),0x26313a],
  [band(T,[[.65,1.135,3.81,-3.80,.18,.23],[.83,1.16,3.85,-3.85,.18,.23],[1.28,1.16,3.85,-3.85,.19,.24],[1.52,1.155,3.79,-3.82,.18,.23],[1.685,1.148,3.72,-3.79,.17,.22]],lite?3:5),pearl],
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
   const shade=y=>new T.Color().lerpColors(new T.Color(0x142c41),new T.Color(0x4e7089),Math.pow((y-1.45)/1.049,.7)).getHex();
   f([panePoint(x0,y0),panePoint(x1,y0),panePoint(x1,y1),panePoint(x0,y1)],[shade(y0),shade(y0),shade(y1),shade(y1)]);
  }
  // One continuous soft sky reflection ribbon follows the swept windshield.
  for(let i=0;i<nx;i++){const x0=-1.04+2.08*i/nx,x1=-1.04+2.08*(i+1)/nx,y=x=>2.22+.055*Math.cos(x*2.2);
   const pp=(x,y)=>{const p=panePoint(x,y);p[2]+=.003;return p;};f([pp(x0,y(x0)),pp(x1,y(x1)),pp(x1,y(x1)+.038),pp(x0,y(x0)+.038)],0x6c91a8);
  }
 });glass.material=glassMat;glass.receiveShadow=false;
 // Contoured front fascia, rounded mirror shells, cargo-panel seams and rear lamp housings.
 const trim=batch(shell,'Shuttle / sculpted lamps and mirrors',(b,f,a)=>{
  const rounded=(x,y,z,w,h,d,c,rx=0,ry=0,rz=0)=>shape(a,smoothBox,c,x,y,z,w,h,d,rx,ry,rz);
  rounded(0,.69,3.79,2.14,.23,.175,0xe3e5e1);
  rounded(0,.77,3.882,.88,.110,.018,ink);
  for(let j=0;j<3;j++)b(0,.733+j*.031,3.895,.81,.011,.009,0x87969c);
  // The front upper/lower rubber windshield seals and paired parked wipers.
  for(const side of [-1,1]){
   rounded(side*.55,1.452,3.861,1.02,.052,.024,ink,-.18,side*-.08);
   rounded(side*.53,2.491,3.495,1.02,.052,.045,ink,-.28,side*-.09);
   rounded(side*.54,1.492,3.851,.78,.020,.018,0x202932,-.25,side*-.08,side*.13);
   // Sleek light surround wrapping around the front corner.
   const X=x=>side*x,poly=(pts,c)=>{let p=pts.map(([x,y,z])=>[X(x),y,z+.055]);if(side>0)p.reverse();f(p,c);};
   poly([[.27,.955,3.857],[.33,1.090,3.857],[.91,1.175,3.807],[1.055,1.140,3.735],[.92,.997,3.807],[.52,.945,3.855]],ink);
   poly([[.35,.982,3.864],[.39,1.070,3.864],[.90,1.15,3.817],[1.015,1.123,3.758],[.89,1.021,3.817],[.52,.972,3.862]],chrome);
   rounded(side*.90,.859,3.778,.21,.074,.028,0x9eaaac,0,side*.17);
   // Rounded arm and black mirror glass, no larger than the previous side appendages.
   rounded(side*1.114,2.29,3.13,.22,.065,.11,ink,0,side*.12);
   rounded(side*1.226,2.22,3.08,.107,.312,.181,pearl);
   rounded(side*1.226,2.22,2.985,.080,.252,.035,0x445c69);
   rounded(side*1.226,2.33,2.98,.074,.019,.011,0x92adb9);
   // Access-panel seams and recessed grabs, drawn on the real side surface.
   for(const z of [-2.62,-1.52,-.42,.69]){b(side*1.167,.66,z,.008,.010,.83,0xb3b7b4);b(side*1.167,1.075,z,.008,.010,.83,0xb3b7b4);b(side*1.168,.87,z-.38,.008,.40,.010,0xaeb4b1);rounded(side*1.174,.99,z+.25,.018,.040,.105,0x737e83);}
   rounded(side*.956,1.25,-3.875,.265,1.11,.065,ink);
   rounded(side*.956,1.25,-3.913,.204,1.04,.025,0x34383b);
   // Tyre-adjacent mud flap and a concise rear bumper reflector recess.
   b(side*1.14,.49,-2.52,.038,.26,.15,0x252b31);
   rounded(side*.91,.59,-3.855,.48,.15,.058,0x76342f);
  }
  rounded(0,2.105,-3.818,2.10,.79,.12,pearl);
  rounded(0,1.819,-3.875,1.95,.085,.025,0x343d43);
  rounded(0,1.84,-3.898,1.33,.32,.052,pearl);
  rounded(0,1.20,-3.875,1.62,.68,.048,0x26323a);
  for(let j=0;j<4;j++)rounded(0,0.965+j*.142,-3.915,1.12+j*.14,.063,.035,pearl);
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
