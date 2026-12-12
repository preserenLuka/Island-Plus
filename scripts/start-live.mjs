import {spawn} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import {access,readFile,stat} from 'node:fs/promises';
import {resolve,dirname,join} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';
import {createServer} from 'node:net';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const supported=new Set(['server-monitor','download-tracker','peripheral-battery','performance']);
export function parseConfig(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Launcher configuration must be an object');
 const port=raw.port??5199;
 if(!Number.isInteger(port)||port<1024||port>65535)throw Error('Port must be 1024..65535');
 if(typeof raw.exe!=='string'||!raw.exe.trim())throw Error('Configure the path to Island-Plus-Dev.exe');
 if(!raw.providers||typeof raw.providers!=='object'||Array.isArray(raw.providers))throw Error('Configure a providers object');
 const providers=Object.entries(raw.providers);
 if(!providers.length)throw Error('Select at least one provider');
 for(const [id,p] of providers)if(!supported.has(id)||typeof p!=='string'||!p.trim())throw Error('Unknown provider or invalid config path: '+id);
 return {port,exe:raw.exe,providers};
}
export function makeTokens(providers){return Object.fromEntries(providers.map(([id])=>[id,randomBytes(32).toString('hex')]));}
function available(port){
 return new Promise((ok,fail)=>{const s=createServer();s.once('error',()=>fail(Error('Local API port '+port+' is occupied. Close the other Island first.')));s.listen(port,'127.0.0.1',()=>s.close(e=>e?fail(e):ok()));});
}
export async function launch(configPath){
 if(process.platform!=='win32')throw Error('The launcher is for Windows only');
 const configFile=resolve(configPath),dir=dirname(configFile);
 const c=parseConfig(JSON.parse(await readFile(configFile,'utf8')));
 const exe=resolve(dir,c.exe),exeDir=dirname(exe);
 if(!exe.toLowerCase().endsWith('island-plus-dev.exe')||!(await stat(exe)).isFile())throw Error('Select the extracted Island-Plus-Dev.exe');
 await access(join(exeDir,'.portable'));
 const tasks=[];
 for(const [id,p] of c.providers){
  const script=resolve(root,'plugins',id,'live','index.mjs'),file=resolve(dir,p);
  const config=JSON.parse(await readFile(file,'utf8'));
  const module=await import(pathToFileURL(script).href);
  module.validateConfig(config);tasks.push({id,script,file});
 }
 await available(c.port);
 const tokens=makeTokens(c.providers);
 const common={...process.env,DYNAMIC_ISLAND_PORT:String(c.port),WINDOWS_ISLAND_PORT:String(c.port)};
 delete common.ISLAND_PLUS_SATELLITE_TOKENS;delete common.ISLAND_PLUS_PROVIDER_TOKEN;
 const children=new Set(),controller=new AbortController();
 const stop=()=>controller.abort();
 const start=(command,args,env,cwd,label)=>{
  const child=spawn(command,args,{cwd,env,stdio:'inherit',windowsHide:true});
  children.add(child);
  child.once('error',()=>{console.error(label+' failed to start');stop();});
  child.once('exit',(code)=>{children.delete(child);console.error(label+' exited ('+code+')');stop();});
  return child;
 };
 process.once('SIGINT',stop);process.once('SIGTERM',stop);
 try{
  start(exe,[],{...common,ISLAND_PLUS_SATELLITE_TOKENS:JSON.stringify(tokens)},exeDir,'Island Plus');
  let ready=false;
  for(let i=0;i<60&&!controller.signal.aborted;i++){
   try{
    const id=tasks[0].id;
    const r=await fetch('http://127.0.0.1:'+c.port+'/satellite/v1/'+id,{headers:{Authorization:'Bearer '+tokens[id]},redirect:'error',signal:AbortSignal.timeout(1000)});
    if(r.ok){ready=true;break;}
   }catch{}
   try{await delay(500,undefined,{signal:controller.signal});}catch{break;}
  }
  if(!ready)throw Error('Patched Island Plus API did not become ready; verify the app and that the original Island is closed');
  for(const t of tasks)start(process.execPath,[t.script,t.file],{...common,ISLAND_PLUS_PROVIDER_TOKEN:tokens[t.id]},dirname(t.file),t.id);
  console.log('Live providers started: '+tasks.map(t=>t.id).join(', ')+'. Ctrl+C stops the launched processes.');
  if(!controller.signal.aborted)await new Promise(ok=>controller.signal.addEventListener('abort',ok,{once:true}));
 }finally{
  for(const child of children)child.kill();
  process.removeListener('SIGINT',stop);process.removeListener('SIGTERM',stop);
 }
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url){
 if(!process.argv[2])throw Error('Usage: node scripts/start-live.mjs <launcher-config.json>');
 await launch(process.argv[2]);
}
