// Original furniture, based on the dated SE108 and SE108A views. A critique
// table is not a computer lab: black divider panels, a model and loose sheets
// sit on the pale timber banks. Distinct caster chairs face one another.
const black='#242933',iron='#42464b',mesh='#474e55',aluminium='#b9c1c3';
const oak='#c99d74',cream='#e7e2d9',tray='#a27455',sides=[-1,1];

function swivel(t,x,z,f,lite){
 // Direction 0 is tucked in at the perimeter; +/-1 face the shared divider.
 const at=f===0?(u,h,v)=>[x+v,h,z-u]:(u,h,v)=>[x+f*u,h,z+v];
 const band=(a,h,w,b,y,v,c)=>t.quad(at(a,h,-w),at(a,h,w),at(b,y,v),at(b,y,-v),c);
 band(.238,.421,.19,.197,.458,.217,black);
 band(.197,.458,.217,-.179,.46,.224,iron);
 band(-.179,.46,.224,-.2,.532,.216,black);
 band(-.2,.532,.216,-.238,.855,.222,mesh);
 band(-.238,.855,.222,-.266,.901,.181,black);
 t.xy(x,.255,z,.057,.36,black);
 t.yz(x,.255,z,.063,.36,black);
 for(const s of sides){
  const v=s*.218;
  t.quad(at(-.201,.533,v),at(-.175,.537,v),at(-.209,.86,v),at(-.239,.86,v),black);
  t.quad(at(-.106,.453,v),at(-.069,.457,v),at(.006,.677,v),at(-.039,.677,v),black);
  if(f===0)t.top(x+v,.679,z,.047,.287,black);
  else t.top(x,.679,z+v,.287,.047,black);
 }
 for(let i=0;i<(lite?4:5);i++){
  const a=i*2*Math.PI/(lite?4:5),u=Math.cos(a)*.263,v=Math.sin(a)*.263;
  t.quad(at(0,.09,0),at(u,.033,v),at(u,.066,v),at(0,.131,0),black);
  if(!lite){
   const [px,,pz]=at(u,0,v);
   t.yz(px,.038,pz,.067,.069,black);
   t.xy(px,.037,pz,.047,.069,black);
   const a1=-.072*v,b1=.072*u;
   t.quad(at(a1,.125,b1),at(u+a1,.065,v+b1),at(u-a1,.065,v-b1),at(-a1,.125,-b1),iron);
  }
 }
}

function drawingIsland({trim:t,late},block,side,lite){
 const x=side*7.016,z=-1.048;
 block(x,z,3.092,3.756);
 t.top(x,.004,z,2.912,3.683,'#a6a39c');
 t.box(x,.758,z,1.531,.058,3.714,oak);
 for(const s of sides){
  for(const v of [-1.732,0,1.732])t.post(x+.664*s,z+v,0,.733,.044,iron);
  t.yz(x+.747*s,.691,z,3.614,.084,iron);
 }
 for(let j=-1;j<=1;j++){
  const v=z+1.221*j;
  // Thin vertical acoustic screen shared by the opposing workstations.
  t.yz(x,.965,v,1.196,.356,black);
  t.top(x,1.144,v,.033,1.196,iron);
  for(const s of sides)swivel(t,x+1.22*s,v,-s,lite);
  for(const s of sides)t.top(x+s*.171,.789,v-.467,.052,.048,'#715d52');
  if(j<1)t.top(x,.788,v+.611,1.52,.01,'#9d7655');
 }
 if(side<0){
  // A simple model; plinth, offset pavilions and a pale roof with fins.
  t.box(x+.403,.816,z+.871,.644,.056,.911,'#914337');
  t.box(x+.476,.94,z+.965,.329,.192,.477,cream);
  t.box(x+.287,.903,z+.749,.156,.118,.326,'#9e947c');
  t.box(x+.431,1.049,z+.953,.479,.026,.54,'#ede5ce');
  for(let j=-2;j<=2;j++)t.xy(x+.675,.938,z+.938+j*.104,.089,.204,cream);
 }else{
  t.top(x-.361,.789,z-.435,.564,1.119,'#a6ab96');
  for(let i=0;i<4;i++)t.top(x-.379,.791,z-.824+i*.239,.404,.196,[tray,cream,'#7d8e97','#c3b8a3'][i]);
 }
 const u=x-side*.401,v=z+side*1.225;
 t.top(u,.788,v,.34,.482,'#eae7dc');
 t.top(u,.791,v-.106,.191,.016,'#725e53');
 late.quad([u-.162,.792,v+.175],[u+.162,.792,v+.175],
   [u+.159,.876,v+.212],[u-.161,.873,v+.243],'#beaf91');
}

