# apaga_lava.py foto.png salida.png : baja un punto la lava del reloj del Fin del mundo y le pone costra, para que no tape a los enemigos
import sys,numpy as np; from PIL import Image
i=Image.open(sys.argv[1]); A=i.getchannel('A') if i.mode=='RGBA' else None; a=np.asarray(i.convert('RGB')).astype(float)/255; H,W=a.shape[:2]; Y,X=np.mgrid[:H,:W]/1.2
d=np.hypot(X-800,Y-800); zona=np.clip((470-d)/40,0,1)
hot=np.clip((a[...,0]-a[...,2]-.42)/.2,0,1)*np.clip((a[...,0]-.7)/.15,0,1)*zona
rng=np.random.default_rng(3); n=0
for s,k in ((9,.6),(4,.4)):
    q=Image.fromarray((rng.random((int(H/s)+2,int(W/s)+2))*255).astype('uint8')).resize((W,H),3); n=n+k*np.asarray(q)/255.
n=np.clip((n-.42)/.3,0,1)
b=a.copy(); b[...,0]*=.93-.16*n; b[...,1]*=.74-.26*n; b[...,2]*=.62-.2*n   # anaranja y mete costra a vetas
o=a*(1-hot[...,None])+b*hot[...,None]; im=Image.fromarray((np.clip(o,0,1)*255).astype('uint8'))
if A: im.putalpha(A)
im.save(sys.argv[2])
