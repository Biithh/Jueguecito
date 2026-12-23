"""El Claro: la pradera amurallada del centro (1480×1480 de un mundo de 4800) y las piezas con las que el juego levanta los muros aleatorios del laberinto (js/149-muros.js).
Diseño propio. python claro.py salida.png [escala] [muestras] · … piezas (muros, puertas y restos) · … losas (suelo del laberinto) · … restos (escenas de los pasillos)"""
from mapa import *
import gente as ge
W = 1480; C = W/2; G = 620; D = 130; OX = 2400-C   # esquina de la foto en el mundo
def hf(X, Y): return 5*fnoise(X, Y, .004, 3, 3)*np.clip((640-np.maximum(np.abs(X-C), np.abs(Y-C)))/120, 0, 1)
mundo(W, hf); M.sol = dict(sun=3.6, elev=44, az=-128, warm=(1, .9, .7), sky=(.5, .66, .86), skyk=.85, soft=2.5)
HOR = ['#8d938c', '#9aa098', '#7f867f', '#a5aaa2']; HIE = ['#2f6a34', '#3f8240', '#5a9e4c', '#2a5a30']; PRA = sbox(C-G+30, C-G+30, C+G-30, C+G-30)
def pol(x, y, a, r): return x+math.cos(a)*r, y+math.sin(a)*r
def el(x, y, z, a, b, c, col, m=None, rot=0): B(m or cloth(), True).add(tr((ball(1, 20)[0]*np.array([a, b, c]), ball(1, 20)[1]), x, y, z, rot=rot), col)
def horm(): return mat('hormigon', .9, noise=.24, nscale=2.4, bump=.5, bscale=14, ao=.6)
CAMS = [LineString([(C, C-G-60), (C+16, C-330), (C-12, C-150)]), LineString([(C, C+G+60), (C-20, C+380), (C+8, C+190)]), LineString([(C-G-60, C), (C-350, C+18), (C-150, C)]), LineString([(C+G+60, C), (C+360, C-14), (C+150, C+6)]), LineString([(C-120, C-60), (C-300, C-210), (C-370, C-330)]), LineString([(C+110, C+90), (C+280, C+220), (C+340, C+330)]), LineString([(C-100, C+100), (C-250, C+230), (C-330, C+330)]), LineString([(C+100, C-90), (C+260, C-240)])]
TIE = unary_union([irreg(circle(C, C, 172, 40), -14, 16, 5, 30)]+[suave(l).buffer(34 if i < 4 else 17) for i, l in enumerate(CAMS)]+[irreg(circle(C+x, C+y, r, 24), -8, 12, i, 26) for i, (x, y, r) in enumerate(((-380, -350, 110), (370, 360, 120), (-360, 360, 90), (300, -300, 60)))]); shapely.prepare(TIE)
def cf(X, Y, Z):
    n = fnoise(X, Y, .012, 9); a = ramp(np.clip(.5+n*.7, 0, 1), [(0, '#3a6a30'), (.5, '#4c8038'), (1, '#6a9a46')]); d = shapely.distance(TIE, shapely.points(X, Y)); k = sm(1-(d+n*8*np.minimum(1, d/6))/12)[..., None]; b = ramp(np.clip(.5+fnoise(X, Y, .03, 5)*.6, 0, 1), [(0, '#8a6a44'), (.6, '#a8865a'), (1, '#bc9a6c')]); return a*(1-k)+b*k
def hiedra(x0, y0, x1, y1, z, n, s=8, cols=HIE):   # hojas que cuelgan por encima de un muro
    X = NR.uniform(x0, x1, n); Y = NR.uniform(y0, y1, n); k = fnoise(X, Y, .02, int(abs(x0+y0)) % 97, 3) > -.02; X, Y = X[k], Y[k]; h0 = M.hf; M.hf = lambda a, b: np.full(np.shape(a), float(z)); matas(X, Y, s, cols, None, 6, alto=.7); M.hf = h0
def muro(x0, y0, x1, y1, h, sd, hi=.02, dintel=True):   # muro enorme de hormigón: bloques vistos desde arriba, canal de desagüe en medio, hierros y hiedra
    hor = x1-x0 > y1-y0; T = (y1-y0) if hor else (x1-x0); L = (x1-x0) if hor else (y1-y0); r = sbox(x0, y0, x1, y1); slab(r, -8, h-4, '#6a706a', horm(), 2); u = 0; k = 0
    while u < L-4:
        w = min(RNG.uniform(46, 74), L-u); w = L-u if L-u-w < 24 else w
        for q in (0, 1): b = sbox(x0+u+1, y0+1+q*T*.5, x0+u+w-1, y0+q*T*.5+T*.5-1) if hor else sbox(x0+1+q*T*.5, y0+u+1, x0+q*T*.5+T*.5-1, y0+u+w-1); B(horm()).add(prism(b, h-8, h+RNG.uniform(-1.5, 3), 2.4), pick(HOR, .07))
        RNG.random() < .3 and [B(metal(), True).add(tube([(p[0], p[1], h), (p[0]+RNG.uniform(-5, 5), p[1]+RNG.uniform(-5, 5), h+9)], 1.3, 6), '#7a4a30') for p in [((x0+u+w/2+i*5, y0+T*.5) if hor else (x0+T*.5, y0+u+w/2+i*5)) for i in (-1, 0, 1)]]; u += w
    hiedra(x0-7, y0-7, x1+7, y1+7, h+1, int((L+14)*(T+14)*hi), 9)
    for _ in range(int(L/90)):   # ramas que caen por el costado
        t = RNG.uniform(10, L-10); s = RNG.choice([-1, 1]); p = (x0+t, (y1 if s > 0 else y0)) if hor else ((x1 if s > 0 else x0), y0+t); q = (p[0]+RNG.uniform(-14, 14), p[1]+s*RNG.uniform(14, 30)) if hor else (p[0]+s*RNG.uniform(14, 30), p[1]+RNG.uniform(-14, 14)); B(leaf(), True).add(tube(cur([(*p, h), (*((p[0]+q[0])/2, (p[1]+q[1])/2), h*.8), (*q, 2)]), 2, 6, 1), '#3a5a2c'); E = LineString([p, q]); Xs = [E.interpolate(v, normalized=True).coords[0] for v in np.linspace(0, 1, 7)]; h0 = M.hf; M.hf = lambda a, b: np.full(np.shape(a), h*.5); matas(*zip(*Xs), 8, HIE, None, 5); M.hf = h0
