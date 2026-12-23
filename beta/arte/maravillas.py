"""País de las Maravillas (3200×3200): un prado de ajedrez ondulado, sin caminos. Laberinto de rosales, mesa de té que serpentea, castillo de cartas y corazones,
bosque de setas gigantes, charco con forma de lágrima, madriguera en espiral, casa del conejo y campo de croquet. Diseño propio."""
from mundos import *
RO = '#d8264a'; RO2 = '#a81838'; BL = '#fbf3ee'; NG = '#2a1c33'; OR = '#eeb848'; PAST = ['#ff9ac8', '#8fd8ff', '#ffe08a', '#b8f0c0', '#c9a8ff', '#ffb88a']; ROC = ['#b8a4c8', '#a08ab4', '#ccbad8']
COR = simbolo('corazon'); PIC = unary_union([Polygon([(x, -y*.82+1) for x, y in COR.exterior.coords]), Polygon([(-2, 8), (2, 8), (8, 24), (-8, 24)])]); ROM = Polygon([(0, -24), (17, 0), (0, 24), (-17, 0)]); TRE = unary_union([circle(0, -11, 10, 24), circle(-10.5, 4, 10, 24), circle(10.5, 4, 10, 24), Polygon([(-2, 2), (2, 2), (8, 24), (-8, 24)])]); PALOS = [(COR, RO), (PIC, NG), (ROM, RO), (TRE, NG)]
LAB = (180, 200, 8, 122); MAD = (2790, 1700); CAS = (2480, 610); CHA = (640, 2560); SET = (2560, 2560); CRO = (1590, 2660); CON = (420, 1640); RELO = (760, 1840)
MESA = [suave(LineString(v)) for v in ([(1130, 1420), (1230, 1330), (1370, 1300), (1480, 1330)], [(1600, 1390), (1730, 1420), (1860, 1370), (1950, 1270)], [(2040, 1170), (2160, 1130), (2300, 1180)])]
ALTS = [(1600, 1660), (668, 688), (2480, 720), (1370, 640), (1720, 260), (700, 1500), (1210, 1880), (2060, 1830), (2560, 1360), (2930, 1290), (2990, 2060), (2340, 2220), (2790, 2990), (2110, 2960), (1590, 2560), (1120, 2820), (300, 2180), (1020, 2280)]
SB = shapely.box(0, 0, 3200, 3200); BOR = SB.buffer(300).difference(irreg(rrect(96, 96, 3104, 3104, 420), -46, 40, 4, 190)); IN_ = SB.buffer(400).difference(BOR); shapely.prepare(IN_); shapely.prepare(BOR)
LAGR = Polygon([(math.sin(t)*math.sin(t/2)**1.7*206, -math.cos(t)*300) for t in np.linspace(0, TAU, 90)[:-1]]); LAGR = shapely.affinity.translate(shapely.affinity.rotate(LAGR, 32, origin=(0, 0)), *CHA)
MESA_ = unary_union([m.buffer(150) for m in MESA]); LX = LAB[2]*LAB[3]; LABR = sbox(LAB[0]-40, LAB[1]-40, LAB[0]+LX+40, LAB[1]+LX+40)
PLANO = unary_union([MESA_, LABR, sbox(2090, 190, 2870, 1000), LAGR.buffer(40), circle(*MAD, 250), sbox(1230, 2440, 1960, 2900), sbox(CON[0]-190, CON[1]-170, CON[0]+190, CON[1]+170), circle(*RELO, 160), circle(C, C, 160), *[circle(x, y, 90) for x, y in ALTS]]); shapely.prepare(PLANO)
def hf(X, Y): P_ = shapely.points(X, Y); k = sm(shapely.distance(PLANO, P_)/110); return (fnoise(X, Y, .0035, 5, 3)*16+fnoise(X, Y, .02, 6, 2)*2)*k+sm(shapely.distance(IN_, P_)/110)*36
mundo(3200, hf); M.hondo = 460; M.sol = dict(sun=3.9, elev=46, az=-128, warm=(1, .87, .84), sky=(.62, .54, .96), skyk=1.05)
def casilla(X, Y):   # tablero girado y torcido, como visto en un espejo
    n1, n2 = fnoise(X, Y, .0014, 31, 2)*190, fnoise(X, Y, .0014, 37, 2)*190; u, v = (X*.83+Y*.56+n1)/172, (-X*.56+Y*.83+n2)/172; return (np.floor(u)+np.floor(v)) % 2 > .5, np.minimum(np.minimum(np.mod(u, 1), 1-np.mod(u, 1)), np.minimum(np.mod(v, 1), 1-np.mod(v, 1)))*172
def alt(x, y, dz=2):   # santuario en forma de corazón: marco de oro, esmalte rojo y tablero en el centro
    z = gz(x, y)+dz; H = lambda s, dy=3: shapely.affinity.translate(shapely.affinity.scale(COR, s, s, origin=(0, 0)), x, y+dy); slab(H(4.1), z-14, z-3, '#5a1a34', stone(), b=2); a = H(3.95).difference(H(3.25)); [slab(p, z-6, z+5+RNG.uniform(-.4, .4), BL if i % 2 else RO, gloss(), b=1.8) for i in range(32) for p in polys(a.intersection(sector(x, y+3, 0, 130, i*TAU/32+.012, (i+1)*TAU/32-.012, 3).buffer(.01)))]
    slab(H(3.25).difference(H(3.05)), z-4, z+7, OR, gold(), b=1.2); slab(H(3.05), z-6, z+1.6, '#3a1030', gloss(), b=1); q = H(3.0)
    for i in range(-7, 7):
        for j in range(-7, 7): r = q.intersection(sbox(x+i*13+.4, y+j*13+.4, x+i*13+12.6, y+j*13+12.6)); [slab(p, z, z+3, '#e06a92', gloss(), b=.7) for p in polys(r) if p.area > 14 and (i+j) % 2]
    slab(H(1.62, 2), z+1, z+6, OR, gold(), b=1); slab(H(1.42, 2), z+3, z+9, '#ff8ac4', glow(1.5), b=2.4); DATA['altar'].append([round(x), round(y)]); luz(x, y, 130, '255,135,198', .12); lamp(x, y, z+46, '#ff9ad0', 5, 14)
