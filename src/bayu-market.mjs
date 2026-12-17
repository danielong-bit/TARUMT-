// Original student-market dressing. Food names are examples, not tenant data.
// All food, posters, grilles, banners and wear are generated in this module.
// Market cabinet silhouettes (and thus collision) are fixed in both eras.
import {bayuPlanting} from './bayu-planting.mjs';
const {cos,sin,PI}=Math;
const recipes=[
  ['KOPI AIS', 'KOPI   /   TEH',       0x39695f,0xdfc490,'drinks'],
  ['KUIH',     'KUIH-MUIH',           0xbe6349,0xeac58c,'tray'],
  ['NASI',   'NASI LEMAK',          0x567345,0xebd465,'rice'],
  ['CENDOL',   'GULA MELAKA',         0x356358,0xddd6ab,'ice'],
  ['STUDIO',   'PRINT   /   PAPER',   0x4c647d,0xe49462,'print'],
  ['TOAST',    'ROTI BAKAR',          0x994433,0xf09c53,'bread'],
  ['TEH AIS',  'TEH TARIK',           0x325562,0xeeb161,'drinks'],
  ['DOUHUA',   'TAU FU FAH',          0x966d4f,0xb9cb9f,'tofu']
];
const hex=v=>'#'+v.toString(16).padStart(6,'0');
const light=0xe9e6dc,steel=0x9eaba8,dark=0x353735,soft=0x9e8e76;
const stations=[
  // x,z, counter width, design, trim mode (upright/low/angled), drift
  [-4.03,17.13,2.35,1,1,.12],[-3.63,13.61,2.73,0,2,.04],[-3.98,10.62,2.39,2,0,-.17],
  [3.92,16.91,2.57,3,0,-.27],[3.67,13.43,2.72,5,1,.14],[3.63,10.54,2.39,4,2,.038],
  [-3.7,-10.67,2.4,7,2,.1],[-3.92,-13.74,2.65,4,0,-.07],[-3.88,-17.65,2.37,3,1,.12],
  [3.87,-10.58,2.46,1,0,.11],[3.73,-14.12,2.62,6,2,.04],[4.03,-18.26,2.32,2,1,.08]
];
export const bayuMarketStations=()=>stations.map(s=>s.slice(0,3));
function printAtlas(material){
  const label=material('Bayu · student market printed cards',0xe7e3d1,1024,1536,(g,w,h)=>{
    const cw=512,ch=384;
    for(let n=0;n<8;n++){
      const [title,sub,paint,accent,kind]=recipes[n];
      g.save();g.translate((n%2)*cw,Math.floor(n/2)*ch);
      g.fillStyle=hex(paint);g.fillRect(0,0,cw,ch);
      g.strokeStyle=hex(accent);g.lineWidth=3;g.strokeRect(16,16,480,352);
      g.font='bold 21px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';
      g.fillStyle='#fff6e2';g.fillText('B A Y U     /     0'+(n+1),256,53);
      g.save();g.translate(257,154);g.strokeStyle='#f6e8c8';g.fillStyle=hex(accent);g.lineWidth=5;
      if(kind==='print'){
        g.rotate(-.23);g.strokeRect(-49,-53,78,93);g.rotate(.43);g.fillRect(-26,-39,74,92);
        g.fillStyle=hex(paint);g.beginPath();g.arc(11,-7,16,0,PI*2);g.fill();g.fillRect(-12,26,46,4);
      }else if(kind==='drinks'){
        g.beginPath();g.moveTo(-15,-54);g.lineTo(16,-7);g.lineTo(32,17);g.stroke();
        g.beginPath();g.moveTo(-50,-27);g.lineTo(-37,52);g.lineTo(38,52);g.lineTo(50,-27);g.closePath();g.fill();g.stroke();
        g.fillStyle=hex(paint);g.beginPath();g.arc(0,12,19,0,2*PI);g.fill();
      }else if(kind==='rice'||kind==='bread'){
        for(let i=0;i<3;i++){g.save();g.translate(46*(i-1),0);
          g.beginPath();g.moveTo(-30,41);g.lineTo(12,-42);g.lineTo(36,41);g.closePath();g.fill();g.stroke();g.restore();}
      }else{
        g.beginPath();g.arc(0,-13,58,0,Math.PI);g.closePath();g.fill();g.stroke();g.fillRect(-25,47,50,7);
        for(let j=-1;j<=1;j++){g.beginPath();g.arc(j*27,-30-Math.abs(j)*5,10,0,2*PI);g.fill();}
      }
      g.restore();g.font='bold 76px Arial, sans-serif';g.fillStyle='#fff6e1';
      g.fillText(title,256,266,431);
      g.font='bold 27px Arial,sans-serif';g.fillStyle=hex(accent);g.fillText(sub,256,329,400);
      g.restore();
    }
  });
  label.emissive.set(0xfff3d5);label.emissiveMap=label.map;
  return label;
}

