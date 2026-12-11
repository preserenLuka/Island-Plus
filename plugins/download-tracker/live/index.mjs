import {stat} from 'node:fs/promises';
import {isAbsolute} from 'node:path';
import {main,direct,readInterval} from '../../../packages/live-runtime/index.mjs';
export const id='download-tracker';
export function validateConfig(c){readInterval(c.intervalMs??3000);if(!Array.isArray(c.files)||!c.files.length||c.files.length>8)throw Error('Configure one to eight downloads');const ids=new Set();for(const f of c.files){if(!/^[a-z0-9-]{1,64}$/.test(f.id)||ids.has(f.id)||typeof f.name!=='string'||!f.name.trim()||f.name.length>80||typeof f.path!=='string'||!isAbsolute(f.path)||!Number.isSafeInteger(f.expectedBytes)||f.expectedBytes<=0)throw Error('Each download needs a unique ID, name, absolute file path and exact positive byte count');ids.add(f.id);}}
export async function read(c,{statFile=stat}={}){
 const out=[];
 for(const f of c.files){
  let s;try{s=await statFile(f.path);}catch(e){if(e.code==='ENOENT')continue;throw Error('Unable to read size of '+f.name);}
  if(!s.isFile())continue;
  const progress=Math.min(100,s.size/f.expectedBytes*100);
  if(progress>=100&&c.hideCompleted!==false)continue;
  out.push({id:f.id,title:f.name,detail:s.size.toLocaleString('en-US')+' / '+f.expectedBytes.toLocaleString('en-US')+' bytes on disk; estimated from file size',progress,priority:50,severity:'info'});
 }
 return out;
}
if(direct(import.meta))await main({id,validateConfig,read});