# ---------------------------------------------------------------- piezas
def rosa(x, y, z, s, c=RO): [B(leaf(), True).add(tr(tr(lathe([(r*.5, 0), (r, 2.4), (r*.94, 3.4), (r*.4, 1.6)], 9), tilt=('Y', .12*i)), x, y, z+i*s*.24, rot=i*1.3), lin(c)*(.72+.17*i)) for i, r in enumerate((s, s*.74, s*.48, s*.24))]
def seto(L, w=34, h=46, rosas=.03, choca=True):
    L = LineString(L); hedge(L, w, h, cols=('#143f33', '#1f6a48', '#3a9a5c', '#8ed882')); solpath(list(L.coords), w/2-1, 22) if choca else None; q = L.buffer(w/2-5)
    for x, y in zip(*pts_in(q, int(q.area*rosas*.1))): rosa(x, y, h-2, RNG.uniform(5, 7.6), RNG.choice([RO, RO, RO2, BL, BL, '#ff8fb8']))
def ficha(x, y, k, c, s=1):   # piezas de ajedrez enormes
    z = gz(x, y); c1, o = (('#f7ece6', '#d8c4c8') if c else ('#c22448', '#7a1430')); m = gloss(); T = lambda P_: B(m, True).add(tr(lathe([(r*s, h*s) for r, h in P_], 36), x, y, z), c1); T([(34, 0), (34, 7), (30, 11), (31, 16), (24, 21), (15, 34), (11, 60)])
    if k == 'peon': T([(11, 58), (17, 64), (13, 68)]); el(x, y, z+80*s, 16*s, 16*s, 16*s, c1, m)
    elif k == 'torre': T([(11, 58), (20, 70), (22, 90), (15, 90), (14, 84)]); [B(m).add(tr(cbox(9*s, 10*s, 11*s, 2), x+math.cos(a)*18*s, y+math.sin(a)*18*s, z+88*s, rot=a), c1) for a in np.linspace(0, TAU, 7)[:-1]]
    elif k == 'alfil': T([(11, 58), (18, 72), (15, 78), (17, 86), (12, 102), (3, 114), (5, 118), (.4, 123)]); B(m).add(tr(tr(cbox(4*s, 40*s, 3*s, .6), tilt=('Y', .7)), x+9*s, y, z+99*s), o)
    else: T([(11, 58), (16, 80), (19, 100), (16, 104), (22, 118), (14, 119)]); [B(gold(), True).add(tr(ball(4*s, 12), x+math.cos(a)*20*s, y+math.sin(a)*20*s, z+121*s), OR) for a in np.linspace(0, TAU, 9)[:-1]]; el(x, y, z+124*s, 9*s, 9*s, 8*s, c1, m); (slab(mover(unary_union([sbox(-3, -10, 3, 10), sbox(-9, -5, 9, 1)]), x, y, 0, s), z+130*s, z+136*s, OR, gold(), b=1) if k == 'rey' else el(x, y, z+134*s, 5*s, 5*s, 5*s, OR, gold()))
    B(gold(), True).add(tr(torus(31*s, 2*s, 40, 8), x, y, z+13*s), OR); sol(x, y, 34*s)
def carta(x, y, a, p, n=1, z=None, s=1):   # naipe tumbado en la hierba
    z = gz(x, y)+7 if z is None else z; g, c = PALOS[p]; r = rrect(-37, -52, 37, 52, 8); slab(mover(r, x, y, a, s), z, z+3, BL, cloth(), b=1); slab(mover(r.buffer(-4).difference(r.buffer(-5.4)), x, y, a, s), z+2, z+3.6, c, gloss(), b=.2)
    P_ = {1: [(0, 0, 1)], 2: [(0, -24, .5), (0, 24, .5)], 3: [(0, -28, .45), (0, 0, .45), (0, 28, .45)], 4: [(-15, -24, .45), (15, -24, .45), (-15, 24, .45), (15, 24, .45)]}[n]; ca, sa = math.cos(a), math.sin(a)
    for u, v, k in P_: slab(mover(g, x+(u*ca-v*sa)*s, y+(u*sa+v*ca)*s, a, k*s), z+2, z+4.4, c, gloss(), b=.3)
    for u, v, b in ((-28, -42, 0), (28, 42, math.pi)): slab(mover(g, x+(u*ca-v*sa)*s, y+(u*sa+v*ca)*s, a+b, .2*s), z+2, z+4.2, c, gloss(), b=.1)
def taza(x, y, z, s, c, a=0, te='#b8622c'):
    m = gloss(); B(m, True).add(tr(lathe([(4*s, 0), (17*s, 2*s), (24*s, 5*s), (25*s, 6*s), (22*s, 5.6*s), (9*s, 3*s), (.5, 3*s)], 32), x, y, z), BL); B(gold(), True).add(tr(torus(24.4*s, .7*s, 36, 6), x, y, z+6*s), OR); B(m, True).add(tr(lathe([(7*s, 4*s), (13*s, 11*s), (15*s, 22*s), (13.6*s, 22*s), (11*s, 11*s)], 30, False), x, y, z), c); slab(circle(x, y, 13.6*s, 28), z+15*s, z+17.4*s, te, gloss(), b=.3); B(m, True).add(tube(cur([(x+math.cos(a)*14*s, y+math.sin(a)*14*s, z+19*s), (x+math.cos(a)*24*s, y+math.sin(a)*24*s, z+17*s), (x+math.cos(a)*13*s, y+math.sin(a)*13*s, z+9*s)]), 1.9*s, 9), c); B(gold(), True).add(tr(torus(14.4*s, .8*s, 30, 6), x, y, z+22*s), OR)
def tetera(x, y, z, s, c, a=0, c2=BL):
    m = gloss(); f = lambda u, v, h: (x+(math.cos(a)*u-math.sin(a)*v)*s, y+(math.sin(a)*u+math.cos(a)*v)*s, z+h*s); B(m, True).add(tr(lathe([(14*s, 0), (24*s, 7*s), (28*s, 19*s), (24*s, 31*s), (14*s, 37*s)], 36), x, y, z), c); B(m, True).add(tr(lathe([(15*s, 36*s), (14*s, 40*s), (7*s, 44*s), (3*s, 45*s), (5*s, 49*s), (.4, 53*s)], 26), x, y, z), c2); B(gold(), True).add(tr(torus(15*s, 1.3*s, 34, 7), x, y, z+37*s), OR); B(m, True).add(tube(cur([f(22, 0, 12), f(36, 0, 18), f(42, 0, 30), f(50, 0, 34)]), 6*s, 14, 3.4*s), c); B(gold(), True).add(tr(tr(torus(3.8*s, 1*s, 18, 6), tilt=('Y', .9)), *f(50, 0, 34)), OR); B(m, True).add(tube(cur([f(-23, 0, 27), f(-42, 0, 29), f(-42, 0, 13), f(-24, 0, 11)]), 3.6*s, 12), c)
    for i in range(6): b = i*TAU/6; slab(mover(COR, x+math.cos(b)*21*s, y+math.sin(b)*21*s, b+math.pi/2, .16*s), z+27*s, z+33.6*s, c2, gloss(), b=.2)
