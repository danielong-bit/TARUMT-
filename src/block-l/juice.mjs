// The juice counter in TAR UMT's Block L dining directory. The sign and
// displays share the former sixth menu's rectangle in the cafeteria atlas.
export function juiceArt({panel,rect,ellipse,line,text,g}) {
 panel("juiceSign",1366,1084,675,186,(w,h)=>{
  rect(0,0,w,h,"#11161a");
  g.lineCap="round";
  g.lineJoin="round";
  g.shadowBlur=10;
  g.shadowColor="#fe58d4";
  ellipse(95,93,76,76,"#eb52b5");
  ellipse(95,93,69,69,"#ffe5fa");
  ellipse(95,93,63,63,"#d7398e");
  for (let i=0;i<8;i++) {
   const a=i*Math.PI/4;
   line(95,93,95+58*Math.cos(a),93+58*Math.sin(a),"#ffe9fa",5);
  }
  ellipse(95,93,14,14,"#fff2ff");
  // Draw the neon tube as one handwritten path so it also works offline.
  g.shadowColor="#12d053";
  g.strokeStyle="#27fb60";
  g.lineWidth=12;
  g.beginPath();
  g.moveTo(196,110);
  g.bezierCurveTo(199,191,231,158,248,22);
  g.bezierCurveTo(208,135,256,169,285,77);
  g.bezierCurveTo(257,161,293,159,327,77);
  g.bezierCurveTo(304,154,348,162,371,79);
  g.bezierCurveTo(349,161,379,154,402,91);
  g.bezierCurveTo(414,65,442,68,432,94);
  g.moveTo(402,91);
  g.bezierCurveTo(378,159,436,151,458,119);
  for(const x of [458,520,582]){
   g.bezierCurveTo(x+47,92,x+34,54,x+13,83);
   g.bezierCurveTo(x-22,139,x+25,164,x+62,119);
  }
  g.stroke();
  ellipse(378,47,9,11,"#27fb60");
 });
 panel("juiceFruit",1366,1278,484,188,(w,h)=>{
  rect(0,0,w,h,"#181c1d");
  for(const [i,[label,base,pulp]] of [
   ["MELON","#c42c46","#fa8891"],["ORANGE","#ee8423","#ffdb60"],
   ["KIWI","#388135","#a5dc48"],["LIME","#238563","#b2ea73"]
  ].entries()){
   const x=121*i+61;
   rect(x-56,5,112,139,base);
   ellipse(x,74,52,52,"#fffbd5");
   ellipse(x,74,47,47,pulp);
   for(let j=0;j<10;j++){
    const a=j*Math.PI/5, dx=Math.cos(a),dy=Math.sin(a);
    if(i%2)line(x,74,x+45*dx,74+45*dy,"#fff9cf",3);
    else ellipse(x+25*dx,74+25*dy,3,5,"#35382a");
   }
   text(label,x,164,19,"#ffffef",700,105);
  }
 });
 panel("juiceTill",1858,1278,183,188,(w,h)=>{
  rect(0,0,w,h,"#fff4e5");
  rect(0,0,w,47,"#bf2172");
  text("FRESH JUICE",w/2,25,21,"white",800,162);
  for(let i=0;i<3;i++){
   const x=12+i*55;
   line(x+21,85,x+32,56,"#223c2b",5);
   rect(x,82,48,71,["#ef6694","#f9a727","#7bcb46"][i]);
   rect(x-2,79,52,9,"#172825");
   rect(x+3,163,42,6,"#664250");
  }
 });
}

