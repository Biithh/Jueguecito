"""El Muro (3200×3200): muralla de hielo de lado a lado con su portón y su castillo, lago helado con un barco atrapado, aldea de troncos, árbol rojo milenario,
manantial caliente, cueva de hielo y pinar nevado. Diseño propio. python nieve.py salida.png [escala] [muestras] [caja] · … piezas"""
from mapa import *
C = (1600, 960); LAG = (600, 1500); ALD = (2640, 1480); ROJ = (1600, 2160); TER = (560, 2640); CUE = (2700, 2700); LEN = (1130, 2880); MEN = (2110, 2850); ARR = LineString([(1590, 2350), (1540, 2480), (1640, 2640), (1590, 2820), (1720, 2990), (1680, 3240)]); MY0, MY1 = 330, 520
SITIOS = [(*C, 430), (*LAG, 400), (*ALD, 420), (*ROJ, 270), (*TER, 320), (*CUE, 340), (*LEN, 300), (*MEN, 215)]
PIS = (2030, 1560); FUE = (2935, 2140); IGL = (260, 915); ESP = (2890, 880); INV = (2070, 2395); MAM = (330, 2150); TOB = (1235, 1590)   # rincones: pista de patinar, fuerte de nieve, iglús, espada de gigante, invernadero, mamut en el hielo y tobogán
SITIOS += [(*PIS, 312), (*FUE, 262), (*IGL, 262), (*ESP, 285), (*INV, 235), (*MAM, 268), (*TOB, 292)]
def hf(X, Y):
    k = np.ones(np.shape(X))
    for x, y, r in SITIOS: k = np.minimum(k, .25+.75*sm((np.hypot(X-x, Y-y)-r*.8)/(r*.5)))
    k = np.minimum(k, .2+.8*sm((shapely.distance(ARR, shapely.points(X, Y))-50)/70)); w = Y*.9-.4*X+60*fnoise(X, Y, .002, 31, 2); d = (w/210) % 1; dr = np.where(d < .7, d/.7, (1-d)/.3); return (13*dr*dr+11*fnoise(X, Y, .004, 32, 3)+2.4*fnoise(X, Y, .02, 33, 3))*k
mundo(3200, hf); M.sol = dict(sun=2.7, elev=38, az=-128, warm=(1, .86, .72), sky=(.5, .62, .9), skyk=.85, soft=3)
PI = ['#8b93a0', '#7a8290', '#9da5b2', '#6d7583']; HI = ['#a9d4f2', '#8fc2ea', '#c4e4f8', '#79b2e2']; TAB = ('#7d5a3c', '#6d4d32', '#8c6848', '#5f432b')
def corteza(): return mat('corteza', .9, noise=.32, nscale=5, bump=.7, bscale=36, ao=.75)
NV = lambda: mat('nieve', .62, noise=.05, nscale=5, bump=.16, bscale=40, ao=.3)
CAL = {k: suave(LineString(v)) for k, v in dict(n=[(1600, -40), (1590, 150), (1600, 330), (1600, 530), (1600, 640)], s=[(1600, 1290), (1640, 1500), (1580, 1720), (1600, 1930)], e=[(1960, 1040), (2140, 1150), (2300, 1320), (2420, 1420)], w=[(1240, 1040), (1080, 1140), (960, 1280), (880, 1360)], sw=[(1590, 1780), (1380, 1900), (1140, 2140), (900, 2380), (760, 2500)], se=[(1610, 1760), (1850, 1880), (2120, 2060), (2360, 2300), (2520, 2500), (2596, 2592)]).items()}
def nieve_(P_, r, k=.55): B(NV(), True).add(tube(P_, r, 12, r*k), '#f2f7ff')
def monton(x, y, r, z=None, s=.42, largo=1, rot=None):   # montón de nieve irregular, con lomas y borde que muere en el suelo
    z = gz(x, y) if z is None else z; R = random.Random(int(x*7+y*3)); f = [R.uniform(0, 6) for _ in range(3)]; n, m = 34, 12; V = []; rot = R.uniform(0, 3) if rot is None else rot
    for j in range(m+1):
        t = j/m; h = math.cos(t*math.pi/2)**1.25
        for i in range(n): a = i*TAU/n; q = r*(1+.16*math.sin(a*2+f[0])+.1*math.sin(a*3+f[1])+.05*math.sin(a*5+f[2])); V.append((math.cos(a)*q*t*largo, math.sin(a)*q*t*.8, r*s*1.25*(h*(1+t*(.2*math.sin(a*2+f[1]+t*3)+.12*math.sin(a*3+f[2]-t*4)))-.16*t**4)-.6*t))
    F = [[j*n+i, (j+1)*n+i, (j+1)*n+(i+1) % n, j*n+(i+1) % n] for j in range(m) for i in range(n)]; B(NV(), True).add(tr((np.array(V), F), x, y, z, rot=rot), '#dde7f4')
def techo(w, d, z, h, over=10, cols=TAB, tile=13, hueco=.12):   # tejado de tablas con la nieve asentada: a trozos deja ver la madera, y carámbanos en el alero
    gable(-w/2, -d/2, w/2, d/2, z, h, cols=cols, over=over, tile=tile, ridge='#4a3422', walls='#8a6646'); H = w >= d; L, A = (w, d) if H else (d, w); L2, A2 = L/2+over-1, A/2+over; pu = lambda u, v, dz: (u, v, z+h*(1-abs(v)/A2)+dz) if H else (v, u, z+h*(1-abs(v)/A2)+dz)
    n, m = max(16, int(L/5)), 16; R = random.Random(int(w*7+d*3)); e = [R.uniform(0, 6) for _ in range(6)]
    for s in (-1, 1):   # manto grueso: lomo redondo, panza en el alero y borde ondulado; un par de claros donde se ha escurrido
        V, F = [], []; cl = [(R.uniform(-.8, .8)*L2, R.uniform(18, 34), R.uniform(.16, .34)) for _ in range(max(1, int(L/110)))]
        for i in range(n+1):
            u = -L2+2*L2*i/n; o = math.sin(u*.041+e[0]+s)*.6+math.sin(u*.093+e[1])*.4; f = 1+.035-hueco*.62*(1+o)-sum(k*math.exp(-((u-c_)/a_)**2) for c_, a_, k in cl); ex = min(1, (L2-abs(u))/11)**.5 if abs(u) < L2 else 0
            for j in range(m+1): q = math.sin(j/m*math.pi/2) if j/m > .5 else j/m*1.4142; g = max(0, 1-q**7)**.5; V.append(pu(u, s*A2*q*f, -3+(12.5+1.8*math.sin(u*.05+q*4+e[2])+1.1*math.sin(u*.12-q*7+e[3]))*g*(.3+.7*ex)+h/A2*(abs(A2*q*f)-math.sqrt((A2*q*f)**2+90)+8)*g))
        for i in range(n):
            for j in range(m): a = i*(m+1)+j; fc = [a, a+m+1, a+m+2, a+1]; F.append(fc if (s > 0) == H else fc[::-1])
        B(NV(), True).add((np.array(V), F), '#d8e3f2')
        for i in range(int(L/7)): u = -L/2+i*7+RNG.uniform(-2, 2); p = pu(u, s*(A2+1), 0); l = RNG.uniform(6, 17); B(gloss(), True).add(tube([(p[0], p[1], p[2]+3), (p[0], p[1], p[2]+3-l)], 1.5, 6, .2), '#cfeaff')
def cabana(x, y, w, d, rot=0, humo=True, luzc=True):   # cabaña de troncos: paredes de rollizos, porche, leña y ventana encendida
    def en():
        for s in (-1, 1): [B(wood(), True).add(tube([(-w/2-6, s*d/2, 6+j*9), (w/2+6, s*d/2, 6+j*9)], 5.2, 9), pick(['#8a6646', '#7a5638'])) for j in range(4)]; [B(wood(), True).add(tube([(s*w/2, -d/2-6, 10+j*9), (s*w/2, d/2+6, 10+j*9)], 5.2, 9), pick(['#8a6646', '#7a5638'])) for j in range(4)]
        techo(w, d, 40, 32)
        if humo: B(stone()).add(tr(cbox(20, 20, 84, 3), w*.28, -d*.16), '#8b93a0'); B(stone()).add(tr(cbox(25, 25, 6, 2), w*.28, -d*.16, 84), '#9da5b2'); B(soil()).add(tr(cbox(12, 12, 1, .2), w*.28, -d*.16, 90), '#17120f')
        [B(wood()).add(tr(cbox(10, 34, 5, 1.2), -30+i*11, d/2+22, 1), pick(['#9a7046', '#86603a'])) for i in range(6)]; B(wood()).add(tr(cbox(24, 4, 36, 1), 0, d/2+7, 4), '#5b3a22')
        if luzc: B(glow(4)).add(tr(cbox(20, 3, 15, 1), w*.3, d/2+7, 14), '#ffb855'); lamp(w*.3, d/2+24, 30, '#ffa94a', 5) if False else None
        for j in range(3):
            for i in range(5-j): B(wood(), True).add(tr(tr(cyl(5.4, 30, 10, .4), 0, 0, 0, tilt=('Y', math.pi/2)), w/2+10, -20+i*11+j*5.5, 6+j*9.6), pick(['#c99b60', '#b98448']))
    grupo(en, x, y, gz(x, y)-2, rot); solcaja(x, y, w+10, d+10, rot); c, s = math.cos(rot), math.sin(rot); T = lambda a, b: (x+a*c-b*s, y+a*s+b*c); sol(*T(w/2+24, 2), 22); p = T(w*.3, d/2+26); lamp(*p, gz(*p)+34, '#ffa94a', 5); luz(*p, 110, '255,180,95', .25); return T(w*.28, -d*.16)
def muro():   # la muralla de hielo: 190 de fondo, contrafuertes, adarve de tablas, almenas y el túnel del portón
    hi = mat('hielo', .3, noise=.09, nscale=1.6, bump=.35, bscale=9, ao=.6, coat=.5); X0, X1 = -40, 3240; H = 150; g0, g1 = 1532, 1668
    def tramo(a, b):
        n = int((b-a)/40)
        for i in range(n):
            x0 = a+(b-a)*i/n; w = (b-a)/n
            for k in range(6): dy = 14-k*3.4+5*math.sin(i*.9+k); B(hi).add(tr(cbox(w-1, 22+RNG.uniform(0, 5), 26, 4), x0+w/2, MY1-6+dy*.4, k*25), pick(HI, .06)); B(hi).add(tr(cbox(w-1, 22, 26, 4), x0+w/2, MY0+6-dy*.3, k*25), pick(HI, .06))
            if i % 6 == 2: [B(hi).add(tr(cbox(34-k*3, 34-k*4, 30, 6), x0+w/2, MY1+14-k*3, k*28), pick(HI, .05)) for k in range(5)]; sol(x0+w/2, MY1+14, 20)
            B(hi).add(tr(cbox(w+.5, MY1-MY0-20, 6, 1), x0+w/2, (MY0+MY1)/2, H-6), pick(HI, .04))
            for s, y in ((-1, MY0+10), (1, MY1-10)): B(hi).add(tr(cbox(w*.62, 20, 22, 4), x0+w/2, y, H), pick(['#d8eefb', '#c4e4f8'], .04)); monton(x0+w/2+RNG.uniform(-6, 6), y, RNG.uniform(11, 16), H+21, .3)
            if i % 2: B(NV(), True).add(tr(ball(1, 14), 0, 0, 0), '#ffffff') if False else monton(x0+w/2, (MY0+MY1)/2+RNG.choice([-46, 46])+RNG.uniform(-6, 6), RNG.uniform(16, 30), H, .22)
            for _ in range(3): px = x0+RNG.uniform(0, w); l = RNG.uniform(24, 70); B(gloss(), True).add(tube([(px, MY1+7, H-6), (px, MY1+8, H-6-l)], 4, 7, .4), '#dff3ff')
        for i in range(int((b-a)/13)): B(wood()).add(tr(cbox(11.6, 58+RNG.uniform(-3, 3), 5, 1.2), a+6+i*13, (MY0+MY1)/2, H), pick(['#8a6646', '#7a5638', '#9a7450']))
        [B(wood(), True).add(tube([(a+4, (MY0+MY1)/2+s*32, H+17), (b-4, (MY0+MY1)/2+s*32, H+17)], 2, 6), '#6d4d32') for s in (-1, 1)]; [B(wood()).add(tr(cbox(5, 5, 20, 1), a+10+i*52, (MY0+MY1)/2+s*32, H), '#5f432b') for i in range(int((b-a)/52)) for s in (-1, 1)]
    tramo(X0, g0); tramo(g1, X1); wall(X0, MY0-2, g0-X0-4, MY1-MY0+6); wall(g1+4, MY0-2, X1-g1, MY1-MY0+6)
    ashlar(sbox(g0+2, MY0-30, g1-2, MY1+40), 22, 30, 46, gz(1600, 430)-3, 7, PI)   # portón: túnel empedrado, torres gemelas, rastrillo alzado
    for s, x in ((-1, g0-14), (1, g1+14)):
        for y in (MY0+6, MY1+4): [ringstones(x, y, 22, 44, 12, k*15, 14, PI, off=(k % 2)*.5, b=2.5) for k in range(13)]; coneroof(x, y, 50, 196, 66, ('#4d5a72', '#435068', '#58667f', '#3a465c'), tip='#cfd9e8'); [monton(x+math.cos(a)*30, y+math.sin(a)*26, RNG.uniform(11, 18), 214, .35) for a in (.4, 2.4, 3.9)]; sol(x, y, 46)
        brazier(x-s*24, MY1+68, 21, 32); sol(x-s*24, MY1+68, 21); luz(x-s*24, MY1+66, 130, '255,150,70', .4)
    for y in (MY0+8, MY1-4): B(wood()).add(tr(cbox(g1-g0-24, 20, 18, 3), 1600, y, 158), '#6d4d32'); [B(metal(), True).add(tube([(g0+26+i*14, y+4, 128), (g0+26+i*14, y+4, 160)], 2.6, 7), '#4b5568') for i in range(7)]
    for x in (560, 2640): elevador(x, MY1+44)
    for x in (260, 860, 1180, 2020, 2340, 2940): fogon(x, (MY0+MY1)/2, H+4)
def fogon(x, y, z): B(metal(), True).add(tr(lathe([(6, 0), (4, 8), (15, 16), (16, 20), (12, 19)], 14), x, y, z), '#3d4452'); B(glow(5)).add(tr(cyl(12, 2, 14, .4), x, y, z+17), '#ff7a22'); lamp(x, y, z+44, '#ff9a48', 8, 10); luz(x, y, 170, '255,150,70', .35); DATA['fuego'].append([x, y, 12])
def elevador(x, y):   # montacargas de madera pegado al muro, con polea y cabina
    z = gz(x, y); [B(wood()).add(tr(cbox(8, 8, 176, 1.4), x+a, y+b, z), '#6d4d32') for a in (-34, 34) for b in (-22, 24)]; [B(wood(), True).add(tube([(x-34, y+24, z+20+k*50), (x+34, y+24, z+60+k*50)], 2.4, 6), '#5f432b') for k in range(3)]; B(wood()).add(tr(cbox(84, 62, 6, 1.6), x, y+1, z+176), '#8a6646'); monton(x+12, y-6, 24, z+182, .3); gear(x-14, y+4, 17, 12, '#6b7688', 7, z+184); B(wood()).add(tr(cbox(56, 40, 30, 3), x, y+3, z+2), '#9a7046'); solcaja(x, y+2, 76, 56)
