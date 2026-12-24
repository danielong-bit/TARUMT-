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
 const smoothBox=new RoundedBoxGeometry(1,1,1,lite?2:3,.22),m=new T.Matrix4(),q=new T.Quaternion(),p=new T.Vector3(),s=new T.Vector3();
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
 body.material=bodyMat;body.castShadow=true;for(const [g] of geometry)g.dispose();
 function panePoint(x,y){return [x,y,3.823-(y-1.60)*.274-.115*Math.pow(Math.max(0,Math.abs(x)-.78)/.30,2)];}
 const glass=batch(shell,'Shuttle / curved panorama glazing',(_b,f)=>{
  const nx=lite?10:18,ny=lite?3:6;
  for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
   const y0=1.605+.894*j/ny,y1=1.605+.894*(j+1)/ny,x0=-1.07+2.14*i/nx,x1=-1.07+2.14*(i+1)/nx;
   const shade=y=>new T.Color().lerpColors(new T.Color(0x142c41),new T.Color(0x4e7089),Math.pow((y-1.605)/.894,.7)).getHex();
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
  rounded(0,.71,3.766,2.16,.257,.143,0xd5d9d7);
  rounded(0,.78,3.842,1.06,.172,.027,ink);
  for(let j=0;j<5;j++)b(0,.724+j*.026,3.857,.98,.012,.012,0x87969c);
  // The front upper/lower rubber windshield seals and paired parked wipers.
  for(const side of [-1,1]){
   rounded(side*.61,1.626,3.731,.95,.077,.044,ink,-.18,side*-.08);
   rounded(side*.53,2.491,3.495,1.02,.052,.045,ink,-.28,side*-.09);
   rounded(side*.63,1.653,3.779,.72,.029,.023,0x202932,-.25,side*-.08,side*.13);
   // Sleek light surround wrapping around the front corner.
   const X=x=>side*x,poly=(pts,c)=>{let p=pts.map(([x,y,z])=>[X(x),y,z+.055]);if(side>0)p.reverse();f(p,c);};
   poly([[.34,1.075,3.853],[.88,1.30,3.79],[1.075,1.22,3.70],[1.02,1.04,3.74],[.58,.965,3.84]],ink);
   poly([[.42,1.10,3.858],[.88,1.269,3.796],[1.035,1.208,3.724],[.98,1.098,3.777],[.59,1.010,3.845]],chrome);
   rounded(side*.90,.859,3.778,.21,.074,.028,0x9eaaac,0,side*.17);
   // Rounded arm and black mirror glass, no larger than the previous side appendages.
   rounded(side*1.114,2.29,3.13,.22,.065,.11,ink,0,side*.12);
   rounded(side*1.226,2.22,3.08,.107,.312,.181,pearl);
   rounded(side*1.226,2.22,2.985,.080,.252,.035,0x445c69);
   rounded(side*1.226,2.33,2.98,.074,.019,.011,0x92adb9);
   // Access-panel seams and recessed grabs, drawn on the real side surface.
   for(const z of [-2.62,-1.52,-.42,.69]){b(side*1.167,.84,z,.012,.015,.83,0xaab1b0);b(side*1.167,1.27,z,.012,.015,.83,0xaab1b0);b(side*1.168,1.055,z-.38,.012,.43,.013,0x9ca5a6);rounded(side*1.174,1.13,z+.25,.018,.057,.13,0x737e83);}
   rounded(side*.963,1.30,-3.855,.265,1.18,.065,ink);
   rounded(side*.963,1.30,-3.893,.215,1.10,.029,0x552e35);
   // Tyre-adjacent mud flap and a concise rear bumper reflector recess.
   b(side*1.14,.49,-2.52,.038,.26,.15,0x252b31);
   rounded(side*.91,.59,-3.855,.48,.15,.058,0x76342f);
  }
  rounded(0,2.075,-3.805,2.04,.72,.086,pearl);
  rounded(0,1.30,-3.865,1.58,.65,.027,0x26323a);
  for(let j=0;j<9;j++)b(0,1.043+j*.066,-3.886,1.49,.026,.023,j%2?0x7b8587:0x9ba4a5);
  b(0,2.657,-3.796,1.30,.065,.026,0x722e35);
  rounded(0,.77,-3.84,.51,.12,.034,0x222c33);
 },true);
 trim.material=bodyMat;trim.castShadow=false;trim.receiveShadow=false;
 const lamps=batch(shell,'Shuttle / illuminated exterior lenses',(b,f,a)=>{
  for(const side of [-1,1]){
   const X=x=>side*x,poly=(pts,c)=>{let p=pts.map(([x,y,z])=>[X(x),y,z+.055]);if(side>0)p.reverse();f(p,c);};
   poly([[.45,1.112,3.860],[.86,1.24,3.801],[1.01,1.192,3.746],[.96,1.147,3.792],[.60,1.067,3.852]],0xe4edda);
   poly([[.58,1.061,3.856],[.97,1.14,3.795],[.98,1.092,3.788],[.66,1.02,3.845]],0xb5d4dd);
   shape(a,smoothBox,0xeac16b,side*.99,1.191,3.815,.083,.069,.035,0,side*.33);
   // Amber marker in the side reflector and solid clear reverse lens.
   shape(a,smoothBox,0xcfa455,side*1.167,.99,2.94,.021,.061,.13);
   shape(a,smoothBox,0xd4e1db,side*.963,.965,-3.915,.150,.137,.024);
   shape(a,smoothBox,0xf5b34b,side*.963,1.58,-3.915,.150,.137,.024);
  }
 },true);lamps.material=lensMat;lamps.receiveShadow=false;
 const rear=batch(shell,'Shuttle / red tail and brake lenses',(b,_f,a)=>{
  for(const side of [-1,1])for(const y of [1.758,1.375,1.175]){
   shape(a,smoothBox,0xc92e3b,side*.963,y,-3.913,.155,.142,.024);
   for(let k=0;k<3;k++)b(side*.963,y-.044+k*.044,-3.927,.127,.009,.009,0xee5c58);
  }
  b(0,2.659,-3.816,1.23,.037,.018,0xd33743);
 },true);rear.material=redMat;rear.receiveShadow=false;
 smoothBox.dispose();
 return {update(speed,door){redMat.emissiveIntensity=speed<.2||door>.2?.75:.20;}};
}
