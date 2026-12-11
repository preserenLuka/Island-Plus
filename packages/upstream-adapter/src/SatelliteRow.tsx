import {motion,type MotionValue} from 'motion/react';
import {useEffect,useLayoutEffect,useState,type RefObject} from 'react';
import {layout} from './core/index.mjs';
import {mergeExternal,type SatelliteEntry,type ExternalActivity} from './wire.mjs';
import type {ModuleEntry} from '../core/types';
import {useTauriEvent} from '../core/bridge';
import type {Direction} from './SatelliteSettings';
import type {Severity} from './GamingProfiles';
const severityRank={info:0,warning:1,critical:2};
const WIDTH=140,GAP=8,SNOOZE_MS=5*60_000;
type Props={visible:boolean;anchor:string;entries:ModuleEntry[];external:ExternalActivity[];shell:RefObject<HTMLDivElement|null>;x:MotionValue<number>;scaleX:MotionValue<number>;skewX:MotionValue<number>;leftReserved:number;rightReserved:number;direction:Direction;max:number;minimumSeverity:Severity;onOpen:(id:string)=>void};
export function SatelliteRow({visible,anchor,entries,external,shell,x,scaleX,skewX,leftReserved,rightReserved,direction,max,minimumSeverity,onOpen}:Props){
 const [clock,setClock]=useState(Date.now);
 const [opened,setOpened]=useState<string|null>(null);
 const [suppressed,setSuppressed]=useState<Record<string,number>>({});
 const now=Math.max(clock,Date.now());
 const all=mergeExternal(entries,external,now);
 const allKeys=JSON.stringify(all.map(a=>a.key).sort());
 useEffect(()=>{
  const keys=new Set<string>(JSON.parse(allKeys));
  setSuppressed(old=>{
   const next=Object.fromEntries(Object.entries(old).filter(([key])=>keys.has(key)));
   return Object.keys(next).length===Object.keys(old).length?old:next;
  });
  setOpened(old=>old&&keys.has(old)?old:null);
 },[allKeys]);
 const next=all.reduce((n,a)=>Math.min(n,a.expiresAt??Infinity,suppressed[a.key]>now?suppressed[a.key]:Infinity),Infinity);
 useEffect(()=>{
  if(!Number.isFinite(next))return;
  const timer=window.setTimeout(()=>setClock(Date.now()),Math.min(2147483647,Math.max(1,next-Date.now()+1)));
  return()=>window.clearTimeout(timer);
 },[next,clock]);
 useEffect(()=>{if(!visible)setOpened(null);},[visible]);
 useTauriEvent('island://press-outside',()=>setOpened(null));
 useEffect(()=>{
  const outside=(e:PointerEvent)=>{if(!(e.target as Element).closest('[data-satellite]'))setOpened(null);};
  const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')setOpened(null);};
  window.addEventListener('pointerdown',outside);window.addEventListener('keydown',escape);
  return()=>{window.removeEventListener('pointerdown',outside);window.removeEventListener('keydown',escape);};
 },[]);
 const active=all.filter(a=>!(suppressed[a.key]>now)&&severityRank[a.severity]>=severityRank[minimumSeverity]);
 const [space,setSpace]=useState({left:0,right:0,below:true});
 const hasActivities=visible&&max>0&&active.length>0;
 useLayoutEffect(()=>{
  const el=shell.current;
  if(!el||!hasActivities)return;
  let raf=0;
  const measure=()=>{
   raf=0;
   const rect=el.getBoundingClientRect();
   const scale=Math.max(1,Math.abs(scaleX.get()));
   const left=Math.max(0,rect.left/scale-leftReserved-GAP);
   const right=Math.max(0,(window.innerWidth-rect.right)/scale-rightReserved-GAP);
   const capacity=(n:number)=>Math.floor((n+GAP)/(WIDTH+GAP));
   const a=capacity(left),b=capacity(right),below=window.innerHeight-rect.bottom>=230;
   setSpace(old=>old.left===a&&old.right===b&&old.below===below?old:{left:a,right:b,below});
  };
  const schedule=()=>{if(!raf)raf=requestAnimationFrame(measure);};
  const observer=new ResizeObserver(schedule);observer.observe(el);
  const subscriptions=[x.on('change',schedule),scaleX.on('change',schedule),skewX.on('change',schedule)];
  window.addEventListener('resize',schedule);measure();
  return()=>{observer.disconnect();subscriptions.forEach(off=>off());window.removeEventListener('resize',schedule);cancelAnimationFrame(raf);};
 },[shell,x,scaleX,skewX,leftReserved,rightReserved,hasActivities,anchor]);
 const result=layout(active,{left:space.left*(WIDTH+GAP),right:space.right*(WIDTH+GAP),max,width:WIDTH,gap:GAP,direction});
 const shown=JSON.stringify([...result.left,...result.right].map(a=>a.key));
 useEffect(()=>{const keys=new Set<string>(JSON.parse(shown));setOpened(old=>old&&keys.has(old)?old:null);},[shown]);
 if(!visible||max===0)return null;
 const suppress=(key:string,until:number)=>{setSuppressed(old=>({...old,[key]:until}));setOpened(null);};
 const render=(a:SatelliteEntry)=><div key={a.key} className="relative flex-none" style={{width:WIDTH}}>
  <motion.button type="button" data-hit data-satellite data-no-drag
   initial={{opacity:0,scale:0.85}} animate={{opacity:1,scale:1}} transition={{duration:0.16}}
   className="pointer-events-auto flex h-[38px] w-full items-center gap-1 rounded-full bg-island px-3 text-xs shadow-lg"
   style={{color:a.severity==='critical'?'#ff8585':a.severity==='warning'?'#f9c678':'var(--island-text, white)'}}
   title={a.title+(a.simulated?' (simulated)':'')} aria-expanded={opened===a.key}
   aria-label={a.title+(a.simulated?' (simulated)':'')}
   onClick={e=>{e.stopPropagation();setOpened(old=>old===a.key?null:a.key);}}>
   {a.simulated&&<span className="text-[9px] opacity-60">SIM</span>}
   <span className="min-w-0 flex-1 truncate">{a.title}</span>
   {a.progress!==undefined&&<span className="tabular-nums">{Math.round(a.progress)}%</span>}
  </motion.button>
  {opened===a.key&&<motion.section data-hit data-satellite data-no-drag
   initial={{opacity:0,y:-4}} animate={{opacity:1,y:0}} transition={{duration:0.12}}
   style={space.below?{top:42}:{bottom:42}}
   className="pointer-events-auto absolute left-0 z-10 flex w-full flex-col gap-2 rounded-xl bg-island p-2 text-xs shadow-lg"
   onClick={e=>e.stopPropagation()} aria-label={a.title+' details'}>
   <strong className="break-words">{a.title}</strong>
   <div className="max-h-28 overflow-auto break-words">{a.detail||'No additional details.'}</div>
   {a.progress!==undefined&&<progress className="w-full" max={100} value={a.progress}/>}
   {a.simulated&&<small>Simulated data</small>}
   {a.moduleId&&<button type="button" className="rounded bg-white/10 p-1" onClick={()=>{setOpened(null);onOpen(a.moduleId);}}>Open plugin</button>}
   <button type="button" className="rounded bg-white/10 p-1" onClick={()=>suppress(a.key,Date.now()+SNOOZE_MS)}>Snooze 5 min</button>
   <button type="button" className="rounded bg-white/10 p-1" onClick={()=>suppress(a.key,Infinity)}>Dismiss</button>
  </motion.section>}
 </div>;
 return <>
  <div className="pointer-events-none absolute top-0 flex flex-row-reverse gap-2" style={{right:'calc(100% + '+(leftReserved+GAP)+'px)'}}>{result.left.map(render)}</div>
  <div className="pointer-events-none absolute top-0 flex gap-2" style={{left:'calc(100% + '+(rightReserved+GAP)+'px)'}}>{result.right.map(render)}</div>
  {result.overflow>0&&<span className="pointer-events-none absolute top-full left-1/2 -translate-x-1/2 rounded bg-island px-1 text-[10px]" aria-label={result.overflow+' additional satellite activities'}>+{result.overflow}</span>}
 </>;
}
