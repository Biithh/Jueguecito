"""Bifröst (3200×3200): no hay suelo, sino islas sueltas en el espacio cosidas por una gran calzada de arcoíris. Asgard con su salón de escudos y el palacio de tubos de oro,
el observatorio dorado, el árbol del mundo con sus nueve esferas, la isla helada de los gigantes, la aldea vikinga con su drakkar amarrado y la forja de los enanos. Foto transparente. Diseño propio."""
from mundos import *
OR = '#e8b44c'; OR2 = '#c8903a'; OC = ['#f0c468', '#d9a444', '#e8b858', '#c4923c']; BLA = ['#e6e4ee', '#d4d2e2', '#f4f2f8', '#c4c2d6']; ARCO = ['#ff5a78', '#ff9448', '#ffdc58', '#66dc8c', '#4cc8ff', '#6a84ff', '#c072ff']; SB = shapely.box(0, 0, 3200, 3200)
isla = lambda x, y, r, sd, k=1, a=0: irreg(shapely.affinity.rotate(shapely.affinity.scale(circle(x, y, r, 40), 1, k), a), -r*.13, r*.13, sd, r*.42, 6)
IS = dict(asgard=isla(720, 740, 590, 3, .86, -12), obs=isla(2720, 520, 330, 5), ygg=isla(2590, 1580, 440, 8, .95, 20), jot=isla(2600, 2640, 470, 11, .84, 15), mid=isla(1500, 2740, 400, 14, .86), nid=isla(480, 2660, 390, 17, 1.02))
IT = [isla(1660, 420, 150, 21), isla(240, 1640, 150, 23), isla(2060, 2190, 135, 25), isla(1010, 2170, 125, 27), isla(1640, 1010, 118, 29)]
VIA = suave(LineString([(2560, 690), (2330, 930), (2040, 1050), (1810, 1270), (1640, 1560), (1390, 1700), (1130, 1600), (980, 1390), (880, 1140)]))
RAM = [((1740, 1590), (1980, 1690), (2200, 1640), 92), ((1520, 1700), (1560, 2020), (1490, 2430), 96), ((560, 1200), (380, 1360), (270, 1520), 78), ((240, 1760), (260, 2000), (360, 2320), 78), ((1240, 560), (1400, 440), (1530, 420), 78), ((1790, 420), (2060, 380), (2420, 470), 78), ((2690, 830), (2760, 980), (2680, 1180), 86), ((2620, 1970), (2560, 2100), (2580, 2280), 86), ((1840, 2690), (2000, 2760), (2170, 2700), 82), ((840, 2720), (980, 2790), (1140, 2740), 82), ((1690, 2470), (1860, 2330), (1960, 2250), 66), ((2150, 2120), (2280, 2000), (2350, 1880), 66), ((1220, 1700), (1110, 1880), (1040, 2070), 70), ((900, 2220), (780, 2300), (690, 2400), 70), ((1660, 540), (1690, 740), (1650, 910), 64), ((1650, 1110), (1690, 1200), (1740, 1300), 64)]
PUE = [(VIA, 218)]+[(suave(LineString([a, b, c])), w) for a, b, c, w in RAM]; TIERRA = unary_union([*IS.values(), *IT]); TRAMO = [(l, w, l.buffer(w/2, cap_style=2)) for l, w in PUE]; PIS = unary_union([TIERRA.buffer(-6), *[q for _, _, q in TRAMO]]).buffer(1)
HOR = [(2590, 1580, 10)]; ALTS = [(1400, 1690), (2040, 1050), (430, 960), (1130, 690), (980, 1010), (2560, 380), (2440, 1300), (2890, 1540), (2470, 1870), (2380, 2560), (2870, 2760), (2590, 2940), (1300, 2850), (1660, 2920), (300, 2580), (640, 2900), (1660, 420), (240, 1640), (2060, 2190)]
mundo(3200, lambda X, Y: 0*X); M.sol = dict(sun=3.0, elev=45, az=-126, warm=(1, .88, .78), sky=(.36, .4, .86), skyk=.85); shapely.prepare(TIERRA)
def hexa(x, y, r, a=0): return Polygon([(x+math.cos(a+i*TAU/6)*r, y+math.sin(a+i*TAU/6)*r) for i in range(6)])
def alt(x, y):   # santuario: placa hexagonal de hielo azul con la runa, marcos de plata y seis piedras
    z = 5 if not TIERRA.contains(Point(x, y)) else 1; slab(hexa(x, y, 80), z-10, z+2, '#39406a', stone(), b=3); m = metal()
    for i in range(6): a, b = i*TAU/6, (i+1)*TAU/6; q = Polygon([(x+math.cos(t)*r, y+math.sin(t)*r) for t, r in ((a, 77), (b, 77), (b, 58), (a, 58))]).buffer(-1.6); slab(q, z-2, z+6, ['#c8d0e8', '#a8b4d4'][i % 2], m, b=2); px, py = x+math.cos(a)*68, y+math.sin(a)*68; slab(hexa(px, py, 9.5), z, z+15, OR, gold(), b=2.4); slab(hexa(px, py, 5), z+14, z+18, '#8ae8ff', glow(2.2), b=1)
    slab(hexa(x, y, 56), z-2, z+3, '#0c1838', gloss(), b=1); [slab(hexa(x, y, r).difference(hexa(x, y, r-2)), z+2, z+4.4, '#7ad8ff', glow(1.5), b=.4) for r in (51, 34)]; q = mover(simbolo('runa'), x, y, 0, 1.12); slab(q.buffer(1.4), z+2, z+5, '#e8f6ff', gloss(), b=.6); slab(q, z+3, z+7, '#9aeaff', glow(2), b=.6); DATA['altar'].append([round(x), round(y)]); luz(x, y, 130, '171,237,255', .12); lamp(x, y, z+46, '#8adcff', 5, 14)
