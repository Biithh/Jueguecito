"""Nautilus (3200×3200): se juega DENTRO del submarino. El casco de cobre en forma de huso flota en el abismo (foto transparente) abrazado por un calamar gigante; dentro, salas con mamparos y
escotillas: máquinas, salón con órgano y biblioteca, pozo lunar, invernadero con acuarios, camarote del capitán, armería y puente de mando. Diseño propio."""
from mundos import *
CU = ['#b8703c', '#a4602f', '#c8824a', '#96552a']; LA = ['#d8a848', '#c49438', '#e8bc5c']; HI = ['#4a5a62', '#3f4e56', '#56686f']; OR = '#e2b04a'; VE = '#3f8f82'; SB = shapely.box(0, 0, 3200, 3200)
def huso(k=0):   # proa redonda a la derecha, popa en punta a la izquierda
    P = []
    for t in np.linspace(0, TAU, 160)[:-1]: c, s = math.cos(t), math.sin(t); u = abs(c)**(.92 if c > 0 else 1)*(1 if c > 0 else -1); P.append((1600+u*1490, 1600+math.copysign(abs(s)**(.62 if c > 0 else .84), s)*1390))
    return Polygon(P).buffer(k)
CAS = huso(); INT = CAS.buffer(-64); shapely.prepare(INT)
S = lambda x0, y0, x1, y1: INT.intersection(shapely.box(x0, y0, x1, y1))
SAL = dict(popa=S(0, 0, 640, 3200), maq=S(640, 0, 1240, 3200), salon=S(1240, 0, 2130, 1240), pozo=S(1240, 1240, 2130, 1960), inv=S(1240, 1960, 2130, 3200), cap=S(2130, 0, 2680, 1300), pas=S(2130, 1300, 2680, 1900), arm=S(2130, 1900, 2680, 3200), pue=S(2680, 0, 3200, 3200))
MUR = [('v', 640, 700, 2500, [1210, 1990]), ('v', 1240, 200, 3000, [700, 1600, 2500]), ('h', 1240, 1240, 2130, [1470, 1960]), ('h', 1960, 1240, 2130, [1420, 1950]), ('v', 2130, 200, 3000, [760, 1600, 2440]), ('h', 1300, 2130, 2680, [2400]), ('h', 1900, 2130, 2680, [2410]), ('v', 2680, 300, 2900, [1180, 1600, 2030])]
REJ = [shapely.box(700, 1180, 1180, 1420), shapely.box(700, 1780, 1180, 2020)]; VANO = 92; POZO = (1840, 1590); ALTS = [(400, 1600), (880, 1000), (1000, 2130), (1450, 560), (1980, 960), (1400, 1720), (1390, 2280), (1960, 2560), (1600, 2830), (2300, 1090), (2520, 560), (2390, 1600), (2290, 2150), (2560, 2560), (2840, 1000), (2870, 2210), (940, 1600)]
mundo(3200, lambda X, Y: 0*X); M.sol = dict(sun=2.8, elev=54, az=-122, warm=(1, .84, .62), sky=(.3, .6, .78), skyk=.8)
def alt(x, y):   # santuario: escotilla con corona de engranaje
    z = 3; P_ = Polygon([(x+math.cos(a)*r, y+math.sin(a)*r) for i in range(12) for a, r in ((i*TAU/12-.14, 70), (i*TAU/12-.10, 84), (i*TAU/12+.10, 84), (i*TAU/12+.14, 70))]); slab(P_.buffer(1.5), z-8, z+3, '#6a3f22', metal(), b=2); slab(P_.buffer(-3).difference(circle(x, y, 60, 50)), z, z+8, LA[0], gold(), b=2); [B(metal(), True).add(tr(ball(4.4, 12, True), x+math.cos(a)*66, y+math.sin(a)*66, z+7), '#7a4a28') for a in np.linspace(0, TAU, 13)[:-1]]
    ringstones(x, y, 46, 59, 24, z-2, 7, ['#3f8f82', '#357a70', '#4aa292'], b=1.4, m=metal()); slab(circle(x, y, 45, 50), z-4, z+2, '#06262c', gloss(), b=1); B(glow(2.4), True).add(tr(torus(41, 1.5, 60, 7), x, y, z+3), '#6cffff'); q = mover(simbolo('engrane'), x, y, 0, 1.2); slab(q.buffer(1.2), z+1, z+4.4, OR, gold(), b=.6); slab(q.buffer(-1), z+2, z+6.4, '#6cffff', glow(1.6), b=.6); DATA['altar'].append([round(x), round(y)]); luz(x, y, 130, '108,255,255', .12); lamp(x, y, z+46, '#6cffff', 4, 14)
# ---------------------------------------------------------------- piezas
def tubo(P, r=9, c=None, bridas=True):
    c = c or pick(CU); Q = cur(P) if len(P) > 2 else P; B(metal(), True).add(tube(Q, r, 14), c)
    if bridas: L = [tuple(p) for p in P]; [B(gold(), True).add(tr(ball(r*1.32, 14), *p), LA[1]) for p in L]
def remaches(L, z, paso=26, r=3.2, c=None): g = L if hasattr(L, 'interpolate') else LineString(L); [B(metal(), True).add(tr(ball(r, 8, True), p.x, p.y, z), LA[1] if c is None else c) for i in range(int(g.length/paso)) for p in [g.interpolate((i+.5)*paso)]]
def valvula(x, y, z, r=15, c='#c8342a'): B(gloss(), True).add(tr(torus(r, r*.18, 28, 8), x, y, z), c); [B(gloss(), True).add(tube([(x, y, z), (x+math.cos(a)*r, y+math.sin(a)*r, z)], r*.11, 7), c) for a in (0, TAU/3, 2*TAU/3)]; B(gold(), True).add(tr(ball(r*.26, 12), x, y, z+1), OR)
def reloj_(x, y, z, r, a=.8): B(gold(), True).add(tr(lathe([(r*1.16, 0), (r*1.16, 5), (r, 7), (r*.96, 5)], 28, False), x, y, z), OR); slab(circle(x, y, r, 26), z, z+4.4, '#fbf2dc', gloss(), b=.3); [slab(LineString([(x+math.cos(b)*r*.72, y+math.sin(b)*r*.72), (x+math.cos(b)*r*.9, y+math.sin(b)*r*.9)]).buffer(r*.03), z+4, z+5.2, '#2a2024', gloss(), b=.1) for b in np.linspace(-3.6, .5, 9)]; slab(LineString([(x, y), (x+math.cos(a)*r*.76, y+math.sin(a)*r*.76)]).buffer(r*.055), z+4.6, z+6.6, '#d8342a', gloss(), b=.3)
def tablones(reg, w, cols, L=(90, 190), z=0, ver=False):
    x0, y0, x1, y1 = reg.bounds; a0, a1, b0, b1 = (y0, y1, x0, x1) if ver else (x0, x1, y0, y1)
    for i, v in enumerate(np.arange(b0, b1, w)):
        u = a0-RNG.uniform(0, 100)
        while u < a1: l = RNG.uniform(*L); q = (shapely.box(v+.8, u+.8, v+w-.8, u+l-.8) if ver else shapely.box(u+.8, v+.8, u+l-.8, v+w-.8)).intersection(reg); u += l; [slab(p, z-6, z+RNG.uniform(-.4, .5), pick(cols, .08), wood(), b=1) for p in polys(q) if p.area > 60]
