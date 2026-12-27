"""El Claro: la pradera amurallada del centro (1480×1480 de un mundo de 4800) y las piezas con las que el juego levanta los muros aleatorios del laberinto (js/149-muros.js).
Diseño propio. python claro.py salida.png [escala] [muestras] · … piezas (muros, puertas y restos) · … losas (suelo del laberinto) · … restos (escenas de los pasillos)"""
from mapa import *
from cultivos import *
import gente as ge
W = 1480; C = W/2; G = 620; D = 130; OX = 2400-C   # esquina de la foto en el mundo
def hf(X, Y): return 5*fnoise(X, Y, .004, 3, 3)*np.clip((640-np.maximum(np.abs(X-C), np.abs(Y-C)))/120, 0, 1)
mundo(W, hf); M.sol = dict(sun=3.6, elev=44, az=-128, warm=(1, .9, .7), sky=(.5, .66, .86), skyk=.85, soft=2.5)
HOR = ['#8d938c', '#9aa098', '#7f867f', '#a5aaa2']; HIE = ['#2f6a34', '#3f8240', '#5a9e4c', '#2a5a30']; PRA = sbox(C-G+30, C-G+30, C+G-30, C+G-30)
def pol(x, y, a, r): return x+math.cos(a)*r, y+math.sin(a)*r
def horm(): return mat('hormigon', .9, noise=.24, nscale=2.4, bump=.5, bscale=14, ao=.6)
CAMS = [LineString([(C, C-G-60), (C+16, C-330), (C-12, C-150)]), LineString([(C, C+G+60), (C-20, C+380), (C+8, C+190)]), LineString([(C-G-60, C), (C-350, C+18), (C-150, C)]), LineString([(C+G+60, C), (C+360, C-14), (C+150, C+6)]), LineString([(C-120, C-60), (C-300, C-210), (C-370, C-330)]), LineString([(C+110, C+90), (C+280, C+220), (C+340, C+330)]), LineString([(C-100, C+100), (C-250, C+230), (C-330, C+330)]), LineString([(C+100, C-90), (C+260, C-240)])]
RINC = [(636, 322, 66), (878, 468, 74), (402, 648, 70), (1062, 852, 72), (582, 982, 58), (852, 1146, 52), (204, 1092, 40), (846, 1284, 40), (1010, 206, 26), (372, 1268, 44)]   # rincones(): calva de tierra debajo de cada escena
TIE = unary_union([irreg(circle(C, C, 172, 40), -14, 16, 5, 30)]+[suave(l).buffer(34 if i < 4 else 17) for i, l in enumerate(CAMS)]+[irreg(circle(C+x, C+y, r, 24), -8, 12, i, 26) for i, (x, y, r) in enumerate(((-380, -350, 110), (370, 360, 120), (-360, 360, 90), (300, -300, 60)))]+[irreg(circle(x, y, r, 24), -8, 12, 40+i, 26) for i, (x, y, r) in enumerate(RINC)]); shapely.prepare(TIE)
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
CHA = irreg(circle(C+350, C-120, 58, 26), -6, 10, 8, 24); shapely.prepare(CHA)
def hfc(X, Y): return np.where(shapely.contains_xy(CHA, X, Y), -26, hf(X, Y))   # el suelo se hunde en la charca
def charca():   # nenúfares y juncos (los patos los mueve el juego)
    seed(77); x, y = C+350, C-120
    for a, r, s in ((.5, 36, 10), (.9, 42, 7), (3.7, 38, 9), (4.2, 44, 6)):
        X, Y = pol(x, y, a, r); w = Polygon([(X, Y)]+[pol(X, Y, a+.35+k*(TAU-.7)/22, s) for k in range(23)]); B(leaf(), True).add(prism(w, -7.6, -6.6, .4), pick(['#4f8a3c', '#639c48'], .08))
    X, Y = pol(x, y, .5, 36); [B(cloth(), True).add(tr((ball(1, 10)[0]*np.array([4.2-k, 1.8, 1.2]), ball(1, 10)[1]), *pol(X, Y, q*TAU/7+k*.4, 3-k), -5.6+k, rot=q*TAU/7+k*.4), c) for k, c in ((0, '#f6c4d8'), (1, '#fdeaf2')) for q in range(7)]
    for a0, n in ((2.5, 30), (5.4, 24)):
        for _ in range(n):
            a = a0+RNG.uniform(-.34, .34); r = RNG.uniform(48, 62); X, Y = pol(x, y, a, r); h = RNG.uniform(22, 38); u, v = RNG.uniform(-13, 13), RNG.uniform(-13, 13); B(leaf(), True).add(tube([(X, Y, -8), (X+u*.4, Y+v*.4, h*.6), (X+u, Y+v, h)], 1.5, 6, .5), pick(['#5a8a3a', '#7aa04a', '#48762f'], .08))
            if RNG.random() < .45: B(cloth(), True).add(tube([(X, Y, h*.7), (X+2, Y+2, h+4)], 2.5, 8), '#6a4226')
def pradera():
    terrain(C-G-22, C-G-22, C+G+22, C+G+22, 5, hfc, cf, mat('suelo', .85, noise=.12, nscale=3, bump=.35, bscale=18, ao=.35), smooth=True); g = PRA.difference(TIE.buffer(3)).difference(CHA.buffer(2)); shapely.prepare(g); briznas(g, .11, ('#3c7030', '#6aa044', '#9cc060'), (5, 12)); X, Y = pts_in(g, 5200); k = fnoise(X, Y, .01, 31) > .28; matas(X[k], Y[k], 7, ['#5a9a48', '#7ab858'], ['#ffffff', '#ffe07a', '#f0a0c8', '#b0c8ff'], 5, 5)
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
    x, y = C, C-40; q0, q1 = rrect(x-56, y-56, x+56, y+56, 7), rrect(x-45, y-45, x+45, y+45, 3); slab(q0.buffer(5), -2, 2, '#3a3e42', metal(), 1.4); slab(q0, -2, 5, '#d8a832', mat('chapa', .5, noise=.3, nscale=6, metal=.2), 1.6)
    ban = q0.buffer(-1.5).difference(q1.buffer(1)); [slab(g, 4.4, 5.6, '#23211f', mat('chapa'), .2) for k in range(-13, 14) for g in polys(Polygon([(x+k*17-60, y-60), (x+k*17-51, y-60), (x+k*17+69, y+60), (x+k*17+60, y+60)]).intersection(ban)) if g.area > 6]   # franjas de aviso por todo el borde
    for a in (-1, 1):
        for b in (-1, 1):   # cuatro planchas de rombos atornilladas
            u, v = x+a*22, y+b*22; slab(rrect(u-21, v-21, u+21, v+21, 2), 3, 6.4, pick(['#69747c', '#75808a', '#606a74'], .04), metal(), .8)
            for i in range(-3, 4):
                for j in range(-3, 4):
                    if (i+j) % 2 == 0: B(metal(), True).add(tr(cbox(5.4, 1.7, 1.2, .5), u+i*5.4, v+j*5.4, 6.2, rot=.785 if i % 2 else -.785), '#93a0a8')
            [B(metal(), True).add(tr(cyl(1.5, 1, 8, .3), u+c*18.4, v+d*18.4, 6.3), '#c8a050') for c in (-1, 1) for d in (-1, 1)]
            u, v = x+a*52, y+b*52; B(wood()).add(tr(cbox(15, 15, 12, 2), u, v, 0), '#6a4426'); B(metal(), True).add(tr(cyl(7.4, 4, 24, 1), u, v, 12), '#8a5a34'); [B(metal()).add(tr(cbox(3, 3, 3.4, .5), *pol(u, v, k*TAU/9, 8), 12.4, rot=k*TAU/9), '#9a6a3c') for k in range(9)]; B(gold(), True).add(tr(ball(2.6, 12), u, v, 16.6), '#e8b84a')   # poleas de las esquinas
    for a in (-1, 1):   # cadenas tendidas entre poleas
        for k in range(11): B(metal(), True).add(tr(torus(3, 1, 12, 6), x+a*52, y-38+k*7.6, 13.4+(k % 2)*.8), '#6a7076')
    pin = mat('tiza2', .9, noise=.7, nscale=9, ao=0); [slab(g, 6.6, 7.6, '#d6cfb8', pin, .1) for g in polys(unary_union([Polygon([(x, y-26), (x+17, y-6), (x-17, y-6)]), sbox(x-6, y-8, x+6, y+20)]))]   # flecha pintada: por aquí se subió
