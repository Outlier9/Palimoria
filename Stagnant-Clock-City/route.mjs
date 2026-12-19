import {chromium} from 'playwright'
import fs from 'node:fs'
const b=await chromium.launch({channel:'chrome',args:['--enable-gpu']})
try{
const p=await b.newPage({viewport:{width:960,height:540}})
await p.goto(process.env.URL||'http://localhost:5189')
await p.waitForFunction(()=>window.loaded)
await p.click('#enter')
await p.keyboard.down('Shift')
let record=[]
for(let [key,axis,end,s] of [['a','x',-3.6,-1],['w','z',4,-1],['a','x',-6.6,-1],['w','z',-16,-1],['a','x',-9.49,-1],['w','z',-34,-1],['a','x',-11.6,-1],['w','z',-78.6,-1],['d','x',-.4,1],['w','z',-214.5,-1],['d','x',19.5,1],['w','z',-293,-1]]){
await p.keyboard.down(key)
try{await p.waitForFunction(([a,e,s])=>s*(stats().position[a]-e)>=0,[axis,end,s],{timeout:28500})}catch(e){console.error('blocked',await p.evaluate(()=>stats()));throw e}
await p.keyboard.up(key);await p.waitForTimeout(350)
let pos=await p.evaluate(()=>stats().position);record.push(pos);console.log(pos)
}
fs.writeFileSync('design/walk.json',JSON.stringify(record,null,2))
}finally{await b.close()}