def chapas(reg, t, cols, z=0, rem=True):   # planchas de cubierta remachadas
    x0, y0, x1, y1 = reg.bounds
    for i, x in enumerate(np.arange(x0, x1, t)):
        for j, y in enumerate(np.arange(y0-(i % 2)*t/2, y1, t)):
            q = shapely.box(x+1.2, y+1.2, x+t-1.2, y+t-1.2).intersection(reg)
            for p in polys(q):
                if p.area < 200: continue
                slab(p, z-6, z+RNG.uniform(-.3, .4), pick(cols, .07), metal(), b=1.4)
                if rem: [B(metal(), True).add(tr(ball(2.7, 7, True), a, b, z), cols[-1]) for a, b in ((x+10, y+10), (x+t-10, y+10), (x+10, y+t-10), (x+t-10, y+t-10)) if p.contains(Point(a, b))]
def rejilla(reg, z=0, c='#5a6a70', paso=14):
    x0, y0, x1, y1 = reg.bounds
    for k in range(2):
        for v in np.arange((x0, y0)[k], (x1, y1)[k], paso): L = LineString([(v, y0), (v, y1)] if k == 0 else [(x0, v), (x1, v)]).buffer(1.7).intersection(reg); [slab(p, z-5, z, c, metal(), b=.6) for p in polys(L) if p.area > 5]
    [slab(p, z-6, z+4, LA[1], gold(), b=1.4) for p in polys(reg.difference(reg.buffer(-7)))]
def farol(x, y, c='#ffc878', e=10, z=64, r=170, k=.16): B(gold(), True).add(tr(lathe([(9, 0), (11, 4), (5, 8), (3, z-18), (10, z-14), (11, z-10)], 18), x, y), OR); B(glow(3.4), True).add(tr(ball(10, 18), x, y, z), c); [B(gold(), True).add(tube([(x+math.cos(a)*11, y+math.sin(a)*11, z-9), (x+math.cos(a)*11, y+math.sin(a)*11, z+4), (x, y, z+13)], 1.2, 5), OR) for a in np.linspace(0, TAU, 5)[:-1]]; lamp(x, y, z+18, c, e, 10); luz(x, y, r, ','.join(str(int(c[i:i+2], 16)) for i in (1, 3, 5)), k); sol(x, y, 11)
def sillon(x, y, a, c='#8a2a3a'):
    def en(): slab(rrect(-26, -26, 24, 26, 8), 4, 18, c, cloth(), b=5); slab(rrect(-30, -28, -14, 28, 8), 4, 44, c, cloth(), b=6); [slab(rrect(-24, s*27-8, 24, s*27+8, 6), 4, 28, c, cloth(), b=5) for s in (-1, 1)]; slab(rrect(-14, -18, 22, 18, 7), 16, 23, mix(c, '#ffffff', .12), cloth(), b=4); [B(gold(), True).add(tr(ball(2, 8), -22, v, 43), OR) for v in (-16, 0, 16)]
    grupo(en, x, y, 0, a); sol(x, y, 27)
def estante(x, y, L, a, sd=0):   # librería vista desde arriba: lomos de colores
    R_ = random.Random(sd)
    def en():
        B(wood()).add(tr(cbox(L, 40, 52, 2)), '#5a3420'); slab(sbox(-L/2+5, -14, L/2-5, 15), 50, 53, '#24140e', wood(), b=.3); u = -L/2+8
        while u < L/2-14: w = R_.uniform(6, 13); h = R_.uniform(20, 27); B(cloth()).add(tr(cbox(w-1, h, 7, 1), u+w/2, 13-h/2, 52), R_.choice(['#a83a32', '#2f5a8a', '#3f7a52', '#c89a3a', '#6a3f7a', '#d8c8a8', '#2a3a4a'])); B(gold()).add(tr(cbox(w-2.4, 2, 7.6, .4), u+w/2, 13-h*.3, 52), OR) if R_.random() < .5 else None; u += w
        [B(gold()).add(tr(cbox(5, 44, 60, 2), s*L/2, 0), LA[1]) for s in (-1, 1)]
    grupo(en, x, y, 0, a); solcaja(x, y, L, 40, a)
def caldera(x, y, a, L=150, r=52):   # caldera tumbada con aros y manómetros
    def en():
        V, F = lathe([(.4, -L), (r*.7, -L+4), (r, -L+22), (r, L-22), (r*.7, L-4), (.4, L)], 44); B(metal(), True).add(tr(tr((V, F), tilt=('Y', math.pi/2)), 0, 0, r*.86), CU[0]); [B(gold(), True).add(tr(tr(torus(r*1.01, 4, 44, 8), tilt=('Y', math.pi/2)), u, 0, r*.86), LA[1]) for u in np.linspace(-L+24, L-24, 5)]; [reloj_(u, 0, r*1.86, 15, b) for u, b in ((-L*.42, -1.2), (L*.42, .2))]; B(metal(), True).add(tr(lathe([(17, 0), (17, 22), (22, 26), (.4, 28)], 24), 0, 0, r*1.7), CU[2]); valvula(0, 0, r*1.7+34, 18); [B(metal()).add(tr(cbox(22, r*2.1, 20, 3), u, 0, -2), HI[0]) for u in (-L*.6, L*.6)]
    grupo(en, x, y, 0, a); solcaja(x, y, L*2, r*2, a)
def tanque(x, y, r, c, sd=0):   # acuario cilíndrico: agua que brilla, coral y peces quietos (los que nadan los pone el juego)
    B(gold(), True).add(tr(lathe([(r*1.12, 0), (r*1.12, 14), (r, 18)], 48, False), x, y), LA[1]); slab(circle(x, y, r, 50), 2, 12, '#0c4a5a', stone(), b=1); slab(circle(x, y, r-2, 50), 34, 40, c, water('tan%d' % sd, c, '#c8fff4', '#ffffff', scale=2.4), b=.4); B(gold(), True).add(tr(torus(r*1.02, 4.6, 56, 9), x, y, 44), OR); luz(x, y, r*2, '110,240,230', .14); lamp(x, y, 80, '#6af0e0', 5, 20); sol(x, y, r*1.08); R_ = random.Random(sd)
    for i in range(6): a = R_.uniform(0, TAU); d = r*R_.uniform(.2, .75); [B(gloss(), True).add(tube(cur([(x+math.cos(a)*d, y+math.sin(a)*d, 36), (x+math.cos(a)*d+R_.uniform(-9, 9), y+math.sin(a)*d+R_.uniform(-9, 9), 50), (x+math.cos(a)*d+R_.uniform(-16, 16), y+math.sin(a)*d+R_.uniform(-16, 16), 55)]), 3.4, 7, 1.6), ['#ff7a8a', '#ffb04a', '#c86ae0', '#7aff9a'][i % 4]) for _ in range(5)]