def paja(x, y, r, h=54, a=0, tela='#c8482e'):   # cabaña redonda: capas de paja suelta atadas con cuerda, moño arriba, puerta con toldo y farol
    z0 = gz(x, y); B(wood(), True).add(tr(cyl(r*.8, 24, 26, 2), x, y, z0), '#7a5434'); B(cloth(), True).add(tr(lathe([(r*.97, 13), (r*.98, 16), (3, h+17)], 40), x, y, z0), '#7a5a28'); al = lambda q: z0+18+h*(1-q/r); L = 5
    for k in range(L):
        rb = r*(1.04-k*.19); ra = max(rb-r*.36, 2); briznal(x, y, ra, rb, al(ra)+4, al(rb)-1+k*.4, int(2600*rb/r*r/55), PAJ, .8)
        if k: q = rb-r*.1; B(cloth(), True).add(tr(torus(q, 1.3, 60, 6), x, y, al(q)+6.5), '#8a5a2c'); [B(cloth(), True).add(tr(cbox(5, 2.6, 3, .8), *pol(x, y, u, q), al(q)+6, rot=u), '#6a421e') for u in np.linspace(0, TAU, 13)[:-1]+k*.26]
    zt = z0+18+h; briznal(x, y, 1, 11, zt+13, zt+4, 170, PAJ, 1, .2); B(cloth(), True).add(tr(torus(4.6, 2, 24, 8), x, y, zt+9), '#b8402a'); B(cloth(), True).add(tr(lathe([(4, 0), (5.4, 4), (3, 9), (.5, 12)], 16), x, y, zt+8), '#e8cc80')
    def porche():   # el toldo asoma por la puerta
        for k in range(6): B(cloth()).add(tr(tr(cbox(30, 7.2, 1.6, .4), tilt=('Y', .22)), r+13, -18+k*7.2, 24), tela if k % 2 else '#f0e2c0')
        [B(wood(), True).add(tube([(r+26, s*21, 0), (r+26, s*21, 25)], 2.2, 8), '#6a4a30') for s in (-1, 1)]; B(cloth()).add(tr(cbox(26, 30, 1.6, .4), r+42, 0, .6), mix(tela, '#5a3a22', .35)); [B(cloth()).add(tr(cbox(2.4, 30, 1.9, .2), r+42+q, 0, .7), '#e8cc80') for q in (-8, 8)]
        B(metal(), True).add(tr(cyl(4.4, 2, 14, .6), r+27, 22, 25), '#5a4632'); B(glow(5), True).add(tr(ball(3.6, 12), r+27, 22, 30), '#ffc060')
    grupo(porche, x, y, z0, a); d = pol(x, y, a, r+30); lamp(*d, 46, '#ffb868', 7, 12); sol(OX+x, OX+y, r*.86); luz(OX+pol(x, y, a, r+16)[0], OX+pol(x, y, a, r+16)[1], 110, '255,200,120', .2)
def poblado():
    CB = ((C-430, C-420, 62, 2.75, '#c8482e'), (C-300, C-450, 52, 1.5, '#3a7a94'), (C-450, C-280, 54, .2, '#d8922e'), (C-250, C-330, 46, 2.4, '#5a8a4a')); [paja(x, y, r, 52, a, c) for x, y, r, a, c in CB]
    def mesa():   # la mesa puesta
        for k in range(4): B(wood()).add(tr(cbox(72, 8.4, 4, 1), 0, -13+k*8.7, 18), pick(['#9a6e44', '#8a5e3a', '#a87c50'], .05))
        for s in (-1, 1): B(wood()).add(tr(cbox(66, 10, 3.4, 1), 0, s*28, 10), '#7a5434'); [B(wood()).add(tr(cbox(6, 9, 10, 1), q, s*28), '#5a3a22') for q in (-24, 24)]
        B(cloth()).add(tr(cbox(58, 12, .7, .1), 0, 0, 22), '#d8e0d0'); [B(cloth()).add(tr(cbox(2, 12, .9, .1), q, 0, 22), '#c8482e') for q in (-25, -21, 21, 25)]
        for q, s in ((-24, -1), (0, -1), (24, -1), (-12, 1), (14, 1)): B(gloss(), True).add(tr(lathe([(6.4, 1.4), (4, .2), (0, .2)], 22, False), q, s*10.5, 22.4), '#e8dcc0'); B(cloth(), True).add(tr(ball(3, 10), q+.6, s*10.5, 23.6), pick(['#c8762e', '#7a9a3a', '#b8482e'], .06))
        el(-8, 0, 25, 9, 4.6, 4, '#c98a42'); [B(cloth(), True).add(tr(cbox(1.2, 7, 1, .4), -8+q, 0, 28.4, rot=.3), '#e8c080') for q in (-4, 0, 4)]; B(wood(), True).add(tr(lathe([(9, 5), (7, 0), (0, 0)], 22, False), 13, 0, 22.4), '#6a4022'); [el(13+math.cos(q)*3.6, math.sin(q)*3.6, 26, 3, 3, 3, c, gloss()) for q, c in ((.4, '#d8402e'), (2.4, '#e8b030'), (4.4, '#7ab03a'))]; B(gloss(), True).add(tr(lathe([(3.4, 0), (4, 6), (2.4, 10), (2.8, 12)], 18), 28, 1, 22.4), '#3a7a94')
    x, y = C-360, C-370; grupo(mesa, x, y, gz(x, y), .4); solcaja(OX+x, OX+y, 72, 66, .4)
    x, y = C-330, C-300; z = gz(x, y); ringstones(x, y, 21, 31, 11, z-1, 8, ['#8f8d84', '#a5a399', '#7a7870'], gap=2.6); slab(circle(x, y, 22), z, z+1.6, '#1e1814', soil(), .4); [B(wood(), True).add(tube([(*pol(x, y, u, 19), z+3), (*pol(x, y, u+2.8, 7), z+9)], 3.2, 8), '#3a2618') for u in np.arange(5)*TAU/5]; [B(glow(5), True).add(tr(ball(3.4, 8), *pol(x, y, u, 12), z+5), c) for u, c in ((.4, '#ff8a2a'), (2.1, '#ff6a1a'), (3.6, '#ffa83a'), (5.2, '#ff7a20'))]   # puchero al fuego
    [B(wood(), True).add(tube([(*pol(x, y, u, 34), z), (x, y, z+58)], 2.4, 8), '#6a4a30') for u in (.3, 2.4, 4.5)]; B(metal(), True).add(tr(lathe([(15, 14), (17, 8), (13, 0), (0, 0)], 30, False), x, y, z+16), '#2c2a2a'); B(metal(), True).add(tr(torus(15.4, 1.6, 34, 8), x, y, z+30), '#4a4644'); slab(circle(x, y, 14.4), z+26, z+27, '#b8641e', gloss(), .2); [el(*pol(x, y, u, q), z+27.4, 2.6, 2.2, 1.4, c, gloss()) for u, q, c in ((.5, 8, '#e88a30'), (1.8, 5, '#7aa03a'), (3, 9, '#e8c050'), (4.1, 6, '#e88a30'), (5.3, 9, '#7aa03a'))]; B(wood(), True).add(tube([(x+4, y+2, z+27), (x+19, y+9, z+36)], 1.5, 7), '#a87a4a'); lamp(x, y, z+44, '#ff9a4a', 12, 12); solcaja(OX+x, OX+y, 72, 66, 1.9)
    for u, c in ((1.2, '#7a5434'), (3.4, '#8a6242')): q = pol(x, y, u, 48); B(wood(), True).add(tr(cyl(9.5, 13, 18, 1.6), *q, gz(*q)), c); B(wood(), True).add(tr(cyl(7.6, .8, 18, .1), *q, gz(*q)+13), '#c49a64')
    def guir(p, q, hz, sd):   # guirnalda de banderines entre los moños
        seed(sd); P_ = [(p[0]+(q[0]-p[0])*u, p[1]+(q[1]-p[1])*u, hz-26*math.sin(u*math.pi)) for u in np.linspace(0, 1, 15)]; B(cloth(), True).add(tube(P_, .9, 5), '#6a4a2c'); g = math.atan2(q[1]-p[1], q[0]-p[0])
        for k, (u, v, w) in enumerate(P_[2:-2]): B(cloth()).add(tr(prism(Polygon([(-5, 0), (5, 0), (0, 11)]), -.4, .4, .1), u, v, w, rot=g), ['#c8482e', '#f0e2c0', '#3a7a94', '#e8b030', '#5a8a4a'][k % 5])
    guir(CB[0][:2], CB[1][:2], 82, 61); guir(CB[2][:2], CB[3][:2], 82, 62)
    for p, q in (((C-470, C-350), (C-400, C-330)), ((C-240, C-400), (C-190, C-400))):   # hamacas
        [B(wood(), True).add(tr(cyl(5, 40, 12, 2), *e), '#6a4a30') for e in (p, q)]; [sol(OX+e[0], OX+e[1], 8) for e in (p, q)]; grupo(hamaca, (p[0]+q[0])/2, (p[1]+q[1])/2, 0, math.atan2(q[1]-p[1], q[0]-p[0]))
