import * as T from 'three'
import {Reflector} from 'three/addons/objects/Reflector.js'
export function afterRain(scene,norm,pave){
  const stock=Reflector.ReflectorShader
  const shader={...stock,vertexShader:'varying vec3 world;\n'+stock.vertexShader.replace('vUv =','world=(modelMatrix*vec4(position,1.)).xyz;vUv ='),
  fragmentShader:`varying vec3 world;uniform sampler2D grain,slabs;
  `+stock.fragmentShader.replace(/vec4 base =[^;]+;\s*gl_FragColor =[^;]+;/,`
  vec2 q=world.xz*.25;
  vec2 n=texture2D(grain,q).xy-.5;
  float breakup=texture2D(slabs,q).r;
  float patches=sin(world.x*1.2+sin(world.z*.75))+cos(world.z*1.68+world.x*.6);
  vec2 uv=vUv.xy/vUv.w + n*vec2(.12,.3)+vec2(.0006,.002)*patches;
  vec3 L=texture2D(tDiffuse,uv).rgb;
  float f=1.-abs(normalize(cameraPosition-world).y);
  float glaze=smoothstep(.54,.9,breakup+patches*.152)*.32;
  gl_FragColor=vec4(L*vec3(1.02,.97,1.03),min(.77,(.085+glaze)*(.45+f)+max(L.r-1.,0.)*.21));
  `)}
  let mirror=new Reflector(new T.PlaneGeometry(1,1),{textureWidth:880,textureHeight:496,multisample:0,shader,clipBias:.00001})
  mirror.rotation.x=-Math.PI/2
  Object.assign(mirror.material.uniforms,{grain:{value:norm},slabs:{value:pave}})
  Object.assign(mirror.material,{transparent:true,depthWrite:false})
  scene.add(mirror)
  const areas=[[0,0,33,43.7,37.95],[-12,6,-70,47.9,59.8],[0,12,-141,47.9,41.9],[10,26,-215,29.9,13.9],[20,36,-275,59.9,41.9]]
  return (p,l)=>{
    const a=areas.find(([x,y,z,w,d])=>Math.abs(p.z-z)<d/2+9&&Math.abs(p.x-x)<w/2+6&&p.y>y)
    mirror.visible=!!a&&l>0
    if(a){mirror.scale.set(a[3],a[4],1);mirror.position.set(a[0],a[1]+.009,a[2])}
  }
}
