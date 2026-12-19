import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}})
 await page.goto(process.env.URL||'http://localhost:5189')
 await page.click('#enter')
 for(let i=1;i<=5;i++){
  await page.keyboard.press(String(i))
  await page.waitForTimeout(180)
  let [x,z,eye,mark]=await page.evaluate(i=>[feet.x,feet.z,stats().eye.distanceTo(feet),marks[i-1]],i)
  assert.equal(x,mark[0]);assert.equal(z,mark[1]);assert(eye>4)
  console.log('Z0'+i,x,z,eye)
 }
 await page.keyboard.press('v')
 await page.waitForFunction(()=>stats().eye.distanceTo(feet)<.01,null,{timeout:3000})
 await page.keyboard.press('v')
 await page.waitForFunction(()=>stats().eye.distanceTo(feet)>4,null,{timeout:3000})
}finally{await browser.close()}
