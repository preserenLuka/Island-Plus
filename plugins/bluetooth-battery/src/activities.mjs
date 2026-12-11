export function bluetoothActivities(state,settings={},now=Date.now()){
 const warn=Number.isFinite(settings.warningAt)?Math.min(100,Math.max(0,settings.warningAt)):20;
 const crit=Number.isFinite(settings.criticalAt)?Math.min(warn,Math.max(0,settings.criticalAt)):Math.min(warn,10);
 if(!settings.enabled||!Array.isArray(state?.devices))return [];
 const seen=new Set(),out=[];
 for(const d of state.devices.slice(0,8)){
  if(typeof d?.id!=='string'||!(/^[a-f0-9]{24}$/.test(d.id))||seen.has(d.id)||typeof d.name!=='string'||!Number.isInteger(d.level)||d.level<0||d.level>100||!Number.isFinite(d.verifiedAt)||d.verifiedAt>now+5000||now-d.verifiedAt>=150000)continue;
  seen.add(d.id);
  const severity=d.level<=crit?'critical':d.level<=warn?'warning':'info';
  if(severity==='info'&&!settings.showHealthy)continue;
  out.push({id:d.id,title:d.name.slice(0,80)+' '+d.level+'%',detail:'Bluetooth audio battery · Windows reported '+d.level+'%',progress:d.level,severity,priority:severity==='critical'?90:severity==='warning'?75:20,expiresAt:d.verifiedAt+150000,simulated:false});
 }
 return out;
}
