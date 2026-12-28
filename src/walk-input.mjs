// Keep a thumb resting near the centre still. Preserve full speed at the
// old edge and blend out small sideways errors near each cardinal axis.
export function walkStick(out,x,y){
 const r=Math.hypot(x,y);
 if(!Number.isFinite(r)||r<=6){out.x=out.y=0;return;}
 // Suppress jitter at rest without losing half-throw or full speed.
 const t=Math.min(1,(r-6)/30);
 const gain=t*t*(3-2*t);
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

// Keep taps and slight finger tremor from rotating the camera. Once the
// threshold is crossed, follow every pixel, including tiny corrections.
export function dragLook(drag,e,look){
 if(drag?.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y,touch=e.pointerType==='touch';
 if(touch&&!drag.started&&dx*dx+dy*dy<9)return;
 drag.started=true;
 drag.x=e.clientX;drag.y=e.clientY;
 look(dx,dy,touch);
}
