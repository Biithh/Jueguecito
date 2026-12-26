"""Lámina de hielo vista desde arriba (celda 0 de fx-helada.webp), calculada: hielo hondo, fracturas largas cuyo plano se hunde,
burbujas atrapadas, escarcha en pluma por el borde y canto con grosor.   python -B lamina.py lamina.png   (512 × 512, radio 140 de 160)
python -B lamina.py placa.png flor → fx-placa.webp: la Zona helada, con una flor de escarcha de seis brazos que cruza el hielo y asoma por el borde."""
import sys, math, numpy as np
from PIL import Image, ImageDraw, ImageFilter
FLOR = 'flor' in sys.argv[2:]
S = 1024; rn = np.random.default_rng(21); Y, X = (np.mgrid[0:S, 0:S]+.5)/S*320-160; D = np.hypot(X, Y); A = np.arctan2(Y, X)
ss = lambda a, b, v: (lambda t: t*t*(3-2*t))(np.clip((v-a)/(b-a), 0, 1))
def ruido(esc, sal, oct=4, sx=1, sy=1, U=None, V=None):   # ruido de valor suave, por octavas; esc = tamaño del grano en unidades
    U = X if U is None else U; V = Y if V is None else V; r = np.random.default_rng(sal+(500 if FLOR else 0)); T = r.random((64, 64)); out = 0; am = tot = 0; am = 1
    for o in range(oct):
        u, v = U/(esc*sx)*2**o+o*7.3, V/(esc*sy)*2**o+o*3.1; i, j = np.floor(u).astype(int), np.floor(v).astype(int); f, g = u-i, v-j; f = f*f*(3-2*f); g = g*g*(3-2*g); t = lambda a, b: T[a % 64, b % 64]
        out = out+am*((t(i, j)*(1-f)+t(i+1, j)*f)*(1-g)+(t(i, j+1)*(1-f)+t(i+1, j+1)*f)*g); tot += am; am *= .5
    return out/tot
hexa = lambda h: np.array([int(h[i:i+2], 16) for i in (1, 3, 5)])/255.
def rampa(v, P):
    v = np.clip(v, 0, 1); return np.stack([np.interp(v, [p for p, _ in P], [hexa(c)[k] for _, c in P]) for k in range(3)], -1)
Rb = (118 if FLOR else 134)*(1+.1*(ruido(.55, 3, 3, U=np.cos(A)+9, V=np.sin(A)+9)-.5)*2+.035*(ruido(.12, 5, 3, U=np.cos(A)+9, V=np.sin(A)+9)-.5)*2); bor = Rb-D
w1, w2 = ruido(46, 11), ruido(46, 12); h = ruido(58, 13, 5, U=X+60*(w1-.5), V=Y+60*(w2-.5)); C = rampa((h-.3)*2.3-(.18*(1-ss(10, 120, D)) if FLOR else 0), [(0, '#174f86'), (.35, '#2672b0'), (.65, '#4a9fd6'), (1, '#93d3f3')])
mez = lambda C, c, a: C*(1-a[..., None])+hexa(c)*a[..., None]
# fracturas: cuerdas largas, casi rectas, con algún quiebro; por un lado el plano se hunde en el hielo
def raja(P, w, hondo, lado, sal):
    global C; d = np.full((S, S), 1e9); L = np.zeros((S, S)); pl = np.zeros((S, S)); tot = sum(math.dist(a, b) for a, b in zip(P, P[1:])); ac = 0
    for (x0, y0), (x1, y1) in zip(P, P[1:]):
        l = math.dist((x0, y0), (x1, y1)); ux, uy = (x1-x0)/l, (y1-y0)/l; t = (X-x0)*ux+(Y-y0)*uy; n = ((X-x0)*-uy+(Y-y0)*ux)*lado; q = np.hypot(X-x0-ux*np.clip(t, 0, l), Y-y0-uy*np.clip(t, 0, l)); m = q < d; d = np.where(m, q, d); L = np.where(m, (ac+np.clip(t, 0, l))/tot, L)
        an = hondo*(.45+.9*ruido(14, sal, 2, U=t, V=t*0)); dentro = (t > -1) & (t < l+1) & (n > 0); pl = np.maximum(pl, np.where(dentro, np.clip(1-n/an, 0, 1)**.9*(.45+.8*ruido(5, sal+1, 2, sx=1, sy=9, U=t+n*.5, V=n)), 0)); ac += l
    fin = np.clip(np.minimum(L, 1-L)*9, 0, 1)**.6; C = mez(C, '#bfe9ff', np.clip(pl*fin*.8, 0, 1)); C = mez(C, '#0f3f70', .55*fin*(1-ss(w*.8, w*3.2, np.hypot(d, 0)))*(pl < .02)); C = mez(C, '#ffffff', fin*(1-ss(w*.35, w*1.15, d)))
