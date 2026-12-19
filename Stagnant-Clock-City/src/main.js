import {actors} from './actors'
import {afterRain} from './rain'
import {details} from './details'
import {horizon} from './horizon'
import {finish} from "./finish"
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {street} from './street'
import {player} from './player'
import {city} from './city'
const scene=new T.Scene(),camera=new T.PerspectiveCamera(66,innerWidth/innerHeight,.065,800),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
document.body.append(renderer.domElement)
renderer.shadowMap.enabled=true
renderer.shadowMap.autoUpdate=false
renderer.shadowMap.type=T.PCFShadowMap
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.04
scene.fog=new T.FogExp2(0xacc4ec,.004)
scene.background=new T.Color(0xa7c9ee)
const sun=new T.DirectionalLight(0xffe0b2,6.45)
sun.target.position.set(0,12,-145);sun.position.set(94,184,-176)
Object.assign(sun.shadow.camera,{left:-187,right:187,top:160,bottom:-160,near:.1,far:460})
sun.shadow.normalBias=.066;sun.shadow.bias=-.00012
sun.castShadow=true
scene.add(sun,sun.target,new T.HemisphereLight(0xb6ceff,0xab8590,1.44))
let level=1;function quality(q){level=q;
renderer.setPixelRatio(Math.min(devicePixelRatio,[.7,1,1.6][q]))
renderer.setSize(innerWidth,innerHeight)
sun.shadow.mapSize.setScalar(Math.min(renderer.capabilities.maxTextureSize,[2048,4096,8192][q]))
sun.shadow.map?.dispose();sun.shadow.map=null;renderer.shadowMap.needsUpdate=true
}
quality(1)
onresize=()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}
const progress=document.querySelector('#progress'),loader=new T.TextureLoader()
let done=0
const [stoneTex,pave,norm,pnorm,sky,tower]=await Promise.all(['stone.jpg','pave.jpg','normal.png','wet.png','sky.jpg','tower.glb'].map(async f=>{
let v=f.endsWith('glb')?(await new GLTFLoader().loadAsync('/'+f)).scene:await loader.loadAsync('/'+f)
if(v.isTexture){v.wrapS=v.wrapT=T.RepeatWrapping;v.anisotropy=8;if(f.endsWith('jpg'))v.colorSpace=T.SRGBColorSpace}
progress.textContent=Math.round(++done/6*100)+'%';return v}))
sky.mapping=T.EquirectangularReflectionMapping;scene.background=scene.environment=sky;scene.environmentIntensity=.33
const mat={}
for(const [k,c] of Object.entries({stone:0xc9c0aa,trim:0xe3d5b9,dark:0x596572,wood:0x54382a,red:0x85363c,gold:0xb78c44,glass:0x94532b,iron:0x302e2b,roof:0x39445a,green:0x354e39,light:0xffce82,floor:0x777075})){
let m=mat[k]=new T.MeshStandardMaterial({color:c,roughness:.74})
if(['stone','dark','trim','floor','wood','roof'].includes(k))Object.assign(m,{map:k==='floor'?pave:stoneTex,normalMap:k==='floor'?pnorm:norm})
if(k==='floor'){m.normalScale.setScalar(1.67);pave.repeat.set(1.8,1.8);pnorm.repeat.set(1.8,1.8)}
if(k==='floor')Object.assign(m,{roughness:.31,roughnessMap:pave})
if(['gold','iron','glass'].includes(k))Object.assign(m,{metalness:.7,roughness:.34})
if(k==='glass')m.emissive.setHex(0xffa13a).multiplyScalar(1.08)
if(k==='light')m.emissive.setHex(0xff9e31).multiplyScalar(6)
}
tower.position.set(20,36,-296);tower.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true;o.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>', 'gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,smoothstep(40.,470.,vFogDepth)*.59);')};if(/^Stone/i.test(o.material.name))Object.assign(o.material,{map:stoneTex,normalMap:norm})}})
// Directional staining and warm edge wear in world units, independent of module seams.
for(const m of [mat.stone,mat.trim,mat.dark,mat.floor]){
 m.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 masonry;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n masonry=(modelMatrix*vec4(position,1.)).xyz;')
   s.fragmentShader='varying vec3 masonry;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec2 vein=vec2(masonry.x+.75*masonry.z,masonry.y+.32*masonry.z);
   float grains=texture2D(map,vein*vec2(.089,.025)).r;
   float crust=texture2D(map,vein*vec2(.43,.061)).r;
   float variation=clamp((grains-.58)*1.24+(crust-.52)*.34,-.32,.29);
   diffuseColor.rgb*=vec3(.94,.96,1.)+vec3(1.1,.93,.68)*variation;`)
 }
}
const points=[],blocks=[],lands=[]
function ground(x,z){
if(blocks.some(([a,b,w,d])=>Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2))return null
for(let l of lands){let h=l(x,z);if(h!=null)return h}return null
}
const api={scene,mat,lands,block:(...a)=>blocks.push(a),poi:(...a)=>points.push(a)}
city(api);street(api);details(api);horizon(api)
const batches=new Map()
scene.updateMatrixWorld()
scene.traverse(o=>{
if(!o.isMesh||Array.isArray(o.material)||o.isInstancedMesh||o.material.isShaderMaterial||o.userData.unbatched)return
let p=o.getWorldPosition(new T.Vector3()),k=[o.material.id,Math.floor(p.z/52),Math.round(p.x/68),!!o.geometry.index].join()
let g=o.geometry.clone().applyMatrix4(o.matrixWorld)
if(!batches.has(k))batches.set(k,[o.material,[]])
batches.get(k)[1].push(g);o.visible=false
})
for(let [m,list] of batches.values()){
let o=new T.Mesh(mergeGeometries(list),m)
o.castShadow=!m.transparent;o.receiveShadow=true;scene.add(o)
}
scene.add(tower)
const animate=actors(scene),rain=afterRain(scene,pnorm,pave)
const dial=tower.children.filter(o=>o.name.startsWith('L2'))

function sightline(z){
  const far=T.MathUtils.smoothstep(z,-222,-25)
  tower.scale.setScalar(1+far*1.16+.41*Math.exp(-Math.pow((z+204)/26,2)))
  tower.position.set(20+far*45+31*Math.exp(-Math.pow((z+210)/27,2))*T.MathUtils.smoothstep(z,-249,-220),36,-296)
  for(const part of dial){
    part.scale.setScalar(.83+.17*far)
    part.position.set(0,-16.5*(1-far),4.25*(1-far))
  }
}

window.stats=()=>({...renderer.info.render,load:window.loaded,position:window.feet,eye:camera.position,draw:renderer.domElement.width})
window.ground=ground
const render=finish(renderer,camera,scene);let tick=player({camera,renderer,ground,points,quality,animate}),last=performance.now()
function frame(t){
tick(Math.min(.05,(t-last)/1000));last=t
sightline(camera.position.z);rain(camera.position,level);render(level)
window.loaded??=performance.now()
requestAnimationFrame(frame)}
requestAnimationFrame(frame)
if(import.meta.env.DEV && location.search.includes('export')){
window.exportCity=async()=>{
const {GLTFExporter}=await import('three/addons/exporters/GLTFExporter.js')
for(let [k,m] of Object.entries(mat))m.name=k
sightline(-260)
const objects=scene.children.filter(o=>o.visible&&!o.isReflector&&!o.material?.isShaderMaterial&&(o.isMesh||o.isGroup))
for(const o of objects)if(o.isGroup&&!o.name)o.name='Cast'

for(let o of objects)if(o.isMesh){
o.geometry.computeBoundingBox()
const p=o.geometry.boundingBox.getCenter(new T.Vector3())
o.name=(o.material.name||'Detail')+'_'+Math.round(p.x)+'_'+Math.round(-p.z)
}
let bytes=await new GLTFExporter().parseAsync(objects,{binary:true})
let link=document.createElement('a');link.href=URL.createObjectURL(new Blob([bytes]));link.download='district.glb';link.click()
}}