# ---------------------------------------------------------------- pradera
def pradera():
    terrain(C-G-22, C-G-22, C+G+22, C+G+22, 5, hf, cf, mat('suelo', .85, noise=.12, nscale=3, bump=.35, bscale=18, ao=.35), smooth=True); g = PRA.difference(TIE.buffer(3)); shapely.prepare(g); briznas(g, .11, ('#3c7030', '#6aa044', '#9cc060'), (5, 12)); X, Y = pts_in(g, 5200); k = fnoise(X, Y, .01, 31) > .28; matas(X[k], Y[k], 7, ['#5a9a48', '#7ab858'], ['#ffffff', '#ffe07a', '#f0a0c8', '#b0c8ff'], 5, 5)
    for _ in range(90):
        x, y = RNG.uniform(C-G+50, C+G-50), RNG.uniform(C-G+50, C+G-50); d = TIE.distance(Point(x, y)); d < 9 and rocas([(x, y, RNG.uniform(4, 9))], ['#a8a69a', '#8f8d84'], False)
def murallas():
    h, t = 74, 60
    for s in (-1, 1):
        for a, b in ((C-G-t/2, C-D), (C+D, C+G+t/2)): muro(a, C+s*G-t/2, b, C+s*G+t/2, h, 1, .035); muro(C+s*G-t/2, a, C+s*G+t/2, b, h, 2, .035)
        for q in (-1, 1):   # torres de las puertas, con engranaje
            for x, y in ((C+q*(D+22), C+s*G), (C+s*G, C+q*(D+22))): B(horm()).add(tr(cbox(76, 76, h+16, 6), x, y), '#8d938c'); B(horm()).add(tr(cbox(60, 60, 5, 2), x, y, h+15), '#a5aaa2'); gear(x, y, 22, 10, '#8a5a34', 8, h+20, metal()); B(metal(), True).add(tr(cyl(6, 12, 14, 2), x, y, h+20), '#4a4e52'); luz(OX+x, OX+y, 120, '255,190,110', .1); sol(OX+x, OX+y, 38)
    for s in (-1, 1):   # umbral de losas de las cuatro puertas
        for r in (sbox(C-D, C+s*G-60, C+D, C+s*G+60), sbox(C+s*G-60, C-D, C+s*G+60, C+D)): shapely.prepare(r); cobbles(r, 38, 1, 8, ['#8a9088', '#7c827b', '#989e96'], gap=3)
def hoguera():
    x, y = C, C+0
    ringstones(x, y+120, 34, 50, 13, 0, 13, ['#8f8d84', '#a5a399', '#7a7870']); slab(circle(x, y+120, 34), 0, 5, '#2a2320', soil(), 1); [B(wood(), True).add(tube([(*pol(x, y+120, a, 26), 6), (*pol(x, y+120, a+math.pi, 8), 20)], 5, 9), '#4a3222') for a in np.arange(5)*TAU/5]; DATA['fuego'].append([round(OX+x), round(OX+y+120), 15]); luz(OX+x, OX+y+120, 420, '255,170,80', .22); lamp(x, y+120, 50, '#ff9a4a', 16, 14); sol(OX+x, OX+y+120, 44)
    for a, L in ((.5, 84), (math.pi-.5, 84), (math.pi/2, 90), (-2.6, 60), (-.5, 60)): q = pol(x, y+120, a, 104); b = a+math.pi/2; c, s = math.cos(b)*L/2, math.sin(b)*L/2; B(wood(), True).add(tube([(q[0]-c, q[1]-s, 10), (q[0]+c, q[1]+s, 10)], 11, 14), '#7a5434'); [B(wood(), True).add(tr(ball(10.6, 14), q[0]+e*c, q[1]+e*s, 10), '#c49a64') for e in (-1, 1)]; solcaja(OX+q[0], OX+q[1], L, 20, b)
    # plataforma del montacargas
    x, y = C, C-40; slab(rrect(x-54, y-54, x+54, y+54, 8), -2, 5, '#4a4e52', metal(), 2); [B(metal()).add(tr(cbox(96, 4, 3, .6), x, y-42+k*12, 5), '#7a8088') for k in range(8)]; [B(metal()).add(tr(cbox(12, 12, 16, 2), x+a*48, y+b*48), '#8a5a34') for a in (-1, 1) for b in (-1, 1)]; [slab(Polygon([(x-50+k*20, y-60), (x-40+k*20, y-60), (x-34+k*20, y-54), (x-44+k*20, y-54)]), 3, 6, '#e0b040', metal(), .3) for k in range(5)]
