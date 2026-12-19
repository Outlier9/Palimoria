import {chromium} from 'playwright'
const b=await chromium.launch({channel:'chrome',args:['--enable-gpu','--ignore-gpu-blocklist']})
try{
const page=await b.newPage({viewport:{width:process.env.HD?1920:1000,height:process.env.HD?1080:560}})
page.on('pageerror',e=>console.error(e));page.on('console',m=>{if(m.type()==='error') console.error(m.text().slice(0,350))})
await page.goto(process.env.URL||'http://localhost:5187')
await page.waitForFunction(()=>window.loaded,null,{timeout:18000})
console.log(await page.evaluate(()=>stats()))
let views={title:[],Z01:[0,25,0,.18],Z02:[-13,-59,.28,.105],Z03:[0,-127,.112,.158],Z04:[1,-208,-.163,.144],Z05:[20,-257,.146,.199],vault:[6,-23,0,.14],market:[-12,-64,.28,.11],sky:[35,-150,.085,.04,59]}
for(let [name,args] of Object.entries(views)){
if(process.argv.length>2&&!process.argv.includes(name))continue
if(args.length)await page.evaluate(a=>walk(...a),args)
await page.waitForTimeout(220)
await page.screenshot({path:'screenshots/'+name+'.jpg',quality:93})
}
}finally{await b.close()}
