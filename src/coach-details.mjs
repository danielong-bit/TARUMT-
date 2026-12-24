import {coachDoorZ,coachDoorHalfWidth} from './coach-layout.mjs';
// Fine in-cabin details all stay in the existing coach envelope. Transparent
// glazing never casts an opaque shadow and remains visible from either side.
export function addCoachDetails(T,cabin,batch,resources,{rows,trimMat,seatMat,lite}){
 const glassMat=new T.MeshBasicMaterial({color:0x9ac3d5,opacity:.105,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 const reflectionMat=new T.MeshBasicMaterial({color:0xd2e5eb,opacity:.055,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false});
 resources.push(glassMat,reflectionMat);
 function panes(host,name,quads,mat){
  const v=[];for(const p of quads)v.push(...p[0],...p[1],...p[2],...p[0],...p[2],...p[3]);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.computeVertexNormals();
  const o=new T.Mesh(g,mat);o.name=name;o.renderOrder=2;host.add(o);resources.push(g);return o;
 }
 const panels=[[[-1.025,1.30,3.495],[1.025,1.30,3.495],[1.025,2.385,3.37],[-1.025,2.385,3.37]]],streaks=[];
 for(const side of [-1,1]){
  const ranges=side===1?[[-3.46,-2.41],[-2.34,-1.23],[-1.16,-.03],[.035,1.15],[1.22,2.33],[2.40,coachDoorZ-coachDoorHalfWidth]]:[[-3.46,-2.41],[-2.34,-1.23],[-1.16,-.03],[.035,1.15],[1.22,2.33],[2.40,3.43]];
  for(const [a,b] of ranges){const x=side*1.085;panels.push([[x,1.306,a],[x,1.306,b],[x,2.385,b],[x,2.385,a]]);
   if(!lite&&b-a>.7){const u=side*1.081;streaks.push([[u,1.33,a+.14],[u,1.33,a+.19],[u,2.36,b-.15],[u,2.36,b-.20]]);}
  }
 }
 panes(cabin,'Shuttle / panoramic cabin glass',panels,glassMat);
 if(streaks.length)panes(cabin,'Shuttle / subtle glazing reflections',streaks,reflectionMat);
 const detail=(host,name,fn,mat=trimMat)=>{const o=batch(host,name,fn,true);if(mat)o.material=mat;o.castShadow=true;o.receiveShadow=true;return o;};
 const black=0x212b33,silver=0x939ca1,cream=0xcacdc6,red=0xc44f43;
 detail(cabin,'Shuttle / windshield seals and wipers',(b)=>{
  b(0,1.31,3.47,2.10,.058,.061,black);b(0,2.382,3.38,2.09,.056,.047,black);
  b(0,1.845,3.428,.025,1.09,.044,black,-.112);
  for(const side of [-1,1]){
   b(side*1.014,1.84,3.431,.032,1.09,.049,black,-.112);
   // Wiper blades rest at the bottom of the laminated windshield.
   b(side*.69,1.345,3.477,.053,.034,.045,black);
   b(side*.43,1.385,3.477,.52,.017,.019,0x313d45,0,side*-.15);
   b(side*.43,1.408,3.473,.64,.029,.012,0x151f27,0,side*-.15);
   b(side*.89,2.329,3.21,.26,.08,.27,0x465058,0,side*.03);b(side*.89,2.286,3.211,.25,.017,.26,0xb6bcb6);
   b(side*1.065,1.305,-.19,.024,.022,6.97,black);
  }
 });
 // Nearside power door is a pair of moving frames with clear door glass.
 const doorRoot=new T.Group();doorRoot.name='Shuttle / cabin door leaves';cabin.add(doorRoot);
 const doors=[];
 for(const sign of [-1,1]){
  const d=new T.Group();d.name='Cabin glass door '+(sign<0?'rear':'front');d.position.set(1.08,1.55,coachDoorZ+sign*.237);doorRoot.add(d);doors.push(d);
  detail(d,'Shuttle / glazed door frame',(b)=>{
   b(0,-.845,0,.052,.065,.51,black);b(0,.845,0,.055,.060,.51,black);
   for(const z of [-.239,.239])b(0,0,z,.055,1.72,.037,black);
   b(0,-.65,0,.052,.33,.48,0xa4adaa);
   b(-.032,-.25,0,.039,.09,.48,0xd2aa52);
   b(-.046,.04,sign*.18,.062,.43,.032,silver);
  },null);
  panes(d,'Shuttle / transparent door pane',[[[-.023,-.47,-.216],[-.023,-.47,.216],[-.023,.797,.216],[-.023,.797,-.216]]],glassMat);
 }
 // The live instruments use a visible moving red needle in both rendering tiers.
 const gaugeCylinder=new T.CylinderGeometry(.5,.5,1,lite?14:24),gaugeRing=new T.TorusGeometry(.5,.055,6,lite?16:28),xf=new T.Matrix4(),q=new T.Quaternion(),v=new T.Vector3(),scale=new T.Vector3();
 function shape(add,g,c,x,y,z,w,h,d,rx=0,rz=0){q.setFromEuler(new T.Euler(rx,0,rz));xf.compose(v.set(x,y,z),q,scale.set(w,h,d));add(g,c,xf);}
 detail(cabin,'Shuttle / console details',(b,_f,a)=>{
  // Three recessed dials, central display bezel, illuminated tactile switches.
  for(const x of [-.84,-.65,-.46]){
   shape(a,gaugeCylinder,0x202a31,x,1.261,3.021,.138,.031,.138,Math.PI/2);
   shape(a,gaugeRing,silver,x,1.261,3.000,.132,.132,.132);
   for(let j=0;j<=10;j++){const th=2.22-j*.444;b(x-.051*Math.sin(th),1.261+.051*Math.cos(th),2.991,.004,j%5===0?.016:.009,.007,0xabb9bf,0,th);}
   if(x!==-.84)b(x,1.273,2.987,.004,.050,.007,red,0,.68);
  }
  b(.05,1.294,3.066,.294,.124,.035,0x141d23);
  b(.051,1.291,3.043,.265,.096,.015,0x293f47);
  for(let i=0;i<5;i++){
   b(-.14+i*.07,1.187,2.941,.045,.023,.016,i===2?red:0x88999a);
   b(-.14+i*.07,1.203,2.944,.021,.007,.012,i===2?0xf2a861:0x96ceb0);
  }
  // Gear stalk, dark cup-holder recess, pedal surfaces, passenger step grip.
  b(-.30,.97,2.93,.093,.053,.12,black);b(-.30,1.077,2.93,.032,.17,.032,silver,0,-.17);
  shape(a,gaugeCylinder,black,-.284,1.158,2.93,.069,.055,.069);
  shape(a,gaugeCylinder,0x242d32,.26,1.016,3.17,.11,.022,.11);
  b(-.85,.695,3.12,.075,.022,.113,0x71818a);b(-.67,.695,3.12,.064,.022,.102,0x71818a);
  for(let j=0;j<4;j++){b(-.85,.708,3.08+j*.023,.064,.006,.009,black);b(-.67,.708,3.08+j*.023,.054,.006,.009,black);}
  b(.59,.646,coachDoorZ,.031,.023,.86,0xdac16b);
  // Driver's adjustable mirror mount and sun visor.
  b(0,2.397,3.26,.039,.151,.039,black);b(0,2.316,3.224,.31,.12,.047,0x242f37);b(0,2.315,3.196,.27,.086,.012,0x869aa7);
 });
 const needle=new T.Group();needle.name='Shuttle / speedometer needle';needle.position.set(-.84,1.261,2.977);cabin.add(needle);
 detail(needle,'Shuttle / speed needle',(b,_f,a)=>{b(0,.024,0,.005,.049,.009,0xf06152);shape(a,gaugeCylinder,0x65727a,0,0,0,.022,.012,.022,Math.PI/2);},null);
 // Fold-down tray seams/latch, USB charging port, magazine edge and safety hammer.
 detail(cabin,'Shuttle / seatback convenience details',(b)=>{
  for(const z of rows)for(const side of [-1,1])for(const xx of [.43,.81]){
   const x=side*xx;
   b(x,1.43,z-.409,.240,.267,.019,0x536577,-.115);
   b(x,1.547,z-.434,.074,.022,.013,0x24313b,-.115);
   b(x+.075,1.278,z-.411,.036,.024,.013,0x172229);
   b(x+.075,1.279,z-.420,.021,.007,.007,0xc5ced3);
   b(x-.035,1.257,z-.389,.126,.091,.024,0xd3bc83,-.10);
   b(x-.035,1.301,z-.407,.108,.012,.012,0x687b91);
  }
  for(const side of [-1,1])for(const z of [-1.2,1.18]){
   b(side*1.025,1.61,z,.038,.176,.072,0x2b353c);
   b(side*.992,1.61,z,.028,.121,.036,red);
   b(side*.992,1.663,z,.045,.035,.085,red);
  }
 },seatMat);
 let screen=null,lastDisplay=-1;
 if(typeof document!=='undefined'){
  function sign(text,w,h,x,y,z,ry,color='#eef4e6',bg='#245147'){
   const c=document.createElement('canvas');c.width=256;c.height=72;const g=c.getContext('2d');g.fillStyle=bg;g.fillRect(0,0,c.width,c.height);g.fillStyle=color;g.font='bold 35px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText(text,128,36);
   const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.MeshBasicMaterial({map:t,toneMapped:false});const geo=new T.PlaneGeometry(w,h),o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.y=ry;cabin.add(o);resources.push(t,m,geo);
  }
  sign('KELUAR / EXIT',.42,.105,0,2.322,-3.49,0);
  sign('KELUAR / EXIT',.42,.105,.60,2.385,3.405,Math.PI);
  for(const [i,z] of rows.entries())for(const side of [-1,1])sign('ROW '+String(i+1).padStart(2,'0'),.13,.046,side*.432,2.313,z,-side*Math.PI/2,'#e7ecf2','#314353');
  const c=document.createElement('canvas');c.width=256;c.height=90;const g=c.getContext('2d'),tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;
  const m=new T.MeshBasicMaterial({map:tx,toneMapped:false}),geo=new T.PlaneGeometry(.254,.087),o=new T.Mesh(geo,m);o.position.set(.051,1.291,3.033);o.rotation.y=Math.PI;cabin.add(o);resources.push(tx,m,geo);screen={g,tx,c};
 }
 function update(speed,open,reduce=false){
  needle.rotation.z=2.22-Math.min(1,Math.max(0,speed*3.6/40))*4.44;
  for(let i=0;i<doors.length;i++){const sign=i===0?-1:1,d=doors[i];d.position.x=1.08-.085*open;d.position.z=coachDoorZ+sign*(.237+.22*open);d.rotation.y=-sign*open*(reduce?.72:1.17);}
  const value=Math.round(Math.max(0,speed)*3.6);if(screen&&value!==lastDisplay){lastDisplay=value;const {g,c,tx}=screen;g.fillStyle='#14292d';g.fillRect(0,0,c.width,c.height);g.fillStyle='#8fd2ba';g.font='bold 49px monospace';g.fillText(String(value).padStart(2,'0'),22,58);g.font='20px Arial';g.fillText('km/h',111,57);g.font='bold 20px Arial';g.fillText('D',222,27);tx.needsUpdate=true;}
 }
 gaugeCylinder.dispose();gaugeRing.dispose();update(0,0);return {update};
}