def paja(x, y, r, h=54, a=0, col=('#c8a050', '#b08a40', '#dcb868')):   # cabaña redonda de paja
    B(wood(), True).add(tr(cyl(r*.8, 24, 26, 2), x, y, gz(x, y)), '#7a5434'); z0 = gz(x, y)
    for k in range(6): R0, R1 = r*(1-k/6), r*(1-(k+1)/6); z = z0+18+k*h/6; B(cloth(), True).add(tr(lathe([(R0*1.03, -5), (R0, 0), (max(R1*.8, 1), h/6+4)], 34), x, y, z), pick(col, .06)); n = int(R0*2.2); [B(cloth()).add(tr(cbox(R0*.3, 2.6, 2, .5), *pol(x, y, q, R0*.92), z-3, rot=q), pick(col, .12)) for q in np.linspace(0, TAU, n)[:-1]+k*.3]
    B(wood(), True).add(tr(cyl(5, 12, 12, 2), x, y, z0+h+16), '#5a3a22'); d = pol(x, y, a, r*.98); B(wood()).add(tr(cbox(30, 34, 3, 1), *d, gz(*d)+20, rot=a), '#8a6242'); sol(OX+x, OX+y, r*.86); luz(OX+pol(x, y, a, r+16)[0], OX+pol(x, y, a, r+16)[1], 110, '255,200,120', .2)
def poblado():
    for x, y, r, a in ((C-430, C-420, 62, .8), (C-300, C-450, 52, 1.5), (C-450, C-280, 54, .2), (C-250, C-330, 46, 2.4)): paja(x, y, r, 52, a)
    for x, y, a in ((C-360, C-370, .4), (C-330, C-300, 1.9)): B(wood()).add(tr(cbox(70, 34, 4, 2), x, y, gz(x, y)+18, rot=a), '#9a6e44'); [B(wood()).add(tr(cbox(66, 12, 3, 1), *pol(x, y, a+math.pi/2, s*30), gz(x, y)+10, rot=a), '#7a5434') for s in (-1, 1)]; solcaja(OX+x, OX+y, 72, 66, a)
    for p, q in (((C-470, C-350), (C-400, C-330)), ((C-240, C-400), (C-190, C-400))):   # hamacas
        [B(wood(), True).add(tr(cyl(5, 40, 12, 2), *e), '#6a4a30') for e in (p, q)]; [sol(OX+e[0], OX+e[1], 8) for e in (p, q)]; L = LineString([p, q]).buffer(13, cap_style=2).intersection(LineString([p, q]).buffer(30)); slab(shapely.affinity.scale(LineString([p, q]).interpolate(.5, normalized=True).buffer(28), 1, .5), 16, 20, '#d86a4a', cloth(), 2); B(cloth(), True).add(tube([(*p, 36), (*L.centroid.coords[0], 19), (*q, 36)], 1.4, 6), '#e8dcc0')
def huerta():
    x0, y0 = C+250, C+260
    for i in range(6):
        x = x0+i*50; r = rrect(x, y0, x+34, y0+230, 6); slab(r, -1, 9, '#5a4028', soil(), 3); X = np.repeat([x+17], 9)+NR.uniform(-3, 3, 9); Y = np.linspace(y0+16, y0+214, 9); matas(X, Y, 15, [['#4a9a3a', '#6ab84a'], ['#8ac04a', '#a8d060'], ['#3a7a34', '#5aa048']][i % 3], [None, None, None][i % 3], 10); [el(X[j]+RNG.uniform(-7, 7), Y[j]+RNG.uniform(-7, 7), 17, 5, 5, 5, ['#e8502a', '#f0a030', '#c03a5a'][i % 3], gloss()) for j in range(9)]; 
    for p, q in (((x0-22, y0-22), (x0+300, y0-22)), ((x0+300, y0-22), (x0+300, y0+252)), ((x0-22, y0+70), (x0-22, y0+252)), ((x0-22, y0+252), (x0+300, y0+252))): valla(p, q)
    x, y = x0+120, y0-54; esp(x, y)
def valla(p, q):
    L = LineString([p, q]); n = max(1, round(L.length/42)); P_ = [L.interpolate(i/n, normalized=True).coords[0] for i in range(n+1)]; [B(wood(), True).add(tr(cyl(4.4, 24, 9, 1.4), *e, gz(*e)-1), pick(['#8a6242', '#7a5434'])) for e in P_]; [B(wood(), True).add(tube([(*a, gz(*a)+z), (*b, gz(*b)+z)], 2.6, 7), pick(['#a07a50', '#92693f'])) for a, b in zip(P_, P_[1:]) for z in (10, 19)]; solpath([(OX+a, OX+b) for a, b in (p, q)], 9, 18)
def esp(x, y): B(wood(), True).add(tube([(x, y, 0), (x, y, 50)], 3.6, 8), '#6a4a30'); B(wood(), True).add(tube([(x-32, y, 36), (x+32, y, 36)], 3, 8), '#6a4a30'); el(x, y, 34, 11, 17, 12, '#5a7aa0'); el(x, y, 52, 9, 9, 8, '#d8b878'); B(cloth(), True).add(tr(lathe([(19, 0), (17, 2), (8, 4), (6, 14)], 22), x, y, 56), '#c89a4a'); sol(OX+x, OX+y, 10)
def corral():
    x0, y0, x1, y1 = C-470, C+260, C-230, C+470; [valla(p, q) for p, q in (((x0, y0), (x1-70, y0)), ((x1, y0), (x1, y1)), ((x1, y1), (x0, y1)), ((x0, y1), (x0, y0)))]
    x, y = C-410, C+410; [B(wood()).add(tr(cbox(104, 13, 4, 1), x, y-34+k*13.5, 40-abs(k-2.5)*3), pick(['#8a5e3a', '#9a6e44'])) for k in range(6)]; [B(wood(), True).add(tr(cyl(4, 34, 10, 1), x+a*46, y+b*30), '#5a3a22') for a in (-1, 1) for b in (-1, 1)]; solcaja(OX+x, OX+y, 104, 74); B(wood()).add(tr(cbox(70, 24, 14, 3), C-290, C+440), '#7a5434'); slab(sbox(C-320, C+433, C-260, C+447), 12, 15, '#5aa0b8', water('beb', '#2a6a80', '#5ab0c0'), .5); solcaja(OX+C-290, OX+C+440, 70, 24)
    for x, y in ((C-440, C+310), (C-420, C+330)): B(cloth(), True).add(tr(tr(cyl(20, 34, 26, 4), tilt=('X', 1.57)), x, y+17, 20), '#d8b050'); sol(OX+x, OX+y, 22)