# ---------------------------------------------------------------- calzadas de luz
def arcoiris():   # siete vías de cristal con juntas de luz
    m = mat('arco', .14, noise=.06, nscale=8, ao=.12, emit=.16, coat=.9); DATA['arco'] = []; seed(2); T0 = TIERRA.buffer(-26)
    for l, w, q in TRAMO:
        Tq = T0 if w > 200 else unary_union([T0, TRAMO[0][2].buffer(-3)]); shapely.prepare(Tq)
        n = max(6, round(l.length/30)); c = 7; h = w/c; T_ = [l.interpolate(i/n, normalized=True) for i in range(n+1)]; e = 1e-3; N_ = [];
        for i in range(n+1): a, b = l.interpolate(max(0, i/n-e), normalized=True), l.interpolate(min(1, i/n+e), normalized=True); d = math.hypot(b.x-a.x, b.y-a.y); N_.append((-(b.y-a.y)/d, (b.x-a.x)/d))
        f = lambda i, o: (T_[i].x+N_[i][0]*o, T_[i].y+N_[i][1]*o)
        for i in range(n):
            if Tq.contains(T_[i]) and Tq.contains(T_[i+1]): continue
            for j in range(c): o0, o1 = -w/2+j*h+.9, -w/2+(j+1)*h-.9; s = (j % 2)*.0; p = Polygon([f(i, o0), f(i+1, o0), f(i+1, o1), f(i, o1)]); p = p if p.is_valid else p.buffer(0); u = p.buffer(-.8); B(m).add(prism(u, -16, 5+RNG.uniform(-.6, .9), 2), mix(ARCO[j], '#7f86c8', .22)*RNG.uniform(.72, .98)) if u.geom_type == 'Polygon' and not u.is_empty else None
        g = q.difference(Tq); slab(g.buffer(-2), -20, -12, '#b8c8ff', glow(.9), b=1)
        for s in (-1, 1): L = LineString([f(i, s*(w/2+2)) for i in range(n+1)]).difference(Tq); [B(gold(), True).add(tube([(*p, 3) for p in k.coords], 5.4, 10), OR) for k in (L.geoms if hasattr(L, 'geoms') else [L]) if k.length > 10]; [(B(gold(), True).add(tr(lathe([(8, 0), (9, 5), (5, 9), (3.4, 15), (.4, 19)], 14), *p, 3), OR), sol(*p, 7)) for i in range(0, n+1, 4) for p in [f(i, s*(w/2+3))] if not Tq.contains(Point(p))]
        DATA['arco'].append([round(w), [[round(p.x), round(p.y)] for p in (l.interpolate(i/14, normalized=True) for i in range(15))]]); [luz(l.interpolate(d).x, l.interpolate(d).y, 190, r, .07) for d, r in zip(np.arange(60, l.length, 200), ['255,150,190', '255,230,140', '140,220,255', '200,150,255']*9)]
    vacio(SB.buffer(260).difference(PIS), 30); M.CAM.append(unary_union([q for _, _, q in TRAMO]))
def penas():
    CO_ = dict(asgard=['#8f8494', '#7a7088', '#a89c9c'], obs=['#8a7f96', '#746a86', '#a0949e'], ygg=['#5f7568', '#4c6058', '#78896f'], jot=['#8ab0cc', '#6f98bc', '#b4d0e2'], mid=['#7f7668', '#6a6258', '#968a74'], nid=['#4a3c44', '#3a2e38', '#5e4a4c'])
    for i, (k, p) in enumerate(IS.items()): seed(40+i); acantilado(p, CO_[k], 6, 16, 44, 30+i, cresta=['#dcecf6', '#c2dcec'] if k == 'jot' else None)
    for i, p in enumerate(IT): seed(60+i); acantilado(p, ['#7f7a94', '#6a6684', '#9490a4'], 5, 13, 38, 50+i)
    seed(8)   # cristales que asoman por debajo y pedruscos que flotan
    for k, c in (('asgard', '#ffd98a'), ('ygg', '#8affc0'), ('obs', '#8ad8ff'), ('jot', '#a8f0ff'), ('mid', '#c0a8ff'), ('nid', '#ff8a4a')):
        e = IS[k].buffer(34).exterior
        for j in range(13): p = e.interpolate((j+RNG.random()*.6)/13, normalized=True); c0 = IS[k].centroid; a = math.atan2(p.y-c0.y, p.x-c0.x); [B(cristal(c, 1.1)).add(tr(tr(lathe([(s*.7, 0), (s, s*1.6), (.4, s*4.4)], 6, False), tilt=('Y', 1.25)), p.x+RNG.uniform(-14, 14), p.y+RNG.uniform(-14, 14), -110-RNG.uniform(0, 60), rot=a+u), c) for s, u in ((RNG.uniform(9, 15), 0), (RNG.uniform(6, 9), .5), (RNG.uniform(6, 9), -.5))]
    q = SB.difference(PIS.buffer(150))
    for x, y in dispersa(q, 40, 130, 6): s = RNG.uniform(16, 44); z = -RNG.uniform(40, 160); B(stone()).add(tr(rock(s, .8, .3), x, y, z, rot=RNG.uniform(0, 6)), pick(['#7f7a94', '#6a6684', '#9490a4'], .1)); [B(stone()).add(tr(rock(s*RNG.uniform(.2, .4), .8, .3), x+RNG.uniform(-2, 2)*s, y+RNG.uniform(-2, 2)*s, z-20), pick(['#7f7a94', '#6a6684'], .1)) for _ in range(3)]; (B(cristal('#8ad8ff', 1.1)).add(tr(lathe([(s*.24, 0), (s*.3, s*.8), (.4, s*1.5)], 6, False), x, y, z+s*.4), '#8ad8ff') if RNG.random() < .3 else None)
def runas(x, y, a=0, s=1, c='#8adcff'):   # piedra rúnica
    z = gz(x, y); q = irreg(rrect(-17*s, -11*s, 17*s, 11*s, 6*s), -2, 2, int(x), 14, 2); B(stone()).add(tr(tr(prism(q, 0, 62*s, 6), tilt=('Y', .1)), x, y, z-3, rot=a), pick(['#6a7290', '#7a82a0', '#5c6484'], .06)); slab(mover(simbolo('runa'), x+3, y+2, a+math.pi/2, .34*s), z+58*s, z+62.5*s, c, glow(2.4), b=.3); sol(x, y, 20*s); luz(x, y, 70, '140,220,255', .1)
