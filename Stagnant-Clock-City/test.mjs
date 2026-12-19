import {chromium} from 'playwright'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
const page=await b.newPage({viewport:{width:1920,height:1080},deviceScaleFactor:2})
page.on('pageerror',console.error)
await page.goto(process.env.URL||'http://localhost:5187')
await page.waitForFunction(()=>window.loaded)
await page.click('#enter')
await page.keyboard.down('w');await page.waitForTimeout(1300);await page.keyboard.up('w')
console.log(await page.evaluate(()=>stats()))
const report=await page.evaluate(async()=>{
let paths=[[[0,25],[-4,21],[-4,14],[-12,-40],[-12,-79],[0,-79],[0,-215],[20,-215],[20,-294]],[[6,21],[6,-29]],[[-12,-56],[-30,-56],[-30,-76],[-12,-76]],[[-12,-49],[-4,-49]],[[-12,-66],[-30,-66]]]
const gl=document.querySelector('canvas').getContext('webgl2'),ext=gl.getExtension('WEBGL_debug_renderer_info')
let report={gpu:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),load:loaded,tests:[],paths}
const frame=()=>new Promise(r=>requestAnimationFrame(r))
const key=(code,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{code}))
for(let path of paths){
let [x,z]=path[0]
for(let [a,b] of path.slice(1)){
for(let t=0;t<=1;t+=.001){
let X=x+(a-x)*t,Z=z+(b-z)*t
if([[0,0],[.3,0],[-.3,0],[0,.3],[0,-.3]].some(([i,j])=>ground(X+i,Z+j)==null)){console.log('blocked');report.blocked??=[];report.blocked.push([X,Z]);break}
}
x=a;z=b
}}
for(let [x,z,frames] of [[0,25,86],[-12,-42,100],[0,-125,110],[0,-180,120],[20,-263,110],[6,-17,65]]){
walk(x,z,0,.21)
for(let i=0;i<12;i++)await frame()
key('KeyW',true);key('ShiftLeft',true)
let times=[],calls=0,tris=0,start=await frame(),last=start
for(let i=0;i<frames;i++){
window.dispatchEvent(new MouseEvent('mousemove',{buttons:1,movementX:Math.round(Math.sin(i*.083)*4)}))
let t=await frame();times.push(t-last);last=t
let s=stats();calls+=s.calls;tris+=s.triangles
}
key('KeyW',false);key('ShiftLeft',false)
report.tests.push({x,z,fps:+(frames*1000/(last-start)).toFixed(1),p95:times.sort((a,b)=>a-b)[Math.floor(frames*.95)],calls:Math.round(calls/frames),triangles:Math.round(tris/frames),end:stats().position.toArray()})
}
return report})
console.log(report);fs.writeFileSync('design/perf.json',JSON.stringify(report,null,2))
}finally{await b.close()}
