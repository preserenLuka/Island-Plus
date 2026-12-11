export type Direction='auto'|'left'|'right'|'both';
export interface Appearance {width:number;height:number;gap:number;radius:number;fontSize:number;opacity:number;progress:'percent'|'bar'|'both';motion:boolean;dimAfter:number;dimOpacity:number}
export interface SatellitePreferences {enabled:boolean;direction:Direction;max:number;appearance:Appearance}
export const DEFAULT_APPEARANCE:Readonly<Appearance>;
export function appearance(raw:unknown):Appearance;
export function normalizePreferences(raw:unknown):SatellitePreferences;
export function exportPreferences(values:unknown):string;
export function importPreferences(text:string):SatellitePreferences;
