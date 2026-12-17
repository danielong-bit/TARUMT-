import {emitSkySurfaces,skySteps,SKY,SKY_ARRIVAL} from './sports-plan.mjs';
import {sportKit,stipple} from './sports-kit.mjs';

// The old builder fed a two-dimensional collision map. Keep the old footprints
// while giving each class a finite top. These limits are *local to Arena*.
// The non-playable west corner tower still meets the cap of the roof.
export function arenaHeightAPI(api){
  return {...api,block(x,z,w,d,yaw=0,range){
    if(!api.support)return api.block(x,z,w,d,yaw,range);
    if(range)return api.block(x,z,w,d,yaw,{...range,gradeAnchor:[0,0]});
    const top=w===4.25&&d===5.15?20.5:w===4&&d===5?20.5:
      w===.81&&d===.81?20.05:w===1.29&&d===1.46?1.06:4.4;
    api.block(x,z,w,d,yaw,{minY:-.24,maxY:top,gradeAnchor:[0,0]});
  }};
}
// Subtract the enclosed shaft only from horizontal skins and plate fans.
// Sutherland–Hodgman pieces preserve orientation and interpolate each UV.
// The aperture stays inside the masonry; the exterior fascias remain intact.
export function clipCore(target,points,uv){
  const y=points[0][1];
  if(y<4.12||y>20.517||points.some(v=>Math.abs(v[1]-y)>.000001))return false;
  const planes=[[0,-24.95,1],[0,-21.05,-1],[2,9.55,1],[2,14.45,-1]];
  for(const [axis,offset,dir] of planes)
    if(points.every(v=>dir*(v[axis]-offset)<=1e-7))return false;
  let poly=points.map((p,i)=>[...p,uv[2*i],uv[2*i+1]]);
  const put=vs=>{
    if(vs.length<3)return;
    const l=vs[0];
    for(let i=1;i<vs.length-1;i++){
      const b=vs[i],c=vs[i+1];
      if(Math.abs((b[0]-l[0])*(c[2]-l[2])-(b[2]-l[2])*(c[0]-l[0]))<1e-6)continue;
      const n=target.p.length/3;
      for(const v of [l,b,c]){target.p.push(v[0],v[1],v[2]);target.uv.push(v[3],v[4]);}
      target.idx.push(n,n+1,n+2);
    }
  };
  for(const [axis,offset,dir] of planes){
    const inside=[],outside=[];
    for(let i=0;i<poly.length;i++){
      const a=poly[i],b=poly[(i+1)%poly.length];
      const u=dir*(a[axis]-offset),v=dir*(b[axis]-offset);
      if(u>=0)inside.push(a);
      if(u<=0)outside.push(a);
      if(u*v<0){
        const t=u/(u-v),cut=a.map((c,j)=>c+(b[j]-c)*t);
        inside.push(cut);outside.push(cut);
      }
    }
    put(outside);poly=inside;if(poly.length<3)break;
  }
  return true;
}
export const corePost=(x,z)=>x< -20.76&&x> -25.25&&z>9.22&&z<14.78;