# ---------------------------------------------------------------- Asgard
def escudo(x, y, z, r, c, c2, a=0, k=0): B(wood(), True).add(tr(lathe([(r, 0), (r, 2), (r*.9, 4.2), (.4, 6.4)], 26), x, y, z), c); [slab(sector(x, y, r*.2, r*.88, a+i*TAU/4, a+i*TAU/4+TAU/8, 6), z+3, z+6.8, c2, wood(), b=.3) for i in range(4)] if k else None; B(metal(), True).add(tr(torus(r*.96, r*.085, 26, 6), x, y, z+2.6), '#c8ccd8'); B(metal(), True).add(tr(ball(r*.24, 12), x, y, z+5), OR)
def asgard():
    seed(12); x, y = 640, 700   # Valhalla: nave larga con el tejado hecho de escudos
    def val():
        L, w = 250, 92; an = math.atan2(62, w); B(wood()).add(tr(cbox(L*2, w*2-26, 60, 3)), '#8a5a34')
        for s in (-1, 1):
            for j in range(5):
                t = (j+.5)/5; v = s*(w*(1-t)+3); zz = 54+62*t
                for i in range(17): u = -L+14+(i+(j % 2)*.5)*(2*L-20)/16.5; c, c2 = [('#c23a3a', '#f0e6d2'), ('#2f5aa8', '#f0d070'), ('#d8a040', '#7a2f2a'), ('#2f8a6a', '#f0e6d2'), ('#e6dcc8', '#2f5aa8')][(i*3+j*2) % 5]; grupo(lambda: escudo(0, 0, 0, 17.6, c, c2, RNG.uniform(0, 1), 1), u, v, zz-4)
        for i in range(17): B(gold(), True).add(tr(cbox(30, 16, 12, 4), -L+15+i*30, 0, 112), pick(OC))
        for s in (-1, 1): [B(gold(), True).add(tube(cur([(s*(L-6), v, 60+(92-abs(v))*.67), (s*(L+20), v*.6, 66+(92-abs(v))*.67), (s*(L+34), v*.2, 116)]), 5, 9, 3), OR) for v in (-86, 86)]; B(gold(), True).add(tube(cur([(s*(L-10), 0, 118), (s*(L+34), 0, 128), (s*(L+62), 0, 150), (s*(L+86), 0, 146)]), 9, 12, 4), OR); el(s*(L+88), 0, 146, 15, 9, 8, OR, gold()); [B(gold(), True).add(tube([(s*(L+80), q*6, 152), (s*(L+66), q*15, 158)], 2.6, 7, .6), OR) for q in (-1, 1)]
        B(wood()).add(tr(cbox(12, 60, 50, 3), L-2, 0), '#4a2c1c')
    grupo(val, x, y, 0, -.2); solcaja(x, y, 520, 180, -.2)
    # palacio de tubos de oro, escalonado como un órgano
    px, py = 830, 400
    for r, n, h, R in ((0, 1, 330, 46), (62, 6, 260, 27), (108, 12, 200, 24), (150, 18, 140, 22), (188, 24, 86, 20), (222, 30, 44, 18)):
        for i in range(n):
            a = i*TAU/n+r*.01; f = 1-.42*max(0, math.sin(a))**2; u, v = px+math.cos(a)*r*1.12, py+math.sin(a)*r*.86; hh = h*f; c = OC[(i+int(r)) % 4]; B(gold(), True).add(tr(lathe([(R*1.05, -4), (R, 6), (R, hh-6), (R*1.07, hh-3), (R*1.07, hh), (R*.8, hh+2), (R*.72, hh-10), (.4, hh-10)], 26), u, v), c)
            if i % 3 == 0 and r: slab(circle(u, v, R*.55, 18), hh-11, hh-7, '#ffe9a8', glow(1.4), b=.4)
    slab(star(px, py, 34, 14, 8), 321, 332, '#fff0b8', glow(2.2), b=2); solmasa(shapely.affinity.scale(circle(px, py, 236), 1.12, .88), 34); luz(px, py, 300, '255,214,130', .14)
    pat = irreg(rrect(330, 820, 1010, 1130, 90), -8, 8, 5, 60).intersection(IS['asgard'].buffer(-40)); cobbles(pat, 40, -4, 6, BLA, gap=3); curb(pat, 15, -3, 12, OC, 44, 3, gold()); M.CAM.append(pat)
    q = irreg(circle(800, 880, 90, 30), -6, 6, 3, 40); lago(q, water('asg', '#2a6ad0', '#a8f0ff', '#ffffff', scale=2.6), 'agua', orilla=None, corte=17, prof=20); curb(q.buffer(18).difference(q), 18, -4, 16, BLA, 34, 3); B(gold(), True).add(tr(lathe([(26, -20), (18, 6), (12, 20), (22, 30), (20, 33), (.4, 30)], 26), 800, 880), OR)
    for (u, v, a) in ((610, 1040, 0), (560, 880, .1)): grupo(banquete, u, v, 0, a); solcaja(u, v, 170, 46, a)
    [estatua(u, v, 1.9, a, OR, gold(), cosa=k, ped=BLA) for u, v, a, k in ((900, 1070, 2.4, 'escudo'), (740, 1130, -2.0, 'rayo'))]; [lobo(u, v, a) for u, v, a in ((800, 1040, 1.9), (960, 860, 2.4))]
    for u, v in ((360, 700), (380, 520), (1130, 800), (1010, 900), (520, 430)): brasero(u, v, 17, 30)
    for i, (u, v) in enumerate(dispersa(IS['asgard'].buffer(-70).difference(unary_union([pat.buffer(40), Polygon(sbox(370, 560, 910, 840).exterior), sbox(540, 180, 1120, 640), *[circle(a, b, 170) for a, b in ALTS], *[t.buffer(60) for _, _, t in TRAMO]])), 14, 120, 4)): copa(u, v, RNG.uniform(74, 100), 'o', i % 2)
def banquete():
    B(wood()).add(tr(cbox(170, 40, 6, 3), 0, 0, 20), '#9a6438'); [B(wood()).add(tr(cbox(8, 34, 20, 1), u, 0), '#6a4226') for u in (-70, 70)]; [B(wood()).add(tr(cbox(160, 13, 10, 3), 0, v), '#7a4c2c') for v in (-34, 34)]
    for i in range(9): u = -70+i*17.5; v = 9 if i % 2 else -9; (B(gold(), True).add(tr(lathe([(4, 0), (5, 8), (4, 8), (.4, 5)], 14), u, v, 26), OR) if i % 3 else (B(metal(), True).add(tr(lathe([(11, 0), (13, 2.4), (.4, 1.6)], 22), u, 0, 26), '#c8ccd8'), el(u, 0, 31, 8, 6, 5, '#a8562a', gloss())))
def lobo(x, y, a):   # lobos tumbados de piedra azul
    c = '#5f6c94'
    def en(): el(-6, 0, 22, 38, 20, 19, c, stone()); el(28, 0, 34, 17, 15, 14, c, stone()); el(43, 0, 30, 12, 8, 7, c, stone()); [B(stone(), True).add(tr(lathe([(6, 0), (.6, 14)], 5), 24, q*9, 42), c) for q in (-1, 1)]; [el(34, q*7, 42, 2.6, 2.6, 2.4, '#8ae8ff', glow(3)) for q in (-1, 1)]; [el(24, q*17, 7, 20, 6.4, 6, c, stone()) for q in (-1, 1)]; B(stone(), True).add(tube(cur([(-38, 0, 14), (-58, 16, 10), (-44, 30, 9)]), 7, 10, 3), c); slab(rrect(-62, -32, 58, 36, 10), -4, 8, '#8a90b0', stone(), b=2)
    grupo(en, x, y, 0, a); [sol(x+math.cos(a)*u, y+math.sin(a)*u, 27) for u in (-24, 18)]
