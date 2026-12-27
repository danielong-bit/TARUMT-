import {Muxer,ArrayBufferTarget} from 'mp4-muxer';
import {saveFile} from './tools.mjs';

const fps=24,config={codec:'avc1.42001f',width:1024,height:768,bitrate:8000000,framerate:fps,latencyMode:'quality',avc:{format:'avc'}};
export async function canEncode(){try{return !!(window.VideoFrame&&(await VideoEncoder.isConfigSupported(config)).supported);}catch{return false;}}
export function fixedMovie(source,seconds,done){
 const target=new ArrayBufferTarget(),muxer=new Muxer({target,video:{codec:'avc',width:1024,height:768,frameRate:fps},fastStart:'in-memory'});
 const c=document.createElement('canvas');c.width=1024;c.height=768;
 const g=c.getContext('2d',{alpha:false}),total=seconds*fps,stamp=i=>Math.round(i*1e6/fps);
 let n=0,written=0,ended=false,failed=false;
 const enc=new VideoEncoder({output(ch,m){muxer.addVideoChunk(ch,m);written++;},error(){failed=true;}});
 enc.configure(config);
 return {
  get complete(){return failed||n===total;},
  get fraction(){return failed?1:Math.min(1,n/(total-1));},
  draw(){
   if(ended||n===total||failed||enc.encodeQueueSize>8)return;
   const w=Math.min(source.width,source.height*4/3),h=w*.75;
   g.drawImage(source,(source.width-w)/2,(source.height-h)/2,w,h,0,0,1024,768);
   const frame=new VideoFrame(c,{timestamp:stamp(n),duration:stamp(n+1)-stamp(n)});
   try{enc.encode(frame,{keyFrame:n%48===0||n===total-1});n++;}catch{failed=true;}finally{frame.close();}
  },
  async stop(save){
   if(ended)return;ended=true;
   try{
    if(save&&!failed&&n){await enc.flush();if(failed||written!==n)return done(false);muxer.finalize();saveFile(new Blob([target.buffer],{type:'video/mp4'}),'Flight.mp4');done(true);}
    else done(false);
   }catch{done(false);}finally{if(enc.state!=='closed')enc.close();}
  }
 };
}
