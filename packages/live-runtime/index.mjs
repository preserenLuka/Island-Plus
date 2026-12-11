import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {setTimeout as delay} from 'node:timers/promises';
import {validate} from '../satellite-api/index.mjs';

export function makeClient(provider,{token,port=5199,fetcher=fetch}={}){
 if(!/^[a-z0-9][a-z0-9-]{0,46}[a-z0-9]$/.test(provider)||!(/^[a-f0-9]{64}$/.test(token??''))||!Number.isInteger(port)||port<1||port>65535)throw Error('Invalid provider, token or port');
 const url='http://127.0.0.1:'+port+'/satellite/v1/'+provider;
 async function send(method,body){
  const res=await fetcher(url,{method,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},redirect:'error',signal:AbortSignal.timeout(5000),...(body===undefined?{}:{body:JSON.stringify(body)})});
  if(!res.ok)throw Error('Island Plus returned HTTP '+res.status);
 }
 return Object.freeze({async publish(items){if(!Array.isArray(items)||items.length>8)throw Error('At most eight activities');const ids=new Set(),now=Date.now();const activities=items.map(input=>{const a=validate(input);if(ids.has(a.id))throw Error('Duplicate activity ID');ids.add(a.id);return {...a,expiresAt:a.expiresAt??now+60_000};});await send('PUT',{version:1,activities});},clear:()=>send('DELETE')});
}
export function readInterval(n){if(typeof n!=='number'||!Number.isFinite(n)||n<1000||n>300_000)throw Error('intervalMs must be 1000..300000');return n;}
export async function runProvider({id,read,config,client,signal,once=false,log=console.error}){
 const interval=readInterval(config.intervalMs??5000);
 const ttl=Math.min(3_600_000,Math.max(30_000,interval*3));
 try{
  while(!signal?.aborted){
   try{
    const items=await read(config,{signal});
    if(signal?.aborted)break;
    await client.publish(items.map(a=>({...a,simulated:false,expiresAt:Date.now()+ttl})));
   }catch(e){if(signal?.aborted)break;log(id+': '+(e instanceof Error?e.message:String(e)));if(once)throw e;}
   if(once)return;
   try{await delay(interval,undefined,{signal});}catch(e){if(!signal?.aborted)throw e;}
  }
 }finally{if(!once||signal?.aborted){try{await client.clear();}catch(e){log(id+': unable to clear; activities expire automatically');}}}
}
export async function main({id,read,validateConfig}){
 const argv=process.argv.slice(2);
 if(!argv[0]||argv[0].startsWith('-'))throw Error('Usage: node live/index.mjs <config.json> [--once]');
 const config=JSON.parse(await readFile(resolve(argv[0]),'utf8'));
 validateConfig(config);
 const token=process.env.ISLAND_PLUS_PROVIDER_TOKEN;
 const port=Number(process.env.DYNAMIC_ISLAND_PORT??process.env.WINDOWS_ISLAND_PORT??5199);
 const client=makeClient(id,{token,port}),controller=new AbortController();
 const stop=()=>controller.abort();
 process.once('SIGINT',stop);process.once('SIGTERM',stop);
 try{await runProvider({id,read,config,client,signal:controller.signal,once:argv.includes('--once')});}
 finally{process.removeListener('SIGINT',stop);process.removeListener('SIGTERM',stop);}
}
export function direct(meta){return !!process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===meta.url;}
