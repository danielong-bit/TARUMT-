import {sportKit} from './sports-kit.mjs';
const {sin,cos,PI}=Math;
// Site coordinates follow the existing compressed oval. Components derived
// from the three December reference photographs, never image billboards.
export function crown(T,k){
 const {root,H,B,C,material,path,panel,growth,wild,api,brick}=k;
 const trim=0xd8dbd9,charcoal=0x293337;
 const rack=sportKit(T,root,'Arena · east grandstand');
 const {beam,box,sign}=rack;
 const shutters=(x,y,z,w,h,yaw)=>{
    box(x,y,z,w,h,.08,0x174344,yaw);
    for(let i=-6;i<=6;i++)box(x+.05*sin(yaw),y+i*h/13,z+.05*cos(yaw),w,.022,.022,0x3e605e,yaw);
 };
 // Enclosed upper hall, slit windows and the ventilated plant room on the return.
 B(28.45,H+4.26,2.05,3.46,8.52,27.9,0xe7ebeb);
 B(28.45,H+8.46,2.05,3.77,.38,28.24,0xc5cfd1);
 B(28.44,H+8.16,2.05,3.65,.085,28.08,0x51636c);
 for(let j=-3;j<=3;j++){
   let z=2+j*3.85;
   box(26.69,H+5.93,z,.09,4.35,.264,0x51646b);
   for(let t=0;t<6;t++)box(26.61,H+4.14+t*.68,z,.12,.052,.29,trim);
 }
 for(let j=-1;j<=1;j++)box(28.4+j*.73,H+5.96,16.024,.154,4.38,.05,0x485459);
 B(24.56,H+1.87,17.28,7.64,3.74,5,0xffdabf,0,0,0,root,brick);
 for(let j=0;j<3;j++)shutters(22.18+j*2.41,H+.96,19.808,2.14,1.84,0);
 for(let j=0;j<4;j++)box(20.88+j*2.41,H+1.87,19.9,.186,3.74,.32,0xb9b5aa);
 for(let j=0;j<2;j++)shutters(20.705,H+.96,16+j*2.37,2.12,1.84,-PI/2);
 for(const y of [2,3.76]){
   box(24.55,H+y,19.86,7.91,.165,.35,0xada79a);
   box(20.64,H+y,17.23,.31,.17,5.2,0xb5b2a9);
 }
 for(let i=0;i<=12;i++)box(20.8+.625*i,H+4.236,19.77,.033,.94,.044,0x727c7a);
 for(const y of [4.22,4.69])box(24.55,H+y,19.77,7.59,.033,.055,0x6a7476);
 const obstacle=(x,z,w,d,h)=>{if(api.support)api.block(x,z,w,d,0,{minY:H,maxY:H+h})};
 obstacle(28.45,2.05,3.46,27.9,8.52);obstacle(24.56,17.28,7.64,5,3.74);
 // The front edge is a waist-high masonry plinth. Keep all lanes clear.
 B(20.445,H+.565,0,.45,1.13,28,0xffc7a3,0,0,0,root,brick);
 box(20.48,H+1.13,0,.52,.118,28.1,0xc5c6bf);
 for(let j=-2;j<=2;j++){
   let z=5.42*j;
   box(20.214,H+.516,z,.1,.986,.63,0x556564);
   box(20.168,H+.522,z,.044,.93,.548,0x79908f);
   box(20.14,H+.51,z-.188,.048,.05,.037,trim);
   for(let i=-4;i<=4;i++)box(20.33,H+1.355,z+i*.565,.02,.426,.022,charcoal);
   box(20.33,H+1.59,z,.04,.036,4.68,charcoal);
 }
 sign(20.14,H+.66,-12.45,2.51,.654,-PI/2,'TAR UMT','SKY FIELD     /     LEVEL 6',{bg:'#eeeae0',ink:'#214462',accent:'#bf3726'});
 for(let j=-3;j<=3;j++){
   const z=j*4.85;
   beam([26.5,H+2.55,z],[22.8,H+5.74,z],.096,charcoal);
   box(23.31,H+5.49,z,.37,.116,.37,0x494d50);
   box(23.31,H+5.418,z,.249,.035,.249,0xfff6cf,0,0,0,rack.glowing);
 }
 for(let n=0;n<9;n++)box(20.48+n,H+5.965-.08*n,0,.08,.09,30.35,charcoal);
 box(20.36,H+6.105,0,.15,.26,30.57,0x939fa0);
 // A two-storey terracotta timing pavilion within the far D. No encroachment
 // on goal posts or lane 1, even with the player's radius applied.
 B(0,H+1.605,-23.47,5.35,3.21,3.26,0xe98653);
 obstacle(0,-23.47,5.35,3.26,3.24);
 box(0,H+3.225,-23.47,5.55,.097,3.45,trim);
 box(0,H+3.31,-23.57,3.66,.088,2.53,0x253036);
 for(const y of [.787,2.38]){
   box(0,H+y,-21.816,3.89,1.438,.06,0x143131);
   for(let i=-2;i<=2;i++){
     box(i*.751,H+y,-21.766,.7,1.36,.047,y>2?0x49868b:0x215054);
     box(i*.751-.362,H+y,-21.713,.044,1.437,.041,0x233438);
   }
   for(const s of [-1,1])for(let i=-1;i<=1;i++)box(s*2.687,H+y,-23.47+i*.91,.05,1.34,.85,0x2a5355);
 }
 box(0,H+1.587,-21.42,5.54,.113,1.43,0xe9e8da);
 // Four pole-mounted light arrays with real catwalks, ladders and back frames.
 for(const a of [-1,1])for(const b of [-1,1]){
   const x=a*23,z=b*24.9;
   C(x,H+5.97,z,.272,11.94,.272,0x889598);
   for(const s of [-1,1])box(x+s*.165,H+5.79,z+b*.269,.027,11.4,.027,0x4a5658);
   if(!api.lite)for(let i=1;i<42;i++)box(x,H+.269*i,z+b*.269,.35,.019,.023,0x636f72);
   C(x,H+11.35,z,1.89,.1,1.89,0x414849);
   for(let j=0;j<12;j++){
     const a=j*PI/6;
     box(x+sin(a)*.87,H+11.74,z+cos(a)*.87,.031,.76,.031,charcoal);
     beam([x+sin(a)*.87,H+12.12,z+cos(a)*.87],[x+sin(a+PI/6)*.87,H+12.12,z+cos(a+PI/6)*.87],.035,charcoal);
   }
   const yaw=Math.atan2(-x,-z);
   for(let i=-2;i<=2;i++)for(let j=0;j<3;j++){
     const px=x+i*.51*cos(yaw),pz=z-i*.51*sin(yaw),py=H+12.23+j*.505;
     box(px,py,pz,.478,.454,.274,0x343a3a,yaw,.0,.37);
     box(px+.139*sin(yaw),py-.054,pz+.139*cos(yaw),.364,.345,.036,0xbcc3b6,yaw,0,.37);
   }
 }
 rack.end();
 // Small fittings are invisible from the street.
 root.userData.standDetail=rack.root;
 for(let j=0;j<34;j++){
    const z=-14.8+j*.879;
    const h=1.3+3.13*(.5+.5*sin(j*12.74));
    panel(wild,20.216,H+6.194-h/2,z,1.72,h,-PI/2,growth);
 }
}