// DSA confirms exit staircases and L6. This six-return west core is an
// illustrative game connection; its location/signs are not access directions.
export function buildWestStairs(T,api,parent,{firedClay,concrete}){
  const count=emitSkySurfaces(api),H=SKY.heights,roof=SKY.roof;
  const shell=sportKit(T,parent,'Sky Field · west link');
  const kit=sportKit(T,parent,'Sky Field · return stair');
  const {box:B,beam,sign}=kit;
  const lamp=(x,y,z,w,d)=>B(x,y,z,w,.037,d,0xffe9c5,0,0,0,kit.glowing);
  const enclosure=(x,z,w,d,minY,maxY)=>{
    if(!api.support&&minY>1.76)return;
    api.block(x,z,w,d,0,{minY,maxY});
  };
  const C=0xc9c7b8,rail=0x839590,brick=0xbb785c,coal=0x354343,lemon=0xf2c668,cream=0xf1eee1;
  const shellWall=(x,z,w,d,y0,y1,material,color=0xffffff)=>{
    shell.box(x,(y0+y1)/2,z,w,y1-y0,d,color,0,0,0,material);
    enclosure(x,z,w,d,y0,y1);
  };
  // Keep the V6 4 × 5 west core, its external slit and screen. No other core,
  // infill wall or floor opens onto the return stair.
  for(const z of [9.575,14.425])shellWall(-23,z,4,.15,-.04,roof+2.85,firedClay);
  shellWall(-21.075,12.63,.15,3.74,-.04,roof+2.85,firedClay);
  shellWall(-21.075,10.205,.15,1.11,2.54,roof,firedClay);
  shellWall(-21.075,10.205,.15,1.11,roof+2.54,roof+2.85,concrete);
  shell.box(-23,roof+2.93,12,4.19,.19,5.26,0xc2bfb0);
  shell.box(-23,roof+3.04,12,4.26,.049,5.32,0x697978);
  // Tall west slits open to the existing screened rim. Continuous collision
  // remains at the wall, not at a distant invisible boundary.
  enclosure(-24.925,12,.15,5,-.04,roof+2.82);
  for(const [z,d] of [[10.06,1.12],[13.94,1.12]])shell.box(-24.925,11.65,z,.15,23.43,d,0xffffff,0,0,0,firedClay);
  for(let i=0;i<H.length;i++){
    const y=H[i],top=i===6?roof+2.85:H[i+1];
    shell.box(-24.925,y+.57,12,.15,1.16,2.76,0xffffff,0,0,0,firedClay);
    shell.box(-24.925,top-.19,12,.15,.38,2.76,0xd3d0c4);
    for(let j=-4;j<=4;j++)B(-24.917,(y+1.1+top-.3)/2,12+j*.323,.085,top-y-1.4,.055,0x7c8d84,0,0,0,kit.dark);
    for(const h of [1.13,1.66,2.23])B(-24.916,y+h,12,.072,.047,2.78,0x7b8985,0,0,0,kit.dark);
  }
  // Final slab lip and metal jambs frame each end, separated from headroom.
  for(const y of [.039,roof]){
    for(const z of [9.672,10.755])shell.box(-20.96,y+1.245,z,.128,2.49,.047,0x697b77);
    shell.box(-20.96,y+2.49,10.21,.15,.08,1.165,0x829190);
    shell.box(-20.968,y+.005,10.21,.28,.013,1.16,0xd6bd77);
    shell.sign(-20.943,y+1.65,11.79,1.65,.563,Math.PI/2,
      y<1?'SKY FIELD   ↑':'BAYU WALK   ↓',y<1?'L6   /   GAME ROUTE':'G    /    GAME ROUTE');
    shell.sign(-20.942,y+1.63,13.357,.75,.79,Math.PI/2,y<1?'G':'6','',{number:true,bare:true,bg:'#a04031'});
  }
  // Visible at the junction without intruding on the axial Bayu walk.
  shell.box(-20.09,3.14,4.94,2.79,.56,.082,0x263933);
  shell.sign(-20.09,3.142,4.895,2.78,.54,Math.PI,'SKY FIELD    ↑','L6    /    GAME ROUTE');
  shell.sign(-20.09,3.142,4.984,2.78,.54,0,'BAYU WALK    ↑','G    /    ARENA');
  for(const dx of [-1.12,1.12])shell.box(-20.09+dx,3.805,4.94,.028,.835,.028,0x697b74);
  // A short return board at Bayu's western cross passage catches a player
  // before they walk past the turn. Everything sits above normal headroom.
  shell.box(-9.46,3.035,0,.068,.51,2.56,0x263933);
  shell.sign(-9.416,3.035,0,2.55,.508,Math.PI/2,'SKY FIELD    ↑','L6    /    WEST LINK');
  shell.sign(-9.504,3.035,0,2.55,.508,-Math.PI/2,'BAYU WALK   ↑','G    /    ARENA');
  for(const dz of [-1.06,1.06])shell.box(-9.46,3.546,dz,.027,.527,.027,0x697b74);
  // Recessed mineral finish; broad painted bands aid floor identification.
  const nosing=kit.map('non-slip terrazzo',(g,w,h)=>stipple(g,w,h,'#cccac0',.18),192,128,{roughness:.83});
  const treads=ki=>ki%2===0?0xbebbb2:0xb9bab1;
  const slopeEnd=SKY.run/2;
  for(const r of skySteps()){
    const {x,level,k,y0,y1,dz,risers}=r,span=SKY.run/risers,rise=(y1-y0)/risers;
    const z0=12-dz*slopeEnd;
    for(let j=0;j<risers;j++){
      const z=z0+dz*(j+.5)*span,y=y0+(j+.5)*rise;
      B(x,y-.102,z,1.813,.204,span+.0006,treads(j));
      B(x,y+.003,z-dz*(span*.5-.029),1.801,.007,.046,j===0||j===risers-1?lemon:coal);
    }
    // A continuous sloping soffit closes the stepped underside.
    B(x,(y0+y1)/2-.199,12,1.807,.135,Math.hypot(SKY.run,y1-y0)+.026,0xc1c2b7,0,0,-Math.atan2(dz*(y1-y0),SKY.run));
    for(const offset of [-.788,.788]){
      const sx=x+offset,yA=y0+1.005,yB=y1+1.005;
      enclosure(sx,r.z,.053,SKY.run,y0-.01,y1+1.035);
      beam([sx,yA,z0],[sx,yB,12+dz*slopeEnd],.053,rail);
      beam([sx,yA-.429,z0],[sx,yB-.429,12+dz*slopeEnd],.032,rail);
      for(let j=0;j<=4;j++){
        const t=j/4;
        B(sx,y0+(y1-y0)*t+.498,z0+dz*SKY.run*t,.036,1.024,.036,rail,0,0,0,kit.dark);
      }
    }
    if(k%2===1){
      const z=13.845,marked=level+1;
      B(-23,y0-.087,z,3.77,.174,1.308,nosing.map?0xffffff:C,0,0,0,nosing);
      for(const h of [1.03,1.23])B(-23,y0+h,14.329,3.697,.048,.022,h<1.2?0x7b8276:0xa88056);
      sign(-23,y0+1.65,14.31,2.93,.55,Math.PI,'SKY FIELD   →','L'+level+'   /   L'+marked+'      ·      BAYU WALK   ←');
      lamp(-23,y0+2.516,z,1.26,.089);
      B(-23,y0+2.557,z,1.36,.063,.124,coal);
    }
  }
  for(let i=0;i<H.length;i++){
    const y=H[i];
    if(i>0)B(-23,y-.087,10.155,3.81,.174,1.308,nosing.map?0xffffff:C,0,0,0,nosing);
    else B(-23,.045,10.155,3.81,.009,1.308,C);
    const accent=i===0?0x647c70:i===6?0x2d657d:0x9f5447;
    B(-23,y+.83,9.666,3.68,.151,.03,accent);
    B(-23,y+.715,9.666,3.68,.039,.03,accent);
    B(-23,y+.15,9.671,3.68,.194,.036,0x777c72);
    sign(-23.93,y+1.55,9.704,1.061,1.154,0,i===0?'G':String(i),'',{number:true,bare:true,bg:i===6?'#236079':'#963e30'});
    sign(-22.127,y+1.61,9.704,1.997,.51,0,i===6?'SKY FIELD  →':i===0?'BAYU WALK  →':'SKY FIELD  →',i===6?'L6    /    TRACK + PITCH':i===0?'G   /   ARENA':'BAYU WALK   ←');
    lamp(-23,y+2.57,10.226,1.51,.087);
    B(-23,y+2.612,10.226,1.61,.059,.12,coal);
    if(i>0&&i<6){
      B(-21.159,y+1.16,10.223,.014,2.319,1.092,0x505e5b);
      B(-21.192,y+1.05,10.223,.045,.066,.965,0xa8a89c);
      sign(-21.181,y+1.65,10.223,.84,.257,-Math.PI/2,'STAFF ONLY','',{bare:true,bg:'#343e3d'});
    }
  }
  // Physically close the void at both extreme landings. Inter-floor landings
  // are continuous, but there is no passage under the leaf or through a rail.
  B(-23.942,1.116,10.869,1.823,2.236,.115,coal);
  for(let j=0;j<6;j++)B(-23.942,.38+j*.24,10.793,1.604,.066,.052,0x53615d);
  enclosure(-23.942,12.591,1.883,3.56,-.04,2.241);
  enclosure(-23,12,.234,SKY.run,-.04,roof+1.04);
  B(-23.0,10.603,12,.075,21.22,SKY.run,0xbebdb4);
  for(const h of [.25,.59,1])B(-22.036,roof+h,10.85,1.888,.043,.045,rail);
  for(const x of [-22.921,-22.03,-21.202])B(x,roof+.498,10.85,.047,1,.046,rail);
  enclosure(-22.04,10.85,1.886,.06,roof-.08,roof+1.09);
  shell.end();kit.end();
  return {count,arrival:SKY_ARRIVAL,shell:shell.root,detail:kit.root};
}

