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

# guitarra eléctrica de verdad: notas limpias grabadas (tonejs-instruments, CC BY 3.0) dobladas en dos tomas y pasadas por amplificador y pantalla
import sys,os,subprocess
_NG={'Cs2':69.3,'E2':82.41,'Fs2':92.5,'A2':110,'C3':130.81,'Ds3':155.56,'Fs3':185,'A3':220,'C4':261.63,'Ds4':311.13,'Fs4':369.99,'A4':440,'C5':523.25,'Ds5':622.25,'Fs5':739.99,'A5':880}; _gc={}
def _ng(n):
    if n not in _gc:
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',sys.argv[1].rstrip('/')+'/_guitarra/'+n+'.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(float); e=np.abs(x); k=np.nonzero(e>e.max()*.08)[0][0]; _gc[n]=x[max(0,k-60):]/e.max()
    return _gc[n]
def guitarra(f,d=.9,gan=6,ac=(1,1.4983,2)):
    def fn(rng):
        n=int(d*SR); S=np.zeros(n)
        for toma in (0,1):   # dos tomas: una guitarra a cada lado, aquí sumadas
            y=np.zeros(n); des=1+(rng.random()-.5)*.008+toma*.004
            for i,m in enumerate(ac):
                q=f*m*des; c=min(_NG,key=lambda k:abs(np.log2(_NG[k]/q))); x=_ng(c); p=q/_NG[c]; s=int((toma*.011+i*.006+rng.random()*.002)*SR); po=np.arange(n)*p; po=po[po<len(x)-2]; w=np.interp(po,np.arange(len(x)),x); m2=min(len(w),n-s); y[s:s+m2]+=w[:m2]*(1,.8,.7)[i%3]
            X=np.fft.rfft(y); fr=np.fft.rfftfreq(n,1/SR); X*=1/np.sqrt(1+(150/np.maximum(fr,1))**4); y=np.fft.irfft(X,n); y/=np.abs(y).max()+1e-9; g=gan*2.2; y=np.tanh(y*g+.18)-np.tanh(.18); S+=y*(1,.85)[toma]
        X=np.fft.rfft(S); X*=(1+3.2*np.exp(-.5*(np.log2(np.maximum(fr,1)/2900)/.65)**2)+.5*np.exp(-.5*(np.log2(np.maximum(fr,1)/120)/.5)**2))/np.sqrt(1+(fr/6500)**8)/np.sqrt(1+(75/np.maximum(fr,1))**4); S=np.fft.irfft(X,n)
        t=np.arange(n)/SR; S*=np.minimum(1,(d-t)/min(.12,d*.35)); return S/(np.abs(S).max()+1e-9)
    fn.__name__='gui'; return fn
