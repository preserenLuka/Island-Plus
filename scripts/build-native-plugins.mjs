import {readFile,writeFile,mkdir,rm} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';import {fileURLToPath} from 'node:url';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const ids=['server-monitor','download-tracker','peripheral-battery','performance','bluetooth-battery'];
const requested=process.argv[2]?[process.argv[2]]:ids;
for(const id of requested){
 if(!ids.includes(id))throw Error('Unknown plugin: '+id);
 const dir=resolve(root,'plugins',id),out=resolve(dir,'dist');
 const manifest=JSON.parse(await readFile(resolve(dir,'manifest.json'),'utf8'));
 const config=JSON.parse(await readFile(resolve(dir,'config.json'),'utf8'));
 if(id==='bluetooth-battery'){
  await rm(out,{recursive:true,force:true});await mkdir(resolve(out,'locales'),{recursive:true});
  const provider='island-plus-bluetooth-battery';
  const native={id:provider,version:manifest.version,sdk:'1.0',name:'meta.name',description:'meta.description',author:'Island Plus',homepage:'https://github.com/preserenLuka/Island-Plus',background:'background.js',persistent:false,modules:[{id:'main',title:'module.title',panel:'panel.html',size:{width:560,height:180}}],settings:[{key:'enabled',type:'boolean',label:'settings.enabled',default:config.enabled},{key:'warning-at',type:'number',label:'settings.warning',default:config.warningAt,min:0,max:100,step:1},{key:'critical-at',type:'number',label:'settings.critical',default:config.criticalAt,min:0,max:100,step:1},{key:'show-healthy',type:'boolean',label:'settings.healthy',default:config.showHealthy}],permissions:['provider:'+provider]};
  await writeFile(resolve(out,'plugin.json'),JSON.stringify(native,null,2));
  await writeFile(resolve(out,'locales/en.json'),JSON.stringify({'meta.name':'Bluetooth Battery (live)','meta.description':'Recently verified Bluetooth audio battery readings from Island Plus.','module.title':'Bluetooth Battery','settings.enabled':'Show battery activities','settings.warning':'Warning threshold (%)','settings.critical':'Critical threshold (%)','settings.healthy':'Show healthy batteries'},null,2));
  await writeFile(resolve(out,'activities.mjs'),await readFile(resolve(dir,'src/activities.mjs'),'utf8'));
  const settings='const settings=()=>({enabled:island.settings.get("enabled"),warningAt:island.settings.get("warning-at"),criticalAt:island.settings.get("critical-at"),showHealthy:island.settings.get("show-healthy")});';
  await writeFile(resolve(out,'background.js'),'import {bluetoothActivities} from "./activities.mjs";\nawait island.ready;\n'+settings+'\nasync function render(){let activities=[];try{activities=bluetoothActivities(await island.providers.get("island-plus-bluetooth-battery"),settings());}catch(e){console.warn("Bluetooth battery unavailable");}await island.setView("main",{active:false,satellite:{version:1,activities}});}\nconst alarms=await island.alarms.list();if(!alarms.some(a=>a.name==="refresh"&&a.every===30))await island.alarms.create("refresh",{every:30});island.onAlarm(name=>{if(name==="refresh")void render();});island.settings.subscribe(()=>{void render();});await render();\n');
  await writeFile(resolve(out,'panel.html'),'<!doctype html><html lang="en"><meta charset="utf-8"><h2>Bluetooth Battery</h2><p id="status"></p><script type="module" src="panel.js"></script></html>');
  await writeFile(resolve(out,'panel.js'),'import {bluetoothActivities} from "./activities.mjs";\nawait island.ready;\nfunction render(state){const list=bluetoothActivities(state,{enabled:true,showHealthy:true});document.getElementById("status").textContent=list.length?list.map(a=>a.title).join(" · "):"No recently verified connected audio battery readings";}\nrender(await island.providers.get("island-plus-bluetooth-battery"));island.providers.subscribe("island-plus-bluetooth-battery",render);\n');
  console.log('Built '+provider+' → '+out);continue;
 }
 const source=await readFile(resolve(dir,'src/index.mjs'),'utf8');
 if(manifest.apiVersion!==1)throw Error('Unsupported satellite API version');
 await rm(out,{recursive:true,force:true});await mkdir(resolve(out,'locales'),{recursive:true});
 const native={id:'island-plus-'+id,version:manifest.version,sdk:'1.0',name:'meta.name',description:'meta.description',author:'Island Plus',homepage:'https://github.com/preserenLuka/Island-Plus',background:'background.js',persistent:false,modules:[{id:'main',title:'module.title',panel:'panel.html',size:{width:560,height:150}}],settings:[{key:'simulation-active',type:'boolean',label:'settings.active',default:config.enabled===true},{key:'step',type:'number',label:'settings.step',default:0,min:0,max:100,step:1},{key:'priority',type:'number',label:'settings.priority',default:config.priority,min:0,max:100,step:1}],permissions:[]};
 await writeFile(resolve(out,'plugin.json'),JSON.stringify(native,null,2));
 await writeFile(resolve(out,'locales/en.json'),JSON.stringify({'meta.name':manifest.name+' (Island Plus simulation)','meta.description':'Simulated satellite demo. Requires Island Plus host for bubbles; no real measurements.','module.title':manifest.name,'settings.active':'Show simulated activity','settings.step':'Simulation step','settings.priority':'Satellite priority'},null,2));
 await writeFile(resolve(out,'background.js'),source+'\nawait island.ready;\nasync function render(){const activities=[];if(island.settings.get("simulation-active"))publish({upsert:a=>activities.push({...a,priority:island.settings.get("priority")})},island.settings.get("step"));await island.setView("main",{active:false,satellite:{version:1,activities}});}\nisland.settings.subscribe(()=>{void render();});await render();\n');
 await writeFile(resolve(out,'panel.html'),'<!doctype html><html lang="en"><meta charset="utf-8"><h2>Island Plus simulation</h2><p id="detail"></p><p>This is simulated, not a real measurement. Use plugin settings to change or disable the activity.</p><script type="module" src="panel.js"></script></html>');
 await writeFile(resolve(out,'panel.js'),source+'\nawait island.ready;\nfunction render(){const el=document.getElementById("detail");if(!island.settings.get("simulation-active")){el.textContent="Simulation disabled";return;}publish({upsert:a=>{el.textContent=a.title+(a.progress===undefined?"":" "+a.progress+"%")+" · "+a.detail;}},island.settings.get("step"));}island.settings.subscribe(render);render();\n');
 console.log('Built '+native.id+' → '+out);
}
