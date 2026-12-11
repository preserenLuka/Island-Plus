import {setSetting} from '../core/settings';
export type Direction='auto'|'left'|'right'|'both';
export function satellitePreferences(values:Record<string,unknown>){
 const raw=values['island-plus.direction'];
 const direction:Direction=raw==='left'||raw==='right'||raw==='both'?raw:'auto';
 const n=values['island-plus.max'];
 const max=typeof n==='number'&&Number.isInteger(n)?Math.min(8,Math.max(1,n)):4;
 return {direction,max,enabled:values['island-plus.enabled']!==false};
}
export function SatelliteSettings({values}:{values:Record<string,unknown>}){
 const p=satellitePreferences(values);
 return <section className="rounded-xl border border-white/10 p-4 flex flex-col gap-3">
  <h2 className="font-semibold">Island Plus satellites</h2>
  <label className="flex items-center justify-between gap-3">Show satellite activities <input type="checkbox" checked={p.enabled} onChange={e=>setSetting('island-plus.enabled',e.currentTarget.checked)}/></label>
  <label className="flex items-center justify-between gap-3">Direction <select className="bg-island rounded p-1" value={p.direction} onChange={e=>setSetting('island-plus.direction',e.currentTarget.value)}><option value="auto">Automatic</option><option value="right">Right</option><option value="left">Left</option><option value="both">Both</option></select></label>
  <label className="flex items-center justify-between gap-3">Maximum visible <select className="bg-island rounded p-1" value={p.max} onChange={e=>setSetting('island-plus.max',Number(e.currentTarget.value))}>{[1,2,3,4,5,6,7,8].map(n=><option key={n}>{n}</option>)}</select></label>
  <p className="text-xs opacity-70">Individual providers use the existing installed plugin controls. Satellite activities currently appear when the primary Island is collapsed and not in taskbar mode.</p>
 </section>;
}
