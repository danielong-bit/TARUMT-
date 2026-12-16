// Southwest of Block G, TAR UMT KL. See WEST-GRADE.md for photo provenance.
// V6 plan coordinates; all vertical dimensions below are compressed design
// values, not surveyed elevations. Pin every batch/support to the SAME pad.
import {workshop} from './teaching-courts/bay-kit.mjs';
import {gardenCourt} from './west-garden.mjs';
import {campusProfile} from './campus-height.mjs';

export const WEST_GRADE_ANCHOR=Object.freeze([-184.62,-6.46]);
export const WEST_CUT=Object.freeze({
  id:'west-g-cut',x:-186.5,z:17.25,w:13,d:13.5,depth:1.31,
  gradeAnchor:WEST_GRADE_ANCHOR
});
export const WEST_WALK=Object.freeze([
  [-184.62,9.48],[-184.62,13.4],[-184.62,18.7],[-184.62,21.64],
  [-181.28,21.64],[-181.28,9.48],[-184.62,9.48]
]);
export const WEST_DESTINATION=Object.freeze({
  id:'west-g-garden',x:-184.62,z:18.7,yaw:0,pitch:-.055,
  label:'Red Bricks · garden stairs'
});

const X=-184.62, RX=-181.28, TOP=10.5, BASE=16.30, W=2.7, RW=2.14;
const SOUTH_HALF=1.105, SILL_RISE=.078, SILL_SPAN=.573;
const LOW=-1.22, STEP=-LOW/16, RUN=.31, MID=TOP+RUN*7, END_MID=BASE-RUN*7;
const RAMP_END=20.35, N=-193, E=-180, S=24;
const white='#e8e4d5', cream='#dcd7c4', wall='#dbd1b9', dark='#495650';
const rail='#eeeae0', grey='#b2b1a9';
const sloped=(z)=>LOW*(z-TOP)/(RAMP_END-TOP);

// Centered, axis-aligned support contract shared with vertical-motion.mjs.
// Adjacent floor tiles have identical boundaries. Never emit a false walkable
// surface below the stairs or below the long sloped return.
export function hasWestGardenThreshold(grade=campusProfile){
  const sill=grade(...WEST_GRADE_ANCHOR)+LOW+SILL_RISE;
  return [-1,0,1].every(u=>{
    const dz=sill-grade(X+u*SOUTH_HALF,S+.001);
    return Number.isFinite(dz)&&dz>-.06&&dz<.191;
  });
}

export function westSurfaces({southOpen=hasWestGardenThreshold()}={}){
  const out=[];
  const add=(id,left,right,front,back,y,priority=12,slopeZ=0,kind='stone')=>{
    out.push({id:'west-g-'+id,x:(left+right)/2,z:(front+back)/2,w:right-left,d:back-front,
      y,yaw:0,slopeZ,priority,kind,stair:kind==='stairs',gradeAnchor:WEST_GRADE_ANCHOR});
  };
  add('head',X-W/2,E-.15,8.62,TOP,0,13);
  add('garden',N,RX-RW/2,BASE,S,LOW,9,0,'gravel');
  add('pavilion-bay',N,X-W/2,TOP,BASE,LOW,9,0,'gravel');
  add('ramp-foot',RX-RW/2,E,RAMP_END,S,LOW,9);
  add('ramp',RX-RW/2,RX+RW/2,TOP,RAMP_END,LOW*.5,13,LOW/(RAMP_END-TOP));
  for(const [flight,origin,y0]of [['upper',TOP,0],['lower',END_MID,LOW*.5]]){
    for(let j=0;j<7;j++){
      const from=origin+j*RUN;
      add(flight+'-'+(j+1),X-W/2,X+W/2,from,from+RUN,y0-(j+1)*STEP,14,0,'stairs');
    }
  }
  add('mid',X-W/2,X+W/2,MID,END_MID,LOW*.5,13);
  if(southOpen)add('sill',X-SOUTH_HALF,X+SOUTH_HALF,S-SILL_SPAN,S,LOW+SILL_RISE,16);
  add('pavilion',-191.54,-187.4,13.90,18.04,LOW+.187,15,0,'tile');
  return out;
}

