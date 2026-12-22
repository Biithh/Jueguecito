"""Planeta esmeralda (3200×3200): archipiélago en un mar turquesa por el que se vadea, casas caracola, aguja del anciano, altar de las siete esferas, nave redonda, terrazas de brotes, termas,
corro de menhires, casa cúpula y pasos de piedra entre islas. Habitantes y edificios de diseño propio.
python namek.py salida.png [escala] [muestras] [caja] · … piezas"""
from mapa import *
ISL = [(1600, 1600, 400), (650, 640, 320), (2560, 640, 330), (2580, 2540, 330), (640, 2540, 330), (1600, 520, 240), (1600, 2740, 240), (430, 1590, 240), (2790, 1590, 240), (1120, 1090, 130), (2090, 1080, 130), (1090, 2130, 130), (2130, 2120, 130), (1130, 240, 110), (2080, 230, 100), (1110, 2960, 110), (2090, 2980, 110), (180, 1130, 100), (3030, 1110, 100), (170, 2060, 95), (3040, 2060, 100)]
def paso(a, b, n):   # hilera ondulada de piedras planas entre dos islas
    o = []; x0, y0, r0 = a; x1, y1, r1 = b; L = math.hypot(x1-x0, y1-y0); ux, uy = (x1-x0)/L, (y1-y0)/L; d0, d1 = r0+34, L-r1-34; n = max(1, round((d1-d0)/84)) if n is None else n
    for i in range(n+1): d = d0+(d1-d0)*i/n if n else (d0+d1)/2; k = 16*math.sin(i*2.1+x0*.01); o.append((round(x0+ux*d-uy*k), round(y0+uy*d+ux*k), 37+(i*7) % 6))
    return o
RUT = [(0, 9), (9, 1), (0, 10), (10, 2), (0, 11), (11, 4), (0, 12), (12, 3), (0, 5), (0, 6), (0, 7), (0, 8), (1, 13), (13, 5), (5, 14), (14, 2), (4, 15), (15, 6), (6, 16), (16, 3), (1, 17), (17, 7), (7, 19), (19, 4), (2, 18), (18, 8), (8, 20), (20, 3)]
PIE = [q for a, b in RUT for q in paso(ISL[a], ISL[b], None)]
def borde(r, a, s): return r+9*np.sin(a*5+s)+6*np.sin(a*11+s*2)+7*np.sin(a*3+s*3)
def hf(X, Y):
    e = np.full(np.shape(X), -200.)
    for i, (x, y, r) in enumerate(ISL): e = np.maximum(e, borde(r, np.arctan2(Y-y, X-x), i*1.7)-np.hypot(X-x, Y-y))
    h = np.interp(e, [-90, -34, -4, 26, 34, 60], [-66, -34, -7, 7, 19, 23]); return h+np.where(e > 34, 4*fnoise(X, Y, .006, 25)+2*fnoise(X, Y, .02, 26), 0)*np.clip((e-34)/40, 0, 1)
mundo(3200, hf); M.sol = dict(sun=4.0, elev=48, az=-126, warm=(1, .95, .8), skyk=1.35)
PIED = ['#8f9f9a', '#74887f', '#a9b8b0', '#5f746c']; BL = ['#f1ead8', '#e6dcc4', '#faf5e6']; HIE = ['#1f6f66', '#2f9a80', '#6fd0a0']; VI = ['#7a5ac8', '#a884e8', '#5a3fa8']
def isla(i): x, y, r = ISL[i]; return Polygon([(x+math.cos(a)*borde(r, a, i*1.7), y+math.sin(a)*borde(r, a, i*1.7)) for a in np.linspace(0, TAU, 120, endpoint=False)])
TIE = unary_union([isla(i) for i in range(len(ISL))]); shapely.prepare(TIE); HIER = TIE.buffer(-38); shapely.prepare(HIER)
def mar():
    reg = sbox(-260, -260, 3460, 3460).difference(TIE.buffer(-16)); pool(reg, -4, water('marn', '#0d6a74', '#46c8aa', '#3fae9e', scale=1.15), 105, step=10); poza(sbox(0, 0, 3200, 3200).difference(TIE.buffer(4)), 'agua')
    for x, y, r in PIE:
        s = irreg(Point(x, y).buffer(r-6), -5, 5, int(x+y), 18); B(stone()).add(prism(s, -40, 3+RNG.uniform(0, 3), 5), pick(PIED, .06)); B(stone(), True).add(tube([(x+math.cos(q)*(3+q*2.1), y+math.sin(q)*(3+q*2.1), 6.4) for q in np.linspace(0, 9, 26)], 1.5, 5, .8), '#d8ece0')
        for _ in range(3): a = RNG.uniform(0, TAU); B(stone()).add(tr(rock(RNG.uniform(6, 13), .6), x+math.cos(a)*(r+6), y+math.sin(a)*(r+6), -6), pick(PIED))
    for i in range(len(ISL)):
        g = isla(i); L = g.exterior; n = int(L.length/46)
        for k in range(n):
            p = L.interpolate(k*46+RNG.uniform(0, 34)); s = RNG.uniform(7, 22)
            if RNG.random() < .62 and all(math.hypot(p.x-a, p.y-b) > 66 for a, b, _ in PIE): B(stone()).add(tr(rock(s, .7), p.x, p.y, -3), pick(PIED)); [coral(p.x+RNG.uniform(-30, 30), p.y+RNG.uniform(-30, 30)) for _ in range(1) if RNG.random() < .4]
    for x, y in dispersa(sbox(60, 60, 3140, 3140).difference(TIE.buffer(60)).difference(unary_union([Point(a, b).buffer(80) for a, b, _ in PIE])), 34, 150, 61):   # agujas de roca y corales en mar abierto
        if RNG.random() < .5:
            for k in range(RNG.randint(2, 4)): s = RNG.uniform(16, 38); a, b = x+RNG.gauss(0, 24), y+RNG.gauss(0, 24); B(stone()).add(tr(rock(s, 1.5), a, b, -6), pick(PIED)); matas([a]*3, [b]*3, 9, HIE, k=6); sol(a, b, s*.9)
        else: [coral(x+RNG.gauss(0, 26), y+RNG.gauss(0, 26)) for _ in range(5)]
