"""Las cuatro zonas del laberinto amarillo de la beta, cada una con suelo, paredes, muebles y pieza grande propios (js/149-muros.js las coloca). Diseño propio; usa el taller de la alfa sin tocarlo.
Filas de todas las hojas: 0 hotel antiguo · 1 aparcamiento · 2 invernadero · 3 centro comercial vacío.
python laberinto_zonas.py salida.png muebles → muros, jambas y 24 muebles (1400×1100, con alfa; muebles en celdas de 200 desde 300,400)
python laberinto_zonas.py salida.png suelos → veinte baldosas de 208 (1040×832) · python laberinto_zonas.py salida.png plazas → seis celdas de 500 (1500×1000, con alfa)
Con un número detrás (0-3 en muebles y suelos, 0-5 en plazas) solo sale esa fila o celda, para ver cómo va."""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'alfa', 'arte'))
SOLO = int(sys.argv.pop(3)) if len(sys.argv) > 3 and len(sys.argv[3]) == 1 else None
from laberinto import *
M.sol = dict(sun=1.75, elev=52, az=-128, warm=(1, .955, .87), sky=(.9, .95, 1), skyk=.9, soft=6)
CS, SN = math.cos, math.sin
EL = lambda x, y, a, b, n=60, k=.06: Polygon([(x+CS(q*TAU/n)*a*(1+k*SN(q*.6)), y+SN(q*TAU/n)*b*(1+k*SN(q*.5+1))) for q in range(n)])
def lam(p, r, c, m=None, r1=None): B(m or metal(), True).add(tube(cur(p), r, 9, r1), c)
def aro(R, r, z, c, m=None, x=0, y=0): B(m or metal(), True).add(tr(torus(R, r, max(20, int(R*1.1)), 10), x, y, z), c)
def bx(w, d, h, x=0, y=0, z=0, c='#fff', m=None, b=1, rot=0): B(m or pint()).add(tr(cbox(w, d, h, b), x, y, z, rot=rot), c)
def disco(r, h, x=0, y=0, z=0, c='#fff', m=None, n=40, b=1): B(m or pint(), True).add(tr(cyl(r, h, n, b), x, y, z), c)
def bola(r, x, y, z, c, m=None): B(m or gloss(), True).add(tr(ball(r, 16), x, y, z), c)
def pelo(j, fn, n=230000, L0=1.8, L1=3.4):   # pelo corto de moqueta de una fila: fn(u, v, casilla) → colores
    X, Y = NR.uniform(-4, 1044, n), NR.uniform(j*208, j*208+208, n); i = np.clip(X//208, 0, 4).astype(int); u, v = X % 208, Y-j*208
    a = NR.uniform(0, TAU, n); L = NR.uniform(L0, L1, n); ca, sa = np.cos(a), np.sin(a); w = 1.15; z = NR.uniform(0, .4, n); V = np.empty((n, 3, 3))
    V[:, 0] = np.c_[X-sa*w, Y+ca*w, z-1.4]; V[:, 1] = np.c_[X+sa*w, Y-ca*w, z-1.4]; V[:, 2] = np.c_[X+ca*L, Y+sa*L, z+.5]; C = fn(u, v, i)*(1+NR.uniform(-.09, .09, n))[:, None]
    C3 = np.repeat(C, 3, 0); C3[0::3] *= .94; C3[1::3] *= .94; nz = np.repeat(np.c_[ca*.05, sa*.05, np.ones(n)], 3, 0); nz /= np.linalg.norm(nz, axis=1, keepdims=True); B(leaf(), True).add((V.reshape(-1, 3), np.arange(3*n), np.full(n, 3)), C3, normals=nz)
def hoja(x, y, z, a, L, w, c, cae=.35, m=None):   # hoja plana y larga que sale de un punto y se vence
    n = 8; V, F, N = [], [], []; ca, sa = CS(a), SN(a)
    for i in range(n+1): t = i/n; r = L*t; h = z+L*(.55*t-cae*2.2*t*t)*.8; q = w*math.sin(math.pi*min(1, t*.93+.07))**.7; V += [(x+ca*r-sa*q, y+sa*r+ca*q, h+q*.25), (x+ca*r, y+sa*r, h), (x+ca*r+sa*q, y+sa*r-ca*q, h+q*.25)]
    for i in range(n): k = i*3; F += [k, k+3, k+4, k+1, k+1, k+4, k+5, k+2]; N += [4, 4]
    B(m or leaf(), True).add((np.array(V, float), np.array(F), np.array(N)), c)
# ================================================================ suelos
def suelos(out):
    slab(sbox(-20, -20, 1060, 416), -16, -3, '#4a4640', soil()); slab(sbox(-20, 624, 1060, 852), -16, -3, '#4a4640', soil()); en = lambda i, j, f: grupo(f, i*208+104, j*208+104); si = lambda j: SOLO is None or SOLO == j
    if si(0): su_hotel(en)
    if si(1): su_parking(en)
    if si(2): su_inver(en)
    if si(3): su_mall(en)
    y0, y1 = (0, 832) if SOLO is None else (SOLO*208, SOLO*208+208); shoot(out, 0, y0, 1040, y1, 2 if SOLO is None else 1.4, 40 if SOLO is None else 16)
def su_hotel(en):   # moqueta granate con abanicos de oro: hiladas de escamas que casan por los cuatro lados
    slab(sbox(-6, -6, 1046, 208), -3, -1.3, '#4a1218', soil()); R0, OR, NG, CR = (np.array(lin(c)) for c in ('#7e2230', '#a87a38', '#4a141e', '#c0a070'))
    def f(u, v, i):
        W, H = 104, 52; C = np.tile(R0, (len(u), 1)); hecho = np.zeros(len(u), bool)
        for fila in (1, 0, -1, -2, -3):   # la escama de más abajo manda
            fy = np.floor(v/H)-fila; of = np.where(fy % 2 == 0, 0, W/2); cx = np.floor((u-of)/W+.5)*W+of; cy = fy*H; d = np.hypot(u-cx, (v-cy)); dentro = (d < W/2) & ~hecho & (v-cy > -1)
            an = np.arctan2(v-cy, u-cx); k = d/(W/2); c = np.where((k > .93)[:, None], OR, np.where((k > .84)[:, None], NG, np.where((k > .78)[:, None], OR, R0*(1.05-.35*k)[:, None])))
            ray = np.abs(((an/math.pi*9) % 1)-.5) < .13; c = np.where((ray & (k < .78) & (k > .32))[:, None], OR*.8, c); c = np.where(((k < .32) & (k > .25))[:, None], OR, c); c = np.where((k < .12)[:, None], CR, c)
            C = np.where(dentro[:, None], c, C); hecho |= dentro
        man = np.where(i == 3, np.clip(1-np.hypot(u-110-9*np.sin(v*.07), v-96-8*np.cos(u*.06))/62, 0, 1), 0); return C*(1-.45*sm(man*2))[:, None]
    pelo(0, f, 300000)
    en(1, 0, lambda: [B(cloth()).add(tr(prism(EL(0, 0, 5, 3.4, 12), 0, .6, .2), RNG.uniform(-70, 70), RNG.uniform(-70, 70), 2, rot=RNG.uniform(0, 6)), pick(['#c22a3a', '#e8506a', '#a01c30'])) for _ in range(16)])   # pétalos
    en(2, 0, lambda: [(bx(26, 17, .8, *p, 2, '#f2e8cc', cloth(), .1, r), disco(3.4, 1, p[0], p[1], 2.8, '#a8202c', n=14, b=.3)) for p, r in (((-30, 20), .4), ((16, -28), -.7), ((44, 34), 1.3))])
    en(4, 0, lambda: (bx(30, 11, 3, -10, 6, 2, '#b8862c', metal(), 1, .5), aro(7, 1.6, 4, '#d8a844', None, 18, 22), bx(3, 22, 2, 28, 32, 3, '#d8a844', metal(), .4, -.8)))   # llavero caído de la 237… con su llave
def su_parking(en):   # hormigón pulido con líneas: 0 liso · 1 dos plazas · 2 calle con flecha · 3 mancha y sumidero · 4 paso de cebra
    for i in range(5):
        for a in range(2):
            for b in range(2): bx(103.2, 103.2, 2, i*208+a*104+52, 208+b*104+52, -1.4, pick(['#8b8d8c', '#858887', '#919392'], .03), stone(), .5)
        for _ in range(18): x, y = i*208+RNG.uniform(10, 198), 208+RNG.uniform(10, 198); B(stone()).add(tr(prism([(0, 0), (RNG.uniform(2, 5), 1), (2, RNG.uniform(2, 5))], 0, 1, .2), x, y, .6, rot=RNG.uniform(0, 6)), '#74777a')
    pin = lambda reg, c: slab(reg, .62, .78, c, pint(), .05); Y = 208; BL, AM = '#b8b6aa', '#c08c22'
    x = 208; [pin(sbox(x+k-3, Y, x+k+3, Y+208), BL) for k in (3, 104, 205)]; [slab(sbox(x+k-30, Y+88, x+k+30, Y+96), .6, 9, '#d8d4c4', stone(), 2) for k in ()]
    x = 416; [pin(sbox(x+k*52+8, Y+101, x+k*52+44, Y+107), AM) for k in range(4)]; pin(Polygon([(x+60, Y+42), (x+128, Y+42), (x+128, Y+28), (x+158, Y+50), (x+128, Y+72), (x+128, Y+58), (x+60, Y+58)]), BL); pin(Polygon([(x+148, Y+150), (x+80, Y+150), (x+80, Y+136), (x+50, Y+158), (x+80, Y+180), (x+80, Y+166), (x+148, Y+166)]), BL)
    x = 624; [slab(EL(x+a, Y+b, r, r*.8, 40, .14), .62, .7+r*.004, c, gloss(), .03) for a, b, r, c in ((84, 70, 40, '#3a3b3e'), (120, 52, 15, '#434447'), (60, 112, 10, '#3e3f42'))]; bx(54, 54, 1.4, x+148, Y+150, -.2, '#2a2d30'); [bx(3.4, 48, 2, x+128+k*8, Y+150, .4, '#9aa0a4', metal(), .4) for k in range(6)]
    x = 832; [pin(sbox(x+13+k*34, Y+30, x+31+k*34, Y+178), BL) for k in range(6)]
def su_inver(en):   # baldosa de barro en espiga levantada por la hierba: 0 entera · 1 musgo · 2 rota con hierba · 3 charco · 4 raíces
    slab(sbox(-6, 416, 1046, 624), -8, -4.5, '#4a3624', soil()); hier = []
    for i in range(5):
        hue = {2: EL(104, 104, 78, 66, 40, .2), 3: EL(100, 108, 62, 50, 40, .12), 4: EL(110, 96, 70, 80, 40, .2)}.get(i, Polygon())
        for a in range(8):
            for b in range(16):
                x, y = a*26+13, b*13+6.5; v = (a+b//2) % 2; 
                if v: p = [(x, y, 25, 12, 0)] 
                else:
                    if b % 2: continue
                    p = [(a*26+6.5, b*13+13, 12, 25, 0), (a*26+19.5, b*13+13, 12, 25, 0)]
                for px, py, w, d, r in p:
                    q = sbox(px-w/2, py-d/2, px+w/2, py+d/2); m = min(px, py, 208-px, 208-py) 
                    if hue.intersects(q) and hue.intersection(q).area > q.area*.35: continue
                    roto = m > 20 and RNG.random() < .05; c = pick(['#b0684a', '#a35c40', '#bd7654', '#96543c'], .06); c = mix(c, '#3f7a34', .55) if i == 1 and math.hypot(px-104, py-104) < 60+20*SN(px) and RNG.random() < .7 else c
                    bx(w, d, 2.4+(RNG.uniform(0, .8)), i*208+px, 416+py, -4.6-(.6 if roto else 0), c, stone(), .7, RNG.uniform(-.05, .05) if m > 20 else 0)
        if i in (2, 4) or i == 1: hier.append((i, hue))
    for i, hue in hier:
        reg = hue.buffer(9) if i != 1 else EL(104, 104, 60, 52, 30, .3); n = 6800 if i != 1 else 1500; xs = pts_in(reg, n); X, Y = np.array(xs).T if np.array(xs).shape[1] == 2 else xs; X, Y = X+i*208, Y+416
        a = NR.uniform(0, TAU, len(X)); L = NR.uniform(5, 12, len(X))*(1 if i != 1 else .5); w = 1.3; V = np.empty((len(X), 3, 3)); V[:, 0] = np.c_[X-np.sin(a)*w, Y+np.cos(a)*w, np.full(len(X), -4.6)]; V[:, 1] = np.c_[X+np.sin(a)*w, Y-np.cos(a)*w, np.full(len(X), -4.6)]; V[:, 2] = np.c_[X+np.cos(a)*L*.7, Y+np.sin(a)*L*.7, -4+L*.6]
        pal = np.array([lin(c) for c in ('#5c9a3a', '#74b248', '#4a8434', '#8cc258')]); C = np.repeat(pal[NR.integers(0, 4, len(X))], 3, 0); C[0::3] *= .55; C[1::3] *= .55; nz = np.tile([[0, 0, 1.]], (len(X)*3, 1)); B(leaf(), True).add((V.reshape(-1, 3), np.arange(3*len(X)), np.full(len(X), 3)), C, normals=nz)
    [flower(2*208+x, 416+y, 5, 5, c) for x, y, c in ((70, 80, '#ffffff'), (130, 110, '#ffd84a'), (96, 140, '#ff9ac8'), (144, 72, '#ffffff'), (62, 120, '#c8a0ff'))]
    slab(EL(724, 524, 74, 60, 40, .12), -5, -3.6, '#3f9a94', gloss(), .3); slab(EL(724, 524, 58, 46, 40, .12), -5, -3.45, '#2c7c7a', gloss(), .1); [B(stone(), True).add(tr(rock(RNG.uniform(5, 9), .6), 724+74*CS(a)*RNG.uniform(.94, 1.06), 524+60*SN(a)*RNG.uniform(.94, 1.06), -4), pick(['#9a9484', '#86806f'])) for a in np.arange(26)*TAU/26]; [disco(r, .7, 624+x, 416+y, -3.4, '#5f9a48', leaf(), 20, .3) for x, y, r in ((80, 96, 9), (112, 124, 12), (124, 90, 7))]
    for a in np.arange(6)*TAU/6+.3: x, y = 942, 512; lam([(x, y, -5), (x+CS(a)*34, y+SN(a)*34, 1), (x+CS(a+.35)*66, y+SN(a+.35)*66, -1), (x+CS(a+.2)*88, y+SN(a+.2)*86, -7)], 6-a*.4, pick(['#7a5a3a', '#6a4c30']), wood(), 1)
def su_mall(en):   # terrazo crema con dibujos de los ochenta: 0 y 1 lisos · 2 zigzag y triángulo · 3 rombo de menta · 4 reflejo del neón
    C1 = ('#c9bcb4', '#c2b4ac'); n0 = 624
    for i in range(5):
        for a in range(4):
            for b in range(4): bx(51.4, 51.4, 2, i*208+a*52+26, n0+b*52+26, -1.4, jit('#d08c9c' if (a+b) % 4 == 0 and i != 3 else pick(C1, .02), .02), gloss(), .4)
        for _ in range(190): x, y = i*208+RNG.uniform(3, 205), n0+RNG.uniform(3, 205); B(gloss()).add(tr(prism([(0, 0), (RNG.uniform(1.6, 4), .6), (1.4, RNG.uniform(1.6, 3.6))], 0, .3, .05), x, y, RNG.uniform(.5, .66), rot=RNG.uniform(0, 6)), pick(['#a8645e', '#6f9890', '#987c6a', '#b8848f', '#e4dcd6'], .05))
    _z = [0]
    def inc(reg, c): _z[0] = (_z[0]+1) % 9; slab(reg, .62, .84+_z[0]*.13, c, gloss(), .05)
    x, y = 416, n0; z = LineString([(x+18+k*18, y+(36 if k % 2 else 58)) for k in range(10)]).buffer(4.6, cap_style=2, join_style=2); inc(z, '#2f948e'); inc(Polygon([(x+40, y+170), (x+96, y+170), (x+68, y+114)]), '#c8527c'); inc(circle(x+146, y+138, 26, 40).difference(circle(x+146, y+138, 17, 40)), '#6c52b0'); [inc(circle(x+120+k*14, y+188, 3.6, 12), '#f2b43c') for k in range(5)]
    x = 624; inc(Polygon([(x+104, y+14), (x+194, y+104), (x+104, y+194), (x+14, y+104)]).difference(Polygon([(x+104, y+30), (x+178, y+104), (x+104, y+178), (x+30, y+104)])), '#3f9c92'); inc(Polygon([(x+104, y+52), (x+156, y+104), (x+104, y+156), (x+52, y+104)]).difference(circle(x+104, y+104, 14, 30)), '#c8688a')
    x = 832; [bx(16, 11, .8, x+a, y+b, 1, c, cloth(), .1, r) for a, b, c, r in ((60, 70, '#fff3b0', .5), (90, 130, '#ffffff', -.6), (150, 96, '#ffb4c8', 1.2))]; disco(9, 1, x+140, y+150, .8, '#d8d4c8', n=24, b=.3); disco(6, 1.2, x+140, y+150, 1.6, '#8a5a34', n=20, b=.2)
# ================================================================ muros y muebles
TAPA = ('#5a3420', '#8f9294', '#eef2ea', '#f6ece6'); CARA = ('#8e2430', '#7f8284', '#a8d4c0', '#f2a8bc'); PIE = ('#3a2014', '#c89a20', '#5a7a5c', '#3fb0a8')
def tab(z, x, y, w, d):
    hor = w > d; L = w if hor else d; U = lambda g, u, v, h: tr(g, *((x+u, y+v) if hor else (x+v, y+u)), h); q = lambda a, b, h, e=.4: cbox(*((a, b) if hor else (b, a)), h, e)
    B((wood, stone, pint, gloss)[z]()).add(tr(cbox(w, d, 80, 0), x, y), CARA[z]); B((wood, stone, pint, gloss)[z]()).add(U(q(L, 18, 4), 0, 0, 79), TAPA[z]); [B(pint()).add(U(q(L, 3, 9), 0, s*12.8, 0), PIE[z]) for s in (-1, 1)]
    if z == 0: [B(gold()).add(U(q(L, 1.8, 1.4, .3), 0, s*6.4, 83)) if False else B(metal()).add(U(q(L, 1.8, 1.4, .3), 0, s*6.4, 83), '#d8a848') for s in (-1, 1)]; [B(wood()).add(U(q(16, 7, 1.4, .8), -L/2+12+k*24, 0, 83), '#7a4a2c') for k in range(int(L/24))]; [bola(1.5, *((x-L/2+24*k, y) if hor else (x, y-L/2+24*k)), 84, '#e8c060', metal()) for k in range(1, int(L/24))]
    if z == 1: [B(pint()).add(U(prism(Polygon([(-7, -9), (1, -9), (7, 9), (-1, 9)]) if hor else Polygon([(-9, -7), (-9, 1), (9, 7), (9, -1)]), 0, .7, .1), -L/2+12+k*24, 0, 83), '#e2ac26' if k % 2 else '#26282b') for k in range(int(L/24))]
    if z == 2: [B(gloss()).add(U(q(41, 11, 1, .2), -L/2+24+k*48, 0, 82.6), '#8fd0b4') for k in range(int(L/48))]; [B(gloss()).add(U(q(12, 3, .5, .1), -L/2+16+k*48, -2, 83.6), '#d8f6e8') for k in range(int(L/48))]; lam([(*((x-L/2+t, y+7*SN(t*.05)) if hor else (x+7*SN(t*.05), y-L/2+t)), 85) for t in np.arange(0, L+1, 12)], 1.5, '#4a7a34', leaf()); [hoja(*((x-L/2+t, y+7*SN(t*.05)) if hor else (x+7*SN(t*.05), y-L/2+t)), 85, RNG.uniform(0, 6), RNG.uniform(6, 10), 2.6, pick(['#5a9a3c', '#74b04a', '#468434'])) for t in np.arange(5, L, 6.4)]
    if z == 3: B(glow(3.2)).add(U(q(L, 2.6, 2, .5), 0, -3, 83), '#ff5a9c'); B(glow(2.6)).add(U(q(L, 2.6, 2, .5), 0, 3, 83), '#3fe0d4')
def muebles(out):
    for z in range(4):
        if SOLO not in (None, z): continue
        seed(900+z); tab(z, 260, 24+44*z, 480, 24); tab(z, 24+44*z, 440, 24, 480)
        for x in (560, 620):
            y = 24+44*z; bx(30, 30, 86, x, y, 0, ('#4a2818', '#7a7d80', '#dfe8dc', '#f6ece6')[z], (wood, stone, pint, gloss)[z](), 1.4); bx(21, 21, 3, x, y, 86, ('#d8a848', '#e2ac26', '#8fd0b4', '#ff7aa8')[z], (metal, pint, gloss, gloss)[z](), .8)
            if z == 0: bola(6, x, y, 91, '#e8c060', metal())
            if z == 1: words('P', x, y, 17, 89.4, .8, '#26282b')
    L = [sofa_, equipaje, arana, cena, helechera, mostrador, lambda: coche(('#3c6ea8', '#2f588a')), lambda: coche(('#e0a828', '#b98418'), 1), lona, conos, carro, barrera, semillero, carretilla, monstera, dalia, setas, atrapamoscas, jardinera, maniquies, quiosco, teles, cohete, escalera]
    for i, f in enumerate(L):
        if SOLO is not None and i//6 != SOLO: continue
        seed(1300+i); grupo(f, 300+(i % 6)*200, 400+(i//6)*200)
    shoot(out, 0, 0, 1400, 1100, 2 if SOLO is None else 1, 44 if SOLO is None else 16, alpha=True)
# hotel
def sofa_():
    V, V2 = '#1f5a48', '#2c7058'; bx(136, 52, 18, 0, 4, 4, V, leaf(), 7); lam([(-64, 26, 34), (-66, -20, 38), (-50, -30, 40), (50, -30, 40), (66, -20, 38), (64, 26, 34)], 11, V2, leaf()); [bx(56, 42, 9, s*29, 6, 20, V2, leaf(), 6) for s in (-1, 1)]
    [bola(1.7, s*29+a*18, 6+b*13, 29.4, '#123a2e') for s in (-1, 1) for a in (-1, 0, 1) for b in (-1, 1)]; [bola(1.6, -50+k*10, -21, 47, '#d8a848', metal()) for k in range(11)]; bx(30, 26, 9, -42, 2, 30, '#c8902c', cloth(), 5, .5); bx(26, 24, 9, 46, 0, 30, '#8e2430', cloth(), 5, -.35)
def equipaje():
    bx(96, 52, 5, 0, 0, 10, '#8e2430', cloth(), 2); [lam([(-48, s*26, 12), (48, s*26, 12)], 2.6, '#d8a848') for s in (-1, 1)]; [lam([(s*48, -26, 12), (s*48, 26, 12)], 2.6, '#d8a848') for s in (-1, 1)]; [disco(7, 6, a*44, b*28, 0, '#2a2422', n=18) for a in (-1, 1) for b in (-1, 1)]
    for x, y, w, d, h, c, r in ((-22, -4, 44, 32, 20, '#7a4a2a', .06), (24, 2, 34, 40, 26, '#2f4a6a', -.08)): grupo(lambda: (bx(w, d, h, 0, 0, 15, c, leaf(), 4), [bx(3, d+.8, h+.8, s*w*.3, 0, 15, '#d8b070', leaf(), 1) for s in (-1, 1)], lam([(-7, 0, 15+h), (-7, 0, 20+h), (7, 0, 20+h), (7, 0, 15+h)], 1.6, '#2a1c14')), x, y, 0, r)
    bx(26, 20, 13, -24, -2, 36, '#b8892f', leaf(), 3, .5); disco(12, 9, 22, 4, 42, '#e8dcc0', cloth(), 28); disco(8, 12, 22, 4, 42, '#f2e8d0', cloth(), 24, 3); aro(8.6, 1.4, 46, '#8e2430', cloth(), 22, 4)
    for s in (-1, 1): lam([(s*46, -24, 12), (s*46, -24, 74), (s*30, -12, 92), (0, 0, 98)], 2.2, '#e8bc58'); lam([(s*46, 24, 12), (s*46, 24, 74), (s*30, 12, 92), (0, 0, 98)], 2.2, '#e8bc58')
    bola(4.4, 0, 0, 99, '#f0cc70', metal())
def arana():   # lámpara de araña que se ha caído: tres aros de latón, velas y lágrimas de cristal
    [aro(R, 2.4, z, '#d8a848') for R, z in ((62, 10), (40, 22), (18, 34))]; [lam([(62*CS(a), 62*SN(a), 10), (40*CS(a), 40*SN(a), 22), (18*CS(a), 18*SN(a), 34), (0, 0, 42)], 1.8, '#c8983c') for a in np.arange(8)*TAU/8]
    for R, z, n in ((62, 10, 16), (40, 22, 10)):
        for k in range(n): a = k*TAU/n+.1; x, y = R*CS(a), R*SN(a); disco(5, 2, x, y, z+2, '#e8c060', metal(), 16, .6); disco(2.6, 11, x, y, z+4, '#fbf2dc', n=12); (bola(2.8, x, y, z+17, '#ffc860', glow(7)) if k % 3 else None)
    for k in range(70): a = RNG.uniform(0, TAU); r = RNG.uniform(20, 74); bola(RNG.uniform(1.6, 3.2), r*CS(a), r*SN(a), 2, pick(['#dff2ff', '#ffffff', '#b8dcf0'], .03), gloss())
    [lam([(62*CS(a), 62*SN(a), 9), (52*CS(a+.1), 52*SN(a+.1), 3), (40*CS(a+.2), 40*SN(a+.2), 20)], 1.2, '#cfeaf8', gloss()) for a in np.arange(12)*TAU/12]; bola(8, 0, 0, 44, '#f0cc70', metal())
    lam([(4, 0, 46), (30, -14, 30), (60, -40, 6), (84, -46, 3)], 2.4, '#6a4a24')
def cena():
    slab(EL(0, 0, 47, 47, 64, .02), 28, 31, '#f6efe0', cloth(), 1.5); [slab(Polygon([(CS(a)*30, SN(a)*30), (CS(a+.36)*50, SN(a+.36)*50), (CS(a-.36)*50, SN(a-.36)*50)]), 30.6, 31.4, '#e8dcc4', cloth(), .3) for a in np.arange(8)*TAU/8]
    for a in np.arange(4)*TAU/4: 
        def pl(): disco(11, 2, 0, 0, 0, '#ffffff', gloss(), 30, .8); aro(9.6, .7, 2, '#d8a848'); [bx(1.8, 15, 1, s*15, 0, 0, '#d8dce0', metal(), .3) for s in (-1, 1)]; disco(3.6, 9, 10, -13, 0, '#dff0f8', gloss(), 14)
        grupo(pl, 32*CS(a), 32*SN(a), 31.4, a+math.pi/2)
    disco(9, 4, 0, 0, 31, '#d8a848', metal(), 26); [bola(4.6, 6*CS(a), 6*SN(a), 40, pick(['#c8283c', '#e04a5a']), leaf()) for a in np.arange(6)*TAU/6]; bola(4.6, 0, 0, 44, '#e86a78', leaf()); [hoja(0, 0, 36, a, 17, 4, '#3f7a3a') for a in np.arange(7)*TAU/7]
    for a in np.arange(4)*TAU/4+TAU/8:
        def silla_(): bx(27, 27, 7, 0, 0, 17, '#8e2430', cloth(), 6); lam([(-13, 14, 20), (-13, 17, 42), (0, 19, 48), (13, 17, 42), (13, 14, 20)], 3, '#6a3a20', wood()); [disco(2.2, 18, sx*11, sy*11, 0, '#5a301a', wood(), 10) for sx in (-1, 1) for sy in (-1, 1)]
        grupo(silla_, 66*CS(a), 66*SN(a), 0, a-math.pi/2+(.5 if a < 1 else 0))
def helechera():
    B(metal(), True).add(lathe([(20, 0), (27, 10), (31, 26), (28, 34), (24, 34), (22, 28)], 40), '#d8a848'); aro(29.5, 1.8, 33, '#f0cc70'); disco(23, 27, 0, 0, 0, '#3a281a', soil())
    for k in range(46): a = k*2.4; q = k/46; hoja(5*CS(a), 5*SN(a), 30+14*(1-q), a+RNG.uniform(-.1, .1), 34+38*q, 4.6+2*q, pick(['#3f8a44', '#2f7238', '#56a452', '#6cb85c'], .06), .3)
def mostrador():
    r = sector(0, 30, 46, 74, math.pi*1.06, math.pi*1.94); slab(r, 0, 38, '#5a3420', wood(), 1); slab(r.buffer(3.4), 38, 42, '#e8e0d0', gloss(), 1.2); slab(sector(0, 30, 70, 74, math.pi*1.07, math.pi*1.93), 42, 43, '#d8a848', metal(), .2)
    disco(6.6, 2, -30, -22, 42, '#6a4424', wood(), 22); B(metal(), True).add(tr(ball(6, 18, True), -30, -22, 44), '#f0cc70'); bola(1.6, -30, -22, 51, '#c8983c', metal()); bx(30, 21, 2.4, 14, -28, 42, '#f4ecd6', cloth(), .4, .06); bx(14, 20, 1, 7, -28, 44, '#e8dec4', cloth(), .2, .06); lam([(26, -32, 45), (36, -40, 56)], 1, '#2a2420'); 
    [(bx(5, 13, 1.6, -4+k*9-46, 4+k*0, 42, '#8e2430', leaf(), .6, .2*k), aro(3, .8, 43, '#d8a848', None, -4+k*9-46, 14)) for k in range(2)]; disco(8, 3, 46, -10, 42, '#2f5a4a', gloss(), 24); B(glow(2.4), True).add(tr(lathe([(15, 0), (12, 9), (5, 13)], 26), 46, -10, 56), '#ffd890'); lam([(46, -10, 44), (46, -10, 58)], 1.6, '#d8a848')
# aparcamiento
def rueda(x, y, w=11, r=13): B(leaf(), True).add(tr(cyl(r, w, 24, 2), x-w/2, y, r, tilt=('Y', math.pi/2)), '#1c1d20')
def coche(C, taxi=0):   # visto desde arriba, morro hacia arriba (−Y): 78×166
    c, d = C; [rueda(sx*35, sy*50) for sx in (-1, 1) for sy in (-1, 1)]; cu = Polygon([(-35, -70), (-28, -80), (-12, -83), (12, -83), (28, -80), (35, -70), (38, -40), (37, 40), (36, 70), (28, 81), (-28, 81), (-36, 70), (-37, 40), (-38, -40)]).buffer(-3).buffer(3)
    slab(cu, 9, 27, d, gloss(), 5); slab(cu.buffer(-2.5), 26, 33, c, gloss(), 4.5); cab = Polygon([(-28, -26), (28, -26), (31, 20), (28, 54), (-28, 54), (-31, 20)]).buffer(-4).buffer(4); slab(cab, 32, 45, '#1b2630', gloss(), 5); slab(Polygon([(-23, -10), (23, -10), (25, 16), (22, 36), (-22, 36), (-25, 16)]).buffer(-4).buffer(4), 45, 49, c, gloss(), 2.4)
    inclina(lambda: slab(Polygon([(-19, -3), (4, -3), (-3, 4), (-22, 4)]), 0, .6, '#6f8c9c', gloss(), .1), 0, -18, 44.4, 0); [lam([(s*30, -28, 33), (s*25, -8, 47)], 1.6, d, gloss()) for s in (-1, 1)]; [lam([(s*30, 54, 33), (s*24, 36, 47)], 1.6, d, gloss()) for s in (-1, 1)]
    lam([(-24, -68, 33), (0, -71, 34.5), (24, -68, 33)], .9, d, gloss()); [lam([(s*13, -76, 32.6), (s*15, -32, 34)], .8, d, gloss()) for s in (-1, 1)]; lam([(-28, 62, 33.4), (28, 62, 33.4)], .8, d, gloss())
    for s in (-1, 1): disco(1, 1, 0, 0, 0, d); el(s*25, -76, 27, 8, 4.4, 4, '#fff6d8', gloss()); el(s*27, 77, 27, 7, 3.4, 4, '#d02a24', gloss()); el(s*42, -20, 34, 5, 3.4, 3, d, gloss())
    bx(48, 5, 6, 0, -83, 12, '#c8ccd0', metal(), 2); bx(48, 5, 6, 0, 81, 12, '#c8ccd0', metal(), 2)
    if taxi: bx(26, 11, 7, 0, 12, 49, '#fff4c8', glow(1.2), 1.6); words('TAXI', 0, 12, 8.4, 56, .6, '#26282b'); [bx(6, 6, .5, s*33.2, -30+k*6+0, 32.7, '#26282b' if (k+(s > 0)) % 2 else '#f6f2e4', pint(), .05) for s in (-1, 1) for k in range(10)]
def lona():   # coche tapado con una lona, a saber desde cuándo
    [rueda(sx*33, sy*48, 10, 12) for sx in (-1, 1) for sy in (-1, 1)]
    def h(X, Y): u, v = np.abs(X)/44, np.abs(Y)/86; b = np.clip(1-np.maximum(u, v)**7, 0, 1); cab = np.exp(-((np.abs(X)/31)**5+(np.abs(Y-12)/46)**5)); return 3+28*b**.6+15*cab+1.4*np.sin(X*.33+np.sin(Y*.09)*2)*b+1.1*np.sin(Y*.21+X*.12)
    def c(X, Y, Z): k = .5+.5*fnoise(X, Y, .05, 8); return np.array(lin('#b9b2a0'))*(.86+.2*k)[..., None]+(np.array(lin('#8a8270'))-np.array(lin('#b9b2a0')))*(np.clip(np.abs(np.sin(X*.33+np.sin(Y*.09)*2))-.86, 0, 1)*2)[..., None]
    terrain(-48, -90, 48, 90, 1.6, h, c, cloth(), True, lambda X, Y: (np.abs(X)/47)**8+(np.abs(Y)/89)**8 < 1); [lam([(-46, y, 8), (-30, y, 33), (0, y+1, 36 if abs(y) > 50 else 50), (30, y, 33), (46, y, 8)], 1.4, '#6a5a3a', cloth()) for y in (-56, 58)]
def cono(x, y, r=0): bx(27, 27, 3, x, y, 0, '#2a2b2e', leaf(), 1.4, r); B(pint(), True).add(tr(lathe([(10.5, 3), (3, 34), (2, 35)], 26), x, y), '#f0641e'); aro(7.6, 1.5, 14, '#fbf6ea', pint(), x, y); aro(5.2, 1.3, 23, '#fbf6ea', pint(), x, y); disco(1.8, .6, x, y, 34.8, '#26282b', n=10, b=.1)
def conos():
    cono(-46, 20, .2); cono(48, 12, .5); cono(14, 44, .8); grupo(lambda: (B(pint(), True).add(tr(lathe([(10.5, 0), (3, 31), (2, 32)], 26), 0, 0, 0, tilt=('X', math.pi/2)), '#f0641e'), bx(27, 3, 27, 0, 1, -8, '#2a2b2e', leaf(), 1)), -26, 52, 10, .7)
    bx(112, 9, 14, 0, -18, 18, '#f6f2e6', pint(), 1); [slab(Polygon([(-52+k*24, -22.4), (-40+k*24, -22.4), (-46+k*24, -13.6), (-58+k*24, -13.6)]).intersection(sbox(-56, -23, 56, -13)), 32, 32.7, '#d8342a', pint(), .1) for k in range(6)]; [bx(6, 34, 5, s*42, -18, 0, '#5a5d62', metal()) for s in (-1, 1)]; [bola(5, s*46, -18, 38, '#ffb030', glow(4)) for s in (-1, 1)]
def carro():   # carritos de la compra encajados y uno volcado de ruedas
    def uno(k):
        for z, a, b in ((38, 21, 32), (28, 19, 29)): lam([(-a, b, z), (-a+3, -b, z), (a-3, -b, z), (a, b, z), (-a, b, z)], 1.4, '#c4ccd2')
        [lam([(-19+t*38/7, 30, 28), (-16+t*32/7, -29, 28)], .9, '#aab4bc') for t in range(8)]; [lam([(-19, -26+t*9, 28), (19, -26+t*9, 28)], .9, '#aab4bc') for t in range(7)]; lam([(-21, 40, 44), (21, 40, 44)], 3, '#d8342a', gloss()); [lam([(s*21, 32, 38), (s*21, 40, 44)], 1.4, '#c4ccd2') for s in (-1, 1)]; [disco(4, 5, sx*15, sy*24, 0, '#2a2b2e', n=12) for sx in (-1, 1) for sy in (-1, 1)]
    [grupo(lambda: uno(k), k*2, 24-k*24, k*1.4, .04*k) for k in range(3)]; bx(18, 14, 16, -2, 28, 28, '#b8854a', cloth(), 1, .4)
    [grupo(lambda: B(leaf(), True).add(torus(15, 7, 30, 14, .8), '#222326'), 54+k*2, 34-k*3, 6+k*11) for k in range(3)]
def barrera():   # caseta del ticket con su barrera
    bx(38, 32, 56, -44, 0, 0, '#e2ac26', pint(), 4); bx(30, 24, 3, -44, 0, 56, '#f4c850', pint(), 1.5); bx(24, 4, 14, -44, 15.4, 34, '#1c2630', gloss()); bx(14, 5, 3, -44, 17, 24, '#26282b'); bola(5, -44, -4, 62, '#ff4a30', glow(5)); bx(20, 12, 3, -22, 0, 44, '#5a5d62', metal())
    lam([(-24, 0, 46), (88, 6, 44)], 4.4, '#f6f2e6', pint()); [lam([(-12+k*22, .7+k*1.2, 45.4), (-2+k*22, 1.2+k*1.2, 45.2)], 5, '#d8342a', pint()) for k in range(5)]; words('TICKET', -44, -2, 7, 59.2, .5, '#3a2a10'); bx(92, 46, 4, -20, 0, 0, '#9a9c9e', stone(), 2)
# invernadero
def maceta(x, y, r, z=0, c='#b8623c'): B(stone(), True).add(tr(lathe([(r*.72, 0), (r*.95, r*1.1), (r*1.05, r*1.1), (r*1.05, r*1.35), (r*.86, r*1.35), (r*.84, r*1.1)], 22), x, y, z), jit(c, .06)); disco(r*.86, r*1.16, x, y, z, '#3f2c1c', soil(), 18)
def semillero():
    [bx(140, 13, 4, 0, -22+k*15, 26, pick(['#b08a5a', '#a07a4c', '#bc9868'], .05), wood(), 1) for k in range(4)]; [bx(7, 7, 26, sx*62, sy*20, 0, '#8a6840', wood()) for sx in (-1, 1) for sy in (-1, 1)]
    for i in range(7):
        for j in range(2):
            x, y = -57+i*19, -13+j*26
            if (i, j) == (4, 1): continue
            maceta(x, y, 7.6, 30); c = pick(['#7ab84a', '#5a9a3c', '#8cc85a']); [hoja(x, y, 40, a+i, 7+(i*j) % 4*2.2, 2.6, c) for a in np.arange(6)*TAU/6]; flower(x, y, 48, 5, ('#ff9ac0', '#ffd84a', '#ffffff', '#b890ff')[(i+j) % 4]) if (i+j) % 2 else None
    lam([(16, 16, 32), (30, 10, 32)], 2, '#8a5a30', wood()); slab(EL(36, 7, 7, 4, 16), 31, 32, '#a8b0b4', metal(), .3)
def carretilla():
    B(gloss(), True).add(tr(lathe([(0, 4), (22, 4), (34, 22), (36, 24), (33, 24), (22, 8)], 36), 0, -6, 10), '#3f8a6a'); disco(30, 14, 0, -6, 14, '#4a3422', soil(), 30, 6); [lam([(s*24, 8, 24), (s*25, 40, 28), (s*22, 66, 32)], 3, '#a87844', wood()) for s in (-1, 1)]; [lam([(s*22, 58, 31), (s*22, 68, 32)], 4, '#c84030', leaf()) for s in (-1, 1)]; B(leaf(), True).add(tr(cyl(12, 9, 24, 2), -4.5, -48, 12, tilt=('Y', math.pi/2)), '#2a2b2e')
    [bush(x, y, 10, 26, leafs=4, dens=.13, squash=.7) for x, y in ((-11, -14), (13, -8))]; [flower(x, y, 38, 6, c) for x, y, c in ((-14, -18, '#ff6a8a'), (-6, -9, '#ffd84a'), (12, -14, '#ffffff'), (17, -3, '#ff6a8a'), (4, 6, '#c890ff'))]
    B(gloss(), True).add(tr(cyl(13, 24, 28, 3), 52, 24), '#5a9ac0'); lam([(60, 16, 8), (74, 2, 26), (78, -3, 30)], 3, '#5a9ac0', gloss()); disco(6, 3, 79, -4, 29, '#88b8d4', gloss(), 18); lam([(44, 32, 6), (36, 42, 18), (46, 32, 26)], 2.2, '#4a86aa', gloss()); disco(10, 1, 52, 24, 22, '#24404e', gloss(), 24)
def monstera():   # hojas enormes con cortes
    maceta(0, 0, 21, 0, '#d8d0c0')
    for k in range(13):
        a = k*2.4; q = k/13; L = 30+36*q; z = 52-22*q; x, y = CS(a)*L*.62, SN(a)*L*.62; lam([(0, 0, 24), (x*.6, y*.6, z), (x, y, z)], 1.6, '#4a7a34', leaf()); s = 21+8*q; pts = []
        for t in np.linspace(-math.pi, math.pi, 90, endpoint=False): r = s*(.72+.34*math.cos(t*.5)**2)*(1-.42*max(0, math.sin(t*7+1.4))**6*(abs(t) > .4)*(abs(t) < 2.7)); r *= 1-.4*math.exp(-((abs(t)-math.pi)/.3)**2); pts.append((x+CS(a+t)*r, y+SN(a+t)*r))
        g = Polygon(pts).buffer(0); slab(g, z, z+1.4, pick(['#2f7a44', '#3c8c4c', '#266a3a', '#4a9c54'], .05), leaf(), .8); lam([(x-CS(a)*s*.3, y-SN(a)*s*.3, z+1.6), (x+CS(a)*s*.95, y+SN(a)*s*.95, z+1.5)], .8, '#8cc878', leaf())
def dalia():   # arriate con tres flores gigantes
    slab(EL(0, 0, 68, 50, 50, .05), 0, 10, '#8a8478', stone(), 3); slab(EL(0, 0, 60, 42, 50, .05), 8, 12, '#4a3422', soil(), 1)
    [hoja(RNG.uniform(-46, 46), RNG.uniform(-28, 28), 12, RNG.uniform(0, 6), RNG.uniform(14, 24), 5, pick(['#4a9040', '#5fa84c', '#3a7a38'])) for _ in range(46)]
    for x, y, R, c1, c2 in ((-26, -4, 32, '#ff5a7a', '#ffb0a8'), (32, 8, 27, '#ff9a3c', '#ffe08a'), (10, -30, 19, '#b06ae8', '#e8c0ff')):
        for f in range(5): n = 13-f; [hoja(x, y, 20+f*5, k*TAU/n+f*.25, R*(1-f*.17), 5.4-f*.6, mix(c1, c2, f/5), .22, leaf()) for k in range(n)]
        bola(R*.13, x, y, 48, '#ffd24a', leaf())
def setas():   # setas que alumbran, sobre un tronco
    lam([(-66, 18, 10), (-10, 8, 13), (62, 22, 10)], 15, '#6a4c32', wood()); [aro(15, 1.4, 10, '#a88a60', wood()) for _ in ()]; [bush(x, y, 9, 18, ('#3a5a28', '#5a8a38', '#7aac48', '#a4cc60'), 2.6, .3, .4) for x, y in ((-40, 14), (24, 14), (46, 20))]
    for x, y, r, h in ((-30, -14, 25, 34), (12, -26, 19, 44), (40, -8, 23, 28), (4, 30, 15, 24), (-58, 6, 13, 26), (64, 34, 12, 18)):
        lam([(x*.9, y*.9, 0), (x, y, h)], r*.2, '#e8f0e0', leaf()); B(mat('seta', .4, emit=.32, noise=.12, nscale=4, ao=.5), True).add(tr(lathe([(r*.2, -2), (r*.9, -4), (r, 0), (r*.86, r*.34), (r*.5, r*.6), (0, r*.68)], 36), x, y, h), jit('#28b8a8', .06)); [bola(r*.1, x+CS(a)*r*q, y+SN(a)*r*q, h+r*.62*(1-q*q*.8), '#d8fff0', glow(2)) for a, q in ((.3, .55), (1.7, .62), (2.9, .5), (4.1, .64), (5.3, .56), (0, 0))]
def atrapamoscas():   # planta carnívora de dos bocas
    [hoja(0, 0, 4, a, RNG.uniform(50, 72), 8, pick(['#4f9a40', '#3f8438', '#68b04c']), .32) for a in np.arange(13)*TAU/13+.1]
    for a, L, s in ((-.9, 34, 1), (2.1, 32, .86), (.75, 40, .7)):
        x, y = CS(a)*L, SN(a)*L; lam([(0, 0, 6), (x*.6, y*.6, 30), (x, y, 34)], 5*s, '#6ab04a', leaf())
        def boca():
            for q in (-1, 1):
                pts = [(24*CS(t), q*abs(20*SN(t))+q*1.5) for t in np.linspace(0, math.pi, 24)]; slab(Polygon(pts), 0, 5, '#6cb84c', leaf(), 2); slab(Polygon([(p[0]*.84, p[1]*.82+q*1) for p in pts]), 4.6, 6, '#d83a5a', gloss(), .8); [lam([(24*CS(t), q*21*SN(t), 5), (31*CS(t), q*29*SN(t), 9)], 1.3, '#f4f6d8', leaf()) for t in np.linspace(.35, 2.8, 9)]; [bola(1.5, 11*CS(t), q*10*SN(t)+q*1, 6.6, '#ffc0c8') for t in (.7, 1.6, 2.5)]
        grupo(boca, x, y, 36, a, s)
# centro comercial
def palma(z, R, n=11):
    for k in range(n):
        a = k*TAU/n+RNG.uniform(-.1, .1); L = R*RNG.uniform(.9, 1.05); p = [(CS(a)*L*t, SN(a)*L*t, z+22*SN(t*2.7)-t*t*30) for t in np.linspace(0, 1, 9)]; lam(p, 1.5, '#4f7a2c', leaf())
        for q in range(1, 9):
            for s in (-1, 1): t = p[q]; b = a+s*.9; l = R*.31*SN(math.pi*(q/9*.8+.14)); B(leaf(), True).add(tube([t, (t[0]+CS(b)*l, t[1]+SN(b)*l, t[2]-4)], 2.8, 6, .5), pick(['#3f9a5c', '#56b06c', '#2f8450'], .06))
def jardinera():   # banco redondo con palmera
    slab(circle(0, 0, 62, 60).difference(circle(0, 0, 42, 60)), 12, 18, '#f28cae', gloss(), 2.4); slab(circle(0, 0, 57, 60).difference(circle(0, 0, 38, 60)), 0, 13, '#e8dcd4', gloss(), .5); slab(circle(0, 0, 43, 60).difference(circle(0, 0, 36, 60)), 0, 25, '#4fc0b4', gloss(), 2); disco(37, 20, 0, 0, 0, '#4a3422', soil()); [lam([(43*CS(a), 43*SN(a), 18.4), (61*CS(a), 61*SN(a), 18.4)], .7, '#c8607f') for a in np.arange(16)*TAU/16]; lam([(0, 0, 18), (3, 2, 50), (0, 0, 74)], 5, '#9a7a4e', wood()); palma(76, 54)
    bx(20, 15, 22, 44, 27, 18, '#8a6ad8', gloss(), 2, .5); lam([(38, 24, 40), (44, 27, 50), (50, 30, 40)], 1.2, '#f6ece6')
def maniqui(x, y, r, ropa, pelo_, gorro=None):
    def f():
        disco(17, 3, 0, 0, 0, '#d8dce0', metal(), 30); el(0, 0, 58, 17, 9, 12, ropa, cloth()); [lam([(s*15, 0, 62), (s*21, -8, 48), (s*17, -18, 40)], 3.6, ropa, cloth()) for s in (-1, 1)]; [bola(3.6, s*17, -19, 40, '#f0e6dc') for s in (-1, 1)]; lam([(0, 0, 66), (0, 0, 76)], 4, '#f0e6dc', gloss()); el(0, -1, 84, 9.4, 11, 11, '#f0e6dc', gloss())
        if pelo_: el(0, 2.6, 88, 10.4, 10.4, 10, pelo_, leaf())
        if gorro: disco(16, 2, 0, 1, 92, gorro, cloth(), 30); disco(9.6, 9, 0, 1, 93, gorro, cloth(), 24, 3)
    grupo(f, x, y, 0, r)
def maniquies(): slab(EL(0, 4, 70, 44, 50, .02), 0, 7, '#fbf4ee', gloss(), 2); B(glow(2.4), True).add(tr(torus(1, .0, 8, 4)), '#ffffff'); grupo(lambda: (maniqui(-40, 4, .3, '#3fb8b0', '#d8a04a'), maniqui(4, -8, 0, '#f0709a', None, '#fff0c8'), maniqui(44, 8, 2.6, '#8a6ad8', '#3a2a24')), 0, 0, 7)
def quiosco():   # carrito de pretzels con sombrilla a rayas
    bx(96, 50, 34, 0, 12, 6, '#4fc0b4', gloss(), 4); bx(100, 54, 4, 0, 12, 40, '#fff4ea', gloss(), 1.4); bx(44, 26, 14, -24, 18, 44, '#c8e8f0', gloss(), 2); [aro(5, 1.9, 59, '#b87838', leaf(), -38+k*14, 18+(k % 2)*4) for k in range(3)]; bx(18, 14, 15, 34, 24, 44, '#f28cae', gloss(), 2); [disco(4, 11, 26+k*10, 6, 44, c, pint(), 14) for k, c in enumerate(('#ffffff', '#ffd84a'))]; [disco(9, 7, s*40, 38, 0, '#3a3a40', n=20) for s in (-1, 1)]
    n = 12; [B(cloth()).add(tr(((lambda a, b: (np.array([(0, 0, 26), (50*CS(a), 50*SN(a), 3), (54*CS((a+b)/2), 54*SN((a+b)/2), 0), (50*CS(b), 50*SN(b), 3)], float), np.array([0, 1, 2, 0, 2, 3]), np.array([3, 3])))(k*TAU/n, (k+1)*TAU/n)), 0, -14, 78), '#ff7da2' if k % 2 else '#fff6ee') for k in range(n)]; bola(4, 0, -14, 105, '#ffd84a'); lam([(0, -14, 40), (0, -14, 100)], 2, '#e8e4e0')
def teles():   # escaparate con televisores apilados
    bx(132, 50, 14, 0, 0, 0, '#fbf4ee', gloss(), 3)
    def tv(w, d, h, c, luzc): bx(w, d, h, 0, 0, 0, c, pint(), 4); bx(w*.62, d*.62, 5, 0, -d*.1, h, c, pint(), 3); inclina(lambda: bx(w*.78, h*.7, 1.4, 0, 0, 0, luzc, glow(1.5), 1.6), 0, d*.5+.4, h*.52, 1.05); [lam([(0, -d*.2, h+4), (s*18, -d*.5, h+26)], 1, '#c8ccd0') for s in (-1, 1)]
    for x, y, z, r, w, c, l in ((-42, 2, 14, .1, 46, '#4a4650', '#7ae8ff'), (8, 4, 14, -.06, 42, '#d8d0c4', '#ff8ac0'), (48, 2, 14, -.2, 36, '#f0709a', '#a8ffb0'), (-18, 0, 50, .16, 40, '#8a5a34', '#ffe07a')): grupo(lambda: tv(w, 38, 32, c, l), x, y, z, r)
def cohete():   # cohete de monedas
    bx(74, 60, 14, 0, 10, 0, '#8a6ad8', gloss(), 4); bx(60, 46, 2, 0, 10, 14, '#ffd84a', gloss(), 1); bx(20, 18, 40, 48, 28, 0, '#f0709a', gloss(), 3); bx(10, 3, 6, 48, 37, 26, '#26282b'); disco(4, 1.4, 48, 26, 40, '#ffd84a', metal(), 16)
    g = lathe([(0, -6), (15, -4), (20, 14), (21, 40), (17, 62), (9, 78), (0, 86)], 40); grupo(lambda: (B(gloss(), True).add(tr(g, 0, 44, 0, tilt=('X', math.pi/2)), '#f6f2ea'), B(gloss(), True).add(tr(lathe([(17.4, 61), (9.4, 78), (0, 87)], 40), 0, 44, 0, tilt=('X', math.pi/2)), '#e8433a'), B(gloss(), True).add(tr(torus(20.6, 2, 40, 10), 0, 20, 0, tilt=('X', math.pi/2)), '#3fb8b0')), 0, 0, 40)
    el(0, 0, 54, 12, 17, 9, '#26323c', gloss()); lam([(-13, -4, 56), (0, -12, 62), (13, -4, 56)], 1.6, '#ffd84a'); [slab(Polygon([(s*17, 16), (s*42, 44), (s*42, 56), (s*14, 44)]), 38, 43, '#e8433a', gloss(), 1.6) for s in (-1, 1)]; bx(4, 34, 14, 0, 38, 56, '#e8433a', gloss(), 1); [el(CS(a)*9, 50+0*a, 40+SN(a)*9, 5, 9, 5, '#ff9a3c', glow(2)) for a in np.arange(3)*TAU/3]
def escalera():   # tramo de escalera mecánica, parada
    bx(92, 176, 14, 0, 0, 0, '#c8ccd2', gloss(), 3); n = 13; [bx(52, 11.6, 6+k*3.4, 0, 72-k*12, 12, '#4a4d54' if k % 2 else '#565a62', metal(), .6) for k in range(n)]; [bx(52, 1.6, 1, 0, 77-k*12, 18+k*3.4, '#ffd23f', pint(), .2) for k in range(n)]
    for s in (-1, 1): bx(11, 172, 34, s*36, 0, 10, '#f0e8e4', gloss(), 2); lam([(s*36, 84, 30), (s*36, 60, 50), (s*36, -66, 76), (s*36, -84, 60)], 5, '#26282b', leaf()); lam([(s*43.5, 82, 20), (s*43.5, -82, 20)], 1.6, '#ff5a9c' if s < 0 else '#3fe0d4', glow(3))
    bx(52, 14, 6, 0, 84, 10, '#aab0b6', metal())
# ================================================================ la pieza grande de cada zona
def piano():   # tarima de mármol con un piano de cola que toca solo
    slab(circle(0, 0, 176, 120), 0, 7, '#d8ccb8', gloss(), 2); n = 28; [slab(sector(0, 0, 118, 168, k*TAU/n+.012, (k+1)*TAU/n-.012, 8), 6, 8.4, ('#efe6d4', '#2c2a30')[k % 2], gloss(), .8) for k in range(n)]; aro(171, 2.6, 8, '#d8a848'); slab(circle(0, 0, 115, 90), 6, 9, '#8e2430', cloth(), 1.5); aro(111, 2, 9.4, '#d8a848'); aro(104, 1, 9.4, '#d8a848')
    cu = Polygon(suave([(-58, 40), (-60, -8), (-56, -58), (-36, -92), (-6, -90), (10, -56), (30, -26), (56, -10), (62, 20), (60, 42)], 8)).buffer(0); cu = unary_union([cu, sbox(-60, 26, 60, 56)]).buffer(-3).buffer(3)
    slab(cu, 30, 52, '#141318', gloss(), 3); slab(cu.buffer(-7).difference(sbox(-80, 14, 80, 70)), 52, 53, '#c8923c', metal(), .3); ma = cu.buffer(-9).difference(sbox(-80, 12, 80, 70))
    for k in range(30):
        x = -50+k*3.5; g = LineString([(x, 12), (x*.86-6, -90)]).intersection(ma)
        if not g.is_empty and g.geom_type == 'LineString': p, q = g.coords[0], g.coords[-1]; lam([(*p, 54), (*q, 54)], .5, '#f0e0b0' if k < 12 else '#dfe4e8')
    bx(104, 5, 3, 0, 8, 53, '#8e2430', cloth(), 1)
    slab(cu.buffer(-1).intersection(Polygon([(-70, -110), (-26, -110), (-26, 10), (-70, 10)])).buffer(0), 74, 77, '#1c1a22', gloss(), 1.4); lam([(20, -30, 52), (-24, -40, 74)], 1.8, '#d8a848')
    bx(108, 20, 5, 0, 44, 52, '#141318', gloss(), 1); [bx(3.1, 17, 2, -50.4+k*3.36, 44, 57, '#fbf6ea', gloss(), .3) for k in range(31)]; [bx(2, 10, 2, -48.7+k*3.36, 40.6, 58.6, '#141318', gloss(), .3) for k in range(30) if k % 7 not in (2, 6)]; inclina(lambda: (bx(44, 26, 1.6, 0, 0, 0, '#1c1a22', gloss()), bx(17, 23, 1, -9, 0, 1.6, '#f6eed8', cloth(), .2), bx(17, 23, 1, 9, 0, 1.6, '#f6eed8', cloth(), .2)), 0, 22, 62, .6)
    bx(62, 26, 12, 0, 84, 16, '#8e2430', leaf(), 6); [bola(1.2, -20+k*10, 80+j*8, 28.4, '#5a1420') for k in range(5) for j in range(2)]; [disco(3, 20, s*25, 84+t*9, 8, '#141318', gloss(), 10) for s in (-1, 1) for t in (-1, 1)]
    for a in np.arange(8)*TAU/8+TAU/16: x, y = 146*CS(a), 146*SN(a); disco(8, 3, x, y, 8, '#d8a848', metal(), 22); lam([(x, y, 10), (x, y, 44)], 2.4, '#d8a848'); bola(4.6, x, y, 47, '#f0cc70', metal())
    for k in range(8):
        if k == 1: continue
        a, b = k*TAU/8+TAU/16, (k+1)*TAU/8+TAU/16; lam([(146*CS(a), 146*SN(a), 42), (138*CS((a+b)/2), 138*SN((a+b)/2), 26), (146*CS(b), 146*SN(b), 42)], 3.2, '#a82434', cloth())
def rampa():   # rampa de caracol que baja y no se sabe adónde
    R0, R1 = 92, 178; slab(circle(0, 0, 200, 120).difference(circle(0, 0, R1, 120)), -4, 16, '#9a9c9e', stone(), 2.5); n = 44; [slab(sector(0, 0, R1+3, 197, k*TAU/n, (k+.5)*TAU/n, 4), 15.6, 17, '#e2ac26', pint(), .3) for k in range(n)]
    t = np.linspace(0, TAU*1.7, 200); V, F, N, C = [], [], [], []
    for i, a in enumerate(t): z = -8-a*22; k = max(.05, 1-a/(TAU*1.5)); V += [(CS(a-.4)*R0, SN(a-.4)*R0, z), (CS(a-.4)*R1, SN(a-.4)*R1, z)]; C += [np.array(lin('#84868a'))*k]*2
    for i in range(len(t)-1): F += [2*i, 2*i+1, 2*i+3, 2*i+2]; N.append(4)
    B(stone(), True).add((np.array(V), np.array(F), np.array(N)), np.array(C))
    B(stone(), True).add(((lambda A: (np.array([(CS(a)*R1, SN(a)*R1, z) for a in A for z in (12, -260)]), np.array([v for i in range(len(A)-1) for v in (2*i, 2*i+1, 2*i+3, 2*i+2)]), np.full(len(A)-1, 4)))(np.linspace(0, TAU, 121))), '#6a6c70'); disco(R0, 250, 0, 0, -240, '#7a7c80', stone(), 80, 3); slab(circle(0, 0, R0, 90).difference(circle(0, 0, R0-9, 90)), 10, 26, '#b4b6b8', stone(), 2)
    for k in range(26): a = k*TAU/26; q = -8-(a+.4)*22; (slab(sector(0, 0, 133, 137, a, a+.11, 4), q-.5, q+1.6, '#e8e4d4', pint(), .1) if q > -120 else None)
    disco(R0-9, 14, 0, 0, 0, '#54575c', stone(), 80); slab(circle(0, 0, 60, 60), 13, 15, '#2f5a9a', pint(), .6); aro(60, 3, 15, '#f2f2ec', pint()); words('P', 0, 2, 78, 15, 1.6, '#f6f4ee'); [disco(5, 5, 74*CS(a), 74*SN(a), 13, '#ff9a30', glow(3), 14) for a in np.arange(8)*TAU/8]
def raices():   # el árbol que ha roto el invernadero: raíces y tronco (la copa va aparte)
    slab(EL(0, 0, 150, 142, 90, .05), -8, 5, '#4f3a26', soil(), 3); [bx(26, 12, 3, CS(a)*RNG.uniform(140, 170), SN(a)*RNG.uniform(136, 166), RNG.uniform(1, 6), pick(['#b0684a', '#a35c40', '#bd7654'], .06), stone(), .8, RNG.uniform(0, 6)) for a in np.linspace(0, TAU, 64)]
    P_ = np.array(pts_in(EL(0, 0, 146, 138, 60, .05), 9000)); X, Y = (P_ if P_.shape[0] == 2 else P_.T); a = NR.uniform(0, TAU, len(X)); L = NR.uniform(6, 14, len(X)); w = 1.5; V = np.empty((len(X), 3, 3)); V[:, 0] = np.c_[X-np.sin(a)*w, Y+np.cos(a)*w, np.full(len(X), 4)]; V[:, 1] = np.c_[X+np.sin(a)*w, Y-np.cos(a)*w, np.full(len(X), 4)]; V[:, 2] = np.c_[X+np.cos(a)*L*.7, Y+np.sin(a)*L*.7, 5+L*.6]
    pal = np.array([lin(c) for c in ('#5c9a3a', '#74b248', '#4a8434', '#8cc258')]); C = np.repeat(pal[NR.integers(0, 4, len(X))], 3, 0); C[0::3] *= .5; C[1::3] *= .5; B(leaf(), True).add((V.reshape(-1, 3), np.arange(3*len(X)), np.full(len(X), 3)), C, normals=np.tile([[0, 0, 1.]], (len(X)*3, 1)))
    for k in range(11):
        a = k*TAU/11+RNG.uniform(-.12, .12); R = RNG.uniform(150, 215); g = RNG.uniform(-.5, .5); lam([(CS(a)*20, SN(a)*20, 64), (CS(a)*50, SN(a)*50, 34), (CS(a+g*.3)*R*.55, SN(a+g*.3)*R*.55, 15), (CS(a+g*.7)*R*.8, SN(a+g*.7)*R*.8, 9), (CS(a+g)*R, SN(a+g)*R, -2)], 15-(k % 3)*2, pick(['#7a5a3c', '#8a6846', '#6c4e34'], .06), wood(), 1.2); b = a+g*.3; lam([(CS(b)*R*.55, SN(b)*R*.55, 14), (CS(b+.35)*R*.75, SN(b+.35)*R*.75, 7), (CS(b+.42)*R*.92, SN(b+.42)*R*.92, -2)], 7, '#7a5a3c', wood(), .8)
    B(wood(), True).add(lathe([(56, 4), (44, 26), (36, 60), (34, 110), (0, 110)], 40), '#80603f'); [lam([(CS(a)*40, SN(a)*40, 30), (CS(a+.12)*35, SN(a+.12)*35, 70), (CS(a+.2)*33, SN(a+.2)*33, 112)], 5, pick(['#8a6846', '#6c4e34']), wood()) for a in np.arange(12)*TAU/12]; [flower(x, y, 12, 8, c) for x, y, c in ((90, 70, '#ffffff'), (-96, 60, '#ffd84a'), (-70, -100, '#ff9ac8'), (110, -46, '#c8a0ff'), (20, 118, '#ffffff'), (-116, -20, '#ff9ac8'))]
def copa_():   # copa con flor rosa, vista desde arriba
    V = ('#2c5a36', '#3f8446', '#64ac54', '#a4d470'); G = [(0, 0, 84, 40), (74, 20, 62, 20), (-70, 32, 64, 22), (22, -78, 60, 22), (-48, -60, 60, 14), (56, -52, 54, 10), (10, 82, 60, 16), (104, -20, 40, 0), (-110, -16, 42, 0), (68, 80, 44, 0), (-56, 88, 42, 0)]
    for x, y, r, z in G: bush(x, y, r, z, V, 6.4, .062, .7)
    for _ in range(900): x, y, r, z = RNG.choice(G); u, v = RNG.uniform(0, TAU), math.acos(RNG.uniform(.25, 1)); X, Y, Z = x+r*SN(v)*CS(u), y+r*SN(v)*SN(u), z+r*.76*CS(v)+7; (flower(X, Y, Z, RNG.uniform(5, 8), pick(['#ff9ac4', '#ffc0dc', '#ff7ab0', '#ffe0ee'], .03)) if fnoise(np.array([X]), np.array([Y]), .02, 3)[0] > -.3 else None)
def fuente_():   # fuente de monedas de ocho lados
    oc = lambda r: Polygon([(CS(a)*r, SN(a)*r) for a in np.arange(8)*TAU/8+TAU/16]); slab(oc(188).difference(oc(160)), 0, 10, '#fbf0e8', gloss(), 2.4); slab(oc(166).difference(oc(146)), 0, 22, '#f28cae', gloss(), 3); slab(oc(148), -14, -8, '#2f9a9c', gloss(), .1)
    for k in range(8): a0, a1 = k*TAU/8+TAU/16, (k+1)*TAU/8+TAU/16; [B(gloss()).add(tr(cbox(13, 13, 2, .5), CS(a0)*174*(1-t)+CS(a1)*174*t, SN(a0)*174*(1-t)+SN(a1)*174*t, 9.4, rot=(a0+a1)/2), ('#4fc0b4', '#ffd84a', '#8a6ad8')[(k+j) % 3]) for j, t in enumerate(np.linspace(.08, .92, 7))]
    [B(gloss()).add(tr(cbox(12.6, 12.6, .8, .2), x*14, y*14, -8), pick(['#48b8b4', '#3aa8a8', '#5cc8c0', '#2f98a0'], .05)) for x in range(-10, 11) for y in range(-10, 11) if oc(138).contains(circle(x*14, y*14, 7, 8))]
    for _ in range(170): a = RNG.uniform(0, TAU); r = 50+88*math.sqrt(RNG.random()); (disco(3.4, 1, r*CS(a), r*SN(a), RNG.uniform(-7.4, -6), pick(['#f0c040', '#e8a83a', '#d8d8dc', '#c87a4a'], .05), metal(), 12, .3) if oc(140).contains(circle(r*CS(a), r*SN(a), 3, 8)) else None)
    slab(circle(0, 0, 58, 60), -8, 26, '#fbf0e8', gloss(), 3); slab(circle(0, 0, 46, 60), 24, 28, '#3aa8a8', gloss(), .3); aro(52, 3, 27, '#f28cae', gloss()); slab(circle(0, 0, 26, 40), 26, 48, '#fbf0e8', gloss(), 3); disco(19, 3, 0, 0, 46, '#58c8c4', gloss()); aro(22.5, 2, 49, '#ffd84a'); B(metal(), True).add(tr(lathe([(7, 0), (4, 20), (7, 30), (0, 36)], 20), 0, 0, 48), '#e8c060')
    for a in np.arange(4)*TAU/4+TAU/8: x, y = 104*CS(a), 104*SN(a); disco(7, 10, x, y, -8, '#e8e0dc', gloss(), 18); disco(3, 4, x, y, 2, '#d8a848', metal(), 12)
def rotulo():   # letrero caído de neón
    pass
def plazas(out):
    L = (piano, rampa, raices, copa_, fuente_)
    for i, f in enumerate(L):
        if SOLO not in (None, i): continue
        seed(1700+i); grupo(f, 250+(i % 3)*500, 250+(i//3)*500)
    if SOLO is None: shoot(out, 0, 0, 1500, 1000, 1.6, 44, alpha=True)
    else: x, y = (SOLO % 3)*500, (SOLO//3)*500; shoot(out, x, y, x+500, y+500, 1.2, 16, alpha=True)
if __name__ == '__main__': correr('laberinto_zonas', [], {'muebles': muebles, 'suelos': suelos, 'plazas': plazas})
