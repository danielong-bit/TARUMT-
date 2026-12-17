import {skyReflection,materialPrng} from './campus-materials.mjs';

// Vehicles are implied everyday Malaysian campus traffic. No emblems, real plates,
// official models or photographs; the wheelbase and glazed volumes are geometry.
export function campusCompact(T,api,x,z,orient=0,kerb=null){
 const {block,present,after}=api;
 const rr=materialPrng(777), sky=skyReflection(T), Y=.11, W=1.76, L=4.15;
 const simple=(color,p={})=>new T.MeshStandardMaterial({color,roughness:.72,...p});
 const paintedStreetCar=kerb?.color!==undefined;
 const paint=simple(kerb?.color??0x6f7473,{metalness:paintedStreetCar ? .44 : .57,roughness:paintedStreetCar ? .33 : .27,envMap:sky,envMapIntensity:paintedStreetCar ? .50 : .82});
 const dark=simple(0x25282a,{roughness:.92}),rubber=simple(0x242323),rim=simple(0x787d7c,{metalness:.71,roughness:.35,envMap:sky,envMapIntensity:.64});
 const black=simple(0x243035), alloy=simple(0xa6adad,{metalness:.68,roughness:.27,envMap:sky,envMapIntensity:.62});
 const rust=simple(0x785549,{roughness:.95});
 const dust=simple(0x80635a,{roughness:.68,metalness:.25,envMap:sky,envMapIntensity:.43});
 const glass=simple(0x617987,{metalness:.46,roughness:.15,envMap:sky,envMapIntensity:.93,side:T.DoubleSide});
 const dirty=simple(0x506d65,{metalness:.26,roughness:.42,envMap:sky,envMapIntensity:.59,side:T.DoubleSide});
 const front=simple(0xb4b8b3,{metalness:.39,roughness:.24,envMap:sky});
 const rear=simple(0x7e3731,{roughness:.32,metalness:.15});
 const soft=new T.BoxGeometry(), tire=new T.CylinderGeometry(1,1,1,28),drum=new T.CylinderGeometry(1,1,1,20);
 const profile=[
  [-2.02,.68,.37,.74],[-1.78,.80,.38,.84],[-1.34,.79,.38,.87],[-.62,.86,.37,.88],
  [.20,.91,.32,.88],[1.09,.87,.34,.86],[1.8,.68,.41,.83],[2.04,.64,.44,.73]
 ];
 function skin(rows,m){
  const p=[],i=[],steps=12;
  rows.forEach(([zz,top,bottom,w])=>{
   for(let j=0;j<steps;j++){const a=(j/steps)*Math.PI*2;
    let x=Math.pow(Math.abs(Math.cos(a)),.52)*w*Math.sign(Math.cos(a)),s=Math.sin(a);
    let y=(top+bottom)/2+Math.sign(s)*Math.pow(Math.abs(s),.56)*(top-bottom)/2;
    p.push(x,Y+y,zz);
   }
  });
  for(let j=0;j<rows.length-1;j++)for(let k=0;k<steps;k++){
   const a=j*steps+k,b=j*steps+(k+1)%steps,c=b+steps,d=a+steps;i.push(a,b,c,a,c,d);
  }
  for(const j of [0,rows.length-1])for(let k=1;k+1<steps;k++){const h=j*steps;i.push(...(j===0?[h,h+k+1,h+k]:[h,h+k,h+k+1]));}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(i);geo.computeVertexNormals();
  const o=new T.Mesh(geo,m);o.castShadow=o.receiveShadow=true;return o;
 }
 function panel(q,m){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q.flatMap(([x,y,z])=>[x,y+Y,z]),3));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();
  const a=new T.Mesh(g,m);a.castShadow=a.receiveShadow=true;return a;
 }
 function build(g,late){
  const shell=late?dust:paint, glazing=late?dirty:glass;
  const b=(x,y,z,w,h,d,m,q=0)=>{const o=new T.Mesh(soft,m);o.position.set(x,y+Y,z);o.rotation.y=q;o.scale.set(w,h,d);o.castShadow=o.receiveShadow=true;g.add(o);return o;};
  g.add(skin(profile,shell));
  g.add(skin([[-.97,1.37,1.28,.61],[-.53,1.47,1.32,.70],[.30,1.48,1.33,.70],[.70,1.38,1.29,.65]],shell));
  for(const s of [-1,1]){
   const q=(w,y,z)=>[w*s,y,z];
   g.add(panel([q(.80,.855,-1.47),q(.80,.892,1.02),q(.645,1.33,.69),q(.612,1.35,-.92)],glazing));
   b(s*.735,1.10,-.04,.052,.46,.091,black).rotation.z=-s*.26;
   b(s*.81,1.02,.83,.21,.11,.25,shell,-s*.14);
   b(s*.876,.826,.39,.035,.036,.13,alloy);
   b(s*.876,.81,-.52,.035,.036,.13,alloy);
   b(s*.87,.470,0,.055,.131,2.42,dark);
   for(const f of [-1,1]){
    const tireMesh=new T.Mesh(tire,rubber);tireMesh.rotation.z=Math.PI/2;tireMesh.scale.set(.301,.212,.301);tireMesh.position.set(s*.80,.307+Y,f*1.33);tireMesh.castShadow=true;g.add(tireMesh);
    const disc=new T.Mesh(drum,rim);disc.rotation.z=Math.PI/2;disc.scale.set(.203,.219,.203);disc.position.copy(tireMesh.position);disc.receiveShadow=true;g.add(disc);
    for(let i=0;i<5;i++){
     const a=i*2*Math.PI/5;
     b(s*.91,.308+Math.cos(a)*.107,f*1.33+Math.sin(a)*.107,.022,.152,.038,late?rim:alloy).rotation.x=a;
    }
   }
   b(s*.565,.693,1.947,.426,.106,.104,front,s*.19);
   b(s*.64,.704,-1.97,.285,.131,.072,rear,s*.11);
  }
  g.add(panel([[-.76,.889,1.04],[.76,.889,1.04],[.64,1.337,.67],[-.64,1.337,.67]],glazing));
  g.add(panel([[.77,.812,-1.47],[-.77,.812,-1.47],[-.613,1.34,-.922],[.613,1.34,-.922]],glazing));
  b(0,.546,2.032,.87,.151,.059,dark);b(0,.508,-2.019,1.40,.093,.035,dark);
  for(const dz of [-2.056,2.062])b(0,.601,dz,.263,.081,.021,late?rust:alloy);
  if(late)for(let i=0;i<16;i++){
   const ox=(rr()-.5)*1.38,zz=(rr()-.5)*2.83;
   if(Math.abs(zz)>.88)b(ox,.854,zz,.044+rr()*.20,.009,.040+rr()*.134,rust,rr()*6.28);
  }
 }
 for(const [parent,late] of [[present,false],[after,true]]){
  const g=new T.Group();g.position.set(x,kerb?.lift??0,z);g.rotation.y=orient;
  if(kerb?.roadPose){
   // Grading the pieces separately would shear a car already fitted as a rigid body.
   g.userData.gradeAnchor=[x,z];
   g.rotation.set(kerb.roadPose.pitch,orient,kerb.roadPose.roll,'YXZ');
  }
  parent.add(g);build(g,late);
 }
 block(x,z,W,L);
}

