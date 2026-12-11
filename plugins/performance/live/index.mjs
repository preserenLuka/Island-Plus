import {open,stat} from 'node:fs/promises';
import {isAbsolute} from 'node:path';
import {main,direct,readInterval} from '../../../packages/live-runtime/index.mjs';
export const id='performance';
const LIMIT=256*1024;
export function validateConfig(c){readInterval(c.intervalMs??2000);if(typeof c.csvPath!=='string'||!isAbsolute(c.csvPath))throw Error('Set an absolute PresentMon CSV path');if(typeof c.executable!=='string'||!c.executable.toLowerCase().endsWith('.exe'))throw Error('Set executable basename');for(const n of [c.minimumFps??120,c.minimumOnePercentLow??60])if(!Number.isFinite(n)||n<1||n>2000)throw Error('Invalid FPS threshold');}
export function parseCsvLine(line){
 const out=[];let s='',quoted=false;
 for(let i=0;i<line.length;i++){const ch=line[i];if(ch==='"'){if(quoted&&line[i+1]==='"'){s+='"';i++;}else quoted=!quoted;}else if(ch===','&&!quoted){out.push(s);s='';}else s+=ch;}
 out.push(s);return out;
}
export function metrics(header,rows,exe){
 const cols=parseCsvLine(header.replace(/^\uFEFF/,'')).map(s=>s.trim().toLowerCase());
 const app=cols.indexOf('application'),frame=cols.indexOf('frametime')>=0?cols.indexOf('frametime'):cols.indexOf('msbetweenpresents');
 if(app<0||frame<0)throw Error('CSV needs Application and FrameTime or MsBetweenPresents columns');
 const frames=[];for(const row of rows){const cells=parseCsvLine(row);if(cells[app]?.trim().toLowerCase()!==exe.toLowerCase())continue;const ms=Number(cells[frame]);if(Number.isFinite(ms)&&ms>0&&ms<=10_000)frames.push(ms);}
 const sample=frames.slice(-1000);if(sample.length<100)return null;
 const sum=sample.reduce((a,b)=>a+b,0),slow=[...sample].sort((a,b)=>b-a).slice(0,Math.max(1,Math.ceil(sample.length*.01)));
 return {fps:1000*sample.length/sum,onePercentLow:1000*slow.length/slow.reduce((a,b)=>a+b,0),samples:sample.length};
}
export async function read(c,{now=Date.now(),statFile=stat,readCsv}={}){
 let s;try{s=await statFile(c.csvPath);}catch(e){if(e.code==='ENOENT')return [];throw Error('Unable to inspect PresentMon CSV');}
 if(!s.isFile()||now-s.mtimeMs>Math.max(10_000,(c.intervalMs??2000)*3))return [];
 let header,rows;
 if(readCsv){({header,rows}=await readCsv());}
 else{const file=await open(c.csvPath,'r');try{const first=Buffer.alloc(Math.min(16_384,s.size));const head=await file.read(first,0,first.length,0);const text=first.subarray(0,head.bytesRead).toString('utf8');const end=text.indexOf('\n');if(end<0)return [];header=text.slice(0,end).replace(/\r$/,'');const start=Math.max(0,s.size-LIMIT);const tail=Buffer.alloc(s.size-start);const result=await file.read(tail,0,tail.length,start);rows=tail.subarray(0,result.bytesRead).toString('utf8').split(/\r?\n/);rows.shift();rows.pop();}finally{await file.close();}}
 const m=metrics(header,rows,c.executable);if(!m)return [];
 const warning=m.fps<(c.minimumFps??120)||m.onePercentLow<(c.minimumOnePercentLow??60);
 if(!warning&&!c.showHealthy)return [];
 return [{id:'fps',title:Math.round(m.fps)+' FPS',detail:'1% low '+Math.round(m.onePercentLow)+' FPS · '+m.samples+' latest recorded frames · PresentMon CSV',severity:warning?'warning':'info',priority:warning?85:35}];
}
if(direct(import.meta))await main({id,validateConfig,read});
