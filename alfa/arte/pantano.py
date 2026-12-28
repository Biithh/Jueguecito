"""Pantano (3200×3200): manglar inmenso con su aldea de palafitos y pasarelas, templo hundido con serpiente de piedra, molino de agua, cementerio de barcas, géiseres de lodo
y arboleda de sauces con luciérnagas. Diseño propio. python pantano.py salida.png [escala] [muestras] [caja] · … piezas"""
from mapa import *
C = (1600, 1560); TEM = (2520, 700); BAR = (640, 700); LOD = (700, 2460); MOL = (2540, 2460); SAU = (1560, 2740)
SITIOS = [(*C, 470), (*TEM, 420), (*BAR, 400), (*LOD, 400), (*MOL, 400), (*SAU, 300)]
HID = (1230, 230); BRU = (1960, 930); RAN = (2280, 200); TOR = (2985, 2250); CAR = (1885, 2420); SET = (700, 1490); TOT = (1235, 2190)   # rincones: hidroavión, casa de la curandera, orquesta de ranas, tortuga jardín, plantas carnívoras, aldea de setas y tótems
RIN = [(*HID, 225), (*BRU, 200), (*RAN, 215), (*TOR, 205), (*CAR, 190), (*SET, 215), (*TOT, 190)]; SITIOS += RIN
def hf(X, Y):
    k = np.ones(np.shape(X))
    for x, y, r in SITIOS: k = np.minimum(k, .1+.9*sm((np.hypot(X-x, Y-y)-r*.85)/(r*.4)))
    return (15*fnoise(X, Y, .0034, 61, 3)+4*fnoise(X, Y, .022, 62, 3))*k
mundo(3200, lambda X, Y: hf2(X, Y)); M.sol = dict(sun=3.0, elev=44, az=-128, warm=(1, .9, .66), sky=(.5, .68, .72), skyk=.8, soft=4)
MAD = ['#7a5a40', '#6a4c36', '#8a684a', '#5c4230']; PIE = ['#7d8a78', '#6c7a68', '#8d9a86', '#5e6b5c']; MUS = ['#4f7a34', '#6b9a3f', '#3a6030', '#9ab84a']; SAL = ('#1f4a26', '#3f7a34', '#7aa848', '#c0d070')
def cap(P_, w): return suave(LineString(P_)).buffer(w)
CAL = {k: suave(LineString(v)) for k, v in dict(ne=[(2166, 1424), (2196, 1290), (2250, 1130), (2400, 980)], no=[(1080, 1580), (1062, 1420), (1010, 1210), (840, 960)], so=[(1080, 1584), (1050, 1760), (1020, 1980), (850, 2230)], se=[(1602, 1948), (1740, 2062), (2060, 2100), (2360, 2206), (2492, 2300), (2540, 2420), (2510, 2540), (2420, 2556)], s=[(1600, 1928), (1560, 2200), (1590, 2380), (1560, 2650)], n=[(1600, 1192), (1640, 880), (1590, 620), (1620, 330), (1590, 120), (1600, -30)], hi=[(1580, 270), (1500, 300), (1425, 330)], br=[(1660, 900), (1760, 930), (1850, 980)], ra=[(1650, 330), (1850, 330), (2010, 290), (2100, 262)], cr=[(1600, 2370), (1690, 2410), (1760, 2425)], st=[(1060, 1480), (950, 1470), (850, 1490)], tt=[(1560, 2200), (1450, 2185), (1350, 2190)], tr=[(2800, 2170), (2850, 2190), (2880, 2215)]).items()}
ORO = unary_union(list(CAL.values()))
def charca(x, y, r, sd, a=1): R = random.Random(sd); return irreg(shapely.affinity.scale(unary_union([Point(x, y).buffer(r)]+[Point(x+math.cos(q)*r*.7, y+math.sin(q)*r*.6).buffer(r*R.uniform(.4, .66)) for q in (R.uniform(0, 2), R.uniform(2, 4), R.uniform(4, 6))]).buffer(-20).buffer(20), a, 1/a), -14, 22, sd, 54)
CH = [charca(1600, 1560, 330, 3, 1.05), charca(640, 700, 250, 5, 1.1), charca(2520, 720, 270, 7), charca(1120, 640, 110, 8), charca(2080, 520, 110, 9, 1.2), charca(330, 1560, 170, 10, .8), charca(2880, 1560, 170, 11, .8), charca(1160, 2500, 120, 13), charca(2060, 2760, 130, 14, 1.2), charca(330, 2920, 120, 15), charca(2960, 2960, 120, 16), charca(2960, 280, 110, 17), charca(240, 260, 110, 18), charca(*HID, 150, 19, 1.12), charca(*RAN, 128, 20, 1.15)]
RIO = suave(LineString([(2360, 1560), (2480, 1800), (2640, 2060), (2660, 2300), (2620, 2560), (2700, 2860), (2820, 3240)])).buffer(62); ENL = suave(LineString([(1880, 1560), (2100, 1500), (2360, 1560)])).buffer(56)
# terreno encharcado: donde manda la mancha, el suelo baja a una cota fija y encima va una lámina de agua somera que se cruza andando (ni choca ni frena)
Z_AG = -3.2
def _mancha():
    from scipy.ndimage import map_coordinates
    q = np.arange(-40, 3241, 8.); X, Y = np.meshgrid(q, q); NO = unary_union([ORO.buffer(36)]+CH+[RIO, ENL]+[Point(a, b).buffer(r*.94) for a, b, r in SITIOS]); d = shapely.distance(NO, shapely.points(X, Y))
    n = fnoise(X, Y, .0056, 88, 3)+.22*fnoise(X, Y, .024, 89, 2)-.03; w = np.clip(n/.3, -1, 1)*1.-np.clip(1-(d-16)/60, 0, 1)*1.4; w[(X < 26) | (Y < 26) | (X > 3174) | (Y > 3174)] = -1   # >0 dentro
    for a, b, r, k in ((1672, 78, 52, 1.7), (1892, 236, 62, 1.7), (1880, 60, 40, 1.1), (1705, 262, 40, 1.2)): w = w-k*np.exp(-((X-a)**2+(Y-b)**2)/r**2)   # la charca del norte, con forma de riñón y no de cuadro
    return lambda A, B_: map_coordinates(w, [(np.ravel(B_)+40)/8, (np.ravel(A)+40)/8], order=1, mode='nearest').reshape(np.shape(A))
MAN = _mancha()
def hf2(X, Y):
    X, Y = np.asarray(X, float), np.asarray(Y, float); m = MAN(X, Y); r = sm((m+.75)/.55); return hf(X, Y)*(1-r)+r*(3.5-14*sm((m+.12)/.5))
def encharcado():
    w = bpy.data.materials.new('somera'); w.use_nodes = True; b = w.node_tree.nodes['Principled BSDF']; N_, L_ = w.node_tree.nodes, w.node_tree.links; b.inputs['Base Color'].default_value = (*lin('#2c9f8e'), 1); b.inputs['Roughness'].default_value = .12; b.inputs['Alpha'].default_value = .42; b.inputs['Coat Weight'].default_value = 0; b.inputs['Specular IOR Level'].default_value = .3
    z = N_.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = 4; g_ = N_.new('ShaderNodeNewGeometry'); L_.new(g_.outputs['Position'], z.inputs['Vector']); bp = N_.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .25; bp.inputs['Distance'].default_value = .05; L_.new(z.outputs['Fac'], bp.inputs['Height']); L_.new(bp.outputs[0], b.inputs['Normal']); MATS['somera'] = w
    q = np.arange(0, 3200, 16.); X, Y = np.meshgrid(q+8, q+8); m = MAN(X, Y) > -.2; reg = unary_union([sbox(x-8.1, y-8.1, x+8.1, y+8.1) for x, y in zip(X[m], Y[m])]); encharcado.reg = reg
    for x, y in zip(X[m], Y[m]): B(w).add((np.array([(x-8, y-8, Z_AG), (x+8, y-8, Z_AG), (x+8, y+8, Z_AG), (x-8, y+8, Z_AG)]), [[0, 1, 2, 3]]), '#ffffff')
    den = lambda a, b_, c, d_: (lambda A, B_, V: (A[(V > c) & (V < d_)], B_[(V > c) & (V < d_)]))(a, b_, MAN(a, b_)); PX = lambda k: (NR.uniform(30, 3170, k), NR.uniform(30, 3170, k)); libre = lambda x, y, r: all(math.hypot(x-a, y-c) > r+s for a, c, s in M_SOL)
    AG_ = unary_union(CH+[RIO, ENL]+PAS+[ORO.buffer(20), sbox(2100, 2320, 2660, 2760)]+[Point(a, b).buffer(q*.8) for a, b, q in SITIOS]).buffer(46); shapely.prepare(AG_); M_SOL = [tuple(s) for s in DATA['sol']]
    x, y = den(*PX(5200), .0, .75); n = fnoise(x, y, .012, 93, 2) > -.05; briznas(unary_union([Point(a, c).buffer(RNG.uniform(7, 17), 6) for a, c in zip(x[n], y[n]) if not AG_.contains(Point(a, c))]).buffer(0), .11, ('#3f6a2c', '#86ac46', '#c4cc6a'), (15, 30), 2.4)   # junqueras de hoja larga que asoman del agua
    x, y = den(*PX(30000), -.14, -.02); matas(x, y, 16, ['#6f9a3c', '#9ab44e', '#54803a'], k=9, alto=1.5)   # la orilla, más verde
    x, y = den(*PX(60000), .22, 9); n = fnoise(x, y, .02, 92, 2) > .12; x, y = x[n][:7000], y[n][:7000]; [B(leaf()).add(tr(cyl(RNG.uniform(1.3, 3.2), .7, 7, .2), a, c, Z_AG+RNG.uniform(.1, 1.1)), pick(['#9ac850', '#b4d862', '#76a844'])) for a, c in zip(x, y)]   # lentejas
    x, y = den(*PX(4000), .3, 9)
    for a, c in list(zip(x, y))[:90]:
        s = RNG.uniform(8, 15); f = RNG.uniform(0, 6); c1 = pick(['#5f9a3a', '#7ab044', '#8fbf4f']); B(leaf()).add(tr(prism([(0, 0)]+[(math.cos(f+u)*s, math.sin(f+u)*s) for u in np.linspace(.26, TAU-.26, 20)], 0, 1.6, .4), a, c, Z_AG+1.2+RNG.uniform(0, .8)), c1)
        if RNG.random() < .28: loto(a, c, Z_AG+3.6, RNG.uniform(7, 10))
    x, y = den(*PX(5000), -.42, -.12); hechas = []
    for a, c in zip(x, y):   # corros de setas que alumbran, en la orilla
        if len(hechas) >= 34: break
        if any(math.hypot(a-u, c-v) < 230 for u, v in hechas) or not libre(a, c, 26) or AG_.contains(Point(a, c)): continue
        hechas.append((a, c)); tono = RNG.choice([('#4ff0d0', '90,255,220'), ('#7ab8ff', '130,190,255'), ('#c08aff', '190,140,255')])
        for i in range(RNG.randint(5, 8)):
            f, d = RNG.uniform(0, TAU), RNG.uniform(4, 27); s = RNG.uniform(4.5, 10); u, v = a+math.cos(f)*d, c+math.sin(f)*d; h = gz(u, v); B(gloss(), True).add(tr(lathe([(s*.3, 0), (s*.22, s*1.1)], 9), u, v, h), '#d8f4ea'); B(glow(.9), True).add(tr(lathe([(s, 0), (s*.94, s*.3), (s*.58, s*.66), (.4, s*.8)], 20), u, v, h+s), mix(tono[0], '#ffffff', RNG.uniform(0, .2))); [B(glow(2), True).add(tr(ball(s*.13, 7), u+math.cos(q)*s*.55, v+math.sin(q)*s*.55, h+s*1.66), '#f4fffb') for q in (f, f+2.1, f+4.2)]
        luz(a, c, 120, tono[1], .22); lamp(a, c, 34, tono[0], 2.4, 5)
    x, y = den(*PX(3000), .12, 9); k = 0
    for a, c in zip(x, y):   # piedras planas y raíces que salen del agua
        if k >= 70 or not libre(a, c, 20): continue
        k += 1; B(stone()).add(tr(rock(RNG.uniform(8, 17), .34), a, c, Z_AG-2.5, rot=RNG.uniform(0, 6)), pick(PIE, .08))
