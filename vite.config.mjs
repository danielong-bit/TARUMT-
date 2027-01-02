import {defineConfig} from 'vite';
import {resolve} from 'node:path';
import {attachFriendRooms,friendsMeta} from './scripts/friend-rooms.mjs';
import {readFileSync,readdirSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
import {campusMedia} from './scripts/campus-media.mjs';

// The same assets must also work in the single-file play/index.html build.
const path=new URL('./public/map-previews/',import.meta.url);
const previews=readdirSync(path).filter(file=>file.endsWith('.webp')).map(file=>
 file.slice(0,-5)+'|data:image/webp;base64,'+readFileSync(new URL(file,path)).toString('base64')
);
export default defineConfig({
 plugins:[{
  name:'tar-umt-gz-glb',
  enforce:'pre',
  resolveId(source,importer){
   if(!source.endsWith('.glb?gz'))return null;
   const file=source.slice(0,-3);
   return '\0gz-glb:'+resolve(importer?resolve(importer,'..'):process.cwd(),file);
  },
  load(id){
   if(!id.startsWith('\0gz-glb:'))return null;
   const gz=gzipSync(readFileSync(id.slice(8)),{level:9}).toString('base64');
   return 'export default '+JSON.stringify('data:application/gzip;base64,'+gz)+';';
  }
 },{
  name:'tar-umt-opening',
  transformIndexHtml(html){
   const inline=file=>readFileSync(new URL('./src/loading/'+file,import.meta.url),'utf8');
   // Embed the existing full Gate 1 logo once in the SVG. No new image
   // requests, resampling, or font dependencies at startup or in drafts.
   const logo=readFileSync(new URL('./src/assets/gate-tar-umt.webp',import.meta.url));
   const mark=inline('tar-umt.svg').replace('../assets/gate-tar-umt.webp','data:image/webp;base64,'+logo.toString('base64'));
   return html.replace('<!--campus-loading-css-->',()=>'<style>'+inline('loading.css')+'</style>')
    .replace('<!--campus-logo-->',()=>mark)
    .replace('<!--campus-sky-->',()=>inline('sky.svg'))
    .replace('<!--campus-horizon-->',()=>inline('skyline.svg'))
    .replace('<!--campus-shuttle-->',()=>inline('shuttle.svg'))
    .replace('<!--campus-kerb-->',()=>inline('kerb.svg'));
  }
 },{
  name:'tar-umt-friends',apply:'serve',
  configureServer(server){
   if(server.httpServer)attachFriendRooms(server.httpServer,{shared:true});
  },
  transformIndexHtml(html,ctx){
   if(ctx.server?.httpServer)return html.replace('<head>','<head>'+friendsMeta);
  },
  configurePreviewServer(server){
   attachFriendRooms(server.httpServer);
   // Preview serves dist files directly, without an HTML transform. Inject the
   // capability only in served responses, never in the downloadable build.
   const path=resolve(server.config.root,server.config.build.outDir,'index.html');
   server.middlewares.use((req,res,next)=>{
    if(!['GET','HEAD'].includes(req.method)||!['/','/index.html'].includes(req.url.split('?')[0]))return next();
    const html=readFileSync(path,'utf8').replace('<head>','<head>'+friendsMeta);
    res.setHeader('Content-Type','text/html; charset=utf-8');
    res.end(html);
   });
  }
 }],
 base:'./',assetsInclude:['**/*.glb'],
 define:{
  __CAMPUS_MEDIA__:JSON.stringify(campusMedia().index),
  __OWNER__:JSON.stringify(process.env.TAR_OWNER==='1'),
  __QA__:JSON.stringify(process.env.TAR_QA==='1'),
  __CAMPUS_PREVIEWS__:JSON.stringify(previews)
 },
 esbuild:{legalComments:'none'},
 // pack.mjs requires one self-contained JS module, including the embedded models.
 // Track growth against its actual offline size budget instead of Vite's web chunk default.
 build:{target:'es2022',chunkSizeWarningLimit:17000,assetsInlineLimit:2000000,cssCodeSplit:false,rollupOptions:{output:{inlineDynamicImports:true}}}
});
