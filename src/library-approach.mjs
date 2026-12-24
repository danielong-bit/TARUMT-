import {LIBRARY_PARKING,libraryBayCenters,libraryBayLines} from './library-parking.mjs';
import { campusProfile } from "./campus-height.mjs";
import { LIBRARY_FORECOURT, LIBRARY_LIFT } from "./library-entry-grade.mjs";

const ivory="#f5efdc", tyre="#202329", chrome="#b4bbbd", glass="#273a48";
const lots=libraryBayCenters;
const pavement=.007, asphalt=.041;

// Use the library's rotated axes. u is right looking uphill, v is downhill.
// Sample the existing hillside for every strip, wheel and palm footing.
export function libraryApproach(k,a,anchor){
 const {surface,box,block,piece,pole}=k;
 const [x,z]=anchor,datum=campusProfile(x,z)+LIBRARY_LIFT;
 const ground=(u,v)=>campusProfile(x+v,z-u)-datum;
 const start=LIBRARY_FORECOURT.far,end=49.4;
 k.set("outer");
 a.scene.userData.libraryPavingCuts.push({west:x+start,east:x+end,north:z-2.45,south:z+2.45});
 function strip(l,r,n,f,h,color,mat="matte"){
  const nu=Math.ceil((r-l)/.72), nv=Math.ceil((f-n)/.72);
  const pt=(i,j)=>{
   const u=l+(r-l)*i/nu,v=n+(f-n)*j/nv;
   return [u,ground(u,v)+h,v];
  };
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++)
   surface(mat,[pt(i,j+1),pt(i+1,j+1),pt(i+1,j),pt(i,j)],color);
 }
 // Alternate half-width bands without stacking decals on the walking surface.
 for(const s of [-1,1]){
  const band=(u,U,v,V,h,color,mat)=>strip(s<0?-U:u,s<0?-u:U,v,V,h,color,mat);
  let v=start;
  for(let j=0;j<11;j++){
   const at=start+1.1+j*2.24+(s>0?.47:0);
   band(0,2.13,v,at,pavement,j%2?"#d0cdc4":"#c5c5c0");
   band(0,2.13,at,at+.34,pavement,"#636c72");
   v=at+.34;
  }
  band(0,2.13,v,end,pavement,"#cecfc9");
  band(2.13,2.31,start,end,.024,ivory);
  band(2.31,3.23,25,end,.026,"#80924e","green");
  band(3.23,3.39,25,end,.055,ivory);
  band(LIBRARY_PARKING.inner,LIBRARY_PARKING.outer,LIBRARY_PARKING.near,LIBRARY_PARKING.far,asphalt,"#42464a","parking");
  for(const v of libraryBayLines)
   band(LIBRARY_PARKING.paintInner,LIBRARY_PARKING.paintOuter,v-.04,v+.04,asphalt+.022,"#f1b736","parkingPaint");
  band(3.48,3.57,25.375,48.175,asphalt+.023,"#e5af33","parkingPaint");
  for(const v of [26.8,33.6,40.3,47.8])palm(k,s*2.76,v,ground(s*2.76,v)+.026);
  // Leave the through lane between the lecture theatres free.
  for(const [i,v] of lots.entries()){
   if(i===3 || i===4 || (i===6 && s<0))continue;
   if(i===7 || (s===1 && i>=5)){
    for(const j of [-.59,.59])bike(k,ground,s*4.68,v+j,j<0?"#9e3532":"#32679b");
   }else car(k,ground,s*5.54,v,s,i);
  }
 }
 // A sloping access lane follows the lecture hall side of the parking court.
 strip(7.55,10.34,25,49.4,.092,"#555759");
 for(let j=0;j<30;j++){
  const v=25+j*.81;
  if(v>33.7 && v<38.2)continue;
  const u=10.41;
  pole(u,ground(u,v)+.092,v,u,ground(u,v+.81)+.092,v+.81,.144,j%2?ivory:tyre,"matte","box");
 }
 // Dress the existing DK Y and Z back walls without a duplicate building.
 for(const X of [-27.2,-8.5]){
  const v=X-x,u=10.76,base=Math.max(...[-4.8,4.8].map(d=>ground(u,v+d)));
  box(u-.075,base-.55,v,.15,1.39,9.56,"#988776");
  box(u-.08,base+.18,v,.16,.15,9.58,ivory);
  for(let i=-2;i<=2;i++){
   const at=v+i*1.86;
   k.face("brick",u-.028,base+1.59,at,1.84,2.66,-Math.PI/2,"#ffe5cd",[0,0,1,1.7]);
   box(u-.096,base+1.6,at-.88,.116,2.73,.13,ivory);
   box(u-.078,base+1.87,at,.074,1.06,1.41,glass);
   box(u-.142,base+1.87,at,.054,1.06,.051,chrome);
   box(u-.11,base+2.46,at,.22,.095,1.55,ivory);
  }
  box(u-.13,base+3,v,.42,.17,9.52,ivory);
  block(u-.084,v,.168,9.6,"lecture retaining wall");
 }
 const U=4.53,V=48.85,Y=ground(U,V);
 box(U,Y+.72,V,3.94,3.5,.28,ivory);
 k.face("brick",U,Y+.38,V+.157,4.02,.95,0,"#ffdfc9",[0,0,2.2,.59]);
 box(U,Y+2.52,V,4.36,.1,.54,ivory);
 for(const du of [-1.91,1.91])box(U+du,Y+.72,V,.24,3.5,.44,"#e5d4ac");
 block(U,V,4.06,.44,"library mural");
 // Keep the wall and wayfinding visible in both eras.
 k.sign("mural",U,Y+1.67,V-.166,3.64,1.26,Math.PI);
 k.sign("mural",U,Y+1.67,V+.166,3.64,1.26);
 k.set("then");
 for(const v of [26,31,39,44,48]){
  for(const s of [-1,1])for(let j=0;j<8;j++){
   const u=s*(2.3+j*.13),p=v+Math.sin(j*4)*.38;
   piece("leaf",u,ground(u,p)+.12,p,.4,.3,.36,"#647737",j,"green");
  }
 }
 k.set("outer");
}