def pasarela(x0, y0, x1, y1, w=54, z=8):   # tablas sobre pilotes, con cuerdas y farolillos
    a = math.atan2(y1-y0, x1-x0); L = math.hypot(x1-x0, y1-y0); n = int(L/11.5)
    def en():
        for i in range(n+1): B(wood()).add(tr(cbox(10.4, w+RNG.uniform(-6, 5), 5, 1.2), i*L/n, RNG.uniform(-2, 2), z+RNG.uniform(-.8, .8), rot=RNG.uniform(-.04, .04)), pick(MAD, .1))
        for s in (-1, 1):
            m = max(1, int(L/62))
            for i in range(m+1): B(wood(), True).add(tr(cyl(5, 30, 10, 1.5), i*L/m, s*(w/2+2), -8), pick(MAD))
            for i in range(m): u, v = i*L/m, (i+1)*L/m; B(cloth(), True).add(tube([(u, s*(w/2+2), 20), ((u+v)/2, s*(w/2+3), 13), (v, s*(w/2+2), 20)], 1.5, 6), '#d9c48f')
    grupo(en, x0, y0, 0, a); return LineString([(x0, y0), (x1, y1)]).buffer(w/2+4, cap_style=2)
PAS = []
def aguas():
    x, y = C; isla = irreg(Point(x, y).buffer(150), -8, 12, 3, 30); aguas.isla = isla
    T = [(x, y-385, x, y-128), (x, y+128, x, y+385), (x-520, y+20, x-128, y+20), (x+128, y-20, x+300, y-20), (x+300, y-20, x+560, y-130), (BAR[0]+10, BAR[1]+10, BAR[0]+210, BAR[1]+230), (TEM[0]-250, TEM[1]+260, TEM[0]-96, TEM[1]+96), (2380, 1880, 2620, 1800), (2520, 2170, 2790, 2170), (2540, 2720, 2790, 2690), (HID[0]+196, HID[1]+104, HID[0]+66, HID[1]+40)]
    PAS.extend(pasarela(*t) for t in T); pu = unary_union(PAS+[Point(BAR).buffer(66), Point(TEM).buffer(152), isla, Point(x+300, y-20).buffer(40)])
    B(wood()).add(tr(cyl(42, 7, 9, 2), x+300, y-20, 5), '#7a5a40'); g = unary_union(CH+[RIO, ENL]).difference(isla).difference(Point(TEM).buffer(140)).intersection(sbox(-20, -20, 3220, 3220)); aguas.g = g; w = water('pantano', '#12382c', '#4f8a56', '#cfe6a0', scale=1.5, wave=.28)
    lago(g, w, 'agua', orilla=['#5a5f48', '#4c523e', '#6b6f54'], corte=20, puentes=pu, prof=70, s=(7, 16)); L = g.buffer(-20); n = 0
    while n < 330:   # nenúfares gigantes, lotos y lentejas de agua
        c = RNG.choice(polys(L)); a0, b0, a1, b1 = c.bounds; px, py = RNG.uniform(a0, a1), RNG.uniform(b0, b1); n += 1
        if not c.contains(Point(px, py)) or any(p.distance(Point(px, py)) < 26 for p in PAS) : continue
        for _ in range(RNG.randint(1, 4)):
            q = RNG.uniform(8, 22); X, Y = px+RNG.uniform(-26, 26), py+RNG.uniform(-22, 22)
            if not L.contains(Point(X, Y)): continue
            a = RNG.uniform(0, 6); c1 = pick(['#5f9a3a', '#7ab044', '#4a8238', '#8fbf4f']); B(leaf()).add(tr(prism([(0, 0)]+[(math.cos(a+t)*q, math.sin(a+t)*q) for t in np.linspace(.26, TAU-.26, 22)], 0, 1.8, .5), X, Y, -8+RNG.uniform(0, 1)), c1); [B(leaf(), True).add(tube([(X, Y, -6), (X+math.cos(a+t)*q*.86, Y+math.sin(a+t)*q*.86, -6)], .5, 4), mix(c1, lin('#d8f08a'), .4)) for t in np.linspace(.6, TAU-.6, 7)]
        if RNG.random() < .3: loto(px, py, -5, RNG.uniform(8, 13))
    for _ in range(3600):
        c = RNG.choice(polys(L)); a0, b0, a1, b1 = c.bounds; px, py = RNG.uniform(a0, a1), RNG.uniform(b0, b1)
        if fnoise(np.array([px]), np.array([py]), .016, 77, 2)[0] > .12 and c.contains(Point(px, py)): B(leaf()).add(tr(cyl(RNG.uniform(1.4, 3), .8, 7, .2), px, py, -8+RNG.uniform(0, .9)), pick(['#8fbf4f', '#a8d05a', '#6fa03f']))
    E = g.buffer(15)
    for h in polys(E):   # juncos y espadañas en la orilla
        for i in range(int(h.exterior.length/46)):
            p = h.exterior.interpolate(i*46+RNG.uniform(-14, 14))
            if ORO.distance(p) < 48 or pu.distance(p) < 26: continue
            matas(p.x+NR.normal(0, 10, 5), p.y+NR.normal(0, 8, 5), RNG.uniform(17, 26), ['#5f7f34', '#8a9a44', '#43662f', '#a8ac56'], k=9, alto=2.3)
            if RNG.random() < .4: [(B(leaf(), True).add(tubo([(p.x+a, p.y+b, 0), (p.x+a*1.6, p.y+b*1.6, 34), (p.x+a*2.4, p.y+b*2.3, 52)], 1.2, 5), '#7a8a3a'), B(cloth(), True).add(tubo([(p.x+a*2.4, p.y+b*2.3, 50), (p.x+a*3.3, p.y+b*3.1, 66)], 3.4, 8), '#6b3f22')) for a, b in [(RNG.uniform(-6, 6), RNG.uniform(-6, 6)) for _ in range(3)]]
def loto(x, y, z, s, c=None):
    c = c or RNG.choice(['#ff9ac8', '#ffd0e6', '#fff0f6', '#e8a0ff'])
    for k, (m, r, h) in enumerate([(9, 1, .25), (8, .74, .55), (6, .48, .85)]):
        for i in range(m): a = i*TAU/m+k*.35; B(cloth(), True).add((np.array([(x, y, z), (x+math.cos(a-.24)*s*r*.62, y+math.sin(a-.24)*s*r*.62, z+s*h*.5), (x+math.cos(a)*s*r*1.15, y+math.sin(a)*s*r*1.15, z+s*h), (x+math.cos(a+.24)*s*r*.62, y+math.sin(a+.24)*s*r*.62, z+s*h*.5)]), [[0, 1, 2, 3]]), jit(mix(c, lin('#ffffff'), k*.18), .04))
    B(glow(1.2), True).add(tr(ball(s*.2, 8), x, y, z+s*.5), '#ffe07a')
def raiz(x, y, a, L, r, z0=26, cols=MAD):   # raíz de mangle que arquea y se hunde
    P_ = [(x, y, z0)]; q = a
    for i in range(1, 8): t = i/7; q += RNG.uniform(-.22, .22); P_.append((P_[-1][0]+math.cos(q)*L/7, P_[-1][1]+math.sin(q)*L/7, z0*(1-t)**.7*(1+.7*math.sin(t*math.pi))-t*12))
    B(corteza(), True).add(tube(P_, r, 10, r*.3), pick(cols)); return P_
def corteza(): return mat('corteza', .9, noise=.34, nscale=5, bump=.9, bscale=16, ao=.8)
def casita(x, y, w, d, rot, c, z=20):   # palafito: tarima, paredes de tabla, tejado de hojas, balcón y farol
    def en():
        [B(wood(), True).add(tr(cyl(6, 34, 10, 1), a*w*.46, b*d*.46, -16), pick(MAD)) for a in (-1, 1) for b in (-1, 1)]; [B(wood()).add(tr(cbox(10.4, d+28, 5, 1), -w/2-9+i*11, 5, 14), pick(MAD, .1)) for i in range(int((w+20)/11)+1)]
        [B(wood()).add(tr(cbox(w-8, d-14, 9, 1), 0, -5, 19+k*8.6), pick(['#9a7a54', '#8a6b48', '#a88a60'], .08)) for k in range(4)]; n = 7
        for s in (-1, 1):   # tejado de palma por hiladas
            for k in range(n):
                t = k/n; yy = -5+s*(d/2+6)*(1-t); zz = 52+34*t; m = int((w+18)/9)
                for i in range(m): xx = -w/2-9+(i+.5)*(w+18)/m+RNG.uniform(-2, 2); L = d/2/n*2.1+RNG.uniform(-2, 4); B(leaf(), True).add((np.array([(xx-5.4, yy-s*L*.7, zz+7), (xx+5.4, yy-s*L*.7, zz+7), (xx+4, yy+s*L*.5, zz-2), (xx+RNG.uniform(-2, 2), yy+s*L*.72, zz-4), (xx-4, yy+s*L*.5, zz-2)]), [[0, 1, 2, 3, 4] if s > 0 else [4, 3, 2, 1, 0]]), pick(c, .12))
        B(wood(), True).add(tube([(-w/2-12, -5, 89), (w/2+12, -5, 89)], 4.6, 9), '#6a4c36'); [B(cloth(), True).add(tr(tr(torus(5.6, 1.3, 14, 6), 0, 0, 0, tilt=('Y', math.pi/2)), -w/2+i*w/4, -5, 89), '#d9c48f') for i in range(5)]
        B(wood()).add(tr(cbox(18, 3, 26, 1), 0, d/2-10, 19), '#4a3426'); [B(glow(3)).add(tr(cbox(12, 2.4, 11, 1), s*w*.3, d/2-10, 30), '#ffc05a') for s in (-1, 1)]
    grupo(en, x, y, z-18, rot); solcaja(x, y, w+16, d+18, rot); p = (x-math.sin(rot)*(d/2+18), y+math.cos(rot)*(d/2+18)); lamp(*p, 50, '#ffbe6a', 5, 6); luz(*p, 130, '255,195,110', .2)
def aldea():
    x, y = C; z = 6
    # el gran mangle: tronco trenzado con raíces enormes; la copa va aparte y se abre al pasar
    for i in range(16): a = i*TAU/16+RNG.uniform(-.12, .12); raiz(x+math.cos(a)*30, y+math.sin(a)*30, a, RNG.uniform(110, 175), RNG.uniform(9, 15), 34) if min(abs((a-g+math.pi) % TAU-math.pi) for g in (0, math.pi/2, math.pi, -math.pi/2)) > .26 else None
    for i in range(9): a = i*TAU/9; B(corteza(), True).add(tubo([(x+math.cos(a)*34, y+math.sin(a)*34, 0), (x+math.cos(a+.5)*25, y+math.sin(a+.5)*25, 44), (x+math.cos(a+1.1)*22, y+math.sin(a+1.1)*22, 100)], 17, 14, 11), pick(MAD))
    sol(x, y, 48); DATA['copon'] = [x, y]
    P_ = [(x-250, y-190, 96, 80, .35, ['#8a9a4a', '#7a8a3f', '#a0ac5a']), (x+235, y-215, 92, 78, -.3, ['#b0a05a', '#9a8a4a', '#c2b46c']), (x-245, y+215, 94, 80, -.28, ['#a88a4a', '#93783f', '#bd9f5a']), (x+215, y+205, 98, 82, .3, ['#7a9a5a', '#6a8a4c', '#90ae6c'])]
    for a, b, w, d, r, c in P_: casita(a, b, w, d, r, c)
    for (ax, ay), (bx, by) in [((x-250, y-140), (x-130, y-60)), ((x+235, y-165), (x+130, y-64)), ((x-240, y+150), (x-128, y+62)), ((x+215, y+140), (x+122, y+66))]: PAS.append(pasarela(ax, ay, bx, by, 44, 6))
    [poste(x+a, y+b, 50) for a, b in [(-38, -300), (38, 300), (-330, 60), (90, -128), (-96, 120), (330, -62)]]; [guirnalda(x+a, y+b, x+c, y+d, 60, cols=('#ffd98a', '#9affc0', '#ffb06a'), n=12) for a, b, c, d in [(-205, -150, 200, -170), (-200, 175, 180, 165), (-215, -140, -205, 165)]]
    for a, b, r, c in [(112, 262, .5, '#8a4f3a'), (-300, -330, 2.2, '#4f6f8a'), (-138, 250, -.4, '#7a8a4a'), (262, 62, 1.2, '#8a6a3a')]: barca(x+a, y+b, r, c)
    [barril(x+a, y+b, 13) for a, b in [(60, -34), (40, -58), (-58, -40)]]; [caja(x+a, y+b, 26, .3) for a, b in [(-54, 46), (50, 52)]]   # pegados al tronco: así queda libre la vuelta al árbol y las cuatro salidas
