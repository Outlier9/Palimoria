const $=s=>document.querySelector(s)
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
function sound(){
  const ctx=new AudioContext(), master=ctx.createGain(),echo=ctx.createDelay(),wet=ctx.createGain()
  master.connect(ctx.destination)
  echo.connect(wet).connect(master)
  function volume(){master.gain.setTargetAtTime($('#mute').checked?0:$('#volume').value/100,ctx.currentTime,.025)}
  volume()
  $('#mute').onchange=volume
  $('#volume').addEventListener('input',volume)
  const buf=ctx.createBuffer(1,ctx.sampleRate*.24,ctx.sampleRate),data=buf.getChannelData(0)
  for(let i=0;i<data.length;i++) data[i]=Math.random()*2-1
  function play(frequency,level,duration,pan,noise=false){
    const src=noise?ctx.createBufferSource():ctx.createOscillator(),g=ctx.createGain(),st=ctx.createStereoPanner(),t=ctx.currentTime
    st.pan.value=pan
    if(noise){
      src.buffer=buf
      const filter=ctx.createBiquadFilter()
      filter.frequency.value=frequency
      src.connect(filter).connect(g)
    }else{
      src.frequency.value=frequency
      src.connect(g)
    }
    g.gain.setValueAtTime(.0001,t)
    g.gain.exponentialRampToValueAtTime(level,t+.008)
    g.gain.exponentialRampToValueAtTime(.0001,t+duration)
    g.connect(st).connect(master)
    st.connect(echo)
    src.start()
    src.stop(t+duration)
  }
  let foot=.12
  return {step(x,z){
    foot=-foot
    const vault=x>1&&x<11&&z<14&&z>-36,lane=z<-40&&z>-100,bridge=z<-150&&z>-245
    wet.gain.value=vault?.35:lane?.17:.1
    echo.delayTime.value=vault?.29:lane?.055:.19
    play(lane?640:bridge?950:1550,.23,.18,foot,true)
    play(vault?58:bridge?97:138,.1,.13,foot)
  },note(pan){
    play(438,.047,1.75,pan)
    play(660,.025,1.4,pan)
  }}
}
export function player({camera,renderer,ground,points,quality,animate}){
  const hud=$('#hud'),menu=$('#pause'),map=$('#map'),article=$('article'),canvas=renderer.domElement
  const pos=camera.position.clone(), keys=new Set()
  let running=false,hidden=false,near=null,photo=null,audio,vx=0,vz=0,vy=0,walked=0,yaw=0,pitch=.23,base=0,expiry=0
  pos.set(0,1.7,25);pitch=.18;yaw=0;zoom(48)
  camera.rotation.set(pitch,yaw,0,'YXZ')
  function zoom(n){camera.fov=Number(n);camera.updateProjectionMatrix()}
  $('#level').onchange=e=>quality(e.target.selectedIndex)
  $('#fov').oninput=e=>zoom(e.target.value)
  for(const input of document.querySelectorAll('input[type=range]')){
    const update=()=>input.nextElementSibling.textContent=input.value
    input.addEventListener('input',update)
    update()
  }
  $('#progress').remove()
  $('#enter').hidden=false
  function ui(){
    hud.hidden=!running||hidden
    $('#mode').textContent=photo?'摄影　·　空格上升　Q 下降　滚轮变焦　P 返回':''
  }
  function place(x,z,a=0,b=.12,y=(ground(x,z)??0)+1.7){
    pos.set(x,y,z);arm=8;heading=a
    base=y-1.7
    yaw=a; pitch=b
    camera.rotation.set(b,a,0,'YXZ')
    vx=vz=vy=0
    photo=near=null
    article.hidden=true
    $('#prompt').textContent=''
    ui()
  }
  function pause(showMap=false){
    running=false
    keys.clear()
    menu.hidden=showMap
    map.hidden=!showMap
    if(document.pointerLockElement)document.exitPointerLock()
    ui()
  }
  function resume(lock=true){
    $('#title').hidden=map.hidden=menu.hidden=running=true
    ui()
    if(lock){
      if(!audio&&window.AudioContext)audio=sound()
      try{canvas.requestPointerLock()?.catch(()=>{})}catch{}
    }
  }
  let still=false
  window.walk=(x,z,a=0,b=0,y)=>{
    zoom(48)
    hidden=true
    place(x,z,a,b,y)
    still=y!=null
    resume(false)
  }
  $('#enter').onclick=()=>{zoom($('#fov').value);place(0,25,0,.18);resume()}
  $('#resume').onclick=$('#map button').onclick=()=>resume()
  canvas.onclick=()=>{if(running&&!document.pointerLockElement)resume()}
  document.addEventListener('pointerlockchange',()=>{
    if(!document.pointerLockElement&&running)pause()
  })
  window.addEventListener('blur',()=>{if(running)pause()})
  document.addEventListener('mousemove',e=>{
    if(!running||(!document.pointerLockElement&&!e.buttons))return
    const s=.000026*$('#sense').value
    yaw-=e.movementX*s
    pitch=clamp(pitch-e.movementY*s,-1.54,1.54)
  })
  window.addEventListener('wheel',e=>{if(running&&photo)zoom(clamp(camera.fov+e.deltaY*.04,18,100))})
  window.addEventListener('keyup',e=>keys.delete(e.code))
  window.addEventListener('keydown',e=>{
    if(e.repeat)return
    const k=e.code
    if(!map.hidden&&(k==='KeyM'||k==='Escape'))return resume()
    if(!running)return
    keys.add(k)
    still=false
    if(k==='Escape')return pause()
    if(k==='KeyM')return pause(true)
    if(k==='KeyV') first=!first
    if(/^Digit[1-5]$/.test(k) && !photo){first=false;place(...marks[+k.slice(-1)-1]);zoom(48)}
    if(k==='KeyH')hidden=!hidden
    if(k==='KeyR'){first=false;place(0,25,0,.18);zoom($('#fov').value)}
    if(k==='KeyP'){
      if(photo){place(...photo);zoom($('#fov').value)}
      else{photo=[pos.x,pos.z,yaw,pitch,pos.y];article.hidden=true}
    }
    if(k==='Space'&&!photo&&vy===0&&Math.abs(base-ground(pos.x,pos.z))<.07)vy=5
    if(near&&(k==='KeyE'||k==='KeyF')){
      const str=near[k==='KeyE'?3:4]
      article.hidden=!article.hidden&&$('article p').textContent===str
      $('article small').textContent=near[2]
      $('article p').textContent=str
      expiry=performance.now()+8500
      if(!article.hidden)audio?.note(clamp(((near[0]-pos.x)*Math.cos(yaw)-(near[1]-pos.z)*Math.sin(yaw))/3,-1,1))
    }
    ui()
  })
  function can(x,z){
    for(const [dx,dz] of [[0,0],[.25,0],[-.25,0],[0,.25],[0,-.25]]){
      const h=ground(x+dx,z+dz)
      if(h==null||h>base+.4||h<base-2)return false
    }
    return true
  }
  const axis=(a,b)=>Number(keys.has(a))-Number(keys.has(b))
  const marks=[[0,25,0,.18],[-13,-59,.28,.105],[0,-127,.112,.158],[1,-208,-.163,.144],[20,-257,.146,.199]]
  window.marks=marks
  window.feet=pos
  let first=false,arm=8,heading=0
  function follow(dt){
    const speed=Math.hypot(vx,vz)
    if(speed>.12&&!photo){
      let delta=Math.atan2(-vx,-vz)-heading
      heading+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-dt*14))
    }
    if(photo||first||still){
      camera.position.copy(pos)
      animate(pos.x,pos.y-1.7,pos.z,heading,0,dt,false)
      return
    }
    const sx=Math.sin(yaw),cz=Math.cos(yaw)
    const far=pos.z<-40&&pos.z>-100?7.65:8
    let range=far
    for(let i=.22;i<far;i+=.16){
      let h=ground(pos.x+sx*i,pos.z+cz*i)
      if(h==null||h>base+1.05-i*Math.sin(pitch-.18)){range=Math.max(.08,i-.28);break}
    }
    arm=Math.min(range,arm+(range-arm)*(1-Math.exp(-dt*8)))
    const dist=arm*Math.cos(pitch-.18)
    camera.position.set(pos.x+sx*dist,pos.y-.65*arm/8-arm*Math.sin(pitch-.18),pos.z+cz*dist)
    animate(pos.x,pos.y-1.7,pos.z,heading,speed,dt,arm>1.1)
  }
  return function tick(dt){
    move(dt)
    if(running||!document.querySelector('#title').hidden)follow(dt)
  }
  function move(dt){
    if(!running||still)return
    dt=Math.min(dt,.08)
    camera.rotation.set(pitch,yaw,0,'YXZ')
    const f=axis('KeyW','KeyS'),r=axis('KeyD','KeyA'),c=Math.cos(yaw),s=Math.sin(yaw)
    const speed=(keys.has('ShiftLeft')||keys.has('ShiftRight')?6.7:3.35)*(photo?3:1)/Math.max(1,Math.hypot(f,r))
    const acc=1-Math.exp(-dt*16)
    vx+=((r*c-f*s)*speed-vx)*acc
    vz+=((-f*c-r*s)*speed-vz)*acc
    if(photo){
      pos.x+=vx*dt;pos.z+=vz*dt;pos.y+=axis('Space','KeyQ')*dt*speed
    }else{
      const n=Math.max(1,Math.ceil(dt*70))
      for(let i=0;i<n;i++){
        const t=dt/n,x=pos.x+vx*t,z=pos.z+vz*t
        if(can(x,pos.z)){walked+=Math.abs(x-pos.x);pos.x=x}
        if(can(pos.x,z)){walked+=Math.abs(z-pos.z);pos.z=z}
        const h=ground(pos.x,pos.z)??base
        vy-=15*t
        base+=vy*t
        if(base<=h||(vy<0&&base-h<.065)){base=h;vy=0}
      }
      if(walked>2&&vy===0){audio?.step(pos.x,pos.z);walked=0}
      pos.y+=(base+1.7-pos.y)*(1-Math.exp(-dt*22))
    }
    let best=null,d=3.8
    if(!photo)for(const p of points){
      const l=Math.hypot(p[0]-pos.x,p[1]-pos.z)
      if(l<d){best=p;d=l}
    }
    if(best!==near){
      near=best
      article.hidden=true
      $('#prompt').textContent=near?near[2]+'　 E 交互　 F 观察':''
    }
    if(!article.hidden&&performance.now()>expiry)article.hidden=true
  }
}
