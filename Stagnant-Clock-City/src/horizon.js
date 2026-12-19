import * as T from 'three'

// Rim of the East Gate valley, in metres. No playable surfaces on this side.
export function horizon(api){
  const {mesh,box,arch,tree,flag,turret,mat}=api
  const {stone,dark,trim,green,roof,iron,gold}=mat
  let state=28174
  const rng=()=>((state=state*16807%2147483647)/2147483647)
  // Piers placed from an explicit survey line keep the arcades continuous at bends.
  function aqueduct(x,z,X,Z,y,n,d=4.5,base=-12){
    const a=Math.atan2(z-Z,X-x),L=Math.hypot(X-x,Z-z)/n
    const c=Math.cos(a),s=Math.sin(a)
    const r=L-2.02
    const H=Math.max(r*.5+3,Math.min(r*.9,y-base-2))
    function b(u,v,t,w,h,D,m){box(x+u*c+t*s,v,z-u*s+t*c,w,h,D,m,a)}
    for(let i=0;i<=n;i++){
      let u=i*L
      const width=3.1+d*.18
      b(u,(y+base)/2,0,width,y-base,d+.88,stone)
      b(u,(y+base)/2,.03,width*.63,y-base,d+1.39,dark)
      b(u,y-1.1-H+r/2-.25,0,width+.4,.66,d+1.88,trim)
      b(u,y-.81,0,width+.32,.43,d+1.42,trim)
      for(const j of [-1,1]){
        b(u,y+1.02,j*(d/2-.2),1.26,2.2,1.33,stone)
        b(u,y+2.11,j*(d/2-.2),1.47,.24,1.49,trim)
      }
      if(i>0 && i<n && i%2===1){
        // Trail of red cloth follows the structural piers.
        let start=api.scene.children.length
        flag(0,y-7,0,2.35,12)
        for(let m of api.scene.children.slice(start)){
          m.position.applyAxisAngle(new T.Vector3(0,1,0),a)
          m.position.x+=x+u*c+(d*.5+.83)*s
          m.position.z+=z-u*s+(d*.5+.83)*c
          m.rotation.y+=a
        }
      }
      if(i===n)break
      u+=L/2
      arch(x+u*c,y-H-1,z-u*s,r,H,d,a)
      b(u,y+.28,0,L,.53,d+.09,stone)
      b(u,y+.57,0,L,.16,d+.6,trim)
      for(let j of [-1,1]){
        b(u,y+1.02,j*(d/2-.2),L,.83,.64,stone)
        b(u,y+1.51,j*(d/2-.2),L,.19,.82,trim)
        for(let p=-2;p<=2;p++)b(u+p*L/5,y+1.16,j*(d/2-.2),.55,1.25,.9,trim)
      }
    }
  }
  // A long clear span over the repair district, no piers inside the street.
  aqueduct(-78,-77,-28,-177,77,2,4,0)
  aqueduct(-102,-25,-42,-57,45,2)
  aqueduct(-42,-57,21,-103,45,1,5.2,8)
  aqueduct(-75,-51,-42,-57,56,1)
  aqueduct(-42,-57,-9,-105,56,1,4,28)
  aqueduct(-9,-105,-41,-126,56,1,4,28)
  aqueduct(-41,-126,-100,-111,56,2)
  aqueduct(-125,-68,-46,-97,64,2,3.8)
  aqueduct(-46,-97,-28,-177,64,2,3.8,0)
  aqueduct(-114,-184,-45,-143,46,3)
  aqueduct(-93,-39,-25,-19,25,3)
  aqueduct(21,-103,125,-151,38,4)
  aqueduct(46,-117,132,-54,58,3)
  aqueduct(19,-68,98,-45,29,4,3.8,10)
  for(const [x,z,w,y,spire] of [
    [-25,-19,10,27,0],[-42,-57,13,58,1],[-41,-126,10,65,1],[-46,-97,14,68,1],
    [-28,-177,11,70,1],[-45,-143,10,52,1],[21,-103,9,44,0],
    [46,-117,13,64,1],[19,-68,10,32,0],[87,-59,14,43,1]
  ]){
    turret(x,0,z,w,y,!!spire,true)
    flag(x,y-10,z+w*.5+.38,2.45,12)
    tree(x+w*.3,y+.53,z+w*.32,7)
  }
  // Relay perched above the roofline without narrowing the street beneath.
  turret(-7,37,-105,7.6,27,true,true)
  flag(-9,49,-100.8,2.2,13)
  // Distant clustered belfries, kept outside the silhouette of the main dial.
  for(const [x,z,h] of [[-104,-72,78],[-73,-146,96],[-37,-178,90],[-20,-170,77],[82,-156,88],[67,-126,72],[112,-77,84]]){
    turret(x,0,z,9,h,false,false)
    mesh(new T.CylinderGeometry(.2,4.8,21,8),x,h+10.5,z,roof)
    for(let j=0;j<5;j++){
      const a=j*1.256,w=5+rng()*4,Y=h*(.47+rng()*.45)
      const X=x+12*Math.cos(a),Z=z+12*Math.sin(a)
      turret(X,0,Z,w,Y,j!==2,false)
      for(let k=-1;k<2;k++){
        box(X+k*w*.26,Y-6,Z+w*.5+.04,.78,6,.18,iron)
        box(X+k*w*.26,Y-6,Z+w*.5+.17,.15,6,.1,gold)
      }
    }
  }

  // Paint static threads of whitewater on each curved spillway.
  const canvas=document.createElement('canvas')
  canvas.width=512;canvas.height=512
  const g=canvas.getContext('2d')
  const v=g.createLinearGradient(0,0,0,512)
  for(let [t,col] of [[0,'#edf8ff'],[.12,'#9ec6d9'],[.56,'#71a1b9'],[1,'#e0f5ff']])v.addColorStop(t,col)
  g.fillStyle=v;g.fillRect(0,0,512,512)
  for(let i=0;i<2300;i++){
    let x=rng()*512,y=rng()*710-230
    g.fillStyle=rng()<.7?'#f6feff':'#446078'
    g.globalAlpha=.05+rng()*.29
    g.fillRect(x,y,rng()**4*6+.4,40+rng()*430)
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
  const stream=new T.MeshBasicMaterial({map,side:T.DoubleSide,transparent:true,opacity:.86,depthWrite:false})
  const cloud=document.createElement('canvas')
  cloud.width=cloud.height=128
  const ctx=cloud.getContext('2d'),gradient=ctx.createRadialGradient(64,64,0,64,64,64)
  for(let [t,a] of [[0,.69],[.48,.31],[1,0]])gradient.addColorStop(t,'rgba(221,240,255,'+a+')')
  ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128)
  const spray=new T.CanvasTexture(cloud);spray.colorSpace=T.SRGBColorSpace
  const haze=new T.MeshBasicMaterial({map:spray,depthWrite:false,transparent:true,opacity:.94,side:T.DoubleSide})
  function cataract(x,z,w,h,low){
    const geo=new T.PlaneGeometry(w,h-low,64,14),p=geo.attributes.position
    const edge=Array.from({length:65},()=>rng())
    for(let i=0;i<p.count;i++){
      const u=p.getX(i)/w,t=(1-geo.attributes.uv.getY(i))**2
      const d=edge[i%65]
      p.setXYZ(i,w*u*(1+.086*t),h-(h-low)*t,
        -.02+Math.sqrt(t)*(2.1+d*.55)+(Math.sin(u*31)*.11+d*.33)*Math.min(1,9*t))
    }
    geo.computeVertexNormals()
    mesh(geo,x,0,z,stream)
    for(let j=0;j<8;j++){
      const W=w*(.45+rng()*.78)
      mesh(new T.PlaneGeometry(W,2.1+rng()*3.3),x+(rng()-.5)*w,low+.5+rng()*.9,z+2+rng()*1.4,haze,rng()-.5)
    }
  }
  const pool=new T.MeshStandardMaterial({color:0x86b4c7,roughness:.18,metalness:.24})
  for(const [x,z,w,h,low,n] of [[1,-11,58,8,-8,6],[3,-26,54,15,8,6],[13,-54,55,23,15,6]]){
    box(x+w/2,h/2+(x<13?2.5:-9),z-9,w,x<13?h-5:h+18,18,dark)
    box(x+w/2,h-.6,z-10,w+.45,1.18,20.5,stone)
    for(let i=0;i<=n;i++){
      const X=x+i*w/n
      box(X,h/2+(x<13?2.5:-5),z,2.6,x<13?h-5:h+10,2.3,stone)
      box(X,h+.28,z,3.3,.64,2.9,trim)
      tree(X,h+.55,z,2+rng()*4)
      tree(X+.66,h+.53,z-.42,1.6+rng()*2)
      if(i<n){
        box(X+w/n*.5,h+.046,z-9,w/n-2.3,.18,18.1,pool)
        cataract(X+w/n*.5,z,w/n-2.3,h+.14,low-.2)
      }
    }
    for(let i=0;i<7;i++)mesh(new T.PlaneGeometry(23,5),x+i*w/7,low+.6,z+4,haze,-.38)
  }
  box(-15,19,-261,16,53,13,stone)
  box(-15,45.75,-261,16.65,.46,13.9,trim)
  for(let x of [-21,-9]){tree(x,46,-256,6);box(x,28,-254,2.6,39,2.6,stone)}
  cataract(-15,-254,9,46,25)
for(let j=0;j<5;j++)mesh(new T.PlaneGeometry(12,6),-16+j*3,25,-233+j*.47,haze)
for(let i=0;i<10;i++)mesh(new T.PlaneGeometry(27,9),-33+i*8,2+rng()*2,-34+rng()*9,haze)
}