def coral(x, y):
    c = pick(['#ff8fb0', '#ffb070', '#c890ff', '#7fe8ff'], .1); [B(gloss(), True).add(tube(cur([(x, y, -14), (x+math.cos(a)*7, y+math.sin(a)*7, -4), (x+math.cos(a)*RNG.uniform(10, 18), y+math.sin(a)*RNG.uniform(10, 18), 3)]), 2.6, 7, 1.7), c) for a in np.linspace(0, TAU, 7)[:-1]]
def cuerno(p0, p1, p2, r, c): B(gloss(), True).add(tube(cur([p0, p1, p2], 3), r, 14, .8), c)
def caracola(x, y, r, rot, c='#f1ead8', c2='#e0b86a', puerta=True):   # casa caracola: cúpula de nácar con una costura en espiral, cuernos curvos, ojos de buey y puerta redonda
    z = gz(x, y)
    def en():
        ringstones(0, 0, r-4, r+14, int(r/4), -6, 14, PIED, b=3); prof = [(r*.94, 0), (r*1.02, r*.2), (r, r*.42), (r*.86, r*.68), (r*.62, r*.88), (r*.32, r*1.0), (.4, r*1.04)]; m = mat('nacar', .38, noise=.1, nscale=4, bump=.12, bscale=20, coat=.5, ao=.6); B(m, True).add(lathe(cur(prof, 2), 56), c)
        def sup(q, a): i = min(len(prof)-2, int(q*(len(prof)-1))); f = q*(len(prof)-1)-i; R = prof[i][0]*(1-f)+prof[i+1][0]*f; Z = prof[i][1]*(1-f)+prof[i+1][1]*f; return (math.cos(a)*R*1.01, math.sin(a)*R*1.01, Z)
        B(m, True).add(tube([sup(.12+.86*t, 1.0+t*TAU*2.4) for t in np.linspace(0, 1, 110)], r*.055, 9, r*.02), c2); [B(gloss(), True).add(tr(ball(r*.035, 8), *sup(.16+.8*t, 1.35+t*TAU*2.4)), '#58c8b8') for t in np.linspace(0, .9, 22)]
        for a in (2.3, 3.98, 3.14): p = sup(.55, a); k = .95 if a != 3.14 else 1.25; cuerno((p[0]*.9, p[1]*.9, p[2]), (p[0]*(1+.42*k), p[1]*(1+.42*k), r*1.0), (p[0]*(1.0+.5*k), p[1]*(1+.5*k), r*(1.25+.3*k)), r*.15, c2)
        for a in (.95, -.95, 1.75, -1.75): p = sup(.34, a); B(gloss(), True).add(tr((ball(1, 18)[0]*np.array([r*.14, r*.14, r*.14]), ball(1, 18)[1]), *p), '#d8b060'); B(glow(2.2), True).add(tr(ball(r*.105, 14), p[0]*1.05, p[1]*1.05, p[2]), '#ffe0a0')
        if puerta: B(m, True).add(tr(tr(lathe([(r*.34, 0), (r*.36, r*.1), (r*.3, r*.16), (r*.24, r*.12)], 30), tilt=('Y', math.pi/2-.2)), r*.86, 0, r*.3), c2); B(cloth()).add(tr(cbox(r*.4, r*.5, 3, 2), r*1.32, 0, 1), '#2f9a8a'); [B(stone()).add(tr(cyl(r*.17, 5, 16, 1.5), r*(1.75+i*.42), (-1)**i*r*.06, -1), pick(PIED)) for i in range(3)]
    grupo(en, x, y, z, rot); sol(x, y, r+12); luz(x+math.cos(rot)*r*1.3, y+math.sin(rot)*r*1.3, r*2.2, '255,220,150', .07)
def farol(x, y): z = gz(x, y); B(stone(), True).add(tube([(x, y, z), (x+3, y, z+34), (x+13, y+2, z+48)], 4, 9, 2.4), '#e6dcc4'); B(glow(4), True).add(tr(ball(8, 14), x+15, y+3, z+42), '#8fffe0'); sol(x, y, 9); luz(x+14, y+3, 120, '130,255,220', .25)
def senda(P_, w=44): camino(suave(LineString(P_)), w, ['#d8cfae', '#c8bd98', '#e6dfc2'], 3, z=2, Lx=30, falta=.06, kk=.08)
def altar():   # altar de las siete esferas: rosetón de mosaico, pilares con cuerno y una esfera distinta en cada uno
    x, y = 1600, 1600; z = gz(x, y)+2; ringstones(x, y, 196, 226, 44, z-4, 10, BL, b=3); cobbles(circle(x, y, 194, 70).difference(circle(x, y, 118, 60)), 38, z-3, 7, ['#cfe0d4', '#b8cfc2', '#dfeae0', '#a4bfb2'], gap=3); slab(circle(x, y, 116, 70), z-2, z+4, '#1c6f6a', stone(), b=2)
    for i in range(7): a = i*TAU/7-math.pi/2; slab(Polygon([(x+math.cos(a+q)*r, y+math.sin(a+q)*r) for q, r in ((-.2, 26), (-.17, 66), (0, 106), (.17, 66), (.2, 26))]), z+3, z+6, ['#f0c860', '#f7eed2'][i % 2], stone(), b=1)
    slab(circle(x, y, 28, 40), z+3, z+7, '#f0c860', gold(), b=1); B(gold()).add(tr(torus(110, 2.4, 90, 6), x, y, z+5), '#f0c860')
    for i in range(7):
        a = i*TAU/7-math.pi/2+TAU/14; px, py = x+math.cos(a)*262, y+math.sin(a)*262; q = gz(px, py); B(stone(), True).add(tr(lathe([(30, 0), (30, 9), (22, 13), (17, 30), (24, 40), (24, 45)], 30), px, py, q-3), '#efe6cc'); [cuerno((px+math.cos(b)*20, py+math.sin(b)*20, q+34), (px+math.cos(b)*36, py+math.sin(b)*36, q+52), (px+math.cos(b)*25, py+math.sin(b)*25, q+76), 6, '#d8b060') for b in (a+.9, a-.9, a+math.pi)]
        B(glass('#ffc070', .03), True).add(tr(ball(17, 26), px, py, q+58), '#ffb04a'); B(glow(3), True).add(tr(ball(8.4, 14), px, py, q+58), '#ff8a2a'); B(glow(5), True).add(tr(ball(3, 8), px-6, py-8, q+72), '#fff6e0'); sol(px, py, 27); luz(px, py, 130, '255,180,90', .2)
    for i in range(5): a = i*TAU/5+.3; px, py = x+math.cos(a)*338, y+math.sin(a)*338; farol(px, py) if not HIER.buffer(-20).contains(Point(px, py)) or True else None