def hamaca():   # tela a rayas, cuerdas en abanico y cojín
    w = lambda u: 15*math.cos(u/27*1.05); us = np.linspace(-25, 25, 11)
    for k, (a, b) in enumerate(zip(us, us[1:])): B(cloth()).add(prism(Polygon([(a, -w(a)), (b, -w(b)), (b, w(b)), (a, w(a))]), 16+abs(a+b)*.12, 18.4+abs(a+b)*.12, .6), ('#d8603e', '#f0e2c0', '#3a7a94', '#f0e2c0')[k % 4])
    [B(cloth(), True).add(tube([(s*33, 0, 34), (s*25, v*w(25)/3, 23)], .8, 5), '#e8dcc0') for s in (-1, 1) for v in (-3, -1.5, 0, 1.5, 3)]; [B(cloth(), True).add(tube(cur([(u, s*w(u), 19+abs(u)*.24) for u in us]), 1.1, 6), '#e8dcc0') for s in (-1, 1)]; B(cloth(), True).add(tr(cbox(11, 17, 6, 3), -15, 0, 21), '#e8b030')
def bala(x, y, a, s=1):   # bala de paja atada
    z = gz(x, y); B(cloth()).add(tr(cbox(40*s, 25*s, 20, 3), x, y, z, rot=a), '#b08a3e'); u, v = NR.uniform(-20*s, 20*s, 420), NR.uniform(-12.6*s, 12.6*s, 420); ca, sa = math.cos(a), math.sin(a); hebras(x+u*ca-v*sa, y+u*sa+v*ca, np.full(420, z+20.4), a+NR.normal(0, .45, 420), 13, .7, PAJ); [B(cloth(), True).add(tube([(x+q*ca-w_*sa, y+q*sa+w_*ca, z+22.4) for w_ in (-13*s, 0, 13*s)], 1, 6), '#b8402a') for q in (-10*s, 10*s)]
def huerta():
    x0, y0 = C+250, C+260
    for i in range(6):
        x = x0+i*50; r = rrect(x, y0, x+34, y0+230, 6); slab(r, -1, 9, '#5a4028', soil(), 3); X_ = NR.uniform(x+4, x+30, 70); Y_ = NR.uniform(y0+5, y0+225, 70); [B(soil(), True).add(tr(rock(RNG.uniform(1.2, 2.8), .7), a, b, 8.6), pick(['#6a4a2e', '#4a3220', '#7a5836'], .06)) for a, b in zip(X_, Y_)]; cx = x+17
        for p in (((x+1, y0+3), (x+1, y0+227)), ((x+33, y0+3), (x+33, y0+227)), ((x+1, y0+3), (x+33, y0+3)), ((x+1, y0+227), (x+33, y0+227))): B(wood(), True).add(tube([(*p[0], 7), (*p[1], 7)], 2.6, 8), pick(['#8a6242', '#7a5434']))
        surco(i, cx, y0, 230)
    x, y = x0-46, y0+92; B(cloth(), True).add(tr(lathe([(15, 12), (13, 0), (0, 0)], 26, False), x, y, gz(x, y)), '#a8763e'); [B(cloth(), True).add(tr(torus(13.4+k*.5, 1.3, 26, 6), x, y, gz(x, y)+2+k*3.4), pick(['#c8964e', '#a8763e'])) for k in range(4)]; [el(*pol(x, y, u, q), gz(x, y)+12+q*0, 4.6, 4.6, 4.2, c, gloss()) for u, q, c in ((.2, 7, '#e23a24'), (1.4, 7, '#f08428'), (2.7, 7.5, '#e8502a'), (4, 7, '#8cc45a'), (5.2, 7.5, '#f0b030'), (0, 0, '#e23a24'))]; sol(OX+x, OX+y, 11)   # cesta de la cosecha
    x, y = x0+316, y0+120; B(metal(), True).add(tr(cyl(9, 15, 22, 1.6), x, y, gz(x, y)), '#5a8a94'); B(metal(), True).add(tr(cyl(6.6, .6, 20, .1), x, y, gz(x, y)+14.8), '#24444c'); B(metal(), True).add(tube([(x, y+7, 8), (x+2, y+18, 15), (x+2, y+23, 18)], 1.8, 8), '#5a8a94'); B(metal(), True).add(tr(cyl(4, 2.4, 14, .5), x+2, y+25, 17), '#7ab0ba'); B(metal(), True).add(tube(cur([(x, y-8, 7), (x-1, y-17, 13), (x, y-4, 20)]), 1.3, 7), '#3f6a74')   # regadera
    for p, q in (((x0-22, y0-22), (x0+300, y0-22)), ((x0+300, y0-22), (x0+300, y0+252)), ((x0-22, y0+70), (x0-22, y0+252)), ((x0-22, y0+252), (x0+300, y0+252))): valla(p, q)
    x, y = x0+120, y0-54; esp(x, y)
POSTES = set()
def valla(p, q):
    L = LineString([p, q]); n = max(1, round(L.length/42)); P_ = [L.interpolate(i/n, normalized=True).coords[0] for i in range(n+1)]; 
    for e in P_:   # en las esquinas llegan dos tramos: un solo poste, que dos en el mismo sitio salían con un agujero negro
        c = pick(['#8a6242', '#7a5434']); k = (round(e[0]), round(e[1]))
        if k not in POSTES: POSTES.add(k); B(wood(), True).add(tr(cyl(4.4, 24, 9, 1.4), *e, gz(*e)-1), c)
    [B(wood(), True).add(tube([(*a, gz(*a)+z), (*b, gz(*b)+z)], 2.6, 7), pick(['#a07a50', '#92693f'])) for a, b in zip(P_, P_[1:]) for z in (10, 19)]; solpath([(OX+a, OX+b) for a, b in (p, q)], 9, 18)
