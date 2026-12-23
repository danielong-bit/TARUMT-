import {Muxer,ArrayBufferTarget} from 'mp4-muxer';
import {saveFile} from './tools.mjs';
const fps=24;
const config={codec:'avc1.42001f',width:1024,height:768,bitrate:5500000,framerate:fps,avc:{format:'avc'}};

export async function canEncode(){
 try{return !!(window.VideoFrame&&(await VideoEncoder.isConfigSupported(config)).supported);}
 catch{return false;}
}

// Give each rendered frame its own media time. An expensive scene may slow
// the export, but never makes the recorded camera skip across the campus.
export function fixedMovie(source,seconds,done){
 const target=new ArrayBufferTarget();
 const muxer=new Muxer({target,video:{codec:'avc',width:1024,height:768,frameRate:fps},fastStart:'in-memory'});
 const canvas=document.createElement('canvas');
 canvas.width=1024;canvas.height=768;
 const g=canvas.getContext('2d',{alpha:false});
 let n=0,ended=false,failed=false;
 const total=seconds*fps,stamp=i=>Math.round(i*1e6/fps);
 const encoder=new VideoEncoder({
  output(chunk,meta){muxer.addVideoChunk(chunk,meta);},
  error(){failed=true;}
 });
 encoder.configure(config);
 return {
  get fraction(){return failed?1:Math.min(1,n/(total-1));},
  draw(){
   if(ended||n===total||failed||encoder.encodeQueueSize>8)return;
   const w=Math.min(source.width,source.height*4/3),h=w*.75;
   g.drawImage(source,(source.width-w)/2,(source.height-h)/2,w,h,0,0,1024,768);
   const frame=new VideoFrame(canvas,{timestamp:stamp(n),duration:stamp(n+1)-stamp(n)});
   try{encoder.encode(frame,{keyFrame:n%48===0});n++;}
   catch{failed=true;}finally{frame.close();}
  },
  async stop(save){
   if(ended)return;
   ended=true;
   try{
    if(save&&!failed&&n){
     await encoder.flush();muxer.finalize();
     saveFile(new Blob([target.buffer],{type:'video/mp4'}),'Flight.mp4');done(true);
    }else done(false);
   }catch{done(false);}
   finally{if(encoder.state!=='closed')encoder.close();}
  }
 };
}
