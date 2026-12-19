import * as T from 'three'

// Z02. Each façade is authored from the outside, local +Z looking out into the lane.
export function street({scene,box,mat,block,poi,arch,lamp,tree}){
  const {stone,trim,dark,wood,red,gold,glass,iron,roof,green,light,floor}=mat
  const PI=Math.PI,E=PI/2,W=-E
  const B=(x,y,z,w,h,d,m,...angles)=>box(x,y+6,z,w,h,d,m,...angles)
  function solid(x,z,w,d,h,m=stone){
    B(x,h/2,z,w,h,d,m)
    block(x,z,w,d)
  }
  const torus=new T.TorusGeometry(1,.105,6,32)
  const urn=new T.CylinderGeometry(.82,.74,1,12)
  function shape(g,x,y,z,w,h,d,m,a=0,b=0,c=0){
    const mesh=new T.Mesh(g,m)
    mesh.scale.set(w,h,d);mesh.position.set(x,6+y,z)
    mesh.rotation.set(c,a,b,'YXZ')
    mesh.castShadow=mesh.receiveShadow=true
    scene.add(mesh)
  }
  function barrel(x,z,s=1){
    shape(urn,x,.49*s,z,.47*s,.98*s,.47*s,wood)
    for(const y of [.14,.77,.93])shape(torus,x,s*y,z,s*(.35+y*.04),s*(.35+y*.04),.24*s,iron,0,0,E)
    block(x,z,.72*s,.72*s)
  }
  function crate(x,z,s){
    solid(x,z,s,s,s,wood)
    for(const y of [.1,.9]) B(x,y*s,z,s+.05,.09,s+.05,dark)
    for(const k of [-1,1]){
      B(x+k*s/2,s/2,z,.05,.09,s*1.24,dark,0,0,.76)
      B(x,s/2,z+k*s/2,s*1.24,.09,.05,dark,0,.76)
    }
  }
  // Shallow pitched slate roofs, ventilated ridges and pairs of clay flues.
  const slate=new T.CylinderGeometry(.58,.71,1,4,1, false,PI/4)
  const lunette=new T.CircleGeometry(1,14,0,PI)
  const leaves=green.clone()
  leaves.name='Virginia creeper'
  leaves.color.setHex(0x697337)
  leaves.side=T.DoubleSide
  const soot=dark.clone()
  soot.name='Recesses'
  soot.color.setHex(0x323342)
  function cap(x,z,w,d,h){
    const rise=Math.min(w,d)*.24
    shape(slate,x,h+rise/2,z,w+.44,rise,d+.44,roof)
    B(x,h+rise,z,w*.83,.18,d*.83,roof)
    for(const k of [-1,1]){
      B(x+k*w*.33,h+rise+.5,z,.88,1.68,.83,stone)
      B(x+k*w*.33,h+rise+1.37,z,1.08,.18,1.03,trim)
      for(const j of [-1,1])shape(urn,x+k*w*.33+j*.23,h+rise+1.75,z,.23,.67,.23,wood)
    }
  }
  function front(x,z,a,w,h,variant,door=false){
    const at=(u,v)=>[x+u*Math.cos(a)+v*Math.sin(a),z-u*Math.sin(a)+v*Math.cos(a)]
    function f(u,y,v,width,height,depth,m,rz=0,rx=0){
      const [X,Z]=at(u,v)
      B(X,y,Z,width,height,depth,m,a,rz,rx)
    }
    function rim(u,y,v,r,m){
      const [X,Z]=at(u,v)
      shape(torus,X,y,Z,r,r,r,m,a)
    }
    // Each patch is one indexed mesh. Overlapping folded blades catch the light.
    function ivy(u,y,v,width,length){
      const verts=[],uv=[],idx=[]
      let state=Math.abs(Math.round(8735+x*91+z*37+u*571))
      const noise=()=>((state=state*16807%2147483647)/2147483647)
      for(let i=0;i<width*9;i++){
        const l=length*(.12+.88*noise()**2)
        const root=u+width*(noise()-.5)
        for(let j=0;j<l;j+=.105){
          const r=.07+.085*noise(),U=root+.075*Math.sin(j*7+i),V=v+noise()*.14,H=y-j+r*noise()
          const t=verts.length/3
          verts.push(U-r,H,V,U,H+r*.64,V+.02,U+r,H,V,U,H-r*1.65,V+.05,U,H,V+.11)
          uv.push(0,.5,.5,1,1,.5,.5,0,.5,.5)
          idx.push(t,t+4,t+1,t+1,t+4,t+2,t+2,t+4,t+3,t+3,t+4,t)
        }
      }
      const g=new T.BufferGeometry()
      g.setIndex(idx);g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals()
      shape(g,x,0,z,1,1,1,leaves,a)
    }
    function lantern(u,y,v){
      f(u,y+.61,v*.5,.076,.091,v+.12,iron)
      f(u,y+.42,v,.034,.39,.034,iron)
      f(u,y,v,.24,.38,.24,light)
      f(u,y-.22,v,.31,.07,.31,iron)
      f(u,y+.22,v,.38,.07,.38,iron)
      for(const sign of [-1,1])for(const side of [-1,1])f(u+.12*sign,y,v+.12*side,.03,.42,.03,iron)
      const [X,Z]=at(u,v)
      shape(new T.ConeGeometry(.24,.18,4,1,false,PI/4),X,y+.34,Z,1,1,1,iron,a)
    }
    const n=Math.max(1,Math.round(w/3.6))
    ivy((variant%2?1:-1)*(w*.5-1.04),4.33,.51,1.65,3.21)
    ivy(w*.22,h+.12,.54,w*.38,3.9)
    for(const y of [3.75,h-.61])f(0,y,.22,w+.14,.13,.6,soot)
    for(let j=0;j<w-1;j+=.65)f(j-w/2+.54,h-.28,.38,.24,.43,.46,trim)
    f(0,h+.19,.17,w+.5,.14,.83,roof)
    if(w>6)lantern(w*.5-1.02,2.56,.93)
    for(const y of [3.96,h-.36,h])f(0,y,.16,w+.16,.24,.52,y===h?trim:dark)
    for(const k of [-1,1]){
      f(k*(w/2-.28),h/2,.11,.54,h,.28,trim)
      for(let i=0;i<h;i+=2)f(k*(w/2-.28),i+.2,.17,.62,.24,.41,dark)
      const span=w/4
      f(k*span,h+.61,0,Math.hypot(span*2,1.35)+.32,.22,.8,roof,-k*Math.atan2(1.35,span*2))
      if(door)f(k*(w/4+.65),.33,.15,w/2-1.35,.66,.36,dark)
    }
    if(!door)f(0,.31,.13,w,.62,.36,dark)
    f(w*.29,h+.78,-.76,.64,2.75,.66,stone)
    f(w*.29,h+2.15,-.76,.83,.23,.87,dark)
    for(let i=0;i<n;i++){
      const u=w*((i+.5)/n-.5)
      for(let level=0;level<h/4;level++){
        const y=2+level*4
        if(level===0&&door&&Math.abs(u)<2.2)continue
        if(level===0&&!door&&i===variant%n){
          f(u,1.44,.04,1.98,2.88,.15,dark)
          for(let j=-3;j<=3;j++)f(u+j*.23,1.34,.126,.217,2.69,.06,wood)
          for(const v of [.44,2.22])f(u,v,.2,1.58,.095,.079,iron)
          rim(u+.39,1.18,.25,.12,gold)
          f(u,2.98,.18,2.27,.23,.56,trim)
          continue
        }
        const pane=(variant+level+i)%4===0?soot:glass
        f(u,y,.045,1.83,2.45,.13,soot)
        for(const k of [-1,1])f(u+k*.807,y,.22,.19,2.39,.35,trim)
        if(level<=2){
          const [X,Z]=at(u,.212)
          shape(lunette,X,y+.97,Z,.71,.71,1,pane,a)
          for(let j=0;j<9;j++){
            const angle=(j+.5)*PI/9
            f(u+.795*Math.cos(angle),y+.97+.795*Math.sin(angle),.22,j===4?.31:.195,.275,j===4?.49:.34,j%3===0?stone:trim,angle)
          }
          for(const j of [-1,0,1])f(u+.32*Math.sin(j),y+.97+.32*Math.cos(j),.27,.052,.69,.058,iron,-j)
        }else f(u,y+1.21,.2,1.99,.22,.48,trim)
        f(u,y,.14,1.44,2.19,.1,wood)
        f(u,y,.21,1.18,1.98,.06,pane)
        f(u,y,.27,.07,2.1,.08,iron)
        for(const k of [-1,1])f(u,y+k*.41,.27,1.3,.065,.08,iron)
        f(u,y-1.18,.25,1.95,.18,.65,trim)
        if(level===1&&(variant+i)%3===1){
          f(u,y-1.29,.57,2.37,.21,1.2,dark)
          f(u,y-.31,1.1,2.36,.1,.11,wood)
          for(let j=-4;j<=4;j++)f(u+.28*j,y-.8,1.1,.06,.97,.06,iron)
          for(const k of [-1,1])f(u+1.1*k,y-.31,.63,.1,.1,1,wood)
        }
      }
    }
    if((door||variant%4===2||variant===3)&&z!==-54&&x!==-28&&z!==-78&&z!==-84){
      // Suspended watchmaker’s sign, visible from either end of the lane.
      const hook=-Math.min(w*.38,3.36)
      f(hook,4.43,.88,.094,.11,1.94,iron)
      f(hook,4.68,.63,.08,.07,1.27,iron,0,.48)
      for(const k of [-1,1])f(hook,4.16,1.33+.24*k,.04,.56,.04,gold)
      const [sx,sz]=at(hook,1.33)
      shape(torus,sx,3.6,sz,.43,.43,.49,gold,a+E)
      for(let j=0;j<4;j++)shape(new T.BoxGeometry(.74,.044,.044),sx,3.6,sz,1,1,1,gold,a+E,j*PI/4)
      lantern(-1.27,2.58,1.24)
      ivy(1.74,3.22,2.12,1.33,1.23)
      const aw=Math.min(w-1,door?6:4)
      f(0,3.44,.99,aw,.12,2.27,red,0,.29)
      for(let j=0;j<=10;j++){
        const u=aw*(j/10-.5)
        f(u,3.49,.99,.039,.056,2.25,wood,0,.29)
        if(j<10)f(u+aw*.05,2.88,2.06,aw*.099,.17,.082,red)
      }
      for(const k of [-1,1]){
        const u=k*(aw/2-.16)
        f(u,1.63,1.71,.16,3.26,.17,wood)
        f(u,.44,1.71,.31,.88,.32,stone)
        f(u,.93,1.71,.36,.11,.38,trim)
        f(u-k*.33,2.72,1.71,.14,1.18,.14,wood,k*.74)
        const [X,Z]=at(u,1.71)
        block(X,Z,.32,.32)
      }
      f(0,3.02,2.05,aw,.24,.1,red)
      f(0,2.92,2.05,aw,.045,.13,gold)
      for(const k of [-1,1]){
        const u=k*(aw/2-.16)
        f(u,3.32,1,.14,.14,2.26,wood,0,.29)
        f(u,2.72,.72,.12,.11,1.87,wood,0,-.45)
        f(u,2.12,.23,.17,3.02,.2,wood)
      }
      f(0,4.51,.36,2.5,1,.16,wood)
      for(const k of [-1,1])f(0,4.51+.41*k,.46,2.36,.048,.045,gold)
      rim(0,4.52,.48,.31,gold)
      f(0,4.51,.54,1.26,.06,.06,gold,.36)
    }
    if(variant%2){
      const u=.5*w-.64
      f(u,h/2,.35,.13,h,.14,iron)
      for(let i=0;i<h;i+=2.8)f(u,i+.43,.35,.2,.13,.21,gold)
      if(w>=7){
        f(-u+.72,h-2.6,.58,1.28,4.9,.08,red)
        f(-u+.72,h-.21,.58,1.8,.08,.12,gold)
        for(const k of [-1,1])f(-u+.72+.54*k,h-2.6,.64,.033,4.9,.04,gold)
        rim(-u+.72,h-1.89,.69,.36,gold)
        f(-u+.72,h-2.4,.7,.06,2.32,.04,gold)
      }
    }
  }
  function house(x,z,w,d,h,variant,...faces){
    solid(x,z,w,d,h,variant%4===0?dark:stone)
    B(x,h+.08,z,w+.38,.24,d+.38,roof)
    cap(x,z,w,d,h)
    for(const a of faces)front(x+Math.sin(a)*w/2,z+Math.cos(a)*d/2,a,Math.abs(Math.sin(a))>.5?d:w,h,variant)
  }
  house(-26,-47,20,14,20,3,E,0,PI)
  house(2,-42,20,4,8,4,W,0)
  house(2,-59,20,10,16,6,W)
  house(2,-69.5,20,11,20,7,W,PI)
  house(-34,-66,4,24,20,8,E)
  house(-26,-81,20,6,20,2,0,E,PI)
  house(-26,-92,20,16,24,11,PI,0)
  house(-13,-92,7,16,20,10,E,0,PI)
  arch(-6.74,6,-91,4.4,6.1,1.85)
  for(let u of [-9.44,-4.04])block(u,-91,1,1.85)
  house(8,-81,8,12,16,13,W)
  house(8,-93.5,8,13,24,14,W,PI)
  // Passage house, with deep jambs at both entrances.
  function chamber(x,z,w,d,h,passage){
    B(x,(h+4)/2,z,w,h-4,d,stone)
    B(x,h+.16,z,w+.48,.32,d+.48,roof)
    cap(x,z,w,d,h)
    B(x,.028,z,w,.056,d,wood)
    for(const k of [-1,1]){
      solid(x,z+k*(d/2-.25),w,.5,4)
      front(x,z+k*d/2,k>0?0:PI,w,h,k>0?7:4)
      const wall=x+k*(w/2-.25)
      if(k===1&&!passage){solid(wall,z,.5,d,4);continue}
      for(const j of [-1,1]){
        solid(wall,z+j*(d+2.6)/4,.5,(d-2.6)/2,4)
        B(wall,1.56,z+j*1.34,.79,3.12,.2,wood)
      }
      B(wall,3.54,z,.78,.97,2.86,wood)
      front(x+k*w/2,z,k*E,d,h,3,true)
    }
    for(let i=-w/2+1;i<w/2;i+=2)B(x+i,3.83,z,.21,.34,d,wood)
    for(let i=-d/2+1;i<d/2;i+=2)B(x,3.83,z+i,w,.32,.19,wood)
    for(let j=-d/2+1;j<d/2;j+=.39)B(x,.057,z+j,w-.9,.005,.014,dark)
    for(const k of [-1,1]){
      B(x+k*2,3.48,z,.05,.91,.05,iron)
      shape(urn,x+k*2,2.93,z,.26,.35,.26,light)
      for(const y of [2.73,3.14])shape(urn,x+k*2,y,z,.31,.075,.31,gold)
      const l=new T.PointLight(0xffb660,13,8)
      l.position.set(x+k*2,8.74,z);scene.add(l)
    }
  }
  chamber(-22,-66,12,16,20,true)
  chamber(-3,-49,10,10,16,false)
  house(7,-49,10,10,12,2)
  function table(x,z,w,d,h=.88){
    B(x,h,z,w,.13,d,wood)
    B(x,h-.13,z,w-.12,.21,d-.13,dark)
    block(x,z,w,d)
    for(const k of [-1,1])for(const j of [-1,1])B(x+k*(w/2-.14),h/2,z+j*(d/2-.14),.1,h,.11,wood)
  }
  function shelf(x,z){
    for(const k of [-1,1])B(x+k*1.73,1.64,z,.11,3.2,.58,wood)
    block(x,z,3.6,.59)
    for(let i=0;i<5;i++){
      const h=.3+i*.61
      B(x,h,z,3.55,.07,.59,wood)
      for(let j=0;j<14;j++){
        const q=(j+i*4)%7,l=.29+.034*q
        if(q>3)continue
        B(x-1.5+j*.22,h+l/2+.04,z,.19,l,.36,[red,green,dark,wood][q])
        B(x-1.5+j*.22,h+.14,z,.194,.024,.37,gold)
      }
      shape(urn,x+1.3-i*.62,h+.22,z,.14,.36,.16,gold)
    }
  }
  function wheel(x,y,z,r,a=0,t=0){
    shape(torus,x,y,z,r,r,r,gold,a,0,t)
    shape(torus,x,y,z,r*.24,r*.24,r*.8,iron,a,0,t)
    for(let i=0;i<4;i++){
      let p=i*PI/4
      const q=new T.Mesh(new T.BoxGeometry(2*r,.07*r,.1*r),gold)
      q.rotation.set(t,a,0,'YXZ');q.rotateZ(p);q.position.set(x,y+6,z);scene.add(q)
    }
    for(let i=0;i<20;i++){
      const p=i*PI/10,v=new T.Vector3(Math.cos(p)*1.11*r,Math.sin(p)*1.11*r,0)
      v.applyEuler(new T.Euler(t,a,0,'YXZ'))
      const mesh=new T.Mesh(new T.BoxGeometry(r*.17,r*.135,r*.15),gold)
      mesh.rotation.set(t,a,0,'YXZ');mesh.rotateZ(p)
      mesh.position.set(x+v.x,6+y+v.y,z+v.z);scene.add(mesh)
    }
  }
  // The repair manual and an escapement caught just above the bench.
  shelf(-22,-73.12);shelf(-25.66,-73.12)
  table(-21,-68.55,4,1.4)
  for(let i=0;i<7;i++){
    B(-21.36+i*.095,.96,-68.49,.048,.064,.54,iron)
    B(-21.36+i*.095,.96,-68.15,.065,.076,.21,wood)
  }
  B(-19.92,.98,-68.42,1,.1,.67,red)
  for(const k of [-1,1]){
    B(-19.92+k*.225,1.058,-68.42,.445,.026,.65,trim,0,k*.1)
    for(let i=0;i<7;i++)B(-19.92+k*.225,1.08,-68.58+.053*i,.29,.008,.012,dark,0,k*.1)
  }
  wheel(-22.37,1.56,-68.48,.47,.65,.17)
  wheel(-21.84,2.17,-68.2,.22,.54,-.63)
  wheel(-21.28,2.37,-68.06,.27,.95,.75)
  wheel(-21.48,1.38,-68.23,.18,-.45,1.23)
  for(let i=0;i<15;i++)shape(urn,-22.45+Math.sin(i)*.5,1.18+i*.093,-68.71+i*.067,.027,.16,.027,gold,i,i*.4)
  poi(-21,-67.62,'母亲的维修册','“Keep time.”  旁边画着一枚来回摆动的擒纵叉。','一排细小的铜销悬在槽口上。合拢后，这只钟就能重新走准。')
  table(-24,-61,3.7,1.25)
  wheel(-24,1.05,-61,.48,0,E)
  wheel(-23,1.03,-61,.29,0,E)
  for(const x of [-18,-19,-20])barrel(x,-59.4)
  for(const z of [-63,-62])crate(-17.3,z,.96)
  // A jeweller’s rack faces the door over a narrow maroon runner.
  for(const [x,z,w,d] of [[-22,-66,9.2,2.2],[-3.6,-48.2,5.7,1.82]]){
    B(x,.065,z,w,.012,d,red)
    for(const k of [-1,1]){
      B(x+k*(w/2-.12),.073,z,.045,.004,d-.18,gold)
      B(x,.073,z+k*(d/2-.12),w-.18,.004,.045,gold)
      for(let i=-6;i<=6;i++) B(x+k*w/2,.068,z+i*d/14,.17,.014,.033,trim)
    }
  }
  B(-22,2.06,-58.55,5,.16,.17,iron)
  for(let j=-5;j<=5;j++){
    const x=-22+j*.41,h=.44+Math.cos(j)*.2
    B(x,2.06-h/2,-58.64,.075,h,.065,wood)
    shape(torus,x,2.06-h,-58.64,.103,.103,.091,gold)
  }
  // Quiet living quarters and archive
  shelf(-3,-53.15)
  table(-3,-50.7,2.16,1.2)
  for(const x of [-3.58,-2.53]){
    shape(urn,x,1.06,-50.48,.13,.22,.13,trim)
    shape(urn,x,1.172,-50.48,.11,.005,.11,wood)
    shape(torus,x+.119,1.085,-50.48,.061,.061,.09,gold)
    table(x,-49.74,.56,.58,.49)
    B(x,.94,-49.49,.54,.82,.085,wood)
  }
  B(-3, .96,-50.71,.59,.013,.41,trim,.16)
  // A paired silhouette in a gilt frame above the bed.
  B(-3,2.25,-44.61,1.72,1.36,.16,wood)
  B(-3,2.25,-44.7,1.57,1.22,.06,gold)
  B(-3,2.25,-44.74,1.44,1.09,.04,green)
  for(const k of [-1,1]){
    const h=2.34+k*.092
    shape(urn,-3+k*.275,h,-44.78,.19,.19,.019,trim,0,0,E)
    B(-3+k*.275,(h+1.61)/2,-44.78,.41,h-1.85,.023,k<0?red:dark)
  }
  poi(-3,-49.35,'两只茶杯','登记册的停龄名单上，最近几行的年龄越来越小。','一把椅子还没推回桌底。两杯茶都只喝了一半。')
  solid(-3,-45.68,3,1.52,.41,wood)
  B(-3,.57,-45.68,2.9,.33,1.45,trim)
  B(-3.39,.77,-45.68,2.17,.12,1.47,red)
  B(-1.91,.81,-45.68,.51,.2,1.13,trim)
  for(const x of [-5.1,-.9])B(x,.71,-45.68,.12,1.3,1.5,wood)
  for(const [x,z] of [[-15,-43],[-9,-57],[-15,-69.78],[-9,-73],[2.8,-86],[-3,-95],[-29,-60]]){lamp(x,6,z);block(x,z,.35,.35)}
  for(const [x,z] of [[-18,-77.28],[-18,-54.91],[-7,-83],[-9,-68],[-15,-51],[-31,-72]]) {
    solid(x,z,1.14,.99,.67,trim)
    tree(x,6.59,z,5.2)
  }
  for(const [x,z,s] of [[-15,-58,.9],[-14.16,-58,.75],[-9,-45,.85],[-9,-46,.92],[-2.7,-86,.7],[-29,-73,.8],[-29,-62,.82]])barrel(x,z,s)
  for(const [x,z,s] of [[-14.8,-74,1.12],[-14,-73,.67],[-9,-54,.84],[-29,-60.92,.78],[-9,-70,1.2]])crate(x,z,s)
  // Drainage channels and a service arch above the loop.
  for(const k of [-1,1])for(const [x,z,len] of [[-12,-57.5,35],[0,-92,16]]){
    B(x+k*2.85,.033,z,.25,.055,len,soot)
    B(x+k*3.04,.071,z,.21,.144,len,trim)
    for(let t=0;t<len;t+=.41)B(x+k*2.85,.064,z-len/2+t,.24,.043,.036,iron)
  }
  arch(-20,6,-56,2.25,5.2,1.22,E)
  for(const k of [-1,1])block(-20,-56+k*1.625,1.22,1)
  // A narrow clothesline above the first branch
  for(let i=0;i<10;i++){
    const x=-15.6+.8*i,y=6.2+.057*(x+12)**2
    B(x,y,-52,.834,.032,.035,iron,0,.11*(x+12))
    if(i%3)B(x,y-.6,-52,.64,1.24,.026,i%2?trim:red,0,.055*(x+12))
  }
  for(const [x,z,w] of [[-12,-42,8],[-12,-69,8],[0,-97,8]]){
    arch(x,6,z,w-2,7.6,1.2)
    for(const k of [-1,1])block(x+k*(w/2-.5),z,1,1.2)
  }
  poi(-30,-65,'后巷 · 货桶','封签上的日期晚于最后报时日。','木桶两侧的箍带都有拖拽的磨痕。钟停之后，仍有人往工坊运货。')
}