def pastel(x, y, z, s, c): B(cloth(), True).add(tr(lathe([(22*s, 0), (22*s, 14*s), (15*s, 15*s), (15*s, 26*s), (8*s, 27*s), (8*s, 36*s), (.4, 36*s)], 34), x, y, z), c); [[el(x+math.cos(a)*r*s, y+math.sin(a)*r*s, z+h*s, 3.4*s, 3.4*s, 3*s, BL) for a in np.linspace(0, TAU, n)[:-1]] for r, h, n in ((20, 15, 17), (13, 27, 12), (6, 37, 7))]; el(x, y, z+41*s, 5*s, 5*s, 5*s, RO, gloss())
def silla(x, y, a, c, k):
    def en():
        B(wood()).add(tr(cbox(44, 44, 7, 3), 0, 0, 18), c); B(cloth(), True).add(tr(cbox(38, 38, 8, 5), 0, 0, 23), BL if k % 2 else RO); [B(wood(), True).add(tr(cyl(3.4, 20, 10, .6), i*17, j*17), c) for i in (-1, 1) for j in (-1, 1)]
        if k % 3 == 0: [B(cloth(), True).add(tube(cur([(-20, -20, 24), (-26, -20, 46), (-24, 0, 62), (-26, 20, 46), (-20, 20, 24)]), 7, 12), c)]; B(cloth(), True).add(tr(tr(cbox(8, 38, 36, 4), tilt=('Y', -.12)), -23, 0, 22), RO)
        elif k % 3 == 1: slab(mover(COR, -26, 0, math.pi/2, 1.05), 28, 60, c, wood(), b=3)
        else: [B(wood(), True).add(tube([(-20, u, 22), (-26, u*1.2, 62)], 2.6, 8), c) for u in (-16, -8, 0, 8, 16)]; B(wood(), True).add(tube(cur([(-26, -22, 58), (-29, 0, 68), (-26, 22, 58)]), 4.4, 10), c)
    grupo(en, x, y, gz(x, y), a); sol(x, y, 25)
def seta(x, y, R, c, h=60, mot=BL, sd=0, lam='#f4dcc8'):
    z = gz(x, y); B(cloth(), True).add(tr(lathe([(R*.3, 0), (R*.2, h*.4), (R*.24, h)], 20), x, y, z), lam); m = mat('sombrero', .38, noise=.12, nscale=3, coat=.35, bump=.1, bscale=12, spec=.45); q = ball(1, 56, True); V = q[0].copy(); an = np.arctan2(V[:, 1], V[:, 0]); k = 1+.035*np.sin(an*5+sd)+.02*np.sin(an*9+sd*2); V[:, 0] *= k; V[:, 1] *= k; B(m, True).add(tr((V*np.array([R, R, R*.56]), q[1]), x, y, z+h), c); B(cloth(), True).add(tr(torus(R*.98, R*.06, 60, 8, .7), x, y, z+h+2), lin(c)*.6)
    R_ = random.Random(sd+3); P_ = []
    for _ in range(220):
        d, a, r = R*math.sqrt(R_.random())*.9, R_.uniform(0, TAU), R*R_.uniform(.06, .17)
        if len(P_) < 15 and all(math.hypot(d*math.cos(a)-p, d*math.sin(a)-q_) > r+t+R*.05 for p, q_, t in P_): P_.append((d*math.cos(a), d*math.sin(a), r))
    for p, q_, r in P_: d = math.hypot(p, q_)/R; zz = R*.56*math.sqrt(max(0, 1-d*d)); el(x+p, y+q_, z+h+zz-1, r*(1-.3*d*abs(math.cos(math.atan2(q_, p)))), r*(1-.3*d*abs(math.sin(math.atan2(q_, p)))), r*.34, mot, m)
    sol(x, y, R*.9)
# ---------------------------------------------------------------- zonas
def bosque():   # borde: zarzas y árboles retorcidos
    seed(5); q = BOR.intersection(SB.buffer(70)); 
    for x, y in dispersa(q, 300, 52, 4): bush(x, y, RNG.uniform(30, 52), gz(x, y)-6, leafs=8, dens=.034, cols=[('#2a1a4a', '#4a3080', '#7a4fb0', '#c08ae0'), ('#123a4a', '#1f6a78', '#3aa09a', '#8ee0c8'), ('#4a1a44', '#8a2f70', '#c8569a', '#ffa8d0')][RNG.choice((0, 0, 1, 2))])
    solmasa(BOR.intersection(SB.buffer(30)).buffer(8), 30); r = irreg(rrect(60, 60, 3140, 3140, 420), -30, 30, 4, 190).exterior
    for i in range(36): p = r.interpolate((i+.5)/36, normalized=True); copa(p.x, p.y, RNG.uniform(86, 122), 'abm'[i % 3], i % 2)
