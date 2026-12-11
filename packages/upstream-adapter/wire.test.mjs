import {test} from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
// Load the exact adapter wire implementation with the monorepo's shared API.
// data URL imports are avoided by staging both files in a temporary directory.
import {mkdtemp,mkdir,writeFile,rm} from 'node:fs/promises';import {tmpdir} from 'node:os';import {join} from 'node:path';import {pathToFileURL} from 'node:url';
test('native satellite envelopes and scoped activity collection',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'island-plus-wire-'));
 try{
 await mkdir(join(dir,'satellite-api'));await writeFile(join(dir,'wire.mjs'),await readFile(new URL('./src/wire.mjs',import.meta.url)));await writeFile(join(dir,'satellite-api/index.mjs'),await readFile(new URL('../satellite-api/index.mjs',import.meta.url)));
 const {sanitizeSatellite,collectSatellites,mergeExternal}=await import(pathToFileURL(join(dir,'wire.mjs')).href);
 assert.equal(sanitizeSatellite(undefined),undefined);
 assert.throws(()=>sanitizeSatellite({version:2,activities:[]}));
 assert.throws(()=>sanitizeSatellite({version:1,activities:Array(9).fill({id:'x',title:'x'})}));
 assert.throws(()=>sanitizeSatellite({version:1,activities:[{id:'x',title:'x'},{id:'x',title:'x'}]}));
 assert.throws(()=>sanitizeSatellite({version:1,activities:[{id:'x',title:'x',progress:101}]}));
 const a=sanitizeSatellite({version:1,activities:[{id:'x',title:'first',priority:90,expiresAt:10},{id:'y',title:'second'}]});
 const b=sanitizeSatellite({version:1,activities:[{id:'y',title:'third',priority:80}]});
 const entries=[{module:{id:'plugin:a:main'},view:{satellites:a.activities}},{module:{id:'plugin:b:main'},view:{satellites:b.activities}}];
 assert.deepEqual(collectSatellites(entries,1).map(x=>x.title),['first','third','second']);
 assert.deepEqual(collectSatellites(entries,10).map(x=>x.key),['plugin:b:main:y','plugin:a:main:y']);
 const external=[{provider:'voxora',id:'y',title:'Listening',priority:95,expiresAt:20},{provider:'other',id:'y',title:'Other',expiresAt:20},{provider:'voxora',id:'y',title:'Duplicate',expiresAt:20},{provider:'bad/path',id:'x',title:'bad',expiresAt:20}];
 const merged=mergeExternal(entries,external,10);assert.equal(merged[0].key,'external:voxora:y');assert.equal(merged.filter(x=>x.moduleId==='').length,2);assert.equal(mergeExternal(entries,external,20).filter(x=>x.moduleId==='').length,0);
 }finally{await rm(dir,{recursive:true,force:true});}
});
