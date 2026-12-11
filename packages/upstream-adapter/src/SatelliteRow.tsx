import {motion,type MotionValue} from 'motion/react';
import {useEffect,useLayoutEffect,useState,type RefObject} from 'react';
import {layout} from './core/index.mjs';
import {collectSatellites,type SatelliteEntry} from './wire.mjs';
import type {ModuleEntry} from '../core/types';
import type {Direction} from './SatelliteSettings';
const WIDTH=140,GAP=8;
type Props={entries:ModuleEntry[];shell:RefObject<HTMLDivElement|null>;x:MotionValue<number>;scaleX:MotionValue<number>;skewX:MotionValue<number>;leftReserved:number;rightReserved:number;direction:Direction;max:number;onOpen:(id:string)=>void};
export function SatelliteRow({entries,shell,x,scaleX,skewX,leftReserved,rightReserved,direction,max,onOpen}:Props){
 const [now,setNow]=useState(Date.now);
 const all=collectSatellites(entries,now);
 const next=all.reduce((n,a)=>Math.min(n,a.expiresAt??Infinity),Infinity);
 useEffect(()=>{
  if(!Number.isFinite(next))return;
  const timer=window.setTimeout(()=>setNow(Date.now()),Math.min(2147483647,Math.max(0,next-Date.now())));
  return()=>window.clearTimeout(timer);
 },[next]);
 // The current clock is also checked on provider updates, even if an old timer fired late.
 const active=all.filter(a=>a.expiresAt===undefined||a.expiresAt>Date.now());
 const [space,setSpace]=useState({left:0,right:0});
 const hasActivities=active.length>0;
 useLayoutEffect(()=>{
  const el=shell.current;
  if(!el||!hasActivities)return;
  let raf=0;
  const measure=()=>{
   raf=0;
   const rect=el.getBoundingClientRect();
   const scale=Math.max(1,Math.abs(scaleX.get()));
   // Convert available viewport pixels to the shell's local coordinate space.
   const left=Math.max(0,rect.left/scale-leftReserved-GAP);
   const right=Math.max(0,(window.innerWidth-rect.right)/scale-rightReserved-GAP);
   const capacity=(n:number)=>Math.floor((n+GAP)/(WIDTH+GAP));
   const a=capacity(left),b=capacity(right);
   setSpace(old=>old.left===a&&old.right===b?old:{left:a,right:b});
  };
  const schedule=()=>{if(!raf)raf=requestAnimationFrame(measure);};
  const observer=new ResizeObserver(schedule);observer.observe(el);
  const subscriptions=[x.on('change',schedule),scaleX.on('change',schedule),skewX.on('change',schedule)];
  window.addEventListener('resize',schedule);measure();
  return()=>{observer.disconnect();subscriptions.forEach(off=>off());window.removeEventListener('resize',schedule);cancelAnimationFrame(raf);};
 },[shell,x,scaleX,skewX,leftReserved,rightReserved,hasActivities]);
 const result=layout(active,{left:space.left*(WIDTH+GAP),right:space.right*(WIDTH+GAP),max,width:WIDTH,gap:GAP,direction});
 const render=(a:SatelliteEntry)=><motion.button type="button" key={a.key} data-hit data-no-drag
  initial={{opacity:0,scale:0.85}} animate={{opacity:1,scale:1}} transition={{duration:0.16}}
  className="pointer-events-auto flex h-[38px] flex-none items-center gap-1 rounded-full bg-island px-3 text-xs shadow-lg"
  style={{width:WIDTH,color:a.severity==='critical'?'#ff8585':a.severity==='warning'?'#f9c678':'var(--island-text, white)'}}
  title={a.title+(a.detail?' · '+a.detail:'')+(a.simulated?' (simulated)':'')}
  aria-label={a.title+(a.simulated?' (simulated)':'')}
  onClick={e=>{e.stopPropagation();onOpen(a.moduleId);}}>
  {a.simulated&&<span className="text-[9px] opacity-60">SIM</span>}
  <span className="min-w-0 flex-1 truncate">{a.title}</span>
  {a.progress!==undefined&&<span className="tabular-nums">{Math.round(a.progress)}%</span>}
 </motion.button>;
 return <>
  <div className="pointer-events-none absolute top-0 flex flex-row-reverse gap-2" style={{right:'calc(100% + '+(leftReserved+GAP)+'px)'}}>{result.left.map(render)}</div>
  <div className="pointer-events-none absolute top-0 flex gap-2" style={{left:'calc(100% + '+(rightReserved+GAP)+'px)'}}>{result.right.map(render)}</div>
  {result.overflow>0&&<span className="pointer-events-none absolute top-full left-1/2 -translate-x-1/2 rounded bg-island px-1 text-[10px]" aria-label={result.overflow+' additional satellite activities'}>+{result.overflow}</span>}
 </>;
}