def aldea():   # la aldea de las casas caracola con su plaza y el pozo de agua luminosa
    x, y, r = ISL[1]
    for a, b, s, c, c2 in [(-150, -120, 74, '#f1ead8', '#e0b86a'), (60, -190, 60, '#e4d8f0', '#9a78d0'), (190, -20, 66, '#d8efe6', '#4fb8a0'), (-190, 90, 58, '#f6e0d0', '#e08a60'), (30, 200, 62, '#f1ead8', '#d0a050')]: caracola(x+a, y+b, s, math.atan2(-b, -a), c, c2)
    ringstones(x, y, 30, 46, 16, gz(x, y)-2, 20, BL, b=3); B(glow(2.4), True).add(tr(cyl(30, 4, 40, 1), x, y, gz(x, y)+9), '#7ff0dc'); sol(x, y, 46); luz(x, y, 180, '120,255,225', .1); [B(stone()).add(tr(cyl(RNG.uniform(11, 17), 5, 14, 1.4), x+math.cos(i*TAU/12)*78, y+math.sin(i*TAU/12)*78, gz(x, y)-1), pick(BL)) for i in range(12)]
    for a, b in ((-60, 70), (90, 90), (-70, -30)): cesta(x+a, y+b)
    farol(x-100, y+190); farol(x+130, y+110); puesto(x+120, y-120, 84, 46, .7, ('#7a5ac8', '#f1ead8'), ('#7fe8c0', '#ff8fb0', '#ffc070', '#a884e8'))
def cesta(x, y): z = gz(x, y); B(wood(), True).add(tr(lathe([(12, 0), (16, 12), (17, 15), (14, 14), (12, 6)], 22), x, y, z), '#c09a5a'); [B(gloss(), True).add(tr(ball(5, 10), x+math.cos(i*2.1)*7, y+math.sin(i*2.1)*7, z+14), pick(['#7fe8c0', '#ff8fb0', '#ffc070'])) for i in range(5)]; sol(x, y, 15)
def nave_():   # nave redonda posada sobre su huella quemada, con rampa, antenas y cápsulas alrededor
    x, y, r = ISL[2]; x -= 10; z = gz(x, y); m = mat('casco', .3, noise=.04, coat=.7, ao=.55); [B(metal(), True).add(tube(cur([(x+math.cos(a)*92, y+math.sin(a)*92, z+44), (x+math.cos(a)*150, y+math.sin(a)*150, z+50), (x+math.cos(a)*176, y+math.sin(a)*176, z)]), 9, 12, 7), '#6f7f8a') or B(metal(), True).add(tr(cyl(20, 7, 22, 2), x+math.cos(a)*176, y+math.sin(a)*176, z-1), '#56646e') or sol(x+math.cos(a)*176, y+math.sin(a)*176, 20) for a in [i*TAU/6+.3 for i in range(6)]]
    B(m, True).add(tr(lathe(cur([(60, 0), (120, 14), (152, 36), (146, 54), (104, 84), (60, 104), (24, 112), (.4, 113)], 2), 72), x, y, z+30), '#efe8dc'); B(m, True).add(tr(lathe([(153, 30), (157, 38), (153, 47)], 72, False), x, y, z+30), '#8a5ac8')
    for i in range(12): a = i*TAU/12; B(gloss(), True).add(tr((ball(1, 16)[0]*np.array([15, 15, 9]), ball(1, 16)[1]), x+math.cos(a)*122, y+math.sin(a)*122, z+100), '#4a3a78'); B(glow(3), True).add(tr((ball(1, 14)[0]*np.array([10.5, 10.5, 7]), ball(1, 14)[1]), x+math.cos(a)*123, y+math.sin(a)*123, z+104), '#ff9ad0' if i % 3 == 0 else '#8fe8ff')
    B(glass('#c8f4ff'), True).add(tr((ball(1, 30)[0]*np.array([44, 44, 26]), ball(1, 30)[1]), x, y, z+140), '#d8f8ff'); B(gloss(), True).add(tr(cyl(20, 10, 24, 2), x, y, z+142), '#e0b86a'); [B(m).add(tr(tr(cbox(66, 9, 5, 2), 84, 0, 0, tilt=('Y', .36)), x, y, z+124, rot=i*TAU/6), '#8a5ac8') for i in range(6)]
    for s in (-1, 1): B(metal(), True).add(tube(cur([(x-20, y+s*46, z+130), (x-50, y+s*74, z+150), (x-46, y+s*96, z+190)]), 3, 8, 1.6), '#c8d0d8'); B(glow(5), True).add(tr(ball(6, 10), x-46, y+s*96, z+192), '#ff6a8a')
    inclina(lambda: [B(metal()).add(tr(cbox(58, 11, 5, 1.6), 0, i*12-36, 0), pick(['#8a98a4', '#7a8894'])) for i in range(8)], x, y+176, z+18, -.32); sol(x, y, 158); luz(x, y, 330, '190,150,255', .08)
    for a, b in ((-206, 132), (176, 176)): q = gz(x+a, y+b); hoy = Point(x+a, y+b).buffer(46); B(soil()).add(tr(torus(46, 14, 30, 8, .5), x+a, y+b, q-2), '#6f5a4a'); B(m, True).add(tr(ball(30, 26), x+a, y+b, q+16), '#efe8dc'); B(gloss(), True).add(tr((ball(1, 20)[0]*np.array([17, 17, 9]), ball(1, 20)[1]), x+a+6, y+b+6, q+38), '#c0405a'); sol(x+a, y+b, 46)