def cuerda(a, b, k, sal):   # de un borde a otro, con k quiebros suaves
    r = np.random.default_rng(sal); p, q = np.array([math.cos(a), math.sin(a)])*131, np.array([math.cos(b), math.sin(b)])*131; n = np.array([-(q-p)[1], (q-p)[0]])/np.linalg.norm(q-p); return [tuple(p+(q-p)*(i/(k+1))+n*(0 if i in (0, k+1) else r.uniform(-9, 9))) for i in range(k+2)]
G = [cuerda(.35, 3.3, 5, 1), cuerda(1.45, 4.35, 4, 2), cuerda(2.45, 5.75, 5, 3), cuerda(.95, 5.2, 3, 4), cuerda(2.0, 3.95, 3, 6)]
if FLOR: G = []
for i, P in enumerate(G): raja(P, 1.15-.12*i, 34-3*i, 1 if i % 2 else -1, 40+i*3)
for i in range(0 if FLOR else 13):   # astillas que salen de las grandes
    P = G[i % 5]; j = int(rn.integers(1, len(P)-1)); x, y = P[j]; a = math.atan2(P[j+1][1]-y, P[j+1][0]-x)+(1 if i % 2 else -1)*rn.uniform(.5, 1.2); Q = [(x, y)]
    for _ in range(int(rn.integers(2, 4))): a += rn.uniform(-.25, .25); l = rn.uniform(12, 26); x += math.cos(a)*l; y += math.sin(a)*l; Q.append((x, y))
    raja(Q, .6, 9, 1 if i % 3 else -1, 90+i*2)
for c in range(9):   # columnas de burbujas aplastadas
    a, d = rn.uniform(0, math.tau), rn.uniform(20, 105); cx, cy = math.cos(a)*d, math.sin(a)*d
    for k in range(int(rn.integers(3, 8))): bx, by, r = cx+rn.normal(0, 6), cy+rn.normal(0, 6), rn.uniform(.9, 3.1); q = np.hypot((X-bx)*1.0, (Y-by)*1.25)/r; C = mez(C, '#e9f8ff', .7*(1-ss(.8, 1.1, q))*(.7+.3*ss(.2, .95, q)))
