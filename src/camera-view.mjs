// Perspective camera field of view is vertical in Three.js. At a tall
// aspect ratio that otherwise leaves a very narrow horizontal view.
const rad=Math.PI/180;
export function campusCameraFov(width,height,{touch=false}={}){
 if(!Number.isFinite(width)||!Number.isFinite(height)||width<=0||height<=0)return 60;
 const base=touch||width<600?67:60;
 if(!touch||width>=height)return base;
 const aspect=width/height;
 // Preserve 43° of horizontal view where practical, bounded to avoid a
 // fish-eye feel on unusually tall phones or split-screen windows.
 const needed=2*Math.atan(Math.tan(21.5*rad)/aspect)/rad;
 return Math.min(86,Math.max(base,needed));
}
