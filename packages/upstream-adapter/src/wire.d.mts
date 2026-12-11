export interface SatelliteActivity {
 id:string; title:string; detail:string; priority:number; severity:'info'|'warning'|'critical'; progress?:number; expiresAt?:number; simulated:boolean;
}
export interface SatelliteEnvelope {version:1;activities:SatelliteActivity[]}
export interface SatelliteEntry extends SatelliteActivity {moduleId:string;key:string}
export const MAX_ACTIVITIES:number;
export function sanitizeSatellite(raw:unknown):SatelliteEnvelope|undefined;
export function collectSatellites(entries:ReadonlyArray<{module:{id:string};view:{satellites?:SatelliteActivity[]}}>,now?:number):SatelliteEntry[];

export interface ExternalActivity extends SatelliteActivity {provider:string}
export interface ExternalSnapshot {activities:ExternalActivity[]}
export function mergeExternal(entries:ReadonlyArray<{module:{id:string};view:{satellites?:SatelliteActivity[]}}>,external:ReadonlyArray<ExternalActivity>,now?:number):SatelliteEntry[];