# ---------------------------------------------------------------- observatorio
def observatorio():
    x, y = 2720, 520; seed(13)
    for r0, r1, n, c, z in ((236, 284, 44, BLA, 6), (196, 234, 40, OC, 8), (150, 194, 32, ['#22305e', '#2a3a70', '#1c284e'], 6), (112, 148, 24, OC, 9)): ringstones(x, y, r0, r1, n, z-8, 8, c, b=2, m=gold() if c is OC else gloss() if z == 6 and c is not BLA else None)
    slab(circle(x, y, 111, 60), -4, 8, '#141f4a', gloss(), b=1); R_ = random.Random(4); P_ = [(x+math.cos(a)*d, y+math.sin(a)*d) for a, d in ((R_.uniform(0, TAU), 100*math.sqrt(R_.random())) for _ in range(26))]; [slab(star(*p, 6 if i % 4 == 0 else 3.6, 1.6, 4), 7, 9.6, '#fff0c0', glow(1.8), b=.2) for i, p in enumerate(P_)]; [slab(LineString([P_[i], P_[i+1]]).buffer(.7), 7, 8.8, '#8ab8ff', glow(1), b=.1) for i in range(0, 24) if math.dist(P_[i], P_[i+1]) < 90]
    for i in range(12):   # costillas de la cúpula abierta
        a = i*TAU/12+.13
        if abs(((a-math.atan2(690-y, 2560-x)+math.pi) % TAU)-math.pi) < .33 or abs(((a-math.pi/2+math.pi) % TAU)-math.pi) < .3 or abs(((a-math.pi+math.pi) % TAU)-math.pi) < .22: continue
        B(gold(), True).add(tube(cur([(x+math.cos(a)*r, y+math.sin(a)*r, z) for r, z in ((292, 0), (290, 90), (262, 150), (222, 184))]), 15, 12, 6), OC[i % 4]); sol(x+math.cos(a)*290, y+math.sin(a)*290, 20); B(stone()).add(tr(cbox(46, 40, 22, 4), x+math.cos(a)*292, y+math.sin(a)*292, -4, rot=a), BLA[0])
    B(gold(), True).add(tr(lathe([(52, 0), (52, 10), (42, 16), (36, 40), (44, 46), (44, 52), (.5, 52)], 40), x, y, 6), OR); [B(gold(), True).add(tr(tr(torus(R, 4.4, 60, 9), tilt=(e, t)), x, y, 92), OC[k]) for k, (R, e, t) in enumerate(((66, 'X', .5), (56, 'Y', .8), (47, 'X', -.9)))]; B(cristal('#8ae0ff', 2.6), True).add(tr(ball(24, 30), x, y, 92), '#a8ecff'); sol(x, y, 58); DATA['orbe'] = [x, y]; lamp(x, y, 170, '#8adcff', 20, 22); luz(x, y, 300, '150,220,255', .16)
    B(metal(), True).add(tr(prism(Polygon([(0, -5), (92, -4), (108, 0), (92, 4), (0, 5)]), 0, 4, 1.6), x+60, y+74, 12, rot=.7), '#dfe8f8'); B(gold(), True).add(tr(cbox(9, 40, 8, 2), x+58, y+72, 11, rot=.7), OR); B(gold(), True).add(tube([(x+56, y+70, 15), (x+36, y+53, 15)], 4.4, 9), OR); M.CAM.append(circle(x, y, 288))
    # boca por la que sale disparado el puente, hacia la esquina
    bx, by = x+212, y-212
    [B(gold(), True).add(tr(tr(torus(R, 9, 50, 10), tilt=('X', 1.2)), bx+k*22, by-k*22, 30, rot=-math.pi/4+math.pi/2), OC[k]) for k, R in enumerate((62, 50, 38))]; sol(bx, by, 48); DATA['boca'] = [bx+40, by-40]
# ---------------------------------------------------------------- árbol del mundo
def arbol():
    x, y = 2590, 1580; seed(15); m = mat('corteza', .84, noise=.3, nscale=3, streak=(1, 7, 1), bump=.7, bscale=16, ao=.8); c = ['#7a5f4a', '#8d705a', '#66503e']
    B(m, True).add(tr(lathe([(118, -6), (92, 16), (78, 60), (70, 130)], 40), x, y), c[0]); [B(glow(.4) if k == 0 else wood()).add(tr(cyl(r, 1.6, 40, .3), x, y, 129+k*.5), q) for k, (r, q) in enumerate(((70, '#c8a06a'), (58, '#a87c4a'), (46, '#d0a870'), (34, '#a87c4a'), (22, '#d8b47c'), (10, '#8a6238')))]
    RA = []
    for i in range(9):   # raíces: dejan pasillos entre ellas
        a = i*TAU/9+.25; L = [250, 330, 280, 350, 260, 320, 340, 270, 310][i]; g = RNG.uniform(-.35, .35); P_ = [(x+math.cos(a+g*t+.12*math.sin(t*7+i))*(70+L*t), y+math.sin(a+g*t+.12*math.sin(t*7+i))*(70+L*t)) for t in np.linspace(0, 1, 9)]
        if any(LineString(P_).distance(Point(*q)) < 112 for q in ALTS) or any(LineString(P_).intersects(t.buffer(30)) for _, _, t in TRAMO): P_ = P_[:5]
        B(m, True).add(tube(cur([(*p, 26*(1-t)-2) for p, t in zip(P_, np.linspace(0, 1, len(P_)))]), 33, 14, 7), c[i % 3]); RA.append(P_); [sol(*p, 28*(1-j/len(P_))+7) for j, p in enumerate(P_[1:])]; [B(glow(2.4), True).add(tube(cur([(p[0]+s*7, p[1]+s*4, 27*(1-t)+20*(1-t)+8) for p, t in zip(P_[:-1], np.linspace(0, 1, len(P_)))]), 1.3, 6), '#8affc0') for s in (-1, 1)]
    sol(x, y, 106); DATA['arbol'] = [x, y]; NU = ['#ffd36a', '#8ae0ff', '#7affa0', '#ff8a5a', '#c8a0ff', '#fff4d0', '#6a9aff', '#ff7ac0', '#a8f0e0']
    for i in range(9):   # nueve mundos colgados de sus ramas
        a = i*TAU/9-.1; r = 150+(i % 3)*34; px, py = x+math.cos(a)*r, y+math.sin(a)*r; B(m, True).add(tube(cur([(x+math.cos(a+.2)*52, y+math.sin(a+.2)*52, 118), (x+math.cos(a+.16)*r*.62, y+math.sin(a+.16)*r*.62, 168), (px, py, 176)]), 13, 11, 4), c[(i+1) % 3]); B(gloss(), True).add(tr(ball(19, 28), px, py, 168), NU[i]); B(gold(), True).add(tr(tr(torus(26, 1.7, 40, 7), tilt=('X', .5+.2*i)), px, py, 168), OR); luz(px, py, 90, ','.join(str(int(NU[i][k:k+2], 16)) for k in (1, 3, 5)), .12)
        for k in range(16): t = RNG.uniform(.3, 1.1); u, v = x+math.cos(a+.14)*r*t+RNG.gauss(0, 20), y+math.sin(a+.14)*r*t+RNG.gauss(0, 20); bush(u, v, RNG.uniform(8, 14), 158, cols=('#1f6a4a', '#3a9a62', '#7ad89a', '#d8ffd0'), leafs=5, dens=.07)
    for i, (px, py, r, w) in enumerate(((2330, 1690, 58, water('p1', '#1a4ab0', '#8ae0ff', '#fff', scale=2.6)), (2800, 1330, 54, water('p2', '#b07a1a', '#ffe08a', '#fff', scale=2.6)), (2760, 1840, 56, water('p3', '#3a1a8a', '#c0a0ff', '#fff', scale=2.6)))):   # los tres pozos
        q = circle(px, py, r, 40); lago(q, w, 'agua', orilla=None, corte=0, prof=20); [curb(q.buffer(17).difference(q), 17, -4, 18, ['#8f96a8', '#7a8296', '#a4aabb'], 24, 3)]; sol(px, py, r+10); runas(px+r+34, py-12, .3, .8)
