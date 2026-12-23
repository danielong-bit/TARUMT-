// Small static batches per parcel: the campus terrain IS the parking surface.
// Each tyre and plinth sits on the triangles used for rendering, not a flat pad.
import {LOT_PLANS,localPoint,bayCorners} from './official-parking-layout.mjs';
import {OFFICIAL_PARKING,parkingContains} from './official-parking.mjs';
import {groundedCompact} from './parked-compact-pose.mjs';
import {createRoadIndex} from './campus-road-math.mjs';
function indexGround(T,patch,fallback) {
 if(!patch)return fallback;
 const p=patch.geometry.attributes.position,j=patch.geometry.index,grid=new Map();
 patch.updateWorldMatrix(true,false);
 const v=new T.Vector3(),point=i=>v.fromBufferAttribute(p,i).applyMatrix4(patch.matrixWorld).toArray();
 for(let i=0;i<j.count;i+=3){const a=point(j.getX(i)),b=point(j.getX(i+1)),c=point(j.getX(i+2)),dx=b[0]-a[0],dz=b[2]-a[2],ex=c[0]-a[0],ez=c[2]-a[2],den=dx*ez-dz*ex;if(Math.abs(den)<1e-10)continue;
 const tri=[a,dx,dz,ex,ez,b[1]-a[1],c[1]-a[1],den];
 for(let u=Math.floor(Math.min(a[0],b[0],c[0])/4);u<=Math.floor(Math.max(a[0],b[0],c[0])/4);u++)for(let w=Math.floor(Math.min(a[2],b[2],c[2])/4);w<=Math.floor(Math.max(a[2],b[2],c[2])/4);w++){const k=u+':'+w;if(!grid.has(k))grid.set(k,[]);grid.get(k).push(tri);}}
 return (x,z)=>{for(const [a,dx,dz,ex,ez,dy,ey,den] of grid.get(Math.floor(x/4)+':'+Math.floor(z/4))||[]){const u=((x-a[0])*ez-(z-a[2])*ex)/den,w=(dx*(z-a[2])-dz*(x-a[0]))/den;if(u>=-1e-6&&w>=-1e-6&&u+w<=1.000001)return a[1]+u*dy+w*ey;}return fallback(x,z);};
}
function batch(T,parent,name){const pos=[],cols=[],color=new T.Color();return {
 face(points,tone,mode=0,f=1){if(tone===3356730)return;color.setHex(tone);for(let i=1;i<points.length-1;i++)for(const v of [points[0],points[i],points[i+1]]){pos.push(...v);cols.push(color.r*f,color.g*f,color.b*f);}},
 finish(){if(!pos.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(cols,3));g.computeVertexNormals();g.computeBoundingSphere();const m=new T.MeshStandardMaterial({name,vertexColors:true,side:T.DoubleSide,roughness:.73});const o=new T.Mesh(g,m);o.name=name;o.castShadow=true;o.receiveShadow=!name.includes('tyre');parent.add(o);}
};}
function prism(w,feet,top,bottom,tone){const a=feet.map(([x,z],i)=>[x,typeof top==='number'?top:top[i],z]),b=feet.map(([x,z],i)=>[x,typeof bottom==='number'?bottom:bottom[i],z]);w.face(a,tone);for(let i=0;i<a.length;i++){const j=(i+1)%a.length;w.face([a[i],b[i],b[j],a[j]],tone,0,.89);}}
function rect(x,z,w,d,yaw=0){return bayCorners({x,z,w,d,yaw});}
function circle(x,z,r,n=8){return Array.from({length:n},(_,i)=>[x+Math.cos(i*2*Math.PI/n)*r,z+Math.sin(i*2*Math.PI/n)*r]);}
function wheel(w,x,z,yaw,along,h){const [a,b]=localPoint(x,z,yaw,0,along),r=.258,n=14;
 const rings=[-.058,.058].map(side=>Array.from({length:n},(_,i)=>{const angle=(i+.5)*2*Math.PI/n,[x1,z1]=localPoint(a,b,yaw,side,r*Math.sin(angle));return [x1,r*Math.cos(angle),z1];}));
 const base=Math.max(...rings.flat().map(([xx,yy,zz])=>h(xx,zz)-yy));for(const ring of rings)for(const v of ring)v[1]+=base;
 for(let i=0;i<n;i++){const j=(i+1)%n;w.face([rings[0][i],rings[1][i],rings[1][j],rings[0][j]],2368810);}
 for(const ring of rings){w.face(ring,2368810);const hub=ring.map(([u,y,v])=>[.55*(u-a)+a,.55*(y-base)+base,.55*(v-b)+b]);w.face(hub,0x82918b);}
}
function scooter(w,b,h){const {x,z,yaw}=b,seatY=h(x,z);for(const v of [-.63,.63])wheel(w,x,z,yaw,v,h);
 const deck=(u,v,sw,sl,bot,top,col)=>{const [xx,zz]=localPoint(x,z,yaw,u,v);prism(w,rect(xx,zz,sw,sl,yaw),seatY+top,seatY+bot,col);};
 deck(0,0,.42,1.33,.27,.43,0x4a6b75);deck(0,-.3,.46,.65,.43,.69,0x594f43);deck(0,.48,.38,.22,.40,.85,0x61727b);deck(0,.47,.64,.10,.85,.92,0x3b403d);
}
const occupied={3:[0,1],23:[0,1,3],171:[0,2],174:[21,13,24,10,16,5],180:[12,10,14,7,17,25],185:[3,5,10],192:[0,2],193:[0,4],195:[19,33,28,7],354:[15,25,18,12,22,8],356:[7,3,6],891:[3,6,1,11]};
export const PARKING_OCCUPIED=occupied;
function gap(A,B){const ac=Math.cos(A.yaw||0),as=Math.sin(A.yaw||0),bc=Math.cos(B.yaw||0),bs=Math.sin(B.yaw||0);let val=-Infinity;
 for(const [u,v] of [[ac,-as],[as,ac],[bc,-bs],[bs,bc]])val=Math.max(val,Math.abs((B.x-A.x)*u+(B.z-A.z)*v)-.5*(A.w*Math.abs(ac*u-as*v)+A.d*Math.abs(as*u+ac*v)+B.w*Math.abs(bc*u-bs*v)+B.d*Math.abs(bs*u+bc*v)));return val;}