// Pale square-tube rails with slim vertical pickets and a shallow shoe.
// One collider per line: no snagging on the individual balusters.
function railing(k,A,B,{height=.933,posts=true,atGrade=true,ink=rail,spacing=.184}={}){
  const [x,y,z]=A,[xx,yy,zz]=B;
  const len=Math.hypot(xx-x,zz-z),axis=Math.atan2(xx-x,zz-z);
  const pt=(u,h)=>[x+u*(xx-x),y+u*(yy-y)+h,z+u*(zz-z)];
  k.beam(pt(0,height),pt(1,height),.056,ink,'metal','scene',.066);
  k.beam(pt(0,.097),pt(1,.097),.032,ink,'metal');
  const steps=Math.max(1,Math.ceil(len/spacing));
  for(let i=0;i<=steps;i++){
    const post=posts&&(i===0||i===steps||i%9===0);
    k.beam(pt(i/steps,post?0:.087),pt(i/steps,height),post?.047:.019,ink,'metal');
  }
  if(atGrade)k.block((x+xx)/2,(z+zz)/2,.075,len+.039,axis);
}

function enclosure(k,eastOpen,southOpen){
  // North skirt stops under the deck, where the steps and ramp begin.
  // Long footings give the game's ground mesh a clean edge across resolutions.
  // Outside turf falls away to the southwest; continue the footing below
  // the lowest exterior mesh point, not only as far as the garden floor.
  const wallRun=(x0,z0,x1,z1,h=.06,hh=h)=>{
    const x=(x0+x1)/2,z=(z0+z1)/2,dx=x1-x0,dz=z1-z0,len=Math.hypot(dx,dz);
    const bottom=-2.519, rise=hh-h, mid=(h+hh)*.5, height=mid-bottom;
    const along=[dx,rise,dz],across=[.189*dz/len,0,-.189*dx/len];
    // Width and height define the exact upper crest. The bottom remains
    // buried on both sides even on the steeper western segment.
    k.oriented(x,mid-height/2,z,across,[0,height,0],along,wall,'cement');
    k.beam([x0,h+.036,z0],[x1,hh+.036,z1],.075,grey,'stone','scene',.241);
    railing(k,[x0,h+.07,z0],[x1,hh+.07,z1],{height:.843,spacing:.244});
  };
  const west=N+.039,east=E-.039,north=TOP+.039,south=S-.039;
  const sw=LOW+.131,se=-.673;
  wallRun(west,north,west,13.46);
  wallRun(west,13.46,west,18.826,.06,sw);
  wallRun(west,18.826,west,south,sw);
  if(southOpen){
    wallRun(west,south,X-SOUTH_HALF,south,sw);
    wallRun(X+SOUTH_HALF,south,east,south,sw+.201,se);
    // A single 78 mm (game scale) stone threshold hides the terrain seam.
    // Sized to cover the lite and full terrain edges, without an invisible
    // ledge beyond the cut. Active floor id: west-g-sill.
    const width=SOUTH_HALF*2,front=S-SILL_SPAN;
    k.box(X,LOW+SILL_RISE-.157,S-SILL_SPAN/2,width,.314,SILL_SPAN,'#d2c8af','stone');
    for(const z of [front+.05,S-.05])k.plane('U',X,LOW+SILL_RISE+.003,z,width-.119,.023,'#817665');
    for(const side of [-1,1]){
      const x=X+side*SOUTH_HALF;
      k.box(x,LOW+.212,south,.202,.426,.202,cream,'cement');
      k.box(x,LOW+.434,south,.226,.045,.226,'#ae9d85','stone');
      k.block(x,south,.19,.19);
    }
  }else wallRun(west,south,east,south,sw,se);
  wallRun(west,north,X-W*.5,north);
  wallRun(east,north,east,13.94);
  wallRun(east,13.94,east,19.975,.06,se);
  wallRun(east,19.975,east,eastOpen?21.20:south,se);
  if(eastOpen)wallRun(east,23.20,east,south,se);
  // Brick screen short of stair: leaves the two G-level entrances open.
  const L=X+W*.5,R=RX-RW*.5;
  k.box((L+R)/2,-.568,TOP+.115,R-L,1.532,.222,cream,'stone');
  k.block((L+R)/2,TOP+.115,R-L,.222);
  // Small sealed return between the ramp and the east perimeter.
  k.oriented((RX+RW/2+E)/2,-1.151,15.423,[E-RX-RW/2,0,0],[0,1.67,0],[0,-.762,9.855],cream,'cement');
  k.block((RX+RW/2+E)/2,15.423,E-RX-RW/2,9.855);
}

