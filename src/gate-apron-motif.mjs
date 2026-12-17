// Decorative light-coloured paving on the existing Gate 1 approach.
// The front-on and oblique references establish the inset angular edges,
// not the exact number of corners or surveyed plan dimensions.
// End curves are shared; the long edges are offset rather than mirrored.
const near=[[0,0],[.90,.021],[1.45,.068],[1.96,.121],[2.35,.181]];
const far=[[2.51,.811],[2.39,.879],[1.84,.936],[.86,.980],[0,1]];
const arenaEdge=[...near,[2.48,.235],[1.47,.247],[2.51,.340],[1.51,.363],
 [2.54,.472],[1.56,.493],[2.55,.625],[1.54,.642],...far];
const westEdge=[...near,[2.49,.306],[1.48,.322],[2.52,.431],[1.53,.454],
 [2.54,.582],[1.54,.601],[2.54,.701],[1.57,.724],...far];

export function buildGateApronMotif(T,material,gx,gz){
 const skin=new T.BufferGeometry();
 const outline=[...arenaEdge,...westEdge.slice(1,-1).reverse().map(([x,t])=>[-x,t])].map(([x,t])=>[x,4.45+9.25*t]);
 skin.setAttribute('position',new T.Float32BufferAttribute(outline.flatMap(([x,z])=>[x,.103,z]),3));
 skin.setAttribute('uv',new T.Float32BufferAttribute(outline.flatMap(([x,z])=>[(x+2.62)/5.24,(z-4.45)/9.25]),2));
 // Ear clipping accommodates the inward turns and leaves no triangles
 // across the adjoining terracotta strips.
 const faces=T.ShapeUtils.triangulateShape(outline.map(([x,z])=>new T.Vector2(x,z)),[]);
 const top=faces.map(([a,b,c])=>{
  const P=outline[a],Q=outline[b],R=outline[c];
  return (Q[0]-P[0])*(R[1]-P[1])-(Q[1]-P[1])*(R[0]-P[0])>0?[a,c,b]:[a,b,c];
 });
 skin.setIndex(top.flat());skin.computeVertexNormals();
 const motif=new T.Mesh(skin,material);motif.position.set(gx,0,gz);motif.name='Gate 1 / angular pale apron paving';
 motif.receiveShadow=true;motif.userData.gradeSurface=true;return motif;
}
