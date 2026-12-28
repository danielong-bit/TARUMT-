// Match the route follower's 120 Hz collision checks. Cap catch-up to
// 150 ms so a suspended tab can't teleport the player or flood the CPU.
const hz=120, step=1/hz, maxMs=150;
const accelerate=1-Math.exp(-16*step),brake=1-Math.exp(-23*step);

export function createManualWalk(mover){
 let fraction=0,vx=0,vz=0;
 return {
  get moving(){return Math.abs(vx)>.01||Math.abs(vz)>.01;},
  reset(){fraction=vx=vz=0;},
  advance(p,elapsedMs,inX,inZ,reduce){
   if(!Number.isFinite(elapsedMs)||elapsedMs<=0)return 0;
   fraction+=Math.min(maxMs,elapsedMs)*hz/1000;
   const ticks=Math.floor(fraction+1e-9);
   fraction-=ticks;
   const ease=reduce?1:(inX||inZ?accelerate:brake);
   for(let i=0;i<ticks;i++){
    vx+=(inX-vx)*ease;
    vz+=(inZ-vz)*ease;
    mover.move(p,vx*step,vz*step,step);
   }
   // Footsteps and NPCs need the simulated duration, even on slow frames.
   return ticks*step;
  }
 };
}