# ---------------------------------------------------------------- isla helada
def helada():
    x, y = 2600, 2640; seed(16); q = irreg(shapely.affinity.scale(circle(2600, 2690, 150, 40), 1.25, .8), -18, 18, 6, 60); LAG = q; slab(q, -24, -5, '#5aa8d8', mat('hielo', .1, noise=.2, nscale=3, coat=1, ao=.3), b=2)
    # bajo el hielo duerme un gigante: cara y mano
    cs = lin('#2a6aa8'); f = lambda P, k: slab(LineString(P).buffer(6), -8, -4.4, cs*k, mat('hielo', .1), b=.4); el_ = lambda u, v, a, b, k: slab(shapely.affinity.translate(shapely.affinity.scale(circle(0, 0, 1, 24), a, b), u, v), -8, -4.2+k*.2, cs*k, mat('hielo', .1), b=.4); el_(2570, 2690, 84, 66, 1); el_(2570, 2742, 52, 44, .8); [el_(2570+s*32, 2676, 17, 9, 2.6) for s in (-1, 1)]; el_(2570, 2706, 11, 20, 1.3); el_(2570, 2742, 28, 7, .45); [f([(2716+i*17, 2664), (2716+i*17+(i-1.5)*5, 2632-6*(i % 3))], .9) for i in range(4)]; el_(2742, 2692, 38, 34, .9)
    for _ in range(22): a = RNG.uniform(0, TAU); p = [(2600+RNG.uniform(-150, 150), 2690+RNG.uniform(-95, 95))]; [p.append((p[-1][0]+math.cos(a+RNG.uniform(-.7, .7))*24, p[-1][1]+math.sin(a+RNG.uniform(-.7, .7))*20)) for _ in range(3)]; g = LineString(p).buffer(1.1).intersection(q); [slab(h, -6, -3.6, '#e8faff', gloss(), b=.2) for h in polys(g)]
    for i in range(54): p = q.exterior.interpolate(i/54, normalized=True); B(stone()).add(tr(rock(RNG.uniform(10, 18), .7), p.x, p.y, -6), '#eef8ff')
    def pico(px, py, s, n=6): [B(cristal('#9fe8ff', .35)).add(tr(tr(lathe([(r*.8, 0), (r, h*.5), (.4, h)], 6, False), tilt=('Y', t)), px+math.cos(a)*d, py+math.sin(a)*d, -4, rot=a), pick(['#9adcf8', '#c8f2ff', '#7ac4ec'], .06)) for a, d, r, h, t in [(0, 0, 21*s, 120*s, 0)]+[(i*TAU/n+RNG.uniform(-.3, .3), 19*s, RNG.uniform(9, 14)*s, RNG.uniform(50, 86)*s, RNG.uniform(.35, .7)) for i in range(n)]]; sol(px, py, 34*s); luz(px, py, 110, '150,230,255', .1)
    for i, (px, py) in enumerate(dispersa(IS['jot'].buffer(-56).difference(unary_union([q.buffer(64), *[circle(a, b, 150) for a, b in ALTS], *[t.buffer(60) for _, _, t in TRAMO], circle(2890, 2540, 130)])), 24, 96, 7)): pico(px, py, RNG.uniform(.7, 1.25)) if i % 3 else abeto(px, py, RNG.uniform(48, 66))
    # yelmo de gigante medio enterrado
    hx, hy = 2890, 2540; V, F = ball(1, 50, True); B(metal(), True).add(tr((V*np.array([84, 74, 64]), F), hx, hy, -6), '#6f8098'); [B(gold(), True).add(tube([(hx+math.cos(a)*85*math.cos(t), hy+math.sin(a)*75*math.cos(t), -5+65*math.sin(t)) for t in np.linspace(.05, 1.5, 10)], 5.4, 9), OR) for a in np.linspace(0, TAU, 7)[:-1]]; B(gold(), True).add(tr((torus(1, .075, 60, 9)[0]*np.array([84, 74, 60]), torus(1, .075, 60, 9)[1]), hx, hy, 2), OR); el(hx, hy, 60, 13, 13, 11, OR, gold()); [B(mat('cuerno', .5, noise=.2, nscale=5, coat=.3), True).add(tube(cur([(hx, hy+s*62, 24), (hx-20, hy+s*118, 40), (hx-74, hy+s*146, 66), (hx-126, hy+s*122, 70)]), 21, 14, 3), '#e8dcc0') for s in (-1, 1)]; sol(hx, hy, 80); [sol(hx-40, hy+s*122, 28) or sol(hx-94, hy+s*134, 20) for s in (-1, 1)]
def abeto(x, y, r):   # abeto nevado visto desde arriba
    z = gz(x, y); B(wood(), True).add(tr(cyl(r*.14, 20, 12), x, y, z), '#5a4030')
    for k in range(5):
        R = r*(1-k*.19); n = 13-k; V, F, K = [(0, 0, 34+k*21)], [], [lin('#f4fbff')]
        for i in range(n*2): a = i*math.pi/n+k*.3; q = R*(1 if i % 2 == 0 else .72); V.append((math.cos(a)*q, math.sin(a)*q, 12+k*19-(4 if i % 2 == 0 else 0))); K.append(lin(['#2f6a5a', '#8ab8b0'][i % 2]))
        F = [[0, 1+i, 1+(i+1) % (2*n)] for i in range(2*n)]; B(leaf()).add(tr((np.array(V), F), x, y, z), np.array(K))
    sol(x, y, r*.42)
