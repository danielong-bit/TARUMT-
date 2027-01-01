import {campusBusPose,busCircuitLength} from '../coach-route.mjs';
import {busBayFrame,busBayOffsets} from '../bus-bays.mjs';

// Match the rideable coach at Bay 2. Line up the front door with the
// last shelter for a second stop before the one-way CITC return.
const dwell=2.5, ramp=1.4, speed=4.4;
const last=busBayFrame(0,busBayOffsets.at(-1))[1]-campusBusPose(0).z-2.2;
const duration=length=>dwell+ramp+length/speed;
const first=duration(last);
export const shuttlePeriod=first+duration(busCircuitLength-last);
export function shuttleDistance(time){
 const t=((time%shuttlePeriod)+shuttlePeriod)%shuttlePeriod;
 const offset=t<first?0:last;
 const u=t-(offset?first:0)-dwell;
 const length=offset?busCircuitLength-last:last;
 const left=duration(length)-dwell-u;
 if(u<=0)return offset;
 if(u<ramp)return offset+speed*u*u/(2*ramp);
 if(left<ramp)return offset+length-speed*left*left/(2*ramp);
 return offset+speed*(u-ramp*.5);
}

function coachGeometry(T){
 const pos=[],rgb=[],color=new T.Color(),v=new T.Vector3();
 const cube=new T.BoxGeometry(),wheel=new T.CylinderGeometry(.406,.406,.26,12).rotateZ(Math.PI/2);
 function part(x,y,z,w,h,d,c,g=cube){
  color.set(c);
  for(const i of g.index.array){
   v.fromBufferAttribute(g.attributes.position,i);
   pos.push(x+w*v.x,y+h*v.y,z+d*v.z);
   rgb.push(color.r,color.g,color.b);
  }
 }
 const pearl=0xfff8ee,glass=0x173451;
 part(0,1.03,0,2.3,1.13,7.6,pearl);
 part(0,2.01,0,2.27,1.06,7.55,glass);
 part(0,2.6,0,2.32,.21,7.64,pearl);
 part(0,2.79,-.91,1.45,.18,2.18,0xd1dbde);
 for(let j=0;j<6;j++)part(0,2.89,-1.65+j*.29,1.09,.024,.082,0x8497a6);
 // Roof lettering remains readable from overhead. Bake the strokes into
 // the shared body to avoid adding a canvas texture or a decal draw.
 const letters=['72222','25755','75655','55557','57755','72222'];
 for(const [j,glyph] of letters.entries())for(let row=0;row<5;row++){
  for(let col=0;col<3;col++)if(Number(glyph[row])&(4>>col)){
   part((2-row)*.117,2.711,(j-2.5)*.44+(col-1)*.106+1.95,.122,.016,.11,j<3?0xd41836:0x007fab);
  }
 }
 for(const sign of [-1,1]){
  const x=sign*1.153;
  part(x,.75,0,.03,.31,7.59,0x59448e);
  part(x,1,0,.038,.085,7.59,0xf6aa32);
  for(let j=-3;j<=3;j++)part(x,2,j*1.06,.025,1.05,.062,pearl);
  for(const z of [-2.08,2.08]) {
   part(sign*1.062,.42,z,1,1,1,0x192230,wheel);
   part(sign*1.08,.42,z,1,.5,.5,0xc2cbd2,wheel);
  }
  for(const z of [-3.81,3.81])part(sign*.84,.87,z,.45,.15,.063,z>0?0xfff7ce:0xdb232a);
  part(sign*.35,1.34,3.815,.65,.17,.04,sign<0?0xdf193a:0x0687bd);
 }
 part(1.16,1.55,2.62,.025,1.86,.87,glass);
 part(1.18,1.55,2.62,.026,1.86,.047,pearl);
 cube.dispose();wheel.dispose();
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 geo.computeVertexNormals();
 return geo;
}

export function shuttleLoop(T,scene,level){
 const fleet=new T.InstancedMesh(coachGeometry(T),new T.MeshLambertMaterial({vertexColors:true,toneMapped:false}),3);
 fleet.name='TAR UMT · campus shuttles';
 fleet.instanceMatrix.setUsage(T.DynamicDrawUsage);
 const pose={},m=new T.Matrix4(),mid=level(-104,89);
 // Stable culling bounds for the entire circuit, independent of the first frame.
 fleet.boundingSphere=new T.Sphere(new T.Vector3(-104,mid,89),52);
 scene.add(fleet);
 function update(t){
  for(let i=0;i<3;i++){
   const {x,z,yaw,dx,dz}=campusBusPose(shuttleDistance(t+i*shuttlePeriod/3),pose);
   const a=level(x-dx*2.08,z-dz*2.08),b=level(x+dx*2.08,z+dz*2.08);
   m.makeRotationY(yaw).setPosition(x,(a+b)/2+.025,z);
   m.elements[9]=(b-a)/4.16;
   fleet.setMatrixAt(i,m);
  }
  fleet.instanceMatrix.needsUpdate=true;
 }
 update(0);
 return update;
}
