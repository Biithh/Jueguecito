"""Reino Champiñón (3200×3200): circuito de karts con zebras, castillo de setas con foso, aldea de casitas seta, lago con islote, fortaleza de lava, colinas en terrazas, bosque de setas gigantes,
tuberías que se comunican y bloques sorpresa (estos dos los lleva el juego). Diseño propio.
python reino.py salida.png [escala] [muestras] [caja] · … piezas"""
from mapa import *
def hf(X, Y): return (7*fnoise(X, Y, .003, 25)+2*fnoise(X, Y, .012, 26))*np.clip((shapely.distance(PISR, shapely.points(X, Y))-20)/90, 0, 1)
mundo(3200, hf); M.sol = dict(sun=4.1, elev=49, az=-126, warm=(1, .93, .78), skyk=1.05)
PLA = (1600, 1600); CAS = (2560, 2480); ALD = (640, 2420); LAG = (640, 640); FOR = (2600, 620); BOS = (400, 1520); MOL = (2830, 1540); JAR = (1600, 500); MET = (1600, 2330)
CREMA = ['#f6ead0', '#ecdcbc', '#fdf4e0']; ROJ = '#e0382f'; PIED = ['#a9a294', '#918a7c', '#c0baac', '#7f796c']; HOJ = ['#2f7a34', '#4fa045', '#8fce5c']; LAD = ['#c8703a', '#b85f2e', '#d68248', '#a9552a']
PIS = LineString([(1600+math.cos(a)*r, 1600+math.sin(a)*r*.96) for a in np.linspace(0, TAU, 160) for r in [735+62*math.sin(a*3+.6)+42*math.sin(a*5+1.4)]]); PIS = LineString(list(PIS.coords)[:-1]+[PIS.coords[0]]); AN = 104
PISR = PIS.buffer(AN/2, join_style=1); shapely.prepare(PISR)
def pol(x, y, a, r): return x+math.cos(a)*r, y+math.sin(a)*r
CAM_ = [[(1600, 1420), (1590, 1200), (1610, 900), (1600, 700)], [(1450, 1500), (1240, 1370), (1000, 1100), (850, 860)], [(1750, 1500), (1980, 1330), (2240, 1060), (2420, 830)], [(1420, 1620), (1180, 1640), (860, 1560), (640, 1530)], [(1780, 1620), (2020, 1650), (2380, 1600), (2640, 1560)], [(1460, 1730), (1240, 1900), (980, 2120), (820, 2270), (735, 2345)], [(1740, 1730), (1960, 1920), (2160, 2110), (2330, 2270)], [(1600, 1780), (1610, 1980), (1600, 2160), (1600, 2700), (1600, 3230)]]
SEND = [suave(LineString(c)) for c in CAM_]; SEN = unary_union([s.buffer(34) for s in SEND]); shapely.prepare(SEN)
TUB = [(1130, 420), (2060, 380), (300, 1090), (2940, 1050), (1020, 1890), (2210, 1420), (300, 2060), (2960, 2050), (1020, 2900), (2240, 2760), (1330, 1160), (1880, 2060)]
BLO = [(1500, 560, 0), (1550, 560, 1), (1600, 560, 0), (1650, 560, 1), (1700, 560, 0), (1600, 440, 1), (640, 2420, 1), (1240, 1500, 1), (1290, 1500, 0), (1340, 1500, 1), (1900, 1440, 1), (1950, 1440, 0), (2000, 1440, 1), (1330, 1960, 1), (1870, 1890, 1), (900, 330, 1), (2300, 340, 1), (2900, 1250, 1), (300, 1800, 1), (1290, 2620, 1), (1340, 2620, 0), (1390, 2620, 1), (1810, 2620, 1), (1860, 2620, 0), (1910, 2620, 1), (980, 1330, 1), (2200, 1880, 1), (2950, 2300, 1), (330, 2860, 1), (2300, 2960, 1)]
def capucha(x, y, z, r, c, sd=1, h=.62, pintas='#fff8ea', n=9, borde='#f3e2c0'):   # sombrero de seta: cúpula abollada, labio por debajo y lunares de tamaños distintos
    m = mat('seta', .42, noise=.09, nscale=4, bump=.12, bscale=14, coat=.35, ao=.5); R = random.Random(sd); p1, p2 = R.uniform(0, 6), R.uniform(0, 6); nA, nR = 60, 14; f = lambda a: r*(1+.028*math.sin(3*a+p1)+.02*math.sin(5*a+p2)); V, C_ = [], []
    for j in range(nR+1):
        q = j/nR*math.pi/2
        for i in range(nA): a = i*TAU/nA; rr = f(a)*math.sin(q+.02 if j == 0 else q); V.append((x+math.cos(a)*rr, y+math.sin(a)*rr, z+r*h*math.cos(q)**.8)); C_.append(lin(c)*(1.14-.42*(j/nR)**2.2))
    F = [[j*nA+i, (j+1)*nA+i, (j+1)*nA+(i+1) % nA, j*nA+(i+1) % nA] for j in range(nR) for i in range(nA)]; B(m, True).add((np.array(V), F), np.array(C_)); B(m, True).add(tr(torus(r*.97, r*.055, 60, 8), x, y, z), borde)
    P_ = [(0, 0, .21)]+[(R.uniform(-.16, .16)+i*TAU/6+sd, R.uniform(.5, .62), R.uniform(.12, .19)) for i in range(6)]+[(R.uniform(-.1, .1)+i*TAU/n+sd*.7, R.uniform(.84, .92), R.uniform(.07, .13)) for i in range(n)]
    for a, d, s in P_:
        V = []; F = []; k = 20; cs, sn = math.cos(a), math.sin(a)
        for j, t in enumerate((0, .5, .86, 1.0)):
            for i in range(k): b = i*TAU/k; u = s*r*t*(1+.035*math.sin(2*b+a)); px, py = cs*d*r+math.cos(b)*u, sn*d*r+math.sin(b)*u; dd = min(.995, math.hypot(px, py)/r); V.append((x+px, y+py, z+r*h*(1-dd*dd)**.4+(1.8 if t < .9 else -.6)))
        F = [[j*k+i, (j+1)*k+i, (j+1)*k+(i+1) % k, j*k+(i+1) % k] for j in range(3) for i in range(k)]; B(m, True).add((np.array(V), F), pintas)
