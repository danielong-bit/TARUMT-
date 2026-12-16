// Rendering can be suspended by the browser without reloading the campus.
// Hold all inputs until the player explicitly resumes on a restored canvas.
export function bindGraphicsRecovery(canvas,{pause,restored,initiallyLost=false}){
 let lost=false;
 canvas.addEventListener('webglcontextlost',event=>{
  event.preventDefault();
  if(lost)return;
  lost=true;
  pause();
 });
 canvas.addEventListener('webglcontextrestored',()=>{
  if(!lost)return;
  lost=false;
  restored();
 });
 if(initiallyLost){lost=true;pause();}
 return {lost:()=>lost};
}
