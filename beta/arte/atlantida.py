"""Atlántida (3200×3200): la ciudad hundida, partida en dos por una fosa sin fondo. Al noroeste, los anillos de la ciudad con sus canales de luz, medio tragados por la grieta;
al sureste, el arrecife salvaje: galeón partido, bosque de coral, almeja gigante y chimeneas de humo negro. Se cruza por una columna caída, un esqueleto de ballena y un arco de roca. Diseño propio."""
from mundos import *
PI = ['#a9c4c0', '#93b0ae', '#bdd4ce', '#7f9d9f']; PO = ['#e4e0cc', '#d2ceba', '#f0ecdc']; OR = '#e0b04c'; CO = '#ff7a6a'; TU = '#35c9b6'; CORAL = ['#ff7a6a', '#ff9a4a', '#ff6fa8', '#c86ae0', '#ffd05a', '#5ad0c0', '#7a8af0']
CI = (930, 900); SB = shapely.box(0, 0, 3200, 3200)
FL = suave(LineString([(3380, 860), (2960, 980), (2620, 1190), (2380, 1560), (2060, 1960), (1660, 2130), (1240, 2060), (860, 2130), (560, 2420), (420, 2840), (300, 3380)])); FOSA = unary_union([irreg(FL.buffer(104, 12), -26, 30, 6, 70), circle(2380, 1500, 150), circle(980, 2100, 130)]).buffer(24).buffer(-24); FOSA = irreg(polys(FOSA)[0], -8, 12, 9, 40)
PAS = [(2452, 1420, 24, 'columna'), (1500, 2115, 82, 'ballena'), (640, 2330, 44, 'arco'), (2900, 1010, 76, 'arco')]; PTE = unary_union([shapely.affinity.rotate(sbox(x-215, y-47, x+215, y+47), a, origin=(x, y)) for x, y, a, _ in PAS])
ALTS = [(930, 1290), (1296, 640), (600, 560), (2060, 1180), (1990, 420), (2700, 640), (2880, 300), (220, 1480), (480, 1860), (1240, 1790), (2860, 1440), (2080, 2210), (1840, 2560), (2600, 2830), (3010, 2360), (1140, 2520), (760, 2780), (1500, 2960), (200, 2560)]
shapely.prepare(FOSA); INF = FOSA.buffer(-10); LLANO = unary_union([circle(*CI, 760), circle(1600, 1500, 330), PTE.buffer(20), *[circle(x, y, 96) for x, y in ALTS]]); shapely.prepare(LLANO); BOR = SB.buffer(300).difference(irreg(rrect(110, 110, 3090, 3090, 420), -95, 75, 7, 230)).difference(FOSA.buffer(30)); IN_ = SB.buffer(400).difference(BOR); shapely.prepare(IN_)
def hf(X, Y):
    P_ = shapely.points(X, Y); k = sm(shapely.distance(LLANO, P_)/110); d = shapely.distance(IN_, P_); f = np.where(shapely.contains_xy(FOSA, X, Y), shapely.distance(FOSA.boundary, P_), 0); n = fnoise(X, Y, .011, 9, 4)
    return (fnoise(X, Y, .004, 5, 3)*17+np.sin((X*.5+Y*.85+60*fnoise(X, Y, .006, 8, 2))*.075)*1.6)*k+sm(d/90)*(60+120*(1-np.abs(n)*1.8))-np.minimum(f*3.4+sm(f/16)*60+np.floor(f/26+n)*34*(f > 4), 620)
mundo(3200, hf); M.sol = dict(sun=2.7, elev=50, az=-124, warm=(.86, .98, .94), sky=(.14, .42, .72), skyk=.72)
def cera(): return mat('coral', .62, noise=.12, nscale=7, bump=.35, bscale=50, ao=.5, coat=.15)
def vieira(k=1, n=11, amp=.055):   # abanico con el borde ondulado y la charnela abajo
    P = [];
    for t in np.linspace(-2.28, 2.28, 133): f = (t+2.28)/4.56*n; R = 80*(1-.10*(abs(t)/2.28)**3)*(1+amp*abs(math.sin(f*math.pi))); P.append((math.sin(t)*R, 4-math.cos(t)*R))
    P += [(34, 66), (32, 82), (-32, 82), (-34, 66)]; return shapely.affinity.scale(Polygon(P).buffer(0), k, k, origin=(0, 14))
def alt(x, y, dz=2):   # santuario: una vieira de nácar abierta en abanico, con el tridente
    z = gz(x, y)+dz; T = lambda g: shapely.affinity.translate(g, x, y-6); slab(T(vieira(1.05)), z-14, z-4, '#2a4a58', stone(), b=3); n = 11; b = (0, 62)
    for i in range(n):   # costillas que nacen de la charnela
        t0, t1 = -2.28+i*4.56/n, -2.28+(i+1)*4.56/n; tr_ = Polygon([b, (math.sin(t0)*170, 4-math.cos(t0)*170), (math.sin((t0+t1)/2)*190, 4-math.cos((t0+t1)/2)*190), (math.sin(t1)*170, 4-math.cos(t1)*170)]).buffer(-1.1); q = T(vieira(1).intersection(tr_))
        for j, c in enumerate((['#ffb7a6', '#f79a90'], ['#ffd2c2', '#ffbcae'], ['#fff0e2', '#ffdccd'])): [slab(p, z-6, z+3+j*1.6, c[i % 2], gloss(), b=2.6) for p in polys(q.intersection(T(circle(0, 8, 100-j*17, 60)))) if p.area > 30]
    slab(T(Polygon([(-30, 60), (30, 60), (36, 80), (-36, 80)]).buffer(3)), z-6, z+9, '#ff9a8c', gloss(), b=4); [B(gloss(), True).add(tr(ball(5.4, 16), x+u, y+66, z+10), '#fdf6ff') for u in (-20, 0, 20)]
    q = circle(x, y, 38, 48); slab(q.buffer(3.6), z, z+9, OR, gold(), b=1.4); slab(q, z, z+10, '#052a30', gloss(), b=1); q = mover(simbolo('tridente'), x, y, 0, 1.05); slab(q, z+8, z+12.6, '#5affd8', glow(1.7), b=.6)
    DATA['altar'].append([round(x), round(y)]); luz(x, y, 130, '65,245,206', .12); lamp(x, y, z+46, '#5affd8', 4, 14)
