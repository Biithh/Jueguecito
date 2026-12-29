import json,subprocess,numpy as np,base64,os,re,sys
from concurrent.futures import ThreadPoolExecutor as T
from scipy.signal import butter,sosfilt
sel=json.load(open('sel2.json'));SR=44100;hp=butter(2,180,'high',fs=SR,output='sos')
MAX=dict(nuke=5.5,thunder=5,alarma=2.2,jackpot=3.5,level=3.2,meteor=2.5,saber=1.8,howl=3.5,roar=3)
RIT=dict(hit=.09,smg=.09,gem=.11,jab=.13,kill=.13,plasma=.17,dart=.17,rifle=.24,boom=.4,x_metralla=.35,shotgun=.6,nuke=1.6,thunder=1.2,roar=.9,howl=1,level=1.2,jackpot=1.2,meteor=.6,coin=.13)
def lee(p,t0=0,d=14):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-t','14','-ac','1','-ar','44100','-f','f32le','-'],capture_output=True).stdout
    b=np.frombuffer(r[:len(r)//4*4],np.float32).copy();a=max(0,int((t0-.008)*SR));return b[a:a+int((d+.03)*SR)]
def cuece(b,mx):
    if len(b)>mx*SR:b=b[:int(mx*SR)];f=int(min(.6,mx*.35)*SR);b[-f:]*=np.linspace(1,0,f)**1.6
    b[:88]*=np.linspace(0,1,88);k=min(400,len(b)//4);b[-k:]*=np.linspace(1,0,k)
    w=.75*sosfilt(hp,b)+.25*b;n=2205;L=max(np.sqrt((w[i:i+n]**2).mean()) for i in range(0,max(1,len(w)-n//2),n//2));g=min(.17/L,.95/np.abs(b).max());return b*g
def mp3(b):
    return subprocess.run(['ffmpeg','-v','error','-f','f32le','-ar','44100','-ac','1','-i','-','-c:a','libmp3lame','-q:a','4','-f','mp3','-'],input=b.astype('<f4').tobytes(),capture_output=True).stdout
def pic(b):
    N=48;p=np.array([np.abs(x).max() for x in np.array_split(b,N)]);return [int(round(v)) for v in (p/p.max())**.75*100]
os.makedirs('act',exist_ok=True);subprocess.run(['node','actual.js','act']+[s['n'] for s in sel],check=True)
def una(s):
    n=s['n'];mx=MAX.get(n,2.2);A=[];C=[]
    for i,(p,t0,d) in enumerate([('act/'+n+'.wav',0.008,9)]+[('snd-oga/'+e['p'],e['t0'],e['d']) for e in s['c']]):
        b=cuece(lee(p,t0,d),mx);
        if 'fire/' in p:f=int(.4*len(b));b[-f:]*=np.linspace(1,0,f)**2
        m=mp3(b);A.append(base64.b64encode(m).decode());C.append(dict(w=pic(b),s=round(len(b)/SR,2),p='juego' if i==0 else '/'.join(p.split('/')[2:3]+p.split('/')[-1:])))
    json.dump(A,open(f'pag/a/{n}.json','w'));return dict(g=s['g'],n=n,t=s['t'],d=s['d'],r=RIT.get(n,.2),c=C)

with T(4) as t:o=list(t.map(una,sel))
import re
S2={s['n'] for s in sel};H=[]
fx=open('/home/user/Jueguecito/beta/js/sonidos-datos.js').read();FX={m[0]:m[1] for m in re.findall(r"^  (\w+): \{ mas: \w+, c: \[\n    \[[\d.]+, '([^']+)'",fx,re.M)}
viejo=open('pag1/datos.js').read();viejo=json.loads(viejo[viejo.index('['):viejo.rindex(']')+1]);G={}
for x in viejo:
    if x['n'] in S2:continue
    A=json.load(open(f"pag1/a/{x['n']}.json"))[0]
    if x['n'] in FX:
        open('/tmp/claude-0/s/266065842510/scratchpad/fx.mp3','wb').write(base64.b64decode(FX[x['n']]));b=cuece(lee('fx.mp3'),5);A=base64.b64encode(mp3(b)).decode();x['c'][0].update(w=pic(b),s=round(len(b)/SR,2))
    H.append(dict(g=x['g'],n=x['n'],t=x['t'],d='',h=1,c=x['c'][:1]));G[x['n']]=[A]
json.dump(G,open('pag/g/fijos.json','w'));NG=[]
for x in o:
    if x['g'] not in NG:NG.append(x['g'])
for f in range(6):
    if os.path.exists(f'pag/g/{f}.json'):os.remove(f'pag/g/{f}.json')
for i,g in enumerate(NG):json.dump({x['n']+'2':json.load(open(f"pag/a/{x['n']}.json")) for x in o if x['g']==g},open(f'pag/g/{i}.json','w'));print(g,os.path.getsize(f'pag/g/{i}.json')//1000)
for x in o:
    x['n']+='2'
    for k in x['c'][1:]:k['p']='mezcla'
open('pag/datos.js','w').write('window.SONIDOS=[\n'+',\n'.join(json.dumps(x,ensure_ascii=False,separators=(',',':')) for x in o+H)+'\n];\n');print(len(o),len(H),sorted(FX))
