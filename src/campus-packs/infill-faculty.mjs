/**
 * SA geometry reads the 2024 TAR UMT Business Review p.55 entrance and the
 * university's location notices for a Level 6 lounge. Elevation spacing and
 * the playable through-passage are authored, not a surveyed floor plan.
 */
const pale='#e7e1da',chalk='#eeece7',pearl='#f7f1e9',zinc='#859399',steel='#566569',navy='#284354',windowTone='#4e6a72',red='#a3483f';
export function faculty(b,lite,raised=false){
 const e=13.35,d=5.35,span=4.46;
 b.slab(0,0,e*2+.56,d*2+.49,'#c4bcb0',.086);
 // Two physically closed wings, real opening in the middle.
 for(const s of [-1,1]){
  const w=e-span/2;
  b.wall(s*(span*.5+w*.5),2.04,0,w,4.08,d*2,pale);
  b.put(s*(span/2-.03),.296,0,.14,.425,d*2,steel);
  b.put(s*(span/2-.065),1.49,-1.66,.079,2.47,2.34,navy);
  b.pane(s*(span/2-.125),1.49,-1.66,.069,2.17,2.069,windowTone);
  for(const z of [-.541,-2.788])b.put(s*(span/2-.191),1.43,z,.037,2.14,.055,zinc);
  for(const z of [-3.652,0,3.652]){
   b.pane(s*(e+.065),1.776,z,.131,2.61,2.662,windowTone);
   b.put(s*(e+.124),.401,z,.16,.15,2.718,pearl);
  }
  for(const t of [-1,1])for(const i of [0,1,2]){
   const x=s*(4.15+i*3.632);
   b.pane(x,1.728,t*(d+.036),3.059,2.573,.108,windowTone);
   b.put(x,.404,t*(d+.157),3.124,.133,.319,pearl);
   for(const dx of [-.753,.753])b.put(x+dx,1.728,t*(d+.118),.046,2.578,.072,zinc);
   b.put(x,2.381,t*(d+.112),3.085,.057,.064,zinc);
  }
 }
 // Tall front sign sits to the left of the broad porte-cochère.
 b.put(0,4.121,0,26.89,.441,10.937,pale);
 b.put(-8.275,3.912,5.498,9.881,1.224,.204,pale);
 b.word('FAKULTI PERAKAUNAN, KEWANGAN DAN PERNIAGAAN|FACULTY OF ACCOUNTANCY, FINANCE AND BUSINESS',-8.275,3.914,5.609,9.512,.918,pale,navy,0,'faculty');
 b.put(0,3.651,d+.171,6.627,.877,.271,red);
 b.word('FAFB     /     SA',0,3.671,d+.324,4.716,.586,red,chalk);
 b.put(0,3.998,0,span-.072,.184,10.69,pale);
 for(const z of [-3.876,-1.31,1.31,3.876]){
  b.put(0,3.87,z,.875,.044,.88,'#c5c1b9');b.put(0,3.836,z,.821,.052,.816,'#fff9dc');
 }
 // Only the compatibility build uses a fixed low porch.
 if(!raised)b.slab(.19,7.089,9.32,3.42,'#d6c9b9',.108);
 for(const [z,width,depth,y] of [[8.794,10.095,7.39,4.906],[8.808,10.022,7.313,4.744]]){
  b.put(.375,y,z,width,.248,depth,y>4.8?zinc:chalk);
 }
 // Upstand lips and closely spaced downlights under the metal canopy.
 b.put(.375,4.957,12.512,10.169,.51,.256,'#a7aba8');
 b.put(.375,4.66,12.558,10.169,.083,.268,navy);
 for(const s of [-1,1]){
  b.put(.375+s*4.994,4.958,8.798,.213,.49,7.415,'#b9b9b0');
  for(const z of [5.823,9.13]){
   const x=.375+s*4.48;
   b.wall(x,2.399,z,.449,4.706,.55,pearl);
   b.put(x,.244,z,.479,.333,.592,'#aca293');
  }
 }
 if(!lite)for(let i=0;i<59;i++)b.put(-4.51+i*.168,4.955,12.645,.028,.405,.019,'#7f898c');
 for(let i=0;i<5;i++)for(let k=0;k<3;k++){
  const x=-3.46+i*1.93,z=6.118+k*2.656;
  b.cylinder(x,4.593,z,.241,.068,.241,zinc);b.cylinder(x,4.55,z,.187,.023,.187,'#fff4ce');
 }
 // Waist-high handrails follow the slant seen on the left of the entrance;
 // continuous physical rail blocks, opening at both ends.
 if(!raised){
 const start=-11.57,end=-4.674;
 for(const z of [6.124,7.996]){
  b.block((start+end)/2,z,end-start,.102);
  for(let j=0;j<=6;j++){
   const k=j/6,x=start+(end-start)*k;
   b.put(x,.572+k*.071,z,.055,1.071+k*.142,.052,zinc);
  }
  for(const y of [.427,.75,1.097])b.beam([start,y,z],[end,y+.151,z],.047,zinc);
  b.put((start+end)*.5,.121,z,end-start,.158,.142,'#d0c3af',0,0,.0181);
 }
 b.slab(-8.124,7.061,7.036,1.84,'#cdc6bd',.103);
 }
 // Upper levels: groups of paired slots and vertical lintels, not a generic
 // two-storey timber block. Closed upper levels have no gameplay transition.
 const floors=6,level=3.053,base=4.259,top=base+level*floors;
 b.put(0,base+level*floors*.5,0,e*2-.071,level*floors,d*2-.059,pale);
 for(let i=0;i<floors;i++){
  const y=base+i*level+1.55;
  for(const side of [-1,1]){
   for(const c of [-11.271,-7.681,-4.085,0,4.103,7.681,11.271]){
    const t=Math.abs(c)<.1;
    const col=t?'#44656c':i%2?'#5a777d':windowTone;
    b.pane(c,y,side*(d+.016),t?3.154:1.718,1.994,.159,col);
    b.put(c,y-1.084,side*(d+.088),t?3.475:1.87,.131,.235,chalk);
    if(!lite)for(const dx of [-.63,.63])b.put(c+dx,y,side*(d+.114),.051,1.969,.1,pearl);
   }
   for(const k of [-3.344,0,3.344]){
    b.pane(side*(e+.07),y,k,.161,1.966,1.307,coloured(i,k));
    b.put(side*(e+.129),y-1.069,k,.236,.11,1.502,chalk);
   }
  }
 }
 for(const s of [-1,1]){
  b.put(s*2.242,(top+4.11)*.5,d+.152,.324,top-3.75,.376,pearl);
  b.put(s*12.833,(top+4.23)*.5,d+.054,.395,top-4.18,.294,pearl);
  b.put(0,top+.14,s*d,27.086,.643,.268,chalk);
 }
 b.put(0,top-.028,0,27.2,.409,11.01,'#a5a7a6');
 b.put(.45,top+.945,-.537,5.41,1.73,3.74,'#b4b4b0');
 for(let j=0;j<3;j++)b.put(-.671+j*1.12,top+1.26,1.459,.941,.677,.282,zinc);
}
const coloured=(i,k)=>k===0&&i%2?'#586363':'#3a565f';