def esp(x, y): B(wood(), True).add(tube([(x, y, 0), (x, y, 50)], 3.6, 8), '#6a4a30'); B(wood(), True).add(tube([(x-32, y, 36), (x+32, y, 36)], 3, 8), '#6a4a30'); el(x, y, 34, 11, 17, 12, '#5a7aa0'); el(x, y, 52, 9, 9, 8, '#d8b878'); B(cloth(), True).add(tr(lathe([(17, 0), (15, 2), (8, 4), (6, 14)], 22), x, y, 56), '#a8823a'); briznal(x, y, 7, 19, 60, 57, 420, PAJ, .7); briznal(x, y, 1, 7.6, 72, 61, 200, PAJ, .7, .15); B(cloth(), True).add(tr(torus(8, 1.5, 28, 8), x, y, 62), '#b8402a'); [B(cloth(), True).add(tr(cbox(8, 5, 1.6, .5), x+s*33, y, 36, rot=u), '#e0b85c') for s in (-1, 1) for u in (-.5, 0, .5)]; B(cloth()).add(tr(cbox(46, 13, 4, 2), x, y+1, 38), '#b8482e'); [B(cloth()).add(tr(cbox(2.4, 13.4, 4.4, .4), x+q, y+1, 38), '#f0e2c0') for q in (-20, -14, 14, 20)]; sol(OX+x, OX+y, 10)
def corral():
    x0, y0, x1, y1 = C-470, C+260, C-230, C+470; [valla(p, q) for p, q in (((x0, y0), (x1-70, y0)), ((x1, y0), (x1, y1)), ((x1, y1), (x0, y1)), ((x0, y1), (x0, y0)))]
    x, y = C-410, C+410; [B(wood(), True).add(tr(cyl(4, 34, 10, 1), x+a*46, y+b*30), '#5a3a22') for a in (-1, 1) for b in (-1, 1)]; solcaja(OX+x, OX+y, 104, 74)   # cobertizo con tejado de paja a dos aguas
    alz = lambda v: 52-np.abs(v)*.46; [B(wood()).add(tr(tr(cbox(104, 40, 2, .4), tilt=('X', -s*.43)), x, y+s*19, alz(19)-3), '#7a5a28') for s in (-1, 1)]
    for s in (-1, 1):
        for k in range(4):
            v1 = 40-k*10; n = 420; X = NR.uniform(x-55, x+55, n); v = v1-NR.uniform(5, 9, n); hebras(X, y+s*v, alz(v)+1.5+(3-k)*.2, np.full(n, math.pi/2)+NR.normal(0, .09, n), 17, .95, PAJ); B(cloth(), True).add(tube([(x-54, y+s*(v1-8), alz(v1-8)+3.4), (x+54, y+s*(v1-8), alz(v1-8)+3.4)], .9, 6), '#8a5a2c')
    hebras(NR.uniform(x-55, x+55, 460), y+NR.normal(0, 2.4, 460), np.full(460, 55.), NR.normal(0, .35, 460), 15, .9, PAJ); [B(wood(), True).add(tube([(x+u, y-9, 55), (x+u+4, y+9, 55)], 1.5, 6), '#6a4a30') for u in range(-44, 45, 22)]
    B(wood()).add(tr(cbox(70, 24, 14, 3), C-290, C+440), '#7a5434'); [B(metal()).add(tr(cbox(3, 25, 14.6, .5), C-290+q, C+440), '#5a5f64') for q in (-26, 26)]; slab(sbox(C-320, C+433, C-260, C+447), 12, 15, '#5aa0b8', water('beb', '#2a6a80', '#5ab0c0'), .5); solcaja(OX+C-290, OX+C+440, 70, 24); B(metal(), True).add(tube(cur([(C-326, C+440, 0), (C-326, C+440, 30), (C-314, C+440, 33), (C-308, C+440, 26)]), 2.6, 9), '#4a7a6a'); B(metal(), True).add(tube([(C-326, C+440, 30), (C-338, C+446, 38)], 1.6, 7), '#3a5a52')
    bala(C-440, C+306, .08); bala(C-438, C+334, -.12, .95); sol(OX+C-440, OX+C+310, 22); sol(OX+C-420, OX+C+330, 22)
    for a, b, n, d in ((C-396, C+324, 330, 24), (C-330, C+396, 240, 30), (C-340, C+330, 120, 36)): X, Y = NR.normal(a, d, n), NR.normal(b, d*.7, n); k = (X > x0+8) & (X < x1-8) & (Y > y0+8) & (Y < y1-8); X, Y = X[k], Y[k]; hebras(X, Y, M.hf(X, Y)+.8, NR.uniform(0, TAU, len(X)), 9, .34, PAJ)   # paja pisada por el suelo
    a, b = C-300, C+306; z = gz(a, b); hebras(*[f(pol(a, b, 0, 0)[i]+np.cos(np.linspace(0, 60, 260)-i*math.pi/2)*NR.uniform(8, 15, 260)) for i, f in ((0, np.asarray), (1, np.asarray))], np.full(260, z+3.), np.linspace(0, 60, 260)+math.pi/2, 12, .7, PAJ); slab(circle(a, b, 9), z, z+2, '#7a5a28', cloth(), .3); [el(*pol(a, b, u, 4), z+4, 3.3, 2.6, 2.6, c, gloss()) for u, c in ((.4, '#f4e8d4'), (2.5, '#e8cfa8'), (4.6, '#fbf4e6'))]   # nido con huevos
