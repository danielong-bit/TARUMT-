// Convert the Vite result into a single offline HTML file. Fail if the build
// started emitting split scripts, styles or preload files we did not embed.
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const dir=new URL('../dist/',import.meta.url),out=new URL('../release/',import.meta.url);
let html=await readFile(new URL('index.html',dir),'utf8');
const scripts=[...html.matchAll(/<script type="module"[^>]+src="([^"]+)"><\/script>/g)];
assert.equal(scripts.length,1,'Expected one offline module entry');
for(const [tag,file] of scripts){
 const js=await readFile(new URL(file,dir),'utf8');
 html=html.replace(tag,()=>'<script type="module">'+js.replace(/<\/script/ig,'<\\/script')+'</script>');
}
const styles=[...html.matchAll(/<link rel="stylesheet"[^>]+href="([^"]+)">/g)];
assert(styles.length,'Missing stylesheet');
for(const [tag,file] of styles){
 const css=await readFile(new URL(file,dir),'utf8');
 for(const [,ref] of css.matchAll(/url\(\s*["']?([^"'\s)]+)/gi))
  assert(/^(?:data:|#)/i.test(ref),'CSS asset was not embedded: '+ref);
 assert(!/@import\s/i.test(css),'The offline stylesheet must not import anything');
 html=html.replace(tag,()=>'<style>'+css+'</style>');
}
const markup=html.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi,m=>m.slice(0,m.indexOf('>')+1))
 .replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi,'');
assert(!/<script\b[^>]*\bsrc\s*=/i.test(markup),'External scripts remain');
for(const [,ref] of markup.matchAll(/<(?:img|source|track|video|audio|iframe|embed)\b[^>]*?\bsrc\s*=\s*["']?([^"'\s>]+)/gi))
 assert(/^data:/i.test(ref),'HTML media was not embedded: '+ref);
assert(!/<link\b[^>]*\brel\s*=\s*["']?(?:stylesheet|modulepreload|preload)\b/i.test(markup),'External stylesheet or preloads remain');

await mkdir(out,{recursive:true});
await writeFile(new URL('TAR-UMT-The-Campus-After.html',out),html);
console.log('Offline HTML:',Buffer.byteLength(html),'bytes;',createHash('sha256').update(html).digest('hex'));