def casita(x, y, r, rot, c, sd=1):   # casa seta: tallo rechoncho, porche, ventanas redondas, chimenea torcida y jardincillo vallado
    z = gz(x, y); h = r*.72
    def en():
        B(stone(), True).add(lathe(cur([(r*.62, 0), (r*.7, r*.2), (r*.6, r*.5), (r*.58, h)], 2), 40), '#f4e6c8'); ringstones(0, 0, r*.68, r*.86, int(r/3), -4, 9, PIED, b=3); capucha(0, 0, h, r, c, sd); ix, iy = math.cos(2.4)*r*.5, math.sin(2.4)*r*.5; B(stone(), True).add(tube(cur([(ix, iy, h+r*.3), (ix-2, iy, h+r*.62), (ix-7, iy+2, h+r*.8)]), r*.11, 12), '#c9a27a'); B(stone(), True).add(tr(torus(r*.12, 3, 18, 8), ix-7, iy+2, h+r*.8), '#8a5a3a')
        d = r*1.02; capucha(d, 0, h*.55, r*.36, c, sd+3, n=5); B(wood()).add(tr(cbox(r*.5, r*.5, 5, 2), d, 0, -1), '#a9753f'); [B(stone(), True).add(tr(cyl(4, h*.55, 10), d+r*.17, s*r*.2), '#f4e6c8') for s in (-1, 1)]; [B(stone()).add(tr(cyl(r*.15, 4, 14, 1.4), d+r*(.5+i*.34), (-1)**i*r*.05, -1), pick(CREMA)) for i in range(3)]
        for s in (-1, 1): B(wood(), True).add(tr(cyl(9, 11, 16, 2), d+r*.16, s*r*.4), '#a85a34'); [flower(d+r*.16+math.cos(q)*4, s*r*.4+math.sin(q)*4, 13, 5, col, n=5) for q, col in ((0, '#ffd84a'), (2.1, '#ff7a9a'), (4.2, '#fff'))]
    grupo(en, x, y, z, rot); sol(x, y, r*.86); px, py = pol(x, y, rot, r*1.02); sol(px, py, r*.24); luz(px+math.cos(rot)*20, py+math.sin(rot)*20, r*2.2, '255,215,140', .15)
    for i in range(14):   # valla blanca alrededor, abierta delante
        a = rot+.62+i*(TAU-1.24)/13; p, q = pol(x, y, a, r*1.42), pol(x, y, a+(TAU-1.24)/13, r*1.42); zz = gz(*p); B(wood()).add(tr(cbox(6, 6, 20, 1.6), *p, zz), '#fff6e4')
        if i < 13: [B(wood(), True).add(tube([(*p, zz+k), (*q, gz(*q)+k)], 1.8, 6), '#fff6e4') for k in (8, 15)]
    for i in range(9): a = rot+.9+i*(TAU-1.8)/8; p = pol(x, y, a, r*1.18); flower(*p, gz(*p)+7, RNG.uniform(6, 9), RNG.choice(['#ffd84a', '#ff7a9a', '#fff', '#8ab8ff']), n=5); matas([p[0]]*2, [p[1]]*2, 10, HOJ, k=7)
def circuito():   # pista de karts: tierra compacta con roderas, pianos rojos y blancos, zebras en los cruces, meta de cuadros y neumáticos
    slab(PISR, -6, 5, '#b98a58', stone(), b=2); 
    for d, w in ((-22, 9), (22, 9)): slab(PIS.parallel_offset(abs(d), 'left' if d < 0 else 'right').buffer(w/2), 4, 5.6, '#a87a4a', stone(), b=.4)
    for s in (-1, 1):
        e = PIS.parallel_offset(AN/2+7, 'left' if s > 0 else 'right'); e = e if e.geom_type == 'LineString' else max(e.geoms, key=lambda g: g.length); n = int(e.length/30)
        for i in range(n):
            p, q = e.interpolate(i*e.length/n), e.interpolate((i+1)*e.length/n-1.4); m = e.interpolate((i+.5)*e.length/n)
            if SEN.buffer(12).contains(m): continue
            B(stone()).add(tr(cbox(math.hypot(q.x-p.x, q.y-p.y), 15, 11, 3), m.x, m.y, 0, rot=math.atan2(q.y-p.y, q.x-p.x)), '#e2453a' if i % 2 else '#fff6e8')
    for S_ in SEND:
        c = S_.intersection(PIS); 
        for p in ([c] if c.geom_type == 'Point' else list(getattr(c, 'geoms', []))):
            k = S_.project(p); a_, b_ = S_.interpolate(k-4), S_.interpolate(k+4); a = math.atan2(b_.y-a_.y, b_.x-a_.x); u, v = (math.cos(a), math.sin(a)), (-math.sin(a), math.cos(a))
            for i in range(-4, 5): B(stone()).add(tr(cbox(10, 62, 1.4, .4), p.x+u[0]*i*20*.62, p.y+u[1]*i*20*.62, 5, rot=a), '#fff6e8') if i % 2 == 0 else None
    k = PIS.project(Point(2160, 2160))-190; k = PIS.project(Point(1330, 2300)); p, q = PIS.interpolate(k), PIS.interpolate(k+4); a = math.atan2(q.y-p.y, q.x-p.x)
    for i in range(4):
        for j in range(8): B(stone()).add(tr(cbox(12.6, 12.6, 1.6, .3), p.x+math.cos(a)*(i-1.5)*13-math.sin(a)*(j-3.5)*13, p.y+math.sin(a)*(i-1.5)*13+math.cos(a)*(j-3.5)*13, 5), '#20232a' if (i+j) % 2 else '#fffaf0') if False else B(stone()).add(tr(cbox(12.6, 12.6, 1.6, .3), p.x+math.cos(a)*(i-1.5)*13-math.sin(a)*(j-3.5)*13, p.y+math.sin(a)*(i-1.5)*13+math.cos(a)*(j-3.5)*13, 5, rot=a), '#20232a' if (i+j) % 2 else '#fffaf0')
    for s in (-1, 1): px, py = p.x-math.sin(a)*s*76, p.y+math.cos(a)*s*76; B(stone(), True).add(tr(cyl(11, 120, 18, 2), px, py), '#fff6e8'); capucha(px, py, 118, 24, ROJ, 4, n=5); sol(px, py, 14)
    grupo(lambda: (B(cloth()).add(tr(cbox(26, 152, 4, 1), 0, 0, 112), '#e0382f'), [B(cloth()).add(tr(cbox(8, 8, 2, .3), -8+(j % 2)*0+i*8, -72+j*8.4, 116), '#20232a' if (i+j) % 2 else '#fffaf0') for i in (0, 2) for j in range(18)]), p.x, p.y, 0, a)
    for i in range(46):   # montones de neumáticos y balas en las curvas
        t = i*PIS.length/46; p, q = PIS.interpolate(t), PIS.interpolate((t+60) % PIS.length); r_ = PIS.interpolate((t-60) % PIS.length); cv = (p.x-r_.x)*(q.y-p.y)-(p.y-r_.y)*(q.x-p.x); a = math.atan2(q.y-r_.y, q.x-r_.x); s = 1 if cv < 0 else -1; d = AN/2+34; px, py = p.x-math.sin(a)*s*d, p.y+math.cos(a)*s*d
        if abs(cv) < 280 or SEN.buffer(60).contains(Point(px, py)): continue
        for j in (-1, 0, 1): x_, y_ = px+math.cos(a)*j*24, py+math.sin(a)*j*24; [B(soil(), True).add(tr(torus(9.4, 4, 20, 8), x_, y_, gz(x_, y_)+4+k_*7.4), '#2a2c32' if (j+k_) % 2 else '#e2453a') for k_ in range(3)]; sol(x_, y_, 13)
