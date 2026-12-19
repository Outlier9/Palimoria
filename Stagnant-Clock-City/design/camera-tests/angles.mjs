import {chromium} from 'playwright'
const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
const page=await b.newPage({viewport:{width:process.env.HD?1920:1000,height:process.env.HD?1080:560}})
page.on('pageerror',e=>console.error(e));page.on('console',m=>{if(m.type()==='error') console.error(m.text().slice(0,350))})
await page.goto(process.env.URL||'http://localhost:5187')
await page.waitForFunction(()=>window.loaded,null,{timeout:18000})
console.log(await page.evaluate(()=>stats()))
let views={streetA:[-13,-59,.28,.1],streetB:[-13,-63,.29,.14],streetC:[-13,-52,.28,.155],streetD:[-11,-62,.21,.127],courtA:[0,-131,.13,.125],bridgeA:[1,-213,-.29,.155],bridgeB:[6,-215,-.165,.13],bridgeC:[0,-206,-.15,.13]}
for(let [name,args] of Object.entries(views)){
if(process.argv.length>2&&!process.argv.includes(name))continue
if(args.length)await page.evaluate(a=>walk(...a),args)
await page.waitForTimeout(220)
await page.screenshot({path:'design/camera-tests/'+name+'.jpg',quality:93})
}
}finally{await b.close()}
