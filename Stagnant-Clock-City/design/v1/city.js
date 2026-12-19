import * as T from 'three'
export function city(api){
const {scene,lands,mat,block,poi}=api,{stone,trim,dark,red,wood,gold,light,iron,green,roof,floor}=mat
let seed=313
const rand=()=>((seed=seed*16807%2147483647)/2147483647),pi=Math.PI
function mesh(g,x,y,z,m,ry=0,rz=0,rx=0){
const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz,'YXZ');scene.add(o);return o}
function box(x,y,z,w,h,d,m=stone,ry=0,rz=0,rx=0){
let g=new T.BoxGeometry(w,h,d),uv=g.attributes.uv
for(let i=0;i<24;i++)uv.setXY(i,uv.getX(i)*(i<8?d:w)/4,uv.getY(i)*(i>=8&&i<16?d:h)/4)
return mesh(g,x,y,z,m,ry,rz,rx)}
function cyl(x,y,z,a,b,h,m,n=10){return mesh(new T.CylinderGeometry(a,b,h,n),x,y,z,m)}
function arch(x,y,z,w,h,d,ry=0){
const r=w/2,k=h-r,c=Math.cos(ry),s=Math.sin(ry)
function piece(u,v,b,l,f,m){box(x+u*c,y+v,z-u*s,b,l,f,m,ry)}
for(let j of [-1,1]){
piece(j*(r+.5),k/2,1,k,d,stone)
for(let [v,l,b] of [[.27,.54,1.4],[.63,.19,1.2],[k-.35,.2,1.16],[k-.12,.24,1.4]])piece(j*(r+.5),v,b,l,d+.4,trim)
}
let n=17
for(let i=0;i<n;i++){
let a=i*pi/n,b=(i+1)*pi/n
function slab(pts,depth,m){
let g=new T.ExtrudeGeometry(new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y))),{depth,bevelEnabled:false})
g.translate(0,0,-depth/2);let uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/4,uv.getY(i)/4)
mesh(g,x,y+k,z,m,ry)}
let p=(a,t)=>[Math.cos(a)*t,Math.sin(a)*t]
slab([p(a,r),p(b,r),[Math.cos(b)*r,r+1],[Math.cos(a)*r,r+1]],d,stone)
let t=r+(i===8?.93:.63)
slab([p(a+.002,r-.025),p(b-.002,r-.025),p(b-.002,t),p(a+.002,t)],d+.24+(i===8?.23:0),i%3?trim:stone)
}
piece(0,h+1,w+2.5,.26,d+.55,trim)
}
function lamp(x,y,z){
for(let [v,a,b,h,m] of [[.18,.17,.25,.36,dark],[1,.055,.085,1.45,iron],[1.76,.22,.09,.19,gold],[2.07,.19,.14,.51,light],[2.44,.03,.29,.23,iron],[2.61,.012,.055,.16,gold]])cyl(x,y+v,z,a,b,h,m,6)
for(let j of [-1,1])for(let i of [-1,1])box(x+j*.127,y+2.08,z+i*.1,.023,.56,.023,iron)
}
function tree(x,y,z,h){
cyl(x,y+h*.23,z,h*.014,h*.03,h*.46,wood)
for(let i=0;i<9;i++){
let g=new T.IcosahedronGeometry(1,1),r=h*(.09-i*.006)
g.scale(r,h*.21,r);mesh(g,x+rand()*.23,y+h*(.27+.07*i),z,green,i)}
}
Object.assign(api,{box,arch,lamp,tree})
function flag(x,y,z,w=1.7,h=7){
box(x,y,z,w,h,.09,red)
box(x,y+h/2,z,w+.48,.11,.16,gold)
for(let j of [-1,1])box(x+j*w*.44,y,z+.055,.034,h,.02,gold)
box(x,y-h*.25,z+.063,w*1.12,w*.18,.015,trim,0,.5)
mesh(new T.TorusGeometry(w*.3,.035,6,24),x,y+h*.17,z+.09,gold)
box(x,y+h*.17,z+.1,.05,w*1.08,.03,gold)
}
function turret(x,y,z,w,h,spire=true,detail=true){
box(x,y+h/2-17,z,w,h+34,w,stone)
for(let [v,b,d,m] of [[.55,.7,1,dark],[1,.35,1.24,trim],[h-1,.5,.55,trim],[h-.46,.21,.8,dark],[h,.53,1,trim],[h+.48,.55,.45,stone]])box(x,y+v,z,w+b,d,w+b,m)
for(let j of [-1,1]){
for(let i of [-1,1]){
box(x+j*w*.458,y+h/2,z+i*w*.458,w*.138,h+2,w*.138,stone)
box(x+j*w*.458,y+h+1,z+i*w*.458,w*.17,.4,w*.17,trim)
if(spire)cyl(x+j*w*.458,y+h+2.4,z+i*w*.458,0,w*.09,3,roof,5)
}
if(detail)for(let k of [-1,1])for(let l=0;l<2;l++){
const X=x+k*w*.21,Z=z+j*(w/2+.1),Y=y+h-4-l*5
if(Y<y+2)continue
box(X,Y,Z,1.5,3.8,.25,trim)
box(X,Y,Z+.15*j,1.17,3.46,.1,iron)
for(let a of [-1,0,1])box(X+a*.34,Y,Z+.22*j,.21,3.12,.06,a===0?gold:wood)
box(X,Y-1.92,Z,2,.24,.7,trim)
for(let a of [-1,1])box(X,Y+a*.65,Z+.28*j,1.35,.11,.1,iron)
}}
if(detail&&w>=12)for(let side of [-1,1]){
for(let k of [-1,0,1]){
let X=x+side*(w/2+.12),Z=z+k*w*.29
for(let v=h-4;v>=3;v-=6){
box(X,y+v,Z,.32,3.84,1.56,trim);box(X+side*.21,y+v,Z,.21,3.34,1.18,iron)
box(X+side*.34,y+v,Z,.14,3.38,.14,gold);box(X+side*.34,y+v-1.8,Z,.5,.22,1.86,trim)
}}}
if(spire){
cyl(x,y+h+w*.72,z,.13,w*.63,w*1.42,roof,8)
cyl(x,y+h+w*1.44,z,.02,.15,2.4,gold)
}else for(let j of [-1,1])tree(x+j*w*.26,y+h,z,w*.62)
}
function rail(x,y,z,len,rot=0){
let c=Math.cos(rot),s=Math.sin(rot)
for(let [v,b,d,m] of [[.15,.3,.74,dark],[.61,.75,.48,stone],[1.05,.18,.74,trim]])box(x,y+v,z,len,b,d,m,rot)
let n=Math.ceil(len/5)
for(let i=0;i<=n;i++){
let t=len*(i/n-.5),X=x+t*c,Z=z-t*s
box(X,y+.7,Z,.86,1.4,.86,stone);box(X,y+1.41,Z,1,.19,1,trim)
if(i%3===1)lamp(X,y+1.5,Z)
}}
function road(x,a,b,w,y,H=y,steps=false,edges=true){
const len=b-a,z=-(a+b)/2,rise=H-y
lands.push((X,Z)=>Math.abs(X-x)<w/2-.24&&-Z>=a&&-Z<=b?y+rise*(-Z-a)/len:null)
box(x,Math.min(y,H)-20.35,z,w,40,len,dark)
if(rise)box(x,(y+H)/2-3.3,z,w,6,len/Math.cos(Math.atan2(rise,len)),stone,0,0,Math.atan2(rise,len))
let n=steps?Math.round(rise/.16):1
for(let i=0;i<n;i++){
let u=(i+.5)/n,angle=steps?0:Math.atan2(rise,len)
box(x,y+rise*u-.24,-a-len*u,w,.48,steps?len/n:Math.hypot(len,rise),floor,0,0,angle)
if(steps)box(x,y+rise*u-.035,-a-len*i/n,w,.08,.09,trim)
}
for(let j of [-1,1]){
let X=x+j*(w/2-.36)
if(edges&&rise===0)rail(X,y,z,len,pi/2)
if(edges&&rise)for(let v of [.42,.98])box(X,(y+H)/2+v,z,.76,v<.5?1.07:.2,Math.hypot(len,rise),v<.5?stone:trim,0,0,Math.atan2(rise,len))
if(rise)for(let i=0;i<=4;i++){box(X,y+rise*i/4+.6,-a-len*i/4,1,1.6,1,stone);lamp(X,y+rise*i/4+1.4,-a-len*i/4)}
}}
road(0,-52,-14,44,0)
rail(0,0,51.6,44);rail(-19,0,14.35,6);rail(-2,0,14.35,12);rail(15,0,14.35,14)
road(-12,-14,40,8,0,6)
road(-12,40,100,48,6)
rail(-26,6,-40.35,20);rail(2,6,-40.35,20)
rail(-20,6,-99.65,32);rail(8,6,-99.65,8)
road(0,100,120,8,6,12)
road(0,120,162,48,12)
for(let j of [-1,1]){
rail(j*14,12,-120.35,20);rail(j*15,12,-161.65,18)
}
road(0,162,182,12,12,20,true)
road(0,182,208,7,20,26)
road(10,208,222,30,26,26,false,false)
rail(-4.6,26,-215,14,pi/2);rail(24.6,26,-215,14,pi/2)
rail(10,26,-208.35,13);rail(10,26,-221.65,13)
rail(-.7,26,-221.65,8.6);rail(20.7,26,-208.35,8.6)
road(20,222,240,7,26,32,true)
road(20,240,254,16,32,36)
road(20,254,296,60,36)
for(let j of [-1,1])rail(20+j*19,36,-254.4,22)
function gate(x,y,z,w,h,d){
arch(x,y,z,w,h,d)
for(let s of [-1,1]){
let X=z===15&&s===1?16:x+s*(w/2+6.6)
turret(X,y,z,12,h+6,false)
block(X,z,13,12)
for(let i of [-1,1]){
flag(X,y+7,z+i*6.45,2,9)
lamp(x+s*(w/2-.4),y,z+i*(d/2+.8))
tree(X+s*3,y,z+i*7,8)
}
}}
gate(0,0,34,8,10,6)
for(let s of [-1,1]){box(s*19,7,34,6,14,9);block(s*19,34,6,9)}
gate(-12,0,15,7,8,1.5)
gate(0,6,-99,7,6,1.5)
gate(20,36,-255,8,10,3)
poi(3.4,36,'东门 · 值守簿','今天又把登记簿上“成年”的一栏划掉了。','三代墨色。越新的记录，停龄时的年纪越小。')
function sign(x,y,z,t,w){
let c=document.createElement('canvas');c.width=1024;c.height=192
let g=c.getContext('2d');g.fillStyle='#39332b';g.fillRect(0,0,1024,192);g.strokeStyle='#cbaf75';g.lineWidth=7;g.strokeRect(12,12,1000,168);g.fillStyle='#ffe1ab';g.font='90px Georgia';g.textAlign='center';g.fillText(t,512,126)
let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
mesh(new T.PlaneGeometry(w,w*.1875),x,y,z,new T.MeshStandardMaterial({map}))
}
sign(0,10.26,37.32,'E A S T    G A T E',5)
for(let j of [-1,1]){
for(let i=0;i<4;i++){
let z=-126-10*i
turret(j*30,12,z,10,14+i%3*4,i%2===0)
arch(j*20,12,z,8,8,3,pi/2)
block(j*20,z-4.5,3,1)
tree(j*17.7,12,z-4.5,6+rand()*6)
}
for(let i=0;i<3;i++){
turret(20+j*36,36,-264-i*13,13,20+7*i,i!==1)
tree(20+j*26,36,-264-i*12,10)
}
for(let i=0;i<6;i++){
let z=-257-i*7
lamp(20+j*8,36,z)
box(20+j*7,36.01,z, .09,.02,7,gold)
}
}
arch(0,12,-164,15,14,4)
for(let j of [-1,1]){
turret(j*14.7,12,-164,12,19,false);flag(j*9.8,20,-157.7)
}
let water=new T.MeshStandardMaterial({color:0x72afbc,roughness:.09,metalness:.55,transparent:true,opacity:.84})
cyl(-10,12.05,-140,6,6,.1,water,64)
for(let i=0;i<44;i++){
let a=i*pi/22
box(-10+6*Math.sin(a),12.13,-140+6*Math.cos(a),.85,.26,.45,trim,a)
}
cyl(-10,12.45,-140,1.6,2,.9,stone);cyl(-10,13.6,-140,.45,.8,2,trim)
cyl(-10,14.6,-140,1.9,.6,.6,stone,24)
for(let i=0;i<12;i++)for(let k=0;k<21;k++){
let a=i*pi/6,t=k/21,r=1.8+t*2.7
let g=new T.SphereGeometry(.05+rand()*.065,7,5)
g.scale(1,1+t*1.6,1);mesh(g,-10+r*Math.sin(a),14.9+2*t-4.6*t*t,-140+r*Math.cos(a),water)}
block(-10,-140,3,3)
poi(-6,-140,'悬水','水珠里倒映着拱廊。你挪了一步，倒影也跟着移动。','从出水口到水面，只有最后那一点距离没有走完。')
for(let j of [-1,1]){
for(let i=0;i<7;i++){
let X=j*(50+i%2*13),z=-15-40*i
turret(X,0,z,18,34+rand()*39,true)
for(let a=0;a<4;a++)turret(j*(96+rand()*44),-6,z-a*11,13+rand()*9,45+rand()*76,true,false)
}
for(let i=0;i<9;i++)turret(j*(21+i*18),-10,-351+rand()*15,19,42+rand()*65,true,false)
}
function viaduct(start,end,y,z){
for(let x=start;x<end;x+=24){
arch(x+12,y-23,z,22,22,5)
box(x,-25+y-23,z,2,50,5,dark)
box(x+12,y+.6,z,24,1.1,5,stone)
}}
viaduct(-120,-24,44,-238);viaduct(-24,0,52,-238);viaduct(24,120,52,-238);turret(-24,10,-233,14,54,true);flag(-24,45,-225.8,3,14)
viaduct(-144,-24,39,-109);viaduct(24,144,39,-109)
viaduct(-144,144,64,-324)
viaduct(-144,144,29,68)
viaduct(-120,-24,31,-65);viaduct(24,120,31,-65)
viaduct(-120,-24,23,-24);viaduct(24,120,23,-24)
for(let j of [-1,1]){
turret(j*30,0,-24,14,35,true)
turret(j*31,0,26,16,23,false)
for(let i=0;i<4;i++)turret(j*(39+i*16),0,57,17,21+rand()*36,true)
}
for(let i=0;i<4;i++){
let X=-5+i*5
arch(X,-3,-39,3,8,2)
}
for(let j of [-1,1]){
for(let i=0;i<3;i++){
let X=20+j*(6+i*6)
box(X,36.025,-276,.14,.05,40,gold)
}
}