def senderos():
    F = unary_union([PISR.buffer(12)])
    for S_ in SEND: camino(S_, 58, ['#f0dcae', '#e6cc98', '#f8e8c4', '#dcc088'], 4, z=2, Lx=30, kk=.05, fuera=unary_union([F, Point(*PLA).buffer(184)]), borde=['#d8c8a0', '#c4b48c'], sep=30, corte=unary_union([PISR.buffer(26), Point(*PLA).buffer(196)]))
def plaza():   # plaza de salida: estrella de mosaico, anillo de baldosas y parterres de media luna
    x, y = PLA; z = gz(x, y)+2; ringstones(x, y, 158, 184, 40, z-4, 10, CREMA, b=3); cobbles(circle(x, y, 156, 70), 36, z-3, 6, ['#f2d8a2', '#e8c88c', '#f8e6bc', '#dcb878'], gap=3); st = Polygon([pol(x, y, -math.pi/2+i*math.pi/5, 122 if i % 2 == 0 else 58) for i in range(10)]).buffer(-8).buffer(10); slab(st.buffer(7), z, z+4.4, '#c8842a', stone(), b=2); slab(st, z+2, z+8, '#ffd23f', gloss(), b=3); T_ = [pol(x, y, -math.pi/2+i*math.pi/5, 112 if i % 2 == 0 else 52) for i in range(10)]; [slab(Polygon([(x, y), T_[i], T_[(i+1) % 10]]).buffer(-2.2), z+6, z+10.5+(i % 2)*1.2, ['#fff0a8', '#f0a82a'][i % 2], gloss(), b=1.6) for i in range(10)]; B(gold(), True).add(tr(ball(11, 22), x, y, z+9), '#e8a020')   # rosa de los vientos en mosaico de dos tonos
    for i in range(4):
        a = math.pi/4+i*math.pi/2+(0 if i % 2 == 0 else 0); g = Polygon([pol(x, y, a+t, 262) for t in np.linspace(-.26, .26, 16)]+[pol(x, y, a+t, 222) for t in np.linspace(.26, -.26, 16)]).buffer(5)
        if SEN.buffer(14).intersects(g): g = g.difference(SEN.buffer(16)); 
        for q in polys(g):
            if q.area > 1500: curb(q, 7, gz(x, y)-2, 12, CREMA); flowerbed(q.buffer(-8), gz(x, y)+4, [['#ff5a4a', '#ffd84a'], ['#ff8fc0', '#fff'], ['#8ab8ff', '#fff'], ['#ffb03a', '#fff2a0']][i], dens=.02); solmasa(q, 16)
    [poste(*pol(x, y, a, 214), 64) for a in (.32, 1.95, 3.5, 5.2)]
def castillo():   # castillo: patio con foso redondo, seis torres con sombrero de seta, torreón central con estrella, vidriera y puente de honor
    x, y = CAS; an = Point(x, y).buffer(330, 40).difference(Point(x, y).buffer(262, 40)); PU = math.atan2(1600-y, 1600-x); ux, uy = math.cos(PU), math.sin(PU); br = LineString([(x+ux*200, y+uy*200), (x+ux*380, y+uy*380)]).buffer(48); lago(an, water('foso', '#1668a8', '#6fd0f0', '#f0fcff', scale=2.4), 'agua', orilla=None, corte=20, prof=30, puentes=br)
    for r0, r1 in ((330, 348), (246, 262)): ringstones(x, y, r0, r1, int(r1/7), -4, 12, CREMA, b=3)
    puente(x+ux*352, y+uy*352, x+ux*240, y+uy*240, 84, ('#e8c88c', '#dcb878', '#f2d8a2')); z = 2; cobbles(circle(x, y, 244, 80), 40, z-2, 6, ['#f6e2c8', '#ecd2b2', '#fdeeda', '#e2c4a2'], gap=3)
    def en():
        w = 150; m = stone()
        for i in range(6):   # lienzos entre torres
            a, b = i*TAU/6, (i+1)*TAU/6; p, q = pol(0, 0, a, w), pol(0, 0, b, w); L = math.hypot(q[0]-p[0], q[1]-p[1]); c = ((p[0]+q[0])/2, (p[1]+q[1])/2); t = math.atan2(q[1]-p[1], q[0]-p[0]); B(m).add(tr(cbox(L-26, 30, 92, 3), *c, 0, rot=t), '#fff0e4'); [B(m).add(tr(cbox(12, 8, 13, 2), c[0]+math.cos(t)*(k*20-50)-math.sin(t)*s*12, c[1]+math.sin(t)*(k*20-50)+math.cos(t)*s*12, 92, rot=t), '#ffe0d4') for k in range(6) for s in (-1, 1)]; B(cloth()).add(tr(cbox(L-40, 12, 3, 1), *c, 91, rot=t), '#e88aa0')
        for i in range(6): p = pol(0, 0, i*TAU/6, w); B(m, True).add(tr(lathe([(34, 0), (31, 20), (30, 118), (37, 126), (37, 136)], 34), *p), '#fff4ea'); capucha(*p, 134, 47, ['#e0382f', '#e85a8a'][i % 2], i+2, h=.8); B(gold(), True).add(tr(ball(6, 12), *p, 174), '#ffcf5a')
        B(m, True).add(lathe([(92, 0), (88, 30), (84, 150), (96, 162), (96, 174)], 60), '#fff4ea'); [B(m).add(tr(cbox(16, 11, 15, 2), *pol(0, 0, a, 91), 172, rot=a), '#ffe0d4') for a in np.linspace(0, TAU, 21)[:-1]]; capucha(0, 0, 176, 78, '#e0382f', 11, h=.7, n=12); st = Polygon([pol(0, 0, i*math.pi/5, 27 if i % 2 == 0 else 13) for i in range(10)]).buffer(-2).buffer(4); B(gold()).add(prism(st, 232, 240, 3), '#ffd23f')
        for a in (.52, -.52+TAU, 2.6, 3.68): p = pol(0, 0, a, 104); B(m, True).add(tr(lathe([(17, 60), (17, 140), (21, 146)], 22), *p), '#ffe8dc'); capucha(*p, 146, 26, '#f0a03a', int(a*7), h=.95, n=5)
        d = w*math.cos(math.pi/6); B(m, True).add(tr(cbox(54, 78, 108, 6), d+4, 0), '#fff0e4'); capucha(d+4, 0, 106, 52, '#f0a03a', 21, h=.6); B(wood()).add(tr(cbox(8, 46, 60, 3), d+32, 0), '#8a4a2a'); B(cloth()).add(tr(cbox(96, 44, 2, .6), d+74, 0, 3), '#d8344a'); [B(gold()).add(tr(cbox(96, 3, 2.6, .6), d+74, s*20, 3), '#ffcf5a') for s in (-1, 1)]
    old = M.hf; grupo(en, x, y, 4, PU, 1.24)
    for i in range(6): p = pol(x, y, PU+i*TAU/6, 186); sol(*p, 46)
    sol(x, y, 182)
    for s in (-1, 1): p = (x+ux*236-uy*s*66, y+uy*236+ux*s*66); poste(*p, 70, '#ffd08a')
    for i in range(10):
        a = PU+.55+(i+.5)*(TAU-1.1)/10; p = pol(x, y, a, 226); B(leaf(), True, 'sombra').add(tr(ball(10, 10), *p, 14), '#1f5a2a'); bush(*p, 14, 4, cols=('#1f5a2a', '#2f7a34', '#4fa045', '#9fd868'), leafs=4, dens=.13, flowers=(['#ff8fb0', '#fff'], .06)); sol(*p, 12)
    luz(x, y, 420, '255,220,190', .1)
