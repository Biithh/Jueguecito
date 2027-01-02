# Taller de sonido: monta cada efecto por capas (chasquido, cuerpo, color y cola) con grabaciones libres (CC0) y lo guarda en js/muestras/.
#   python -B mezcla.py <carpeta con las dos bibliotecas> [nombres…]     -> ../../js/180-muestras.js
# Receta: nombre: (segundos, fuerza final, [capas]); con @n versiones para que no suene siempre igual.
# Capa: (archivo, {t: cuándo entra, v: volumen, p: velocidad (tono), d: cuánto dura, a: entrada, r: salida, lo: quita agudos por encima, hi: quita graves por debajo, x: aprieta (saturación), ini: desde dónde, inv: al revés, b: [desde, hasta] tono que se dobla})
import sys,os,subprocess,base64,json,re
import numpy as np
from concurrent.futures import ThreadPoolExecutor
SR=44100; AQUI=os.path.dirname(os.path.abspath(__file__)); B=sys.argv[1].rstrip('/')+'/'; SOLO=sys.argv[2:]
G=B+'game-sound-effects/package/public/sounds/'; F=B+'_fastmotion_sfx/package/sounds/'
_c={}
def carga(n):
    if n in _c: return _c[n]
    f=next((q for q in (G+n+'.mp3',F+n+'.flac',B+n+'.wav') if os.path.exists(q)),'')
    if not os.path.exists(f): raise SystemExit('falta '+n)
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32).astype(np.float64)
    e=np.convolve(np.abs(x),np.ones(64)/64,'same'); k=np.nonzero(e>e.max()*.05)[0]; x=x[max(0,k[0]-40):]; x=x/(np.abs(x).max()+1e-9); _c[n]=x; return x
def filtro(x,lo=None,hi=None):
    X=np.fft.rfft(x,len(x)+2048); f=np.fft.rfftfreq(len(x)+2048,1/SR)
    if lo: X*=1/np.sqrt(1+(f/lo)**6)
    if hi: X*=1/np.sqrt(1+(hi/np.maximum(f,1))**4)
    return np.fft.irfft(X)[:len(x)]
# lo que se oye sin parar cambia de tono y de mezcla de una versión a otra
TONO={k:(1,1.07,.93,1.13,.965) for k in 'rbvara umgolpe shotgun magic_mago zap_mago dart_medico rbzarpa umgarra knife_chef punch_golem hit_mago hit_chef hit_golem hit_rockera hit_medico hit_umbrarca hit_escopetera hit_reybestias hurt'.split()}
def capa(n,o,rng,var,nom_=''):
    if callable(n): x=n(rng)
    else:
        if '|' in n: L=n.split('|'); n=L[(var+o.get('k',0))%len(L)]   # lista a mano: una grabación por versión
        if '*' in n:   # familia: cada versión coge una grabación distinta
            L=sorted(set([os.path.relpath(p,G)[:-4] for p in __import__('glob').glob(G+n+'.mp3')]+[os.path.relpath(p,F)[:-5] for p in __import__('glob').glob(F+n+'.flac')])); n=L[(var+o.get('k',0))%len(L)]
        x=carga(n)
    x=x[int(o.get('ini',0)*SR):]
    if o.get('inv'): x=x[:int(o.get('d',len(x)/SR)*SR)][::-1]
    p=o.get('p',1)*(1+(rng.random()-.5)*o.get('j',.05))*TONO.get(nom_,(1,))[var%len(TONO.get(nom_,(1,)))]; N=int(min(len(x)/p,o.get('d',9)*SR))
    if 'b' in o: u=np.linspace(0,1,N); r=p*(o['b'][0]+(o['b'][1]-o['b'][0])*u); pos=np.cumsum(r); pos=pos[pos<len(x)-2]
    else: pos=np.arange(N)*p; pos=pos[pos<len(x)-2]
    y=np.interp(pos,np.arange(len(x)),x)
    if 'lo' in o or 'hi' in o: y=filtro(y,o.get('lo'),o.get('hi'))
    if 'x' in o: y=np.tanh(y*o['x'])/np.tanh(o['x'])
    a=int(o.get('a',0)*SR); r=int(min(o.get('r',.04)*SR,len(y)))
    if a: y[:a]*=np.linspace(0,1,a)**1.5
    if r: y[-r:]*=np.linspace(1,0,r)**1.6
    if var and 'lo' not in o and len(y)<SR*.8: y=filtro(y,(15000,7000,11000,5600)[(var+len(str(n)))%4])   # cada versión con su brillo
    return y*o.get('v',1)*(1+(rng.random()-.5)*(.5 if var else 0))
