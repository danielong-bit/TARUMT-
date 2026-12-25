import {defineConfig} from 'vite';
import {readFileSync,readdirSync} from 'node:fs';

// The same assets must also work in the single-file play/index.html build.
const path=new URL('./public/map-previews/',import.meta.url);
const previews=readdirSync(path).filter(file=>file.endsWith('.webp')).map(file=>
 file.slice(0,-5)+'|data:image/webp;base64,'+readFileSync(new URL(file,path)).toString('base64')
);
export default defineConfig({
 plugins:[{
  name:'tar-umt-opening',
  transformIndexHtml(html){
   const inline=file=>readFileSync(new URL('./src/loading/'+file,import.meta.url),'utf8');
   // Embed the existing full Gate 1 logo once in the SVG. No new image
   // requests, resampling, or font dependencies at startup or in drafts.
   const logo=readFileSync(new URL('./src/assets/gate-tar-umt.webp',import.meta.url));
   const mark=inline('tar-umt.svg').replace('../assets/gate-tar-umt.webp','data:image/webp;base64,'+logo.toString('base64'));
   return html.replace('<!--campus-loading-css-->',()=>'<style>'+inline('loading.css')+'</style>')
    .replace('<!--campus-logo-->',()=>mark)
    .replace('<!--campus-horizon-->',()=>inline('skyline.svg'))
    .replace('<!--campus-shuttle-->',()=>inline('shuttle.svg'))
    .replace('<!--campus-kerb-->',()=>inline('kerb.svg'));
  }
 }],
 base:'./',assetsInclude:['**/*.glb'],
 define:{
  __OWNER__:JSON.stringify(process.env.TAR_OWNER==='1'),
  __QA__:JSON.stringify(process.env.TAR_QA==='1'),
  __CAMPUS_PREVIEWS__:JSON.stringify(previews)
 },
 build:{target:'es2022',assetsInlineLimit:2000000,cssCodeSplit:false,rollupOptions:{output:{inlineDynamicImports:true}}}
});
