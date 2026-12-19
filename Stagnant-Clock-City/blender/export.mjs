import {chromium} from 'playwright'
const b=await chromium.launch({channel:'chrome'})
try{
let p=await b.newPage()
await p.goto('http://localhost:5187/?export')
await p.waitForFunction(()=>window.exportCity)
let [file]=await Promise.all([p.waitForEvent('download',{timeout:90000}),p.evaluate(()=>exportCity())])
await file.saveAs('blender/district.glb')
}finally{await b.close()}