def torre():   # atalaya de madera con escalera de cuerda, mapa y campana
    x, y = C+380, C-390; [B(wood(), True).add(tube([(x+a*62, y+b*62, 0), (x+a*44, y+b*44, 90)], 7, 10), '#6a4a30') for a in (-1, 1) for b in (-1, 1)]
    for k in range(9): B(wood()).add(tr(cbox(116, 12, 5, 1.4), x, y-52+k*13, 88), pick(['#9a6e44', '#8a5e3a', '#a87c50'], .07))
    [B(wood(), True).add(tube([(x+a*56, y+b*56, 92), (x+a*56, y+b*56, 124)], 4, 8), '#6a4a30') for a in (-1, 1) for b in (-1, 1)]; [B(wood(), True).add(tube([(x-56, y+s*56, 118), (x+56, y+s*56, 118)], 3, 8), '#8a6242') for s in (-1, 1)]; [B(wood(), True).add(tube([(x+s*56, y-56, 118), (x+s*56, y+56, 118)], 3, 8), '#8a6242') for s in (-1, 1)]
    B(wood()).add(tr(cbox(58, 40, 4, 1), x-10, y+6, 106), '#7a5434'); B(cloth()).add(tr(cbox(50, 32, .8, .1), x-10, y+6, 110), '#e8d8a8'); [slab(LineString([(x-32+i*9, y-6), (x-32+i*9, y+4+(i % 3)*5), (x-26+i*9, y+18)]).buffer(.9), 110.6, 111.2, '#7a3a2a', cloth(), .05) for i in range(5)]; B(gold(), True).add(tr(lathe([(11, 0), (9, 6), (6, 12), (1, 15)], 24), x+34, y-32, 100), '#e8b84a'); [sol(OX+x+a*56, OX+y+b*56, 13) for a in (-1, 1) for b in (-1, 1)]; sol(OX+x, OX+y, 50)
    for k in range(9): B(wood()).add(tr(cbox(30, 5, 4, 1), x, y+68+k*8, 84-k*10), '#a07a50')
    for a, b, s in ((x-120, y+30, 34), (x-126, y+70, 30), (x-90, y+74, 26)): crate(a, b, s, RNG.uniform(-.2, .2), gz(a, b)); sol(OX+a, OX+b, s*.62)
    for a, b in ((x+100, y+20), (x+112, y+54)): barrel(a, b, 15, 34, gz(a, b)); sol(OX+a, OX+b, 15)
def arboleda():
    for x, y, r, k, sd in ((C+440, C-160, 84, 'v', 1), (C+180, C-430, 74, 'r', 2), (C+480, C+130, 70, 'v', 0), (C-480, C+120, 78, 'v', 2), (C-160, C+440, 72, 'r', 1), (C-190, C-190, 60, 'v', 0), (C+200, C+480, 58, 'v', 1), (C-500, C-120, 62, 'r', 0)): tree(x, y, r, sd); DATA['copa'].append([round(OX+x), round(OX+y), round(r), k, sd % 3]); sol(OX+x, OX+y, 13)
    for x, y, r in ((C+530, C-520, 34), (C-540, C-530, 30), (C-540, C+540, 36), (C+545, C+545, 32), (C+150, C-560, 26), (C-170, C-560, 28), (C-560, C-190, 26), (C+560, C+190, 28), (C+545, C-250, 24), (C-200, C+555, 27)): bush(x, y, r, gz(x, y), leafs=6)
    rocas([(C+120, C+330, 18), (C-120, C+300, 14), (C+470, C-40, 20), (C-430, C-60, 17), (C+60, C-260, 13)], ['#a8a69a', '#94928a', '#bab8ac'], False); [sol(OX+x, OX+y, s*.9) for x, y, s in ((C+120, C+330, 18), (C+470, C-40, 20), (C-430, C-60, 17))]
    # charca con patos
    q = irreg(circle(C+350, C-120, 54, 26), -8, 12, 8, 24); lago(q, water('charca', '#1a6a70', '#5ac0b0'), 'agua', orilla=['#a8a69a', '#94928a'], corte=0, s=(5, 10)); sol(OX+C+350, OX+C-120, 56)
def mover():   # la foto va en el centro del mundo
    DATA['caja'] = [OX, OX, OX+W, OX+W]; DATA['abierto'] = 1; DATA['poza'] = [[p[0]]+[[round(v+OX) for v in q] for q in p[1:]] for p in DATA['poza']]