def barca(x, y, rot, c, rota=False, z=-8, s=1):   # barca de tablas con remos y red
    agua_ = unary_union(CH+[RIO, ENL]).contains(shapely.affinity.rotate(sbox(x-50, y-18, x+50, y+18), rot, use_radians=True)); z = -3 if agua_ else gz(x, y)+2   # a flote o varada en la orilla, nunca hundida en la hierba
    def en():
        V, F = [], []; n = 15
        for i in range(n): t = i/(n-1)*2-1; w = 24*(1-abs(t)**2.6)+1.5; e = 9*abs(t)**2; V += [(t*62, -w, 17+e), (t*60, -w*.62, 4+e*.6), (t*60, w*.62, 4+e*.6), (t*62, w, 17+e)]
        for i in range(n-1): a = i*4; F += [[a, a+4, a+5, a+1], [a+1, a+5, a+6, a+2], [a+2, a+6, a+7, a+3]]
        B(wood(), True).add((np.array(V), F), c); B(wood(), True).add((np.array(V)*[1, 1.04, 1]-[0, 0, 1], [f[::-1] for f in F]), c); [B(wood(), True).add(tubo([(t*62, s_*(24*(1-abs(t)**2.6)+1.5), 18+9*t*t) for t in np.linspace(-1, 1, 15)], 2.3, 7), mix(c, lin('#ffffff'), .25)) for s_ in (-1, 1)]
        [B(wood()).add(tr(cbox(9, 38, 3, 1), a, 0, 12), '#b89468') for a in ((-24, 20) if not rota else (20,))]; [B(wood(), True).add(tubo([(a*8, s_*8, 17), (a*8+16, s_*36, 15)], 1.6, 7), '#c9a472') for a, s_ in ((1, 1), (1, -1)) if not rota]; [B(wood()).add(tr(cbox(10, 5, 1.6, .5), 26, s_*42, 13, rot=s_*1.05), '#c9a472') for s_ in (1, -1) if not rota]
        [B(wood()).add(tr(cbox(RNG.uniform(62, 92), 7.4, 2, .7), RNG.uniform(-5, 5), k*8, 6.4), mix(c, lin('#c8a878'), .28+.12*(k % 2))) for k in (-1, 0, 1)]   # tablas del fondo
        if rota: B(soil()).add(tr(prism(irreg(Point(-20, 2).buffer(15), -5, 5, 4, 8), 0, 1, .2), 0, 0, 9), '#1c2a20'); [bush(a, b, 9, 10, cols=SAL, leafs=4) for a, b in [(-34, 8), (8, -12), (34, 4)]]
    grupo(en, x, y, z, rot, s); solcaja(x, y, 118*s, 46*s, rot, 1) if z > -5 else None
def templo():   # templo hundido: escalinata cuadrada, serpiente de piedra enroscada y llama verde
    x, y = TEM; z = -10
    for i in range(5):
        s0 = 146-i*21; s1 = s0-21; R = sbox(x-s0, y-s0, x+s0, y+s0).difference(sbox(x-s1+2, y-s1+2, x+s1-2, y+s1-2)); ashlar(R, 21, 30, 46, z, 14, PIE, b=2.4, gap=2) if i else ashlar(R, 21, 34, 50, z, 14, PIE, b=2.4, gap=2); z += 9
    B(stone()).add(prism(sbox(x-62, y-62, x+62, y+62), z-20, z+2, 3), '#7d8a78'); [B(stone()).add(tr(cbox(29, 29, 5, 2), x+i*31, y+j*31, z), pick(PIE, .1)) for i in (-1.5, -.5, .5, 1.5) for j in (-1.5, -.5, .5, 1.5)]
    n = 130; P_ = []
    for i in range(n): t = i/(n-1); a = 2.2+t*TAU*2.3; r = 92-66*t; P_.append((x+math.cos(a)*r, y+math.sin(a)*r, z+16+t*46+(18*max(0, t-.86)/.14)))
    E = mat('serpiente', .7, noise=.22, nscale=5, bump=.8, bscale=14, ao=.8); [B(E, True).add(tube(P_[i:i+2], (4+17*min(1, i/40))*(1 if i % 5 else 1.07), 16), pick(['#8fa08a', '#9aac92']) if i % 5 else '#6f8a5a') for i in range(n-1)]
    hx, hy, hz = P_[-1]; ha = math.atan2(P_[-1][1]-P_[-3][1], P_[-1][0]-P_[-3][0]); grupo(lambda: [B(E, True).add(tr((ball(1, 20)[0]*np.array(s), ball(1, 20)[1]), *p), c) for s, p, c in [((30, 22, 15), (16, 0, 0), '#9aac92'), ((18, 15, 10), (38, 0, -2), '#a5b69c'), ((8, 6, 5), (24, 13, 11), '#7a8f70'), ((8, 6, 5), (24, -13, 11), '#7a8f70')]]+[B(glow(4), True).add(tr(ball(3.6, 10), 28, s*15, 13), '#7dffb0') for s in (-1, 1)], hx, hy, hz, ha)
    lamp(x, y+50, z+90, '#6dffb0', 12, 16); luz(x, y, 260, '110,255,180', .2); sol(x, y, 104); sol(x, y, 70)
    for a, b in [(-126, -126), (126, -126), (-126, 126), (126, 126)]:
        h = RNG.choice([3, 4, 5]); [ringstones(x+a, y+b, 0, 17, 5, -6+k*13, 12.4, PIE, off=k*.4) for k in range(h)]; B(stone()).add(tr(cbox(42, 42, 8, 3), x+a, y+b, -6+h*13), pick(PIE)); sol(x+a, y+b, 21); B(metal(), True).add(tr(lathe([(8, 0), (15, 6), (13, 9)], 14), x+a, y+b, 2+h*13), '#4a5a4a'); B(glow(5), True).add(tr(lathe([(9, 0), (6, 8), (.4, 18)], 9), x+a, y+b, 9+h*13), '#7dffb0'); lamp(x+a, y+b+8, 40+h*13, '#6dffb0', 4, 5); DATA['fuego'].append([x+a, y+b, 9]); luz(x+a, y+b, 120, '110,255,180', .4)
    for _ in range(46): a = RNG.uniform(0, TAU); d = RNG.uniform(60, 200); matas(np.array([x+math.cos(a)*d]), np.array([y+math.sin(a)*d]), 9, MUS, k=7) if d > 150 else B(leaf(), True).add(tr((ball(1, 12)[0]*np.array([RNG.uniform(6, 13), RNG.uniform(5, 10), 3]), ball(1, 12)[1]), x+math.cos(a)*d, y+math.sin(a)*d, z-2-max(0, (d-60)*.42)), pick(MUS))
    for i in range(9): a = RNG.uniform(0, TAU); d = RNG.uniform(290, 400); xx, yy = x+math.cos(a)*d, y+math.sin(a)*d; (B(stone()).add(tr(tr(cyl(17, 62, 12, 2), 0, 0, 0, tilt=('X', 1.5)), xx, yy, gz(xx, yy)+14, rot=RNG.uniform(0, 6)), pick(PIE)), sol(xx, yy, 26)) if ORO.distance(Point(xx, yy)) > 60 and aguas.g.distance(Point(xx, yy)) > 40 else None
def barcas():   # cementerio de barcas y barco grande partido, con su islote y un faro viejo
    x, y = BAR; irr = irreg(Point(x, y).buffer(70), -6, 8, 9, 24); terrain(x-110, y-110, x+110, y+110, 3.5, lambda X, Y: 9-44*sm(np.hypot(X-x, Y-y)/(98+22*fnoise(X, Y, .03, 9, 2))), lambda X, Y, Z: ramp(np.clip(.5+.5*fnoise(X, Y, .06, 4, 2), 0, 1), [(0, '#5f5a3c'), (1, '#8a8456')]), mask=lambda X, Y: np.hypot(X-x, Y-y) < 108)
    [ringstones(x-14, y-14, 0, 32-k*1.6, 10, 4+k*15, 14.4, ['#e8e0cc', '#d8cfb8'] if k % 2 else ['#b8503a', '#a84430'], off=k*.4) for k in range(7)]; B(wood()).add(tr(cyl(30, 5, 14, 1.5), x-14, y-14, 109), '#5c4230'); B(glow(5), True).add(tr(cyl(11, 16, 12, 2), x-14, y-14, 114), '#ffe08a'); coneroof(x-14, y-14, 24, 130, 26, ['#4a5f6b', '#3f525c'], tip='#c9a24a', ball_r=4); lamp(x-14, y+20, 140, '#ffdf8a', 14, 10); luz(x-14, y-14, 260, '255,225,140', .25); sol(x-14, y-14, 34); barcas.faro = (x-14, y-14)
    for a, b, r, c, k in [(-140, -120, .7, '#6b5a4a', 1), (150, -100, 2.1, '#5a5f4c', 1), (-150, 90, -.5, '#7a5a44', 1), (60, 150, 1.4, '#4f5a5a', 1), (-40, -190, .1, '#6a4c3a', 0), (-330, -240, .9, '#7a5a40', 1), (330, 40, -.7, '#6b5a4a', 1), (-290, 270, 2.6, '#5a6a5a', 1)]: barca(x+a, y+b, r, c, bool(k), gz(x+a, y+b)+1 if abs(a) > 280 else -10, 1.15)
    def casco():   # costillar de un barco grande varado
        B(wood(), True).add(tubo([(-150, 0, 2), (-60, 0, 0), (60, 0, 2), (150, 0, 14), (178, 0, 34)], 7, 10), '#5c4230')
        for i in range(12): t = -130+i*24; w = 54*(1-abs(t/165)**2.4); [B(wood(), True).add(tubo([(t, 0, 3), (t, s*w*.7, 7), (t+2, s*w, 26), (t+3, s*w*.94, 44)], 4.4, 8, 3), pick(MAD)) for s in (-1, 1) if RNG.random() < .9]
        for s in (-1, 1): [B(wood()).add(tr(cbox(RNG.uniform(46, 90), 8, 5, 1), RNG.uniform(-90, 90), s*(50-k*3), 22+k*9, rot=RNG.uniform(-.06, .06)), pick(MAD)) for k in range(3)]
        B(wood(), True).add(tubo([(-20, 6, 8), (-60, 60, 14), (-96, 120, 12)], 6.4, 10, 4), '#7a5a40'); B(cloth(), True).add((np.array([(-40, 34, 16), (-94, 116, 14), (-40, 130, 6), (4, 84, 6)]), [[0, 1, 2, 3][::-1]]), '#c9bf9f')
    grupo(casco, x+130, y+330, gz(x+130, y+330), -.35, 1.0); solcaja(x+130, y+330, 310, 96, -.35, 1); [barril(x+a, y+b, 14) for a, b in [(-40, 290), (-66, 306), (300, 300)]]; [caja(x+a, y+b, 28, r) for a, b, r in [(-30, 340, .4), (310, 336, .1)]]
def lodo():   # géiseres de barro con terrazas
    x, y = LOD; m = water('barro', '#4a3320', '#8a6a40', '#c9a873', scale=1.4, wave=.35, rough=.18); lodo.P = []
    for a, b, r in [(0, 0, 112), (-190, -120, 66), (170, -150, 58), (190, 110, 74), (-170, 150, 80), (10, 240, 52), (-20, -250, 46), (-320, 20, 40)]:
        g = irreg(Point(x+a, y+b).buffer(r), -6, 10, int(a+b+999), 22); n = int(r*.36); lodo.P.append((x+a, y+b, r))
        for k in range(3): h = g.buffer(7+k*11); curb(h, 13, -4, 15-k*4.6, [['#c9a873', '#d8bb88'], ['#b0905c', '#c09f6a'], ['#94774a', '#a38553']][k], L=19)
        hoyo(g); pool(g.buffer(5), 5, m, 20, 5); poza(g.buffer(-5), 'cacao'); [sol(x+a+math.cos(q)*r*.55, y+b+math.sin(q)*r*.55, r*.5) for q in np.linspace(0, TAU, 7)[:-1]]; sol(x+a, y+b, r*.6); luz(x+a, y+b, r*2, '255,215,150', .15)
    [rocas([(x+math.cos(a)*d, y+math.sin(a)*d, RNG.uniform(10, 24))], ['#a38553', '#8a7048', '#b89a64']) for a, d in [(RNG.uniform(0, TAU), RNG.uniform(290, 390)) for _ in range(16)] if ORO.distance(Point(x+math.cos(a)*d, y+math.sin(a)*d)) > 60]
