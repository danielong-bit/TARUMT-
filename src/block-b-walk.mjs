import {roadWriter} from './campus-packs/campus-road-geometry.mjs';

// Modeled pedestrian links, not a survey or a claim about real access.
const freezePath=points=>Object.freeze(points.map(p=>Object.freeze(p)));
export const BLOCK_B_VIEW=Object.freeze({p:Object.freeze([-120.36,31.90]),yaw:-Math.PI/2,pitch:.06});
export const BLOCK_AB_LINK=freezePath([[-127.25,50.40],[-134.31,50.40],[-134.31,39.402],[-120.36,39.402],[-120.36,31.90]]);
export const BLOCK_B_PORCH=freezePath([BLOCK_B_VIEW.p,[-119.02,31.90]]);
export const BLOCK_B_TO_RIMBA=freezePath([BLOCK_B_VIEW.p,[-120.36,25.46],[-120.36,18.891],[-113.10,18.891],[-113.10,15.25]]);

// Finish a missing bit of modeled paving, with no new raised collision
// surfaces in the through route. Sample the actual terrain at each slab.
export function installBlockBWalk(T,a,grade){
 const area=new T.Group();area.name='Block B · public through-walk details';a.scene.add(area);
 const w=roadWriter(T,{scene:area,lite:a.lite},{cell:32});
 const colors=[0xb7aa99,0xb2a59b,0xa99e91,0xbfb3a1,0xb8b1a0];
 const face=(x,z,u,v,y,color)=>w.face([[x,z],[x,v],[u,v],[u,z]].map(([px,pz])=>[px,grade(px,pz)+y,pz]),color);
 const paving=(x0,z0,x1,z1)=>{
  const rows=Math.ceil((z1-z0)/.284),cols=Math.ceil((x1-x0)/.408);
  const dx=(x1-x0)/cols,dz=(z1-z0)/rows;
  for(let j=0;j<rows;j++){
   const z=z0+j*dz;
   for(let i=0;i<cols;i++)face(x0+i*dx,z,x0+(i+1)*dx,z+dz,.065,0x837c6f);
   for(let i=-1;i<=cols;i++){
    const raw=x0+(i+.5*(j%2))*dx;
    const a=Math.max(x0,raw+.009),b=Math.min(x1,raw+dx-.009);
    if(b-a>.014)face(a,z+.009,b,z+dz-.008,.078,colors[((i+1)*13+j*7)%colors.length]);
   }
  }
 };
 // Keep the higher curb and the existing Block B tiles clear.
 paving(-135.12,38.83,-119.50,39.987);
 paving(-135.12,39.987,-133.50,49.84);
 paving(-135.12,49.84,-128.45,50.963);
 paving(-121.02,38.58,-119.50,38.83);
 // Dark cross-drain strip and edges stay visually flush.
 for(let i=0;i<12;i++){
  const z=40.25+i*.083;
  face(-135.10,z,-135.017,z+.043,.085,0x625e57);
 }
 // Two low garden lights echo the square slatted units in the 2024
 // Rimba photos. Keep the through route clear, with no dynamic lamps.
 const metal=new T.MeshStandardMaterial({color:0x303835,roughness:.69,metalness:.22});
 const lens=new T.MeshStandardMaterial({color:0x726d51,emissive:0x928357,emissiveIntensity:.30,roughness:.56});
 function light(x,z){
  const h=grade(x,z);
  const mesh=(sx,sy,sz,dx,dy,dz,mat=metal)=>{
    const m=new T.Mesh(new T.BoxGeometry(sx,sy,sz),mat);
    m.position.set(x+dx,h+dy,z+dz);m.castShadow=true;area.add(m);
  };
  mesh(.226,.075,.226,0,.037,0);
  mesh(.159,.407,.159,0,.2515,0);
  mesh(.147,.12,.147,0,.515,0,lens);
  for(const y of [.471,.511,.551])mesh(.198,.018,.198,0,y,0);
  const cap=new T.Mesh(new T.ConeGeometry(.139,.084,4),metal);
  cap.position.set(x,h+.612,z);cap.rotation.y=Math.PI/4;cap.castShadow=true;area.add(cap);
  a.block(x,z,.23,.23,0,{minY:h,maxY:h+.66});
 }
 light(-122.10,35.18);
 light(-115.55,19.85);
 // Directional cue on the outside wall; no post or head-height obstacle.
 const [x,z]=[-123.22,40.184],y=grade(x,z);
 a.sign('←  BLOCK B',x,y+1.38,z,.91,.238,{yaw:Math.PI,background:'#394f50',color:'#f2ead8'});
 return w.finish();
}
