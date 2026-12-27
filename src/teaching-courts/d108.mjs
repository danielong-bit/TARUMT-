import {B,E,G,L,M,P,R,S,boxes,mid,sides} from "./bay-kit.mjs";
const G0=.13,F=3.579,H=6.516,ink="#253038",coal="#30383e",st="#7a858a",bone="#efede4",clay="#b74c40",oc="#28759d";
function d108Treads(){
 const a=[];let x=13.256;
 for(let j=0;j<18;j++){if(j===9){a.push({x:x-.455,w:.91,y:mid(G0,F),name:"half"});x-=.91;}a.push({x:x-.1335,w:.267,y:G0+(j+1)*(F-G0)/18,name:"step-"+String(j+1).padStart(2,"0")});x-=.267;}
 return a;
}
function d108Bay(kit,k,api){
 const anchor=Object.freeze([...k.origin]),[dx,dz]=anchor;
 const zones=sides.map(s=>({id:s<0?"teaching-d108-white":"teaching-d108-black",displayName:`D108 \xB7 ${s<0?"White":"Black"} Box \xB7 BIM Centre`,status:"photo-interior",referencePeriod:"FOBE gallery; illustrative first-floor arrangement",bounds:[dx+(s<0?-13.16:1.86),dz+5.31,dx+(s<0?-1.86:13.16),dz+11.76]}));
 const solid=(x,z,w,d,minY,maxY,why)=>{const rg={minY,maxY,gradeAnchor:anchor},rc={x:dx+x,z:dz+z,w,d,yaw:0};api.block(rc.x,rc.z,w,d,0,rg);kit.solids.push({...rc,...rg,label:k.label,why});kit.stats.colliders++;};
 const deck=(id,x,z,w,d,y,priority=20)=>api.support({id:"d108-"+id,x:dx+x,z:dz+z,w,d,y,priority,gradeAnchor:anchor});
 const lower={...k,block:(x,z,w,d)=>solid(x,z,w,d,-.15,F-.15,"D ground fitting"),solid(x,y,z,w,h,d,c,m){k.box(x,y,z,w,h,d,c,m);solid(x,z,w,d,-.15,Math.min(F-.15,y+h*.5),"D ground body");}};
 return{zones,lower,splitRail:(rail,lim,y)=>{for(const [l,r] of [[-lim,6.02],[7.54,lim]]){rail(k,mid(l,r),3.072,r-l,y);solid(mid(l,r),3.072,r-l,.184,F-.132,F+1.022,"D108 gallery parapet");}},build:()=>{flight(k,solid,deck);studio(k,solid,deck);redRoof(k);}};
}
function flight(k,solid,deck){
 const {box,beam,sign}=k,steps=d108Treads(),start=steps[0].x+.1335;
 box(mid(start,13.97),G0-.038,1.44,13.97-start,.076,1.456,"#bbb6a8",S);deck("toe",mid(start,13.97),1.44,13.97-start,1.456,G0);
 for(const [i,{x,w,y,name}] of steps.entries()){
  boxes(k,[[x,mid(.094,y),1.44,w,y-.094,1.456,"#e2dccc",S],[x+w*.5-.024,y-.012,1.44,.049,.026,1.456,"#77756c"]]);
  if(!k.lite)box(x+w*.5-.092,y+3e-3,1.44,.017,8e-3,1.386,"#8a8269");
  deck(name,x,1.44,w,1.456,y,33+i);if(y>.64)solid(x,1.44,w,1.456,-.16,y-.511,"D108 undercroft");
 }
 box(6.78,mid(.1,F),mid(.706,2.811),1.52,F-.1,2.105,"#d9d5ca",S);deck("landing",6.78,mid(.706,3.17),1.52,2.464,F);solid(6.78,mid(.706,2.81),1.52,2.104,-.2,F-.35,"D108 stair end");
 const hY=mid(F,G0),runs=[[start,start-2.403,G0,hY],[start-2.403,9.943,hY,hY],[9.943,7.54,hY,F]];
 for(const s of sides){
  const z=1.44+s*.75;solid(mid(7.54,start),z,start-7.54,.104,-.06,F+1.07,"D108 stair guard");
  for(const [a,b,y,t] of runs){for(let j=0;j<=3;j++){const q=j/3;box(a+q*(b-a),y+q*(t-y)+.521,z,.056,1.072,.058,coal,M);}for(const h of [.16,.54,1.034])beam([a,y+h,z],[b,t+h,z],.054,h===1.034?st:coal,M);}
 }
 for(const [x,z,w,d] of [[6.02,1.884,.1,2.458],[6.78,.682,1.52,.085],[7.54,2.648,.094,.954]]){
  solid(x,z,w,d,.06,F+1.036,"D108 landing rail");boxes(k,[[x,F+.512,z,w,.961,d,"#eee3d4",B],[x,F+1.02,z,w+.056,.062,d+.055,bone]]);
  if(x===6.02||z===.682)box(x,F*.5,z,w,F,d,"#d6d5cc",S);
 }
 for(const [sd,x,y,z,w,h,msg] of [["N",9.54,1.66,.664,2.368,.384,"D108   /   BIM CENTRE"],["E",6.05,F+1.34,1.45,1.422,.389,"\u2039   D108"]]){
  box(x,y,z,sd==="N"?w:.062,h,sd==="N"?.062:w,ink);sign(sd,x+(sd==="E"?.035:0),y,z-(sd==="N"?.035:0),w-.018,h-.014,msg,bone,ink);
 }
 for(const d of sides)box(6.046,F+1.105,1.45+d*.51,.051,.309,.05,st);
}
const pendant=(k,x,z,r)=>{const d=.286*r;k.box(x,H-.036-d*.5,z,.034,d,.034,ink);k.ring(x,H-.086-d,z,.176*r,.152*r,ink,M,8,.055*r);k.ring(x,H-.17-d,z,.147*r,.027*r,"#ffda9a",L,8,.143*r,R);};
function deskRow(k,solid,s,z,dk){
 const {box,sign}=k,x=s*9.156;
 boxes(k,[[x,F+.744,z,7.52,.063,.88,dk?"#585f63":"#dfddd2"],[x,F+.711,z,7.52,.028,.883,dk?ink:st],[x,F+.92,z-.408,7.52,.47,.062,dk?"#6c7071":"#eae6dd"]]);
 solid(x,z+.328,7.52,1.644,F,F+1.353,"BIM workstations and chairs");k.contact(x,z+.316,8.133,2.247,F+.012);
 for(let j=0;j<=5;j++)box(s*(5.426+1.491*j),F+.372,z,.046,.711,.752,dk?coal:st);
 for(let j=0;j<5;j++){
  const cx=s*(6.165+j*1.491),tw=cx-.464,vr=(j+(z>8?2:0)+(dk?0:1))%3,p=cx+.06,c=z+.846;
  boxes(k,[[cx+.126,F+1.115,z-.052,.618,.372,.069,ink],[cx+.126,F+.939,z-.053,.076,.269,.061,st],[cx+.126,F+.797,z-.043,.239,.032,.202,coal],[cx+.131,F+.794,z+.266,.424,.026,.142,dk?ink:"#869497"],[cx+.423,F+.794,z+.245,.07,.036,.107,ink],[tw,F+1.013,z-.067,.239,.466,.451,"#20282f",M],[tw,F+1.214,z+.166,.058,.015,.01,st],[p,F+.459,c,.483,.078,.46,dk?"#465459":"#606e72"],[p,F+.747,c+.212,.446,.423,.065,coal],[p,F+.575,c+.214,.043,.215,.051,ink],[p,F+.264,c,.063,.356,.06,st]]);
  sign("S",cx+.126,F+1.119,z-.013,.58,.334,"Model screen "+vr,bone,"#ecebe5",g=>screenArt(g,vr),R);sign("S",tw,F+1.016,z+.164,.19,.412,"PC fan",oc,ink,frontFan,R);sign("E",tw+.122,F+1.017,z-.063,.412,.414,"PC case",oc,ink,caseFan,R);
  if(!k.lite)for(let i=0;i<4;i++)box(cx+.116,F+.809,z+.227+i*.027,.346,6e-3,.014,"#768186");
  for(const a of [0,Math.PI/2])box(p,F+.106,c,.478,.038,.046,ink,P,"scene",a);
  for(const t of sides){boxes(k,[[p+t*.209,F+.065,c,.059,.103,.061,ink],[p,F+.065,c+t*.209,.059,.103,.061,ink]]);if(!k.lite)boxes(k,[[p+t*.236,F+.543,c,.029,.197,.034,st],[p+t*.236,F+.652,c,.055,.031,.266,ink],[p+t*.195,F+.771,c+.25,.026,.347,.014,st]]);}
 }
}
function studio(k,solid,deck){
 const {box,plane,sign}=k,cap=H-F,wall=(x,z,w,d,c,nm)=>{box(x,mid(F,H),z,w,cap,d,c);solid(x,z,w,d,F-.06,H,nm);};
 deck("gallery",0,7.3895,26.48,8.981,F);solid(0,7.3895,26.48,8.981,F-.21,F-.012,"D108 existing slab");plane("U",0,F,4.1,26.4,2.412,"#c9c9c4",E);wall(0,8.572,.172,6.656,coal,"BIM centre divider");
 for(const s of sides){
  const dk=s>0,pt=dk?"#555a5c":"#f2f0e6",mx=s*1.77,mz=8.405;
  wall(s*13.225,8.544,.133,6.618,pt,"D108 end wall");wall(s*6.654,11.849,13.24,.179,pt,"D108 backing");
  plane("U",s*6.612,F+2e-3,8.554,13.105,6.524,dk?"#969998":"#ebeae5",E);plane("D",s*6.634,H-.024,8.549,13.198,6.566,dk?"#626467":"#e1e0db");
  solid(s*12.853,4.171,.204,2.19,F,F+1.035,"D108 existing end guard");
  for(const [a,b] of [[.07,3.148],[5.052,13.286]]){
   const x=s*mid(a,b),len=b-a,n=Math.ceil(len/1.631);solid(x,5.258,len,.18,F-.09,H,"D108 glazed studio screen");
   boxes(k,[[x,F+.277,5.258,len,.553,.121,coal],[x,F+2.644,5.258,len,.58,.138,coal]],M);plane("N",x,F+1.454,5.258,len,1.818,"#a8c7c7",G);
   for(let i=0;i<=n;i++)box(s*(a+len*i/n),F+cap*.5,5.258,.071,cap,.171,ink,M);for(let i=0;i<n;i++)sign("N",s*(a+len*(i+.5)/n),F+1.446,5.186,len/n-.025,1.812,"BIM grille",ink,null,grille);
  }
  for(const d of sides)box(4.1*s+.91*d,F+1.214,5.256,.094,2.428,.18,"#b5bfbc",M);
  box(4.1*s,F+2.64,5.243,2.018,.573,.18,ink);sign("N",4.1*s,F+2.514,5.143,1.746,.281,"D108 / "+(dk?"BLACK BOX":"WHITE BOX"),bone,ink);sign("S",4.1*s,F+2.514,5.347,.945,.223,"KELUAR",bone,"#287057");
  ["PLAN","MODEL","DETAIL","BUILD"].forEach((w,i)=>{const x=s*(6.12+1.86*i);box(x,F+1.417,5.151,.765,1.654,.045,ink);sign("N",x,F+1.417,5.124,.739,1.625,w,"#f8f6eb","#366985",poster(i,w));if(!k.lite)box(x,F+2.293,5.07,.066,.072,.138,st);});
  sign("N",s*1.559,F+1.51,5.128,2.353,.472,"BIM CENTRE",bone,"#246b9c");sign("N",s*1.559,F+1.128,5.128,2.353,.241,"BUILDING INFORMATION MODELLING",ink,bone);
  for(let i=0;i<10;i++)box(s*(.529+1.306*i),H-.161,4.169,.054,.099,2.025,coal,M);for(let j=0;j<3;j++)box(s*6.611,H-.128,3.254+.842*j,13.18,.116,.075,ink,M);
  for(let i=0;i<4;i++)pendant(k,s*(1.752+3.111*i),4.089,1);for(const z of [6.324,9.376])deskRow(k,solid,s,z,dk);
  for(let j=0;j<3;j++){const z=6.183+j*2.37;box(s*6.644,H-.077,z,13.129,.098,.061,dk?ink:st);for(const x of [2.49,6.274,10.741])if(dk)pendant(k,s*x,z,.74);else{box(s*x,H-.091,z,1.54,.112,.335,st);plane("D",s*x,H-.151,z,1.473,.28,"#f6fbff",L,R);}}
  boxes(k,[[mx,F+.776,mz,1.754,.074,2.139,bone],[mx,F+.835,mz,1.131,.044,1.775,"#80998b"],[s*.137,F+1.785,mz,.096,1.659,2.961,ink]]);
  for(const d of sides)box(mx+s*d*.753,F+.375,mz,.071,.744,1.997,st);
  for(let j=0;j<3;j++){const y=F+.925+j*.175;boxes(k,[[mx,y,mz,.882-.142*j,.142,1.29-.245*j,"#9ebcc9"],[mx,y+.081,mz,.965-.142*j,.026,1.36-.245*j,bone]]);for(const t of sides)for(let n=0;n<4;n++)box(mx+t*(.421-.071*j),y,mz+(.392-.074*j)*(n/1.5-1),.037,.168,.054,bone);}
  solid(mx,mz,1.761,2.158,F,F+1.385,"BIM study model");k.contact(mx,mz,2.2,2.694,F+.014);sign(s>0?"E":"W",s*.192,F+1.795,mz,2.884,1.562,"Model screen",bone,"#d3e4e5",screenArt,R);
  for(const x of [1.45,4.526,7.602,10.678]){const v=s*x;box(v,F+1.656,11.732,2.729,1.456,.049,dk?"#344249":"#97a7a6",M);plane("N",v,F+1.655,11.699,2.584,1.298,dk?"#647a84":"#d4e0df",L);for(let i=0;i<6;i++)box(v-1.181+i*.457,F+1.655,11.684,.033,1.32,.042,st);box(v,F+1.109,11.658,2.671,.075,.109,st);}
 }
}
function redRoof(k){
 for(const t of sides){
  const z=7.53*t,p=z-4.93,q=z+4.93;
  k.face([[-13.75,10.417,p],[-13.75,12.093,z],[13.75,12.093,z],[13.75,10.417,p]],clay,P,"scene",[.88,1,1,.88]);
  k.face([[-13.75,12.093,z],[-13.75,10.417,q],[13.75,10.417,q],[13.75,12.093,z]],"#b25548",P,"scene",[1,.84,.84,1]);
  for(const s of sides){const a=[[13.75*s,10.417,p],[13.75*s,10.417,q],[13.75*s,12.093,z]];k.face(s<0?a:a.reverse(),bone);for(const i of [p,q])k.beam([13.75*s,10.417,i],[13.75*s,12.093,z],.108,"#813b35");k.box(0,10.346,z+4.909*s,27.5,.172,.11,"#d5d0c6",S);}
  k.box(0,12.122,z,27.629,.12,.19,"#a54139");if(!k.lite)for(let i=0;i<=34;i++)for(const zz of [p,q])k.beam([-13.48+26.96*i/34,10.426,zz],[-13.48+26.96*i/34,12.102,z],.016,"#97443c");
 }
}
const grille=g=>{g.scale(4,1);g.strokeStyle="#242c32";g.lineWidth=.86;g.beginPath();for(let i=-128;i<256;i+=10){g.moveTo(i,0);g.lineTo(i+90,128);g.moveTo(i,0);g.lineTo(i-90,128);}g.stroke();};
const shape=(g,c,pts)=>{g.beginPath();for(const [x,y] of pts)g.lineTo(x,y);g.closePath();g.fillStyle=c;g.fill();};
function studyDrawing(g,u,v,w,h,tone="#f5f2e4"){
 for(let j=0;j<3;j++){
  const a=w*(1-.17*j),b=h*(1-.19*j),y=v-j*h*.82,t=y-h*.68;
  shape(g,"#4e7386",[[u-a,y],[u,y+b],[u,t+b],[u-a,t]]);shape(g,"#7cb1be",[[u+a,y],[u,y+b],[u,t+b],[u+a,t]]);shape(g,tone,[[u-a,t],[u,t-b],[u+a,t],[u,t+b]]);
  g.strokeStyle="#ddeaf0";g.lineWidth=Math.max(.5,w*.016);g.beginPath();for(const s of sides)for(let i=1;i<6;i++){const x=u+a*i*s/6,yy=y+b*(1-i/6);g.moveTo(x,yy);g.lineTo(x,yy-h*.66);}g.stroke();
 }
}
function elevation(g,u,v,w,h){
 for(let j=0;j<3;j++){const wd=w*(1-.17*j),x=u-wd*.5,y=v-(j+1)*h;g.fillStyle="#87b6bf";g.fillRect(x,y,wd,h);g.fillStyle="#4c7589";for(let i=0;i<8;i++)g.fillRect(x+wd*i/8+2,y+3,wd/8-3,h-6);g.fillStyle="#dda354";g.fillRect(x-4,y-1,wd+8,3);}
 g.fillStyle="#809d80";g.fillRect(u-w*.67,v,w*1.34,h*.32);
}
function screenArt(g,vr=0){
 g.scale(512/224,1);g.fillStyle="#194979";g.fillRect(0,0,224,10);g.fillStyle="#cad6db";g.fillRect(0,10,224,18);g.fillRect(0,28,36,100);
 for(let i=0;i<14;i++){g.fillStyle=i%3?"#7895a5":"#397c8b";g.fillRect(4+15*i,14,9,8);g.fillRect(7,35+6*i,17+i%3*4,.94);}
 g.strokeStyle="#d2d9d8";g.lineWidth=.68;g.beginPath();for(let i=0;i<12;i++){g.moveTo(36+i*14,122);g.lineTo(87+i*11,78);g.moveTo(51,80+i*4);g.lineTo(224,80+i*4);}g.stroke();
 vr===2?elevation(g,132,103,136,18):studyDrawing(g,132,97,57,19,vr===1?"#a4c292":"#f2c47f");
}
const poster=(i,w)=>g=>{
 g.scale(8,1);g.fillStyle=["#73959d","#cda278","#7b8992","#e4ac67"][i];g.fillRect(0,0,64,103);g.fillStyle=i%2?"#ead7b4":"#aac9cf";g.fillRect(0,65,64,38);
 g.strokeStyle="#e5edeb";g.lineWidth=.68;g.beginPath();for(let j=0;j<7;j++){g.moveTo(56-j*9,13);g.lineTo(56-j*9,100);g.moveTo(0,20+12*j);g.lineTo(64,20+12*j);}g.stroke();
 i===2?elevation(g,32,74,46,13):studyDrawing(g,31,71-i*4,26,12+i,"#ffefce");g.fillStyle="#fafaf5";g.font="bold 11px Arial";g.fillText(w,32,115,54);
};
const fanRing=(g,x,y,r,c)=>{const a=g.createRadialGradient(x,y,0,x,y,r);for(const [s,cl] of [[0,"#8dc3ff"],[.38,"#283465"],[.72,c],[.81,"#b2eafd"],[.88,c],[1,"#1a1c28"]])a.addColorStop(s,cl);g.fillStyle=a;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();};
const frontFan=g=>{g.scale(8,1);fanRing(g,32,36,26,"#5364f1");fanRing(g,32,90,26,"#915ff2");};
const caseFan=g=>{g.scale(4,1);g.fillStyle="#283349";g.fillRect(9,11,105,98);g.fillStyle="#303b52";for(let i=0;i<8;i++)g.fillRect(21+i*11,18,6,83);fanRing(g,55,48,35,"#44adff");g.fillStyle="#1d2839";g.fillRect(12,87,84,14);g.fillStyle="#53cad8";g.fillRect(16,89,74,2);};
export{d108Bay,d108Treads};
