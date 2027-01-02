# Piezas calculadas que usan las recetas
import numpy as np
SR=44100
# piezas calculadas: el golpe de bombo y el brillo con nota que dan pegada de juego comercial
def bombo(f0=170,f1=48,d=.28,k=18,c=9):
    def bom(rng): return (lambda t:np.sin(2*np.pi*np.cumsum(f1+(f0-f1)*np.exp(-k*t))/SR)*np.exp(-c*t))(np.arange(int(d*SR))/SR)
    return bom
def nota(f,d=.5,c=7,ar=(1,.5,.25,.12),de=.004): return lambda rng:(lambda t:sum(a*np.sin(2*np.pi*f*(i+1)*(1+de*(i%2))*t)*np.exp(-c*(1+.5*i)*t) for i,a in enumerate(ar)))(np.arange(int(d*SR))/SR)
def sube(f0,f1,d=.25,ar=(1,.4,.2)): return lambda rng:(lambda u:sum(a*np.sin((i+1)*2*np.pi*np.cumsum(f0*(f1/f0)**u)/SR) for i,a in enumerate(ar))*np.sin(np.pi*np.minimum(1,u*1.02)**.6))(np.linspace(0,1,int(d*SR)))
def soplo(f0,f1,d=.4,q=.7,pi=.3):   # ruido que barre: aire, fuego, filo
    def fn(rng):
        n=int(d*SR); w=rng.standard_normal(n); u=np.linspace(0,1,n); o=np.zeros(n); W=2048; h=np.hanning(W); w=np.concatenate([w,np.zeros(W)]); o=np.zeros(n+W); fr=np.fft.rfftfreq(W,1/SR)
        for i in range(0,n,W//4): f=f0*(f1/f0)**(i/n); X=np.fft.rfft(w[i:i+W]*h if i+W<=len(w) else np.zeros(W)); X*=np.exp(-.5*(np.log2(np.maximum(fr,1)/f)/q)**2); o[i:i+W]+=np.fft.irfft(X)*h
        o=o[:n]; e=np.where(u<pi,(u/pi)**2,(1-(u-pi)/(1-pi))**2); o*=e; return o/(np.abs(o).max()+1e-9)
    return fn
def chas(hi=3000,d=.012):   # chasquido: ruido agudo que se apaga en milésimas
    def fn(rng):
        n=int(.06*SR); w=rng.standard_normal(n); X=np.fft.rfft(w); f=np.fft.rfftfreq(n,1/SR); w=np.fft.irfft(X/np.sqrt(1+(hi/np.maximum(f,1))**4)/np.sqrt(1+(f/11000)**6),n); t=np.arange(n)/SR; w*=np.exp(-t/d*1.6)*np.minimum(1,t/.0006); return w/np.abs(w).max()
    return fn
