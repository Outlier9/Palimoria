import * as T from 'three'
export function details({arch,box,cyl,mat,scene,mesh,sign,lamp,flag,ivy,tree,turret,block}){
const {dark,stone,wood,gold,trim,iron,light,glass}=mat
const pi=Math.PI
const glow=document.createElement('canvas');glow.width=glow.height=128
let ctx=glow.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64)
for(let [t,a] of [[0,1],[.13,.48],[.44,.105],[1,0]])grad.addColorStop(t,'rgba(255,154,46,'+a+')')
ctx.fillStyle=grad;ctx.fillRect(0,0,128,128)
const gm=new T.SpriteMaterial({map:new T.CanvasTexture(glow),color:0xffc373,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
function flare(x,y,z,w){let f=new T.Sprite(gm);f.position.set(x,y,z);f.scale.setScalar(w);scene.add(f)}
function torch(x,y,z){
  box(x,y+.47,z-.23,.07,.075,.56,iron)
  cyl(x,y,z,.165,.106,.52,light,6)
  for(let j of [-1,1]){
    cyl(x,y+.31*j,z,j>0?.033:.13,j>0?.25:.08,.16,iron,6)
    for(let k of [-1,1])box(x+j*.106,y,z+.078*k,.023,.55,.023,iron)
  }
  flare(x,y,z+.25,1.12);let g=new T.PointLight(0xff9a39,17,5.6);g.position.set(x,y,z+.23);scene.add(g)
}
for(let j of [-1,1]){
let X=4.35*j
box(X,1.15,27.78,1.12,2.3,.46,stone)
torch(j*3.45,1.67,27.97)
ivy(X,5,27.82,1.55,3.65)
}
sign(-3.34,2.45,28.02,'EAST GATE',1.52)
function crate(x,y,z,w){
  box(x,y+w*.5,z,w,w,w,wood)
  for(let j of [-1,1]){
    for(let k of [-1,1]){
      box(x+j*w*.46,y+w*.5,z+k*w*.46,.1,w,.1,iron)
      box(x,y+w*(.5+j*.46),z+k*w*.48,w,.085,.09,dark)
    }
    box(x,y+w*.5,z+.51*w,w*1.23,.082,.052,iron,0,j*.785)
  }
}
function barrel(x,y,z){
 cyl(x,y+.5,z,.39,.39,1,wood,14)
 for(let h of [.063,.23,.81,.94])cyl(x,y+h,z,.41,.41,.06,iron,14)
}
function lancet(x,y,z,s){
 box(x,y,z,1.28*s,2.58*s,.16,iron)
 box(x,y,z+.095,1.08*s,2.45*s,.12,glass)
 for(let j of [-1,1]){
   box(x+j*.72*s,y,z,.23*s,2.8*s,.53,trim)
   box(x+j*.17*s,y,z+.19,.054*s,2.5*s,.1,iron)
 }
 box(x,y-1.37*s,z,1.9*s,.19*s,.7,trim)
 for(let i=0;i<11;i++){
   let a=pi*(i+.5)/11
   box(x+.71*s*Math.cos(a),y+1.25*s+.71*s*Math.sin(a),z,.27*s,.215*s,.6,trim,0,a)
 }
 for(let a of [-.7,.55,1.23])box(x,y+a*s,z+.22,s*1.13,.054,.08,iron)
}
for(let j of [-1,1]){
  let x=j*9.47,z=15.3
  turret(x,0,z,4.5,10.65,false)
  block(x,z,4.4,4.4)
  for(let a of [-1,1])for(let y of [2.17,5.42,8.79])lancet(x+a*1.14,y,z+2.47,.71)
  flag(j*8.04,5.61,z+2.98,1.63,6.82)
  torch(7.29*j,2.02,z+3.01)
  for(let a of [3.78,7.11,10.6]){
    box(x,a,z,4.93,.19,4.93,trim)
    ivy(x+j*1.45,a,z+2.49,2.9,1.82)
  }
  for(let a=-3;a<=3;a++)box(x+a*.67,11.42,z+2.19,.55,.68,.61,trim)
  for(let a of [0,1])crate(j*(7.48+a*.89),0,19.04,.86)
  crate(j*7.88,.86,19.04,.73);barrel(j*8.59,0,19.65)
  block(j*8.1,19.35,2.05,1.48)
  for(let y of [1.26,2.21,3.85]){
    box(j*4.42,y,27.87,1.37,.17,.58,trim)
  }
  for(let a of [1,2]){
    tree(j*(8.6+a),0,14.8,11+a*1.3)
  }
  for(let k=0;k<3;k++){
    let z=-129-k*11
    arch(j*16,12,z,9,9.5,1.8,pi/2)
    block(j*16,z-5,2.2,1)
  }
  torch(j*6.45,14,-157.3)
  torch(20+j*5.42,38.72,-294.8)
  flag(20+j*10,44.65,-294.8,2.08,10)
  box(20+j*10,43,-295.56,2.41,14,.79,stone)
  box(20+j*13,39.8,-293,2.46,7.6,2.46,stone);block(20+j*13,-293,2.46,2.46);box(20+j*13,43.57,-293,2.83,.37,2.83,trim)
  tree(20+j*13,43.5,-293,8.23)
  box(20+j*17.35,57,-298,4.9,42,5,stone)
  for(let a of [0,1,2]){
    lancet(20+j*17.35,54+a*8,-295.45,1.45)
    box(20+j*17.35,51+a*8,-297.8,5.45,.44,5.7,trim)
  }
}
arch(0,12,-124.4,8,6,1.2)
for(let j of [-1,1]){
  block(4.47*j,-124.4,1.04,1.1)
  ivy(j*4.34,18.3,-123.63,1.24,3)
}
// Aqueduct over the sloping gate road, repair terrace and spillway mouths.
box(-12,4.5,2,4.62,8.9,2,stone)
box(-.04,4.5,2,2.51,8.9,2,stone)
box(-6.46,9.22,2,16,.38,2.44,trim)
for(let x=-14;x<1.5;x+=1.22)box(x,9.72,2,.54,.78,1.92,stone)
ivy(-7,9.52,3.25,6,2.92)
ivy(-.42,9.52,3.25,2,4.13)
turret(-13,0,-6,6,15,false);block(-13,-6,6,6)
for(let z of [-5,-18,-28]){tree(-11.9,2,z,9);tree(-.4,1,z,7)}
for(let j of [-1,1]){
 let X=20+j*5.6
 box(X,39.6,-255,1.2,7.2,2.5,stone)
 for(let h of [36.6,40.3,42.8])box(X,h,-255,1.62,.26,2.94,trim)
 torch(X,38.17,-253.36)
}
for(let x of [-13,-8.4]){
 arch(x,12,-149,3.6,3.85,1.7)
 box(x,13.85,-149.1,3.58,3.71,.33,iron)
 for(let i=-3;i<=3;i++)box(x+.41*i,13.62,-148.84,.079,3.23,.19,dark)
}
block(-11,-151,11,5);box(-11,15.8,-151,11,7.62,4,stone)
box(-11,19.8,-151,11.6,.4,4.58,trim)
turret(-13,19.92,-154,7,11,false)
const foam=new T.MeshStandardMaterial({color:0xd1ecff,transparent:true,opacity:.64,roughness:.19})
for(let i=0;i<64;i++){
 let x=-9.2+Math.sin(i*37)*.86,t=i%16/16
 let g=new T.TubeGeometry(new T.CatmullRomCurve3([new T.Vector3(x,19.92,-148.56),new T.Vector3(x,19.71,-147.66),new T.Vector3(x,17,-146.6),new T.Vector3(x,12.18+t*.36,-146.1)]),9,.015+.022*t,4)
 mesh(g,0,0,0,foam)
}
for(let j=0;j<57;j++){
 let a=j*.24
 cyl(-11+Math.cos(a)*8.67,12.17,-140+Math.sin(a)*8.67,.04,.11,.14+.13*Math.sin(j*17),mat.green,4)
}

for(let j of [-1,1]){
 for(let i=0;i<5;i++){
   let x=j*(7.22+i*.33)
   ivy(x,10.75,17.9,.7,2+i*.57)
 }
 for(let y of [2.3,5.7,9.1]) {
   let x=j*7.08,z=15.5
   box(x,y,z,.32,2.35,1.23,iron)
   box(x-j*.16,y,z,.12,2.09,1,glass)
   for(let k of [-1,1])box(x-j*.26,y,z+k*.22,.08,2.1,.06,iron)
   box(x-j*.26,y,z,.1,.055,1.14,iron)
   box(x,y-1.25,z,.85,.17,1.64,trim)
 }
 for(let i=0;i<2;i++)tree(9.47*j+i,10.9,15,3.4+i*.88)
 for(let i=0;i<4;i++){
    let X=j*(8+i*1.3)
    box(X,26.3,-164,1.2,1.4,5.4,stone)
 }
}
// The transverse bridge lands on a separate pier beside the playable stair.
turret(.2,6,-239,5.4,39,false)
flag(.2,38,-236,1.26,8.2)
ivy(.2,45,-236.2,5.2,6)
for(let k of [-1,1]){tree(6+k*2.6,46.6,-251,4.5);tree(.2+k,45.55,-239,3.7)}
for(let x of [-15]){
  turret(x,0,-18,4.1,x>0?12:16,false)
  flag(x,8,-15.4,1.2,6)
}
// Clock repair stall, brass regulator, wood samples, ledgers.
for(let [x,z] of [[-15.12,-62],[-8.98,-66]]){
  let s=x<-12?1:-1
  for(let a of [-1,1])for(let b of [-1,1])box(x+a*.36,6.53,z+b*1.06,.105,1.06,.11,wood)
  box(x,7.06,z,.94,.12,2.38,wood)
  block(x,z,.89,2.36)
  for(let i=0;i<6;i++)box(x+s*.14,7.19,z+.31+i*.11,.33,.19+i*.027,.077,i%2?mat.red:wood)
  for(let i=0;i<3;i++){
    let r=.17+.055*i,Z=z-.84+i*.35
    mesh(new T.TorusGeometry(r,.025,6,28),x+s*.2,7.19+r,Z,gold,Math.PI*.41)
    cyl(x+s*.2,7.17,Z,.16,.19,.09,iron)
  }
  crate(x,6,z+1.58,.72);barrel(x+s*.15,6,z-1.77)
  block(x,z+1.58,.68,.68);block(x,z-1.77,.72,.72)
  for(let j of [-1,1])box(x+s*.35,7.55,z+j*1.21,.11,3.1,.11,wood)
  box(x+s*.15,9.18,z,1.71,.15,2.98,mat.red,0,-s*.19)
  torch(x+s*.38,8.48,z+.77)
}
sign(-15.41,9.57,-61.85,'KEEP TIME',2.14)
for(let j=0;j<4;j++){
  let a=j*.6
  box(-14.73+j*.17,6.92,-57.5,.145,1.89,.18,wood,.1,.13+a*.07)
}
for(let i=0;i<4;i++){
 let z=-56.3-i*2.9
 ivy(-15.73,11.52,z,1.02,3.4)
}
for(let [x,z] of [[-13.67,-64.2],[-9.3,-72],[12,-146],[30,-269]])block(x,z,.55,.52)

// Moss in paver joints and broken gilding along the parapets.
let seed=8849
const pick=()=>((seed=seed*16807%2147483647)/2147483647)
const moss=[mat.green,new T.MeshStandardMaterial({color:0x80833d}),new T.MeshStandardMaterial({color:0xb8a059})]
for(let [x,y,z,w,d] of [[0,0,24,11,16],[-12,6,-62,6.2,29],[0,12,-140,25,37],[10,26,-215,26,12],[20,36,-270,23,28]]){
 for(let j of [-1,1])for(let i=0;i<82;i++){
   let X=x+j*(w/2-pick()**3*w*.39),Z=z+(pick()-.5)*d
   let g=new T.OctahedronGeometry(1)
   g.scale(.027+pick()*.044,.009,.041+pick()*.076)
   mesh(g,X,y+.021,Z,moss[i%3],pick()*6)
 }
}
for(let j of [-1,1]){
  ivy(20+5.6*j,44.3,-253.64,1.95,3.8)
  ivy(20+12*j,50.24,-291.6,2.3,4.3)
  ivy(j*7.75,26.9,-161.5,2.7,5.4)
  ivy(4.56*j,5.28,27.84,1.85,3.68)
}
for(let i=0;i<6;i++){
 let x=4+i*.8
 box(x,4.76,13.5,.42,.55,.8,trim)
}
ivy(6,4.5,13.56,4.45,2.8)
sign(6,3.72,13.69,'REGULATOR',2)
for(let j of [-1,1]){
 torch(6+2.27*j,1.62,13.73)
}
}
