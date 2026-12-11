export const DEFAULT_POSITION=Object.freeze({x:0.5,y:0.12});
const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
export function readPosition(value){
 const v=value&&typeof value==='object'?value:{};
 return {x:Number.isFinite(v.x)?clamp(v.x,0,1):DEFAULT_POSITION.x,y:Number.isFinite(v.y)?clamp(v.y,0,1):DEFAULT_POSITION.y};
}
export function fitPosition(position,viewport,shape,padding=12){
 const p=readPosition(position),w=Math.max(0,viewport.width),h=Math.max(0,viewport.height);
 const half=Math.min(w/2,Math.max(0,shape.width)/2+padding);
 const top=Math.min(h/2,padding),bottom=Math.max(top,h-Math.max(0,shape.height)-padding);
 return {x:clamp(p.x*w,half,w-half),y:clamp(p.y*h,top,bottom)};
}
export function dragPosition(point,viewport,shape,snap=true,padding=12){
 const w=Math.max(1,viewport.width),h=Math.max(1,viewport.height);
 const frame=fitPosition({x:point.x/w,y:point.y/h},viewport,shape,padding);
 if(snap){
  const half=Math.min(w/2,shape.width/2+padding);
  const top=Math.min(h/2,padding),bottom=Math.max(top,h-shape.height-padding);
  for(const candidate of [half,w/2,w-half])if(Math.abs(frame.x-candidate)<=16){frame.x=candidate;break;}
  for(const candidate of [top,(h-shape.height)/2,bottom])if(Math.abs(frame.y-candidate)<=16){frame.y=clamp(candidate,top,bottom);break;}
 }
 return readPosition({x:frame.x/w,y:frame.y/h});
}