def terrazas():   # terrazas de brotes con acequias y el árbol madre
    x, y, r = ISL[3]
    for j in range(4):
        for i in range(-3, 3):
            a0, a1 = -2.6+j*1.42, -2.6+j*1.42+1.16; R = 112+(i+3)*27
            if j == 3 and i > 1: continue
            s = [(x+math.cos(a)*R, y+math.sin(a)*R) for a in np.linspace(a0, a1, 24)]; B(soil(), True).add(tube([(a, b, gz(a, b)) for a, b in s], 9, 8), '#6a4a34')
            for a, b in s[1:-1]: matas([a], [b], 10, [['#7fe8a0', '#4fc080'], ['#a8f0c0', '#5fd0a0'], ['#b0e070', '#7fc850']][(i+j) % 3], k=7, alto=1.2); (i+j) % 3 == 1 and RNG.random() < .5 and flower(a, b, gz(a, b)+13, 5.5, '#ff9ad0', n=5)
    for q in (-2.6, -1.2, .22, 1.65): p0, p1 = [(x+math.cos(q-.12)*R, y+math.sin(q-.12)*R) for R in (96, 262)]; senda([p0, ((p0[0]+p1[0])/2, (p0[1]+p1[1])/2), p1], 26)
    z = gz(x, y); B(corteza(), True).add(tr(lathe([(44, 0), (26, 14), (20, 60), (26, 110)], 22), x, y, z-4), '#8a7a9a'); [B(corteza(), True).add(tube(cur([(x+math.cos(a)*20, y+math.sin(a)*20, z+14), (x+math.cos(a)*46, y+math.sin(a)*46, z+6), (x+math.cos(a+.3)*74, y+math.sin(a+.3)*74, z-3)]), 10, 9, 3), '#7a6a8a') for a in np.linspace(0, TAU, 8)[:-1]]; sol(x, y, 34); DATA['copa'].append([x, y, 148, 'm', 0]); [B(leaf(), True, 'sombra').add(tr(ball(60, 12), x+math.cos(a)*70, y+math.sin(a)*70, z+130), '#2a6a60') for a in np.linspace(0, TAU, 7)[:-1]]
    caracola(x+206, y-206, 54, 2.4, '#d8efe6', '#4fb8a0'); [cesta(x+a, y+b) for a, b in ((-250, 40), (-236, 74), (250, 60))]
def corteza(): return mat('corteza', .9, noise=.32, nscale=5, bump=.7, bscale=30, ao=.75)
def aguja():   # aguja del anciano: columna de roca con escalera de caracol y la gran casa de cuernos arriba
    x, y, r = ISL[4]; y -= 20; z = gz(x, y)
    for k in range(9):
        R = 150-k*7; ZZ = z+k*17
        for i in range(17): a = i*TAU/17+k*.6+RNG.uniform(-.1, .1); s = RNG.uniform(24, 38); B(stone()).add(tr(rock(s, .9), x+math.cos(a)*(R-14), y+math.sin(a)*(R-14), ZZ), jit(RNG.choice(['#8f8a9a', '#a49eae', '#7a7488', '#b4aebc']), .07))
    slab(irreg(Point(x, y).buffer(108), -7, 7, 5, 40), z+140, z+158, '#6fae8a', stone(), b=4)
    for i in range(46): t = i/45; a = .9+t*TAU*1.15; R = 168-t*58; B(stone()).add(tr(cbox(34, 17, 9, 2), x+math.cos(a)*R, y+math.sin(a)*R, z+4+t*148, rot=a), pick(BL))
    def cas():
        caracola(0, 0, 78, 1.35, '#e6dcc2', '#d8a850')
    old = M.hf; M.hf = lambda X, Y: np.full(np.shape(X), z+158); caracola(x, y-4, 80, 1.35, '#e6dcc2', '#d8a850'); [matas([x+math.cos(a)*98]*2, [y+math.sin(a)*98]*2, 13, HIE, k=9) for a in np.linspace(0, TAU, 24)]; M.hf = old; sol(x, y, 170); luz(x, y, 260, '255,220,150', .15)
    for a, b in ((-220, 110), (210, 130), (-190, -170)): totem(x+a, y+b)
def totem(x, y): z = gz(x, y); [B(stone(), True).add(tr(lathe([(17-k*2, 0), (20-k*2, 8), (17-k*2, 17)], 20), x, y, z+k*17), ['#efe6cc', '#4fb8a0', '#efe6cc', '#e0b86a'][k]) for k in range(4)]; [cuerno((x+s*8, y, z+58), (x+s*24, y, z+70), (x+s*20, y, z+92), 5, '#d8b060') for s in (-1, 1)]; sol(x, y, 20)
def termas():   # termas en terrazas de travertino con vapor
    x, y, r = ISL[5]
    for i, (a, b, s) in enumerate([(-60, -50, 74), (66, -10, 60), (-30, 82, 52), (92, 90, 36)]):
        g = irreg(Point(x+a, y+b).buffer(s), -8, 9, 71+i, 34); z = gz(x+a, y+b)+14-i*4; B(stone()).add(prism(g.buffer(13), z-24, z+3, 6), pick(['#efe6d4', '#e4d8c4'], .04)); pool(g, z+4.5, water('terma', '#1fa8b0', '#a8fff0', '#ffffff', scale=2.6), 24); poza(g.buffer(-4), 'agua'); solmasa(g.buffer(8), 24)
        for q in range(0, 360, 24): a_ = math.radians(q); p = g.buffer(5).exterior.interpolate(q/360, normalized=True); B(stone(), True).add(tr(ball(RNG.uniform(5, 8), 9), p.x, p.y, z+3), '#f6f0e2')
    [B(stone()).add(tr(cyl(11, 13, 16, 2), x+a, y+b, gz(x+a, y+b)), pick(BL)) for a, b in ((-140, 50), (-120, 96), (150, -80))]
