import {bayuPlanting} from "./bayu-planting.mjs";

const {cos,sin,PI}=Math,hex=v=>"#"+v.toString(16).padStart(6,"0"),light=15328988,steel=10398632,dark=3487541,soft=10391158;
const recipes=[
 ["KOPI AIS","KOPI   /   TEH",3762527,14664848,"drinks"],["KUIH","KUIH-MUIH",12477257,15385996,"tray"],
 ["NASI","NASI LEMAK",5665605,15455333,"rice"],["CENDOL","GULA MELAKA",3498840,14538411,"ice"],
 ["STUDIO","PRINT   /   PAPER",5006461,14980194,"print"],["TOAST","ROTI BAKAR",10044467,15768659,"bread"],
 ["TEH AIS","TEH TARIK",3298658,15642977,"drinks"],["DOUHUA","TAU FU FAH",9858383,12176287,"tofu"]
];
const stations=[
 [-4.03,17.13,2.35,1,1,.12],[-3.63,13.61,2.73,0,2,.04],[-3.98,10.62,2.39,2,0,-.17],[3.92,16.91,2.57,3,0,-.27],
 [3.67,13.43,2.72,5,1,.14],[3.63,10.54,2.39,4,2,.038],[-3.7,-10.67,2.4,7,2,.1],[-3.92,-13.74,2.65,4,0,-.07],
 [-3.88,-17.65,2.37,3,1,.12],[3.87,-10.58,2.46,1,0,.11],[3.73,-14.12,2.62,6,2,.04],[4.03,-18.26,2.32,2,1,.08]
];
export const bayuMarketStations=()=>stations.map(s=>s.slice(0,3));
function printAtlas(material){
 const label=material("Bayu · student market printed cards",15197137,1024,1536,g=>{
  for(let n=0;n<8;n++){
   const [title,sub,paint,accent,kind]=recipes[n];
   g.save();g.translate(n%2*512,Math.floor(n/2)*384);g.fillStyle=hex(paint);g.fillRect(0,0,512,384);
   g.strokeStyle=hex(accent);g.lineWidth=3;g.strokeRect(16,16,480,352);
   g.font="bold 21px Arial,sans-serif";g.textAlign="center";g.textBaseline="middle";g.fillStyle="#fff6e2";g.fillText("B A Y U     /     0"+(n+1),256,53);
   g.save();g.translate(257,154);g.strokeStyle="#f6e8c8";g.fillStyle=hex(accent);g.lineWidth=5;
   if(kind==="print"){g.rotate(-.23);g.strokeRect(-49,-53,78,93);g.rotate(.43);g.fillRect(-26,-39,74,92);g.fillStyle=hex(paint);g.beginPath();g.arc(11,-7,16,0,PI*2);g.fill();g.fillRect(-12,26,46,4);}
   else if(kind==="drinks"){g.beginPath();g.moveTo(-15,-54);g.lineTo(16,-7);g.lineTo(32,17);g.stroke();g.beginPath();g.moveTo(-50,-27);g.lineTo(-37,52);g.lineTo(38,52);g.lineTo(50,-27);g.closePath();g.fill();g.stroke();g.fillStyle=hex(paint);g.beginPath();g.arc(0,12,19,0,2*PI);g.fill();}
   else if(kind==="rice"||kind==="bread")for(let i=0;i<3;i++){g.save();g.translate(46*(i-1),0);g.beginPath();g.moveTo(-30,41);g.lineTo(12,-42);g.lineTo(36,41);g.closePath();g.fill();g.stroke();g.restore();}
   else{g.beginPath();g.arc(0,-13,58,0,PI);g.closePath();g.fill();g.stroke();g.fillRect(-25,47,50,7);for(let j=-1;j<=1;j++){g.beginPath();g.arc(j*27,-30-Math.abs(j)*5,10,0,2*PI);g.fill();}}
   g.restore();g.font="bold 76px Arial, sans-serif";g.fillStyle="#fff6e1";g.fillText(title,256,266,431);g.font="bold 27px Arial,sans-serif";g.fillStyle=hex(accent);g.fillText(sub,256,329,400);g.restore();
  }
 });
 label.emissive.set(16774101);label.emissiveMap=label.map;return label;
}
function batch(T,parent,name){
 const v=[],rgb=[],col=new T.Color();
 const tri=(a,b,c,tone,s=1)=>{col.set(tone);for(const p of [a,b,c]){const k=s*(p[3]??1);v.push(p[0],p[1],p[2]);rgb.push(col.r*k,col.g*k,col.b*k);}};
 const face=(a,b,c,d,tone,s=1)=>{tri(a,b,c,tone,s);tri(a,c,d,tone,s);};
 const flush=()=>{if(!v.length)return;const g=new T.BufferGeometry().setAttribute("position",new T.Float32BufferAttribute(v,3)).setAttribute("color",new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals();g.computeBoundingSphere();const o=new T.Mesh(g,new T.MeshStandardMaterial({name,vertexColors:!0,roughness:.92,side:T.DoubleSide}));o.name=name;o.receiveShadow=!0;parent.add(o);};
 return {tri,face,flush};
}
export function marketStreet(T,ctx){
 const {api,now,growth,B,quad,put,material,wood,shade,rod,connect,trim,warm,signLight,glass,info,rng}=ctx,lite=!!api.lite;
 const current=batch(T,now,"Bayu · cotton bunting, cloth and folded paper"),late=batch(T,growth,"Bayu · frayed canvas, wet notices and fallen stock");
 const label=printAtlas(material),faded=label.clone(),fresh=label.clone();
 faded.name="Bayu · washed market cards";faded.emissive.set(0);faded.emissiveIntensity=0;faded.emissiveMap=null;faded.color.set(9274221);
 fresh.name="Bayu · market placards";fresh.emissiveIntensity=.103;label.emissiveIntensity=.115;
 for(const m of [label,fresh,faded])m.userData.bayuTrim=!0;
 const paper=material("Bayu · faded flyers",12695978,256,512,(g,w,h)=>{
  g.fillStyle="#d1c3a0";g.fillRect(0,0,w,h);
  for(let i=0;i<9;i++){const x=18+i%2*112,y=12+Math.floor(i/2)*103;g.fillStyle=["#345359","#ad684b","#a3966c"][i%3];g.fillRect(x,y,95,37);for(let j=0;j<5;j++){g.fillStyle=j===4?"#8a4c31":"#736c60";g.fillRect(x+1,y+42+j*9,77-j%2*12,3);}}
 });
 const globe=new T.IcosahedronGeometry(.5,0),cup=new T.CylinderGeometry(.52,.4,1,9),tin=new T.CylinderGeometry(.5,.5,1,9);
 const bottle=(x,y,z,w,h,c,ph=now,g=tin)=>put(g,x,y,z,w,h,w,c,0,0,0,ph,trim);
 const lighting=[17.8,.3,-14.2],flags=[12.3,-5.99,-18.8],colors=[12145720,5601417,12819270,5207396,14538936,8476234,4350073,5403478];
 for(const [n,z] of [...lighting,...flags].entries()){
  const bulbs=n<3,sag=(bulbs?3.515:3.07)+(n===2?.07:0),bias=n%2?.215:-.215,steps=bulbs?15:22,at=u=>[5.99*u,sag+(bulbs?.36:.5)*u*u,z+bias*u];
  for(const s of [-1,1]){const p=at(s);rod(p[0],(p[1]+4.17)/2,p[2],.043,4.17-p[1],.043,4539968);rod(p[0],p[1],p[2],.19,.063,.061,4539968);}
  for(let j=0;j<steps;j++){
   const a=2*j/steps-1,b=2*(j+1)/steps-1;connect(at(a),at(b),.012,.013,4473147);const [x,y,zz]=at((a+b)*.5);
   if(bulbs){bottle(x,y-.041,zz,.047,.086,3881268,ctx.root);put(globe,x,y-.098,zz,.091,.102,.093,16775654,0,0,0,ctx.root,signLight);}
   else{
    const tone=colors[(j*3+n*5)%colors.length],u=.31+.055*rng(),d=.204+.032*rng(),s=.06*sin(n+j);
    for(const aged of [!1,!0]){
     if(aged&&(j+n*17)%5!==0)continue;
     const part=aged?late:current,w=aged?.57*u:u,tilt=aged?.18:.015;
     const top=u0=>[x+w*u0,y+u0*x*.023,zz+.04*u0],mid=u0=>[x+w*u0-tilt*.13,y-d*.5+u0*x*.023,zz+s*.63+u0*.059],ft=u0=>[x+w*(u0+.04)-tilt*.43,y-d-tilt+u0*(tilt+x*.023),zz+s*.95+u0*.063];
     part.face(top(-.5),top(.5),mid(.5),mid(-.5),tone,aged?.27:.94);part.face(mid(-.5),mid(.5),ft(.5),ft(-.5),j%4===0?15128504:tone,aged?.33:.84);
     aged&&part.tri(ft(.21),ft(.48),[x+.017,y-d-.29,zz+.025],tone,.35);
    }
   }
  }
 }
 info.stringRows=lighting.length+flags.length;
 for(const [i,[x,z,w,id,style,offset]] of stations.entries()){
  const [,,paint,accent,kind]=recipes[id],s=Math.sign(x),X=t=>x-s*t,Z=u=>z+s*u,cut=(w-.11)*.5;
  const bar=(t,y,u,d,h,l,c,g=ctx.root,a2=0)=>rod(X(t),y,Z(u),d,h,l,c,a2,g),prop=(t,y,u,d,h,l,c,ph=now,a2=0)=>bar(t,y,u,d,h,l,c,ph,a2);
  const drum=(t,y,u,d,h,c,g=now,geo=tin)=>bottle(X(t),y,Z(u),d,h,c,g,geo);
  const front=(m,t,y,u,l,h,ph=ctx.root)=>quad(m,[X(t),y-h/2,Z(u-l/2)],[X(t),y-h/2,Z(u+l/2)],[X(t),y+h/2,Z(u+l/2)],[X(t),y+h/2,Z(u-l/2)],0,1,0,1,ph);
  const card=(t,y,u,l,h,ph=ctx.root,tw=0)=>{const U=id%2*.5,V=1-(Math.floor(id/2)+1)*.25,p=(a2,b)=>[X(t+tw*.25*a2),y+h*b+tw*a2,Z(u+l*a2)];quad(ph===growth?faded:ph===now?fresh:label,p(-.5,-.5),p(.5,-.5),p(.5,.5),p(-.5,.5),U+3e-3,U+.497,V+3e-3,V+.247,ph);};
  info.market.push({x,z,w,flavor:kind});api.block(x,z,.91,w);shade(x,z,1.98,w*1.49);
  for(const r of [[0,.849,0,.907,.058,w,13618624],[.457,.836,0,.026,.074,w,9279894],[-.416,.904,0,.039,.076,w,12105645],[0,.31,0,.796,.038,w-.1,7502193],[.339,.542,0,.061,.53,w-.16,5725014]])bar(...r);
  for(const a2 of [-1,1])for(const v of [-1,1]){bar(a2*.369,.456,v*cut,.053,.779,.049,steel);bar(a2*.369,.093,v*cut,.059,.102,.068,dark);}
  for(const e of [-1,1]){bar(-.08,.557,e*cut,.787,.46,.04,7961713);bar(-.071,.774,e*cut,.79,.034,.063,11844533);}
  for(const aged of [!1,!0]){
   const seg=lite?14:32,fac=aged?late:current;
   const pt=(j,k)=>{const f=j/seg,fl=.088+.012*cos(j*1.8),pull=aged?Math.max(0,.9-Math.abs(f-.59)*2.14):0;return [X(.415+.022*sin(j*1.85+i*.7)*k+.032*pull),.8*(1-k)+k*fl-pull*.64*(1-k)+pull*.037*(sin(j*.72)+2.4)*k,Z((f-.5)*(w-.056)),(1-k*.52)*(.84+.16*cos(j+.27))*(aged?.46:1)];};
   for(let j=0;j<seg;j++)for(let k=0;k<3;k++){const b=[0,.12,.86,1];fac.face(pt(j,b[k]),pt(j+1,b[k]),pt(j+1,b[k+1]),pt(j,b[k+1]),k===1?aged?8942428:paint:aged?7956297:accent);}
  }
  if(style!==0){
   const ht=style===1?2.19:1.91;
   for(const e of [-1,1]){bar(-.254,(ht+.84)*.5,e*cut,.037,ht-.84,.042,7764335);bar(-.254,1.15,e*cut,.052,.084,.071,dark);bar(.012,ht,e*cut,.547,.036,.038,steel);}
   bar(-.254,ht,0,.033,.041,w-.027,10066571);bar(.204,ht,0,.091,.051,w-.079,6844267);B(X(.204),ht-.037,z,.064,.033,w-.14,16777215,0,0,0,ctx.root,warm);
   if(style===1){bar(-.213,ht+.01,0,.471,.051,w-.073,paint);for(let q=0;q<7;q++)bar(.069,ht-.048,(q-3)*w/7,.046,.121,w/7,q%2===0?accent:paint,now);bar(.11,ht-.222,-cut*.62,.017,.42,.556,6776413);card(.123,ht-.222,-cut*.62,.557,.419);}
   style===2&&front(paper,-.2,1.58,.68,.25,.464,now);
  }
  if(style!==1){bar(.279,1.09,-cut*.69,.081,.41,.08,dark);bar(.277,.89,-cut*.69,.214,.018,.357,dark);card(.34,1.19,-cut*.69,.465,.35,now);i%3!==0&&card(.34,1.161,-cut*.69,.465,.35,growth,-.17);}
  (style===1||i%2===0)&&card(.469,.522,.12,.598,.452,now);i%2===0&&card(.471,.407,.18,.532,.398,growth,.21);
  if(kind==="drinks"||kind==="ice"){
   for(let j=0;j<2;j++){const u=-.22+.56*j;drum(-.087,1.175,u,.434,.552,j?12748107:9478266);drum(-.087,1.439,u,.464,.058,light);drum(-.087,1.487,u,.114,.055,10588515);drum(-.087,.917,u,.462,.069,6843739);prop(.158,1.042,u,.153,.049,.047,3357236);prop(.215,1.038,u,.041,.137,.048,15526885);drum(-.087,1.224,u,.446,.073,15460311);}
   for(let j=0;j<3;j++){const u=.701+.124*j;drum(.011,1.07,u,.121,.36,light,now,cup);for(let k=1;k<4;k++)drum(.011,1.13+k*.039,u,.135,.012,12895406);}
   if(!lite)for(let j=0;j<4;j++){drum(.291,.961,-.28+j*.163,.116,.16,j%2?14532485:10122822,now,cup);drum(.291,1.032,-.28+j*.163,.129,.022,light);drum(.281,1.091,-.28+j*.163,.013,.136,7682358);}
  }else if(kind==="tray"||kind==="bread"){
   for(const e of [-1,1]){bar(.371,1.15,e*.556+.19,.023,.54,.03,steel);bar(-.159,1.15,e*.556+.19,.025,.54,.03,steel);bar(.103,1.422,e*.556+.19,.57,.033,.031,light);}
   bar(.355,1.422,.19,.058,.03,1.144,steel);front(glass,.371,1.163,.19,1.115,.501);
   const pastries=[13347188,11256701,12153172,14592134,15325880,8163956];
   for(const v of [0,1]){const y=.904+.235*v;bar(.078,y,.19,.574,.034,1.135,13221802);for(let k=0;k<6;k++)for(let j=0;j<(lite?1:2);j++)prop(.195-.235*j,y+.068,k*.178-.261,.184,.093,.144,kind==="tray"?pastries[(i+k+v)%6]:13206594,now,.034*(rng()-.5));}
  }else if(kind==="rice"||kind==="tofu"){
   drum(-.119,1.116,.403,.556,.451,12171171,ctx.root);drum(-.119,1.354,.403,.581,.048,10197640,ctx.root);drum(-.119,1.399,.403,.098,.071,4343618,ctx.root);
   for(const e of [-1,1])bar(-.114,1.223,.403+e*.302,.126,.049,.123,5196353);prop(.018,.899,-.359,.67,.031,.658,soft);
   for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){const d=.071+.194*u,l=-.358+v*.203,tone=kind==="rice"?12163436:14931640,a2=[X(d+.075),.917,Z(l+.09)],b=[X(d+.075),.917,Z(l-.09)],c=[X(d-.082),.917,Z(l-.09)],e=[X(d-.082),.917,Z(l+.09)],cr=[X(d-.02),1.057+rng()*.04,Z(l-.018)];current.tri(a2,b,cr,tone);current.tri(b,c,cr,tone,.8);current.tri(c,e,cr,tone,.92);current.tri(e,a2,cr,7042628);}
  }else{
   for(let q=-1;q<=1;q++)for(let n=0;n<3;n++)prop(.091,.909+n*.061,q*.445+.101,.37,.058,.273,[paint,light,accent][(q+n+i+2)%3],now,(rng()-.5)*.174);
   for(let n=0;n<4;n++){prop(-.357,1.207,-.405+n*.358,.077,.61,.281,7821121);prop(-.312,1.209,-.405+n*.358,.028,.549,.227,n%2===0?14727289:9481900);}
  }
  const a=.786+offset*.33;prop(.275,.954,a,.242,.133,.262,dark);prop(.299,1.023,a,.164,.018,.205,11518383);
  if(i%3!==0){const uX=X(-1.334),uZ=Z(-.43);bar(-1.334,.343,-.43,.63,.587,.81,i%2?7572573:5342347);bar(-1.334,.64,-.43,.674,.081,.88,14277053);bar(-1.011,.521,-.43,.057,.087,.184,4740172);api.block(uX,uZ,.683,.874);shade(uX,uZ,1.33,1.54);}
  prop(.07,.887,.18,.342,8e-3,.29,12168071,growth,.2);prop(.076,.899,.16,.297,.011,.239,10063730,growth,.28);
  if(i%2){put(cup,X(.149),.955,Z(-.15),.114,.183,.112,8812382,.72,1.59,.1,growth,trim);put(cup,X(.269),.928,Z(-.41),.11,.135,.11,8225907,.7,1.76,.2,growth,trim);prop(.01,.077,.27,.607,.045,.513,5990481,growth,.18);}
  if(style!==0){const y=style===1?2.19:1.91;connect([X(.18),y-.035,Z(.64)],[X(.19),y-.545,Z(.03)],.025,.027,5854021,growth);connect([X(.19),y-.545,Z(.03)],[X(.109),y-.616,Z(-.14)],.025,.027,6968384,growth);}
 }
 for(const s of [-1,1])for(const e of [-1,1]){
  const x=4.72*s,z=5.29*e,b=(dx,y,dz,w,h,l,c,g=ctx.root,f=trim,a=0)=>B(x+dx,y,z+dz,w,h,l,c,a,0,0,g,f);
  b(0,.799,0,1.033,.082,2.24,16046779,ctx.root,wood);
  for(const v of [-1,1]){b(0,.428,v*.827,.099,.73,.116,7958368);b(0,.084,v*.827,.794,.068,.129,5199183);}
  api.block(x,z,1.063,2.22);shade(x,z,2.11,3.01);
  for(const a of [-1,1]){const d=.829*a;for(const j of [-1,0,1])b(d+.142*j,.459,0,.136,.071,2.1,13217933,ctx.root,wood);for(const j of [-1,1])b(d,.248,j*.793,.161,.406,.104,5133390);api.block(x+d,z,.441,2.14);shade(x+d,z,.877,2.738);}
  b(-.083,.854,.18,.39,.027,.297,4743510,now,trim,.187*s);b(-.086,.873,.18,.359,.013,.269,15261640,now,trim,.16*s);
  b(-.083,.85,.19,.39,.019,.297,9538154,growth,trim,.203*s);b(.194,.859,.28,.19,9e-3,.023,2698281,now,trim,.63);
  bottle(x-.29,.919,z-.481,.134,.153,9724989,now,cup);bottle(x-.29,1.001,z-.481,.141,.021,light,now);
 }
 for(const s of [-1,1])for(const e of [-1,1]){
  const x=s*18.65,z=e*6.64;for(let j=-1;j<=1;j++)B(x+j*.229,.463,z,.213,.104,3.47,14733228,0,0,0,ctx.root,wood);
  for(const j of [-1,1])rod(x,.233,z+j*1.23,.697,.413,.17,5462100);rod(x+s*.291,.784,z,.078,.478,3.45,9661009);api.block(x,z,.74,3.49);shade(x,z,1.52,4.76);
 }
 const rX=-5.86,rZ=18.1,step=.412,waste=[["TRASH","SAMPAH",4079936],["PAPER","KERTAS",3245239],["PLASTIC","PLASTIK",14190658],["ALUMINIUM","TIN",13546320]];
 const wLabel=material("Bayu · recycling bank plates",16777215,768,192,(g,w,h)=>{
  const sz=w/4;for(const [i,[en,ms,c]] of waste.entries()){const x=sz*(i+.5);g.fillStyle=hex(c);g.fillRect(i*sz,0,sz,h);g.fillStyle=i===3?"#242722":"#f9f5e9";g.textAlign="center";g.textBaseline="middle";g.font="bold 30px Arial";g.fillText(en,x,73,sz-16);g.font="bold 23px Arial";g.fillText(ms,x,118,sz-17);}
 });wLabel.userData.bayuTrim=!0;
 for(const [i,[,,c]] of waste.entries()){
  const z=rZ+(1.5-i)*step;rod(rX,.394,z,.459,.7,.397,c);rod(rX,.063,z,.426,.036,.361,4212036);rod(rX-.017,.753,z,.429,.019,.304,2895918);
  for(const e of [-1,1]){B(rX,.805,z+e*.169,.433,.035,.061,12172988,0,-.15,0,ctx.root,trim);B(rX+e*.164,.805-e*.0247,z,.104,.035,.282,12831174,0,-.15,0,ctx.root,trim);}
  quad(wLabel,[rX+.231,.402,z+.159],[rX+.231,.402,z-.159],[rX+.231,.643,z-.159],[rX+.231,.643,z+.159],i*.25+8e-3,(i+1)*.25-8e-3,.03,.97,ctx.root);
 }
 api.block(rX,rZ,.462,1.64,0,{minY:.04,maxY:.85});info.recycling={x:rX,z:rZ,w:.462,d:1.64,count:waste.length};
 current.flush();late.flush();bayuPlanting(T,ctx);return {update(b){label.emissiveIntensity=.115*(1-b);}};
}
