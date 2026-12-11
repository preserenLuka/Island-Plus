const int=(v,lo,hi,fallback)=>typeof v==='number'&&Number.isFinite(v)?Math.min(hi,Math.max(lo,Math.round(v))):fallback;
export const DEFAULT_APPEARANCE=Object.freeze({width:140,height:38,gap:8,radius:20,fontSize:12,opacity:100,progress:'percent',motion:true,dimAfter:0,dimOpacity:65});
export function appearance(raw){
 const v=raw&&typeof raw==='object'?raw:{};
 return {width:int(v.width,100,220,140),height:int(v.height,28,44,38),gap:int(v.gap,6,16,8),radius:int(v.radius,6,24,20),fontSize:int(v.fontSize,10,14,12),opacity:int(v.opacity,40,100,100),progress:['percent','bar','both'].includes(v.progress)?v.progress:'percent',motion:v.motion!==false,dimAfter:int(v.dimAfter,0,600,0),dimOpacity:int(v.dimOpacity,30,100,65)};
}
export function normalizePreferences(raw){
 if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Settings must be an object');
 const direction=['auto','left','right','both'].includes(raw.direction)?raw.direction:'auto';
 return {enabled:raw.enabled!==false,direction,max:int(raw.max,1,8,4),appearance:appearance(raw.appearance)};
}
export function exportPreferences(values){
 return JSON.stringify({schema:1,kind:'island-plus-satellite-appearance',preferences:normalizePreferences(values)},null,2);
}
export function importPreferences(text){
 if(typeof text!=='string'||text.length>16384)throw Error('Settings text is too large');
 const obj=JSON.parse(text);
 if(obj?.schema!==1||obj.kind!=='island-plus-satellite-appearance'||!obj.preferences)throw Error('Unsupported settings format');
 return normalizePreferences(obj.preferences);
}
