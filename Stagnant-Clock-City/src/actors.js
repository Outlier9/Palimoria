// Palimoria • M02 traveler and four trades. Local forward is -Z.
// Individual garment sections are consolidated at each articulation.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
const pi=Math.PI, cloth=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.76})
const ivory=0xe4c69f,ink=0x211b20,brass=0xe6a749,leather=0x643622,skin=0xf2b18a,boot=0x402521,slate=0x39333a
function bone(parent,x=0,y=0,z=0){
  const b=new T.Group()
  parent.add(b);b.position.set(x,y,z)
  return b
}
function model(role){
  const actor=new T.Group(), body=bone(actor,0,.91), head=bone(body,0,.66)
  const red=[0x992e29,0x752525,0xb24236,0x77252b,0x8e312f][role]
  const hair=[0x322222,0x251e1b,0x713324,0x412a24,0x512621][role]
  const vest=[0x463639,0x333039,0x674331,0x413836,0x594339][role]
  const parts=new Map()
  function put(b,c,g,x,y,z,rx=0,ry=0,rz=0){
    if(g.index)g=g.toNonIndexed()
    g.deleteAttribute('uv')
    g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz,'YXZ')).setPosition(x,y,z))
    const a=new Float32Array(g.attributes.position.count*3),color=new T.Color(c)
    for(let i=0;i<a.length;i+=3)color.toArray(a,i)
    g.setAttribute('color',new T.BufferAttribute(a,3))
    if(!parts.has(b))parts.set(b,[])
    parts.get(b).push(g)
  }
  function ball(b,c,x,y,z,w,h,d,...rot){
    put(b,c,new T.SphereGeometry(1,12,8).scale(w,h,d),x,y,z,...rot)
  }
  function box(b,c,x,y,z,w,h,d,...rot){put(b,c,new T.BoxGeometry(w,h,d),x,y,z,...rot)}
  // Axial profiles listed from hem to neckline. Radius modulation gives folds.
  function loft(b,c,x,z,rows,pleat=0){
    const verts=[],faces=[],n=24
    rows.forEach(([y,w,d,offset=0],j)=>{
      for(let i=0;i<n;i++){
        const a=i*2*pi/n, r=1+pleat*Math.cos(7*a+j*.27)
        verts.push(x+w*r*Math.sin(a),y,z+offset+d*r*Math.cos(a))
        const k=j*n+i,l=j*n+(i+1)%n
        if(j)faces.push(k-n,l-n,k,k,l-n,l)
        if(i>0&&i<n-1) {
          if(!j)faces.push(0,i+1,i)
          if(j===rows.length-1)faces.push(j*n,k,l)
        }
      }
    })
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
    geo.setIndex(faces);geo.computeVertexNormals()
    put(b,c,geo,0,0,0)
  }
  function ring(b,x,y,z,r,t){
    put(b,brass,new T.TorusGeometry(r,t,5,24),x,y,z)
  }
  function bag(b,x,y,z,w,h){
    box(b,boot,x,y,z,w,h,.081)
    box(b,leather,x,y+h*.24,z,w+.008,h*.49,.092)
    box(b,brass,x,y,z,.023,.025,.1)
    box(b,leather,x,y-.025,z,.014,.044,.097)
  }
  ball(body,slate,0,.008,0,.166,.126,.119)
  loft(body,ivory,0,0,[[-.088,.2,.133],[.03,.155,.108],[.15,.143,.104],[.386,.194,.11],[.447,.148,.096],[.49,.074,.07]],.045)
  loft(body,vest,0,0,[[.04,.169,.115],[.115,.156,.114],[.182,.152,.108],[.344,.196,.126],[.425,.197,.102],[.457,.113,.087]],.021)
  loft(body,skin,0,0,[[.427,.071,.067],[.612,.067,.066]])
  for(const s of [-1,1]){
    box(body,ivory,.055*s,.43,-.091,.074,.128,.032,.03,0,-s*.55)
    box(body,boot,-.01,.272,s*.128,.045,.425,.016,0,0,-.676)
    box(body,brass,.074,.375,s*.139,.052,.056,.009,0,0,-.676)
    box(body,boot,.074,.375,s*.145,.036,.042,.006,0,0,-.676)
    if(role===0||role===2){
      box(body,red,-.088,.33,s*.121,.123,.32,.028,0,0,.48)
      ball(body,red,-.161,.445,0,.072,.056,.127)
      box(body,brass,-.103,.367,s*.138,.008,.248,.005,0,0,.48)
    }
  }
  loft(body,boot,0,0,[[.043,.183,.138],[.11,.17,.133]])
  loft(body,leather,0,0,[[.064,.183,.142],[.096,.18,.14]])
  box(body,brass,0,.079,-.143,.069,.051,.014)
  box(body,boot,0,.079,-.152,.05,.032,.006)
  bag(body,-.164,.004,.085,.097,.144)
  bag(body,.153,.02,-.081,.089,.106)
  // Engraved traveling dial hanging from the belt
  for(const s of [-1,1]){
    const x=.157,y=-.038,z=s*.156
    box(body,boot,x,y+.044,z,.028,.19,.021)
    ball(body,ink,x,y,z,.073,.073,.022)
    for(const r of [.071,.049])ring(body,x,y,z+s*.02,r,.005)
    for(let i=0;i<12;i++){
      const a=i*pi/6
      box(body,brass,x+.058*Math.sin(a),y+.058*Math.cos(a),z+s*.024,.004,.014,.005,0,0,-a)
    }
    for(const a of [.39,1.96])box(body,brass,x,y,z+s*.026,.008,.112,.006,0,0,a)
    ball(body,brass,x,y,z+s*.029,.014,.014,.007)
  }
  // Face, eyes, tapered fringe and overlapping radial locks
  loft(head,skin,0,0,[[-.13,.037,.055,-.043],[-.093,.094,.091,-.022],[-.044,.123,.119,-.005],[.048,.126,.119],[.112,.089,.083],[.13,.038,.036]])
  ball(head,skin,0,-.05,-.122,.012,.017,.014)
  ball(head,0x8b473b,0,-.081,-.114,.024,.003,.004)
  for(const s of [-1,1]){
    ball(head,skin,s*.126,-.038,0,.025,.037,.019)
    ball(head,ivory,s*.052,-.022,-.114,.032,.017,.007,0,-s*.38)
    ball(head,ink,s*.049,-.021,-.12,.014,.018,.005)
    ball(head,0xffffff,s*.049+.004,-.016,-.125,.004,.004,.002)
    ball(head,hair,s*.052,-.006,-.121,.036,.005,.006,0,-s*.38,s*.14)
    ball(head,hair,s*.053,.016,-.117,.033,.005,.006,0,-s*.38,s*.19)
  }
  ball(head,hair,0,.064,.023,.151,.134,.151)
  ball(head,hair,0,.005,.071,.137,.133,.097)
  for(let j=0;j<2;j++)for(let i=0;i<19;i++){
    const a=i*2*pi/19+.14*j,front=Math.cos(a)<-.61
    const len=(front?.131:.203)+.039*Math.sin(i*7.7)-j*.035
    const g=new T.ConeGeometry(.045,len,6).scale(1,1,.64).rotateX(pi)
    put(head,i%4?hair:role===2?0x96422a:0x47302a,g,Math.sin(a)*(.13+j*.012),.098-len*.49+j*.029,Math.cos(a)*(.132+j*.012),-.32,a,.33*Math.sin(a+1)+.17)
  }
  if(role===1||role===3){
    ball(head,slate,0,.127,.016,.165,.08,.168)
    ball(head,boot,0,.094,-.117,.158,.022,.092,.2)
    box(head,brass,0,.124,-.151,.041,.023,.007)
  }
  if(role===2||role===4){
    ball(head,hair,0,.056,.163,.096,.093,.082)
    for(let s of [-1,1])ball(head,red,.06*s,.06,.225,.081,.037,.033,0,0,.5*s)
  }
  const cape=bone(body,-.064,.068,.147)
  if(role===0||role===2){
    // Hand-cut bias hem, widening folds and continuous diagonal piping
    for(let i=0;i<48;i++){
      const t=i/47, h=.715-.174*t, x=.32*(t-.5),z=.009*Math.sin(t*pi*4)
      box(cape,red,x,-h/2,z,.009,h,.016)
      box(cape,ivory,x,-h+.104+t*.069,z,.01,.049,.02)
      box(cape,brass,x,-h+.032,z,.01,.009,.019)
    }
    ring(cape,-.083,-.499,.035,.045,.0035)
    box(cape,brass,-.083,-.499,.036,.005,.139,.004)
    box(cape,brass,-.083,-.499,.036,.135,.005,.004)
  }
  if(role===3){
    loft(body,vest,0,0,[[.17,.362,.219],[.377,.293,.173],[.481,.191,.128],[.503,.113,.105]],.04)
    loft(body,brass,0,0,[[.167,.366,.222],[.182,.362,.221]],.04)
    bag(body,-.199,-.032,.083,.154,.173)
  }
  if(role===2)loft(body,slate,0,0,[[-.578,.273,.226],[-.21,.231,.167],[.049,.177,.124]],.043)
  if(role===1||role===4||role===2){
    box(body,ivory,0,-.197,-.169,.303,.49,.018,.165)
    box(body,red,-.119,-.197,-.182,.015,.49,.02,.165)
    bag(body,.08,-.095,-.171,.106,.122)
  }
  const limbs=[]
  for(const s of [-1,1]){
    const leg=bone(body,s*.093,0),shin=bone(leg,0,-.416)
    loft(leg,slate,0,0,[[-.454,.076,.077],[-.404,.092,.092],[-.353,.082,.085],[-.224,.096,.104],[-.099,.091,.115],[.018,.081,.086]],.065)
    loft(shin,skin,0,0,[[-.354,.045,.048],[-.106,.053,.061],[0,.059,.056]])
    loft(shin,slate,0,0,[[-.184,.064,.07],[-.144,.062,.066],[-.105,.08,.085],[-.056,.084,.081],[0,.074,.079]],.084)
    loft(shin,boot,0,0,[[-.46,.07,.12,-.036],[-.415,.069,.116,-.035],[-.354,.059,.071],[-.318,.068,.067],[-.252,.061,.062],[-.231,.072,.068]])
    loft(shin,ink,0,0,[[-.494,.074,.127,-.039],[-.463,.076,.129,-.039],[-.451,.072,.126,-.039]])
    ball(shin,leather,0,-.437,-.096,.07,.039,.075)
    for(let i=0;i<4;i++)box(shin,leather,0,-.269-i*.036,-.064,.079,.013,.014,0,0,i%2?.28:-.28)
    box(shin,brass,.063*s,-.289,0,.012,.032,.047)
    const arm=bone(body,s*.203,.392),elbow=bone(arm,0,-.3)
    ball(arm,ivory,0,-.023,0,.076,.082,.092)
    loft(arm,ivory,0,0,[[-.329,.071,.075],[-.281,.092,.1],[-.25,.069,.077],[-.208,.081,.084],[-.105,.067,.078],[0,.071,.082]],.051)
    loft(elbow,skin,0,0,[[-.263,.032,.035],[-.123,.046,.047],[-.048,.057,.058],[.022,.052,.053]])
    loft(elbow,ivory,0,0,[[-.063,.068,.073],[-.042,.081,.081],[-.012,.074,.078],[.015,.087,.086]],.046)
    loft(elbow,boot,0,0,[[-.247,.042,.047],[-.203,.045,.049]])
    box(elbow,brass,s*.043,-.224,0,.009,.024,.034)
    ball(elbow,role?boot:skin,0,-.299,0,.039,.075,.051)
    ball(elbow,role?leather:skin,-s*.026,-.287,-.042,.019,.033,.021)
    arm.rotation.z=s*(role===3?.36:role===4?.04:.133)
    elbow.rotation.x=role===2?1.61:role===4?1.16:role===1&&s===1?1.25:.21
    leg.rotation.z=s*(role?.038:.118)
    limbs.push({s,leg,shin,arm,elbow})
  }
  if(role===2){
    box(body,leather,0,.126,-.258,.609,.095,.254)
    for(let j=0;j<6;j++)for(let k=0;k<2;k++)
      ball(body,j%2?0xb54523:0xe9a548,-.242+j*.095,.192,-.302+k*.09,.049,.051,.047)
  }
  if(role===4){
    box(body,leather,0,-.049,-.249,.398,.233,.041,-.49)
    box(body,ivory,0,-.036,-.23,.379,.215,.04,-.49)
  }
  if(role===1){
    box(body,boot,.243,.248,-.263,.026,1.44,.026)
    box(body,red,.372,.721,-.263,.243,.414,.02)
    ring(body,.372,.722,-.282,.069,.006)
  }
  cape.rotation.x=-.307
  head.rotation.y=role?.16:0
  const baked=[]
  actor.updateMatrixWorld(true)
  for(const [b,gs] of parts){
    const geometry=mergeGeometries(gs)
    if(role)baked.push(geometry.applyMatrix4(b.matrixWorld))
    else b.add(new T.Mesh(geometry,cloth))
  }
  if(role){
    actor.clear()
    actor.add(new T.Mesh(mergeGeometries(baked),cloth))
  }
  actor.traverse(o=>{if(o.isMesh){o.castShadow=false;o.receiveShadow=true}})
  return {actor,body,head,limbs,cape}
}

