import * as T from 'three'
import {FullScreenQuad} from 'three/addons/postprocessing/Pass.js'
// Reconstruct view-space positions from depth. Radius is measured in metres.
export function finish(renderer,camera,scene){
const rt=new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1),samples:4})
let uniforms={inv:{value:camera.projectionMatrixInverse},rgb:{value:rt.texture},dep:{value:rt.depthTexture},size:{value:new T.Vector2()}}
const quad=new FullScreenQuad(new T.ShaderMaterial({uniforms,depthWrite:false,depthTest:false,
vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
fragmentShader:`
varying vec2 v;
uniform mat4 inv;
uniform sampler2D rgb,dep;
uniform vec2 size;
vec3 pos(vec2 p){
vec4 a=inv*vec4(vec3(p,texture2D(dep,p).x)*2.-1.,1.);
return a.xyz/a.w;
}
void main(){
vec3 p=pos(v),n=normalize(cross(dFdx(p),dFdy(p)));
float ao=0.;
if(p.z>-95.){
float angle=6.28*fract(dot(floor(gl_FragCoord.xy),vec2(.25,.5625)));
float radius=clamp(size.y*.72/(-p.z),4.,100.);
for(int i=0;i<16;i++){
angle+=2.39996;
vec2 dir=vec2(cos(angle),sin(angle));
vec3 d=pos(v+dir*(1.8+radius*(float(i)+.5)/16.)/size)-p;
float l=length(d);
ao+=max(0.,dot(n,d)/(l+.001)-.085)*(1.-smoothstep(.1,2.,l));
}
ao*=1.-smoothstep(45.,95.,-p.z);
}
vec3 c=texture2D(rgb,v).rgb*max(.33,1.-ao*.132);
vec3 glow=vec3(0.);
for(int i=0;i<20;i++){
  float a=float(i)*2.4;
  vec2 uv=v+vec2(cos(a),sin(a))*(1.+float(i)*.92)/size;
  glow+=max(vec3(0.),min(vec3(4.),texture2D(rgb,uv).rgb)-.63);
}
c+=glow*.022;
c*=mix(vec3(.94,1.,1.12),vec3(1.16,1.025,.92),smoothstep(.18,.83,c.r));
c+=vec3(.058,.026,.009)*smoothstep(.17,.94,v.x)*smoothstep(.04,.86,v.y);
c*=1.-.54*dot(v-.5,v-.5);
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}))
renderer.info.autoReset=false
return q=>{
renderer.info.reset()
if(!q){renderer.render(scene,camera);return}
let s=renderer.getDrawingBufferSize(uniforms.size.value)
rt.setSize(s.x,s.y)
renderer.setRenderTarget(rt);renderer.render(scene,camera);renderer.setRenderTarget(null);quad.render(renderer)
}}
