export const lectureMap=Object.freeze([[1,254.41,583.82],[4,300.44,583.82],[2,254.41,547.56],[3,300.44,547.56],[5,254.41,481.52],[8,300.44,481.52],[6,254.41,445.25],[7,300.44,445.25]].map(Object.freeze));
export const dk2Roof=Object.freeze({w:9.911,d:8.365,zOffset:-.855});
export const lectureShellPlan=id=>{const hw=3.916,hd=id===3?3.059:id===1||id===4?2.393:3.795;return{hw,hd,roofW:2*hw+.708,roofD:2*hd+.752};};
export const lectureFootprints=pm=>lectureMap.map(([id,px,py])=>{const [x,z]=pm(px,py),{roofW,roofD}=lectureShellPlan(id);return{id,label:"DK "+id,x,z:z+(id===2?dk2Roof.zOffset:0),w:id===2?dk2Roof.w:roofW,d:id===2?dk2Roof.d:roofD};});
