import {makeNightMask,nightSign} from './campus-night-signs.mjs';
import {crown,portico} from './arena-2026.mjs';
import {buildArenaMark} from './arena-mark.mjs';
import {bayuEdge, clearEnd, buildBayuWalk} from './bayu-walk.mjs';
import {fairConcrete,runningBrick,galvanisedRail,dampRind,bayuPaving} from './campus-materials.mjs';
// TAR UMT Arena • interpretive campus-scale model. No downloaded models, maps or imagery.
// References: PAM Awards 2026 project notes, DTLM/TAR UMT exterior / atrium photos
// reproduced in EdgeProp (14 July 2026), and TAR UMT KL Main Campus location map.
import {arenaHeightAPI,clipCore,corePost} from './arena-vertical.mjs';
import {buildSkyField,stipple,skyPaint} from './sky-field.mjs';
import {buildArenaApron} from './arena-apron.mjs';
import {campusProfile} from './campus-height.mjs';
export function buildArena(THREE, host) {
  const api=arenaHeightAPI(host);
  const T=THREE, {sin,cos,PI}=Math, root=new T.Group(), growth=new T.Group();
  root.name='Arena · colonnade, Bayu Walk & roof athletics';
  growth.name='Arena · monsoon growth';
  api.scene.add(root); if(api.after) api.after.add(growth);
  const H=20.5, L=12.5, N=64, dy=3.22, bottom=4.4;
  let seed=952631;
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  // Canvas maps are generated once, including perforations and every trailing leaf.
  function material(name,color,w,h,paint,cut=0) {
    const p={color,roughness:.93,side:T.DoubleSide};
    if(paint && typeof document!=='undefined') {
      const c=document.createElement('canvas'); c.width=w; c.height=h;
      const g=c.getContext('2d');
      if(g) {
        paint(g,w,h);
        const tex=new T.CanvasTexture(c); tex.colorSpace=T.SRGBColorSpace;
        tex.wrapS=tex.wrapT=T.RepeatWrapping; tex.anisotropy=4;
        p.map=tex; p.color=0xffffff; p.alphaTest=cut;
      }
    }
    if(cut>0)p.alphaTest=cut;
    const m=new T.MeshStandardMaterial(p); m.name='Arena / '+name; return m;
  }
  const plain=material('stone, aluminium and paint',0xffffff), damp=dampRind(T);
  
  const timber=material('terracotta screen',0xb87356,512,256,(g,w,h)=>{
    g.fillStyle='#6c4135'; g.fillRect(0,0,w,h);
    const colors=['#aa5b40','#b06747','#be6c4c','#9d523e','#b55c46','#a25a41','#bb714d'];
    for(let j=0;j<16;j++)for(let i=-1;i<16;i++){
      const x=i*32+16*(j%2),y=16*j;
      g.fillStyle=colors[Math.floor(rnd()*colors.length)]; g.fillRect(x+1,y+1,30,14);
      if(j%2===1) {g.fillStyle='#502b20';g.fillRect(x+7,y+1,18,13);g.clearRect(x+8,y+2,16,9);}
    }
  },.5);
  const concrete=fairConcrete(T), columnFinish=fairConcrete(T,{column:true}), zinc=galvanisedRail(T);
  const firedClay=runningBrick(T,{x:2.2,y:10.9}), podiumClay=firedClay.clone();
  // Same clay pixels, different wall spans. Clone each texture transform
  // but share the immutable colour, bump and roughness sources (3 MiB).
  for(const key of ['map','bumpMap','roughnessMap']){
    podiumClay[key]=firedClay[key].clone();
    podiumClay[key].repeat.set(4.5,2.4);
  }
  function vineMap(over) {
    return material(over?'wild creepers':'curtains of vines',0x688737,1024,256,(g,w,h)=>{
      const palette=over?['#465227','#58612d','#333f1d','#81913a','#94a342','#768b33']:
        ['#344931','#4c6133','#5f7339','#697b42','#778748','#7d8d4d','#919c59'];
      for(let k=0;k<320;k++){
        const start=rnd()*w, s=rnd()*7, max=over?.18+.55*rnd()+.13*sin(start*.025)+.13*cos(start*.07):.752+.206*rnd()+.033*sin(start*.036)+.052*cos(start*.087);
        const end=Math.min(.995,max)*h;
        g.strokeStyle='#354722';g.lineWidth=1.4;g.beginPath();g.moveTo(start,0);
        g.lineTo(start+3*sin(s+end*.06),end);g.stroke();
        const tone=Math.floor(rnd()*(palette.length-2));
        for(let y=0;y<end;y+=6+rnd()*5) {
          const x=start+4*sin(s+y*.052), side=rnd()<.5?-1:1;
          g.fillStyle=palette[tone+(rnd()*3|0)];g.beginPath();
          g.ellipse(x+side*3,y,2.8+1.8*rnd(),4+rnd()*3,-side*.67,0,PI*2);g.fill();
        }
      }
    },.32);
  }
  const vines=vineMap(false), wild=vineMap(true);
  const meshNet=material('roof ball-stop net',0x929a94,128,128,(g,w,h)=>{
    g.fillStyle='rgba(71,86,86,.85)';
    for(let i=0;i<8;i++){g.fillRect(i*16,0,1,w);g.fillRect(0,i*16,h,1);}
  },.32);
  const floor=bayuPaving(T);floor.color.set('#e4e3e1');floor.roughness=.555;
  const shadow=material('recesses',0x444743), slab=material('balcony slab',0xbab6ac);
  const soffit=fairConcrete(T), steel=zinc;
  soffit.color.set('#eae6de');
  // Static surfaces batched by finish. Separate instanced batches for columns and boxes.
  const surfaces=new Map(), instances=new Map(), temp=new T.Object3D();
  const cuboid=new T.BoxGeometry(), column=new T.CylinderGeometry(.5,.5,1,14);
  const bush=new T.IcosahedronGeometry(.5,0);
  const sleeve=new T.CylinderGeometry(.5,.5,1,14,1,true);
  function put(geo,x,y,z,w,h,d,color,ry=0,rz=0,rx=0,group=root,finish=plain) {
    const key=geo.uuid+group.uuid+finish.uuid;
    if(!instances.has(key))instances.set(key,{geo,group,rows:[],finish});
    temp.position.set(x,y,z);temp.scale.set(w,h,d);
    temp.rotation.set(rx,ry,rz,'YXZ');temp.updateMatrix();
    instances.get(key).rows.push([temp.matrix.clone(),new T.Color(color)]);
  }
  const B=(...a)=>put(cuboid,...a), C=(...a)=>put(column,...a);
  const towerZ=28.0,towerX=-24.6;
  B(towerX,10.20,towerZ,4.25,20.40,5.15,0xffffff,0,0,0,root,firedClay);
  B(towerX,20.45,towerZ,4.69,.30,5.46,0xb0a69a);
  // Vertical recessed stair slit, with matching clipped brick screen in bayu-walk.
  for(let i=0;i<6;i++)B(towerX-2.15,2+i*3.21,towerZ,.063,.93,2.38,0x534d43);
  api.block(towerX,towerZ,4.25,5.15);

  function quad(m,A,B,C,D,u0=0,u1=1,v0=0,v1=1,group=root) {
    const key=m.uuid+group.uuid;
    if(!surfaces.has(key))surfaces.set(key,{m,group,p:[],uv:[],idx:[]});
    const a=surfaces.get(key), i=a.p.length/3;
    if(clipCore(a,[A,B,C,D],[u0,v0,u1,v0,u1,v1,u0,v1]))return;
    a.p.push(...A,...B,...C,...D); a.uv.push(u0,v0,u1,v0,u1,v1,u0,v1);
    a.idx.push(i,i+1,i+2,i,i+2,i+3);
  }
  function triangle(m,A,B,C,uv=[0,0,.5,1,1,0],group=root){
    const key=m.uuid+group.uuid;
    if(!surfaces.has(key))surfaces.set(key,{m,group,p:[],uv:[],idx:[]});
    const a=surfaces.get(key),i=a.p.length/3;
    if(clipCore(a,[A,B,C],uv))return;
    a.p.push(...A,...B,...C);a.uv.push(...uv);a.idx.push(i,i+1,i+2);
  }
  // A stadium perimeter: two straight runs and two smoothly rounded ends.
  function path(i,r,l=L) {
    i=(i+64)%64;
    if(i<24){const a=PI*(i/24-.5);return [sin(a)*r,l+cos(a)*r,a];}
    if(i<32)return [r,l*(1-(i-24)/4),PI/2];
    if(i<56){const a=PI*(.5+(i-32)/24);return [sin(a)*r,-l+cos(a)*r,a];}
    return [-r,l*((i-56)/4-1),-PI/2];
  }
  function pt(i,r,y) {
    if(r===-1){
      const edge=bayuEdge(i,y);
      // Tessellate the annulus against a rectangle, then append the
      // cantilever triangles. Connecting a concave sawtooth directly to
      // the curved perimeter would fold a handful of outer bays back.
      if(i>=14&&i<=42)edge[0]=bayuEdge(14,y)[0];
      return edge;
    }
    const [x,z]=path(i,apron?apron.rim(i,r,y):r);return [x,y,z];
  }
  function skin(m,r0,y0,r1,y1,repeat=1,offset=0,group=root,show=()=>true) {
    for(let i=0;i<N;i++) if(show(i)) {
      quad(m,pt(i,r0,y0),pt(i+1,r0,y0),pt(i+1,r1,y1),pt(i,r1,y1),
        i*repeat+offset,(i+1)*repeat+offset,0,1,group);
    }
  }
  function plate(m,r,y,grid=0) {
    for(let i=0;i<N;i++){
      const p=pt(i,r,y), q=pt(i+1,r,y);
      triangle(m,[0,y,0],p,q,grid?[0,0,p[0]/grid,p[2]/grid,q[0]/grid,q[2]/grid]:undefined);
    }
  }
  function panel(m,x,y,z,w,h,a=0,group=root){
    const u=cos(a)*w/2, v=-sin(a)*w/2;
    quad(m,[x-u,y-h/2,z-v],[x+u,y-h/2,z+v],[x+u,y+h/2,z+v],[x-u,y+h/2,z-v],0,1,0,1,group);
  }
  const apron=api.highRelief?buildArenaApron(T,root,campusProfile,[floor,steel,soffit],api.lite):null;
  if(!apron){
    plate(floor,30.28,.039,4.6);
    skin(steel,29.83,.043,30.26,.043);
    skin(soffit,26,.044,26.14,.044);
  }
  // Oversailing concrete crown, exposed underside and full-height freestanding columns.
  plate(soffit,30.5,H-.59); skin(concrete,30.5,H-.59,30.5,H,.65);
  skin(slab,29.91,H-.73,30.5,H-.59); skin(steel,30.53,H-.11,30.53,H+.04);
  for(let i=0;i<N;i++){
    const [x,z,a]=path(i+.5,28.7);
    const foot=apron?.footing(x,z)??{y:0,low:0};
    C(x,(H-.45+foot.low)/2,z,.88,H-.45-foot.low,.88,0xf8f8f7,0,0,0,root,columnFinish);
    api.block(x,z,.81,.81,0,apron?{minY:Math.min(-.24,foot.low-.08),maxY:H-.45}:undefined);
    // Expansion rings and taper at the floor, only millimetres proud of the concrete.
    for(const y of [3.30,7.62,11.88,16.15])put(sleeve,x,y,z,.889,.025,.889,0x96958d,0,0,0,root,columnFinish);
    C(x,.21+(foot.y+foot.low)/2,z,1.03,.4+foot.y-foot.low,1.03,0xdedbd0,0,0,0,root,columnFinish);
    if(i<24||i%4===0)C(x,.42+foot.y,z,1.037,.81,1.037,0xffffff,i*.78,0,0,growth,damp);
    if((i*7)%13<9)C(x,1.02+foot.y,z,.886,1.14,.886,0xffffff,i*.43,0,0,growth,damp);
    C(x,H-.75,z,1.08,.42,1.08,0xf0eee9,0,0,0,root,columnFinish);
    const [u,v]=path(i+.5,26.95);
    if(!(u< -24&&v>8.5&&v<15.5))B(u,H-.77,v,.36,.44,5.75,0xb4b3aa,a);
    const [j,k]=path(i+.5,22.55);
    if(!corePost(j,k))B(j,(H+bottom)/2,k,.39,H-bottom,.52,0xa49f90,a);
  }
  // Recessed masonry, dark window reveals, planting troughs and outer belvederes.
  skin(shadow,20.76,bottom,20.76,H-.61,1,0,root,i=>!clearEnd(i));
  for(let row=0;row<5;row++){
    const y=bottom+dy*row;
    skin(soffit,-1,y-.22,26.35,y-.22);
    skin(slab,26.35,y-.22,26.35,y+.16);
    skin(slab,26.35,y+.16,-1,y+.16);
    for(let i=14;i<42;i+=4){
      const a=y-.22,b=y+.16;
      triangle(soffit,bayuEdge(i,a),bayuEdge(i+2,a),bayuEdge(i+4,a));
      triangle(slab,bayuEdge(i+4,b),bayuEdge(i+2,b),bayuEdge(i,b));
    }
    skin(timber,21,y+.17,21,y+2.84,.84,row*.37,root,i=>!clearEnd(i));
    skin(shadow,26.2,y+.15,26.2,y+.67);
    skin(steel,26.28,y+.98,26.28,y+1.053);
    skin(steel,26.28,y+.77,26.28,y+.809);
    skin(steel,26.28,y+.85,26.28,y+.888);
    for(let i=0;i<N;i++) {
      const [x,z,a]=path(i,apron?apron.rim(i,26.28,y):26.28);
      B(x,y+.76,z,.058,.58,.06,0xdce1db,a,0,0,root,zinc);
    }
    // Growing curtains are denser on the entrance bend; the inner galleries remain open.
    if(row>0)for(let i=0;i<64;i++){
      if(i===12||(i>=40&&i<=48)||(i>23&&i<31&&i%3===0))continue;
      const [x,z,a]=path(i,26.62),w=i>=56||i>=24&&i<=32?2.44:2.82;
      B(x,y+.57,z,w,.235,.365,0x3e4831,a);
      panel(vines,x+.19*sin(a),y-.469,z+.19*cos(a),w,2.42,a);
      panel(vines,x+.26*sin(a),y-.339,z+.26*cos(a),w*.945,2.21,a+.036);
    }
    skin(wild,26.96,y-(row===0?4.13:2.57),26.71,y+.74,.185,row*.3,growth,
      i=>((i*19+row*5)%13)<10 && !clearEnd(i) && !(row===0&&[27,28,59,60].includes(i)));
  }
  // Outer stair cores are retained. Bayu interior uses the same mesh batches
  // and the same axial walking geometry for dusk and daylight.
  for(const sx of [-1,1])for(const sz of [-1,1]) {
    const tx=23*sx,tz=12*sz;
    if(tx!==-23||tz!==12){
      api.block(tx,tz,4,5);
      B(tx,H*.5,tz,4,H,5,0xf7eee4,0,0,0,root,firedClay);
    }
    B(tx+sx*2.01,H*.5,tz,.08,H-.67,.63,0x363e3b);
    for(let j=0;j<5;j++) {
      const y=bottom+dy*j;
      panel(timber,tx+sx*2.05,y+1.48,tz,4.86,2.93,sx*PI/2);
      B(tx+sx*2.14,y,tz,.36,.21,5.12,0xb4a998);
    }
  }
  // Colonnade-to-atrial threshold details: service joints, drain grille,
  // anchors and ceiling bars seen when looking into Bayu Walk.
  const drainSteel=material('recessed drainage / dark casting',0x3a413d);
  for(const z of [18.2,22.65,27.1,31.5]){
    B(2.78,.055,z,.28,.016,1.58,0xc8c8bf,0,0,0,root,drainSteel);
    for(let j=0;j<15;j++)B(2.78,.065,z-.70+j*.1,.24,.008,.024,0x9d9e99,0,0,0,root,zinc);
  }
  for (const idx of [3,5,7,9,11,13,15,17,19,21]) {
    const [x,z,a]=path(idx+.5,28.7);
    for(const side of [-1,1]){
      const px=x+side*.48*cos(a),pz=z-side*.48*sin(a);
      B(px,.043+(apron?.delta(px,pz)??0),pz,.105,.062,.093,0xc9c8b9,a,0,0,root,zinc);
    }
  }
  
  // Public study seating, acoustic slats and suspended light bars referenced
  // from the campus circulation photos. Keep the middle of Bayu Walk clear.
  const wood=material('cafe table hardwood',0xb99060,128,256,(g,w,h)=>{
    g.fillStyle='#a88660';g.fillRect(0,0,w,h);
    for(let i=0;i<480;i++){g.globalAlpha=.1+rnd()*.16;g.fillStyle=i%2?'#5a422f':'#e5c49f';
      g.fillRect(rnd()*w,rnd()*h,.28+rnd()*1.27,8+rnd()*110);}
    g.globalAlpha=1;
  });
  const bayu=buildBayuWalk(THREE, {
    api,root,growth,B,C,quad,panel,material,put,path,slab,zinc,apron,
    concrete,columnFinish,soffit,wood,shadow,plain,cut:timber,
    podiumClay,firedClay,wild,H,dy,bottom,towerX,towerZ
  });

  root.userData.bayu=bayu.info;
  apron?.groundLeaves(growth);
  // Exposed rooftop athletics: accurately counted eight lanes and single-sided covered stand.
  const terrace=material('sky terrace',0x9aa4a2,192,192,(g,w,h)=>stipple(g,w,h,'#96a5a1',.19));
  plate(terrace,30.5,H+.006,3.5);
  plate(skyPaint(material,api.lite),21.33,H+.016,1);
  const Y=H+.024;
  for(const s of [-1,1]){
    for(const j of [-1,1])B(j*1.33,Y+.51,s*18.75,.073,.99,.074,0xe8eae2);
    B(0,Y+1,s*18.75,2.72,.074,.074,0xe8eae2);
  }
  skin(meshNet,30.13,H+.03,30.13,H+3.11,1.6);
  for(let i=0;i<64;i++) {
    const [x,z]=path(i,30.13);
    C(x,H+1.62,z,.072,3.24,.072,0x767f80);
  }
  for(let i=0;i<4;i++)skin(steel,30.14,H+.11+i,30.14,H+.145+i);
  for(let n=0;n<7;n++) {
    const x=20.65+n*.90,y=Y+1.181+n*.291;
    B(x,(Y+y)*.5,0,.894,y-Y,27.89,0x606364);
  }
  for(let j=-3;j<=3;j++) {
    const z=j*4.85;
    B(27.19,Y+2.83,z,.19,5.66,.19,0x303a40);
    B(24.85,Y+5.59,z,8.8,.21,.16,0x27323b,0,-.08);
    B(25.57,Y+5.03,z,3.52,.14,.14,0x38424c,0,-.45);
  }
  B(24.85,Y+5.79,0,8.97,.18,30.4,0x232c34,0,-.08);
  for(let i=-2;i<=2;i++)for(let j=-6;j<=6;j++)B(24.83+i*1.69,Y+5.93-.135*i,j*2.25,1.62,.07,2.18,0x344f63,0,-.08);
  const newKit={root,H,B,C,material,path,panel,growth,wild,api,brick:podiumClay,quad,apron};
  crown(T,newKit);
  portico(T,newKit);
  const sky=buildSkyField(T,api,root,{firedClay,concrete,path});
  root.userData.skyField=sky;
  // Reference: entrance bend in the supplied blue-hour photograph.
  // Local fixtures only: the concrete, planting and sky retain their existing light.
  const metal=material('night fixture housings',0x3a4144);
  const cool=nightSign(material('cool corridor lenses',0xc5cdd0),2.4,{colour:'#d9edff'});
  const warm=nightSign(material('warm lower recess lenses',0xa19068),1.28,{colour:'#ffcb73'});
  for(const i of [6,10,14,18,22,27,30]){
    const [x,z,a]=path(i,30.04);
    const y=H+2.12;
    B(x,y,z,.29,.14,.125,0xffffff,a,0,0,root,metal);
    B(x+.083*sin(a),y-.063,z+.083*cos(a),.23,.041,.071,0xffffff,a,0,0,root,cool);
  }
  for(const i of [5,7,9,11,13,15,17,19,21,23,25,27,29]){
    const [x,z,a]=path(i+.30,27.9);
    B(x,H-.632,z,.16,.080,.17,0xffffff,a,0,0,root,metal);
    B(x,H-.685,z,.092,.027,.10,0xffffff,a,0,0,root,cool);
  }
  for(let row=1;row<5;row++)for(const i of [4,7,10,13,16,19,22,25,28]){
    if((row+i)%5===0)continue;
    const y=bottom+dy*row-.26;
    const [x,z,a]=path(i+.65,24.80);
    B(x,y,z,.10,.046,.13,0xffffff,a,0,0,root,cool);
  }
  for(const i of [6,8,10,12,14,16,18,20,22,24]){
    const [x,z,a]=path(i+.42,23.95);
    B(x,bottom-.354,z,.34,.035,.064,0xffffff,a,0,0,root,warm);
  }
  const letters=(g,w,colour)=>{
    g.fillStyle=colour;g.textAlign='center';g.textBaseline='middle';
    g.font='bold 141px "Noto Sans CJK SC","Microsoft YaHei","PingFang SC",sans-serif';
    for(const [i,char] of [...'拉曼理工大学'].entries())g.fillText(char,w/2,134+253*i);
  };
  const banner=material('ribbed entrance column sign',0x838b91,192,1536,(g,w,h)=>{
    g.fillStyle='#7e8992';g.fillRect(0,0,w,h);
    g.fillStyle='#53626c';for(let y=0;y<h;y+=15)g.fillRect(0,y,w,3);
    g.fillStyle='#54616a';for(let i=1;i<6;i++)g.fillRect(1,253*i-4,w-2,5);
    letters(g,w,'#154283');
  });
  const bannerInk=makeNightMask(T,192,1536,(g,w)=>letters(g,w,'#327eff'));
  if(bannerInk)nightSign(banner,3.25,{mask:bannerInk});
  const [sx,sz,sa]=path(13.5,29.23);
  panel(banner,sx,H*.529,sz,1.18,9.44,sa);
  const angle=.246, xm=8.23, zm=43.39;
  const entry=apron?.delta(xm,zm)??0;
  // Street-side view 41968 and the 2026 Arena Maps photo put the small
  // yellow-lined parking apron in front of the lettering, not behind it.
  // Keep this a surface in the existing ground frame; no new access road.
  const frontage=material('street-side parking apron',0x565957,768,320,(g,w,h)=>{
    g.fillStyle='#4b4f4e';g.fillRect(0,0,w,h);
    for(let j=0;j<17000;j++){
      g.fillStyle=j%2?'#575b58':'#444845';
      g.fillRect(j*223%w,(j*67+((j/w)|0)*13)%h,j%4===0?2:1,1);
    }
    g.fillStyle='#c49b47';
    for(const u of [105,290,490,675])g.fillRect(u,10,7,h-29);
  });
  const parkPoint=(u,v)=>{
    const x=xm+u*cos(angle)+v*sin(angle),z=zm-u*sin(angle)+v*cos(angle);
    return [x,(apron?.delta(x,z)??0)+.065,z];
  };
  for(let i=0;i<8;i++)for(let j=0;j<4;j++){
    const u=-4.6+i*1.15,v=.75+j*.983;
    quad(frontage,parkPoint(u,v+.983),parkPoint(u+1.15,v+.983),parkPoint(u+1.15,v),parkPoint(u,v),
      i/8,(i+1)/8,1-(j+1)/4,1-j/4);
  }
  // Both eras share the existing footprint, kerb and sign supports.
  const plinth=material('entrance foreground kerb',0x938f80);
  const presentPlinth=new T.Color(0x938f80),formerPlinth=new T.Color(0xd7d6cf);
  B(xm,.25+entry,zm,10.63,.49,1.49,0xffffff,angle,0,0,root,plinth);
  for(let i=-4;i<=4;i++){
    const d=i*1.17;api.block(xm+d*cos(angle),zm-d*sin(angle),1.29,1.46,0,
      apron?{minY:entry-.24,maxY:entry+1.06}:undefined);
  }
  // 41968: pale stone chips around the exposed steel feet, not a hedge in
  // front of the word. Inset depth and planting spacing are illustrative.
  const maintained=new T.Group(),overgrown=new T.Group();
  maintained.name='Arena / entrance planting';overgrown.name='Arena / reclaimed entrance planting';
  maintained.userData.gradeAnchor=[0,0]; // entry already includes the apron delta
  (api.present??root).add(maintained);growth.add(overgrown);
  const gravel=material('white gravel',0xeae9e2,512,68,
    (g,w,h)=>stipple(g,w,h,'#f4f3ee',.72));
  B(xm,.535+entry,zm,10.51,.11,1.41,0xffffff,angle,0,0,maintained,gravel);
  const greens=[0x556f29,0x789131,0x86a63d,0x435d23];
  // The 2126 bed retains the original fill, transforms and seed sequence.
  B(xm,.59+entry,zm,10.51,.28,1.41,0x405b31,angle,0,0,overgrown);
  for(let i=0;i<76;i++){
    const d=(rnd()-.5)*10.36,k=(rnd()-.5)*1.44;
    const y=.67+entry+rnd()*.14,w=.63+rnd()*.6,h=.4+rnd()*.42,depth=.58+rnd()*.48;
    put(bush,xm+d*cos(angle)+k*sin(angle),y,zm-d*sin(angle)+k*cos(angle),
      w,h,depth,greens[i%4],0,0,0,overgrown);
    if(i>=33)continue;
    const rear=i<23,u=rear?(i-11)*.396+d*.012:(i<28?-4.78:4.78)+d*.015;
    const v=rear?-.46+k*.03:((i-23)%5-2)*.20;
    put(bush,xm+u*cos(angle)+v*sin(angle),entry+.59+.28*h,zm-u*sin(angle)+v*cos(angle),
      w*.65,h*(rear?1:1.35),depth*.44,greens[i%4],angle,0,0,maintained);
  }
  const entryLetters=buildArenaMark(T,root,xm,entry,zm,angle);
  // A second curtain near the rim and local, non-blocking ground growth in the after state.
  skin(wild,30.75,H-4.33,30.53,H-.19,.18,.1,growth,i=>i%17<8);
  for(let i=0;i<N;i++) if(i%5<3 && !clearEnd(i)) {
    const [x,z,a]=path(i+.5,29.22);
    panel(wild,x,13.89,z,1.72,12.3,a,growth);
    for(let j=0;j<4;j++) {
      const px=x+(rnd()-.5)*1.2,pz=z+(rnd()-.5)*1.2;
      const w=.78+rnd(),h=.39+.36*rnd(),d=.93+rnd();
      // Preserve the overgrown edge, not a bush through the covered
      // Block L walking line. Consume the same seed values either way.
      if(apron&&Math.abs(px+30.30)<1.25&&pz> -1.15&&pz<7.15)continue;
      put(bush,px,.19+(apron?.delta(px,pz)??0),pz,w,h,d,j%2?0x4a6029:0x687d37,a,0,0,growth);
    }
  }
  for(const {m,group,p,uv,idx} of surfaces.values()) {
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    g.setIndex(idx);g.computeVertexNormals();g.computeBoundingSphere();
    const mtl=group===root?m:m.clone(), mesh=new T.Mesh(g,mtl);mesh.name=m.name;
    mesh.receiveShadow=true;
    mesh.castShadow=group===root && (m===soffit || m===concrete || m===slab);
    group.add(mesh);
  }
  for(const {geo,group,rows,finish} of instances.values()) {
    const mesh=new T.InstancedMesh(geo,group===root?finish:finish.clone(),rows.length);
    if(finish===damp)mesh.renderOrder=2;
    rows.forEach(([mat,col],i)=>{mesh.setMatrixAt(i,mat);mesh.setColorAt(i,col);});
    mesh.computeBoundingSphere();
    mesh.castShadow=(group===root||group===maintained||group===overgrown)&&!finish.userData.bayuTrim;mesh.receiveShadow=true;
    mesh.name='Arena / '+geo.type;group.add(mesh);
  }
  // Cull only small market props and inner-wall trim at distance. Container
  // visibility survives the host's splitRenderCells() replacement. The real
  // collision data and ray-bake geometry never depend on the camera.
  const pockets=[];
  for(const layer of new Set([root,growth,api.present].filter(Boolean))){
    const detail=new T.Group();detail.name='Bayu · near fixtures';
    for(const obj of layer.children.slice())if(obj.isMesh&&
      (obj.material.userData.bayuTrim||/^Bayu · /.test(obj.material.name))){
        detail.add(obj);
      }
    if(detail.children.length){pockets.push(detail);layer.add(detail);}
  }
  let visible=true;
  root.userData.updateLighting=(blend,time=0,player)=>{
    const distance=player?Math.hypot(player.x,player.z):0;
    const next=visible?distance<97:distance<83;
    if(next!==visible){for(const group of pockets)group.visible=next;visible=next;}
    entryLetters.visible=root.userData.entranceDetail.visible=visible;
    entryLetters.userData.updateFinish(blend);
    root.userData.standDetail.visible=!player||player.y>14&&distance<91;
    sky.update(player);
    bayu.update(blend,time);
    root.userData.updatePorticoLenses(blend);
    plinth.color.copy(presentPlinth).lerp(formerPlinth,blend);
  };
  return root;
}