# ---------------------------------------------------------------- aldea
def aldea():
    seed(18); T_ = (('#b08a4a', '#9a763c', '#c49c5a', '#86652f'), ('#7f9a4a', '#6a843c', '#94ad5a', '#5a7234'), ('#8a5a3a', '#754a2e', '#9c6a46', '#643e26'))
    for i, (x, y, L, w, a) in enumerate(((1330, 2610, 124, 52, .25), (1690, 2690, 116, 50, -.6), (1480, 2880, 118, 50, .08))):   # casas largas con techo de barco volcado
        def en():
            n = 26; m = 11; B(wood()).add(tr(cbox(L*1.8, w*1.3, 34, 3)), '#7a5434')
            for s in (-1, 1):
                for j in range(m):
                    t = j/m
                    for k in range(n): u0 = -1+2*k/n; u = u0+1/n; W = w*(1-.42*u*u); v = s*W*(1-t); z = 26+54*(t**.8)+16*u*u*t; B(cloth()).add(tr(tr(cbox(2*L/n+1.4, W/m+7, 5, 1.8), tilt=('X', -s*.75)), u*L*1.03, v, z), pick(T_[i], .1))
            B(wood(), True).add(tube(cur([(-L*1.2, 0, 116), (-L*.9, 0, 97), (0, 0, 82), (L*.9, 0, 97), (L*1.2, 0, 116)]), 5.6, 9), '#6a4428'); [B(wood(), True).add(tube(cur([(e*L*1.02, s*w*.5, 34), (e*L*1.07, 0, 98), (e*L*1.16, -s*17, 124)]), 4, 8, 2), '#8a5c38') for e in (-1, 1) for s in (-1, 1)]; [escudo(u, w*.98, 20, 13, c, '#f0e6d2', .3, 1) for u, c in ((-60, '#c23a3a'), (-28, '#2f5aa8'), (30, '#d8a040'), (62, '#2f8a6a'))]; B(soil()).add(tr(cyl(9, 3, 16, .5), 10, 0, 84), '#14100e')
        grupo(en, x, y, 0, a); solcaja(x, y, L*2, w*2, a)
    fogata(1510, 2740, 26); [B(wood(), True).add(tr(tr(cyl(11, 56, 14, 2), tilt=('Y', math.pi/2)), 1510+math.cos(b)*74-28*math.cos(b+1.57), 2740+math.sin(b)*74-28*math.sin(b+1.57), 9, rot=b+math.pi/2), '#7a5434') for b in (.6, 2.3, 4.2)]
    for x, y in ((1200, 2740), (1250, 2690)): [B(wood()).add(tr(cbox(80, 6, 5, 1), x, y+i*13, 4+i*0), '#8a5c38') for i in range(0)]
    for j in range(5): matas(1560+NR.uniform(0, 150, 30), np.full(30, 2560+j*15)+NR.normal(0, 2, 30), 8, ['#d8b04a', '#c49a3a', '#e8c868'], alto=2.2)
    [barril(*p) for p in ((1400, 2700), (1425, 2716), (1610, 2790))]; [caja(*p) for p in ((1390, 2960), (1620, 2610))]; runas(1230, 2930, .4); runas(1790, 2830, -.5); runas(1420, 2460, .1)
    # drakkar amarrado al borde, flotando en el vacío
    W_ = ['#9a6438', '#85542e', '#a87244']
    def dr():
        q = Polygon([(math.cos(t)*215*(1 if math.cos(t) > 0 else 1), math.sin(t)*54*(abs(math.sin(t))**.15)) for t in np.linspace(0, TAU, 60)[:-1]]); [slab(q.buffer(-24+i*6), -80+i*14, -64+i*14, W_[i % 3], wood(), b=3) for i in range(5)]; slab(q.difference(q.buffer(-8)), -14, 2, W_[1], wood(), b=3); slab(q.buffer(-8), -26, -20, '#6a4226', wood(), b=1)
        for v in np.arange(-40, 41, 13): [slab(h, -20, -16, pick(['#b88450', '#a87444'], .07), wood(), b=1) for h in polys(q.buffer(-10).intersection(sbox(-190, v+.7, 190, v+12.3)))]
        for i in range(11): u = -132+i*26; [grupo(lambda: escudo(0, 0, 0, 13.4, ['#c23a3a', '#e6dcc8', '#2f5aa8', '#d8a040'][i % 4], ['#f0d070', '#c23a3a', '#f0e6d2', '#7a2f2a'][i % 4], .4, 1), u, s*(53*math.sqrt(max(.1, 1-(u/215)**2))+4), -8) for s in (-1, 1)]; [B(wood(), True).add(tube([(u, s*44, -4), (u-26, s*122, -46)], 2.4, 7), '#c89a5a') for s in (-1, 1)] if i % 2 else None
        for s in (-1, 1): B(wood(), True).add(tube(cur([(s*204, 0, -14), (s*236, 0, 12), (s*244, 0, 44), (s*(262 if s > 0 else 226), 0, 60)]), 11, 12, 6), W_[2])
        el(272, 0, 62, 20, 10, 9, OR, gold()); [B(gold(), True).add(tube(cur([(262, q*7, 68), (250, q*14, 76), (240, q*13, 74)]), 3, 7, .8), OR) for q in (-1, 1)]; B(wood(), True).add(tr(cyl(8, 170, 14), 0, 0, -20), W_[0]); B(wood(), True).add(tube([(0, -96, 128), (0, 96, 128)], 5, 9), W_[0]); n = 24
        for i in range(8): v0, v1 = -92+i*23, -69+i*23; V = [(6+46*math.sin(t*math.pi)**.8*(1-.18*abs(w)/92)+t*10, w, 126-86*t) for w in (v0, v1) for t in np.linspace(0, 1, 9)]; ff = [[j, j+1, 9+j+1, 9+j] for j in range(8)]; c = ['#c8343a', '#f4ead6'][i % 2]; B(cloth(), True).add((np.array(V), ff), c); B(cloth(), True).add((np.array(V)+np.array([-.6, 0, 0]), [g[::-1] for g in ff]), c)
    grupo(dr, 1480, 3122, -30, .04, .95)
    B(wood()).add(tr(cbox(46, 100, 7, 2), 1490, 3075, -8), '#9a6438') if False else None
