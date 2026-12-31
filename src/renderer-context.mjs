// r185 internally requests an alpha-capable canvas even when its public
// Renderer alpha option (background clear opacity) defaults to false.
// Match all actual attributes and pass canvas, NOT context, to the renderer.
export function softwareGL(gl){
 if(!gl)return false;
 const ext=gl.getExtension('WEBGL_debug_renderer_info');
 return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(String(gl.getParameter(ext?ext.UNMASKED_RENDERER_WEBGL:gl.RENDERER)));
}
// WebGL exposes a preference, not adapter selection. Retry on a fresh
// canvas so a failed high-performance context cannot pin the fallback.
export function createCampusRenderer(Renderer,{canvas,antialias,preserveDrawingBuffer}){
 const quality={antialias,preserveDrawingBuffer};
 try{
  return new Renderer({...quality,...(canvas?{canvas}:{}),powerPreference:'high-performance'});
 }catch{
  return new Renderer({...quality,powerPreference:'default'});
 }
}
export function probeAttributes(qa=false){
 return {alpha:true,depth:true,stencil:false,antialias:false,premultipliedAlpha:true,
  preserveDrawingBuffer:!!qa,powerPreference:'high-performance',failIfMajorPerformanceCaveat:false};
}
function reusable(gl,requested){
 if(!gl||gl.isContextLost())return false;
 const actual=gl.getContextAttributes();
 return !!actual&&['alpha','depth','stencil','antialias','premultipliedAlpha','preserveDrawingBuffer'].every(k=>actual[k]===requested[k]);
}
// Probe only the desktop/full path. Software keeps its exact non-MSAA
// context; hardware cannot upgrade MSAA on an existing context and uses
// a fresh renderer as before. Do not let probe exceptions block fallback.
export function probeRendererCanvas(qa=false,createCanvas=()=>document.createElement('canvas')){
 let gl=null,software=false,canvas=null,kept=false;
 try{
  canvas=createCanvas();
  const requested=probeAttributes(qa);
  gl=canvas.getContext('webgl2',requested);software=softwareGL(gl);
  if(software&&reusable(gl,requested)){
   canvas.style.display='block';
   kept=true;
   return {software,canvas};
  }
 }catch{/* retain the historical fallback if probing fails */}
 finally{if(gl&&!kept){try{gl.getExtension('WEBGL_lose_context')?.loseContext();}catch{}}}
 return {software,canvas:null};
}
