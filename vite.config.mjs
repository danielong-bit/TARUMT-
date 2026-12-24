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
   return html.replace('<!--campus-loading-css-->',()=>'<style>'+inline('loading.css')+'</style>')
    .replace('<!--campus-logo-->',()=>inline('tar-umt.svg'));
  }
 }],
 base:'./',assetsInclude:['**/*.glb'],
 define:{
  __QA__:JSON.stringify(process.env.TAR_QA==='1'),
  __CAMPUS_PREVIEWS__:JSON.stringify(previews)
 },
 build:{target:'es2022',assetsInlineLimit:2000000,cssCodeSplit:false,rollupOptions:{output:{inlineDynamicImports:true}}}
});
