import {cp,mkdir,readFile,readdir,rm,writeFile} from 'node:fs/promises';
import {resolve,dirname,relative,isAbsolute} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const upstream=process.argv[2]&&resolve(process.argv[2]);
if(!upstream)throw Error('Usage: node scripts/package-native-plugins.mjs <patched upstream checkout>');
const stage=resolve(root,'dist','plugin-catalog');
await rm(stage,{recursive:true,force:true});await mkdir(resolve(stage,'plugins'),{recursive:true});
execFileSync(process.execPath,[resolve(root,'scripts/build-native-plugins.mjs')],{cwd:root,stdio:'inherit'});
for(const entry of await readdir(resolve(root,'plugins'),{withFileTypes:true})){
 if(!entry.isDirectory())continue;
 const dir=resolve(root,'plugins',entry.name,'dist');
 try{await readFile(resolve(dir,'plugin.json'));}catch(e){if(e.code==='ENOENT')continue;throw e;}
 await cp(dir,resolve(stage,'plugins',entry.name),{recursive:true,errorOnExist:true});
}
await writeFile(resolve(stage,'island-plugins.json'),JSON.stringify({name:{en:'Island Plus experimental plugins'},schema:1,plugins:[]}));
execFileSync(process.execPath,[resolve(upstream,'packages/plugin-sdk/cli.mjs'),'index',stage],{cwd:root,stdio:'inherit'});
const index=JSON.parse(await readFile(resolve(stage,'island-plugins.json'),'utf8'));
if(!index.plugins.length)throw Error('No native packages generated');
for(const plugin of index.plugins){
 const file=resolve(stage,plugin.package),rel=relative(stage,file);
 if(rel.startsWith('..')||isAbsolute(rel))throw Error('Invalid catalog path');
 if(createHash('sha256').update(await readFile(file)).digest('hex')!==plugin.sha256)throw Error('Package hash mismatch: '+plugin.id);
}
console.log('Verified '+index.plugins.length+' independent packages in '+stage);
