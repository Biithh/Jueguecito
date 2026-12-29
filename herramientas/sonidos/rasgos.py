# mide todos los sonidos bajados: duración útil, brillo, ataque, volumen
import subprocess,numpy as np,json,sys
from concurrent.futures import ThreadPoolExecutor as T
R='snd-oga/'
def lee(p):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-t','14','-ac','1','-ar','44100','-f','f32le','-'],capture_output=True).stdout
    return np.frombuffer(r[:len(r)//4*4],np.float32)
def f(p):
    b=lee(R+p)
    if len(b)<400:return None
    m=np.abs(b).max()
    if m<1e-3:return None
    n=441;e=np.sqrt((b[:len(b)//n*n].reshape(-1,n)**2).mean(1)+1e-12);on=np.where(e>e.max()*.03)[0]
    if len(on)==0:return None
    i0,i1=on[0],on[-1]+1;s=b[i0*n:i1*n];S=np.abs(np.fft.rfft(s*1))**2;fr=np.fft.rfftfreq(len(s),1/44100)
    cen=float((S*fr).sum()/S.sum());low=float(S[fr<200].sum()/S.sum());g=S[1:]+1e-15;flat=float(np.exp(np.log(g).mean())/g.mean())
    ee=e[i0:i1];return dict(p=p,t0=i0*.01,d=(i1-i0)*.01,cen=round(cen),low=round(low,2),flat=round(flat,4),at=round(int(ee.argmax())*.01,2),pk=round(float(m),3),med=round(float((ee>.1*ee.max()).mean()),2),tr=int(((ee[1:]>.5*ee.max())&(ee[:-1]<=.5*ee.max())).sum()))
L=[l.strip() for l in open('files.txt')]
with T(4) as t:o=[x for x in t.map(f,L) if x]
json.dump(o,open('rasgos.json','w'));print(len(o),len(L))
