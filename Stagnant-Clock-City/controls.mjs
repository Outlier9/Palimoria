import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const b=await chromium.launch({channel:'chrome'})
try{
const p=await b.newPage()
await p.goto(process.env.URL||'http://localhost:5189')
await p.click('#enter')
const press=async k=>{await p.keyboard.press(k);await p.waitForTimeout(170)}
await press('m')
assert(await p.isVisible('#map img'))
await p.click('#map button')
await press('p')
assert.match(await p.innerText('#mode'),/摄影/)
await press('p')
await press('Space')
assert((await p.evaluate(()=>stats().position.y))>1.8)
await press('Escape')
await p.waitForSelector('#level',{timeout:2000})
for(let index of [0,2,1])await p.selectOption('#level',{index})
await p.click('#resume')
await p.evaluate(()=>walk(25,-285))
await press('h');await press('e')
assert.match(await p.innerText('article p'),/KEEP/)
await press('f');assert.match(await p.innerText('article p'),/仍然/)
await press('r');assert.equal(await p.evaluate(()=>stats().position.z),25)
console.log('map photo jump pause quality E F reset: PASS')
}finally{await b.close()}
