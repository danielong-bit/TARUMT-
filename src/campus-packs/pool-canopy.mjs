// Silver barrel over part of the lap pool. The cited photographs show its
// profile, not a survey. Everything is scaled to the shorter V6 deck. The
// old basins, side seating and ring remain. Use only existing instance batches.
export const POOL_CANOPY=Object.freeze({
  eave:3.58,rise:2.62,halfSpan:6.275,footX:6.072,base:.284,
  frames:Object.freeze([-8.5,-6.94,-5.38,-3.82,-2.26,-.70,.86]),overhang:.38,
  westX:-13.546,westFeet:Object.freeze([-8.31,-4.51,-.70])
});
export function drawPoolCanopy({hard,rod,expose,lite=false}){
 const {eave,rise,halfSpan:H,footX,base,frames,overhang}=POOL_CANOPY;
 const R=(H*H+rise*rise)/(2*rise),edge=Math.asin(H/R);
 const n=lite?12:20,step=2*edge/n;
 const z0=frames[0]-overhang,z1=frames.at(-1)+overhang,mid=(z0+z1)*.5,L=z1-z0;
 const steel='#a4b2b9',pale='#d6dee0',shadow='#657d8d',blue='#1e5389',dark='#123d68';
 const point=(z,i,drop=0)=>{
   const a=i*step-edge;
   return [R*Math.sin(a),eave+rise-R*(1-Math.cos(a))-drop,z];
 };
 // The ribbed sheet runs along the lanes. The lower truss resolves against
 // the sky at both open ends. Chord overlap closes the narrow panel seams.
 for(let j=0;j<n;j++){
   const [ax,ay]=point(mid,j),[bx,by]=point(mid,j+1);
   const tilt=Math.atan2(by-ay,bx-ax);
   hard((ax+bx)*.5,(ay+by)*.5,mid,Math.hypot(bx-ax,by-ay)+.021,.087,L+(j%2)*.003,j%2?'#bdc9ce':'#c4cfd3',tilt);
   if(!lite){
     for(const t of [.25,.5,.75])hard(ax+(bx-ax)*t,ay+(by-ay)*t+.041,mid,.031,.041,L-.008,steel,tilt);
   }
 }
 for(let j=0;j<=n;j++){
   const [x,y]=point(mid,j);
   hard(x,y-.084,mid,.077,.106,L+.012,j%2?steel:shadow,edge-j*step);
 }
 frames.forEach((z,k)=>{
   const end=k===0||k===frames.length-1;
   for(let i=0;i<n;i++){
     const a=point(z,i,.148),b=point(z,i+1,.148);
     const c=point(z,i,.553),d=point(z,i+1,.553);
     rod(c,d,end ? .093 : .076,end?pale:steel);
     if(end)rod(a,b,.079,pale);
     if(end||!lite)rod(i%2?c:a,i%2?b:d,.047,end?steel:shadow);
   }
   for(const side of [-1,1]){
     const x=side*footX,h=eave-.077;
     hard(x,(h+.07)*.5,z,.18,h-.07,.18,blue);
     hard(x,.212,z,base,.276,base,dark);
     hard(x,.395,z,.203,.09,.203,'#739eb8');
     hard(x,h-.09,z,.46,.166,.225,shadow);
     rod([x,h-.86,z],point(z,side<0?1:n-1,.55),.114,blue);
     // Match the exact square base, rather than a wall between posts.
     expose(x,z,base,base);
   }
 });
 for(const sign of [-1,1]){
   const x=sign*H;
   hard(x,eave-.075,mid,.135,.189,L+.081,pale);
   hard(x,eave-.213,mid,.097,.103,L+.013,shadow);
   hard(sign*footX,eave-.499,mid,.177,.134,L-.444,dark);
 }
 // The adjacent, lower flat white strip ends before the smaller basin.
 // Three feet line the west edge; its east beam meets the main blue posts.
 const {westX,westFeet}=POOL_CANOPY;
 const a=westX-.215,b=-footX-.044,c=-8.64,d=.074,w=b-a,depth=d-c;
 hard((a+b)*.5,2.755,(c+d)*.5,w,.108,depth,'#e3e6de');
 for(const x of [a+.05,b-.05])hard(x,2.653,(c+d)*.5,.105,.153,depth+.014,shadow);
 for(const z of westFeet){
   hard(westX,1.359,z,.153,2.574,.153,blue);
   hard(westX,.198,z,base,.248,base,dark);
   hard((a+b)*.5,2.556,z,w-.061,.152,.118,steel);
   expose(westX,z,base,base);
 }
 for(let j=0;j<=8;j++)hard((a+b)*.5,2.824,c+.044+j*(depth-.088)/8,w+.008,.038,.082,j%2?pale:'#afc0c1');
 // Reuse the former bench feet (same six barriers), but no pitched kiosk
 // roof: a low, open green frame reads separately from the tall main arch.
 const sx=11.61;
 for(const side of [-1,1]){
   const x=sx+side*1.417;
   hard(x,2.646,0,.139,.144,10.069,'#35675d');
   for(const z of [-4.80,0,4.80]){
     hard(x,1.331,z,.119,2.527,.116,'#36685d');
     hard(x,.23,z,.22,.338,.22,'#617985');
     rod([x,2.25,z],[x-side*.642,2.58,z],.081,'#628a78');
     expose(x,z,.22,.22);
   }
 }
 for(const z of [-4.8,0,4.8])hard(sx,2.538,z,3.39,.116,.104,'#467565');
}
