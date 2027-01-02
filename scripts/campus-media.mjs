import {readFileSync,readdirSync} from 'node:fs';
import {readFile} from 'node:fs/promises';

const base=new URL('../public/',import.meta.url),models='models/characters/';
const types={mp3:'audio/mpeg',ogg:'audio/ogg',glb:'model/gltf-binary',json:'application/json'};

// Only build-time indexed files are served. Request paths never become filesystem paths.
export function campusMedia(root=base){
 const files=new Map();
 function scan(dir,pattern){
  let entries;
  try{entries=readdirSync(new URL(dir,root),{withFileTypes:true});}
  catch(e){if(e.code==='ENOENT')return;throw e;}
  for(const f of entries){
   if(f.isFile()&&pattern.test(f.name))files.set(dir+f.name,new URL(dir+f.name,root));
  }
 }
 scan(models,/^(?:manifest\.json|[\w.-]+\.glb)$/);
 scan(models+'animations/',/^[\w.-]+\.glb$/);
 scan('audio/voices/',/^(?:manifest\.json|[\w.-]+\.(mp3|ogg))$/);
 const file=files.get(models+'manifest.json');
 const manifest=file?JSON.parse(readFileSync(file,'utf8')):{};
 const available=path=>files.has(models+path);
 const roles={},animations={};
 for(const [role,data] of Object.entries(manifest.roles??{}))
  if(available(data.url))roles[role]={...data,url:models+data.url};
 for(const [name,path] of Object.entries(manifest.animations??{}))
  if(available(path))animations[name]=models+path;
 const voices=[...files.keys()].filter(p=>p.startsWith('audio/voices/')&&!p.endsWith('.json'));
 const voiceMap={},config=files.get('audio/voices/manifest.json');
 if(config)for(const {event,files:formats} of Object.values(JSON.parse(readFileSync(config,'utf8')))){
  const path=formats.map(file=>'audio/voices/'+file).find(url=>voices.includes(url));
  if(path&&/^\w+$/.test(event))voiceMap[event]=path;
 }
 return {
  index:{roles,animations,voices,voiceMap},
  async serve(path,req,res){
   const key=path.replace(/^\/(?:play\/)?/,'');
   if(!files.has(key))return false;
   try{
    const data=await readFile(files.get(key));
    res.writeHead(200,{'Content-Type':types[key.split('.').at(-1)],'Content-Length':data.length,'Cache-Control':'private, max-age=300'});
    res.end(req.method==='HEAD'?undefined:data);
   }catch{res.writeHead(404);res.end();}
   return true;
  }
 };
}