# escarcha: plumas que entran desde el borde, y nieve en polvo
pl = ruido(.05, 61, 3, U=np.cos(A)+9+D*.0009, V=np.sin(A)+9)*.65+ruido(9, 62, 3)*.35; ent = 10+46*np.clip(pl-.3, 0, 1)*1.6; fr = np.clip(1-bor/ent, 0, 1); C = mez(C, '#eef9ff', np.clip(fr**1.1*1.05, 0, 1)); po = ss(.56, .74, ruido(20, 71, 5))*(.45+.55*ruido(1.6, 72, 2)); C = mez(C, '#e2f4fd', po*.55)
bri = np.exp(-((X*.72+Y*.7+46)/17)**2)*(.4+.6*ruido(30, 81, 3))+.6*np.exp(-((X*.72+Y*.7+16)/5)**2)*ss(.4, .6, ruido(30, 82, 3)); C = np.clip(C+bri[..., None]*.2*ss(0, 30, bor)[..., None], 0, 1)
luz = (np.cos(A)*-.6+np.sin(A)*-.8); canto = np.exp(-((bor-2.6)/1.7)**2); C = np.clip(C+(canto*np.clip(luz, 0, 1)*.5)[..., None], 0, 1); C = mez(C, '#2f78ad', np.clip(canto*np.clip(-luz, 0, 1)*.8, 0, 1))
al = ss(-.4, 1.0, bor)
if FLOR:   # helecho de hielo: brazos a sesenta grados, con ramas y ramitas que menguan hacia la punta
    M = Image.new('L', (2048, 2048)); dr = ImageDraw.Draw(M); K = 2048/320; q = np.random.default_rng(9)
    def tira(x, y, a, L, w, niv):
        n = max(3, int(L/4)); P = [(x, y)]
        for k in range(n): a += q.uniform(-.018, .018); x += math.cos(a)*L/n; y += math.sin(a)*L/n; P.append((x, y))
        for k in range(n): g = w*(1-.66*k/n)*K; (x0, y0), (x1, y1) = P[k], P[k+1]; dr.line([((x0+160)*K, (y0+160)*K), ((x1+160)*K, (y1+160)*K)], 255, max(1, round(g))); e = g/2; dr.ellipse([(x1+160)*K-e, (y1+160)*K-e, (x1+160)*K+e, (y1+160)*K+e], 255)
        if niv < 2:
            paso = (15.5, 8.6)[niv]; u = paso*(1.6 if niv == 0 else 1)
            while u < L-3:
                t = u/L; X_, Y_ = P[min(n, int(t*n))]; l = L*(min(.62*t, .52*(1.08-t)) if niv == 0 else .3*(1-t)+.07)
                for s_ in (-1, 1): tira(X_, Y_, a+s_*(math.pi/3+q.uniform(-.06, .06)), l*q.uniform(.85, 1.08), w*.6, niv+1)
                u += paso*q.uniform(.85, 1.2)
    for k in range(6): tira(0, 0, .22+k*math.tau/6, q.uniform(134, 148), 5.4, 0)
    for k in range(6): tira(0, 0, .22+(k+.5)*math.tau/6, q.uniform(40, 50), 3.4, 1)
    lee = lambda m, d=(0, 0): np.roll(np.asarray(m.resize((S, S), 1), float)/255, d, (0, 1)); f = lee(M); hal = lee(M.filter(ImageFilter.GaussianBlur(20))); som = lee(M.filter(ImageFilter.GaussianBlur(5)), (7, 5))
    C = mez(C, '#bfe8fb', np.clip(hal*.8, 0, .55)); C = mez(C, '#0f4478', np.clip(som*.62, 0, 1)*(1-f)); C = mez(C, '#ffffff', f*.98); gb = np.asarray(M.filter(ImageFilter.GaussianBlur(9)).resize((S, S), 1), float)/255; rel = np.clip((np.roll(gb, (3, 3), (0, 1))-np.roll(gb, (-3, -3), (0, 1)))*1.5, -1, 1); C = mez(C, '#6fb4de', f*np.clip(-rel, 0, .8)); fuera = 1-al; al = np.maximum(al, np.maximum(f, .5*som*fuera)); C = np.where((fuera*(1-f) > .5)[..., None], hexa('#17405f'), C)
im = np.dstack([C*al[..., None], al]); im = im.reshape(512, 2, 512, 2, 4).mean((1, 3)); im[..., :3] /= np.maximum(im[..., 3:], 1e-4); Image.fromarray((np.clip(im, 0, 1)*255+.5).astype('uint8'), 'RGBA').save(sys.argv[1])