def sala(x,seg,mezcla,rng,lo=5200):   # cola de eco corta, como si sonara en un sitio de verdad
    n=int(seg*SR); t=np.arange(n)/SR; h=rng.standard_normal(n)*np.exp(-6.5*t/seg); h[:int(.008*SR)]=0; h=filtro(h,lo,260); h/=np.sqrt((h**2).sum()); y=np.concatenate([x,np.zeros(n)]); L=len(y)+n; w=np.fft.irfft(np.fft.rfft(y,L)*np.fft.rfft(h,L))[:len(y)]; return y+w*mezcla
def maestro(y,pico,brillo,rng,ag=.07):   # acabado común: limpia, aprieta, redondea y pone el techo
    y=filtro(y,15500,48); lo=filtro(y,150); hi=filtro(y,None,750); md=y-lo-hi; arm=filtro(np.tanh(lo/(np.abs(lo).max()+1e-9)*5),1500,210)*np.abs(lo).max()*.3; E=lambda q:float((q[:int(.5*SR)]**2).sum())+1e-9   # que se oiga igual en un móvil que en unos altavoces grandes: los graves llevan armónicos y el chasquido no se pierde
    gl=min(1,(.85*(E(md)+E(hi))/E(lo))**.5) if E(lo)>.45*E(y) else 1; gl=max(gl,.5); gh=min(3.4,max(1,(.34*(E(md)+E(lo)*gl*gl)/E(hi))**.5)); y=lo*gl+md+hi*gh+arm
    al=filtro(y,None,3600); q=.5*float((al[:int(.5*SR)]**2).sum())+1e-9; y=y+al*(min(2.6,max(1,(ag*E(y)/q)**.5))-1)   # aire: lo que de verdad se oye en el altavoz de un móvil
    e=np.abs(y); g=np.zeros_like(e); k1=1-np.exp(-1/(.0015*SR)); k2=1-np.exp(-1/(.09*SR)); v=0
    b=32; m=e[:len(e)//b*b].reshape(-1,b).max(1); s=np.zeros(len(m)); a1=1-(1-k1)**b; a2=1-(1-k2)**b
    for i,q in enumerate(m): v+=(q-v)*(a1 if q>v else a2); s[i]=v
    env=np.interp(np.arange(len(y)),np.arange(len(s))*b,s); M=y.std()*3.2+1e-6; gan=np.where(env>M,(M/np.maximum(env,1e-6))**.45,1); y=y*gan
    y+=filtro(np.tanh(filtro(y,None,2600)*3)*.3,11000,3800)*brillo; y=y/(np.abs(y).max()+1e-9); y=np.tanh(y*1.7)/np.tanh(1.7); n=min(len(y),300); y[-n:]*=np.linspace(1,0,n); return y*pico
def monta(nom,R,var):
    seg,pico,C=R[:3]; o=R[3] if len(R)>3 else {}; rng=np.random.default_rng(hash_(nom)+var*77); y=np.zeros(int(seg*SR))
    for c in C:
        z=capa(c[0],c[1] if len(c)>1 else {},rng,var,nom); i=int((c[1].get('t',0) if len(c)>1 else 0)*SR); m=min(len(z),len(y)-i)
        if m>0: y[i:i+m]+=z[:m]
    if 'eco' in o: y=sala(y,o['eco'][0],o['eco'][1],rng)
    y=maestro(y,pico,o.get('bri',.5),rng,o.get('ag',.07)); e=np.abs(y); k=np.nonzero(e>.004)[0]; return y[:k[-1]+200] if len(k) else y
def hash_(s):
    h=7
    for c in s: h=(h*131+ord(c))%2**31
    return h
from recetas import R
from mezcla_piezas import soplo,chas
# el chasquido seco de los golpes: un clic de 15 ms y su cola de aire; y el bombo, un 30 % más bajo, para que mande el material
for _n,_v in {'hit':.7,'hit_escopetera':.8,'hit_golem':.7,'hit_mago':.45,'hit_chef':.5,'hit_medico':.6,'hit_rockera':.8,'hit_reybestias':.5,'hit_umbrarca':.75,'punch':.6,'punch_golem':.5,'punch_escopetera':.5,'jab':.6,'kick':.6,'rbpalo':.6,'rbvara':.35,'umgolpe':.6,'umgarra':.4,'hurt':.45,'maza':.45,'rbzarpa':.4,'claw':.4,'kill':.3,'killg':.4,'killb':.3,'boom':.5,'shotgun':.5,'strum':.25,'knife_chef':.4}.items():
    for _k in R:
        if _k.split('@')[0]==_n:
            if _n.startswith('hit') or _n in('punch','jab','kick','rbpalo','umgolpe','punch_escopetera'): R[_k][2][:]=[(c[0],dict(c[1],v=c[1]['v']*.7)) if callable(c[0]) and c[0].__name__=='bom' else c for c in R[_k][2]]
            R[_k][2].extend([(chas(3200,.012),{'v':_v*1.1,'j':.3}),(soplo(4200,1600,.06,.9,.02),{'v':_v*.55,'j':.3})])
def hace(a):
    nom,R1,v=a; y=monta(nom,R1,v); w=(np.clip(y,-1,1)*32767).astype('<i2').tobytes(); k='80k' if len(y)/SR<.5 else '72k'
    m=subprocess.run(['ffmpeg','-v','error','-f','s16le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a',k,'-write_xing','0','-f','mp3','-'],input=w,capture_output=True).stdout
    d=os.environ.get('WAV')
    if d: subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(SR),'-ac','1','-i','-',f'{d}/{nom}{v}.wav'],input=w)
    return nom,v,m,len(y)/SR,float(np.sqrt((y**2).mean())),y