# ---------------------------------------------------------------- vida del fondo
def ramas(x, y, R, c, sd=0, h=None, choca=True):   # coral cuerno de ciervo
    z = gz(x, y); R_ = random.Random(sd); m = cera(); h = h or R*.8; cl = lin(c)
    def rama(p, a, el_, L, r, n):
        q = p+np.array([math.cos(a)*math.cos(el_), math.sin(a)*math.cos(el_), math.sin(el_)])*L; B(m, True).add(tube([tuple(p), tuple((p+q)/2+np.array([0, 0, L*.06])), tuple(q)], r, 7, r*.74), cl*(.62+.5*min(1, q[2]/(z+h) if z+h else 1))); 
        if n == 0: B(m, True).add(tr(ball(r*.86, 8), *q), cl*.5+.5); return
        for s in range(2+(R_.random() < .4)): rama(q, a+R_.uniform(-.75, .75), el_+R_.uniform(-.25, .3), L*R_.uniform(.62, .85), r*.74, n-1)
    for i in range(7): rama(np.array([x, y, z-2.]), i*TAU/7+R_.uniform(-.3, .3), R_.uniform(.45, 1.2), R*.4, R*.095, 2)
    sol(x, y, R*.62) if choca else None
def cerebro(x, y, R, c):
    q = ball(1, 72, True); V = q[0].copy(); n = np.sin(9*np.abs(fnoise(V[:, 0]*100+x, V[:, 1]*100+y+V[:, 2]*60, .022, 3, 3))+0); k = 1+.035*n; V = V*k[:, None]*np.array([R, R*.94, R*.62]); t = np.clip(.5+.5*n, 0, 1)[:, None]; B(cera(), True).add(tr((V, q[1]), x, y, gz(x, y)-3), lin(c)*.42*(1-t)+(lin(c)*.85+.12)*t); sol(x, y, R*.92)
def mesa_c(x, y, R, c, sd=0):   # coral de mesa: platos superpuestos
    z = gz(x, y); B(cera(), True).add(tr(lathe([(R*.4, 0), (R*.2, 20), (R*.3, 36)], 16), x, y, z), lin(c)*.5)
    for i, (dx, dy, k) in enumerate(((0, 0, 1), (R*.42, R*.3, .62), (-R*.4, R*.34, .5))):
        p = irreg(circle(x+dx, y+dy, R*k, 26), -R*.1, R*.1, sd+i, R*.4, 3); zz = z+30+i*11; slab(p, zz, zz+7, lin(c)*.75, cera(), b=3); X, Y = pts_in(p.buffer(-4), int(p.area/70)); [B(cera(), True).add(tr(lathe([(4, 0), (3.4, 4), (1.4, 6.4)], 7), a, b, zz+5), jit(mix(c, '#ffffff', .25), .14)) for a, b in zip(X, Y)]; slab(p.difference(p.buffer(-4.4)), zz+3, zz+8.4, mix(c, '#ffffff', .55), cera(), b=1.6)
    sol(x, y, R*.8)
def esponja(x, y, s, c, n=6, sd=0):
    z = gz(x, y); R_ = random.Random(sd)
    for i in range(n): a = i*2.4; d = 5*s*math.sqrt(i)*3.2; r = s*R_.uniform(7, 12); h = s*R_.uniform(26, 60); B(cera(), True).add(tr(tr(lathe([(r*.7, 0), (r, h*.6), (r*1.12, h), (r*.72, h+1), (r*.6, h*.55), (.4, h*.5)], 20), tilt=('Y', d*.004)), x+math.cos(a)*d, y+math.sin(a)*d, z, rot=a), jit(c, .1))
    sol(x, y, s*22)
def anemona(x, y, R, c, choca=False):
    z = gz(x, y); B(cera(), True).add(tr(ball(R*.5, 18, True), x, y, z), lin(c)*.6)
    for i in range(int(R*2.2)): a = i*2.39996; d = math.sqrt((i+.5)/(R*2.2)); r = R*d; b = a+.5*math.sin(i); p = [(x+math.cos(a)*r*.4, y+math.sin(a)*r*.4, z+R*.4*(1-d*.6)), (x+math.cos(a)*r*.8, y+math.sin(a)*r*.8, z+R*(.75-.45*d)), (x+math.cos(a)*r+math.cos(b)*R*.16, y+math.sin(a)*r+math.sin(b)*R*.16, z+R*(.78-.6*d))]; B(gloss(), True).add(tube(p, R*.055, 6, R*.04), jit(c, .08)); B(gloss(), True).add(tr(ball(R*.07, 7), *p[-1]), mix(c, '#ffffff', .6))
    sol(x, y, R*.7) if choca else None
