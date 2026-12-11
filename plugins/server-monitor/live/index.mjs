import {main,direct,readInterval} from '../../../packages/live-runtime/index.mjs';
export const id='server-monitor';
export function validateConfig(c){
 readInterval(c.intervalMs??30_000);
 if(!Array.isArray(c.targets)||!c.targets.length||c.targets.length>8)throw Error('Configure one to eight targets');
 const ids=new Set();
 for(const t of c.targets){if(!/^[a-z0-9-]{1,64}$/.test(t.id)||ids.has(t.id)||typeof t.name!=='string'||!t.name.trim()||t.name.length>70)throw Error('Invalid target id or name');ids.add(t.id);const u=new URL(t.url);if(!['http:','https:'].includes(u.protocol)||u.username||u.password)throw Error('Use an HTTP(S) URL without credentials');if(t.timeoutMs!==undefined&&(!Number.isFinite(t.timeoutMs)||t.timeoutMs<500||t.timeoutMs>15_000))throw Error('Invalid timeout');}
}
export async function read(c,{signal,fetcher=fetch}={}){
 return (await Promise.all(c.targets.map(async t=>{
  let healthy=false,detail='',start=performance.now();
  try{const timeout=AbortSignal.timeout(t.timeoutMs??5000);const res=await fetcher(t.url,{method:'GET',redirect:'manual',signal:signal?AbortSignal.any([signal,timeout]):timeout});healthy=res.status>=200&&res.status<400;detail='HTTP '+res.status+' · '+Math.round(performance.now()-start)+' ms';await res.body?.cancel();}catch{detail='Health check unavailable or timed out';}
  if(healthy&&!c.showHealthy)return null;
  return {id:t.id,title:t.name+(healthy?' online':' unavailable'),detail,priority:healthy?20:95,severity:healthy?'info':'critical'};
 }))).filter(Boolean);
}
if(direct(import.meta))await main({id,validateConfig,read});
