// Runtime functions: no compiler, Node.js or Three.js dependency.
// Grid order: x varies fastest. Edges are inclusive. Out-of-bounds queries clamp.
const clamp = (x,min,max) => Math.max(min,Math.min(max,x));
export function sampleProbe(data, timeline, x, z, out=[0,0,0]) {
  const [x0,z0,x1,z1]=data.bounds, [nx,nz]=data.size;
  const u=clamp((x-x0)/(x1-x0),0,1)*(nx-1);
  const v=clamp((z-z0)/(z1-z0),0,1)*(nz-1);
  const i=Math.min(Math.floor(u),nx-2), j=Math.min(Math.floor(v),nz-2);
  const tx=u-i, tz=v-j, a=(i+nx*j)*3, b=a+nx*3;
  const rgb=data.timelines[timeline].rgb;
  for(let c=0;c<3;++c) {
    const row0=rgb[a+c]*(1-tx)+rgb[a+c+3]*tx;
    const row1=rgb[b+c]*(1-tx)+rgb[b+c+3]*tx;
    out[c]=row0*(1-tz)+row1*tz;
  }
  return out;
}
const second = [0,0,0];
export function sampleBlend(data, afterWeight, x, z, out=[0,0,0]) {
  const t=clamp(afterWeight,0,1);
  if(t===1) return sampleProbe(data,'after',x,z,out);
  sampleProbe(data,'present',x,z,out);
  if(t===0) return out;
  sampleProbe(data,'after',x,z,second);
  for(let c=0;c<3;++c) out[c]+=(second[c]-out[c])*t;
  return out;
}
