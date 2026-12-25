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
def briznal(x, y, ra, rb, za, zb, n, cols, w=1.15, des=.05):   # corona de briznas de paja que caen de ra (arriba) a rb (abajo)
    A = NR.uniform(0, TAU, n); A2 = A+NR.normal(0, des, n); R1 = rb*NR.uniform(.9, 1.05, n); R0 = ra*NR.uniform(.8, 1.15, n); W = w*NR.uniform(.7, 1.4, n); lift = NR.uniform(0, 2.2, n); V = np.empty((n, 4, 3)); s = zb+(R1-rb)*(zb-za)/max(rb-ra, 1)
    for i, (an, R, z, q) in enumerate(((A, R0, za+lift, -.6), (A2, R1, s+lift, -1), (A2, R1, s+lift, 1), (A, R0, za+lift, .6))): V[:, i] = np.c_[x+np.cos(an)*R-np.sin(an)*W*q, y+np.sin(an)*R+np.cos(an)*W*q, z]
    pal = np.array([lin(c) for c in cols]); K = pal[NR.integers(0, len(pal), n)]*NR.uniform(.72, 1.2, n)[:, None]; K4 = np.repeat(K, 4, 0); K4[1::4] *= 1.12; K4[2::4] *= 1.12; K4[0::4] *= .8; K4[3::4] *= .8; T = NR.normal(0, .3, n); N = np.repeat(np.c_[np.cos(A)*.5-np.sin(A)*T, np.sin(A)*.5+np.cos(A)*T, np.ones(n)], 4, 0); N /= np.linalg.norm(N, axis=1, keepdims=True); I = np.arange(4*n).reshape(-1, 4).ravel(); B(cloth(), True).add((V.reshape(-1, 3), I, np.full(n, 4)), K4, normals=N)
PAJ = ['#d8b45c', '#c89c48', '#e8cc80', '#b08436', '#dcbc6c', '#a88a50']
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
def repollo(x, y, s, cs):   # col vista desde arriba: hojas que se abrazan
    for v, (n, d, a, b, z) in enumerate(((7, .66, .46, .38, 0), (6, .42, .4, .32, 2.4), (5, .22, .3, .25, 4.6))): [B(leaf(), True).add(tr(tr((ball(1, 12)[0]*np.array([s*a, s*b, 1.6]), ball(1, 12)[1]), tilt=('Y', -.35)), *pol(x, y, u, s*d), 11+z, rot=u), jit(mix(cs[1], cs[0], .25+v*.3), .06)) for u in np.arange(n)*TAU/n+v*.5]
    el(x, y, 15, s*.27, s*.25, 4, mix(cs[0], '#ffffff', .25), leaf()); [B(leaf(), True).add(tube([(*pol(x, y, u, s*.25), 14), (*pol(x, y, u, s*.95), 13)], .45, 5), mix(cs[0], '#ffffff', .45)) for u in np.arange(7)*TAU/7]
def calabaza(x, y, s):
    c = pick(['#e8791e', '#f08e2a', '#d8661a'], .04); [B(gloss(), True).add(tr((ball(1, 14)[0]*np.array([s*.52, s*.3, s*.62]), ball(1, 14)[1]), *pol(x, y, u, s*.5), 9+s*.45, rot=u), jit(c, .05)) for u in np.arange(9)*TAU/9]; B(wood(), True).add(tube(cur([(x, y, 9+s*.8), (x+1, y+1, 13+s*.9), (x+5, y+3, 15+s)]), 1.9, 7), '#5a7a34')
def hebras(X, Y, Z, A, L, w, cols):   # tiras sueltas de paja tumbadas
    n = len(X); L = L*NR.uniform(.6, 1.2, n); ca, sa = np.cos(A), np.sin(A); W = w*NR.uniform(.7, 1.3, n); V = np.empty((n, 4, 3))
    for i, (u, v) in enumerate(((-.5, -1), (.5, -1), (.5, 1), (-.5, 1))): V[:, i] = np.c_[X+ca*L*u-sa*W*v, Y+sa*L*u+ca*W*v, Z+NR.uniform(0, 1.2, n)]
    pal = np.array([lin(c) for c in cols]); K = np.repeat(pal[NR.integers(0, len(pal), n)]*NR.uniform(.75, 1.2, n)[:, None], 4, 0); T = NR.normal(0, .35, (n, 2)); N = np.repeat(np.c_[T, np.ones(n)], 4, 0); N /= np.linalg.norm(N, axis=1, keepdims=True); B(cloth(), True).add((V.reshape(-1, 3), np.arange(4*n), np.full(n, 4)), K, normals=N)
