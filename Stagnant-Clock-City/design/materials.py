import numpy as np
from PIL import Image
np.random.seed(42)
N=1024
def noise(n,w=N):
 a=np.random.randn(n,n*w//N).astype('f')
 return np.array(Image.fromarray(np.pad(a,1,mode='wrap')).resize((w,N),Image.Resampling.BICUBIC,box=(1,1,a.shape[1]+1,n+1)))
y,x=np.mgrid[:N,:N]
for stone in [True,False]:
 h=128 if stone else 256
 grit=sum(noise(2**i)*v for i,v in enumerate([0,0,7,9,6,5,6,5,4,6,8]))
 dy=y+grit*.055;dx=x+noise(128)*1.1
 row=dy//h
 col=(dx+row%2*h)//(h*2)
 a=dx%(h*2);b=dy%h
 dist=np.minimum.reduce([a,b,h*2-a,h-b])
 edge=np.clip((dist-1)/5,0,1)
 val=np.random.uniform(188,244,(N//h,N//(2*h)))[row.astype(int)%(N//h),col.astype(int)%(N//(2*h))]
 v=val+grit-78*(1-edge)+19*np.exp(-((dist-7)/2)**2)-23*np.exp(-dist/23)
 Image.fromarray(v.clip(0,255).astype('uint8')).convert('RGB').save('public/'+('stone' if stone else 'pave')+'.jpg',quality=95)
 elev=edge*2.4+grit*.013+noise(16)*.42
 yy,xx=np.gradient(elev)
 normals=np.stack([-xx,yy,np.ones_like(xx)],2)
 Image.fromarray((127.5+127.5*normals/np.linalg.norm(normals,axis=2,keepdims=True)).astype('uint8')).save('public/'+('normal' if stone else 'wet')+'.png')
cloud=sum(noise(2**i,N*2)*(.62**(i-3)) for i in range(3,11))
t=np.linspace(1,-1,N)[:,None]
sky=np.array([225,232,247])+np.clip(t*2.3,0,1)[:,:,None]*[-157,-104,-48]
cover=np.clip((cloud-.36)*1.7,0,1)*np.clip(t*9,0,1)
sky=sky*(1-cover[:,:,None])+cover[:,:,None]*(np.array([253,246,237])+np.clip((np.roll(cloud,-10,0)-cloud)*23,-48,12)[:,:,None])
Image.fromarray(sky.clip(0,255).astype('uint8')).save('public/sky.jpg',quality=94)