def laberinto():   # rosales en cuadrícula; el corazón queda despejado
    x0, y0, n, c = LAB; R_ = random.Random(14); H_ = {(i, j) for i in range(n) for j in range(1, n)}; V_ = {(i, j) for i in range(1, n) for j in range(n)}; ce = {(i, j) for i in (3, 4) for j in (3, 4)}; vis = {(0, 0)}; pila = [(0, 0)]
    while pila:
        i, j = pila[-1]; op = [(a, b) for a, b in ((i+1, j), (i-1, j), (i, j+1), (i, j-1)) if 0 <= a < n and 0 <= b < n and (a, b) not in vis]
        if not op: pila.pop(); continue
        a, b = R_.choice(op); H_.discard((i, max(j, b))) if a == i else V_.discard((max(i, a), j)); vis.add((a, b)); pila.append((a, b))
    H_ -= {(i, 4) for i in (3, 4)}; V_ -= {(4, j) for j in (3, 4)}; [H_.discard(q) for q in R_.sample(sorted(H_), 11)]; [V_.discard(q) for q in R_.sample(sorted(V_), 11)]; H_ -= {(3, 3)}; V_ -= {(5, 4)}
    seg = [((x0+i*c, y0+j*c), (x0+(i+1)*c, y0+j*c)) for i, j in H_]+[((x0+i*c, y0+j*c), (x0+i*c, y0+(j+1)*c)) for i, j in V_]; L = n*c
    for a, b in ((0, 2), (3, 5), (6, n)): seg += [((x0+a*c, y0), (x0+b*c, y0))]
    for a, b in ((0, 1), (2, 4), (5, n)): seg += [((x0+a*c, y0+L), (x0+b*c, y0+L))]
    for a, b in ((0, 5), (6, n)): seg += [((x0, y0+a*c), (x0, y0+b*c))]
    for a, b in ((0, 1), (2, 5), (6, n)): seg += [((x0+L, y0+a*c), (x0+L, y0+b*c))]
    import shapely.ops as so; u = so.linemerge(unary_union([LineString(s) for s in seg])); hed = unary_union([LineString(s) for s in seg]).buffer(16)
    for p in polys(hed): slab(p.buffer(-3), 0, 42, '#0f3328', soil(), b=3); 
    X, Y = pts_in(hed, int(hed.area*.11)); d = shapely.distance(hed.boundary, shapely.points(X, Y)); e = np.clip(d/7, 0, 1); Z = 46-7*(1-np.sqrt(1-(1-e)**2))+NR.normal(0, 1.2, len(X)); v = leaves(np.c_[X, Y, Z], np.c_[NR.normal(0, .35, (len(X), 2)), np.ones(len(X))], 4.4, ('#143f33', '#1f6a48', '#3a9a5c', '#8ed882'), hi=.3+.55*e); B(leaf(), True).add(v[:3], v[3], normals=v[4]); bo = hed.boundary; m = int(bo.length*4.4); q = [bo.interpolate(t) for t in NR.uniform(0, bo.length, m)]; v = leaves(np.array([[p.x, p.y, RNG.uniform(0, 42)] for p in q]), np.c_[NR.normal(size=(m, 2)), np.full(m, .3)], 4.4, ('#143f33', '#1f6a48', '#3a9a5c'), hi=np.full(m, .15)); B(leaf(), True).add(v[:3], v[3], normals=v[4])
    for (a, b), (c_, d_) in seg: solpath([(a, b), (c_, d_)], 15, 22)
    for x, y in zip(*pts_in(hed.buffer(-5), 620)): rosa(x, y, 44, RNG.uniform(5, 7.8), BL if x+y < 1240+RNG.uniform(-90, 90) else RNG.choice([RO, RO, '#e8486a', RO2]))
    X, Y = x0+L/2, y0+L/2; losas(sbox(X-c+20, Y-c+20, X+c-20, Y+c-20), 26, -4, 5, (('#f7ece6',), ('#c22448',)), .0); alt(X, Y, 3)
    # las rosas blancas se están pintando de rojo: cubos, brochas y goterones
    for px, py in ((x0+L*.52, y0+L+66), (x0+L+70, y0+L*.42)):
        B(metal(), True).add(tr(lathe([(15, 0), (18, 26), (16.6, 26), (14, 6)], 26, False), px, py), '#b8c0cc'); slab(circle(px, py, 16.4, 28), 6, 22, RO, gloss(), b=.4); q = irreg(circle(px+34, py+12, 26, 20), -10, 12, int(px)); slab(q, -4, 3, RO, gloss(), b=1.4); B(wood(), True).add(tube([(px+20, py-10, 7), (px+66, py-22, 7)], 3, 8), '#c89a5a'); B(cloth(), True).add(tr(cbox(20, 14, 6, 2.4), px+74, py-24, 3, rot=-.26), RO); sol(px, py, 18)
def mesa():   # la mesa de té es larguísima, tiene tres tramos y ninguna silla es igual
    k = 0; seed(21); TE = [('#ff8fc0', 0), ('#6ac4e8', 1), ('#ffd35c', 0), ('#a884e8', 1), ('#7cd8a0', 0)]
    for t, L in enumerate(MESA):
        T = L.buffer(56); n = 60; bo = T.exterior; on = Polygon([(p.x+math.cos(i*.9)*0, p.y) for i in range(n) for p in [bo.interpolate(i/n, normalized=True)]]); slab(T.buffer(-6), 20, 34, '#8a5a3a', wood(), b=3); slab(T, 32, 38, ['#fdf4f0', '#ffe3ee', '#e6f4ff'][t], cloth(), b=2.4); q = int(bo.length/17)
        for i in range(q): p = bo.interpolate(i/q, normalized=True); B(cloth(), True).add(tr(lathe([(9.4, 0), (9, 5), (4, 8), (.3, 8)], 12), p.x, p.y, 28), ['#fdf4f0', '#ffd0e2', '#cfe8ff'][t])
        for o in (-1, 1): e = L.parallel_offset(38, 'left' if o > 0 else 'right'); slab(e.buffer(2.4), 36, 39.6, [RO, '#e8609a', '#4a90d0'][t], cloth(), b=.4)
        solpath(list(L.coords), 56, 40)
        for i, d in enumerate(np.arange(40, L.length-20, 62)):
            p, p2 = L.interpolate(d), L.interpolate(d+2); a = math.atan2(p2.y-p.y, p2.x-p.x); nx, ny = -math.sin(a), math.cos(a); c, _ = TE[(i+t*2) % 5]; r = i % 4
            if r == 0: tetera(p.x, p.y, 38, 1.12, c, a+RNG.uniform(-.8, .8))
            elif r == 2: pastel(p.x, p.y, 38, 1.05, TE[(i+3) % 5][0])
            else: [taza(p.x+math.cos(a)*u, p.y+math.sin(a)*u, 38+h, .62, TE[(i+j) % 5][0], a+j) for j, (u, h) in enumerate(((-15, 0), (15, 0), (15, 13), (15, 26))[:2+(i % 3)])]
            for o in (-1, 1): taza(p.x+nx*o*37+math.cos(a)*28, p.y+ny*o*37+math.sin(a)*28, 38, .56, TE[(i+o) % 5][0], a+o*1.2); [el(p.x+nx*o*34-math.cos(a)*u, p.y+ny*o*34-math.sin(a)*u, 41, 5, 4, 3, pick(['#e8b070', '#ffb0d0', '#8a5a3a'])) for u in (4, 14)]
        for i, d in enumerate(np.arange(50, L.length-10, 86)):
            p, p2 = L.interpolate(d), L.interpolate(d+2); a = math.atan2(p2.y-p.y, p2.x-p.x); nx, ny = -math.sin(a), math.cos(a)
            for o in (-1, 1): silla(p.x+nx*o*98+RNG.uniform(-6, 6), p.y+ny*o*98+RNG.uniform(-6, 6), math.atan2(-ny*o, -nx*o)+RNG.uniform(-.3, .3), RNG.choice(['#8a4fb0', '#c8436a', '#3f8fa8', '#c88a3a', '#5a9a5a']), k); k += 1
    tetera(1560, 1246, gz(1560, 1246), 2.9, '#7a5ad0', -.5, '#ffd35c'); sol(1560, 1246, 78); sol(1620, 1214, 34); DATA['humo'] = [[1691, 1174]]; taza(2090, 1480, gz(2090, 1480), 3, '#ff8fc0', .8); sol(2090, 1480, 76)
    # el sombrero, con su etiqueta
    x, y = 1310, 1150; z = gz(x, y); B(cloth(), True).add(tr(lathe([(70, 0), (72, 4), (48, 8), (40, 12)], 48), x, y, z), '#2f7a5a'); B(cloth(), True).add(tr(lathe([(38, 8), (40, 40), (50, 92), (47, 96), (10, 94), (.4, 94)], 44), x, y, z), '#3a946c'); B(cloth(), True).add(tr(lathe([(41, 10), (43, 30)], 44, False), x, y, z), '#e8609a'); slab(mover(rrect(-20, -14, 20, 14, 3), x+34, y+26, -.4), z+97, z+99, '#fff0c0', cloth(), b=.4); words('10/6', x+34, y+26, 15, z+99, 1.4, NG, rot=-.4); sol(x, y, 62)