def bala(x, y, a, s=1):   # bala de paja atada
    z = gz(x, y); B(cloth()).add(tr(cbox(40*s, 25*s, 20, 3), x, y, z, rot=a), '#b08a3e'); u, v = NR.uniform(-20*s, 20*s, 420), NR.uniform(-12.6*s, 12.6*s, 420); ca, sa = math.cos(a), math.sin(a); hebras(x+u*ca-v*sa, y+u*sa+v*ca, np.full(420, z+20.4), a+NR.normal(0, .45, 420), 13, .7, PAJ); [B(cloth(), True).add(tube([(x+q*ca-w_*sa, y+q*sa+w_*ca, z+22.4) for w_ in (-13*s, 0, 13*s)], 1, 6), '#b8402a') for q in (-10*s, 10*s)]
def huerta():
    x0, y0 = C+250, C+260
    for i in range(6):
        x = x0+i*50; r = rrect(x, y0, x+34, y0+230, 6); slab(r, -1, 9, '#5a4028', soil(), 3); X_ = NR.uniform(x+4, x+30, 70); Y_ = NR.uniform(y0+5, y0+225, 70); [B(soil(), True).add(tr(rock(RNG.uniform(1.2, 2.8), .7), a, b, 8.6), pick(['#6a4a2e', '#4a3220', '#7a5836'], .06)) for a, b in zip(X_, Y_)]; cx = x+17
        for p in (((x+1, y0+3), (x+1, y0+227)), ((x+33, y0+3), (x+33, y0+227)), ((x+1, y0+3), (x+33, y0+3)), ((x+1, y0+227), (x+33, y0+227))): B(wood(), True).add(tube([(*p[0], 7), (*p[1], 7)], 2.6, 8), pick(['#8a6242', '#7a5434']))
        h0 = M.hf; M.hf = lambda a, b: np.full(np.shape(a), 9.)
        if i in (0, 4):   # coles y lombardas
            for k in range(8): repollo(cx+RNG.uniform(-2, 2), y0+18+k*28, RNG.uniform(11.5, 14.5), ('#8cc45a', '#5a9a40') if i == 0 else ('#a86ab0', '#5a7a68'))
        elif i == 1:   # zanahorias: penacho fino y el hombro naranja asomando
            X = np.tile([cx-8, cx+8], 11)+NR.normal(0, 1, 22); Y = np.repeat(np.linspace(y0+15, y0+215, 11), 2)+NR.normal(0, 1.5, 22); matas(np.repeat(X, 3), np.repeat(Y-3, 3), 5.6, ['#4a9a3a', '#6ab84a', '#8acc5a'], None, 13); [el(a, b+4.6, 10.5, 4, 4, 4, '#f07c1e', gloss()) for a, b in zip(X, Y)]
        elif i == 2:   # tomateras con sus cañas
            for k in range(6):
                b = y0+20+k*38; [B(wood(), True).add(tube([(cx+c*11, b+d*9, 8), (cx-c*2, b-d*2, 38)], 1.1, 6), '#c8a468') for c in (-1, 1) for d in (-1, 1)]; X = NR.normal(cx, 6.5, 26); Y = NR.normal(b, 7, 26); M.hf = lambda a, d, b=b: 9+18*np.exp(-((a-cx)**2+(d-b)**2)/130); matas(X, Y, 7.5, ['#3a7a34', '#4e9440', '#6aac4c'], None, 6); [el(cx+RNG.uniform(-11, 11), b+RNG.uniform(-11, 11), 27, 4, 4, 3.8, pick(['#e23a24', '#e8502a', '#f08a2a'], .04), gloss()) for _ in range(5)]
        elif i == 3:   # calabazas entre hojas grandes
            matas(NR.uniform(x+4, x+30, 34), NR.uniform(y0+8, y0+222, 34), 13, ['#3f8038', '#569a44', '#74b456'], None, 5); B(leaf(), True).add(tube(cur([(cx+8*math.sin(k*1.3), y0+10+k*30, 11) for k in range(8)]), 1.4, 6), '#4a8a3a'); [calabaza(cx+RNG.uniform(-6, 6), y0+26+k*45, RNG.uniform(11, 14.5)) for k in range(5)]
        else:   # girasoles mirando al sol
            for k in range(8):
                a, b, s = cx+(-1)**k*5.5, y0+18+k*28, RNG.uniform(10, 12.5); matas(NR.normal(a, 5, 4), NR.normal(b, 5, 4), 10, ['#3f8038', '#569a44'], None, 5); [B(leaf(), True).add(tr(tr((ball(1, 10)[0]*np.array([s*.42, s*.17, .7]), ball(1, 10)[1]), tilt=('Y', .12)), *pol(a, b, u, s*(.8 if v else .72)), 33+v, rot=u), jit('#f6bc26' if v else '#e89a1c', .07)) for v, n in ((0, 14), (1, 13)) for u in np.arange(n)*TAU/n+v*.24]; el(a, b, 34, s*.44, s*.44, 3, '#5a3418', soil()); [B(soil(), True).add(tr(ball(.7, 6), *pol(a, b, q*2.4, s*.1*math.sqrt(q)), 36.8), pick(['#8a5a2a', '#3a2010'])) for q in range(14)]
        M.hf = h0
    x, y = x0-46, y0+92; B(cloth(), True).add(tr(lathe([(15, 12), (13, 0), (0, 0)], 26, False), x, y, gz(x, y)), '#a8763e'); [B(cloth(), True).add(tr(torus(13.4+k*.5, 1.3, 26, 6), x, y, gz(x, y)+2+k*3.4), pick(['#c8964e', '#a8763e'])) for k in range(4)]; [el(*pol(x, y, u, q), gz(x, y)+12+q*0, 4.6, 4.6, 4.2, c, gloss()) for u, q, c in ((.2, 7, '#e23a24'), (1.4, 7, '#f08428'), (2.7, 7.5, '#e8502a'), (4, 7, '#8cc45a'), (5.2, 7.5, '#f0b030'), (0, 0, '#e23a24'))]; sol(OX+x, OX+y, 11)   # cesta de la cosecha
    x, y = x0+316, y0+120; B(metal(), True).add(tr(cyl(9, 15, 22, 1.6), x, y, gz(x, y)), '#5a8a94'); B(metal(), True).add(tr(cyl(6.6, .6, 20, .1), x, y, gz(x, y)+14.8), '#24444c'); B(metal(), True).add(tube([(x, y+7, 8), (x+2, y+18, 15), (x+2, y+23, 18)], 1.8, 8), '#5a8a94'); B(metal(), True).add(tr(cyl(4, 2.4, 14, .5), x+2, y+25, 17), '#7ab0ba'); B(metal(), True).add(tube(cur([(x, y-8, 7), (x-1, y-17, 13), (x, y-4, 20)]), 1.3, 7), '#3f6a74')   # regadera
    for p, q in (((x0-22, y0-22), (x0+300, y0-22)), ((x0+300, y0-22), (x0+300, y0+252)), ((x0-22, y0+70), (x0-22, y0+252)), ((x0-22, y0+252), (x0+300, y0+252))): valla(p, q)
    x, y = x0+120, y0-54; esp(x, y)
def valla(p, q):
    L = LineString([p, q]); n = max(1, round(L.length/42)); P_ = [L.interpolate(i/n, normalized=True).coords[0] for i in range(n+1)]; [B(wood(), True).add(tr(cyl(4.4, 24, 9, 1.4), *e, gz(*e)-1), pick(['#8a6242', '#7a5434'])) for e in P_]; [B(wood(), True).add(tube([(*a, gz(*a)+z), (*b, gz(*b)+z)], 2.6, 7), pick(['#a07a50', '#92693f'])) for a, b in zip(P_, P_[1:]) for z in (10, 19)]; solpath([(OX+a, OX+b) for a, b in (p, q)], 9, 18)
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
if __name__ == '__main__': correr('claro', [pradera, murallas, hoguera, poblado, huerta, corral, torre, arboleda, mover], {'piezas': piezas, 'losas': losas, 'restos': restos}, alpha=True)