// Mesh sheets use per-vertex tones: softly folded fabric has shading from
// its real normals, while a small hand-painted edge and fold fade add wear.
function batch(T,parent,name){
  const vertices=[],rgb=[];
  const col=new T.Color();
  function tri(a,b,c,tone,strength=1){
    col.set(tone);
    for(const p of [a,b,c]){
      const v=strength*(p[3]??1);
      vertices.push(p[0],p[1],p[2]);rgb.push(col.r*v,col.g*v,col.b*v);
    }
  }
  function face(a,b,c,d,tone,strength=1){
    tri(a,b,c,tone,strength);tri(a,c,d,tone,strength);
  }
  function flush(){
    if(!vertices.length)return;
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.computeVertexNormals();g.computeBoundingSphere();
    const o=new T.Mesh(g,new T.MeshStandardMaterial({name,vertexColors:true,roughness:.92,side:T.DoubleSide}));
    o.name=name;o.receiveShadow=true;parent.add(o);
  }
  return {tri,face,flush};
}

export function marketStreet(T,ctx){
  const {api,root,now,growth,B,C,quad,put,material,wood,shade,rod,connect,trim,warm,signLight,glass,info,rng}=ctx;
  const lite=!!api.lite;
  const current=batch(T,now,'Bayu · cotton bunting, cloth and folded paper');
  const late=batch(T,growth,'Bayu · frayed canvas, wet notices and fallen stock');
  const label=printAtlas(material);
  // The runtime clones timeline materials. Bake card warmth and damage
  // into distinct base materials *before* cloning; never animate a stale
  // reference to the pre-fade card. Only the common powered signs are live.
  const faded=label.clone(),fresh=label.clone();
  faded.name='Bayu · washed market cards';faded.emissive.set(0x000000);
  faded.emissiveIntensity=0;faded.emissiveMap=null;faded.color.set(0x8d836d);
  fresh.name='Bayu · market placards';fresh.emissiveIntensity=.103;
  label.emissiveIntensity=.115;
  for(const mat of [label,fresh,faded])mat.userData.bayuTrim=true;
  const paper=material('Bayu · faded flyers',0xc1b9aa,256,512,(g,w,h)=>{
    g.fillStyle='#d1c3a0';g.fillRect(0,0,w,h);
    for(let i=0;i<9;i++){
      const x=18+(i%2)*112,y=12+Math.floor(i/2)*103;
      g.fillStyle=['#345359','#ad684b','#a3966c'][i%3];g.fillRect(x,y,95,37);
      for(let j=0;j<5;j++){g.fillStyle=j===4?'#8a4c31':'#736c60';g.fillRect(x+1,y+42+j*9,77-(j%2)*12,3);}
    }
  });
  const globe=new T.IcosahedronGeometry(.5,0),cup=new T.CylinderGeometry(.52,.4,1,9),tin=new T.CylinderGeometry(.5,.5,1,9);
  const bottle=(x,y,z,w,h,color,phase=now,geo=tin)=>put(geo,x,y,z,w,h,w,color,0,0,0,phase,trim);
  // Decorative strands carry the same three live lamp positions as the
  // physical scene. Slender cable, ferrules and sockets stay when power fails.
  const lighting=[17.8,.3,-14.2],flags=[12.3,-5.99,-18.8];
  const colors=[0xb95438,0x557889,0xc39b46,0x4f7564,0xddd8b8,0x81564a,0x426079,0x527356];
  for(const [n,z] of [...lighting,...flags].entries()){
    const bulbs=n<3;
    const sag=(bulbs?3.515:3.07)+(n===2?.07:0),bias=(n%2?.215:-.215);
    const end=5.99,steps=bulbs?15:22;
    const at=u=>[end*u,sag+(bulbs?.36:.5)*u*u,z+bias*u];
    for(const s of [-1,1]){
      const p=at(s);
      rod(p[0],(p[1]+4.17)/2,p[2],.043,4.17-p[1],.043,0x454640);
      rod(p[0],p[1],p[2],.19,.063,.061,0x454640);
    }
    for(let j=0;j<steps;j++){
      const a=2*j/steps-1,b=2*(j+1)/steps-1;
      connect(at(a),at(b),.012,.013,0x44413b);
      const [x,y,zz]=at((a+b)*.5);
      if(bulbs){
        bottle(x,y-.041,zz,.047,.086,0x3b3934,root);
        put(globe,x,y-.098,zz,.091,.102,.093,0xfff9e6,0,0,0,root,signLight);
      }else{
        const tone=colors[(j*3+n*5)%colors.length];
        const u=.31+.055*rng(),d=.204+.032*rng(),s=.06*sin(n+j);
        for(const aged of [false,true]){
          if(aged&&(j+n*17)%5!==0)continue;
          const part=aged?late:current,w=aged?.57*u:u,tilt=aged?.18:.015;
          const top=u0=>[x+w*u0,y+u0*x*.023,zz+.04*u0];
          const mid=u0=>[x+w*u0-tilt*.13,y-d*.50+u0*x*.023,zz+s*.63+u0*.059];
          const foot=u0=>[x+w*(u0+.04)-tilt*.43,y-d-tilt+u0*(tilt+x*.023),zz+s*.95+u0*.063];
          part.face(top(-.5),top(.5),mid(.5),mid(-.5),tone,aged?.27:.94);
          part.face(mid(-.5),mid(.5),foot(.5),foot(-.5),j%4===0?0xe6d7b8:tone,aged?.33:.84);
          if(aged)part.tri(foot(.21),foot(.48),[x+.017,y-d-.29,zz+.025],tone,.35);
        }
      }
    }
  }
  info.stringRows=lighting.length+flags.length;
  for(const [i,station] of stations.entries()){
    const [x,z,w,id,style,offset]=station;
    const [name,menu,paint,accent,kind]=recipes[id],s=Math.sign(x);
    // Positive 'towards' is towards the walkway, 'along' is right from a
    // customer's perspective. This orientation keeps the right wall readable.
    const X=t=>x-s*t,Z=u=>z+s*u;
    const bar=(t,y,u,d,h,l,color,group=root,a=0)=>rod(X(t),y,Z(u),d,h,l,color,a,group);
    const prop=(t,y,u,d,h,l,color,phase=now,a=0)=>bar(t,y,u,d,h,l,color,phase,a);
    const drum=(t,y,u,d,h,color,group=now,geo=tin)=>bottle(X(t),y,Z(u),d,h,color,group,geo);
    const front=(m,t,y,u,l,h,phase=root)=>quad(m,[X(t),y-h/2,Z(u-l/2)],[X(t),y-h/2,Z(u+l/2)],
       [X(t),y+h/2,Z(u+l/2)],[X(t),y+h/2,Z(u-l/2)],0,1,0,1,phase);
    const card=(t,y,u,l,h,phase=root,twist=0)=>{
      const U=(id%2)*.5,V=1-(Math.floor(id/2)+1)*.25;
      const p=(a,b)=>[X(t+twist*.25*a),y+h*b+twist*a,Z(u+l*a)];
      quad(phase===growth?faded:phase===now?fresh:label,p(-.5,-.5),p(.5,-.5),p(.5,.5),p(-.5,.5),U+.003,U+.497,V+.003,V+.247,phase);
    };
    const cut=(w-.11)*.5;
    info.market.push({x,z,w,flavor:kind});
    api.block(x,z,.91,w);
    shade(x,z,1.98,w*1.49);
    // Narrow folding cabinet, thin fascia, four real legs and feet, inset
    // shelves and a steel deck. No wall-size billboards or floating lights.
    bar(0,.849,0,.907,.058,w,0xcfcdc0);
    bar(.457,.836,0,.026,.074,w,0x8d9996);
    bar(-.416,.904,0,.039,.076,w,0xb8b7ad);
    bar(0,.31,0,.796,.038,w-.1,0x727971);
    bar(.339,.542,0,.061,.53,w-.16,0x575b56);
    for(const a of [-1,1])for(const v of [-1,1]){
      bar(a*.369,.456,v*cut,.053,.779,.049,steel);
      bar(a*.369,.093,v*cut,.059,.102,.068,dark);
    }
    for(const e of [-1,1]){
      bar(-.08,.557,e*cut,.787,.46,.04,0x797c71);
      bar(-.071,.774,e*cut,.79,.034,.063,0xb4bbb5);
    }
    // Woven cotton skirt. The later cloth tears and sags around the corners
    // while the permanent metal silhouette still provides cover at grade.
    for(const aged of [false,true]){
      const segments=lite?14:32,fac=aged?late:current;
      function point(j,k){
        const f=j/segments,floor=.088+.012*cos(j*1.8),pull=aged?Math.max(0,.9-Math.abs(f-.59)*2.14):0;
        const wave=.022*sin(j*1.85+i*.7)*k;
        const y=.80*(1-k)+k*floor-pull*.64*(1-k)+pull*.037*(sin(j*.72)+2.4)*k;
        return [X(.415+wave+.032*pull),y,Z((f-.5)*(w-.056)),
          (1-k*.52)*(.84+.16*cos(j+.27))*(aged?.46:1)];
      }
      for(let j=0;j<segments;j++)for(let k=0;k<3;k++){
        const bands=[0,.12,.86,1];
        const tone=k===1?(aged?0x88735c:paint):(aged?0x796749:accent);
        fac.face(point(j,bands[k]),point(j+1,bands[k]),point(j+1,bands[k+1]),point(j,bands[k+1]),tone);
      }
    }
    if(style!==0){
      const height=style===1?2.19:1.91;
      for(const e of [-1,1]){
        bar(-.254,(height+.84)*.5,e*cut,.037,height-.84,.042,0x76796f);
        bar(-.254,1.15,e*cut,.052,.084,.071,dark);
        bar(.012,height,e*cut,.547,.036,.038,steel);
      }
      bar(-.254,height,0,.033,.041,w-.027,0x999a8b);
      bar(.204,height,0,.091,.051,w-.079,0x686f6b);
      B(X(.204),height-.037,z,.064,.033,w-.14,0xffffff,0,0,0,root,warm);
      if(style===1){
        bar(-.213,height+.01,0,.471,.051,w-.073,paint);
        for(let q=0;q<7;q++)bar(.069,height-.048,(q-3)*w/7,.046,.121,w/7,q%2===0?accent:paint,now);
        bar(.11,height-.222,-cut*.62,.017,.42,.556,0x67665d);
        card(.123,height-.222,-cut*.62,.557,.419);
      }
      if(style===2)front(paper,-.20,1.58,.68,.25,.464,now);
    }
    // Small menu cards and woven placards, on stands rather than painted
    // flat across a whole cabinet. A few remain askew in the abandoned era.
    if(style!==1){
      bar(.279,1.09,-cut*.69,.081,.41,.08,dark);
      bar(.277,.89,-cut*.69,.214,.018,.357,dark);
      card(.34,1.19,-cut*.69,.465,.35,now);
      if(i%3!==0)card(.34,1.161,-cut*.69,.465,.35,growth,-.17);
    }
    if(style===1||i%2===0)card(.469,.522,.12,.598,.452,now);
    if(i%2===0)card(.471,.407,.18,.532,.398,growth,.21);

    if(kind==='drinks'||kind==='ice'){
      for(let j=0;j<2;j++){
        const u=-.22+.56*j;
        drum(-.087,1.175,u,.434,.552,j===0?0x90a07a:0xc2854b);
        drum(-.087,1.439,u,.464,.058,light);
        drum(-.087,1.487,u,.114,.055,0xa19163);
        drum(-.087,.917,u,.462,.069,0x686d5b);
        prop(.158,1.042,u,.153,.049,.047,0x333a34);
        prop(.215,1.038,u,.041,.137,.048,0xecebe5);
        drum(-.087,1.224,u,.446,.073,0xebe7d7);
      }
      for(let j=0;j<3;j++){
        const u=.701+.124*j;
        drum(.011,1.07,u,.121,.36,light,now,cup);
        for(let k=1;k<4;k++)drum(.011,1.13+k*.039,u,.135,.012,0xc4c4ae);
      }
      if(!lite)for(let j=0;j<4;j++){
        drum(.291,.961,-.28+j*.163,.116,.16,j%2?0xddbf85:0x9a7646,now,cup);
        drum(.291,1.032,-.28+j*.163,.129,.022,light);
        drum(.281,1.091,-.28+j*.163,.013,.136,0x753936);
      }
    }else if(kind==='tray'||kind==='bread'){
      // Clear sneeze guard sits on a separate front counter.
      for(const e of [-1,1]){
        bar(.371,1.15,e*.556+.19,.023,.54,.03,steel);
        bar(-.159,1.15,e*.556+.19,.025,.54,.03,steel);
        bar(.103,1.422,e*.556+.19,.57,.033,.031,light);
      }
      bar(.355,1.422,.19,.058,.03,1.144,steel);
      front(glass,.371,1.163,.19,1.115,.501);
      for(const v of [0,1]){
        const y=.904+.235*v;
        bar(.078,y,.19,.574,.034,1.135,0xc9bfaa);
        const pastries=[0xcba974,0xabc37d,0xb97154,0xdea886,0xe9dab8,0x7c9274];
        for(let k=0;k<6;k++)for(let j=0;j<(lite?1:2);j++){
          const u=k*.178-.261;
          prop(.195-.235*j,y+.068,u,.184,.093,.144,kind==='tray'?pastries[(i+k+v)%6]:0xc98442,now,.034*(rng()-.5));
        }
      }
    }else if(kind==='rice'||kind==='tofu'){
      // Brushed tin steamer with lid, handles and folded paper packets.
      drum(-.119,1.116,.403,.556,.451,0xb9b7a3,root);
      drum(-.119,1.354,.403,.581,.048,0x9b9a88,root);
      drum(-.119,1.399,.403,.098,.071,0x424742,root);
      for(const e of [-1,1])bar(-.114,1.223,.403+e*.302,.126,.049,.123,0x4f4a41);
      prop(.018,.899,-.359,.67,.031,.658,soft);
      for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){
        const d=.071+.194*u,l=-.358+v*.203;const tone=kind==='rice'?0xb9996c:0xe3d6b8;
        const a=[X(d+.075),.917,Z(l+.09)],b=[X(d+.075),.917,Z(l-.09)],c=[X(d-.082),.917,Z(l-.09)],e=[X(d-.082),.917,Z(l+.09)];
        const crest=[X(d-.02),1.057+rng()*.04,Z(l-.018)];
        current.tri(a,b,crest,tone);current.tri(b,c,crest,tone,.8);
        current.tri(c,e,crest,tone,.92);current.tri(e,a,crest,0x6b7644);
      }
    }else{
      // A club print stall: uneven stacks, framed postcards, ink bottles.
      for(let q=-1;q<=1;q++)for(let n=0;n<3;n++){
        prop(.091,.909+n*.061,q*.445+.101,.37,.058,.273,[paint,light,accent][(q+n+i+2)%3],now,(rng()-.5)*.174);
      }
      for(let n=0;n<4;n++){
        prop(-.357,1.207,-.405+n*.358,.077,.61,.281,0x775741);
        prop(-.312,1.209,-.405+n*.358,.028,.549,.227,n%2===0?0xe0b879:0x90aeac);
      }
    }
    // A slim payment block, lid, or paired enamel bowls.
    const a=.786+offset*.33;
    prop(.275,.954,a,.242,.133,.262,dark);prop(.299,1.023,a,.164,.018,.205,0xafc1af);
    if(i%3!==0){
      const underX=X(-1.334),underZ=Z(-.43);
      const cooler=i%2===0?0x51848b:0x738c5d;
      bar(-1.334,.343,-.43,.63,.587,.81,cooler);
      bar(-1.334,.64,-.43,.674,.081,.88,0xd9d9bd);
      bar(-1.011,.521,-.43,.057,.087,.184,0x48544c);
      api.block(underX,underZ,.683,.874);shade(underX,underZ,1.33,1.54);
    }
    // A timeline change, not a colour grade: paper catches, cups on their
    // sides, damaged struts, a torn placard. Nothing blocks a new path.
    prop(.07,.887,.18,.342,.008,.29,0xb9ab87,growth,.2);
    prop(.076,.899,.16,.297,.011,.239,0x998f72,growth,.28);
    if(i%2){
      put(cup,X(.149),.955,Z(-.15),.114,.183,.112,0x86775e,.72,1.59,.1,growth,trim);
      put(cup,X(.269),.928,Z(-.41),.11,.135,.11,0x7d8473,.7,1.76,.2,growth,trim);
      prop(.01,.077,.27,.607,.045,.513,0x5b6851,growth,.18);
    }
    if(style!==0){
      const y=style===1?2.19:1.91;
      connect([X(.18),y-.035,Z(.64)],[X(.19),y-.545,Z(.03)],.025,.027,0x595345,growth);
      connect([X(.19),y-.545,Z(.03)],[X(.109),y-.616,Z(-.14)],.025,.027,0x6a5440,growth);
    }
  }

  // Study spill-out on either side of the cross passage, not broad tables
  // placed across the centre. Slatted benches and a folded notebook survive.
  for(const s of [-1,1])for(const e of [-1,1]){
    const x=4.72*s,z=5.29*e;
    const b=(dx,y,dz,w,h,l,colour,group=root,finish=trim,angle=0)=>B(x+dx,y,z+dz,w,h,l,colour,angle,0,0,group,finish);
    b(0,.799,0,1.033,.082,2.24,0xf4dabb,root,wood);
    for(const v of [-1,1]){
      b(0,.428,v*.827,.099,.73,.116,0x796f60);
      b(0,.084,v*.827,.794,.068,.129,0x4f554f);
    }
    api.block(x,z,1.063,2.22);shade(x,z,2.11,3.01);
    for(const a of [-1,1]){
      const d=.829*a;
      for(const j of [-1,0,1])b(d+.142*j,.459,0,.136,.071,2.1,0xc9b08d,root,wood);
      for(const j of [-1,1])b(d,.248,j*.793,.161,.406,.104,0x4e544e);
      api.block(x+d,z,.441,2.14);shade(x+d,z,.877,2.738);
    }
    b(-.083,.854,.18,.39,.027,.297,0x486156,now,trim,.187*s);
    b(-.086,.873,.18,.359,.013,.269,0xe8dfc8,now,trim,.16*s);
    b(-.083,.85,.19,.39,.019,.297,0x918a6a,growth,trim,.203*s);
    b(.194,.859,.28,.19,.009,.023,0x292c29,now,trim,.63);
    bottle(x-.29,.919,z-.481,.134,.153,0x94643d,now,cup);
    bottle(x-.29,1.001,z-.481,.141,.021,light,now);
  }
  for(const side of [-1,1])for(const s of [-1,1]){
    const x=side*18.65,z=s*6.64;
    for(let j=-1;j<=1;j++)B(x+j*.229,.463,z,.213,.104,3.47,0xe0cfac,0,0,0,root,wood);
    for(const j of [-1,1])rod(x,.233,z+j*1.23,.697,.413,.17,0x535854);
    rod(x+side*.291,.784,z,.078,.478,3.45,0x936a51);
    api.block(x,z,.74,3.49);shade(x,z,1.52,4.76);
  }
  // University photo defines the bank type and colors, not its exact bay.
  // Fit one representative set against the existing solid west wall.
  const recycleX=-5.86,recycleZ=18.10,binStep=.412;
  const waste=[
    ['TRASH','SAMPAH',0x3e4140],['PAPER','KERTAS',0x3184b7],
    ['PLASTIC','PLASTIK',0xd88842],['ALUMINIUM','TIN',0xceb350]
  ];
  const wasteLabel=material('Bayu · recycling bank plates',0xffffff,768,192,(g,w,h)=>{
    const size=w/4;
    for(const [i,[en,ms,c]] of waste.entries()){
      const x=size*(i+.5);
      g.fillStyle=hex(c);g.fillRect(i*size,0,size,h);
      g.fillStyle=i===3?'#242722':'#f9f5e9';g.textAlign='center';g.textBaseline='middle';
      g.font='bold 30px Arial';g.fillText(en,x,73,size-16);
      g.font='bold 23px Arial';g.fillText(ms,x,118,size-17);
    }
  });
  wasteLabel.userData.bayuTrim=true;
  for(const [i,[,,c]] of waste.entries()){
    const z=recycleZ+(1.5-i)*binStep;
    rod(recycleX,.394,z,.459,.700,.397,c);
    rod(recycleX,.063,z,.426,.036,.361,0x404544);
    rod(recycleX-.017,.753,z,.429,.019,.304,0x2c302e);
    for(const edge of [-1,1]){
      // Four strips form a real aperture instead of a painted rectangle.
      B(recycleX,.805,z+edge*.169,.433,.035,.061,0xb9bebc,0,-.15,0,root,trim);
      B(recycleX+edge*.164,.805-edge*.0247,z,.104,.035,.282,0xc3c9c6,0,-.15,0,root,trim);
    }
    const x=recycleX+.231,u0=i*.25+.008,u1=(i+1)*.25-.008;
    quad(wasteLabel,[x,.402,z+.159],[x,.402,z-.159],[x,.643,z-.159],[x,.643,z+.159],u0,u1,.03,.97,root);
  }
  api.block(recycleX,recycleZ,.462,1.640,0,{minY:.04,maxY:.85});
  info.recycling={x:recycleX,z:recycleZ,w:.462,d:1.640,count:waste.length};
  current.flush();late.flush();
  bayuPlanting(T,ctx);
  return {update(blend){label.emissiveIntensity=.115*(1-blend)}};
}
