import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';

export async function checkPackage(built,published){
 const [a,b]=await Promise.all([readFile(built),readFile(published)]);
 const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
 if(!a.equals(b))throw Error('Stale offline package: built '+hash(a)+' but play/index.html is '+hash(b)+'. Run npm run build && npm run pack, then copy the generated release to play/index.html.');
 return {bytes:a.length,sha256:hash(a)};
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const result=await checkPackage(new URL('../release/TAR-UMT-The-Campus-After.html',import.meta.url),new URL('../play/index.html',import.meta.url));
 console.log('Verified offline package:',result.bytes,'bytes;',result.sha256);
}
