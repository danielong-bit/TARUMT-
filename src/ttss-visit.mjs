// The west campus is compressed. This approach is a game walking path,
// based on the existing campus loop; not a real-world navigation route.
export const TTSS_ANCHOR=Object.freeze([-150.62,76.16]);
export const TTSS_ANGLE=.955;
const c=Math.cos(TTSS_ANGLE),s=Math.sin(TTSS_ANGLE);
export function ttssWorld(u,v){return [TTSS_ANCHOR[0]+c*u+s*v,TTSS_ANCHOR[1]+c*v-s*u];}
export const TTSS_STEPS=9,TTSS_RISE=.108,TTSS_RUN=.249,TTSS_TOE=8.58;
export const TTSS_HEAD=TTSS_TOE-TTSS_STEPS*TTSS_RUN,TTSS_LANDING=TTSS_STEPS*TTSS_RISE;
export const TTSS_LANDING_ID='ttss-landing';
export const TTSS_THRESHOLD_ID='ttss-threshold';
export const TTSS_SHORT=Object.freeze({num:3,rise:.066,run:.225,toe:3.86,back:2.543});
const SHORT_HEAD=TTSS_SHORT.toe-TTSS_SHORT.num*TTSS_SHORT.run;
const THRESHOLD_Y=TTSS_LANDING+TTSS_SHORT.num*TTSS_SHORT.rise;
export const TTSS_WALK=Object.freeze([[-99.8,120],[-95.77,120],[-95.76,114.67],[-96.06,113.49],[-100.53,105.47],[-101.30,104.65],[-102.40,104.37],[-118.73,104.37],[-121.16,103.98],[-123.46,102.80],[-125.29,100.97],[-127.10,97.67],[-130.66,99.56],[-133.74,100.11],[-140.08,99.38],[-141.41,91.73],[-141.48,88.78],[-140.69,85.94],ttssWorld(0,12.34),ttssWorld(0,10.25),ttssWorld(0,8.91),ttssWorld(0,2.995)]);
export const TTSS_VIEW=Object.freeze({p:ttssWorld(0,10.25),yaw:TTSS_ANGLE,pitch:.125});

