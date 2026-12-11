import {readFile,mkdir,writeFile,access} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const here=dirname(fileURLToPath(import.meta.url));
const root=resolve(here,'../..');
export const UPSTREAM_SHA='918a6cafb63d49e316bb3f38fec6ba2cd829bab3';
const target=process.argv[2]&&resolve(process.argv[2]);
if(!target)throw Error('Usage: node packages/upstream-adapter/apply.mjs <clean upstream checkout>');
const git=(...args)=>execFileSync('git',['-C',target,...args],{encoding:'utf8'}).trim();
if(git('rev-parse','HEAD')!==UPSTREAM_SHA)throw Error('Upstream commit mismatch; review integration before updating');
if(git('status','--porcelain'))throw Error('Upstream checkout must be clean; refusing to overwrite changes');
const changed=new Map();
async function replace(path,old,next){
 const text=changed.get(path)??await readFile(resolve(target,path),'utf8');
 if(text.split(old).length!==2)throw Error('Expected exactly one integration anchor in '+path+': '+old);
 changed.set(path,text.replace(old,next));
}
async function add(path,source){
 try{await access(resolve(target,path));throw Error('Refusing to overwrite '+path);}catch(e){if(e.code!=='ENOENT')throw e;}
 changed.set(path,await readFile(source,'utf8'));
}
await replace('src/core/plugins/types.ts','export interface PluginView {','import type { SatelliteEnvelope } from "../../island-plus/wire.mjs";\n\nexport interface PluginView {\n\tsatellite?: SatelliteEnvelope;');
await replace('src/core/types.ts','export interface ModuleView {','import type { SatelliteActivity } from "../island-plus/wire.mjs";\n\nexport interface ModuleView {\n\tsatellites?: SatelliteActivity[];');
await replace('src/core/plugins/host.ts','function sanitizeView(raw: unknown): PluginView {','import { sanitizeSatellite } from "../../island-plus/wire.mjs";\n\nfunction sanitizeView(raw: unknown): PluginView {');
await replace('src/core/plugins/host.ts','active: v.active === true,','active: v.active === true,\n\t\tsatellite: sanitizeSatellite(v.satellite),');
await replace('src/core/plugins/modules.tsx','active: !!view?.active && !!compact,','active: !!view?.active && !!compact,\n\t\tsatellites: view?.satellite?.activities,');
await replace('packages/plugin-sdk/index.d.ts','export interface PluginView {','export interface PluginView {\n\t/** Island Plus extension. Stock hosts ignore this optional field. */\n\tsatellite?: { version: 1; activities: { id: string; title: string; detail?: string; priority?: number; severity?: "info" | "warning" | "critical"; progress?: number; expiresAt?: number; simulated?: boolean }[] };');
await replace('src/components/Island.tsx','import { useEffect, useMemo } from "react";','import { useEffect, useMemo, useRef } from "react";\nimport { SatelliteRow } from "../island-plus/SatelliteRow";\nimport { satellitePreferences } from "../island-plus/SatelliteSettings";\nimport { useSettings } from "../core/settings";');
await replace('src/components/Island.tsx','const ctl = useIslandController(modules);','const ctl = useIslandController(modules);\n\tconst shell = useRef<HTMLDivElement>(null);\n\tconst satellitePrefs = satellitePreferences(useSettings());');
await replace('src/components/Island.tsx','onPointerDown={drag.onPointerDown}','ref={shell}\n\t\t\t\t\t\tonPointerDown={drag.onPointerDown}');
await replace('src/components/Island.tsx','<SecondaryBubble entry={showSecondary ? secondary : undefined} {...bubble} />','<SecondaryBubble entry={showSecondary ? secondary : undefined} {...bubble} />\n\t\t\t\t\t\t{resting && !v.docked && !drag.dragging && satellitePrefs.enabled && <SatelliteRow entries={ctl.entries} shell={shell} x={drag.style.x} scaleX={drag.style.scaleX} skewX={drag.style.skewX} leftReserved={Math.max(g.ear, ambientWidth(ambientCount))} rightReserved={Math.max(g.ear, showSecondary ? BUBBLE_GAP + BUBBLE : 0)} direction={satellitePrefs.direction} max={satellitePrefs.max} onOpen={ctl.expand} />}');
await replace('src/settings/pages/plugins/PluginsPage.tsx','import { useCallback, useEffect, useState } from "react";','import { useCallback, useEffect, useState } from "react";\nimport { SatelliteSettings } from "../../../island-plus/SatelliteSettings";');
await replace('src/settings/pages/plugins/PluginsPage.tsx','<DeveloperMode />','<SatelliteSettings values={values} />\n\t\t\t<DeveloperMode />');
for(const file of ['wire.mjs','wire.d.mts','SatelliteRow.tsx','SatelliteSettings.tsx'])await add('src/island-plus/'+file,resolve(here,'src',file));
await add('src/island-plus/core/index.mjs',resolve(root,'packages/core/index.mjs'));
await add('src/island-plus/core/index.d.mts',resolve(here,'src/core.d.mts'));
await add('src/island-plus/satellite-api/index.mjs',resolve(root,'packages/satellite-api/index.mjs'));
for(const [path,text] of changed){const dest=resolve(target,path);await mkdir(dirname(dest),{recursive:true});await writeFile(dest,text);}
console.log('Applied Island Plus satellite adapter to '+UPSTREAM_SHA+' ('+changed.size+' files). Review git diff before building.');
