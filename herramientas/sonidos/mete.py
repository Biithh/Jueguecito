# clips elegidos → beta/js/sonidos-datos.js, igualados al volumen del sonido calculado al que acompañan
import json,sys,numpy as np,base64,re
sys.argv=['x'];src=open('cuece.py').read();exec(src[:src.index("os.makedirs('act'")])
E={}
for l in open('elegidos.txt'):
    n,v=l.strip().split(':',1);v=v.strip()
    if v=='ninguno':continue
    E[n]=('ahora' in v,[ 'ABCDEFGHI'.index(x) for x in re.findall(r'\b([A-I]) \(',v)])
P=json.load(open('sel.json'));O={};N=0
def L(b):
    w=.75*sosfilt(hp,b)+.25*b;n=2205;w=np.pad(w,(0,max(0,n-len(w))));return max(np.sqrt((w[i:i+n]**2).mean()) for i in range(0,max(1,len(w)-n+1),n//2))
for s in P:
    n=s['n']
    if n not in E or not E[n][1]:continue
    ref=L(lee('act/'+n+'.wav'));C=[]
    for i in E[n][1]:
        e=s['c'][i];b=cuece(lee('snd-oga/'+e['p'],e['t0'],e['d']),MAX.get(n,2.2))
        if 'fire/' in e['p']:f=int(.4*len(b));b[-f:]*=np.linspace(1,0,f)**2
        b/=np.abs(b).max()/.9;C.append([round(ref/L(b),3),base64.b64encode(mp3(b)).decode()]);print(n,i,round(ref/L(b),3),round(len(b)/SR,2),e['p'])
    O[n]=dict(mas=E[n][0],c=C)
t='// Sonidos grabados que eligió el usuario (dominio público, CC0; de dónde sale cada uno, en sonidos/LEEME.txt). Van aquí dentro y no como mp3 sueltos\n// porque el programa abre el juego con file:// y ahí no se pueden leer archivos. mas: true = se alternan con el calculado de 156-sonido.js. c: [volumen, mp3].\nconst SONIDOS_FX = {\n'+',\n'.join(f"  {k}: {{ mas: {str(v['mas']).lower()}, c: [\n    {',\n    '.join('['+str(g)+", '"+m+"']" for g,m in v['c'])}] }}" for k,v in O.items())+'\n};\n'
open('/home/user/Jueguecito/beta/js/sonidos-datos.js','w').write(t);print(len(t)//1000,'KB')