export function portico(T,k){
 const {root,B,quad,path,H,apron,material,api,panel,growth,wild,brick}=k;
 const glass=new T.MeshStandardMaterial({name:'Arena / cool laminated glass',color:0x539795,transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.55,roughness:.17,metalness:.29});
 const f=sportKit(T,root,'Arena · entrance joinery');
 const {box,beam}=f;
 const [cx,cz,a]=path(17,28.68);
 const pt=(u,y,v)=>[cx+cos(a)*u+sin(a)*v,y,cz-sin(a)*u+cos(a)*v];
 const obj=(u,y,v,w,h,d,c,angle=0)=>box(...pt(u,y,v),w,h,d,c,a,0,angle);
 const steel=0x889795,ink=0x303f41;
 // Eight laminated glass bays with stainless hangers. All tie backs clear the walking route.
 for(let i=-4;i<=4;i++){
   let u=i*1.36;
   beam(pt(u,3.46,-1.34),pt(u,3.23,4.3),.086,steel,.134);
   if(i%2===0){
     beam(pt(u,5.52,-.48),pt(u,3.246,4.08),.042,steel);
     obj(u,3.265,4.095,.132,.142,.136,ink);
   }
   if(i===4)break;
   for(let j=0;j<4;j++){
     const p=(x,z)=>pt(x,3.52-.041*z,z),v=-1.29+j*1.38;
     quad(glass,p(u+.024,v),p(u+1.337,v),p(u+1.337,v+1.35),p(u+.024,v+1.35));
   }
 }
 for(let j=0;j<5;j++)obj(0,3.486-j*.056,-1.3+j*1.38,10.97,.074,.082,steel);
 obj(0,3.216,4.27,11.09,.193,.15,ink);
 obj(0,3.21,-1.19,10.99,.37,.29,0xc56231);
 // Give only the three existing canopy lenses a warm material. No extra
 // fixtures, scene lighting, or draw lights, and no emission in 2126.
 const lens=f.finish('drop-off canopy lens',{emissive:0xffc98b,emissiveIntensity:.42});
 lens.userData.sportShadow=true;
 for(const u of [-3.69,0,3.69])box(...pt(u,3.13,.85),2.06,.044,.098,0xffefd2,a,0,0,lens);
 root.userData.updatePorticoLenses=blend=>{lens.emissiveIntensity=.42*(1-blend);};
 // Graded approach, brick border, painted parking bays & two-way traffic.
 const paving=material('drop-off paving',0xb9b5a9,256,256,(g,w,h)=>{
   g.fillStyle='#b4afa1';g.fillRect(0,0,w,h);
   for(let j=0;j<4;j++)for(let i=0;i<4;i++){
     g.fillStyle=['#c2bcab','#c4bfaf','#c8c0ad','#bbb8ac'][(i+3*j)%4];g.fillRect(i*64+.5,j*64+.5,63,63);
   }
 });
 const road=material('Arena side road',0x545859,256,256,(g,w,h)=>{
   g.fillStyle='#515357';g.fillRect(0,0,w,h);
   for(let j=0;j<16000;j++){g.fillStyle=j%2?'#616164':'#424447';g.fillRect(j*191%256,(j*73+((j/256)|0)*11)%256,1,1);}
 });
 const paint=material('parking enamel',0xe4e2d4),kerb=material('black kerb',0x24272a),edging=material('brick edge',0xbd6746);
 for(const m of [paint,kerb,paving,edging,glass])m.userData.bayuTrim=true;
 const local=(u,v)=>{const [x,,z]=pt(u,0,v);return [x,z];};
 const world=(x,z)=>[x,z];
 // Keep the inner lane straight in plan. u is measured along the portico;
 // z remains on the existing service approach, not the uphill court bank.
 const drive=(u,z)=>[cx+(u+sin(a)*(z-cz))/cos(a),z];
 function patch(m,u,v,w,d,depth=.068,frame=local){
   const spacing=frame===drive?.32:frame===world?.38:1.35;
   const n=Math.ceil(w/spacing),b=Math.ceil(d/spacing);
   function q(i,j){
     const [x,z]=frame(u+w*(i/n-.5),v+d*(j/b-.5));
     return [x,(apron?.delta(x,z)??0)+depth,z];
   }
   function toe(A,B){
     const foot=([x,y,z])=>[x,y-.24,z];
     quad(m,A,B,foot(B),foot(A));
   }
   for(let i=0;i<n;i++)for(let j=0;j<b;j++){
     const A=q(i,j),B=q(i+1,j),C=q(i+1,j+1),D=q(i,j+1);
     quad(m,A,B,C,D,i*w/n/2,(i+1)*w/n/2,j*d/b/2,(j+1)*d/b/2);
     if(m===road){
       if(!i)toe(D,A);if(i===n-1)toe(B,C);
       if(!j)toe(A,B);if(j===b-1)toe(C,D);
     }
   }
 }
 // The old 16.565 tail leaked onto Jalan Malinja. Keep the four bays
 // behind the KL162 walk and the Wangsa stop. No new public driveway.
 patch(paving,-1,1.96,11.5,2.94);
 patch(edging,-6.61,2.47,.25,1.72,.076);
 patch(road,-1,5.31,11.5,3.92,.071);
 for(let j=0;j<5;j++)patch(paint,-6.31+j*2.58,5.31,.095,3.48,.087);
 patch(paint,-1.15,3.57,10.42,.119,.087);
 // Support the crossing on the same graded ribbon as the arrows. Its
 // near edge now follows the inner roadway instead of climbing the bank.
 patch(road,8.265,34.13,7.03,3.98,.083,drive);
 for(let j=0;j<11;j++)patch(j%2?kerb:paint,21.63+j*.759,32.26,.756,.185,.103,world);
 for(let j=0;j<4;j++)patch(paint,23.92+j*.39,34.11,.18,3.16,.098,world);
 for(let j=0;j<3;j++)patch(paint,26.13+j*1.44,34.13,.78,.075,.098,world);
 for(const [x,z,d] of [[25.70,34.99,1],[28.77,32.70,-1]]){
   patch(paint,x,z,1.32,.16,.10,world);
   for(let j=0;j<9;j++)patch(paint,x+d*(.30+j*.063),z,.073,.62-.07*j,.102,world);
 }
 f.end();root.userData.entranceDetail=f.root;
 // North facade slats follow the curve. The ink follows a second curved skin.
 const screen=material('aluminium fins',0x743627,128,128,(g,w,h)=>{
   g.fillStyle='#44271e';g.fillRect(0,0,w,h);
   for(let i=0;i<8;i++){g.fillStyle='#853d2d';g.fillRect(i*16,0,9,h);g.fillStyle='#ad6441';g.fillRect(i*16,0,2,h);}
 });
 for(let i=41;i<47;i++){
   const edge=(j,y)=>{let [x,z]=path(j,29.4);return [x,y,z]};
   quad(screen,edge(i,4.82),edge(i+1,4.82),edge(i+1,19.68),edge(i,19.68),0,2.75,0,6);
 }
 // Draw from outside the screen, reading left to right as azimuth increases.
 const logo=material('north elevation letters',0x983326,1536,384,(g,w,h)=>{
   g.font='italic 900 342px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';
   const text='TARUMT',measure=g.measureText(text).width;
   g.translate(w/2,h/2);g.scale(1450/measure,1.08);
   g.fillStyle='#cf122e';g.fillText('TAR',-measure/2+g.measureText('TAR').width/2,9);
   g.fillStyle='#1570b0';g.fillText('UMT',measure/2-g.measureText('UMT').width/2,9);
 },.35);
 for(let i=0;i<24;i++){
   const edge=(j,y)=>{let [x,z]=path(41+j*.25,29.54);return [x,y,z]};
   quad(logo,edge(i,9.09),edge(i+1,9.09),edge(i+1,15.17),edge(i,15.17),i/24,(i+1)/24);
 }
 // Brick-clad core on the right as seen from the library.
 const [x,z,t]=path(47.95,29.85),base=apron?.delta(x,z)??0;
 B(x,(H+base)/2,z,4.87,H-base,3.65,0xffe8d1,t,0,0,root,brick);
 B(x,H+.083,z,4.99,.19,3.75,0xc4b5a6,t);
 api.block(x,z,4.87,3.65,t,{minY:base-.16,maxY:H+.18});
 for(let i=0;i<10;i++){
    const [x,z,t]=path(41.25+i*.57,29.79);
    panel(wild,x,18.07,z,3.44,4.73,t,growth);
 }
}