export function juiceKiosk(k,X,Z,width) {
 const ink=0x191b20, gold=0xf6bd1f, pink=0xd5216b;
 const box=(u,y,v,w,h,d,color=ink,style="metal")=>k.box(X+u,y,Z+v,w,h,d,color,style);
 const sign=(id,u,y,v,w,h,style="screen",color)=>k.artFace(id,X+u,y,Z+v,w,h,0,style,color);
 k.counts.stalls++;
 k.solid(X,Z-.493,width,1.85,0);
 k.set("salon");
 box(0,1.59,-1.325,width,3.18,.1,0x9cc9b8,"coat");
 box(.837,1.59,-1.258,.73,3.18,.032,0xc78d5b,"coat");
 if(!k.lite)for(let i=0;i<10;i++)box(.5+i*.074,1.59,-1.237,.014,3.18,.012,0xae744b);
 box(0,.014,-.5,width,.028,1.82,0xb78966,"coat");
 box(0,.43,-1.06,width-.06,.81,.35,0x4a3830,"coat");
 box(0,.864,-1.06,width,.06,.417,0xf6dabc);
 box(-.37,1.99,-1.17,1.553,.626,.186);
 // Suspended black truss with a light box, facing down the service aisle.
 for(const s of [-1,1]){
  box(1.017*s,2.982,.076,.02,.416,.02);
  box(0,2.61+s*.161,.076,width-.04,.036,.12);
  box(s*1.166,2.61,.076,.046,.332,.12);
 }
 for(let i=0;i<10;i++){
  const x=X-1.16+i*.232,dy=i%2?.15:-.15;
  k.bar([x,2.61+dy,Z+.1],[x+.232,2.61-dy,Z+.1],.019,ink);
 }
 box(-.098,2.61,.192,1.686,.477,.126);
 // A two-tier glass pastry case, a point of sale and a stack of yellow trays.
 box(-.506,.227,-.036,1.392,.398,.644);
 box(-.986,.649,-.036,.432,.448,.626,0xb6aa99,"coat");
 box(-.986,.897,-.036,.446,.058,.658);
 box(-.993,1.101,.078,.312,.355,.076);
 for(const y of [.44,.733,1.034])box(-.282,y,-.038,.94,.033,.616);
 for(const x of [-.743,-.282,.179])for(const z of [-.329,.256])
  box(x,.735,z,.022,.59,.022);
 k.piece("plane",X-.282,.736,Z+.252,.914,.57,1,0xe0fffe,"glass");
 k.piece("plane",X+.178,.736,Z-.038,.585,.57,1,0xe0fffe,"glass",Math.PI/2);
 k.contact(X-.36,Z-.04,1.68,.91,.032);

 k.set("present");
 sign("juiceSign",-.098,2.61,.26,1.658,.453);
 sign("juiceFruit",-.37,1.99,-1.069,1.53,.598);
 sign("juiceTill",-.993,1.101,.12,.29,.326);
 // Blenders sit on the preparation shelf, behind the till and pastry case.
 for(const [x,drink] of [[-.81,0xff8055],[-.42,0x97c650]]){
  box(x,.98,-1.057,.235,.172,.219,ink,"poly");
  box(x,.984,-.943,.123,.05,.012,0x5d676a,"poly");
  k.piece("cone",X+x,1.213,Z-1.057,.192,.294,.192,drink,"poly",0,Math.PI);
  k.piece("drum",X+x,1.376,Z-1.057,.213,.032,.213,ink,"poly");
  box(x+.129,1.224,-1.057,.019,.183,.036,ink,"poly");
  for(const y of [1.138,1.31])box(x+.099,y,-1.057,.082,.018,.036,ink,"poly");
 }
 for(let i=0;i<6;i++)k.piece("cone",X+.03,1+i*.041,Z-1.028,.137,.212,.137,i%2?0xffcedb:0xffeff3,"poly",0,Math.PI);
 box(.39,.533,-.071,.333,1.01,.514,0xd68a07,"poly");
 for(let i=0;i<12;i++)box(.39,.1+i*.084,-.071,.362,.03,.541,gold,"poly");
 for(const y of [.457,.75]){
  box(-.282,y+.247,.206,.894,.015,.026,0xffe1a5,"lamp");
  for(let i=0;i<(k.lite?4:8);i++){
   const x=X-.613+i%4*.22,z=Z+.1-.256*Math.floor(i/4);
   k.piece("cone",x,y+.056,z,.159,.109,.148,[0xf1b654,0xb86430,0xffdd91][i%3],"poly");
   if(!k.lite)k.piece("drum",x,y+.112,z,.068,.023,.061,i%2?0xa23828:0xffeda0,"poly");
  }
 }
 // Oversized two-tone cup and straw, tucked inside the right end of the slab.
 const cx=X+.879,cz=Z+.057;
 k.piece("cone",cx,.386,cz,.569,.716,.569,pink,"poly",0,Math.PI);
 k.piece("drum",cx,1.022,cz,.572,.563,.572,0xffeff5,"poly");
 k.piece("drum",cx,1.309,cz,.64,.072,.64,ink,"poly");
 k.piece("cone",cx,1.382,cz,.59,.094,.59,ink,"poly");
 k.piece("drum",cx-.068,1.571,cz,.065,.417,.065,ink,"poly",0,0,.313);
 for(const [z,d,color] of [[.278,.297,0xf5cee6],[.291,.272,pink],[.303,.241,0xffdfec],[.315,.224,pink]])
  k.piece("drum",cx,.75,cz+z,d,.019,d,color,"poly",0,Math.PI/2);
 for(let i=0;i<4;i++) k.piece("box",cx,.75,cz+.326,.008,.195,.005,0xffdfec,"poly",0,0,i*Math.PI/4);
 k.set("after");
 sign("juiceSign",-.098,2.61,.26,1.658,.453,"poster",0x6b6c69);
 k.set("salon");
}
