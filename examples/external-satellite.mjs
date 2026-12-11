// Node 20+. The host must have the same provider token configured at launch.
const provider=process.env.ISLAND_PLUS_PROVIDER??'voxora';
const token=process.env.ISLAND_PLUS_PROVIDER_TOKEN;
const port=Number(process.env.WINDOWS_ISLAND_PORT??process.env.DYNAMIC_ISLAND_PORT??5199);
if(!/^[a-z0-9][a-z0-9-]{0,46}[a-z0-9]$/.test(provider)||!token||!Number.isInteger(port)||port<1||port>65535)throw Error('Set a valid provider, token and port');
const clear=process.argv.includes('--clear');
const response=await fetch('http://127.0.0.1:'+port+'/satellite/v1/'+provider,{method:clear?'DELETE':'PUT',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},...(clear?{}:{body:JSON.stringify({version:1,activities:[{id:'status',title:'Listening',detail:'External demo',simulated:true,priority:70,severity:'info',expiresAt:Date.now()+60_000}]})})});
console.log(response.status,await response.text());if(!response.ok)process.exitCode=1;
