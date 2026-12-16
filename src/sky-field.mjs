import {SKY,skyPath,skyMetrics} from './sports-plan.mjs';
import {sportKit,stipple} from './sports-kit.mjs';
import {buildWestStairs} from './arena-vertical.mjs';

const {atan2,hypot}=Math;
const pearl=0xf6f0db,yellow=0xf0b431,steel=0x9ca4a0;
export {stipple};
export {skyPaint} from './sky-paint.mjs';

// Additional physical and painted detail at the ORIGINAL V6 scale. No
// overlays of fetched photos, fitted access survey or second floating deck.
export function buildSkyField(T,api,parent,{firedClay,concrete,path}){
  const stair=buildWestStairs(T,api,parent,{firedClay,concrete});
  const skin=sportKit(T,parent,'Sky Field · trackside');
  const {box:B,quad,floor,beam}=skin;
  const H=SKY.slab;
  let guards=0;
  const block=(x,z,w,d,yaw,minY,maxY)=>{
    if(!api.support)return;
    api.block(x,z,w,d,yaw,{minY,maxY});
  };
  // The 64 colliders coincide with the V6 ball-stop net chords. Match the
  // actual endpoints, not a polygon scaled up to a rectangular bounding box.
  for(let i=0;i<64;i++){
    const [x,z]=skyPath(i),[u,v]=skyPath(i+1),len=hypot(u-x,v-z),yaw=atan2(z-v,u-x);
    const [a,b]=path(i,SKY.net);if(hypot(a-x,b-z)>1e-5)throw Error('Arena rim changed; realign Sky Field');
    const X=(u+x)/2,Z=(z+v)/2;
    block(X,Z,len+.042,.139,yaw,H-.04,H+3.22);
    B(X,H+.128,Z,len+.019,.198,.139,i%4===0?0x87918a:0x9faba8,yaw);
    B(X,H+.634,Z,len+.012,.042,.042,0x697d7c,yaw,0,0,skin.dark);
    B(X,H+1.154,Z,len+.012,.054,.076,0x75817e,yaw,0,0,skin.dark);
    B(x,H+.528,z,.072,.97,.076,steel,yaw,0,0,skin.dark);
    guards++;
  }
  // The covered stand is scenery, not a floor. Separately bound its rear
  // structure, floodlight masts and goal nets so the flanks remain walkable.
  block(23.35,0,6.36,28,0,H,H+2.74);
  for(let k=-3;k<=3;k++)block(27.19,k*4.85,.19,.19,0,H,H+4.76);
  for(const x of [-23,23])for(const z of [-24.9,24.9]){
    block(x,z,.35,.35,0,H,H+8.2);
    B(x,H+.268,z,.38,.496,.38,steel);
    B(x,H+.516,z,.413,.037,.413,0x6f726b);
    B(x,H+1.31,z,.245,.064,.245,pearl);
  }
  const net=skin.map('goal mesh',(g,w,h)=>{
    g.fillStyle='rgba(239,241,226,.95)';
    for(let i=0;i<8;i++){g.fillRect(0,16*i,w,1.7);g.fillRect(16*i,0,1.7,h);}
  },128,128,{alphaTest:.32,side:T.DoubleSide});
  // Nets cover the two V6 frames, under their existing crossbars. Their
  // perimeter is obstructed even without an alpha texture at CPU bake time.
  for(const s of [-1,1]){
    const front=18.75*s,back=19.62*s,top=19.24*s;
    const gy=H+.026,ty=H+.99;
    block(0,s*19.19,2.731,.94,0,H,H+1.12);
    quad([-1.33,gy,back],[1.33,gy,back],[1.33,ty,top],[-1.33,ty,top],0xffffff,net,[0,0,3,0,3,1,0,1]);
    quad([-1.33,ty,top],[1.33,ty,top],[1.33,ty,front],[-1.33,ty,front],0xffffff,net,[0,0,3,0,3,.5,0,.5]);
    for(const sign of [-1,1]){
      const x=sign*1.33;
      quad([x,gy,front],[x,gy,back],[x,ty,top],[x,ty,front],0xffffff,net);
      beam([x,gy,front],[x,gy,back],.039,pearl);
      beam([x,ty,front],[x,ty,top],.039,pearl);
      beam([x,ty,top],[x,gy,back],.028,pearl);
      const poleX=sign*11.995;
      B(poleX,H+.36,front,.023,.676,.023,yellow);
      B(poleX-.082*sign,H+.621,front,.167,.133,.017,0xe6ba47);
    }
    beam([-1.33,gy,back],[1.33,gy,back],.033,pearl);
    beam([-1.33,ty,top],[1.33,ty,top],.033,pearl);
    // Side rails and access stripes on the old tier ends.
    for(const offset of [0,.468]){
      beam([20.36,H+1.706+offset,s*13.95],[26.34,H+3.63+offset,s*13.95],.045,steel);
    }
    for(let i=0;i<7;i++){
      const x=20.65+i*.90,y=H+1.22+.291*i;
      B(x,y+.502,s*13.95,.042,.998,.042,steel);
      for(const aisle of [2.713,8.13]){
        floor(x-.432,s*aisle,.052,.55,y+.008,0xefbf59);
      }
    }
  }

  // Two-part moulded seats, fixed distribution of red and blue shells.
  for(let row=0;row<7;row++){
    const x=20.65+row*.90,y=H+1.22+row*.291;
    for(let group=-2;group<=2;group++){
      for(let seat=-4;seat<=4;seat++){
        const z=group*5.42+seat*.529;
        const index=Math.abs(312*seat+41*group+73*row+13*seat*row+group*row)%13;
        const tone=[0xe32830,0xc31d32,0xcb263a,0xde3538,0x2667a6,0x086ab1,0x235c96,0x1c628f,0x1d508d,0x2b78aa,0x364f6e,0x416c8e,0x284154][index];
        B(x+.244,y+.335,z,.078,.386,.446,tone,0,-.139,0,skin.dark);
        B(x+.01,y+.145,z,.466,.141,.446,tone,0,0,0,skin.dark);
      }
    }
  }
  skin.end();
  // The lower stair can be seen from inside the colonnade; the upper kit
  // only needs drawing at roof height. Floors and safety volumes never cull.
  function update(player){
    const near=player==null||Math.hypot(player.x+23,player.z-12)<21;
    stair.detail.visible=near;
    skin.root.visible=!player||(((player.y??0)-parent.position.y)>14&&Math.hypot(player.x,player.z)<85);
  }
  return {count:stair.count,guards,arrival:stair.arrival,metrics:skyMetrics(),update};
}