def cupula():   # casa cúpula de un visitante: jardín, piscina, antenas y moto flotante
    x, y, r = ISL[6]; z = gz(x, y); m = mat('casco', .3, noise=.04, coat=.7, ao=.55); B(m, True).add(tr(lathe([(96, 0), (98, 14), (90, 46), (66, 76), (34, 92), (.4, 97)], 64), x-20, y-20, z-2), '#f6f4ee'); B(m, True).add(tr(lathe([(99, 6), (102, 13), (99, 20)], 64, False), x-20, y-20, z-2), '#f0784a'); B(m, True).add(tr(lathe([(50, 0), (48, 34), (30, 52), (.4, 58)], 44), x+76, y+34, z-2), '#fbe6b0')
    for a in (.2, 1.3, 2.5, -1.2, -2.3): B(gloss(), True).add(tr((ball(1, 20)[0]*np.array([19, 19, 12]), ball(1, 20)[1]), x-20+math.cos(a)*66, y-20+math.sin(a)*66, z+66), '#27465c'); B(gloss(), True).add(tr(torus(18, 3, 26, 8), x-20+math.cos(a)*66, y-20+math.sin(a)*66, z+72), '#f0784a')
    B(metal(), True).add(tube([(x-20, y-20, z+92), (x-20, y-20, z+138)], 2.4, 8), '#c8d0d8'); B(m, True).add(tr(tr(lathe([(.4, 0), (20, 5), (27, 13), (25, 14), (.4, 4)], 28), tilt=('Y', .8)), x-20, y-20, z+122), '#e8eef2'); sol(x-20, y-20, 100); sol(x+76, y+34, 50)
    g = irreg(Point(x-60, y+134).buffer(44), -6, 8, 9, 26); slab(g.buffer(12), z-3, z+5, '#e6dcc4', stone(), b=2); pool(g, z+6, water('terma', '#1fa8b0', '#a8fff0', '#ffffff', scale=2.6), 24); poza(g.buffer(-4), 'agua'); solmasa(g.buffer(6), 22); senda([(x+30, y+92), (x+20, y+140), (x+4, y+190)], 40)
    def moto(): B(m, True).add((ball(1, 26)[0]*np.array([40, 13, 10])+np.array([0, 0, 20]), ball(1, 26)[1]), '#e0506a'); B(gloss(), True).add(tr((ball(1, 18)[0]*np.array([15, 8, 6]), ball(1, 18)[1]), -8, 0, 28), '#2a2f3a'); B(glass(), True).add(tr((ball(1, 18)[0]*np.array([7, 11, 10]), ball(1, 18)[1]), 16, 0, 29), '#cfeeff'); [B(glow(3), True).add(tr(cyl(9, 4, 18, 1), q, 0, 6), '#7fe8ff') for q in (-24, 24)]; B(metal(), True).add(tube(cur([(14, -14, 32), (10, 0, 34), (14, 14, 32)]), 2, 7), '#c8d0d8')
    grupo(moto, x+140, y+128, gz(x+140, y+128), -.6, 1.1); solcaja(x+140, y+128, 84, 30, -.6)
def menhires():   # corro de menhires con espirales que brillan
    x, y, r = ISL[7]
    for i in range(9):
        a = i*TAU/9+.2; px, py = x+math.cos(a)*138, y+math.sin(a)*138; z = gz(px, py); h = RNG.uniform(70, 110)
        def en(): B(stone()).add(prism(irreg(rrect(-13, -25, 13, 25, 8), -2, 2, i+3, 9), -6, h, 7), pick(['#7f8f98', '#94a4ac', '#6c7c86'])); B(glow(4), True).add(tube([(14.5, math.cos(q)*(1+q*1.7), h*.6+math.sin(q)*(1+q*1.7)) for q in np.linspace(0, 8, 30)], 1.5, 5), '#7fffe0'); B(glow(4), True).add(tube([(math.cos(q)*(1+q*.9), math.sin(q)*(1+q*1.6), h+1) for q in np.linspace(0, 8, 30)], 1.4, 5), '#7fffe0')
        grupo(en, px, py, z, a+math.pi); solcaja(px, py, 28, 50, a+math.pi); luz(px, py, 90, '120,255,225', .35)
    z = gz(x, y); slab(circle(x, y, 60, 50), z-4, z+4, '#94a4ac', stone(), b=3); B(glow(3), True).add(tube([(x+math.cos(q)*(3+q*3.7), y+math.sin(q)*(3+q*3.7), z+5) for q in np.linspace(0, 13.5, 110)], 2.4, 6), '#7fffe0'); luz(x, y, 170, '120,255,225', .35)
