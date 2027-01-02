# quita el pavo del centro del mantel: cada píxel es la mediana de los cuadros iguales de alrededor
from PIL import Image; import numpy as np
a=np.asarray(Image.open('img/arte/fx-mantel.webp').convert('RGBA')).astype(float); H,W=a.shape[:2]
g=a[:,:,1]  # rojo = bajo
best=None
for P in np.arange(28.5,32,.05):
    d=int(round(2*P)); s=np.abs(g[60:450,60:450-0][:, :-d]-g[60:450,60:450][:, d:]).mean()
    if best is None or s<best[0]: best=(s,P)
P=best[1]; print(best)
o=a.copy(); yy,xx=np.mgrid[170:345,170:345]
L=[]
for i in range(-7,8):
    for j in range(-7,8):
        if (i+j)%2 or (i==0 and j==0): continue
        x=np.round(xx+i*P).astype(int); y=np.round(yy+j*P).astype(int)
        ok=(x>=0)&(x<W)&(y>=0)&(y<H)&((x-256)**2+(y-256)**2<215**2)&((x-256)**2+(y-256)**2>80**2)
        v=np.where(ok[...,None],a[np.clip(y,0,H-1),np.clip(x,0,W-1)],np.nan); L.append(v)
m=np.nanmedian(np.stack(L),0); r=np.hypot(xx-254,yy-254); k=np.clip((82-r)/10,0,1)[...,None]
o[170:345,170:345]=o[170:345,170:345]*(1-k)+m*k
Image.fromarray(o.clip(0,255).astype('uint8'),'RGBA').save('img/arte/fx-mantel-solo.webp',quality=88)

