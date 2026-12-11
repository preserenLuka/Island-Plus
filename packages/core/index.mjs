import {validate} from '../satellite-api/index.mjs';
export class ActivityStore {
 #providers=new Map();#items=new Map();
 constructor(clock=Date.now){this.clock=clock;}
 register(id){
 if(typeof id!=="string"||!/^[a-z0-9-]{2,48}$/.test(id)||this.#providers.has(id))throw new Error("Invalid or duplicate provider");
 this.#providers.set(id,true);
 return Object.freeze({upsert:a=>this.#upsert(id,a),remove:key=>this.#items.delete(id+":"+key)});
 }
 setEnabled(id,on){if(!this.#providers.has(id))throw new Error("Unknown provider");this.#providers.set(id,Boolean(on));if(!on)for(const [key,a] of this.#items)if(a.provider===id)this.#items.delete(key);}
 #upsert(provider,input){if(!this.#providers.get(provider))throw new Error("Provider disabled");const a=validate(input),key=provider+":"+a.id,now=this.clock();this.#items.set(key,{...a,key,provider,createdAt:this.#items.get(key)?.createdAt??now,updatedAt:now});}
 snapshot(){const now=this.clock();for(const [key,a] of this.#items)if(a.expiresAt!==undefined&&a.expiresAt<=now)this.#items.delete(key);return [...this.#items.values()].sort((a,b)=>b.priority-a.priority||a.createdAt-b.createdAt||a.key.localeCompare(b.key)).map(a=>({...a}));}
}
export function layout(items,{left=0,right=0,max=4,width=140,gap=8,direction="auto"}={}){
 const capacity=n=>Math.max(0,Math.floor((n+gap)/(width+gap)));
 let l=capacity(left),r=capacity(right);if(direction==="left")r=0;if(direction==="right")l=0;
 const result={left:[],right:[],overflow:0};for(const a of items){if(result.left.length+result.right.length>=max||(!l&&!r)){result.overflow++;continue;}if(r&&(direction!=="both"||r>=l)){result.right.push(a);r--;}else if(l){result.left.push(a);l--;}}
 return result;
}