def consola(x, y, L, a, sd=0):
    R_ = random.Random(sd)
    def en():
        slab(rrect(-L/2, -24, L/2, 24, 8), 0, 34, '#6a4028', wood(), b=3); slab(rrect(-L/2+6, -18, L/2-6, 18, 6), 32, 38, LA[1], gold(), b=1.6); n = int((L-20)/34)
        for i in range(n): u = -L/2+27+i*(L-54)/max(1, n-1); (reloj_(u, -4, 38, 11, R_.uniform(-3, .3)) if i % 2 == 0 else [B(glow(3)).add(tr(cyl(3.6, 4, 12, 1), u-7+7*k, -9, 37), ['#ff5a4a', '#ffd04a', '#6cffb0'][k]) for k in range(3)] and [(B(gold(), True).add(tube([(u-6+k*12, 5, 38), (u-6+k*12, 5+R_.uniform(-6, 6), 54)], 1.6, 7), OR), el(u-6+k*12, 5, 55, 4, 4, 4, '#c8342a', gloss())) for k in (0, 1)])
    grupo(en, x, y, 0, a); solcaja(x, y, L, 48, a)
def escafandra(x, y, a):   # traje de buzo de cobre, de pie
    def en():
        [el(8, q*10, 5, 13, 7, 6, '#4a3a30') for q in (-1, 1)]; el(0, 0, 26, 17, 25, 18, '#b8a27a', cloth()); [el(5, q*27, 22, 11, 9, 9, '#b8a27a', cloth()) for q in (-1, 1)]; [el(16, q*26, 18, 7, 6.4, 6, '#6a4a34') for q in (-1, 1)]; B(gold(), True).add(tr(lathe([(22, 0), (20, 7), (14, 9)], 32), 0, 0, 36), LA[0]); B(metal(), True).add(tr(ball(17, 34), 1, 0, 52), CU[2]); [(B(gold(), True).add(tr(tr(torus(7, 2, 24, 7), tilt=('Y', 1.1)), 1+16*math.cos(b), 16*math.sin(b), 55, rot=0), OR), el(1+15*math.cos(b), 15*math.sin(b), 55, 5.4, 5.4, 5.4, '#1c5a5a', gloss())) for b in (0, 1.5, -1.5)]; [B(gold(), True).add(tr(tr(cyl(6.4, 34, 16, 3), tilt=('Y', math.pi/2)), -34, q*7, 30), VE) for q in (-1, 1)]
    grupo(en, x, y, 0, a); sol(x, y, 26)
def barril_(x, y): barril(x, y, 16)
# ---------------------------------------------------------------- casco
def casco():
    seed(2); ANI = CAS.difference(INT)
    for i in range(7): k = 14+i*34; slab(huso(k).difference(huso(k-40)), -60-i*52, -4-i*40, mix(CU[i % 4], '#123a48', .12+i*.1), metal(), b=6)   # planchas que se curvan hacia abajo
    for i in range(5): remaches(huso(2+i*34).exterior, -6-i*40, 34, 5, mix(LA[1], '#123a48', .1+i*.12))
    slab(ANI, -30, 66, CU[1], metal(), b=7); [slab(p, 64, 72, pick(CU, .06), metal(), b=2.4) for j in range(74) for p in polys(CAS.buffer(-10).difference(INT.buffer(8)).intersection(sector(1600, 1600, 0, 2600, j*TAU/74+.004, (j+1)*TAU/74-.004, 4).buffer(0)))]; remaches(CAS.buffer(-18).exterior, 72, 30, 4.4); remaches(INT.buffer(16).exterior, 72, 30, 4.4)
    B(gold(), True).add(tube([(*p, 60) for p in INT.buffer(2).exterior.segmentize(60).coords], 9, 10), LA[1]); e = INT.buffer(4).exterior; n = int(e.length/34)
    for i in range(n): p = e.interpolate(i/n, normalized=True); sol(p.x, p.y, 22)
    solmasa(CAS.buffer(260).difference(INT.buffer(24)).intersection(SB.buffer(20)), 60); slab(INT.buffer(6).difference(unary_union([circle(*POZO, 166, 60), *REJ])), -16, -8, '#2a343a', metal(), b=0)
    # ojos de buey gigantes a proa, espolón, hélice y aletas a popa
    for s in (-1, 1):
        x, y = 2770, 1600+s*1130; q = shapely.affinity.rotate(shapely.affinity.scale(circle(x, y, 120, 50), 1.3, .55), s*38); slab(q.buffer(18), 30, 84, LA[1], gold(), b=8); slab(q, 60, 88, '#ffdc8a', glow(1.7), b=10); lamp(x, y, 150, '#ffd080', 22, 30); luz(x, y, 300, '255,214,130', .2); f = lambda u, v: (x+math.cos(rd(s*38))*u-math.sin(rd(s*38))*v, y+math.sin(rd(s*38))*u+math.cos(rd(s*38))*v); slab(mover(shapely.affinity.scale(circle(0, 0, 40, 40), 1.2, .8), x, y, rd(s*38)), 80, 96, '#fff6d0', glow(2.6), b=6); [B(gold(), True).add(tube(cur([(*f(-150*c, -62*(1-c)), 88), (*f(0, 0), 112), (*f(150*c, 62*(1-c)), 88)]), 6, 9), LA[1]) for c in (1, 0)]; [B(gold(), True).add(tube(cur([(*f(u, -56), 88), (*f(u*1.1, 0), 106), (*f(u, 56), 88)]), 5, 9), LA[1]) for u in (-86, 86)]
    B(metal(), True).add(tube([(3060, 1600, -10), (3200, 1600, -16), (3420, 1600, -30)], 62, 18, 6), CU[3]); [B(gold(), True).add(tr(tr(torus(60-i*11, 6, 36, 8), tilt=('Y', math.pi/2)), 3090+i*40, 1600, -12), LA[1]) for i in range(4)]
    def hel():
        for i in range(4): a = i*TAU/4+.4; V = []; B(gold(), True).add(tr(tr(shape_pala(), tilt=('Y', .5)), 0, 0, 0, rot=a), LA[0])
    [slab(irreg(Polygon([(230, 1600+s*220), (30, 1600+s*560), (110, 1600+s*640), (420, 1600+s*480)]), -4, 6, 3, 60), -60, -14, mix(CU[1], '#123a48', .2), metal(), b=8) for s in (-1, 1)]; B(metal(), True).add(tr(tr(cyl(44, 120, 30, 8), tilt=('Y', -math.pi/2)), 130, 1600, -20), LA[1])
    for i in range(5): a = i*TAU/5; q = Polygon([(-20, 0), (-34, 60), (-6, 128), (26, 112), (30, 50), (14, 0)]); V, F = prism(q, 0, 9, 3); V = V.copy(); V[:, 2] += V[:, 0]*.5; u = V.copy(); c, s_ = math.cos(a), math.sin(a); W = np.c_[u[:, 0]*.6, u[:, 1]*c-u[:, 2]*s_, u[:, 1]*s_+u[:, 2]*c]; B(gold(), True).add(tr((W, F), 26, 1600, -20), LA[0])
