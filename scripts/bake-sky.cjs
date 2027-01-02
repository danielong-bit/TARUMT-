const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright'),fs=require('node:fs'),z=require('node:zlib')
;(async()=>{
const b=await chromium.launch({channel:"chrome",args:['--enable-gpu']})
try{
let page=await b.newPage()
await page.route('http://localhost:8103/**',r=>{
 const path=new URL(r.request().url()).pathname
 if(path==='/')return r.fulfill({contentType:'text/html',body:'<!doctype html>'})
 const src=path==='/sky.js'?fs.readFileSync('src/campus-radiance.mjs','utf8'):fs.readFileSync('node_modules/three/build'+path,'utf8')
 return r.fulfill({contentType:'text/javascript',body:src})
})
await page.goto('http://localhost:8103/')
const result=await page.evaluate(async()=>{
const T=await import('/three.module.js'),{bakeSky}=await import('/sky.js')
let r=new T.WebGLRenderer(),f=bakeSky(T,r),out={}
for(let key of ['rush','lunch','rain','night']){
 const rt=f.make(key),pixels=new Uint16Array(rt.width*rt.height*4)
 r.readRenderTargetPixels(rt,0,0,rt.width,rt.height,pixels)
 if(r.getContext().getError()||!pixels.some(Boolean))throw Error('bad read')
 out[key]=Array.from(pixels)
 rt.dispose()
}
f.dispose();r.dispose();return out
})
const data=Buffer.concat(Object.values(result).map(x=>Buffer.from(new Uint16Array(x).buffer)))
const packed=z.gzipSync(data,{level:9})
console.log(data.length,packed.length)
fs.writeFileSync('src/assets/sky-probes.json',JSON.stringify({rgba16f:packed.toString('base64')})+'\n')
}finally{await b.close()}
})()
