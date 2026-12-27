"""Reino Champiñón (3200×3200): circuito de karts con zebras, castillo de setas con foso, aldea de casitas seta, lago con islote, fortaleza de lava, colinas en terrazas, bosque de setas gigantes,
tuberías que se comunican y bloques sorpresa (estos dos los lleva el juego). Diseño propio.
python reino.py salida.png [escala] [muestras] [caja] · … piezas"""
from mapa import *
TAL = (1805, 1115); CAN = (2150, 1788); TRE = (560, 2945); HUE = (3000, 805); CAR = (1010, 185); PIA = (2275, 150); FAB = (2995, 1800); TET = (172, 865)   # rincones: taller de karts, cañón de estrellas, tren de juguete, huerto gigante, carrusel, piano de suelo, fábrica de bloques y casa tetera
RIN = [(*TAL, 165), (*CAN, 135), (*TRE, 232), (*HUE, 165), (*CAR, 180), (*PIA, 172), (*FAB, 165), (*TET, 165)]
def llano(X, Y):   # el terreno se allana bajo cada rincón
    k = 1.
    for a, b, q in RIN: k = k*np.clip((np.hypot(X-a, Y-b)-q*.84)/(q*.4), 0, 1)
    return k
def hf(X, Y): return llano(X, Y)*(7*fnoise(X, Y, .003, 25)+2*fnoise(X, Y, .012, 26))*np.clip((shapely.distance(PISR, shapely.points(X, Y))-20)/90, 0, 1)*np.clip((np.hypot(X-1600, Y-500)-190)/110, 0, 1)
mundo(3200, hf); M.sol = dict(sun=4.1, elev=49, az=-126, warm=(1, .93, .78), skyk=1.05)
PLA = (1600, 1600); CAS = (2560, 2480); ALD = (640, 2420); LAG = (640, 640); FOR = (2600, 620); BOS = (400, 1520); MOL = (2830, 1540); JAR = (1600, 500); MET = (1600, 2330)
CREMA = ['#f6ead0', '#ecdcbc', '#fdf4e0']; ROJ = '#e0382f'; PIED = ['#a9a294', '#918a7c', '#c0baac', '#7f796c']; HOJ = ['#2f7a34', '#4fa045', '#8fce5c']; LAD = ['#c8703a', '#b85f2e', '#d68248', '#a9552a']
PIS = LineString([(1600+math.cos(a)*r, 1600+math.sin(a)*r*.96) for a in np.linspace(0, TAU, 160) for r in [735+62*math.sin(a*3+.6)+42*math.sin(a*5+1.4)]]); PIS = LineString(list(PIS.coords)[:-1]+[PIS.coords[0]]); AN = 104
PISR = PIS.buffer(AN/2, join_style=1); shapely.prepare(PISR)
def pol(x, y, a, r): return x+math.cos(a)*r, y+math.sin(a)*r
CAM_ = [[(1600, 1420), (1590, 1200), (1610, 900), (1600, 700)], [(1450, 1500), (1240, 1370), (1000, 1100), (850, 860)], [(1750, 1500), (1980, 1330), (2240, 1060), (2420, 830)], [(1420, 1620), (1180, 1640), (860, 1560), (640, 1530)], [(1780, 1620), (2020, 1650), (2380, 1602), (2560, 1642), (2728, 1656)], [(1460, 1730), (1240, 1900), (980, 2120), (820, 2270), (735, 2345)], [(1740, 1730), (1960, 1920), (2160, 2110), (2330, 2270)], [(1600, 1780), (1610, 1980), (1600, 2160), (1600, 2700), (1600, 3230)]]
SEND = [suave(LineString(c)) for c in CAM_]; SEN = unary_union([s.buffer(34) for s in SEND]); shapely.prepare(SEN)
TUB = [(1130, 420), (2060, 380), (300, 1090), (2940, 1050), (1020, 1890), (2210, 1420), (300, 2060), (2960, 2050), (1020, 2900), (2240, 2760), (1330, 1160), (1880, 2060)]
BLO = [(1340, 775, 0), (1390, 775, 1), (1440, 775, 0), (1490, 775, 1), (1540, 775, 0), (1600, 330, 1), (640, 2420, 1), (1240, 1500, 1), (1290, 1500, 0), (1340, 1500, 1), (1900, 1440, 1), (1950, 1440, 0), (2000, 1440, 1), (1330, 1960, 1), (1870, 1890, 1), (900, 330, 1), (2300, 340, 1), (2900, 1250, 1), (300, 1800, 1), (1290, 2620, 1), (1340, 2620, 0), (1390, 2620, 1), (1810, 2620, 1), (1860, 2620, 0), (1910, 2620, 1), (905, 1235, 1), (2335, 2030, 1), (2950, 2300, 1), (330, 2860, 1), (2300, 2960, 1)]
def capucha(x, y, z, r, c, sd=1, h=.62, pintas='#fff8ea', n=9, borde=None, forma=None):   # sombrero de seta. Formas: 0 cúpula, 1 plana con ombligo, 2 cónica con pico torcido, 3 vieja con mordiscos y láminas a la vista
    R = random.Random(sd); fo = (sd % 4 if r > 40 else 0) if forma is None else forma; m = mat('seta', .5, noise=.16, nscale=5, bump=.3, bscale=12, coat=.22, ao=.6); p1, p2 = R.uniform(0, 6), R.uniform(0, 6); nA, nR = 84, 20; H = r*h*(1, .62, 1.75, .8)[fo]; co = lin(c); os = lin(mix(c, '#2a0c10', .5)); mord = [(R.uniform(0, 1)+_*TAU/3, R.uniform(.16, .3), R.uniform(.16, .3)) for _ in range(3)] if fo == 3 else []
    def f(a):
        k = 1+.034*math.sin(3*a+p1)+.024*math.sin(5*a+p2)+.012*math.sin(11*a+p1*2)
        for b, w, d in mord: q = abs((a-b+math.pi) % TAU-math.pi)/w; k -= d*.55*(.5+.5*math.cos(q*math.pi))**.8 if q < 1 else 0
        return r*k
    def alt(t, a=0):   # altura del sombrero a una distancia t (0 centro, 1 borde)
        t = min(1, max(0, t)); q = (1-t*t)**.5
        if fo == 1: return H*(q**.7*.9+.34*math.exp(-(t/.2)**2)-.2*math.exp(-((t-.42)/.17)**2))
        if fo == 2: return H*((1-t)**.85*.72+q*.28)
        return H*q**.8
    lx, ly = (r*.2*math.cos(p1), r*.2*math.sin(p1)) if fo == 2 else (0, 0); des = lambda t: (1-t)**2; V, C_ = [], []
    for k in range(nR+1):
        t = math.sin(k/nR*math.pi/2) if fo != 2 else k/nR
        for i in range(nA):
            a = i*TAU/nA; rr = f(a)*t; est = 1+.09*math.sin(a*23+p1)*math.sin(a*7+p2)*t; q = t**3; V.append((x+math.cos(a)*rr+lx*des(t), y+math.sin(a)*rr+ly*des(t), z+alt(t, a))); mu = max(0, math.sin(a*2+p2)*.6+math.sin(a*5+p1)*.4-.35)*max(0, 1-abs(t-.8)/.26) if r > 40 else 0; col = (co*(1.16-.12*t)*(1-q*.72)+os*q*.72)*est; C_.append(col*(1-min(.85, mu*1.6))+lin('#5f8a34')*min(.85, mu*1.6))
    F = [[k*nA+i, (k+1)*nA+i, (k+1)*nA+(i+1) % nA, k*nA+(i+1) % nA] for k in range(nR) for i in range(nA)]; B(m, True).add((np.array(V), F), np.array(C_)); lab = [(x+math.cos(a)*f(a)*.985, y+math.sin(a)*f(a)*.985, z) for a in np.linspace(0, TAU, 73)]; B(m, True).add(tube(lab, r*.045, 8), borde or mix(c, '#3a1410', .42))
    if fo == 3 and r > 40: B(m, True).add(tr(cyl(r*.8, 2, 40, .4), x, y, z-5), '#d8bf92'); [B(m).add(tube([(x+math.cos(a)*r*.3, y+math.sin(a)*r*.3, z-1), (x+math.cos(a)*r*.93, y+math.sin(a)*r*.93, z-1)], 1.3, 4), '#a8865a') for a in np.linspace(0, TAU, 60)]
    P_ = [(R.uniform(0, 6), R.uniform(0, .08), R.uniform(.15, .23))]+[(R.uniform(-.3, .3)+i*TAU/6+sd, R.uniform(.44, .66), R.uniform(.08, .2)) for i in range(6)]+[(R.uniform(-.16, .16)+i*TAU/n+sd*.7, R.uniform(.82, .92), R.uniform(.05, .11)) for i in range(n)]; P_ = P_[(1 if fo == 2 else 0):]
    for a, d, sz in P_:   # verrugas en relieve, abombadas y de contorno irregular
        if any(abs((a-b+math.pi) % TAU-math.pi) < w+.12 for b, w, _ in mord) and d > .6: continue
        V = []; k = 18; cs, sn = math.cos(a), math.sin(a); al = r*sz*(.42 if r > 24 else .2); e1, e2 = R.uniform(0, 6), R.uniform(.05, .13)
        for t in (0, .45, .78, .96, 1.04):
            for i in range(k): b = i*TAU/k; u = sz*r*t*(1+e2*math.sin(2*b+e1)+e2*.6*math.sin(3*b+a)); px, py = cs*d*r+math.cos(b)*u, sn*d*r+math.sin(b)*u; dd = min(.997, math.hypot(px, py)/r); V.append((x+px+lx*des(dd), y+py+ly*des(dd), z+alt(dd)+(al*max(0, 1-t*t)**.6 if t <= 1 else -1.4)))
        F = [[q*k+i, (q+1)*k+i, (q+1)*k+(i+1) % k, q*k+(i+1) % k] for q in range(4) for i in range(k)]; B(m, True).add((np.array(V), F), pintas)
def cono(x, y, z, r, H, c, sd=1):   # tejado cónico de tejas redondas con bola dorada
    seed(sd); n = max(5, int(H/11)); B(stone(), True).add(tr(lathe([(r, 0), (.6, H)], 30), x, y, z-2), mix(c, '#000000', .5))
    n = max(7, int(math.hypot(r, H)/9)); an = math.atan2(H, r)
    for k in range(n):   # hileras de tejas planas de punta redonda, cada una montada sobre la de abajo
        t = k/n; R_ = r*(1-t)+2; q = max(7, int(TAU*R_/9.5)); w = TAU*R_/q; L = 15; te = Polygon([(-L/2, -w*.47), (L*.22, -w*.47), (L*.44, -w*.3), (L/2, 0), (L*.44, w*.3), (L*.22, w*.47), (-L/2, w*.47)])
        for i in range(q): a = (i+.5*(k % 2))*TAU/q; B(stone()).add(tr(tr(prism(te, 0, 2.8, .7), tilt=('Y', an)), x+math.cos(a)*(R_-3), y+math.sin(a)*(R_-3), z+H*t+3, rot=a), mix(c, ['#000000', '#ffffff'][RNG.random() < .45], RNG.uniform(.01, .13)))
    B(gold(), True).add(tr(ball(max(4, r*.12), 14), x, y, z+H+2), '#ffcf5a')
