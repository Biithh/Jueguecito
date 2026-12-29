# segunda ronda: cada candidato, varias capas. capa = archivo|desde|dura|fuerza|entra|ritmo|corta graves|corta agudos
import sys,os,subprocess,numpy as np,json
from scipy.signal import butter,sosfilt,resample_poly
from fractions import Fraction
SR=44100;F=[l.strip() for l in open('files.txt')]+[l.strip() for l in open('f2.txt')];rng=np.random.default_rng(7);C={}
def abre(k):
    if k in C:return C[k]
    p=next(f for f in F if k in f);r=subprocess.run(['ffmpeg','-v','error','-i','snd-oga/'+p,'-ac','1','-ar','44100','-f','f32le','-'],capture_output=True).stdout;b=np.frombuffer(r[:len(r)//4*4],np.float32).copy()
    m=np.abs(b).max();on=np.where(np.abs(b)>.015*m)[0];C[k]=(b[max(0,on[0]-60):on[-1]+1],p);return C[k]
def sint(k,d):
    n=int(d*SR);t=np.arange(n)/SR
    if k=='@sub':f=34+60*np.exp(-t*14);return np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*4.5/d)*np.minimum(1,t/.003)
    if k=='@golpe':f=48+190*np.exp(-t*45);return np.tanh(2.2*np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-t*7/d))
    if k=='@aire':w=rng.normal(size=n);return sosfilt(butter(2,[500,3500],'band',fs=SR,output='sos'),w)*np.sin(np.pi*np.minimum(1,t/d))**2
    if k=='@chispa':
        o=np.zeros(n);i=0
        while i<n:
            L=int(rng.uniform(.002,.02)*SR);g=rng.random()**2;s=rng.normal(size=L)*np.exp(-np.arange(L)/(L*.2))*g;o[i:i+L]+=s[:max(0,n-i)][:len(o[i:i+L])];i+=int(rng.exponential(.011)*SR)+30
        return o*np.exp(-t*3/d)
    if k=='@zumba':f=55;x=np.sign(np.sin(2*np.pi*f*t+3*np.sin(2*np.pi*13*t)));return sosfilt(butter(2,[200,5000],'band',fs=SR,output='sos'),x*(rng.normal(size=n)*.6+.6))*np.exp(-t*2.5/d)
    if k=='@sube':f=180*np.exp(t/d*1.9);return np.tanh(1.5*(np.sin(2*np.pi*np.cumsum(f)/SR)+.5*np.sin(2*np.pi*np.cumsum(f*1.503)/SR)))*np.minimum(1,t/.05)*np.maximum(0,1-t/d)**.6
    if k=='@baja':f=70+950*np.exp(-t*16/d**.3);return np.tanh(1.6*np.sin(2*np.pi*np.cumsum(f)/SR+1.2*np.sin(2*np.pi*np.cumsum(f*.5)/SR)))*np.exp(-t*4/d)
    if k=='@campana':return sum(np.sin(2*np.pi*f*t)*np.exp(-t*(3+f/900))*g for f,g in((660,1),(990,.7),(1322,.5),(1985,.35),(2640,.2)))*np.minimum(1,t/.015)
    if k=='@hielo':
        o=np.zeros(n)
        for _ in range(26):i=int(rng.beta(1,2.2)*n*.8);f=rng.uniform(2200,7200);u=np.arange(n-i)/SR;o[i:]+=np.sin(2*np.pi*f*u)*np.exp(-u*rng.uniform(25,70))*rng.uniform(.2,1)
        return o
def capa(l):
    q=(l.split('|')+['']*8)[:8];v=lambda i,d:float(q[i]) if q[i] else d;k=q[0];r=v(5,1)
    if k[0]=='@':b=sint(k,v(2,.5));
    else:
        b=abre(k)[0];a=int(v(1,0)*SR);b=b[a:a+int(v(2,9)*SR)].astype(float)
        if r!=1:z=Fraction(1/r).limit_denominator(40);b=resample_poly(b,z.numerator,z.denominator)
        if q[2]:n=min(len(b),int(.3*len(b)));b=b.copy();b[-n:]*=np.linspace(1,0,n)
    if q[6]:b=sosfilt(butter(2,float(q[6]),'high',fs=SR,output='sos'),b)
    if q[7]:b=sosfilt(butter(2,float(q[7]),'low',fs=SR,output='sos'),b)
    b=b/np.abs(b).max()*v(3,1);return np.concatenate([np.zeros(int(v(4,0)*SR)),b])
def mix(t):
    L=[capa(x.strip()) for x in t.split('+')];n=max(map(len,L));o=np.zeros(n)
    for x in L:o[:len(x)]+=x
    return np.tanh(o/np.abs(o).max()*1.6)
R=json.load(open('recetas.json')) if os.path.exists('recetas.json') else {}
if __name__=='__main__':
    T={}
    for b in open('recetas.txt').read().split('\n# ')[0:]:
        l=[x for x in b.strip().lstrip('# ').split('\n') if x.strip()];T[l[0].strip()]=l[1:]
    os.makedirs('mz',exist_ok=True);old={s['n']:s for s in json.load(open('sel.json'))};S=[]
    for n,L in T.items():
        c=[]
        for i,t in enumerate(L):
            try:b=mix(t)
            except StopIteration:print('NO EXISTE',n,i,t);continue
            f=f'mz/{n}{i}.wav';subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar','44100','-ac','1','-i','-',f],input=(b*.9).astype('<f4').tobytes());c.append(dict(p='../'+f,t0=0.008,d=round(len(b)/SR,2),cen=0));
        S.append({**old[n],'c':c});print(n,[x['d'] for x in c])
    json.dump(S,open('sel2.json','w'),ensure_ascii=False)