def molino():   # molino de agua junto al río
    x, y = MOL; X, Y = x-130, y-20
    for k in range(5): m = sbox(X-70, Y-60, X+70, Y+60); ashlar(m.difference(m.buffer(-16, join_style=2)), 16, 24, 38, k*13, 12.4, PIE)
    gable(X-70, Y-60, X+70, Y+60, 64, 46, cols=('#9a5a3a', '#8a4e32', '#ac6a48', '#7a4229'), over=10, tile=13, ridge='#5c3020', walls='#8d9a86'); B(wood()).add(tr(cbox(30, 4, 40, 2), X, Y+62, 2), '#5c4230'); [B(glow(3)).add(tr(cbox(16, 3, 16, 1), X+s*42, Y+61, 24), '#ffc05a') for s in (-1, 1)]; wall(X-74, Y-64, 148, 128); lamp(X, Y+96, 50, '#ffbe6a', 6, 6); luz(X, Y+92, 150, '255,195,110', .2); molino.rueda = (x+18, y-20)
    B(wood(), True).add(tube([(X+66, y-20, 30), (x+66, y-20, 30)], 7, 10), '#5c4230'); [B(wood()).add(tr(cbox(12, 12, 40, 2), x+62, y-20+s*0, -8), '#6a4c36') for s in (0,)]
    [B(cloth(), True).add(tr((lambda g: (g[0]*np.array([1.3, .9, .7]), g[1]))(ball(13, 14)), X+a, Y+b, gz(X, Y)+8), pick(['#d9c8a0', '#c9b68c'])) for a, b in [(-60, 92), (-34, 98), (-50, 112), (-72, 108)]]; [sol(X+a, Y+b, 15) for a, b in [(-48, 100)]]; rocas([(X-282, Y+40, 20), (X-292, Y+66, 13), (X-40, Y-92, 24)], PIE)
    for j in range(4):   # arrozales en terraza
        for i in range(2): a, b = X-250+i*96+(j % 2)*10, Y-60+j*78; R = rrect(a, b, a+84, b+64, 12); curb(R.buffer(7), 8, 0, 8, ['#7a6a44', '#8a7850'], L=18); slab(R, 0, 3, '#5f8f7a', gloss(), .4); gx, gy = np.meshgrid(np.linspace(a+10, a+74, 8), np.linspace(b+10, b+54, 6)); matas(gx.ravel()+NR.normal(0, 1.4, 48), gy.ravel()+NR.normal(0, 1.4, 48), 8, ['#8fc24a', '#a8d45c', '#6fa83f'], k=8, alto=1.7)
def sauces():
    x, y = SAU
    for a, b, r in [(-150, -60, 108), (150, -90, 104), (-60, 150, 112), (190, 130, 98), (-240, 120, 92)]: copa(x+a, y+b, r, 's', int(r) % 2, trunk='#6a5a44')
    [ringstones(x, y, r0, r1, n, gz(x, y)-3, 6, PIE, off=o) for r0, r1, n, o in ((44, 70, 16, 0), (73, 100, 24, .5))]; B(stone(), True).add(tr(lathe([(34, 0), (32, 9), (16, 13), (13, 30), (26, 40), (28, 46), (23, 46), (20, 41)], 28), x, y, gz(x, y)), '#9aac92'); slab(circle(x, y, 22), gz(x, y)+40, gz(x, y)+43, '#4fc0a8', gloss(), .4); loto(x, y, gz(x, y)+44, 15, '#ffd0e6'); luz(x, y, 170, '255,200,230', .2); lamp(x, y+30, 70, '#ffd0e6', 4, 6); sol(x, y, 34); [banco(x+math.cos(a)*126, y+math.sin(a)*126, a+math.pi/2) for a in (.5, 2.6, 4.2)]
def banco(x, y, a): grupo(lambda: ([B(wood()).add(tr(cbox(66, 7, 3, 1), 0, q*8, 13), pick(MAD)) for q in (-1, 0, 1)], [B(stone()).add(tr(cbox(8, 22, 13, 2), s*24, 0, 0), '#7d8a78') for s in (-1, 1)]), x, y, gz(x, y), a); solcaja(x, y, 66, 22, a, 0)
def cl(P_, r, c, m=None, r1=None, n=9): B(m or wood(), True).add(tube(P_, r, n, r1) if r1 else tube(P_, r, n), c)
def el(x, y, z, a, b, c, col, m=None, rot=0, n=22): q = ball(1, n); B(m or gloss(), True).add(tr((q[0]*np.array([a, b, c]), q[1]), x, y, z, rot=rot), col)
def hidroavion():   # hidroavión de correo con flotadores, amarrado al muelle, sacas de cartas y bidones
    seed(2001); x, y = HID; R_, C_ = '#d8433f', '#f6ecd8'
    def av():
        for s_ in (-1, 1): B(gloss(), True).add(tr(tr(lathe([(1, -62), (9, -46), (13, -10), (12, 30), (6, 60), (1, 66)], 18), 0, 0, 0, tilt=('Y', math.pi/2)), 6, s_*34, 4), '#e8b84a'); [cl([(a, s_*34, 10), (a*.7, s_*11, 34)], 2.2, '#5a6270', metal()) for a in (-22, 26)]
        B(gloss(), True).add(tr(tr(lathe([(1, -112), (6, -100), (10, -60), (17, -14), (20, 24), (19, 50), (14, 60), (13, 62)], 24), 0, 0, 0, tilt=('Y', math.pi/2)), 0, 0, 40), R_); B(metal(), True).add(tr(tr(cyl(13, 7, 20, 2), 0, 0, 0, tilt=('Y', math.pi/2)), 58, 0, 40), '#3a3f4a')
        q = rrect(-22, -128, 24, 128, 20); B(gloss()).add(prism(q, 60, 65, 2), C_); [B(gloss()).add(prism(rrect(-22, s_*104-10, 24, s_*104+10, 4), 64.6, 66, .3), R_) for s_ in (-1, 1)]; [cl([(a, s_*70, 60), (a*.8, s_*16, 34)], 1.8, '#5a6270', metal()) for a in (-12, 14) for s_ in (-1, 1)]; B(gloss()).add(prism(star(1, 0, 13, 5.6, 5), 65, 66.4, .2), R_); [cl([(-21, k*21, 65.6), (23, k*21, 65.6)], .7, '#d8c8a8') for k in range(-4, 5)]
        B(gloss()).add(prism(rrect(-116, -40, -90, 40, 11), 44, 48, 1.6), C_); B(gloss()).add(tr(cbox(26, 4, 26, 1.6), -104, 0, 46), R_); [B(gloss()).add(prism(rrect(-116, s_*30-6, -90, s_*30+6, 4), 47.8, 48.8, .2), R_) for s_ in (-1, 1)]
        el(34, 0, 55, 15, 12, 9, '#6fb8d8', glass('#8fd0e8')); cl([(24, 0, 64), (48, 0, 62)], 1.2, '#3a3f4a', metal()); el(68, 0, 40, 6, 5, 5, '#e8b84a', gold()); B(wood()).add(tr(cbox(3, 72, 7, 2), 69, 0, 37, rot=.0), '#8a5a2b')
    grupo(av, x-20, y-10, -4, -.38, 1.12); [solcaja(x-20, y-10, a, b, -.38) for a, b in ((190, 50), (56, 270))]
    p = (x+176, y+112); [B(cloth(), True).add(tr((ball(1, 14)[0]*np.array([13, 11, 10]), ball(1, 14)[1]), p[0]+a, p[1]+b, gz(*p)+8), c) for a, b, c in ((24, 44, '#d9c8a0'), (44, 34, '#c9b68c'), (36, 58, '#d9c8a0'))]; [barril(p[0]+a, p[1]+b, 13) for a, b in ((-30, 52), (-52, 40))]; cl(cur([(x+70, y+38, 14), (x+40, y+30, 6), (x+16, y+16, 12)]), 1.6, '#e8d2a6', cloth()); poste(p[0]+66, p[1]-46, 62); [B(cloth()).add(tr(cbox(9, 6, .6, .1), p[0]+RNG.uniform(-6, 60), p[1]+RNG.uniform(16, 80), gz(*p)+4, rot=RNG.uniform(0, 6)), '#fbf6e8') for _ in range(8)]
def curandera():   # casa de la curandera sobre raíces, caldero, tendedero de hierbas y tarros de luz
    seed(2002); x, y = BRU; z = gz(x, y); casita(x+34, y-54, 116, 92, .1, ['#6f7a3a', '#5a6a34', '#8a8f4a'], z+26); [raiz(x+34+math.cos(a)*50, y-54+math.sin(a)*40, a, 74, 9, z+20) for a in np.arange(.4, 6.6, TAU/9)]
    X, Y = x-74, y+44; Z = gz(X, Y); fogata(X, Y, 25, '110,255,160'); DATA['fuego'].pop(); B(metal(), True).add(tr(lathe([(16, 0), (30, 8), (33, 22), (28, 34), (32, 38), (27, 38), (24, 32), (.3, 31)], 28), X, Y, Z+10), '#2a2e36'); slab(circle(X, Y, 25, 34), Z+42, Z+44, '#6fe08a', glow(1.1), .3); [el(X+a, Y+b, Z+44, r_, r_, r_*.7, '#b8ffc8') for a, b, r_ in ((-8, 6, 5), (10, -4, 6.4), (4, 12, 3.6), (-12, -8, 3))]; cl([(X-6, Y-2, Z+44), (X-40, Y-30, Z+66)], 2.4, '#a9753f'); luz(X, Y, 130, '120,255,160', .3); DATA['caldero'] = [X, Y]
    A, B_ = (x+20, y+104), (x+142, y+72); [cl([(*p, z), (*p, z+64)], 3.4, '#6a4c36') for p in (A, B_)]; cl([(*A, z+62), ((A[0]+B_[0])/2, (A[1]+B_[1])/2, z+54), (*B_, z+62)], 1.3, '#e8d2a6', cloth()); [sol(*p, 7) for p in (A, B_)]
    for k in range(7): t = (k+.7)/7.4; px, py = A[0]+(B_[0]-A[0])*t, A[1]+(B_[1]-A[1])*t; c = ['#6fae44', '#b06cd8', '#e0a03a', '#d8433f'][k % 4]; [B(leaf(), True).add((np.array([(px, py, z+56), (px+a-3, py+10, z+48), (px+a*1.7, py+22+RNG.uniform(-3, 4), z+42), (px+a+3, py+10, z+48)]), [[0, 1, 2, 3]]), jit(lin(c), .1)) for a in (-7, -3.5, 0, 3.5, 7)]
    B(wood()).add(tr(cbox(74, 26, 22, 2), x+66, y+34, z, rot=-.1), '#8a684a'); solcaja(x+66, y+34, 76, 28, -.1)
    for k, c in enumerate(('#7dffb0', '#ffb8f0', '#ffe07a', '#8fd8ff', '#ff9a6a')): px = x+38+k*14; py = y+37-k*1.4; el(px, py, z+28, 6, 6, 6, c, glow(1.1), n=14); B(gloss(), True).add(tr(torus(3.4, 1, 14, 6), px, py, z+33.6), '#f0fff8'); B(wood(), True).add(tr(cyl(2.8, 2, 12, .5), px, py, z+33.4), '#8a5a2b')
    [setar(x+a, y+b, q) for a, b, q in ((-140, -30, 13), (-126, -48, 9), (130, -120, 12), (-20, 128, 10), (-40, 120, 7))]; barril(x-62, y-54, 14); banco(x-112, y+96, .5); poste(x-120, y-20, 60)