export function bayuTraces(T,api){
 const {after,present,box,mat}=api;
 const dark=mat('forgotten belongings','#4c4a42'), red=mat('oxidized canvas','#775847'), paper=mat('discarded note','#c1bca7'), green=mat('damp moss','#56613c');
 const b=(g,...args)=>{const r=box(...args);g.add(r);return r;};
 for(const q of [[4.75,17.4],[-4.77,10.6],[4.93,-7.3]]){
  const [x,z]=q;
  b(present,x,.784,z,.37,.027,.24,dark,.21);
  b(present,x+.14,.809,z+.02,.274,.015,.165,paper,.29);
  b(after,x,.779,z+.05,.34,.009,.229,paper,-.29);
  b(after,x-.25,.133,z-.46,.40,.245,.226,red,-.23);
  b(after,x-.31,.242,z-.498,.158,.033,.094,dark,-.4);
 }
 const rnd=materialPrng(97831);
 for(const s of [-1,1])for(let i=0;i<26;i++){
  const x=s*(4.04+rnd()*.21),z=(rnd()-.5)*28;
  b(after,x,.064,z,.03+rnd()*.11,.015,.024+rnd()*.09,i%3===1?paper:green,rnd()*6.283);
 }
}

export function atriumAfterlife(T,api){
 const {scene,present,after}=api;
 const rng=materialPrng(1783), steel=new T.MeshStandardMaterial({color:0x4b4d44,roughness:.78});
 const wire=(A,B,r)=>{
  const start=new T.Vector3(...A),end=new T.Vector3(...B),q=new T.Mesh(new T.CylinderGeometry(r,r,start.distanceTo(end),5),steel);
  q.position.copy(start).lerp(end,.5);q.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),end.sub(start).normalize());scene.add(q);
 };
 const palette=[0x81714d,0x7b413c,0x526d73,0x8c7157,0x917c53,0x526648];
 function cloth(x,y,z,i,ragged){
  const p=[],uv=[],ind=[],nx=4,ny=5,w=.35,h=.42;
  for(let k=0;k<=ny;k++)for(let j=0;j<=nx;j++){
   const u=j/nx,v=k/ny;
   p.push(x+(u-.5)*w,y-v*h+(ragged&&k===ny?(j%2)*.094:0),z+Math.sin(1.95*u+v*4.6+i)*v*.089);
   uv.push(u,1-v);
   if(j<nx&&k<ny){const a=k*(nx+1)+j;ind.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2);}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ind);g.computeVertexNormals();
  const m=new T.MeshLambertMaterial({color:palette[i%palette.length],side:T.DoubleSide});
  const q=new T.Mesh(g,m);q.receiveShadow=true;(ragged?after:present).add(q);
 }
 for(const [row,z] of [14.9,2.0,-11.9].entries()){
  const Y=x=>5.71+.018*x*x;
  for(let j=0;j<16;j++){
   const x=-6+j*.75;
   wire([x,Y(x),z],[x+.75,Y(x+.75),z],.009);
   if(j%2===1){cloth(x,Y(x),z,row*11+j,false);if((j+row)%3===0)cloth(x,Y(x),z-.021,row*11+j+3,true);}
  }
 }
 const fanFrame=new T.TorusGeometry(.39,.013,6,24), fanHub=new T.CylinderGeometry(.067,.067,.15,12), fin=new T.BoxGeometry(.28,.054,.015);
 for(const x of [-6.28,6.28])for(const z of [-10.3,8.1,17.1]){
  const g=new T.Group();g.position.set(x,3.12,z);g.rotation.y=Math.sign(x)*-Math.PI/2;
  const grille=new T.Mesh(fanFrame,steel);g.add(grille);
  const hub=new T.Mesh(fanHub,steel);hub.rotation.x=Math.PI/2;g.add(hub);
  for(let j=0;j<5;j++){
   const a=j/5*Math.PI*2,o=new T.Mesh(fin,steel);
   o.rotation.z=a-.2;o.position.set(Math.cos(a)*.198,Math.sin(a)*.198,-.03);g.add(o);
  }scene.add(g);
 }
 const leaves=[],greens=[];
 function blade(x,y,z,theta,len,height,width){
  const c=Math.cos(theta),s=Math.sin(theta),hx=c*len*.49,hz=s*len*.49;
  const A=[x,y,z],B=[x+hx-s*width,y+height*.74,z+hz+c*width],C=[x+c*len,y+height,z+s*len],D=[x+hx+s*width,y+height*.75,z+hz-c*width],M=[x+hx,y+height*.87,z+hz];
  const tone=new T.Color([0x626e45,0x576a40,0x3e5738,0x6c7650][rng()*4|0]);
  for(const [tri,m] of [[[A,B,M],.83],[[B,C,M],1.06],[[M,C,D],.84],[[A,M,D],.92]]){
   for(const p of tri){leaves.push(...p);greens.push(tone.r*m,tone.g*m,tone.b*m);}
  }
 }
 for(const [x,z,sz] of [[-5.3,13.4,1.0],[5.05,16.9,1.17],[5.02,8.7,.58],[-4.8,4.2,.65],[-5.7,-12.3,.88],[5.46,-8.2,.72],[-4.88,21.5,.52]]){
  for(let i=0;i<26;i++){
   const r=.48*Math.sqrt(rng()),d=rng()*6.283,a=i*2.39996;
   blade(x+Math.cos(d)*r,.043,z+Math.sin(d)*r,a,(.25+rng()*.64)*sz,(.12+rng()*.43)*sz,(.03+rng()*.07)*sz);
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(leaves,3));geo.setAttribute('color',new T.Float32BufferAttribute(greens,3));geo.computeVertexNormals();
 const q=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));q.receiveShadow=true;after.add(q);
}