# ---------------------------------------------------------------- forja
def forja():
    x, y = 480, 2660; seed(19); LV = suave(LineString([(240, 2400), (330, 2560), (430, 2620), (470, 2720), (430, 2850), (470, 3040)])).buffer(24); LV = irreg(LV, -5, 9, 4, 26, 4); PS = [(424, 2630, .7), (440, 2850, 1.7)]; PT = unary_union([mover(sbox(-32, -56, 32, 56), a, b, r-1.57) for a, b, r in PS]); LV = LV.intersection(IS['nid'].buffer(-26)); LV = polys(LV)[0]; lago(LV, lava('magma'), 'lava', z=-9, orilla=['#3a2e34', '#4a3a3c'], corte=0, prof=24); g = LV.buffer(-4)
    while not g.is_empty: [DATA['agua'].append([round(c[0]), round(c[1]), 15]) for h in polys(g) for c in h.exterior.segmentize(24).coords if not PT.contains(Point(c[:2]))]; g = g.buffer(-20)
    for a, b, r in PS: grupo(lambda: [B(metal()).add(tr(cbox(64, 15, 9, 2), 0, -52+i*17.4, -2), pick(['#6a6470', '#585260'], .06)) for i in range(7)] and [B(gold(), True).add(tube([(s*31, -58, 9), (s*31, 58, 9)], 3.6, 9), OR2) for s in (-1, 1)], a, b, 0, r-1.57)
    # yunque de gigantes con el martillo encima
    ax, ay = 640, 2640; mt = metal(); q = unary_union([sbox(-86, -40, 60, 40), Polygon([(58, -34), (150, -5), (150, 5), (58, 34)])]); 
    def yun(): slab(rrect(-74, -46, 74, 46, 12), -4, 18, '#3c3844', mt, b=4); slab(rrect(-44, -28, 44, 28, 8), 16, 40, '#4a4654', mt, b=3); slab(q, 38, 62, '#6a6676', mt, b=5); slab(sbox(-60, -10, 26, 10), 60, 65, '#ff9a3a', glow(3.4), b=2); B(mt).add(tr(cbox(66, 44, 44, 7), -20, -4, 66, rot=.5), '#aab4c8'); [B(gold()).add(tr(tr(cbox(8, 47, 46, 3), u, 0), -20, -4, 65, rot=.5), OR) for u in (-26, 26)]; slab(mover(simbolo('runa'), -20, -4, .5, .72), 108, 113, '#8ae8ff', glow(3), b=.6); B(wood(), True).add(tube([(-12, 18, 88), (28, 108, 70)], 8, 12), '#6a4026'); B(gold(), True).add(tr(ball(11, 16), 30, 112, 69), OR)
    grupo(yun, ax, ay, 0, -.15); solcaja(ax, ay, 170, 92, -.15); sol(ax+110, ay-14, 24); sol(ax+22, ay+96, 14); luz(ax, ay, 170, '255,170,90', .28); lamp(ax-20, ay+20, 110, '#ff9a4a', 9, 14)
    # horno: tres torres con boca de fuego, fuelles y engranajes
    fx, fy = 420, 2430
    for i, (u, v, r, h) in enumerate(((-60, 0, 60, 130), (50, -16, 48, 100), (0, 60, 40, 76))): ringstones(fx+u, fy+v, r*.5, r, round(r/3.6), h-8, 12, ['#4a4048', '#5a4c50', '#3c343e'], b=3); B(stone(), True).add(tr(lathe([(r*1.08, -8), (r*.94, h)], 34, False), fx+u, fy+v), '#463c44'); slab(circle(fx+u, fy+v, r*.55, 26), h-26, h-18, '#ff7a24', lava('horno'), b=1); [B(gold(), True).add(tr(torus(r*1.01, 3.6, 40, 8), fx+u, fy+v, z), OR2) for z in (h*.4, h*.8)]; sol(fx+u, fy+v, r); lamp(fx+u, fy+v, h+30, '#ff8a3a', 10, 16)
    DATA['humo'] = [[fx-60, fy], [fx+50, fy-16]]; luz(fx, fy, 260, '255,140,60', .3)
    for u, v, r, c in ((250, 2760, 58, OR2), (330, 2810, 36, '#8a8494'), (216, 2850, 30, '#8a8494')): gear(u, v, r, 14, c, 14, 0, metal()); slab(circle(u, v, r*.34, 26), 12, 22, '#4a4654', metal(), b=2); sol(u, v, r)
    for i in range(3): px, py = 560+i*44, 2830+i*8; B(metal()).add(tr(cbox(34, 34, 26, 4), px, py, 0, rot=.2*i), '#5a5460'); slab(circle(px, py, 12, 18), 24, 28, ['#ffb04a', '#8ae8ff', '#c0a0ff'][i], glow(2.6), b=.6); sol(px, py, 23)
    seed(3); [B(cristal(c, .9)).add(tr(tr(lathe([(8, 0), (10, 16), (.4, RNG.uniform(34, 54))], 6, False), tilt=('Y', .4)), px+RNG.uniform(-15, 15), py+RNG.uniform(-15, 15), -3, rot=RNG.uniform(0, 6)), c) for px, py, c in ((760, 2540, '#c0a0ff'), (560, 2960, '#ff9a6a'), (730, 2800, '#8ae8ff')) for _ in range(6)]; [sol(*p, 22) for p in ((760, 2540), (560, 2960), (730, 2800))]
    # vías con vagonetas de mineral, armeros y columnas de basalto
    L = suave(LineString([(210, 2700), (300, 2690), (380, 2740)])); L2 = suave(LineString([(520, 2540), (600, 2500), (700, 2440), (740, 2470)]))
    for l in (L2,):
        for i in range(int(l.length/17)): p, q = l.interpolate(i*17), l.interpolate(i*17+1); a = math.atan2(q.y-p.y, q.x-p.x); B(wood()).add(tr(cbox(8, 44, 4, 1), p.x, p.y, -1, rot=a), '#5a3a2a')
        for o in (-13, 13): B(metal(), True).add(tube([(*c, 5) for c in l.parallel_offset(o).coords], 2.2, 7), '#a8a4b4')
        for d, c in ((50, '#8ae8ff'), (118, '#ffb04a')):
            p, q = l.interpolate(d), l.interpolate(d+1); a = math.atan2(q.y-p.y, q.x-p.x)
            def vag(): slab(rrect(-26, -19, 26, 19, 5), 8, 30, '#6a6474', metal(), b=2); slab(rrect(-22, -15, 22, 15, 4), 28, 31, '#1c161c', soil(), b=.4); [B(cristal(c, 1)).add(tr(rock(RNG.uniform(6, 10), .9, .2), RNG.uniform(-15, 15), RNG.uniform(-9, 9), 32, rot=i), c) for i in range(9)]
            grupo(vag, p.x, p.y, 0, a); sol(p.x, p.y, 25)
    for x, y, a in ((560, 2360, .2), (800, 2650, 1.4)):
        def arm(): B(wood()).add(tr(cbox(96, 12, 26, 2)), '#5a3a2a'); [(B(wood(), True).add(tube([(-36+i*18, 10, 6), (-36+i*18, -12, 44)], 2, 7), '#7a5434'), slab(shapely.affinity.translate(Polygon([(-2, 0), (-11, -9), (-10, -20), (0, -15), (10, -20), (11, -9), (2, 0)]), -36+i*18, -4), 40, 45, '#c8d0e0', metal(), b=1)) for i in range(5)]
        grupo(arm, x, y, 0, a); solcaja(x, y, 96, 20, a)
    seed(6)
    for x, y in ((180, 2540), (230, 2940), (420, 3000), (700, 3010), (800, 2560), (620, 2330)):
        for i in range(7): a = i*TAU/6; u, v = (x, y) if i == 6 else (x+math.cos(a)*22, y+math.sin(a)*22); h = RNG.uniform(16, 70); B(stone()).add(prism(hexa(u, v, 12.6, math.pi/6), -6, h, 1.6), pick(['#3c323c', '#4c404a', '#2f2730'], .1))
        sol(x, y, 32)