def castillo():   # castillo de corazones con patio de tablero, abierto al sur
    x, y = CAS; w, d = 330, 330; ST = ('#fbf0ee', '#f0d8dc', '#ffffff', '#e8c4cc'); RF = (RO, RO2, '#e84a68', '#b81c3c'); pt = [(x-90, y+d), (x-w, y+d), (x-w, y-d), (x+w, y-d), (x+w, y+d), (x+90, y+d)]; seed(9); pat = sbox(x-w, y-d, x+w, y+d+60); losas(pat, 44, -5, 6, (('#fff4f0', '#f4e2e2'), ('#c22448', '#b01c3e')), 0)
    for a, b in zip(pt[:-1], pt[1:]): rampart([a, b], 48, 66, ST); wall(min(a[0], b[0])-24, min(a[1], b[1])-24, abs(a[0]-b[0])+48, abs(a[1]-b[1])+48)
    for i, (px, py) in enumerate(((x-w, y-d), (x+w, y-d), (x+w, y+d), (x-w, y+d))): tower(px, py, 66, 104, RF, 104, ST); sol(px, py, 72); slab(mover(COR, px, py, 0, .9), 218, 232, OR, gold(), b=3)
    for s in (-1, 1): tower(x+s*108, y+d, 40, 88, ('#fbf0ee', '#ffd8e2'), 66, ST); sol(x+s*108, y+d, 44); slab(mover(COR, x+s*108, y+d, 0, .6), 164, 174, RO, gloss(), b=2)
    # torre del trono al fondo: corazón gigante
    q = mover(COR, x, y-160, 0, 6.6); slab(q.buffer(14), -4, 12, OR, gold(), b=3); [slab(mover(COR, x, y-160, 0, 6.6-i*1.1), 8+i*13, 24+i*13, [RO, BL][i % 2], gloss(), b=5) for i in range(4)]; slab(mover(COR, x, y-160, 0, 2.1), 58, 80, OR, gold(), b=5); solmasa(q.buffer(20), 30); luz(x, y-160, 200, '255,120,160', .08); lamp(x, y-150, 190, '#ff8ab0', 12, 30)
    alt(x, y+110, 5); [ficha(x+s*230, y+v, k, s > 0, .95) for s in (-1, 1) for v, k in ((-230, 'rey'), (-60, 'alfil'), (110, 'torre'))]; [ficha(x+s*(150+0*v), y+240, 'peon', s > 0, .8) for s in (-1, 1) for v in (0,)]
    r = LineString([(x, y+20), (x, y+d+90)]).buffer(40, cap_style=2); rug(r.difference(circle(x, y+110, 100)), 1.4, RO2, OR, 5, 5)
    for i, (px, py) in enumerate(((x-w+110, y+d+98), (x-w+230, y+d+112), (x+w-110, y+d+98), (x+w-230, y+d+112))): guardia(px, py, math.pi/2, i % 4)
    M.CAM.append(sbox(x-w-30, y-d-30, x+w+30, y+d+62))
def guardia(x, y, a, p):   # soldado naipe de pie: visto desde arriba, una carta inclinada con cabeza, brazos y lanza
    def en():
        g, c = PALOS[p]; B(cloth()).add(tr(tr(cbox(8, 46, 58, 2), tilt=('Y', -.5)), -8, 0, 4), BL); B(cloth()).add(tr(tr(prism(shapely.affinity.rotate(shapely.affinity.scale(g, .62, .62, origin=(0, 0)), 90, origin=(0, 0)), 0, 2, .3), tilt=('Y', -.5+math.pi/2)), 7, 0, 32), c) if False else None; el(-22, 0, 66, 12, 12, 11, '#f0c49a'); B(cloth(), True).add(tr(lathe([(13, 0), (12, 7), (4, 13), (.4, 14)], 26), -23, 0, 68), c); slab(mover(g, -23, 0, math.pi/2, .26), 78, 84, OR, gold(), b=.6); [el(10, s*12, 4, 9, 6, 5, NG) for s in (-1, 1)]; [B(cloth(), True).add(tube(cur([(-10, s*22, 44), (0, s*30, 34), (12, s*26, 28)]), 4.6, 10), c) for s in (-1, 1)]
        slab(mover(g, 4, 0, math.pi/2, .5), 34, 40, c, gloss(), b=.6); B(wood(), True).add(tube([(-34, 27, 26), (58, 27, 32)], 2.4, 8), '#7a4a34'); slab(mover(COR, 66, 27, -math.pi/2, .55), 28, 36, OR, gold(), b=2)
    grupo(en, x, y, gz(x, y), a, 1.1); sol(x, y, 28)
