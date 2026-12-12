import {useEffect,useRef,useState,type PointerEvent} from 'react';
import {command,useTauriEvent} from '../core/bridge';
import {setSetting} from '../core/settings';
import {dragPosition,fitPosition,readPosition,originalAnchor,type Position,type Size} from './position.mjs';
const ENABLE='island-plus.freePositionEnabled',POSITION='island-plus.freePosition',REQUEST='island-plus.positionEditRequest',SNAP='island-plus.positionSnap';
const viewSize=()=>({width:window.innerWidth,height:window.innerHeight});
export function PositionSettings({values}:{values:Record<string,unknown>}){
 const taskbar=values['island.placement']==='taskbar',enabled=values[ENABLE]===true;
 return <section className="flex flex-col gap-3 p-3 border-t border-white/10">
  <strong>Island Plus free positioning (experimental)</strong>
  <label className="flex justify-between gap-3">Enable free positioning <input type="checkbox" checked={enabled} disabled={taskbar} onChange={e=>{if(e.currentTarget.checked){setSetting(POSITION,null);setSetting(REQUEST,0);}setSetting(ENABLE,e.currentTarget.checked);}}/></label>
  <label className="flex justify-between gap-3">Snap to edges and center <input type="checkbox" checked={values[SNAP]!==false} disabled={!enabled||taskbar} onChange={e=>setSetting(SNAP,e.currentTarget.checked)}/></label>
  <div className="flex gap-2"><button type="button" className="rounded bg-white/10 p-2 disabled:opacity-40" disabled={!enabled||taskbar} onClick={()=>setSetting(REQUEST,Date.now())}>Edit position on desktop</button><button type="button" className="rounded bg-white/10 p-2 disabled:opacity-40" disabled={!enabled||taskbar} onClick={()=>setSetting(POSITION,null)}>Reset</button><button type="button" className="rounded bg-white/10 p-2" onClick={()=>setSetting(REQUEST,0)}>Cancel edit</button></div>
  <small>{taskbar?'Switch to top placement first.':'Drag the actual Island, then click Save or Cancel. Uses the selected monitor; the overlay must be visible. Cross-monitor dragging is not yet supported.'}</small>
 </section>;
}
export function usePositionEditor(enabled:boolean,values:Record<string,unknown>,edge:number){
 const [viewport,setViewport]=useState(viewSize);
 const [draft,setDraft]=useState<Position|null>(null);
 const lastRequest=useRef(0);
 const dragging=useRef<{pointer:number;dx:number;dy:number;shape:Size}|null>(null);
 const original=useRef({offset:values['island.returnToCenter']===false?Number(values['island.offset'])||0:0,edge});
 const originalPosition=()=>originalAnchor(viewport,original.current.offset,original.current.edge);
 const saved=values[POSITION]==null?originalPosition():readPosition(values[POSITION]),snap=values[SNAP]!==false;
 const request=values[REQUEST];
 useEffect(()=>{const resize=()=>setViewport(viewSize());window.addEventListener('resize',resize);return()=>window.removeEventListener('resize',resize);},[]);
 useEffect(()=>{
  if(!enabled){setDraft(null);return;}
  if(request===0){setDraft(null);return;}
  if(typeof request!=='number'||request===lastRequest.current||Math.abs(Date.now()-request)>30_000)return;
  lastRequest.current=request;setDraft(values[POSITION]==null?originalPosition():readPosition(values[POSITION]));
 },[enabled,request,values]);
 const editing=enabled&&draft!==null;
 const syncOriginal=(offset:number)=>{if(!enabled)original.current={offset,edge};};
 const finishDrag=()=>{if(dragging.current){dragging.current=null;void command('set_dragging',{dragging:false});}};
 const cancel=()=>{finishDrag();setDraft(null);};
 const save=()=>{finishDrag();if(draft)setSetting(POSITION,draft);setDraft(null);};
 useEffect(()=>{if(!editing&&dragging.current){dragging.current=null;void command('set_dragging',{dragging:false});}},[editing]);
 useEffect(()=>()=>{if(dragging.current)void command('set_dragging',{dragging:false});},[]);
 useEffect(()=>{
  if(!editing)return;
  const keys=(e:KeyboardEvent)=>{if(e.key==='Escape'){e.preventDefault();cancel();}if(e.key==='Enter'){e.preventDefault();save();}};
  window.addEventListener('keydown',keys);
  return()=>window.removeEventListener('keydown',keys);
 });
 useTauriEvent('island://recenter',()=>{if(enabled){cancel();setSetting(POSITION,null);}});
 const down=(e:PointerEvent<HTMLDivElement>)=>{
  if(!editing||e.button!==0||(e.target as Element).closest('[data-no-drag],button,input,select,textarea'))return;
  e.preventDefault();e.stopPropagation();
  const r=e.currentTarget.getBoundingClientRect();
  dragging.current={pointer:e.pointerId,dx:e.clientX-(r.left+r.width/2),dy:e.clientY-r.top,shape:{width:r.width,height:r.height}};
  e.currentTarget.setPointerCapture(e.pointerId);void command('set_dragging',{dragging:true});
 };
 const move=(e:PointerEvent<HTMLDivElement>)=>{
  const d=dragging.current;if(!d||d.pointer!==e.pointerId)return;
  e.preventDefault();e.stopPropagation();
  setDraft(dragPosition({x:e.clientX-d.dx,y:e.clientY-d.dy},viewport,d.shape,snap));
 };
 const up=(e:PointerEvent<HTMLDivElement>)=>{
  if(dragging.current?.pointer!==e.pointerId)return;
  e.stopPropagation();finishDrag();
  if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);
 };
 return {enabled,editing,viewport,syncOriginal,frame:(shape:Size)=>fitPosition(draft??saved,viewport,shape),down,move,up,save,cancel,reset:()=>setDraft(originalPosition())};
}
export function PositionControls({editor,below,center,viewportWidth}:{editor:ReturnType<typeof usePositionEditor>;below:boolean;center:number;viewportWidth:number}){
 const width=Math.min(220,Math.max(1,viewportWidth-24));
 const offset=Math.min(viewportWidth-width/2-12,Math.max(width/2+12,center))-center;
 return <div data-hit data-satellite data-no-drag className="pointer-events-auto absolute z-50 flex w-[220px] -translate-x-1/2 left-1/2 flex-col gap-2 rounded-xl bg-island p-2 text-xs shadow-lg" style={{width,left:'calc(50% + '+offset+'px)',...(below?{top:'calc(100% + 8px)'}:{bottom:'calc(100% + 8px)'})}} onClick={e=>e.stopPropagation()}>
  <strong>Position editor</strong><span>Drag the Island itself.</span>
  <div className="flex gap-1">{[['Save',editor.save],['Cancel',editor.cancel],['Reset',editor.reset]].map(([label,action])=><button type="button" key={String(label)} className="flex-1 rounded bg-white/10 px-2 py-1" onClick={()=>{if(typeof action==='function')action();}}>{String(label)}</button>)}</div>
 </div>;
}
export function PositionGuides(){
 return <div className="pointer-events-none fixed inset-0 z-0" aria-hidden="true"><div className="absolute left-1/2 top-0 h-full border-l border-dashed border-white/30"/><div className="absolute top-1/2 left-0 w-full border-t border-dashed border-white/30"/><div className="absolute inset-3 border border-dashed border-white/25 rounded"/></div>;
}
