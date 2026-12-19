"""Palimoria • East dial. Run Blender --background --factory-startup -P tower.py"""
from math import *
from pathlib import Path
import bpy, bmesh, sys
DIR=Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.context.preferences.filepaths.save_version=0
scene=bpy.context.scene
def paint(tag,h,metal=0,r=.72,light=0):
    m=bpy.data.materials.new(tag)
    c=tuple((int(h[i:i+2],16)/255)**2.2 for i in range(0,6,2))+(1,)
    m.diffuse_color=c
    s=next(n for n in m.node_tree.nodes if n.type=='BSDF_PRINCIPLED')
    for k,v in [('Base Color',c),('Metallic',metal),('Roughness',r),('Emission Color',c),('Emission Strength',light)]: s.inputs[k].default_value=v
    return m
rock=paint('Stone ashlar','b9af9c')
cream=paint('Stone limestone','ded4bd')
shade=paint('Stone weathered','948979')
brass=paint('Gilt margins','c19552',.57,.34)
iron=paint('Blued steel','302c2a',.34,.46)
slate=paint('Slate','44505c',.19)
wood=paint('Walnut','6f4730')
glass=paint('Amber glass','ffbd65',0,.4,1.55)
ivory=paint('Ivory enamel','ffe8bb',.04,.46,.29)
red=paint('Oxblood','803732')
parts={}
# Stagger overlapping relief slabs by millimetres, retaining closed pieces for editing.
from collections import defaultdict
planes=defaultdict(list)
def solid(m,a,b):
    ext=[(min(t),max(t)) for t in zip(*(a+b))]
    delta=[0.,0.,0.]
    for axis in ((1,) if m==brass else (1,0,2)):
        bounds=[ext[i] for i in range(3) if i!=axis]
        for k in range(36):
            shift=(-1 if k%2 else 1)*((k+1)//2)*.0035
            coords=[v+shift for v in ext[axis]]
            if not any(abs(v-w)<.002 and all(p[0]<q[1]+.001 and p[1]>q[0]-.001 for p,q in zip(bounds,old)) for j,v in enumerate(coords) for key in range(round(v*1000)-2,round(v*1000)+3) for w,old in planes[axis,j,key]):break
        for j,v in enumerate(coords):planes[axis,j,round(v*1000)].append((v,bounds))
        delta[axis]=shift
    if any(delta):
        def moved(seq):return [tuple(v+u for v,u in zip(p,delta)) for p in seq]
        a,b=moved(a),moved(b)
    vs,fs=parts.setdefault((section,m),([],[]))
    n=len(a)
    i=len(vs)
    vs.extend(a+b)
    fs.extend([list(range(i,i+n)),list(range(i+n,i+n*2))[::-1]])
    for k in range(n):
        p=i+k;q=i+(k+1)%n
        fs.append([q,p,p+n,q+n])
def relief(m,pts,y,d):
    solid(m,[(x,y,z) for x,z in pts],[(x,y+d,z) for x,z in pts])
def box(m,x,y,z,w,d,h):
    a=w/2
    relief(m,[(x-a,z),(x+a,z),(x+a,z+h),(x-a,z+h)],y,d)
def disk(m,x,y,z,r,d,n=32):
    relief(m,[(x+r*cos(i*tau/n),z+r*sin(i*tau/n)) for i in range(n)],y,d)
def arch(m,x,y,z,r,t,d,n=16,full=False,gap=.004):
    for i in range(n):
        a=(tau if full else pi)/n
        relief(m,[(x+R*cos(u),z+R*sin(u)) for R,u in [(r,i*a+gap),(r+t,i*a+gap),(r+t,(i+1)*a-gap),(r,(i+1)*a-gap)]],y,d)
def needle(x,y,z,r,h):
    def loop(R,H):return [(x+R*cos(t*tau/8),y+R*sin(t*tau/8),H) for t in range(8)]
    solid(slate,loop(r,z),loop(r*.62,z+h*.18))
    solid(slate,loop(r*.62,z+h*.18),loop(.055,z+h))
    solid(brass,loop(.23,z+h-.4),loop(.101,z+h+.15))
def window(x,y,z,r,h):
    t=r*.23
    disk(iron,x,y-.11,z+h,r,.18,16)
    box(iron,x,y-.12,z,2*r,.19,h)
    arch(cream,x,y-.28,z+h,r,t,.37,9)
    for s in [-1,1]:
        box(rock,x+s*(r+t/2),y-.24,z,t,.31,h)
        box(glass,x+s*r*.41,y-.17,z+.22,r*.61,.08,h-.28)
        box(shade,x+s*(r+t/2),y-.3,z+h-.19,t*1.8,.42,.21)
    disk(brass,x,y-.18,z+h+r*.37,r*.29,.11,12)
    for i in range(1,4):box(iron,x,y-.217,z+i*h/4,2*r,.11,.095)
    box(cream,x,y-.37,z-.23,2*r+3*t,.45,.28)
def pillar(x,y,z,w,d,h):
    box(rock,x,y,z,w,d,h)
    for u,p,t,m in [(0,.34,.49,shade),(.48,.21,.24,cream),(1.3,.15,.19,shade),(h-1,.21,.21,shade),(h-.8,.34,.52,cream),(h-.33,.47,.35,shade)]:
        box(m,x,y-p,z+u,w+p*2,d+p*2,t)
    if h>10:
        box(cream,x,y-.08,z+1.49,w*.63,.1,h-2.5)
        box(shade,x,y-.15,z+2,w*.36,.09,h-3.49)
section='L0 • Gatehouse'
box(rock,0,2,0,43,33.5,20)
for z,p,h,m in [(0,.42,.6,shade),(.6,.18,.18,cream),(10,.35,.29,cream),(18.2,.27,.29,shade),(18.48,.48,.8,cream),(19.26,.5,.74,shade)]:
    if z<2:
        for s in [-1,1]:box(m,s*13,2-p,z,17.5,33.5+p*2,h)
    else: box(m,0,2-p,z,43+p*2,33.5+p*2,h)
for s in [-1,1]:
    for x in [5.97,12.45,20.1]:
        pillar(s*x,.61,0,1.84,4.5,20.5)
        pillar(s*x,31,0,1.83,4.14,20.4)
    for x in [9.25,16.25]:
        window(s*x,2,2,1.35,5.5)
        window(s*x,2,11.2,1.24,4.6)
    for x in [6,12.5,20]:
        box(red,x*s,.31,10.4,1.69,.27,7.6)
        relief(red,[(x*s-.845,10.42),(x*s,9.31),(x*s+.845,10.42)],.31,.26)
        box(brass,x*s,.24,17.84,2.36,.28,.13)
        box(brass,x*s,.24,10.38,.055,.16,7.5)
        arch(brass,x*s,.21,15,.48,.07,.12,16,True)
        for ln in [-1,1]:box(brass,x*s+.74*ln,.245,10.38,.05,.13,7.49)
    for y in [6,13,20,27,34]:
        box(shade,s*21.54,y-1,0,.85,2,19.25)
        if y in [13,20]:pillar(s*19.88,y-1,19.6,1.52,2,2.2)
window(0,2,11.5,1.72,4.26)
section='L0 • Double leaves'
disk(iron,0,1.83,6,3.1,.31,48)
box(iron,0,1.81,.01,6.23,.32,6.01)
for i in range(20):
    x=(i-9.5)*.3
    box(wood,x,1.71,.04,.285,.15,5.92+sqrt(9-(abs(x)+.15)**2))
for r,t,y,m in [(3,.23,1.21,iron),(3.23,.12,1.08,brass),(3.35,.51,.74,cream),(3.86,.16,.49,shade),(4.02,.56,.33,rock),(4.58,.19,.21,cream)]:
    arch(m,0,y,6,r,t,2.06-y,23)
    for s in [-1,1]:box(m,(r+t/2)*s,y,0,t,2.12-y,6)
for s in [-1,1]:
    for z in [.03,5.68]:box(cream,4.03*s,.16,z,1.94,2,.3)
    box(iron,s*.095,1.51,.05,.18,.32,8.89)
    for z in [.36,2.8,5.21]:
        box(iron,1.5*s,1.54,z,3,.23,.25)
        for i in range(8):disk(brass,(i*.36+.24)*s,1.47,z+.12,.061,.13,10)
    disk(brass,s*.51,1.37,1.63,.18,.27,12)
    arch(brass,s*.51,1.24,1.45,.18,.068,.16,14,True,0)
    for z,w,h,m in [(3,.73,.17,iron),(3.17,.47,.88,glass),(4.05,.73,.17,iron)]:
        box(m,s*5.97,.04,z,w,.69,h)
    for a in [-1,1]:box(brass,s*5.97+a*.22,.01,3.14,.055,.26,.94)
arch(brass,0,1.37,6,2.37,.074,.38,22)
for i in range(13):
    a=i*pi/12
    relief(iron,[(r*cos(a+b),6+r*sin(a+b))for r,b in [(.65,-.07),(2.94,-.024),(2.94,.024),(.65,.07)]],1.49,.33)
disk(iron,0,1.32,6,.76,.47)
disk(brass,0,1.24,6,.57,.3)
disk(iron,0,1.17,6,.37,.26)
section='L1 • Gallery'
box(rock,0,4,20,32,28,48)
for z,w,d,m in [(20,33,1,shade),(21,32.4,.3,cream),(29,34,.82,cream),(30,35,1.28,shade),(67,35,1,cream)]:
    box(m,0,3,z,w,30,d)
for x in range(-12,13,4):
    window(x,4,22,1.05,4.64)
    pillar(x+2,3.1,20,1,3,9)
for s in [-1,1]:
    for y in [4,12,20,28]:
        pillar(s*16,y,19.8,2.6,3.8,46)
    for y in [8,16,24]:
        for z in [22,33,45,57]:
            box(iron,s*16,y,z,.23,2.7,6)
            for i in [-1,1]:box(glass,s*16.14,y+1.35+i*.55,z+.43,.11,.75,5)
    for y in [1.7,26]:
        x=s*18.55
        pillar(x,y,19.6,3.59,7.5,46)
        for z in [23,35,46,57]:
            window(x,y-.08,z,.88,4.9)
            box(cream,x,y-.4,z-1,4.1,8.3,.46)
        pillar(x,y+.5,65.6,2.82,4.5,4)
        needle(x,y+2.85,69.6,2.13,11 if s==1 else 8)
section='L2 • Astrarium'
box(shade,0,3.6,31,37,12,37)
C=50
disk(rock,0,1.47,C,17.67,2.6,120)
disk(ivory,0,1.14,C,16,.39,120)
for r,t,y,d,m in [(17.65,.72,1.25,2.5,shade),(16.62,1.03,.93,1.06,cream),(16.21,.4,.62,1,brass),(15.96,.25,.49,1.19,iron),(15.45,.12,.99,.25,brass),(14.33,.09,1,.28,iron),(10.83,.115,.93,.36,brass),(10.45,.072,1,.23,iron),(4.63,.085,1,.26,brass),(2.52,.11,.93,.29,brass)]:
    arch(m,0,y,C,r,t,d,120,True,.0013 if t>.5 else 0)
def xy(a,u,v):return (u*cos(a)+v*sin(a),C+v*cos(a)-u*sin(a))
def stroke(a,u,v,l,k,w,m=iron,y=.86,d=.33):
    theta=atan2(k-v,l-u)
    dx=-sin(theta)*w*.5;dy=cos(theta)*w*.5
    relief(m,[xy(a,p,q) for p,q in [(u+dx,v+dy),(u-dx,v-dy),(l-dx,k-dy),(l+dx,k+dy)]],y,d)
for i in range(60):
    a=i*tau/60
    stroke(a,0,14.44,0,15.4 if i%5==0 else 15.05,.29 if i%5==0 else .12)
    if i%5: continue
    stroke(a,0,2.56,0,10.43,.039,brass,1.02,.18)
    x,z=xy(a,0,17.13)
    disk(brass,x,.68,z,.28,.36,16)
    label=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'][i//5]
    q=sum(.61 if ch=='I' else 1.48 for ch in label)*-.5
    for ch in label:
        width=.61 if ch=='I' else 1.48
        if ch=='I': stroke(a,q+.305,11.46,q+.305,13.77,.24)
        else:
            stroke(a,q+.16,13.77,q+(1.32 if ch=='X' else .74),11.46,.24)
            stroke(a,q+1.32,13.77,q+(.16 if ch=='X' else .74),11.46,.15)
        for h in [11.48,13.76]:
            stroke(a,q+.05,h,q+width-.05,h,.13)
        q+=width
section='L2 • Frozen hands'
for a,R,y in [(-pi/3,14.24,.32),(-pi/36,9.64,.61)]:
    relief(iron,[xy(a,u,v) for u,v in [(-.31,-2),(.31,-2),(.27,R-2.4),(.63,R-1.9),(0,R),(-.63,R-1.9),(-.27,R-2.4)]],y,.27)
    stroke(a,0,1,0,R-1.9,.068,brass,y-.061,.09)
    x,z=xy(a,0,R*.61)
    disk(iron,x,y-.05,z,.84,.36)
    disk(brass,x,y-.11,z,.44,.11)
for y,r,m in [(.18,1.22,iron),(.1,.92,brass),(.05,.65,iron),(0,.47,brass)]:
    disk(m,0,y,C,r,1.31-y,32)
section='L3 • Crown'
for x,y,w,h,s in [(0,10,11,9,11),(-10,6,5,6,9),(10,7,5,4,8),(9,22,5,6,11),(-9,22,5,5,7)]:
    pillar(x,y,67.8,w,w,h)
    window(x,y-.08,69,.88,h-2.8)
    needle(x,y+w/2,67.8+h,w*.6,s)
for (part,m),(verts,faces) in parts.items():
    name=part+' • '+m.name
    me=bpy.data.meshes.new(name)
    me.from_pydata(verts,[],faces)
    bm=bmesh.new();bm.from_mesh(me)
    bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces))
    bm.to_mesh(me);bm.free()
    me.materials.append(m)
    uv=me.uv_layers.new()
    for f in me.polygons:
        axis=max(range(3),key=lambda a:abs(f.normal[a]))
        for idx in f.loop_indices:
            xyz=me.vertices[me.loops[idx].vertex_index].co
            uv.data[idx].uv=(xyz[1 if axis==0 else 0]/4,xyz[1 if axis==2 else 2]/4)
    o=bpy.data.objects.new(name,me)
    scene.collection.objects.link(o)
    if m in [cream,rock,shade,wood] and 'Astrarium' not in part:
        bevel=o.modifiers.new('Chisel','BEVEL')
        bevel.width=.036;bevel.segments=1;bevel.harden_normals=True
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=str(DIR/'city.blend'),compress=True)
bpy.ops.export_scene.gltf(filepath=str(DIR.parent/'public/tower.glb'),export_apply=True)
