export const API_VERSION=1;
export function validate(a) {
 if(!a || typeof a.id!=="string" || !/^[a-z0-9-]{1,64}$/.test(a.id) || typeof a.title!=="string" || !a.title.trim() || a.title.length>100)throw new TypeError("Invalid activity");
 const priority=a.priority??50,severity=a.severity??"info";
 if(!Number.isFinite(priority)||priority<0||priority>100)throw new TypeError("Invalid priority");
 if(!["info","warning","critical"].includes(severity))throw new TypeError("Invalid severity");
 if(a.progress!==undefined&&(!Number.isFinite(a.progress)||a.progress<0||a.progress>100))throw new TypeError("Invalid progress");
 if(a.expiresAt!==undefined&&!Number.isFinite(a.expiresAt))throw new TypeError("Invalid expiration");
 if(a.detail!==undefined&&(typeof a.detail!=="string"||a.detail.length>500))throw new TypeError("Invalid detail");
 return {id:a.id,title:a.title,detail:a.detail??"",priority,severity,progress:a.progress,expiresAt:a.expiresAt,simulated:a.simulated===true};
}