def torre():   # atalaya de madera con escalera de cuerda, mapa y campana
    x, y = C+380, C-390; [B(wood(), True).add(tube([(x+a*62, y+b*62, 0), (x+a*44, y+b*44, 90)], 7, 10), '#6a4a30') for a in (-1, 1) for b in (-1, 1)]
    for k in range(9): B(wood()).add(tr(cbox(116, 12, 5, 1.4), x, y-52+k*13, 88), pick(['#9a6e44', '#8a5e3a', '#a87c50'], .07))
    [B(wood(), True).add(tube([(x+a*56, y+b*56, 92), (x+a*56, y+b*56, 124)], 4, 8), '#6a4a30') for a in (-1, 1) for b in (-1, 1)]; [B(wood(), True).add(tube([(x-56, y+s*56, 118), (x+56, y+s*56, 118)], 3, 8), '#8a6242') for s in (-1, 1)]; [B(wood(), True).add(tube([(x+s*56, y-56, 118), (x+s*56, y+56, 118)], 3, 8), '#8a6242') for s in (-1, 1)]
    B(wood()).add(tr(cbox(58, 40, 4, 1), x-10, y+6, 106), '#7a5434'); B(cloth()).add(tr(cbox(50, 32, .8, .1), x-10, y+6, 110), '#e8d8a8'); tin = mat('tinta', .9, ao=0); mx, my = x-10, y+6; [slab(LineString([pq for pq in ((mx-r_+g_, my-r_*.62), (mx-r_, my-r_*.62), (mx-r_, my+r_*.62), (mx+r_, my+r_*.62), (mx+r_, my-r_*.62), (mx-r_+g_+5, my-r_*.62))]).buffer(.55), 110.6, 111.2, '#6a3a24', tin, .05) for r_, g_ in ((22, 24), (17.5, 9), (13, 15), (8.5, 4))]; slab(circle(mx, my, 2.6), 110.6, 111.3, '#c8402a', tin, .05); [B(gloss(), True).add(tr(ball(1.7, 8), mx+u, my+v, 112), c) for u, v, c in ((-15, 9, '#3a7a94'), (19, -9, '#e8b030'))]; [slab(LineString([(mx, my), (mx+4, my+5), (mx+10, my+6), (mx+11, my+10), (mx+20, my+10)]).buffer(.5), 111, 111.4, '#c8402a', tin, .05)]; B(gold(), True).add(tube([(mx-26, my+17, 113), (mx-10, my+20, 113)], 2.6, 10), '#c99638'); B(wood(), True).add(tube([(mx-10, my+20, 113), (mx+2, my+22, 113)], 1.9, 10), '#5a3420'); [B(cloth(), True).add(tube([(x+28+k*7, y+20, 95), (x+34+k*7, y+48, 95)], 3, 10), c) for k, c in enumerate(('#efe3c0', '#d8c89a', '#f4ecd4'))]; B(metal(), True).add(tr(cyl(4.6, 3, 14, .6), x-40, y-36, 93), '#5a4632'); B(glow(5), True).add(tr(ball(4, 12), x-40, y-36, 100), '#ffc060'); lamp(x-40, y-36, 116, '#ffb868', 2.4, 12); B(wood(), True).add(tube([(x-56, y-56, 124), (x-56, y-56, 168)], 2, 8), '#8a6242'); B(cloth()).add(tr(prism(Polygon([(0, -11), (40, -5), (31, 1), (40, 8), (0, 11)]), -.6, .6, .2), x-54, y-56, 158, rot=.35), '#c8482e'); B(cloth()).add(tr(prism(circle(12, 0, 5), .5, 1.2, .1), x-54, y-56, 158, rot=.35), '#f0e2c0'); B(gold(), True).add(tr(lathe([(11, 0), (9, 6), (6, 12), (1, 15)], 24), x+34, y-32, 100), '#e8b84a'); [sol(OX+x+a*56, OX+y+b*56, 13) for a in (-1, 1) for b in (-1, 1)]; sol(OX+x, OX+y, 50)
    [B(wood(), True).add(tube([(x+s*16, y+62, 90), (x+s*16, y+138, 2)], 2.8, 8), '#7a5434') for s in (-1, 1)]
    for k in range(9): B(wood()).add(tr(cbox(30, 5, 4, 1), x, y+68+k*8, 84-k*10), '#a07a50')
    for a, b, s in ((x-120, y+30, 34), (x-126, y+70, 30), (x-90, y+74, 26)): crate(a, b, s, RNG.uniform(-.2, .2), gz(a, b)); sol(OX+a, OX+b, s*.62)
    for a, b in ((x+100, y+20), (x+112, y+54)): barrel(a, b, 15, 34, gz(a, b)); sol(OX+a, OX+b, 15)
def arboleda():
    for x, y, r, k, sd in ((C+492, C-178, 78, 'v', 1), (C+180, C-430, 74, 'r', 2), (C+480, C+130, 70, 'v', 0), (C-480, C+120, 78, 'v', 2), (C-160, C+440, 72, 'r', 1), (C-190, C-190, 60, 'v', 0), (C+200, C+480, 58, 'v', 1), (C-500, C-120, 62, 'r', 0)): tree(x, y, r, sd); DATA['copa'].append([round(OX+x), round(OX+y), round(r), k, sd % 3]); sol(OX+x, OX+y, 13)
    for x, y, r in ((C+530, C-520, 34), (C-540, C-530, 30), (C-540, C+540, 36), (C+545, C+545, 32), (C+150, C-560, 26), (C-170, C-560, 28), (C-560, C-190, 26), (C+560, C+190, 28), (C+545, C-250, 24), (C-200, C+555, 27)): bush(x, y, r, gz(x, y), leafs=6)
    rocas([(C+120, C+330, 18), (C+470, C-40, 20), (C-430, C-60, 17), (C+60, C-260, 13)], ['#a8a69a', '#94928a', '#bab8ac'], False); [sol(OX+x, OX+y, s*.9) for x, y, s in ((C+120, C+330, 18), (C+470, C-40, 20), (C-430, C-60, 17))]
    # charca con patos
    lago(CHA, water('charca', '#1a6a70', '#5ac0b0'), 'agua', orilla=['#a8a69a', '#94928a', '#c4c0b2'], corte=0, s=(5, 10)); sol(OX+C+350, OX+C-120, 56); charca()
# ---------------------------------------------------------------- rincones: los oficios de quienes viven aquí
def tab(x, y, z, w, d, h, col, rot=0, m=None, b=1): B(m or wood()).add(tr(cbox(w, d, h, b), x, y, z, rot=rot), col)
def palo(P, r=2.4, col='#7a5434', m=None): B(m or wood(), True).add(tube(P, r, 9), col)
def cuenco(x, y, z, r, h, col, den=None, m=None): B(m or wood(), True).add(tr(lathe([(r, h), (r*.86, 0), (0, 0)], 26, False), x, y, z), col); den and slab(circle(x, y, r*.93), z+h*.7, z+h*.78, den, gloss(), .2)
def toldo_(x, y, w, d, h, c1, c2, rot=0):   # lona a rayas sobre cuatro palos, combada por el centro
    ca, sa = math.cos(rot), math.sin(rot); q = lambda u, v: (x+u*ca-v*sa, y+u*sa+v*ca); [palo([(*q(a*w/2, b*d/2), 0), (*q(a*w/2, b*d/2), h)], 2.6) for a in (-1, 1) for b in (-1, 1)]; n = 9
    for k in range(n):
        for j in range(6): u0, v0 = -w/2+w*(k+.5)/n, -d/2+d*(j+.5)/6; X, Y = q(u0, v0); tab(X, Y, h-9*math.sin(math.pi*(j+.5)/6), w/n+.2, d/6+.8, 1.8, c1 if k % 2 else c2, rot, cloth(), .3)
