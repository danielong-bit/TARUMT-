export function aerialPath(T,mode,points,height){
 const tilt=.77,d=height/Math.sin(tilt);
 if(mode==='orbit')return t=>({x:-44,z:-17,t:tilt,a:-.17+t*Math.PI*2,d});
 const targets=mode==='west'?[[-19,54],[-15,14],[-54,-4],[-113,11],[-170,-4],[-115,-41],[-54,-72],[1,-18]]:
  mode==='east'?[[-56,-72],[66,-93],[166,-113],[256,-110],[331,-38],[284,2],[222,63]]:points;
 if(targets.length<2)return null;
 const curve=new T.CatmullRomCurve3(targets.map(([x,z])=>new T.Vector3(x,0,z)));
 return t=>{
  const q=curve.getPointAt(t);
  return {x:q.x,z:q.z,t:tilt,a:-.26+t*.52,d};
 };
}