def aldea():
    x, y = ALD; ringstones(x, y, 100, 120, 28, 0, 9, CREMA, b=3); cobbles(circle(x, y, 98, 60), 34, 0, 6, ['#f2d8a2', '#e8c88c', '#f8e6bc'], gap=3)
    for i, (a, c) in enumerate(zip([.35, 1.35, 2.35, 3.4, 4.35], ['#e0382f', '#3f8fd8', '#4fae4a', '#f0a03a', '#a05ac8'])): px, py = pol(x, y, a, 292); casita(px, py, [74, 66, 78, 68, 72][i], a+math.pi, c, i+1); camino(LineString([pol(x, y, a, 122), pol(x, y, a, 186)]), 40, ['#f0dcae', '#e6cc98', '#f8e8c4'], 3, z=2, Lx=26)
    puesto(x+176, y-232, 92, 50, .5, ('#e0382f', '#fff6e4'), ('#ffd23f', '#e8573a', '#7ac35a', '#ff8fb0')); poste(x+126, y-50, 62); poste(x-60, y+140, 62); guirnalda(x-150, y-92, x+30, y-168, 60, ('#ffd84a', '#ff7a9a', '#8fe0ff'), 12)
def laguito():   # lago del islote con palmeral de setas, embarcadero y barca
    x, y = LAG; g = irreg(unary_union([Point(x, y).buffer(230), Point(x+170, y+80).buffer(150), Point(x-130, y+120).buffer(150)]).buffer(-60).buffer(60), -18, 20, 41, 56); isl = irreg(Point(x-30, y+10).buffer(74), -8, 8, 42, 30); lago(g.difference(isl), water('lagr', '#1a78b8', '#74dcf0', '#f2fdff', scale=2.2), 'agua', orilla=PIED, corte=24, prof=52, s=(9, 20)); solmasa(isl, 24)
    for a, b, r, c in [(-40, 0, 46, ROJ), (12, 34, 30, '#f0a03a'), (-4, -34, 26, '#a05ac8')]: B(stone(), True).add(tr(cyl(r*.3, r, 18, 3), x+a, y+b, gz(x+a, y+b)), '#f4e6c8'); capucha(x+a, y+b, r, r, c, int(r))
    h = g.buffer(-24)
    for i in range(34): p = h.exterior.interpolate(RNG.random(), normalized=True); r = RNG.uniform(11, 24); a0 = RNG.uniform(0, 6); px, py = p.x+RNG.uniform(-12, 12), p.y+RNG.uniform(-12, 12); B(leaf(), True).add((np.array([(px, py, -6)]+[(px+math.cos(a0+.3+k*(TAU-.5)/20)*r, py+math.sin(a0+.3+k*(TAU-.5)/20)*r, -4.6) for k in range(21)]), [[0, k+1, k+2] for k in range(20)]), pick(['#4fae5a', '#6fc86c', '#3f9a4a'])); i % 4 == 0 and flower(px, py, -2, 9, '#ffb0cf', n=9)
    for i in range(120): p = g.buffer(RNG.uniform(3, 18)).exterior.interpolate(RNG.random(), normalized=True); SEN.buffer(20).contains(p) or matas([p.x]*2, [p.y]*2, RNG.uniform(12, 22), HOJ, k=9, alto=1.5)
def fortaleza():   # fortaleza de lava: anillo de roca negra, foso ardiente, torreón de ladrillo con pinchos y puente de cadenas
    x, y = FOR; an = irreg(Point(x, y).buffer(272, 30), -9, 9, 61, 60).difference(irreg(Point(x, y).buffer(188, 30), -9, 9, 62, 50)); PU = math.atan2(830-y, 2420-x); u = (math.cos(PU), math.sin(PU)); br = LineString([(x+u[0]*120, y+u[1]*120), (x+u[0]*330, y+u[1]*330)]).buffer(42); lago(an, lava('lavar', 2.2, 5), 'lava', orilla=None, corte=20, prof=30, puentes=br, z=-6)
    for i in range(66): a = i*TAU/66; [B(stone()).add(tr(rock(RNG.uniform(11, 22), .8), *pol(x, y, a+RNG.uniform(-.03, .03), R), -2), pick(['#4a4446', '#3a3438', '#5c5456', '#6a5f60'])) for R in (280, 182) if not br.buffer(8).contains(Point(*pol(x, y, a, R)))]
    puente(x+u[0]*292, y+u[1]*292, x+u[0]*170, y+u[1]*170, 74, ('#6a5a58', '#5a4c4c', '#786864')); z = 2; cobbles(circle(x, y, 172, 60), 38, z-2, 6, ['#6a5f60', '#5a5052', '#7a6e6c', '#4c4446'], gap=3); NE = ['#4c4a58', '#3f3d4a', '#5a5868']
    def en():
        for k in range(8):
            for i in range(26): a = (i+.5*(k % 2))*TAU/26; B(stone()).add(tr(cbox(16, 22, 14, 2.4), *pol(0, 0, a, 92), k*14.6, rot=a), pick(NE, .06))
        B(stone(), True).add(cyl(86, 112, 44, 2), '#35333f'); [B(stone()).add(tr(cbox(20, 15, 18, 3), *pol(0, 0, i*TAU/14, 92), 117, rot=i*TAU/14), pick(NE)) for i in range(14)]; B(metal(), True).add(tr(lathe([(84, 0), (78, 8), (54, 42), (22, 66), (.4, 70)], 44), 0, 0, 113), '#8a2a2a'); [B(metal()).add(tr(tr(lathe([(7, 0), (.3, 30)], 8), tilt=('Y', .75)), *pol(0, 0, a, 58), 146, rot=a), '#e8dcc8') for a in np.linspace(0, TAU, 13)[:-1]]; [B(metal(), True).add(tube(cur([(math.cos(a)*24, math.sin(a)*24, 176), (math.cos(a)*62, math.sin(a)*62, 190), (math.cos(a)*56, math.sin(a)*56, 226)], 3), 9, 12, .8), '#f0e4cc') for a in (1.57, -1.57)]
        for s in (-1, 1): B(glow(5), True).add(tr((ball(1, 14)[0]*np.array([4, 12, 7]), ball(1, 14)[1]), 62, s*22, 150), '#ffb02a')
        B(metal()).add(tr(cbox(12, 44, 58, 4), 96, 0), '#2a2830'); [B(metal(), True).add(tube([(103, q, 4), (103, q, 54)], 2, 6), '#8a8690') for q in (-15, -5, 5, 15)]
    grupo(en, x, y, 4, PU); sol(x, y, 108)
    for a in (PU+.9, PU-.9, PU+2.4, PU-2.4): p = pol(x, y, a, 146); B(stone(), True).add(tr(lathe([(13, 0), (9, 8), (9, 34), (15, 42)], 16), *p, 2), '#3f3d4a'); B(glow(4), True).add(tr(ball(7, 10), *p, 46), '#ff8a2a'); sol(*p, 14); DATA['fuego'].append([round(p[0]), round(p[1]), 12])
    luz(x, y, 420, '255,120,50', .25)
