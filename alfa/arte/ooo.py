"""Mapa de los cinco reinos (3200×3200): glaciar, villa de golosinas, pradera con la casa del árbol, cementerio con la gruta del músico y tierras de lava. Decorado y habitantes son diseños propios.
python ooo.py salida.png [escala] [muestras] [x0,y0,x1,y1]   ·   python ooo.py salida.png piezas   ·   python ooo.py salida.png fuerte"""
from kit import *
import mapa
from mapa import camino, solcaja, solmasa, tienda, fogata, puesto, solcaja, dispersa
W = 3200
CX, CY = 1600, 962   # castillo de chicle
FORT = (775, 1700); FIRE = (1600, 2905); CAVE = (2150, 2050, 900, 490, 2220, 2360)
def P2(): return NR.uniform
def zb(X, b, n, a=34, s=.006): return b + fnoise(X, np.full_like(np.asarray(X, float), b), s, n, 3)*a
def sm(t): t = np.clip(t, 0, 1); return t*t*(3-2*t)
def goteo(X, n): return 13*np.maximum(0, np.sin(np.asarray(X)*.052+3*fnoise(X, np.zeros_like(np.asarray(X, float)), .004, n, 2)))**.7   # el glaseado y la nieve caen en goterones
def B1(X): return zb(X, 594, 11, 22)+goteo(X, 1)*1.6
def B2(X): return zb(X, 1335, 12)+goteo(X, 2)*2.2
def B3(X): return zb(X, 2045, 13, 55)
def B4(X): return zb(X, 2560, 14, 55)
def base_h(X, Y):
    X, Y = np.asarray(X, float), np.asarray(Y, float); lab = lambda b, w: sm((b-Y)/w)
    h = 10*lab(B1(X), 13)+11*lab(B2(X), 15)*1.0; h += fnoise(X, Y, .012, 5, 3)*2.2*(Y > 1330)
    ice = lab(B1(X), 60); h += ice*(4*fnoise(X*.6, Y*1.8, .012, 21, 4)+3)
    fuego = sm((Y-B4(X))/40); h -= fuego*3; return h
mapa.mundo(3200, base_h)
def gz(x, y): return float(base_h(np.array([x]), np.array([y]))[0])
def P(x, y): return x, y, gz(x, y)
SPR = ['#ff4d74', '#ffd23f', '#39c5e8', '#a767f0', '#6bdc6e', '#ffffff', '#ff8f3a']
ROAD = LineString([(1600, 1352), (1610, 1390), (1650, 1440), (1640, 1540), (1560, 1650), (1420, 1760), (1290, 1880), (1225, 2010), (1235, 2150), (1320, 2290), (1450, 2400), (1555, 2500), (1600, 2600), (1600, 2660)]).simplify(1)
def suave(L, n=140):   # curva suave por los puntos (Catmull-Rom)
    p = np.array(L.coords); p = np.vstack([2*p[0]-p[1], p, 2*p[-1]-p[-2]]); o = []
    for i in range(1, len(p)-2):
        for t in np.linspace(0, 1, 14, endpoint=False): o.append(.5*((2*p[i])+(-p[i-1]+p[i+1])*t+(2*p[i-1]-5*p[i]+4*p[i+1]-p[i+2])*t*t+(-p[i-1]+3*p[i]-3*p[i+1]+p[i+2])*t**3))
    return LineString(o+[p[-2]])
ROAD = suave(ROAD); ROADN = LineString([(1600, 640), (1600, 548)]); ROADW = suave(LineString([(1560, 1650), (1380, 1645), (1210, 1705), (1060, 1812), (960, 1890), (850, 1932), (775, 1926)])); ROADE = suave(LineString([(1640, 1540), (1800, 1590), (1980, 1720), (2060, 1900), (2050, 2080), (2045, 2220), (2110, 2288), (2250, 2290)]))
# ---------------------------------------------------------------- dulces
def virutas(x, y, z, s=1, n=1, R=0):
    for _ in range(n):
        a = RNG.uniform(0, TAU); d = math.sqrt(RNG.random())*R; b = RNG.uniform(0, TAU); L = 4.4*s; px, py = x+math.cos(a)*d, y+math.sin(a)*d; zz = z(px, py) if callable(z) else z
        B(gloss(), True, 'vir').add(tube([(px-math.cos(b)*L, py-math.sin(b)*L, zz+1.2), (px+math.cos(b)*L, py+math.sin(b)*L, zz+1.2)], 1.7*s, 6), pick(SPR, .04))
def cereza(x, y, z, r=9): B(gloss(), True).add(tr(ball(r, 18), x, y, z+r*.7), '#c8102e'); B(leaf(), True).add(tube([(x, y, z+r*1.5), (x+r*.7, y-r*.4, z+r*2.1), (x+r*1.7, y-r*.7, z+r*2.3)], 1.1, 5), '#5b7a2a')
def gominola(x, y, z, r, c): B(gloss(), True).add(tr(lathe([(r, 0), (r*1.03, r*.2), (r*.9, r*.62), (r*.55, r*.95), (r*.1, r*1.08)], 22), x, y, z), jit(c, .05))
def baston(x, y, z, s=1, flip=1, c='#e01f3d'):
    f = flip; striped([(x, y, z), (x, y-14*s, z+30*s), (x+2*f*s, y-25*s, z+44*s), (x+9*f*s, y-32*s, z+50*s), (x+18*f*s, y-30*s, z+50*s), (x+22*f*s, y-21*s, z+46*s)], 4.6*s, c, '#fff6f2', turns=.12)
def piruleta(x, y, z, r, c1, c2, an=.62):   # disco en espiral inclinado hacia la cámara
    n, m = 60, 16; V, F, C = [], [], []
    for j in range(m):
        q = j/(m-1); R = r*math.sin(q*math.pi/2+1e-3); h = r*.2*math.cos(q*math.pi/2)
        for i in range(n): a = i*TAU/n; V.append((math.cos(a)*R, math.sin(a)*R, h)); C.append(lin(c1) if ((a/TAU+R/r*1.35)*2 % 1) < .5 else lin(c2))
    for j in range(m-1): F += [[(j+1)*n+i, (j+1)*n+(i+1) % n, j*n+(i+1) % n, j*n+i] for i in range(n)]
    H = r*1.1; cy = y-r*.9; g = tr((np.array(V), [f for f in F]), x, cy, z+H, tilt=('X', an)); B(gloss(), True).add(g, np.array(C)); B(gloss(), True).add(tr(torus(r, r*.1, 40, 8), x, cy, z+H, tilt=('X', an)), c2); B(gloss(), True).add(tube([(x, y+r*.55, z), (x, cy+r*.75, z+H*.72)], 3, 8), '#fff6ee')
def oso(x, y, z, r, c, a=0):   # osito de gominola tumbado boca arriba
    g = [(0, 0, 0, 1, 1.15, .8), (0, -1.45, .1, .78, .72, .72), (-.6, -2.02, .15, .3, .3, .35), (.6, -2.02, .15, .3, .3, .35), (-.95, -.45, .3, .36, .5, .4), (.95, -.45, .3, .36, .5, .4), (-.62, 1.15, .2, .44, .6, .5), (.62, 1.15, .2, .44, .6, .5), (0, -1.3, .75, .32, .24, .22)]
    c = jit(c, .05)
    for X, Y, Z, a1, a2, a3 in g: b = ball(r, 16); V = b[0]*np.array([a1, a2, a3])+np.array([X, Y, Z+.5])*r; B(gloss(), True, 'oso').add(tr((V, b[1]), x, y, z, rot=a), c)
def donut(x, y, z, R, ic='#ff7fb5'):
    B(cloth(), True).add(tr(torus(R, R*.5, 48, 16, .8), x, y, z+R*.36), '#d99a55'); n, k = 56, 10; V, F = [], []
    for j in range(k):
        for i in range(n): a = i*TAU/n; w = .82+.16*math.sin(a*7)+.08*math.sin(a*11+1); b = math.pi/2+(j/(k-1)-.5)*2*w*1.25; V.append(((R+R*.535*math.cos(b))*math.cos(a), (R+R*.535*math.cos(b))*math.sin(a), R*.44*math.sin(b)))
    for j in range(k-1): F += [[j*n+i, (j+1)*n+i, (j+1)*n+(i+1) % n, j*n+(i+1) % n][::-1] for i in range(n)]
    B(gloss(), True).add(tr((np.array(V), F), x, y, z+R*.38), ic)
    for i in range(int(R*1.3)): a = RNG.uniform(0, TAU); d = R*RNG.uniform(.72, 1.28); virutas(x+math.cos(a)*d, y+math.sin(a)*d, z+R*.38+R*.43*math.sqrt(max(0, 1-((d-R)/(R*.54))**2)), s=max(.7, R/44))
def helado(x, y, z, r, c, salsa=None):   # bola de helado con faldón y sirope
    n = 60; prof = [(1.16, 0), (1.2, .1), (1.08, .2), (1.0, .28)]+[(math.cos(a), .28+.86*math.sin(a)) for a in np.linspace(.12, 1.5, 12)]; V, F = [], []; ph = RNG.uniform(0, 9)
    for j, (R, h) in enumerate(prof):
        for i in range(n): a = i*TAU/n; q = 1+(.05*math.sin(a*9+ph)+.04*math.sin(a*5+ph*2) if j < 3 else .012*math.sin(a*13+j*2)); V.append((math.cos(a)*R*q*r, math.sin(a)*R*q*r, h*r))
    for j in range(len(prof)-1): F += [[j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i] for i in range(n)]
    F.append([(len(prof)-1)*n+i for i in range(n)]); B(mat('helado', .5, noise=.12, nscale=9, bump=.5, bscale=20, ao=.4), True).add(tr((np.array(V), F), x, y, z), c)
    if salsa:
        V, F = [], []; k = 12
        for j in range(k):
            for i in range(n): a = i*TAU/n; lim = .78+.16*math.sin(a*5+ph)+.13*math.sin(a*8+ph*3); b = (j/(k-1))*lim; V.append((math.cos(a)*math.sin(b)*r*1.04, math.sin(a)*math.sin(b)*r*1.04, .28*r+.87*r*math.cos(b)+1.5-(3 if j == k-1 else 0)))
        for j in range(k-1): F += [[(j+1)*n+i, (j+1)*n+(i+1) % n, j*n+(i+1) % n, j*n+i] for i in range(n)]
        B(gloss(), True).add(tr((np.array(V), F), x, y, z), salsa); virutas(x, y, lambda X, Y: z+.28*r+.9*math.sqrt(max(1, r*r-(X-x)**2-(Y-y)**2)), 1.1, int(r*.5), r*.6)
def glaseado(x, y, r, z, h, c, lob=0, sd=0):   # capa de glaseado con goterones en el borde
    n = 120; R = [r+4.5+3.4*math.sin(i*TAU/n*11+sd)+2.6*math.sin(i*TAU/n*17+sd*2)+(lob*abs(math.sin(i*TAU/n*4)) if lob else 0) for i in range(n)]; B(gloss(), True).add(prism([(x+math.cos(i*TAU/n)*R[i], y+math.sin(i*TAU/n)*R[i]) for i in range(n)], z-9, z+h, 5), c)
def conorayas(x, y, r, z, h, c1, c2, vueltas=1.1, k=5):   # tejado de cono con rayas en espiral
    n, m = 60, 22; V, F, C = [], [], []
    for j in range(m):
        t = j/(m-1); R = r*(1-t)**.92+.6
        for i in range(n): a = i*TAU/n; q = ((a/TAU+t*vueltas/k*2)*k) % 1; rr = R*(1+.05*math.sin(q*TAU)); V.append((math.cos(a)*rr, math.sin(a)*rr, h*t)); C.append(lin(c1) if q < .5 else lin(c2))
    for j in range(m-1): F += [[j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i] for i in range(n)]
    B(gloss(), True).add(tr((np.array(V), F), x, y, z), np.array(C)); B(gloss(), True).add(tr(torus(r*.98, 3.6, 40, 8), x, y, z+2), '#fff4ee')
def torre_dulce(x, y, r, z, h, c1, c2, rh, col='#fbe3c0', bola='#ffd23f'):
    B(cloth(), True).add(tr(lathe([(r*1.08, 0), (r, 8), (r*.96, h)], 32), x, y, z), col); conorayas(x, y, r*1.28, z+h, rh, c1, c2); B(gloss(), True).add(tr(ball(r*.23, 14), x, y, z+h+rh+r*.1), bola)
def barquillo(x, y, r, z, h):   # cucurucho del revés: rejilla en relieve
    n, m = 96, 40; V, F, C = [], [], []
    for j in range(m):
        t = j/(m-1); R = r*(1-t)+.5
        for i in range(n): a = i/n; q = abs(((a*14+t*5) % 1)-.5), abs(((a*14-t*5) % 1)-.5); g = min(q) < .12; V.append((math.cos(a*TAU)*(R+(1.8 if g else 0)*(1-t*.7)), math.sin(a*TAU)*(R+(1.8 if g else 0)*(1-t*.7)), h*t)); C.append(lin('#e8ab58') if g else lin('#b97732'))
    for j in range(m-1): F += [[j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i] for i in range(n)]
    B(cloth(), True).add(tr((np.array(V), F), x, y, z), np.array(C))
