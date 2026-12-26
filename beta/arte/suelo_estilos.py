"""Suelo de cada estilo sobre los prados de la base: hojarasca (Halloween), flores (primavera) y arena con conchas (verano). Como nieve_base.py, busca la hierba en
la propia foto. Hojas transparentes a 2 px por unidad: img/arte/ciudadela/<letra><ij>.webp (h, p, v) y suelo-<cual>.webp para el menú.
python suelo_estilos.py halloween|primavera|verano menudo.png   (menudo.png: la hoja de estilos.py a escala 2; repetir si cambia la foto de la base)"""
import os, sys, json, re, numpy as np
from PIL import Image, ImageFilter
CUAL, MEN = sys.argv[1:3]; D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img', 'arte'); W, H = 3200, 2300; A = np.random.default_rng({'halloween': 31, 'primavera': 41, 'verano': 51}[CUAL])
F = np.zeros((H, W, 4), np.uint8)
for i in range(5):
    for j in range(4): F[j*575:j*575+575, i*640:i*640+640] = np.asarray(Image.open(f'{D}/ciudadela/{i}{j}.webp').convert('RGBA').resize((640, 575), Image.LANCZOS))
f = F[..., :3].astype(np.float32)/255; r, g, b = f[..., 0], f[..., 1], f[..., 2]
des = lambda a, s: np.asarray(Image.fromarray(np.clip(a*255, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(s))).astype(np.float32)/255
def ruido(paso, sd, w=W, h=H): return np.asarray(Image.fromarray(np.random.default_rng(sd).random((h//paso+3, w//paso+3)).astype(np.float32)).resize((w, h), Image.BICUBIC))
X, Y = np.meshgrid(np.arange(W)-300, np.arange(H)-300)
hierba = ((g > r*1.12) & (g > b*1.35) & (g < .74) & (F[..., 3] > 200)).astype(np.float32)
for x0, y0, x1, y1 in ((380, 420, 1000, 830), (1230, 1320, 1650, 1660), (480, 1330, 860, 1660), (820, 1200, 900, 1300)): hierba[(X > x0) & (X < x1) & (Y > y0) & (Y < y1)] = 0
m = des(hierba, 5); m = np.clip((m-.42)/.3, 0, 1); m = des(m, 2.4); cerca = des(m, 34)
seco = ~((b > r*1.2) & (b > .3)) & (np.hypot(X-1040, Y-860) > 330) & (F[..., 3] > 200) & ~((X > 1950) & (Y > 550) & (Y < 1160)) & ~((X > 1650) & (Y > 1170))
for x, y, q in ((26, 26, 120), (2574, 26, 125), (26, 1674, 110), (2574, 1674, 130), (-60, 860, 130), (1984, 200, 75)): seco &= np.hypot(X-x, Y-y) > q   # ni torres ni pedestal
m = m*(sum(np.hypot(X-x, Y-y) < q for x, y, q in ((2130, 260, 20), (2160, 285, 16), (2330, 350, 21), (2362, 330, 16), (2310, 240, 18), (2110, 330, 15))) == 0)   # ni nenúfares ni
# ni agua, ni plaza, ni arena de pruebas, ni reino helado
HOJA = Image.open(MEN).convert('RGBA'); cel = lambda n: HOJA.crop(((n % 16)*130, n//16*130, (n % 16)*130+130, n//16*130+130))
MEM = {}
def pieza(n, k, a, som=.42):   # copia girada, con su sombra
    q = (n, round(k*40), a)
    if q not in MEM:
        z = max(6, round(130*k)); im = cel(n).resize((z, z), Image.LANCZOS).rotate(a*15, resample=Image.BICUBIC, expand=True); o = Image.new('RGBA', (im.width+10, im.height+10)); s = Image.new('RGBA', im.size, (16, 14, 36, 255)); s.putalpha(im.getchannel('A').point(lambda v: int(v*som))); t = Image.new('RGBA', o.size, (16, 14, 36, 0)); t.paste(s, (6, 7)); t = t.filter(ImageFilter.GaussianBlur(1.6)); t.alpha_composite(im, (3, 3)); MEM[q] = t
    return MEM[q]
def siembra(C, dens, tipos, k, sep=0, som=.42):   # dens: mapa de probabilidad por unidad²
    n = A.poisson(float(dens.sum())); c = np.cumsum(dens.ravel()); p = np.searchsorted(c, A.random(n)*c[-1]); ys, xs = np.unravel_index(p, dens.shape); hay = []
    for x, y in zip(xs, ys):
        if sep and any(abs(x-u) < sep and abs(y-v) < sep for u, v in hay[-400:]): continue
        if sep: hay.append((x, y))
        t = pieza(int(A.choice(tipos)), k[0]+(k[1]-k[0])*A.integers(0, 4)/3, int(A.integers(0, 24)), som); C.alpha_composite(t, (int(np.clip(x*2-t.width//2, 0, W*2-t.width)), int(np.clip(y*2-t.height//2, 0, H*2-t.height))))
    return n
def lienzo(col, al):   # color (H×W×3) y opacidad a 1 px → lienzo a 2 px
    O = np.dstack([np.clip(col, 0, 1), np.clip(al, 0, 1)*(F[..., 3]/255.)]); return Image.fromarray((O*255).astype(np.uint8), 'RGBA').resize((W*2, H*2), Image.BICUBIC)
n1, n2, n3 = ruido(170, 3)*.6+ruido(70, 4)*.4, ruido(120, 5)*.6+ruido(44, 6)*.4, ruido(26, 7)
sm = lambda a, x, y: (lambda q: q*q*(3-2*q))(np.clip((a-x)/(y-x), 0, 1))
copas = [tuple(map(float, q)) for q in re.findall(r'\[(-?\d+),(-?\d+),(\d+),"[vr]"', open(f'{D}/../../js/multiverso-datos.js').read())]
bajo = sum(np.exp(-((X-x)**2+(Y-y)**2)/(2*(q*1.5)**2)) for x, y, q in copas); cont = 0
if CUAL == 'halloween':
    lum = np.clip(f.mean(2)/.3, .5, 1.35)[..., None]; c1, c2 = np.array([.46, .27, .10]), np.array([.62, .40, .13]); C = lienzo((c1+(c2-c1)*n1[..., None])*lum, m*(.42+.3*n2))
    monton = sm(n1*.7+n3*.3+bajo*.35, .5, .78); cont += siembra(C, m*(.0011+.0125*monton), [0, 1, 2, 3, 4, 5], (.15, .24)); cont += siembra(C, seco*(1-m)*(cerca*.0016+.0022*np.clip(bajo, 0, 1)), [0, 1, 2, 4, 5], (.15, .22)); cont += siembra(C, m*.00005, [15], (.2, .3), 40); cont += siembra(C, m*.00004, [6, 7, 8, 9], (.2, .26), 60)
elif CUAL == 'primavera':
    C = lienzo(np.array([.50, .80, .28])*(.8+.35*n1[..., None]), m*(.2+.12*n2)); cont += siembra(C, m*.0016, [24], (.17, .24))
    for s, (tipos, u, k) in enumerate(((([16], .0092, (.13, .19))), ([17, 16], .0085, (.13, .2)), ([18], .0078, (.15, .22)), ([19, 25], .0088, (.12, .19)), ([20], .0084, (.14, .2)), ([23], .0078, (.2, .28)), ([30], .006, (.15, .21)))): q = ruido(150, 60+s)*.62+ruido(58, 80+s)*.38; cont += siembra(C, m*u*1.25*sm(q, .62, .84), tipos, k)
    cont += siembra(C, (m*.8+seco*.4)*.0085*np.clip(bajo, 0, 1), [21, 22], (.1, .15), 0, .3); cont += siembra(C, m*.00003, [26], (.16, .2), 60)
else:
    orilla = np.exp(-(np.hypot((X-2230)/1.7, Y-300)/200)**4); fuera = 1-sm(np.minimum(np.minimum(X-40, 2560-X), np.minimum(Y-30, 1660-Y)), -14, 14); q = n1*.55+n2*.25+n3*.2; S = sm(q+orilla*.5+fuera*.3-.03*bajo, .56, .66)*m; S2 = np.asarray(Image.fromarray(S).resize((W*2, H*2), Image.BICUBIC)); X2, Y2 = np.meshgrid(np.arange(W*2)/2, np.arange(H*2)/2)
    w2, h2 = W*2, H*2; ond = np.sin((X2*.35+Y2*.9)*.33+ruido(180, 91, w2, h2)*9+ruido(60, 92, w2, h2)*2.4)*.5+.5; R = ond*2.2*sm(ruido(300, 93, w2, h2), .3, .7)+ruido(90, 94, w2, h2)*9+ruido(20, 95, w2, h2)*1.4+ruido(2, 96, w2, h2)*.55+sm(S2, 0, .8)*7; gy, gx = np.gradient(R); luz = np.clip(.62-(gx+gy)*.62, .1, 1)[..., None].astype(np.float32)
    lum = np.clip(des(f.mean(2), 12)/.27, .58, 1.04); lum = np.asarray(Image.fromarray(lum.astype(np.float32)).resize((w2, h2), Image.BICUBIC))[..., None]; arena = (np.array([.70, .52, .32], np.float32)+(np.array([1., .90, .68], np.float32)-np.array([.70, .52, .32], np.float32))*luz)*lum; a = sm(S2, .12, .5)[..., None]
    seca = np.array([.78, .74, .30], np.float32)*(.75+.35*np.asarray(Image.fromarray(n1).resize((w2, h2), Image.BICUBIC)))[..., None]; m2 = np.asarray(Image.fromarray(m).resize((w2, h2), Image.BICUBIC))[..., None]*.3; al = a+(1-a)*m2; col = (arena*a+seca*(1-a)*m2)/np.maximum(al, .01); al = al*np.asarray(Image.fromarray(F[..., 3]).resize((w2, h2)))[..., None]/255.; C = Image.fromarray((np.clip(np.dstack([col, al]), 0, 1)*255).astype(np.uint8), 'RGBA')
    b_ = np.exp(-((S-.4)/.22)**2)*(m > .5); cont += siembra(C, b_*.007, [39, 40], (.2, .36)); cont += siembra(C, S*.00035, [38], (.12, .22)); cont += siembra(C, S*.0004, [32, 33, 34], (.13, .21), 12); cont += siembra(C, S*.00022, [35, 36, 37], (.18, .28), 34); cont += siembra(C, S*orilla*.0005, [41], (.22, .34), 20); cont += siembra(C, (m-S).clip(0, 1)*.0012*sm(n2, .5, .7), [16, 20], (.11, .16))
L = CUAL[0]; t = 0; arr = np.asarray(C).copy(); arr[..., :3][arr[..., 3] == 0] = (80, 60, 40); I = Image.fromarray(arr, 'RGBA')
for i in range(5):
    for j in range(4):
        q = I.crop((i*1280, j*1150, i*1280+1280, j*1150+1150)); p = f'{D}/ciudadela/{L}{i}{j}.webp'
        if q.getchannel('A').getextrema()[1] < 6: q = q.resize((8, 8))
        q.save(p, quality=72, method=5, alpha_quality=76); t += os.path.getsize(p)
I.resize((1600, 1150), Image.LANCZOS).save(f'{D}/suelo-{CUAL}.webp', quality=74, method=6, alpha_quality=72); print(CUAL, cont, 'piezas', t//1024, 'KB +', os.path.getsize(f'{D}/suelo-{CUAL}.webp')//1024)