def cristales():   # estanque de ranas y geodas violetas
    x, y, r = ISL[8]; g = irreg(Point(x-20, y+20).buffer(92), -12, 14, 87, 40); hoyo(g); pool(g.buffer(5), -6+8, water('rana', '#1f7f70', '#8ff0c0', '#dffff0', scale=2.2), 30); poza(g.buffer(-6), 'agua'); solmasa(g.buffer(-4), 24)
    for i in range(24): a = i*TAU/24; p = g.exterior.interpolate(i/24, normalized=True); B(stone()).add(tr(rock(RNG.uniform(9, 17), .6), p.x, p.y, gz(p.x, p.y)-4), pick(PIED))
    for i in range(11): px, py = x-20+RNG.gauss(0, 40), y+20+RNG.gauss(0, 40); s = RNG.uniform(11, 19); B(leaf(), True).add((np.array([(px, py, 4)]+[(px+math.cos(.3+k*(TAU-.5)/18)*s, py+math.sin(.3+k*(TAU-.5)/18)*s, 5) for k in range(19)]), [[0, k+1, k+2] for k in range(18)]), pick(['#5fd0a0', '#3fa888'])); i % 3 == 0 and flower(px, py, 7, 9, '#ffb0e0', n=8)
    for a, b, s in ((110, -120, 1.2), (150, 40, .9), (-130, -110, 1)): geoda(x+a, y+b, s)
def geoda(x, y, s):
    z = gz(x, y)
    for i in range(9): a = RNG.uniform(0, TAU); d = RNG.uniform(0, 22)*s; h = RNG.uniform(26, 62)*s*(1-d/50); r = RNG.uniform(6, 11)*s; B(glass('#c8a0ff', .05)).add(tr(tr(lathe([(r*.8, 0), (r, h*.7), (.3, h)], 6), tilt=('Y', d*.022)), x+math.cos(a)*d, y+math.sin(a)*d, z-2, rot=a), pick(['#b08aff', '#8f6af0', '#d0b0ff'])); B(glow(1.6)).add(tr(tr(lathe([(r*.4, 0), (r*.45, h*.6), (.3, h*.8)], 6), tilt=('Y', d*.022)), x+math.cos(a)*d, y+math.sin(a)*d, z-2, rot=a), '#a070ff')
    [B(stone()).add(tr(rock(RNG.uniform(8, 15)*s, .6), x+math.cos(a)*28*s, y+math.sin(a)*28*s, z), pick(PIED)) for a in np.linspace(0, TAU, 9)[:-1]]; sol(x, y, 32*s); luz(x, y, 150*s, '190,140,255', .3)
LIB = unary_union([Point(1600, 1600).buffer(306), *[Point(ISL[1][0]+a, ISL[1][1]+b).buffer(s) for a, b, s in ((-150, -120, 120), (60, -190, 100), (190, -20, 110), (-190, 90, 100), (30, 200, 104), (0, 0, 130), (120, -120, 74))], Point(2550, 640).buffer(262), Point(2580, 2540).buffer(286), Point(2786, 2334).buffer(100), Point(640, 2520).buffer(214), Point(1600, 530).buffer(190), Point(1590, 2740).buffer(210), Point(430, 1590).buffer(178), Point(2780, 1600).buffer(170)]+[Point(a, b).buffer(56) for a, b, _ in PIE])
def arbolado():
    reg = TIE.buffer(-52).difference(LIB)
    for i, (x, y) in enumerate(dispersa(reg, 52, 104, 23, 90)): k = RNG.choice('aaabbcd'); copa(x, y, RNG.uniform(50, 78), k, i % 2, trunk='#a89ab0')
    R2 = HIER.difference(unary_union([Point(*q[:2]).buffer(60) for q in PIE]+[Point(1600, 1600).buffer(234), Point(2580, 2540).buffer(276), Point(640, 2520).buffer(176), Point(2550, 640).buffer(190), Point(1600, 530).buffer(150), Point(1590, 2740).buffer(180), Point(2760, 1610).buffer(120)]))
    for x, y in dispersa(R2, 250, 46, 25):
        k = RNG.random(); z = gz(x, y)
        if k < .4: n = RNG.randint(4, 9); matas(x+NR.normal(0, 22, n), y+NR.normal(0, 16, n), RNG.uniform(13, 24), HIE, k=11, alto=1.1)
        elif k < .7: c = RNG.choice(['#ff9ad0', '#fff0b0', '#a8b8ff', '#ffb070']); [flower(x+RNG.gauss(0, 18), y+RNG.gauss(0, 14), z+10, RNG.uniform(6, 10), c, n=RNG.choice([5, 6])) for _ in range(6)]; matas(x+NR.normal(0, 18, 6), y+NR.normal(0, 14, 6), 13, HIE, k=8)
        elif k < .84: [B(gloss(), True).add(tr(lathe([(RNG.uniform(6, 11), 0), (RNG.uniform(7, 12), 5), (4, 12), (.3, 14)], 18), x+RNG.gauss(0, 18), y+RNG.gauss(0, 14), z+RNG.uniform(5, 14)), pick(['#ffb0a0', '#c8a0ff', '#ffe0a0'])) for _ in range(4)]
        else: s = RNG.uniform(10, 24); B(stone()).add(tr(rock(s, .75), x, y, z+s*.2), pick(PIED)); matas(x+NR.normal(0, s*.4, 5), y+NR.normal(0, s*.35, 5), 7, HIE, alto=2); sol(x, y, s*.95) if s > 15 else None
