// Keep a thumb resting near the centre still. Preserve full speed at the
// old edge and blend out small sideways errors near each cardinal axis.
export function walkStick(out,x,y){
 const r=Math.hypot(x,y);
 if(r<=6){out.x=out.y=0;return;}
 const gain=Math.min(1,(r-6)/30);
 const axis=n=>Math.sign(n)*Math.max(0,Math.abs(n)/r-.10);
 const sx=axis(x),sy=axis(y),scale=gain/Math.hypot(sx,sy);
 out.x=sx*scale;out.y=sy*scale;
}

export const followTilt=pitch=>Math.max(-1.03,Math.min(.30,pitch*.86-.24));
export function followPitch(pitch,delta){
 // Clamp before applying a delta too, in case a switch from first person
 // or a map arrival supplied a steep angle outside the orbit range.
 const start=followTilt(pitch);
 return (Math.max(-1.03,Math.min(.30,start+delta*.86))+.24)/.86;
}
export function touchTurn(width){
 return Math.min(.0062,Math.max(.004,2.3/width));
}