def castillo():
    x, y = C; cobbles(circle(x, y+20, 250), 34, gz(x, y)-4, 6, PI, gap=3); z = gz(x, y)
    # torre del homenaje: planta en L con almenas, dos torres y salón con luz
    def bloque(a, b, w, d, h, tej=None):
        for k in range(int(h/17)): m = sbox(x+a-w/2, y+b-d/2, x+a+w/2, y+b+d/2); ashlar(m.difference(m.buffer(-16, join_style=2)), 16, 24, 40, z+k*17, 16, PI, b=2)
        if tej: grupo(lambda: techo(w-14, d-14, z+h, tej, 9, ('#4d5a72', '#435068', '#58667f', '#3a465c')), x+a, y+b)
        else: slab(sbox(x+a-w/2+12, y+b-d/2+12, x+a+w/2-12, y+b+d/2-12), z+h-8, z+h-3, '#e8f0fb', NV(), 1); [B(stone()).add(tr(cbox(13, 13, 13, 2), x+a+q[0], y+b+q[1], z+h), pick(PI)) for q in [(-w/2+8+i*(w-16)/max(1, round(w/26)), s*(d/2-8)) for i in range(round(w/26)+1) for s in (-1, 1)]+[(s*(w/2-8), -d/2+8+i*(d-16)/max(1, round(d/26))) for i in range(1, round(d/26)) for s in (-1, 1)]]
        wall(x+a-w/2, y+b-d/2, w, d)
    bloque(0, -150, 260, 120, 85, 46); bloque(-270, -60, 110, 190, 51, 38); bloque(280, -40, 120, 150, 68)
    for a, b, r, h in [(-150, -190, 38, 136), (150, -190, 38, 136), (-215, 150, 32, 102), (225, 150, 32, 102)]: [ringstones(x+a, y+b, r-15, r, max(9, int(r*.34)), z+k*15, 14, PI, off=(k % 2)*.5, b=2.5) for k in range(int(h/15))]; coneroof(x+a, y+b, r+7, z+h-4, 58, ('#4d5a72', '#435068', '#58667f', '#3a465c'), tip='#cfd9e8'); [monton(x+a+math.cos(t)*r*.6, y+b+math.sin(t)*r*.5, r*.36, z+h+12, .35) for t in (.3, 2.2, 4)]; sol(x+a, y+b, r+3)
    B(wood()).add(tr(cbox(52, 6, 50, 2), x, y-86, z), '#5b3a22'); [B(stone()).add(tr(cbox(84-i*4, 14, 14-i*4, 2), x, y-78+i*13, z), pick(PI)) for i in range(3)]; [B(glow(4)).add(tr(cbox(15, 3, 24, 1), x+q, y-88, z+24), '#ffb855') for q in (-90, -54, 54, 90)]; [brazier(x+q, y-52, 19, 28) or sol(x+q, y-52, 19) or luz(x+q, y-56, 110, '255,150,70', .4) for q in (-58, 58)]
    for q in (-120, 120): B(cloth()).add(tr(cbox(26, 4, 56, .6), x+q, y-86, z+16), '#7a2430'); B(gold()).add(tr(prism(star(0, 0, 8, 4, 4), 0, 1.4, .3), x+q, y-83, z+60), '#e8c46a')
    # patio de armas: ruedo de entrenamiento, muñecos, armero, establo, fragua y pozo
    ringstones(x-30, y+110, 74, 84, 30, z-1, 9, PI); B(soil(), True).add(tr(cyl(74, 3, 40, .6), x-30, y+110, z-1), '#8a745c')
    for a, b in [(-62, 92), (4, 86), (-28, 142)]: X, Y = x+a, y+b; B(wood()).add(tr(cbox(6, 6, 44, 1), X, Y, z), '#6d4d32'); B(cloth(), True).add(tr(lathe([(8, 14), (10, 26), (6, 38)], 12), X, Y, z), '#c9a56a'); B(cloth(), True).add(tr(ball(6.4, 12), X, Y, z+45), '#d8b87c'); B(wood(), True).add(tube([(X-19, Y, z+32), (X+19, Y, z+32)], 2.4, 6), '#7a5638'); B(gloss(), True).add(tr(tr(cyl(9, 3, 20, 1), 0, 0, 0, tilt=('X', math.pi/2.6)), X-17, Y+5, z+31), '#7a2430'); sol(X, Y, 12)
    X, Y = x+130, y+80; B(wood()).add(tr(cbox(60, 10, 26, 2), X, Y, z), '#7a5638'); [B(metal(), True).add(tube([(X-24+i*12, Y+4, z+6), (X-22+i*12, Y-8, z+58)], 1.8, 6, .5), '#dfe7f0') for i in range(5)]; solcaja(X, Y, 60, 14)
    X, Y = x+120, y+190; ringstones(X, Y, 20, 34, 10, z, 16, PI); B(glow(4)).add(tr(cyl(20, 3, 18, .5), X, Y, z+6), '#e04a12'); [B(glow(3) if i % 3 else soil()).add(tr(rock(5), X+math.cos(i*2.4)*17*math.sqrt(i/18), Y+math.sin(i*2.4)*17*math.sqrt(i/18), z+10), ['#2a1712', '#ff7a1c', '#ffa23a'][i % 3]) for i in range(18)]; lamp(X, Y, z+46, '#ff9a48', 8, 10); DATA['fuego'].append([X, Y, 15]); luz(X, Y, 170, '255,150,70', .4); sol(X, Y, 34); B(metal()).add(tr(cbox(34, 13, 9, 3), X+58, Y+10, z+16, rot=.3), '#5b6678'); B(wood()).add(tr(cbox(16, 16, 16, 2), X+58, Y+10, z), '#6d4d32'); sol(X+58, Y+10, 17); barril(X-46, Y+26)
    pozo(x-130, y+215); [caja(x+a, y+b, RNG.uniform(24, 30), RNG.uniform(0, 1)) for a, b in [(-168, 262), (-200, 60), (200, 60), (60, 235)]]; [barril(x+a, y+b) for a, b in [(-196, 88), (208, 212), (34, 246)]]
    valla([(x-262, y+257), (x-330, y+250), (x-372, y+150), (x-340, y+60)], None); [monton(x+a, y+b, RNG.uniform(20, 38)) for a, b in [(-300, 190), (330, 90), (340, 180), (-230, 270), (270, 250), (-10, 290), (-350, -170), (370, -140)]]
def lago_():   # lago helado: placa azul con grietas, agujeros de pesca y un barco atrapado
    x, y = LAG; g = irreg(unary_union([Point(x, y).buffer(255), Point(x-190, y+110).buffer(190), Point(x+110, y+190).buffer(170)]).buffer(-50).buffer(50), -20, 26, 41, 60); lago_.g = g; hoyo(g); ic = hielo_lago(); slab(g.buffer(8), -14, -5, '#6fb3dc', ic, 1); c0 = np.array([x, y])
    for i in range(46):   # grietas blancas que nacen de unos pocos golpes
        o = [(x-150, y+60), (x+120, y+90), (x-20, y-150), (x-250, y+190)][i % 4]; a = RNG.uniform(0, TAU); q = [o]; d = 0
        for _ in range(RNG.randint(4, 9)): a += RNG.uniform(-.5, .5); l = RNG.uniform(18, 44); q.append((q[-1][0]+math.cos(a)*l, q[-1][1]+math.sin(a)*l))
        for _ in range(3): q = [p for u, v in zip(q, q[1:]) for p in (u, ((u[0]+v[0])/2+(v[1]-u[1])*RNG.uniform(-.2, .2), (u[1]+v[1])/2+(u[0]-v[0])*RNG.uniform(-.2, .2)))]+[q[-1]]
        L = LineString(q).intersection(g.buffer(-8)); L = L if L.geom_type == 'LineString' else (max(L.geoms, key=lambda e: e.length) if hasattr(L, 'geoms') and len(L.geoms) else None)
        w0 = RNG.uniform(1.1, 3)
        if L is not None and L.length > 10: [slab(k_, -5.4, -4.7+i*.012, '#d3ebfb', NV(), .1) for k_ in polys(unary_union([LineString(L.coords[k:k+2]).buffer(w0*.42*(1-k/len(L.coords))**.8+.2) for k in range(len(L.coords)-1)]))]
    for i in range(int(g.exterior.length/26)):
        p = g.exterior.interpolate(i*26+RNG.uniform(-6, 6)); monton(p.x, p.y, RNG.uniform(16, 32), -3, .4) if i % 4 else B(stone()).add(tr(rock(RNG.uniform(12, 24), .7), p.x, p.y, -4), pick(PI))
    for _ in range(30): p = Point(x+RNG.uniform(-330, 260), y+RNG.uniform(-230, 330)); monton(p.x, p.y, RNG.uniform(14, 44), -7, .16) if g.buffer(-20).contains(p) else None
    barco(x-60, y+30)
    for a, b in [(-250, 210), (150, 250), (190, -20)]:   # pesca en el hielo: agujero, cubo y caña
        X, Y = x+a, y+b; B(water('oscura', '#062a44', '#1f6f96', '#bfe9ff')).add(tr((np.array([(math.cos(i*TAU/20)*17, math.sin(i*TAU/20)*17, 0) for i in range(20)]), [list(range(20))]), X, Y, -4), '#333333'); B(NV(), True).add(tr(torus(20, 5, 28, 8), X, Y, -4), '#f2f8ff'); toc_(X+42, Y+8, 11); B(wood(), True).add(tube([(X+36, Y+4, 8), (X+4, Y-3, 26)], 1.3, 6, .6), '#c99b60'); B(cloth(), True).add(tube([(X+4, Y-3, 26), (X, Y, -3)], .4, 4), '#ffffff'); B(metal(), True).add(tr(lathe([(6, 0), (8, 14), (7, 14), (5.4, 3)], 14), X+30, Y+32, -4), '#8fa2b6'); [B(gloss(), True).add(tr((ball(1, 10)[0]*np.array([7, 2.6, 2.4]), ball(1, 10)[1]), X-28+i*3, Y+22+i*7, -2, rot=.4+i*.5), c) for i, c in enumerate(['#7fb0d0', '#c98a5a', '#9fc4d8'])]; sol(X, Y, 18)
def toc_(x, y, r): z = gz(x, y); B(wood(), True).add(tr(lathe([(r*1.1, -5), (r, 4), (r*.95, 14)], 14), x, y, z), '#6b492c'); B(wood()).add(tr(cyl(r*.9, 1, 16, .2), x, y, z+13.6), '#d8b27a'); sol(x, y, r)
def barco(x, y):   # velero de madera escorado, con las velas rotas y la quilla prendida en el hielo
    def en():
        q = lambda k, dy=0: Polygon([(-150*k, -8), (-138*k, -36*k), (-60, -50*k), (70, -46*k), (140*k, -18), (172*k, 0), (140*k, 18), (70, 46*k), (-60, 50*k), (-138*k, 36*k), (-150*k, 8)]).buffer(4)
        for k, z0, c in ((.9, -10, '#4f3622'), (.95, 6, '#5f432b'), (1, 22, '#6d4d32')): B(wood()).add(prism(q(k), z0, z0+17, 2), c)
        d = q(.94); [B(wood()).add(prism(m, 38, 42, .8), pick(['#a57a4e', '#946b42', '#b58a5c'])) for i in range(12) for m in polys(sbox(-160, -48+i*8.2, 172, -48+i*8.2+7.4).intersection(d)) if m.area > 40]
        r = q(1).difference(q(.93)); B(wood()).add(prism(r, 38, 52, 2), '#5f432b'); B(wood()).add(tr(cbox(64, 66, 26, 3), -104, 0, 41), '#7a5638'); B(wood()).add(tr(cbox(58, 60, 3, 1), -104, 0, 67), '#a57a4e'); B(wood()).add(tr(cbox(34, 30, 8, 2), 20, 0, 42), '#4a3422')
        gear(-96, 0, 13, 10, '#8a6646', 3, 71)
        for px, h in ((-40, 190), (74, 150)): B(wood(), True).add(tube([(px, 0, 40), (px+14, -h*.42, 40+h*.7)], 6, 12, 3.4), '#7a5638'); B(wood(), True).add(tube([(px-46, -h*.3, 40+h*.48), (px+62, -h*.3+8, 40+h*.5)], 3, 8), '#6d4d32')
        for px, h, w, sd in ((-40, 190, 50, 1), (74, 150, 40, 2)):   # jirones de vela con escarcha
            for i in range(6): a = -w+i*w/3+px+8; l = [46, 60, 20, 52, 34, 14][(i+sd) % 6]; B(cloth(), True).add((np.array([(a, -h*.3+1, 40+h*.485), (a+w/3-2, -h*.3+2, 40+h*.488), (a+w/3-5, -h*.3+l, 40+h*.40), (a+4, -h*.3+l*.8, 40+h*.41)]), [[3, 2, 1, 0]]), pick(['#dfe6ee', '#c9d4e0'], .04))
        [monton(a, b, s, 42, .3) for a, b, s in [(-20, 24, 26), (50, -22, 22), (-104, 14, 24), (110, 8, 20), (0, -30, 18)]]; [B(cloth(), True).add(tube([(74+14, -63, 145), (164, 0, 48)], .8, 4), '#c9b48a')]
        barrel(46, 26, 11, 24, 42); crate(100, -10, 20, .3, 42)
    grupo(en, x, y, -8, -.42, 1.12); ca, sa = math.cos(-.42), math.sin(-.42); [sol(x+a*ca*1.12, y+a*sa*1.12, r) for a, r in [(-138, 40), (-100, 54), (-60, 60), (-20, 61), (20, 61), (60, 58), (100, 48), (140, 34), (172, 18)]]; luz(x-104*ca, y-104*sa, 110, '120,200,255', .2)
    for i in range(38): a = RNG.uniform(0, TAU); d = RNG.uniform(.95, 1.25); px, py = math.cos(a)*180*d, math.sin(a)*66*d; s = RNG.uniform(9, 24); B(gloss()).add(tr(rock(s, .55), x+px*ca-py*sa, y+px*sa+py*ca, -6), pick(HI))   # placas de hielo levantadas