def orquesta():   # orquesta de las ranas: hojas gigantes de escenario, contrabajo, tambores de seta, xilófono, trompa y atril
    seed(2003); x, y = RAN; z = -2
    def hoja(a, b, q, c, f): B(leaf()).add(tr(prism([(0, 0)]+[(math.cos(f+t)*q, math.sin(f+t)*q) for t in np.linspace(.2, TAU-.2, 40)], -5, 0, 1.6), x+a, y+b, z), c); [B(leaf(), True).add(tube([(x+a, y+b, z+.4), (x+a+math.cos(f+t)*q*.93, y+b+math.sin(f+t)*q*.93, z+.4)], 1.3, 5), mix(lin(c), lin('#e8f8a0'), .4)) for t in np.linspace(.5, TAU-.5, 11)]; B(leaf(), True).add(tubo([(x+a+math.cos(f+t)*q, y+b+math.sin(f+t)*q, z+1) for t in np.linspace(.2, TAU-.2, 40)], 2.6, 6), mix(lin(c), lin('#c8e070'), .5))
    [hoja(a, b, q, c, f) for a, b, q, c, f in ((0, -8, 62, '#6fae44', 1.5), (-96, 6, 42, '#5f9a3a', .3), (96, 0, 44, '#7ab044', 2.8), (-46, -76, 34, '#7ab044', 4.4), (52, -78, 34, '#5f9a3a', 5))]; loto(x-60, y+58, -5, 15); loto(x+70, y+54, -5, 14)
    def bajo(): B(gloss()).add(prism(unary_union([circle(-14, 0, 15, 30), circle(8, 0, 11, 30), sbox(-14, -8, 8, 8)]).buffer(-2).buffer(2), 0, 9, 2), '#a8582a'); B(wood()).add(tr(cbox(50, 5, 4, 1), 38, 0, 8), '#3a2418'); [cl([(-18, k*1.6, 13), (60, k*1.2, 12.6)], .4, '#f3ead6', metal()) for k in (-1, 0, 1)]; B(wood()).add(tr(cbox(3, 14, 4, .6), -8, 0, 9), '#3a2418')
    grupo(bajo, x-108, y-6, z+2, -1.1, .95)
    for a, b, q, c in ((78, -22, 12, '#d8433f'), (104, -26, 10, '#e0a03a'), (122, -4, 9, '#8a5aa8')): B(wood(), True).add(tr(cyl(q*.7, 9, 18, 1), x+a, y+b, z), '#e8dcc0'); el(x+a, y+b, z+9, q, q, q*.42, c); [el(x+a+math.cos(t)*q*.55, y+b+math.sin(t)*q*.55, z+9+q*.33, 1.9, 1.9, .9, '#fff4e0') for t in (.4, 2.4, 4.4)]
    [B(wood()).add(tr(cbox(6.4, 26-k*2.2, 3, 1), x-66+k*8, y-88, z+5), ['#d8433f', '#e8a03a', '#ffd35c', '#6fbf4a', '#3fa9e0', '#8a5aa8'][k]) for k in range(6)]
    B(gold(), True).add(tubo(cur([(x+34, y-84, z+8), (x+44, y-98, z+9), (x+60, y-94, z+10), (x+58, y-78, z+11), (x+46, y-80, z+10), (x+54, y-60, z+9)]), 2.6, 9, 4), '#e8b84a'); B(gold(), True).add(tr(tr(lathe([(4, 0), (6, 5), (13, 12), (11, 12), (3, 5)], 18), 0, 0, 0, tilt=('X', -1.5)), x+54, y-62, z+9), '#e8b84a')
    B(wood(), True).add(tr(cyl(2, 20, 8, .4), x, y+26, z), '#6a4c36'); B(cloth()).add(tr(cbox(24, 15, 1.4, .2), x, y+27, z+20), '#fbf6e8'); [B(cloth()).add(tr(cbox(20, .8, .4, .05), x, y+22+k*2.4, z+21.4), '#3a3f4a') for k in range(5)]
    for a in np.linspace(.35, math.pi-.35, 7): p = (x+math.cos(a)*212, y+math.sin(a)*184); setar(*p, 15); sol(*p, 11)
    [poste(x+a, y+b, 60) for a, b in ((-196, 96), (196, 96))]; guirnalda(x-196, y+96, x+196, y+96, gz(x, y)+66, ('#ffd98a', '#8fffc0', '#ffb8d8'), 14)
def tortugota():   # tortuga gigante dormida con un jardín, un banco y un farol en el caparazón
    seed(2004); x, y = TOR; z = gz(x, y); pi = mat('pielt', .8, noise=.3, nscale=6, bump=.8, bscale=16, ao=.7); T = '#7a9450'
    def tt():
        for s_ in (-1, 1): el(76, s_*82, 16, 44, 24, 17, T, pi, s_*.6); el(-74, s_*78, 14, 34, 22, 15, T, pi, -s_*.7); [el(76+34*math.cos(s_*.6)+k*3, s_*(82+24+k*7), 7, 6, 4, 4, '#e8dcc0', rot=s_*.6, n=10) for k in (-1, 0, 1)]
        el(126, 0, 22, 34, 23, 20, T, pi); el(158, 0, 24, 30, 25, 20, mix(lin(T), lin('#c8d080'), .25), pi); [cl(cur([(166, s_*13, 41), (172, s_*19, 38), (176, s_*22, 33)]), 2.4, '#3f4a2a', cloth()) for s_ in (-1, 1)]; [el(185, s_*5, 30, 1.8, 1.4, 1.4, '#2a3018', n=8) for s_ in (-1, 1)]; cl(cur([(-112, 0, 16), (-134, 6, 10), (-150, -4, 5)]), 9, T, pi, 2)
        el(0, 0, 22, 124, 98, 24, '#5f5236', pi, n=44); K = mat('capara', .6, noise=.26, nscale=5, bump=.7, bscale=12, ao=.8, coat=.25); hs = lambda a, b: 26+52*math.sqrt(max(0, 1-(a/118)**2-(b/92)**2))
        for i in range(-3, 4):
            for j in range(-3, 4):
                a, b = i*43+(j % 2)*21.5, j*37.2; q = Polygon([(a+math.cos(t)*24.6, b+math.sin(t)*24.6) for t in np.arange(math.pi/6, 6.4, TAU/6)]).intersection(shapely.affinity.scale(circle(0, 0, 1, 60), 116, 91))
                if q.is_empty or q.area < 120: continue
                q = q.buffer(-1.4); C0 = q.centroid; pts = list(q.exterior.coords)[:-1]; n = len(pts); V = [(C0.x, C0.y, hs(C0.x, C0.y)+7)]+[(C0.x+(a_-C0.x)*k, C0.y+(b_-C0.y)*k, hs(C0.x+(a_-C0.x)*k, C0.y+(b_-C0.y)*k)+h) for k, h in ((.55, 5.6), (1, 0)) for a_, b_ in pts]+[(a_, b_, hs(a_, b_)-13) for a_, b_ in pts]; F = [[0, 1+m, 1+(m+1) % n] for m in range(n)]+[[1+L*n+m, 1+(L+1)*n+m, 1+(L+1)*n+(m+1) % n, 1+L*n+(m+1) % n] for L in range(2) for m in range(n)]; B(K, True).add((np.array(V), F), pick(['#8a7038', '#a3843f', '#74602f', '#93803f'], .07))
        for a, b, q in ((-44, -26, 21), (-62, 16, 16), (-18, 44, 15), (34, -46, 17), (10, -58, 13)): bush(a, b, q, hs(a, b)-2, cols=SAL if q > 16 else ('#1f4d2b', '#2f7a3a', '#58a845', '#9fd564'), leafs=4.6)
        [flower(a, b, hs(a, b)+4, RNG.uniform(5, 8), RNG.choice(['#ff9ac8', '#ffd35c', '#ffffff', '#b08aff']), '#ffd35c', 6) for a, b in [(RNG.uniform(-86, 80), RNG.uniform(-66, 66)) for _ in range(30)]]; [el(a, b, hs(a, b)+3, RNG.uniform(9, 17), RNG.uniform(7, 12), 5, RNG.choice(MUS), leaf(), RNG.uniform(0, 3), 12) for a, b in [(RNG.uniform(-90, 84), RNG.uniform(-68, 68)) for _ in range(18)]]
        Z = hs(28, 14); [B(wood()).add(tr(cbox(34, 5, 3, .8), 30, 14+k*6, Z+11, rot=0), '#c99255') for k in (-1, 0, 1)]; [B(wood()).add(tr(cbox(4, 16, 10, .6), 30+s_*12, 14, Z+2), '#7a4d24') for s_ in (-1, 1)]; cl([(62, -14, hs(62, -14)), (62, -14, hs(62, -14)+34)], 2, '#5c4230'); el(62, -14, hs(62, -14)+36, 5, 5, 6, '#ffd98a', glow(3), n=12)
    grupo(tt, x+6, y-4, z-6, 2.7, 1.06); [solcaja(x+6, y-4, a, b, 2.7) for a, b in ((250, 130), (190, 190))]; sol(x+6-150*.904*1.06, y-4+150*.427*1.06, 26); luz(x, y, 170, '255,210,140', .18); DATA['tortugon'] = [x+6+178*1.06*math.cos(2.7), y-4+178*1.06*math.sin(2.7)]
    [matas(np.array([x+math.cos(a)*170]), np.array([y+math.sin(a)*140]), 19, ['#5f7f34', '#8a9a44', '#43662f'], k=10, alto=1.8) for a in np.arange(.2, 6.2, .5)]
