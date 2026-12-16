/**
 * Photo-led room interpretation. Source: TAR UMT School of Architecture,
 * SE006. The equipment is inert scenery behind a viewing partition; no real
 * campus floor-plan, access rights or current equipment operation is implied.
 */
const bone='#e0ded5',white='#f7f4e9',pale='#b8bab9',line='#777a7d',black='#272d32',seat='#803a43';
function shell(b){
 b.slab(9.16,0,13.86,10.18,'#c8c2b1',.109);
 // White enamel partition and an open doorway on the play axis.
 for(const s of [-1,1]){
  b.wall(2.265,1.76,s*3.35,.207,3.52,3.64,bone);
  b.put(2.196,1.34,s*1.46,.087,2.58,.103,line);
  b.wall(9.294,.628,s*5.07,14.121,1.13,.177,'#adaaab');
  b.put(9.294,3.18,s*5.068,14.12,.56,.202,white);
  for(let j=0;j<=7;j++){
   const u=2.335+j*1.979;
   b.put(u,2.15,s*5.07,.095,1.96,.192,white);
   if(j<7){
    b.put(u+.99,2.49,s*5.07,1.966,.081,.168,white);
    b.put(u+.99,1.212,s*5.07,1.966,.074,.251,pale);
   }
  }
  b.put(9.26,.22,s*4.93,14.16,.193,.063,line);
 }
 b.wall(16.279,1.784,0,.213,3.58,10.34,bone);
 b.put(2.265,3.054,0,.197,.803,3.164,white);
 b.put(2.138,2.878,0,.09,.464,2.724,black);
 b.word('SE006   MODEL MAKING',2.084,2.879,0,2.659,.401,black,white,-Math.PI/2);
 b.put(9.24,3.452,0,13.91,.21,10.05,white);
 for(let i=0;i<11;i++)b.put(2.54+i*1.299,3.337,0,.025,.017,9.95,pale);
 for(let i=0;i<7;i++)b.put(9.28,3.337,-4.2+i*1.38,13.71,.017,.028,pale);
 for(const x of [4.49,7.15,11.02,14.62]){
  for(const z of [-3.55,0,3.55]){
   b.put(x,3.332,z,1.29,.033,.599,pale);
   b.put(x,3.308,z,1.217,.024,.522,'#fffdec');
   for(const dz of [-.191,.191])b.put(x,3.289,z+dz,1.15,.015,.019,white);
  }
 }
 // Low partition is solid under the observation opening; desktop monitors
 // face the gallery side rather than projecting into the circulation strip.
 b.wall(9.79,.593,.854,.162,1.12,5.24,white);
 b.wall(9.79,1.69,4.219,.162,3.28,1.50,white);
 b.put(9.79,3.019,.854,.162,.68,5.24,white);
 for(const y of [1.169,2.684])b.put(9.79,y,.854,.208,.047,5.27,line);
 for(const z of [-1.75,3.467]){
  b.put(9.79,1.94,z,.21,1.57,.046,line);
  b.put(9.79,1.828,z,.039,1.23,.054,'#cad0d2');
 }
 b.put(9.79,3.013,-3.391,.17,.68,3.2,white);
 b.put(9.693,2.961,-3.215,.048,.221,.806,'#3d715b');
 b.word('KELUAR',9.661,2.961,-3.215,.747,.192,'#376b50',white,-Math.PI/2);
 // Air conditioning unit visible above the machines; grille only.
 b.put(15.952,2.823,.815,.382,.566,1.65,white);
 b.put(15.748,2.699,.815,.042,.144,1.433,line);
 for(let j=0;j<3;j++)b.put(15.719,2.648+j*.052,.815,.064,.026,1.456,pale);
}
function monitor(b,x,z,s){
 b.put(x,1.225,z,.63,.397,.079,black);
 b.put(x,1.232,z-s*.043,.59,.347,.022,'#253a4b');
 b.put(x,.979,z,.056,.152,.059,line);
 b.put(x,.928,z,.352,.036,.203,line);
 b.put(x,.919,z-s*.303,.435,.033,.149,black);
 b.put(x+.298,.925,z-s*.30,.048,.046,.089,'#494d4d');
 b.put(x+.523,1.142,z,.20,.471,.398,black);
 b.put(x+.523,1.225,z-s*.204,.138,.034,.018,pale);
}
function station(b,x,z,s){
 b.put(x,.858,z,3.61,.083,.93,white);
 for(const dx of [-1.74,1.74])b.put(x+dx,.467,z,.064,.775,.877,pale);
 b.put(x,.585,z+s*.41,3.40,.17,.042,line);
 b.block(x,z,3.61,.93);
 for(const dx of [-.84,.84]){
  monitor(b,x+dx,z+s*.04,s);
  const u=x+dx,v=z-s*.85;
  b.cylinder(u,.591,v,.486,.101,.444,seat);
  b.put(u,.818,v-s*.199,.441,.424,.083,black,0,-s*.134);
  b.cylinder(u,.353,v,.095,.372,.095,line);
  for(let j=0;j<4;j++){
   const t=j*Math.PI/2,c=Math.cos(t),sn=Math.sin(t);
   b.put(u+c*.114,.181,v-sn*.114,.288,.037,.052,black,t);
   b.cylinder(u+c*.231,.142,v-sn*.231,.067,.067,.067,black);
  }
  b.block(u,v,.505,.542);
 }
}
function studioEquipment(b){
 // Characteristic twin cream-and-graphite machines from the faculty photo.
 for(const z of [-.429,2.16]){
  const x=14.27;
  b.wall(x,.54,z,1.174,.837,2.269,black);
  for(const s of [-1,1]){
   b.put(x,1.038,z+s*.923,1.17,.31,.427,'#d8cfad');
   b.put(x-.599,1.042,z+s*.921,.036,.194,.256,'#d39342');
  }
  b.put(x,.972,z,1.081,.067,1.422,'#535c64');
  b.put(x+.418,1.39,z,.081,.796,1.825,black,0,0,-.18);
  b.put(x+.357,1.444,z,.071,.52,1.563,'#4e5c60',0,0,-.18);
  b.put(x+.435,1.751,z,.084,.066,1.78,black,0,0,-.18);
  b.put(x-.596,.62,z,.048,.128,1.465,line);
  b.cylinder(x-.31,1.203,z+.898,.082,.055,.082,'#be6049');
 }
 b.put(12.47,.884,4.349,3.147,.08,1.07,white);
 for(const p of [-1.397,1.397])b.put(12.47+p,.483,4.35,.114,.813,.984,pale);
 b.block(12.47,4.349,3.147,1.07);
 for(const x of [11.68,13.19]){
  b.put(x,1.005,4.31,.72,.135,.673,black);
  b.put(x,1.764,4.31,.72,.093,.663,black);
  for(const dx of [-.326,.326])for(const dz of [-.304,.304])b.put(x+dx,1.384,4.31+dz,.046,.715,.041,line);
  b.put(x,1.194,4.309,.482,.037,.47,pale);
  b.cylinder(x,1.29,4.31,.196,.15,.196,'#aeac8c');
 }
}
export function makingWorkshop(b){
 shell(b);studioEquipment(b);
 for(const s of [-1,1])station(b,6.42,4.282*s,s);
 for(let x=3.5;x<16.1;x+=1.135)b.put(x,.117,0,.011,.004,9.9,'#908e86');
 for(let z=-4.45;z<4.65;z+=1.08)b.put(9.2,.117,z,13.68,.004,.011,'#908e86');
}
