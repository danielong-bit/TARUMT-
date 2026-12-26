import {gateLocal as gate} from './campus-packs/campus-road-plan.mjs';
import {gateAngle} from './gate-alignment.mjs';
import {groundedCompact} from './campus-packs/parked-compact-pose.mjs';

// Each awning follows its own tangent to the drum. The outer rods tie back
// to the actual columns, leaving both the crossing and the kerb free of posts.
export function entranceRoofs(k,kit,glass){
 const {path,quad,root,api}=k;
 const {box,beam}=kit;
 const steel=0x556068,edge=0xc5c7b9;
 const lens=kit.finish('drop-off canopy lens',{emissive:0xffc979,emissiveIntensity:.42});
 lens.userData.sportShadow=true;
 root.userData.updatePorticoLenses=blend=>{lens.emissiveIntensity=.42*(1-blend);};

 function roof(station,width,front,height,lights){
  const [x,z,a]=path(station,28.7),c=Math.cos(a),s=Math.sin(a);
  const pt=(u,y,v)=>[x+c*u+s*v,y,z-s*u+c*v];
  const back=-2.05,pitch=.041,depth=front-back,mid=(front+back)/2;
  const top=v=>height-pitch*v;
  const bar=(u,v,offset,w,h,d,color)=>box(...pt(u,top(v)+offset,v),w,h,d,color,a);
  const bays=api.lite?6:10,rows=api.lite?3:5;
  const pane=(u,v)=>pt(u,top(v),v),half=width/2;
  quad(glass,pane(-half,back),pane(half,back),pane(half,front),pane(-half,front));
  for(let i=0;i<=bays;i++){
   const u=width*(i/bays-.5);
   // Laminated timber ribs with a narrow steel glazing shoe and fascia cap.
   box(...pt(u,top(mid)-.218,mid),.145,.31,depth+.22,i%2?0x9c5330:0x874426,a,0,Math.atan(pitch));
   if(!api.lite){
    box(...pt(u,top(mid)-.056,mid),.097,.068,depth+.12,edge,a,0,Math.atan(pitch));
    bar(u,front+.12,-.21,.152,.314,.032,0x673821);
   }
  }
  for(let j=0;j<=rows;j++)bar(0,back+j*depth/rows,-.021,width+.16,.06,.064,edge);
  bar(0,front,-.109,width+.19,.135,.105,steel);
  bar(0,.07,-.44,width+.22,.21,.31,0x693922);
  for(const side of [-1,1]){
   const [X,Z]=path(station+side*(lights?1.5:1),28.7);
   const u=side*width*(.5-1/bays),v=front-.34;
   const anchor=[X+Math.sin(a)*.43,height+1.83,Z+Math.cos(a)*.43];
   box(...anchor,.32,.33,.16,steel,a);
   beam(anchor,pt(u,top(v),v),.043,steel);
   bar(u,v,.016,.145,.15,.16,steel);
  }
  if(lights)for(const u of [-3.78,0,3.78]){
   box(...pt(u,top(1.8)-.39,1.8),1.95,.07,.18,steel,a);
   box(...pt(u,top(1.8)-.435,1.8),1.82,.027,.12,0xffefd2,a,0,0,lens);
  }
 }
 roof(13.5,10.98,5.28,3.88,false);
 roof(17,11.47,4.52,3.52,true);
}

// One vehicle per column interval. The two shorter bays follow the curve
// into the Gate 6 lane. Offsets are measured in the Gate 1 frame.
export const arenaBays=[
 {u:36.82,v:5.24,variant:2,paint:3},
 {u:40.54,v:5.08,variant:0,paint:4},
 {u:44.23,v:4.78,variant:0,paint:0}
];
export const baySurface=.082;

export function entranceBays(T,k,kit,patch,road,paint){
 const {api,apron}=k;
 const positions=[],colors=[],color=new T.Color();
 const ground=(x,z)=>(apron?.delta(x,z)??0)+baySurface;
 const writer={face(points,tint,mode,factor=1){
  color.setHex(tint);
  for(let i=2;i<points.length;i++)for(const j of [0,i-1,i]){
   const shade=Array.isArray(factor)?factor[j]:factor;
   positions.push(...points[j]);
   colors.push(color.r*shade,color.g*shade,color.b*shade);
  }
 }};
 for(const {u,v,variant,paint:tone} of arenaBays){
  const [x,z]=gate(u,v);
  patch(road,u,v,3.72,4.85,baySurface,gate);
  for(const side of [-1,1])patch(paint,u+side*1.28,v,.085,4.43,.099,gate);
  patch(paint,u,v-2.23,2.64,.085,.099,gate);
  for(let j=-2;j<=2;j++){
   const [X,Z]=gate(u+j*.51,v-2.34);
   kit.box(X,ground(X,Z)+.04,Z,.505,.18,.18,j%2?0x353d40:0xe7e4d7,gateAngle);
  }
  groundedCompact(writer,{block(x,z,w,d,yaw){
   const base=ground(x,z);
   api.block(x,z,w,d,yaw,{minY:base-.16,maxY:base+1.75});
  }},x,z,gateAngle,variant,tone,ground);
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 geometry.computeVertexNormals();
 const cars=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.48,metalness:.18,side:T.DoubleSide}));
 cars.name='Arena / covered parking';
 cars.castShadow=cars.receiveShadow=true;
 kit.root.add(cars);
}
