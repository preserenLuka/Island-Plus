import {useEffect,useState} from 'react';
import {command,useTauriEvent} from '../core/bridge';
import {setSetting} from '../core/settings';
export type Severity='info'|'warning'|'critical';
export interface GamingProfile {id:string;name:string;executable:string;enabled:boolean;clickThrough:boolean;showBorderless:boolean;opacity:number;maxBubbles:number;minimumSeverity:Severity}
export interface GamingState {executable:string|null;profile:GamingProfile|null;hidden:boolean}
const DEFAULT:GamingState={executable:null,profile:null,hidden:false};
const KEY='island-plus.profiles',ENABLED='island-plus.profilesEnabled';
export function useGamingProfile(){
 const [state,setState]=useState<GamingState>(DEFAULT);
 useTauriEvent<GamingState>('island-plus://gaming',setState);
 useEffect(()=>{void command<GamingState>('island_plus_gaming_state').then(v=>{if(v)setState(v);});},[]);
 return state;
}
const isProfile=(v:unknown):v is GamingProfile=>!!v&&typeof v==='object'&&typeof (v as GamingProfile).id==='string'&&typeof (v as GamingProfile).name==='string'&&typeof (v as GamingProfile).executable==='string';
export function GamingSettings({values}:{values:Record<string,unknown>}){
 const list=Array.isArray(values[KEY])?values[KEY].filter(isProfile).slice(0,32):[];
 const enabled=values[ENABLED]===true;
 const save=(next:GamingProfile[])=>setSetting(KEY,next);
 const update=(id:string,delta:Partial<GamingProfile>)=>save(list.map(p=>p.id===id?{...p,...delta}:p));
 const gaming=useGamingProfile();
 const add=(rocket=false)=>save([...list,{id:crypto.randomUUID(),name:rocket?'Rocket League':'New profile',executable:rocket?'RocketLeague.exe':'',enabled:false,clickThrough:true,showBorderless:false,opacity:85,maxBubbles:2,minimumSeverity:'warning'}]);
 return <section className="flex flex-col gap-3 rounded-xl border border-white/10 p-4">
  <h2 className="font-semibold">Island Plus application profiles (experimental)</h2>
  <label className="flex justify-between gap-3">Enable automatic profiles <input type="checkbox" checked={enabled} onChange={e=>setSetting(ENABLED,e.currentTarget.checked)}/></label>
  <p className="text-xs opacity-70">Active: {gaming.profile?.name??'Desktop'}{gaming.executable?' · '+gaming.executable:''}. Matching uses the foreground executable basename only. Profiles are opt-in. Exclusive fullscreen and anti-cheat compatibility are not guaranteed.</p>
  <div className="flex gap-2"><button type="button" className="rounded bg-white/10 px-2 py-1 disabled:opacity-40" disabled={list.length>=32} onClick={()=>add()}>Add profile</button><button type="button" className="rounded bg-white/10 px-2 py-1 disabled:opacity-40" disabled={list.length>=32} onClick={()=>add(true)}>Rocket League preset</button></div>
  {list.map(p=><div key={p.id} className="flex flex-col gap-2 rounded-lg border border-white/10 p-3">
   <label className="flex justify-between gap-3">Name <input className="rounded bg-white/10 px-2" maxLength={100} value={p.name} onChange={e=>update(p.id,{name:e.currentTarget.value})}/></label>
   <label className="flex justify-between gap-3">Executable <input className="rounded bg-white/10 px-2" placeholder="game.exe" maxLength={128} value={p.executable} onChange={e=>update(p.id,{executable:e.currentTarget.value})}/></label>
   <label className="flex justify-between gap-3">Enabled <input type="checkbox" checked={p.enabled===true} onChange={e=>update(p.id,{enabled:e.currentTarget.checked})}/></label>
   <label className="flex justify-between gap-3">Click-through / no hover expansion <input type="checkbox" checked={p.clickThrough===true} onChange={e=>update(p.id,{clickThrough:e.currentTarget.checked})}/></label>
   <label className="flex justify-between gap-3">Allow borderless fullscreen (experimental) <input type="checkbox" checked={p.showBorderless===true} onChange={e=>update(p.id,{showBorderless:e.currentTarget.checked})}/></label>
   <label className="flex justify-between gap-3">Opacity {p.opacity}% <input type="range" min={20} max={100} value={p.opacity} onChange={e=>update(p.id,{opacity:Number(e.currentTarget.value)})}/></label>
   <label className="flex justify-between gap-3">Max satellite bubbles <input className="w-16 rounded bg-white/10 px-2" type="number" min={0} max={8} value={p.maxBubbles} onChange={e=>update(p.id,{maxBubbles:Math.min(8,Math.max(0,Number(e.currentTarget.value)))})}/></label>
   <label className="flex justify-between gap-3">Minimum severity <select className="rounded bg-island px-2" value={p.minimumSeverity} onChange={e=>update(p.id,{minimumSeverity:e.currentTarget.value as Severity})}><option value="info">All</option><option value="warning">Warnings</option><option value="critical">Critical only</option></select></label>
   <button type="button" className="self-end rounded bg-white/10 px-2 py-1" onClick={()=>save(list.filter(x=>x.id!==p.id))}>Delete profile</button>
  </div>)}
 </section>;
}
