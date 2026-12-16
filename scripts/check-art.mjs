import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
for(const [path,digest] of [
 ['assets-source/rain-tree.png','d6a4ca74b08f3c2e38624b7252fa026d12ef1728f48f963a8b99335d35238434'],
 ['src/assets/rain-tree.webp','c11d0f59fa2e33dbc724d6b59d7ebdd7826f085f7c636fba8ed120878fa849d5'],
 ['docs/v9/target.png','e2c1b494835308e9c85d41dc20071c83881a9539f662eae28f21660046996461']
]){
 const bytes=readFileSync(new URL('../'+path,import.meta.url));
 assert.equal(createHash('sha256').update(bytes).digest('hex'),digest,path);
 if(path.endsWith('webp')){
   assert.equal(bytes.toString('ascii',8,12),'WEBP');
   assert.equal(bytes.toString('ascii',30,34),'ALPH');
   assert.equal(bytes.readUIntLE(24,3)+1,1536);
   assert.equal(bytes.readUIntLE(27,3)+1,1024);
 }
 console.log('PASS',path);
}