export function installTTSSVisit(T,a,grade){
 const [x,z]=TTSS_ANCHOR,datum=grade(x,z);
 const root=new T.Group();root.name='Tun Tan Siew Sin · grounds and stair';root.position.set(x,datum,z);root.rotation.y=TTSS_ANGLE;
 const base=a.scene;
 base.add(root);
 const materials=new Map(),geo=new T.BoxGeometry(),m=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),sz=new T.Vector3(),e=new T.Euler();
 const insert=(u,y,v,w,h,d,col,ax=0,ay=0,az=0)=>{
   if(!materials.has(col))materials.set(col,[]);
   materials.get(col).push(m.compose(p.set(u,y,v),q.setFromEuler(e.set(ax,ay,az)),sz.set(w,h,d)).clone());
 };
 const tile='#989792',front='#7c7d77',nos='#bebbb1',stone='#767b77',silver='#aaa9a2';
 const support=(id,u,v,w,d,y,stair=true)=>{
  const [x,z]=ttssWorld(u,v);
  a.support({id,x,z,w,d,y:y+datum,yaw:TTSS_ANGLE,priority:stair?63:61,stair});
 };
 const edge=(u,v,w,d)=>{const [x,z]=ttssWorld(u,v);a.block(x,z,w,d,TTSS_ANGLE);};
 const width=5.48,half=width/2;
 for(let j=1;j<=TTSS_STEPS;j++){
  const v=TTSS_TOE-(j-.5)*TTSS_RUN,y=j*TTSS_RISE;
  support('ttss-step-'+j,0,v,width,TTSS_RUN,y);
  insert(0,y/2-.035,v,width,y+.07,TTSS_RUN,tile);
  insert(0,y-.032,v+TTSS_RUN*.5+.004,width,.059,.013,front);
  insert(0,y-.005,v+TTSS_RUN*.5-.037,width,.009,.058,nos);
  for(let i=-4;i<=4;i++)insert(i*.542,y+.001,v,.013,.003,TTSS_RUN-.047,stone);
 }
 const back=TTSS_SHORT.toe,depth=TTSS_HEAD-back,mean=(TTSS_HEAD+back)*.5;
 insert(0,TTSS_LANDING*.5,mean,width,TTSS_LANDING,depth,tile);
 support(TTSS_LANDING_ID,0,mean,width,depth,TTSS_LANDING,false);
 for(let j=0;j<7;j++){
   const v=back+(j+.5)*depth/7;
   insert(0,TTSS_LANDING+.001,v,width-.12,.004,.017,'#686c66');
 }
 // Separate short threshold reproduced from the close entrance photo.
 for(let i=1;i<=TTSS_SHORT.num;i++){
   const v=TTSS_SHORT.toe-(i-.5)*TTSS_SHORT.run,y=TTSS_LANDING+i*TTSS_SHORT.rise;
   support('ttss-threshold-step-'+i,0,v,width,TTSS_SHORT.run,y);
   insert(0,y*.5,v,width,y,TTSS_SHORT.run,tile);
   insert(0,y-.027,v+TTSS_SHORT.run*.5,width,.051,.013,front);
   insert(0,y-.005,v+TTSS_SHORT.run*.5-.035,width,.008,.053,nos);
 }
 const topDepth=SHORT_HEAD-TTSS_SHORT.back,topV=(SHORT_HEAD+TTSS_SHORT.back)*.5;
 support(TTSS_THRESHOLD_ID,0,topV,width,topDepth,THRESHOLD_Y,false);
 insert(0,THRESHOLD_Y*.5,topV,width,THRESHOLD_Y,topDepth,tile);
 for(const u of [-half+.047,half-.047]){
   edge(u,(2.587+TTSS_TOE)*.5,.107,TTSS_TOE-2.587);
   for(const v of [2.83,4.32,5.93,7.0,8.22]){
     const y=v>=TTSS_HEAD?Math.max(1,Math.ceil((TTSS_TOE-v)/TTSS_RUN))*TTSS_RISE:TTSS_LANDING;
     insert(u,y+.469,v,.049,.94,.049,silver);
     insert(u,y+.027,v,.142,.058,.138,stone);
   }
   for(const h of [.89,.42]){
     const run=TTSS_TOE-TTSS_HEAD,rise=TTSS_LANDING-TTSS_RISE;
     insert(u,TTSS_LANDING+h,(2.608+TTSS_HEAD)*.5,.044,.052,TTSS_HEAD-2.608+.012,silver);
     insert(u,(TTSS_LANDING+TTSS_RISE)*.5+h,(TTSS_TOE+TTSS_HEAD)*.5,.044,.052,Math.hypot(run,rise),silver,Math.atan2(rise,run));
   }
 }
 // Low granite base under the old lawn letters and the left water strip.
 // Kept inside their legacy decorative footprints; no new blockers here.
 insert(4.776,.049,9.691,4.815,.104,.29,'#7b7d73');
 insert(-3.371,.007,9.668,1.016,.045,3.85,'#4a4c45');
 // Third rail leaves a straight public route on the right. Like the
 // building width, the rail placement is compressed to the game envelope.
 const midrail=-.681,run=TTSS_TOE-TTSS_HEAD;
 edge(midrail,(TTSS_TOE+TTSS_HEAD)*.5,.049,run-.12);
 for(const v of [6.48,7.35,8.36]){
   const y=Math.max(1,Math.ceil((TTSS_TOE-v)/TTSS_RUN))*TTSS_RISE;
   const top=TTSS_RISE+.898+(TTSS_LANDING-TTSS_RISE)*(TTSS_TOE-v)/run;
   insert(midrail,(top+y)*.5,v,.038,top-y,.038,silver);
 }
 insert(midrail,(TTSS_LANDING+TTSS_RISE)*.5+.898,(TTSS_TOE+TTSS_HEAD)*.5,.044,.048,
        Math.hypot(run,TTSS_LANDING-TTSS_RISE),silver,Math.atan2(TTSS_LANDING-TTSS_RISE,run));
 for(const [col,matrices] of materials){
  const o=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color:col,metalness:col===silver?.27:.035,roughness:col===silver?.43:.82}),matrices.length);
  matrices.forEach((v,i)=>o.setMatrixAt(i,v));o.castShadow=!a.lite;o.receiveShadow=true;o.computeBoundingSphere();root.add(o);
 }
 // A small optional waypoint near the campus loop, not a floating quest indicator.
 const sx=-132.68,sz1=94.77;
 const placard=a.sign('TUN TAN SIEW SIN',sx,grade(sx,sz1)+1.57,sz1,2.38,.371,{yaw:.37,background:'#3c585d',color:'#f8f5e7'});
 if(placard){
  a.block(sx,sz1,2.38,.055,.37,{minY:grade(sx,sz1)+1.37,maxY:grade(sx,sz1)+1.76});
  const o=new T.Mesh(geo,new T.MeshStandardMaterial({color:'#62716b',roughness:.78}));o.position.set(sx,grade(sx,sz1)+.775,sz1-.044);o.scale.set(.065,1.55,.062);o.castShadow=!a.lite;base.add(o);
 }
 return {steps:TTSS_STEPS,rise:TTSS_LANDING};
}