def aldea():
    x, y = ALD; T = [cabana(x+a, y+b, w, d, r) for a, b, w, d, r in [(-210, -150, 128, 92, .12), (40, -210, 116, 88, -.05), (260, -110, 124, 90, -.2), (-250, 110, 112, 90, .06), (230, 150, 130, 96, .1), (10, 210, 118, 88, -.08)]]; aldea.humos = T
    fogata(x+10, y+10, 22); [toc_(x+10+math.cos(a)*72, y+10+math.sin(a)*66, 12) for a in (.5, 1.6, 2.7, 3.8, 5)]; [poste(x+a, y+b, 56) for a, b in [(-110, -40), (130, -60), (120, 80), (-100, 110)]]; [guirnalda(x+a, y+b, x+c, y+d, 52, n=9) for a, b, c, d in [(-110, -40, 130, -60), (130, -60, 120, 80), (120, 80, -100, 110), (-100, 110, -110, -40)]]
    for a, b, r in [(-60, -90, .5), (300, 20, -1.2)]:   # trineos
        def tri_(): [B(wood(), True).add(tube([(-34, q*13, 3), (26, q*13, 3), (40, q*13, 9), (42, q*13, 18)], 2.2, 7), '#5f432b') for q in (-1, 1)]; [B(wood()).add(tr(cbox(9, 30, 3, 1), -28+i*12, 0, 9), '#a57a4e') for i in range(5)]; B(cloth(), True).add(tr((ball(1, 16)[0]*np.array([20, 12, 9]), ball(1, 16)[1]), -10, 0, 16), '#7a2430'); [B(cloth(), True).add(tube([(-22+i*12, -13, 13), (-22+i*12, 0, 26), (-22+i*12, 13, 13)], .8, 5), '#e8d2a6') for i in range(3)]
        grupo(tri_, x+a, y+b, gz(x+a, y+b), r); solcaja(x+a, y+b, 70, 30, r)
    X, Y = x-90, y+60; [B(NV(), True).add(tr(ball(r, 20), X, Y+q, gz(X, Y)+z_), '#f4f8ff') for r, z_, q in ((22, 14, 8), (16, 40, 0), (11, 61, -8))]; B(gloss(), True).add(tube([(X, Y-2, gz(X, Y)+63), (X+3, Y+13, gz(X, Y)+60)], 2.4, 8, .4), '#ff8a2a'); [B(soil(), True).add(tr(ball(1.8, 8), X+q*4, Y+.5, gz(X, Y)+68), '#15120f') for q in (-1, 1)]; B(cloth(), True).add(tr(torus(11, 3.4, 24, 10), X, Y-3, gz(X, Y)+51), '#c9303c'); B(cloth(), True).add(tr(lathe([(13, 0), (13, 2), (8, 3), (7.4, 12), (.5, 13)], 18), X, Y-10, gz(X, Y)+69), '#2b3344'); [B(wood(), True).add(tube([(X+q*13, Y, gz(X, Y)+42), (X+q*32, Y+9, gz(X, Y)+50)], 1.6, 6, .8), '#5f432b') for q in (-1, 1)]; sol(X, Y+4, 22)   # muñeco de nieve
    [caja(x+a, y+b, 28, .2) for a, b in [(160, -200), (-320, 20), (340, 210)]]; [barril(x+a, y+b) for a, b in [(130, -188), (-330, 60), (330, 60)]]
def rojo():   # el árbol rojo: tronco blanco y raíces entre un corro de piedras, sobre un estanque negro
    x, y = ROJ; n = 72; V, F = [], []
    for j in range(10):
        t = j/9; r = 62*(1-t)**2.1+34
        for i in range(n): a = i*TAU/n; q = r*(1+.1*math.sin(a*7+t)+.05*math.sin(a*15)+(.3*(1-t)**3*max(0, math.sin(a*4+1))**2)); V.append((x+math.cos(a)*q, y+math.sin(a)*q, t*120-4))
    for j in range(9): F += [[j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i] for i in range(n)]
    cor = mat('blanca', .8, noise=.18, nscale=3, bump=.5, bscale=20, ao=.75); B(cor, True).add((np.array(V), F), '#e6ddd0'); B(cor).add(tr(cyl(34, 4, 40, 1), x, y, 114), '#d8cbb8')
    for a in np.linspace(.2, TAU+.2, 10)[:-1]: L = RNG.uniform(120, 185); w = RNG.uniform(-.4, .4); B(cor, True).add(tube([(x+math.cos(a)*52, y+math.sin(a)*52, 26), (x+math.cos(a+w*.5)*92, y+math.sin(a+w*.5)*92, 12), (x+math.cos(a+w)*L, y+math.sin(a+w)*L, -4)], 14, 12, 3), pick(['#e6ddd0', '#d8cbb8'], .04)); sol(x+math.cos(a+w*.4)*78, y+math.sin(a+w*.4)*78, 12)
    for i in range(8): a = i*TAU/8+.2; q = [(x+math.cos(a+.05*j)*(20+j*22), y+math.sin(a+.05*j)*(20+j*22), 112+j*13) for j in range(5)]; B(cor, True).add(tube(q, 10, 10, 3), '#e6ddd0')
    sol(x, y, 52); g = irreg(Point(x-20, y+165).buffer(1).envelope.buffer(62), -8, 12, 3, 24); lago(g, water('negra', '#05202c', '#2b6f86', '#d8f3ff', scale=1.4), 'agua', orilla=PI, corte=20, prof=34, s=(7, 14))
    for i in range(12):
        a = i*TAU/12+.13; px, py = x+math.cos(a)*222, y+math.sin(a)*205
        if CAL['s'].distance(Point(px, py)) < 56: continue
        h = RNG.uniform(38, 66); B(stone()).add(tr(lathe([(17, -6), (18, h*.4), (13, h*.86), (6, h)], 6), px, py, gz(px, py), rot=a, tilt=('X', RNG.uniform(-.08, .08))), pick(PI)); monton(px, py, 12, gz(px, py)+h-2, .4); sol(px, py, 18)
    for _ in range(420): a, d = RNG.uniform(0, TAU), abs(RNG.gauss(0, 110))+30; px, py = x+math.cos(a)*d, y+math.sin(a)*d; q = np.array([(-5, 0, 0), (0, -2.6, .6), (5.6, 0, 0), (0, 2.6, .6)])*RNG.uniform(.7, 1.1); B(leaf(), True).add(tr((q, [[0, 1, 2, 3]]), px, py, gz(px, py)+1.4, rot=RNG.uniform(0, 6)), pick(['#c22a30', '#e04436', '#8f1c28']))   # hojas rojas en la nieve
    lamp(x, y+150, 60, '#ff7a6a', 4, 14); luz(x, y+40, 210, '255,120,110', .12)
def termas():   # manantial caliente: pozas turquesa en terrazas de sal, vapor, farolillos y una caseta de baños
    x, y = TER; base = unary_union([Point(x+a, y+b).buffer(r+20) for a, b, r in ((-90, -90, 74), (30, -20, 92), (-80, 90, 80), (130, 110, 62))]).buffer(30).buffer(-26); PZ = []
    for i, (a, b, r, z) in enumerate([(-90, -90, 74, 0), (30, -20, 92, 0), (-80, 90, 80, 0), (130, 110, 62, 0)]):
        g = irreg(Point(x+a, y+b).buffer(r), -9, 12, 50+i, 26); g = max(polys(g.difference(unary_union([q.buffer(15) for q in PZ]))), key=lambda q: q.area).buffer(-7).buffer(7) if PZ else g; PZ.append(g); hoyo(g); pool(g.buffer(4), -7, water('termal', '#0f8fa0', '#8ff0e0', '#ffffff', scale=3.0, wave=.2), 22); poza(g.buffer(-5), 'gaseosa')
        for k in range(int(g.exterior.length/30)): p = g.exterior.interpolate(k*30+RNG.uniform(-7, 7)); B(stone()).add(tr(rock(RNG.uniform(7, 15), .6), p.x, p.y, 1), pick(PI)) if k % 3 else None
        for q in g.buffer(-15).segmentize(34).exterior.coords: DATA['agua'].append([round(q[0]), round(q[1]), 18])
        DATA['agua'].append([x+a, y+b, r-26]); lamp(x+a, y+b, 40, '#7fffe6', 2.4, 20); luz(x+a, y+b, r*1.6, '130,255,235', .1)
    slab(unary_union([g.buffer(13) for g in PZ]).buffer(5).buffer(-5).difference(unary_union(PZ)), -5, 6, '#dfd2b4', mat('sal', .5, noise=.2, nscale=6, bump=.5, bscale=26, ao=.6), 2)   # un solo murete de sal para las cuatro pozas
    slab(irreg(base.difference(sbox(0, 0, 1, 1)), -5, 9, 4, 24).difference(unary_union(PZ)), -6, 2.5, '#c9b48a', mat('sal', .5, noise=.2, nscale=6, bump=.5, bscale=26, ao=.6), .2); T = cabana(x+210, y-130, 136, 94, .1); termas.humo = T; [poste(x+a, y+b, 50, '#ff8a5a', '255,150,100') for a, b in [(-10, -130), (130, 20), (30, 110), (-190, 0), (210, 60)]]
    B(wood()).add(tr(cbox(44, 16, 14, 2), x+140, y-34, gz(x+140, y-34), rot=.2), '#9a7046'); [B(cloth(), True).add(tr(tr(cyl(5, 22, 12, 1), 0, 0, 0, tilt=('Y', math.pi/2)), x+130+i*4, y-38+i*7, gz(x, y)+17, rot=.2), c) for i, c in enumerate(['#ffffff', '#ff9c8a'])]; solcaja(x+140, y-34, 44, 18, .2)
def cueva():   # cueva de hielo sin techo: paredes de agujas azules que encierran una cascada helada y un corazón de luz
    x, y = CUE; ip = 0
    for i in range(210):
        a = RNG.uniform(0, TAU); d = RNG.uniform(205, 300)
        if abs((a-3.95+math.pi) % TAU-math.pi) < .42: continue
        px, py = x+math.cos(a)*d, y+math.sin(a)*d*.9; h = RNG.uniform(40, 124)*(1.2-abs(d-250)/110); R = RNG.uniform(10, 22); le = RNG.uniform(.05, .35); q = a+math.pi+RNG.uniform(-.5, .5); n = 6; T_ = (math.cos(q)*h*le, math.sin(q)*h*le); V = [(math.cos(j*TAU/n)*R, math.sin(j*TAU/n)*R, -8) for j in range(n)]+[(T_[0]*.7+math.cos(j*TAU/n)*R*.8, T_[1]*.7+math.sin(j*TAU/n)*R*.8, h*.72) for j in range(n)]+[(*T_, h)]
        B(gloss()).add((np.array(V)+np.array([px, py, gz(px, py)]), [[j, (j+1) % n, n+(j+1) % n, n+j] for j in range(n)]+[[n+j, n+(j+1) % n, 2*n] for j in range(n)]), pick(['#7cc0ee', '#5aa4de', '#a6dcf8', '#3f86c8', '#c4ecfd'])); sol(px, py, R+4) if i % 2 else None
    for a in np.linspace(3.95+.5, 3.95+TAU-.5, 34): sol(x+math.cos(a)*252, y+math.sin(a)*227, 34)
    cobbles(circle(x, y, 196), 40, gz(x, y)-5, 6, ['#8fc2ea', '#79b2e2', '#a9d4f2'], gap=4, m=gloss()) if False else [ringstones(x, y, r0, r1, n, gz(x, y)-4, 6, ['#8fc2ea', '#79b2e2', '#a9d4f2'], off=o, m=gloss()) for r0, r1, n, o in ((40, 72, 12, 0), (72, 106, 18, .5), (106, 142, 24, 0))]
    for i in range(9): a = i*TAU/9; L = 74 if i % 3 == 0 else 48; k = .16 if i % 3 == 0 else .42; q = (x+math.cos(a)*14, y+math.sin(a)*14); T_ = (math.cos(a)*L*k, math.sin(a)*L*k, L); R = 8; V = [(math.cos(j*TAU/6)*R, math.sin(j*TAU/6)*R, 0) for j in range(6)]+[(T_[0]*.75+math.cos(j*TAU/6)*R*.9, T_[1]*.75+math.sin(j*TAU/6)*R*.9, L*.75) for j in range(6)]+[T_]; B(glow(1.6) if i % 3 == 0 else gloss()).add((np.array(V)+np.array([*q, gz(x, y)]), [[j, (j+1) % 6, 6+(j+1) % 6, 6+j] for j in range(6)]+[[6+j, 6+(j+1) % 6, 12] for j in range(6)]), ['#3aa6e8', '#8fd4f7', '#2f86d8'][i % 3])
    lamp(x, y+10, 100, '#58c8ff', 12, 14); luz(x, y, 260, '110,205,255', .18); sol(x, y, 38)
    for i in range(26): px = x-86+i*7; h = 90+20*math.sin(i*.9); B(gloss(), True).add(tube([(px, y-206, h), (px+RNG.uniform(-3, 3), y-176, h*.62), (px+RNG.uniform(-5, 5), y-158, 0)], RNG.uniform(6, 10), 8, 4), pick(['#d8f1ff', '#b4e0fb', '#eefaff'], .03))   # cascada helada
def mas_alla():   # al otro lado del muro: agujas de hielo, guerreros congelados y menhires
    for i in range(26):
        px, py = RNG.uniform(40, 3160), RNG.uniform(30, 250)
        if abs(px-1600) < 130: continue
        k = i % 4; z = gz(px, py)
        if k < 2:
            for _ in range(5): a = RNG.uniform(0, TAU); L = RNG.uniform(34, 84); R = L*.17; q = (px+math.cos(a)*14, py+math.sin(a)*12); T_ = (math.cos(a)*L*.4, math.sin(a)*L*.4, L); V = [(math.cos(j*TAU/6)*R, math.sin(j*TAU/6)*R, -5) for j in range(6)]+[(T_[0]*.75+math.cos(j*TAU/6)*R*.8, T_[1]*.75+math.sin(j*TAU/6)*R*.8, L*.75) for j in range(6)]+[T_]; B(gloss()).add((np.array(V)+np.array([*q, z]), [[j, (j+1) % 6, 6+(j+1) % 6, 6+j] for j in range(6)]+[[6+j, 6+(j+1) % 6, 12] for j in range(6)]), pick(HI))
            sol(px, py, 24)
        elif k == 2: B(stone()).add(tr(lathe([(22, -6), (23, 30), (16, 62), (7, 74)], 6), px, py, z), pick(PI)); monton(px, py, 16, z+70, .4); sol(px, py, 24)
        else: copa(px, py, RNG.uniform(48, 66), 'n', i % 2)