def mamparos():
    seed(3); DATA['puertas'] = []
    for o, c, a0, a1, vs in MUR:
        R0 = INT.buffer(8); xs = [a0]+[q for v in vs for q in (v-VANO, v+VANO)]+[a1]
        for u0, u1 in zip(xs[::2], xs[1::2]):
            q = (shapely.box(c-23, u0, c+23, u1) if o == 'v' else shapely.box(u0, c-23, u1, c+23)).intersection(R0)
            for p in polys(q):
                if p.area < 400: continue
                slab(p, -8, 74, CU[1], metal(), b=6); slab(p.buffer(-9), 72, 78, LA[1], metal(), b=1.6); x0, y0, x1, y1 = p.bounds; wall(x0, y0, x1-x0, y1-y0); L = [(c, y0+14), (c, y1-14)] if o == 'v' else [(x0+14, c), (x1-14, c)]
                if LineString(L).length > 40: [remaches([(a+(d if o == 'v' else 0), b+(0 if o == 'v' else d)) for a, b in L], 76, 30, 3.4, '#7a4a28') for d in (-13, 13)]; tubo([(*L[0], 88), (*L[1], 88)], 8, VE if (int(c)//10) % 2 else CU[2]); m = LineString(L).interpolate(.5, normalized=True); valvula(m.x, m.y, 102, 17)
        for v in vs:   # escotillas: marco redondo de latón y felpudo
            x, y = (c, v) if o == 'v' else (v, c); DATA['puertas'].append([x, y])
            for s in (-1, 1): px, py = (c, v+s*(VANO+4)) if o == 'v' else (v+s*(VANO+4), c); B(gold(), True).add(tr(lathe([(31, 0), (31, 78), (25, 88), (.4, 90)], 30), px, py), LA[0]); B(glow(3.4), True).add(tr(ball(7.4, 14), px, py, 92), '#ffd58a'); sol(px, py, 27); luz(px, py, 110, '255,205,130', .14)
            r = shapely.box(x-30, y-VANO+34, x+30, y+VANO-34) if o == 'v' else shapely.box(x-VANO+34, y-30, x+VANO-34, y+30); slab(r.buffer(3), -4, 2, LA[1], gold(), b=1); [slab(p, -2, 3.4, pick(['#5a6a70', '#4c5b62'], .06), metal(), b=.8) for k in range(10) for p in polys(r.intersection(shapely.box(x-30+k*6, y-200, x-26+k*6, y+200) if o == 'v' else shapely.box(x-200, y-30+k*6, x+200, y-26+k*6)))]
def calamar():   # tentáculos que abrazan el casco
    seed(4); m = mat('calamar', .34, noise=.12, nscale=5, coat=.7, bump=.2, bscale=40)
    for i, P in enumerate(([(700, 80, -200), (820, 240, 60), (900, 420, 112), (820, 560, 110), (690, 560, 106), (660, 470, 104)], [(1180, -60, -200), (1240, 130, 60), (1360, 260, 112), (1500, 250, 110), (1530, 160, 100)], [(360, 420, -240), (470, 700, 30), (640, 800, 112), (740, 720, 110)], [(2140, -60, -220), (2090, 130, 60), (2160, 300, 112), (2290, 310, 108), (2300, 210, 104)], [(900, 3260, -240), (860, 3020, 20), (960, 2800, 112), (1100, 2790, 110), (1120, 2880, 104)], [(2360, 3240, -220), (2350, 3020, 40), (2220, 2880, 112), (2090, 2920, 108)])):
        Q = cur(P); n = len(Q); B(m, True).add(tube(Q, 54, 18, 9), ['#a83a4a', '#b8485a'][i % 2]); Q = np.array(Q)
        for j in range(2, n-1):
            d = Q[min(n-1, j+1)]-Q[j-1]; d /= np.linalg.norm(d)+1e-6; nrm = np.array([-d[1], d[0], 0]); r = 54+(9-54)*j/(n-1)
            for t in (.0, .5): p = Q[j]*(1-t)+Q[min(n-1, j+1)]*t+nrm*r*.8+np.array([0, 0, r*.52]); B(gloss(), True).add(tr(torus(r*.2, r*.075, 14, 6), *p), '#f4c8b8')
        k = [q for q in Q if INT.buffer(-8).contains(Point(q[0], q[1]))]; [sol(q[0], q[1], 30) for q in k[::2]]
# ---------------------------------------------------------------- salas
def maquinas():
    seed(5); q = SAL['popa'].buffer(-2); RJ = shapely.box(330, 1420, 620, 1780); chapas(q, 92, HI); q = SAL['maq']; G = [shapely.box(700, 1180, 1180, 1420), shapely.box(700, 1780, 1180, 2020)]; chapas(q.difference(unary_union(G)), 100, HI)
    for g in G: slab(g, -40, -30, '#ff8a3a', lava('horno2', 2.6, 1.7, '#1a0806', '#e85a10', '#ffb040', '#7a1808'), b=0); rejilla(g, 0, '#38444a', 16); luz(g.centroid.x, g.centroid.y, 260, '255,150,70', .18); lamp(g.centroid.x, g.centroid.y, 60, '#ff8a3a', 14, 30)
    [caldera(x, y, a, L, r) for x, y, a, L, r in ((960, 560, 0, 170, 62), (950, 2700, 0, 170, 62), (520, 960, 1.05, 110, 46), (520, 2250, -1.05, 110, 46))]
    for i, (x, y, r, n, c, h) in enumerate(((760, 780, 74, 18, LA[1], 24), (862, 850, 44, 11, CU[1], 30), (1130, 2420, 84, 20, LA[1], 24), (1030, 2490, 46, 12, HI[2], 30), (720, 2420, 60, 15, CU[0], 24))): gear(x, y, r, n, c, h, 0, metal()); B(gold(), True).add(tr(lathe([(r*.34, 0), (r*.34, h+12), (r*.2, h+18), (.4, h+18)], 26), x, y), OR); [slab(circle(x+math.cos(a)*r*.56, y+math.sin(a)*r*.56, r*.13, 16), h, h+2, '#1c2428', metal(), b=.2) for a in np.linspace(0, TAU, 7)[:-1]]; sol(x, y, r)
    # hornos con su carbón, banco de trabajo, tubos por el suelo y bombas
    for x, y, a in ((1175, 1500, math.pi), (1175, 1700, math.pi)):
        def hor(): slab(rrect(-34, -58, 34, 58, 10), 0, 78, '#3c3438', stone(), b=8); slab(rrect(22, -34, 42, 34, 8), 0, 56, CU[1], metal(), b=4); slab(rrect(30, -24, 45, 24, 8), 6, 60, '#ff8a2a', glow(3), b=3); B(metal(), True).add(tr(lathe([(17, 0), (17, 40), (21, 44), (.4, 44)], 24), -6, 0, 76), CU[2]); [remaches([(-28, v), (28, v)], 78, 14, 3) for v in (-48, 48)]
        grupo(hor, x, y, 0, a); solcaja(x, y, 74, 118); lamp(x-70, y, 50, '#ff8a3a', 12, 16); luz(x-40, y, 200, '255,150,70', .26)
    for _ in range(90): x, y = 1090+RNG.gauss(0, 24), 1600+RNG.gauss(0, 30); B(stone()).add(tr(rock(RNG.uniform(7, 14), .8), x, y, RNG.uniform(0, 10), rot=RNG.uniform(0, 6)), pick(['#1c1a20', '#2a282e'], .2))
    sol(1090, 1600, 40)
    for P, c in (([(690, 1150, 9), (690, 1460, 9), (780, 1500, 9), (780, 1700, 9), (690, 1740, 9), (690, 2060, 9)], CU[2]), ([(714, 1150, 9), (714, 1448, 9), (804, 1488, 9), (804, 1712, 9), (714, 1752, 9), (714, 2060, 9)], VE), ([(520, 1100, 9), (420, 1180, 9), (420, 1240, 9)], CU[2]), ([(520, 2110, 9), (420, 2020, 9), (420, 1960, 9)], VE)): tubo(P, 8, c)
    def banco(): slab(rrect(-90, -30, 90, 30, 4), 26, 34, '#7a4c2a', wood(), b=2); [B(wood()).add(tr(cbox(12, 12, 28, 2), s*78, t*20), '#5a3420') for s in (-1, 1) for t in (-1, 1)]; gear(-54, 0, 18, 10, LA[1], 6, 34, metal()); gear(-24, 12, 11, 8, CU[1], 5, 34, metal()); B(metal(), True).add(tube([(4, -14, 37), (54, 10, 37)], 3, 8), '#aab4c0'); [B(gold(), True).add(tr(cyl(6, 9, 6, 1), 24+i*15, -14, 34), LA[2]) for i in range(3)]; slab(mover(sbox(-15, -11, 15, 11), 66, 10, .2), 34, 35.4, '#3a6a9a', cloth(), b=.2)
    grupo(banco, 900, 2300, 0, .05); solcaja(900, 2300, 180, 60, .05)
    for x, y in ((820, 660), (1090, 690), (730, 2560), (820, 2580)): B(metal(), True).add(tr(lathe([(34, 0), (34, 10), (26, 16), (26, 56), (30, 60), (22, 70), (.4, 74)], 34), x, y), pick(CU)); valvula(x, y, 84, 17, RNG.choice(['#c8342a', '#2f8a7a'])); reloj_(x+26, y+22, 20, 10, .3); sol(x, y, 34)
    # eje de la hélice con sus cojinetes y tres cilindros de pistón
    [tubo([(130, 1600+0, 40), (300, 1600, 40)], 34, LA[1], False)]; solcaja(215, 1600, 190, 80); [B(metal()).add(tr(cbox(34, 104, 74, 8), x, 1600), HI[2]) for x in (170, 270)]
    for y in (1290, 1910): 
        def pis(): B(metal(), True).add(tr(tr(cyl(38, 120, 30, 6), tilt=('Y', math.pi/2)), -100, 0, 44), CU[0]); [B(gold(), True).add(tr(tr(torus(38, 5, 30, 8), tilt=('Y', math.pi/2)), u, 0, 44), LA[1]) for u in (-94, -40, 14)]; B(metal(), True).add(tube([(20, 0, 44), (130, 0, 44)], 12, 14), '#c8d0d8'); B(metal(), True).add(tr(cyl(26, 30, 24, 4), 136, 0, 28), LA[1])
        grupo(pis, 420, y, 0, 0); solcaja(430, y, 270, 84); DATA.setdefault('piston', []).append([555, y])
    [farol(*p) for p in ((690, 1080), (1190, 1080), (690, 2110), (1190, 2110))]; consola(1130, 800, 150, math.pi/2, 3); [barril_(*p) for p in ((1190, 2290), (1160, 2262), (1180, 940))]; tubo([(700, 700, 90), (700, 1060, 90), (900, 1150, 90)], 9, VE); tubo([(1190, 2080, 86), (1010, 2300, 86), (1010, 2620, 80)], 9, VE) if False else None
def salon():
    seed(6); q = SAL['salon']; tablones(q, 22, ['#8a5a34', '#7a4c2a', '#9a6a40', '#6e4426']); R_ = rrect(1470, 640, 1960, 1090, 90); rug(R_, 1, '#8a2438', OR, 8, 8); [slab(g, 1, 4.4, c, cloth(), b=.4) for g, c in ((shapely.affinity.scale(circle(1715, 865, 140, 60), 1.25, 1).difference(shapely.affinity.scale(circle(1715, 865, 128, 60), 1.25, 1)), OR), )]; [slab(star(1715, 865, R1, R2, 8).buffer(1), 2+k, 5+k*1.4, c, cloth(), b=.2) for k, (R1, R2, c) in enumerate(((104, 52, '#d8a848'), (74, 40, '#2a4a6a'), (40, 20, '#f0d890')))]
    # órgano de tubos al fondo
    ox, oy = 1690, 330
    for i in range(27): u = (i-13); h = 210-abs(u)*9.4+(14 if i % 2 else 0); r = 15-abs(u)*.28; [(B(gold(), True).add(tr(lathe([(r, 0), (r, h), (r*.8, h), (r*.72, h-14), (.4, h-14)], 20), ox+u*27, oy-34+abs(u)*2.4+k*27), LA[(i+k) % 3])) for k in ((0, 1) if abs(u) < 10 else (0,))]
    def tec(): slab(rrect(-130, -30, 130, 34, 10), 0, 44, '#5a2f1c', wood(), b=4); [slab(rrect(-104+k*6, 6+k*0-k*14, 104-k*6, 20-k*14, 2), 42+k*8, 48+k*8, '#fbf6ea', gloss(), b=.6) for k in range(3)]; [B(gloss()).add(tr(cbox(3.6, 8, 3, .6), -98+i*8.4, 9, 47), '#1a1418') for i in range(24) if i % 7 not in (2, 6)]; [B(gold(), True).add(tr(cyl(3.4, 5, 10, 1), s*(112+j*0), -8+j*9, 43), OR) for s in (-1, 1) for j in range(4)]
    grupo(tec, ox, oy+66, 0, 0); slab(rrect(ox-60, oy+118, ox+60, oy+150, 10), 2, 26, '#8a2438', cloth(), b=6); solcaja(ox, oy+4, 720, 100); solcaja(ox, oy+66, 260, 66); solcaja(ox, oy+134, 118, 30); DATA['organo'] = [ox, oy]; [farol(ox+s*330, oy+130, '#ffcf8a') for s in (-1, 1)]
    estante(1310, 900, 300, math.pi/2, 1); estante(1690, 1195, 260, 0, 2); estante(2075, 540, 190, math.pi/2, 3); estante(1310, 620, 190, math.pi/2, 4)
    [sillon(x, y, a, c) for x, y, a, c in ((1520, 760, .5, '#2a5a6a'), (1520, 960, -.4, '#8a2438'), (1905, 760, math.pi-.5, '#8a2438'), (1700, 1060, -math.pi/2, '#2a5a6a'))]
    B(wood(), True).add(tr(lathe([(24, 0), (10, 8), (10, 26), (44, 30), (44, 35), (.4, 35)], 40), 1810, 950), '#6a3a22'); slab(circle(1810, 950, 14, 20), 35, 37, '#2a5a8a', cloth(), b=.4); [slab(mover(sbox(-9, -6, 9, 6), 1810+u, 950+v, a), 35, 39, c, cloth(), b=.6) for u, v, a, c in ((-20, -14, .4, '#a83a32'), (18, 16, -.6, '#f0e6cc'))]; sol(1810, 950, 40)
    # fuente de la almeja
    fx, fy = 1390, 380; slab(circle(fx, fy, 64, 44), 0, 24, '#e8e0d0', stone(), b=4); slab(circle(fx, fy, 52, 40), 14, 20, '#3ac0c8', water('fu', '#2a9aa8', '#d8fff8', '#fff', scale=2), b=.3); [B(gloss(), True).add(tr(tr(lathe([(6, 0), (13, 26), (4, 48), (.4, 52)], 10), tilt=('Y', 1.25)), fx, fy, 26, rot=a), ['#ffd8cc', '#ffb8a8'][i % 2]) for i, a in enumerate(np.linspace(0, TAU, 13)[:-1])]; B(gloss(), True).add(tr(ball(15, 26), fx, fy, 36), '#fdf6ff'); sol(fx, fy, 66)
def pozo():
    seed(7); x, y = POZO; q = circle(x, y, 156, 70); r = SAL['pozo'].difference(q.buffer(16)); chapas(r, 96, ['#5a6e70', '#4e6062', '#66797a']); lago(q, water('luna', '#0a5a7a', '#8affee', '#ffffff', scale=2.2), 'cueva', z=-12, orilla=None, corte=17, prof=26); ringstones(x, y, 157, 184, 32, -8, 16, LA, b=3, m=gold()); [B(gloss()).add(prism(sector(x, y, 186, 200, a, a+.105, 3), -4, 3, .8), ['#f0c83a', '#1c1c20'][i % 2]) for i, a in enumerate(np.linspace(0, TAU, 61)[:-1])]; lamp(x, y, 40, '#5affe8', 26, 60); luz(x, y, 330, '110,255,235', .16)
    # campana de buceo colgada de su grúa
    cx, cy = x-30, y-20; B(gold(), True).add(tr(lathe([(62, 0), (64, 10), (60, 50), (44, 80), (18, 94), (14, 104), (.4, 106)], 44), cx, cy, 10), CU[2]); [(B(gold(), True).add(tr(tr(torus(15, 4, 26, 8), tilt=('Y', 1.0)), cx+math.cos(a)*52, cy+math.sin(a)*52, 62, rot=a), OR), el(cx+math.cos(a)*51, cy+math.sin(a)*51, 61, 12, 12, 11, '#ffe6a0', glow(1.3))) for a in (.5, 1.75, 3.0, 4.25, 5.5)]; sol(cx, cy, 60); B(metal(), True).add(tube([(cx, cy, 112), (x+20, y-250, 150)], 10, 12), HI[2]); B(metal()).add(tr(cbox(70, 60, 150, 8), x+20, y-262), LA[1]); gear(x+20, y-262, 28, 12, CU[1], 10, 150, metal()); sol(x+20, y-262, 40)
    [escafandra(1310+i*0, 1370+i*78, 0) for i in range(3)]; [farol(*p, '#8affee', 8) for p in ((1290, 1900), (2080, 1300), (2080, 1900))]; [caja(*p) for p in ((1560, 1310), (1600, 1320), (1575, 1350, 26, .3))]; barril_(1650, 1905); barril_(1684, 1890); consola(1600, 1905-0, 0.1, 0, 1) if False else None; tubo([(1700, 1290, 70), (1700, 1330, 16)], 8, VE)
    slab(circle(1560, 1610, 96, 60).difference(circle(1560, 1610, 88, 60)), 0, 3, OR, gold(), b=.6); slab(circle(1560, 1610, 86, 60), -2, 1.6, '#17404a', gloss(), b=.3); slab(star(1560, 1610, 80, 18, 4), 0, 3, OR, gold(), b=.5); slab(star(1560, 1610, 50, 14, 4, -math.pi/4), 0, 2.6, '#e8e0cc', gloss(), b=.4)   # rosa de los vientos
def invernadero():
    seed(8); q = SAL['inv']; losas(q, 46, -5, 5, (('#d8e8dc', '#c8dcd0'), ('#4a8a7a', '#3f7c6e')), 0)
    [tanque(x, y, r, c, i) for i, (x, y, r, c) in enumerate(((1640, 2260, 92, '#1a9aa8'), (1930, 2190, 74, '#2a7ac0'), (1700, 2600, 78, '#1aa888')))]
    def arriate(x, y, w, d, cols, fl, a=0):
        def en(): slab(rrect(-w/2, -d/2, w/2, d/2, 8), 0, 22, LA[1], gold(), b=2); slab(rrect(-w/2+6, -d/2+6, w/2-6, d/2-6, 5), 18, 23, '#3a2a20', soil(), b=.5)
        grupo(en, x, y, 0, a); n = int(w*d/70); X, Y = x+NR.uniform(-w/2+9, w/2-9, n), y+NR.uniform(-d/2+9, d/2-9, n); solcaja(x, y, w, d, a); c = np.array([lin(k) for k in cols])[NR.integers(0, len(cols), n)]; hierba(X, Y, c, (22, 44), 5, 0*X+22, 1.7); [flower(X[i], Y[i], 46, 6, RNG.choice(fl)) for i in range(0, n, 9)]
    arriate(1390, 2460, 170, 62, ['#1f7a4a', '#4fc06a', '#2f9a5a'], ['#ff8ab8', '#ffe08a']); arriate(1390, 2620, 170, 62, ['#7a2f6a', '#d860a8', '#5a2050'], ['#8affee', '#fff']); arriate(1840, 2800, 190, 66, ['#1f6a7a', '#4fc0c8', '#2a8a9a'], ['#ffd05a', '#ff8a6a']); arriate(2072, 2180, 56, 150, ['#7a8a1f', '#c0d84a', '#5a6a1a'], ['#ff6a8a', '#fff'])
    for i, (x, y) in enumerate(((1540, 2430), (1840, 2440), (1500, 2760), (2060, 2700))): copa(x, y, RNG.uniform(76, 96), 'k', i % 2, tronco=False); B(gold(), True).add(tr(lathe([(22, 0), (28, 26), (24, 28), (22, 20)], 26, False), x, y), LA[1]); slab(circle(x, y, 23, 22), 14, 22, '#3a2a20', soil(), b=.4); sol(x, y, 27)
    [farol(*p, '#b8ffd8', 8) for p in ((1290, 2080), (2080, 2040), (1290, 2760))]
def camarote():
    seed(9); q = SAL['cap']; tablones(q, 20, ['#5a3420', '#4c2a18', '#6a4028'], ver=True); rug(rrect(2260, 820, 2560, 1200, 30).difference(circle(2300, 1090, 1)), 1, '#1f3f5a', OR, 7, 7)
    def cama(): slab(rrect(-110, -62, 110, 62, 8), 0, 30, '#5a2f1c', wood(), b=4); slab(rrect(-102, -54, 104, 54, 8), 26, 42, '#f0e8d8', cloth(), b=5); slab(rrect(-40, -56, 106, 56, 8), 38, 47, '#7a2438', cloth(), b=5); slab(rrect(-94, -44, -54, 44, 10), 40, 52, '#ffffff', cloth(), b=6); slab(rrect(-118, -62, -104, 62, 4), 0, 74, '#6a3a22', wood(), b=4); [slab(mover(star(0, 0, 14, 6, 6), 34+u, v, 0), 46, 48.6, OR, gold(), b=.4) for u, v in ((0, 0), (40, 30), (40, -30), (-40, 30), (-40, -30))]
    grupo(cama, 2300, 560, 0, math.pi/2); solcaja(2300, 560, 226, 124, math.pi/2)
    # globo terráqueo
    gx, gy = 2590, 780; V, F = ball(1, 60); n = fnoise(V[:, 0]*100+300, V[:, 1]*100+V[:, 2]*70, .012, 5, 3); k = (n > .06)[:, None]; B(gloss(), True).add(tr((V*44, F), gx, gy, 62), np.where(k, lin('#c8a860'), lin('#2a6a9a'))); B(gold(), True).add(tr(tr(torus(51, 4, 60, 9), tilt=('X', .5)), gx, gy, 62), OR); B(gold(), True).add(tr(torus(54, 4.4, 60, 9), gx, gy, 52), LA[1]); [B(wood(), True).add(tube([(gx+math.cos(a)*50, gy+math.sin(a)*50, 0), (gx+math.cos(a)*54, gy+math.sin(a)*54, 54)], 5, 9), '#6a3a22') for a in (.7, 2.3, 3.8, 5.4)]; sol(gx, gy, 54)
    # mesa de cartas náuticas
    def mesa(): slab(rrect(-104, -52, 104, 52, 6), 26, 36, '#7a4a2a', wood(), b=3); [B(wood()).add(tr(cbox(12, 12, 28, 2), s*90, t*40), '#5a3420') for s in (-1, 1) for t in (-1, 1)]; slab(mover(sbox(-72, -38, 66, 36), 0, 0, .05), 36, 38, '#e8d8a8', cloth(), b=.4); [slab(p, 37, 38.6, '#8a9a6a', cloth(), b=.1) for k in range(4) for p in polys(irreg(circle(-44+k*30, -8+14*(k % 2), 14, 16), -6, 7, k+3, 12))]; slab(LineString([(-60, 24), (-30, 6), (6, 20), (48, -18)]).buffer(1), 38, 39.4, '#c8342a', cloth(), b=.1); B(gold(), True).add(tr(torus(13, 2.2, 26, 7), 76, 26, 39), OR); slab(circle(76, 26, 12, 22), 36, 39.4, '#fbf2dc', gloss(), b=.3); slab(star(76, 26, 10, 2.4, 2, .4), 39, 41, '#c8342a', gloss(), b=.2); B(gold(), True).add(tube([(20, -30, 40), (60, -10, 40)], 3.4, 10, 5), OR)
    grupo(mesa, 2460, 1010, 0, 0.06); solcaja(2460, 1010, 208, 104, .06); sillon(2460, 900, math.pi/2, '#2f5a4a'); estante(2640, 1110, 200, math.pi/2, 9); estante(2400, 370, 130, .0, 8) if INT.buffer(-60).contains(Point(2400, 370)) else None; [farol(*p) for p in ((2180, 1250), (2630, 1255), (2190, 880))]; caja(2200, 420+0, 34, .2) if INT.buffer(-40).contains(Point(2200, 420)) else None
def armeria():
    seed(10); q = unary_union([SAL['arm'], SAL['pas']]); chapas(q.intersection(shapely.box(0, 1900, 3200, 3200)), 88, ['#5c5450', '#4e4744', '#6a615c']); r = SAL['pas']; tablones(r, 24, ['#7a4c2a', '#6e4426', '#8a5a34']); rug(rrect(2170, 1530, 2640, 1670, 8).difference(circle(2390, 1600, 1)), 1, '#8a2438', OR, 6, 6); [farol(x, y) for x in (2180, 2630) for y in (1350, 1850)]; [estatua(2300+i*180, 1375, 1.5, math.pi/2, '#c89a4a', gold(), cosa=k, ped=['#5a3420', '#6a4028']) for i, k in enumerate(('tridente', 'escudo'))]; [tanque(2310+i*170, 1826, 42, c, 5+i) for i, c in enumerate(('#2a7ac0', '#1a9aa8'))]
    for i in range(3):   # torpedos en su cuna
        x, y = 2470, 2080+i*76
        def tor(): V, F = lathe([(.4, -96), (9, -92), (22, -66), (24, 40), (18, 76), (7, 96), (.4, 98)], 28); B(metal(), True).add(tr(tr((V, F), tilt=('Y', math.pi/2)), 0, 0, 30), [VE, CU[0], '#c8b08a'][i]); [B(gold(), True).add(tr(tr(torus(24, 2.6, 28, 7), tilt=('Y', math.pi/2)), u, 0, 30), OR) for u in (-50, 0, 36)]; el(90, 0, 30, 12, 9, 9, '#c8342a', gloss()); [slab(Polygon([(-70, s*16), (-98, s*36), (-98, s*18), (-84, s*8)]), 27, 33, OR, gold(), b=1) for s in (-1, 1)]; [B(wood()).add(tr(cbox(16, 60, 14, 2), u, 0), '#5a3420') for u in (-50, 50)]
        grupo(tor, x, y, 0, 0); solcaja(x, y, 196, 50)
    for k, (x, y, a) in enumerate(((2170, 2660, math.pi/2), (2640, 2290, math.pi/2))):   # armeros con arpones
        def arp(): B(wood()).add(tr(cbox(190, 26, 20, 3)), '#5a3420'); [(B(metal(), True).add(tube([(-80+i*26, 16, 18), (-80+i*26, -30, 58)], 2.4, 8), '#c8d0d8'), B(metal()).add(tr(tr(lathe([(7, 0), (.4, 20)], 4), tilt=('X', .9)), -80+i*26, -28, 56), '#e8eef4'), slab(circle(-80+i*26, 12, 5, 12), 20, 24, '#c8342a', gloss(), b=1)) for i in range(7)]
        grupo(arp, x, y, 0, a); solcaja(x, y, 190, 30, a)
    fx, fy = 2370, 2690   # cofres y oro hundido
    [B(gold(), True).add(tr(tr(cyl(RNG.uniform(4, 6), 1.8, 14, .4), tilt=('X', RNG.uniform(-.7, .7))), fx+RNG.gauss(0, 40), fy+RNG.gauss(0, 24), RNG.uniform(1, 8)), pick([OR, '#f4cc6a'])) for _ in range(220)]; [B(gloss(), True).add(tr(rock(RNG.uniform(4, 7), .9, .1), fx+RNG.gauss(0, 34), fy+RNG.gauss(0, 20), 6), RNG.choice(['#e0304a', '#3ad08a', '#4a8aff', '#fdf6ff'])) for _ in range(20)]
    for u, r in ((-60, .3), (50, -.4)): grupo(lambda: (B(wood()).add(tr(cbox(50, 34, 22, 2)), '#6a4226'), B(gold()).add(tr(cbox(54, 7, 23, 1)), OR), B(wood(), True).add(tr(tr(cbox(50, 32, 8, 5), tilt=('X', 1.1)), 0, -24, 28), '#7a4f30'), [B(gold(), True).add(tr(ball(4, 8), RNG.uniform(-20, 20), RNG.uniform(-13, 13), 23), OR) for _ in range(28)]), fx+u, fy-34, 0, r); sol(fx+u, fy-34, 27)
    [barril_(*p) for p in ((2190, 1950), (2226, 1956), (2640, 1960))]; farol(2190, 2300); farol(2450, 2430)
def puente():
    seed(11); q = SAL['pue']; chapas(q, 92, ['#8a6a4a', '#7a5c3e', '#967654']); rug(irreg(shapely.affinity.scale(circle(2830, 1600, 130, 50), .82, 1.5), 0, 0, 1, 500), 1, '#1f3f5a', OR, 7, 7)
    # gran ventanal de proa: costillas de latón y mar detrás
    for i in range(9): a = -.62+i*1.24/8; x, y = 1600+math.cos(a)*1400, 1600+math.sin(a)*(1290 if abs(a) > .3 else 1250); 
    V_ = INT.difference(shapely.box(0, 0, 2990, 3200)).buffer(-4); slab(V_, 2, 10, '#1a6a88', water('vent', '#0c4a68', '#6ae0e8', '#ffffff', scale=2), b=1); slab(V_.buffer(3).difference(V_.buffer(-9)), 0, 40, LA[1], gold(), b=3); x0, y0, x1, y1 = V_.bounds; [B(gold(), True).add(tube([(x0, y, 40), (x1+10, y, 40)], 6, 9), OR) for y in np.linspace(y0+90, y1-90, 6)]; solmasa(V_, 26); luz(2980, 1600, 340, '110,230,240', .16)
    # timón y consolas en arco
    x, y = 2880, 1600; B(wood(), True).add(tr(lathe([(26, 0), (18, 10), (14, 44), (.4, 46)], 24), x, y), '#5a3420'); B(wood(), True).add(tr(torus(40, 5, 50, 9), x, y, 52), '#7a4a2a'); B(gold(), True).add(tr(torus(40, 1.8, 50, 7), x, y, 57), OR); [(B(wood(), True).add(tube([(x, y, 52), (x+math.cos(a)*62, y+math.sin(a)*62, 52)], 3.6, 9), '#7a4a2a'), el(x+math.cos(a)*62, y+math.sin(a)*62, 52, 6, 6, 5, OR, gold())) for a in np.linspace(0, TAU, 9)[:-1]]; el(x, y, 55, 12, 12, 8, OR, gold()); sol(x, y, 38); DATA['timon'] = [x, y]
    [consola(x_, y_, L, a, i) for i, (x_, y_, L, a) in enumerate(((2940, 1380, 180, 1.62), (2940, 1820, 180, 1.52), (2890, 1190, 150, 1.8), (2890, 2020, 150, 1.34), (2715, 1390, 130, math.pi/2), (2715, 1810, 130, math.pi/2)))]
    px, py = 2790, 1290; B(metal(), True).add(tr(lathe([(26, 0), (20, 12), (17, 130), (22, 134), (22, 150), (.4, 152)], 30), px, py), LA[0]); [B(gold(), True).add(tube([(px, py, 70), (px+s*44, py, 64)], 5, 10), CU[1]) for s in (-1, 1)]; el(px-24, py, 96, 13, 8, 8, '#2a2024', gloss()); sol(px, py, 26); sillon(2780, 1600, 0, '#6a2432'); [farol(*p) for p in ((2740, 880), (2740, 2330), (2730, 1090), (2730, 2130))]
    # mapa esférico de los mares con hilos de luz
    mx, my = 2800, 2130-0
def cosas():
    [alt(x, y) for x, y in ALTS]
if __name__ == '__main__': correr('nautilus', [casco, mamparos, maquinas, salon, pozo, invernadero, camarote, armeria, puente, cosas, calamar], alpha=True)