def estrella(x, y, R, c, a=0): p = star(x, y, R, R*.36, 5, a).buffer(R*.14).buffer(-R*.04); z = gz(x, y); slab(p, z-2, z+R*.22, c, cera(), b=R*.12); [B(gloss(), True).add(tr(ball(R*.05, 7), x+math.cos(a-math.pi/2+i*TAU/5)*R*t, y+math.sin(a-math.pi/2+i*TAU/5)*R*t, z+R*.22), mix(c, '#ffffff', .6)) for i in range(5) for t in (.2, .42, .62, .82)]
def algas(x, y, n, s=1, c=('#1f7a5a', '#4fc07a', '#17594a')): X, Y = x+NR.normal(0, 17*s, n), y+NR.normal(0, 13*s, n); z = M.hf(X, Y); k = z > -30; cl = np.array([lin(q) for q in c])[NR.integers(0, 3, n)]; hierba(X[k], Y[k], cl[k], (30*s, 58*s), 4.2*s, z[k], 1.9)
# ---------------------------------------------------------------- la ciudad de los anillos
def canal(): return water('orical', '#0a7a8a', '#6affe0', '#ffffff', scale=2.4, wave=.3)
def ciudad():
    x, y = CI; seed(3); FU = FOSA.buffer(10); PUE = unary_union([sbox(x-560, y-44, x+560, y+44), sbox(x-44, y-560, x+44, y+560)]); PZ = [(210, 296), (440, 530)]
    for r0, r1, n, c in ((150, 208, 30, PO), (298, 366, 44, PI), (368, 438, 48, PO), (532, 590, 58, PI), (592, 650, 62, PO), (652, 706, 66, PI)):
        for i in range(n):
            a0, a1 = i*TAU/n, (i+1)*TAU/n; m = (a0+a1)/2; far = (r1 > 560)*max(0, fnoise(np.array([x+math.cos(m)*r1]), np.array([y+math.sin(m)*r1]), .006, 4)[0]+.12)
            if RNG.random() < far*1.6+.015 or FU.contains(Point(x+math.cos(m)*r1, y+math.sin(m)*r1)): continue
            B(stone()).add(tr(prism(sector(0, 0, r0+1.5, r1-1.5, a0+1.6/r1, a1-1.6/r1, 5), -8, 3+RNG.uniform(-1, 1.6), 2.2), x, y, 0), pick(c, .07))
    for r0, r1 in PZ:
        q = circle(x, y, r1, 90).difference(circle(x, y, r0, 80)); lago(q, canal(), 'cueva', z=-9, orilla=None, corte=17, prof=26, puentes=PUE); B(glow(1.2), True).add(tr(torus(r1-3, 2, 120, 7), x, y, -5), '#6affe0'); B(glow(1.2), True).add(tr(torus(r0+3, 2, 100, 7), x, y, -5), '#6affe0')
        for a in (0, 90, 180, 270):   # puentes curvos sobre los canales
            m = (r0+r1)/2; px, py = pol(m, a, x, y)
            def en():
                for i in range(7): u = -54+i*18; [B(stone()).add(tr(cbox(17, 21, 10, 1.8), u, -31.5+j*21, 6*math.cos(u/54*1.4)-6), pick(PO, .06)) for j in range(4)]
                for s in (-1, 1): [B(stone()).add(tr(cbox(17, 9, 15, 2), -54+i*18, s*47, 4*math.cos((-54+i*18)/54*1.4)-2), pick(PI, .06)) for i in range(7)]; [B(gold(), True).add(tr(ball(6.4, 14), u, s*47, 20), OR) for u in (-58, 58)]
            grupo(en, px, py, 0, rd(a))
        luz(x, y, r1, '90,255,225', .04)
    [lamp(*pol(r, a, x, y), 30, '#6affe0', 8, 24) for r in (253, 485) for a in range(45, 360, 90)]
    # palacio: cúpula de nácar con nervios de oro y tridente
    ringstones(x, y, 112, 152, 26, 0, 10, PO, b=3); ringstones(x, y, 90, 122, 22, 8, 12, PI, b=3); [columna(*pol(118, a, x, y), 9, 74, PO, OR, False, 10) for a in range(0, 360, 24)]; B(gloss(), True).add(tr((ball(98, 60, True)[0]*np.array([1, 1, .72]), ball(1, 60, True)[1]), x, y, 78), '#3fb8c0')
    for i in range(12): a = i*TAU/12; B(gold(), True).add(tube([(x+math.cos(a)*98.6*math.cos(t), y+math.sin(a)*98.6*math.cos(t), 78+71*math.sin(t)) for t in np.linspace(0, 1.5, 12)], 2.4, 7), OR)
    [B(gloss(), True).add(tr((ball(1, 14)[0]*np.array([9, 6, 2.6]), ball(1, 14)[1]), x+math.cos(a)*98*math.cos(t), y+math.sin(a)*98*math.cos(t), 79+71*math.sin(t), rot=a), ['#ffb8a8', '#fff0e0'][k % 2]) for k, t in enumerate((.35, .75, 1.08)) for a in np.linspace(.26, .26+TAU, 13)[:-1]]; B(gold(), True).add(tr(lathe([(20, 0), (22, 5), (14, 9), (10, 20), (13, 26), (.4, 34)], 26), x, y, 146), OR); slab(mover(simbolo('tridente'), x, y, 0, 1.35), 176, 184, '#ffd97a', gold(), b=2); sol(x, y, 132); luz(x, y, 170, '120,255,230', .08); lamp(x, y+40, 240, '#bffff0', 12, 30)
    # casas de cúpula, columnas y estatuas en los anillos de tierra
    R_ = random.Random(8)
    for i, (r, a) in enumerate([(368, 24), (368, 64), (368, 112), (368, 158), (368, 204), (368, 246), (368, 294), (368, 338), (616, 18), (616, 36), (616, 104), (616, 140), (616, 162), (616, 196), (616, 214), (616, 232), (616, 254), (616, 284), (616, 322), (616, 342)]):
        px, py = pol(r, a, x, y)
        if any(math.hypot(px-u, py-v) < 142 for u, v in ALTS) or FOSA.distance(Point(px, py)) < 70: continue
        cupula(px, py, R_.uniform(40, 52), ['#e8705f', '#3fb8c0', '#e0a040', '#8a7ae0'][i % 4], rd(a+180), i % 5 == 3)
    for a in (45, 135, 225, 315): px, py = pol(368, a+1, x, y); estatua(px, py, 1.5, rd(a), '#a8c8c0', cosa=['tridente', 'copa', 'lira', 'escudo'][a//90], ped=PI)
    for i in range(20):   # muralla exterior, caída a trozos
        a = 9+18*i; px, py = pol(728, a, x, y)
        if fnoise(np.array([px]), np.array([py]), .004, 12)[0] > .16 or abs((a+45) % 90-45) < 10 or any(math.hypot(px-u, py-v) < 130 for u, v in ALTS): rota(px, py, 15, 24, PI, rd(a), 1) if i % 2 else None; continue
        q = sector(x, y, 708, 744, rd(a-7.6), rd(a+7.6), 7); slab(q, -6, 40, PI[1], stone(), b=3); ashlar(q.buffer(-3), 16, 22, 40, 38, 8, PI, b=2); [sol(*pol(726, b, x, y), 21) for b in (a-6, a-2, a+2, a+6)]; [algas(px, py, 7, .7)]
def cupula(x, y, r, c, a, rota_=False):
    z = 0; ringstones(x, y, r*.72, r*1.08, max(9, int(r/3.4)), z-2, 26, PO, b=3); m = gloss(); q = ball(1, 40, True); V = q[0]*np.array([r*.94, r*.94, r*.74]); F = q[1]
    if rota_: cen = np.array([np.mean(V[list(f)], 0) for f in F]); k = cen[:, 0]*math.cos(1)+cen[:, 1]*math.sin(1) < r*.24+4*np.sin(cen[:, 2]*.5); F = [f for f, o in zip(F, k) if o]; slab(circle(x, y, r*.8, 30), 0, 6, '#1c3c40', stone(), b=1)
    B(m, True).add(tr((V, F), x, y, z+24), c)
    if not rota_:
        [B(gold(), True).add(tube([(x+math.cos(b)*r*.945*math.cos(t), y+math.sin(b)*r*.945*math.cos(t), z+24+r*.745*math.sin(t)) for t in np.linspace(0, 1.5, 9)], 1.5, 6), OR) for b in np.linspace(0, TAU, 9)[:-1]]; B(gloss(), True).add(tr(ball(7, 16), x, y, z+27+r*.74), '#fdf6ff'); B(soil()).add(tr(cbox(14, 22, 26, 2), x+math.cos(a)*r*.98, y+math.sin(a)*r*.98, 0, rot=a), '#0a2428')
    sol(x, y, r*1.04)
def plaza():   # mosaico del pulpo, a la salida de la ciudad, levantado por las raíces del coral
    x, y = 1600, 1500; R = 250; seed(6); q = irreg(circle(x, y, R, 60), -26, 14, 12, 60); 
    for r0, r1, n, c in ((206, 244, 44, PI), (190, 204, 60, ['#2a8a94', '#35a0a4'])):
        for i in range(n): p = sector(x, y, r0+1, r1-1, i*TAU/n+.008, (i+1)*TAU/n-.008, 4).intersection(q); [B(stone()).add(prism(u, -6, 2.6+RNG.uniform(-.8, 1), 1.6), pick(c, .08)) for u in polys(p) if u.area > 60]
    slab(circle(x, y, 189, 80), -8, 1, '#123f56', gloss(), b=1); cu = []
    for i in range(8): a = i*TAU/8+.2; s = 1 if i % 2 else -1; L = suave([(x+math.cos(a+s*b)*r, y+math.sin(a+s*b)*r) for r, b in ((34, 0), (80, .16), (124, -.1), (158, .12), (166, .44), (142, .5), (132, .36))], 8); P_ = list(L.coords); cu.append(unary_union([Point(p).buffer(17*(1-j/len(P_))**.8+3) for j, p in enumerate(P_)])); [slab(circle(p.x, p.y, 4.4*(1-t)+1.4, 12), 3, 5, '#ffd8c8', gloss(), b=.4) for t in np.linspace(.12, .9, 9) for p in [L.interpolate(t, normalized=True)]]
    slab(unary_union(cu+[circle(x, y, 46)]).buffer(2.6), 0, 2.6, OR, gold(), b=.5); slab(unary_union(cu+[circle(x, y, 46)]), 0, 4, '#e8604f', gloss(), b=.8); slab(shapely.affinity.scale(circle(x, y-6, 58, 40), .86, 1), 3, 9, '#f07a64', gloss(), b=3); [(slab(shapely.affinity.scale(circle(x+q*19, y+8, 13, 26), 1, 1.2), 8, 11, '#fff4e4', gloss(), b=.6), slab(shapely.affinity.scale(circle(x+q*17, y+11, 5.6, 20), 1, 1.5), 10, 12.4, '#12202c', gloss(), b=.4)) for q in (-1, 1)]; [slab(circle(x+u, y+v, r, 14), 8, 10.4, '#ffb09a', gloss(), b=.4) for u, v, r in ((-14, -34, 6), (8, -42, 4.6), (20, -28, 5), (-2, -22, 3.6))]; [slab(circle(x+a, y+b, r, 14), -2, 2.4, c, gloss(), b=.3) for a, b, r, c in ((150, -90, 5, '#8ff0ff'), (-160, 70, 4, '#8ff0ff'), (30, 174, 5, '#8ff0ff'), (-80, -160, 4, '#8ff0ff'))]
    M.CAM.append(q); [columna(x+u, y+v, 17, h, PI) if h > 50 else rota(x+u, y+v, 17, h, PI, .7*u, 2) for u, v, h in ((-286, -110, 96), (-286, 110, 30), (288, -120, 26), (292, 100, 90), (-120, -300, 34), (120, -300, 88))]
# ---------------------------------------------------------------- la fosa y sus pasos
def fosa():
    seed(9); e = FOSA.boundary; libre_ = PTE.buffer(20)
    for g in polys(FOSA):
        L = g.exterior
        for i in range(int(L.length/24)):
            p = L.interpolate(i*24+RNG.uniform(-5, 5))
            if not libre_.contains(p) and SB.buffer(30).contains(p): s = RNG.uniform(14, 34); B(stone()).add(tr(rock(s, .8), p.x, p.y, gz(p.x, p.y)*0-3, rot=RNG.uniform(0, 6)), pick(['#3f6a70', '#547f80', '#2f5560'], .1))
    B_ = PTE.buffer(10); shapely.prepare(B_); g = FOSA.buffer(-24)
    while not g.is_empty: [DATA['agua'].append([round(c[0]), round(c[1]), 28]) for h in polys(g) for ring in (h.exterior, *h.interiors) for c in ring.segmentize(46).coords if not B_.contains(Point(c[:2]))]; g = g.buffer(-44)
    for i, (x, y) in enumerate(dispersa(FOSA.buffer(-44).intersection(SB), 130, 40, 5)): z = -330-RNG.uniform(0, 200); c = RNG.choice(['#4affe0', '#7a8aff', '#ff6ad0', '#4ad0ff']); B(glow(5), True).add(tr(ball(RNG.uniform(3, 8), 8), x, y, z), c)
    for i in range(16): p = FL.interpolate((i+.5)/16, normalized=True); lamp(p.x, p.y, -330, ['#2affd8', '#3a7aff'][i % 2], 40, 40); luz(p.x, p.y, 200, ['60,255,220', '90,140,255'][i % 2], .08)
    R_ = suave([(3300, 900), (2660, 1230), (2380, 1540), (2060, 1960), (1240, 2070), (860, 2150), (480, 2640), (330, 3300)]); [B(glow(4), True).add(tube([(p[0]+RNG.uniform(-9, 9), p[1]+RNG.uniform(-9, 9), -560) for p in list(R_.coords)[k::1]], 7-k*2, 7), ['#3affe0', '#6a9aff'][k]) for k in (0, 1)]
    for x, y, a, k in PAS:
        ca, sa = math.cos(rd(a)), math.sin(rd(a)); [[DATA['agua'].append([round(x+ca*u-sa*v, 1), round(y+sa*u+ca*v, 1), 10]) for u in np.arange(-150, 151, 17) for p in [Point(x+ca*u-sa*v, y+sa*u+ca*v)] if FOSA.buffer(6).contains(p)] for v in (-55, 55)]; dict(columna=p_columna, ballena=p_ballena, arco=p_arco)[k](x, y, rd(a))
def p_columna(x, y, a):   # columna colosal tumbada de lado a lado
    def en():
        for i, (u, L) in enumerate(((-150, 118), (-26, 118), (98, 118))): q = estria(56, 20, .12); V, F = prism(q, 0, L, 3); V = V.copy(); V = np.c_[V[:, 2]+u-L*.38, V[:, 0], V[:, 1]]; V[:, 2] = np.minimum(V[:, 2], 26+1.5*np.sin(V[:, 1]*.5))-22; B(stone()).add((V, [f[::1] for f in F]), PO[i % 3])
        B(stone()).add(tr(cbox(36, 132, 30, 5), 218, 0, -16), PO[0]); [B(stone(), True).add(tube([(204, s*66, -4), (238, s*66, -4)], 21, 16), PO[1]) for s in (-1, 1)]; B(gold(), True).add(tr(tr(torus(57, 5, 40, 8), tilt=('Y', math.pi/2)), 192, 0, -28), OR)
    grupo(en, x, y, 0, a); ca, sa = math.cos(a), math.sin(a); [sol(x+ca*222-sa*v, y+sa*222+ca*v, 20) for v in (-66, 66)]
def p_ballena(x, y, a):   # el esqueleto de una ballena hace de puente: se camina por el lomo
    c = '#e8e6d2'; m = stone()
    def en():
        for i in range(19): u = -215+i*23; w = 34+8*math.sin(i/18*math.pi); B(m, True).add(tr((ball(1, 16)[0]*np.array([12.6, w, 13]), ball(1, 16)[1]), u, 0, -9), c); B(m, True).add(tr(cbox(15, w*1.2, 7, 3), u, 0, -1), jit(c, .04)); [B(m, True).add(tr(tr(lathe([(7, 0), (4, 12), (1, 22)], 8), tilt=('X', -s*1.45)), u, s*w*.8, -6), c) for s in (-1, 1)]
        for i in range(11):
            u = -130+i*27
            for s in (-1, 1): L = 88+28*math.sin((i+1)/12*math.pi); B(m, True).add(tube(cur([(u, s*40, -8), (u+6, s*(L*.72), 6), (u+14, s*L, -30), (u+20, s*L*.86, -92)]), 6.4, 9, 3), c)
        for u, v, z, a_, b, h in ((300, 0, 8, 88, 58, 30), (352, 0, 0, 66, 36, 22)): el(u, v, z, a_, b, h, c, m)
        for s in (-1, 1): B(m, True).add(tube(cur([(270, s*62, 0), (350, s*78, -2), (440, s*42, -2), (486, s*10, 0)]), 13, 12, 7), c); el(296, s*40, 24, 21, 15, 14, '#17363c'); [B(m, True).add(tr(tr(lathe([(3, 0), (.4, 13)], 6), tilt=('X', s*1.3)), 356+i*18, s*(68-i*8), 2), '#fffbe8') for i in range(7)]
        for i in range(9): B(m, True).add(tr((ball(1, 12)[0]*np.array([10-i*.7, 22-i*2, 10-i*.8]), ball(1, 12)[1]), -236-i*19, 5*math.sin(i*.7), -4), c)
        el(-420, 8, -2, 16, 44, 7, c, m)
    grupo(en, x, y, 2, a); ca, sa = math.cos(a), math.sin(a); f = lambda u, v: (x+ca*u-sa*v, y+sa*u+ca*v); [sol(*f(u, v), r) for u, v, r in ((300, 0, 56), (352, 0, 46), (410, 40, 20), (410, -40, 20), (456, 26, 16), (456, -26, 16))]
def p_arco(x, y, a):   # puente natural de roca, con coral en los bordes
    q = mover(irreg(rrect(-236, -66, 236, 66, 40), -10, 10, int(x), 46), x, y, a); slab(q, -150, -4, '#4f7a7c', stone(), b=12); g = q.buffer(-6); shapely.prepare(g); x0, y0, x1, y1 = q.bounds; terrain(x0, y0, x1, y1, 7, lambda X, Y: -3+fnoise(X, Y, .03, 6)*5, lambda X, Y, Z: ramp(np.clip(.5+fnoise(X, Y, .03, 2)*.7, 0, 1), [(0, '#5a8f88'), (1, '#b8ccaa')]), stone(), mask=lambda X, Y: shapely.contains_xy(g, X, Y)); ca, sa = math.cos(a), math.sin(a); seed(int(x))
    for i in range(16): u = -190+i*25; s = 1 if i % 2 else -1; px, py = x+ca*u-sa*s*58, y+sa*u+ca*s*58; B(stone()).add(tr(rock(RNG.uniform(10, 18), .9), px, py, 0, rot=i), pick(['#547f80', '#3f6a70'], .1)); anemona(px, py, RNG.uniform(10, 15), RNG.choice(CORAL)) if i % 3 == 0 else None
# ---------------------------------------------------------------- arrecife
def galeon():   # galeón partido en dos, con el tesoro desparramado
    x, y = 2660, 2000; a = -.62; W_ = ['#7a5a40', '#6a4c36', '#8c6a4c']; seed(14)
    casco = Polygon([(-330, -74), (-250, -104), (0, -112), (170, -98), (290, -52), (350, 0), (290, 52), (170, 98), (0, 112), (-250, 104), (-330, 74)])
    corte = lambda s: Polygon([(0, -200), (s*600, -200), (s*600, 200), (0, 200), (s*26, 130), (-s*18, 80), (s*30, 30), (-s*10, -20), (s*24, -70), (-s*14, -120)])
    def mitad(s, dx, dy, r):
        q = casco.intersection(corte(s)); F_ = [casco.buffer(-i*7).intersection(corte(s).buffer(-i*5)) for i in range(4)]
        def en():
            for i in range(5): slab(q.buffer(-26+i*6.6), -20+i*13, -4+i*13, W_[i % 3], wood(), b=3)
            slab(q.difference(q.buffer(-13)), 44, 74, W_[1], wood(), b=3); slab(q.difference(q.buffer(-5)), 72, 80, '#c89a4a', wood(), b=1.4); d = q.buffer(-14); x0, y0, x1, y1 = d.bounds
            for i, v in enumerate(np.arange(y0, y1, 15)):
                for j, u in enumerate(np.arange(x0-(i % 3)*30, x1, 92)):
                    p = d.intersection(sbox(u+.8, v+.8, u+91, v+14))
                    if RNG.random() < .16 or p.is_empty or p.area < 90: continue
                    [slab(g, 44, 50+RNG.uniform(-1, 1), pick(['#a87f58', '#967050', '#b98f66'], .08), wood(), b=1) for g in polys(p)]
            slab(d, 14, 20, '#1c2a2c', wood(), b=1)
            if s < 0:
                slab(sbox(-316, -76, -190, 76), 56, 92, W_[2], wood(), b=3); [slab(sbox(-314, -74+i*15, -192, -61+i*15), 91, 96, pick(['#a87f58', '#967050'], .08), wood(), b=1) for i in range(10)]; [B(wood()).add(tr(cbox(6, 6, 18, 1), -194, v, 94), '#c89a4a') for v in range(-70, 80, 20)]; B(wood(), True).add(tube([(-194, -74, 114), (-194, 74, 114)], 4, 8), '#c89a4a'); B(wood(), True).add(tr(tr(torus(20, 3, 26, 7), tilt=('Y', 1.2)), -214, 0, 118), '#8a5a34'); [B(glow(1.4)).add(tr(cbox(4, 22, 20, 1), -330, v, 60), '#6affd8') for v in (-44, 0, 44)]
            else: B(wood(), True).add(tube([(320, 0, 70), (452, 0, 112)], 10, 10, 5), W_[2]); slab(sbox(90, -30, 160, 30).difference(sbox(96, -24, 154, 24)), 48, 58, W_[1], wood(), b=1); slab(sbox(96, -24, 154, 24), 48, 51, '#0c1a1c', wood(), b=.4)
        ca, sa = math.cos(a), math.sin(a); cx, cy = x+ca*dx-sa*dy, y+sa*dx+ca*dy; grupo(en, cx, cy, -6, a+r); solmasa(mover(q, cx, cy, a+r), 28)
    mitad(-1, -52, 10, .06); mitad(1, 58, -26, -.16)
    f = lambda u, v: (x+math.cos(a)*u-math.sin(a)*v, y+math.sin(a)*u+math.cos(a)*v)
    for (u, v), (u2, v2), r in (((-110, 40), (-60, 390), 13), ((130, 0), (250, -360), 12)): p, q = f(u, v), f(u2, v2); B(wood(), True).add(tube([(*p, 76), (*q, 10)], r, 12, r*.7), W_[2]); solpath([f(u+(u2-u)*t, v+(v2-v)*t) for t in (.42, 1)], 13, 20); m = f(u+(u2-u)*.7, v+(v2-v)*.7); B(wood(), True).add(tube([(m[0]-90*math.cos(a), m[1]-90*math.sin(a), 34), (m[0]+90*math.cos(a), m[1]+90*math.sin(a), 30)], 6, 9), W_[0]); V = [(m[0]+math.cos(a)*(-84+i*21)-math.sin(a)*(j*17+4*math.sin(i*1.3+j))*(1 if v2 > 0 else -1), m[1]+math.sin(a)*(-84+i*21)+math.cos(a)*(j*17+4*math.sin(i*1.3+j))*(1 if v2 > 0 else -1), 30-j*5+4*math.sin(i*1.7+j*.8)) for i in range(9) for j in range(6)]; ff = [[i*6+j, i*6+j+1, (i+1)*6+j+1, (i+1)*6+j] for i in range(8) for j in range(5) if (i*3+j*5) % 11 > 1]; B(cloth(), True).add((np.array(V), ff), '#d8d4c0'); B(cloth(), True).add((np.array(V)-np.array([0, 0, .5]), [g[::-1] for g in ff]), '#d8d4c0')
    cx, cy = f(10, 150); [B(gold(), True).add(tr(tr(cyl(RNG.uniform(4, 6), 1.8, 14, .4), tilt=('X', RNG.uniform(-.7, .7))), cx+RNG.gauss(0, 34), cy+RNG.gauss(0, 24), gz(cx, cy)+RNG.uniform(1, 7)), pick([OR, '#f4cc6a'])) for _ in range(230)]; [B(gloss(), True).add(tr(rock(RNG.uniform(4, 7), .9, .1), cx+RNG.gauss(0, 30), cy+RNG.gauss(0, 20), gz(cx, cy)+6), RNG.choice(['#e0304a', '#3ad08a', '#4a8aff', '#fdf6ff'])) for _ in range(26)]
    for u, v, r in ((-50, 170, .4), (70, 178, -.3)): p = f(u, v); grupo(lambda: (B(wood()).add(tr(cbox(46, 32, 20, 2)), '#6a4226'), B(gold()).add(tr(cbox(50, 7, 21, 1)), OR), B(wood(), True).add(tr(tr(cbox(46, 30, 8, 5), tilt=('X', 1.1)), 0, -22, 26), '#7a4f30'), [B(gold(), True).add(tr(ball(4, 8), RNG.uniform(-18, 18), RNG.uniform(-12, 12), 21), OR) for _ in range(26)]), *p, gz(*p), a+r); sol(*p, 25)
def almeja():   # la almeja gigante y su perla
    x, y = 2130, 2660; m = gloss(); n = 80
    for s, inc in ((1, .02), (-1, -.5)):
        V, F, K = [], [], []; k = 11
        for i in range(n+1):
            t = i/n*math.pi; w = 1+.085*math.cos(t*18)
            for j in range(k): r = j/(k-1); R = 176*r*(1+(w-1)*r**2); V.append((math.cos(t)*R, math.sin(t)*R*.92, 44*(1-(1-r)**2)*0+36*r**2.4+6*math.cos(t*18)*r)); K.append(lin(['#d8a8e0', '#f4e0ea'][int(r*9) % 2])*(1.1-.35*(1-r)))
        for i in range(n): F += [[i*k+j, (i+1)*k+j, (i+1)*k+j+1, i*k+j+1] for j in range(k-1)]
        P_ = np.array(V); al = inc if s > 0 else .62; Q = P_.copy()
        if s < 0: Q[:, 1] = -P_[:, 1]*math.cos(al)-P_[:, 2]*math.sin(al)*.4; Q[:, 2] = P_[:, 1]*math.sin(al)+P_[:, 2]*.6; F2 = [g[::-1] for g in F]
        else: F2 = F
        B(m, True).add(tr((Q, F2), x, y, 6), np.array(K)); B(m, True).add(tr((Q-np.array([0, 0, 7]), [g[::-1] for g in F2]), x, y, 6), np.array(K)*.55)
    q = Polygon([(x+math.cos(t)*(128+9*math.sin(t*14)), y+8+math.sin(t)*(96+8*math.sin(t*13))*.86) for t in np.linspace(0, math.pi, 80)]+[(x+math.cos(t)*112, y-6-math.sin(t)*26) for t in np.linspace(math.pi, 0, 20)]).buffer(0); slab(q, 16, 27, '#c8508a', gloss(), b=7); slab(q.buffer(-20), 22, 32, '#ff9ac4', gloss(), b=6); B(gloss(), True).add(tr(ball(40, 44), x, y+34, 62), '#fff4fb'); B(glow(.35), True).add(tr(ball(39, 30), x, y+34, 62.6), '#ffe8fa') if False else None; lamp(x+14, y+50, 170, '#ffe0f8', 16, 24); luz(x, y+34, 190, '255,220,250', .12); DATA['perla'] = [x, y+34]; solmasa(circle(x, y, 172), 34); sol(x, y, 120); [B(gloss(), True).add(tr(ball(RNG.uniform(5, 10), 14), x+RNG.uniform(-190, 190), y+RNG.uniform(176, 214), 6), '#fdf6ff') for _ in range(11)]
def fumarolas():   # chimeneas negras con fuego dentro y gusanos de tubo
    x, y = 1270, 2790; seed(17); slab(irreg(circle(x, y, 210, 34), -36, 34, 3, 60), -14, .5, '#33474a', stone(), b=4); hum = []
    for i, (u, v, r, h) in enumerate(((0, 0, 52, 130), (110, 40, 38, 90), (-100, 60, 42, 100), (50, -110, 34, 80), (-80, -90, 30, 64), (150, -70, 26, 50), (10, 130, 32, 60))):
        for k in range(7): t = k/6; R = r*(1-.52*t); B(stone(), True).add(tr(rock(R*1.05, .5, .16), x+u+RNG.uniform(-4, 4), y+v+RNG.uniform(-4, 4), h*t*.9, rot=RNG.uniform(0, 6)), pick(['#2a2f36', '#3a3f44', '#4a4640'], .08))
        B(stone(), True).add(tr(lathe([(r*.56, h*.74), (r*.5, h), (r*.36, h+3), (r*.32, h-14)], 18, False), x+u, y+v), '#3a3438'); B(glow(4.5)).add(tr(cyl(r*.33, 3, 16, .4), x+u, y+v, h-12), '#ff7a2a'); lamp(x+u, y+v, h+26, '#ff8a3a', 8, 12); sol(x+u, y+v, r*.95); luz(x+u, y+v, 120, '255,140,60', .3); hum.append([x+u, y+v])
        for _ in range(9): a = RNG.uniform(0, TAU); d = r+RNG.uniform(8, 26); px, py = x+u+math.cos(a)*d, y+v+math.sin(a)*d; hh = RNG.uniform(16, 34); B(cloth(), True).add(tube([(px, py, 0), (px+3, py+2, hh)], 3.2, 8), '#f0ecdc'); B(cloth(), True).add(tr(lathe([(1.6, 0), (4.6, 4), (4, 10), (.5, 13)], 9), px+3, py+2, hh-1), '#e8344a')
    DATA['humo'] = hum; lav = [suave([(x-20, y-30), (x-50, y-130), (x-130, y-170)]), suave([(x+30, y+40), (x+80, y+120), (x+60, y+190)]), suave([(x+40, y-20), (x+140, y+0), (x+196, y+50)])]; [slab(l.buffer(4.6), -3, 1.6, '#ff7a24', glow(3), b=.3) for l in lav]
def coloso():   # la estatua gigante del dios, derribada: cabeza, mano y tridente
    m = mat('piedrav', .8, noise=.18, nscale=3, bump=.5, bscale=14, ao=.7); c = '#9cc4bc'; c2 = '#b4d4c8'; x, y = 2330, 400
    def cab():
        el(0, 0, 40, 112, 92, 64, c, m); el(70, 0, 48, 62, 66, 44, c2, m); el(118, 0, 80, 32, 13, 13, c2, m) if False else None
        # cara mirando al cielo: la barbilla hacia +x
        el(20, 0, 78, 74, 62, 34, c2, m); el(34, 0, 112, 26, 11, 13, c2, m); el(50, 0, 116, 11, 15, 10, c2, m); [el(2, s*25, 104, 9, 15, 6, '#e8f4ea', m) for s in (-1, 1)]; [el(2, s*25, 108, 5, 6, 3.4, '#2a4a50', m) for s in (-1, 1)]; [B(m, True).add(tube(cur([(-12, s*8, 112), (-20, s*26, 110), (-12, s*46, 98)]), 6, 9), '#6f9a94') for s in (-1, 1)]; el(74, 0, 102, 6, 18, 5, '#7aa49c', m)
        for i in range(17): t = (i-8)/8; [B(m, True).add(tube(cur([(66+k*16-abs(t)*22, t*54, 92-k*8), (108+k*18-abs(t)*30, t*62+6*math.sin(i+k), 74-k*12), (160+k*14-abs(t)*62, t*50+9*math.sin(i*1.7), 34-k*6)]), 9.4, 9, 3), ['#7fb0a8', '#9cc8bc', '#6a9c96'][(i+k) % 3]) for k in range(2)]
        for i in range(19): t = -1.45+i*2.9/18; B(m, True).add(tube(cur([(-44*math.cos(t)-10, 70*math.sin(t), 100), (-104*math.cos(t)-8, 96*math.sin(t), 70), (-138*math.cos(t)+0, 128*math.sin(t)+9*math.sin(i), 14)]), 11, 9, 4), ['#7fb0a8', '#9cc8bc', '#6a9c96'][i % 3])
        for i in range(9): t = -1.2+i*.3; q = 96*math.cos(t), 84*math.sin(t); B(gold(), True).add(tr(tr(lathe([(9, 0), (6, 24), (.6, 52 if i % 2 == 0 else 34)], 6), tilt=('Y', -1.1)), -q[0]*.66-6, q[1]*.86, 92, rot=t*-.9), OR)
    grupo(cab, x, y, -10, .5, 1.05); solmasa(mover(shapely.affinity.scale(circle(20, 0, 128), 1.15, .92), x, y, .5), 32)
    def mano(): el(0, 0, 20, 56, 50, 30, c2, m); [B(m, True).add(tube(cur([(34, -36+i*24, 26), (78, -40+i*26, 44), (92, -34+i*23, 22)]), 13, 12, 9), c) for i in range(4)]; B(m, True).add(tube(cur([(-6, 44, 26), (26, 76, 36), (60, 66, 30)]), 14, 12, 10), c); B(m, True).add(tube([(-40, 0, 16), (-120, 6, -4)], 38, 18, 44), c)
    grupo(mano, 2060, 660, -4, -.4, .95); sol(2060, 660, 62); sol(2000, 690, 48); sol(2110, 640, 48)
    P_ = [(2170, 790), (2700, 420)]; a = math.atan2(P_[1][1]-P_[0][1], P_[1][0]-P_[0][0])
    def tri(): B(gold(), True).add(tube([(0, 0, 8), (520, 0, 10)], 11, 14), '#c8a04a'); [B(gold(), True).add(tr(tr(torus(13, 4, 26, 7), tilt=('Y', math.pi/2)), u, 0, 9), OR) for u in (60, 180, 300, 470)]; slab(mover(unary_union([Polygon([(0, -14), (60, -10), (140, -16), (190, 0), (140, 16), (60, 10), (0, 14)]), *[Polygon([(0, s*6), (6, s*50), (60, s*78), (120, s*72), (170, s*56), (112, s*52), (60, s*56), (30, s*36), (26, s*6)]) for s in (-1, 1)]]), 516, 0), 2, 20, OR, gold(), b=6)
    grupo(tri, *P_[0], 0, a); solpath(P_, 13, 22); [sol(P_[0][0]+math.cos(a)*u-math.sin(a)*v, P_[0][1]+math.sin(a)*u+math.cos(a)*v, 24) for u, v in ((540, -40), (540, 40), (600, -62), (600, 62), (600, 0), (660, 0))]
def arrecife():
    for x, y in ALTS: alt(x, y)
    obs = unary_union([FOSA.buffer(56), circle(*CI, 770), circle(1600, 1500, 330), PTE.buffer(60), BOR.buffer(10), *[circle(x, y, 128) for x, y in ALTS], *[circle(q[0], q[1], q[2]+34) for q in DATA['sol']]]); reg = SB.difference(obs); SE = shapely.box(0, 0, 3200, 3200); seed(23)
    for i, (x, y) in enumerate(dispersa(reg, 84, 96, 9, 60)):
        s = FL.project(Point(x, y)); q = FL.interpolate(s); sur = y > q.y or (x > 2400 and y > 1300); k = i % 9; c = CORAL[(i*3) % 7]; R = RNG.uniform(34, 62)*(1 if sur else .8)
        if not sur and k in (0, 3, 6): [rota, columna][k == 3](x, y, 17, RNG.uniform(30, 90), PI); algas(x+20, y+10, 10, .8); continue
        if k in (0, 4): ramas(x, y, R*1.15, c, i)
        elif k in (1, 5): cerebro(x, y, R, c)
        elif k in (2, 7): mesa_c(x, y, R*1.05, c, i)
        elif k == 3: [esponja(x+u, y+v, s_, c_, 6, i) for u, v, s_, c_ in ((0, 0, 1.35, c), (46, 24, .9, CORAL[(i+2) % 7]))]
        elif k == 6: copa(x, y, RNG.uniform(74, 100), 'k', i % 2, tronco=False); algas(x, y, 16, 1.2)
        else: anemona(x, y, R*.9, c, True); anemona(x+R*1.1, y+R*.3, R*.5, CORAL[(i+1) % 7])
        for _ in range(3): a = RNG.uniform(0, 6.28); u, v = x+math.cos(a)*R*1.5, y+math.sin(a)*R*1.4; (algas(u, v, 7, .8) if RNG.random() < .5 else ramas(u, v, RNG.uniform(13, 20), RNG.choice(CORAL), int(u), choca=False)) if not FOSA.buffer(14).contains(Point(u, v)) else None
    q = SB.buffer(-50).difference(unary_union([FOSA.buffer(20), circle(*CI, 756), circle(1600, 1500, 262), PTE.buffer(14), BOR, *[circle(x, y, 96) for x, y in ALTS], *[circle(a[0], a[1], a[2]+8) for a in DATA['sol']]])); shapely.prepare(q)
    for i, (x, y) in enumerate(dispersa(q, 300, 58, 12)):
        k = i % 8
        if k in (0, 1, 2): algas(x, y, RNG.randint(8, 18), RNG.uniform(.6, 1.1), RNG.choice([('#1f7a5a', '#4fc07a', '#17594a'), ('#7a2f5a', '#d8609a', '#5a2048'), ('#1f6a7a', '#4fc0c8', '#174a5a')]))
        elif k == 3: estrella(x, y, RNG.uniform(12, 22), RNG.choice(['#ff7a4a', '#ff5a7a', '#ffd05a', '#a86ae0']), RNG.uniform(0, 6))
        elif k == 4: anemona(x, y, RNG.uniform(9, 16), RNG.choice(CORAL))
        elif k == 5: s = RNG.uniform(8, 20); [B(stone()).add(tr(rock(s*u, .8), x+a*s, y+b*s, gz(x, y)+1, rot=RNG.uniform(0, 6)), pick(['#5a8488', '#7a9c98', '#466e74'], .1)) for u, a, b in ((1, 0, 0), (.6, 1.4, .3), (.4, -.8, 1.1))]
        elif k == 6: anfora(x, y, RNG.uniform(.8, 1.15), RNG.uniform(0, 6), '#b8764a')
        else: [B(gloss(), True).add(tr((ball(1, 14, True)[0]*np.array([7, 9, 5]), ball(1, 14, True)[1]), x+RNG.uniform(-22, 22), y+RNG.uniform(-16, 16), gz(x, y), rot=RNG.uniform(0, 6)), RNG.choice(['#ffd8c8', '#fff4e8', '#e0b8e0', '#c8e8e8'])) for _ in range(5)]
def bordes():
    seed(5); q = BOR.intersection(SB.buffer(60))
    for x, y in dispersa(q, 260, 46, 4): s = RNG.uniform(18, 46); B(stone()).add(tr(rock(s, .9), x, y, gz(x, y)-4, rot=RNG.uniform(0, 6)), pick(['#2f5a64', '#3f6f74', '#24464f', '#4f8482'], .1)); (algas(x, y, 9, 1.1) if RNG.random() < .3 else None)
    solmasa(BOR.intersection(SB.buffer(30)).buffer(6), 30)
def suelo_():
    CAM = unary_union(M.CAM); FM = Point(1270, 2790)
    def cf(X, Y, Z):
        n1, n2, n3 = fnoise(X, Y, .0035, 1), fnoise(X, Y, .02, 2), fnoise(X, Y, .08, 3, 2); w = np.sin((X*.5+Y*.85+60*fnoise(X, Y, .006, 8, 2))*.15); c = ramp(np.clip(.5+.5*n1+.2*n2+.07*w, 0, 1), [(0, '#2f6a7c'), (.4, '#5f9a98'), (.75, '#a3bda0'), (1, '#dcd6ae')])
        ca = np.clip(1-np.abs(fnoise(X, Y, .017, 41, 3))*4.6, 0, 1)**2.4+.6*np.clip(1-np.abs(fnoise(X, Y, .03, 47, 2))*5, 0, 1)**3; c = c*(1+.42*ca)[..., None]
        k = np.clip(sm(shapely.distance(IN_, shapely.points(X, Y))/34)+n2*.4, 0, 1)[..., None]; c = c*(1-k)+ramp(np.clip(.4+.6*n2+(Z-50)/260, 0, 1), [(0, '#17363f'), (.6, '#3a6a70'), (1, '#7aa89c')])*k
        f = np.clip(-Z/60, 0, 1)[..., None]; h = np.clip(-Z/560, 0, 1); c = c*(1-f)+ramp(np.clip(h+n3*.1, 0, 1), [(0, '#4a7f80'), (.25, '#1f5060'), (.6, '#0d2c44'), (1, '#050f24')])*f; g = (1-sm((np.hypot(X-1270, Y-2790)+n2*50-190)/110))[..., None]*.8; return c*(1-g)+lin('#33403f')*(1+.4*n3[..., None])*g
    terrain(-20, -20, 3220, 3220, 5, lambda X, Y: np.where(np.any([shapely.contains_xy(r, X, Y) for r in M.hoyos], 0), -M.hondo, M.hf(X, Y)), cf, mat('fondo', .88, noise=.1, nscale=4, bump=.35, bscale=40, ao=.4))
def paso_():   # los santuarios hacen de puente sobre el canal y nada pequeño cierra el paso a la franja de la fosa
    DATA['agua'] = [q for q in DATA['agua'] if not any(math.hypot(q[0]-x, q[1]-y) < q[2]+70 for x, y in ALTS[:3])]; DATA['sol'] = [q for q in DATA['sol'] if not (q[2] < 26 and math.hypot(q[0]-230, q[1]-2440) < 110)]
if __name__ == '__main__': correr('atlantida', [bordes, ciudad, plaza, fosa, galeon, almeja, fumarolas, coloso, arrecife, paso_, suelo_])