export function installOfficialParkingKit(T,api,grade){
 const common=api.scene,people=api.present??common,roads=createRoadIndex({recurve:true}),ground=indexGround(T,common.getObjectByName('Official parking / grade-registered ground'),grade);
 const props=api.parkingObstacles??[],seen=[],stats=[];
 for(const l of LOT_PLANS){const lot=OFFICIAL_PARKING.find(p=>p.sourceSeq===l.id),car=batch(T,people,'V17 lot tyre + shell '+l.id),kerb=batch(T,common,'Official lot curb '+l.id),land=batch(T,common,'Official lot gardens '+l.id),counts={id:l.id,bays:l.bays.length,cars:0,motorcycles:0,curbs:0,lamps:0,plants:0};
 const canPlace=(box,pad=.04)=>![...props,...seen].some(o=>Math.abs(o.x-box.x)<(o.w+o.d+box.w+box.d)/2+pad&&Math.abs(o.z-box.z)<(o.w+o.d+box.w+box.d)/2+pad&&(o.maxY??Infinity)>grade(box.x,box.z)+.15&&(o.minY??-Infinity)<grade(box.x,box.z)+2.3&&gap(box,o)<pad);
 const addBlock=(spec,group)=>{seen.push(spec);api.block?.(spec.x,spec.z,spec.w,spec.d,spec.yaw??0,group?{parkingVehicle:group}:{});};
 for(const [order,i] of occupied[l.id].entries()){const b=l.bays[i];if(!b)continue;
 const kind=l.id===195?'parcel-motorcycle':'parcel-car',variant=(i+l.id)%4;
 if(l.id===195){scooter(car,b,ground);addBlock({...b,w:.67,d:1.84},kind);counts.motorcycles++;}
 else{groundedCompact(car,{block:(x,z,w,d,yaw)=>addBlock({x,z,w,d,yaw},kind)},b.x,b.z,b.yaw,variant,(i*3+order+l.id)%10,ground);counts.cars++;}}
 // Segmented grounded kerbs, taper at aisle mouths; choose perimeter only.
 const edges=lot.polygon.map((a,i)=>{const b=lot.polygon[(i+1)%lot.polygon.length],len=Math.hypot(b[0]-a[0],b[1]-a[1]);return {a,b,len};}).filter(e=>e.len>1.9);
 const spots=[];for(const {a,b,len} of edges){const n=Math.ceil(len/.9),dx=(b[0]-a[0])/n,dz=(b[1]-a[1])/n,yaw=Math.atan2(dx,dz);let run=false;
 for(let i=0;i<n;i++){const x=a[0]+dx*(i+.5),z=a[1]+dz*(i+.5),B={x,z,w:.18,d:len/n,yaw},clear=Math.hypot(x-l.entry.from[0],z-l.entry.from[1])>3&&Math.hypot(x-l.entry.to[0],z-l.entry.to[1])>3&&!roads.near([x,z],.8)&&canPlace(B,.15);
 if(!clear){run=false;continue;}const feet=rect(x,z,B.w,B.d,B.yaw),ys=feet.map(p=>ground(...p));prism(kerb,feet,ys.map(h=>h+.108),ys.map(h=>h-.075),0x9e9b8f);if(!run)counts.curbs++;run=true;
 const mag=Math.hypot(dx,dz),dir=[-dz/mag,dx/mag];if(parkingContains(lot.polygon,x+.7*dir[0],z+.7*dir[1])){dir[0]*=-1;dir[1]*=-1;}spots.push([x+dir[0]*.8,z+dir[1]*.8]);}}
 const reserved=[];const gardenOK=(x,z,r)=>x<374.5&&x>-315&&!roads.near([x,z],Math.max(1.1,r+.45))&&Math.hypot(x-l.entry.from[0],z-l.entry.from[1])>4.2&&reserved.every(a=>Math.hypot(a[0]-x,a[1]-z)>r+a[2]+.4)&&canPlace({x,z,w:2*r,d:2*r,yaw:0},.25);
 const candidates=spots.map((v,i)=>[v,i]).sort((a,b)=>Math.sin(a[1]*34.176+l.id)-Math.sin(b[1]*34.176+l.id)).map(v=>v[0]);
 for(const [x,z] of candidates){if(counts.lamps>=(l.id===174||l.id===195?2:1))break;if(!gardenOK(x,z,.34))continue;const feet=rect(x,z,.48,.48),ys=feet.map(p=>ground(...p)),top=Math.max(...ys)+.13;
 prism(land,feet,top,Math.min(...ys)-.08,0x95958a);prism(land,circle(x,z,.075),top+4.2,top,0x59605e);prism(land,rect(x+.19,z,.54,.23),top+4.24,top+4.15,0x38413f);addBlock({x,z,w:.45,d:.45,yaw:0});reserved.push([x,z,.35]);counts.lamps++;}
 for(const [x,z] of candidates){if(counts.plants>=(l.id===174||l.id===195?12:8))break;if(!gardenOK(x,z,.59))continue;
 const y=ground(x,z),t=counts.plants%4===0,stalk=t?1.33:.11,r=t?.66:.49;
 if(t)prism(land,circle(x,z,.105,7),y+stalk+.2,y-.15,0x655b49);
 const corners=circle(x,z,r,7),top=[x+.03,y+stalk+r*1.75,z+.08],base=[x,y+stalk-.14,z];for(let j=0;j<7;j++){const k=(j+1)%7,A=[corners[j][0],y+stalk+r*.54,corners[j][1]],B=[corners[k][0],y+stalk+r*.54,corners[k][1]];land.face([A,B,top],t?0x496541:0x526842,0,.86+.14*(j%3));land.face([A,B,base],0x354933);}
 reserved.push([x,z,r]);counts.plants++;}
 car.finish();kerb.finish();land.finish();stats.push(counts);
 }common.userData.officialParkingKit=stats;return stats;
}