def charco():   # el charco de lágrimas, con forma de lágrima
    lago(LAGR, water('lagrimas', '#2a5ac0', '#8fd8ff', '#ffffff', scale=2.6), 'agua', orilla=None, corte=18, prof=34); curb(LAGR.buffer(16).difference(LAGR), 16, -6, 12, ['#e8e0f4', '#cfc0e4', '#f8f2ff'], 28, 3); a = rd(32); seed(6)
    def bot():   # botella «BÉBEME» medio hundida
        g = glass('#c8f0e0'); B(gloss(), True).add(tr(tr(lathe([(1, -50), (34, -46), (40, -30), (40, 30), (26, 50), (13, 60), (13, 84), (17, 88), (16, 92)], 40, False), tilt=('Y', math.pi/2)), 0, 0, 6), '#7fd8c0'); B(wood(), True).add(tr(tr(cyl(13, 24, 20, 2), tilt=('Y', math.pi/2)), 86, 0, 6), '#b8804a'); slab(rrect(-34, -24, 20, 24, 4), 44, 48, '#fff6dc', cloth(), b=.5); words('BÉBEME', -7, 0, 14, 48, 1.4, RO2)
    grupo(bot, CHA[0]-40, CHA[1]+110, -12, -.5, 1.25)
    def llave(): [B(gold(), True).add(tr(torus(20, 5, 34, 9), -58+u, v), OR) for u, v in ((0, 0),)]; slab(mover(COR, -58, 0, math.pi/2, .55), -3, 4, '#ff8ac4', glow(.8), b=2); B(gold(), True).add(tube([(-38, 0, 0), (62, 0, 0)], 5, 12), OR); [B(gold()).add(tr(cbox(8, h, 8, 1.5), u, h/2, -4), OR) for u, h in ((36, 24), (50, 30), (60, 20))]; [B(gold(), True).add(tr(tr(torus(6.4, 1.8, 20, 7), tilt=('Y', math.pi/2)), u, 0, 0), OR) for u in (-30, -20, 20)]
    grupo(llave, CHA[0]+96, CHA[1]-92, -2, .9, 1.15)
    def puerta(): B(wood()).add(tr(cbox(96, 60, 10, 3)), '#8a4a9a'); [B(wood()).add(tr(cbox(34, 20, 4, 2), u, v, 8), '#a868b8') for u in (-22, 22) for v in (-14, 14)]; B(gold(), True).add(tr(ball(4.6, 14), 38, 0, 14), OR)
    grupo(puerta, CHA[0]+20, CHA[1]-6, -14, -.3, 1)
    [taza(CHA[0]+u, CHA[1]+v, -13, .95, c, RNG.uniform(0, 6), '#6ab0e8') for u, v, c in ((-104, 30, '#ff8fc0'), (70, 170, '#ffd35c'))]
def madriguera():   # la madriguera: un remolino de tablero que baja, con cosas flotando
    x, y = MAD; R = 176; hoyo(circle(x, y, R+2, 80)); n = 20
    for k in range(13):
        r0, r1 = R*.86**(k+1), R*.86**k; z = -26*k-8; f = max(.04, 1-k*.085)
        for i in range(n): a = i*TAU/n+k*.21; B(gloss() if k > 1 else stone()).add(prism(sector(x, y, r0*.97, r1, a+.006, a+TAU/n+.006, 6), z-60, z, 1.6), lin(['#fbeef4', '#5a2a86'][(i+k) % 2] if k % 2 else ['#ffc2dc', '#3a1a66'][(i+k) % 2])*f)
    slab(circle(x, y, R*.14, 30), -420, -350, '#0a0414', soil(), b=1); lamp(x, y, -150, '#c080ff', 30, 20); ringstones(x, y, R, R+34, 26, -10, 22, ROC, b=4); [bush(*pol(R+40, a, x, y), RNG.uniform(16, 28), 0, cols=('#143f33', '#1f6a48', '#3a9a5c', '#8ed882'), flowers=(['#ff9ac8', '#fff'], .1)) for a in range(8, 360, 24) if abs((a-200) % 360) > 24]; [sol(*pol(R*.62, a, x, y), R*.4) for a in range(0, 360, 30)]; sol(x, y, R*.6); [sol(*pol(R-10, a, x, y), 26) for a in range(0, 360, 12)]; luz(x, y, 200, '190,120,255', .12); DATA['madr'] = [x, y, R]
def reloj():   # reloj de bolsillo caído en la hierba; las agujas las mueve el juego
    x, y = RELO; B(gold(), True).add(tr(lathe([(138, 0), (142, 8), (136, 15), (126, 17), (121, 12)], 84, False), x, y), OR); slab(circle(x, y, 124, 84), -3, 8, '#fff6ea', gloss(), b=1); [slab(mover(sbox(-3.4 if i % 3 == 0 else -1.6, -8, 3.4 if i % 3 == 0 else 1.6, 8), x+math.cos(a)*106, y+math.sin(a)*106, a+math.pi/2), 7, 10, NG, gloss(), b=.3) for i in range(12) for a in (i*TAU/12,)]; [words(str(i or 12), x+math.sin(i*TAU/12)*82, y-math.cos(i*TAU/12)*82, 26, 8, 2, RO2 if i % 3 == 0 else NG) for i in range(12)]; slab(circle(x, y, 46, 60).difference(circle(x, y, 43.6, 60)), 7, 9.4, OR, gold(), b=.3); slab(mover(COR, x, y, 0, .9), 7, 9.6, '#ff9ac8', gloss(), b=.5)
    B(gold(), True).add(tr(cyl(17, 22, 22, 3), x+math.cos(-.9)*152, y+math.sin(-.9)*152, 0), OR); c = suave([(x+110, y-140), (x+170, y-190), (x+240, y-170), (x+262, y-110), (x+330, y-90)]); [B(gold(), True).add(tr(tr(torus(9, 2.6, 18, 7, 1), tilt=('X', math.pi/2*(i % 2))), p.x, p.y, gz(p.x, p.y)+6, rot=.3), OR) for i in range(int(c.length/13)) for p in [c.interpolate(i*13)]]; DATA['reloj'] = [x, y]
def casa_conejo():
    x, y = CON; seed(11); casa(x, y, 250, 170, 0, ('#ff9ac8', '#f07fb4', '#ffb4d8', '#e06aa4'), BL, 62, 58, 14, 15, OR, False)
    for s in (-1, 1): px = x+s*46; B(cloth(), True).add(tube(cur([(px, y, 110), (px+s*8, y-10, 150), (px+s*20, y-60, 190), (px+s*26, y-118, 196)]), 27, 18, 15), BL); B(cloth(), True).add(tube(cur([(px+s*10, y-26, 184), (px+s*20, y-64, 212), (px+s*25, y-106, 210)]), 14, 12, 8), '#ffb0cc')
    B(cloth(), True).add(tr(ball(24, 22), x+100, y+104, 24), BL); B(wood()).add(tr(cbox(46, 9, 58, 4), x, y+88), RO); slab(mover(COR, x, y+96, 0, .35), 60, 66, OR, gold(), b=1); valla([(x-190, y+150), (x-60, y+150)], cols=(BL, '#f0e4ec'), palos=(BL, '#ffe0ec')); valla([(x+60, y+150), (x+170, y+150)], cols=(BL, '#f0e4ec'), palos=(BL, '#ffe0ec'))
    for j in range(3):   # huerto de zanahorias
        for i in range(7): px, py = x-170+i*18, y+116+j*14-6; matas([px], [py], 9, ['#4a9a4a', '#7acb5a'], alto=1.8); el(px, py, 3, 4, 4, 5, '#ff8a3a')
