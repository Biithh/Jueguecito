# nubes en mosaico y remolino del portal (numpy)
import numpy as np, sys; from PIL import Image; from scipy.ndimage import gaussian_filter as G, map_coordinates as mc
rg=np.random.default_rng(4); out=sys.argv[1]; N=1024
def fbm(n,o0=2,o=7,p=.55,seed=0):
    r=np.random.default_rng(seed); a=np.zeros((n,n))
    for k in range(o0,o0+o):
        q=2**k; g=r.random((q,q)); y,x=np.meshgrid(np.arange(n)*q/n,np.arange(n)*q/n,indexing='ij'); a+=mc(g,[y,x],order=3,mode='grid-wrap')*p**(k-o0)
    a-=a.min(); return a/a.max()
d=fbm(N,2,7,.56,5); b=np.clip((d-.5)*3.2,0,1); puff=np.abs(fbm(N,3,6,.6,9)-.5)*2; h=np.clip(b*(1.15-.55*puff),0,1); h=G(h,2,mode='wrap')
gx=np.roll(h,-6,1)-np.roll(h,6,1); gy=np.roll(h,-6,0)-np.roll(h,6,0); l=np.clip(.78+(gx+gy)*1.5+(h-.4)*.25,0,1)[...,None]
col=np.array([150,172,214])*(1-l)+np.array([255,250,240])*l; al=np.clip(h*2.6,0,1)**1.2*245
Image.fromarray(np.dstack([col,al]).clip(0,255).astype('uint8')).save(out+'/nubes.webp',quality=82)
# remolino: ruido en espiral logarítmica
M=640; y,x=np.mgrid[0:M,0:M]; x=(x-M/2+.5)/(M/2); y=(y-M/2+.5)/(M/2); r=np.hypot(x,y); a=np.arctan2(y,x)
n1=fbm(512,2,6,.6,21); u=(a/(2*np.pi)+.55*np.log(r+.06))%1; v=(np.log(r+.05)*.55)%1
t=mc(n1,[v*512,(u*2%1)*512],order=1,mode='grid-wrap'); arms=.5+.5*np.cos(a*5+np.log(r+.05)*7.5+ (t-.5)*5)
f=np.clip(arms*.6+t*.62-.18,0,1)*np.clip(1.15-r*.55,0,1)+np.exp(-(r/.2)**2)*.8; f=np.clip(f,0,1.2)
st=[(0,(46,8,10)),(.25,(120,22,12)),(.5,(226,78,20)),(.72,(255,158,48)),(.9,(255,224,140)),(1.2,(255,255,240))]
im=np.zeros((M,M,4)); 
for i in range(3): im[...,i]=np.interp(f,[s[0] for s in st],[s[1][i] for s in st])
im[...,3]=np.clip((1-r)*M/2/3,0,1)*255
Image.fromarray(im.astype('uint8')).save(out+'/remolino.webp',quality=88)
# red de luz del agua (cáusticas) en mosaico: solo el brillo, el juego la mueve en dos capas
Q=512; y,x=np.meshgrid(np.arange(Q)/Q*2*np.pi,np.arange(Q)/Q*2*np.pi,indexing='ij'); px,py=x-250.,y-250.; ix,iy=px.copy(),py.copy(); c=np.ones((Q,Q)); T=23.7
for n in range(5):
    t=T*(1-3.5/(n+1)); ix,iy=px+np.cos(t-ix)+np.sin(t+iy),py+np.sin(t-iy)+np.cos(t+ix); c+=1/np.hypot(px/(np.sin(ix+t)/.005),py/(np.cos(iy+t)/.005))
c=1.17-(c/5)**1.4; k=np.clip(np.abs(c)**8,0,1); k=np.clip(k*1.15,0,1)
Image.fromarray(np.dstack([np.full((Q,Q,3),255.),k*255]).astype('uint8')).save(out+'/causticas.webp',quality=70)
