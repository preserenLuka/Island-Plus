export interface Position {x:number;y:number}
export interface Size {width:number;height:number}
export const DEFAULT_POSITION:Readonly<Position>;
export function readPosition(value:unknown):Position;
export function fitPosition(position:Position,viewport:Size,shape:Size,padding?:number):Position;
export function dragPosition(point:Position,viewport:Size,shape:Size,snap?:boolean,padding?:number):Position;