function perimeterBench({trim:t},s,block,lite){
 const x=s*6.94,z=-4.697;
 // Pale work surface sits against the shaded windows; the aisle in front
 // remains clear. The printed board beyond it shares the gallery atlas.
 block(x,z,6.504,.73);
 t.box(x,.752,z,6.503,.061,.723,oak);
 for(const u of [-3.139,0,3.139])for(const v of [-.27,.27])t.post(x+u,z+v,0,.733,.053,iron);
 t.xy(x,.622,z-.34,6.345,.208,'#8b725d');
 const frame=x+s*1.719;
 t.xy(frame,1.376,z-.141,1.758,1.187,'#dcd7c7');
 t.top(frame,.806,z-.135,1.886,.102,tray);
 for(const v of [-.618,.618])t.yz(frame+v,1.351,z-.24,.139,1.067,tray);
 for(const u of [-2.576,-1.061,.486]){
  t.xy(x+s*u,1.023,z-.257,1.365,.476,black);
  t.top(x+s*u,1.263,z-.257,1.365,.038,iron);
  const p=x+s*u;
  swivel(t,p,-4.257,0,lite);
  block(p,-4.257,.614,.571);
 }
 const px=x-s*1.813;
 t.box(px,.816,z+.071,1.198,.062,.464,cream);
 for(let j=-2;j<=2;j++){
  const h=.115+.067*((j+5)%3);
  t.box(px+j*.202,.847+h/2,z+.044,.169,h,.262,j%2?tray:cream);
  if(!lite)t.top(px+j*.202,.85+h,z+.044,.192,.293,'#fcf3de');
 }
}

function sampleRoom({trim:t,display:swatches},block){
 // The paired racks and colour chips are modeled separately from the wall.
 const z=2.658;
 block(0,z,4.47,.767);
 t.box(0,.439,z,4.421,.878,.665,oak);
 t.xy(0,1.688,2.969,4.435,1.641,'#29272b');
 for(const x of [-2.174,-1.554,1.554,2.174])t.yz(x,1.676,2.713,.566,1.617,tray);
 t.box(0,2.509,2.696,4.452,.061,.602,oak);
 swatches.xy(0,1.625,2.509,3.068,1.341,'#ffffff',1);
 for(const h of [.417,.625,.841])t.xy(0,h,2.319,4.33,.014,'#796049');
 for(const x of [-1.429,-.733,0,.733,1.429])t.xy(x,.215,2.316,.013,.411,'#8b674a');
 for(const s of sides)for(let i=0;i<3;i++){
  const x=s*1.854,y=.983+i*.441;
  t.top(x,y-.052,2.676,.61,.57,oak);
  t.box(x,y+.087,2.792,.436,.279,.306,[cream,'#b6a594','#96775f'][i]);
 }
 block(0,-2.492,2.804,1.894);
 for(const z of [-2.982,-1.992])for(const x of [-.928,0,.928]){
  t.top(x,.005,z,.609,.752,'#a8a49e');
  t.top(x,.438,z,.467,.45,black);
  t.xy(x,.591,z+.212,.454,.303,black);
  t.quad([x-.227,.738,z+.212],[x+.227,.738,z+.212],
    [x+.153,.828,z+.278],[x-.153,.828,z+.278],iron);
  for(const s of sides){
   const leg=x+.207*s;
   t.xy(leg,.247,z+.16,.034,.414,black);
   t.xy(leg,.226,z-.174,.031,.393,black);
   t.yz(leg,.247,z+.16,.034,.414,iron);
   t.yz(leg,.226,z-.174,.031,.393,iron);
   t.yz(leg,.047,z,.487,.084,black);
  }
  t.yz(x+.22,.545,z-.037,.073,.247,black);
  t.top(x+.094,.667,z-.168,.344,.25,iron);
 }
 // A slim glazed light beside each leaf is visible in the faculty photo.
 for(const s of sides){
  const leaf=2.538*s;
  t.yz(leaf,1.152,1.735,1.012,2.304,'#ede9de');
  t.yz(leaf-.008*s,1.138,1.541,.136,2.021,'#283940');
  t.yz(leaf-.012*s,1.138,1.541,.094,1.968,'#7893a8');
  t.box(leaf-.035*s,1.016,1.322,.049,.051,.116,'#818890');
 }
 t.xy(0,1.669,-5.107,3.876,1.465,aluminium);
 t.xy(0,1.669,-5.091,3.81,1.402,'#e5e5df');
 t.top(0,.978,-5.064,3.791,.119,aluminium);
 t.top(0,.991,-5.044,.168,.024,'#6f4134');
 for(const h of [1.47,1.89])t.xy(-1.02,h,-5.082,1.111,.012,'#62808a');
 for(const v of [-1.57,-.99,-.466])t.xy(v,1.68,-5.083,.013,.424,'#6d8588');
 for(const u of [.24,.51,.78,1.05,1.32]){
  const h=.23+.18*u;
  t.xy(u,1.325+h/2,-5.082,.121,h,'#8ba2a8');
 }

}

