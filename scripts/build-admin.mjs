// Build the real 3D Owner Studio (TAR_OWNER=1) into gitignored release/admin.html
// without touching dist/ or play/index.html.
import {execFileSync} from 'node:child_process';
import {readFile,writeFile,mkdir,rm} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';

const root=new URL('../',import.meta.url);
const outDir=new URL('../dist-admin/',import.meta.url);
const releaseDir=new URL('../release/',import.meta.url);
const viteBin=fileURLToPath(new URL('../node_modules/vite/bin/vite.js',import.meta.url));

try{
 execFileSync(process.execPath,[viteBin,'build','--outDir','dist-admin','--emptyOutDir'],{
  cwd:fileURLToPath(root),
  env:{...process.env,TAR_OWNER:'1'},
  stdio:'inherit'
 });

 let html=await readFile(new URL('index.html',outDir),'utf8');
 html=html.replace('</head>','<!-- mp4-muxer\n'+await readFile(new URL('MP4-MUXER-LICENSE.txt',root),'utf8')+'-->\n</head>');
 const moduleTag=html.match(/<script type="module"[^>]+src="[^"]+"><\/script>/)[0];
 const themeTag=html.match(/<link rel="stylesheet"[^>]+href="[^"]+">/)[0];
 html=html.replace(moduleTag,'').replace(themeTag,'')
  .replace('<section id="campus-portal"',themeTag+'\n<section id="campus-portal"')
  .replace('</body>',moduleTag+'</body>');
 assert(html.indexOf('<dialog id="loading-view"')>0&&html.indexOf('</dialog>')<html.indexOf(themeTag));

 const template=html.replace(/<script type="module"[^>]+src="[^"]+"><\/script>/,'<!--game-->')
  .replace(/<link rel="stylesheet"[^>]+href="[^"]+">/,'<!--theme-->');
 assert(template.includes('<!--game-->')&&template.includes('<!--theme-->'));
 html=html.replace('</head>',()=>'<meta name="tarumt-template" content="'+encodeURIComponent(template)+'"></head>');

 const scripts=[...html.matchAll(/<script type="module"[^>]+src="([^"]+)"><\/script>/g)];
 assert.equal(scripts.length,1,'Expected one owner module entry');
 for(const [tag,file] of scripts){
  const js=await readFile(new URL(file,outDir),'utf8');
  html=html.replace(tag,()=>'<script type="module">'+js.replace(/<\/script/ig,'<\\/script')+'<\/script>');
 }
 const styles=[...html.matchAll(/<link rel="stylesheet"[^>]+href="([^"]+)">/g)];
 assert(styles.length,'Missing stylesheet');
 for(const [tag,file] of styles){
  const css=await readFile(new URL(file,outDir),'utf8');
  for(const [,ref] of css.matchAll(/url\(\s*["']?([^"'\s)]+)/gi))
   assert(/^(?:data:|#)/i.test(ref),'CSS asset was not embedded: '+ref);
  assert(!/@import\s/i.test(css),'The owner stylesheet must not import anything');
  html=html.replace(tag,()=>'<style id="tarumt-theme">'+css+'</style>');
 }

 await mkdir(releaseDir,{recursive:true});
 const dest=new URL('admin.html',releaseDir);
 await writeFile(dest,html);
 console.log('Owner Studio HTML:',Buffer.byteLength(html),'bytes;',createHash('sha256').update(html).digest('hex'));
}finally{
 await rm(outDir,{recursive:true,force:true}).catch(()=>{});
}