def setas():   # bosque de setas: la oruga fuma en la más alta
    x, y = SET; seed(31); L_ = [(x-40, y-110, 150, '#5a7ae0', 130), (x+230, y+20, 104, '#e8488a', 80), (x-250, y+30, 96, '#ff9a4a', 74), (x+120, y+300, 118, '#8a4fd0', 90), (x-120, y+230, 82, '#38b8a8', 62), (x-330, y+260, 70, '#e8488a', 54), (x+330, y+250, 78, '#ffd04a', 60), (x+240, y-190, 70, '#38b8a8', 54), (x-270, y-180, 66, '#8a4fd0', 50), (x+390, y-60, 60, '#5a7ae0', 46), (x-60, y+400, 62, '#ff9a4a', 46), (x+420, y+430, 74, '#e8488a', 54), (x+20, y+90, 40, '#e8488a', 30), (x-180, y-60, 34, '#ffd04a', 26), (x+330, y+110, 34, '#38b8a8', 26), (x-430, y+90, 52, '#5a7ae0', 38), (x-230, y+410, 50, '#8a4fd0', 38)]
    for i, (a, b, r, c, h) in enumerate(L_): seta(a, b, r, c, h, BL if i % 2 else '#fff0b0', i); [seta(a+math.cos(t)*(r+RNG.uniform(14, 26)), b+math.sin(t)*(r+RNG.uniform(14, 26)), RNG.uniform(11, 19), RNG.choice(['#ff9ac8', '#8fd8ff', '#ffd04a', '#b8f0c0']), 16, BL, i+9) for t in (RNG.uniform(0, 6), RNG.uniform(0, 6))]
    a, b = x-40, y-110; zt = 130+150*.56; m = mat('oruga', .5, noise=.1, nscale=5, coat=.3); P_ = [(a+math.cos(t)*(20+t*11), b+math.sin(t)*(20+t*11)*.9, zt+4-t*2.6) for t in np.linspace(5.4, .2, 11)]
    for i, p in enumerate(P_): r = 15+4.5*math.sin(i/10*math.pi)+i*.4; el(*p, r, r, r*.95, ['#3f8fe0', '#5ac8d8'][i % 2], m); [el(p[0]+s*(r+1)*.8, p[1]+r*.6, p[2]-r*.6, 4, 4, 4, '#ff8fb8', gloss()) for s in (-1, 1)]
    px, py, pz = P_[-1]; el(px+8, py+8, pz+22, 19, 19, 18, '#5ac8d8', m); [el(px+20, py+8+s*8, pz+31, 5.4, 5.8, 5, BL, gloss()) or el(px+24, py+8+s*8, pz+33, 2.6, 3, 2.6, NG, gloss()) for s in (-1, 1)]; [B(gloss(), True).add(tube(cur([(px+6, py+8+s*8, pz+38), (px+2, py+8+s*20, pz+54), (px+12, py+8+s*26, pz+58)]), 1.8, 8), NG) for s in (-1, 1)]
    hx, hy = a+78, b+56; hz = zt-24; B(gloss(), True).add(tr(lathe([(17, 0), (20, 10), (12, 24), (6, 32), (6, 58), (12, 62), (12, 66)], 28), hx, hy, hz), '#8a4fd0'); B(gold(), True).add(tr(torus(12, 2, 28, 7), hx, hy, hz+66), OR); el(hx, hy, hz+66, 8, 8, 4, '#ff7a3a', glow(3)); B(gloss(), True).add(tube(cur([(hx, hy, hz+40), (hx+20, hy-34, hz+30), (hx-10, hy-50, hz+36), (px+30, py+16, pz+16)]), 2.6, 10), RO); DATA['oruga'] = [round(hx), round(hy)]; luz(a, b, 200, '140,170,255', .1)
def croquet():   # campo de croquet: soldados naipe doblados como arcos y erizos por bolas
    x, y = CRO; bo = rrect(x-330, y-190, x+340, y+210, 120); [slab(bo.buffer(2).difference(bo.buffer(-4)), 0, 4, BL, cloth(), b=.5)]
    for i, (a, b, r) in enumerate(((x-210, y-60, .3), (x-120, y+110, -.5), (x+130, y+120, .6), (x+230, y-40, -.2), (x+150, y-120, 1.2), (x-250, y+90, 1.4))):
        g, c = PALOS[i % 4]; V, F = [], []
        for j in range(15): t = j/14*math.pi; [V.append((math.cos(t)*42, (q-.5)*52, 46*math.sin(t))) for q in (0, 1)]
        def en(): B(cloth(), True).add((np.array(V+[(u*.9, v, w*.9) for u, v, w in V]), [[j*2, j*2+2, j*2+3, j*2+1] for j in range(14)]+[[30+j*2+1, 30+j*2+3, 30+j*2+2, 30+j*2] for j in range(14)]+[[j*2+o, j*2+2+o, 30+j*2+2+o, 30+j*2+o][::(1 if o else -1)] for j in range(14) for o in (0, 1)]), BL); slab(mover(g, 0, 0, 0, .62), 46, 49, c, gloss(), b=.4); el(-54, 0, 9, 12, 12, 11, '#f0c49a'); B(cloth(), True).add(tr(lathe([(12, 0), (11, 6), (.4, 11)], 22), -56, 0, 12), c); [el(48, s*14, 5, 8, 6, 5, NG) for s in (-1, 1)]
        grupo(en, a, b, gz(a, b), r); ca, sa = math.cos(r), math.sin(r); [sol(a+ca*u-sa*v, b+sa*u+ca*v, 13) for u in (-42, 42) for v in (-16, 14)]
    for a, b in ((x-40, y+150), (x+60, y-140), (x+280, y+80)):
        el(a, b, 11, 13, 11, 11, '#8a5a3a'); seed(int(a)); v = NR.normal(size=(120, 3)); v[:, 2] = np.abs(v[:, 2]); v /= np.linalg.norm(v, axis=1, keepdims=True); [B(cloth(), True).add(tube([(a+p[0]*10, b+p[1]*9, 11+p[2]*9), (a+p[0]*17, b+p[1]*16, 11+p[2]*16)], 1.2, 4, .2), pick(['#6a4028', '#a87a4a'])) for p in v]; el(a+14, b, 9, 5, 4.4, 4, '#e8c49a'); el(a+18.6, b, 9.4, 1.6, 1.6, 1.6, NG, gloss()); sol(a, b, 14)
    M.CAM.append(bo)
