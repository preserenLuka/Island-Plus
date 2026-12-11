import {useState} from 'react';
import {setSetting} from '../core/settings';
import {DEFAULT_APPEARANCE,normalizePreferences,exportPreferences,importPreferences,type Appearance,type SatellitePreferences} from './preferences.mjs';
export type {Direction} from './preferences.mjs';
export function satellitePreferences(values:Record<string,unknown>){
 return normalizePreferences({direction:values['island-plus.direction'],max:values['island-plus.max'],enabled:values['island-plus.enabled'],appearance:values['island-plus.appearance']});
}
export function SatelliteSettings({values}:{values:Record<string,unknown>}){
 const p=satellitePreferences(values),a=p.appearance;
 const [transfer,setTransfer]=useState(''),[message,setMessage]=useState('');
 const update=(delta:Partial<Appearance>)=>setSetting('island-plus.appearance',{...a,...delta});
 const apply=(s:SatellitePreferences)=>{setSetting('island-plus.direction',s.direction);setSetting('island-plus.max',s.max);setSetting('island-plus.enabled',s.enabled);setSetting('island-plus.appearance',s.appearance);};
 const controls:{key:'width'|'height'|'gap'|'radius'|'fontSize'|'opacity'|'dimAfter'|'dimOpacity';label:string;min:number;max:number;step:number;unit:string}[]=[
  {key:'width',label:'Width',min:100,max:220,step:4,unit:'px'},{key:'height',label:'Height',min:28,max:44,step:2,unit:'px'},{key:'gap',label:'Gap',min:6,max:16,step:1,unit:'px'},{key:'radius',label:'Corner radius',min:6,max:24,step:1,unit:'px'},{key:'fontSize',label:'Text size',min:10,max:14,step:1,unit:'px'},{key:'opacity',label:'Opacity',min:40,max:100,step:5,unit:'%'},{key:'dimAfter',label:'Dim unchanged activities after (0 = off)',min:0,max:600,step:30,unit:'s'},{key:'dimOpacity',label:'Dimmed opacity',min:30,max:100,step:5,unit:'%'}];
 return <section className="rounded-xl border border-white/10 p-4 flex flex-col gap-3">
  <h2 className="font-semibold">Island Plus satellites</h2>
  <label className="flex items-center justify-between gap-3">Show satellite activities <input type="checkbox" checked={p.enabled} onChange={e=>setSetting('island-plus.enabled',e.currentTarget.checked)}/></label>
  <label className="flex items-center justify-between gap-3">Direction <select className="bg-island rounded p-1" value={p.direction} onChange={e=>setSetting('island-plus.direction',e.currentTarget.value)}><option value="auto">Automatic</option><option value="right">Right</option><option value="left">Left</option><option value="both">Both</option></select></label>
  <label className="flex items-center justify-between gap-3">Maximum visible <select className="bg-island rounded p-1" value={p.max} onChange={e=>setSetting('island-plus.max',Number(e.currentTarget.value))}>{[1,2,3,4,5,6,7,8].map(n=><option key={n}>{n}</option>)}</select></label>
  <div className="rounded-xl bg-white/5 p-3 flex flex-wrap items-center" style={{gap:a.gap}}>
   <span className="rounded-full bg-island px-3 py-2 text-xs">Primary (preview)</span>
   <div className="relative flex items-center overflow-hidden bg-island px-2" style={{width:a.width,height:a.height,borderRadius:a.radius,fontSize:a.fontSize,opacity:a.opacity/100}}>
    {a.progress!=='percent'&&<div className="absolute left-0 bottom-0 h-[3px] bg-current opacity-40" style={{width:'68%'}}/>}
    <span className="min-w-0 flex-1 truncate">Download</span>{a.progress!=='bar'&&<span>68%</span>}
   </div>
  </div>
  {controls.map(c=><label key={c.key} className="flex items-center justify-between gap-3"><span>{c.label} · {a[c.key]}{c.unit}</span><input type="range" min={c.min} max={c.max} step={c.step} value={a[c.key]} onChange={e=>update({[c.key]:Number(e.currentTarget.value)})}/></label>)}
  <label className="flex items-center justify-between gap-3">Progress display <select className="bg-island rounded p-1" value={a.progress} onChange={e=>update({progress:e.currentTarget.value as Appearance['progress']})}><option value="percent">Percent</option><option value="bar">Bar</option><option value="both">Both</option></select></label>
  <label className="flex items-center justify-between gap-3">Satellite animations <input type="checkbox" checked={a.motion} onChange={e=>update({motion:e.currentTarget.checked})}/></label>
  <button type="button" className="self-start rounded bg-white/10 p-2" onClick={()=>setSetting('island-plus.appearance',DEFAULT_APPEARANCE)}>Reset appearance</button>
  <small>Dimming reduces unchanged satellite brightness only; not a guarantee against OLED burn-in. Critical warnings remain undimmed. Primary Island appearance remains controlled by the original settings.</small>
  <details><summary>Import / export satellite preferences</summary><div className="flex flex-col gap-2 pt-2">
   <textarea className="rounded bg-white/5 p-2 font-mono text-xs" rows={6} maxLength={16384} value={transfer} onChange={e=>setTransfer(e.currentTarget.value)} placeholder="Paste exported JSON"/>
   <div className="flex gap-2"><button type="button" className="rounded bg-white/10 p-2" onClick={()=>{setTransfer(exportPreferences(p));setMessage('Select and copy the exported text.');}}>Export</button><button type="button" className="rounded bg-white/10 p-2" onClick={()=>{try{apply(importPreferences(transfer));setMessage('Satellite preferences imported.');}catch(e){setMessage(e instanceof Error?e.message:'Import failed');}}}>Apply import</button></div><small role="status">{message}</small>
  </div></details>
  <p className="text-xs opacity-70">Individual providers use the existing installed plugin controls. Satellite activities currently appear when the primary Island is collapsed and not in taskbar mode.</p>
 </section>;
}
