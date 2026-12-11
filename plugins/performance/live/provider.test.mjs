import {test} from 'node:test';import assert from 'node:assert/strict';import {metrics,read} from './index.mjs';
test('known frametime and 1% low',()=>{const m=metrics('Application,FrameTime',[...Array(99).fill('RocketLeague.exe,5'),'RocketLeague.exe,20'],'rocketleague.exe');assert.ok(Math.abs(m.fps-100000/515)<0.001);assert.equal(m.onePercentLow,50);assert.equal(metrics('Application,FrameTime',['other.exe,10'],'game.exe'),null);});
test('stale recording is removed',async()=>{assert.deepEqual(await read({csvPath:'x'},{now:100000,statFile:async()=>({isFile:()=>true,mtimeMs:0})}),[]);});
