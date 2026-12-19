// FM Café's terrace faces the driveway. Fit the serving recess to the
// existing solid return, leaving the passage between the tables open.
export function fmFront(k, mid) {
 const {box,block,label,part,inLayer}=k;
 const cream=0xe6dfce,olive=0x777d51,coffee=0x493227,wood=0xc29669,iron=0x272727;
 const floor=.107;
 // Four pale, framed glass panels on each side of the serving hatch.
 for(const s of [-1,1]){
  for(let j=0;j<4;j++){
   const u=mid+s*(1.95+j*.54);
   box(u,1.48,18.45,.48,2.52,.11,0x678285,0,'glass');
   box(u+s*.27,1.48,18.48,.06,2.52,.18,cream);
   if(j%2===1)label('fm',u,1.48,18.532,.215,.215);
  }
  box(mid+s*1.68,1.48,18.48,.06,2.52,.18,cream);
  for(const y of [.1635,2.7965])box(mid+s*2.76,y,18.48,2.22,.113,.18,cream);
  block(mid+s*2.76,18.46,2.22,.24,'FM Café glazed screen');
 }
 box(mid,1.48,18.39,3.30,2.746,.10,coffee);
 box(mid,.577,18.68,3.30,.94,.48,0x78523d);
 for(let j=-13;j<=13;j++)box(mid+j*.12,.577,18.94,.09,.94,.04,wood);
 box(mid,1.082,18.75,3.3,.07,.62,cream);
 block(mid,18.70,3.30,.72,'FM Café counter');
 box(mid,2.012,18.478,2.95,.65,.076,iron);
 label('cafeBoard',mid,2.012,18.54,2.89,.60);
 box(mid,2.67,18.65,3.30,.06,.42,iron);
 inLayer('now',()=>box(mid,2.626,18.74,2.91,.028,.055,0xffce87,0,'lamp'));
 // Coffee machine, cup stacks and till on the existing instanced batches.
 box(mid-.97,1.33,18.73,.78,.426,.38,0xb6b4aa);
 box(mid-.97,1.41,18.94,.68,.11,.04,iron);
 for(const d of [-1,1])box(mid-.97+d*.18,1.26,18.94,.05,.19,.04,coffee);
 box(mid+.85,1.174,18.81,.22,.114,.14,iron);
 box(mid+.85,1.36,18.81,.44,.258,.046,iron);
 inLayer('now',()=>{
  for(let i=-1;i<=1;i++){
   const h=.18+.045*(i+1);
   part('taper',mid+i*.155,1.117+h/2,18.79,.12,h,.12,cream);
  }
 });
 // Folded olive valance with a cream welt below the leading edge.
 box(mid,3.114,24.62,8.32,.331,.08,olive);
 box(mid,2.9255,24.62,8.32,.046,.09,cream);
 for(let i=-4;i<=4;i++)box(mid+i*.91,3.114,24.67,.016,.331,.02,0x979867);
 // Roll-down sun screen over the outer dining tables.
 box(mid+2.52,2.55,23.14,2.91,1.25,.046,olive);
 box(mid+2.52,1.91,23.14,2.94,.03,.077,iron);
 for(let j=-2;j<=2;j++)box(mid+2.52+j*.52,2.55,23.17,.024,1.24,.018,0x828960);
 // Round blade, with its lower rim above 2.4 m relative to the tile.
 const u=mid-1.95,v=24.22;
 part('coin',u,2.84,v,.64,.116,.64,iron,0,'metal',Math.PI/2);
 for(const s of [-1,1]){
  label('fm',u,2.84,v+s*.082,.63,.63,s<0?Math.PI:0);
  box(u+s*.07,3.215,v,.02,.129,.02,iron);
 }
 // Keep the sandwich board beside the opening, outside the walking line.
 const x=mid-2.16,z=23.99;
 block(x,z,.65,.48,'FM Café menu stand');
 box(x,.817,z+.18,.634,.92,.06,wood);
 label('menu',x,.817,z+.234,.575,.86);
 for(const s of [-1,1]){
  box(x+s*.285,.232,z+.18,.048,.25,.06,wood);
  k.beam([x+s*.285,floor,z-.21],[x+s*.285,1.22,z+.14],.042,wood,'box');
 }
}
