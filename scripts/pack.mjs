import { readFile, writeFile, mkdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import assert from "node:assert/strict";
const dir = new URL("../dist/", import.meta.url), out = new URL("../release/", import.meta.url); let html = await readFile(new URL("index.html", dir), "utf8");
html=html.replace("</head>","<!-- mp4-muxer\n"+await readFile(new URL("../MP4-MUXER-LICENSE.txt",import.meta.url),"utf8")+"-->\n</head>");
// Vite hoists both tags into <head>. In the one-file build this would put
// megabytes of inline JS ahead of the first visible pixel, even on draft exports.
const moduleTag=html.match(/<script type="module"[^>]+src="[^"]+"><\/script>/)[0];
const themeTag=html.match(/<link rel="stylesheet"[^>]+href="[^"]+">/)[0];
html=html.replace(moduleTag,'').replace(themeTag,'')
 .replace('<section id="campus-portal"',themeTag+'\n<section id="campus-portal"')
 .replace('</body>',moduleTag+'</body>');
assert(html.indexOf('<dialog id="loading-view"')>0 && html.indexOf('</dialog>')<html.indexOf(themeTag));
// Keep the unmodified shell for local owner draft export only; player builds omit
// the 151 KB percent-encoded <head> template so the loading dialog paints sooner.
if (process.env.TAR_OWNER === "1") {
 const template = html.replace(/<script type="module"[^>]+src="[^"]+"><\/script>/, '<!--game-->')
  .replace(/<link rel="stylesheet"[^>]+href="[^"]+">/, '<!--theme-->');
 assert(template.includes('<!--game-->') && template.includes('<!--theme-->'));
 html = html.replace('</head>', () => '<meta name="tarumt-template" content="' + encodeURIComponent(template) + '"></head>');
}
const scripts = [...html.matchAll(/<script type="module"[^>]+src="([^"]+)"><\/script>/g)]; assert.equal(scripts.length, 1, "Expected one offline module entry"); for (const [tag, file] of scripts) {
 let js = await readFile(new URL(file, dir), "utf8");
 // Hosted builds fetch one student at a time. The offline edition embeds
 // the same bytes once per model, leaving GLTF parsing to the NPC queue.
 for(const name of ['mayu','mio']){
  const path='./characters/'+name+'.glb';
  assert.equal(js.split(path).length,2,'Expected one bundled reference to '+path);
  const bytes=await readFile(new URL(path,dir));
  js=js.replace(path,()=> 'data:model/gltf-binary;base64,'+bytes.toString('base64'));
 }
 html = html.replace(tag, () => '<script type="module">' + js.replace(/<\/script/ig, "<\\/script") + "<\/script>");
}
const styles = [...html.matchAll(/<link rel="stylesheet"[^>]+href="([^"]+)">/g)]; assert(styles.length, "Missing stylesheet"); for (const [tag, file] of styles) {
 const css = await readFile(new URL(file, dir), "utf8"); for (const [, ref] of css.matchAll(/url\(\s*["']?([^"'\s)]+)/gi))
  assert(/^(?:data:|#)/i.test(ref), "CSS asset was not embedded: " + ref);
 assert(!/@import\s/i.test(css), "The offline stylesheet must not import anything"), html = html.replace(tag, () => '<style id="tarumt-theme">' + css + "</style>");
}
const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, (m) => m.slice(0, m.indexOf(">") + 1)).replace(/<style\b[^>]*>[\s\S]*?<\/style\s*>/gi, "");
assert(!/<script\b[^>]*\bsrc\s*=/i.test(markup), "External scripts remain");
for (const [, ref] of markup.matchAll(/<(?:img|source|track|video|audio|iframe|embed)\b[^>]*?\bsrc\s*=\s*["']?([^"'\s>]+)/gi))
 assert(/^data:/i.test(ref), "HTML media was not embedded: " + ref);
assert(!/<link\b[^>]*\brel\s*=\s*["']?(?:stylesheet|modulepreload|preload)\b/i.test(markup), "External stylesheet or preloads remain"), await mkdir(out, { recursive: !0 }), await writeFile(new URL("TAR-UMT-The-Campus-After.html", out), html), console.log("Offline HTML:", Buffer.byteLength(html), "bytes;", createHash("sha256").update(html).digest("hex"));