poi(0,-215,'回望台','桥梁登记册里，这里只有一座横桥。','向西北看。红旗下方的桥面从塔背后出来时，高了八米。')
for(let i=0;i<38;i++){
let a=rand()*pi*2,r=1+rand()*2
box(25+r*Math.cos(a),37+rand()*4,-287+r*Math.sin(a),.38,.04,.53,i%4?trim:gold,a,rand(),rand())
}
box(25,36.76,-287,4,1.52,1,dark);sign(25,36.9,-286.48,'KEEP … LIFE … STILL',3.8);block(25,-287,4,1)
poi(25,-285,'碑文摹本','KEEP … LIFE … STILL','“让生命静止。” 可是，still 也可以是“仍然”。')
poi(20,-294,'钟塔正门','两扇门之间嵌着一张纸，纸的右上角缺了一块。','铜轴上留着一道很新的擦痕。有人试过重启它。')
// Old regulator vault
arch(6,0,13,4,5,2)
road(6,-14,8,4,0,-6)
road(6,8,35,9,-6)
for(let j of [-1,1]){
box(6+j*2.53,-1,3,1,11,22,dark)
box(6+j*5,-1,-21.5,1,11,27,dark)
box(6+j*3.3,-1,-8,2.6,10,1,dark)
}
box(6,4,2,6,1,23,stone);box(6,3.8,-21.5,10,1.5,28,dark)
box(6,-1,-35,10,11,1,stone)
for(let z of [-9,-16,-23,-30]){
arch(6,-6,z,7,7,1.1)
lamp(3,-6,z+1)
let L=new T.PointLight(0xff9a36,28,12);L.position.set(3,-3.7,z+1);scene.add(L)
}
for(let [x,y,r] of [[6,-.45,2],[3.42,-2,1],[8.58,-2,1]]){
mesh(new T.TorusGeometry(r-.12,.14,8,48),x,y,-32,gold)
for(let i=0;i<24;i++){
let a=i*pi/12;box(x+r*Math.cos(a),y+r*Math.sin(a),-32,.24,r*.12,.25,gold,0,a)
if(i%4===0)box(x,y,-32,2*r,.15,.2,iron,0,a)
}
mesh(new T.CylinderGeometry(.27,.27,4,16),x,y,-33,gold,0,0,pi/2)
}
box(6.75,-2.45,-30.8,.15,4.7,.16,gold,0,.34)
mesh(new T.CylinderGeometry(.75,.75,.34,32),7.5,-4.56,-30.8,gold,0,0,pi/2)
block(6,-32,8,3)
poi(6,-29,'旧擒纵室','摆锤停在最高处。轴座上有两层刻字。','上层只剩 KEEP。侧过头，下层的 TIME 还压在铜片下面。')
for(let z of [34,15,-99,-255]){
let x=z===15?-12:z===-255?20:0,y=z===-99?6:z===-255?36:0
for(let j of [-1,1]){
let X=x+j*(z===34||z===-255?4.56:4)
block(X,z,1.22,z===34?6:2)
for(let a of [-1,1]){
let Z=z+a*(z===34?3.65:z===-255?2.12:1.35)
for(let v of [.35,.8,2.65,5])box(X,y+v,Z,1.3,.14,.28,trim)
}
}}
// Draped ivy and carved string courses
const leaves=[green,...[0x475830,0x788347,0x64783e,0x998a40].map(color=>new T.MeshStandardMaterial({color,side:T.DoubleSide}))]
const leaf=new T.OctahedronGeometry(1)
function ivy(x,y,z,width,h){
for(let i=0;i<width*4;i++){
let X=x+rand()*width-width/2,n=4+rand()*h*7
for(let j=0;j<n;j++){
X+=.14*(rand()-.5)
let g=leaf.clone().scale(.08+rand()*.12,.11+rand()*.15,.04)
mesh(g,X+rand()*.18,y-j*.12,z+rand()*.25,leaves[Math.floor(rand()*leaves.length)],rand(),rand()*2-1,rand())
}
}}
for(let j of [-1,1]){
for(let i=0;i<4;i++){
let x=j*14.7,z=-157.77
ivy(x+j*(i-1.5)*2.6,31,z,2.6,6)
}
ivy(j*10.6,16,40.6,10,7)
ivy(20+j*10.6,52,-248.55,10,7)
ivy(-24+j*4,64,-225.6,4,9)
ivy(j*6,26,-161.72,4,3)
ivy(j*5,11,37.4,2,4)
ivy(j*5,11,30.6,2,4)
for(let z of [37.21,30.8]){
for(let a of [4.4,5.4]){
let X=j*a
cyl(X,3,z,.26,.34,6,trim,12)
for(let v of [.32,.75,5.7])cyl(X,v,z,.41,.47,.24,dark)
}}
for(let i=0;i<6;i++){
let z=-262-5.4*i,x=20+j*24
box(x,37,z,1.1,2,1.1,stone)
box(x,38,z,1.38,.3,1.38,trim)
tree(x,38,z,6+rand()*4)
block(x,z,1.2,1.2)
}
for(let i=0;i<5;i++){
let X=j*(i*2+3)
box(X,.014,33,.085,.028,35,i%2===0?dark:trim)
}
for(let i=0;i<4;i++){
let z=-126-10*i,X=j*23
box(X,15,z,.65,6,4.7,wood)
for(let a=-4;a<=4;a++)box(X-.4*j,15,z+a*.49,.2,6,.07,iron)
for(let a of [13,15,17,18])box(X-.47*j,a,z,.18,.18,4.8,gold)
block(X,z,1.3,5)
}
}
for(let i=0;i<48;i++){
let a=i*pi/24
for(let r of [7.4,8,9.1])box(-10+r*Math.cos(a),12.012,-140+r*Math.sin(a),r===8?.72:.12,.02,r*.122,r===8?dark:gold,-a)
}
// Foundations descend into the shaded gorge. Stepped revetments keep sky out of lower views.
box(0,-47,-152,700,2,630,dark)
for(let j of [-1,1]){
for(let i=0;i<9;i++){
let x=j*(55+12*(i%2)),z=-16-40*i
box(x,-23,z,37,49,42,dark)
for(let a of [-1,1]){
let X=x-j*11
box(X,9,z+a*6,5,71,5,stone)
for(let y of [8,14,20,26,32,38,44]){
box(X-j*2.6,y,z+a*6,.23,3.9,1.8,iron)
box(X-j*2.78,y,z+a*6,.21,3.9,.15,gold)
box(X-j*2.8,y-2,z+a*6,.86,.29,2.35,trim)
}
}
}
}
for(let [x,z,w,h] of [[0,-195,7,20],[10,-215,30,26],[20,-231,7,26],[20,-247,16,32],[20,-275,60,36],[20,-314,44,36]]){
let d=z===-195?26:z===-231?18:z===-275?42:z===-314?36:14
box(x,(h-48)/2-.2,z,w,h+47,d,dark);if(z===-314)box(x,35.5,z,w,1,d,stone)
for(let j of [-1,1])for(let k of [-1,1]){
let X=x+j*(w/2-.5),Z=z+k*(d/2-.5)
box(X,h/2-23,Z,1.8,h+44,1.8,stone)
box(X,h-1.1,Z,2.3,.5,2.3,trim)
}}
for(let i=0;i<10;i++){
let m=new T.MeshBasicMaterial({color:0x94b3ce,transparent:true,opacity:.128,depthWrite:false})
mesh(new T.PlaneGeometry(600,600),0,-39+i*4.24,-140,m,0,0,-pi/2)
}
}