def suelo_():
    CAM = unary_union(M.CAM); shapely.prepare(CAM); BD = TIE.boundary; shapely.prepare(BD)
    def cf(X, Y, Z):
        n1, n2, n3 = fnoise(X, Y, .004, 1), fnoise(X, Y, .02, 2), fnoise(X, Y, .07, 3, 2); pt = shapely.points(X, Y); d = shapely.distance(BD, pt)*np.where(shapely.contains(TIE, pt), 1, -1); t = np.clip(.45+.45*n1+.3*n2, 0, 1); c = ramp(t, [(0, '#2a8a74'), (.45, '#44b48a'), (.8, '#74d49a'), (1, '#b4eca4')])
        ar = lin('#ecdcae')*(1+.12*n3[..., None]+.08*n2[..., None]); k = sm((d-26-n2*5)/8)[..., None]; c = ar*(1-k)+c*k; k = sm((d-26)/22)[..., None]; c = c*(.72+.28*k)*np.where(d[..., None] > 26, 1, 1/(.72+.28*k)); f = sm((-d)/70)[..., None]; c = c*(1-f)+lin('#2f8f80')*f
        k = (1-sm((np.hypot(X-2550, Y-640)+n2*40-150)/60))[..., None]*.75; c = c*(1-k)+lin('#5a4a4a')*k; k = (1-sm((np.hypot(X-ISL[1][0], Y-ISL[1][1])+n2*30-80)/60))[..., None]*.8; c = c*(1-k)+lin('#cdbb8e')*(1+.15*n3[..., None])*k
        m = np.clip(1-shapely.distance(CAM, pt)/20+n3*.3, 0, 1)[..., None]*.9; return c*(1-m)+lin('#cdbb8e')*(1.05+.2*n3[..., None])*m
    suelo(cf); Q = unary_union([*[h.buffer(9) for h in M.hoyos], CAM.buffer(2), Point(1600, 1600).buffer(228), Point(*ISL[1][:2]).buffer(92), Point(2550, 640).buffer(150), Point(640, 2520).buffer(150), Point(1580, 2720).buffer(96), Point(1540, 2874).buffer(60), Point(430, 1590).buffer(62)])
    briznas(HIER.difference(Q), .085, ('#3aa888', '#a8f0b0', '#2c8c78'), H=(5, 12)); L_ = Q.buffer(10); shapely.prepare(L_); X, Y = NR.uniform(0, 3200, 9000), NR.uniform(0, 3200, 9000); k = shapely.contains_xy(HIER, X, Y) & libre(L_, X, Y) & (fnoise(X, Y, .006, 8) > .05); matas(X[k], Y[k], 6, ['#b0f0b8', '#6fd8b0', '#e8f8a0'], k=3, alto=.6)
    X, Y = NR.uniform(0, 3200, 7000), NR.uniform(0, 3200, 7000); ar = shapely.contains_xy(TIE.buffer(-4), X, Y) & ~shapely.contains_xy(HIER.buffer(12), X, Y); [B(gloss(), True).add(tr(ball(RNG.uniform(1.4, 3.2), 6), a, b, gz(a, b)+.6), pick(['#fff6e8', '#ffb0a0', '#d8c8a0', '#a8d8d0'])) for a, b in zip(X[ar][:900], Y[ar][:900])]
