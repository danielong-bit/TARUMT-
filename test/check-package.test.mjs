import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';

test('release check rejects even a one-byte stale offline package',async t=>{
 const {checkPackage}=await import('../scripts/check-package.mjs');
 const dir=await mkdtemp(join(tmpdir(),'tarumt-pack-'));t.after(()=>rm(dir,{recursive:true,force:true}));
 const expected=join(dir,'expected.html'),actual=join(dir,'play.html');
 await writeFile(expected,'production');await writeFile(actual,'production');
 const valid=await checkPackage(expected,actual);assert.equal(valid.bytes,10);assert.match(valid.sha256,/^[a-f0-9]{64}$/);
 await writeFile(actual,'productioN');await assert.rejects(checkPackage(expected,actual),/stale offline package/i);
});