def rincones():
    # telar con el paño a medio tejer, madejas tendidas y las tinas de los tintes
    seed(401); x, y = 636, 322; z = gz(x, y); [tab(x+a*34, y-6, z, 8, 66, 12, '#6a4426') for a in (-1, 1)]; [palo([(x-40, y-6+b*30, z+15), (x+40, y-6+b*30, z+15)], 4.4, '#8a5e3a') for b in (-1, 1)]; CT = ['#c8482e', '#f0e2c0', '#3a7a94', '#e8b030', '#f0e2c0', '#5a8a4a', '#c8482e', '#3a7a94']
    [tab(x, y+20-k*5, z+14, 54, 4.8, 1.6, CT[(k//1) % 8], 0, cloth(), .3) for k in range(7)]; [palo([(x-25+k*3.4, y-34, z+16), (x-25+k*3.4, y-12, z+15.4)], .5, '#f4ead4', cloth()) for k in range(16)]; tab(x, y-15, z+16, 66, 4, 5, '#a87c50'); tab(x+14, y-20, z+17, 16, 4, 3, '#d8a868', .2)
    for k, c in enumerate(('#b8362a', '#2f6f9a', '#e0a020', '#4a8a4a')): X, Y = x-42+k*27, y+50+(k % 2)*7; barrel(X, Y, 12, 15, z, '#7a5434', lid=False); slab(circle(X, Y, 10.4), z+13, z+14, c, gloss(), .2); k == 1 and palo([(X-3, Y+2, z+12), (X+15, Y-9, z+32)], 1.7, '#a87c50')
    p, q = (x-58, y-46), (x+58, y-52); [palo([(*e, z), (*e, z+44)], 3) for e in (p, q)]; palo(cur([(*p, z+42), (x, y-46, z+36), (*q, z+42)]), .9, '#e8dcc0', cloth())
    for k in range(8): u = (k+.8)/8.6; X, Y = p[0]+(q[0]-p[0])*u, p[1]+(q[1]-p[1])*u; [palo(cur([(X+w, Y-3, z+37), (X+w*1.7, Y+7, z+28), (X+w, Y+17, z+19)]), 1.7, CT[(k*3) % 8], cloth()) for w in (-3, -1, 1, 3)]
    tab(x+54, y+8, z, 18, 18, 11, '#8a6242', .3); cuenco(x-56, y+6, z, 13, 10, '#a8763e'); [el(x-56+a, y+6+b, z+10, 5.4, 5.4, 5, c) for a, b, c in ((-5, -3, '#c8482e'), (5, -2, '#e8b030'), (0, 6, '#3a7a94'))]
    [sol(OX+x+a, OX+y-4, 26) for a in (-20, 20)]; [sol(OX+x+a, OX+y+53, 17) for a in (-34, 0, 34)]
    # pista de los corredores: vallas, sacos, ruedas en fila y la cuerda de trepar
    seed(402); x, y = 878, 468; z = gz(x, y); a0 = -.72; c, s = math.cos(a0), math.sin(a0); Q = lambda u, v: (x+u*c-v*s, y+u*s+v*c)
    for k in range(3):   # vallas a rayas, vencidas hacia el que llega
        for e in (-1, 1): p = Q(-46+k*34, -30+e*17); p2 = Q(-54+k*34, -30+e*17); palo([(*Q(-38+k*34, -30+e*17), z+1), (*p, z+3), (*p2, z+22)], 2.6, '#6a4a30')
        for u, h in ((-49, 10), (-55, 23)):
            for q in range(5): palo([(*Q(u+k*34, -50+q*8), z+h), (*Q(u+k*34, -42+q*8), z+h)], 2.7, '#d8482e' if q % 2 else '#f4eee0')
    for k in range(6): X, Y = Q(-54+k*19, 9+(8 if k % 2 else -4)); B(cloth(), True).add(tr(torus(8.6, 3.4, 26, 10), X, Y, z+3), '#3a3634')
    for u, v, r_, w in ((-58, 40, .1, 0), (-40, 42, -.1, 0), (-49, 41, .05, 9)): X, Y = Q(u, v); el(X, Y, z+6+w, 12, 7.6, 6.4, '#c8b088', rot=a0+r_); palo([(*Q(u+11, v), z+8+w), (*Q(u+15, v), z+10+w)], 1.8, '#8a6a42', cloth())
    X, Y = Q(42, 38); [palo([(*Q(42+a*26, 38+b*11), z), (*Q(42+a*22, 38), z+74)], 3.2) for a in (-1, 1) for b in (-1, 1)]; palo([(*Q(16, 38), z+74), (*Q(68, 38), z+74)], 3.6, '#8a5e3a'); [palo(cur([(*Q(30+k*12, 38), z+73), (*Q(31+k*12, 40), z+36), (*Q(29+k*12, 46+k*3), z+2)]), 1.8, '#d8b878', cloth()) for k in range(3)]
    [sol(OX+Q(u, v)[0], OX+Q(u, v)[1], r) for u, v, r in ((-46, -47, 7), (-46, -13, 7), (-12, -47, 7), (-12, -13, 7), (22, -47, 7), (22, -13, 7), (-49, 41, 17), (18, 38, 11), (66, 38, 11))]
    # astillero: una canoa sobre caballetes, con las cuadernas a la vista, virutas y herramientas
    seed(403); x, y = 402, 648; z = gz(x, y); a0 = -.3; c, s = math.cos(a0), math.sin(a0); Q = lambda u, v: (x+u*c-v*s, y+u*s+v*c)
    for u in (-30, 30): [palo([(*Q(u, -20), z), (*Q(u, 20), z+13)], 2.8), palo([(*Q(u, 20), z), (*Q(u, -20), z+13)], 2.8)]
    an = lambda u: 17*max(0, 1-(u/70)**2)**.6
    for j in range(5):   # tracas: del fondo al canto
        k = (j+1)/5
        for sg in (-1, 1): P = [(*Q(u, sg*an(u)*k), z+13+15*k**1.7+(u/70)**4*9) for u in np.linspace(-69, 69 if j < 3 or sg < 0 else 18, 24)]; palo(cur(P, 1), 2.7, pick(['#b07a42', '#a06c38', '#c08a50'], .06))
    for u in range(-54, 55, 12): palo(cur([(*Q(u, -an(u)), z+30), (*Q(u, 0), z+14.5), (*Q(u, an(u)), z+30)]), 1.7, '#e0b880')
    [palo([(*Q(u, -an(u)), z+29), (*Q(u, an(u)), z+29)], 2.6, '#8a5e3a') for u in (-26, 24)]; X_, Y_ = NR.normal(0, 34, 130), NR.normal(26, 13, 130)
    for a, b in zip(X_, Y_): X, Y = Q(a, b); B(wood(), True).add(tr(torus(2.2, .8, 10, 5, ), X, Y, gz(X, Y)+.8), pick(['#e8c890', '#d8b070'], .06))
    X, Y = Q(-4, 50); tab(X, Y, z, 60, 20, 16, '#7a5434', a0); [tab(*Q(-4+q, 50+w), z+16, a, b, h, c_, a0+r, m) for q, w, a, b, h, c_, r, m in ((-18, 0, 20, 4, 3, '#a87c50', .3, None), (-26, -3, 7, 9, 4, '#8a929a', .3, metal()), (8, 3, 26, 3, 1.4, '#c8d0d6', -.2, metal()), (20, 1, 9, 5, 5, '#6a4426', -.2, None), (4, -6, 14, 6, 6, '#a87c50', .1, None))]
    for k in range(5): p = Q(-34, -46-k*5.4); q = Q(46, -46-k*5.4); palo([(*p, z+4+(k % 2)*5), (*q, z+4+(k % 2)*5)], 2.8, pick(['#a87c50', '#94704a'], .05))
    cuenco(*Q(60, 34), z, 9, 11, '#4a4644', '#2a2220', metal()); solcaja(OX+x, OX+y, 122, 36, a0); solcaja(OX+X, OX+Y, 60, 20, a0)
    # enfermería: toldo blanco, camilla con manta, mesa de frascos y ramos de hierbas colgados
    seed(404); x, y = 1062, 852; z = gz(x, y); toldo_(x-6, y-30, 104, 56, 46, '#f4eee0', '#d8604a'); tab(x-8, y+26, z+9, 72, 27, 4, '#8a6242', .06); [palo([(x-8+a*31, y+26+b*10, z), (x-8+a*31, y+26+b*10, z+10)], 2.2) for a in (-1, 1) for b in (-1, 1)]; tab(x-8, y+26, z+13, 68, 24, 5, '#f4eee0', .06, cloth(), 2); tab(x+4, y+26.5, z+17, 42, 26, 3, '#6a9ab0', .06, cloth(), 1.4); [tab(x+4+q, y+26.6, z+18, 3, 26, 2.4, '#f0e2c0', .06, cloth(), .4) for q in (-14, 12)]; el(x-32, y+24.6, z+19, 8, 10, 4, '#ffffff', rot=.06)
    X, Y = x+58, y+22; tab(X, Y, z, 28, 46, 19, '#7a5434'); [(B(glass(c_), True).add(tr(lathe([(0, 0), (4, 0), (4, 8), (1.8, 11), (1.8, 14)], 18), X+a, Y+b, z+19), c_), B(wood(), True).add(tr(cyl(1.7, 2.4, 10, .4), X+a, Y+b, z+33), '#a87c50')) for a, b, c_ in ((-7, -16, '#4a9a6a'), (4, -17, '#c8482e'), (-7, -5, '#e0a020'), (5, -6, '#5a8ac0'), (-6, 6, '#a05ac0'))]
    cuenco(X+4, Y+13, z+19, 7, 7, '#d8d0c0', '#6a9a4a', stone()); palo([(X+3, Y+12, z+22), (X+9, Y+6, z+33)], 1.7, '#c8c0b0', stone()); [B(cloth(), True).add(tr(cyl(4, 7, 16, .8), x+30+k*9, y+52, z), '#f4eee0') for k in range(3)]
    palo([(x-56, y-1, z+38), (x+44, y-1, z+38)], 1.1, '#6a4a30'); [[palo([(x-46+k*15+q, y-1, z+38), (x-46+k*15+q*2.4, y+9, z+22)], 1, c_, leaf()) for q in (-3, -1.5, 0, 1.5, 3)] for k, c_ in enumerate(('#5a8a3a', '#8a6ab0', '#6a9a4a', '#c8a040', '#4a7a3a', '#b05a6a'))]
    slab(rrect(x-60, y+12, x-46, y+40, 3), z, z+1.2, '#e8dcc0', cloth(), .4); slab(circle(x-6, y-30, 21), z+34, z+48.4, '#fffaf0', cloth(), .4); slab(unary_union([sbox(x-20, y-34.4, x+8, y-25.6), sbox(x-10.4, y-44, x-1.6, y-16)]), z+48, z+49.6, '#2f9a6a', cloth(), .3); solcaja(OX+x-8, OX+y+26, 72, 27); solcaja(OX+X, OX+Y, 28, 46)
    # horno de barro con el pan, la masa y la leña
    seed(405); x, y = 582, 982; z = gz(x, y); ringstones(x-8, y-10, 34, 46, 14, z-1, 11, ['#a8a69a', '#8f8d84', '#b8b4a6'], gap=2); slab(circle(x-8, y-10, 38), z, z+11, '#6a5a4a', soil(), 1); B(soil(), True).add(tr(lathe([(33, 0), (32, 14), (25, 29), (12, 37), (.4, 39)], 44), x-8, y-10, z+10), '#c08a5c'); B(soil(), True).add(tr(torus(9, 3, 26, 9), x-14, y-20, z+48), '#9a6a44'); slab(circle(x-14, y-20, 7.6), z+46, z+48.6, '#1a1210', soil(), .2)
    q = pol(x-8, y-10, .7, 33); B(soil(), True).add(tr(tr(torus(11, 3.4, 26, 9), tilt=('Y', math.pi/2)), *q, z+18, rot=.7), '#a8744a'); B(glow(4), True).add(tr((ball(1, 16)[0]*np.array([5, 9, 7]), ball(1, 16)[1]), *q, z+17, rot=.7), '#ff9a3a'); DATA['humo_'] = [[round(OX+x-14), round(OX+y-20)]]; luz(OX+q[0]+14, OX+q[1]+12, 90, '255,160,80', .26); lamp(q[0]+12, q[1]+10, z+20, '#ff9a4a', 5, 9)
    X, Y = x+20, y+46; tab(X, Y, z, 62, 24, 16, '#9a6e44', -.1); [el(X-22+k*12, Y+2-k*1.2+(k % 2)*5-3, z+19, 7.4, 4.6, 4, '#c8883e', rot=.6) for k in range(4)]; [palo([(X-24+k*12+w, Y-2-k*1.2+(k % 2)*5, z+22.4), (X-20+k*12+w, Y+2-k*1.2+(k % 2)*5-2, z+22.4)], .6, '#f0d8a0', cloth()) for k in range(4) for w in (-1.6, 1.6)]; cuenco(X+24, Y-3, z+16, 8, 6, '#b8623c', '#f4ead0')
    palo([(x+58, y+66, z+3), (x+66, y+24, z+4)], 1.8, '#a87c50'); tab(x+67, y+18, z+3, 13, 17, 1.8, '#c89a64', .19); [palo([(x-54+k*7, y+28+(k % 2)*2, z+4+j*7), (x-54+k*7, y+54+(k % 2)*2, z+4+j*7)], 3.6, pick(['#7a5434', '#6a4426', '#8a6242'], .05)) for j in range(2) for k in range(4-j)]; sol(OX+x-8, OX+y-10, 44); solcaja(OX+X, OX+Y, 62, 24, -.1); sol(OX+x-44, OX+y+41, 16)
    # pozo con tejadillo, torno, cubo y dos cántaros
    seed(406); x, y = 852, 1146; z = gz(x, y); [ringstones(x, y, 22-k*.4, 34-k*.6, 13, z-1+k*9, 9.4, ['#a8a69a', '#8f8d84', '#b8b4a6', '#7e8478'], gap=1.6) for k in range(2)]; slab(circle(x, y, 22), z+1, z+3, '#17424a', water('pozo', '#0e3038', '#2a6a70'), .2); [palo([(x+a*31, y, z), (x+a*31, y, z+66)], 3.6, '#6a4426') for a in (-1, 1)]; palo([(x-36, y, z+44), (x+40, y, z+44)], 3.6, '#8a5e3a'); [B(cloth(), True).add(tr(tr(torus(5, 1.1, 20, 6), tilt=('Y', math.pi/2)), x-8+k*2.4, y, z+44), '#d8b878') for k in range(7)]; palo([(x+40, y, z+44), (x+41, y+9, z+36), (x+48, y+9, z+36)], 1.7, '#5a5f64', metal())
    for s_ in (-1, 1): [B(wood()).add(tr(tr(cbox(78, 9.6, 2.4, .6), tilt=('X', -s_*.62)), x, y-9+s_*(5+k*7.4), z+68-k*5.2), pick(['#8a5a3a', '#7a4e30', '#9a6844'], .06)) for k in range(4 if s_ < 0 else 1)]
    palo([(x-41, y-9, z+72), (x+41, y-9, z+72)], 2.6, '#6a4426'); cuenco(x+4, y+44, z, 9, 12, '#9a6e44', '#3a8a9a'); palo(cur([(x-5, y+44, z+12), (x+4, y+41, z+22), (x+13, y+44, z+12)]), .9, '#5a5f64', metal()); [B(soil(), True).add(tr(lathe([(0, 0), (6, 0), (11, 9), (10, 17), (5, 22), (6.4, 26)], 26), x+a, y+b, z), c_) for a, b, c_ in ((-42, 26, '#b8623c'), (-26, 40, '#c8764a'))]; sol(OX+x, OX+y, 36); sol(OX+x-34, OX+y+33, 14)
    slab(irreg(circle(x+22, y+46, 26, 20), -4, 6, 3, 14), z+.3, z+1, '#5a4430', gloss(), .2)
    # colmenas de paja sobre su banco, con lavanda alrededor
    seed(407); x, y = 204, 1092; z = gz(x, y); tab(x, y, z+8, 26, 104, 4, '#8a6242', .04); [tab(x+a*8, y+b*42, z, 6, 6, 9, '#6a4426') for a in (-1, 1) for b in (-1, 1)]
    for k in range(3):
        X, Y = x, y-34+k*34; [B(cloth(), True).add(tr(torus(13.4*math.sqrt(1-(j/7.4)**2), 2.5, 30, 8), X, Y, z+14+j*3.4), '#d8a848' if j % 2 else '#c8963c') for j in range(7)]; el(X, Y, z+35, 4.4, 4.4, 3.4, '#b8842e'); tab(X+13, Y, z+14, 5, 7, 5, '#2a1c12')
    sol(OX+x, OX+y-34, 17); sol(OX+x, OX+y, 17); sol(OX+x, OX+y+34, 17); LAV = [(x+34+q*15, y-50+k*20+q*8) for q in (0, 1) for k in range(6)]+[(x-30+q*14, y-74-(q % 2)*13) for q in range(4)]   # matas de lavanda en hileras
    for a, b in LAV:
        for _ in range(26): u, v = RNG.uniform(0, TAU), RNG.uniform(3, 9); X, Y = pol(a, b, u, v); h = RNG.uniform(11, 17); palo([(a+math.cos(u)*2, b+math.sin(u)*2, z), (X, Y, z+h)], .7, pick(['#6f9a5a', '#86ac6c'], .05), leaf()); palo([(X, Y, z+h), (*pol(a, b, u, v+4.4), z+h+5)], 1.5, pick(['#9a7ad0', '#b89ae8', '#8464b8'], .05), cloth())
    # muro de los nombres: losa grabada, velas y flores para quienes no volvieron
    seed(408); x, y = 846, 1284; z = gz(x, y); slab(rrect(x-46, y-26, x+46, y+8, 4), z-1, z+6, '#7e8478', stone(), 2); B(horm()).add(tr(tr(cbox(82, 30, 7, 2.4), tilt=('X', .2)), x, y-10, z+9), '#a5aaa2'); tin = mat('tinta2', .9, ao=0)
    for j in range(4):
        u = x-34
        while u < x+32: w = RNG.uniform(7, 15); j == 2 and u > x or tab(u+w/2, y-19+j*6, z+18.4-j*1.25, w, 1.7, .7, '#4a504a', 0, tin, .2); u += w+4
    for k, (a, b) in enumerate(((-38, 14), (-26, 18), (-14, 14), (18, 15), (30, 19), (42, 13))): h = RNG.uniform(5, 12); B(cloth(), True).add(tr(cyl(3.4, h, 14, .6), x+a, y+b, z), '#f0e6cc'); B(glow(6), True).add(tr((ball(1, 10)[0]*np.array([1.5, 1.5, 3]), ball(1, 10)[1]), x+a, y+b, z+h+3), '#ffc060')
    luz(OX+x, OX+y+16, 120, '255,190,110', .24); lamp(x, y+30, z+40, '#ffb868', 1.4, 14); flores(x+2, y+17, 15, 9, ['#ffffff', '#f6c4d8', '#e8a0b8'], (3.2, 4.6)); solcaja(OX+x, OX+y-9, 88, 32)
    # tiro con arco: dos dianas de paja, flechas clavadas y el puesto con arcos y carcaj
    seed(409); y = 206
    for X, Y in ((1178, 178), (1186, 234)):
        z = gz(X, Y); [palo([(X+16, Y+a*20, z), (X+9, Y+a*7, z+42)], 2.6) for a in (-1, 1)]; palo([(X+32, Y, z), (X+9, Y, z+38)], 2.4)
        for r_, c_, k in ((21, '#d8b468', 0), (18, '#f4eee0', 1), (14, '#3a7a94', 2), (9.6, '#d8482e', 3), (4.6, '#f0c040', 4)): B(cloth(), True).add(tr(tr(cyl(r_, 5, 34, .8), tilt=('Y', -.9)), X-2-k*.55, Y, z+22+k*.45), c_)
        for a, b in ((-7, 5), (4, -8), (-2, 1)): palo([(X-6, Y+a, z+27+b*.6), (X-30, Y+a+1, z+34+b*.6)], .8, '#8a5e3a'); [palo([(X-30, Y+a+1+w, z+34+b*.6), (X-24, Y+a+1+w*.3, z+32+b*.6)], .9, '#f4eee0' if w else '#d8482e', cloth()) for w in (-2, 0, 2)]
        sol(OX+X, OX+Y, 20)
    X, Y = 1010, 206; z = gz(X, Y); [tab(X-12+k*9, Y, z+15, 8.4, 66, 3, pick(['#9a6e44', '#8a5e3a'], .05)) for k in range(3)]; [palo([(X-12+a*18, Y+b*28, z), (X-12+a*18, Y+b*28, z+15)], 2.6) for a in (0, 1) for b in (-1, 1)]   # mesa con arcos, carcaj y muñequera
    for k, c_ in enumerate(('#7a3a1e', '#a8763e')): g = Y-16+k*19; palo(cur([(X-14, g-13, z+19.4), (X-5, g-9, z+19.4), (X-1+k, g, z+20), (X-5, g+9, z+19.4), (X-14, g+13, z+19.4)]), 1.7, c_); palo([(X-14, g-13, z+19.4), (X-14, g+13, z+19.4)], .5, '#f4eee0', cloth()); palo([(X-4, g-2.6, z+20), (X-4+3, g+2.6, z+20)], 2.4, '#d8482e', cloth())
    B(wood(), True).add(tube([(X+3, Y+12, z+21), (X+3, Y+29, z+21)], 4.6, 16, 3.6), '#7a3a22'); [palo([(X+3+a, Y+12, z+21+b), (X+3+a*1.6, Y-1+abs(a), z+22+b)], .9, '#f4eee0' if k % 2 else '#d8482e', cloth()) for k, (a, b) in enumerate(((-2.4, 1), (0, 3), (2.4, 1), (0, 0)))]; solcaja(OX+X-3, OX+Y, 28, 66)
    tab(X+18, Y, z, 4, 62, 1.4, '#f4eee0', 0, mat('tiza3', .9, noise=.6, nscale=8, ao=0), .2)
    # leñera junto al corral: pila de rajas bajo su tejadillo, tajo con el hacha y astillas
    seed(410); x, y = 372, 1268; z = gz(x, y)
    for k in range(11):
        for j in range(3): palo([(x-60+k*8.6+(j % 2)*4, y-14, z+4+j*7.4), (x-60+k*8.6+(j % 2)*4, y+16, z+4+j*7.4)], 4, pick(['#7a5434', '#8a6242', '#6a4426', '#94704a'], .05)); B(wood(), True).add(tr(tr(cyl(3.4, .6, 12, .1), tilt=('X', -math.pi/2)), x-60+k*8.6+(j % 2)*4, y+16, z+4+j*7.4), '#d8b078')
    [palo([(x+a, y+b*18, z), (x+a, y+b*18, z+36)], 2.6) for a in (-68, 36) for b in (-1, 1)]; [B(wood()).add(tr(cbox(12.4, 24, 2.4, .6), x-64+k*13, y-11, z+36+(k % 2)*.8), pick(['#8a5a3a', '#7a4e30', '#9a6844'], .06)) for k in range(8)]
    X, Y = x+64, y+8; B(wood(), True).add(tr(cyl(13, 15, 24, 1.6), X, Y, z), '#7a5434'); B(wood(), True).add(tr(cyl(11, .8, 24, .1), X, Y, z+15), '#c49a64'); palo([(X-2, Y, z+18), (X+24, Y-12, z+30)], 1.8, '#a87c50'); tab(X-3, Y+1, z+15, 13, 5, 7, '#aab4bc', -.43, metal()); [tab(X+RNG.uniform(-26, 26), Y+RNG.uniform(-20, 24), z+.4, 7, 2, 1.4, pick(['#e0bc84', '#c89a64'], .05), RNG.uniform(0, 3)) for _ in range(26)]; solcaja(OX+x-16, OX+y, 104, 34); sol(OX+X, OX+Y, 14)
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
            ch = irreg(circle(x0+104, y0+104, 48, 26), -20, 16, i, 24); J = J.difference(ch.buffer(-4)); slab(ch.buffer(7), .7, .9, '#565d57', mat('mojado', .35, noise=.2, bscale=12, bump=.1, ao=0), .05); slab(ch, .9, 1.5, '#38433f', mat('espejo', .03, noise=.12, nscale=3, coat=1, ao=0), .5)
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
if __name__ == '__main__': correr('claro', [pradera, murallas, hoguera, poblado, huerta, corral, torre, arboleda, rincones, mover], {'piezas': piezas, 'losas': losas, 'restos': restos}, alpha=True)
