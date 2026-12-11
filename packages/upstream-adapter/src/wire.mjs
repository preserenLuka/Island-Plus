import {validate} from './satellite-api/index.mjs';
export const MAX_ACTIVITIES=8;
export function sanitizeSatellite(raw){
 if(raw===undefined||raw===null)return undefined;
 if(typeof raw!=='object'||raw.version!==1||!Array.isArray(raw.activities)||raw.activities.length>MAX_ACTIVITIES)throw new TypeError('Invalid satellite API v1 envelope');
 const ids=new Set();
 const activities=raw.activities.map(input=>{
  const a=validate(input);
  if(ids.has(a.id))throw new TypeError('Duplicate satellite activity ID');
  ids.add(a.id);return a;
 });
 return {version:1,activities};
}
export function collectSatellites(entries,now=Date.now()){
 return entries.flatMap(({module,view})=>(view.satellites??[]).filter(a=>a.expiresAt===undefined||a.expiresAt>now).map(a=>({...a,moduleId:module.id,key:module.id+':'+a.id}))).sort((a,b)=>b.priority-a.priority||a.key.localeCompare(b.key));
}
