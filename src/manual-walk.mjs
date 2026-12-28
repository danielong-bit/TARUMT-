// Match the route follower's 120 Hz collision checks. Cap catch-up to
// 150 ms after a stall, while still supporting sustained play at 5 FPS.
const hz=120, step=1/hz, maxMs=150;
const accelerate=1-Math.exp(-16*step),brake=1-Math.exp(-30*step),reverse=1-Math.exp(-24*step);

export function createManualWalk(mover){
 let fraction=0,vx=0,vz=0;
 return {
  get moving(){return Math.abs(vx)>.01||Math.abs(vz)>.01;},
  reset(){fraction=vx=vz=0;},
  advance(p,elapsedMs,inX,inZ,reduce){
   if(!Number.isFinite(elapsedMs)||elapsedMs<=0)return 0;
   fraction+=(elapsedMs<=210?elapsedMs:maxMs)*hz/1000;
   const ticks=Math.floor(fraction+1e-9);
   fraction-=ticks;
   const idle=!inX&&!inZ;
   for(let i=0;i<ticks;i++){
    if(idle&&Math.abs(vx)<.01&&Math.abs(vz)<.01){vx=vz=0;break;}
    const ease=reduce?1:idle?brake:vx*inX+vz*inZ<0?reverse:accelerate;
    vx+=(inX-vx)*ease;
    vz+=(inZ-vz)*ease;
    mover.move(p,vx*step,vz*step,step);
   }
   // Footsteps and NPCs need the simulated duration, even on slow frames.
   return ticks*step;
  }
 };
}