def colinas():   # colinas redondas en terrazas con ojos de flor y un molino de viento de tela
    for x, y, r, n in [(2840, 1500, 170, 4), (1180, 640, 96, 3), (2050, 640, 88, 3), (330, 330, 84, 3), (2930, 2900, 92, 3), (240, 2680, 80, 3), (2920, 330, 90, 3)]:
        for k in range(n): q = irreg(Point(x-k*4, y-k*4).buffer(r*(1-k*.24)), -5, 6, int(x+k), 40); z = k*20; B(stone()).add(prism(q, z-14, z+15, 7), pick(['#c89a5a', '#b98a4c'], .05)); slab(q.buffer(3), z+13, z+21, ['#5fae48', '#74c254', '#8fd45e', '#a8e06a'][k], grass() if 'grass' in globals() else soil(), b=5); [matas([p.x]*2, [p.y]*2, 9, ['#4fa045', '#8fce5c', '#b8e878'], k=6, alto=1) for p in [q.exterior.interpolate(i/22, normalized=True) for i in range(0)]]
        sol(x, y, r+2)
    x, y = 2826, 1486; z = 80; B(stone(), True).add(tr(lathe([(44, 0), (36, 60), (31, 96), (35, 102)], 36), x, y, z), '#fff4ea'); capucha(x, y, z+102, 45, '#3f8fd8', 8, h=.85); DATA['molino'] = [[x, y+44]]
