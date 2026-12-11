import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {main,direct,readInterval} from '../../../packages/live-runtime/index.mjs';
export const id='peripheral-battery';
const exec=promisify(execFile);
const script="Get-CimInstance -ClassName Win32_Battery -ErrorAction Stop | Select-Object Name,EstimatedChargeRemaining,BatteryStatus | ConvertTo-Json -Compress";
export function validateConfig(c){readInterval(c.intervalMs??30_000);for(const n of [c.warningAt??20,c.criticalAt??10])if(!Number.isInteger(n)||n<0||n>100)throw Error('Invalid battery threshold');if((c.criticalAt??10)>(c.warningAt??20))throw Error('Critical threshold must not exceed warning threshold');}
export function batteryActivities(rows,c){
 return (Array.isArray(rows)?rows:rows?[rows]:[]).slice(0,8).flatMap((b,i)=>{
  const level=b.EstimatedChargeRemaining;if(typeof level!=='number'||!Number.isFinite(level)||level<0||level>100)return [];
  const severity=level<=(c.criticalAt??10)?'critical':level<=(c.warningAt??20)?'warning':'info';
  if(severity==='info'&&!c.showHealthy)return [];
  return [{id:'system-battery-'+i,title:'System battery '+Math.round(level)+'%',detail:String(b.Name??'Windows system battery').slice(0,100)+' · Windows CIM reading (not a peripheral)',priority:severity==='critical'?90:severity==='warning'?75:20,severity,progress:level}];
 });
}
export async function read(c,{signal,query}={}){
 if(!query&&process.platform!=='win32')throw Error('System battery reader requires Windows');
 if(query)return batteryActivities(await query(),c);
 const {stdout}=await exec('powershell.exe',['-NoProfile','-NonInteractive','-Command',script],{windowsHide:true,timeout:10_000,maxBuffer:64*1024,signal});
 return batteryActivities(stdout.trim()?JSON.parse(stdout):null,c);
}
if(direct(import.meta))await main({id,validateConfig,read});