def islotes():
    seed(20); [alt(x, y) for x, y in ALTS]
    for i, p in enumerate(IT):
        c = p.centroid; n = 0
        for x, y in dispersa(p.buffer(-24).difference(unary_union([circle(c.x, c.y, 100 if (round(c.x) in [a for a, _ in ALTS] or i < 3) else 40), *[t.buffer(16) for _, _, t in TRAMO]])), 5, 60, i+2): runas(x, y, RNG.uniform(-.5, .5), .75)
    x, y = 1640, 1010; slab(circle(x, y, 46, 40), -4, 8, BLA[0], stone(), b=3); B(gold(), True).add(tr(torus(44, 4, 50, 9), x, y, 9), OR); B(cristal('#c8a0ff', 1.8)).add(tr(lathe([(14, 0), (21, 34), (.5, 92)], 6, False), x, y, 6), '#d0b0ff'); sol(x, y, 40); luz(x, y, 170, '200,160,255', .2); lamp(x, y, 110, '#c8a0ff', 9, 14)
    x, y = 1010, 2170; slab(circle(x, y, 46, 40), -4, 8, BLA[0], stone(), b=3); B(gold(), True).add(tr(torus(44, 4, 50, 9), x, y, 9), OR); B(cristal('#ffd070', 1.8)).add(tr(lathe([(14, 0), (21, 34), (.5, 92)], 6, False), x, y, 6), '#ffdc90'); sol(x, y, 40); luz(x, y, 170, '255,210,120', .2); lamp(x, y, 110, '#ffd070', 9, 14)
def suelo_():
    T = {k: p for k, p in IS.items()}; G = TIERRA.buffer(10).difference(unary_union([h.buffer(4) for h in M.hoyos]) if M.hoyos else Point(-999, -999)); G = G.difference(irreg(shapely.affinity.scale(circle(2600, 2690, 150, 40), 1.25, .8), -18, 18, 6, 60)); shapely.prepare(G); [shapely.prepare(p) for p in T.values()]
    PAL = dict(asgard=['#5f8a5a', '#8ab46a', '#c0d488'], obs=['#5a5f86', '#7a80a4', '#a4a8c4'], ygg=['#2f6a50', '#4f9a68', '#9ad88a'], jot=['#a8c8e4', '#d8ecf8', '#ffffff'], mid=['#5a7a42', '#86a052', '#b8bc70'], nid=['#3a2e36', '#5a464a', '#7f605a'])
    def cf(X, Y, Z):
        n1, n2, n3 = fnoise(X, Y, .006, 1), fnoise(X, Y, .03, 2), fnoise(X, Y, .1, 3, 2); t = np.clip(.5+.55*n1+.28*n2+.12*n3, 0, 1); c = ramp(t, [(0, '#4c6a6a'), (.5, '#6f9078'), (1, '#a4bc90')]); 
        for k, p in T.items(): o = shapely.contains_xy(p.buffer(20), X, Y)[..., None]; a, b, d = PAL[k]; c = np.where(o, ramp(t, [(0, a), (.5, b), (1, d)]), c)
        e = sm((26-shapely.distance(TIERRA.boundary, shapely.points(X, Y))+n2*14)/22)[..., None]*.7; return c*(1-e)+ramp(np.clip(.5+n2*.6, 0, 1), [(0, '#5a5468'), (1, '#a49cac')])*e
    terrain(100, 100, 3140, 3160, 6, lambda X, Y: fnoise(X, Y, .02, 6)*4-1, cf, mat('tierra', .95, noise=.14, nscale=5, bump=.3, bscale=40, ao=.5), mask=lambda X, Y: shapely.contains_xy(G, X, Y))
    oc = unary_union([M.hoyos and unary_union([h.buffer(22) for h in M.hoyos]) or Point(-999, -999), *M.CAM, *[hexa(x, y, 84) for x, y in ALTS], *[Point(a[0], a[1]).buffer(a[2]+6) for a in DATA['sol']]]); seed(30)
    for k, d, vs, fl in (('asgard', .5, ['#4f8a4a', '#8ab85c', '#c8dc84'], ['#fff', '#ffe08a', '#ffc0d8']), ('ygg', .55, ['#2a7a54', '#58b070', '#a8e890'], ['#b8ffe0', '#8ae0ff', '#fff']), ('mid', .5, ['#5a803c', '#86a84a', '#b4c468'], ['#fff', '#ffd85a', '#c8a0ff'])):
        q = IS[k].buffer(-16).difference(oc); shapely.prepare(q); X, Y = pts_in(q, int(q.area*d*.42)); n = len(X); g = np.clip(.5+.6*fnoise(X, Y, .006, 1)+NR.normal(0, .16, n), 0, 1); hierba(X, Y, ramp(g, [(0, vs[0]), (.5, vs[1]), (1, vs[2])]), (4, 10), 2.3, 0*X, 1.25); 
        for x, y in dispersa(q, 46, 56, 7): m = 8; a, b = x+NR.normal(0, 17, m), y+NR.normal(0, 13, m); o = shapely.contains_xy(q, a, b); matas(a[o], b[o], 11, vs, fl, 6, 7, 1.6) if o.any() else None
    q = IS['jot'].buffer(-20).difference(unary_union([oc, irreg(shapely.affinity.scale(circle(2600, 2690, 150, 40), 1.25, .8), 4, 34, 6, 60)]))
    for x, y in dispersa(q, 46, 60, 3): B(stone(), True).add(tr((ball(1, 16, True)[0]*np.array([RNG.uniform(18, 36), RNG.uniform(13, 24), RNG.uniform(5, 9)]), ball(1, 16, True)[1]), x, y, -2, rot=RNG.uniform(0, 3)), '#f6fbff')
    q = unary_union([IS['nid'], IS['obs']]).buffer(-22).difference(unary_union([oc, circle(2720, 520, 300)]))
    for x, y in dispersa(q, 50, 46, 3): s = RNG.uniform(6, 15); B(stone()).add(tr(rock(s, .7), x, y, 0, rot=RNG.uniform(0, 6)), pick(['#4a3c44', '#5e4a4c', '#3a2e38'] if x < 1200 else ['#8a7f96', '#a0949e'], .1))
    for x, y in dispersa(TIERRA.buffer(-26).difference(oc), 60, 100, 9): s = RNG.uniform(7, 14); B(stone()).add(tr(rock(s, .8), x, y, 1, rot=RNG.uniform(0, 6)), pick(['#8a86a0', '#a4a0b4', '#74708c'], .1))
def paso_():   # las puntas finas de las raíces se pisan: si no, el santuario del este queda encerrado
    DATA['sol'] = [q for q in DATA['sol'] if not any(math.hypot(q[0]-x, q[1]-y) < 24 for x, y in ((2752, 1322), (2706, 1333), (2830, 1718), (2825, 1772), (2840, 1822), (2878, 1842)))]
if __name__ == '__main__': correr('bifrost', [penas, arcoiris, asgard, observatorio, arbol, helada, aldea, forja, islotes, paso_, suelo_], alpha=True)
