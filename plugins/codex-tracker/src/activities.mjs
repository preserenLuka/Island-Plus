export function codexActivities(state,settings={},now=Date.now()){
 if(!settings.enabled||state?.available!==true)return [];
 const out=[];
 if(settings.showWorking!==false&&Number.isSafeInteger(state.working)&&state.working>0)out.push({id:'working',title:'Codex · '+Math.min(state.working,999)+' active',detail:'Local Codex sessions currently marked working.',priority:65,severity:'info',expiresAt:now+60_000});
 if(settings.showDone!==false&&Number.isFinite(state.doneAt)&&state.doneAt<=now&&now-state.doneAt<60_000)out.push({id:'done',title:'Codex finished',detail:'A local Codex turn recently completed.',priority:70,severity:'info',expiresAt:state.doneAt+60_000});
 const warn=Number.isFinite(settings.warningAt)?Math.min(100,Math.max(0,settings.warningAt)):80;
 const critical=Number.isFinite(settings.criticalAt)?Math.min(100,Math.max(warn,settings.criticalAt)):Math.max(warn,95);
 if(settings.showLimits!==false&&Array.isArray(state.limits))for(const l of state.limits.slice(0,2)){
  if(!['primary','secondary'].includes(l?.id)||!Number.isFinite(l.usedPct)||l.usedPct<warn||l.usedPct>100||!Number.isFinite(l.updatedAt)||l.updatedAt>now+5000||now-l.updatedAt>86400000|| (Number.isFinite(l.resetsAt)&&l.resetsAt*1000<=now))continue;
  const severity=l.usedPct>=critical?'critical':'warning';
  const window=Number.isFinite(l.windowMinutes)?' ('+l.windowMinutes+' min window)':'';
  out.push({id:'limit-'+l.id,title:'Codex limit '+Math.round(l.usedPct)+'%',detail:'Reported usage'+window+'.',progress:l.usedPct,severity,priority:severity==='critical'?95:80,expiresAt:Math.min(now+60000,Number.isFinite(l.resetsAt)?l.resetsAt*1000:Infinity)});
 }
 return out;
}