# ---------------------------------------------------------------- piezas: muros del laberinto con su propia hiedra
def piezas(out):   # fila 1-2: ocho tramos en horizontal (200×34); columnas: ocho en vertical; nudos; puertas; restos
    M.hf = lambda X, Y: np.zeros(np.shape(X))
    for i in range(8): seed(1100+i); x, y = 10+(i % 4)*258+20, 40+(i//4)*96; muro(x, y-17, x+200, y+17, 60, i, .03 if i % 4 else .012)
    for i in range(8): seed(1120+i); x, y = 45+i*92, 220; muro(x-17, y, x+17, y+200, 60, i, .03 if i % 4 else .012)
    for i in range(4): seed(1140+i); x, y = 800+(i % 2)*100, 260+(i//2)*110; B(horm()).add(tr(cbox(42, 42, 64, 4), x, y), pick(HOR)); B(horm()).add(tr(cbox(30, 30, 3, 1), x, y, 64), '#a5aaa2'); i % 2 and hiedra(x-24, y-24, x+24, y+24, 66, 90)
    for i, (w, d) in enumerate(((132, 58), (58, 132))):   # media puerta: acero oxidado con dientes y tubos de cierre
        x, y = (90, 520) if i == 0 else (230, 540); B(horm()).add(tr(cbox(w, d, 62, 4), x, y), '#5a5e5c'); [B(metal()).add(tr(cbox(w-14, 7, 5, 1), x, y+q*17, 61) if i == 0 else tr(cbox(7, d-14, 5, 1), x+q*17, y, 61), '#8a5a34') for q in (-1, 0, 1)]; [B(metal(), True).add(tr(cyl(5, 5, 12, 1), *((x-w/2+14+k*21, y+q*22) if i == 0 else (x+q*22, y-d/2+14+k*21)), 61), '#c8ccd0') for k in range(6) for q in (-1, 1)]
    seed(1160)
    # restos: huesos, farol caído, mochila, tubería rota, cascotes, zarzas
    x, y = 360, 520; [B(cloth(), True).add(tube(cur([(x-24+k*8, y-13+abs(k-3), 3), (x-22+k*8, y, 11), (x-24+k*8, y+13-abs(k-3), 3)]), 1.8, 7), '#e0d8c0') for k in range(7)]; B(cloth(), True).add(tube([(x-30, y, 9), (x+30, y, 9)], 2.6, 8), '#e8e0c8'); el(x+42, y, 9, 10, 8, 8, '#eee6d0'); [el(x+47, y+s*3.4, 13, 2.6, 2.2, 2, '#2a2420') for s in (-1, 1)]
    x, y = 480, 520; B(cloth()).add(tr(cbox(38, 30, 18, 8), x, y), '#7a6a42'); B(cloth()).add(tr(cbox(20, 24, 6, 3), x+4, y, 17), '#8a7a50'); B(cloth(), True).add(tube(cur([(x-16, y-14, 12), (x-34, y-20, 3), (x-30, y+8, 3), (x-17, y+12, 10)]), 2.4, 8), '#5a4a30'); B(cloth(), True).add(tr(tr(cyl(8, 40, 18, 3), tilt=('X', 1.57)), x-14, y+20, 24), '#a8583a')
    x, y = 610, 530; [B(stone()).add(tr(rock(RNG.uniform(6, 20), .7), x+RNG.gauss(0, 24), y+RNG.gauss(0, 18), 3, rot=RNG.uniform(0, 6)), pick(HOR)) for _ in range(17)]; [B(metal(), True).add(tube([(x+a, y, 6), (x+a+30, y-24, 10)], 1.6, 6), '#7a4a30') for a in (-10, 6)]
    x, y = 740, 540; [B(leaf(), True).add(tube(cur([(x, y, 3), (*pol(x, y, a, 26), 12), (*pol(x, y, a+.5, 48), 3)]), 3, 8, 1), '#4a5a2c') for a in np.arange(7)*TAU/7]; hiedra(x-44, y-40, x+44, y+40, 3, 190, 9); [flower(*pol(x, y, a, 26), 14, 6, '#e8e0ff') for a in (.4, 2.2, 4.4)]
    x, y = 860, 540; B(metal(), True).add(tr(lathe([(13, 0), (13, 4), (9, 6), (9, 22), (12, 24), (5, 30)], 20), x, y), '#8a5a34'); B(glow(5), True).add(tr(cyl(8.6, 15, 18, 1), x, y, 7), '#ffc46b')
    x, y = 960, 540; el(x-3, y, 7, 17, 12, 9, '#f4f0e4'); el(x+14, y, 13, 7.6, 7, 7, '#2f7a4a', gloss()); B(cloth()).add(tr(prism([(0, -3.4), (10, -2.6), (10, 2.6), (0, 3.4)], 0, 3, 1), x+20, y, 11), '#f0a030'); [el(x-5, y+s_*8, 10, 12, 4.4, 5, '#b8a888') for s_ in (-1, 1)]; el(x-20, y, 9, 6, 4, 3, '#e8e0cc')   # pato
    shoot(out, 0, 0, 1040, 640, 1.4, 40, alpha=True)
def losas(out):   # quince baldosas de 208×208 que casan entre sí, a escala 1 en 1040 de ancho
    M.hf = lambda X, Y: np.zeros(np.shape(X)); slab(sbox(-20, -20, 1060, 660), -12, -3.4, '#3c4632', soil())
    def raja(a, b, n=5, k=.16):   # grieta fina que se quiebra cada vez más pequeño y se estrecha hacia la punta
        P_ = [a, b]
        for _ in range(n): P_ = [q for u, v in zip(P_, P_[1:]) for q in (u, ((u[0]+v[0])/2+RNG.gauss(0, k)*math.hypot(u[0]-v[0], u[1]-v[1]), (u[1]+v[1])/2+RNG.gauss(0, k)*math.hypot(u[0]-v[0], u[1]-v[1])))]+[P_[-1]]
        m = len(P_)-1; return P_, unary_union([LineString(P_[t:t+2]).buffer(.95*(1-t/m)+.22) for t in range(m)])
    HJ = [(-6, 0), (-3, -2.6), (1, -3), (5, -1.2), (8, 0), (5, 1.2), (1, 3), (-3, 2.6)]
    for i in range(15):
        seed(1200+i); x0, y0 = (i % 5)*208, (i//5)*208; q = [(0, 0, 104, 104), (104, 0, 104, 104), (0, 104, 104, 104), (104, 104, 104, 104)] if i % 3 else ([(0, 0, 208, 104), (0, 104, 104, 104), (104, 104, 104, 104)] if i % 2 else [(0, 0, 208, 208)])
        for a, b, w, d in q:
            c = pick(['#878d86', '#7a807a', '#939991', '#6e746e'], .05); r = sbox(x0+a+1.1, y0+b+1.1, x0+a+w-1.1, y0+b+d-1.1)
            if RNG.random() < .42:
                lado = RNG.randrange(4); u = RNG.uniform(.2, .8); A = [(u*w, 0), (w, u*d), (u*w, d), (0, u*d)][lado]; A = (x0+a+A[0], y0+b+A[1]); F = (x0+a+w*RNG.uniform(.3, .7), y0+b+d*RNG.uniform(.3, .7)); P_, g = raja(A, F); L = [g]
                for t in (.35, .6): e = P_[int(len(P_)*t)]; an = RNG.uniform(0, TAU); L.append(raja(e, (e[0]+math.cos(an)*w*.24, e[1]+math.sin(an)*w*.24), 4)[1])
                [slab(q_, .7, 1.05, '#15191a', soil(), .02) for q_ in L]
            [B(horm()).add(prism(p, -10, RNG.uniform(-.7, .7), 1.2 if p.area > 4000 else .5), c) for p in polys(r) if p.area > 12]
        J = unary_union([sbox(x0+a, y0+b, x0+a+w, y0+b+d).exterior.buffer(4) for a, b, w, d in q]).intersection(sbox(x0+3, y0+3, x0+205, y0+205))
        if i in (3, 7, 11):   # charco: el hormigón mojado alrededor y un espejo de agua muy fina, por el que se transparentan las juntas
            ch = irreg(circle(x0+104, y0+104, 48, 26), -20, 16, i, 24); J = J.difference(ch.buffer(-4)); slab(ch.buffer(7), .7, .9, '#565d57', mat('mojado', .35, noise=.2, bscale=12, bump=.1, ao=0), .05); slab(ch, .9, 1.5, '#38433f', mat('espejo', .03, noise=.12, nscale=3, coat=1, ao=0), .5); [slab(circle(x0+104+a, y0+104+b, rr, 30).difference(circle(x0+104+a, y0+104+b, rr-.8, 30)), 1.5, 1.7, '#7f918c', mat('espejo'), .05) for a, b, rr in ((-12, 6, 9), (14, -10, 6), (-12, 6, 4))]
        X, Y = pts_in(J, 480); k = fnoise(X, Y, .03, 40+i) > -.05; matas(X[k], Y[k], 4.4, ['#4a7a38', '#5f9446', '#3a6430'], None, 5)
        if i in (1, 6, 9, 13): X, Y = NR.normal(x0+104, 24, 80), NR.normal(y0+104, 24, 80); matas(X, Y, 7, ['#4a7a38', '#6aa04c', '#3a6430'], ['#ffffff', '#ffe07a'] if i in (6, 13) else None, 7, 5)
        if i in (4, 12): [B(leaf()).add(tr(prism([(a*k, b*k) for a, b in HJ], 0, .7, .2), RNG.gauss(x0+104, 44), RNG.gauss(y0+104, 44), 1.1+RNG.uniform(0, 1.6), rot=RNG.uniform(0, 6)), pick(['#a8783a', '#8a5a2a', '#b8923e', '#76803a'])) for _ in range(46) for k in [RNG.uniform(.6, 1.05)]]
    shoot(out, 0, 0, 1040, 624, 1.4, 32)
def restos(out):   # ocho escenas de 260×260 que se encuentran por los pasillos
    M.hf = lambda X, Y: np.zeros(np.shape(X)); O = lambda i: (130+(i % 4)*260, 130+(i//4)*260)
    seed(1301); x, y = O(0)   # campamento abandonado: saco de dormir, hoguera fría, cazo y cantimplora
    B(cloth()).add(tr(prism(rrect(-24, -58, 24, 58, 18), 0, 9, 5), x-46, y+6, 0, rot=.2), '#8a4a3a'); B(cloth()).add(tr(prism(rrect(-20, -34, 20, 54, 14), 8, 13, 4), x-46, y+8, 0, rot=.2), '#b06a4a'); B(cloth()).add(tr(prism(rrect(-17, -11, 17, 11, 7), 8, 17, 6), x-36, y-42, 0, rot=.2), '#e8dcc0'); [B(cloth(), True).add(tr(tube([(-20, v, 14), (20, v, 14)], 1, 6), x-46, y+8, 0, rot=.2), '#e0a878') for v in (-10, 12, 34)]
    for k in range(9): c = pol(x+40, y+6, k*TAU/9+.2, 25); B(stone()).add(tr(rock(9.5, .7), *c, 3, rot=k), pick(HOR))
    slab(irreg(circle(x+40, y+6, 20, 24), -3, 5, 4, 12), 0, 2, '#1c1a18', soil(), .5); [B(wood(), True).add(tube([(*pol(x+40, y+6, a, 18), 4), (*pol(x+40, y+6, a+2.9, 15), 8)], 3.6, 8, 2.6), c) for a, c in ((.3, '#2c241e'), (1.6, '#3a2c22'), (2.6, '#241e1a'))]
    B(metal(), True).add(tr(lathe([(12, 0), (13, 10), (11, 10), (10, 2), (0, 2)], 22, False), x+52, y-48), '#7c848a'); B(metal(), True).add(tube([(x+64, y-46, 9), (x+86, y-38, 7)], 1.8, 8), '#5a6066'); B(cloth(), True).add(tr(tr(lathe([(0, 0), (9, 1), (10, 4), (10, 20), (5, 26), (4, 31), (0, 31)], 20), tilt=('X', 1.5)), x+8, y+64, 9, rot=.7), '#4a7a5a')
    seed(1302); x, y = O(1)   # poste con cesto de fuego: la llama la pone el juego
    B(stone()).add(tr(cbox(46, 46, 10, 4), x, y), '#7c837c'); B(stone()).add(tr(cbox(32, 32, 10, 3), x, y, 10), '#939a92'); B(wood(), True).add(tr(cyl(6, 34, 12), x, y, 18), '#5a3c24')
    B(metal(), True).add(tr(lathe([(8, 0), (20, 12), (22, 22), (19.5, 22), (17, 12), (0, 6)], 28, False), x, y, 48), '#4a4440'); [B(metal(), True).add(tube([(*pol(x, y, a, 9), 48), (*pol(x, y, a, 22), 60), (*pol(x, y, a, 23), 76)], 1.7, 6), '#5c544c') for a in np.arange(8)*TAU/8]; [B(glow(3), True).add(tr(rock(6, .8), *pol(x, y, a, r), 60, rot=a), '#ff7a2a') for a, r in ((0, 0), (.6, 9), (2.1, 9), (3.5, 10), (5, 9))]
    [B(cloth()).add(tr(prism([(-3, 0), (3, 0), (4, 30), (0, 26), (-4, 30)], 1, 2.4, .3), *pol(x, y, a, 25), 0, rot=a-math.pi/2+.1), '#b8423a') for a in (.7, 2.6, 4.4)]
    seed(1303); x, y = O(2)   # raíces que levantan el suelo, con setas que brillan
    for k in range(9):
        a = -1.25+k*2.5/8+RNG.uniform(-.1, .1); P = [(x-88, y+(k-4)*5, 13)]; u = a
        for j in range(5): u += RNG.uniform(-.45, .45); q = P[-1]; P.append((*pol(q[0], q[1], u, RNG.uniform(24, 40)), 11-j*1.9+RNG.uniform(-2, 2)))
        B(wood(), True).add(tube(cur(P, 3), 8, 10, 1), pick(['#6a4e34', '#5a4028', '#7a5c3e']))
    for k in range(15): a, r = RNG.uniform(-1.1, 1.1), RNG.uniform(30, 160); X, Y = pol(x-88, y, a, r); s = RNG.uniform(4, 9); B(cloth(), True).add(tr(cyl(s*.3, s*1.4, 10), X, Y, 3), '#e6f4f0'); B(glow(1.6), True).add(tr((ball(1, 18, True)[0]*np.array([s, s, s*.6]), ball(1, 18, True)[1]), X, Y, 3+s*1.3), RNG.choice(['#4fd8d0', '#6ae8c0', '#58b8f0'])); [B(cloth(), True).add(tr(ball(s*.16, 8), *pol(X, Y, q, s*.5), 3+s*1.75), '#eafffa') for q in (.5, 2.6, 4.6)]
    matas(NR.normal(x, 34, 90), NR.normal(y, 34, 90), 6, ['#3f7a4a', '#5a9a58', '#2c5c3c'], None, 6)
    seed(1304); x, y = O(3)   # un corredor que no llegó: huesos, cuerda enrollada y cuchillo
    B(cloth()).add(tr(prism([(-30, -26), (26, -30), (34, 20), (4, 40), (-34, 24)], 0, 3, 2), x-6, y+4), '#4a5a4c'); [B(cloth(), True).add(tube(cur([(x-26+k*9, y-16+abs(k-3)*1.4, 4), (x-24+k*9, y, 14), (x-26+k*9, y+16-abs(k-3)*1.4, 4)]), 2.1, 8), '#e4dcc4') for k in range(7)]; B(cloth(), True).add(tube([(x-34, y, 11), (x+36, y, 11)], 3, 8), '#ece4cc'); el(x+52, y-3, 11, 13, 10.5, 10, '#f0e8d4'); [el(x+58, y-3+s*4.4, 16, 3.4, 3, 2.6, '#241e1a') for s in (-1, 1)]
    for p in (((x+14, y+18), (x+32, y+42), (x+58, y+50)), ((x+14, y-18), (x+40, y-38), (x+30, y-66)), ((x-36, y+7), (x-68, y+18), (x-96, y+6)), ((x-36, y-7), (x-66, y-20), (x-98, y-22))): [B(cloth(), True).add(tube([(*p[i], 4), (*p[i+1], 4)], 2.6, 8), '#e4dcc4') for i in (0, 1)]; [el(*q, 4, 4, 4, 3.6, '#ece4cc') for q in p]
    B(cloth(), True).add(tube(cur([(x-50+math.cos(a)*(14+a*.35), y+66+math.sin(a)*(14+a*.35), 3+a*.35) for a in np.linspace(0, 19, 70)], 1), 2.6, 8), '#c8a468'); B(metal()).add(tr(prism([(0, -3.6), (30, -3), (40, 0), (30, 3), (0, 3.6)], 1, 3, .8), x+40, y+74, 0, rot=-.5), '#d4dade'); B(wood()).add(tr(cbox(20, 7, 5, 2), x+31, y+79, 0, rot=-.5), '#4a2e1c')
    seed(1305); x, y = O(4)   # zarpazo de algo enorme: surcos en la losa, cascotes y una púa de acero
    for k in range(4):
        P = [(x-86+u*172, y-48+k*30+math.sin(u*3.1)*-22+k*3) for u in np.linspace(.04*k, 1-.05*(3-k), 16)]; W_ = [9*math.sin(math.pi*min(1, .06+u*.97))**.6 for u in np.linspace(0, 1, 16)]
        g = unary_union([LineString(P[i:i+2]).buffer(W_[i]*.62) for i in range(15)]); slab(unary_union([g.buffer(1.2)]+[Polygon([(q[0]+RNG.uniform(-9, 9), q[1]+RNG.uniform(-9, 9)) for _ in range(5)]).convex_hull for q in P[1:-1] for _ in range(2)]), .1, 1.6, '#b4b9b0', horm(), .6); slab(g, 1.8, 2.2, '#14181a', soil(), .1)
    [B(stone()).add(tr(rock(RNG.uniform(3, 10), .7), x+RNG.uniform(-84, 92), y+RNG.uniform(-66, 74), 3, rot=RNG.uniform(0, 6)), pick(HOR)) for _ in range(26)]; B(metal(), True).add(tube(cur([(x+52, y+62, 3), (x+78, y+34, 24), (x+84, y+2, 16)]), 8, 12, .7), '#aab4bc'); B(metal(), True).add(tr(cyl(11, 9, 14), x+50, y+64), '#6a3a28')
    seed(1306); x, y = O(5)   # rosal silvestre que se ha comido el paso
    for k in range(11): a = k*TAU/11; P = [(x, y, 3), (*pol(x, y, a, 34), 20+RNG.uniform(-5, 8)), (*pol(x, y, a+RNG.uniform(-.5, .5), RNG.uniform(60, 84)), 3)]; B(leaf(), True).add(tube(cur(P), 2.8, 8, 1), '#56482c')
    h0 = M.hf; M.hf = lambda a, b: np.clip(22-np.hypot(a-x, b-y)*.26, 1, 22); matas(NR.normal(x, 32, 420), NR.normal(y, 32, 420), 9, ['#2f6a34', '#3f8240', '#64a452', '#24502c'], None, 6, alto=.8); M.hf = h0
    for k in range(17):
        X, Y = pol(x, y, RNG.uniform(0, TAU), RNG.uniform(6, 62)); z = 26-math.hypot(X-x, Y-y)*.22; s = RNG.uniform(6, 9.5); c = RNG.choice(['#e8486a', '#f07a94', '#ffd0dc', '#c82a4c'])
        for ring_, (m, rr, zz) in enumerate(((6, .75, 0), (5, .45, 2), (3, .2, 3.6))): [B(leaf(), True).add(tr((ball(1, 12)[0]*np.array([s*(.56-ring_*.1), s*(.48-ring_*.09), 2]), ball(1, 12)[1]), *pol(X, Y, q*TAU/m+ring_*.5, s*rr), z+zz, rot=q*TAU/m+ring_*.5), jit(c, .08)) for q in range(m)]
    seed(1307); x, y = O(6)   # andamio caído: escalera, tablones, cubo de tiza y una flecha pintada en el suelo
    slab(unary_union([irreg(LineString(p).buffer(4.6), -2.6, 1.6, i, 7, 1) for i, p in enumerate((((x-92, y+70), (x-30, y+64), (x+10, y+66)), ((x-16, y+44), (x-2, y+56), (x+12, y+67)), ((x+12, y+65), (x-4, y+80), (x-20, y+90))))]), .1, .5, '#d8d4c6', mat('tiza', .95, noise=.7, nscale=12, ao=0), .1)
    def esc(): [B(wood(), True).add(tube([(-88, s*19, 6), (88, s*19, 9)], 4, 8), '#8a6238') for s in (-1, 1)]; [B(wood(), True).add(tube([(u, -21, 8), (u, 21, 8)], 3, 8), '#a87a4a') for u in range(-76, 85, 19) if u != 0]; [B(cloth(), True).add(tr(torus(5, 1.8, 14, 6), u, s*19, 8), '#d8c08a') for u in (-76, 76) for s in (-1, 1)]
    grupo(esc, x, y-26, 0, -.24); [B(wood()).add(tr(cbox(96-k*20, 13, 5, 1.5), x+30-k*14, y+20+k*17, k*3, rot=.3-k*.5), pick(['#7a5a3a', '#94704a'])) for k in range(2)]; B(metal(), True).add(tr(lathe([(10, 0), (13, 20), (11.4, 20), (9, 3), (0, 3)], 24, False), x+72, y+60), '#8a949a'); B(cloth(), True).add(tr(ball(9, 12), x+72, y+60, 11), '#f2eee0')
    seed(1308); x, y = O(7)   # rejilla de desagüe con luz verdosa que sube de abajo
    B(horm()).add(prism(sbox(x-62, y-62, x+62, y+62).difference(sbox(x-46, y-46, x+46, y+46)), 0, 7, 3), '#8d938c'); slab(sbox(x-47, y-47, x+47, y+47), .1, .8, '#1f6a50', mat('hondo', .4, noise=.5, nscale=2, ao=0, emit=.9), .1); [B(metal(), True).add(tube([(x-47, y+u, 5), (x+47, y+u, 5)], 3, 8), '#5a4a40') for u in range(-39, 40, 13)]; [B(metal(), True).add(tube([(x+u, y-47, 4), (x+u, y+47, 4)], 2.2, 8), '#4a3c34') for u in (-24, 0, 24)]; [B(metal(), True).add(tr(cyl(4, 4, 8), x+a*54, y+b*54, 6), '#a07048') for a in (-1, 1) for b in (-1, 1)]; hiedra(x-74, y-70, x-40, y+30, 7, 120, 8); hiedra(x+20, y+46, x+74, y+74, 7, 90, 8)
    shoot(out, 0, 0, 1040, 520, 1.4, 48, alpha=True)
if __name__ == '__main__': correr('claro', [pradera, murallas, hoguera, poblado, huerta, corral, torre, arboleda, mover], {'piezas': piezas, 'losas': losas, 'restos': restos}, alpha=True)