def bandera(x, y, z, a, L, c, c2='#ffd23f'):   # gallardete largo que ondea al viento
    B(metal(), True).add(tube([(x, y, z), (x, y, z+30)], 1.6, 8), '#c8a050'); m = 16; ca, sa = math.cos(a), math.sin(a)
    for w0, w1, col, dz in ((-9, 9, c, 0), (-2.6, 2.6, c2, .8)): V = [(x+ca*u*L-sa*((w0 if q == 0 else w1)*(1-u*.8)+math.sin(u*7)*5*u), y+sa*u*L+ca*((w0 if q == 0 else w1)*(1-u*.8)+math.sin(u*7)*5*u), z+27+math.sin(u*9)*2+dz) for u in np.linspace(0, 1, m) for q in (0, 1)]; B(cloth(), True).add((np.array(V), [[2*i, 2*i+1, 2*i+3, 2*i+2] for i in range(m-1)]), col)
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
    for i in range(8):   # un parterre en cada hueco que dejan los ocho senderos
        a = math.pi/8+i*math.pi/4; g = Polygon([pol(x, y, a+t, 266) for t in np.linspace(-.3, .3, 16)]+[pol(x, y, a+t, 214) for t in np.linspace(.3, -.3, 16)]).difference(SEN.buffer(20)).buffer(-9).buffer(14)
        g = max(polys(g), key=lambda q: q.area, default=None)
        if g is None or g.area < 2200: continue
        curb(g, 7, gz(x, y)-2, 12, CREMA); flowerbed(g.buffer(-8), gz(x, y)+4, [['#ff5a4a', '#ffd84a'], ['#ff8fc0', '#fff'], ['#8ab8ff', '#fff'], ['#ffb03a', '#fff2a0']][i % 4], dens=.022); solmasa(g, 16)
    [poste(*pol(x, y, a, 214), 64) for a in (.32, 1.95, 3.5, 5.2)]
def castillo():   # castillo sobre su foso: seis lienzos con adarve y almenas, puerta con rastrillo abierto, patio de armas al que se entra y torre del homenaje al fondo
    x, y = CAS; an = Point(x, y).buffer(352, 40).difference(Point(x, y).buffer(288, 40)); PU = math.atan2(1600-y, 1600-x); ux, uy = math.cos(PU), math.sin(PU); br = LineString([(x+ux*230, y+uy*230), (x+ux*400, y+uy*400)]).buffer(54); lago(an, water('foso', '#145f9c', '#4fb4dc', '#a4e4f8', scale=3.2), 'agua', orilla=None, corte=20, prof=30, puentes=br)
    for r0, r1 in ((352, 370), (272, 288)): ringstones(x, y, r0, r1, int(r1/7), -4, 12, CREMA, b=3)
    puente(x+ux*374, y+uy*374, x+ux*262, y+uy*262, 96, ('#b98a54', '#a87a46', '#c89a62')); z = 2; cobbles(circle(x, y, 270, 80), 34, z-2, 6, ['#c9a98c', '#bd9c80', '#d4b698', '#b08e74'], gap=3)
    MU = ['#e6c6a8', '#dcb898', '#efd2b6', '#d2ac8c']; TE = ['#2f6ac0', '#c8382f']; W = 236; ap = W*math.cos(math.pi/6); P6 = [pol(0, 0, math.pi/6+i*TAU/6, W) for i in range(6)]
    def lienzo(p, q, hueco=0):
        L = math.hypot(q[0]-p[0], q[1]-p[1]); t = math.atan2(q[1]-p[1], q[0]-p[0]); c = ((p[0]+q[0])/2, (p[1]+q[1])/2); g = lambda u, v: (c[0]+math.cos(t)*u-math.sin(t)*v, c[1]+math.sin(t)*u+math.cos(t)*v)
        for u0, u1 in (((-L/2, -hueco), (hueco, L/2)) if hueco else ((-L/2, L/2),)):
            um = (u0+u1)/2; l = u1-u0; B(stone()).add(tr(cbox(l, 38, 78, 2), *g(um, 0), 0, rot=t), '#c9a68a'); k = max(1, int(l/21)); [B(stone()).add(tr(cbox(l/k-1.4, 11.6, 3.4, 1), *g(u0+(e+.5)*l/k, (f-1)*12.4), 78, rot=t), pick(MU, .05)) for e in range(k) for f in range(3)]
            k = max(1, int(l/27)); [B(stone()).add(tr(cbox(17, 9, 17, 2.4), *g(u0+(e+.5)*l/k, s_*18.5), 76, rot=t), pick(['#f6dfc6', '#ecd0b2'], .04)) for e in range(k) for s_ in (-1, 1)]
            for e in range(int(l/20)+1): xx, yy = g(u0+min(l, e*20), 0); wx, wy = x+math.cos(PU)*xx-math.sin(PU)*yy, y+math.sin(PU)*xx+math.cos(PU)*yy; sol(wx, wy, 21)
    def torre_(px, py, r, h, c, sd, H=1.5): B(stone(), True).add(tr(lathe([(r, 0), (r*.92, 18), (r*.9, h), (r*1.08, h+10), (r*1.08, h+18)], 34), px, py), '#e2c2a4'); [B(stone()).add(tr(cbox(11, 9, 12, 2), *[a_+b_ for a_, b_ in zip((px, py), pol(0, 0, a, r*1.0))], h+16, rot=a), '#f6dfc6') for a in np.linspace(0, TAU, int(r/2.7)+1)[:-1]]; cono(px, py, h+18, r*.86, r*H, c, sd)
    def en():
        for i in range(6): lienzo(P6[i], P6[(i+1) % 6], 58 if i == 5 else 0)
        for i, p in enumerate(P6): torre_(*p, 41, 104, TE[i % 2], 31+i); bandera(*p, 104+18+61, -PU+.5+.12*i, 74, TE[(i+1) % 2])
        for s_ in (-1, 1): torre_(ap+4, s_*76, 27, 96, TE[1], 51+s_, 1.35)
        B(stone()).add(tr(cbox(34, 116, 26, 3), ap+2, 0, 74), '#e6c6a8'); [B(stone()).add(tr(cbox(9, 15, 14, 2), ap+2+s_*14, q*24, 99), '#f6dfc6') for s_ in (-1, 1) for q in (-2, -1, 0, 1, 2)]; [B(metal(), True).add(tube([(ap+20, q, 60), (ap+22, q, 78)], 2.6, 8), '#4a4650') for q in range(-44, 45, 11)]; [B(cloth()).add(tr(cbox(3, 24, 1, .3), ap+22, q, 70), '#c8382f') for q in ()]
        B(cloth()).add(tr(cbox(196, 46, 2, .6), 112, 0, 3), '#b82c3a'); [B(gold()).add(tr(cbox(196, 3, 2.6, .6), 112, s_*20, 3), '#ffcf5a') for s_ in (-1, 1)]
        X = -96; B(stone(), True).add(tr(lathe([(94, 0), (88, 24), (84, 132), (95, 144), (95, 156)], 60), X, 0), '#e8caae'); [B(stone()).add(tr(cbox(15, 12, 16, 2.4), X+math.cos(a)*89, math.sin(a)*89, 154, rot=a), '#f6dfc6') for a in np.linspace(0, TAU, 21)[:-1]]; capucha(X, 0, 156, 74, '#d8342c', 12, h=.72, n=12, forma=0); st = Polygon([pol(X, 0, k*math.pi/5, 25 if k % 2 == 0 else 12) for k in range(10)]).buffer(-2).buffer(4); B(gold()).add(prism(st, 208, 218, 3), '#ffd23f')
        for a in (-.95, .95): p = (X+math.cos(a)*100, math.sin(a)*100); torre_(*p, 24, 128, TE[0], 61+int(a*3), 1.5)
        [B(stone()).add(tr(cbox(16, 62-k*6, 8+k*5, 2), X+128-k*14, 0), '#f0d8bc') for k in range(3)]; [B(cloth()).add(tr(cbox(2.4, 26, 62, .6), X+90, s_*34, 60), TE[0]) for s_ in (-1, 1)]
    grupo(en, x, y, 4, PU); g = lambda u, v: (x+math.cos(PU)*u-math.sin(PU)*v, y+math.sin(PU)*u+math.cos(PU)*v)
    for p in P6: sol(*g(*p), 42)
    [sol(*g(ap+4, s_*76), 28) for s_ in (-1, 1)]; sol(*g(-96, 0), 96); [sol(*g(-96+math.cos(a)*100, math.sin(a)*100), 25) for a in (-.95, .95)]
    # patio de armas: dianas, balas de heno, armero y dos parterres
    for s_ in (-1, 1):
        p = g(58, s_*122); q = irreg(Point(*p).buffer(30), -4, 5, 71+s_, 20); curb(q, 6, 2, 11, CREMA); flowerbed(q.buffer(-7), 7, [['#ff5a4a', '#ffd84a'], ['#ff8fc0', '#fff']][s_ > 0], dens=.03); sol(*p, 30)
    for u, v in ((-20, 142), (6, 158)): p = g(u, v); B(leaf(), True).add(tr(tr(cyl(15, 30, 20, 3), tilt=('X', 1.57)), p[0], p[1]+15, 15), '#e0b850'); sol(*p, 17)
    p = g(-10, -148); grupo(lambda: (B(wood()).add(tr(cbox(66, 12, 26, 2), 0, 0), '#8a5a34'), [B(metal(), True).add(tube([(-26+k*13, -8, 8), (-26+k*13, 5, 52)], 1.7, 8), '#c8ced6') for k in range(5)], [B(metal(), True).add(tr(ball(3.6, 8), -26+k*13, 5, 53), '#e8ecf2') for k in range(5)]), *p, 2, PU); sol(*p, 22)
    for s_ in (-1, 1): p = g(300, s_*70); poste(*p, 70, '#ffd08a'); p = g(150, s_*58); B(stone(), True).add(tr(lathe([(11, 0), (8, 8), (8, 34), (14, 42)], 16), *p, 2), '#a8866a'); B(glow(4), True).add(tr(ball(6, 10), *p, 46), '#ffb04a'); sol(*p, 13); DATA['fuego'].append([round(p[0]), round(p[1]), 11])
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
    x, y = FOR; an = irreg(Point(x, y).buffer(272, 30), -9, 9, 61, 60).difference(irreg(Point(x, y).buffer(188, 30), -9, 9, 62, 50)); PU = math.atan2(830-y, 2420-x); u = (math.cos(PU), math.sin(PU)); br = LineString([(x+u[0]*120, y+u[1]*120), (x+u[0]*330, y+u[1]*330)]).buffer(42); lago(an, lava('lavar', 1.7, 2.1, '#1a0806', '#d8480e', '#ffb03a'), 'lava', orilla=None, corte=20, prof=30, puentes=br, z=-6)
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
    luz(x, y, 420, '255,120,50', .25); g = lambda u, v: (x+math.cos(PU)*u-math.sin(PU)*v, y+math.sin(PU)*u+math.cos(PU)*v); hie = lambda: mat('hierro', .45, metal=.7, noise=.2, nscale=6, bump=.2, bscale=20, ao=.6)
    for k in range(6):   # pilares de basalto en el borde con cadenas colgando de uno a otro
        a = PU+.5+k*(TAU-1)/5; p = pol(x, y, a, 176); B(stone(), True).add(tr(lathe([(17, 0), (13, 10), (13, 56), (18, 62), (18, 68), (7, 82)], 8), *p, 0), '#4c4654'); sol(*p, 16)
        if k < 5: b = PU+.5+(k+1)*(TAU-1)/5; [B(hie(), True).add(tr(torus(5, 1.7, 12, 6), *pol(x, y, a+(b-a)*t, 176+10*math.sin(math.pi*t)), 64-30*math.sin(math.pi*t), rot=a+(b-a)*t+(1.57 if e % 2 else 0), tilt=('X', .9 if e % 2 else .2)), '#8a8690') for e, t in enumerate(np.linspace(.05, .95, 25))]
    for u, v, q in ((-30, 138, 17), (22, -140, 15)): p = g(u, v); B(hie(), True).add(tr(ball(q, 18), *p, q), '#3a3642'); [B(hie(), True).add(tr(tr(lathe([(4, 0), (.3, 13)], 8), tilt=('Y', b_)), p[0]+math.cos(a)*q*math.sin(b_)*.9, p[1]+math.sin(a)*q*math.sin(b_)*.9, q+q*math.cos(b_)*.9, rot=a), '#b8b2bc') for b_ in (.5, 1.2) for a in np.linspace(0, TAU, 7)[:-1]]; sol(*p, q+3)
    for u, v in ((130, 60), (134, -56)): p = g(u, v); B(bone() if 'bone' in globals() else stone(), True).add(tr(ball(8, 12), *p, 7), '#e8dcc4'); [B(stone(), True).add(tube([(p[0]-14, p[1]+10+k*5, 3), (p[0]+12, p[1]+14+k*4, 3)], 2, 6), '#e0d2b8') for k in range(2)]
    for k in range(26): a, q = RNG.uniform(0, TAU), RNG.uniform(200, 262); p = pol(x, y, a, q); br.buffer(16).contains(Point(*p)) or B(stone(), True).add(tr(rock(RNG.uniform(8, 19), .35, .3), *p, -7), pick(['#2a1c1a', '#382420', '#231614']))