def carnivoras():   # macizo de plantas carnívoras: bocas abiertas con dientes, jarras y una valla con aviso
    seed(2005); x, y = CAR; z = gz(x, y); slab(irreg(Point(x, y).buffer(112), -6, 9, 5, 30), z-4, z+4, '#4a3826', soil(), 3); DATA['bocas'] = []
    for i, (a, b, q, t) in enumerate(((-4, -10, 44, 1.2), (-74, 34, 27, 2.5), (70, 36, 29, .5), (56, -64, 23, -.7), (-58, -62, 25, -2.3))):
        X, Y = x+a, y+b; Z = z+q*.5; ca, sa = math.cos(t), math.sin(t); [cl(cur([(X, Y, z+2), (X+math.cos(h)*q*.8, Y+math.sin(h)*q*.8, z+10), (X+math.cos(h)*q*1.5, Y+math.sin(h)*q*1.5, z+3)]), q*.13, '#4a8238', leaf(), 1.5) for h in np.arange(t+.6, t+6, 1.05)]
        def boca():
            for s_ in (-1, 1):   # dos valvas abiertas, rojas por dentro
                V, F = [], []; m, n = 9, 15
                for k in range(m):
                    for j in range(n): u = k/(m-1); h = (j/(n-1)-.5)*math.pi*.98; V.append((math.sin(h)*q*u**.8*(1 if u < 1 else 1), s_*(3+math.cos(h)*q*.98*u), 4+q*.5*u**2.2))
                for k in range(m-1): F += [[k*n+j, (k+1)*n+j, (k+1)*n+j+1, k*n+j+1][::s_] for j in range(n-1)]
                B(gloss(), True).add((np.array(V), F), np.array([mix(lin('#8f1f3a'), lin('#e85a6a'), min(1, (i_//n)/(m-1)*1.1)) if i_//n < m-1 else lin('#8fcf5a') for i_ in range(len(V))])); W = np.array(V)-[0, -s_*1.5, 3]; B(leaf(), True).add((W, [f[::-1] for f in F]), '#5f9a3a'); cl([tuple(p) for p in V[(m-1)*n:]], q*.055, '#a8dc6a', leaf())
                for j in range(1, n-1, 1): p = np.array(V[(m-1)*n+j]); d = np.array([math.sin((j/(n-1)-.5)*math.pi)*.5, s_*.12, 1.])*q*.34; B(gloss(), True).add(tube([tuple(p), tuple(p+d*[1, -4*0+1, 1])], q*.045, 6, .3), '#f6f0d8')
            el(0, 0, 5, q*.97, q*.17, q*.12, '#7a1630', n=26); cl([(-q*.9, 0, 5+q*.1), (0, 0, 5+q*.14), (q*.9, 0, 5+q*.1)], q*.05, '#c8405a')   # la bisagra, carnosa
            [el(a_, b_, 9, q*.07, q*.07, q*.05, '#ffd35c', glow(.6), n=9) for a_, b_ in ((-q*.3, 5), (q*.28, -6), (0, 9), (q*.05, -12))]
        grupo(boca, X, Y, Z, t); sol(X, Y, q*.7); DATA['bocas'].append([round(X), round(Y), q])
    for a, b, q in ((-104, -14, 13), (-14, 78, 14), (102, -10, 13), (4, -92, 12), (22, 88, 10), (-116, 4, 10)): B(gloss(), True).add(tr(lathe([(q*.3, 0), (q*.8, q*.6), (q*.7, q*1.8), (q, q*2.5), (q*.74, q*2.4), (q*.5, q*1.4), (.2, q*1.2)], 18), x+a, y+b, z+2), '#a8c04a'); B(gloss(), True).add(tr(torus(q*.9, q*.17, 20, 7), x+a, y+b, z+2+q*2.5), '#c0453a'); el(x+a+q*.9, y+b-q*.5, z+q*2.9, q*.8, q*.6, 2, '#b8d060', leaf(), .5)
    [B(wood()).add(tr(cbox(6, 6, 36, 1.4), x+math.cos(a)*142, y+math.sin(a)*132, z), pick(MAD)) for a in np.arange(.2, 5.7, .36)]; P_ = [(x+math.cos(a)*142, y+math.sin(a)*132, z+27) for a in np.arange(.2, 5.7, .18)]; cl(P_, 1.8, '#d9c48f', cloth()); [sol(x+math.cos(a)*142, y+math.sin(a)*132, 7) for a in np.arange(.2, 5.7, .36)]
    X, Y = x-128, y+116; B(wood()).add(tr(cbox(58, 30, 4, 1.6), X, Y, z+34), '#e8c06a'); [B(wood()).add(tr(cbox(5, 5, 34, 1), X+s_*20, Y, z), '#6a4c36') for s_ in (-1, 1)]; words('¡MUERDEN!', X, Y, 11, z+38.4, .8, '#a8233a'); sol(X, Y, 14); [B(gloss(), True).add(tubo([(x+a-9, y+b, z+5), (x+a+9, y+b+3, z+5)], 2.4, 7), '#fbf3e0') or [el(x+a+s_*10, y+b+(3 if s_ > 0 else 0)+k, z+5, 3, 3, 3, '#fbf3e0', n=9) for s_ in (-1, 1) for k in (-2, 2)] for a, b in ((30, -14), (-34, 60), (-30, -34))]
def sombrero(X, Y, z, q, h, c, sd):   # sombrero de seta con el ala ondulada, más oscuro hacia el borde, láminas por debajo y motas gastadas
    R = random.Random(sd+70); p1, p2, p3 = (R.uniform(0, 6) for _ in range(3)); fo = sd % 3; m = mat('sombrero', .55, noise=.24, nscale=6, bump=.55, bscale=9, coat=.18, ao=.7); lx, ly = q*.13*math.cos(p1), q*.13*math.sin(p1); nA, nR = 72, 22; V, C_ = [], []; co, os_ = lin(c), lin(mix(c, '#1c0a14', .55))
    w = lambda a: 1+.055*math.sin(2*a+p1)+.04*math.sin(3*a+p2)+.022*math.sin(7*a+p3)
    def alt(u, a): return h*.8+q*((.62, .5, .86)[fo]*(1-u*u)**(.62, .5, .9)[fo]-.1*math.exp(-((u-.82)/.12)**2)+(.0, .13*math.exp(-(u/.24)**2)-.06*math.exp(-((u-.45)/.2)**2), .16*math.exp(-(u/.16)**2))[fo]+.045*math.sin(5*a+p2)*u**5+.03*math.sin(11*a+p3)*u**8)
    for k in range(nR+1):
        u = math.sin(k/nR*math.pi/2)
        for i in range(nA): a = i*TAU/nA; d = q*u*w(a); g_ = 1-.72*max(0, (u-.45)/.55)**2.2-.13*(.5+.5*math.sin(a*19+p1))*u; V.append((X+math.cos(a)*d+lx*(1-u)**1.4, Y+math.sin(a)*d+ly*(1-u)**1.4, z+alt(u, a))); C_.append(os_*(1-g_)+co*g_)
    F = [[k*nA+i, (k+1)*nA+i, (k+1)*nA+(i+1) % nA, k*nA+(i+1) % nA] for k in range(nR) for i in range(nA)]; B(m, True).add((np.array(V), F), np.array(C_)); E_ = V[nR*nA:]; B(m, True).add(tube(E_+E_[:2], q*.045, 7), mix(lin(c), lin('#fff0d8'), .35))
    n = {0: 10, 1: 14, 2: 8}[fo]
    for k in range(n):
        a, u = k*2.4+p3, math.sqrt((k+.5)/n)*.86; r_ = q*R.uniform(.05, .13)*(1.1-.35*u); d = q*u*w(a); B(cloth(), True).add(tr((ball(1, 16)[0]*np.array([r_*R.uniform(.8, 1.3), r_*R.uniform(.7, 1.05), r_*.32]), ball(1, 16)[1]), X+math.cos(a)*d+lx*(1-u)**1.4, Y+math.sin(a)*d+ly*(1-u)**1.4, z+alt(u, a)-r_*.04, rot=a), mix(lin('#fff4e0'), lin('#d8c49a'), R.uniform(0, .6)))
def setas():   # aldea en las setas: siete casitas con puerta y ventanas, puentes, tendedero y plaza
    seed(2006); x, y = SET; z = gz(x, y); ringstones(x, y, 0, 36, 9, z-2, 5, PIE); ringstones(x, y, 38, 62, 20, z-2, 5, PIE, off=.4); DATA['humos'] = []
    for i, (a, b, q, c) in enumerate(((-92, -86, 62, '#d8433f'), (88, -92, 54, '#e08a3a'), (-134, 44, 46, '#8a5aa8'), (128, 26, 50, '#c0453a'), (-34, 118, 44, '#3f9c94'), (78, 116, 40, '#d86a9a'), (0, -140, 34, '#e0b03a'))):
        X, Y = x+a, y+b; h = q*1.05; B(gloss(), True).add(tr(lathe([(q*.5, 0), (q*.42, h*.4), (q*.36, h)], 26), X, Y, z), '#f3e6cc'); sombrero(X, Y, z, q, h, c, i); sol(X, Y, q*.62)
        t = math.atan2(y-Y, x-X); u, v = math.cos(t), math.sin(t); B(wood()).add(tr(cbox(q*.18, q*.4, q*.62, 1.6), X+u*q*.46, Y+v*q*.46, z, rot=t), '#7a4d24'); lamp(X+u*q*1.06, Y+v*q*1.06, z+q*.6, '#ffbe6a', 3, 5); el(X+u*q*1.02, Y+v*q*1.02, z+q*.7, 3.6, 3.6, 4.6, '#ffd98a', glow(3), n=10); luz(X+u*q, Y+v*q, q*1.7, '255,200,120', .22); ringstones(X+u*q*1.16, Y+v*q*1.16, 0, 9, 4, z-2, 4, PIE)
        if i in (0, 1, 3, 4): B(stone()).add(tr(cyl(6, 26, 10, 1), X-q*.3, Y-q*.34, z+h*.8+q*.44), '#8d9a86'); DATA['humos'].append([round(X-q*.3), round(Y-q*.34)])
        [B(glow(2.2)).add(tr(cbox(q*.15, q*.17, q*.16, 1.2), X+math.cos(t+s_*1.2)*q*.72, Y+math.sin(t+s_*1.2)*q*.72, z+h*.8+q*.3, rot=t+s_*1.2), '#ffd98a') for s_ in (-1, 1)]
    B(wood(), True).add(tr(lathe([(9, 0), (11, 9), (15, 12), (12, 13), (.3, 11)], 16), x, y, z+3), '#8a684a'); el(x, y, z+20, 8, 8, 8, '#ffe07a', glow(1.6)); luz(x, y, 120, '255,220,140', .25); sol(x, y, 15)
    P_ = [(x-134, y+6, z+66), (x-122, y-22, z+70), (x-108, y-46, z+76)]; [cl([(x-60+k*10, y+72+k*3, z+20), (x-60+k*10, y+82+k*3, z+12)], 3, c, cloth()) for k, c in enumerate(('#d8433f', '#fff4e0', '#3f78a8', '#e0a03a'))]; cl([(x-70, y+66, z+22), (x-20, y+82, z+22)], .8, '#e8d2a6', cloth()); [cl([(*p, z), (*p, z+23)], 1.8, '#6a4c36') for p in ((x-70, y+66), (x-20, y+82))]
    [setar(x+a, y+b, RNG.uniform(5, 9)) for a, b in [(math.cos(t)*d, math.sin(t)*d) for t, d in [(RNG.uniform(0, 6.3), RNG.uniform(150, 195)) for _ in range(16)]]]; matas(x+np.array([-30, 34, 40, -44, 52]), y+np.array([-66, -58, 70, 30, -20]), 9, ['#6b9a3f', '#8fae4a'], ['#ff9ac8', '#ffd35c'], k=8)
def totems():   # cuatro tótems de animales alrededor del fuego, con tambores y esteras
    seed(2007); x, y = TOT; z = gz(x, y); slab(irreg(Point(x, y).buffer(104), -5, 7, 7, 30), z-4, z+2, '#8f7a4e', soil(), 2); [ringstones(x, y, r0, r0+13, n, z-1, 4, PIE, off=.3) for r0, n in ((92, 34),)]; fogata(x, y, 26)
    for i, (t, c, d) in enumerate(((-2.35, '#d8433f', '#ffd35c'), (-.8, '#3f9c94', '#ffe9c0'), (.8, '#e08a3a', '#8fd8ff'), (2.35, '#8a5aa8', '#ffb8d8'))):
        X, Y = x+math.cos(t)*132, y+math.sin(t)*122
        def tot():
            [B(wood(), True).add(tr(cyl(25-k*2.4, 27, 22, 3), 0, 0, k*28), [c, '#a8744a', d][k]) for k in range(3)]; [B(wood()).add(tr(cbox(8, 70, 5, 2), 0, 0, 58), c)]; [B(wood()).add(tr(cbox(7, 9, 6, 1.6), 2+k*2, s_*(24+k*6), 60), [d, '#f3ead6'][k % 2]) for s_ in (-1, 1) for k in range(3)]
            el(4, 0, 86, 22, 21, 9, c); [el(12, s_*10, 93, 6, 6, 4, '#fff8e8') or el(14, s_*10, 96, 3, 3, 2, '#17191f', n=9) for s_ in (-1, 1)]; B(gloss(), True).add(tr(tr(lathe([(8, 0), (5, 9), (.4, 19)], 10), 0, 0, 0, tilt=('Y', 1.4)), 20, 0, 88), '#ffd35c'); [B(cloth(), True).add((np.array([(-10, s_*2, 90), (-20, s_*9-4, 97), (-38, s_*13, 99), (-20, s_*9+4, 97)]), [[0, 1, 2, 3]]), q_) for s_, q_ in ((-1.6, d), (-.8, '#fff4e0'), (0, c), (.8, '#fff4e0'), (1.6, d))]
        grupo(tot, X, Y, z-2, t+math.pi, .92); sol(X, Y, 25)
    for t, c in ((0, '#d8433f'), (1.571, '#e0a03a'), (3.1416, '#3f9c94')): X, Y = x+math.cos(t)*62, y+math.sin(t)*62; B(wood(), True).add(tr(lathe([(10, 0), (13, 10), (11, 20)], 20), X, Y, z), c); B(cloth(), True).add(tr(cyl(11.4, 1.6, 20, .4), X, Y, z+19.6), '#f3e6cc'); [cl([(X+math.cos(a)*11, Y+math.sin(a)*11, z+19), (X+math.cos(a+.3)*12.6, Y+math.sin(a+.3)*12.6, z+9)], .8, '#fff4e0', cloth()) for a in np.arange(0, 6.2, .63)]; sol(X, Y, 11)
    [rug(shapely.affinity.rotate(sbox(X-22, Y-15, X+22, Y+15), math.degrees(q)), z+3, c, '#f3e6cc', 4, 3) for X, Y, q, c in ((x-66, y+66, -.8, '#c0453a'), (x+66, y+66, .8, '#3f78a8'), (x, y-82, 0, '#8a5aa8'))]; [poste(x+a, y+b, 60) for a, b in ((-168, 10), (168, -28))]
def orlas():   # la charca del norte tenía cuatro esquinas: lenguas de tierra con helechos, cantos y un tronco hundido le dan forma
    seed(2033)
    for i, (x, y, a, b, r) in enumerate(((1842, 98, 40, 26, .7), (1694, 226, 38, 24, .75), (1838, 220, 34, 22, -.6), (1700, 96, 26, 18, -.7), (1746, 82, 25, 13, .15), (1806, 236, 24, 12, -.2))):
        q = irreg(shapely.affinity.rotate(shapely.affinity.scale(Point(0, 0).buffer(1), a, b), r, use_radians=True), -6, 7, 60+i, 16, 5); q = shapely.affinity.translate(q, x, y); z = gz(x, y)
        slab(q, Z_AG-3, Z_AG+5.5, '#5c6436', soil(), 3); h0 = M.hf; M.hf = lambda X, Y: np.full(np.shape(X), Z_AG+5.); briznas(q.buffer(-2), .16, ('#4f5f2a', '#7f8a3a', '#b0a850'), (8, 17), 2.6); helecho(x+(6 if i % 2 else -6), y, 24, nv=7); X, Y = pts_in(q.buffer(3), 7); rocas([(u, v, RNG.uniform(4, 9)) for u, v in zip(X, Y)], ['#6f7a68', '#8a9480', '#566052'], False); M.hf = h0
    c_ = mat('tronco_o', .9, noise=.3, nscale=5, bump=.8, bscale=20, ao=.6); P_ = [(1772, 236, 1), (1748, 214, 6), (1734, 190, 4), (1726, 170, -2)]; B(c_, True).add(tube(cur(P_), 9, 12, 5), '#5a4632'); 
    for _ in range(26): t = RNG.random()**1.4; u, v, w = np.array(P_[0])*(1-t)+np.array(P_[2])*t; q = RNG.uniform(2.2, 5); B(leaf(), True).add(tr((ball(1, 9)[0]*np.array([q*1.3, q, 2.2]), ball(1, 9)[1]), u+RNG.gauss(0, 3), v+RNG.gauss(0, 3), w+7.4, rot=RNG.uniform(0, 3)), pick(['#6f9a3a', '#84ae48', '#5f8a34'], .08))   # musgo
def rincones(): hidroavion(); curandera(); orquesta(); tortugota(); carnivoras(); setas(); totems(); orlas()
def caminos(): [camino(CAL[k], 72, ['#a08a5c', '#93805a', '#b09a6a', '#86744c'] if k in 'n s' else PIE, 4, z=2, Lx=32, falta=.2, borde=['#6c7a68', '#7a6f50'], kk=.12, sep=40, fuera=unary_union(PAS)) for k in CAL]
def arboles():
    g = aguas.g; pr = unary_union([Point(a, b).buffer(r*.93) for a, b, r in SITIOS]+[ORO.buffer(66), g.buffer(20), sbox(1500, 1040, 1700, 1300)]); reg = sbox(50, 50, 3150, 3150).difference(pr)
    for i, (x, y) in enumerate(dispersa(reg, 118, 128, 4, 60)): copa(x, y, RNG.uniform(62, 104), 's' if RNG.random() < .4 else 'v', i % 2, trunk='#5c4a38'); [raiz(x, y, RNG.uniform(0, 6), RNG.uniform(40, 80), 6, 14) for _ in range(5)]
    R2 = sbox(20, 20, 3180, 3180).difference(unary_union([Point(a, b).buffer(r*.82) for a, b, r in SITIOS]+[ORO.buffer(46), g.buffer(16), sbox(2120, 2340, 2640, 2740)]))
    for x, y in dispersa(R2, 300, 60, 6):
        k = RNG.random()
        if k < .22: rocas([(x, y, RNG.uniform(10, 24))], PIE)
        elif k < .34: tronco(x, y, RNG.uniform(0, 3))
        elif k < .5: [setar(x+RNG.uniform(-16, 16), y+RNG.uniform(-16, 16), RNG.uniform(6, 13)) for _ in range(3)]
        elif k < .8: helecho(x, y, RNG.uniform(17, 32))
        else: matas(x+NR.normal(0, 12, 7), y+NR.normal(0, 10, 7), RNG.uniform(10, 17), ['#4f7a34', '#6b9a3f', '#8fae4a'], [RNG.choice(['#ffd35c', '#ff9ac8', '#e8e0ff'])], k=9, alto=1.2)
def tronco(x, y, a): c, s = math.cos(a)*44, math.sin(a)*44; z = gz(x, y); B(corteza(), True).add(tube([(x-c, y-s, z+11), (x, y, z+12), (x+c, y+s, z+10)], 13, 14, 11), pick(MAD)); [B(leaf(), True).add(tr((ball(1, 12)[0]*np.array([11, 8, 4]), ball(1, 12)[1]), x+c*q, y+s*q, z+23), pick(MUS)) for q in (-.6, -.1, .5)]; setar(x+c*.3-s*.3, y+s*.3+c*.3, 7); solcaja(x, y, 96, 26, a, 0)
def setar(x, y, r): z = gz(x, y); B(gloss(), True).add(tr(lathe([(r*.36, 0), (r*.28, r)], 9), x, y, z), '#e8dcc0'); B(gloss(), True).add(tr(lathe([(r, 0), (r*.92, r*.36), (r*.54, r*.7), (.4, r*.82)], 20), x, y, z+r*.9), RNG.choice(['#c8502e', '#d8883a', '#b0a04a'])); [B(cloth(), True).add(tr(ball(r*.13, 7), x+math.cos(a)*r*.56, y+math.sin(a)*r*.56, z+r*1.52), '#fff4dc') for a in np.linspace(0, TAU, 6)[:-1]+x]
def suelo_():
    CAM = unary_union(M.CAM); shapely.prepare(CAM); g = aguas.g; shapely.prepare(g)
    def cf(X, Y, Z):
        n1, n2, n3 = fnoise(X, Y, .004, 1), fnoise(X, Y, .018, 2), fnoise(X, Y, .08, 3, 2); t = np.clip(.5+.3*n1+.25*n2+.1*n3, 0, 1); c = ramp(t, [(0, '#46502a'), (.35, '#5f6a30'), (.65, '#7f8038'), (1, '#a5984e')]); d = shapely.distance(g, shapely.points(X, Y)); m = np.clip(1-d/46+n3*.4+n2*.3, 0, 1)[..., None]*.85; c = c*(1-m)+lin('#4a3f2a')*m
        em = MAN(X, Y); o = np.exp(-((em+.16)/.13)**2)[..., None]*.6; c = c*(1-o)+lin('#7f9a3c')*(1+.3*n3[..., None])*o; o = sm((em+.1)/.22)[..., None]*.92; c = c*(1-o)+(lin('#8f7a44')*(1-t[..., None])+lin('#c4ac6c')*t[..., None])*(1-.35*sm((em-.1)/.8)[..., None]+.4*n3[..., None])*o
        for x, y, r, col in [(*LOD, 310, '#8a6f48'), (*TEM, 300, '#5a5f44'), (*BAR, 330, '#5f5a3c'), (*SET, 150, '#6f6238'), (*BRU, 130, '#5a5a36')]: p = (1-sm((np.hypot(X-x, Y-y)+n2*60-r)/120))[..., None]*.75; c = c*(1-p)+lin(col)*(1+.3*n3[..., None])*p
        q = np.clip(1-shapely.distance(CAM, shapely.points(X, Y))/24+n3*.4, 0, 1)[..., None]*.6; return c*(1-q)+lin('#5f5236')*q
    suelo(cf, 6); seed(9); reg = sbox(6, 6, 3194, 3194).difference(encharcado.reg.buffer(-14)).difference(CAM.buffer(8)).difference(g.buffer(22)).difference(unary_union([Point(*LOD).buffer(290), Point(*TEM).buffer(170)]+[Point(MOL[0]-330, MOL[1]+60).buffer(170)])); briznas(reg, .02, ('#4a5f28', '#97a043', '#c4b45a'), (6, 13), 2.6)
    briznas(aguas.isla, .02, ('#33562a', '#7aa03f', '#b0b85a'), (5, 10), 2.4)
# ---------------------------------------------------------------- piezas
def vado():   # el foso del gran mangle se cruza andando: fondo claro de arena y musgo casi a flor de agua, lámina transparente y piedras de paso. Va el último: no mueve el azar de lo demás
    seed(4242); x0, y0 = C; V_ = CH[0].buffer(-3).difference(aguas.isla.buffer(-5)); q = np.arange(0, 860, 6.); shapely.prepare(V_)
    hond = lambda X, Y: sm((X-1872+18*fnoise(X, Y, .02, 71, 2))/46)   # al este se hunde hacia el canal, que sigue siendo hondo
    fon = mat('vado', .8, noise=.25, nscale=9, bump=.5, bscale=24, ao=.8); w = bpy.data.materials.new('vadoagua'); w.use_nodes = True; nt = w.node_tree; b = nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*lin('#2c9f8e'), 1); b.inputs['Roughness'].default_value = .1; b.inputs['Specular IOR Level'].default_value = .32
    at = nt.nodes.new('ShaderNodeAttribute'); at.attribute_name = 'Col'; se = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(at.outputs['Color'], se.inputs[0]); nt.links.new(se.outputs[0], b.inputs['Alpha']); ge = nt.nodes.new('ShaderNodeNewGeometry'); z = nt.nodes.new('ShaderNodeTexNoise'); z.inputs['Scale'].default_value = 3.4; nt.links.new(ge.outputs['Position'], z.inputs['Vector']); bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .3; bp.inputs['Distance'].default_value = .06; nt.links.new(z.outputs['Fac'], bp.inputs['Height']); nt.links.new(bp.outputs['Normal'], b.inputs['Normal'])
    for cx in q+x0-430:
        for cy in q+y0-430:
            c = sbox(cx, cy, cx+6.02, cy+6.02)
            if not V_.intersects(c): continue
            for p in polys(c if V_.contains(c) else c.intersection(V_)):
                P = np.array(p.exterior.coords[:-1]); s = np.sum(P[:, 0]*np.roll(P[:, 1], -1)-np.roll(P[:, 0], -1)*P[:, 1]); P = P if s > 0 else P[::-1]; X, Y = P[:, 0], P[:, 1]; h = hond(X, Y); n1, n2 = fnoise(X, Y, .012, 61, 3), fnoise(X, Y, .05, 62, 2); d = shapely.distance(CH[0].boundary, shapely.points(X, Y))
                col = ramp(np.clip(.5+.55*n1+.2*n2, 0, 1), [(0, '#4f6a34'), (.38, '#7f8a48'), (.7, '#a99a5c'), (1, '#c9b67a')])*(1-.28*sm((d-30)/90)[..., None]); F = [list(range(len(P)))]
                B(fon, True).add((np.c_[X, Y, -7+1.2*n1-7*h], F), col); a = (.36+.2*sm((d-14)/80))*(1-h); B(w, True).add((np.c_[X, Y, np.full(len(P), -4.4)], F), np.c_[a, a, a])
    pu = unary_union([p for p in PAS if p.distance(Point(x0, y0)) < 420]).buffer(16); L = V_.buffer(-14).difference(pu); SO = [tuple(s) for s in DATA['sol']]; k = 0
    for _ in range(900):   # piedras planas, lentejas, nenúfares y juncos
        a, r = RNG.uniform(0, TAU), RNG.uniform(150, 350); px, py = x0+math.cos(a)*r, y0+math.sin(a)*r
        if px > 1850 or not L.contains(Point(px, py)) or any(math.hypot(px-u, py-v) < s+16 for u, v, s in SO): continue
        k += 1
        if k % 6 == 0: B(stone()).add(tr(rock(RNG.uniform(9, 17), .3), px, py, -7.5, rot=RNG.uniform(0, 6)), pick(['#7d8a78', '#8f9a86', '#6c7a68'], .08))
        elif k % 6 == 1: s = RNG.uniform(8, 15); f = RNG.uniform(0, 6); B(leaf()).add(tr(prism([(0, 0)]+[(math.cos(f+u)*s, math.sin(f+u)*s) for u in np.linspace(.26, TAU-.26, 20)], 0, 1.4, .4), px, py, -4+RNG.uniform(0, .6)), pick(['#5f9a3a', '#7ab044', '#8fbf4f']))
        elif k % 24 == 2: loto(px, py, -2, RNG.uniform(7, 10))
        elif k % 12 == 3: briznas(Point(px, py).buffer(RNG.uniform(6, 11), 6), .12, ('#3f6a2c', '#86ac46', '#c4cc6a'), (12, 22), 2)
        else: [B(leaf()).add(tr(cyl(RNG.uniform(1.4, 3), .7, 7, .2), px+RNG.gauss(0, 12), py+RNG.gauss(0, 12), -4+RNG.uniform(0, .5)), pick(['#9ac850', '#b4d862', '#76a844'])) for _ in range(9)]
    Z = CH[0].buffer(24); DATA['agua'] = [c for c in DATA['agua'] if not (Z.contains(Point(c[:2])) and c[0] < 1880)]; vado.reg = V_.difference(pu.buffer(-14)); print('vado', CH[0].bounds)   # ya no corta el paso
    if os.environ.get('VADO'): import json; json.dump([[int(vado.reg.contains(Point(i*32+16, j*32+16)) and i*32 < 1872) for i in range(100)] for j in range(100)], open(os.environ['VADO'], 'w'))   # casillas de agua somera para las ondas de los pies (HL_AGUA)
def elip(x, y, z, a, b, c, col, m=None): q = ball(1, 24); B(m or mat('pelo', .85), True).add(tr((q[0]*np.array([a, b, c]), q[1]), x, y, z), col)
def rana(c='#6fbf3a', c2='#c8e86a'): g = gloss(); elip(-2, 0, 9, 15, 13, 8, c, g); elip(9, 0, 11, 9, 10, 7, c, g); [elip(-8, q*13, 7, 10, 5, 5, c, g) for q in (-1, 1)]; [B(g, True).add(tubo([(-14, q*15, 5), (-4, q*22, 3), (2, q*23, 2)], 2.6, 7, 1.4), c) for q in (-1, 1)]; [B(g, True).add(tubo([(7, q*9, 6), (13, q*15, 3), (18, q*14, 2)], 2.4, 7, 1.3), c) for q in (-1, 1)]; [(elip(12, q*7.4, 17, 4, 4, 4, c2, g), elip(14, q*8, 19.4, 2.2, 2.4, 2.2, '#1a1a14', g)) for q in (-1, 1)]; [elip(-6+i*6, (-1)**i*4, 16.4, 2.6, 2.2, 1, '#3f7a24', g) for i in range(4)]
def coco(): g = mat('coco', .5, noise=.3, nscale=9, bump=.6, bscale=36); B(g, True).add(tubo([(-62, 8, 5), (-46, -5, 6), (-28, 2, 8), (-8, 0, 10), (14, 0, 10), (28, 0, 9)], 4, 14, 11), '#5f7a3a'); elip(-4, 0, 9, 21, 13, 8, '#5f7a3a', g); elip(27, 0, 9, 12, 10, 6.4, '#6b8a42', g); elip(43, 0, 7, 16, 6.4, 4, '#6b8a42', g); [elip(25, q*6, 15, 3.4, 3, 3, '#ffd84a', gloss()) for q in (-1, 1)]; [elip(26.4, q*6.4, 17.4, 1.6, .7, 1, '#1a1a14', gloss()) for q in (-1, 1)]; [elip(55, q*2.6, 10.6, 1.4, 1.2, 1, '#33421f', gloss()) for q in (-1, 1)]; [B(g).add(tr(lathe([(3.2, 0), (.3, 5)], 4), -50+i*6.4, q*(2+min(4, i*.7)), 9+min(8, i*1.4)), '#41592a') for i in range(11) for q in (-1, 1)]; [B(g, True).add(tubo([(a, q*10, 7), (a+3, q*19, 4), (a+9, q*22, 2)], 3.6, 8, 1.8), '#5f7a3a') for a in (12, -16) for q in (-1, 1)]
def garza(): elip(-2, 0, 16, 15, 8, 8, '#eef2f4'); [elip(-6, q*6, 18, 14, 4.6, 5, '#c9d4dc') for q in (-1, 1)]; elip(-19, 0, 16, 8, 4, 2.4, '#7d8a98'); B(cloth(), True).add(tubo([(9, 0, 18), (18, 3, 28), (22, -2, 34), (28, 0, 38)], 4, 9, 2.6), '#f4f7f8'); elip(30, 0, 39, 5, 3.6, 3.6, '#f4f7f8'); B(gloss(), True).add(tube([(34, 0, 38), (50, 0, 35)], 1.9, 7, .4), '#f0a83a'); [B(cloth(), True).add(tubo([(28, q*2, 41), (18, q*4, 41), (10, q*7, 38)], .9, 5, .3), '#2f3f55') for q in (-1, 1)]; [elip(32, q*3, 40, .9, .9, .9, '#1a1a14', gloss()) for q in (-1, 1)]
def tortuga(): g = gloss(); [elip(a, q*13, 4, 7, 4, 2.6, '#7a9a4a', g) for a in (12, -12) for q in (-1, 1)]; elip(23, 0, 7, 7, 5.6, 5, '#8aac54', g); elip(-20, 0, 4, 5, 2, 1.6, '#7a9a4a', g); [elip(26, q*4, 10, 1.4, 1.2, 1.3, '#1a1a14', g) for q in (-1, 1)]; elip(0, 0, 6, 20, 17, 12, '#6b4f2a', g); [B(g).add(tr(lathe([(6.4, 0), (5, 2.4), (3, 3)], 6), a, b, z, tilt=('X', 0)), '#a07a3a') for a, b, z in [(0, 0, 16.4), (11, 0, 14), (-11, 0, 14), (5.5, 9, 13.6), (-5.5, 9, 13.6), (5.5, -9, 13.6), (-5.5, -9, 13.6)]]
def pescador(): [elip(4, q*4.6, 2, 6, 3, 2.2, '#4a3426') for q in (-1, 1)]; B(cloth(), True).add(lathe([(12, 0), (10.6, 10), (7, 20), (4, 24)], 22), '#5f7f8a'); elip(2.4, 0, 28, 6.6, 6.2, 6.4, '#d9a878'); st = mat('paja', .95, noise=.3, nscale=9, bump=.7, bscale=50); B(st, True).add(tr(lathe([(17, 0), (16.4, 1.4), (9, 6), (3, 11), (.4, 13)], 30), -.6, 0, 31), '#d9b868'); [B(st, True).add(tr(torus(r, .7, 30, 6), -.6, 0, 31+h), '#b8954a') for r, h in ((13, 4), (8, 7.4))]; [B(cloth(), True).add(tubo([(1, q*9, 19), (8, q*11, 16), (14, q*6, 16)], 3.4, 9, 2.8), '#5f7f8a') for q in (-1, 1)]; B(wood(), True).add(tubo([(10, 6, 16), (30, 4, 24), (54, -2, 28)], 1.3, 7, .5), '#8a684a')
def tentaculo(): g = gloss(); B(g, True).add(tubo([(-22, 0, 0), (-16, 4, 16), (-2, 8, 24), (12, 2, 22), (20, -8, 16), (15, -16, 12), (7, -13, 10)], 10, 16, 2.6), '#5a8a5f'); [elip(*p, 2.6, 2.6, 1.6, '#c8e8a8', g) for p in [(-8, 6.4, 27), (0, 7, 29), (7, 4.4, 28), (13, -1, 25), (17, -7, 20)]]
def rueda(f):   # rueda del molino vista de canto, girada f palas: aros, radios y cangilones; bajo el agua no se dibuja
    R = 56; W = mat('ruedamolino', .55, noise=.35, nscale=7, bump=.7, bscale=26); o = lambda a, r: (math.sin(a)*r, math.cos(a)*r)   # (y, z)
    for x in (-19, 19):
        for r in (R-3, R-17): B(W, True).add(tubo([(x, *o(-1.95+i*3.9/40, r)) for i in range(41)], 3.6, 8), '#7a5638')
        [B(W, True).add(tubo([(x, *o(a, 6)), (x, *o(a, R-4))], 2.6, 8), '#8a6444') for a in [(f/14+i/7)*TAU for i in range(7)] if math.cos(a) > -.3]
    B(W, True).add(tubo([(-34, 0, 0), (34, 0, 0)], 8, 16), '#5c4230'); [B(gloss(), True).add(tubo([(x-2, 0, 0), (x+2, 0, 0)], 10, 18), '#6a737a') for x in (-26, 26)]
    for i in range(14):
        a = (i+f)/14*TAU
        if math.cos(a) < -.35: continue
        P = [o(a-.10*(1-u)**2*4, R-20+24*u) for u in (0, .35, .7, 1)]; V, F = [], []
        for k, (y, z) in enumerate(P): dy, dz = math.cos(a)*1.7, -math.sin(a)*1.7; V += [(-21, y-dy, z-dz), (21, y-dy, z-dz), (21, y+dy, z+dz), (-21, y+dy, z+dz)]
        for k in range(3): q = k*4; F += [[q+j, q+(j+1) % 4, q+4+(j+1) % 4, q+4+j] for j in range(4)]
        F += [[3, 2, 1, 0], [12, 13, 14, 15]]; B(W).add((np.array(V, float), F), '#a87c54')
def noria(out):   # 6 fotogramas (una pala entera) de 130×150
    for f in range(6): seed(900); grupo(lambda: rueda(f/6), 65+f*130, 75, 0, 0, 1)
    shoot(out, 0, 0, 780, 150, 1.6, 40, alpha=True)
def palmo(x, y, r, sd):   # copa del pantano: penachos de hoja colgante
    R = random.Random(sd); bush(x, y, r, 0, cols=('#2a4a22', '#4f7a30', '#8aa848', '#d0d478'), blobs=crown(r, sd, 11), leafs=7, dens=.075)
def sauce(x, y, r, sd):   # sauce: cortinas de ramas largas que caen desde el centro
    R = random.Random(sd); bush(x, y, r*.6, r*.3, cols=SAL, blobs=crown(r*.62, sd, 8), leafs=5.4, dens=.08)
    for i in range(150):
        a = R.uniform(0, TAU); L = r*R.uniform(.78, 1.04); P_ = []; b = a
        for j in range(7): t = j/6; b += R.uniform(-.06, .06); d = r*.34+(L-r*.34)*t; P_.append((x+math.cos(b)*d, y+math.sin(b)*d, r*.74*(1-t*t)+6))
        c = pick(['#4f8a38', '#7aa848', '#3a6b30', '#a8c05a'], .1); B(leaf(), True).add(tube(P_, .9, 4, .4), c); V, F = [], []
        for j in range(26): t = R.random(); k = min(5, int(t*6)); u = t*6-k; p = [P_[k][q]*(1-u)+P_[k+1][q]*u for q in range(3)]; q = b+R.choice([-1, 1])*R.uniform(.4, 1.1); l = R.uniform(5, 9); n = len(V); V += [p, (p[0]+math.cos(q)*l*.5-math.sin(q)*1.5, p[1]+math.sin(q)*l*.5+math.cos(q)*1.5, p[2]+1), (p[0]+math.cos(q)*l, p[1]+math.sin(q)*l, p[2]-1.5), (p[0]+math.cos(q)*l*.5+math.sin(q)*1.5, p[1]+math.sin(q)*l*.5-math.cos(q)*1.5, p[2]+1)]; F.append([n, n+1, n+2, n+3][::-1])
        B(leaf(), True).add((np.array(V), F), c)
def piezas(out):
    for i, (f, b) in enumerate([(palmo, 21), (palmo, 22), (sauce, 23), (sauce, 24)]): seed(500+i); f(130+i*260, 130, 106, b)
    for i, (f, k) in enumerate([(rana, 1.7), (coco, 1.0), (garza, 1.25), (tortuga, 1.5), (pescador, 1.5), (tentaculo, 1.9), (lambda: rana('#e8a03a', '#ffe08a'), 1.7)]): seed(700+i); grupo(f, 65+i*130+[0, 4, -10, 0, -16, 0, 0][i], 325, 0, 0, k)
    shoot(out, 0, 0, 1040, 390, 1.4, 40, alpha=True)
def copon(out):   # la copa del gran mangle, 600×600
    seed(77); x = y = 300; [bush(x+math.cos(a)*d, y+math.sin(a)*d, r, 40+RNG.uniform(0, 40), cols=('#24441f', '#4a7a30', '#86ac44', '#d4dc7a'), blobs=crown(r, i, 9), leafs=7, dens=.075) for i, (a, d, r) in enumerate([(0, 0, 130)]+[(i*TAU/8+.2, 165+20*(i % 2), 92+10*(i % 3)) for i in range(8)])]
    for i in range(70): a = RNG.uniform(0, TAU); d = RNG.uniform(60, 250); X, Y = x+math.cos(a)*d, y+math.sin(a)*d; B(cloth(), True).add(tubo([(X, Y, 130-d*.25), (X+math.cos(a)*18, Y+math.sin(a)*18, 126-d*.25), (X+math.cos(a+.3)*38, Y+math.sin(a+.3)*38, 96-d*.25)], 2.2, 5, .6), pick(['#a8b88a', '#8fa070']))
    [flower(x+math.cos(a)*d, y+math.sin(a)*d, 175-d*.3, 9, RNG.choice(['#ffd0e6', '#fff0c0', '#ff9ac8'])) for a, d in [(RNG.uniform(0, TAU), RNG.uniform(20, 235)) for _ in range(46)]]; shoot(out, 0, 0, 600, 600, 1.3, 40, alpha=True)
if __name__ == '__main__': correr('pantano', [aguas, aldea, templo, barcas, lodo, molino, sauces, rincones, caminos, arboles, encharcado, suelo_, vado], {'piezas': piezas, 'copa': copon, 'noria': noria})