function palm(k,u,v,y){
 const {pole,surface,lite,block}=k,h=6.8+.75*Math.cos(v);
 pole(u,y,v,u,y+h-.76,v,.25,"#988a72");
 pole(u,y+h-.76,v,u,y+h,v,.245,"#879951");
 for(let i=0;i<12;i++)pole(u,y+.26+i*.44,v,u,y+.29+i*.44,v,.263,"#665f4f");
 block(u,v,.28,.28,"royal palm");
 const n=lite?8:13;
 for(let i=0;i<n;i++){
  const angle=i*2.4+v,dx=Math.cos(angle),dz=Math.sin(angle);
  const frond=(t,w)=>[u+2.29*t*dx+w*dz,y+h+Math.sin(t*2.92)*1.02-t*(i%4*.56)-Math.abs(w)*.48,v+2.29*t*dz-w*dx];
  const steps=lite?7:13;
  for(let j=0;j<steps;j++){
   const t=j/steps,b=(j+1)/steps,r=.04+.29*Math.sin(t*3.07);
   surface("green",[frond(t,-.036),frond(t,.036),frond(b,.029),frond(b,-.029)],"#63783c");
   for(const s of [-1,1])surface("green",[frond(t,0),frond(t+.089,s*r),frond(b+.06,s*r*.86),frond(b,0)],["#597535","#73903c","#405f34"][(i+j)%3]);
  }
 }
}

function wheel(k,u,v,y,r,w){
 // Rotate the circular section so a vertex sits directly on the pavement.
 const angle=k.lite?0:-Math.PI/38;
 for(const [radius,depth,color] of [[r,w,tyre],[r*.61,w+.018,chrome],[r*.26,w+.024,"#515961"]])
  k.piece("disc",u,y+r,v,2*radius,depth,2*radius,color,Math.PI/2,"matte",angle,Math.PI/2);
}

function car(k,g,u,v,s,i){
 const {box,surface}=k;
 const paint=["#e8e3d6","#963b33","#36546a","#a9afb4","#777c81","#cad0d5","#244354"][i];
 const y=g(u,v)+asphalt, slope=(g(u,v+1)-g(u,v-1))/2, roll=(g(u+1,v)-g(u-1,v))/2;
 const point=(x,h,z)=>[u+x,y+h+roll*x+slope*z,v+z];
 const body=(x,h,z,w,b,d,c)=>box(...point(x,h,z),w,b,d,c,0,"matte",-Math.atan(slope),Math.atan(roll));
 body(0,.596,0,3.54,.512,1.57,paint);
 body(0,.656,0,3.69,.264,1.49,paint);
 body(0,.792,0,3.61,.092,1.53,paint);
 for(const side of [-1,1]){
  body(side*1.816,.42,0,.127,.165,1.58,paint);
  body(side*1.872,.48,0,.051,.055,1.39,chrome);
  body(side*1.851,.63,0,.058,.17,.72,tyre);
  body(side*1.894,.668,0,.029,.028,.62,chrome);
  body(side*1.884,.644,0,.033,.085,.117,chrome);
  body(.12,.576,side*.799,1.46,.037,.033,chrome);
  body(-.09, .697,side*.794,.017,.292,.024,"#45454a");
  for(const along of [-.62,.33])body(along,.806,side*.797,.173,.036,.033,chrome);
  body(s*.81,.96,side*.886,.174,.102,.22,paint);
 }
 const top=i%2?1.34:1.455;
 body(0,.294,0,3.79,.095,1.54,tyre);
 const corner=(a,b,t)=>point(s*(a*(t?.8:1.35)-.12),t?top:.856,b*(t?.65:.807));
 for(const a of [-1,1]){
  surface("matte",[corner(a,1,0),corner(a,-1,0),corner(a,-1,1),corner(a,1,1)],glass);
  surface("matte",[corner(1,a,0),corner(-1,a,0),corner(-1,a,1),corner(1,a,1)],glass);
  body(-.12*s,(top+.856)/2,a*.744,.076,top-.856,.18,tyre);
  for(const b of [-1,1]){
   const x=u+a*1.18,z=v+b*.809;
   wheel(k,x,z,g(x,z)+asphalt,.298,.19);
   body(a*1.848,.69,b*.55,.048,.155,.371,a===s?"#f6edcf":"#ab2423");
   k.pole(...corner(a,b,0),...corner(a,b,1),.056,paint,"matte","box");
  }
  body(a*1.9,.406,0,.026,.115,.47,tyre);
 }
 body(-.12*s,top+.024,0,1.67,.063,1.346,paint);
 k.block(u,v,3.82,1.83,"library parking");
}

function bike(k,g,u,v,c){
 const y=g(u,v)+asphalt;
 for(const s of [-1,1]){
  const x=u+s*.59;
  wheel(k,x,v,g(x,v)+asphalt,.272,.11);
  k.pole(x,g(x,v)+asphalt+.27,v,u+s*.32,y+(s>0?.98:.61),v,.066,chrome);
 }
 k.box(u,y+.52,v,1.02,.24,.29,c);
 k.box(u-.23,y+.71,v,.73,.14,.34,tyre);
 k.box(u+.34,y+.78,v,.23,.36,.32,c);
 k.box(u+.34,y+1,v,.08,.065,.64,tyre);
 k.block(u,v,1.77,.65,"library motorcycle");
}