def molino_():   # molino de viento sobre la colina: tambor de piedra con mirador, torre encalada que se estrecha, sombrero de seta y eje al sureste (las aspas las gira el juego)
    e0 = RNG.getstate(); seed(3111); x, y = 2836, 1486; z = 78; EJE = .55; ESC = 2.2; d = lambda a, r: (x+math.cos(a)*r, y+math.sin(a)*r); hueco = lambda a, w=.3: abs((a-ESC+math.pi) % TAU-math.pi) < w
    for k in range(5): ringstones(x, y, 60-k*.6, 76-k*.6, 26, z-62+k*13, 13, ['#c9b48e', '#d8c8a0', '#b8a27c', '#e6d8b4'], off=k*.5, b=2.4)
    slab(circle(x, y, 74, 56), z, z+5, '#a9743f', wood(), 1.5)
    for q in np.arange(-70, 71, 10.6): h = math.sqrt(max(0, 73**2-q*q)); B(wood()).add(tr(cbox(9.6, h*2-3, 4, 1.3), x+q, y, z+4), pick(['#c08a4e', '#b07a42', '#cf9a5c']))   # tarima del mirador
    N = 22; A = [a for a in np.arange(N)*TAU/N if not hueco(a)]
    for a in A: B(wood(), True).add(tr(lathe([(4.4, 0), (3.4, 6), (3.4, 21), (5, 24), (3, 29), (.3, 30)], 10), *d(a, 69), z+7), '#fff4ea')
    for h in (16, 25): t = [a for a in np.linspace(ESC+.32, ESC+TAU-.32, 60)]; B(wood(), True).add(tube([(*d(a, 69), z+7+h) for a in t], 2.4 if h > 20 else 1.7, 8), '#e0503a' if h > 20 else '#fff4ea')
    B(stone(), True).add(tr(lathe([(53, 0), (53, 9), (49, 11), (42, 60), (36, 104), (40, 108), (40, 114)], 44), x, y, z+6), '#fff6ea'); B(stone(), True).add(tr(torus(52, 3.4, 44, 8), x, y, z+15), '#e0503a')
    for a in np.arange(8)*TAU/8+.2: B(wood(), True).add(tube([(*d(a, 50.6), z+18), (*d(a, 43.4), z+66), (*d(a, 37.4), z+110)], 3, 7), '#a8643a')   # entramado de vigas por la torre
    for a in (EJE+1.05, EJE-.95, EJE+3.7):   # ventanas con su luz y su jardinera
        p = d(a, 47); B(wood()).add(tr(cbox(8, 21, 24, 2), *p, z+30, rot=a), '#7a4a2a'); B(glow(2.6)).add(tr(cbox(4, 14, 17, 1), *d(a, 51), z+34, rot=a), '#ffd98a'); B(wood()).add(tr(cbox(9, 25, 7, 1.5), *d(a, 54), z+24, rot=a), '#c0392f'); [flower(*d(a+k*.13, 55), z+33, 5, ['#ff8fc0', '#fff', '#ffd84a'][k+1], n=5) for k in (-1, 0, 1)]; luz(*d(a, 62), 60, '255,210,120', .25)
    B(wood()).add(tr(cbox(10, 34, 46, 3), *d(ESC, 49), z+6, rot=ESC), '#7a4a2a'); B(wood()).add(tr(cbox(5, 25, 39, 2), *d(ESC, 54), z+6, rot=ESC), '#3f8fd8')   # puerta azul con toldillo de rayas
    for k in range(-3, 4): B(cloth()).add(tr(cbox(27, 6.6, 2.6, .8), *(d(ESC, 60)[0]-math.sin(ESC)*k*6.7, d(ESC, 60)[1]+math.cos(ESC)*k*6.7), z+52-abs(k)*.5, rot=ESC, tilt=('Y', .35)), '#e0382f' if k % 2 else '#fff6ea')
    capucha(x, y, z+112, 38, '#3f8fd8', 8, h=1.05, forma=0); B(gold(), True).add(tr(lathe([(6, 0), (3, 7), (6.6, 13), (4, 19), (.3, 22)], 16), x-3, y-2, z+154), '#ffcf3a')
    B(wood(), True).add(tube([(*d(EJE, 10), z+128), (*d(EJE, 76), z+126)], 6.4, 12), '#7a4a2a'); [B(metal(), True).add(tr(tr(torus(7.4, 1.8, 20, 6), 0, 0, 0, tilt=('Y', math.pi/2)), *d(EJE, q), z+127, rot=EJE), '#8f98a8') for q in (48, 58)]; B(wood()).add(tr(cbox(24, 22, 26, 3), *d(EJE, 38), z+114, rot=EJE), '#c08a4e')
    for a, r_, s_ in ((-1.35, 60, 1), (-1.6, 60, .9), (-1.48, 58, .8)): B(cloth(), True).add(tr(lathe([(9*s_, 0), (11*s_, 7), (9*s_, 16), (4*s_, 20), (5.6*s_, 24), (.3, 23)], 14), *d(a, r_), z+8+(14 if s_ == .8 else 0)), '#f0e2c0')   # sacos de harina
    barrel(*d(-.95, 60), 8, 18, z+8, '#a9743f'); DATA['molino'] = [[round(d(EJE, 78)[0]), round(d(EJE, 78)[1]), EJE]]; RNG.setstate(e0)
def colinas():   # colinas redondas en terrazas con ojos de flor y un molino de viento de tela
    for x, y, r, n in [(2840, 1500, 170, 4), (1180, 640, 96, 3), (2050, 640, 88, 3), (330, 330, 84, 3), (2930, 2900, 92, 3), (240, 2680, 80, 3), (2920, 330, 90, 3)]:
        for k in range(n):   # cada terraza: talud de tierra y piedra y manto de hierba con flores en el borde
            q = irreg(Point(x-k*7*math.cos(x), y-k*7*math.sin(y)).buffer(r*(1-k*.25)), -r*.09, r*.09, int(x+k*7), 26); z = k*20; B(stone()).add(prism(q, z-14, z+15, 5), pick(['#a87c4a', '#9a6e40', '#b88a56'], .05)); b_ = q.exterior; [B(stone(), True).add(tr(rock(RNG.uniform(5, 11), .8), *b_.interpolate(t).coords[0], z-2), pick(PIED)) for t in np.arange(0, b_.length, 24) if RNG.random() < .6]; B(soil()).add(prism(q.buffer(-2), z+14, z+16.4, .4), '#2f6a2c'); lawn(q.buffer(3), z+15, .11, [('#3a7f34', '#6fb84a', '#2f6e2c'), ('#46903a', '#7fc854', '#3a7f34'), ('#52a040', '#92d85e', '#46903a'), ('#5fae48', '#a4e26a', '#52a040')][k], (6, 13))
            for t in np.arange(RNG.uniform(0, 30), b_.length, 34): px, py = q.buffer(-9).exterior.interpolate(t).coords[0] if not q.buffer(-9).is_empty and q.buffer(-9).geom_type == 'Polygon' else (x, y); RNG.random() < .62 and [(lambda fx, fy, s_, c_: flower(fx, fy, z+24, s_, c_, n=5) if abs((fx-x)*math.sin(2.2)-(fy-y)*math.cos(2.2)) > 24 or (fx-x)*math.cos(2.2)+(fy-y)*math.sin(2.2) < 0 else None)(px+RNG.gauss(0, 6), py+RNG.gauss(0, 6), RNG.uniform(5, 8), RNG.choice(['#fff', '#ffd84a', '#ff8fc0', '#ff6a5a'])) for _ in range(3)]
        if n < 4: bush(x+r*.12, y-r*.1, r*.26, n*20-4, cols=('#1f5a2a', '#2f7a34', '#5fae48', '#b8e878'), leafs=4.6, dens=.12, flowers=(['#fff', '#ffd84a'], .05))
        ne = int((r*.66+10)/12.5)+1
        for e in range(ne): d = r+10-e*12.5; k = min(n-1, max(-1, int((r-d+13)/(r*.25)) if d < r+5 else -1)); B(stone()).add(tr(cbox((46 if n == 4 else 30)*(1-.25*e/ne), 11, 30, 2.4), x+math.cos(2.2)*d, y+math.sin(2.2)*d, (k*20+19 if k >= 0 else 0)-8, rot=2.2+1.57), pick(CREMA))   # escalones que asoman por encima de la hierba hasta lo alto
        sol(x, y, r+2)
    molino_()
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
def fuente(x, y):   # fuente de tres copas en forma de seta vuelta, con peces dorados que escupen agua y una estrella en lo alto (los chorros los pone el juego)
    B(stone(), True).add(tr(lathe([(86, 0), (86, 14), (89, 18), (89, 25), (74, 25), (72, 20), (72, 7), (.3, 7)], 64), x, y), '#f0e2c4'); [B(gloss()).add(tr(cbox(12, 5, 9, 1), *pol(x, y, a, 86.5), 4, rot=a+math.pi/2), c) for i, a in enumerate(np.arange(28)*TAU/28) for c in [['#e0382f', '#3f8fd8', '#ffd23f', '#4fae5a'][i % 4]]]
    B(water('fuen', '#1f8ac8', '#7fe2f4', '#f4feff', scale=5)).add(tr(prism(circle(0, 0, 73, 60), 15, 17), x, y), '#fff'); sol(x, y, 84)
    for rr, z, c in ((46, 34, '#e0382f'), (28, 58, '#3f8fd8'), (14, 78, '#ffd23f')):
        B(stone(), True).add(tr(cyl(rr*.3, 26, 24, 2), x, y, z-22), '#f6ead0'); B(gloss(), True).add(tr(lathe([(rr*.3, 0), (rr*.8, 4), (rr, 12), (rr*1.03, 16), (rr*.92, 16), (rr*.86, 11), (.3, 9)], 44), x, y, z), c); B(water('fuen')).add(tr(prism(circle(0, 0, rr*.89, 40), 12.4, 14), x, y, z), '#fff'); [B(gloss(), True).add(tr((ball(1, 12)[0]*np.array([rr*.09, rr*.09, 1.2]), ball(1, 12)[1]), *pol(x, y, a, rr*.97), z+15.6), '#fff8ea') for a in np.arange(12)*TAU/12]
    st = Polygon([pol(x, y, -math.pi/2+i*math.pi/5, 11 if i % 2 == 0 else 5) for i in range(10)]).buffer(1.4); B(gold()).add(prism(st, 95, 100, 2), '#ffd23f')
    for a in np.arange(4)*TAU/4+math.pi/4: px, py = pol(x, y, a, 62); B(gold(), True).add(tr((ball(1, 16)[0]*np.array([12, 6.4, 7]), ball(1, 16)[1]), px, py, 21, rot=a+math.pi), '#ffb63a'); B(gold()).add(tr(prism([(0, 0), (11, -8), (8, 0), (11, 8)], 0, 3, .6), *pol(px, py, a, 9), 21, rot=a), '#ff9a2a')