def arroyo():   # arroyo helado que nace del estanque rojo y baja al sur: placa con grietas, ribera de nieve y piedras, y un puente de troncos
    L = suave(ARR); g = irreg(unary_union([Point(L.interpolate(q, normalized=True)).buffer(27+13*math.sin(q*17)+20*q) for q in np.linspace(0, 1, 90)]).buffer(4), -9, 10, 61, 30).intersection(sbox(-60, 0, 3260, 3260)); arroyo.g = g; hoyo(g); slab(g.buffer(8), -14, -5, '#6fb3dc', hielo_lago(), 1)
    for i in range(44):
        p = L.interpolate(RNG.random(), normalized=True); a = RNG.uniform(0, TAU); q = [(p.x, p.y)]
        for _ in range(RNG.randint(4, 8)): a += RNG.uniform(-.6, .6); l = RNG.uniform(9, 24); q.append((q[-1][0]+math.cos(a)*l, q[-1][1]+math.sin(a)*l))
        h = unary_union([LineString(q[k:k+2]).buffer(1.0*(1-k/len(q))+.2) for k in range(len(q)-1)]).intersection(g.buffer(-5)); [slab(k_, -13.4, -12.7+i*.012, '#d3ebfb', NV(), .1) for k_ in polys(h) if k_.area > 6]
    for i in range(int(g.exterior.length/21)):
        p = g.exterior.interpolate(i*21+RNG.uniform(-6, 6))
        if p.y < 3190: monton(p.x, p.y, RNG.uniform(11, 25), -3, .4) if i % 4 else B(stone()).add(tr(rock(RNG.uniform(9, 19), .7), p.x, p.y, -3), pick(PI))
    for _ in range(26): p = L.interpolate(RNG.random(), normalized=True); monton(p.x+RNG.uniform(-26, 26), p.y+RNG.uniform(-14, 14), RNG.uniform(8, 20), -7, .16)
    X, Y = 1604, 2720   # puente
    def en():
        for q in (-1, 1): B(wood(), True).add(tube([(-104, q*26, 6), (0, q*26, 19), (104, q*26, 6)], 7, 10), '#5f432b'); B(wood(), True).add(tube([(-96, q*33, 32), (0, q*33, 45), (96, q*33, 32)], 3.4, 8), '#8c6848'); [B(wood(), True).add(tube([(a, q*33, 4), (a, q*33, 46-abs(a)*.1)], 4.4, 8), '#6d4d32') for a in (-94, -32, 32, 94)]
        for i in range(17): a = -98+i*12.2; B(wood(), True).add(tube([(a, -34, 25-abs(a)*.125), (a+RNG.uniform(-1, 1), 34, 25-abs(a)*.125)], 5.7, 9), pick(['#9a7046', '#86603a', '#7d5a3c'], .05))
        for a, b, s in [(-60, -14, 15), (18, 12, 19), (70, -16, 12)]: monton(a, b, s, 24-abs(a)*.12, .22)
    grupo(en, X, Y, gz(X-110, Y)-2, .06); [solcaja(X, Y+q*33, 200, 9, .06) for q in (-1, 1)]
def lenadores():   # campamento de leñadores: tienda de pieles, troncos apilados, sierra de banco, tocones con el hacha clavada, trineo y lumbre
    x, y = LEN; tienda(x-96, y-70, 126, 112, .5, '#a8794a', '#f3ead6', 58, tipo='cono'); monton(x-120, y-78, 26, gz(x, y)+44, .3); tienda(x+110, y-86, 112, 90, 2.5, '#8a3a34', '#f3ead6', 54, tipo='lisa'); fogata(x+4, y+4, 20)
    for a in (.3, 1.57, 2.84): X, Y = x+4+math.cos(a)*62, y+4+math.sin(a)*52; B(wood(), True).add(tr(tr(tr(cyl(10, 58, 12, 1), 0, 0, 0, tilt=('Y', math.pi/2)), -29, 0, 0), X, Y, gz(X, Y)+8, rot=a+math.pi/2), '#7a5638'); solcaja(X, Y, 58, 20, a+math.pi/2, 0)
    def pila():   # troncos en pirámide entre estacas, de largos desiguales, con los cortes claros a la vista, soga y nieve en lo alto
        for f, n in enumerate((6, 5, 4, 3, 2)):
            for i in range(n):
                q0, l, r_ = RNG.uniform(-11, 11), RNG.uniform(108, 136)-f*3, RNG.uniform(9.4, 11.4); X_ = (i-(n-1)/2)*21.4; Z_ = 10+f*17.6; dz = RNG.uniform(-.045, .045)
                B(corteza(), True).add(tr(tr(cyl(r_, l, 14, .8), 0, 0, 0, tilt=('X', math.pi/2+dz)), X_, l/2+q0, Z_), pick([['#5a3d28', '#6b4a30'], ['#6b4a30', '#7a5638'], ['#7a5638', '#8a6442'], ['#8a6442', '#9a7450'], ['#9a7450', '#a8825c']][f], .07))
                for q in (-1, 1): B(wood()).add(tr(tr(cyl(r_*.93, 2.4, 16, .3), 0, 0, 0, tilt=('X', math.pi/2)), X_, q0+q*l/2+1.2, Z_-q*l/2*dz), pick(['#e8c690', '#d8b27a'], .04)); B(wood()).add(tr(tr(cyl(r_*.5, 3, 12, .3), 0, 0, 0, tilt=('X', math.pi/2)), X_, q0+q*l/2+1.5, Z_-q*l/2*dz), '#c0905a')
                if f > 1 and RNG.random() < .5: B(corteza(), True).add(tr(tr(cyl(3.6, 13, 8, .8), tilt=('X', .5)), X_, q0+RNG.uniform(-30, 30), Z_+r_-3), '#6b4a30')
        for q in (-1, 1):
            for h in (-36, 36): B(wood(), True).add(tr(lathe([(5, -4), (5, 62), (4, 70), (.3, 74)], 9), q*69, h, 0), '#a5794c')
            pass
        def alto(X, Y):   # perfil de la pila: el tronco más alto en cada punto
            H = np.full(np.shape(X), -20.)
            for f, n in enumerate((6, 5, 4, 3, 2)):
                for i in range(n): d = np.abs(X-(i-(n-1)/2)*21.4)/10.4; H = np.maximum(H, np.where((d < 1) & (np.abs(Y) < 58-f*2), 10+f*17.6+10.4*np.sqrt(np.clip(1-d*d, 0, 1)), -20))
            return H
        posa = lambda X, Y: .95*fnoise(X, Y*.55, .03, 81, 4)+.34*fnoise(X, Y, .13, 82, 2)+.0062*(alto(X, Y)-62)-.1-.16*np.clip(np.abs(Y)/52, 0, 1)**4   # nieve fina e irregular que se amolda a los troncos, más cuanto más arriba; antes parecían tablas
        terrain(-66, -60, 66, 60, .6, lambda X, Y: alto(X, Y)-1+4.2*sm(posa(X, Y)*4.5), lambda X, Y, Z: ramp(np.clip(posa(X, Y)*2.4, 0, 1), [(0, '#dbe6f2'), (1, '#f6fafe')]), NV(), mask=lambda X, Y: (posa(X, Y) > 0) & (alto(X, Y) > 26))
    for a, b, ro, n_ in [(-160, 78, .25, 472), (150, 96, 1.35, 480)]: e0, e1 = RNG.getstate(), NR.bit_generator.state; grupo(pila, x+a, y+b, gz(x+a, y+b)-2, ro); RNG.setstate(e0); NR.bit_generator.state = e1; [RNG.getrandbits(32) for _ in range(n_)]; solcaja(x+a, y+b, 134, 124, ro)   # (gasta el mismo azar que antes)
    for a, b, r in [(-40, 118, 19), (34, 140, 15), (86, 28, 17), (-190, -20, 14)]: toc_(x+a, y+b, r)
    X, Y = x-40, y+118; z = gz(X, Y)+14; B(wood(), True).add(tube([(X+2, Y, z+3), (X+34, Y-12, z+24)], 2.4, 8), '#c99b60'); B(metal()).add(tr(prism(Polygon([(-8, -5), (8, -8), (8, 8), (-8, 4)]), -2, 2, .6), X+2, Y, z+4, rot=-.36), '#b9c3cf')
    for i in range(70): a, d = RNG.uniform(0, TAU), RNG.uniform(16, 52); X, Y = x-40+math.cos(a)*d, y+118+math.sin(a)*d*.8; B(wood()).add(tr(cbox(RNG.uniform(3, 7), 2.4, 1.4, .3), X, Y, gz(X, Y)+.6, rot=a*3), pick(['#e0bd86', '#c99b60'], .06))
    def trineo():
        for q in (-1, 1): B(metal(), True).add(tube([(-46, q*17, 4), (30, q*17, 4), (46, q*15, 12), (50, q*13, 24)], 2.6, 8), '#8fa2b6'); [B(wood(), True).add(tube([(a, q*17, 4), (a, q*15, 17)], 2.2, 7), '#6d4d32') for a in (-34, 0, 26)]
        [B(wood()).add(tr(cbox(84, 6.4, 3, .8), -6, -14+i*7, 17), pick(['#b98448', '#a9753f'])) for i in range(5)]; B(cloth(), True).add(tr((ball(1, 16)[0]*np.array([17, 13, 11]), ball(1, 16)[1]), -22, 0, 27), '#c9a878'); B(cloth()).add(tr(cbox(26, 24, 12, 4), 12, 0, 20), '#a8323a'); B(gold(), True).add(tr(torus(12.4, 1.2, 20, 6), -22, 0, 30), '#8a5a2b')
    grupo(trineo, x+30, y-150, gz(x+30, y-150), .5); solcaja(x+30, y-150, 92, 36, .5); barril(x-176, y-118); sol(x-176, y-118, 16); poste(x+66, y-40, 58, '#ffb05a', '255,170,90'); poste(x-64, y+60, 58, '#ffb05a', '255,170,90')
def menhires():   # corro de piedras antiguas con runas que aún brillan y un altar nevado
    x, y = MEN; ringstones(x, y, 60, 84, 15, gz(x, y)-2, 7, PI)
    for i in range(9):
        a = i*TAU/9+.2; X, Y = x+math.cos(a)*142, y+math.sin(a)*128; z = gz(X, Y); h = [104, 88, 112, 46, 96, 108, 82, 100, 92][i]; w = RNG.uniform(27, 34)
        def pie(): q = irreg(rrect(-17, -w, 17, w, 5), -3, 3, 300+i, 14); B(stone()).add(prism(q, -8, h*.62, 4), pick(PI)); B(stone()).add(tr(prism(shapely.affinity.scale(q, .84, .84), h*.6, h, 6), -2, 1, 0), pick(PI)); monton(-1, 0, 15, h-4, .5, 1.3, 1.57); [B(glow(2.6)).add(tr(prism([star(0, 0, 7, 2.4, 4), LineString([(-6, 0), (6, 0)]).buffer(1.3), circle(0, 0, 4.6, 18).difference(circle(0, 0, 2.6, 18))][(i+k) % 3], 0, 2, .3), 24+k*3, -12+k*12, 1.5), '#7fe0ff') for k in range(3)]
        grupo(pie, X, Y, z, a+math.pi); sol(X, Y, 25); luz(x+math.cos(a)*118, y+math.sin(a)*106, 46, '120,215,255', .14); monton(X+math.cos(a)*20, Y+math.sin(a)*20, 24, None, .4)
    z = gz(x, y); B(stone()).add(tr(prism(irreg(circle(0, 0, 34, 24), -5, 4, 9, 14), -4, 20, 4), x, y, z), '#7a8290'); B(stone()).add(tr(prism(irreg(circle(0, 0, 41, 24), -6, 4, 10, 16), 18, 28, 4), x, y, z), '#9da5b2'); monton(x-9, y-8, 19, z+27, .24); [slab(LineString([(x+math.cos(a)*20, y+math.sin(a)*20), (x+math.cos(a)*31, y+math.sin(a)*31)]).buffer(1.3), z+27.4, z+29, '#8fe6ff', glow(2.4), .2) for a in np.linspace(0, TAU, 9)[:-1]]; sol(x, y, 40); luz(x, y, 150, '120,215,255', .16)
def pista():   # pista de patinar: hielo pulido con rayas de cuchillas, valla de tablones, abeto de luces en medio, banderines y puesto de chocolate
    seed(901); x, y = PIS; g = shapely.affinity.scale(Point(x, y).buffer(1, 48), 192, 136); hoyo(g); slab(g.buffer(6), -14, -5, '#8fcdf0', hielo_lago('pista', '#2f7fae', '#a6dcf4', '#f4fbff'), 1)
    for i in range(34):   # marcas de cuchilla
        a = RNG.uniform(0, TAU); q = RNG.uniform(.46, .86); d = RNG.uniform(.5, 1.7); L = LineString([(x+math.cos(a+d*t)*192*q*(1+.05*math.sin(t*7+i)), y+math.sin(a+d*t)*136*q*(1+.05*math.sin(t*7+i))) for t in np.linspace(0, 1, 22)]); [slab(L.parallel_offset(o_, 'left').buffer(.55) if o_ else L.buffer(.55), -5.3, -4.6+i*.01, '#eef9ff', NV(), .1) for o_ in (0, 5)]
    for i in range(44):   # valla
        a = i*TAU/44
        if abs(angd(a, 1.571)) < .16 or abs(angd(a, -2.5)) < .13: continue
        X, Y = x+math.cos(a)*204, y+math.sin(a)*148; ro = math.atan2(math.cos(a)*148, -math.sin(a)*204); B(wood()).add(tr(cbox(27, 6, 20, 1.6), X, Y, gz(X, Y)-1, rot=ro), pick([['#c4513a', '#f3ead6'][i % 2]], .05)); monton(X, Y, 14, gz(X, Y)+18, .2, 1, ro); sol(X, Y, 13)
    B(NV(), True).add(tr(lathe([(44, -4), (40, 5), (30, 9), (.4, 10)], 36), x, y, -4), '#eef5ff'); z = 6; B(wood(), True).add(tr(cyl(7, 20, 12, 1), x, y, z), '#5f432b')
    for k in range(6):   # abeto por pisos con su nieve
        R_ = 40-k*6; Z = z+14+k*15
        for i in range(15): a = i*TAU/15+k*.6; B(leaf(), True).add(tr(lathe([(R_*.2, 0), (R_*.13, R_*.55), (.3, R_)], 7), x, y, Z+8, rot=a, tilt=('Y', 1.86)), pick(['#1f5a3a', '#2a6d48', '#174a30'], .06)); B(NV(), True).add(tr((ball(1, 8)[0]*np.array([R_*.17, R_*.12, 2.4]), ball(1, 8)[1]), x+math.cos(a)*R_*.72, y+math.sin(a)*R_*.72, Z+4), '#f2f7ff') if i % 2 else None
        for i in range(7): a = i*TAU/7+k*1.1; B(glow(4), True).add(tr(ball(2.6, 9), x+math.cos(a)*R_*.93, y+math.sin(a)*R_*.93, Z+3), ['#ff5a4a', '#ffd23f', '#5dd0ff', '#ff8ad0', '#7dff9a'][(i+k) % 5])
    B(glow(3)).add(tr(prism(star(0, 0, 13, 6, 5), 0, 4, 1), x, y, z+112), '#ffd84a'); sol(x, y, 40); luz(x, y, 190, '255,200,120', .26); lamp(x, y+50, 70, '#ffc070', 6, 14)
    P_ = [(x-196, y-112), (x+196, y-112), (x+204, y+116), (x-204, y+116)]; [poste(*p, 60) for p in P_]; [guirnalda(*P_[i], x, y, 66, ('#ff6a5a', '#ffd23f', '#5dd0ff'), 11, 10) for i in range(4)]
    puesto(x+34, y-196, 104, 54, 0, ('#7a4a2a', '#f3ead6'), ('#6b3a20', '#f3ead6', '#c4513a', '#8a5a34')); monton(x+34, y-204, 34, gz(x, y-200)+52, .16, 1.5, 0); [B(wood()).add(tr(cbox(66, 16, 9, 2), x+a, y+196, gz(x+a, y+196)+8), '#a9753f') for a in (-92, 92)]; [solcaja(x+a, y+196, 66, 18) for a in (-92, 92)]; [B(gloss(), True).add(tr((ball(1, 12)[0]*np.array([8, 4, 5]), ball(1, 12)[1]), x-92+q*11, y+196, gz(x, y+196)+21), '#c4513a' if q < 0 else '#2f7ab0') for q in (-1, 1)]