function stair(k,surfaces){
  const foot=LOW-.115;
  const south=X+W/2;
  const head=surfaces.find(s=>s.id==='west-g-head');
  k.box(head.x,-.087,head.z,head.w,.174,head.d,cream,'cement');
  // A flush apron leaves the existing diagonal shortcut to CPUS clear.
  k.box(X,-.081,7.33,W,.162,2.58,cream,'stone');
  for(const x of [X-.76,X+.76])k.plane('U',x,.0019,7.336,.018,2.55,'#938d81');
  for(const z of [6.68,7.31,7.94,8.57,9.26,9.91]){
    const dx=z<8.62?X:head.x,w=z<8.62?W:head.w;
    k.plane('U',dx,.002,z,w-.03,.014,'#a89e8e');
  }
  for(const item of surfaces.filter(s=>/west-g-(upper-|lower-|mid$)/.test(s.id))){
    const {x,y,z,w,d}=item;
    // The stair soffit is closed. Inset side panels sit a few cm inside the trim.
    k.box(x,(y+foot-.038)/2,z,w-.024,y-foot-.038,d,wall,'stone');
    k.box(x,y-.019,z,w,.038,d-.001,white,'stone');
    k.box(x,y-.031,z+d/2-.012,w-.016,.039,.025,'#999783','metal');
    for(let i=0;i<2;i++)k.plane('U',x,y+.0035,z+d/2-.049-i*.031,w-.103,.018,dark);
    if(item.id==='west-g-mid'){
      for(let j=-2;j<=2;j++)k.plane('U',x+j*.48,y+.002,z,.006,d-.14,'#afa793');
    }
  }
  for(const side of [-1,1]){
    const x=X+(W/2-.063)*side, y0=-.008;
    const profile=[[TOP,y0],[MID,LOW/2],[END_MID,LOW/2],[BASE,LOW]];
    for(let i=1;i<profile.length;i++){
      const [a,b]=profile[i-1],[c,d]=profile[i];
      railing(k,[x,b,a],[x,d,c]);
      k.beam([x,b+.018,a],[x,d+.018,c],.115,white,'stone','scene',.084);
    }
    // The photograph shows two rows of saturated green vent blocks beneath
    // the landing, not a pile of structural posts or extra storefronts.
    const sx=X+side*(W*.5-.002);
    k.box(sx,-.893,13.4,.029,.348,1.25,'#38785d');
    for(let r=0;r<2;r++)for(let i=-2;i<=2;i++){
      const z=13.4+i*.235,y=-.962+r*.138;
      k.box(sx+side*.016,y,z,.014,.082,.184,'#284b41');
      k.box(sx+side*.027,y-.044,z,.017,.012,.184,'#64a480');
    }
  }
  // Close the upper section of the narrow gap between stair and sloped return.
  // Its cap is below both rails; no third, unsupported exit is implied.
  const left=south,right=RX-RW/2,cap=-.59;
  const dz=BASE-TOP;
  k.box((left+right)/2,(cap+foot)/2,(TOP+BASE)/2,right-left,cap-foot,dz,'#8b8a75','cement');
  k.block((left+right)/2,(TOP+BASE)/2,right-left,dz);
  // Shallow planted divider hides the support under the upper transition.
  // Small green faces refer to the stacked ventilation openings in the view.
  const center=(left+right)/2;
  k.box(center,cap+.025,13.51,right-left,.054,dz-.241,'#ccaf86','stone');
  k.plane('U',center,cap+.054,13.52,right-left-.119,dz-.441,'#68543b');
  k.box(center,cap-.283,BASE+.004,right-left-.087,.421,.049,'#328067');
  for(let i=0;i<3;i++)for(let j=0;j<2;j++){
    const x=center+(i-1)*.25,y=cap-.193-.177*j;
    k.box(x,y,BASE+.031,.196,.121,.013,'#284b41');
    k.box(x,y-.05,BASE+.043,.196,.016,.016,'#69a377');
  }
  for(let j=0;j<13;j++){
    const z=10.971+j*.411,x=center+.038*Math.sin(j*.96);
    for(let n=0;n<10;n++){
      const angle=n*2.4+j,life=.63+.25*Math.cos(n*3.5+j*.695);
      const q=(u,v,r)=>[x+.349*(u*Math.sin(angle)+v*Math.cos(angle)),cap+.057+r*life,z+.332*(u*Math.cos(angle)-v*Math.sin(angle))];
      const ink=['#687f46','#79934b','#4c7135','#879351'][n%4];
      k.face([q(0,0,0),q(.5,-.183,.5),q(1,.018,.37),q(.52,.19,.48)],ink,'leaf','scene',[.51,.96,1.12,.82]);
    }
  }
}