function screenWall({trim:t,lit},side){
 const x=11.158*side;
 t.yz(x,1.773,-.925,3.814,2.343,'#dedfdc');
 t.yz(x-side*.026,1.784,-.905,3.323,2.292,'#f2f0eb');
 t.yz(x-side*.04,.643,-.905,3.374,.043,black);
 t.yz(x-side*.04,2.969,-.905,3.443,.097,aluminium);
 for(const dz of [-2.382,.572])t.xy(x+.011*side,2.957,dz,.119,.083,iron);
 // A freestanding architectural joinery sample and arched grille study.
 const p=x-side*.145,z=1.931;
 t.box(p,.055,z,.149,.11,1.014,tray);
 t.yz(p+.02*side,1.015,1.14,.459,1.19,oak);
 for(const v of [.901,1.382])t.box(p,.941,v,.084,1.88,.071,cream);
 t.top(p,1.621,1.141,.087,.54,tray);
 for(const s of sides)t.yz(p,.739,z+s*.424,.045,1.47,cream);
 t.yz(p,1.442,z,.876,.044,cream);
 for(let i=-2;i<=2;i++)t.yz(p,.723,z+i*.143,.017,1.418,cream);
 for(let j=0;j<8;j++){
  const a=j*Math.PI/8,b=(j+1)*Math.PI/8;
  const pt=(a,r)=>[p,1.441+Math.sin(a)*r,z+Math.cos(a)*r];
  t.quad(pt(a,.403),pt(a,.446),pt(b,.446),pt(b,.403),cream);
  if(j>0)t.quad(pt(a-.038,.058),pt(a-.036,.415),pt(a+.036,.415),pt(a+.038,.058),cream);
 }
 if(side===1)lit.yz(x-side*.065,1.785,-.905,3.247,1.777,'#a2b3b8');
}

function overhead({trim:t,lit,late},high,lite){
 for(const x of [-9.552,-4.361,0,4.361,9.552]){
  for(const z of [-3.124,1.227]){
   for(const v of [-.98,.98])t.xy(x,high-.041,z+v,.027,.084,iron);
   t.top(x,high-.082,z,.091,2.583,'#86898a');
   lit.top(x,high-.088,z,.067,2.541,'#f3f7ff');
  }
  for(const u of [-.568,.568])t.yz(x+u,high-.037,4.11,.03,.078,iron);
  t.top(x,high-.074,4.11,1.539,.127,'#b7bab6');
  lit.top(x,high-.08,4.11,1.504,.092,'#f5f0d9');
 }
 for(const x of [-6.94,6.94]){
  t.box(x,high-.335,-4.899,2.011,.361,.472,'#d4d5d3',true);
  t.xy(x,high-.374,-4.654,1.887,.156,iron);
  for(const k of [-1,0,1])t.xy(x,high-.362+k*.039,-4.647,1.884,.014,aluminium);
 }
 // Aftermath has no power; an old paper and leaking head-joint tell the story.
 for(let i=-3;i<=3;i++){
  const u=-8.252+.11*i,h=.338+.28*Math.cos(i*.706)+.047*i;
  late.xy(u,high-h/2,-5.139,.044+.006*i,h,'#828575');
 }
 if(!lite)late.quad([-4.69,.004,1.52],[-4.384,.004,1.534],
   [-4.403,.008,1.945],[-4.724,.006,1.931],'#b4aa97');
}

export function fitStudios(m,block,high,lite){
 for(const s of sides){
  drawingIsland(m,block,s,lite);
  screenWall(m,s);
  perimeterBench(m,s,block,lite);
 }
 sampleRoom(m,block);overhead(m,high,lite);
}