def angd(a, b): return (a-b+math.pi) % TAU-math.pi
def bandera(x, y, c, h=54): z = gz(x, y); B(wood(), True).add(tube([(x, y, z), (x, y, z+h)], 2.2, 7), '#6d4d32'); V = [(x+u*30, y+4*math.sin(u*5)+v*4, z+h-2-v*17*(1-u*.35)) for u in np.linspace(0, 1, 9) for v in (0, 1)]; B(cloth(), True).add((np.array(V)+np.array([(0, 0 if i % 2 == 0 else 15*(1-(i//2)/8*.35), 0) for i in range(18)]), [[i*2, i*2+1, i*2+3, i*2+2] for i in range(8)]), c); sol(x, y, 7)
def munecon(x, y, s, k, ro=0):   # muñeco de nieve: tres bolas, bufanda, nariz de zanahoria y su gorro
    def en():
        [B(NV(), True).add(tr(ball(r_, 20), 0, q, z_), '#f4f8ff') for r_, z_, q in ((22, 14, 6), (16, 40, 0), (11.4, 61, -6))]; B(gloss(), True).add(tube([(0, 2, 63), (2, 17, 60)], 2.4, 8, .4), '#ff8a2a'); [B(soil(), True).add(tr(ball(1.8, 8), q*4, 3, 68), '#15120f') for q in (-1, 1)]; B(cloth(), True).add(tr(torus(11, 3.4, 24, 10), 0, -2, 51), ['#c9303c', '#2f7ab0', '#e0a030', '#3f8f5a'][k]); [B(wood(), True).add(tube([(q*13, 0, 42), (q*33, 8, 52)], 1.6, 6, .8), '#5f432b') for q in (-1, 1)]
        if k == 0: B(metal(), True).add(tr(lathe([(11, 0), (13, 3), (12, 9), (7, 14), (.4, 16)], 20), 0, -8, 68), '#8fa2b6')
        elif k == 1: B(cloth(), True).add(tr(lathe([(11.6, 0), (11, 6), (6, 14), (1, 19)], 18), 0, -8, 67), '#c4513a'); B(NV(), True).add(tr(ball(4.4, 10), 0, -8, 87), '#ffffff')
        elif k == 2: B(metal(), True).add(tr(lathe([(10, 0), (12, 15), (13, 15), (13.4, 13)], 18), 0, -8, 67), '#c98a2f')
        else: B(cloth(), True).add(tr(lathe([(14, 0), (14, 2), (8, 3), (7.4, 12), (.5, 13)], 18), 0, -8, 68), '#2b3344')
    grupo(en, x, y, gz(x, y), ro, s); sol(x, y+4, 20*s)
def fuerte():   # guerra de bolas: dos fuertes de nieve con almenas, muñecos de soldados, pilas de munición y banderas
    seed(902); x, y = FUE; z = gz(x, y)
    def muralla(cx, cy, R, a0, a1, c, si):
        n = 15
        for i in range(n):
            a = a0+(a1-a0)*i/(n-1); X, Y = cx+math.cos(a)*R, cy+math.sin(a)*R*.9; Z = gz(X, Y); [B(NV()).add(tr(cbox(27, 19, 13, 4.4), X+RNG.uniform(-1, 1), Y+RNG.uniform(-1, 1), Z-1+k*12, rot=a+1.571+RNG.uniform(-.04, .04)), pick(['#e6effb', '#dbe7f6', '#f1f6fe'], .02)) for k in range(3 if i % 2 else 2)]; sol(X, Y, 17)
        for a in (a0, a1): X, Y = cx+math.cos(a)*R, cy+math.sin(a)*R*.9; B(NV(), True).add(tr(lathe([(24, -2), (21, 34), (24, 38), (24, 46), (18, 46), (18, 40), (.4, 40)], 26), X, Y, gz(X, Y)), '#e6effb'); [B(NV()).add(tr(cbox(9, 8, 9, 2.4), X+math.cos(q)*20.6, Y+math.sin(q)*20.6, gz(X, Y)+45, rot=q), '#f4f8ff') for q in np.arange(0, 6.2, 1.05)]; sol(X, Y, 25); bandera(X, Y, c, 88)
        for a, b in ((si*26, -34), (si*30, 38)): [B(NV(), True).add(tr(ball(7.4, 12), cx+a+q*13, cy+b+j*13, gz(cx, cy)+5+k*10.5), '#f8fbff') for k, L_ in enumerate((((-.9, -.5), (0, -.5), (.9, -.5), (-.45, .4), (.45, .4), (0, 1.2)), ((-.4, -.2), (.4, -.2), (0, .5)), ((0, 0),))) for q, j in L_]; sol(cx+a, cy+b, 20)
    muralla(x-150, y, 92, -1.15, 1.15, '#c9303c', -1); muralla(x+150, y, 92, math.pi-1.15, math.pi+1.15, '#2f7ab0', 1)
    munecon(x-170, y+4, .95, 0, -.6); munecon(x-126, y-52, .8, 1, -.9); munecon(x+168, y-2, .95, 3, .7); munecon(x+124, y+56, .8, 2, .5)
    for i in range(30): px, py = x+RNG.gauss(0, 34), y+RNG.uniform(-110, 110); B(NV(), True).add(tr(ball(RNG.uniform(3.4, 6), 9), px, py, gz(px, py)+2), '#eef4fd')
    [B(NV(), True).add(tr(torus(RNG.uniform(9, 15), 3, 18, 7), px, py, gz(px, py)), '#b7cae4') for px, py in [(x+RNG.uniform(-60, 60), y+RNG.uniform(-100, 100)) for _ in range(12)]]
    def cata():   # catapulta de cucharón
        [B(wood()).add(tr(cbox(74, 6, 8, 1.6), 0, q*17, 6), '#8c6848') for q in (-1, 1)]; [B(wood(), True).add(tr(tr(torus(9, 3, 16, 7), 0, 0, 0, tilt=('X', 1.571)), a, q*23, 9), '#5f432b') for a in (-26, 26) for q in (-1, 1)]; [B(wood(), True).add(tube([(a, q*17, 10), (8, q*15, 40)], 3, 7), '#7d5a3c') for a in (-14, 26) for q in (-1, 1)]; B(wood(), True).add(tube([(8, -20, 38), (8, 20, 38)], 3.4, 8), '#5f432b'); B(wood(), True).add(tube([(30, 0, 24), (8, 0, 40), (-40, 0, 58)], 3.4, 8, 2.6), '#a57a4e'); B(wood(), True).add(tr(lathe([(4, 0), (12, 5), (14, 10), (12, 10), (3, 3)], 18), -46, 0, 56), '#8c6848'); B(NV(), True).add(tr(ball(10, 14), -46, 0, 67), '#f8fbff')
    grupo(cata, x-206, y+118, gz(x-206, y+118), -.5+math.pi); solcaja(x-206, y+118, 84, 44, -.5)
def iglus():   # poblado de iglús: bloques en espiral, túnel de entrada, secadero de pescado, kayak, trineo de perros y lumbre
    seed(903); x, y = IGL
    for a, b, R, ro in ((-92, -70, 66, .9), (78, -96, 54, 1.9), (112, 74, 58, 2.9)):
        X, Y = x+a, y+b; Z = gz(X, Y)-2; n = 0; h = 0; B(NV(), True).add(tr(lathe([(R-4, 0), ((R-4)*.93, R*.34), ((R-4)*.74, R*.62), ((R-4)*.42, R*.82), (.4, R*.9)], 40), X, Y, Z), '#c9d9ee')
        for k in range(7):
            t0, t1 = k/7*1.45, (k+1)/7*1.45; r0, z0 = R*math.cos(t0), R*.95*math.sin(t0); r1, z1 = R*math.cos(t1), R*.95*math.sin(t1); m = max(5, int(TAU*r0/25))
            for i in range(m): q = (i+k*.45)*TAU/m; w = TAU*r0/m-2; B(NV()).add(tr(tr(cbox(8, w, math.hypot(r1-r0, z1-z0)-1.6, 2.4), 0, 0, 0, tilt=('Y', -(t0+t1)/2)), X+math.cos(q)*r0*.985, Y+math.sin(q)*r0*.985, Z+z0, rot=q), pick(['#e4eefb', '#d6e4f5', '#f0f6ff'], .025))
        B(NV(), True).add(tr(lathe([(R*.2, 0), (R*.16, 5), (.4, 7)], 16), X, Y, Z+R*.93), '#f4f8ff')
        def tun(): V = [(u*44, math.cos(b_)*21, math.sin(b_)*25) for u in (0, .5, 1) for b_ in np.linspace(0, math.pi, 13)]; B(NV(), True).add((np.array(V), [[i*13+j, (i+1)*13+j, (i+1)*13+j+1, i*13+j+1] for i in range(2) for j in range(12)]), '#e4eefb'); [B(NV(), True).add(tube([(u, math.cos(b_)*21.5, math.sin(b_)*25.5) for b_ in np.linspace(0, math.pi, 14)], 2.6, 7), '#f0f6ff') for u in (14, 29, 44)]; B(soil()).add(tr(prism(Polygon([(math.cos(b_)*18, math.sin(b_)*21) for b_ in np.linspace(0, math.pi, 14)]), 0, 1, .1), 43, 0, 0, rot=0, tilt=('X', 1.571)), '#3a2a22'); B(glow(1.6)).add(tr(cbox(16, 30, .8, .2), 52, 0, 1), '#ffbe6a')
        grupo(tun, X+math.cos(ro)*(R-8), Y+math.sin(ro)*(R-8), Z, ro); sol(X, Y, R); sol(X+math.cos(ro)*(R+16), Y+math.sin(ro)*(R+16), 22); luz(X+math.cos(ro)*(R+46), Y+math.sin(ro)*(R+46), 60, '255,190,110', .24)
    fogata(x-2, y+34, 18); [toc_(x-2+math.cos(a)*56, y+34+math.sin(a)*48, 12) for a in (.9, 2.3, 3.6)]
    X, Y = x-120, y+92; Z = gz(X, Y); [B(wood(), True).add(tube([(X+a, Y+q*12, Z), (X+a, Y, Z+44)], 2.4, 7), '#7d5a3c') for a in (-46, 46) for q in (-1, 1)]; B(wood(), True).add(tube([(X-54, Y, Z+43), (X+54, Y, Z+43)], 2.6, 7), '#8c6848'); [(B(gloss(), True).add(tr((ball(1, 12)[0]*np.array([4.4, 8.6, 5]), ball(1, 12)[1]), X-36+i*14.4, Y+9, Z+34), c), B(gloss()).add(tr(prism(Polygon([(-5, 8), (0, 0), (5, 8)]), -1, 1, .2), X-36+i*14.4, Y+16, Z+30), c)) for i, c in enumerate(('#e8855a', '#8fb4c8', '#e8855a', '#8fb4c8', '#c9704a', '#8fb4c8'))]; solcaja(X, Y, 108, 26)
    def kay(): P = Polygon([(-70, 0), (-40, -11), (0, -14), (40, -11), (70, 0), (40, 11), (0, 14), (-40, 11)]).buffer(3).buffer(-1); B(gloss()).add(prism(P, 0, 13, 5), '#c4513a'); B(gloss()).add(prism(P.buffer(-6), 11, 15, 2), '#e8d2a6'); B(soil()).add(tr(prism(shapely.affinity.scale(Point(0, 0).buffer(1), 15, 8), 14, 15.6, .2), 0, 0, 0), '#241a16'); B(wood(), True).add(tube([(-44, -24, 4), (44, 20, 16)], 1.6, 6), '#a57a4e'); [B(wood()).add(tr(cbox(22, 9, 2, .8), q*48, q*24-2, 9+q*6, rot=.46), '#f3ead6') for q in (-1, 1)]
    grupo(kay, x+34, y+148, gz(x+34, y+148), .18); solcaja(x+34, y+148, 142, 28, .18)
def espadon():   # la espada de un gigante clavada en la nieve: hoja partida con runas, guarda dorada, yelmo semienterrado y escudo
    seed(904); x, y = ESP; z = gz(x, y); ac = mat('acero_v', .34, metal=.8, noise=.2, nscale=4, bump=.12, bscale=14, ao=.7)
    def hoja():   # tumbada, vencida sobre un peñasco: punta hundida a la izquierda
        P = Polygon([(-150, -17), (70, -27), (70, 27), (-150, 17), (-186, 0)]); B(ac).add(prism(P, 14, 24, 5), '#a9b6c6'); B(ac).add(prism(Polygon([(-140, -4.4), (66, -7), (66, 7), (-140, 4.4)]), 23, 26, 1), '#7d8b9d'); gl = glow(2.6)
        for k in range(7): q = [star(0, 0, 7, 2.4, 4), LineString([(-6, 0), (6, 0)]).buffer(1.2), circle(0, 0, 5, 18).difference(circle(0, 0, 3.2, 18)), LineString([(-5, -5), (0, 4), (5, -5)]).buffer(1.1)][k % 4]; slab(shapely.affinity.translate(q, -118+k*28, 0), 26, 27.4, '#7fe0ff', gl, .2)
        slab(Polygon([(-52, -23), (-46, -8), (-54, 0), (-47, 9), (-53, 22), (-49.6, 22), (-43, 9), (-50, 0), (-42, -8), (-48, -23)]), 24, 26.6, '#33404f', soil(), .1)
        B(gold()).add(prism(Polygon([(68, -78), (84, -84), (94, -30), (100, 0), (94, 30), (84, 84), (68, 78), (76, 30), (72, 0), (76, -30)]), 8, 34, 5), '#c9963a'); B(gloss(), True).add(tr(ball(11, 16), 86, 0, 32), '#2f9ad0'); [B(gold(), True).add(tr(ball(9, 14), 77, q*80, 22), '#e8b84a') for q in (-1, 1)]
        B(cloth(), True).add(tube([(96, 0, 22), (164, 0, 22)], 12, 16), '#6b2f34'); [B(gold(), True).add(tr(tr(torus(12.4, 1.8, 18, 6), 0, 0, 0, tilt=('Y', 1.571)), 104+k*13, 0, 22), '#c9963a') for k in range(5)]; B(gold(), True).add(tr(ball(19, 20), 178, 0, 22), '#c9963a'); B(gloss(), True).add(tr(ball(8, 12), 178, 0, 38), '#c4302f')
        for a, b, r_ in ((-150, 4, 30), (-30, -18, 19), (40, 16, 17), (84, -60, 15), (130, 4, 13)): monton(a, b, r_, 20 if a > -100 else 6, .34)
    ro = .42; grupo(hoja, x-10, y-34, z-2, ro); solcaja(x-10+math.cos(ro)*(-55), y-34+math.sin(ro)*(-55), 250, 46, ro); solcaja(x-10+math.cos(ro)*84, y-34+math.sin(ro)*84, 30, 172, ro); solcaja(x-10+math.cos(ro)*140, y-34+math.sin(ro)*140, 100, 30, ro)
    def yel(): B(ac, True).add(lathe([(54, -10), (52, 8), (46, 26), (34, 42), (16, 52), (.4, 55)], 40), '#8d9aab'); [B(gold(), True).add(tube([(math.cos(a)*54*math.cos(t), math.sin(a)*54*math.cos(t), 2+53*math.sin(t)) for t in np.linspace(.05, 1.5, 12)], 3.4, 8), '#c9963a') for a in (0, math.pi/2, math.pi, -math.pi/2)]; B(gold(), True).add(tr(torus(53, 4, 44, 8), 0, 0, 6), '#c9963a'); [B(stone(), True).add(tube(cur([(q*48, 0, 18), (q*78, -10, 30), (q*92, -36, 44), (q*84, -62, 50)]), 13, 12, 1.4), '#e6dcc8') for q in (-1, 1)]; [slab(shapely.affinity.rotate(shapely.affinity.scale(Point(q*19, 36).buffer(1), 13, 5), q*14), 27, 32.4, '#10151d', soil(), .3) for q in (-1, 1)]; monton(-12, -14, 24, 42, .3)
    grupo(yel, x-104, y+92, gz(x-104, y+92)-6, -.35); sol(x-104, y+92, 56)
    def esc(): B(wood(), True).add(tr(lathe([(72, -2), (72, 4), (60, 10), (.4, 14)], 44), 0, 0, 0), '#7a2f34'); [B(wood()).add(prism(sector(0, 0, 10, 60, k*TAU/8, (k+.5)*TAU/8, 5), 10.5, 13, .4), '#d9c9a4') for k in range(8)]; B(ac, True).add(tr(torus(70, 4.4, 50, 9), 0, 0, 5), '#8d9aab'); [B(ac, True).add(tr(ball(4, 10), math.cos(a)*70, math.sin(a)*70, 9), '#c9d3df') for a in np.arange(0, 6.2, TAU/12)]; B(gold(), True).add(tr(ball(17, 20), 0, 0, 12), '#c9963a'); monton(22, 24, 30, 9, .26)
    inclina(esc, x+112, y+100, gz(x+112, y+100)+10, .28); sol(x+112, y+100, 66); [monton(x+a, y+b, r_, None, .4) for a, b, r_ in ((-206, -66, 40), (150, 154, 26), (52, 152, 24), (-170, 140, 28), (170, -60, 30))]
def invernadero():   # invernadero caldeado: cristal y hierro, bancales verdes con flores y naranjos dentro, vaho y estufa
    seed(905); x, y = INV; z = gz(x, y); hi = mat('hierro_b', .4, metal=.5, noise=.1, nscale=6, ao=.6); W, D = 152, 92; slab(sbox(x-W-8, y-D-8, x+W+8, y+D+8), z-6, z+12, '#8b93a0', stone(), 3); slab(sbox(x-W, y-D, x+W, y+D), z+10, z+13, '#6b4a34', soil(), .4); cobbles(sbox(x-W+4, y-15, x+W-4, y+15), 22, z+12, 3, ['#b7a58c', '#a59379', '#c4b39a'], gap=2)
    for b in (-52, 52): slab(sbox(x-W+10, y+b-28, x+W-10, y+b+28).difference(sbox(x-W+15, y+b-23, x+W-15, y+b+23)), z+12, z+20, '#7d5a3c', wood(), 1.4); X_ = NR.uniform(x-W+20, x+W-20, 120); Y_ = NR.uniform(y+b-20, y+b+20, 120); matas(X_, Y_, 13, ['#3f8f42', '#57a548', '#7cc354', '#2f7a3a'], ['#ff6fa0', '#ffd23f', '#ffffff', '#ff8a3a', '#b06cff'], k=9, kp=6, alto=1.3)
    for a, b in ((-104, -50), (0, -52), (104, -50), (-52, 52), (56, 52)):   # naranjos en bola
        B(wood(), True).add(tube([(x+a, y+b, z+12), (x+a, y+b, z+46)], 3, 8), '#6d4d32'); [B(leaf(), True).add(tr(rock(RNG.uniform(9, 14), .9), x+a+RNG.uniform(-11, 11), y+b+RNG.uniform(-10, 10), z+50+RNG.uniform(-6, 9)), pick(['#2f7a3a', '#3f8f42', '#4f9f48'], .06)) for _ in range(9)]; [B(gloss(), True).add(tr(ball(3.4, 9), x+a+math.cos(q)*17, y+b+math.sin(q)*15, z+54), '#ff9a2a') for q in np.arange(0, 6.2, 1.1)]
    cr = glass('#e9fbff', .06); q_ = cr.node_tree.nodes['Principled BSDF']; q_.inputs['Alpha'].default_value = .07; q_.inputs['Coat Weight'].default_value = .25; q_.inputs['Specular IOR Level'].default_value = .3; H0, H1 = z+52, z+94
    for q in (-1, 1): B(cr).add((np.array([(x-W, y+q*D, H0), (x+W, y+q*D, H0), (x+W, y, H1), (x-W, y, H1)]), [[0, 1, 2, 3][::-q]]), '#ffffff'); B(hi).add(tube([(x-W-2, y+q*D, H0), (x+W+2, y+q*D, H0)], 3.4, 8), '#e6edf4'); [B(hi).add(tube([(x-W+k*W/4, y+q*D, z+10), (x-W+k*W/4, y+q*D, H0), (x-W+k*W/4, y, H1)], 2.2, 6), '#dfe8f0') for k in range(9)]; [B(hi).add(tube([(x-W, y+q*D*f, H0+(H1-H0)*(1-f)), (x+W, y+q*D*f, H0+(H1-H0)*(1-f))], 1.4, 5), '#dfe8f0') for f in (.33, .66)]
    B(hi).add(tube([(x-W-4, y, H1), (x+W+4, y, H1)], 4.4, 9), '#eef4fa'); [monton(x+a, y-q*8, r_, H1-1, .2, 1.6, 0) for a, q, r_ in ((-120, 1, 20), (-40, -1, 24), (66, 1, 22), (132, -1, 17))]; [monton(x+a, y+b, r_, z+52, .22, 1.5, 0) for a, b, r_ in ((-90, D-6, 20), (30, D-4, 24), (120, -D+6, 19), (-20, -D+4, 22))]
    solcaja(x, y-62, 2*W+18, 78); solcaja(x, y+62, 2*W+18, 78); sol(x+W+4, y, 24); [lamp(x+a, y+b, z+46, '#ffd9a0', 9, 14) for a in (-110, -37, 37, 110) for b in (-26, 26)]; luz(x, y, 250, '255,215,130', .28); [pot(x-W-28, y+a, 12, z=gz(x-W-28, y+a)) for a in (-34, 34)]; X, Y = x+W+34, y+34; B(metal(), True).add(tr(lathe([(17, 0), (20, 6), (20, 30), (12, 36), (6, 38), (6, 78), (9, 82)], 22), X, Y, gz(X, Y)), '#3d4452'); B(glow(3)).add(tr(cbox(12, 3, 9, 1), X, Y+20, gz(X, Y)+12), '#ff8a2a'); sol(X, Y, 22); invernadero.humo = (X, Y)
    [B(wood()).add(tr(cbox(40, 40, 2, .6), x-W-26, y, z), '#a57a4e')]
def mamut():   # mamut dormido en su bloque de hielo a medio descubrir: andamio, picos, faroles y tienda de los exploradores
    seed(906); x, y = MAM; z = gz(x, y); pe = mat('lana', .95, noise=.4, nscale=9, bump=.9, bscale=46, ao=.7); c0 = ['#7a4e30', '#8a5a38', '#6a422a']
    def ma():   # de lado sobre el hielo, mirando a la izquierda
        for px, py, pz, a, b, c in ((18, -6, 26, 78, 50, 34), (-44, -18, 32, 40, 38, 33), (70, 4, 20, 38, 40, 28)): q = ball(1, 26); B(pe, True).add(tr((q[0]*np.array([a, b, c]), q[1]), px, py, pz), pick(c0, .04))
        q = ball(1, 24); B(pe, True).add(tr((q[0]*np.array([34, 31, 28]), q[1]), -88, -4, 30), '#8a5a38'); B(pe, True).add(tr((q[0]*np.array([19, 17, 15]), q[1]), -92, -20, 50), '#5f3b24')
        for a, b, d_, r_ in ((-44, 32, -26, 16), (-12, 42, -12, 17), (60, 40, 10, 17), (90, 30, 24, 16)):   # patas dobladas de dormir: muslo ancho, rodilla, pie redondo con uñas y calzas de lana
            P_ = [(a, b-16, 18), (a+d_*.1, b+14, 15), (a+d_*.7, b+30, 11), (a+d_*1.15, b+38, 9)]; R_ = [r_+5, r_+1, r_-2, r_-3]; c_ = pick(c0, .04); [B(pe, True).add(tube([P_[e], P_[e+1]], R_[e], 14, R_[e+1]), c_) for e in range(3)]; [B(pe, True).add(tr(ball(R_[e], 14), *P_[e]), c_) for e in (1, 2)]; fx, fy = P_[-1][:2]; q = ball(1, 18); B(pe, True).add(tr((q[0]*np.array([r_+1, r_-1, 10]), q[1]), fx, fy, 9), '#5a3a26'); an = math.atan2(8, d_*.45)
            [B(gloss(), True).add(tr((ball(1, 10)[0]*np.array([4.6, 3.8, 4]), ball(1, 10)[1]), fx+math.cos(an+k*.42)*(r_-1), fy+math.sin(an+k*.42)*(r_-3), 8), '#e6dcc6') for k in (-1.5, -.5, .5, 1.5)]
            for _ in range(110):
                t = RNG.random(); e = min(2, int(t*3)); t = t*3-e; cx, cy, cz = [P_[e][w]+(P_[e+1][w]-P_[e][w])*t for w in range(3)]; rr = R_[e]+(R_[e+1]-R_[e])*t; o = RNG.uniform(-1, 1); h = cz+rr*math.sqrt(1-o*o*.98); u = 1.45+RNG.uniform(-.5, .5)+d_*-.02; dx, dy = P_[e+1][0]-P_[e][0], P_[e+1][1]-P_[e][1]; L_ = math.hypot(dx, dy); px, py = cx-dy/L_*o*rr, cy+dx/L_*o*rr; l = RNG.uniform(7, 13)
                B(pe, True).add(tube([(px, py, h-1), (px+math.cos(u)*l*.55, py+math.sin(u)*l*.55, h+1.6), (px+math.cos(u)*l, py+math.sin(u)*l, h-3)], 2.2, 5, .3), pick(['#9a6a46', '#6a422a', '#a87850', '#7a4e30'], .06))
        B(pe, True).add(tube(cur([(-108, 6, 30), (-134, 22, 22), (-140, 50, 14), (-120, 66, 10), (-104, 54, 10)]), 13, 13, 5), '#7a4e30'); [B(gloss(), True).add(tube(cur([(-108, 8+q*13, 32), (-146, 24+q*17, 34), (-172, 8+q*20, 40), (-168, -22+q*18, 44)]), 7.4, 12, 1.4), '#f3e8d0') for q in (-1, 1)]; q = ball(1, 18); B(pe, True).add(tr((q[0]*np.array([15, 24, 6]), q[1]), -70, -4, 54, rot=.5), '#6a422a'); B(gloss(), True).add(tube([(-104, 8, 50), (-99, 10, 52), (-95, 8, 51)], 1.4, 6), '#1c1210')
        EL = [((18, -6, 26), (78, 50, 34)), ((-44, -18, 32), (40, 38, 33)), ((70, 4, 20), (38, 40, 28)), ((-88, -4, 30), (34, 31, 28)), ((-92, -20, 50), (19, 17, 15))]   # lana: mechones largos que caen hacia la panza
        for i in range(1500):
            (cx, cy, cz), (a_, b_, c_) = EL[RNG.choice([0, 0, 0, 0, 1, 1, 2, 2, 3, 4])]; a = RNG.uniform(0, TAU); d = RNG.random()**.5*.99; px, py = cx+math.cos(a)*a_*d, cy+math.sin(a)*b_*d; pz = cz+c_*math.sqrt(1-d*d)
            if any(((px-k[0])/m_[0])**2+((py-k[1])/m_[1])**2+((pz-k[2])/m_[2])**2 < .94 for k, m_ in EL): continue
            l = RNG.uniform(9, 17); u = 1.571+RNG.uniform(-.35, .35)+(px-10)*-.003; B(pe, True).add(tube([(px, py, pz-1), (px+math.cos(u)*l*.55, py+math.sin(u)*l*.55, pz+2.2), (px+math.cos(u)*l, py+math.sin(u)*l, pz-3.4)], 2.5, 5, .3), pick(['#9a6a46', '#6a422a', '#a87850', '#7a4e30', '#5a3722'], .06))
        B(pe, True).add(tube([(104, 2, 20), (122, 14, 14), (126, 30, 10)], 4, 8, 2), '#6a422a')
    grupo(ma, x+6, y-14, z-6, .08); solmasa(shapely.affinity.scale(Point(x+4, y-12).buffer(1), 128, 62), 30); sol(x-120, y+34, 24); sol(x-150, y-6, 18)
    ic = mat('bloque', .12, noise=.2, nscale=3, bump=.35, bscale=8, ao=.4, coat=.8, trans=.4)
    for i in range(26):   # el hielo que aún lo abraza, por detrás y a los lados
        a = -math.pi*(.04+.92*i/25); X, Y = x+4+math.cos(a)*RNG.uniform(138, 156), y-16+math.sin(a)*RNG.uniform(74, 92); s_ = RNG.uniform(24, 42); B(ic).add(tr(rock(s_, RNG.uniform(.7, 1.1), .32), X, Y, gz(X, Y)+s_*.2, rot=RNG.uniform(0, 6)), pick(HI, .04)); sol(X, Y, s_*.8)
        if i % 4 == 0: monton(X, Y, s_*.7, gz(X, Y)+s_*.9, .24)
    for i in range(24): px, py = x+RNG.uniform(-150, 160), y+RNG.uniform(62, 128); B(ic).add(tr(rock(RNG.uniform(5, 13), .8, .3), px, py, gz(px, py)+2), pick(HI, .05))
    tienda(x+118, y+134, 100, 82, -.2, '#e0a030', '#f3ead6', 46, tipo='tunel'); poste(x-60, y+96, 58); poste(x+42, y+104, 58)
    for a, b, ro in ((-96, 98, .5), (-22, 112, 2.2)): X, Y = x+a, y+b; Z = gz(X, Y); B(wood(), True).add(tube([(X-18*math.cos(ro), Y-18*math.sin(ro), Z+2), (X+18*math.cos(ro), Y+18*math.sin(ro), Z+22)], 2, 7), '#a57a4e'); B(metal(), True).add(tube([(X+18*math.cos(ro)-math.sin(ro)*15, Y+18*math.sin(ro)+math.cos(ro)*15, Z+17), (X+18*math.cos(ro), Y+18*math.sin(ro), Z+24), (X+18*math.cos(ro)+math.sin(ro)*15, Y+18*math.sin(ro)-math.cos(ro)*15, Z+17)], 3, 7, 1), '#8fa2b6')
    caja(x-150, y+112, 28, .3); caja(x-140, y+142, 24, .8); barril(x-176, y+138); LB = [(x-176+k*13, y-8+k*20) for k in range(6)]; [B(wood(), True).add(tube([(LB[0][0]+q*8, LB[0][1]-q*6, z+3), (LB[-1][0]+q*8-30, LB[-1][1]-q*6, z+6)], 2, 6), '#a57a4e') for q in ()]
def tobogan():   # tobogán de hielo en espiral con torre de troncos, trineos aparcados y meta con banderines
    seed(907); x, y = TOB; z = gz(x, y); P_ = [(x-6+math.cos(a)*(44+15.5*(a+1)), y+8+math.sin(a)*(36+13.2*(a+1))) for a in np.linspace(-1, 7.6, 60)]; n = len(P_); DATA['tobo'] = [[round(p[0]), round(p[1])] for p in P_[::2]]; hh = [108*(1-t)**1.15+5 for t in np.linspace(0, 1, n)]; ic = mat('canal', .1, noise=.12, nscale=4, bump=.12, bscale=20, ao=.35, coat=.9); m = 13; V, C2 = [], []
    for i, (p, h) in enumerate(zip(P_, hh)):
        q = P_[min(n-1, i+1)]; o = P_[max(0, i-1)]; a = math.atan2(q[1]-o[1], q[0]-o[0])+math.pi/2
        for j in range(m): u = -1+2*j/(m-1); V.append((p[0]+math.cos(a)*u*24, p[1]+math.sin(a)*u*24, z+h+15*abs(u)**2.6)); C2.append(lin('#8fd0f2')*(1-abs(u)**3)+lin('#eef7ff')*abs(u)**3)
    B(ic, True).add((np.array(V), [[i*m+j, i*m+j+1, (i+1)*m+j+1, (i+1)*m+j] for i in range(n-1) for j in range(m-1)]), np.array(C2)); 
    for e in (0, m-1): B(NV(), True).add(tube([(v[0], v[1], v[2]) for v in V[e::m]], 5, 9), '#f4f8ff')
    for i in range(0, n-6, 4):   # pilares de nieve
        p, h = P_[i], hh[i]; (B(wood(), True).add(tube([(*p, z-3), (*p, z+h-2)], 5, 9), '#6d4d32') if h > 26 else monton(*p, 26, None, h/40, 1)); sol(*p, 22)
    X, Y = P_[0][0]-20, P_[0][1]-24; [B(wood(), True).add(tube([(X+a, Y+b, z-3), (X+a, Y+b, z+128)], 5, 9), '#6d4d32') for a in (-26, 26) for b in (-24, 24)]; [B(wood()).add(tr(cbox(66, 9, 5, 1), X, Y-26+k*10.4, z+106), pick(TAB)) for k in range(6)]; grupo(lambda: techo(70, 66, 0, 26), X, Y, z+126); bandera(X, Y, '#c9303c', 196) if 0 else None; solcaja(X, Y, 62, 60)
    for k in range(21): B(wood()).add(tr(cbox(24, 7, 4, 1), X-42-k*8, Y+6, z+103-k*4.9, rot=1.571), pick(['#8c6848', '#a57a4e'], .05)); 
    [B(wood(), True).add(tube([(X-34, Y+6+q*14, z+112), (X-206, Y+6+q*14, z+8)], 2.8, 7), '#5f432b') for q in (-1, 1)]; solcaja(X-120, Y+6, 170, 30)
    E_ = P_[-1]; [bandera(E_[0]+a, E_[1]+b, c) for a, b, c in ((-44, 14, '#e0a030'), (40, 20, '#2f7ab0'))]
    for k, (a, b, ro, c) in enumerate(((-150, 118, .3, '#c9303c'), (-120, 142, .1, '#2f7ab0'), (146, -100, 1.1, '#e0a030'))):
        def tr_(): [B(metal(), True).add(tube([(-26, q*10, 2), (20, q*10, 2), (30, q*9, 9), (31, q*8, 16)], 1.8, 6), '#8fa2b6') for q in (-1, 1)]; [B(wood()).add(tr(cbox(50, 6, 3, 1), -2, -8+i*8, 8), c) for i in range(3)]; B(cloth(), True).add(tube([(30, -8, 15), (40, 0, 10), (30, 8, 15)], .9, 5), '#f3ead6')
        grupo(tr_, x+a, y+b, gz(x+a, y+b), ro); solcaja(x+a, y+b, 54, 22, ro)
def rincones(): pista(); fuerte(); iglus(); espadon(); invernadero(); mamut(); tobogan()
def pinar():
    pr = unary_union([Point(x, y).buffer(r*.98) for x, y, r in SITIOS]+[lago_.g.buffer(60), arroyo.g.buffer(56)]+[L.buffer(98) for L in CAL.values()]+[sbox(0, 0, 3200, 660)]); reg = sbox(46, 46, 3154, 3154).difference(pr)
    def hueco(x, y): return y > 640 and float(fnoise(np.array([x]), np.array([y]), .0024, 77, 2)[0]) < -.12   # claros: el bosque se agrupa en manchas y deja nieve limpia entre medias
    P0 = [p for p in dispersa(reg, 190, 88, 3, 60) if not hueco(*p)]; P0 += [q for i, (x, y) in enumerate(P0) if i % 3 == 0 for q in [(x+math.cos(i)*62, y+math.sin(i)*62)] if reg.contains(Point(q)) and all(math.hypot(q[0]-a, q[1]-b) > 54 for a, b in P0)]
    for i, (x, y) in enumerate(P0):
        copa(x, y, RNG.uniform(48, 84), 'n', i % 2) if RNG.random() < .86 else pelado(x, y, RNG.uniform(46, 66)); matas(x+NR.normal(0, 18, 5), y+NR.normal(0, 14, 5), 9, ['#4f6a4a', '#6f8a5a'], k=6, alto=.6)
    R2 = sbox(20, 560, 3180, 3180).difference(unary_union([Point(x, y).buffer(r*.8) for x, y, r in SITIOS]+[lago_.g.buffer(20), arroyo.g.buffer(16)]+[L.buffer(44) for L in CAL.values()]))
    for x, y in dispersa(R2, 210, 66, 5):
        k = RNG.random(); z = gz(x, y)
        if k < .34: s = RNG.uniform(13, 28); B(stone()).add(tr(rock(s, .75), x, y, z+s*.15), pick(PI)); monton(x-s*.1, y-s*.15, s*.8, z+s*.6, .3); sol(x, y, s*.95)
        elif k < .6: monton(x, y, RNG.uniform(18, 46), None, .3)
        elif k < .8: matas(x+NR.normal(0, 11, 5), y+NR.normal(0, 9, 5), RNG.uniform(10, 16), ['#8a7a4a', '#a9956a', '#6b7a55'], ['#d8303a'] if RNG.random() < .4 else None, k=10, alto=1.4)
        elif k < .9: toc_(x, y, RNG.uniform(11, 17)); monton(x, y-3, 11, z+13, .3)
        else: a = RNG.uniform(0, 3); L = RNG.uniform(40, 70); B(wood(), True).add(tr(tube([(-L, 0, 9), (L, 0, 8)], 11, 12, 9), x, y, z, rot=a), '#5f432b'); monton(x, y, 13, z+15, .5, L/15, a); solcaja(x, y, L*2, 22, a, 0)
def pelado(x, y, s):   # abedul sin hojas con nieve en las ramas
    z = gz(x, y); c = '#cfc8c0'
    def rama(p, a, L, r, k):
        P_ = [p]; q = p
        for i in range(4): a += RNG.uniform(-.35, .35); q = (q[0]+math.cos(a)*L/4, q[1]+math.sin(a)*L/4, q[2]+L*.18); P_.append(q)
        B(wood(), True).add(tube(P_, r, 7, r*.4), pick([c, '#b3aaa2'], .05)); nieve_([(a_, b_, c_+r*.8) for a_, b_, c_ in P_], r*.62)
        if k < 2: [rama(P_[RNG.choice([2, 3, 4])], a+RNG.choice([-1, 1])*RNG.uniform(.5, 1), L*.62, r*.55, k+1) for _ in range(2)]
    B(wood(), True).add(tr(lathe([(s*.16, -2), (s*.1, 12), (s*.08, 40)], 9), x, y, z), c); [rama((x, y, z+36), i*TAU/5+RNG.uniform(-.3, .3), s*.8, s*.07, 0) for i in range(5)]; sol(x, y, 11)
def vias():
    for k in CAL: camino(CAL[k], 60 if k != 'n' else 74, ['#9aa0aa', '#8a909b', '#aab0ba'], 3, z=1, Lx=30, falta=.34 if k != 'n' else .1, borde=None, kk=.08)
def suelo_():
    CAM = unary_union(M.CAM); shapely.prepare(CAM); g = lago_.g
    def cf(X, Y, Z):
        n1, n2, n3 = fnoise(X, Y, .004, 1), fnoise(X*.6, Y*1.5, .02, 2), fnoise(X, Y, .08, 3, 2); t = np.clip(.55+.3*n1+.22*n2+.012*Z, 0, 1); c = ramp(t, [(0, '#a9bfdc'), (.45, '#cbdaed'), (1, '#e9f0fa')])
        m = np.clip(1-shapely.distance(CAM, shapely.points(X, Y))/20+n3*.4, 0, 1)[..., None]*.42; c = c*(1-m)+lin('#8d8f9a')*m; p = (1-sm((np.hypot(X-C[0], Y-C[1]-20)+n2*40-240)/90))[..., None]*.35; c = c*(1-p)+lin('#8a8f9c')*p; q = (1-sm((np.hypot(X-ALD[0], Y-ALD[1])+n2*50-120)/140))[..., None]*.35; return c*(1-q)+lin('#9a8f86')*q
    suelo(cf, 5, NV()); seed(8)
    for P_ in [CAL['e'], CAL['w'], CAL['sw'], suave(LineString([(2640, 1760), (2560, 2040), (2620, 2320)])), suave(LineString([(960, 1720), (1080, 1900), (1240, 2080)])), suave(LineString([(1520, 1400), (1440, 1450), (1390, 1500)]))]:   # huellas
        for i in range(int(P_.length/19)): p, q = P_.interpolate(i*19), P_.interpolate(i*19+1); a = math.atan2(q.y-p.y, q.x-p.x); s = 1 if i % 2 else -1; e = 52 if P_ in (CAL['e'], CAL['w'], CAL['sw']) else 0; px, py = p.x-math.sin(a)*(s*7+e), p.y+math.cos(a)*(s*7+e); B(NV(), True).add(tr((ball(1, 10)[0]*np.array([7, 3.6, 1.2]), ball(1, 10)[1]), px, py, gz(px, py)+.4, rot=a), '#93aacb')
# ---------------------------------------------------------------- piezas
def elip(x, y, z, a, b, c, col, m=None, rot=0): q = ball(1, 24); B(m or mat('pelo', .85), True).add(tr((q[0]*np.array([a, b, c]), q[1]), x, y, z, rot=rot), col)
def pino(cx, cy, R, sd, hue=('#17432f', '#1f5238', '#123626', '#4f8f6a'), nev=.8):   # abeto nevado desde arriba: pisos de ramas con sus ramitas de aguja y la nieve posada en montoncitos sobre cada una
    seed(sd); V, F, C_ = [], [], []; c1 = lin(hue[3])
    for k in range(9):
        r = R*(1-k/9.4); n = 14-k; z = k*21; o = RNG.uniform(0, 1)
        for i in range(n):
            a = (i+o)*TAU/n+RNG.uniform(-.1, .1); L = r*RNG.uniform(.82, 1.08); c0 = jit(RNG.choice(hue[:3]), .16); m = max(6, int(L/6)); cv = RNG.uniform(-.16, .16); pt = lambda t: (math.cos(a+cv*t)*L*t, math.sin(a+cv*t)*L*t, z+14-30*t*t); B(leaf(), True).add(tr(tube([pt(q/6) for q in range(7)], 2.4, 5, .8), cx, cy), c0*.6); nv = RNG.random() < nev
            for j in range(m+1):
                t = .08+.92*j/m; x_, y_, z_ = pt(t); w = (L*.34*math.sin(math.pi*min(1, t*.78+.2))**.7+3)*RNG.uniform(.82, 1.12)
                for s in ((-1, 1) if j < m else (0,)):
                    for e in range(3):
                        q = a+cv*t+s*(1.0-.35*t+(e-1)*.2); l = w*(1-.16*abs(e-1)); ca, sa = math.cos(q), math.sin(q); h = 1.7; b = len(V)
                        V += [(cx+x_-sa*h*.5, cy+y_+ca*h*.5, z_), (cx+x_+ca*l*.55-sa*h, cy+y_+sa*l*.55+ca*h, z_+2.2), (cx+x_+ca*l, cy+y_+sa*l, z_-4), (cx+x_+ca*l*.55+sa*h, cy+y_+sa*l*.55-ca*h, z_+.6), (cx+x_+sa*h*.5, cy+y_-ca*h*.5, z_)]; F.append([b+4, b+3, b+2, b+1, b])
                        u = np.clip(t*.55+k*.045+RNG.uniform(-.1, .1), 0, 1); C_ += [mix(c0*.75, c1, u*g) for g in (.25, .6, 1, .6, .25)]
                if nv and .12 < t < .93:   # nieve sobre la rama: montoncito con dedos que se meten entre las ramitas
                    g_ = 1.15-.75*abs(t-.5); B(NV(), True).add(tr((ball(1, 9)[0]*np.array([L/m*.86+2, (w*.30+2)*g_, 3.4]), ball(1, 9)[1]), cx+x_, cy+y_, z_+3, rot=a+cv*t), pick(['#f4f8ff', '#e6eefa', '#fbfdff'], .02))
                    for s in (-1, 1):
                        if RNG.random() < .7: q = a+cv*t+s*(1.0-.35*t); l = w*RNG.uniform(.34, .72); B(NV(), True).add(tr((ball(1, 7)[0]*np.array([l*.44, 2.3, 2.4]), ball(1, 7)[1]), cx+x_+math.cos(q)*l*.6, cy+y_+math.sin(q)*l*.6, z_+2.8, rot=q), pick(['#eef4ff', '#dfe9f7'], .02))
    B(leaf()).add((np.array(V, float), F), np.array(C_)); monton(cx, cy, 10, 176, .8)
def lobo(): c = '#8f97a6'; elip(-2, 0, 13, 17, 7.6, 8, c); elip(6, 0, 15, 9, 8.6, 9, '#a9b0bd'); elip(17, 0, 19, 7.6, 6.2, 5.8, c); elip(24, 0, 17, 5.4, 3, 2.8, '#d8dde6'); elip(28.8, 0, 17.6, 1.7, 1.8, 1.5, '#1d1a1a'); [elip(q, s*5, 5, 2.6, 2.4, 5.4, '#7d8593') for q in (-11, 8) for s in (-1, 1)]; [B(cloth()).add(tr(lathe([(3.4, 0), (.4, 8)], 5), 13.5, q*4.6, 23), '#6b7280') for q in (-1, 1)]; [B(glow(2), True).add(tr(ball(1.2, 8), 21, q*3.2, 21), '#ffd35c') for q in (-1, 1)]; [elip(-19-i*5, math.sin(i)*2, 14-i, 6-i*.9, 4.6-i*.6, 4, c if i < 3 else '#d8dde6') for i in range(4)]
def guardia(): # centinela con capa de piel negra, yelmo y lanza
    [elip(4, q*4.6, 2, 6, 3, 2.2, '#2b2f3a') for q in (-1, 1)]; B(cloth(), True).add(lathe([(12, 0), (11, 11), (7, 22), (4, 26)], 22), '#39404f'); B(cloth(), True).add(tr(lathe([(15, 0), (12, 12), (7, 22)], 22, False), -4, 0, 3), '#1d2230'); rr = random.Random(4); [elip(-3+math.cos(a)*9.4, math.sin(a)*11, 23+rr.uniform(-1, 1), 4.6, 3.8, 3.2, pick(['#5b5148', '#6d6257', '#4a4038'])) for a in np.linspace(0, TAU, 15)[:-1]]; elip(2.4, 0, 30, 6.4, 6.2, 6, '#e0b48e'); B(metal(), True).add(tr(lathe([(8, 0), (8, 3), (7, 7), (3, 10.6), (.5, 13)], 24), 0, 0, 30), '#aab6c6'); [elip(10, q*9, 17, 3, 2.8, 2.8, '#2b2f3a') for q in (-1, 1)]; B(wood(), True).add(tube([(-16, 10, 17), (34, 10, 18)], 1.4, 7), '#7a5638'); B(metal()).add(tr((np.array([(0, -2.8, 0), (13, 0, 0), (0, 2.8, 0), (2, 0, 2.4)]), [[0, 1, 3], [1, 2, 3], [2, 0, 3]]), 33, 10, 18), '#e8eef7')
def aldeana(): c = '#b0483a'; B(cloth(), True).add(lathe([(12.6, 0), (10, 11), (6.4, 21), (4, 25)], 22), c); elip(3, 0, 29, 6.2, 6, 6, '#eabf98'); B(cloth(), True).add(tr(torus(7, 3, 24, 9), 0, 0, 25), '#f3ead8'); B(cloth(), True).add(tr(lathe([(8, 0), (8, 5), (6, 10), (2, 13)], 20), -.6, 0, 30), '#3f7a8f'); B(cloth(), True).add(tr(torus(7.6, 2.4, 24, 8), -.4, 0, 31), '#f3ead8'); elip(-1, 0, 45, 3.4, 3.4, 3.2, '#f3ead8'); [elip(11, q*7, 16, 3, 3, 3, '#f3ead8') for q in (-1, 1)]; B(wood()).add(tr(cbox(9, 16, 8, 2), 16, 0, 11), '#9a7046'); [B(gloss(), True).add(tr(ball(2.6, 10), 15+q, q*2.4, 20), '#d8303a') for q in (-1, 0, 1)]
def ciervo(): c = '#8a6646'; elip(-3, 0, 24, 19, 9, 10, c); elip(10, 0, 27, 9, 8.4, 9, '#c9b8a0'); [elip(q, s*6, 9, 2.4, 2.2, 11, '#5f432b') for q in (-14, 11) for s in (-1, 1)]; B(mat('pelo', .85), True).add(tube([(14, 0, 30), (22, 0, 36), (27, 0, 41)], 6, 12, 4.6), '#c9b8a0'); elip(32, 0, 42, 7.6, 4.8, 4.6, c); elip(39, 0, 40, 2.4, 2.6, 2, '#2a1c16'); [B(gloss(), True).add(tube([(27, q*3, 46), (20, q*12, 58), (27, q*22, 66), (36, q*24, 70)], 1.7, 7, .7), '#e8d9bd') for q in (-1, 1)]; [B(gloss(), True).add(tube([(a, q*b, z_), (a+9, q*(b+1), z_+7)], 1.3, 6, .5), '#e8d9bd') for a, b, z_ in ((21, 11, 57), (24, 18, 63), (30, 23, 67)) for q in (-1, 1)]; elip(-22, 0, 27, 3.4, 2.6, 3, '#f6f1e6')
def mono():   # macaco de cara roja a remojo: lomo peludo que asoma, brazos sobre el agua, cabeza echada atrás con los ojos cerrados de gusto y una toallita doblada
    c = '#b3a48f'; pl = mat('pelo', .85); elip(-7, 0, 4, 15, 14, 9, '#9d8f7c')
    def mechones(cx, cy, cz, a, b, h, n, L, sd, cols):
        R = random.Random(sd)
        for i in range(n):
            th = R.uniform(0, TAU); u = R.uniform(.25, 1); x, y = cx+math.cos(th)*a*u, cy+math.sin(th)*b*u; z = cz+h*math.sqrt(max(0, 1-u*u))*.94
            if x > 5 and abs(y) < 8.4: continue
            B(pl, True).add(tube([(x, y, z-1), (x+math.cos(th)*L*.6-1, y+math.sin(th)*L*.6, z+.8), (x+math.cos(th)*L-2, y+math.sin(th)*L, z-1)], 1.15, 5, .25), jit(R.choice(cols), .06))
    mechones(-7, 0, 4, 15, 14, 9, 420, 3, 1, ['#9d8f7c', '#b8aa94', '#8a7c6a'])
    for q in (-1, 1): B(pl, True).add(tubo([(-2, q*12, 6), (9, q*17, 5), (18, q*12, 3)], 4, 12, 3), c); [B(gloss(), True).add(tubo([(18, q*12+k*2.2, 3), (22.5, q*12+k*3, 2.4)], 1.2, 7, .8), '#c97a6c') for k in (-1, 0, 1)]
    elip(4, 0, 13, 12, 12.4, 10, c); mechones(3, 0, 13, 12, 12.6, 10, 520, 3.4, 2, ['#c4b69f', '#b3a48f', '#d4c8b2'])
    elip(9, 0, 19, 8.4, 8.4, 5, '#dd7464', mat('piel', .55)); elip(13.4, 0, 20.6, 4.4, 4.8, 3.2, '#ea9482', mat('piel', .55)); [elip(1.5, q*13, 15, 2.6, 2.2, 3.2, '#c96a5c', mat('piel', .55)) for q in (-1, 1)]
    for q in (-1, 1): B(gloss(), True).add(tubo([(8.4, q*1.4, 24), (7.2, q*3.4, 23.8), (8.4, q*5.4, 22.8)], .8, 8, .5), '#43201c'); B(gloss(), True).add(tr(ball(.7, 8), 14.6, q*1.3, 23.6), '#5b2a24')
    B(gloss(), True).add(tubo([(16.4, -2.4, 22.2), (17.2, 0, 21.6), (16.4, 2.4, 22.2)], .6, 9, .4), '#6b2f28'); B(cloth()).add(tr(cbox(8.6, 12, 3, 1), -3, 0, 22.4, rot=.12), '#f6fbff'); B(cloth()).add(tr(cbox(8.8, 2.2, 3.2, .5), -3, 0, 22.5, rot=.12), '#4f9fd8')
def piezas(out):
    pino(130, 130, 100, 5); pino(390, 130, 100, 17)
    for i, (f, k) in enumerate([(lobo, 1.5), (guardia, 1.9), (aldeana, 2.3), (ciervo, 1.15), (mono, 2.6)]): seed(700+i); grupo(f, [58, 185, 325, 440, 585][i], 325, 0, 0, k)
    shoot(out, 0, 0, 1040, 390, 1.4, 40, alpha=True)
def copon(out):   # la copa encendida del árbol rojo, con algo de nieve posada
    seed(91); BL = [(0, -10, 130, 130), (-130, -40, 90, 104), (135, -50, 95, 104), (-60, -150, 90, 98), (80, -155, 86, 94), (-110, 100, 72, 92), (115, 92, 76, 94), (0, 145, 64, 86), (-190, 50, 56, 64), (196, 36, 56, 66)]
    bush(300, 300, 100, 0, cols=('#4f0d1a', '#8f1a28', '#c62d30', '#ee5a3c'), leafs=10, dens=.055, blobs=BL, flowers=(['#f4f8ff', '#dfe9f8'], .035)); [bush(300+a, 300+b, r_, z, cols=('#8f1a28', '#c62d30', '#ee5a3c', '#ff9a62'), leafs=9, dens=.06, flowers=(['#f4f8ff', '#dfe9f8', '#ffffff'], .16)) for a, b, z, r_ in ((-40, -56, 232, 54), (90, -90, 180, 46), (-130, -60, 170, 42), (54, 62, 196, 46), (-80, 80, 140, 40))]
    shoot(out, 0, 0, 600, 600, 1.3, 40, alpha=True)
def ascuas():   # las llamas vivas de la puerta y del castillo, a la escala de su brasero y sin pisar los tejados
    for f in DATA['fuego']:
        if f[2] in (19, 21) and 1500 < f[0] < 1700: f[1] += 12 if f[2] == 21 else 8; f[2] = round(f[2]*.68)
def plazuela():   # donde se juntan los tres senderos: plazoleta medio enterrada, con dos corros de losas y un copo de hielo encastrado en pizarra. Es llana, se anda por encima
    seed(606); x, y = 1582, 1790; g = [gz(x+math.cos(a)*r, y+math.sin(a)*r) for r in (0, 40, 80, 104) for a in np.linspace(0, TAU, 9)[:-1]]; z = float(np.percentile(g, 90))+4; R_ = random.Random(6)
    for r0, r1, n, f in ((64, 87, 18, .06), (91, 113, 24, .3)):
        for i in range(n):
            if R_.random() < f: continue
            a0, a1 = i*TAU/n+.018, (i+1)*TAU/n-.018; q = 5; o = [(x+math.cos(a)*r1, y+math.sin(a)*r1) for a in np.linspace(a0, a1, q)]+[(x+math.cos(a)*r0, y+math.sin(a)*r0) for a in np.linspace(a1, a0, q)]; h = R_.uniform(-1.4, 1.2); B(stone()).add(prism([(px+R_.uniform(-1.3, 1.3), py+R_.uniform(-1.3, 1.3)) for px, py in o], z-14, z+1+h, 1.8), pick(PI, .07))
    B(stone(), True).add(tr(lathe([(61, -16), (61, 4), (58.5, 6), (55, 6), (53.6, 4), (.3, 4)], 72), x, y, z), '#59616f'); slab(circle(x, y, 53, 72), z+3.4, z+4.6, '#3f4a5e', gloss(), .3); [B(metal(), True).add(tr(torus(r, w, 90, 8), x, y, z+h), '#b9c6d6') for r, w, h in ((57, 1.5, 6.4), (48.5, .8, 5))]
    ice = mat('hielocopo', .12, noise=.06, ao=.5, coat=1, emit=.35); az = lambda P_, w, c='#bfe8ff', h=0: [B(ice, True).add(tr(prism(LineString(P_).buffer(w, cap_style=2), 0, 2.6+h, .8), x, y, z+4.4), c)]
    for k in range(6):
        a = k*TAU/6+math.pi/6; u = lambda d, e=0: (math.cos(a)*d-math.sin(a)*e, math.sin(a)*d+math.cos(a)*e); az([u(9), u(43)], 1.9)
        for d, l in ((17, 7), (26, 11), (35, 6.6)): [az([u(d, s*1), u(d+l*.62, s*l)], 1.5) for s in (-1, 1)]
        B(ice).add(tr(prism(Polygon([u(47.4), u(42.4, 3.4), u(37.6), u(42.4, -3.4)]), 0, 4, 1.2), x, y, z+4.4), '#e6f8ff'); b = a+math.pi/6; B(ice).add(tr(prism(Polygon([(math.cos(b)*22, math.sin(b)*22), (math.cos(b+.2)*15.5, math.sin(b+.2)*15.5), (math.cos(b)*10, math.sin(b)*10), (math.cos(b-.2)*15.5, math.sin(b-.2)*15.5)]), 0, 3, .9), x, y, z+4.4), '#8fd0f4')
        B(metal(), True).add(tr(ball(1.7, 10), x+math.cos(b)*42, y+math.sin(b)*42, z+5), '#d7e2ee')
    B(ice).add(tr(prism(circle(0, 0, 8, 6), 0, 5, 1.8), x, y, z+4.4), '#ffffff'); luz(x, y, 120, '150,220,255', .14)
    for a, d, r, s, l in ((2.5, 104, 34, .2, 1.5), (2.05, 86, 20, .2, 1.3), (-.5, 108, 30, .22, 1.5), (-.15, 92, 15, .24, 1.2), (4.0, 112, 26, .24, 1.4), (1.1, 116, 22, .24, 1.3)): monton(x+math.cos(a)*d, y+math.sin(a)*d, r, z-1, s, l, a+math.pi/2)
    for i in range(16): a, d = R_.uniform(0, TAU), R_.uniform(58, 118); B(NV(), True).add(tr((ball(1, 10)[0]*np.array([R_.uniform(3, 8), R_.uniform(2.4, 5), 1.6]), ball(1, 10)[1]), x+math.cos(a)*d, y+math.sin(a)*d, z+3, rot=R_.uniform(0, 3)), '#eaf2fc')
if __name__ == '__main__': correr('nieve', [vias, muro, castillo, lago_, aldea, rojo, termas, cueva, arroyo, lenadores, menhires, rincones, mas_alla, pinar, suelo_, ascuas, plazuela], {'piezas': piezas, 'copon': copon})