if __name__=='__main__':
    T=[]
    for n,r in R.items():
        b,_,k=n.partition('@')
        if SOLO and b not in SOLO: continue
        T+=[(b,r,i) for i in range(int(k or 1))]
    for a in sorted({c[0] for _,r,_ in T for c in r[2] if isinstance(c[0],str) and '*' not in c[0] and '|' not in c[0]}): carga(a)
    with ThreadPoolExecutor(6) as ex: S=list(ex.map(hace,T))
    sal=os.path.join(AQUI,'../../js/180-muestras.js'); D={}
    if SOLO and os.path.exists(sal): D=json.loads(re.search(r'AU_MUE = (\{.*\});',open(sal).read(),re.S).group(1))
    for b in {t[0] for t in T}: D[b]=[]
    for nom,v,m,d,rms,y in S: D[nom].append(base64.b64encode(m).decode())
    open(sal,'w').write("'use strict';\n// Sonidos montados por capas con grabaciones CC0 (arte/sonidos/mezcla.py y recetas.py; no editar a mano). Los lee 156-sonido.js\nconst AU_MUE = "+json.dumps(D,separators=(',',':'))+";\n")
    print(len(D),'sonidos',len(S),'clips',round(os.path.getsize(sal)/1e6,2),'MB',round(sum(s[3] for s in S),1),'s')