function ramp(k,s){
  const x=s.x, y=s.y, z=s.z, w=s.w, d=s.d;
  const p=(t,v=0,dy=0)=>[x+v,sloped(t)+dy,t];
  // The oriented solid and the support share one analytic slope, including
  // both endpoints. No level colliders or little steps masquerade as a ramp.
  k.oriented(x,y-.07,z,[w,0,0],[0,.14,0],[0,LOW,d],'#d2cbb6','cement');
  for(const side of [-1,1]){
    const v=side*(w/2-.045);
    railing(k,p(TOP,v),p(RAMP_END,v),{height:.916,spacing:.235});
    k.beam(p(TOP,v,.025),p(RAMP_END,v,.025),.084,white,'stone');
    const vv=side*(w/2-.009);
    const quad=[p(TOP,vv,-.032),[x+vv,LOW-.092,TOP],[x+vv,LOW-.092,RAMP_END],p(RAMP_END,vv,-.032)];
    k.face(side>0?quad.reverse():quad,cream,'cement','scene',1,[0,0,2.5,.37]);
    k.beam(p(TOP,side*(w/2-.17),.006),p(RAMP_END,side*(w/2-.17),.006),.013,'#aca58e','paint','scene',.022);
  }
  for(let j=1;j<8;j++){
    const zz=TOP+d*j/8;
    k.beam(p(zz,-w/2+.108,.004),p(zz,w/2-.108,.004),.007,'#847b6b','paint','scene',.013);
  }
}

export function installWestGrade(T,a,{eastOpen=false,southOpen=hasWestGardenThreshold(),recordOccluder}={}){
  if(typeof a.terrainCut!=='function'||typeof a.support!=='function')
    throw Error('West Garden needs a terrain cut and height-aware support registry');
  a.terrainCut({...WEST_CUT});
  const surfaces=westSurfaces({southOpen});
  for(const s of surfaces)a.support({...s});
  const block=(x,z,w,d,yaw=0)=>a.block(x,z,w,d,yaw,{gradeAnchor:WEST_GRADE_ANCHOR});
  const kit=workshop(T,{...a,block},{recordOccluder});
  const k=kit.district('West Garden · Red Bricks',[0,0],692061);
  // Faces at precisely LOW. Upper supports use the same mesh footprint.
  k.box((N+E)/2,LOW-.095,(TOP+S)/2,E-N,.19,S-TOP,'#a79e88','stone');
  enclosure(k,eastOpen,southOpen);
  stair(k,surfaces);
  ramp(k,surfaces.find(s=>s.id==='west-g-ramp'));
  gardenCourt(k,LOW,surfaces.find(s=>s.id==='west-g-pavilion'));
  k.finish();
  const result=kit.finish();
  for(const o of result.meshes)o.userData.gradeAnchor=WEST_GRADE_ANCHOR;
  return {...result,surfaces,cut:WEST_CUT,zones:[{
    id:'west-g-court',displayName:'Red Bricks · garden stairs',status:'photo-exterior',
    bounds:[N,TOP,E,S]
  }]};
}