# ---------------------------------------------------------------- piezas
def piezas(out):
    import gente as g; TE = [('#17605c', '#249080', '#4fc8a4', '#a8f4c8'), ('#1a5a70', '#2a8aa0', '#58c0d0', '#b0f0f0')]
    for v in range(2): seed(300+v); L = [(0, 0, 50, 62)]+[(math.cos(a)*60, math.sin(a)*60, 18+8*(i % 2), 36+5*((i+v) % 3)) for i, a in enumerate(np.linspace(0, TAU, 7)[:-1]+v*.4)]; bush(130+v*260, 130, 100, 0, cols=TE[v], blobs=L, leafs=6, dens=.17)   # copas de bolas
    for v in range(2):   # sombrillas de disco
        seed(306+v)
        for k, (a, b, r, z) in enumerate([(0, 0, 56, 70), (58, 20, 38, 50), (-34, 52, 40, 44), (-52, -30, 42, 52), (24, -60, 38, 40)]): a, b = (a, b) if v == 0 else (-b, a); bush(650+v*260+a, 130+b, r, z, cols=[('#4a3a88', '#6f58c0', '#a088e8', '#dcc8ff'), ('#8a3a6a', '#c0588f', '#f088b8', '#ffd0e4')][v], blobs=[(0, 0, 0, r)], leafs=6, dens=.17, squash=.42)
    seed(312); fr = [(130, '#ffb060', '#ff7a4a'), (390, '#ffe08a', '#f0a83a')]
    for x, c1, c2 in fr:   # árbol de plumas
        for ring, (n, L, z0) in enumerate([(13, 106, 30), (10, 78, 52), (7, 46, 70)]):
            for i in range(n):
                a = i*TAU/n+ring*.4+RNG.uniform(-.1, .1); VV, C_ = [], []
                for j in range(18):
                    t = (j+1)/18; px, py, pz = x+math.cos(a)*L*t, 390+math.sin(a)*L*t, z0+26*math.sin(t*2.4)-30*t*t; w = L*.2*math.sin(math.pi*min(1, t*.8+.18))+2
                    for s in (-1, 1): q = a+s*(1.15-.5*t); ca, sa = math.cos(q), math.sin(q); VV += [(px, py, pz), (px+ca*w*.5-sa*2.6, py+sa*w*.5+ca*2.6, pz+2), (px+ca*w, py+sa*w, pz-3), (px+ca*w*.5+sa*2.6, py+sa*w*.5-ca*2.6, pz)]; C_ += [mix(c2, c1, min(1, t*.7+ring*.15+RNG.uniform(-.1, .1)))]*4
                B(leaf(), True).add((np.array(VV), [[4*q+3, 4*q+2, 4*q+1, 4*q] for q in range(len(VV)//4)]), np.array(C_))
    seed(320); bush(780, 390, 240, 0, cols=('#1a5a6a', '#2f9a8a', '#6fe0b0', '#d8ffd0'), blobs=[(0, 0, 80, 70)]+[(math.cos(a)*76, math.sin(a)*76, 40, 50) for a in np.linspace(0, TAU, 8)[:-1]], leafs=6, dens=.17, flowers=(['#ffb0e0', '#fff0c0'], .03)) if True else None
    def vecina(t1, t2, gorro):   # habitante de las caracolas: túnica con capucha de concha en espiral y farolillo
        g.cuerpo(t1, t2); B(gloss(), True).add(tr(lathe([(10, 0), (11, 4), (9, 10), (5, 15), (.4, 18)], 26), -1, 0, 27), gorro); B(gloss(), True).add(tube([(-1+math.cos(q)*(10.6-q*.62), math.sin(q)*(10.6-q*.62), 32+q*.9) for q in np.linspace(0, 15, 50)], 1.3, 6, .7), t2); g.elip(9, 0, 28, 3.6, 5.4, 4.4, '#8fd8a8'); [B(gloss(), True).add(tr(ball(1.2, 8), 12, s*2.4, 29.6), '#142028') for s in (-1, 1)]; g.brazo(1, [(6, 11, 18), (14, 9, 17)], t1); B(glow(4), True).add(tr(ball(3.4, 10), 18, 9, 17), '#ffe08a')
    def rana(): c = '#5fc850'; g.elip(-2, 0, 8, 13, 10, 7, c); g.elip(8, 0, 9, 8, 8.4, 6, '#74dc60'); [(g.elip(9, s*5.4, 15, 3.4, 3.4, 3.4, c), B(gloss(), True).add(tr(ball(2, 9), 11, s*5.8, 17), '#1a1408')) for s in (-1, 1)]; [g.elip(-9, s*10, 4, 8, 4, 3.4, '#4aa840', rot=s*.5) for s in (-1, 1)]; [g.elip(7, s*10, 2.4, 4, 2.4, 2, '#4aa840') for s in (-1, 1)]; [g.elip(-3+i*4, s*4, 14, 1.8, 1.6, 1, '#a8f080') for i in range(3) for s in (-1, 1)]
    def babosa():   # caracol gigante de tiro
        g.elip(4, 0, 6, 27, 9, 6, '#d8c0a8'); g.elip(27, 0, 9, 7, 7, 6, '#e8d4c0'); [B(gloss(), True).add(tube([(30, s*3, 13), (37, s*7, 20)], 1.4, 7, 1), '#e8d4c0') or B(gloss(), True).add(tr(ball(2, 8), 37.6, s*7.2, 21), '#2a2030') for s in (-1, 1)]; B(gloss(), True).add(tr((ball(1, 26)[0]*np.array([17, 15, 15]), ball(1, 26)[1]), -4, 0, 17), '#7ac8b8'); B(gloss(), True).add(tube([(-4+math.cos(q)*(16-q*.95), math.sin(q)*(14.6-q*.9), 20+q*.95) for q in np.linspace(0, 15, 60)], 2.2, 7, 1), '#f0d8a0')
    def manta():   # manta voladora
        V = [(34, 0, 16), (24, 14, 16), (10, 44, 13), (-4, 66, 10), (-8, 40, 13), (-22, 14, 14), (-30, 0, 14)]; V2 = V+[(a, -b, c) for a, b, c in V[1:-1]]; B(gloss(), True).add((np.array(V2, float), [[6, 5, 4, 2, 1, 0], [4, 3, 2], [0, 7, 8, 10, 11, 6], [8, 9, 10]]), '#4a78c8'); g.elip(4, 0, 15, 26, 11, 6, '#6a98e0'); [g.elip(-2+i*9, s*(20-i*4), 16, 3.6, 3, 1.4, '#c8e8ff') for i in range(3) for s in (-1, 1)]; B(gloss(), True).add(tube(cur([(-26, 0, 14), (-46, 4, 13), (-66, -3, 12)]), 3, 8, .5), '#3a5fa8'); [B(gloss(), True).add(tube([(30, s*6, 15), (42, s*8, 14)], 2.6, 8, 1.4), '#6a98e0') for s in (-1, 1)]; [B(gloss(), True).add(tr(ball(1.8, 8), 24, s*9, 19), '#0e1424') for s in (-1, 1)]
    def pez(): g.elip(0, 0, 6, 15, 5, 5, '#ff9a6a'); B(gloss(), True).add((np.array([(-12, 0, 6), (-25, 9, 6), (-20, 0, 6), (-25, -9, 6)], float), [[3, 2, 1, 0]]), '#ffc890'); [B(gloss(), True).add((np.array([(4, s*4, 6), (-6, s*13, 6), (-7, s*4, 6)], float), [[0, 1, 2] if s < 0 else [2, 1, 0]]), '#ffc890') for s in (-1, 1)]; [g.elip(q, 0, 10.4, 1.6, 4, .9, '#fff0d8') for q in (-4, 4)]
    def cangrejo(): c = '#e8607a'; g.elip(0, 0, 6, 9, 12, 5, c); [B(gloss(), True).add(tube(cur([(q, s*9, 5), (q*1.6, s*17, 7), (q*1.9, s*21, 1)]), 1.5, 6, .7), '#c8486a') for q in (-5, 0, 5) for s in (-1, 1)]; [(B(gloss(), True).add(tube(cur([(7, s*9, 6), (15, s*13, 7), (20, s*9, 7)]), 2, 7), c), g.elip(23, s*7, 7, 5, 3.6, 3, '#ff88a0')) for s in (-1, 1)]; [B(gloss(), True).add(tr(ball(1.5, 8), 9, s*3, 12), '#1a1014') for s in (-1, 1)]
    P_ = [(lambda: vecina('#3f9a8a', '#f0d8a0', '#e6dcc2'), 2.3), (lambda: vecina('#8a5ac8', '#e8d0ff', '#ffd8c0'), 2.3), (lambda: vecina('#d07a4a', '#ffe8c0', '#cfeee4'), 2.3), (rana, 2.2), (babosa, 1.6), (pez, 2.2), (cangrejo, 1.65)]
    for i, (f, k) in enumerate(P_): seed(700+i); grupo(f, 65+i*130-(6 if i == 4 else 0), 595, 0, 0, k)
    seed(730); grupo(manta, 965, 595, 0, 0, .98); shoot(out, 0, 0, 1040, 670, 1.4, 40, alpha=True)
if __name__ == '__main__': DATA['isl'] = [list(q) for q in ISL]+[list(q) for q in PIE]; correr('namek', [mar, altar, aldea, nave_, terrazas, aguja, termas, cupula, menhires, cristales, arbolado, suelo_], {'piezas': piezas})