export function actors(scene){
  const {actor,body,head,limbs,cape}=model(0)
  actor.name="M02";scene.add(actor)
  const ink=document.createElement('canvas');ink.width=ink.height=128
  const c=ink.getContext('2d'),g=c.createRadialGradient(64,64,0,64,64,64)
  g.addColorStop(0,'rgba(10,5,9,.81)');g.addColorStop(.48,'rgba(17,12,27,.48)');g.addColorStop(1,'rgba(10,5,15,0)')
  c.fillStyle=g;c.fillRect(0,0,128,128)
  const shade=new T.Mesh(new T.PlaneGeometry(1.17,2.25),new T.MeshBasicMaterial({map:new T.CanvasTexture(ink),transparent:true,depthWrite:false}))
  shade.rotation.set(-Math.PI/2,0,-.65);shade.renderOrder=3;scene.add(shade)
  const trades=[[-13.67,6,-64.2,-2.12,1.023],[-9.3,6,-72,1.82,.935],[12,12,-146,1.4,1.06],[30,36,-269,2.3,.966]]
  const residents=trades.map(([x,y,z,a,size],i)=>{
    const person=model(i+1).actor
    person.position.set(x,y,z)
    person.scale.setScalar(size)
    person.rotation.y=a
    person.name="Resident_"+i;scene.add(person)
    return person
  })
  let time=0,phase=0,stride=0
  return function update(x,y,z,yaw,speed,dt,visible=true){
    for(const person of residents)person.visible=true
    actor.visible=shade.visible=visible
    shade.position.set(x-.26,y+.033,z+.38)
    if(!visible)return
    actor.position.set(x,y,z)
    actor.rotation.y=yaw-.39*(1-stride)
    time+=dt
    const run=Math.min(1,Math.abs(speed)/6.7)
    stride+=(Math.min(1,Math.abs(speed)/2.6)-stride)*(1-Math.exp(-dt*12))
    phase+=dt*(7.4+run*7)*stride
    body.position.y=.91+.003*Math.sin(time*2.3)+stride*(.038*Math.abs(Math.sin(phase))-.032)
    body.rotation.x=-stride*(.045+.115*run)
    body.rotation.y=Math.cos(phase)*.078*stride
    head.rotation.y=-body.rotation.y*.73
    head.rotation.x=-body.rotation.x*.69
    cape.rotation.x=-.307-stride*(.58+.29*run+.106*Math.sin(phase*2))
    cape.rotation.y=-.36;cape.rotation.z=-.48+stride*.183*Math.sin(phase+.5)
    for(const {s,leg,shin,arm,elbow} of limbs){
      const swing=s*Math.sin(phase),lift=Math.max(0,s*Math.cos(phase))
      leg.rotation.x=stride*(swing*(.39+.37*run)+.24*lift)
      shin.rotation.x=-stride*(.095+lift*(.67+.54*run))
      arm.rotation.x=-stride*swing*(.39+.27*run)-.076
      elbow.rotation.x=.21+stride*(.13+.59*run)
    }
  }
}