def adornos():
    seed(41)
    for i, (x, y, k, c, s) in enumerate([(1230, 420, 'rey', 0, 1.25), (1420, 330, 'peon', 0, 1.1), (1500, 860, 'torre', 0, 1.15), (1860, 560, 'alfil', 1, 1.2), (1880, 980, 'reina', 1, 1.25), (1620, 990, 'peon', 1, 1.05), (1940, 260, 'peon', 1, 1.05), (940, 1960, 'alfil', 0, 1.15), (1360, 2090, 'reina', 0, 1.3), (1540, 2220, 'peon', 0, 1.05), (1700, 2030, 'peon', 1, 1.05), (1880, 2230, 'rey', 1, 1.3), (2110, 2090, 'torre', 1, 1.15), (2390, 1560, 'peon', 0, 1.1), (2330, 1800, 'alfil', 1, 1.15), (3000, 1040, 'torre', 0, 1.1), (1100, 1560, 'peon', 0, 1.1), (190, 1360, 'peon', 1, 1.1), (850, 2960, 'torre', 0, 1.15)]): ficha(x, y, k, c, s)
    R_ = suave([(2640, 1880), (2440, 1950), (2210, 1960), (1960, 1960), (1740, 1850), (1500, 1960), (1230, 2020), (1080, 1840), (1060, 1660), (890, 1540)])   # rastro de naipes desde la madriguera
    for i, d in enumerate(np.arange(30, R_.length, 128)): p = R_.interpolate(d); carta(p.x+RNG.uniform(-16, 16), p.y+RNG.uniform(-16, 16), RNG.uniform(-.9, .9), i % 4, 1+i % 4)
    for i, (x, y) in enumerate([(2120, 1080), (2300, 1100), (1980, 720), (1340, 960), (3010, 700), (2960, 420), (1130, 1080), (520, 2010), (1250, 2300), (2110, 2560), (2240, 2830), (200, 2460), (430, 2960)]): carta(x, y, RNG.uniform(0, 6), i % 4, 1+(i*3) % 4)
    for x, y in ALTS: alt(x, y) if (x, y) not in ((668, 688), (2480, 720)) else None
def flora():
    obs = unary_union([LABR.buffer(60), sbox(2090, 190, 2870, 1060), MESA_, LAGR.buffer(70), circle(*MAD, 270), sbox(1240, 2440, 1950, 2900), sbox(CON[0]-210, CON[1]-200, CON[0]+200, CON[1]+190), circle(*RELO, 170), circle(C, C, 260), circle(*SET, 420), BOR.buffer(50), *[circle(x, y, 150) for x, y in ALTS], *[circle(a[0], a[1], a[2]+60) for a in DATA['sol'] if a[2] > 26]]); reg = SB.difference(obs)
    for i, (x, y) in enumerate(dispersa(reg, 30, 170, 9, 60)): copa(x, y, RNG.uniform(74, 106), 'abm'[i % 3], i % 2)
    q = SB.buffer(-40).difference(unary_union([*[Point(a[0], a[1]).buffer(a[2]+12) for a in DATA['sol']], LABR, sbox(2090, 190, 2870, 1010), LAGR.buffer(18), circle(*MAD, 214), circle(*RELO, 146), sbox(1262, 2472, 1928, 2868), *[circle(x, y, 100) for x, y in ALTS]])); shapely.prepare(q)
    for x, y in dispersa(q, 330, 52, 12):   # matas de flores que se amontonan por colores
        n = 9; X, Y = x+NR.normal(0, 17, n), y+NR.normal(0, 13, n); o = shapely.contains_xy(q, X, Y); c = RNG.choice([['#ff9ac8', '#ffd0e6'], ['#8fd8ff', '#d8f4ff'], ['#ffe08a', '#fff6cc'], ['#ffffff', '#f0e0ff'], ['#ff7a8a', '#ffc0c8']]); matas(X[o], Y[o], 12, ['#2f7a5a', '#5ab884', '#7a5ab8'], c, 6, 7, 1.6) if o.any() else None
    for x, y in dispersa(q, 46, 150, 13): seta(x, y, RNG.uniform(12, 22), RNG.choice(['#e8488a', '#5a7ae0', '#ffd04a', '#38b8a8', '#8a4fd0']), 18, BL, int(x)) if RNG.random() < .7 else bush(x, y, RNG.uniform(16, 26), gz(x, y), cols=('#2a1a4a', '#4a3080', '#7a4fb0', '#c08ae0'), flowers=(['#ff9ac8', '#fff'], .12))
def suelo_():
    CL, CO = lin('#9adfae'), lin('#7b5cc4'); S_ = Point(*SET).buffer(10); FL = circle(*CRO, 1); cb = rrect(CRO[0]-330, CRO[1]-190, CRO[0]+340, CRO[1]+210, 120); shapely.prepare(cb)
    def base(X, Y):
        o, d = casilla(X, Y); n1, n2 = fnoise(X, Y, .004, 1), fnoise(X, Y, .03, 2, 2); c = np.where(o[..., None], CO, CL)*(1+.34*n1+.2*n2)[..., None]; e = np.clip(1-d/5, 0, 1)[..., None]; c = c*(1-.35*e)
        k = (1-sm((np.hypot(X-SET[0], Y-SET[1])+n2*60-330)/200))[..., None]*.75; c = c*(1-k)+ramp(np.clip(.5+.6*n1+.5*n2, 0, 1), [(0, '#1f4a5a'), (.5, '#2f7a80'), (1, '#5ab8a0')])*k; q = shapely.contains_xy(cb, X, Y)[..., None]; r = (np.floor((X+Y*.3)/46) % 2)[..., None]; return np.where(q, lin('#7fcf6a')*r+lin('#62b45c')*(1-r), c)
    def cf(X, Y, Z): c = base(X, Y)*.8; b = sm(shapely.distance(IN_, shapely.points(X, Y))/40)[..., None]; return c*(1-b)+lin('#2a1a40')*b
    suelo(cf, 5); Q = unary_union([*[h.buffer(9) for h in M.hoyos], sbox(2110, 230, 2850, 1006), circle(*RELO, 140), circle(*MAD, 208), BOR.buffer(-30), *[circle(x, y, 84) for x, y in ALTS]]); G = SB.difference(Q); shapely.prepare(G); X, Y = pts_in(G, 640000); hierba(X, Y, base(X, Y), (5, 10), 2.6, punta=1.25)
def paso_(): DATA['sol'] = [q for q in DATA['sol'] if not (q[2] < 24 and any(math.hypot(q[0]-x, q[1]-y) < d for x, y, d in ((2790, 2990, 230), (2640, 3010, 120))))]   # las setas pequeñas no cierran el paso al santuario
if __name__ == '__main__': correr('maravillas', [bosque, laberinto, mesa, castillo, charco, madriguera, reloj, casa_conejo, setas, croquet, adornos, flora, paso_, suelo_])