def tuberias():   # tuberías de latón verde: boca ancha con remaches, reflejo y hueco negro
    m = mat('tubo', .22, noise=.03, coat=.9, ao=.5, metal=.35) if True else metal()
    for i, (x, y) in enumerate(TUB):
        z = gz(x, y); c = ['#2fae5a', '#2f9ad0', '#e8a030', '#c85ad0', '#e0503a', '#58c8b8'][i//2]; B(m, True).add(tr(lathe([(24, 0), (24, 30), (31, 32), (32, 36), (32, 50), (30, 54), (21, 54), (20, 48), (20, 4)], 44, False), x, y, z), c); B(soil(), True).add(tr(cyl(20, 2, 30, .2), x, y, z+12), '#050607'); [B(m, True).add(tr(ball(2.6, 8), *pol(x, y, a, 26), z+53), jit(c, .02)*.6) for a in np.linspace(0, TAU, 9)[:-1]]; ringstones(x, y, 34, 46, 14, z-4, 8, PIED, b=3); matas(x+NR.normal(0, 34, 10), y+NR.normal(0, 34, 10), 11, HOJ, k=7) if False else None
def corteza(): return mat('corteza', .9, noise=.32, nscale=5, bump=.7, bscale=30, ao=.75)
def meta():   # gradas del circuito, boxes y podio
    for i, (x, y, r) in enumerate([(1290, 2440, -.12), (1880, 2450, .1)]):
        def en():
            [B(wood()).add(tr(cbox(220, 22, 12+k*13, 2), 0, k*22-22), pick(['#c98a4a', '#b87a3e'])) for k in range(4)]; [B(cloth()).add(tr(cbox(20, 14, 2.4, .8), -96+q*27, k*22-22, 12+k*13), pick(['#e0382f', '#3f8fd8', '#ffd23f', '#4fae4a'])) for k in range(4) for q in range(8)]
            for s in (-1, 1): B(wood(), True).add(tr(cyl(4, 104, 10), s*108, 48), '#fff6e4')
            for q in range(11): B(cloth()).add(tr(tr(cbox(21, 62, 3, 1), tilt=('X', -.16)), -105+q*21, 42, 96), '#e0382f' if q % 2 else '#fff6e4')
        grupo(en, x, y, gz(x, y), r); solcaja(x, y+14, 232, 108, r)
    x, y = 1742, 2420; z = gz(x, y)
def jardin():   # jardín del norte: plazoleta con reloj de flores; al sur, estanque de nenúfares y la merienda con la tarta gigante
    x, y = JAR; ringstones(x, y, 156, 174, 38, 0, 9, CREMA, b=3, a0=math.pi/2+.24, a1=math.pi/2+TAU-.24); cobbles(circle(x, y, 154, 60), 34, 0, 6, ['#f2d8a2', '#e8c88c', '#f8e6bc', '#dcb878'], gap=3)
    for i in range(6):
        a = i*TAU/6+math.pi/6; g = Polygon([pol(x, y, a+t, 282) for t in np.linspace(-.36, .36, 18)]+[pol(x, y, a+t, 214) for t in np.linspace(.36, -.36, 18)]).buffer(6)
        if SEN.buffer(14).intersects(g): continue
        curb(g, 8, gz(x, y)-2, 13, CREMA); flowerbed(g.buffer(-9), gz(x, y)+4, [['#ff5a4a', '#ff9a7a'], ['#ffd84a', '#fff2a0'], ['#ff8fc0', '#fff'], ['#8ab8ff', '#fff'], ['#c89aff', '#fff'], ['#ffb03a', '#ffe08a']][i], dens=.024); solmasa(g, 18)
    x, y = 1330, 2890; g = irreg(unary_union([Point(x, y).buffer(96), Point(x+92, y+40).buffer(72)]).buffer(-20).buffer(20), -10, 12, 31, 40); lago(g, water('estr', '#1a78b8', '#74dcf0', '#f2fdff', scale=2.4), 'agua', orilla=PIED, corte=20, prof=34, s=(8, 15))
    for i, (a, b, r) in enumerate([(-34, -24, 30), (24, 20, 36), (84, 54, 28), (-20, 50, 22), (70, 4, 18)]):   # nenúfares gigantes con el borde levantado
        k = 26; B(leaf(), True).add((np.array([(x+a, y+b, -4)]+[(x+a+math.cos(.4+i+q*(TAU-.5)/k)*r*u, y+b+math.sin(.4+i+q*(TAU-.5)/k)*r*u, z) for u, z in ((.9, -3), (1, 1)) for q in range(k+1)]), [[0, q+1, q+2] for q in range(k)]+[[q+1, q+k+2, q+k+3, q+2] for q in range(k)]), ['#4fb45a', '#6fcc6c'][i % 2]); i in (1, 3) and flower(x+a, y+b, 0, 13, '#ffb0cf', n=10)
    x, y = 1900, 2860; z = gz(x, y)+2; B(cloth()).add(tr(cbox(210, 150, 2.4, 1), x, y, z, rot=.12), '#fff6e8'); [B(cloth()).add(tr(cbox(20, 20, 1.4, .4), x+math.cos(.12)*(i*21-94)-math.sin(.12)*(j*21-63), y+math.sin(.12)*(i*21-94)+math.cos(.12)*(j*21-63), z+2, rot=.12), '#e8574a') for i in range(10) for j in range(7) if (i+j) % 2]
    for k, (r, h, c) in enumerate([(58, 26, '#fff0f4'), (42, 24, '#ffb6d0'), (26, 22, '#fff0f4')]):   # tarta de tres pisos
        z0 = z+4+[0, 26, 50][k]; B(gloss(), True).add(tr(cyl(r, h, 48, 5), x, y, z0), c); [B(gloss(), True).add(tr(ball(5.4, 12), *pol(x, y, i*TAU/n_, r-6), z0+h+1), '#ffffff' if i % 2 else '#e8344a') for n_ in [int(r/3)] for i in range(n_)]; [B(gloss(), True).add(tube([(*pol(x, y, i*TAU/12, r+.6), z0+h-2), (*pol(x, y, i*TAU/12, r+1), z0+h-RNG.uniform(8, 16))], 3.6, 8), '#ff7aa8' if k != 1 else '#fff') for i in range(12)]
    st = Polygon([pol(x, y, -math.pi/2+i*math.pi/5, 15 if i % 2 == 0 else 7) for i in range(10)]).buffer(1.6); B(gold()).add(prism(st, z+77, z+83, 2), '#ffd23f'); sol(x, y, 58)
    for a in (.7, 2.3, 3.8, 5.4): p = pol(x, y, a, 118); capucha(*p, gz(*p)+16, 21, pick(['#e0382f', '#3f8fd8', '#f0a03a', '#a05ac8']), int(a*9), n=5); B(stone(), True).add(tr(cyl(9, 18, 14, 2), *p, gz(*p)-1), '#f4e6c8'); sol(*p, 17)
    [poste(x+a, y+b, 66) for a, b in ((-170, -100), (170, -84), (-150, 110), (176, 118))]; guirnalda(x-170, y-100, x+170, y-84, 60, ('#ffd84a', '#ff7a9a', '#8fe0ff'), 14); guirnalda(x-150, y+110, x+176, y+118, 60, ('#ffd84a', '#ff7a9a', '#8fe0ff'), 14)
def setal():   # corros de setitas y flores sueltas
    x, y = 548, 1526; cobbles(circle(x, y, 70, 40), 26, gz(x, y)-3, 5, ['#d8c8a0', '#c8b68c', '#e6d8b4'], gap=3)   # corro encantado donde muere el sendero del bosque
    for i in range(13): a = i*TAU/13+.24; q = RNG.uniform(94, 104); px, py = pol(x, y, a, q); rr = RNG.uniform(11, 18); (math.cos(a) > .93) or (B(stone(), True).add(tr(cyl(rr*.36, rr*.9, 12, 1), px, py, gz(px, py)-1), '#f4e6c8'), capucha(px, py, gz(px, py)+rr*.8, rr, ['#6ad8f0', '#a05ac8', '#f08ac0'][i % 3], i+3, n=5), luz(px, py, 60, '170,220,255', .25))
    B(wood(), True).add(tr(cyl(26, 16, 26, 2), x-8, y, 0), '#7a5030'); B(wood(), True).add(tr(cyl(22, 1, 26, .3), x-8, y, 16), '#d8b078'); [B(wood(), True).add(tr(torus(q, .7, 26, 5), x-8, y, 17), '#a87a48') for q in (6, 11, 16)]; [B(glow(3), True).add(tr(ball(2.4, 8), x+math.cos(k*2.4)*(24+k*3), y+math.sin(k*2.4)*(24+k*2.6), 14+k % 4*5), '#c8f4ff') for k in range(12)]; luz(x, y, 170, '170,220,255', .2); sol(x-8, y, 26)
    for x, y in dispersa(sbox(80, 80, 3120, 3120).difference(LIB), 40, 210, 77):
        for i in range(RNG.randint(3, 6)): r = RNG.uniform(7, 15); px, py = x+RNG.gauss(0, 24), y+RNG.gauss(0, 20); B(stone(), True).add(tr(cyl(r*.36, r*.9, 12, 1), px, py, gz(px, py)-1), '#f4e6c8'); capucha(px, py, gz(px, py)+r*.8, r, RNG.choice([ROJ, '#f0a03a', '#a05ac8', '#3f8fd8', '#e85a8a']), i, n=4)
LIB = unary_union([Point(*PLA).buffer(290), Point(*JAR).buffer(300), Point(1375, 2905).buffer(180), Point(1900, 2860).buffer(215), PISR.buffer(64), SEN.buffer(16), Point(548, 1526).buffer(128), Point(*CAS).buffer(380), Point(*ALD).buffer(440), Point(LAG[0]+20, LAG[1]+40).buffer(330), Point(*FOR).buffer(320), Point(2840, 1500).buffer(200), sbox(1140, 2370, 2040, 2530)]+[Point(a, b).buffer(r) for a, b, r in [(1180, 640, 116), (2050, 640, 108), (330, 330, 104), (2930, 2900, 112), (240, 2680, 100), (2920, 330, 110)]]+[Point(a, b).buffer(66) for a, b in TUB]+[Point(a, b).buffer(52) for a, b, _ in BLO])
def arbolado():
    reg = sbox(40, 40, 3160, 3160).difference(LIB)
    for i, (x, y) in enumerate(dispersa(Point(*BOS).buffer(330).intersection(reg), 17, 118, 21, 90)): copa(x, y, RNG.uniform(64, 104), 's' if i % 3 else 't', i % 2, trunk='#e8d8b8')
    for i, (x, y) in enumerate(dispersa(reg.difference(Point(*BOS).buffer(330)), 118, 108, 23, 60)): k = RNG.choice('bbbbbpst'); copa(x, y, RNG.uniform(52, 84), k, i % 2)
    for x, y in dispersa(reg, 250, 58, 25):
        k = RNG.random(); z = gz(x, y)
        if k < .3: r = RNG.uniform(20, 34); bush(x, y, r, z, cols=('#1f5a2a', '#2f7a34', '#4fa045', '#9fd868'), leafs=4.6, dens=.1, flowers=([RNG.choice(['#ff8fb0', '#ffd84a', '#fff'])], .04)); sol(x, y, r*.75)
        elif k < .75: c = RNG.choice([['#ff5a4a', '#ff8a6a'], ['#ffd84a', '#fff2a0'], ['#fff', '#ffe0ec'], ['#8ab8ff', '#c8dcff'], ['#ff8fc0', '#ffc8e0']]); [flower(x+RNG.gauss(0, 20), y+RNG.gauss(0, 15), z+9, RNG.uniform(7, 11), RNG.choice(c), n=5) for _ in range(7)]; matas(x+NR.normal(0, 18, 7), y+NR.normal(0, 14, 7), 13, HOJ, k=8)
        else: n = RNG.randint(4, 8); matas(x+NR.normal(0, 22, n), y+NR.normal(0, 16, n), RNG.uniform(14, 24), HOJ, k=11, alto=1.1)
def suelo_():
    CAM = unary_union(M.CAM+[Point(*PLA).buffer(182), Point(*ALD).buffer(118), Point(*JAR).buffer(172)]); shapely.prepare(CAM)
    def cf(X, Y, Z):
        n1, n2, n3 = fnoise(X, Y, .004, 1), fnoise(X, Y, .02, 2), fnoise(X, Y, .07, 3, 2); u, v = (X+Y)*.7071/118, (X-Y)*.7071/118; q = np.tanh(6*np.sin(math.pi*u)*np.sin(math.pi*v))*.5+.5; t = np.clip(.46+.2*n1+.1*n2+.4*(q-.5), 0, 1); c = ramp(t, [(0, '#357f34'), (.5, '#57a840'), (1, '#93d458')])   # césped segado a cuadros
        for p, R, cc, w in [(FOR, 330, '#5a4a44', 130), (BOS, 300, '#3f7a44', 160)]: k = (1-sm((np.hypot(X-p[0], Y-p[1])+n2*46-R+w/2)/w))[..., None]*.85; c = c*(1-k)+lin(cc)*(1+.25*n3[..., None])*k
        d = shapely.distance(PISR, shapely.points(X, Y)); k = (np.clip(1-(d+n2*16)/30, 0, 1)*.8)[..., None]; c = c*(1-k)+lin('#b08a54')*(1+.2*n3[..., None])*k
        m = np.clip(1-shapely.distance(CAM, shapely.points(X, Y))/18+n3*.3, 0, 1)[..., None]*.9; return c*(1-m)+lin('#c8a468')*(1.05+.2*n3[..., None])*m
    suelo(cf); Q = unary_union([*[h.buffer(9) for h in M.hoyos], CAM.buffer(2), PISR.buffer(15), Point(*CAS).buffer(350), Point(*FOR).buffer(290)]); A_ = sbox(0, 0, 3200, 3200); u = 118
    briznas(A_.difference(Q), .075, ('#3f8a34', '#8fd058', '#357a2e'), H=(5, 10)); L_ = Q.buffer(10); shapely.prepare(L_); X, Y = NR.uniform(0, 3200, 9000), NR.uniform(0, 3200, 9000); k = libre(L_, X, Y) & (fnoise(X, Y, .005, 8) > .1); matas(X[k], Y[k], 6, ['#fff8e0', '#ffe070', '#ffc0d8'], k=4, alto=.5)
# ---------------------------------------------------------------- piezas
def piezas(out):
    import gente as g
    for v, c in enumerate([ROJ, '#e85a8a']): capucha(130+v*260, 130, 0, 100, c, 5+v, n=12)
    for v, c in enumerate(['#8a5ac8', '#f0a03a']): capucha(130+v*260, 390, 0, 100, c, 9+v, n=11)
    for v in range(2): seed(300+v); bush(650+v*260, 130, 100, 0, cols=[('#1d6a2c', '#35903a', '#62ba4c', '#b0e474'), ('#23703a', '#3f9c4c', '#74c65c', '#c4ec80')][v], blobs=crown(100, v+14, 9), leafs=6.4, dens=.15, flowers=(['#ff4a3a', '#ff7a5a'], .012) if v else None)
    seed(310); bush(650, 390, 100, 0, cols=('#c8588a', '#e884ae', '#ffb4d0', '#fff0f6'), blobs=crown(100, 31, 10), leafs=6.4, dens=.15); bush(910, 390, 100, 0, cols=('#c8588a', '#e884ae', '#ffb4d0', '#fff0f6'), blobs=crown(100, 35, 10), leafs=6.4, dens=.15)
    def pala(c):   # bastidor de madera con la lona remetida entre los travesaños
        for k in range(4): B(cloth(), True).add(tube([(28+k*22, 5, 9), (28+k*22, 18, 6.4), (28+k*22, 33, 9)], .8, 5), c); V = [(20+k*22+u*2.75, 4+v*5, 8.6-3.4*math.sin(u/8*math.pi)*math.sin(v/6*math.pi)) for v in range(7) for u in range(9)]; B(cloth(), True).add((np.array(V), [[v*9+u, v*9+u+1, (v+1)*9+u+1, (v+1)*9+u] for v in range(6) for u in range(8)]), c)
        [B(wood()).add(tr(cbox(4, 34, 4, 1), 19.5+k*22, 18, 8), '#9a643c') for k in range(5)]; B(wood()).add(tr(cbox(92, 4, 4, 1), 63.5, 35, 8), '#9a643c')
    def aspas(): [B(wood(), True).add(tr(tube([(0, 0, 10), (112, 0, 10)], 3.4, 8), rot=i*TAU/4), '#8a5a34') for i in range(4)]; [grupo(lambda c=['#e0382f', '#f6ead0'][i % 2]: pala(c), 0, 0, 0, i*TAU/4) for i in range(4)]; capucha(0, 0, 10, 14, '#ffd23f', 3, n=4)
    grupo(aspas, 130, 650)
    def bloque(uso):   # bloque sorpresa: caja dorada con remaches y una interrogación en relieve; usado, caja de madera hueca
        B(gloss()).add(cbox(56, 56, 48, 7), '#f2a92a' if not uso else '#8a6240'); B(gloss()).add(tr(cbox(44, 44, 3, 1.4), 0, 0, 47), '#ffcb48' if not uso else '#a47a52'); [B(gloss(), True).add(tr(ball(3, 9), a*21, b*21, 48), '#fff0b0' if not uso else '#5a3f28') for a in (-1, 1) for b in (-1, 1)]; None if uso else words('?', 0, 1, 46, 50, 5, '#fffaf0', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')
    grupo(lambda: bloque(0), 340, 600); grupo(lambda: bloque(1), 440, 600)
    def ladrillo(): B(stone()).add(cbox(54, 54, 42, 3), '#5a3020'); [B(stone()).add(tr(cbox(w-3, 15, 5, 2), a, b, 40), pick(LAD)) for b, L in ((-18, ((-13.5, 27), (13.5, 27))), (0, ((-20, 14), (0, 27), (20, 14))), (18, ((-13.5, 27), (13.5, 27)))) for a, w in L]
    grupo(ladrillo, 540, 600)
    def moneda(): B(gold(), True).add(lathe([(20, 0), (22, 3), (22, 6), (20, 9), (16, 9), (15.4, 7), (.4, 7)], 40), '#ffcf3a'); B(gold()).add(prism(Polygon([pol(0, 0, i*math.pi/5-.31, 12 if i % 2 == 0 else 5.4) for i in range(10)]), 7, 10, 1.4), '#ffe890')
    grupo(moneda, 640, 600, 0, 0, 1.2)
    def kart(c, casco, pelo):
        m = mat('chapa', .28, noise=.03, coat=.8, ao=.5); B(m).add(prism(Polygon([(-34, -14), (-10, -17), (20, -12), (40, -7), (40, 7), (20, 12), (-10, 17), (-34, 14)]).buffer(4), 7, 18, 5), c); B(m).add(prism(rrect(34, -17, 44, 17, 5), 6, 14, 3), '#fff6e4'); B(gloss()).add(prism(rrect(-32, -12, -4, 12, 6), 16, 22, 3), '#2a2d36'); [B(soil(), True).add(tr(tr(cyl(11, 10, 22, 3), tilt=('X', math.pi/2)), q, s*22+5, 11), '#1c1e22') or B(metal(), True).add(tr(tr(cyl(5, 11, 14, 1), tilt=('X', math.pi/2)), q, s*22+5.6, 11), '#ffd23f') for q in (-26, 26) for s in (-1, 1)]; [B(metal(), True).add(tube([(-34, s*7, 18), (-46, s*8, 20)], 3, 8), '#c8ced6') for s in (-1, 1)]
        g.elip(-12, 0, 24, 9, 10, 9, casco); capucha(-12, 0, 32, 15, casco, 4, h=.8, n=6); [g.elip(5, s*8, 24, 3.4, 3.4, 3, '#fff') for s in (-1, 1)]; B(soil(), True).add(tr(tr(torus(7, 1.6, 18, 6), tilt=('Y', .5)), 8, 0, 23), '#2a2d36')
    for i, (c, k) in enumerate([('#e0382f', '#e0382f'), ('#3f8fd8', '#ffd23f'), ('#4fae4a', '#a05ac8'), ('#f0a03a', '#3f8fd8')]): seed(720+i); grupo(lambda: kart(c, k, 0), 330+i*150, 700, 0, 0, 1.3)
    def seteno(c, ch):   # vecino seta: chaleco, zapatos y sombrero de lunares
        [g.elip(4, s*5, 2, 6, 3.6, 2.4, '#6a3f24') for s in (-1, 1)]; g.elip(0, 0, 13, 9, 10, 10, '#fff6e8'); B(cloth(), True).add(lathe([(10.4, 6), (11, 13), (8, 20)], 24, False), ch); g.elip(4.5, 0, 25, 8.4, 9.6, 8, '#fbe6cc'); capucha(-5, 0, 28, 13, c, 6, h=.85, n=6); [g.elip(11.4, s*3.4, 27, 1.4, 1.5, 2, '#2a1c14') for s in (-1, 1)]; [B(cloth(), True).add(tube([(1, s*9, 17), (6, s*14, 13), (13, s*12, 12)], 3, 8), ch) for s in (-1, 1)]; [g.elip(14, s*12, 12, 3.2, 3.2, 3.2, '#fbe6cc') for s in (-1, 1)]
    for i, (c, ch) in enumerate([(ROJ, '#3f5fb8'), ('#3f8fd8', '#e0a030'), ('#e85a8a', '#4fae4a'), ('#ffd23f', '#a05ac8')]): seed(740+i); grupo(lambda: seteno(c, ch), 330+i*110, 800, 0, 0, 2)
    def tortuga(): g.elip(0, 0, 9, 17, 14, 10, '#4fae4a'); [g.elip(*pol(0, 0, a, 8.6), 15.6, 4.4, 4.4, 2, '#7fd468') for a in np.linspace(0, TAU, 7)[:-1]]; g.elip(0, 0, 18.4, 4.6, 4.6, 1.6, '#7fd468'); B(gloss(), True).add(tr(torus(15.6, 2, 34, 8), 0, 0, 7), '#fff2d0'); g.elip(20, 0, 10, 6.4, 5.4, 5.4, '#ffd884'); [B(gloss(), True).add(tr(ball(1.2, 8), 24, s*2.8, 13), '#1a1410') for s in (-1, 1)]; [g.elip(q, s*13, 3, 5, 3.6, 3, '#ffd884', rot=s*.5) for q in (-10, 11) for s in (-1, 1)]
    seed(750); grupo(tortuga, 800, 800, 0, 0, 1.6)
    def nube(): [B(cloth(), True).add(tr(ball(r, 20), a, b, z), '#ffffff') for a, b, z, r in [(0, 0, 14, 30), (-34, 6, 10, 23), (34, 4, 10, 24), (-14, -20, 10, 22), (18, -20, 10, 21), (-56, 2, 6, 14), (56, 0, 6, 15), (10, 20, 8, 20), (-22, 20, 7, 17)]]
    grupo(nube, 940, 800); shoot(out, 0, 0, 1040, 860, 1.4, 40, alpha=True)
if __name__ == '__main__': DATA['tub'] = [list(q) for q in TUB]; DATA['blo'] = [list(q) for q in BLO]; DATA['pista'] = [[round(a), round(b)] for a, b in [PIS.interpolate(i*PIS.length/72).coords[0] for i in range(72)]]; correr('reino', [circuito, senderos, plaza, castillo, aldea, laguito, fortaleza, colinas, tuberias, meta, jardin, setal, arbolado, suelo_], {'piezas': piezas})