def jardin():   # jardín del norte: plazoleta con reloj de flores; al sur, estanque de nenúfares y la merienda con la tarta gigante
    x, y = JAR; ringstones(x, y, 156, 174, 38, 0, 9, CREMA, b=3, a0=math.pi/2+.24, a1=math.pi/2+TAU-.24); cobbles(circle(x, y, 154, 60), 34, 0, 6, ['#f2d8a2', '#e8c88c', '#f8e6bc', '#dcb878'], gap=3); fuente(x, y)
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
        for i in range(RNG.randint(3, 6)): r = RNG.uniform(7, 15); px, py = x+RNG.gauss(0, 24), y+RNG.gauss(0, 20); B(stone(), True).add(tr(cyl(r*.36, r*.9, 12, 1), px, py, gz(px, py)-1), '#f4e6c8'); capucha(px, py, gz(px, py)+r*.8, r, RNG.choice([ROJ, '#f0a03a', '#a05ac8', '#3f8fd8', '#e85a8a'] if x > 820 else ['#6ad8f0', '#a05ac8', '#e85a8a', '#f0c84a', '#58c8a0']), i, n=4)
LIB = unary_union([Point(*PLA).buffer(290), Point(*JAR).buffer(300), Point(1375, 2905).buffer(180), Point(1900, 2860).buffer(215), PISR.buffer(64), SEN.buffer(16), Point(548, 1526).buffer(128), Point(*CAS).buffer(400), Point(*ALD).buffer(440), Point(LAG[0]+20, LAG[1]+40).buffer(330), Point(*FOR).buffer(320), Point(2840, 1500).buffer(200), sbox(1140, 2370, 2040, 2530)]+[Point(a, b).buffer(r) for a, b, r in [(1180, 640, 116), (2050, 640, 108), (330, 330, 104), (2930, 2900, 112), (240, 2680, 100), (2920, 330, 110)]]+[Point(a, b).buffer(66) for a, b in TUB]+[Point(a, b).buffer(52) for a, b, _ in BLO]+[Point(a, b).buffer(q) for a, b, q in RIN])
def arbolado():
    reg = sbox(40, 40, 3160, 3160).difference(LIB)
    for i, (x, y) in enumerate(dispersa(Point(*BOS).buffer(330).intersection(reg), 17, 118, 21, 90)): copa(x, y, RNG.uniform(52, 112), 'stpsbt'[i % 6], (i//2) % 2, trunk='#e8d8b8')
    for i, (x, y) in enumerate(dispersa(sbox(40, 40, 3160, 3160).difference(LIB.buffer(38)).difference(Point(*BOS).buffer(330)), 118, 108, 23, 60)): k = RNG.choice('bbbbbpst'); copa(x, y, RNG.uniform(52, 84), k, i % 2)
    for x, y in dispersa(reg, 250, 58, 25):
        k = RNG.random(); z = gz(x, y)
        if any(math.hypot(x-c[0], y-c[1]) < c[2]+14 for c in DATA['copa']): continue   # nada de matorrales asomando por encima de una seta
        if k < .3: r = RNG.uniform(20, 34); bush(x, y, r, z, cols=('#1f5a2a', '#2f7a34', '#4fa045', '#9fd868'), leafs=4.6, dens=.1, flowers=([RNG.choice(['#ff8fb0', '#ffd84a', '#fff'])], .04)); sol(x, y, r*.75)
        elif k < .75: c = RNG.choice([['#ff5a4a', '#ff8a6a'], ['#ffd84a', '#fff2a0'], ['#fff', '#ffe0ec'], ['#8ab8ff', '#c8dcff'], ['#ff8fc0', '#ffc8e0']]); [flower(x+RNG.gauss(0, 20), y+RNG.gauss(0, 15), z+9, RNG.uniform(7, 11), RNG.choice(c), n=5) for _ in range(7)]; matas(x+NR.normal(0, 18, 7), y+NR.normal(0, 14, 7), 13, HOJ, k=8)
        else: n = RNG.randint(4, 8); matas(x+NR.normal(0, 22, n), y+NR.normal(0, 16, n), RNG.uniform(14, 24), HOJ, k=11, alto=1.1)
def prados():   # vallas, madrigueras, cestas, carteles, colmenas y senderitos de losas entre los radios
    reg = sbox(120, 120, 3080, 3080).difference(LIB.buffer(26)); shapely.prepare(reg); lib = lambda x, y, r: reg.contains(Point(x, y).buffer(r)) and all(math.hypot(x-a, y-b) > q+r+6 for a, b, q in DATA['sol']) and all(math.hypot(x-c[0], y-c[1]) > c[2]*.8+r for c in DATA['copa']); n = [0]*6; seed(505)
    for x, y in dispersa(reg, 170, 96, 91, 60):
        k = RNG.randrange(6)
        if n[k] > 13 or not lib(x, y, 40): continue
        z = gz(x, y); n[k] += 1; a = RNG.uniform(0, TAU)
        if k == 0:   # tramo de valla blanca con enredadera
            Q_ = [(x+math.cos(a+e*.42)*58, y+math.sin(a+e*.42)*58) for e in range(-3, 4)]   # vallita curva que abraza un macizo de flores
            for e, p in enumerate(Q_):
                B(wood()).add(tr(cbox(6, 6, 24, 1.8), *p, z), '#fff6e4'); B(wood(), True).add(tr(ball(3.6, 8), *p, z+25), '#ffd23f')
                if e < 6: q_ = Q_[e+1]; r_ = math.atan2(q_[1]-p[1], q_[0]-p[0]); [B(wood()).add(tr(cbox(math.dist(p, q_), 3, 4, .8), (p[0]+q_[0])/2, (p[1]+q_[1])/2, z+q, rot=r_), '#f6ead0') for q in (8, 17)]
                sol(*p, 11)
            c_ = RNG.choice([['#ff8fc0', '#fff'], ['#ffd84a', '#ff9a4a'], ['#8ab8ff', '#e8f0ff']]); [flower(x+math.cos(a)*18+RNG.gauss(0, 15), y+math.sin(a)*18+RNG.gauss(0, 15), z+RNG.uniform(7, 13), RNG.uniform(6, 10), RNG.choice(c_), n=6) for _ in range(20)]; matas(x+math.cos(a)*18+NR.normal(0, 16, 9), y+math.sin(a)*18+NR.normal(0, 16, 9), 12, HOJ, k=8)
        elif k == 1:   # madriguera
            B(soil(), True).add(tr((ball(1, 20)[0]*np.array([30, 25, 13]), ball(1, 20)[1]), x, y, z, rot=a), '#8a6238'); B(soil(), True).add(tr((ball(1, 18)[0]*np.array([13, 14, 5]), ball(1, 18)[1]), x+math.cos(a)*13, y+math.sin(a)*13, z+9, rot=a), '#1c1008'); [B(stone(), True).add(tr(rock(RNG.uniform(3, 6), .7), x+math.cos(a+q)*31, y+math.sin(a+q)*27, z), '#a9824e') for q in np.linspace(-1.2, 1.2, 7)]; sol(x, y, 24)
        elif k == 2:   # cesta con setas
            B(wood(), True).add(tr(lathe([(15, 0), (20, 18), (22, 20), (18, 20), (15, 5), (.4, 5)], 26), x, y, z), '#b98a4c'); [B(wood(), True).add(tr(torus(q, 1, 26, 6), x, y, z+w), '#8a6234') for q, w in ((17, 6), (19, 13))]; [capucha(x+math.cos(q)*8, y+math.sin(q)*8, z+16, 7.6, c, int(q*5), n=4) for q, c in ((0, ROJ), (2.1, '#d88a34'), (4.2, '#3f8fd8'))]; B(wood(), True).add(tube([(x-20*math.cos(a), y-20*math.sin(a), z+19), (x, y, z+40), (x+20*math.cos(a), y+20*math.sin(a), z+19)], 1.8, 8), '#8a6234'); sol(x, y, 20)
        elif k == 3:   # cartel con flecha
            B(wood()).add(tr(cbox(7, 7, 50, 1.6), x, y, z), '#8a5a34'); B(wood()).add(tr(prism(Polygon([(-30, -10), (20, -10), (36, 0), (20, 10), (-30, 10)]), 0, 5, 1.4), x, y, z+48, rot=a), '#c9924e'); capucha(x-math.cos(a)*14, y-math.sin(a)*14, z+53, 7, ROJ, 3, n=4); sol(x, y, 9)
        elif k == 4:   # colmena sobre tocón
            B(wood(), True).add(tr(cyl(20, 14, 22, 2), x, y, z), '#7a5030'); [B(leaf(), True).add(tr(torus(15-q*q*.7, 4.6, 26, 8), x, y, z+18+q*7), ['#e8b83c', '#d8a42c'][q % 2]) for q in range(4)]; B(leaf(), True).add(tr(ball(8, 12), x, y, z+42), '#e8b83c'); sol(x, y, 21); DATA.setdefault('colmena', []).append([round(x), round(y)])
        else:   # tronco con setitas
            B(wood(), True).add(tr(tube([(-36, 0, 12), (36, 0, 12)], 13, 16), x, y, z, rot=a), '#7a5432'); [B(wood(), True).add(tr(tr(cyl(11.6, 1.4, 18, .4), tilt=('Y', s_*1.57)), x+math.cos(a)*36.5*s_, y+math.sin(a)*36.5*s_, z+12, rot=a), '#d8b078') for s_ in (-1, 1)]; [capucha(x+math.cos(a)*q-math.sin(a)*w, y+math.sin(a)*q+math.cos(a)*w, z+25, u, c, int(q+50), n=4) for q, w, u, c in ((-20, 3, 8, '#e85a8a'), (-6, -4, 6, '#e85a8a'), (14, 5, 9, '#f0a03a'))]; solcaja(x, y, 78, 26, a)
def suelo_():
    CAM = unary_union(M.CAM+[Point(*PLA).buffer(182), Point(*ALD).buffer(118), Point(*JAR).buffer(172)]); shapely.prepare(CAM)
    def cf(X, Y, Z):
        n1, n2, n3 = fnoise(X, Y, .004, 1), fnoise(X, Y, .02, 2), fnoise(X, Y, .07, 3, 2); u, v = (X+Y)*.7071/118, (X-Y)*.7071/118; q = np.tanh(6*np.sin(math.pi*u)*np.sin(math.pi*v))*.5+.5; t = np.clip(.46+.2*n1+.1*n2+.4*(q-.5), 0, 1); c = ramp(t, [(0, '#357f34'), (.5, '#57a840'), (1, '#93d458')])   # césped segado a cuadros
        for p, R, cc, w in [(FOR, 330, '#5a4a44', 130), (BOS, 300, '#3f7a44', 160)]: k = (1-sm((np.hypot(X-p[0], Y-p[1])+n2*46-R+w/2)/w))[..., None]*.85; c = c*(1-k)+lin(cc)*(1+.25*n3[..., None])*k
        d = shapely.distance(PISR, shapely.points(X, Y)); k = (np.clip(1-(d+n2*16)/30, 0, 1)*.8)[..., None]; c = c*(1-k)+lin('#b08a54')*(1+.2*n3[..., None])*k
        m = np.clip(1-shapely.distance(CAM, shapely.points(X, Y))/18+n3*.3, 0, 1)[..., None]*.9; return c*(1-m)+lin('#c8a468')*(1.05+.2*n3[..., None])*m
    suelo(cf); Q = unary_union([*[h.buffer(9) for h in M.hoyos], CAM.buffer(2), shapely.affinity.rotate(sbox(1793, 2783, 2007, 2937), .12, use_radians=True), shapely.affinity.scale(Point(548, 1526).buffer(84), 1, 1), PISR.buffer(15), Point(*CAS).buffer(372), Point(*FOR).buffer(290), Point(*CAN).buffer(100), Point(*CAR).buffer(134), Point(*TET).buffer(130), sbox(TAL[0]-126, TAL[1]-90, TAL[0]+126, TAL[1]+96), sbox(PIA[0]-160, PIA[1]-84, PIA[0]+160, PIA[1]+72), sbox(FAB[0]-138, FAB[1]-108, FAB[0]+134, FAB[1]+108), sbox(HUE[0]-120, HUE[1]-110, HUE[0]+120, HUE[1]+98), LineString(DATA['via']+DATA['via'][:1]).buffer(26)]); A_ = sbox(0, 0, 3200, 3200); u = 118
    briznas(A_.difference(Q), .075, ('#3f8a34', '#8fd058', '#357a2e'), H=(5, 10)); L_ = Q.buffer(10); shapely.prepare(L_); X, Y = NR.uniform(0, 3200, 9000), NR.uniform(0, 3200, 9000); k = libre(L_, X, Y) & (fnoise(X, Y, .005, 8) > .1); matas(X[k], Y[k], 6, ['#fff8e0', '#ffe070', '#ffc0d8'], k=4, alto=.5)
# ---------------------------------------------------------------- piezas
def kart(c, casco, pelo, vacio=False):   # el kart de los vecinos; vacío, sin piloto
    import gente as g
    m = mat('chapa', .28, noise=.03, coat=.8, ao=.5); B(m).add(prism(Polygon([(-34, -14), (-10, -17), (20, -12), (40, -7), (40, 7), (20, 12), (-10, 17), (-34, 14)]).buffer(4), 7, 18, 5), c); B(m).add(prism(rrect(34, -17, 44, 17, 5), 6, 14, 3), '#fff6e4'); B(gloss()).add(prism(rrect(-32, -12, -4, 12, 6), 16, 22, 3), '#2a2d36'); [B(soil(), True).add(tr(tr(cyl(11, 10, 22, 3), tilt=('X', math.pi/2)), q, s*22+5, 11), '#1c1e22') or B(metal(), True).add(tr(tr(cyl(5, 11, 14, 1), tilt=('X', math.pi/2)), q, s*22+5.6, 11), '#ffd23f') for q in (-26, 26) for s in (-1, 1)]; [B(metal(), True).add(tube([(-34, s*7, 18), (-46, s*8, 20)], 3, 8), '#c8ced6') for s in (-1, 1)]
    if vacio: B(soil(), True).add(tr(tr(torus(7, 1.6, 18, 6), tilt=('Y', .5)), 8, 0, 23), '#2a2d36'); return
    g.elip(-12, 0, 24, 9, 10, 9, casco); capucha(-12, 0, 32, 15, casco, 4, h=.8, n=6); [g.elip(5, s*8, 24, 3.4, 3.4, 3, '#fff') for s in (-1, 1)]; B(soil(), True).add(tr(tr(torus(7, 1.6, 18, 6), tilt=('Y', .5)), 8, 0, 23), '#2a2d36')
def el(x, y, z, a, b, c, col, m=None, rot=0, n=20): q = ball(1, n); B(m or gloss(), True).add(tr((q[0]*np.array([a, b, c]), q[1]), x, y, z, rot=rot), col)
def cl(P_, r, c, m=None, n=9, r1=None): B(m or wood(), True).add(tube(P_, r, n, r1) if r1 else tube(P_, r, n), c)
def pasos(P_):   # losas sueltas que llevan hasta un rincón
    L = suave(LineString(P_)); [B(stone()).add(prism(irreg(Point(L.interpolate(d).x+(k % 2*2-1)*7, L.interpolate(d).y).buffer(15), -2, 2, k, 12), gz(L.interpolate(d).x, L.interpolate(d).y)-3, gz(L.interpolate(d).x, L.interpolate(d).y)+4, 2), pick(CREMA)) for k, d in enumerate(np.arange(10, L.length, 33))]
def arandela(x, y, R, c, c2, n=28): z = gz(x, y); slab(circle(x, y, R, 60), z-3, z+3, c, stone(), 1.6); [B(stone()).add(prism(Polygon([pol(x, y, a, R-1), pol(x, y, a+TAU/n*.9, R-1), pol(x, y, a+TAU/n*.9, R+12), pol(x, y, a, R+12)]), z-2, z+6, 2), [c2, '#fff6e4'][i % 2]) for i, a in enumerate(np.arange(n)*TAU/n)]
def taller():   # taller de karts: nave abierta con toldo, elevador, dos karts a medio montar, ruedas, herramientas y mancha de aceite
    seed(3001); x, y = TAL; z = gz(x, y); slab(rrect(x-122, y-86, x+122, y+92, 18), z-3, z+3, '#b9b2a4', stone(), 1.6); [B(stone()).add(prism(sbox(x-116+i*30, y+80, x-116+i*30+15, y+90), z+3, z+3.8, .1), ['#2a2d36', '#fff6e4'][i % 2]) for i in range(8)]; [B(stone()).add(prism(sbox(x-101+i*30, y+80, x-101+i*30+15, y+90), z+3, z+3.8, .1), ['#fff6e4', '#2a2d36'][i % 2]) for i in range(7)]
    slab(irreg(Point(x+62, y+36).buffer(24), -5, 6, 3, 16), z+3, z+3.7, '#2c2a30', gloss(), .1)
    def nave():
        B(wood()).add(tr(cbox(238, 12, 60, 3), 0, -40, 0), '#c98a4a'); [B(wood()).add(tr(cbox(12, 70, 60, 3), s_*113, -8, 0), '#b87a3e') for s_ in (-1, 1)]
        for q in range(12): B(cloth()).add(tr(tr(cbox(21.4, 84, 4, 1.4), tilt=('X', .2)), -118+q*21.4, -12, 66), ['#e0382f', '#fff6e4'][q % 2]); el(-118+q*21.4, 29, 57, 10.6, 5, 7, ['#e0382f', '#fff6e4'][q % 2], cloth())
        B(wood()).add(tr(cbox(96, 18, 7, 2), 0, -8, 82, rot=0), '#ffd23f'); words('TALLER', 0, -7, 15, 89, 1.6, '#a8281f')
    grupo(nave, x, y-50, z); solcaja(x, y-62, 244, 86)
    grupo(lambda: kart('#ffd23f', '#e0382f', 0, True), x-60, y+34, z+14, .5, 1.15); [B(metal()).add(tr(cbox(70, 9, 9, 2), x-60-math.sin(.5)*q, y+34+math.cos(.5)*q, z+5, rot=.5), '#6a7280') for q in (-15, 15)]; solcaja(x-60, y+34, 96, 54, .5)
    grupo(lambda: kart('#7fd0f0', '#e0382f', 0, True), x+62, y+28, z+3, -1.1, 1.15); solcaja(x+62, y+28, 96, 54, -1.1); B(metal(), True).add(tr(lathe([(9, 0), (9, 14), (6, 17), (.3, 17)], 16), x+22, y+66, z+3), '#e0382f')
    for a, b, n in ((-140, -8, 4), (-142, 32, 3), (140, 10, 4), (142, 48, 2)): [B(soil(), True).add(tr(torus(14, 6, 26, 9), x+a, y+b, z+5+q*10), ['#24272e', '#e0382f', '#24272e', '#fff6e4'][q]) for q in range(n)]; sol(x+a, y+b, 20)
    B(metal()).add(tr(cbox(40, 20, 22, 3), x+2, y+8, z+3), '#d8433f'); [B(metal()).add(tr(cbox(34, 2, 4, .8), x+2, y+18.4, z+7+k*6), '#f0f2f6') for k in range(3)]; cl([(x-10, y+4, z+26), (x+12, y+10, z+26)], 1.8, '#c8ced6', metal()); sol(x+2, y+8, 20); pasos([(1628, 1105), (1660, 1100), (1684, 1106)])
def canon():   # cañón de estrellas: tubo barrigudo con ojos de buey dorados sobre plataforma giratoria (los disparos los pone el juego)
    seed(3002); x, y = CAN; z = gz(x, y); arandela(x, y, 86, '#d8c8a0', '#3f8fd8'); B(stone(), True).add(tr(lathe([(60, 0), (58, 10), (46, 14), (.3, 14)], 48), x, y, z), '#8f98a8'); B(gold(), True).add(tr(torus(52, 3, 48, 8), x, y, z+13), '#ffcf3a'); [B(gold(), True).add(tr(ball(3.4, 9), *pol(x, y, a, 40), z+15), '#fff0b0') for a in np.arange(12)*TAU/12]
    def tubo_(): B(gloss(), True).add(tr(lathe([(.4, -46), (22, -42), (33, -26), (35, -6), (30, 14), (26, 34), (26, 48), (33, 50), (33, 62), (25, 63), (22, 58), (21, 20), (.4, 16)], 44), 0, 0, 0), '#3a4152'); [B(gold(), True).add(tr(torus(q, 3, 44, 8), 0, 0, h), '#ffcf3a') for q, h in ((34.6, -10), (27.6, 26))]; [B(gloss()).add(tr(tr(prism(star(0, 0, 11, 5, 5), 0, 3, .8), tilt=('Y', math.pi/2)), 32, 0, 8, 1), '#ffd23f')]; el(0, 0, -50, 7, 7, 7, '#ffcf3a', gold())
    def monta(): inclina(tubo_, 0, 0, 44, .95); [B(wood(), True).add(tr(tr(cyl(21, 8, 28, 2), tilt=('Y', math.pi/2)), s_*42-4, -6, 30), '#c0392f') or B(gold(), True).add(tr(tr(cyl(7, 11, 18, 1.4), tilt=('Y', math.pi/2)), s_*42-5.5, -6, 30), '#ffcf3a') for s_ in (-1, 1)]
    grupo(monta, x, y, z, 3.05-math.pi/2); sol(x, y, 60); DATA['canon'] = [x, y]
    for a, b, h in ((0, 0, 0), (18, 0, 0), (9, 15.6, 0), (9, 5.2, 14.7)): el(x+44+a, y+50+b, z+9+h, 9, 9, 9, '#2a2d36')   # balas en pirámide
    sol(x+53, y+56, 20); pasos([(2128, 1652), (2136, 1680)])
def trenet():   # tren de juguete: vía ovalada, estación, castillo de cubos y montones de juguetes (el tren lo mueve el juego)
    seed(3003); x, y = TRE; z = gz(x, y); P_ = [(x+math.cos(a)*196, y+math.sin(a)*136*(1+.1*math.cos(2*a))) for a in np.linspace(0, TAU, 97)]; L = LineString(P_); slab(L.buffer(25), z-4, z+2, '#c8a468', soil(), 2); n = int(L.length/21)
    for i in range(n): d = i*L.length/n; p, q = L.interpolate(d), L.interpolate((d+3) % L.length); B(wood()).add(tr(cbox(9, 38, 4, 1.2), p.x, p.y, z+2, rot=math.atan2(q.y-p.y, q.x-p.x)), ['#e0382f', '#ffd23f', '#3f8fd8', '#4fae5a'][i % 4])
    [cl([(a, b, z+8) for a, b in L.parallel_offset(12, s_).coords]+[(*L.parallel_offset(12, s_).coords[0], z+8)], 2, '#8f98a8', metal()) for s_ in ('left', 'right')]; DATA['via'] = [[round(a, 1), round(b, 1)] for a, b in [L.interpolate(i*L.length/64).coords[0] for i in range(64)]]
    def cubo(a, b, h, w, c, t, q=0): B(gloss()).add(tr(cbox(w, w, w, 4), x+a, y+b, z+h, rot=q), c); B(gloss()).add(tr(cbox(w*.8, w*.8, 2, 1), x+a, y+b, z+h+w-.8, rot=q), mix(lin(c), lin('#ffffff'), .45)); words(t, x+a, y+b, w*.62, z+h+w+1, 1.4, c, rot=q)
    C5 = ['#e0382f', '#3f8fd8', '#ffc23a', '#4fae5a', '#b06cd8']; [cubo(-86+k*34, -46+4*math.sin(k*2), 0, 30, C5[k % 5], t, .1*math.sin(k*2.3)) for k, t in enumerate('ASEDIO')]; solcaja(x-1, y-46, 206, 40)
    B(gloss(), True).add(tr(lathe([(17, 0), (17, 26), (21, 28), (.4, 58)], 26), x-92, y-8, z), '#e85a8a'); sol(x-92, y-8, 19); [B(gloss(), True).add(tr(torus(26-k*4.6, 7, 34, 10), x+100, y+6, z+6+k*12), c) for k, c in enumerate(C5)]; el(x+100, y+6, z+70, 9, 9, 9, '#fff6e4'); sol(x+100, y+6, 30)
    def oso(): el(0, 0, 16, 22, 19, 16, '#b8793f', cloth()); el(20, 0, 26, 15, 15, 14, '#c98a4a', cloth()); el(33, 0, 24, 6, 7, 5, '#f0d8a8', cloth()); [el(16, s_*13, 36, 6, 6, 5, '#b8793f', cloth()) or el(-16, s_*17, 8, 12, 8, 8, '#b8793f', cloth()) or el(14, s_*22, 14, 11, 7, 7, '#c98a4a', cloth()) or el(33, s_*6, 32, 2, 2, 2, '#1a1410') for s_ in (-1, 1)]; el(38, 0, 27, 2.4, 3, 2, '#1a1410'); B(cloth(), True).add(tr(torus(12, 3, 20, 7), 11, 0, 20), '#e0382f')
    grupo(oso, x-34, y+34, z, .5, 1.25); sol(x-34, y+34, 30); el(x+30, y+42, z+18, 18, 18, 18, '#3f8fd8'); B(gloss(), True).add(tr(torus(18, 2, 36, 6), x+30, y+42, z+18, tilt=('X', .5)) if 0 else tr(torus(17.4, 2.4, 36, 6), x+30, y+42, z+22), '#ffd23f'); sol(x+30, y+42, 19); [B(gloss()).add(tr(cbox(30, 10, 5, 1.6), x+68+k*4, y+46+k*8, z+k*2, rot=.3-k*.2), c) for k, c in enumerate(('#ffc23a', '#4fae5a', '#e0382f'))]
    X, Y = x-20, y-182; B(wood()).add(tr(cbox(150, 34, 9, 2), X, Y, z), '#c98a4a'); [B(wood(), True).add(tr(cyl(3, 46, 10), X+s_*66, Y+q, z+6), '#fff6e4') for s_ in (-1, 1) for q in (-11, 11)]; [B(cloth()).add(tr(tr(cbox(19.6, 48, 4, 1.4), tilt=('X', -.14)), X-69+k*19.7, Y, z+52), ['#3f8fd8', '#fff6e4'][k % 2]) for k in range(8)]; solcaja(X, Y, 150, 36); pasos([(690, 2752), (660, 2770), (640, 2790)])
def huerto_():   # huerto gigante: zanahorias, nabos, coles y fresas del tamaño de un coche, regadera y topera
    seed(3004); x, y = HUE; z = gz(x, y)
    for i in range(3): R = rrect(x-118, y-108+i*74, x+118, y-108+i*74+56, 20); slab(R, z-3, z+9, '#6a4426', soil(), 5); [B(soil(), True).add(tube([(x-106, y-94+i*74+k*14, z+8), (x+106, y-94+i*74+k*14, z+8)], 5, 8), pick(['#7a5230', '#5f3d22'])) for k in range(3)]
    for k, (a, t) in enumerate(((-86, .2), (-30, -.3), (26, .1), (84, -.15))):   # zanahorias que asoman, con su penacho
        X, Y = x+a, y-80; B(gloss(), True).add(tr(lathe([(13, 0), (20, 12), (19, 26), (12, 34), (.4, 35)], 26), X, Y, z+4), '#ff8a2a'); [B(gloss(), True).add(tr(torus(q, .8, 26, 5), X, Y, z+h), '#d86a18') for q, h in ((19.4, 14), (19.6, 24))]
        for j in range(9): u = j*TAU/9+t; L = RNG.uniform(24, 36); [B(leaf(), True).add(tr(tr(prism(Polygon([(0, -2), (L*.3, -4.4), (L*.5, -6), (L*.74, -4.6), (L, 0), (L*.74, 4.6), (L*.5, 6), (L*.3, 4.4), (0, 2)]), 0, 1.4, .3), 0, 0, 0), X+math.cos(u)*4, Y+math.sin(u)*4, z+38+j*.7, rot=u), pick(['#4fae45', '#6fc858', '#3a8a38']))]
        sol(X, Y, 20)
    for a in (-78, 0, 78):   # nabos morados
        X, Y = x+a, y-6; B(gloss(), True).add(tr(lathe([(12, 0), (24, 10), (26, 22), (18, 34), (7, 38), (.4, 38)], 28), X, Y, z+3), '#f6ecf2'); B(gloss(), True).add(tr(lathe([(26.3, 20), (24.6, 27), (18.4, 34.4), (7, 38.6), (.4, 38.6)], 28), X, Y, z+3), '#b04a9a'); [el(X+math.cos(u)*17, Y+math.sin(u)*17, z+46, 17, 7, 3, pick(['#4fae45', '#6fc858']), leaf(), u) for u in np.arange(0, 6.2, TAU/6)+a]; sol(X, Y, 26)
    for a in (-84, -28, 28, 84):   # fresas
        X, Y = x+a, y+68; ang = RNG.uniform(-.6, .6); el(X, Y, z+20, 24, 19, 18, '#e8283a', rot=ang); [el(X+q*math.cos(ang)-w*math.sin(ang), Y+q*math.sin(ang)+w*math.cos(ang), z+20+17.4*math.sqrt(max(0, 1-(q/24)**2-(w/19)**2)), 1.7, 1.1, .8, '#ffe08a', n=7, rot=ang) for q in (-14, -7, 0, 7, 14) for w in ((-10, 0, 10) if int(q) % 2 == 0 else (-5, 5))]; [el(X-math.cos(ang)*22+math.cos(u)*8, Y-math.sin(ang)*22+math.sin(u)*8, z+26, 11, 4, 2.4, '#4fae45', leaf(), u) for u in np.arange(0, 6.2, TAU/6)]; sol(X, Y, 22)
    def rega(): B(metal(), True).add(tr(lathe([(22, 0), (24, 4), (24, 34), (18, 40), (16, 36), (14, 34)], 28), 0, 0), '#4fb0c8'); cl([(20, 0, 8), (44, 0, 26), (54, 0, 36)], 4.6, '#4fb0c8', metal()); B(metal(), True).add(tr(tr(lathe([(4, 0), (11, 9), (.4, 11)], 18), tilt=('Y', .8)), 54, 0, 35), '#ffcf3a'); cl(cur([(-20, 0, 12), (-42, 0, 26), (-18, 0, 40)]), 3.2, '#ffcf3a', metal())
    grupo(rega, x-128, y+122, z, -.5, 1.15); sol(x-128, y+122, 28); el(x+126, y+122, z, 28, 24, 15, '#8a5a30', soil()); el(x+126, y+122, z+14, 11, 10, 5, '#2a1a0e', soil()); sol(x+126, y+122, 24); DATA['topo'] = [x+126, y+122]; [B(wood(), True).add(tr(cyl(2.4, 30, 8), x+a, y+b, z), '#a9753f') or B(cloth()).add(tr(cbox(16, 11, 1.4, .4), x+a, y+b, z+30), c) for a, b, c in ((-132, -80, '#ff8a2a'), (-132, -6, '#b04a9a'), (-132, 68, '#e8283a'))]
def carrusel():   # carrusel: tarima redonda, caballitos-nube bajo el toldo (el toldo que gira lo pone el juego)
    seed(3005); x, y = CAR; z = gz(x, y); arandela(x, y, 118, '#f0d8b0', '#e85a8a', 40); B(wood(), True).add(tr(cyl(104, 9, 60, 3), x, y, z+2), '#e8c078'); B(gold(), True).add(tr(torus(103, 3.4, 60, 8), x, y, z+11), '#ffcf3a'); [B(wood()).add(prism(Polygon([(x, y), pol(x, y, i*TAU/24, 98), pol(x, y, (i+1)*TAU/24, 98)]), z+11, z+12, .1), ['#f6dca0', '#e8b878'][i % 2]) for i in range(24)]
    B(gloss(), True).add(tr(cyl(20, 70, 28, 3), x, y, z+10), '#e85a8a'); sol(x, y, 100); DATA['tiovivo'] = [x, y]; [poste_(x+a, y+b) for a, b in ((-146, 60), (146, 60))]
    X, Y = x+36, y+150; B(wood()).add(tr(cbox(48, 34, 40, 4), X, Y, z), '#3f8fd8'); B(soil()).add(tr(cbox(34, 4, 18, 2), X, Y+17, z+16), '#2a2d36'); capucha(X, Y, z+42, 32, ROJ, 8, forma=0); solcaja(X, Y, 50, 36)
def poste_(x, y): z = gz(x, y); B(wood(), True).add(tr(cyl(3.6, 66, 10), x, y, z), '#fff6e4'); el(x, y, z+72, 9, 9, 9, '#ffe08a', glow(2.6)); luz(x, y, 90, '255,225,150', .2); sol(x, y, 8)
def piano():   # piano gigante de suelo; las teclas se encienden cuando algún vecino las pisa (lo pone el juego)
    seed(3006); x, y = PIA; z = gz(x, y); W, H_ = 286, 112; B(gloss()).add(prism(rrect(x-W/2-14, y-H_/2-26, x+W/2+14, y+H_/2+12, 16), z-3, z+7, 3), '#2f3448'); B(gold()).add(prism(rrect(x-W/2-6, y-H_/2-20, x+W/2+6, y-H_/2-6, 6), z+6, z+9, 1), '#ffcf3a')
    for i in range(11): B(gloss()).add(prism(rrect(x-W/2+i*26+1, y-H_/2, x-W/2+i*26+25, y+H_/2, 4), z+6, z+11, 1.6), '#fffaf0')
    for i in range(10):
        if i % 7 in (2, 6): continue
        B(gloss()).add(prism(rrect(x-W/2+i*26+18, y-H_/2, x-W/2+i*26+34, y+8, 3), z+11, z+15, 1.6), '#23262f')
    DATA['piano'] = [x-W/2, y-H_/2, 26, H_]; [capucha(x+a, y+b, z+13, 17, c, k+3, n=5) or B(stone(), True).add(tr(cyl(8, 15, 16, 2), x+a, y+b, z), '#f4e6c8') or sol(x+a, y+b, 14) for k, (a, b, c) in enumerate(((-128, 104, ROJ), (-64, 112, '#3f8fd8'), (0, 116, '#ffd23f'), (64, 112, '#4fae5a'), (128, 104, '#e85a8a')))]; [poste_(x+a, y-66) for a in (-166, 166)]
def fabrica():   # fábrica de bloques: máquina con tolva y engranajes, cinta y palé (los bloques que viajan los pone el juego)
    seed(3007); x, y = FAB; z = gz(x, y); slab(rrect(x-134, y-104, x+130, y+104, 22), z-3, z+3, '#a9a294', stone(), 1.6)
    X, Y = x-62, y-34; B(gloss()).add(tr(cbox(118, 96, 62, 8), X, Y, z+2), '#4fae5a'); B(gloss()).add(tr(cbox(104, 82, 5, 3), X, Y, z+62), '#6fc870'); B(metal(), True).add(tr(lathe([(16, 0), (18, 6), (36, 30), (36, 36), (31, 36), (14, 10), (.4, 9)], 36), X-22, Y-8, z+64), '#ffcf3a'); [el(X-22+RNG.uniform(-15, 15), Y-8+RNG.uniform(-15, 15), z+86, 8, 7, 6, c, stone()) for c in ('#c8703a', '#b85f2e', '#d68248', '#a9552a', '#c8703a')]
    [gear(X+a, Y+b, q, n, c, 6, z+68, gold()) for a, b, q, n, c in ((30, -18, 20, 12, '#ffcf3a'), (36, 18, 14, 9, '#e8574a'))]; B(metal(), True).add(tr(lathe([(11, 0), (11, 40), (14, 43), (9, 43), (8, 30)], 20), X+42, Y-34, z+62), '#8a5a3a'); DATA['fabhumo'] = [X+42, Y-34]; solcaja(X, Y, 122, 100)
    Q = [(x+2, y-34), (x+92, y-34), (x+92, y+66), (x-40, y+66)]; C_ = LineString(Q).buffer(21, join_style=1, cap_style=1); slab(C_, z+2, z+16, '#5a6270', metal(), 2); slab(LineString(Q).buffer(16, join_style=1, cap_style=1), z+16, z+18, '#2a2d36', cloth(), .4); DATA['cinta'] = [list(q) for q in Q]; [B(metal(), True).add(tr(cyl(4, 3, 14, .8), *LineString(Q).buffer(18.4, join_style=1).exterior.interpolate(d).coords[0], z+16), '#ffcf3a') for d in np.arange(0, LineString(Q).buffer(18.4, join_style=1).exterior.length, 30)]
    [solcaja(a, b, w, h) for a, b, w, h in ((x+44, y-34, 96, 40), (x+92, y+16, 40, 100), (x+26, y+66, 132, 40))]; [B(wood()).add(tr(cbox(8, 66, 5, 1), x-84+k*15, y+66, z+3), '#c98a4a') for k in range(4)]
    for a, b, h in ((-90, 50, 0), (-64, 50, 0), (-90, 78, 0), (-64, 78, 0), (-78, 62, 25)): B(gloss()).add(tr(cbox(24, 24, 24, 4), x+a+7, y+b, z+8+h), '#f2a92a'); words('?', x+a+7, y+b, 18, z+32+h, 1.4, '#fffaf0', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')
    solcaja(x-70, y+64, 62, 58); [barril(x+a, y+b, 13) for a, b in ((112, -84), (86, -88))]
def tetera():   # casa en una tetera de porcelana, con taza-jardín, azucarero y mantel de baldosas
    seed(3008); x, y = TET; z = gz(x, y); PO = mat('porcelana', .16, noise=.02, coat=.9, ao=.45); slab(circle(x, y, 128, 60), z-3, z+2, '#f6ead0', stone(), 1); [B(stone()).add(prism(sbox(x+i*24, y+j*24, x+i*24+22.6, y+j*24+22.6).intersection(circle(x, y, 124, 60)), z+2, z+4, .5), '#e85a6a') for i in range(-6, 6) for j in range(-6, 6) if (i+j) % 2 and sbox(x+i*24, y+j*24, x+i*24+22.6, y+j*24+22.6).intersection(circle(x, y, 124, 60)).geom_type == 'Polygon' and sbox(x+i*24, y+j*24, x+i*24+22.6, y+j*24+22.6).intersection(circle(x, y, 124, 60)).area > 40]
    def tet():
        B(PO, True).add(lathe(cur([(40, 0), (62, 14), (70, 38), (60, 62), (36, 76)], 3), 56), '#fdf8f0'); B(PO, True).add(tr(lathe([(38, 0), (39, 4), (30, 12), (12, 18), (6, 20), (.4, 20)], 48), 0, 0, 75), '#3f8fd8'); el(0, 0, 102, 9, 9, 9, '#ffcf3a', gold()); [B(gold(), True).add(tr(torus(q, 1.8, 56, 7), 0, 0, h), '#ffcf3a') for q, h in ((69.6, 38), (38.4, 77))]
        cl(cur([(58, 0, 28), (88, 0, 42), (104, 0, 74)]), 14, '#fdf8f0', PO, 16, 7); cl(cur([(-54, 0, 62), (-98, 0, 66), (-102, 0, 30), (-62, 0, 20)]), 7, '#3f8fd8', PO, 12)
        for k in range(7): a = k*TAU/7+.5; q = 50; [el(q*math.cos(a)+7*math.cos(u), q*math.sin(a)+7*math.sin(u), 68, 5.4, 4, 2.2, ['#e85a8a', '#3f8fd8'][k % 2], rot=u) for u in np.arange(0, 6.2, TAU/5)]; el(q*math.cos(a), q*math.sin(a), 70, 3, 3, 2, '#ffd23f')
        B(wood()).add(tr(cbox(10, 24, 40, 4), 28, 62, 0, rot=1.15), '#a85a34'); el(-28, 62, 34, 9, 9, 9, '#ffe08a', glow(2.2))
    grupo(tet, x-14, y-26, z+3, .35); sol(x-14, y-26, 72); sol(*pol(x-14, y-26, .35, 84), 16); sol(*pol(x-14, y-26, .35+math.pi, 82), 18); q = pol(x-14, y-26, .35, 104); DATA['pitorro'] = [round(q[0]), round(q[1])]
    X, Y = x+66, y+70; B(PO, True).add(tr(lathe([(36, 0), (40, 3), (22, 6), (20, 8), (30, 16), (34, 34), (31, 34), (27, 20), (.4, 18)], 40), X, Y, z+3), '#fdf8f0'); B(soil(), True).add(tr(cyl(30, 2, 34, .6), X, Y, z+30), '#5a3a20'); [flower(X+RNG.uniform(-20, 20), Y+RNG.uniform(-20, 20), z+38, 7, c, '#ffd23f', 6) for c in ('#e85a8a', '#fff', '#8ab8ff', '#e85a8a', '#ffd84a', '#fff', '#ff9a4a', '#8ab8ff')]; cl(cur([(X-32, Y+4, z+32), (X-52, Y+8, z+24), (X-32, Y+6, z+14)]), 3.6, '#3f8fd8', PO); sol(X, Y, 36)
    X, Y = x-60, y+82; [B(PO).add(tr(cbox(15, 15, 13, 2.4), X+a, Y+b, z+4+h, rot=t), '#ffffff') for a, b, h, t in ((0, 0, 0, .2), (18, 4, 0, -.2), (8, -14, 0, .6), (9, -3, 13, .4))]; sol(X+8, Y-2, 20); cl([(X-34, Y+22, z+6), (X-4, Y+30, z+6)], 2.4, '#c8ced6', metal()); el(X+4, Y+32, z+6, 10, 7, 2.6, '#c8ced6', metal(), .25)
def rincones(): taller(); canon(); trenet(); huerto_(); carrusel(); piano(); fabrica(); tetera()
def juguetes(out):   # hoja de los rincones: toldo del carrusel, tren de juguete, estrella y bloque en marcha (1040×420)
    import gente as g
    def toldo():
        for i in range(16):
            a0, a1 = i*TAU/16, (i+1)*TAU/16; V, F = [], []
            for k in range(9):
                for j in range(6): t = k/8; a = a0+(a1-a0)*j/5; d = 116*t+(4*math.sin(j/5*math.pi) if k == 8 else 0); V.append((math.cos(a)*d, math.sin(a)*d, 64*(1-t)**1.25-5*math.sin(j/5*math.pi)*t))
            F = [[k*6+j, (k+1)*6+j, (k+1)*6+j+1, k*6+j+1] for k in range(8) for j in range(5)]; B(cloth(), True).add((np.array(V)+[0, 0, 40], F), ['#e85a8a', '#fff6e4'][i % 2]); cl([(math.cos(a0)*q, math.sin(a0)*q, 40+64*(1-q/116)**1.25) for q in np.linspace(3, 116, 9)], 1.5, '#ffcf3a', gold()); el(math.cos(a0)*117, math.sin(a0)*117, 40, 5, 5, 5, '#ffe08a', glow(2.4)); el(math.cos((a0+a1)/2)*108, math.sin((a0+a1)/2)*108, 40, 7, 9, 4, ['#3f8fd8', '#4fae5a', '#ffc23a', '#b06cd8'][i % 4], rot=(a0+a1)/2)
        el(0, 0, 108, 11, 11, 11, '#ffcf3a', gold()); B(gold()).add(prism(star(0, 0, 17, 7.6, 5), 116, 121, 1.2), '#fff0b0')
    grupo(toldo, 130, 130)
    def rueda(a, c='#2a2d36'): [B(metal(), True).add(tr(tr(cyl(8, 5, 20, 1.4), tilt=('X', math.pi/2)), a, s_*16+2.5, 8), c) for s_ in (-1, 1)]
    def loco(): B(gloss()).add(prism(rrect(-34, -13, 30, 13, 4), 8, 16, 2), '#2f3448'); B(gloss(), True).add(tr(tr(lathe([(.4, -1), (12, 0), (12.6, 4), (12.6, 40), (11, 44), (.4, 45)], 28), tilt=('Y', math.pi/2)), -8, 0, 25), '#e0382f'); [B(gold(), True).add(tr(tr(torus(12.8, 1.5, 28, 6), tilt=('Y', math.pi/2)), a, 0, 25), '#ffcf3a') for a in (2, 18, 32)]; B(gloss()).add(tr(cbox(26, 30, 34, 4), -22, 0, 14), '#3f8fd8'); B(gloss()).add(tr(cbox(32, 36, 5, 2.4), -22, 0, 47), '#ffcf3a'); B(gold(), True).add(tr(lathe([(5, 0), (5, 10), (9, 16), (6, 17), (5, 12)], 18), 26, 0, 35), '#ffcf3a'); el(8, 0, 38, 6, 6, 6, '#ffcf3a', gold()); [rueda(a, '#4fae5a') for a in (-24, -4, 18)]; B(gloss()).add(prism(Polygon([(30, -14), (42, -5), (42, 5), (30, 14)]), 4, 12, 2), '#ffcf3a')
    seed(3101); grupo(loco, 330, 60, 0, 0, 1.15)
    def vagon(c, k): B(gloss()).add(prism(rrect(-28, -13, 28, 13, 4), 8, 16, 2), '#2f3448'); q = rrect(-26, -14, 26, 14, 4); B(gloss()).add(prism(q.difference(q.buffer(-4)), 14, 30, 1.4), c); B(wood()).add(prism(q.buffer(-3), 14, 18, .4), '#a9753f'); [rueda(a, '#ffcf3a') for a in (-16, 16)]; [el(-16+j*11, s_*5, 26, 7, 7, 7, RNG.choice(['#ffd23f', '#e85a8a', '#4fae5a', '#8ab8ff'])) for j in range(4) for s_ in (-1, 1)] if k else [B(gloss()).add(tr(cbox(15, 15, 15, 2.4), -13+j*17-(8 if False else 0), 0, 18, rot=j*.3), c2) for j, c2 in enumerate(('#ffc23a', '#4fae5a', '#b06cd8'))][:0] or None
    for i, (c, k) in enumerate((('#ffc23a', 1), ('#4fae5a', 0), ('#b06cd8', 1))): seed(3110+i); grupo(lambda: vagon(c, k), 450+i*110, 60, 0, 0, 1.15)
    grupo(lambda: capucha(0, 0, 16, 15, ROJ, 4, n=6), 560, 60, 8, 0, 1.15)
    grupo(lambda: B(glow(.7)).add(prism(star(0, 0, 36, 17, 5).buffer(2), 0, 12, 5), '#ffd23f'), 330, 170); [el(330+s_*8, 166, 13, 2.6, 4.6, 2, '#2a1c14') for s_ in (-1, 1)]
    def blo(): B(gloss()).add(cbox(56, 56, 48, 7), '#f2a92a'); B(gloss()).add(tr(cbox(44, 44, 3, 1.4), 0, 0, 47), '#ffcb48'); words('?', 0, 1, 46, 50, 5, '#fffaf0', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf')
    grupo(blo, 450, 170); grupo(lambda: B(stone()).add(cbox(50, 50, 40, 6), '#b85f2e'), 550, 170)
    def topo(): el(0, 0, 14, 20, 17, 15, '#6a5a58', cloth()); el(16, 0, 14, 8, 7, 6, '#e8a0a8'); [el(9, s_*8, 25, 5.4, 5.4, 4, '#2a2d36') or el(11, s_*8, 27.4, 3.4, 3.4, 2, '#8fd8ff', glow(.4)) or el(10, s_*18, 8, 8, 6, 4, '#f0b8b8') for s_ in (-1, 1)]; el(-4, 0, 27, 12, 12, 7, '#ffcf3a')
    grupo(topo, 660, 170, 0, 0, 1.3); shoot(out, 0, 0, 1040, 260, 1.4, 48, alpha=True)
def piezas(out):
    import gente as g
    for v, (c, f) in enumerate([(ROJ, 0), ('#c8506a', 1)]): capucha(130+v*260, 130, 0, 100, c, 5+v, n=12, forma=f)
    for v, (c, f) in enumerate([('#7a50b8', 2), ('#d88a34', 3)]): capucha(130+v*260, 390, 0, 100, c, 9+v, n=11, forma=f)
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
    for i, (c, k) in enumerate([('#e0382f', '#e0382f'), ('#3f8fd8', '#ffd23f'), ('#4fae4a', '#a05ac8'), ('#f0a03a', '#3f8fd8')]): seed(720+i); grupo(lambda: kart(c, k, 0), 330+i*150, 700, 0, 0, 1.3)
    def seteno(c, ch):   # vecino seta: chaleco, zapatos y sombrero de lunares
        [g.elip(4, s*5, 2, 6, 3.6, 2.4, '#6a3f24') for s in (-1, 1)]; g.elip(0, 0, 13, 9, 10, 10, '#fff6e8'); B(cloth(), True).add(lathe([(10.4, 6), (11, 13), (8, 20)], 24, False), ch); g.elip(4.5, 0, 25, 8.4, 9.6, 8, '#fbe6cc'); capucha(-5, 0, 28, 13, c, 6, h=.85, n=6); [g.elip(11.4, s*3.4, 27, 1.4, 1.5, 2, '#2a1c14') for s in (-1, 1)]; [B(cloth(), True).add(tube([(1, s*9, 17), (6, s*14, 13), (13, s*12, 12)], 3, 8), ch) for s in (-1, 1)]; [g.elip(14, s*12, 12, 3.2, 3.2, 3.2, '#fbe6cc') for s in (-1, 1)]
    for i, (c, ch) in enumerate([(ROJ, '#3f5fb8'), ('#3f8fd8', '#e0a030'), ('#e85a8a', '#4fae4a'), ('#ffd23f', '#a05ac8')]): seed(740+i); grupo(lambda: seteno(c, ch), 330+i*110, 800, 0, 0, 2)
    def tortuga(): g.elip(0, 0, 9, 17, 14, 10, '#4fae4a'); [g.elip(*pol(0, 0, a, 8.6), 15.6, 4.4, 4.4, 2, '#7fd468') for a in np.linspace(0, TAU, 7)[:-1]]; g.elip(0, 0, 18.4, 4.6, 4.6, 1.6, '#7fd468'); B(gloss(), True).add(tr(torus(15.6, 2, 34, 8), 0, 0, 7), '#fff2d0'); g.elip(20, 0, 10, 6.4, 5.4, 5.4, '#ffd884'); [B(gloss(), True).add(tr(ball(1.2, 8), 24, s*2.8, 13), '#1a1410') for s in (-1, 1)]; [g.elip(q, s*13, 3, 5, 3.6, 3, '#ffd884', rot=s*.5) for q in (-10, 11) for s in (-1, 1)]
    seed(750); grupo(tortuga, 800, 800, 0, 0, 1.6)
    def nube(): [B(cloth(), True).add(tr(ball(r, 20), a, b, z), '#ffffff') for a, b, z, r in [(0, 0, 14, 30), (-34, 6, 10, 23), (34, 4, 10, 24), (-14, -20, 10, 22), (18, -20, 10, 21), (-56, 2, 6, 14), (56, 0, 6, 15), (10, 20, 8, 20), (-22, 20, 7, 17)]]
    grupo(nube, 940, 800); shoot(out, 0, 0, 1040, 860, 1.4, 40, alpha=True)
if __name__ == '__main__': DATA['tub'] = [list(q) for q in TUB]; DATA['blo'] = [list(q) for q in BLO]; DATA['pista'] = [[round(a), round(b)] for a, b in [PIS.interpolate(i*PIS.length/72).coords[0] for i in range(72)]]; correr('reino', [circuito, senderos, plaza, castillo, aldea, laguito, fortaleza, colinas, tuberias, meta, jardin, setal, rincones, arbolado, prados, suelo_], {'piezas': piezas, 'juguetes': juguetes})