def corona(x, y, R, n, z, r, cs, dol=True, a0=0):
    for i in range(n):
        a = a0+i*TAU/n; px, py = x+math.cos(a)*R, y+math.sin(a)*R
        if i % 2 == 0 and dol: B(gloss(), True).add(tr(swirl(r, r*1.5, 6), px, py, z, rot=a), '#fff3f6'); cereza(px, py, z+r*1.1, r*.42) if i % 4 == 0 else None
        else: gominola(px, py, z, r*.72, cs[(i//2) % len(cs)])
def torreta(x, y, z, sx):   # torre de barquillo de la entrada, con antorcha de regaliz y banderín
    for k in range(4): B(gloss()).add(tr(lathe([(38-k*3, 0), (38-k*3, 20), (35-k*3, 22)], 8), x, y, z+k*22, rot=math.pi/8), ['#d99a56', '#eab877'][k % 2]); [nata(x+math.cos(a)*(38-k*3), y+math.sin(a)*(38-k*3), z+k*22+22, 5) for a in np.linspace(0, TAU, 17)[:-1]]
    torre_dulce(x, y, 24, z+88, 20, '#39c5e8', '#fff3f0', 58, '#fbe3c0', '#ffd23f')
    for a in np.linspace(0, TAU, 9)[:-1]: gominola(x+math.cos(a)*31, y+math.sin(a)*31, z+88, 6.5, SPR[int(a*2) % 5])
    striped([(x+sx*40, y+16, z), (x+sx*40, y+16, z+54)], 4.6, '#e01f3d', '#fff6f2', .12); B(glow(5), True).add(tr(ball(8, 14), x+sx*40, y+16, z+60), '#ffe3a0'); luz(x+sx*40, y+16, 110, '255,220,150', .3); sol(x, y, 42); sol(x+sx*40, y+16, 9)
PALG = [('#7a3f22', '#6b361c', '#8a4a2a', '#5e2f18'), ('#ff8fbd', '#ff7bb0', '#ffa6ca', '#f56ba4'), ('#7fd6d0', '#6cc9c4', '#95e2da', '#5dbab6'), ('#ffd166', '#ffc648', '#ffdc85', '#f5b93a'), ('#b48be8', '#a679dd', '#c6a3f0', '#9869d2')]
def nata(x, y, z, r=5): B(gloss(), True).add(tr(ball(r, 12), x, y, z), '#fff7f3')
def puerta(y, h=36, c='#e2264b'):   # puerta de caramelo con arco de bastón, dos ventanas encendidas y felpudo; mira a +y
    B(gloss()).add(tr(cbox(22, 5, h, 2), 0, y), c); B(gloss(), True).add(tr(ball(2.4, 8), 6, y+3, h*.5), '#ffd23f'); striped([(-14, y+2, 0), (-14, y+3, h*.8), (-8, y+5, h+6), (0, y+6, h+10), (8, y+5, h+6), (14, y+3, h*.8), (14, y+2, 0)], 3.4, '#e01f3d', '#fff6f2', .1)
    [B(cloth()).add(tr(cbox(34-i*3, 11, 7-i*2, 2), 0, y+10+i*10), pick(['#d99455', '#c98144'])) for i in range(2)]
def alero(w, d, z, h, over=9):   # cordón de nata: cumbrera con gominolas y goterones en los aleros
    n = int((w+2*over)/13)
    for i in range(n+1): q = -w/2-over+i*(w+2*over)/n; nata(q, 0, z+h, 6) if i % 2 else gominola(q, 0, z+h-1, 7, SPR[(i//2) % 5]); [nata(q, s*(d/2+over), z+1, 5.2+1.6*(i % 3 == 0)) for s in (-1, 1)]
    for s in (-1, 1): [nata(s*(w/2+over), t*(d/2+over), z+h*(1-abs(t)), 4.6) for t in np.linspace(-.85, .85, 9)]
def casita(tipo, c=0):   # cinco casas de galleta de jengibre distintas; todas miran a +y
    P_ = PALG[c]; W = '#c98144'; win = lambda x, y, z, w=13: (B(glow(3)).add(tr(cbox(w, 3, 13, 1), x, y, z), '#ffd98a'), B(gloss()).add(tr(cbox(w+6, 3.4, 3, 1), x, y+.4, z-4), '#fff7f3'))
    if tipo == 0:   # cabaña con porche de bastones
        gable(-62, -40, 62, 34, 42, 40, cols=P_, over=9, tile=12, ridge='#fff1ea', walls=W); alero(124, 74, 42, 40) if False else grupo(lambda: alero(124, 74, 42, 40), 0, -3); puerta(36); [win(q, 35, 18) for q in (-38, 38)]
        B(cloth()).add(tr(cbox(62, 26, 5, 2), 0, 52, 46), P_[0]); [striped([(q, 62, 0), (q, 62, 46)], 3.6, '#2fb56b', '#fff6f2', .12) for q in (-27, 27)]; [nata(q, 65, 50, 4.6) for q in range(-28, 29, 8)]; striped([(38, -20, 50), (38, -20, 98)], 7, '#e01f3d', '#fff6f2', .14)
    elif tipo == 1:   # casa redonda con techo de magdalena
        B(cloth(), True).add(tr(lathe([(52, 0), (50, 6), (49, 44)], 40), 0, 0), W); glaseado(0, 0, 50, 46, 4, '#fff7f3', sd=2); B(gloss(), True).add(tr(swirl(60, 62, 8, 1.2, amp=.1), 0, 0, 46), P_[1]); virutas(0, 0, lambda X, Y: 46+62*(1-(math.hypot(X, Y)/60)**1.33), 1.3, 34, 48); cereza(0, 0, 106, 12); puerta(50); [win(q*36, 38, 18) for q in (-1, 1)]
    elif tipo == 2:   # en L, con jardincito de gominolas
        gable(-66, -46, 40, 16, 40, 36, cols=P_, over=8, tile=12, ridge='#fff1ea', walls=W); grupo(lambda: alero(106, 62, 40, 36, 8), -13, -15); gable(-66, -20, -10, 52, 36, 30, cols=PALG[(c+1) % 5], over=8, tile=12, ridge='#fff1ea', walls=W); grupo(lambda: alero(72, 56, 36, 30, 8), -38, 16, 0, math.pi/2)
        grupo(lambda: puerta(17), 16, 0); win(-38, 53, 16, 16); [gominola(4+i*13, 58, 0, 7, SPR[i % 5]) for i in range(5)]; [gominola(60, 14+i*12, 0, 7, SPR[(i+2) % 5]) for i in range(4)]; striped([(22, -34, 46), (22, -34, 88)], 6.5, '#e01f3d', '#fff6f2', .14)
    elif tipo == 3:   # torre con cucurucho de rayas y cobertizo
        gable(-20, -30, 66, 30, 36, 32, cols=P_, over=8, tile=12, ridge='#fff1ea', walls=W); grupo(lambda: alero(86, 60, 36, 32, 8), 23, 0); torre_dulce(-32, 0, 34, 0, 74, '#ff5f97' if c != 1 else '#39c5e8', '#fff3f0', 72, W, '#ffd23f'); grupo(lambda: puerta(31), 28, 0); win(-32, 34, 40); win(54, 31, 16)
    else:   # la rosquillería: un donut gigante por tejado
        B(cloth(), True).add(tr(lathe([(50, 0), (48, 6), (47, 40)], 40), 0, 0), W); glaseado(0, 0, 48, 42, 3, '#fff7f3', sd=5); donut(0, 0, 40, 44, P_[1]); B(glow(2.2), True).add(tr(ball(15, 16, 0) if False else ball(15, 16), 0, 0, 38), '#ffe3a0'); puerta(48); [win(q*35, 36, 16) for q in (-1, 1)]
SOLC = {0: (134, 84), 1: (104, 104), 2: (126, 104), 3: (134, 72), 4: (108, 108)}
def pon(tipo, x, y, th, c):   # coloca una casa mirando hacia el ángulo th
    grupo(lambda: casita(tipo, c), x, y, gz(x, y), th-math.pi/2); solcaja(x, y, *SOLC[tipo], th-math.pi/2, -2)
def magdalena(x, y, r, papel='#ff6fa3', nata='#fff0f5', top='cereza'):
    z = gz(x, y); n = 72; V, F, C = [], [], []
    for j, (R, h) in enumerate([(.72, 0), (.98, .72), (1.02, .76)]):
        for i in range(n): a = i*TAU/n; q = 1+(.05 if i % 4 < 2 else -.02); V.append((math.cos(a)*R*q*r, math.sin(a)*R*q*r, h*r)); C.append(lin(papel) if i % 8 < 4 else lin('#ffffff'))
    for j in range(2): F += [[j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i] for i in range(n)]
    B(cloth()).add(tr((np.array(V), F), x, y, z), np.array(C)); B(gloss(), True).add(tr(swirl(r*1.06, r*1.25, 8, 1.3, amp=.1), x, y, z+r*.72), nata); virutas(x, y, lambda X, Y: z+r*.72+r*1.25*(1-(math.hypot(X-x, Y-y)/(r*1.06))**1.33), 1.1, int(r*.7), r*.9)
    cereza(x, y, z+r*1.85, r*.24) if top == 'cereza' else gominola(x, y, z+r*1.85, r*.22, '#ffd23f'); sol(x, y, r*.98)
def corazon(x, y, k): return Polygon([(x+k*16*math.sin(t)**3, y-k*(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))) for t in np.linspace(0, TAU, 120, endpoint=False)]).buffer(-6).buffer(12).buffer(-6)
def castillo(x, y):   # el castillo de golosinas: una tarta de tres pisos con torres de cucurucho
    z = gz(x, y); C1 = '#ffe9c9'
    for (r, z0, h, ic) in [(168, 0, 58, '#ff86b8'), (118, 58, 56, '#fff1f5'), (72, 114, 52, '#ff9cc6')]:
        g = lathe([(r+3, 0), (r+3, 6), (r-1, 9), (r-1, h*.45), (r+1.5, h*.47), (r+1.5, h*.55), (r-1, h*.57), (r-1, h)], 96); B(cloth(), True).add(tr(g, x, y, z+z0), C1); glaseado(x, y, r, z+z0+h, 6, ic, sd=r)
    corona(x, y, 156, 40, z+63, 9.5, ['#ffd23f', '#39c5e8', '#6bdc6e', '#a767f0']); corona(x, y, 108, 28, z+119, 8.5, ['#ff4d74', '#ffd23f', '#39c5e8'], a0=.1); corona(x, y, 64, 16, z+171, 7, ['#39c5e8', '#ffd23f'])
    for r0, r1, zz, n in [(128, 146, z+64.5, 90), (80, 98, z+120.5, 60)]:
        for _ in range(n): a = RNG.uniform(0, TAU); d = RNG.uniform(r0, r1); virutas(x+math.cos(a)*d, y+math.sin(a)*d, zz, 1.05)
    CO = [('#ff5f97', '#fff3f0'), ('#4cc7e6', '#fff3f0'), ('#ffc73a', '#fff3f0'), ('#9d6cf0', '#fff3f0')]
    for i in range(8):   # ocho torres abajo, cuatro en medio y la aguja de barquillo
        a = math.pi/2+math.pi/8+i*TAU/8; big = i in (0, 7); torre_dulce(x+math.cos(a)*172, y+math.sin(a)*172, 27 if big else 24, z, 92 if big else 80, *CO[(min(i, 7-i)) % 4], 66)
    for i in range(4): a = math.pi/4+i*math.pi/2; torre_dulce(x+math.cos(a)*102, y+math.sin(a)*102, 18, z+58, 86, *CO[(i+1) % 2], 52)
    B(cloth(), True).add(tr(lathe([(40, 0), (38, 46)], 48), x, y, z+166), C1); B(gloss(), True).add(tr(torus(45, 10, 48, 12), x, y, z+214), '#fff3f6'); barquillo(x, y, 46, z+214, 78); cereza(x, y, z+288, 13)
    # puerta: arco de caramelo, escalinata de chocolate y alfombra de regaliz
    for i in range(6): q = rrect(x-46-i*4, y+166+i*9, x+46+i*4, y+180+i*9, 4); B(gloss()).add(prism(q, z, z+34-i*5.4, 2), jit('#7a4326' if i % 2 else '#8f5230', .03)); B(cloth()).add(prism(sbox(x-17, y+166+i*9, x+17, y+180.5+i*9), z, z+35.4-i*5.4, 1), '#e2264b')
    striped([(x-40, y+158, z+20), (x-40, y+160, z+66), (x-28, y+162, z+88), (x, y+164, z+98), (x+28, y+162, z+88), (x+40, y+160, z+66), (x+40, y+158, z+20)], 8, '#e01f3d', '#fff6f2', .1); B(gloss(), True).add(tr(ball(12, 20), x, y+166, z+106), '#ffd23f')
    for sx in (-1, 1): banderin(x+sx*70, y+176, z+60, sx)
    solpath([(x+math.cos(a)*160, y+math.sin(a)*160) for a in np.linspace(0, TAU, 40)], 30, 34); sol(x, y, 150)
def banderin(x, y, z, sx): B(gold(), True).add(tube([(x, y, z), (x, y+20, z+30)], 2, 6), '#ffd166'); B(cloth()).add(([(x, y+20, z+30), (x+sx*34, y+26, z+28), (x+sx*25, y+34, z+26), (x+sx*32, y+43, z+24), (x, y+36, z+22)], [[0, 1, 2, 3, 4] if sx < 0 else [4, 3, 2, 1, 0]]), '#ff4d86')
def dulce():
    foso = circle(CX, CY, 262, 120).difference(circle(CX, CY, 214, 120)); zc = gz(CX, CY); puente = sbox(CX-40, CY+200, CX+40, CY+280); ch = water('choco', '#43200f', '#8b4e28', '#a5683c', scale=1.0, wave=.25, rough=.12); ro = water('gaseosa', '#0f9fc0', '#6fe3e6', '#f2fffd', scale=1.9, wave=.3, rough=.08)
    hoyo(foso.buffer(-2)); pool(foso.buffer(5), zc-9, ro, 26); poza(foso.buffer(-4).difference(unary_union([sbox(CX-52, CY+190, CX+52, CY+300), sbox(CX-64, CY+200, CX+64, CY+222), Point(CX-64, CY+160).buffer(42), Point(CX+64, CY+160).buffer(42), *[Polygon([(CX+q*66, CY+194), (CX+q*105, CY+200), (CX+q*97, CY+209), (CX+q*104, CY+220), (CX+q*66, CY+213)]) for q in (-1, 1)]])), 'gaseosa')
    ringstones(CX, CY, 206, 217, 62, zc-12, 16, ['#fff3ea', '#ffd9e6', '#ffe9c9'], b=3, m=gloss()); ringstones(CX, CY, 259, 272, 74, zc-12, 16, ['#fff3ea', '#ffd9e6', '#ffe9c9'], b=3, m=gloss())
    G = ['#e9b878', '#dfaa66', '#f0c58c', '#d79d58']; [ringstones(CX, CY, r, r+15, max(20, int(r*.21)), zc-3, 5.5, G if k % 3 else ['#ffb3cf', '#ffa3c4'], off=(k % 2)*.5, m=cloth()) for k, r in enumerate(range(176, 206, 15))]
    for k, r in enumerate(range(273, 336, 16)): ringstones(CX, CY, r, r+15.5, int(r*.2), gz(CX, CY+r)-3, 5.5, G if k != 3 else ['#ff9fc4', '#ffb3cf', '#fff1f5'], off=(k % 2)*.5, m=cloth())
    for i in range(9): B(cloth()).add(tr(cbox(86, 9.4, 9, 2.4), CX, CY+206+i*9.6, zc-3+6*math.sin((i+.5)/9*math.pi)), pick(['#c98144', '#b8713a', '#d99455']))   # puente de galleta
    for sx in (-1, 1): striped([(CX+sx*44, CY+202, zc+4), (CX+sx*44, CY+225, zc+18), (CX+sx*44, CY+262, zc+18), (CX+sx*44, CY+286, zc+4)], 4.6, '#e01f3d', '#fff6f2', .1); [gominola(CX+sx*44, CY+q, zc-2, 11, c) for q, c in ((199, '#ffd23f'), (289, '#39c5e8'))]
    n = 0
    for i in range(110):   # foso cerrado (menos el puente): no se cruza pero los disparos pasan
        a = i*TAU/110; px, py = CX+math.cos(a)*238, CY+math.sin(a)*238
        if not (abs(px-CX) < 62 and py > CY): DATA['agua'].append([round(px), round(py), 21])
    castillo(CX, CY)
    for i in range(7): q = 1302+i*9.6; B(gloss()).add(tr(cbox(96-i*2, 12, 14, 2.4), CX+i*.4, q, gz(CX, 1300)*(1-i/6)+gz(CX, 1375)*i/6-11), ['#ff9cc6', '#fff1f5'][i % 2])
    for sx in (-1, 1): torreta(CX+sx*118, CY+340, gz(CX, CY+340), sx); [gominola(CX+sx*56, 1306+i*18, gz(CX+56, 1306+i*18)-1, 10-i, SPR[(i+(sx > 0)) % 5]) for i in range(4)]
    for i in range(16):   # faroles de piruleta alrededor de la plaza
        a = math.pi/2+(i+.5)*TAU/16
        if abs(math.cos(a)) < .3 and math.sin(a) > 0: continue
        x, y = CX+math.cos(a)*350, CY+math.sin(a)*350; c = [('#ff4d86', '#fff3f0'), ('#39c5e8', '#fff3f0'), ('#ffc73a', '#fff3f0')][i % 3]; piruleta(x, y, gz(x, y), 17, *c); sol(x, y, 7)
    # la villa
    G2 = ['#e9b878', '#dfaa66', '#f0c58c', '#d79d58']; ani = circle(CX, CY, 339, 120); bor = ['#fff1f5', '#ffd9e6', '#fdf0d8']; mk = dict(piedra=(7, 9), sep=24, fuera=ani)
    CALLES = [suave(LineString([(1275, 962), (1130, 955), (1000, 968), (884, 976)])), suave(LineString([(1925, 962), (2070, 972), (2200, 962), (2308, 974)])), suave(LineString([(716, 984), (650, 990), (592, 992)])), suave(LineString([(2474, 978), (2560, 990), (2660, 1040), (2720, 1120)]))]
    for L in CALLES: camino(L, 52, G2, 4, borde=bor, **mk)
    for x, y in ((800, 978), (2390, 974)): ringstones(x, y, 46, 62, 20, gz(x, y)-3, 5.6, G2, m=cloth()); ringstones(x, y, 62, 78, 26, gz(x, y)-3, 5.6, ['#ffb3cf', '#ffa3c4', '#fff1f5'], off=.5, m=cloth()); ringstones(x, y, 78, 92, 32, gz(x, y)-3, 5.6, G2, m=cloth())
    x, y = 800, 978; z = gz(x, y); ringstones(x, y, 32, 44, 16, z-2, 15, ['#fff3ea', '#ffd9e6'], b=3, m=gloss()); pool(circle(x, y, 34), z+9, ro, 18); poza(circle(x, y, 31), 'gaseosa'); B(gloss(), True).add(tr(lathe([(10, 0), (7, 16), (9, 26), (20, 32), (22, 36), (17, 37), (6, 36), (5, 46)], 28), x, y, z), '#ff9cc6'); cereza(x, y, z+44, 11); sol(x, y, 44)   # fuente de soda
    x, y = 2390, 974; z = gz(x, y); B(cloth(), True).add(tr(lathe([(22, 0), (24, 5), (18, 9)], 24), x, y, z), '#c98144'); piruleta(x, y+16, z+6, 40, '#ff4d86', '#fff3f0', .5); [gominola(x+math.cos(a)*30, y+math.sin(a)*30, z, 7, SPR[i % 5]) for i, a in enumerate(np.linspace(0, TAU, 10, endpoint=False))]; sol(x, y, 34)
    S_, N_ = math.pi/2, -math.pi/2
    for t, x, y, a, c in [(0, 1128, 832, S_, 1), (1, 985, 846, S_+.05, 2), (3, 1118, 1090, N_, 3), (2, 985, 1096, N_+.05, 0), (4, 800, 830, S_, 1), (0, 800, 1130, N_, 4), (3, 2072, 838, S_, 0), (2, 2222, 838, S_-.05, 3), (1, 2085, 1098, N_, 4), (0, 2228, 1096, N_+.04, 2), (4, 2392, 822, S_, 4), (1, 2392, 1128, N_, 1)]: pon(t, x, y, a, c)
    [puesto(x, y, 76, 42, a, cs, ('#ff4d74', '#ffd23f', '#39c5e8', '#a767f0')) for x, y, a, cs in [(705, 905, -.7, ('#ff7fb5', '#fff6ee')), (2486, 900, .7, ('#39c5e8', '#fff6ee')), (2490, 1052, 2.5, ('#ffc73a', '#fff6ee'))]]
    for x, y, r, p, q in [(1010, 1210, 40, '#39c5e8', '#fff0f5'), (1235, 1060, 36, '#ff6fa3', '#8a4a2a'), (1008, 716, 42, '#ffc73a', '#ff9cc6'), (2195, 1230, 42, '#ff6fa3', '#bff0ea'), (1968, 1060, 36, '#9d6cf0', '#fff0f5'), (2190, 700, 38, '#39c5e8', '#ff9cc6')]: magdalena(x, y, r, p, q, 'cereza' if r % 4 else 'gomi')
    # río y lago de chocolate al oeste, heladería de montaña al este
    agua = corazon(430, 985, 9.2); hoyo(agua); pool(agua.buffer(6), 2, ch, 44); poza(agua.buffer(-9), 'choco')
    ln = agua.exterior
    for i in range(int(ln.length/22)):
        p = ln.interpolate(i*22+RNG.uniform(-1, 1)); r = RNG.uniform(11, 13.5); B(gloss(), True).add(tr(lathe([(r, 0), (r, r*.75), (r*.86, r*.98), (r*.3, r*1.04)], 20), p.x, p.y, gz(p.x, p.y)-3, rot=RNG.random()), pick(['#fff4f0', '#ffd6e4', '#fdf0d8'], .03))   # nubes de azúcar en la orilla
    for x, y in [(392, 985), (448, 1050), (505, 930), (362, 920)]: donut(x, y, 5, RNG.uniform(15, 21), RNG.choice(['#ff7fb5', '#fff0f5', '#7a4326', '#8fe0d8']))
    for q in agua.buffer(-16).simplify(3).exterior.segmentize(36).coords: DATA['agua'].append([round(q[0]), round(q[1]), 20])
    [DATA['agua'].append([a, b, c]) for a, b, c in [(430, 1000, 74), (502, 945, 48), (358, 945, 48)]]
    for x, y, r, c, s in [(2760, 800, 92, '#ffb7d2', '#6b3519'), (2905, 890, 74, '#fff3d9', '#e2264b'), (2790, 965, 80, '#b7ecd8', '#6b3519'), (2950, 1050, 60, '#e9c9ff', None), (3060, 760, 84, '#fff3d9', '#ff5f97'), (3090, 1180, 78, '#ffb7d2', '#6b3519'), (120, 760, 86, '#b7ecd8', '#6b3519'), (90, 1200, 80, '#fff3d9', '#e2264b'), (215, 1255, 52, '#ffb7d2', None)]:
        helado(x, y, gz(x, y)-r*.12, r, c, s); sol(x, y, r*1.08)
        if s: cereza(x, y, gz(x, y)+r*1.02, r*.16); a = RNG.uniform(-2.4, -.7); striped([(x+math.cos(a)*r*.5, y+math.sin(a)*r*.5, r*.8), (x+math.cos(a)*r*1.35, y+math.sin(a)*r*1.35, r*1.6)], r*.1, '#c98144', '#8a5225', .03)
    for x, y, R, c in [(690, 1225, 42, '#ff7fb5'), (2760, 1255, 46, '#8a4a2a'), (2560, 740, 40, '#8fe0d8'), (260, 660+60, 36, '#fff0f5')]: donut(x, y, gz(x, y), R, c); sol(x, y, R*1.45)
    for x, y, r, c, a in [(640, 772, 36, '#a35bea', .3), (585, 1218, 33, '#3cc46a', -.5), (2610, 880, 36, '#ffb020', -.3)]: oso(x, y, gz(x, y)-r*.45, r, c, a); [sol(x+math.sin(a)*q*r, y-math.cos(a)*q*r, r*1.05) for q in (-1, .3, 1.3)]
    k = 0
    for x, y, r in ARB_D: arbol(x, y, r, 'dulce', k, trunk='#fff1ec'); k += 1
    man = unary_union([Point(2600, 1238).buffer(50), Point(2632, 1262).buffer(34), LineString([(2602, 1260), (2606, 1310), (2600, 1352)]).buffer(21)]).buffer(-6).buffer(6); hoyo(man); pool(man.buffer(5), gz(2600, 1240)-8, ro, 26); poza(man.buffer(-6), 'gaseosa')   # manantial de soda que cae a la pradera
    for p in [man.exterior.interpolate(t) for t in np.arange(0, man.exterior.length, 21)]: nata(p.x, p.y, gz(p.x, p.y)+1, RNG.uniform(8, 11)) if p.y < 1338 else None
    [nata(2600+RNG.uniform(-24, 24), RNG.uniform(1346, 1374), RNG.uniform(-4, 7), RNG.uniform(4, 8)) for _ in range(34)]; [DATA['agua'].append(q) for q in ([2600, 1238, 42], [2632, 1262, 26], [2604, 1300, 17], [2602, 1335, 17])]
    BL = unary_union([circle(CX, CY, 380), agua.buffer(40), man.buffer(30), *[L.buffer(48) for L in CALLES], ROAD.buffer(60), ROADN.buffer(60), *[Point(a, b).buffer(r+26) for a, b, r in DATA['sol'] if 620 < b < 1360], Point(800, 978).buffer(110), Point(2390, 974).buffer(110)]); shapely.prepare(BL)
    for _ in range(240):   # detalles sueltos agrupados: virutas, gominolas y bastones
        x, y = RNG.uniform(40, 3160), RNG.uniform(690, 1300)
        if BL.contains(Point(x, y)): continue
        t = RNG.random()
        if t < .2: c = RNG.choice(SPR[:5]); [gominola(x+RNG.uniform(-20, 20), y+RNG.uniform(-14, 14), gz(x, y), RNG.uniform(6, 11), c) for _ in range(3)]
        elif t < .3: f = RNG.choice([-1, 1]); baston(x, y, gz(x, y), 1.05, f); baston(x-14*f, y+9, gz(x, y), .75, -f, '#2fb56b')
        elif t < .36: piruleta(x, y, gz(x, y), RNG.uniform(14, 20), RNG.choice(['#ff4d86', '#a767f0', '#39c5e8', '#6bdc6e']), '#fff3f0'); sol(x, y, 7)
        else: virutas(x, y, gz, .85, 9, 46)
HOYOS = []
def hoyo(r): HOYOS.append(r); shapely.prepare(r)
ARB_D = [(1270, 1235, 58), (880, 712, 58), (700, 1096, 56), (505, 1128, 58), (262, 842, 58), (190, 1040, 60), (545, 700, 56), (1238, 800, 48), (2450, 690, 58), (2505, 1200, 60), (1962, 800, 48), (1935, 1245, 56), (2690, 1090, 60), (3080, 960, 58), (2870, 1230, 62), (470, 1255, 56), (830, 1235, 54)]
# ---------------------------------------------------------------- reino helado
PK = [(1600, 175, 300, 330), (1330, 120, 220, 220), (1880, 110, 235, 240), (1130, 60, 190, 160), (2090, 50, 200, 165), (1455, 330, 120, 95), (1770, 335, 125, 100), (120, 60, 210, 170), (360, 20, 170, 120), (3090, 70, 220, 180), (2830, 15, 170, 125)]
tri = lambda t: np.abs((t/TAU*2) % 2-1)   # onda triangular 0…1: aristas limpias
PAT = unary_union([Point(1600, 338).buffer(104), Polygon([(1556, 338), (1644, 338), (1662, 560), (1538, 560)])]).buffer(-12).buffer(12)   # patio de cristal tallado en el glaciar, abierto al sur
def picos(X, Y):   # cumbres con aristas que bajan hasta el llano y se bifurcan: devuelve altura y lo cerca que se está de la cima (0…1)
    H = np.full(np.shape(X), -30.); C = np.zeros(np.shape(X)); n0 = fnoise(X, Y, .012, 44, 3)
    for i, (x, y, r, h) in enumerate(PK):
        R = random.Random(i*7+3); n = 6 if r > 180 else 5; an = np.sort([k*TAU/n+R.uniform(-.3, .3)+i for k in range(n)]) % TAU; an.sort(); lar = [R.uniform(.82, 1.08) for _ in an]
        dx, dy = X-x, Y-y; d = np.hypot(dx, dy); a = (np.arctan2(dy, dx)+.22*n0+.05*np.sin(d*.035+i)) % TAU; e = np.concatenate([[an[-1]-TAU], an, [an[0]+TAU]]); l = np.array([lar[-1], *lar, lar[0]]); k = np.clip(np.searchsorted(e, a)-1, 0, n); u = (a-e[k])/(e[k+1]-e[k]); L = l[k]*(1-u)+l[k+1]*u
        s1 = np.abs(u*2-1); s2 = np.abs((u*2 % 1)*2-1); s3 = np.abs((u*6 % 1)*2-1); f = np.clip(d/r, 0, 1); q = r*L*(1.1-.3*(1-s1**.8)*np.clip(f*2.4, .3, 1)+.1*(s2-.5)*np.clip(f*3-.6, 0, 1)+.12*n0); t = 1-d/q
        H_ = .8*h*np.where(t > 0, t**1.32, t*.25)+3.4*(s3-.5)*np.clip(f*3-.8, 0, 1)*np.clip(t*4, 0, 1); C = np.where(H_ > H, np.clip(t, 0, 1)*(.8+.2*h/330)+.16*(s1-.5), C); H = np.maximum(H, H_)
    rg = 1-np.abs(fnoise(X, Y, .03, 48, 3)); return H+(5*fnoise(X, Y, .035, 46, 3)+1.6*fnoise(X, Y, .1, 47, 2)+9*(rg-.72)*np.clip(C*2, 0, 1))*np.clip((H-4)/40, 0, 1), C
mont0 = lambda X, Y: picos(X, Y)[0]
def mont(X, Y):   # la montaña con el patio excavado y sus paredes de hielo
    d = shapely.distance(PAT, shapely.points(X, Y)); return np.minimum(mont0(X, Y), np.where(d <= 0, -14, 2+d*3.4+4*np.sin(d*.4)*(d < 40)))
def helado_():
    def cf(X, Y, Z):
        st = X[0, 1]-X[0, 0]
        def borra(A, n):   # media móvil en las dos direcciones, dos pasadas
            for _ in range(2):
                for e in (0, 1): B_ = np.cumsum(np.pad(A, [(n+1, n) if q == e else (0, 0) for q in (0, 1)], mode='edge'), axis=e); A = (np.take(B_, range(2*n+1, B_.shape[e]), e)-np.take(B_, range(0, B_.shape[e]-2*n-1), e))/(2*n+1)
            return A
        gy, gx = np.gradient(borra(np.maximum(Z, -4), int(9/st)), st); pe = np.hypot(gx, gy); fy, fx = np.gradient(borra(Z, 1), st); pf = np.hypot(fx, fy); alto = np.clip(Z/40, 0, 1); C = picos(X, Y)[1]; n1, n2, n3 = fnoise(X, Y, .012, 31, 3), fnoise(X, Y, .05, 33, 3), fnoise(X, Y, .24, 34, 2); th = np.arctan2(gy, gx)
        es = .5+.5*np.sin(Z*.16+n1*5+1.6*n2); c = ramp(np.clip(.16+.5*es+.2*n2+.12*n3, 0, 1), [(0, '#34507f'), (.35, '#4f74aa'), (.7, '#7ba0cf'), (1, '#a9c8e6')])*(1-.3*np.clip((np.sin(Z*.52+n1*9+2*n2)-.72)*3.6, 0, 1))[..., None]   # roca helada en estratos: bandas que siguen la altura, con juntas oscuras
        u = pe*.8+pf*.2-(1.02+.3*n1+.13*n2+.05*n3)+.2*np.cos(th-.9)-1.5*np.clip(C-.58, 0, 1); k = 1-np.clip(u*5.5+.5, 0, 1); k = np.maximum(k, np.clip((21-Z+13*n2+7*n1)*.11, 0, 1)); k = np.where(alto < .02, 1, k)[..., None]   # la nieve se queda donde la pendiente la deja y resbala de las paredes, más en la ladera del viento
        som = (1-.13*np.clip(np.cos(th-3.9), 0, 1)*np.clip(pe, 0, 1)*alto-.05*np.clip(-n2, 0, 1)*alto)[..., None]
        return c*(1-k)+lin('#d2dff0')*som*k
    NV = mat('nieve', .7, noise=.04, ao=.3); hielo = mat('hielo', .5, noise=.05, nscale=3, bump=.3, bscale=9, ao=.7)
    terrain(940, -90, 2300, 560, 1.5, mont, cf, hielo, smooth=True, mask=lambda X, Y: mont0(X, Y) > -3)
    for a, b in ((-90, 620), (2600, 3300)): terrain(a, -90, b, 300, 1.8, mont0, cf, hielo, smooth=True, mask=lambda X, Y: mont0(X, Y) > -3)
    M0 = lambda x, y: float(mont0(np.array([float(x)]), np.array([float(y)]))[0]); HZ = lambda x, y: float(mont(np.array([float(x)]), np.array([float(y)]))[0])
    hoyo(PAT); slab(PAT.buffer(3), -10, -3, '#7fb4e2', stone(), 1); IC = ['#cfe8fb', '#b6daf6', '#dff1fd', '#a3cdf0']; x, y = 1600, 338
    for k, (r0, r1, n) in enumerate([(30, 54, 12), (54, 78, 18), (78, 101, 26)]): ringstones(x, y, r0, r1, n, -4, 6, IC if k != 1 else ['#8fc4ee', '#7db6e6'], off=(k % 2)*.5, b=2, m=gloss())
    slab(PAT.buffer(7).difference(PAT.buffer(-4)), -6, 4, '#eaf6ff', gloss(), b=3)   # bordillo de hielo: remata el enlosado sin dientes
    ashlar(PAT.intersection(sbox(1400, 442, 1800, 552)).buffer(-1), 21, 26, 38, -4, 6, IC, gap=2.5, b=2, m=gloss())
    for i in range(3): B(stone()).add(tr(lathe([(30-i*7, 0), (30-i*7, 6), (28-i*7, 7)], 8), x, y, -4+i*6), IC[i])
    def cristal(px, py, L, lean, a, R, c, z=0, gl=0): n = 6; T = (math.cos(a)*L*lean, math.sin(a)*L*lean); V = [(math.cos(j*TAU/n)*R*.8, math.sin(j*TAU/n)*R*.8, 0) for j in range(n)]+[(T[0]*.72+math.cos(j*TAU/n)*R, T[1]*.72+math.sin(j*TAU/n)*R, L*.72) for j in range(n)]+[(*T, L)]; B(glow(gl) if gl else gloss()).add((np.array(V)+np.array([px, py, z]), [[j, (j+1) % n, n+(j+1) % n, n+j] for j in range(n)]+[[n+j, n+(j+1) % n, 2*n] for j in range(n)]), c)
    cristal(x, y, 96, .06, 1.2, 13, '#4fc4f0', 12, .5); [cristal(x+math.cos(a)*11, y+math.sin(a)*11, L, .55, a, 7.5, c, 10, .22) for a, L, c in [(.3, 46, '#a8f0ff'), (1.5, 38, '#5cc8ff'), (2.7, 52, '#8fdcff'), (3.9, 42, '#c9f8ff'), (5.2, 50, '#5cc8ff')]]; lamp(x, y+34, 70, '#58c8ff', 4, 14); luz(x, y, 210, '110,210,255', .07)   # el cristal madre
    for a in (-2.75, -2.05, -1.09, -.39):   # hornacinas con columnas de hielo y llama azul
        px, py = x+math.cos(a)*88, y+math.sin(a)*88; B(gloss(), True).add(tr(lathe([(11, 0), (11, 5), (7, 9), (6, 44), (10, 50), (11, 55)], 14), px, py, -4), '#dff3ff'); B(glow(1.5), True).add(tr(lathe([(3, 0), (5.5, 5), (3.6, 13), (.3, 22)], 10), px, py, 52), '#58b8f4'); lamp(px, py, 84, '#6fd0ff', 1.2)
    for s_ in (-1, 1):   # pórtico: dos agujas de cristal que se cruzan sobre la entrada
        for k, (dx, dy, L, R) in enumerate([(78, 118, 120, 17), (98, 104, 88, 12), (66, 136, 62, 10)]): cristal(x+s_*dx, y+dy, L, .16+.16*k, math.pi/2 if k else (math.pi if s_ > 0 else 0), R, ['#a6dcff', '#7cc2f2', '#d2f0ff'][k], gz(x+s_*dx, y+dy)-4)
        sol(x+s_*80, y+120, 24); sol(x+s_*66, y+142, 14); brazo = [(x+s_*60, y+190), (x+s_*66, y+228)]
        for q in brazo: B(gloss(), True).add(tr(lathe([(9, 0), (9, 5), (5, 8), (4.6, 30), (8, 34)], 12), *q, gz(*q)), '#cfeaff'); B(glow(2), True).add(tr(ball(6.6, 12), *q, gz(*q)+40), '#6fc4ff'); luz(*q, 80, '110,190,255', .25); sol(*q, 10)
    sol(x, y, 34)
    X0 = np.arange(-60, 3280, 14); Y0 = np.arange(-60, 560, 14); XX, YY = np.meshgrid(X0, Y0); hz = mont(XX, YY) > 22
    solmasa(unary_union([sbox(a-7.5, b-7.5, a+7.5, b+7.5) for a, b in zip(XX[hz], YY[hz])]).buffer(6).buffer(-4), 24)
    for reg in LAGOS:
        hoyo(reg); pool(reg.buffer(5), 9, water('hielo2', '#4f9ed6', '#a9dcf5', '#f2fbff', scale=.9, wave=.05, rough=.05), 34); ln = reg.exterior
        shapely.prepare(reg); DS = lambda X, Y: shapely.distance(ln, shapely.points(X, Y))*np.where(shapely.contains_xy(reg, X, Y), -1, 1); a0, b0, a1, b1 = reg.buffer(46).bounds   # ventisquero en la orilla: cornisa de nieve ondulada con el canto de hielo azul; las bolas parecían un collar
        def ori(X, Y, reg=reg): d = DS(X, Y)+4*fnoise(X, Y, .035, 71, 3); n = .5+.5*fnoise(X, Y, .018, 72, 2); return base_h(X, Y)-3+(4+9*n)*sm((d+9)/9)*(1-sm((d-3)/(9+22*n*n)))
        terrain(a0, b0, a1, b1, 1.6, ori, lambda X, Y, Z: ramp(np.clip((DS(X, Y)+4*fnoise(X, Y, .035, 71, 3)+10)/13+.1*fnoise(X, Y, .2, 73, 2), 0, 1), [(0, '#4f9ed0'), (.35, '#9fd0ee'), (.7, '#e4f1fc'), (1, '#e6eff9')]), mat('nieve', .7, noise=.04, ao=.3), mask=lambda X, Y: (DS(X, Y) > -15) & (DS(X, Y) < 40))
        for i in range(int(ln.length/26)): RNG.uniform(-6, 6); RNG.uniform(9, 16)   # (gasta el azar de siempre)
    for x, y, s in CRIS:
        for i in range(6): a = RNG.uniform(0, TAU); L = s*RNG.uniform(.6, 1.2); k = RNG.uniform(.25, .7); b = (x+math.cos(a)*s*.2, y+math.sin(a)*s*.2); n = 6; R = s*.2; T = (b[0]+math.cos(a)*L*k, b[1]+math.sin(a)*L*k, L); V = [(b[0]+math.cos(j*TAU/n)*R, b[1]+math.sin(j*TAU/n)*R, 0) for j in range(n)]+[(b[0]+(T[0]-b[0])*.75+math.cos(j*TAU/n)*R*.8, b[1]+(T[1]-b[1])*.75+math.sin(j*TAU/n)*R*.8, L*.75) for j in range(n)]+[T]; B(gloss()).add((np.array(V)+np.array([0, 0, gz(x, y)-3]), [[j, (j+1) % n, n+(j+1) % n, n+j] for j in range(n)]+[[n+j, n+(j+1) % n, 2*n] for j in range(n)]), pick(['#7cc8f5', '#a6e0ff', '#5aa9e6', '#c8efff']))
        sol(x, y, s*.42); luz(x, y, s*2, '120,200,255', .1)
    for i, (x, y, r) in enumerate(PINOS): arbol(x, y, r, 'n', i)
    for x, y in [(900, 420), (1010, 520), (2350, 520), (640, 330), (2490, 300), (280, 480), (2820, 470)]:   # bloques e iglús
        igloo(x, y, .5 if x < 1600 else -.45) if x in (640, 2490) else [B(gloss()).add(tr(cbox(RNG.uniform(16, 26), RNG.uniform(16, 26), RNG.uniform(12, 24), 3), x+RNG.uniform(-22, 22), y+RNG.uniform(-16, 16), gz(x, y), rot=RNG.uniform(0, 1.5)), pick(['#bfe6fb', '#a6d8f7', '#dff4ff'])) for _ in range(4)]
def igloo(x, y, a):   # iglú con la boca encendida y huellas que salen de él
    k = mat('nieve', .7, noise=.04, ao=.3)
    def en():
        for j in range(5):
            a0 = j*.29; r = 50*math.cos(a0); r2 = 50*math.cos(a0+.29); n = max(5, int(r/4.6))
            for i in range(n): A = (i+(j % 2)*.5)*TAU/n; q = [((r if e else r2)*math.cos(A+(TAU/n)*(d-.5)*.93), (r if e else r2)*math.sin(A+(TAU/n)*(d-.5)*.93)) for e, d in ((1, 0), (1, 1), (0, 1), (0, 0))]; z0, z1 = 50*math.sin(a0)*.8, 50*math.sin(a0+.27)*.8; B(k).add((np.array([(*q[0], z0), (*q[1], z0), (*q[2], z1), (*q[3], z1)]), [[0, 1, 2, 3]]), pick(['#eef6ff', '#dcebfa', '#e6f1fd'], .03))
        B(k, True).add(tr(ball(46, 24), 0, 0, -6), '#a9c6e0'); [B(k, True).add(tube([(math.cos(t)*21, 44+q*8, math.sin(t)*26) for t in np.linspace(0, math.pi, 12)], 5.2, 8), pick(['#eef6ff', '#dcebfa'], .02)) for q in range(4)]
        B(soil()).add(tr(cbox(34, 34, 1, .3), 0, 58, .4), '#13233f'); B(glow(3)).add(tr(cbox(20, 4, 14, 1), 0, 46, 1), '#ffb45e'); B(soil()).add(tr(cyl(6, 3, 14, .5), 0, 0, 44), '#7b93b0')
        for i in range(9): B(mat('huella', .9, noise=0, ao=0)).add(tr((ball(1, 10)[0]*np.array([4, 6, .5]), ball(1, 10)[1]), (-1)**i*7+math.sin(i*.6)*9, 88+i*15, .5), '#9dbbdb')
    z = gz(x, y); grupo(en, x, y, z, a); q = lambda d: (x-math.sin(a)*d, y+math.cos(a)*d); lamp(*q(66), z+22, '#ffb45e', 5); luz(*q(66), 80, '255,190,110', .25); sol(x, y, 48); sol(*q(62), 23)
LAGOS = [unary_union([Point(760, 480).buffer(74), Point(850, 520).buffer(56), Point(690, 520).buffer(50)]).buffer(-14).buffer(14), unary_union([Point(2620, 430).buffer(84), Point(2730, 400).buffer(62), Point(2560, 500).buffer(46)]).buffer(-14).buffer(14)]
CRIS = [(560, 450, 46), (430, 330, 58), (980, 380, 50), (2230, 380, 54), (2420, 440, 44), (2900, 330, 60), (3040, 520, 46), (170, 560, 44), (1235, 500, 40), (1985, 470, 42), (720, 180, 60), (2480, 120, 62)]
PINOS = [(500, 530, 46), (600, 210, 52), (330, 490, 50), (90, 380, 54), (820, 240, 56), (900, 130, 50), (770, 90, 54), (2360, 230, 54), (2560, 200, 50), (2660, 110, 56), (2290, 520, 44), (2960, 590, 48), (3130, 400, 54), (2420, 40, 48), (650, 60, 46), (480, 180, 48), (1090, 440, 44), (2110, 400, 46), (210, 300, 46)]
# ---------------------------------------------------------------- praderas y fuerte del árbol
def fuerte(x, y):   # tronco gigante hueco: se entra por el sur, por una rampa, a la sala del tesoro; la copa va en su propia lámina
    col = ['#a9824a', '#94703c', '#b89158']; n = 192; V, F = [], []; GAP = .52; PU = math.pi/2; hue = lambda a: abs((a-PU+math.pi) % TAU-math.pi) < GAP
    qr = lambda a, t: (34*(1-t)**2.2+90+8*t)*(1+.05*math.sin(a*7+t*1.4)+.03*math.sin(a*13)+.022*(1-t*.6)*math.sin(a*31+3*t)+(.16*(1-t)**2*max(0, math.sin(a*5+.6))**2))
    for j in range(12):
        for i in range(n): a = i*TAU/n; q = qr(a, j/11); V.append((x+math.cos(a)*q, y+math.sin(a)*q, j/11*150-3))
    for j in range(11): F += [[j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i] for i in range(n) if not hue((i+.5)*TAU/n)]
    for i in range(n):   # canto del tronco con grosor, como un muñón vaciado, y pared de dentro
        a, b = i*TAU/n, (i+1)*TAU/n
        if hue((a+b)/2): continue
        P = [(x+math.cos(c)*r, y+math.sin(c)*r, z) for c, r, z in ((a, qr(a, 1), 147), (b, qr(b, 1), 147), (b, qr(b, 1)-15, 150), (a, qr(a, 1)-15, 150), (b, qr(b, 1)-17, 60), (a, qr(a, 1)-17, 60))]; B(wood()).add((np.array(P), [[0, 1, 2, 3]]), pick(['#d2a566', '#c4965a', '#dcb478'], .05)); B(wood()).add((np.array(P), [[3, 2, 4, 5]]), pick(['#a87c46', '#9a7040', '#b58a52'], .05))
    VV = np.array(V); A_ = np.arctan2(VV[:, 1]-y, VV[:, 0]-x); T_ = np.clip(VV[:, 2]/150, 0, 1); B(wood(), True).add((VV, F), ramp(np.clip(.45+.34*np.sin(A_*31+3*T_)+.2*np.sin(A_*13+5*T_)+.25*(T_-.5), 0, 1), [(0, '#5e4222'), (.5, '#94703c'), (1, '#c09a60')])); FL = circle(x, y, 86)
    for i in range(17): t = sbox(x-94+i*11.2, y-94, x-83.6+i*11.2, y+94).intersection(FL); t.is_empty or B(wood()).add(prism(t, 62, 68, 1), pick(['#c08a4e', '#ad7a42', '#cf9a5c']))
    B(cloth(), True).add(tr(cyl(40, 2, 40, .6), x+6, y+16, 68), '#b8453c'); B(cloth(), True).add(tr(torus(33, 1.8, 40, 6), x+6, y+16, 70), '#f2d48a'); B(cloth()).add(prism(Polygon([(x+6+math.cos(k*math.pi/8)*(24 if k % 2 == 0 else 13), y+16+math.sin(k*math.pi/8)*(24 if k % 2 == 0 else 13)) for k in range(16)]), 69, 70.6, .2), '#f2d48a')   # alfombra con estrella
    for i in range(14):   # rampa de tablones hasta la calle, con barandilla de cuerda
        t = (i+.5)/14; B(wood()).add(tr(cbox(86-4*t, 10.6, 6, 1.5), x+RNG.uniform(-1.5, 1.5), y+76+i*11.4, 62*(1-t)**1.2+gz(x, y+76+i*11.4)*t), pick(['#c08a4e', '#ad7a42', '#cf9a5c']))
    for s in (-1, 1):
        ps = [(x+s*47, y+84+k*48, 62*(1-(k*.31))**1.2) for k in range(4)]; [B(wood(), True).add(tr(cyl(4.4, 34, 12, 1.4), *p), '#7a4d24') for p in ps]; [B(straw_(), True).add(tube([(a[0], a[1], a[2]+30), ((a[0]+b[0])/2, (a[1]+b[1])/2, (a[2]+b[2])/2+22), (b[0], b[1], b[2]+30)], 1.7, 6), '#e2cfa0') for a, b in zip(ps, ps[1:])]; solpath([(p[0]+s*7, p[1]) for p in ps], 9, 14); lantern(x+s*74, y+222, 50); luz(x+s*74, y+222, 90, '255,190,100')
    oro = gold(); ox, oy = x-30, y-34; hz = lambda a, b: 67+26*max(0, 1-(math.hypot((a-ox)/40, (b-oy)/32))**1.6)   # la montaña de oro, contra la pared del fondo
    for _ in range(820): a, d = RNG.uniform(0, TAU), math.sqrt(RNG.random()); px, py = ox+math.cos(a)*d*40, oy+math.sin(a)*d*32; B(oro).add(tr(cyl(4, 1.5, 9, .3), px, py, hz(px, py)+RNG.uniform(-1, 2), tilt=('X' if RNG.random() < .5 else 'Y', RNG.uniform(-.7, .7))), pick(['#ffd24a', '#ffc02e', '#ffe07a'], .06))
    for _ in range(40): a = RNG.uniform(0, TAU); d = RNG.uniform(1.02, 1.5); px, py = ox+math.cos(a)*d*40, oy+math.sin(a)*d*32; math.hypot(px-x, py-y) < 78 and B(oro).add(tr(cyl(3.8, 1.3, 9, .3), px, py, 69), pick(['#ffd24a', '#ffc02e'], .06))
    for _ in range(24): a, d = RNG.uniform(0, TAU), math.sqrt(RNG.random())*.95; px, py = ox+math.cos(a)*d*38, oy+math.sin(a)*d*30; B(gloss()).add(tr(lathe([(.4, 0), (4, 3.4), (2.6, 5.6)], 6), px, py, hz(px, py)+1), pick(['#ff3d6a', '#35c6ff', '#5be37a', '#b06bff'], .04))
    for px, py, a in [(ox-22, oy-14, .7), (ox+22, oy-16, 2.3)]: z_ = hz(px, py); B(metal(), True).add(tube([(px, py, z_-4), (px+math.cos(a)*24, py+math.sin(a)*18, z_+26)], 2.2, 6), '#e8eef7'); B(gold(), True).add(tube([(px+math.cos(a)*24-6, py+math.sin(a)*18+5, z_+26), (px+math.cos(a)*24+6, py+math.sin(a)*18-5, z_+26)], 1.9, 6), '#ffd166')
    cx, cy = x+42, y-44; B(wood()).add(tr(cbox(46, 30, 12, 2), cx, cy, 68, rot=.7), '#8a5a2b'); B(cloth()).add(tr(cbox(42, 27, 6, 3), cx, cy, 78, rot=.7), '#fff3dc'); B(cloth()).add(tr(cbox(28, 29, 4, 2), cx+5, cy+4, 82, rot=.7), '#3f8fbf'); B(cloth(), True).add(tr(cbox(10, 20, 6, 3), cx-13, cy-11, 82, rot=.7), '#ffffff')   # la cama
    mx, my = x+60, y+12; B(wood(), True).add(tr(cyl(13, 20, 24, 2), mx, my, 68), '#a9713a'); B(gloss(), True).add(tr(lathe([(1, 0), (4, 0), (5, 7), (4, 7)], 14), mx+4, my-3, 88), '#ff7a5c'); B(cloth()).add(tr(cbox(12, 9, 2, .4), mx-4, my+4, 88, rot=.4), '#3f6ea8'); bx, by = x-58, y+22; B(wood()).add(tr(cbox(14, 40, 26, 2), bx-6, by, 68, rot=.2), '#7a4d24'); [B(cloth()).add(tr(cbox(9, 5, 12, .8), bx-6+(k-2.5)*-.8*1.4, by+(k-2.5)*6, 86, rot=.2), pick(['#c8553d', '#3f8fbf', '#e0a83a', '#4fa064', '#8a5ac8'])) for k in range(6)]   # mesita y estantería
    [B(gloss()).add(tr(cbox(20, 3, 15, .8), x+math.cos(a)*82, y+math.sin(a)*82, 104, rot=a+math.pi/2), c) for a, c in ((3.5, '#ffd84a'), (4.1, '#8fd8ff'), (5.2, '#ff9cc6'), (5.9, '#b5e57a'))]
    for p in ((x-8, y+8, 168), (x+34, y-26, 150), (x-46, y-8, 150)): lamp(*p, '#ffce8a', 22, 10)
    lamp(x, y+62, 128, '#ffb864', 9, 6); luz(x, y+4, 190, '255,206,130', .34)
    for i in range(11):
        a = PU+.74+i*(TAU-1.48)/10+(RNG.uniform(-.1, .1) if 0 < i < 10 else 0)
        L = RNG.uniform(176, 214); w = RNG.uniform(-.35, .35); B(wood(), True).add(tube([(x+math.cos(a)*102, y+math.sin(a)*102, 46), (x+math.cos(a)*118, y+math.sin(a)*118, 26), (x+math.cos(a+w*.4)*140, y+math.sin(a+w*.4)*140, 15), (x+math.cos(a+w*.8)*175, y+math.sin(a+w*.8)*175, 5), (x+math.cos(a+w)*L, y+math.sin(a+w)*L, -5)], 21, 14, 5), pick(col)); sol(x+math.cos(a+w*.4)*140, y+math.sin(a+w*.4)*140, 17)
    for i in range(3): B(stone()).add(tr(cyl(17-i, 5, 12, 1.5), x+(-1)**i*8, y+242+i*26, gz(x, y+242+i*26)-1), pick(['#c9c0a8', '#b7ae96']))
    solpath([(x+math.cos(a)*112, y+math.sin(a)*112) for a in np.linspace(PU+GAP+.16, PU+TAU-GAP-.16, 26)], 25, 24); sol(ox-4, oy-4, 34); sol(cx+4, cy-4, 22); sol(mx+4, my, 15); sol(bx-8, by, 14)
def copafuerte(x, y):   # la copa: racimos de hojas, tres cabañas, la barca, el telescopio y los puentes
    BL = [(0, -30, 200, 96), (-105, -50, 170, 84), (108, -62, 175, 86), (-60, -135, 190, 80), (66, -142, 185, 78), (-150, 40, 140, 62), (152, 30, 145, 64), (-92, 60, 165, 60), (90, 58, 160, 62), (0, 62, 150, 50), (-172, -84, 130, 50), (178, -90, 132, 52), (0, -196, 150, 58)]
    bush(x, y, 100, 0, cols=('#1f5a24', '#37862f', '#5fb53c', '#a9e05c'), leafs=9.5, dens=.05, blobs=BL)
    def casa(w, d, c):
        for i in range(int((w+36)/11)): B(wood()).add(tr(cbox(10, d+34, 5, 1.4), -(w+30)/2+i*11, 0, -26), pick(['#c08a4e', '#ad7a42', '#cf9a5c']))
        gable_z(-w/2, -d/2, w/2, d/2, -20, 30, 26, c); L = LineString([(-w/2-15, -d/2-13), (w/2+15, -d/2-13), (w/2+15, d/2+13), (-w/2-15, d/2+13), (-w/2-15, -d/2-13)])
        for i in range(int(L.length/17)): p = L.interpolate(i*17); B(wood()).add(tr(cbox(4, 4, 15, 1), p.x, p.y, -22), '#8a5a2b')
        B(wood(), True).add(tube([(p[0], p[1], -8) for p in L.coords], 2.4, 6), '#a9713a')
    for hx, hy, hz, w, d, a, c in [(-118, -58, 266, 78, 60, -.42, ('#6d7a8c', '#5f6b7c', '#7b899c', '#566172')), (116, -78, 272, 70, 58, .5, ('#c8553d', '#b84a36', '#d66a4a', '#a84032')), (0, -22, 292, 88, 70, .06, ('#6d7a8c', '#5f6b7c', '#7b899c', '#566172'))]: grupo(lambda: casa(w, d, c), x+hx, y+hy, hz, a)
    for a, b in [((-66, -48, 238), (-42, -40, 256)), ((52, -42, 258), (74, -58, 244))]:
        for i in range(5): t = (i+.5)/5; B(wood()).add(tr(cbox(7, 22, 4, 1), x+a[0]+(b[0]-a[0])*t, y+a[1]+(b[1]-a[1])*t, a[2]+(b[2]-a[2])*t), '#c08a4e')
    globo(x+168, y+34, 236)
    B(wood(), True).add(tube([(x+4, y-34, 300), (x+4, y-60, 380)], 2.4, 8), '#d8c8a8'); B(cloth()).add((np.array([(x+4, y-60, 380), (x+44, y-52, 378), (x+36, y-40, 374), (x+46, y-30, 370), (x+4, y-40, 340)]), [[4, 3, 2, 1, 0]]), '#3fa7d6')
    B(stone(), True).add(tube([(x-30, y-50, 300), (x-30, y-62, 340)], 8, 12), '#8c96a5')
def globo(x, y, z):   # globo aerostático amarrado a la copa
    n = 16; pr = [(9, 0), (22, 14), (38, 34), (45, 54), (42, 74), (28, 90), (8, 97), (.5, 98)]; g = lathe(pr, 48); V = g[0]
    for k in range(n): a0, a1 = k*TAU/n, (k+1)*TAU/n; Q = [(r_*math.cos(a), r_*math.sin(a), h) for r_, h in pr for a in np.linspace(a0, a1, 5)]; m = 5; B(cloth(), True).add(tr((np.array(Q), [[i*m+j, i*m+j+1, (i+1)*m+j+1, (i+1)*m+j] for i in range(len(pr)-1) for j in range(4)]), x, y, z+34), ['#ff7a3c', '#fff3dc', '#2fb3a6', '#fff3dc'][k % 4])
    B(gold(), True).add(tr(torus(9, 1.6, 24, 8), x, y, z+132), '#ffd166'); B(straw_()).add(tr(cbox(24, 24, 18, 3), x+16, y+44, z-20), '#c98f45'); [B(wood(), True).add(tube([(x+16+a*10, y+44+b*10, z-2), (x+a*8, y+b*8, z+36)], 1, 5), '#7a4d24') for a in (-1, 1) for b in (-1, 1)]; B(wood(), True).add(tube([(x+8, y+40, z-12), (x-30, y+16, z-24), (x-66, y-6, z-16)], 1.6, 6), '#d8c8a8')
def tejadillo(x, y, z, w, d, c):
    a = len(BS); gable_z(x-w/2, y-d/2, x+w/2, y+d/2, z, 30, 26, c)
def gable_z(x0, y0, x1, y1, z0, z, h, c):   # como gable, pero levantado del suelo
    old = {k: b.nv for k, b in BS.items()}; gable(x0, y0, x1, y1, z, h, cols=c, over=8, tile=11, ridge='#454f5e', walls='#c98b56')
    for k, b in BS.items():
        nv = old.get(k, 0); s = 0
        for i, V in enumerate(b.V):
            if s >= nv: b.V[i] = V+np.array([0, 0, z0])
            s += len(V)
ARB_P = [(430, 1520, 74), (330, 1600, 62), (520, 1440, 66), (160, 1470, 78), (120, 1820, 80), (210, 1920, 70), (400, 1960, 66), (560, 1980, 60), (1010, 1480, 66), (1110, 1420, 58), (1235, 1425, 58), (1830, 1420, 60), (1930, 1480, 72), (2060, 1430, 64), (2330, 1470, 78), (2430, 1540, 66), (2700, 1450, 80), (2800, 1530, 64), (3040, 1480, 78), (3110, 1640, 70), (2945, 1888, 68), (3070, 1880, 66), (2392, 1938, 58), (1780, 1920, 70), (1880, 1970, 58), (1520, 1980, 60), (1040, 1950, 66), (2250, 1840, 62), (2660, 1740, 56), (90, 1640, 60)]
def pradera():
    est = unary_union([Point(1090, 1600).buffer(44), Point(1150, 1625).buffer(34)]).buffer(-8).buffer(8); arroyo = suave(LineString([(2560, 1300), (2600, 1420), (2560, 1540), (2470, 1660), (2540, 1790), (2700, 1880), (2800, 1950), (2872, 2015), (2888, 2075)])).buffer(25); est2 = unary_union([Point(2540, 1640).buffer(80), Point(2460, 1690).buffer(56)]).buffer(-14).buffer(14); ag = arroyo.intersection(sbox(0, 1356, 3200, 2060)).union(est2).buffer(-6).buffer(6); wm = water('rio', '#0f6c86', '#58c6cf', '#e9fcff')
    for r in [*polys(ag), est]:
        hoyo(r); pool(r.buffer(5), -9, wm, 26); poza(r.buffer(-8).difference(unary_union([sbox(2495, 1748, 2630, 1822), sbox(2538, 1392, 2662, 1464)])), 'agua'); ln = r.exterior
        for i in range(int(ln.length/20)):
            p = ln.interpolate(i*20+RNG.uniform(-5, 5)); g = rock(RNG.uniform(6, 13), .6); B(stone()).add(tr(g, p.x, p.y, -2), pick(['#a9b39f', '#97a190', '#bcc4b0', '#8b957f'], .08))
        for q in r.buffer(-15).segmentize(34).exterior.coords if not r.buffer(-15).is_empty and r.buffer(-15).geom_type == 'Polygon' else []: DATA['agua'].append([round(q[0]), round(q[1]), 17])
    DATA['agua'].append([2530, 1640, 52]); DATA['agua'][:] = [q for q in DATA['agua'] if not (2380 < q[0] < 2720 and 1748 < q[1] < 1822) and not (2560 < q[0] < 2660 and 1395 < q[1] < 1462)]
    puente(2505, 1785, 2620, 1785, 58); puente(2548, 1428, 2652, 1428, 56)
    for x, y, r in [(2520, 1615, 11), (2560, 1660, 13), (2500, 1650, 9), (2470, 1700, 11), (1095, 1595, 9), (1135, 1620, 10)]: n = 18; B(leaf(), True).add((np.array([(x, y, -6)]+[(x+math.cos(.4+i*(TAU-.7)/n)*r, y+math.sin(.4+i*(TAU-.7)/n)*r, -5.4) for i in range(n+1)]), [[0, i+1, i+2] for i in range(n)]), pick(['#4aa24a', '#5cb653'])); flower(x+3, y-2, -4, 5, '#ff9ec7') if r > 10 else None
    fuerte(*FORT)
    # huerto, vallas y pozo del fuerte
    for j in range(4):
        B(soil(), True).add(tube([(450, 1720+j*24, gz(470, 1720)-1), (580, 1720+j*24, gz(600, 1720)-1)], 9, 10), '#5a3b24')
        for i in range(8): x, y = 458+i*17, 1720+j*24; B(gloss(), True).add(tr(ball(7, 14), x, y, 6), '#ff8a1f') if j == 0 else bush(x, y, 7, 4, leafs=3, dens=.4, cols=[('#2b6b2e', '#46963a', '#7cc354', '#b5e57a'), ('#6b2b4a', '#96365f', '#c3547c', '#e57aa0'), ('#3a6b2b', '#5f963a', '#a2c354', '#d8e57a')][j-1])
    mapa.valla([(430, 1695), (600, 1695), (600, 1815), (430, 1815), (430, 1695)], (515, 1815, 46)); pozo(985, 1870); merienda(1335, 1480)
    for i, (x, y, r) in enumerate(ARB_P): arbol(x, y, r, 'v', i)
    for x, y, s in [(700, 1430, 24), (725, 1455, 15), (1450, 1880, 26), (1480, 1905, 16), (2180, 1660, 25), (2150, 1685, 15), (2720, 1935, 32), (2755, 1962, 20), (280, 1760, 28), (310, 1790, 16), (3110, 1900, 22), (1700, 2000, 22)]: B(stone()).add(tr(rock(s, .75), x, y, gz(x, y)+s*.25), pick(['#a3ab99', '#929b89', '#b4bba8'])); sol(x, y, s*.95)
    for x, y in [(640, 1500), (1240, 1590), (2010, 1590), (2780, 1660), (3050, 1530), (260, 1680), (1760, 1690), (2380, 1880), (900, 1980), (1370, 1390), (3130, 1780), (1960, 1800)]:
        for _ in range(3): bush(x+RNG.uniform(-34, 34), y+RNG.uniform(-24, 24), RNG.uniform(14, 24), gz(x, y), leafs=5, flowers=((RNG.choice(['#ff8fbf', '#fff1a8', '#c9a0ff']), '#ffffff'), .12))
    campamento(2965, 1660); espada(2905, 1470)
    BL = unary_union([ROAD.buffer(46), Point(2965, 1660).buffer(130), Point(2905, 1470).buffer(56), ROADW.buffer(46), ROADE.buffer(46), Point(1335, 1480).buffer(70), Point(*FORT).buffer(200), ag, est, sbox(445, 1690, 625, 1820)]); shapely.prepare(BL); COL = [('#fff6c9', '#ffd84a'), ('#ff8fbf', '#ffc3dc'), ('#a78bfa', '#d6c7ff'), ('#ff7d5c', '#ffb59c'), ('#ffffff', '#ffe9f3'), ('#6cc4ff', '#bfe4ff')]
    for _ in range(95):   # manchas de flores del mismo color, como en un prado de verdad
        cx, cy = RNG.uniform(40, 3160), RNG.uniform(1400, 2020); c = RNG.choice(COL)
        for _ in range(RNG.randint(9, 20)):
            x, y = cx+RNG.gauss(0, 34), cy+RNG.gauss(0, 24)
            if not BL.contains(Point(x, y)) and B2(np.array([x]))[0]+30 < y < B3(np.array([x]))[0]: flower(x, y, gz(x, y)+7, RNG.uniform(4, 6), RNG.choice(c))
def campamento(x, y):   # campamento de astrónomo: tienda de noche estrellada, telescopio y hoguera
    tienda(x-62, y-30, 108, 98, .45, '#2f4f8f', '#f3d9a0', 52, tipo='cono'); fogata(x+48, y+34, 15); L = [(x+4, y+62, 0), (x+88, y+70, 1), (x+98, y+2, 2)]
    for px, py, k in L: z = gz(px, py); B(wood(), True).add(tr(tube([(0, -19, 7), (0, 19, 7)], 8, 12), px, py, z, rot=[.9, -.9, 0][k]), '#8a5a34'); solcaja(px, py, 16, 38, [.9, -.9, 0][k], 0)
    tx, ty = x+52, y-52; z = gz(tx, ty); [B(wood(), True).add(tube([(tx, ty, z+34), (tx+math.cos(a)*20, ty+math.sin(a)*20, z)], 2, 6), '#7a4d24') for a in (.5, 2.6, 4.7)]; B(gold(), True).add(tube([(tx-16, ty+15, z+32), (tx+4, ty-4, z+44)], 5, 14, 6), '#e0a83a'); B(gloss(), True).add(tube([(tx+4, ty-4, z+44), (tx+26, ty-25, z+58)], 7, 14, 8), '#2f4f8f'); B(gold(), True).add(tr(torus(8.4, 1.4, 20, 8), tx+26, ty-25, z+58), '#ffd166'); sol(tx, ty, 16)
    mx, my = x-2, y+24; z = gz(mx, my)+9; B(cloth()).add(tr(cbox(44, 31, 1.4, .5), mx, my, z, rot=-.3), '#efe2c0'); B(cloth()).add(tr(cbox(38, 25, 1.6, .4), mx, my, z, rot=-.3), '#26406f'); [B(glow(1.2), True).add(tr(ball(1.2, 6), mx+RNG.uniform(-15, 15), my+RNG.uniform(-9, 9), z+2), '#fff3b0') for _ in range(18)]   # mapa del cielo
def espada(x, y):   # espada antigua clavada en la roca, dentro de un corro de flores
    z = gz(x, y); ringstones(x, y, 25, 40, 12, z-2, 7, ['#c9c4b4', '#b3ae9e', '#dcd7c6'], b=2); B(stone()).add(tr(rock(21, .9, .3), x, y, z+7), '#a8a598'); B(stone()).add(tr(rock(12, .8, .3), x+13, y+10, z+5), '#97948a'); q = lambda t: (x-3+t*16, y+2-t*20, z+18+t*40)
    B(metal()).add(prism(Polygon([(-3, 0), (3, 0), (3, 30), (-3, 30)]), 0, 2, .6), '#e8eef7') if False else B(metal(), True).add(tube([q(0), q(.72)], 3.4, 6), '#e8eef7'); a = q(.72); B(gold(), True).add(tube([(a[0]-11, a[1]-8, a[2]), (a[0]+11, a[1]+8, a[2])], 2.6, 8), '#ffd166'); B(wood(), True).add(tube([a, q(1.02)], 2.4, 8), '#7a2f3f'); B(gloss(), True).add(tr(ball(4, 12), *q(1.06)), '#39d0c0'); sol(x, y, 27); luz(x, y, 120, '160,230,255', .15)
    for i in range(16): a = i*TAU/16; flower(x+math.cos(a)*50, y+math.sin(a)*47, z+7, 5.4, ['#ffffff', '#8fd8ff'][i % 2])
def puente(xa, ya, xb, yb, w):
    n = int((xb-xa)/11)
    for i in range(n): t = (i+.5)/n; B(wood()).add(tr(cbox(10, w, 6, 1.6), xa+(xb-xa)*t, ya, 1+9*math.sin(t*math.pi)), pick(['#c08a4e', '#ad7a42', '#cf9a5c']))
    for s in (-1, 1):
        B(wood(), True).add(tube([(xa+(xb-xa)*t, ya+s*(w/2-2), 18+10*math.sin(t*math.pi)) for t in np.linspace(0, 1, 9)], 3.4, 8), '#8a5a2b'); [B(wood()).add(tr(cbox(6, 6, 24, 1.5), xa+(xb-xa)*t, ya+s*(w/2-2), 3), '#7a4d24') for t in (0, .33, .67, 1)]
        for q in np.linspace(xa, xb, 6): DATA['agua'].append([round(q), round(ya+s*(w/2+3)), 9])
def merienda(x, y):   # merienda campestre con guitarra y cometa
    z = gz(x, y)+2; n = 8; w = 13; a = .28; f = lambda g: tr(g, x, y, z, rot=a)
    for i in range(n):
        for j in range(6): B(cloth()).add(f(tr(cbox(w, w, 2, .4), (i-n/2+.5)*w, (j-2.5)*w, RNG.uniform(-.2, .2))), '#e63946' if (i+j) % 2 else '#fff6ee')
    def guitarra():
        q = unary_union([Point(0, 0).buffer(11), Point(17, 0).buffer(8.4), sbox(4, -6, 14, 6)]).buffer(-2).buffer(2); B(gloss()).add(prism(q, 0, 7, 1.6), '#c9762f'); B(gloss()).add(prism(q.buffer(-2), 6.6, 7.6, .4), '#e8a052'); B(soil()).add(tr(cyl(4, 1, 18, .2), 9, 0, 7.4), '#2a1712'); B(wood()).add(tr(cbox(30, 4, 3, .8), 38, 0, 6.6), '#5b3018'); B(wood()).add(tr(cbox(9, 7, 3, .8), 56, 0, 6.2), '#3b1d10'); B(wood()).add(tr(cbox(2.4, 9, 2, .4), -5, 0, 7.4), '#3b1d10'); [B(metal(), True).add(tube([(-5, e, 9.6), (55, e*.7, 10)], .22, 4), '#f4ead0') for e in (-1.6, -.5, .5, 1.6)]
    grupo(guitarra, x-34, y+4, z+1.5, -.75)
    def cometa(): P_ = [(-20, 0), (0, -15), (26, 0), (0, 15)]; [B(cloth()).add((np.array([(0, 0, 5), (*P_[k], 2), (*P_[(k+1) % 4], 2)]), [[0, 1, 2]]), ['#ff5f8f', '#ffd23f', '#39c5e8', '#7a5fe0'][k]) for k in range(4)]; B(cloth(), True).add(tube([(-20-i*6, math.sin(i*.9)*6, 1.6) for i in range(10)], .7, 5), '#ffffff'); [B(cloth()).add(tr(cbox(7, 3, 1, .4), -26-i*12, math.sin((1+i*2)*.9)*6, 1.6, rot=.8), ['#ff5f8f', '#ffd23f', '#39c5e8'][i % 3]) for i in range(4)]
    grupo(cometa, x+86, y+30, gz(x+86, y+30)+3, -.5)
    B(straw_(), True).add(f(tr(lathe([(1, 0), (12, 0), (14, 11), (12, 12), (11, 4), (1, 3)], 24), 30, -14)), '#c98f45'); B(wood(), True).add(tube([tuple(q) for q in tr((np.array([(30+math.cos(t)*13, -14, 9+math.sin(t)*14) for t in np.linspace(0, math.pi, 12)]), []), x, y, z, rot=a)[0]], 1.2, 6), '#8a5a2b'); [B(gloss(), True).add(f(tr(ball(4.4, 12), 30+p, -14+q, 9)), c) for p, q, c in ((-4, -3, '#d8342f'), (4, -2, '#8bc34a'), (0, 5, '#d8342f'))]
    [(B(gloss(), True).add(f(tr(lathe([(1, 0), (9, 0), (11, 2), (8, 1.4), (1, 1.2)], 24), p, q, 2)), '#ffffff'), [B(gloss(), True).add(f(tr(cyl(6-k*.3, 1.6, 18, .5), p+.4*k, q, 3+k*1.7)), '#e8b26a') for k in range(4)], B(gloss()).add(f(tr(cbox(4, 4, 2, .8), p+1, q, 10)), '#ffe88a')) for p, q in ((14, 20), (38, 18))]   # tortitas
    sol(x-22, y-4, 16); sol(x+28, y-6, 14)
def straw_(): return mat('mimbre', .9, noise=.3, nscale=9, bump=.8, bscale=60)
def valla(P, hueco=None):
    L = LineString(P); n = int(L.length/30)
    for i in range(n+1):
        p = L.interpolate(min(i*30, L.length)); z = gz(p.x, p.y)
        if hueco and math.hypot(p.x-hueco[0], p.y-hueco[1]) < 26: continue
        B(wood()).add(tr(cbox(6.5, 6.5, 24, 1.6), p.x, p.y, z), pick(['#a9753f', '#94642f'])); sol(p.x, p.y, 9)
        if i < n:
            q = L.interpolate(min((i+1)*30, L.length))
            if hueco and math.hypot(q.x-hueco[0], q.y-hueco[1]) < 26: continue
            for h in (10, 19): B(wood(), True).add(tube([(p.x, p.y, z+h+RNG.uniform(-1, 1)), (q.x, q.y, z+h+RNG.uniform(-1, 1))], 2.4, 6), pick(['#b98448', '#a6733a'])); sol((p.x+q.x)/2, (p.y+q.y)/2, 9)
def pozo(x, y):
    z = gz(x, y); ringstones(x, y, 17, 29, 12, z-2, 20, ['#b3b0a4', '#9f9c90', '#c4c1b4'], b=3); B(water('pozo', '#0b3a4c', '#1f6f86', '#9fe0ea')).add(tr((np.array([(math.cos(i*TAU/20)*18, math.sin(i*TAU/20)*18, 6) for i in range(20)]), [list(range(20))]), x, y, z), '#333333'); [B(wood()).add(tr(cbox(5, 5, 46, 1), x+s*25, y, z), '#7a4d24') for s in (-1, 1)]; B(wood(), True).add(tube([(x-27, y, z+40), (x+27, y, z+40)], 3.4, 8), '#a9753f'); B(wood()).add(tr(cyl(7, 11, 12), x+3, y, z+20), '#a9753f'); sol(x, y, 31)
# ---------------------------------------------------------------- cementerio y gruta del músico
def seco(x, y, s, sd):   # árbol muerto retorcido
    R = random.Random(sd); z = gz(x, y); c = '#4a3b4f'
    def rama(p, a, L, r, k):
        P_ = [p]; q = p
        for i in range(4): a += R.uniform(-.45, .45); q = (q[0]+math.cos(a)*L/4, q[1]+math.sin(a)*L/4, q[2]+L*(.16 if k else .2)); P_.append(q)
        B(wood(), True).add(tube(P_, r, 8, r*.42), pick([c, '#574560']))
        if k < 3: [rama(P_[R.choice([2, 3, 4])], a+R.choice([-1, 1])*R.uniform(.5, 1.1), L*.66, r*.5, k+1) for _ in range(2 if k else 3)]
    B(wood(), True).add(tr(lathe([(s*.24, -2), (s*.15, 10), (s*.12, 34)], 10), x, y, z), c); [rama((x, y, z+30), i*TAU/5+R.uniform(-.3, .3), s*.8, s*.1, 0) for i in range(5)]; sol(x, y, max(10, s*.2))
def tumba(x, y, k, a=0, e=1):
    S = pick(['#8f8aa0', '#7d788f', '#a19cb0'])
    def en():
        b = ball(1, 16); B(soil(), True).add((b[0]*np.array([14, 25, 6])+np.array([0, 24, 0]), b[1]), '#4a3a3f'); w, h = 27, 34; inc = RNG.uniform(-.16, .16)
        q = [unary_union([sbox(-4.5, 0, 4.5, 40), sbox(-14, 21, 14, 30)]), Polygon([(-w/2, 0), (w/2, 0), (w/2, h*.6), (w*.35, h*.88), (0, h), (-w*.35, h*.88), (-w/2, h*.6)]), Polygon([(-w/2, 0), (w/2, 0), (w/2, h*.72), (w*.2, h*.6), (w*.05, h*.8), (-w*.2, h*.66), (-w/2, h*.86)]), sbox(-w/2-2, 0, w/2+2, h*.78)][k % 4]
        g = prism(q, 0, 9, 2); V = np.c_[g[0][:, 0], -g[0][:, 1]*math.cos(1.0), g[0][:, 1]*math.sin(1.0)+g[0][:, 2]*.55]; V[:, 1] += g[0][:, 2]*.8; B(stone()).add(tr((V, [f[::-1] for f in g[1]]), rot=inc), S); B(stone()).add(tr(cbox(33, 13, 6, 2), 0, 2, 0), S*.85)
        [flower(q_, 40, 7, 4, c) for q_, c in ((-6, '#c9a0ff'), (0, '#ffffff'), (6, '#ff8fbf'))] if k % 5 == 1 else None; bush(RNG.choice([-16, 16]), 4, 6, 0, cols=('#2c2a4a', '#454170', '#6a639c', '#9a92c8')) if k % 3 == 0 else None
    grupo(en, x, y, gz(x, y), a, e); sol(x, y, 15*e)
def losas(L, w=34):   # sendero de losas viejas
    L = suave(LineString(L)); camino(L, w, ['#8f8aa0', '#7d788f', '#a19cb0', '#6f6a86'], 2, z=2, Lx=22, falta=.07, borde=None, fuera=ROAD.buffer(31))
def cementerio():
    R = random.Random(4); sit = [(gx, gy) for gx in range(330, 850, 72) for gy in (2196, 2270, 2392, 2466)]
    for i, (gx, gy) in enumerate(sit):
        if (gx > 760 and gy < 2300) or i in (3, 9, 18, 25) or math.hypot(gx-560, (gy-2331)*1.1) < 96 or math.hypot(gx-330, gy-2332) < 92: continue
        tumba(gx+R.uniform(-9, 9), gy+R.uniform(-8, 8), R.randint(0, 11), R.uniform(-.34, .34), R.choice([.85, 1, 1.15, 1.45]))
    for x, y in [(1000, 2400), (1066, 2412), (1030, 2474), (915, 2404)]: tumba(x, y, R.randint(0, 11), R.uniform(-.2, .2), 1.1)
    angel(560, 2330); fosa(330, 2332); [vela(px, py) for px, py in [(500, 2292), (620, 2292), (500, 2372), (620, 2372), (905, 2262), (1015, 2262), (372, 2300), (372, 2364), (1090, 2380), (742, 2440), (402, 2226), (690, 2226)]]
    mausoleo(960, 2182); verja([(1150, 2262), (1150, 2130), (262, 2130), (250, 2320), (262, 2526), (700, 2526)]); verja([(792, 2526), (1150, 2526), (1150, 2352)])   # recinto cerrado: un hueco roto al sur y el portón al este, frente al camino
    for y in (2256, 2358):
        z = gz(1150, y); B(stone()).add(tr(cbox(26, 26, 56, 3), 1150, y, z), '#8f8aa0'); B(stone()).add(tr(cbox(32, 32, 8, 2.4), 1150, y, z+56), '#a19cb0'); B(glow(7), True).add(tr(ball(8, 14), 1150, y, z+71), '#8dffb8'); lamp(1150, y, z+88, '#7dffb0', 5); luz(1150, y, 110, '125,255,176', .3); sol(1150, y, 18)
        for i in range(6): q = i*7+4; B(metal(), True).add(tube([(1138-q*.75, y+(1 if y < 2300 else -1)*(14+q*.6), z+2), (1138-q*.75, y+(1 if y < 2300 else -1)*(14+q*.6), z+36-abs(i-2.5)*2)], 1.7, 6), '#2c2738')
    B(metal(), True).add(tube([(1150, 2256, gz(1150, 2256)+64), (1150, 2282, gz(1150, 2256)+82), (1150, 2307, gz(1150, 2256)+88), (1150, 2332, gz(1150, 2256)+82), (1150, 2358, gz(1150, 2256)+64)], 3, 8), '#2c2738')
    losas([(1322, 2300), (1230, 2305), (1100, 2308), (960, 2330), (760, 2332), (638, 2331)]); losas([(482, 2331), (420, 2332), (372, 2332)]); losas([(960, 2316), (960, 2256)], 44)
    for i, (x, y, s) in enumerate([(150, 2190, 74), (130, 2440, 80), (1230, 2470, 66), (1420, 2130, 66), (1960, 2480, 76), (1960, 2170, 56), (875, 2480, 58), (3130, 2200, 66), (3130, 2480, 66), (640, 2090, 50)]): seco(x, y, s, 50+i)
    for x, y in [(1120, 2440), (90, 2310), (1500, 2130), (3110, 2350), (1035, 2226)]: calabaza(x, y, RNG.uniform(13, 18)); calabaza(x+24, y+12, RNG.uniform(9, 12))
    huerto(1690, 2270); coche(1300, 2495+10, -.5) if False else coche(1760, 2495, -.35); semaforo(1868, 2440)
    for x, y in [(1150, 2068), (1345, 2220), (1375, 2400), (1512, 2520), (2010, 2330), (1980, 2080)]: farol(x, y)
def vela(x, y):   # tres velas derretidas en su charquito de cera
    z = gz(x, y)
    for dx, dy, h, r in ((0, 0, 17, 3.6), (7, 4, 10, 3), (-6, 5, 7, 2.8)): B(gloss(), True).add(tr(lathe([(r*1.9, 0), (r*1.2, 1.4), (r, 3), (r*.96, h)], 12), x+dx, y+dy, z), '#f3e6cf'); B(glow(4), True).add(tr(lathe([(.6, 0), (1.9, 2.6), (.2, 8)], 8), x+dx, y+dy, z+h), '#ffb84a')
    lamp(x, y+3, z+30, '#ffae58', 1.3, 5); luz(x, y, 60, '130,86,40', .35); DATA['fuego'].append([x, y-1, 4])
def angel(x, y):   # guardián alado de piedra con espada de luz, en una rotonda de losas al final del paseo
    z = gz(x, y); S = ['#7d7792', '#6d6782', '#8b85a0']; c = '#8b84a6'; [ringstones(x, y, r0, r1, n, z-3, 6, S, off=o) for r0, r1, n, o in ((34, 56, 12, 0), (56, 79, 18, .5))]
    [B(stone()).add(tr(lathe([(r_, 0), (r_, 8), (r_-2, 10)], 8), x, y, z+i*9, rot=math.pi/8), pick(S, .05)) for i, r_ in enumerate((34, 27))]; z += 19; B(stone(), True).add(tr(lathe([(17, 0), (13, 18), (9, 36), (11, 46), (7, 53)], 20), x, y, z), c)
    for s in (-1, 1):   # alas: tres hileras de plumas
        for k, (n, L, w) in enumerate([(9, 60, 6.6), (7, 40, 6), (5, 24, 5)]):
            for i in range(n): a = -.25-1.35*i/(n-1); l = L*(1-.28*abs(i/(n-1)-.4)); B(stone(), True).add(tube([(x+s*7, y-6, z+44+k*4), (x+s*(9+math.cos(a)*l*.6), y-6+math.sin(a)*l*.55, z+50+k*4), (x+s*(9+math.cos(a)*l), y-4+math.sin(a)*l*.8, z+40+k*4)], w, 8, w*.35), pick(['#a39cc0', '#8f88ae', '#b4adcd'], .04))
        B(stone(), True).add(tube([(x+s*9, y, z+45), (x+s*13, y+11, z+38), (x+s*3, y+20, z+38)], 4.4, 10, 3.4), c)
    B(stone(), True).add(tr(ball(8.4, 18), x, y+2, z+62), '#a59ec0'); B(stone(), True).add(tr(lathe([(10, -6), (10.6, 0), (8.4, 6), (.5, 10)], 18), x, y-1, z+62), c); B(gold(), True).add(tr(torus(13, 1.5, 30, 8), x, y, z+74), '#ffd166')
    B(glow(1.8)).add(tr(cbox(4.4, 46, 3, 1), x, y+38, z+34), '#9fe4ff'); B(gold()).add(tr(cbox(20, 4, 4, 1), x, y+16, z+36), '#e8b84a'); lamp(x, y+44, z+56, '#8fd8ff', 1.6, 8); luz(x, y+30, 150, '140,205,255', .08); sol(x, y, 36)
def fosa(x, y):   # tumba abierta: la losa corrida y una luz verde que sale de dentro
    z = gz(x, y); B(stone()).add(prism(sbox(x-32, y-52, x+32, y+52).difference(sbox(x-21, y-41, x+21, y+41)), z-2, z+13, 3), '#8f8aa0'); B(soil()).add(tr(cbox(42, 82, 1, .2), x, y, z+1.4), '#0d1a16'); [B(glow(1.2)).add(tr(cbox(a_, b_, 1, .2), x+c_, y+d_, z+2.4), '#1f9f62') for a_, b_, c_, d_ in ((2, 76, 18, 0), (36, 2, 0, -38), (36, 2, 0, 38))]; B(stone()).add(tr(cbox(50, 92, 8, 2.4), x-33, y+14, z+12, rot=.24), '#a19cb0'); B(stone()).add(tr(cbox(8, 60, 2.4, .8), x-33, y+14, z+19.4, rot=.24), '#7d788f'); B(stone()).add(tr(cbox(34, 8, 2.4, .8), x-30, y-2, z+19.4, rot=.24), '#7d788f')
    [B(cloth(), True).add(tube([(x+14, y-24+i*5, z+8), (x+24, y-26+i*5.4, z+15), (x+31, y-25+i*5.6, z+12)], 1.5, 6, 1), '#e8e4d8') for i in range(4)]; B(cloth(), True).add(tr(ball(5, 10), x+13, y-16, z+7), '#e8e4d8'); lamp(x+12, y+6, z+16, '#5effa0', 1.6, 4); luz(x+10, y, 96, '40,120,74', .35); solcaja(x-10, y, 86, 100)
def huerto(x, y):   # calabazar con su espantapájaros
    for j in range(4):
        yy = y-84+j*50; B(soil(), True).add(tube([(x-130, yy, gz(x, yy)-3), (x+130, yy, gz(x, yy)-3)], 13, 10), '#3f2c3a')
        for i in range(6):
            px, py = x-116+i*46+RNG.uniform(-7, 7), yy+RNG.uniform(-3, 3)
            if j == 1 and i in (2, 3): continue
            calabaza(px, py, RNG.uniform(8, 17)); B(leaf(), True).add(tube([(px-20, py+4, gz(px, py)+2), (px-6, py-9, gz(px, py)+4), (px+16, py+8, gz(px, py)+2)], 1.6, 5), '#5f7a3a'); bush(px+17, py-7, 7, gz(px, py), cols=('#2f4a2a', '#4f7a3a', '#7fae4c', '#b5d874'), leafs=4, dens=.2)
    px, py = x-8, y-34; z = gz(px, py); espantapajaros(px, py+4, z); sol(px, py, 14)
    mapa.valla([(x-160, y-118), (x+160, y-118), (x+160, y+104), (x-160, y+104), (x-160, y-118)], (x-160, y, 34), ('#6d5a72', '#5b4a62'), ('#7d6a82', '#6a5870'))
def espantapajaros(x, y, z):   # camisa azul remendada, brazos en cruz con paja en los puños, sombrero de ala ancha y un cuervo posado
    st = mat('paja', .95, noise=.3, nscale=9, bump=.7, bscale=50); B(wood(), True).add(tube([(x, y+20, z), (x, y-6, z+46)], 3, 8), '#6b4a30'); B(wood(), True).add(tube([(x-46, y-3, z+44), (x+46, y-1, z+40)], 2.6, 8), '#7a5236')
    B(cloth(), True).add(tube([(x, y+30, z+14), (x, y+14, z+30), (x, y-6, z+44)], 15, 18, 11), '#2f6fb0'); [B(cloth(), True).add(tube([(x+s*7, y-3, z+42), (x+s*22, y-1, z+44), (x+s*36, y+2, z+40)], 7.4, 12, 6), '#3a7cc0') for s in (-1, 1)]; [B(cloth(), True).add(tube([(x+s*7, y+30, z+14), (x+s*9, y+44, z+4)], 7, 10, 6), '#7a4a2c') for s in (-1, 1)]
    for px, py, pz in [(x-37, y+2, z+40), (x+37, y+2, z+40), (x-9, y+45, z+4), (x+9, y+45, z+4)]:
        for _ in range(12): a = RNG.uniform(0, TAU); d = 1 if px > x else -1; B(st, True).add(tube([(px, py, pz), (px+(d*9 if pz > 20 else math.cos(a)*4)+math.cos(a)*3, py+(6 if pz < 20 else 0)+math.sin(a)*5, pz+RNG.uniform(-3, 3))], .9, 4, .4), pick(['#e6c35a', '#f3d98a']))
    B(cloth()).add(tr(cbox(8, 8, 1.4, .3), x+4, y+15, z+45, rot=.3), '#d8433f'); B(cloth()).add(tr(cbox(7, 7, 1.4, .3), x-5, y+4, z+50, rot=-.2), '#e8b23a'); calabaza_(x, y-14, z+52, 13); [B(soil(), True).add(tr(ball(2.4, 8), x+s*5, y-4, z+59), '#2a1512') for s in (-1, 1)]
    B(st, True).add(tr(lathe([(24, 0), (23, 2), (12, 4), (10.4, 13), (7, 17), (.5, 18)], 26), x+1, y-20, z+60, tilt=('X', .35)), '#e2bd62'); B(cloth(), True).add(tr(torus(12, 2.2, 26, 8), x+1, y-21, z+65, tilt=('X', .35)), '#a8323a')
    cx, cy, cz = x+27, y-6, z+52; q = ball(1, 16); B(gloss(), True).add(tr((q[0]*np.array([9, 5.4, 5.4]), q[1]), cx, cy, cz, rot=.5), '#2a2f45'); B(gloss(), True).add(tr(ball(4.6, 12), cx+8, cy+4, cz+4), '#353b56'); B(gloss(), True).add(tube([(cx+11, cy+6, cz+4), (cx+18, cy+9, cz+3)], 2, 6, .4), '#e8a23a'); B(cloth(), True).add(tube([(cx-6, cy-3, cz), (cx-17, cy-9, cz-1)], 3.4, 7, 2), '#20243a')
def calabaza_(x, y, z, r): n = 48; g = ball(r, n); a = np.arctan2(g[0][:, 1], g[0][:, 0]); B(gloss(), True).add(tr((g[0]*np.c_[1+.1*np.abs(np.sin(a*5)), 1+.1*np.abs(np.sin(a*5)), np.full(len(a), .9)], g[1]), x, y, z), '#e8761c')
def oxido(): return mat('oxido', .7, metal=.35, noise=.45, nscale=5, bump=.4, bscale=30, ao=.6)
def coche(x, y, a):   # restos de una época olvidada: un coche medio enterrado
    def en():
        q = rrect(-62, -29, 62, 29, 13); B(oxido()).add(prism(q, -8, 17, 5), '#4f8a86'); B(oxido()).add(prism(rrect(-34, -24, 26, 24, 9), 14, 33, 6), '#6aa39e'); B(gloss()).add(prism(rrect(-29, -19, -23, 19, 2), 24, 34.5, 1), '#18222c'); B(gloss()).add(prism(rrect(12, -20, 24, 20, 3), 20, 32, 1), '#18222c'); B(oxido()).add(prism(rrect(32, -20, 56, 20, 5), 15, 19, 1.5), '#8a5233')
        [B(gloss(), True).add(tr(ball(5, 12), 60, s*18, 8), '#ffe9b0') for s in (-1, 1)]; [B(soil(), True).add(tr(tr(torus(9, 5, 20, 8), 0, 0, 0, tilt=('X', math.pi/2)), q_, s*29, 1), '#1d1a22') for q_ in (-38, 38) for s in (-1, 1)]
        for px, py, r_, c in [(-44, 6, 10, '#d8433f'), (-52, -9, 7, '#e8a23a'), (44, -8, 8, '#d8433f'), (-6, -14, 6, '#e8a23a')]: B(cloth(), True).add(tr(lathe([(r_*.35, 0), (r_*.3, r_*1.3)], 8), px, py, 16), '#e6dcd0'); B(gloss(), True).add(tr(lathe([(r_, r_), (r_*.95, r_*1.35), (r_*.55, r_*1.8), (.4, r_*1.95)], 16), px, py, 16), c)
        bush(-20, 26, 13, 0, cols=('#2c2a4a', '#454170', '#6a639c', '#9a92c8')); bush(52, 24, 11, 0, cols=('#2c2a4a', '#454170', '#6a639c', '#9a92c8'))
    grupo(en, x, y, gz(x, y), a, 1.05); solcaja(x, y, 126, 60, a)
def semaforo(x, y):   # semáforo caído
    z = gz(x, y); B(oxido(), True).add(tube([(x-46, y+22, z+3), (x+18, y-10, z+7)], 4, 8), '#6b6f78'); B(oxido()).add(tr(cbox(44, 19, 14, 3), x+38, y-20, z+2, rot=-.46), '#d9a02e'); [(B(gloss(), True).add(tr(cyl(6, 2, 16, .5), x+38+q*.9, y-20-q*.45, z+16), c)) for q, c in ((-14, '#c23a34'), (0, '#e8b23a'), (14, '#3fae6a'))]; solcaja(x, y, 110, 16, -.46)
def calabaza(x, y, r):
    z = gz(x, y); n = 48; g = ball(r, n); a = np.arctan2(g[0][:, 1], g[0][:, 0]); V = g[0]*np.c_[1+.1*np.abs(np.sin(a*5)), 1+.1*np.abs(np.sin(a*5)), np.full(len(a), .78)]; B(gloss(), True).add(tr((V, g[1]), x, y, z+r*.6), '#e8761c'); B(wood(), True).add(tube([(x, y, z+r*1.2), (x+3, y-2, z+r*1.6)], 2.6, 6, 1.6), '#5b6b2a'); sol(x, y, r)
def farol(x, y): z = gz(x, y); B(metal(), True).add(tr(cyl(3, 52, 8, 1), x, y, z), '#2a2434'); B(stone()).add(tr(cyl(9, 7, 8, 2), x, y, z), '#5b5570'); B(glow(9), True).add(tr(ball(7, 14), x, y, z+58), '#8dffb8'); [B(metal(), True).add(tube([(x+math.cos(a)*8, y+math.sin(a)*8, z+50), (x+math.cos(a)*9, y+math.sin(a)*9, z+60), (x, y, z+69)], 1.2, 5), '#2a2434') for a in (.5, 2.1, 3.6, 5.2)]; lamp(x, y, z+66, '#7dffb0', 5); sol(x, y, 8); luz(x, y, 95, '125,255,176', .3)
def verja(P):
    L = LineString(P); n = int(L.length/13)
    for i in range(n+1):
        p = L.interpolate(min(i*13, L.length)); z = gz(p.x, p.y)
        if i % 8 == 0: B(stone()).add(tr(cbox(15, 15, 34, 2.5), p.x, p.y, z), '#7d788f'); B(stone(), True).add(tr(ball(6.5, 12), p.x, p.y, z+38), '#a19cb0')
        else: B(metal(), True).add(tr(lathe([(1.7, 0), (1.7, 26), (3, 28), (.4, 35)], 6), p.x, p.y, z), '#2c2738')
        if i % 2 == 0: sol(p.x, p.y, 9)
    for h in (9, 23): B(metal(), True).add(tube([(*L.interpolate(min(i*26, L.length)).coords[0], gz(*L.interpolate(min(i*26, L.length)).coords[0])+h) for i in range(int(L.length/26)+2)], 1.6, 6), '#2c2738')
def mausoleo(x, y):
    z = gz(x, y); S = ['#8f8aa0', '#7d788f', '#a19cb0', '#868199']
    for i in range(3): B(stone()).add(tr(cbox(168-i*16, 134-i*16, 7, 2), x, y, z+i*6), pick(S, .04))
    gable(x-56, y-44, x+56, y+34, z+62, 30, cols=('#6f6a86', '#625d78', '#7d7894', '#575270'), over=10, tile=16, ridge='#4b4663', walls='#a19cb0'); [B(stone(), True).add(tr(lathe([(9, 0), (9, 5), (6.4, 8), (6, 46), (9, 50), (9, 54)], 14), x+q, y+50, z+18), '#b3aec4') for q in (-48, -18, 18, 48)]; B(stone()).add(tr(cbox(122, 20, 9, 2.4), x, y+50, z+72), '#a19cb0'); B(glow(4)).add(tr(cbox(22, 3, 30, 1), x, y+36, z+18), '#5effa0'); lamp(x, y+52, z+30, '#5effa0', 9); [sol(x+q, y-4, 48) for q in (-24, 24)]; [sol(x+q, y+46, 14) for q in (-48, -24, 0, 24, 48)]; luz(x, y+60, 120, '94,255,160', .25)
def irreg(p, a, b, sd, paso=34):   # contorno natural: cada punto se desplaza entre a y b hacia fuera
    c = np.array(p.exterior.segmentize(paso).coords[:-1]); q = np.array(p.centroid.coords[0]); d = np.roll(c, -1, 0)-np.roll(c, 1, 0); d /= np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-6); n = np.c_[d[:, 1], -d[:, 0]]; n *= np.sign(np.sum(n*(c-q), 1))[:, None]; R = random.Random(sd); o = np.array([R.uniform(a, b) for _ in c]); o = (o+np.roll(o, 1)*.6+np.roll(o, -1)*.6)/2.2; return Polygon(c+n*o[:, None]).buffer(-9).buffer(18).buffer(-9)
def cueva():   # paredón de roca con la casa del músico dentro, agua turquesa, setas y cristales
    x, y, w, h, d0, d1 = CAVE; T = 70; ext = sbox(x, y, x+w, y+h); ins = irreg(rrect(x+T-4, y+T-4, x+w-T+4, y+h-T+4, 90), -46, 0, 3, 78); boca = sbox(x-130, d0+2, x+T+40, d1-2); rio = suave(LineString([(2790, 1945), (2868, 2010), (2890, 2070), (2896, 2160), (2880, 2300)])).buffer(21); pared = irreg(ext.buffer(4), -8, 118, 8, 118).buffer(-20).buffer(20).difference(ins).difference(boca); shapely.prepare(pared)
    def hf(X, Y):
        e = shapely.distance(shapely.boundary(pared), shapely.points(X, Y)); inn = shapely.contains_xy(pared, X, Y); return np.where(inn, 4+(92*np.clip(e/20, 0, 1)**.6+62*np.clip((e-14)/60, 0, 1))*(1+.3*fnoise(X, Y, .02, 61)+.14*fnoise(X, Y, .055, 64)-.16*np.exp(-(fnoise(X, Y, .024, 67, 2)/.07)**2)), 4-e*2.4)
    def cf(X, Y, Z): t = np.clip(Z/140+fnoise(X, Y, .03, 62)*.25+fnoise(X, Y, .11, 68, 3)*.2, 0, 1); c = ramp(t, [(0, '#241c36'), (.45, '#4e4168'), (.8, '#766790'), (1, '#9a8ca8')])*(1-.5*np.exp(-(fnoise(X, Y, .024, 67, 2)/.05)**2))[..., None]; m = np.clip((fnoise(X, Y, .017, 63)-.12)*4, 0, .8)[..., None]*(Z > 95)[..., None]; return c*(1-m)+lin('#4c7a4e')*m
    terrain(x-120, y-120, x+w+120, y+h+120, 3, hf, cf, mat('rocon', .9, noise=.34, nscale=6, bump=1, bscale=26, ao=.9), smooth=True, mask=lambda X, Y: hf(X, Y) > -22)
    for px, py in dispersa(pared.buffer(-10), 420, 15, 88):   # musgo y cascajo: la roca se lee tan nítida como el prado
        z_ = float(hf(np.array([px]), np.array([py]))[0]); g_ = float(fnoise(np.array([px]), np.array([py]), .017, 63)[0])
        if g_ > .08: [B(leaf()).add((np.array([(px+q, py+u, z_-1), (px+q+3, py+u, z_-1), (px+q+RNG.uniform(-5, 8), py+u-RNG.uniform(4, 11), z_+RNG.uniform(5, 10))]), [[0, 1, 2]]), pick(['#4c7a4e', '#6a9c5a', '#8fc070', '#35603f'])) for q, u in [(RNG.gauss(0, 13), RNG.gauss(0, 13)) for _ in range(26)]]
        else: [B(stone()).add(tr(rock(RNG.uniform(3, 8), .8), px+RNG.gauss(0, 11), py+RNG.gauss(0, 11), z_), pick(['#6d6288', '#8a7da6', '#5b5176', '#a294b8'], .08)) for _ in range(2)]
    for i, (px, py) in enumerate(dispersa(pared.buffer(-16), 300, 28, 8)):   # la meseta tiene vida: mata, helecho, roca o seta
        z_ = float(hf(np.array([px]), np.array([py]))[0]); k = RNG.random(); den = float(fnoise(np.array([px]), np.array([py]), .011, 66, 2)[0])
        if den < -.2: continue   # hay claros: la vegetación crece a corros
        if k < .5: bush(px, py, RNG.uniform(7, 14)+den*46, z_-3, cols=RNG.choice([('#26442f', '#3a6a40', '#5f9a52', '#9ccc74'), ('#23404a', '#34656a', '#569a8c', '#96d4b0'), ('#3a2f5a', '#5a4a86', '#8672b4', '#c0aae0')]), leafs=RNG.uniform(4, 6.4), dens=.09)
        elif k < .7: s_ = RNG.uniform(9, 20); B(stone()).add(tr(rock(s_, .8), px, py, z_+2), pick(['#6d6288', '#7f7399', '#93849f'], .08))
        elif k < .84: r = RNG.uniform(5, 9); B(cloth(), True).add(tr(lathe([(r*.4, -4), (r*.3, r*1.2)], 10), px, py, z_), '#e6dcf2'); B(gloss(), True).add(tr(lathe([(r, r), (r*.93, r*1.35), (r*.55, r*1.75), (.4, r*1.9)], 18), px, py, z_), RNG.choice(['#c24f98', '#7a4fc8', '#d8a23a']))
    for t in np.arange(0, pared.boundary.length, 52):   # derrubios al pie, por fuera y por dentro
        q = pared.boundary.interpolate(t); s_ = RNG.uniform(8, 22)
        if not boca.buffer(26).contains(q) and rio.distance(q) > 26: [B(stone()).add(tr(rock(s_*e, .75), q.x+RNG.uniform(-13, 13), q.y+RNG.uniform(-13, 13), 3), pick(['#5b5176', '#6d6288', '#7f7399'], .08)) for e in (1, .55)]
    for s_ in (-1, 1): [B(stone()).add(tr(rock(r_, 1.1), 2866+s_*dx, 1994+dy, 12), pick(['#5b5176', '#6d6288'], .08)) for dx, dy, r_ in ((34, 4, 21), (44, 26, 24), (22, 20, 15))]
    for bx, by, s_ in ((2864, 1998, 1), (2894, 2094, -1)):   # bocas por las que el río se cuela bajo la roca y vuelve a salir
        slab(irreg(shapely.affinity.scale(Point(bx, by).buffer(27), 1, .62), -2, 3, 5, 12), 60, 118, '#07050e', soil(), .2); [B(stone()).add(tr(rock(RNG.uniform(10, 16), .9), bx+math.cos(a)*32, by-s_*4+math.sin(a)*19*s_, 112, rot=a), pick(['#5b5176', '#6d6288', '#7f7399'], .08)) for a in np.linspace(.35, math.pi-.35, 8)]; [B(gloss(), True).add(tr(ball(RNG.uniform(1.6, 3.4), 8), bx+RNG.gauss(0, 11), by-s_*(20+abs(RNG.gauss(0, 6))), 2), '#e6f6fa') for _ in range(18)]
    for qx, qy, qr in ((2384, 1990, 30), (2350, 1996, 20), (2416, 1996, 18)): bush(qx, qy, qr, 40, cols=('#26442f', '#3a6a40', '#5f9a52', '#9ccc74'), leafs=6, dens=.09)
    solmasa(pared.difference(unary_union([sbox(x-4, y-4, x+w+4, y+T-6), sbox(x-4, y+h-T+6, x+w+4, y+h+4), sbox(x+w-T+6, y, x+w+4, y+h), sbox(x-4, y, x+T-6, d0), sbox(x-4, d1, x+T-6, y+h)])).buffer(-3), 20)
    dentro = ins.union(sbox(x+4, d0+2, x+T+40, d1-2)); cobbles(dentro.difference(rio), 46, -4, 7, ['#4a4260', '#544b6c', '#413a56', '#5c5376'], 5, 3); slab(ins.buffer(6).union(sbox(x+4, d0+2, x+T+40, d1-2)).difference(rio.buffer(-3)), -8, -3, '#231c33', soil())
    for yy in (d0-12, d1+12):   # la boca: dos pilares de roca con farolillos
        [B(stone()).add(tr(rock(RNG.uniform(20, 31), 1.2), x+q, yy+RNG.uniform(-8, 8), 10+abs(q)*.2, rot=q), pick(['#5b5176', '#6d6288', '#7f7399'], .08)) for q in (-26, -2, 22, 46)]; lantern(x-66, yy+(4 if yy > 2290 else -4), 44, '#d9b4ff'); sol(x-66, yy, 9); sol(x-26, yy, 24); luz(x-44, yy, 110, '190,150,255', .2)
    cr = rio.intersection(ins.buffer(8)); hoyo(rio); pool(cr.buffer(4), -4, mat('turq', .05, noise=.12, nscale=5, ao=0, emit=.1, coat=1), 18); poza(cr.buffer(-4), 'cueva'); [B(stone()).add(tr(rock(RNG.uniform(7, 12), .7), *q.coords[0], 2), pick(['#6d6288', '#5b5176'])) for q in [cr.exterior.interpolate(t) for t in np.arange(0, cr.exterior.length, 19)]]; [DATA['agua'].append([round(q[0]), round(q[1]), 20]) for q in [(2892, 2105), (2895, 2140), (2896, 2172), (2893, 2205), (2889, 2240), (2884, 2275), (2880, 2310)]]; [nata(2890+RNG.uniform(-17, 17), RNG.uniform(2112, 2136), RNG.uniform(-6, 8), RNG.uniform(3, 6)) for _ in range(26)]
    ag = irreg(unary_union([Point(2880, 2395).buffer(74), Point(2790, 2425).buffer(48), Point(2935, 2335).buffer(48)]).buffer(40).buffer(-40), -8, 8, 9).intersection(ins.buffer(-6)); slab(ag.buffer(10).difference(ag), -4, 6, '#6d6288', stone(), 3); pool(ag, 4.6, mat('turq', .05, noise=.12, nscale=5, ao=0, emit=.1, coat=1), 62); [B(cloth(), True).add(tr(cyl(RNG.uniform(2.4, 5.5), .8, 12, .2), q_.x, q_.y, 5.5+RNG.random()*2.5), '#d9fff6') for q_ in [Point(2880+RNG.gauss(0, 15), 2330+abs(RNG.gauss(0, 13))) for _ in range(30)] if ag.buffer(-9).contains(q_)]; recolor('turq', lambda c: c[:, :1]**2.6*lin('#58dcca')+(1-c[:, :1]**2.6)*lin('#062c4c')); poza(ag.buffer(-4), 'cueva'); lamp(2850, 2390, 70, '#3ff0e0', 7, 20); luz(2860, 2400, 210, '70,230,220', .15)
    for q in ag.buffer(-14).segmentize(34).exterior.coords: DATA['agua'].append([round(q[0]), round(q[1]), 18])
    ln = ag.exterior
    for i in range(int(ln.length/21)): p = ln.interpolate(i*21+RNG.uniform(-5, 5)); B(stone()).add(tr(rock(RNG.uniform(8, 15), .7), p.x, p.y, 4), pick(['#6d6288', '#5b5176', '#7f7399'], .08))
    ln = ins.exterior
    for i in range(int(ln.length/40)):   # estalagmitas y derrumbes al pie de la pared
        p = ln.interpolate(i*40+RNG.uniform(-14, 14))
        if boca.buffer(20).contains(p): continue
        s_ = RNG.uniform(9, 22); c_ = pick(['#5b5176', '#6d6288', '#4d4467'], .08); B(stone()).add(tr(rock(s_, .8), p.x, p.y, 4), c_) if i % 3 else B(stone()).add(tr(lathe([(s_*.8, 0), (s_*.55, s_*.9), (s_*.3, s_*2), (1, s_*3.1)], 8), p.x, p.y, 2), c_)
    bote(2835, 2385)
    # la casa: tejado granate, porche, lámpara y el bajo-hacha apoyado
    hx, hy = 2710, 2215
    for i in range(20): B(wood()).add(tr(cbox(11, 152, 8, 1.6), hx-114+i*12, hy+8, 1), pick(['#9b86a8', '#8a7699', '#ab96b6']))
    gable(hx-86, hy-52, hx+58, hy+42, 60, 46, cols=('#8e2f4f', '#7d2745', '#a03a5b', '#6e213c'), over=10, tile=13, ridge='#561830', walls='#c9b3d6'); gable(hx+44, hy-22, hx+106, hy+44, 44, 30, cols=('#8e2f4f', '#7d2745', '#a03a5b', '#6e213c'), over=8, tile=12, ridge='#561830', walls='#c9b3d6'); B(stone()).add(tr(cbox(20, 20, 116, 3), hx-50, hy-26), '#6a5f86')
    B(glow(5)).add(tr(cbox(24, 3, 24, 1), hx-40, hy+43, 16), '#ffcf70'); B(wood()).add(tr(cbox(24, 4, 40, 1), hx+4, hy+43, 8), '#5b1f2f'); lamp(hx-40, hy+70, 40, '#ffc070', 16); luz(hx-30, hy+70, 170, '255,190,110', .2); piano(hx+78, hy+84); [B(cloth(), True).add(tr(lathe([(14, 0), (16, 8), (13, 15)], 18), hx-92, hy+64, 9), '#a0406a'), B(gold(), True).add(tr(torus(15.6, 1.6, 28, 8), hx-92, hy+64, 16), '#e8b84a'), B(cloth(), True).add(tr(ball(3.4, 10), hx-92, hy+64, 24), '#e8b84a')]
    for i in range(4): B(wood()).add(tr(cbox(52, 10, 9-i*2, 1.5), hx+4, hy+90+i*10, 0), '#8a7699')
    [sol(hx+q, hy-4, 50) for q in (-44, 0, 26)]; [sol(hx+q, hy+12, 36) for q in (74, )]
    for cx, cy, n in [(2330, 2196, 5), (2560, 2442, 5), (2372, 2440, 4), (2478, 2188, 4)]:   # setas de luz y cristales
        for i in range(n):
            a_ = i*TAU/n+cx; px, py = cx+math.cos(a_)*(30 if i else 0), cy+math.sin(a_)*(20 if i else 0); r = [19, 13, 10, 12, 8][i]; c, c2 = [('#2f8fc4', '#9ff4ff'), ('#7a4fc8', '#dcc0ff'), ('#c24f98', '#ffc4ea')][int(cx+i) % 3]; B(cloth(), True).add(tr(lathe([(r*.4, 0), (r*.28, r*1.3)], 12), px, py, 2), '#e6dcf2'); B(gloss(), True).add(tr(lathe([(r*.98, r*1.1), (r, r*1.3), (r*.9, r*1.62), (r*.6, r*1.95), (r*.1, r*2.1)], 28), px, py, 2), c); B(gloss(), True).add(tr(torus(r*.95, r*.08, 30, 8), px, py, 2+r*1.2), mix(c, lin('#1a1230'), .35)); [B(glow(1.3), True).add(tr((ball(1, 10)[0]*np.array([r*.13*q, r*.13*q, r*.06]), ball(1, 10)[1]), px+math.cos(k*2.4+a_)*r*d, py+math.sin(k*2.4+a_)*r*d, 2+r*z_), c2) for k, (d, z_, q) in enumerate([(.1, 2.1, 1.3), (.42, 2.03, 1), (.5, 1.98, .8), (.66, 1.84, 1.1), (.72, 1.77, .7), (.8, 1.66, 1)])]; lamp(px, py, r*3.6+6, c2, .8, 8); 
        luz(cx, cy, 110, '170,140,255', .2); sol(cx, cy, 20)
    for i in range(16): B(stone()).add(tr(rock(RNG.uniform(9, 17), .3), 2150+i*7+RNG.uniform(-6, 6), 2285+RNG.uniform(-34, 34), 1), pick(['#8f8aa0', '#6f6a86', '#5c5376'], .08))   # el camino se deshace en losas sueltas
    # las paredes de siempre (colisión)
    wall(x, y, w, T); wall(x, y+h-T, w, T); wall(x+w-T, y, T, h); wall(x, y, T, d0-y); wall(x, d1, T, y+h-d1)
def recolor(name, f):
    for k, b in BS.items():
        if k[0] == name: b.C = [f(c) for c in b.C]
def bote(x, y):   # barquita amarrada en el agua
    h = Polygon([(-36, 0), (-22, -13), (12, -14), (38, 0), (12, 14), (-22, 13)]).buffer(3); B(wood()).add(tr(prism(h, 0, 11, 3), x, y, 4, rot=.5), '#6b4a7a'); B(wood()).add(tr(prism(h.buffer(-5), 10, 12, 1), x, y, 4, rot=.5), '#3f2a4c'); [B(wood()).add(tr(tr(cbox(7, 24, 4, 1), q, 0, 12), x, y, 4, rot=.5), '#a989bb') for q in (-14, 8)]
def piano(x, y):   # piano de cola en el porche, con teclas de luz
    def en():
        q = Polygon([(-24, 0), (-24, 34), (-17, 46), (-7, 45), (0, 34), (9, 25), (24, 21), (24, 0)]).buffer(-3).buffer(3); B(gloss()).add(prism(q, 13, 26, 2), '#2a1f3f'); B(gloss()).add(prism(q.buffer(-4).intersection(sbox(-40, 9, 40, 60)), 25, 27, .6), '#c9963f'); [B(metal(), True).add(tube([(-18+i*4.4, 10, 28), (-18+i*2.2, 40-i*2, 28)], .3, 4), '#f4e2b0') for i in range(9)]
        B(glow(1.4)).add(tr(cbox(44, 7, 2, .5), 0, 3, 25.5), '#f4f8ff'); [B(gloss()).add(tr(cbox(1.7, 4, 2, .3), -19+i*3.2, 4.4, 27), '#15101f') for i in range(13) if i % 7 not in (2, 6)]; [B(gloss(), True).add(tr(cyl(2.4, 14, 10, .4), *p), '#1d152c') for p in ((-20, 6), (20, 6), (-14, 38))]; B(cloth(), True).add(tr(cyl(8, 9, 20, 2), 0, -14, 0), '#a0406a'); B(gold(), True).add(tr(torus(7.4, 1, 22, 6), 0, -14, 9), '#e8b84a')
    grupo(en, x, y, 3, .35, 1.05); sol(x-6, y+18, 25); lamp(x, y-6, 48, '#cfa8ff', 4)
# ---------------------------------------------------------------- reino de fuego
def fuego():
    fx, fy = FIRE; lv = lava(scale=1.25, k=1.5, crust='#3a100a', hot='#ff6a14', core='#ffc552'); isla = circle(fx, fy, 186, 80); lago = Polygon([(fx+math.cos(a)*(292+16*math.sin(a*5)+11*math.sin(a*9+1)), fy+math.sin(a)*(250+14*math.sin(a*6+2))) for a in np.linspace(0, TAU, 120, endpoint=False)]); canal = [suave(LineString(P_)).buffer(r) for P_, r in [([(1330, 2860), (1180, 2790), (1050, 2830), (900, 2760), (760, 2800), (620, 2920), (430, 2900), (260, 2990), (-20, 2960)], 34), ([(1870, 2880), (2020, 2800), (2180, 2830), (2330, 2740), (2520, 2780), (2700, 2900), (2900, 2860), (3220, 2950)], 34)]]
    lagos = [irreg(Point(560, 2700).buffer(46), -10, 16, 5, 22), Point(2740, 3080).buffer(78).union(Point(2830, 3050).buffer(54)), Point(980, 3060).buffer(76).union(Point(900, 3100).buffer(56)), irreg(Point(2420, 3010).buffer(48), -10, 16, 6, 22), irreg(Point(262, 2752).buffer(48), -10, 16, 7, 22)]; R = unary_union([lago, *canal, *lagos]).buffer(-8).buffer(8); hoyo(R)
    poza(R.buffer(-23).difference(circle(fx, fy, 206)).difference(sbox(fx-62, fy-330, fx+62, fy)).difference(unary_union([Point(x0, y0).buffer(62) for x0, y0, a in PUENTES_F])), 'lava')
    for p in polys(R): B(lv).add(tapa(p.buffer(8), -14), '#ff7a18')
    for p in polys(R):
        ln = p.exterior
        for i in range(int(ln.length/19)): q = ln.interpolate(i*19+RNG.uniform(-5, 5)); s = RNG.uniform(10, 19); B(stone()).add(tr(rock(s, .8), q.x, q.y, -4), pick(['#3a201c', '#4a2820', '#2c1815', '#5a3026']))
    for cx, cy, r, e in [(fx-240, fy, 6, 60), (fx+240, fy, 6, 60), (fx, fy+215, 6, 60), (560, 2700, 6, 26), (2770, 3070, 6, 40), (950, 3075, 6, 40), (2420, 3010, 6, 26), (1050, 2830, 6, 26), (640, 2900, 6, 26), (300, 2980, 6, 26), (2200, 2820, 6, 26), (2620, 2840, 6, 26), (3000, 2880, 6, 26), (240, 2720, 6, 26)]: lamp(cx, cy, 46, '#ff6a1c', e*.3, 24); luz(cx, cy, 200 if e < 50 else 300, '205,70,18', .25)
    # islote con el palacio de fuego
    slab(isla, -14, 4, '#3a1f1b', stone(), 5); [ringstones(fx, fy, r, r+22, int(r*.2), 3, 5, ['#4b2a24', '#5a322a', '#40231e', '#663a2f'], off=(k % 2)*.5) for k, r in enumerate(range(118, 184, 22))]
    palacio(fx, fy)
    B(stone()).add(prism(sbox(fx-42, fy-272, fx+42, fy-160), -12, 5, 3), '#4b2a24'); ashlar(sbox(fx-40, fy-276, fx+40, fy-172), 17, 20, 34, 4, 5, ['#6a3a30', '#5a322a', '#7a463a'])
    for sx in (-1, 1): [B(stone()).add(tr(cbox(13, 24, 22, 3), fx+sx*46, fy-268+i*31, 0), pick(['#4b2a24', '#5a322a'])) for i in range(4)]; brazier(fx+sx*52, fy-292, 17, 34); sol(fx+sx*52, fy-292, 18); luz(fx+sx*52, fy-292, 130, '190,95,30', .5)
    for q in isla.buffer(24).segmentize(30).exterior.coords:
        if not (abs(q[0]-fx) < 60 and q[1] < fy): DATA['agua'].append([round(q[0]), round(q[1]), 20])
    for g in polys(R):
        for off in (22, 60):
            b = g.buffer(-off)
            for bb in polys(b):
                for q in bb.exterior.segmentize(38).coords:
                    if math.hypot(q[0]-fx, q[1]-fy) > 205 and not (abs(q[0]-fx) < 66 and q[1] < fy): DATA['agua'].append([round(q[0]), round(q[1]), 24])
    for x0, y0, a in PUENTES_F:
        for i in range(7): t = i/6-.5; B(stone()).add(tr(cbox(17, 62, 9, 3), x0+math.cos(a)*t*108, y0+math.sin(a)*t*108, 2+5*math.cos(t*math.pi), rot=a), pick(['#6a3a30', '#5a322a', '#7a463a']))
        for t in (-.55, .55):
            for s in (-1, 1): px, py = x0+math.cos(a)*t*108-math.sin(a)*s*36, y0+math.sin(a)*t*108+math.cos(a)*s*36; B(stone()).add(tr(lathe([(10, 0), (8, 26), (11, 30), (3, 40)], 6), px, py, 0), '#4b2a24'); sol(px, py, 11)
    DATA['agua'][:] = [q for q in DATA['agua'] if not any(abs((q[0]-x0)*math.cos(a)+(q[1]-y0)*math.sin(a)) < 74 and abs(-(q[0]-x0)*math.sin(a)+(q[1]-y0)*math.cos(a)) < 46 for x0, y0, a in PUENTES_F)]
    for x, y, s in [(150, 2608, 56), (232, 2632, 40), (196, 2668, 28), (3060, 2700, 58), (2976, 2728, 40), (3120, 2776, 42), (2560, 3140, 56), (2478, 3154, 40), (2642, 3160, 38), (340, 3130, 52), (424, 3154, 34), (262, 3156, 36), (1950, 3110, 44), (2022, 3136, 30)]: columnas(x, y, s)
    for x, y, a, k in [(1190, 3075, -.5, 0), (1130, 2650, 2.3, 1), (2230, 3100, 3.6, 0), (2010, 2662, 1.9, 1), (3090, 3050, 3.1, 0), (760, 2650, 1.4, 0)]: choza(x, y, a, k)
    dragon(640, 3080)
    for x, y in [(880, 2920), (1960, 2960), (420, 2680), (2880, 2690), (90, 3060), (1330, 3150), (2720, 2680), (3170, 2900), (1880, 2650)]: [B(stone()).add(tr(rock(s_, .8), x+dx, y+dy, gz(x+dx, y+dy)+s_*.2, rot=dx), pick(['#5a322a', '#40231e', '#6f4236', '#2c1815'])) for s_, dx, dy in ((25, 0, 0), (15, 27, 10), (10, -20, 16))]; sol(x, y, 23); sol(x+27, y+10, 13)
    for x, y, s in [(380, 2790, 60), (800, 2990, 50), (2280, 2920, 58), (2960, 3010, 62), (2130, 2690, 44), (985, 2690, 46)]: seco(x, y, s, 900+x)
    for x, y in [(1440, 2640), (1760, 2640), (1300, 2760), (1905, 2760), (480, 2990), (2640, 2990)]: brazier(x, y, 15, 32); sol(x, y, 16); luz(x, y, 130, '190,95,30', .5)
PUENTES_F = [(1050, 2830, 1.57), (520, 2912, 1.4), (2180, 2826, 1.57), (2620, 2838, 2.1)]
def tapa(p, z): t = [q for q in shapely.constrained_delaunay_triangles(p).geoms]; V, F = [], []; [(F.append([len(V), len(V)+1, len(V)+2]), V.extend([(a, b, z) for a, b in (lambda c: c if (c[1][0]-c[0][0])*(c[2][1]-c[0][1])-(c[1][1]-c[0][1])*(c[2][0]-c[0][0]) > 0 else c[::-1])(list(q.exterior.coords)[:3])])) for q in t]; return np.array(V), F
def columnas(x, y, s):   # columnas de basalto
    R = s; r = s*.27
    for i in range(-3, 4):
        for j in range(-3, 4):
            px, py = x+(i+(j % 2)*.5)*r*1.74, y+j*r*1.5; d = math.hypot(px-x, py-y)
            if d < R: B(stone()).add(tr(lathe([(r*.98, 0), (r*.98, h_ := (R-d)*.9+RNG.uniform(6, 26)), (r*.86, h_+3)], 6), px, py, -3, rot=math.pi/6), pick(['#4a2b28', '#3b211f', '#5c3730', '#6b433a'], .1))
    sol(x, y, s*.95)
def aguja(x, y, r, z, h, cr=0):   # tejado de lascas de obsidiana: gajos facetados con las juntas al rojo
    n = 9 if r > 40 else 7; top = 15 if cr else 2.5; B(glow(1.5)).add(tr(lathe([(r*.9, 0), (top*.9, h-3)], n), x, y, z), '#ff6a1c')
    for i in range(n):
        for k, (u, v) in enumerate([(0, .46), (.42, .78), (.74, 1)] if r > 30 else [(0, .56), (.5, 1)]):
            a0, a1 = (i+.05)*TAU/n, (i+.95)*TAU/n; R = lambda t: r*(1-t)+top*t; dz = 4-k*.6; o = (k % 2)*.0; P_ = [(R(u)*1.03, a0, u*h), (R(u)*1.03, a1, u*h), (R(v), a1-.03, v*h), (R(v), a0+.03, v*h)]; m_ = (R(u)*1.1, (a0+a1)/2, u*h-1)
            T = [(x+q*math.cos(a), y+q*math.sin(a), z+c+dz) for q, a, c in [P_[0], m_, P_[1], P_[2], P_[3]]]; Bj = [(a, b, c-6) for a, b, c in T]; B(gloss()).add((np.array(T+Bj), [[0, 1, 2, 3, 4]]+[[(j+1) % 5, j, 5+j, 5+(j+1) % 5] for j in range(5)]), pick(['#6a241b', '#8a3322', '#53201a', '#a3452a'], .08))
def choza(x, y, a, k):   # casa de obsidiana de la gente de fuego
    O = ['#5b2a22', '#6e342a', '#4a211b', '#7d3e31']; r = 44 if k else 52; z = gz(x, y)
    def en():
        [ringstones(0, 0, r-16, r, 15, j*13, 12, O, off=(j % 2)*.5, b=2.5) for j in range(3)]; aguja(0, 0, r+9, 38, 46); B(glow(4)).add(tr(cbox(4, 20, 27, 1), r+.5, 0, 2), '#ff9a2e'); [B(glow(3)).add(tr(tr(cbox(3, 11, 11, 1), r, 0, 14), rot=q), '#ffb03a') for q in (.8, -.8)]; [B(stone()).add(tr(cbox(16, 34-i*4, 4, 1.4), r+10+i*15, 0, -1), pick(O)) for i in range(2)]
        B(lava('lava2', 3.2, 1.6, hot='#ff7a18', core='#ffd873')).add(tapa(circle(0, 0, 13), 80), '#ff7a18')
    grupo(en, x, y, z, a); sol(x, y, r+2); lamp(x+math.cos(a)*(r+18), y+math.sin(a)*(r+18), z+26, '#ff8a2e', 6); luz(x+math.cos(a)*(r+10), y+math.sin(a)*(r+10), 100, '200,100,30', .35)
def dragon(x, y):   # esqueleto de dragón
    H = '#e8d9bd'; sp = [(x+math.cos(t)*150*(1-t*.05)-20, y+math.sin(t*1.5)*52-10) for t in np.linspace(.1, 3.0, 26)]; m = mat('hueso', .6, noise=.12, nscale=6, ao=.6)
    for i, (px, py) in enumerate(sp):
        z = gz(px, py); w = 34*math.sin(min(1, (i+3)/16)*math.pi*.62)*(1 if i < 18 else max(.0, 1-(i-18)/7)); B(m, True).add(tr(ball(8.5-i*.2, 10), px, py, z+15), H)
        if i < 25: dx, dy = sp[i+1][0]-px, sp[i+1][1]-py; l = math.hypot(dx, dy); nx, ny = -dy/l, dx/l
        if w > 7 and i % 2 == 0: [B(m, True).add(tube([(px, py, z+15), (px+nx*s*w*.6, py+ny*s*w*.6, z+26), (px+nx*s*w*1.15, py+ny*s*w*1.15, z+10), (px+nx*s*w*1.1, py+ny*s*w*1.1, z-2)], 3.6, 7, 1.4), H) for s in (-1, 1)]
        if i % 2 == 0: sol(px, py, max(12, w*.8))
    hx, hy = sp[0][0]+34, sp[0][1]-14; z = gz(hx, hy); B(m, True).add(tr((ball(1, 20)[0]*np.array([25, 19, 15]), ball(1, 20)[1]), hx, hy, z+10, rot=-.4), H); B(m, True).add(tr((ball(1, 20)[0]*np.array([24, 11, 9]), ball(1, 20)[1]), hx+28, hy-12, z+7, rot=-.4), H)
    [B(soil(), True).add(tr(ball(5.6, 10), hx+6+s*4, hy-3+s*9, z+20), '#2a1512') for s in (-1, 1)]; [B(m, True).add(tube([(hx-12, hy+s*9+4, z+16), (hx-34, hy+s*20+10, z+30), (hx-52, hy+s*18+14, z+26)], 5, 8, .8), H) for s in (-1, 1)]; sol(hx, hy, 24); sol(hx+30, hy-12, 14)
def torre_f(x, y, r, h, k=0):   # torre de obsidiana con tejado de llamas
    O = ['#5b2a22', '#6e342a', '#4a211b', '#7d3e31']; [ringstones(x, y, r-13, r, max(8, int(r*.42)), j*14, 13, O, off=(j % 2)*.5, b=2.5) for j in range(int(h/14))]; B(stone()).add(tr(lathe([(r-2, h-14), (r+6, h-4), (r+6, h+4), (r-3, h+5)], 24, False), x, y), '#7d3e31'); [B(stone()).add(tr(cbox(8, 9, 11, 1.5), x+math.cos(a)*(r+2), y+math.sin(a)*(r+2), h+4, rot=a), '#8a4a3a') for a in np.linspace(0, TAU, 9)[:-1]]
    aguja(x, y, r+1, h+3, r*2.2, 0); B(glow(3), True).add(tr(lathe([(3.4, 0), (4.6, 5), (3, 12), (.3, 22)], 10), x, y, h+r*2.2), '#ffd05a'); [B(glow(4)).add(tr(tr(cbox(3, 7, 15, 1), r, 0, h*.55), x, y, 0, rot=a), '#ffb03a') for a in (.4, 1.7, 2.9, 4.4, 5.5)]; sol(x, y, r+4)
def palacio(x, y):   # castillo de lava: se entra por el portón del norte hasta el trono
    O = ['#5b2a22', '#6e342a', '#4a211b', '#7d3e31']; g0 = .36; R0, R1 = 136, 160; lv2 = lava('lava2', 3.2, 1.7, hot='#ff7a18', core='#ffd873'); LV = -math.pi/2
    slab(circle(x, y, 140), 0, 3, '#2e1712', soil(), 1)
    for k, (r0, r1, n) in enumerate([(56, 82, 18), (86, 111, 26), (112, 136, 34)]): ringstones(x, y, r0, r1, n, 0, 6, ['#5a322a', '#4b2a24', '#663a2f'] if k != 1 else ['#8a4a34', '#7a3f2c'], off=(k % 2)*.5, b=2)
    B(lv2).add(tapa(circle(x, y, 84.6).difference(circle(x, y, 82.4)).buffer(.6), 4.4), '#ff7a18'); B(lv2).add(tapa(circle(x, y, 54), 3.4), '#ff7a18')
    q = Polygon([(x+math.cos(a)*r, y+math.sin(a)*r) for a, r in [(LV+i*TAU/16, [54, 25][i % 2]) for i in range(16)]]); B(stone()).add(prism(q, 0, 7, 2), '#4b2a24'); B(gold()).add(tr(prism(star(0, 0, 21, 9, 8), 0, 3, .8), x, y, 7), '#ffb23a')   # sol de lava en el suelo
    for k in range(5): ringstones(x, y, R0, R1, 40, k*14, 13, O, off=(k % 2)*.5, b=3, a0=LV+g0, a1=LV+TAU-g0)
    for i in range(34): a = LV+g0+(i+.5)*(TAU-2*g0)/34; B(stone()).add(tr(cbox(13, 14, 13, 2), x+math.cos(a)*153, y+math.sin(a)*153, 70, rot=a), pick(O))
    solpath([(x+math.cos(a)*149, y+math.sin(a)*149) for a in np.linspace(LV+g0+.06, LV+TAU-g0-.06, 60)], 16, 22)
    for a, r, h in [(LV-g0-.08, 25, 120), (LV+g0+.08, 25, 120), (.12, 33, 98), (math.pi-.1, 29, 132), (1.0, 24, 150), (math.pi-.95, 28, 92)]: torre_f(x+math.cos(a)*156, y+math.sin(a)*156, r, h)
    B(stone()).add(tr(cbox(100, 22, 16, 4), x, y-146, 92), '#7d3e31'); [B(stone()).add(tr(cbox(12, 14, 11, 2), x-42+i*17, y-146, 108), '#8a4a3a') for i in range(6)]   # dintel del portón
    B(cloth()).add(tr(cbox(34, 168, 1.6, .4), x, y-28, 6.4), '#c8321c'); [B(gold()).add(tr(cbox(3, 168, 2, .3), x+s*15, y-28, 6.4), '#ffb23a') for s in (-1, 1)]
    ty = y+98; [B(stone()).add(tr(cbox(96-i*18, 62-i*12, 9, 2.5), x, ty, 4+i*8), pick(O)) for i in range(3)]; B(gloss()).add(tr(cbox(36, 26, 14, 3), x, ty+2, 28), '#a63a22'); B(gold()).add(tr(cbox(44, 9, 44, 3), x, ty+17, 28), '#ffb23a')   # el trono
    for i in range(7): a = (i-3)*.3; B(glow(2.2), True).add(tube([(x+math.sin(a)*18, ty+18, 66), (x+math.sin(a)*34, ty+20, 88-abs(i-3)*5), (x+math.sin(a)*46, ty+16, 104-abs(i-3)*9)], 5, 8, .5), '#ff8a2a' if i % 2 else '#ffc04a')
    solcaja(x, ty+4, 92, 56); torre_f(x, y+178, 36, 168)
    for a in (.62, math.pi-.62, -.35, math.pi+.35): px, py = x+math.cos(a)*112, y+math.sin(a)*112; brazier(px, py, 12, 26, e=8); sol(px, py, 13); DATA['fuego'].append([round(px), round(py), 9]); luz(px, py, 110, '190,95,30', .5)
    lamp(x, y, 90, '#ff7a28', 18, 20)
# ---------------------------------------------------------------- suelo
def suelo():
    def hf(X, Y):
        h = base_h(X, Y)
        for r in HOYOS: d = shapely.contains_xy(r, X, Y); h = np.where(d, -44, h)
        return h
    CAM = unary_union(mapa.M.CAM); shapely.prepare(CAM)
    def cf(X, Y, Z):
        n1, n2, n3 = fnoise(X, Y, .006, 1), fnoise(X, Y, .02, 2), fnoise(X, Y, .07, 3, 2); t = np.clip(.5+.4*n1+.3*n2, 0, 1)
        ice = ramp(np.clip(.55+.35*fnoise(X*.5, Y*1.6, .014, 4)+.15*n3, 0, 1), [(0, '#8fb9e0'), (.45, '#bdd6ee'), (1, '#e2edf8')])
        dul = ramp(np.clip(t+.12*n3, 0, 1), [(0, '#ec76a8'), (.5, '#f491bb'), (1, '#f9adcb')]); k = np.clip((n1+.5*n2-.32)*5, 0, 1)[..., None]*.42; dul = dul*(1-k)+lin('#fff0f3')*k
        pra = ramp(t, [(0, '#397a32'), (1, '#5a9c3e')]); tum = ramp(np.clip(t+.15*n3, 0, 1), [(0, '#2b2542'), (.5, '#3f3759'), (1, '#54506b')]); fue = ramp(np.clip(t+.2*n3, 0, 1), [(0, '#2a1310'), (.5, '#45211a'), (1, '#66342a')])
        y1, y2, y3, y4 = B1(X), B2(X), B3(X), B4(X); s = lambda b, w: sm((Y-b)/w+.5)[..., None]
        c = ice; k = s(y1, 5); c = c*(1-k)+dul*k; k = s(y2, 6); c = c*(1-k)+pra*k; k = s(y3+n2*30, 70); c = c*(1-k)+tum*k; k = s(y4+n2*30, 60); c = c*(1-k)+fue*k
        m = np.clip(1-shapely.distance(CAM, shapely.points(X, Y))/16, 0, 1)[..., None]*(Y > y2)[..., None]*.75; c = c*(1-m)+np.where((Y > y3)[..., None], lin('#4b4058'), lin('#8a6a3e'))*m; return c
    terrain(-20, -20, W+20, W+20, 5, hf, cf, mat('suelo', .85, noise=.12, nscale=3, bump=.35, bscale=18, ao=.35), smooth=True)
    X0 = np.arange(-20, W+21, 20); a, b = B2(X0)+3, B3(X0)+6; pr = Polygon(list(zip(X0, a))+list(zip(X0[::-1], b[::-1]))); Q = unary_union([r.buffer(8) for r in HOYOS]+[ROAD.buffer(33), ROADW.buffer(27), ROADE.buffer(27), Point(*FORT).buffer(70), Point(1335, 1480).buffer(58)]); briznas(pr.difference(Q), .075, [('#5aa83f', '#8fd052', '#45913a')], (5, 11))
    c, d = B3(X0)-10, B4(X0)-10; q2 = Polygon(list(zip(X0, c))+list(zip(X0[::-1], d[::-1]))).difference(Q).difference(sbox(CAVE[0]-30, CAVE[1]-30, CAVE[0]+CAVE[2]+30, CAVE[1]+CAVE[3]+30)).difference(ROADE.buffer(30)); briznas(q2, .03, [('#5b5488', '#7d6fae', '#3f3a63')], (5, 12))
    for _ in range(700):   # guijarros y placas de basalto
        x, y = RNG.uniform(0, W), RNG.uniform(2600, W)
        if any(r.contains(Point(x, y)) for r in HOYOS): continue
        s = RNG.uniform(3, 9); B(stone()).add(tr(rock(s, .5), x, y, gz(x, y)), pick(['#5a322a', '#40231e', '#6f4236', '#2c1815']))
def briznas(reg, dens, pal, H):
    X, Y = pts_in(reg, int(reg.area*dens)); n = len(X); z = base_h(X, Y); h = NR.uniform(*H, n)*(1+.25*wob(X, Y, .02, 1)); a = NR.uniform(0, TAU, n); lean = NR.uniform(.35, 1, n)*h; w = 2.5*NR.uniform(.7, 1.3, n); ca, sa = np.cos(a), np.sin(a); V = np.empty((n, 3, 3)); V[:, 0] = np.c_[X-sa*w, Y+ca*w, z]; V[:, 1] = np.c_[X+sa*w, Y-ca*w, z]; V[:, 2] = np.c_[X+ca*lean, Y+sa*lean, z+h]
    c = [lin(q) for q in pal[0]]; t = np.clip(.5+.55*fnoise(X, Y, .005, 71)*1.4+NR.normal(0, .2, n), 0, 1)[:, None]; C = c[0]*(1-t)+c[1]*t; C = np.where((NR.random(n) < .22)[:, None], c[2], C)*NR.uniform(.85, 1.15, n)[:, None]; C3 = np.repeat(C, 3, 0); C3[0::3] *= .7; C3[1::3] *= .7; nz = np.repeat(np.c_[ca*.35, sa*.35, np.ones(n)], 3, 0); nz /= np.linalg.norm(nz, axis=1, keepdims=True); B(leaf(), True).add((V.reshape(-1, 3), np.arange(3*n), np.full(n, 3)), C3, normals=nz)
def sol_():
    start(sun=3.35, elev=47, az=-128, warm=(1, .88, .72), sky=(.5, .62, .88), skyk=.86, soft=2.4)
def piezas(out):   # copas: algodón de azúcar (rosa, menta, lila) y pino nevado; pingüino
    sol_()
    for i, c in enumerate([('#d9538f', '#f585b6', '#ffb1d3', '#ffe3ef'), ('#4fae9f', '#7fd6c4', '#b0efdf', '#eafff8'), ('#8d63c9', '#b18be6', '#d2b6f7', '#f4eaff')]): seed(300+i); nube(130+i*260, 130, 100, c, i)
    grupo(pinguino, 845, 65, 0, 0, 2.5); grupo(caballero, 845, 195, 0, 0, 2.3)
    for i, f in enumerate([piruleta_, gominolo, galletita, pastelito, reina, yeti, farolero, dragoncito, forja, salamandra, caracol, buho]): seed(700+i); grupo(f, 65+(i % 8)*130, 325+(i//8)*130, 0, 0, {farolero: 1.8, dragoncito: 1.75, salamandra: 1.65, forja: 1.45}.get(f, 2.2))
    shoot(out, 0, 0, 1040, 520, 1.4, 40, alpha=True)
def elip(x, y, z, a, b, c, col, m=None, rot=0): q = ball(1, 24); B(m or gloss(), True).add(tr((q[0]*np.array([a, b, c]), q[1]), x, y, z, rot=rot), col)
def pinguino():   # mira a la derecha
    elip(0, 0, 13, 9.5, 11, 14, '#1f2a44'); elip(3.2, 0, 12, 7.5, 8.6, 12, '#f7f7fb'); elip(3, 0, 27, 8, 8.4, 7.6, '#1f2a44'); [elip(7, q*3.4, 28, 3.6, 3.6, 4.2, '#f7f7fb') for q in (-1, 1)]; [elip(10, q*3.2, 29.5, 1, 1.2, 1.4, '#101522') for q in (-1, 1)]; elip(12.5, 0, 26, 5, 2.6, 1.8, '#ff9a2a')
    for q in (-1, 1): elip(-1, q*12.4, 14, 5.5, 2.2, 8, '#1a2338', rot=q*.35); elip(5, q*5.5, 1.4, 6, 3.8, 1.4, '#ff9a2a')
def caballero():   # caballero barquillo: yelmo de cucurucho, escudo de galleta y lanza de bastón
    pies('#7a4a22'); elip(0, 0, 13, 9, 12, 12, '#39c5e8'); elip(5, 0, 14, 5, 7, 8, '#fff3ea'); brazos(1, 12, 18, '#e0a45c', 9, 2.8); elip(2, 0, 28, 9.5, 9.5, 8.5, '#ffe0c4')
    g = lathe([(12.5, 0), (11.6, 1), (.6, 27)], 24); B(cloth(), True).add(tr(tr(g, 0, 0, 0, tilt=('Y', -.42)), -1, 0, 31), '#dfa153'); [B(cloth(), True).add(tr(tr(tube([(math.cos(a+s_*t*1.6)*(12.4*(1-t)+.7), math.sin(a+s_*t*1.6)*(12.4*(1-t)+.7), 27*t+.6) for t in np.linspace(0, 1, 12)], .7, 5), 0, 0, 0, tilt=('Y', -.42)), -1, 0, 31), '#a8692c') for a in np.linspace(0, TAU, 8)[:-1] for s_ in (-1, 1)]; elip(-12, 0, 56, 3.4, 3.4, 3.4, '#e8203f'); ojos(10.6, 3.6, 29, 1.6)
    striped([(-20, 15, 18), (27, 14, 18)], 1.9, '#e01f3d', '#fff6f2', .1, 8); B(gloss(), True).add(tr(tr(lathe([(3.6, 0), (.3, 11)], 8), 0, 0, 0, tilt=('Y', math.pi/2)), 26, 14, 18), '#fff3ea'); B(cloth()).add(tr(tr(cyl(9, 3, 20, 1), 0, 0, 0, tilt=('Y', math.pi/2)), 8, -15, 16, rot=-.35), '#c98144'); elip(12, -16, 16, 2, 3, 3, '#e8203f')
def ojos(x, y, z, r=1.7, c='#1b1408'): [elip(x, q*y, z, r, r*1.05, r*1.3, c) for q in (-1, 1)]
def brazos(x, y, z, c, L=9, r=2.1, mano=None):
    for q in (-1, 1): B(gloss(), True).add(tube([(x, q*y, z), (x+L*.5, q*(y+4), z-4), (x+L, q*(y+2), z-5)], r, 8), c); elip(x+L, q*(y+2), z-5, r*1.35, r*1.35, r*1.35, mano or c)
def pies(c, x=5, y=5): [elip(x, q*y, 1.8, 6, 3.6, 2, c) for q in (-1, 1)]
def piruleta_():   # vecina piruleta, con vestido verde y lazo
    pies('#ffffff', 4); B(cloth(), True).add(lathe([(14, 0), (13, 3), (7, 16), (4, 20)], 24), '#4fc58a'); B(cloth(), True).add(tr(torus(13, 1.3, 28, 8), 0, 0, 2), '#fff6f2'); brazos(1, 6, 17, '#fff3ea', 8, 1.8); g = 12
    for i in range(12):
        a = i*TAU/12; P_ = [(math.cos(a+t*1.5+j*(TAU/12)*.99)*t*13.5, math.sin(a+t*1.5+j*(TAU/12)*.99)*t*13.5, 33-6*t**2.4) for j in (0, 1) for t in np.linspace(.02, 1, 9)]; B(gloss(), True).add((np.array(P_+[(x, y, 22) for x, y, z in P_]), [[k, k+1, 10+k, 9+k] for k in range(8)]+[[8, 26, 35, 17]]), '#2f8fe8' if i % 2 else '#fff8f0')
    elip(0, 0, 22.5, 13, 13, 5, '#cfe6ff'); ojos(8.6, 3.4, 32, 1.5); [elip(-10, q*6, 32, 4, 5, 3, '#ff5f8f') for q in (-1, 1)]; elip(-10, 0, 33, 2.4, 2.4, 2.4, '#e0386f')
def gominolo():   # vecino gominola con azúcar
    pies('#7a2c8f'); B(cloth(), True).add(lathe([(14, 0), (14, 9), (12, 20), (8, 28), (.3, 31)], 28), '#b35be0'); brazos(2, 11, 15, '#b35be0'); ojos(9.5, 3.4, 25); elip(10.5, 0, 20, 1.5, 3, 1.2, '#4a1660')
    for _ in range(70): a, h = RNG.uniform(0, TAU), RNG.uniform(2, 29); q = np.interp(h, [0, 9, 20, 28, 31], [14, 14, 12, 8, 0]); B(cloth(), True).add(tr(ball(.8, 6), math.cos(a)*q, math.sin(a)*q, h), '#f3dcff')
def galletita():   # hombrecillo de jengibre
    C = '#c17a3a'; pies(C); elip(0, 0, 11, 7, 9, 11, C, cloth()); brazos(0, 8, 15, C, 9, 3); elip(1, 0, 27, 11, 11.5, 8, C, cloth()); [B(gloss(), True).add(tr(ball(1.7, 10), 6.6, 0, z), c) for z, c in ((9, '#e01f3d'), (15, '#2fb56b'))]; ojos(9, 4, 30, 1.6, '#fff7f3'); B(gloss(), True).add(tube([(math.cos(a)*10.4, math.sin(a)*10.8, 30.6) for a in np.linspace(1.2, TAU-1.2, 26)], 1, 6), '#fff7f3'); [B(gloss(), True).add(tube([(2, q*8.6, 18.6), (5, q*12.4, 14.6), (7, q*11, 13)], 1, 6), '#fff7f3') for q in (-1, 1)]
def pastelito():   # señor Magdalena
    pies('#5b3018'); B(cloth(), True).add(lathe([(9, 1), (13, 18), (14, 19)], 28), '#7fd6d0'); [B(cloth()).add(tr(tr(cbox(1.6, 2, 17, .5), 11.6, 0, 1.5), rot=a), '#ffffff') for a in np.linspace(0, TAU, 15)[:-1]]; brazos(2, 11, 14, '#8a5a34'); B(gloss(), True).add(tr(swirl(15.5, 19, 7, 1.2, amp=.12), 0, 0, 18), '#ff9cc6'); B(gloss(), True).add(tr(ball(4, 14), 0, 0, 38), '#d81e3a'); ojos(12, 3.6, 22, 1.6)
def reina():   # la reina Merengue, en el balcón del castillo
    B(gloss(), True).add(lathe([(18, 0), (17, 3), (9, 15), (6, 23)], 32), '#7fdcc8'); [elip(math.cos(a)*16.5, math.sin(a)*16.5, 3, 3.4, 3.4, 3, '#fffaf2') for a in np.linspace(0, TAU, 19)[:-1]]; brazos(1, 7, 21, '#c9f3e8', 8, 2.4, '#e8b48a'); elip(2, 0, 31, 9, 9, 9, '#e8b48a')
    B(gloss(), True).add(tr(swirl(11.5, 19, 6, 1.5, amp=.14), -2.5, 0, 33), '#fffaf2'); [elip(-1, q*10, 31, 5.4, 4.4, 5, '#fffaf2') for q in (-1, 1)]; [B(gold(), True).add(tr(ball(1.7, 10), 5.2+0*q, q*4.4, 41-abs(q)*1.4), '#ffd23f') for q in (-1.5, -.5, .5, 1.5)]; elip(7, 0, 42, 2.2, 2.6, 2.6, '#ff4d86'); ojos(10.4, 3, 32, 1.2)
def yeti():   # yeti bonachón del glaciar, con bufanda
    W_ = '#eef6ff'; [elip(8, q*7, 3, 8, 5, 3, '#7fb4e2', cloth()) for q in (-1, 1)]; elip(0, 0, 15, 14, 16.5, 15, W_, cloth()); brazos(2, 15, 20, W_, 11, 4.6, '#7fb4e2'); elip(4, 0, 32, 10.5, 11.5, 9.5, W_, cloth()); elip(11, 0, 31, 4.5, 8, 6, '#7fb4e2', cloth()); ojos(14.6, 3.6, 33.5, 1.5); elip(15.6, 0, 30.4, 1.6, 2.2, 1.4, '#2d4a78')
    [B(gloss(), True).add(tube([(2, q*9, 38), (4, q*15, 42), (10, q*17, 47)], 3, 8, .5), '#c9b48a') for q in (-1, 1)]; B(cloth(), True).add(tr(torus(11, 3.2, 28, 10), 3, 0, 24), '#ff8a3c'); B(cloth(), True).add(tube([(-6, 7, 24), (-15, 12, 18), (-23, 9, 14)], 3.2, 8, 3), '#ff8a3c')
    for _ in range(60): a, d = RNG.uniform(0, TAU), RNG.uniform(3, 13); elip(-3+math.cos(a)*d, math.sin(a)*d, 27+5*(1-d/13), 3, 2, 2, pick(['#ffffff', '#dcebfa']), cloth(), rot=a)
def farolero():   # espíritu farolero: capa translúcida azul y farol
    B(gloss(), True).add(lathe([(13, 6), (14, 9), (11, 20), (9, 27)], 28), '#8fb8e8'); [elip(-9-i*7, math.sin(i*1.3)*4, 9-i, 8-i*1.5, 8-i*1.6, 5, '#8fb8e8') for i in range(4)]; elip(1, 0, 30, 10, 10, 9, '#cfe2fa'); elip(-3, 0, 32, 10.5, 11.5, 9, '#5b7fc0', cloth()); B(cloth(), True).add(tube([(-9, 0, 34), (-18, 2, 32), (-26, -2, 26)], 6.5, 10, .8), '#5b7fc0'); ojos(9.6, 3.2, 31.5, 1.7, '#1d2f55')
    brazos(2, 9, 20, '#cfe2fa', 9, 2.2); B(wood(), True).add(tube([(12, -12, 14), (24, -10, 24)], 1.5, 6), '#5b3d2b'); B(metal(), True).add(tr(lathe([(5, 0), (5, 1.6), (4, 2)], 10), 25, -10, 12), '#39465a'); B(glow(4), True).add(tr(ball(4.2, 12), 25, -10, 18), '#ffd98a'); B(metal(), True).add(tr(torus(4.6, .8, 16, 6), 25, -10, 22), '#39465a'); [B(metal(), True).add(tube([(25+math.cos(a)*4.6, -10+math.sin(a)*4.6, 22), (25, -10, 24)], .7, 5), '#39465a') for a in (0, 2.1, 4.2)]
def dragoncito():   # dragoncito dormido sobre el tesoro
    G = '#3fae8f'; elip(-2, 0, 9, 17, 14, 10, G, cloth()); B(cloth(), True).add(tube([(-15, 5, 7), (-25, 2, 5), (-26, -12, 4), (-12, -20, 4), (6, -19, 4), (15, -13, 4)], 5.4, 12, 1.4), G); B(cloth()).add(tr(lathe([(5, 0), (.4, 7)], 4), 17, -11, 3), '#ffb84a'); elip(16, 4, 12, 9.5, 8, 7, G, cloth()); elip(24, 5, 10, 6, 5.2, 4.6, '#57c7a6', cloth()); [elip(28.6, 5+q*2.2, 12.4, 1, 1, .8, '#1d4a3c') for q in (-1, 1)]
    [B(soil(), True).add(tube([(17.5, 4+q*4.6-2, 18), (19.6, 4+q*4.6, 18.2), (17.5, 4+q*4.6+2, 18)], .55, 5), '#123c30') for q in (-1, 1)]; [B(gloss(), True).add(tube([(11, 4+q*4, 17), (4, 4+q*7, 21)], 2, 7, .4), '#ffe6b0') for q in (-1, 1)]; [B(cloth()).add(tr(tr(lathe([(3.4, 0), (.2, 7)], 4), 0, 0, 0), 6-i*5.4, 0, 17-abs(i-1.5)), '#ffb84a') for i in range(5)]
    for q in (-1, 1): V = np.array([(0, q*8, 17), (-20, q*15, 14), (-15, q*22, 9), (-5, q*23, 8), (5, q*18, 10)]); F_ = [[0, 1, 2], [0, 2, 3], [0, 3, 4]]; B(cloth()).add((V, F_ if q < 0 else [f[::-1] for f in F_]), '#ffb84a')
def forja():   # el señor de la forja: gólem de basalto visto desde arriba: hombreras, brazos con puños, corona de oro, ojos y martillo
    R_ = random.Random(5); D = ['#4a2f2a', '#5e3c34', '#6e483c', '#3a2622']; LV = '#ff7a1c'
    elip(-6, 0, 12, 13, 17, 12, D[0], stone()); elip(-3, 0, 20, 8, 11, 6, LV, glow(1.5))   # torso con el horno encendido
    for a in np.linspace(.5, TAU-.5, 11): B(stone()).add(tr(rock(6.6, .7), -5+math.cos(a)*11, math.sin(a)*14, 20, rot=a), R_.choice(D))
    for q in (-1, 1):
        B(stone()).add(tr(rock(11.5, .8), -3, q*20, 22, rot=q), D[2]); [B(gold()).add(tr(lathe([(2.6, 0), (.3, 11)], 6), -3+dx, q*(20+dy), 30), '#ffc04a') for dx, dy in ((0, 0), (-6, 3), (5, 4))]   # hombreras con púas
        elip(9, q*23, 15, 6, 4.6, 5, LV, glow(1.4)); B(stone()).add(tr(rock(7, .8), 8, q*24, 18, rot=.4), D[1]); B(stone()).add(tr(rock(9.6, .85), 21, q*19, 14, rot=q*.5), D[2]); [B(stone()).add(tr(cbox(6, 4.4, 5, 1.4), 28, q*19+k*4.8, 12), D[1]) for k in (-1, 0, 1)]
    B(stone(), True).add(tr(cyl(9.6, 14, 10, 3), 5, 0, 24), D[3]); B(stone()).add(tr(cbox(12, 15, 8, 2.4), 9, 0, 28), D[1]); B(stone()).add(tr(cbox(5, 17, 4, 1.4), 12.6, 0, 35), D[0])   # cabeza y ceño
    [B(glow(5), True).add(tr((ball(1, 10)[0]*np.array([2.4, 3, 1.6]), ball(1, 10)[1]), 16.4, q*4.2, 35), '#fff0a0') for q in (-1, 1)]; [B(glow(2.4), True).add(tr(cbox(1.6, 2, 3, .4), 16.5, k*2.8, 28), '#ffb23a') for k in (-1, 0, 1)]
    B(gold(), True).add(tr(torus(9.2, 2, 30, 8), 3, 0, 39), '#ffc93f'); [B(gold()).add(tr(tr(lathe([(2.8, 0), (.3, 10)], 5), tilt=('Y', .5)), 3+math.cos(a)*9, math.sin(a)*9, 39, rot=a), '#ffd968') for a in np.linspace(0, TAU, 9)[:-1]]; B(glow(1.8), True).add(tr(ball(4.4, 14), 3, 0, 39), '#ff5a1c')
    B(wood(), True).add(tube([(24, 20, 20), (24, -40, 20)], 2.4, 8), '#6b3f24'); B(metal()).add(tr(cbox(24, 14, 14, 3), 24, -42, 13), '#8a93a4'); B(glow(1.6)).add(tr(cbox(4, 10, 1.6, .4), 24, -42, 27), LV)   # martillo de la forja
def salamandra():   # salamandra de lava
    B(cloth(), True).add(tube([(-34, 7, 3), (-24, -3, 4), (-12, 2, 7), (0, 0, 9), (10, 0, 9)], 2, 12, 8), '#7a2414'); elip(-34, 7, 3, 7, 3, 2.6, '#7a2414', cloth(), rot=-.75); elip(-1, 0, 8, 13, 7.6, 7, '#8f2c17', cloth()); elip(14, 0, 10, 8.5, 7.6, 5.6, '#a8371b', cloth())
    for px, py, w in ((-9, 8, .7), (-9, -8, -.7), (7, 8, -.4), (7, -8, .4)): elip(px, py*1.35, 2.6, 6.5, 2.8, 2.4, '#7a2414', cloth(), rot=(1 if py > 0 else -1)*(1.2+w*.4))
    [B(glow(2), True).add(tr((ball(1, 12)[0]*np.array([a, a*.8, 1.2]), ball(1, 12)[1]), px, py, z), '#ffb23a') for px, py, z, a in ((-10, 2, 13.4, 2.4), (-3, -3, 14.6, 2.8), (3, 3, 14.4, 2.2), (-18, -1, 8.6, 1.9), (9, -1, 14.6, 2), (-25, -2, 6.4, 1.5))]; [B(glow(5), True).add(tr(ball(1.7, 10), 17, q*5, 13.6), '#fff0a0') for q in (-1, 1)]
def caracol():   # caracol viajero, con su farolillo en la concha
    B(gloss(), True).add(tube([(-22, 0, 2), (-8, 0, 4), (8, 0, 5), (17, 0, 9)], 5, 12, 5.5), '#b8d86a'); elip(18, 0, 12, 6, 6, 6, '#b8d86a'); [B(gloss(), True).add(tube([(20, q*3, 15), (26, q*5, 21)], 1.1, 6), '#b8d86a') for q in (-1, 1)]; [elip(26.6, q*5.2, 22, 2.3, 2.3, 2.3, '#ffffff') for q in (-1, 1)]; [elip(28.4, q*5.2, 22.4, .9, 1, 1, '#1b1408') for q in (-1, 1)]; B(glow(4), True).add(tr(ball(3, 12), -5, 0, 26), '#ffd98a')
    B(gloss(), True).add(tube([(-5+math.cos(t)*(11.5-t*.62), math.sin(t)*(11.5-t*.62), 10+t*.85) for t in np.linspace(0, TAU*2.6, 70)], 5.2, 12, 1.5), '#e07a4a')
def buho():   # búho astrónomo con capa y gafas
    C = '#8a6a4a'; pies('#e0a83a', 7, 4); elip(0, 0, 12, 11, 13, 12, C, cloth()); B(cloth(), True).add(lathe([(15, 2), (13, 12), (8, 22)], 26), '#2f4f8f'); [B(gold()).add(tr(prism(star(0, 0, 2.6, 1.2, 5), 0, 1, .2), math.cos(a)*11.6, math.sin(a)*11.6, 14), '#ffd84a') for a in (1.9, 2.6, 3.4, 4.2)]; elip(2, 0, 27, 11.5, 12.5, 9.5, '#a88560', cloth())
    [elip(9, q*5, 30, 4.6, 5.2, 4, '#f3e6cc', cloth()) for q in (-1, 1)]; [elip(12, q*5, 32, 2.6, 2.9, 2.6, '#1b1408') for q in (-1, 1)]; [B(gold(), True).add(tr(tr(torus(4.8, .8, 20, 6), 0, 0, 0, tilt=('Y', .7)), 11.6, q*5, 32.4), '#ffd166') for q in (-1, 1)]; B(gloss(), True).add(tube([(13, 0, 29), (18, 0, 25)], 2.4, 8, .5), '#e0a83a'); [B(cloth()).add(tr(lathe([(3.4, 0), (.3, 10)], 5), 0, q*8.4, 33), '#6d5136') for q in (-1, 1)]
def nube(x, y, r, c, sd):
    m = mat('algodon', .9, noise=.12, nscale=6, bump=.5, bscale=34, ao=.45, trans=.45); L = crown(r, sd+3, 8)
    for bx, by, bz, br in L:
        n = 40; g = ball(br*1.02, n); V = g[0]; d = V/np.linalg.norm(V, axis=1, keepdims=True); f = fnoise(d[:, 0]*3+bx, d[:, 1]*3+by+d[:, 2]*2, 1.1, sd, 3); V = V*(1+.045*f)[:, None]; t = np.clip((V[:, 2]+bz)/(r*1.15)+.1*f, 0, 1); C = ramp(t, [(0, c[0]), (.45, c[1]), (1, c[2])]); B(m, True).add(tr((V, g[1]), x+bx, y+by, bz), C)
def main():
    a = sys.argv[1:]; out = a[0]
    if len(a) > 1 and a[1] == 'piezas': return piezas(out)
    if len(a) > 1 and a[1] == 'fuerte': sol_(); seed(77); grupo(lambda: copafuerte(0, 0), 390, 400, 0, 0, 1.3); return shoot(out, 0, 0, 780, 780, float(a[2]) if len(a) > 2 else 1.25, 40, alpha=True)
    k = float(a[1]) if len(a) > 1 else .3; sp = int(a[2]) if len(a) > 2 else 12; box = [int(q) for q in a[3].split(',')] if len(a) > 3 else [0, 0, W, W]
    t = time.time(); sol_()
    for i, f in enumerate([helado_, dulce, pradera, cementerio, cueva, fuego]): seed(400+i); f(); print(f.__name__, round(time.time()-t), flush=True)
    seed(500); GR = ['#b5ad98', '#a39b87', '#c4bca8']; cr = ROAD.buffer(31)
    camino(ROAD, 60, ['#f2c23e', '#e8b22e', '#f8d05c', '#dca428'], 5, borde=GR, corte=unary_union([ROADW.buffer(27), ROADE.buffer(27)])); camino(ROADW, 46, ['#cbb58a', '#b9a274', '#d8c59c'], 4, kk=.12, borde=GR, fuera=cr); camino(ROADE, 46, ['#a79db8', '#948aa6', '#b8aec8'], 4, kk=.12, borde=['#8a8299', '#776f88', '#9c94ab'], fuera=cr.union(sbox(2222, 2200, 2400, 2400)))
    for y0, y1, cs in ((551, 596, ['#bcdcf4', '#a4cdec', '#d2e8f8', '#93c0e6']), (597, 642, ['#eebf82', '#e3ad69', '#f6d3a2', '#d79d58'])): ashlar(sbox(1553, y0, 1647, y1).difference(circle(CX, CY, 340, 120)), 15, 28, 40, gz(1600, 596)-5, 8, cs, gap=2.5, b=2)
    mapa.M.CAM.append(sbox(1548, 548, 1652, 642))
    suelo()
    layer('fuerte'); 
    for bx, by, bz, br in [(0, -30, 200, 96), (-105, -50, 170, 84), (108, -62, 175, 86), (-60, -135, 190, 80), (66, -142, 185, 78), (-150, 40, 140, 62), (152, 30, 145, 64), (0, 62, 150, 50)]: B(leaf(), True, 'sombra').add(tr(ball(br*1.3, 14), FORT[0]+bx*1.3, FORT[1]+by*1.3, bz*1.3), '#305020')
    layer(None); print('modelo', round(time.time()-t), 's', flush=True)
    if box == [0, 0, W, W]: datos('ooo')
    shoot(out, *box, k, sp, hide=('fuerte',))
if __name__ == '__main__': main()
