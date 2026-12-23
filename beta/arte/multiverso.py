"""La base de la beta: «Cruce de multiversos». Una isla flotante en la que se han pegado trozos de mundos conocidos. Los une el mismo camino de losas y entre mundo y mundo hay grietas de luz.
python multiverso.py salida.png [escala] [muestras] [x0,y0,x1,y1] · ZONAS=nombre,nombre para montar solo algunas · SOLO_DATOS=1 para sacar solo las colisiones.
Las estaciones están donde dice LOBBY (js/05-base.js). Las colisiones, copas y luces salen de aquí (datos/multiverso.json)."""
from mv_isla import *
MG = 300
def quebrada(p, sd=1, amp=6, paso=34):   # borde roto en astillas, como un trozo arrancado
    seed(sd); q = p.exterior; n = max(6, int(q.length/paso)); P = []
    for i in range(n): a = q.interpolate((i+RNG.uniform(-.28, .28))*q.length/n % q.length); u = RNG.uniform(0, TAU); d = RNG.uniform(.2, 1)*amp; P.append((a.x+math.cos(u)*d, a.y+math.sin(u)*d))
    z = Polygon(P).buffer(0); return z if z.geom_type == 'Polygon' else max(z.geoms, key=lambda g: g.area)
R_ = lambda *P: Polygon(P)
PLZ = circle(CX, CY, 322, 96)
Z = dict(torneo=R_((66, 66), (452, 66), (440, 250), (424, 398), (66, 404)), tiempo=R_((474, 66), (852, 66), (846, 180), (872, 318), (700, 344), (470, 330)), hangar=R_((1226, 66), (1408, 66), (1412, 336), (1212, 322), (1234, 190)),
    portales=R_((1430, 66), (1850, 66), (1846, 404), (1436, 398)), hyrule=R_((1876, 66), (2534, 66), (2534, 522), (1912, 522), (1880, 400)),
    seta=sbox(384, 416, 884, 722).difference(PLZ), bikini=sbox(1196, 416, 1700, 722).difference(PLZ), rosquilla=sbox(384, 998, 884, 1306).difference(PLZ), desierto=sbox(1196, 998, 1700, 1306).difference(PLZ),
    ramen=R_((66, 426), (246, 424), (262, 560), (240, 690), (66, 694)), reves=R_((66, 1028), (240, 1030), (262, 1190), (244, 1362), (66, 1364)), salon=R_((96, 1388), (428, 1384), (424, 1634), (96, 1634)),
    bloques=R_((504, 1384), (836, 1384), (834, 1634), (508, 1634)), cueva=R_((874, 1346), (1208, 1346), (1222, 1634), (866, 1634)), estadio=circle(1470, 1494, 172, 60).intersection(sbox(1280, 1300, 1660, 1636)), feria=sbox(1766, 446, 1944, 780), garaje=sbox(1766, 940, 1944, 1186), puerto=sbox(54, 712, 338, 1008), dulce=R_((1672, 1338), (1838, 1330), (1846, 1634), (1664, 1634)))
HIELO = Polygon([(2534, 1196), (2534, 1634)]+[(1862+9*math.sin(y*.045)+7*math.sin(y*.11+1), y) for y in range(1634, 1190, -9)]).buffer(0); AR = sbox(1956, 556, 2544, 1156); SOBRE = []
SUE = rrect(52, 52, W-52, H-52, 26)
def ruta(P, w): return LineString(P).buffer(w/2, cap_style=2, join_style=1)
CAM = unary_union([ruta([(262, 1316), (366, 1316), (366, 408), (262, 408)], 44), ruta([(366, 408), (1735, 408), (1735, 1316), (366, 1316)], 44), ruta([(366, 390), (366, 420)], 44), ruta([(1735, 408), (1912, 408)], 44), ruta([(1735, 1316), (1890, 1316)], 44), *[ruta(q, 42) for q in ([(366, 1300), (366, 1392)], [(668, 1316), (668, 1390)], [(650, 408), (650, 332)], [(1318, 408), (1318, 326)], [(1640, 408), (1640, 392)], [(1470, 1316), (1470, 1336)])]]).buffer(8).buffer(-8)   # el camino que une todos los mundos
RAD = unary_union([sbox(CX-70, 392, CX+70, CY-300), sbox(CX-70, CY+300, CX+70, 1350), sbox(340, CY-72, CX-300, CY+72), sbox(1346, CY-66, 1956, CY+66)]); PAD = circle(*ST['start'], 171, 60)
CEL = celdas({**Z, 'hielo': HIELO, 'arena': AR, 'plaza': circle(CX, CY, 330, 60), 'pista': circle(*ST['start'], 168, 40)}, SUE); CEL['hielo'] = CEL['hielo'].union(HIELO)
LAGO = R_((-200, 772), (-60, 770), (40, 748), (110, 712), (344, 706), (344, 1014), (110, 1008), (40, 972), (-60, 950), (-200, 948)); RIO = LineString([(2380, 306), (2450, 312), (2520, 300), (2600, 300), (2790, 300)]).buffer(23, cap_style=2)
CHOCO = unary_union([el2(1758, 1586, 34, 24), LineString([(1758, 1586), (1762, 1650), (1754, 1850)]).buffer(17, cap_style=2)]); LAVA = LineString([(2560, 40), (2650, 52), (2800, 50)]).buffer(17, cap_style=2); ISLA = contorno(); AGUAS = unary_union([LAGO, RIO, CHOCO, LAVA])
def lineas():   # por dónde se abre la tierra: las fronteras entre mundos, menos donde pasan los caminos
    L = []; K = [k for k in CEL if k not in ('hielo',)]; quita = unary_union([CAM.buffer(9), RAD.buffer(7), PAD.buffer(3), circle(CX, CY, 326, 60), LAGO.buffer(4), HIELO.buffer(26), CHOCO.buffer(4)])
    for i, a in enumerate(K):
        for b in K[i+1:]:
            q = CEL[a].buffer(.6).intersection(CEL[b].buffer(.6)); q = CEL[a].exterior.intersection(CEL[b].buffer(1.2)) if CEL[a].geom_type == 'Polygon' else CEL[a].boundary.intersection(CEL[b].buffer(1.2))
            q = shapely.line_merge(q) if q.geom_type == 'MultiLineString' else q; q = q.difference(quita); [L.append(g) for g in (q.geoms if hasattr(q, 'geoms') else [q]) if g.geom_type == 'LineString' and g.length > 26]
    return L
GR = [grieta(arruga(l, 900+i), min(15, 7+l.length*.035), 900+i) for i, l in enumerate(lineas())]
HUECO = unary_union([g[0] for g in GR]+[g[1] for g in GR]).buffer(.5)
def losa(k, col, m=None, z=3, borde=None, k_=0, foso=None):   # el suelo de un mundo llega hasta sus vecinos; solo se corta en las grietas y en el camino
    p = CEL[k].difference(unary_union([HUECO, CAM.buffer(3), RAD if k not in ('garaje',) else RAD.buffer(1), circle(CX, CY, 320, 90), PAD])).buffer(-1.5).buffer(1.5); p = unary_union([q for q in polys(p) if q.area > 3500]); p = shapely.set_precision(p.simplify(.8), .1).buffer(0); Z[k] = p; slab(p.difference(foso) if foso else p, -12, z, col, m or stone(), b=1.4); return p
def hierba(p, c=('#4f9a3a', '#8fcf58', '#3c7f34'), z=3, dens=.07, H_=(4, 9)): lawn(p.buffer(-3), z-1, dens=dens, cols=c, H=H_, base='#3f7a32')
def col_caja(x, y, w, d): wall(x-w/2, y-d/2, w, d)
# ---------------------------------------------------------------- la isla
def base():
    isla(ISLA, AGUAS); orla(ISLA, SUE.buffer(-4), AGUAS); slab(SUE.buffer(4).difference(unary_union([LAGO, CHOCO, LAVA, circle(1575, 1180, 90), CEL['hielo']])), -40, -11, '#54452f', soil(), b=2)
    for i, (h, s_, l) in enumerate(GR): abre(h, s_, l, 900+i)
    for i, l in enumerate((g[2] for g in GR)): DATA.setdefault('grieta', []).append([round(v) for q in (l.coords[0], l.coords[len(l.coords)//2], l.coords[-1]) for v in q])
    # el agua y lo que no es agua
    slab(RIO.buffer(7).intersection(sbox(2520, 0, 2900, H)).intersection(ISLA), -60, -12, '#5d6a70', stone(), b=1); pool(RIO.intersection(sbox(2524, 0, 2704, H)), -4, water(), 14, 4); salto(2690, 300, 0, 23)
    slab(LAGO.buffer(5).intersection(ISLA.buffer(4)), -80, -26, '#3d6a78', stone(), b=1); pool(LAGO.intersection(ISLA.buffer(6)), -6, water(), 46, 6); x = min(ISLA.intersection(sbox(-200, 800, 0, 920)).bounds[0], -60); salto(x+8, 860, math.pi, 86, L=92)
    ch = mat('choco2', .18, noise=.06, nscale=3, coat=.8); slab(CHOCO.buffer(5).intersection(ISLA.buffer(4)), -60, -9, '#8a4a5e', stone(), b=1); slab(CHOCO.intersection(ISLA.buffer(4)), -30, -1, '#5f3018', ch, b=3); y = ISLA.intersection(sbox(1700, 1600, 1810, 1900)).bounds[3]; salto(1755, y-8, math.pi/2, 17, '#5a2c14', '#9a5a30', ch, 84)
    slab(LAVA.buffer(9).intersection(ISLA.buffer(4)), -60, -10, '#2a2228', stone(), b=2); pool(LAVA.intersection(ISLA.buffer(4)), -3, lava(), 12, 4); x2 = ISLA.intersection(sbox(2600, 20, 2900, 80)).bounds[2]; salto(x2-8, 50, 0, 17, '#ff5a14', '#ffd060', glow(2.4), 84); luz(2690, 50, 150, '255,110,40', .3)
    DATA['cae'] = [[2690, 300, 0, 23, 0], [round(x+8), 860, 3.1416, 86, 0], [1755, round(y-8), 1.5708, 17, 1], [round(x2-8), 50, 0, 17, 2]]
    seed(36); [B(stone()).add(tr(rock(RNG.uniform(9, 19), .8), q.x, q.y, -6), pick(['#94836f', '#a39482', '#7f7468'])) for q in (LAGO.buffer(7).exterior.interpolate(i/90, normalized=True) for i in range(90)) if q.x < 336 and ISLA.buffer(-10).contains(q)]
def puerto():   # el muelle del barco: orilla de arena y embarcadero
    p = CEL['puerto'].difference(unary_union([HUECO, CAM.buffer(3), LAGO.buffer(3)])); [slab(g, -12, 3, '#d9bd84', mat('arena3', .95, noise=.14), b=2) for g in polys(p) if g.area > 100]
    for x0, y0, w_, h_ in ((58, 706, 96, 40), (58, 974, 96, 40), (58, 746, 34, 226)): wall(x0, y0, w_, h_)
def senda():   # el camino común: las mismas losas en toda la isla
    seed(45); p = CAM.difference(unary_union([PAD.buffer(2), RAD, HIELO.buffer(20), circle(CX, CY, 330)])); slab(p, -12, 2, '#8f8168', soil(), b=1); cobbles(p.buffer(-8), 27, 1, 6, CREMA, 2.6, 2); curb(p, 8, 1, 8.5, CREMA, 30)
    q = CEL['plaza'].difference(unary_union([circle(CX, CY, 322, 96), RAD, CAM.buffer(3), HUECO])); [(slab(g, -12, 2, '#8f8168', soil(), b=1), cobbles(g.buffer(-3), 34, 1, 5, CREMA, 3, 2)) for g in polys(q) if g.area > 90 and g.buffer(-5).area > 60]
    q = CEL['pista'].difference(unary_union([PAD, RAD, CAM.buffer(3), HUECO])); [(slab(g, -12, 2, '#8f8168', soil(), b=1), cobbles(g.buffer(-3), 34, 1, 5, CREMA, 3, 2)) for g in polys(q) if g.area > 90 and g.buffer(-5).area > 60]
def torres():   # cuatro torres de cuatro mundos
    x, y = 26, 26; cz.tower(x, y, 76, 150, ('#3c4f86', '#34467a', '#4a5f9c', '#2c3c6b'), rh=130, st=('#b7a78c', '#a8977c', '#c6b79c', '#988870')); [B(glow(2.6)).add(tr(cbox(8, 3, 14, 1), x+math.cos(a)*78, y+math.sin(a)*78, 100, rot=a+math.pi/2), '#ffcf6a') for a in np.linspace(0, TAU, 9)[:-1]]
    x, y = W-26, 26; m = mat('acero', .5, metal=.6, noise=.2, nscale=5)   # torre negra con el ojo de fuego entre dos cuernos
    B(stone()).add(tr(lathe([(84, 0), (78, 40), (62, 90), (50, 150), (54, 170), (40, 172)], 10), x, y), '#2c2a35')
    for i in range(10): a = i*TAU/10; B(m).add(tr(tr(lathe([(9, 0), (7, 30), (.6, 62)], 5), tilt=('Y', .5)), x+math.cos(a)*50, y+math.sin(a)*50, 140, rot=a), '#1e1d26')
    for s in (-1, 1): B(m, True).add(tube(cur([(x+s*26, y, 150), (x+s*44, y, 190), (x+s*42, y, 236), (x+s*20, y+4, 262)]), 12, 8, 1), '#1a1922')
    el(x, y, 214, 30, 21, 21, '#ff7a14', glow(3.2)); el(x, y+4, 226, 15, 15, 14, '#ffd23a', glow(4)); el(x, y+6, 236, 3.2, 13, 8, '#120404', gloss()); luz(x-60, y+60, 210, '255,120,40', .35)
    x, y = 26, H-26   # cohete a cuadros rojos y blancos
    n = 16; k = 9; prof = [(30, 0), (52, 30), (60, 80), (52, 140), (32, 190), (3, 226)]
    for j in range(k):
        from numpy import interp; za, zb = j*226/k, (j+1)*226/k; f = lambda z: float(interp(z, [p[1] for p in prof], [p[0] for p in prof])); G = lathe([(f(za), za), (f((za+zb)/2)+.6, (za+zb)/2), (f(zb), zb)], n, False); C_ = [lin('#e2352c') if (i % n//2+j) % 2 else lin('#f6f2ea') for i in range(len(G[1]))]
        for i, F_ in enumerate(G[1]): B(gloss()).add((G[0][F_]+np.array([x, y, 0]), [[0, 1, 2, 3]]), C_[i])
    for i in range(4): a = i*TAU/4+.78; B(gloss()).add(tr(prism(Polygon([(40, -4), (96, -5), (104, 0), (96, 5), (40, 4)]), 0, 56, 3), x, y, 0, rot=a), '#e2352c'); B(gloss(), True).add(tr(lathe([(9, 0), (11, 30), (9, 60), (2, 74)], 16), x+math.cos(a)*98, y+math.sin(a)*98), '#f6f2ea')
    x, y = W-26, H-26; ic = mat('hielo', .08, noise=.08, nscale=5, ao=.5, coat=1, trans=.35)   # castillo helado
    [B(ic).add(tr(tr(lathe([(q, 0), (q*.95, h*.4), (q*.6, h*.72), (.5, h)], 6), tilt=('Y', t)), x+math.cos(a)*d, y+math.sin(a)*d, 0, rot=a), c) for q, h, d, a, t, c in [(44, 230, 0, 0, 0, '#bfe9fb')]+[(24, 150, 46, i*TAU/6, .16, ['#9fd8f4', '#86c6ec'][i % 2]) for i in range(6)]+[(13, 90, 72, i*TAU/8+.3, .34, '#c9effd') for i in range(8)]]
# ---------------------------------------------------------------- la plaza del nexo
def plaza():
    slab(circle(CX, CY, 322, 120), -40, -9, '#2b2150', stone(), b=1); arco = ['#ff4b5c', '#ff9a3a', '#ffe14d', '#5fe07a', '#3fc6ff', '#5b7bff', '#b56bff']
    def cf(X, Y, Z_): d = np.hypot(X-CX, Y-CY); i = np.clip(((d-262)/46*7).astype(int), 0, 6); a = np.arctan2(Y-CY, X-CX); k = np.where((a*48/TAU) % 1 < .08, 1.35, 1)*np.where(((a*24/TAU) % 1 < .5), 1, .86); return np.array([lin(c) for c in arco])[i]*k[..., None]+np.where(((d-262)/46*7) % 1 < .1, .22, 0)[..., None]
    terrain(CX-310, CY-310, CX+310, CY+310, 1.6, lambda X, Y: X*0+3, cf, mat('arcoiris', .12, noise=.03, ao=.2, emit=.42, coat=1), mask=lambda X, Y: (np.hypot(X-CX, Y-CY) > 262) & (np.hypot(X-CX, Y-CY) < 308))   # pista arcoíris
    for r in (260, 310): ringstones(CX, CY, r-4, r+5, 64 if r < 300 else 76, -8, 17, ['#e9ecff', '#cfd4f4'], b=2.4, m=metal(), k=.04)
    [slab(star(CX+math.cos(a)*285, CY+math.sin(a)*285, 13, 5.6, 5, a-math.pi/2), 2, 5.4, '#fff6b8', glow(1.5), b=.8) for a in np.linspace(0, TAU, 13)[:-1]+TAU/24]
    seed(41); ringstones(CX, CY, 178, 254, 24, -8, 13, ['#4a4f86', '#434879', '#535892'], b=2.4, m=mat('panel', .42, metal=.35, noise=.12, nscale=3), gap=3); slab(circle(CX, CY, 255, 96).difference(circle(CX, CY, 177, 96)), -9, -6, '#ff5ad8', glow(1.5), b=.1)
    for i, k in enumerate(['tri', 'bat', 'poke', 'arana', 'bola', 'creeper', 'rayo', 'seta', 'pirata', 'iris', 'alma', 'hoja']): a = -math.pi/2+i*TAU/12; medallon(CX+math.cos(a)*216, CY+math.sin(a)*216, k)
    def gal(X, Y, Z_):   # galaxia en espiral bajo el cristal
        x, y = X-CX, Y-CY; d = np.hypot(x, y)+1e-3; a = np.arctan2(y, x); br = .5+.5*np.cos(2*(a-np.log(d/14)*2.5)); br = br**2.2*np.clip(1-d/172, 0, 1)**.55; n = fnoise(X, Y, .035, 3, 4)*.5+.5; nu = np.exp(-(d/30)**2)*1.5; e = NR.random(X.shape); est = np.where(e > .9955, 1.6, 0)
        c = lin('#0d0a26')+br[..., None]*(n[..., None]*lin('#ff5fc8')*1.1+(1-n[..., None])*lin('#4f8dff')*1.2)+nu[..., None]*lin('#ffe3b0')+est[..., None]*lin('#dfe8ff'); return np.clip(c, 0, 1.4)
    terrain(CX-176, CY-176, CX+176, CY+176, 1.3, lambda X, Y: X*0+3.4, gal, mat('galaxia', .1, noise=0, ao=.1, emit=.85, coat=1), mask=lambda X, Y: np.hypot(X-CX, Y-CY) < 172); B(gold(), True).add(tr(torus(174, 3.4, 120, 10), CX, CY, 4), '#e2bd62'); B(gold(), True).add(tr(torus(120, 1.4, 96, 8), CX, CY, 4), '#e2bd62')
    luz(CX, CY, 330, '190,150,255', .06)
def caminos():   # del nexo salen cuatro caminos, cada uno de un mundo
    seed(51); am = ['#f3c332', '#e8b528', '#ffd24a', '#dba61f']
    ashlar(sbox(CX-62, 404, CX+62, CY-318).difference(PLZ), 15, 24, 36, 0, 7.6, am, ang=math.pi/2, gap=1.8, b=1.8); [slab(sbox(CX+s*64-3, 404, CX+s*64+3, CY-316), 0, 9, '#1f9a5a', gloss(), b=1) for s in (-1, 1)]   # baldosas amarillas
    ashlar(sbox(CX-62, CY+318, CX+62, 1346).difference(PLZ), 32, 34, 46, 0, 7.6, ['#4b4e5c', '#424552', '#565a69'], gap=2.6, b=2.4); [B(glow(2.4)).add(tr(cbox(4, 26, 3, 1), CX+s*66, y, 6), '#ffcc22') for s in (-1, 1) for y in range(1196, 1340, 44)]
    for i in range(11): B(wood()).add(tr(cbox(34, 124, 8, 1.6), 372+i*36, CY, 0), pick(['#a8743f', '#94632f', '#b8854c']))   # pasarela de barco
    for s in (-1, 1): B(cloth(), True).add(tube(cur([(362+i*62, CY+s*66, 26-(8 if i % 2 else 0)) for i in range(7)]), 2.2, 7), '#d8c49a'); [B(wood(), True).add(tr(lathe([(6, 0), (6, 26), (7.4, 29), (4, 33)], 12), 362+i*124, CY+s*66), '#6b4522') for i in range(4)]
    [sol(362+i*124, CY+s*66, 7) for i in range(4) for s in (-1, 1)]
    slab(sbox(1366, CY-62, 1950, CY+62).difference(PLZ), 0, 6, '#12141f', gloss(), b=1); [luzpieza(584, 2.4, 1.6, 1660, CY+q, 5.4, '#37e6ff', 2.6, .3) for q in (-60, -20, 20, 60)]; [luzpieza(2.4, 122, 1.6, 1386+i*47, CY, 5.4, '#37e6ff', 1.4, .3) for i in range(13)]; [pl(Polygon([(-13, -13), (3, 0), (-13, 13), (-5, 0)]), 5, 7.6, '#ff8a1c', glow(2.6), .3, 1450+i*110, CY, 1.3) for i in range(5)]   # rejilla de neón
    F = [(334, 372), (330, 690), (330, 1030), (330, 1364), (1772, 372), (1772, 800), (1772, 924), (1772, 1356), (950, 450), (1130, 450), (950, 1282), (1130, 1282), (640, 764), (640, 956), (1470, 764), (1470, 956), (1766, 560), (396, 560), (396, 1130), (478, 1364), (850, 1360), (1256, 1362), (2020, 536), (2300, 536)]
    for x, y in F: farol(x, y)
def farol(x, y): SOBRE.append((x, y)); B(metal(), True).add(tr(lathe([(10, 0), (9, 5), (3.4, 8), (3, 50), (7, 54), (8, 57)], 12), x, y, 4), '#8f94c8'); B(glow(4.5), True).add(tr(lathe([(6, 57), (7, 62), (5, 69), (.5, 72)], 14), x, y, 4), '#9af4ff'); lamp(x, y, 66, '#8fefff', 3.4, 5); sol(x, y, 7); DATA.setdefault('farol', []).append([x, y])
# ---------------------------------------------------------------- los mundos
def torneo():   # ring de las artes marciales con las siete bolas
    p = losa('torneo', '#c8a878'); x, y = ST['chars']; hierba(p.difference(rrect(x-178, y-172, x+178, y+160, 4)), dens=.06)
    slab(rrect(x-172, y-166, x+172, y+152, 3), 3, 9, '#a8a294', stone(), b=2); ashlar(rrect(x-164, y-158, x+164, y+144, 2), 41, 41, 41, 8, 5, ['#d3cebf', '#c6c0b0', '#dedacc'], gap=2, b=1.2)
    slab(circle(x, y, 60, 60), 12, 15, '#c8262c', gloss(), b=.6); slab(circle(x, y, 52, 60), 14, 16.4, '#f7efe0', gloss(), b=.5); slab(circle(x, y, 44, 60), 15, 17.6, '#c8262c', gloss(), b=.5); B(gold(), True).add(tr(torus(60, 2, 56, 8), x, y, 14), '#e2b64a'); sol(x, y, 46)
    for i in range(6): a = i*TAU/6+.52; u, v = x+math.cos(a)*97, y+math.sin(a)*97; B(stone(), True).add(tr(lathe([(24, 0), (24, 6), (21, 9), (21, 12), (19, 13)], 32), u, v, 11), '#5a3a8a'); B(gold(), True).add(tr(torus(21.5, 1.6, 36, 8), u, v, 21), '#e2b64a'); sol(u, v, 19)
    for i in range(7):   # las siete bolas, cada una con sus estrellas
        a = -math.pi*.92+i*math.pi*.84/6-.0; u, v = x+math.cos(a)*150, y+math.sin(a)*146+6; B(cloth(), True).add(tr(torus(11, 4, 24, 8), u, v, 14), '#7a1f2a'); B(gloss(), True).add(tr(ball(15, 36), u, v, 29), '#ff8f1f'); n = i+1; sol(u, v, 15)
        for j in range(n): r = 0 if n == 1 or (n == 7 and j == 6) else 6.4; b = j*TAU/max(1, n-(n == 7))-math.pi/2; slab(star(u+math.cos(b)*r+1, v+math.sin(b)*r+2, 3.2, 1.35, 5), 40, 43.6 if r else 45, '#d3201c', gloss(), b=.2)
    for u in (x-150, x+150): B(stone()).add(tr(cbox(26, 26, 18, 3), u, y+134, 6), '#8a8478'); [cil(9, 3, u, y+134, 24, '#7a1f2a')]; 
def tiempo():   # cuatro ruedas de fuego en el asfalto y una cabina que no debería estar ahí
    p = losa('tiempo', '#3a3d46'); slab(p.intersection(sbox(460, 96, 880, 300)), 2, 4.4, '#43464f', mat('asfalto', .9, noise=.2, nscale=8, bump=.5, bscale=60), b=.4)
    [slab(sbox(a, 194, a+30, 199).intersection(p), 4, 5.2, '#f0d24a', gloss(), b=.2) for a in range(488, 850, 56)]; hierba(p.intersection(sbox(460, 60, 880, 98)), dens=.07)
    orientado(delorean, 752, 160, 4, -.12, 1.12); solcaja(752, 160, 140, 62, -.12)
    for s in (-1, 1):   # rodadas ardiendo
        P = [(476, 178+s*31+16), (560, 176+s*31+8), (676, 170+s*31)]; slab(LineString(P).buffer(6), 4, 5.6, '#ff7a1c', glow(2.2), b=.3); slab(LineString(P).buffer(2.4), 5, 6.4, '#fff0a0', glow(4), b=.2)
    [DATA.setdefault('llama', []).append([round(a), round(178+s*31+q)]) for s in (-1, 1) for a, q in ((496, 14), (540, 10), (586, 7), (632, 3))]; luz(580, 184, 190, '255,140,50', .3)
    inclina(cabina, 538, 296, 4, -.7, 1.1); sol(538, 290, 30); sol(538, 262, 26); luz(538, 330, 120, '190,225,255', .1)
    def reloj(): cil(26, 7, 0, 0, 0, '#d9d2c0', stone()); B(gold(), True).add(tr(torus(26, 2.4, 40, 8), 0, 0, 7), '#c9a24a'); cil(22, 1.6, 0, 0, 7, '#f7f1df'); [caja_(1.6, 5, 1, math.sin(a)*18, -math.cos(a)*18, 8.4, '#22242c', gloss(), .2, a) for a in np.linspace(0, TAU, 13)[:-1]]; [caja_(2, l, 1.4, math.sin(a)*l/2, -math.cos(a)*l/2, 9.4, '#22242c', gloss(), .3, a) for l, a in ((12, -.98), (17, .42))]
    orientado(reloj, 806, 292, 4, 0, 1.1, r=0); [B(metal(), True).add(tube([(x0, 74, 4), (x0, 74, 84)], 3, 8), '#6b7078') or sol(x0, 76, 7) for x0 in (500, 836)]
def hangar():   # caza de alas en aspa aparcado, cajas y su droide
    p = losa('hangar', '#6f757c', mat('chapa2', .5, metal=.5, noise=.15, nscale=4)); seed(71); ashlar(p.buffer(-4), 44, 60, 84, 2, 4, ['#7c828a', '#71777f', '#878d95'], gap=2, b=1, m=mat('chapa2', .5, metal=.5, noise=.15, nscale=4))
    q = rrect(1244, 84, 1398, 250, 12); slab(q.difference(q.buffer(-6)).intersection(p), 5, 7, '#ffc91f', gloss(), b=.3); orientado(caza, 1322, 172, 6, .1, .82); sol(1322, 150, 20); sol(1322, 186, 24); solcaja(1322, 184, 136, 34, .1); sol(1330, 100, 12)
    (inclina(droide_barril, 1262, 290, 6, -.5, .95), sol(1262, 282, 14)); [cz.crate(a, b, 30, r_, 6, '#6f7f5a') or sol(a, b, 17) for a, b, r_ in ((1378, 292, .2), (1346, 304, -.1))]; [luzpieza(8, 8, 3, a, b, 5, '#ff4a3a', 3) for a, b in ((1250, 90), (1392, 90), (1250, 246), (1392, 246))]
def portales():   # sala de pruebas blanca: ordenador, dos portales y cápsula de teletransporte
    p = losa('portales', '#c9d0d8', gloss(), borde='#ff9a3a'); seed(81); xs = np.arange(1388, 1920, 42); cells = [sbox(a, b, a+42, b+42) for a in xs for b in np.arange(18, 420, 42)]; stones(cells, p.buffer(-2), 2, 5, ['#cfd6de', '#c3cbd4', '#dbe1e8', '#b6bfca'], 2, 1.4, k=.03, m=gloss(), uneven=.3)
    x, y = ST['net']; caja_(74, 96, 26, x-4, y, 6, '#39424f', gloss(), 5); caja_(64, 86, 4, x-4, y, 31, '#dfe5ec', gloss(), 2); caja_(34, 66, 4, x+6, y, 34, '#22242c', gloss(), 2); [luzpieza(4, 6, 2, x-24, y-32+i*13, 35, ['#ff9a3a', '#3fb6ff'][i % 2], 2.4, .5) for i in range(6)]; col_caja(x-2, y, 76, 96)
    x, y = ST['chamber']; ringstones(x, y, 60, 82, 20, 3, 9, ['#dfe5ec', '#c6ced8'], b=2.4, m=gloss()); slab(circle(x, y, 60, 60), 2, 5, '#1c2230', gloss(), b=.6); B(glow(2.6), True).add(tr(torus(60, 2, 72, 8), x, y, 10), '#6fe6ff')
    for i in range(3): a = -math.pi/2+i*TAU/3; u, v = x+math.cos(a)*100, y+math.sin(a)*100; B(gloss(), True).add(tr(lathe([(15, 0), (14, 8), (9, 12), (8, 40), (12, 46), (10, 52)], 24), u, v, 5), '#eef2f6'); B(glow(4), True).add(tr(ball(8, 20), u, v, 60), '#6fe6ff'); sol(u, v, 14)
    for cx_, c in ((1482, '#ff9a2a'), (1590, '#2fa8ff')): V = aff.translate(aff.scale(circle(0, 0, 1, 56), 25, 38, origin=(0, 0)), cx_, 116); slab(V, 5, 8, '#0c1018', gloss(), b=.4); slab(V.difference(V.buffer(-6)), 7, 11, c, glow(3.4), b=1); luz(cx_, 116, 110, '255,170,70' if c == '#ff9a2a' else '90,180,255', .12)
    orientado(cubo_corazon, 1660, 128, 6, .3, 1.1, caja=(38, 38)); [(inclina(torreta, a, 364, 6, -.6, 1.2), sol(a, 358, 16)) for a in (1762, 1806)]
    def tarta(): cil(17, 11, 0, 0, 0, '#4a2a1c', mat('choco', .4, noise=.1)); cil(17.4, 3, 0, 0, 10, '#5a3422', mat('choco', .4, noise=.1)); [B(gloss(), True).add(tr(swirl(3.4, 5, 5, 1, 20, 8), math.cos(a)*13, math.sin(a)*13, 12), '#fff6ec') or B(gloss(), True).add(tr(ball(2, 10), math.cos(a)*13, math.sin(a)*13, 18), '#d8222c') for a in np.linspace(0, TAU, 9)[:-1]]; cil(1.6, 14, 0, 0, 12, '#ffffff'); B(glow(5), True).add(tr(lathe([(1.4, 0), (2.4, 3), (.4, 8)], 10), 0, 0, 26), '#ffb03a')
    cil(24, 26, 1460, 362, 5, '#dfe5ec'); orientado(tarta, 1460, 362, 31); sol(1460, 362, 24); orientado(dino_pixel, 1568, 348, 6, 0, .92, caja=(66, 58)); orientado(cactus_pixel, 1622, 360, 6, 0, .9, r=11); slab(sbox(1520, 380, 1650, 383), 5, 6.6, '#5c6370', gloss(), b=.2)
def hyrule():   # bosque con su estanque, el puente y la espada en el pedestal
    p = losa('hyrule', '#5a7a3a', soil(), borde='#7dff9a'); th = np.linspace(0, TAU, 60, endpoint=False); pond = Polygon([(2230+math.cos(t)*(203+18*math.sin(t*3+1)+10*math.sin(t*5)), 300+math.sin(t)*(116+12*math.sin(t*2)+8*math.sin(t*4+2))) for t in th]); 
    cal = pond.buffer(0); lawn(p.buffer(-3).difference(pond.buffer(6)), 2, dens=.1, cols=('#4f9f3f', '#8fd658', '#3c8436'), base='#3f7a32'); slab(pond.buffer(7), 1, 5, '#8f8a78', stone(), b=1); slab(pond.buffer(1), 2, 5.4, '#2a7f96', gloss(), b=.3); pool(pond, 6, water(), 40, 5)
    seed(91); [B(stone()).add(tr(rock(RNG.uniform(9, 17), .75), q.x, q.y, 4), pick(['#a9ab98', '#8f927f', '#bcbda9'])) for q in (pond.buffer(8).exterior.interpolate(i/62, normalized=True) for i in range(62)) if abs(q.x-2240) > 52]
    for px, py, r_ in [(2130, 260, 15), (2160, 285, 11), (2330, 350, 16), (2362, 330, 11), (2310, 240, 13), (2110, 330, 10)]: cz.lily(px, py, 8, r_)
    cz.bridge(2260, 170, 2215, 425)
    for i in range(18):   # colisión del agua, menos el puente
        t = i*TAU/18; q = (2230+math.cos(t)*176, 300+math.sin(t)*92)
        if abs(q[0]-2237+(q[1]-300)*.18) > 66: DATA['agua'].append([round(q[0]), round(q[1]), 26])
    [DATA['agua'].append([a, b, r_]) for a, b, r_ in ((2140, 300, 62), (2334, 300, 62), (2080, 300, 40), (2394, 300, 40), (2170, 330, 30), (2306, 262, 30))]
    x, y = 1984, 190   # claro de la espada
    slab(circle(x, y, 74, 40), 2, 6, '#8f927f', stone(), b=2); ringstones(x, y, 40, 72, 14, 5, 5, ['#c2c4ae', '#aeb09a', '#d0d2bc'], b=2); pl(e_trifuerza(), 5, 9, '#ffcf3a', gold(), 1, x, y+52, .62); B(stone()).add(tr(prism(Polygon([(-34, 22), (34, 22), (22, -24), (-22, -24)]), 0, 13, 4), x, y, 5), '#b6b8a4'); inclina(espada_vert, x, y+16, 16, -.8, .95); sol(x, y, 30); luz(x, y+20, 150, '170,220,255', .08)
    for a, b, h_ in ((x-62, y-40, 38), (x+64, y-36, 52), (x-66, y+38, 26)): B(stone()).add(tr(cyl(10, h_, 10, 3), a, b, 4), '#a9ab98'); sol(a, b, 11)
    orientado(cofre, 2470, 446, 4, .1, 1.05, caja=(42, 30)); [grupo(lambda c=c: rupia(c), a, b, 4, r_, .95) for a, b, r_, c in ((2100, 92, .3, '#35d36a'), (2132, 104, -.4, '#3f8cff'), (2424, 480, .2, '#35d36a'), (2512, 470, -.3, '#ff3a4a'), (1950, 470, .5, '#35d36a'))]
    pl(e_corazon(), 5, 13, '#ff2a3a', mat('gema', .05, coat=1, emit=.35), 3, 2060, 462, .72); [flores(a, b, 9, 24, c, libre=pond.buffer(10)) for a, b, c in ((2400, 120, ['#ffffff', '#ffe08a']), (2080, 430, ['#c9b5ff', '#efe6ff']), (2330, 470, ['#ffb0cf', '#ffffff']), (2200, 96, ['#ffe08a', '#ffffff']))]
    [copa(*q) for q in ((1900, 340, 56, 'v', 0), (2484, 130, 78, 'v', 1), (2500, 330, 60, 'v', 2), (2330, 96, 50, 'v', 0), (1938, 100, 46, 'v', 1), (2150, 484, 52, 'v', 2))]
def seta():   # praderas de cuadros, tuberías y bloques
    p = losa('seta', '#c8793a'); q = 34; cells = [(sbox(384+i*q, 416+j*q, 384+i*q+q, 416+j*q+q), (i+j) % 2) for i in range(-1, 17) for j in range(-1, 11)]; pa = LineString([(340, 566), (520, 566), (610, 590), (700, 566), (900, 566)]).buffer(33)
    for c, k in cells:
        for g in polys(c.intersection(p.buffer(-3))): slab(g, 2, 6, ['#7fce4a', '#66b83c'][k], mat('cesped2', .8, noise=.1, nscale=5), b=.6)
    for g in polys(pa.intersection(p.buffer(-3))): slab(g, 5, 7.4, '#e9c98a', mat('arena2', .9, noise=.12), b=1)
    sm = [(505, 490, 1.5), (426, 656, 1.05), (596, 672, 1.0)]; [orientado(tubo_verde, a, b, 5, 0, k) or sol(a, b, 32*k) for a, b, k in sm]; DATA['tubo'] = [[a, b, k] for a, b, k in sm]
    for i, k in enumerate(['l', '?', 'l', '?', 'l']): grupo(lambda k=k: bloque(k), 668+i*30, 470, 8); 
    wall(653, 455, 150, 30); [grupo(lambda k=k: bloque(k), 426+i*30, 486, 8) for i, k in enumerate(['l'])]; col_caja(426, 486, 30, 30)
    for a, b, c, r_ in ((620, 458, '#e5322e', 15), (850, 500, '#3aa84a', 17), (414, 526, '#e5322e', 11), (720, 640, '#f2b51f', 14)): orientado(lambda c=c, r_=r_: setita(c, r_), a, b, 5, 0, 1, r=r_*.9)
    def bandera(): B(gloss()).add(tr(cbox(26, 26, 22, 2), 0, 0, 0), '#c08a5a'); B(metal(), True).add(tube([(0, 0, 20), (0, 0, 118)], 3, 10), '#8fdc6a'); B(gold(), True).add(tr(ball(7, 16), 0, 0, 122), '#ffd23a'); B(cloth()).add(tr(prism(Polygon([(0, 0), (-44, -17), (0, -34)]), 0, 2, .4), 0, 0, 0, tilt=('X', math.pi/2)), '#f5f7f2') if False else B(cloth()).add((np.array([(-2, 1, 112), (-2, 1, 76), (-46, 3, 94)]), [[0, 1, 2], [2, 1, 0]]), '#35b34a')
    inclina(bandera, 694, 700, 5, -.75, .95); sol(694, 700, 15)
    [bush(a, b, r_, 5, leafs=5, dens=.09, cols=('#2f7a3a', '#4fae46', '#8fd65a', '#c9f08a')) or sol(a, b, r_*.9) for a, b, r_ in ((816, 450, 16), (838, 456, 14), (470, 690, 15), (490, 694, 12), (566, 446, 13))]; [orientado(tubo_verde, 784, 676, 5, 0, .8), sol(784, 676, 25)]; DATA['tubo'].append([784, 676, .8]); DATA['moneda'] = [[683+i*30, 530] for i in range(5)]+[[470+i*30, 620] for i in range(3)]
def al_borde(p, hf, d=5):   # el relieve de una losa llega justo a su contorno: los puntos que caen fuera se arriman al borde (si no, sale en escalones)
    e = p.buffer(-4); shapely.prepare(e); L = e.boundary
    def f(X, Y):
        k = ~shapely.contains_xy(e, X, Y) & shapely.contains_xy(e.buffer(d), X, Y); q = shapely.get_coordinates(shapely.shortest_line(shapely.points(X[k], Y[k]), L))[1::2]; X[k], Y[k] = q[:, 0], q[:, 1]
        return hf(X, Y)
    return f, lambda X, Y: shapely.contains_xy(e.buffer(.4), X, Y)
def bikini():   # fondo del mar: piña, cabeza de piedra y roca
    p = losa('bikini', '#d9c088', mat('arena3', .95, noise=.14), borde='#5fe6ff'); hb, mb = al_borde(p, lambda X, Y: 5+1.5*np.sin(X*.13+3*fnoise(X, Y, .01, 5, 2)+Y*.05)+2*fnoise(X, Y, .03, 6, 2)); terrain(1110, 370, 1750, 830, 3, hb, lambda X, Y, Z_: mix('#d8c07f', '#f3e6b4', .5)*(1+.05*(Z_-5)[..., None]), mat('arena3', .95, noise=.14), mask=mb)
    ro = LineString([(1150, 700), (1330, 650), (1480, 664), (1722, 650)]).buffer(24).intersection(p.buffer(-3)); slab(ro, 6, 8.6, '#6f7f8f', mat('asfalto', .9, noise=.2, nscale=8, bump=.5, bscale=60), b=.6); [slab(LineString([(a, b), (a+24, b+c)]).buffer(1.6), 8, 9.4, '#f4f1d8', gloss(), b=.2) for a, b, c in ((1370, 652, 1), (1430, 658, 2), (1490, 663, -1), (1550, 660, -2), (1610, 656, -2))]
    inclina(casa_pina, 1575, 584, 5, -.72, .98); sol(1575, 566, 48); sol(1575, 530, 44); inclina(moai, 1452, 588, 5, -.85, .92); sol(1452, 578, 34); sol(1452, 548, 32); orientado(roca_estrella, 1352, 506, 5, .2, 1.05, r=36)
    [grupo(lambda c=c, n=n, r_=r_: coral(c, n, r_), a, b, 5) or sol(a, b, r_*.6) for a, b, c, n, r_ in ((1656, 474, '#ff6f8f', 7, 24), (1668, 596, '#b46bff', 6, 20), (1236, 470, '#ff9a4a', 6, 20), (1300, 462, '#ff6f8f', 5, 15), (1510, 458, '#5fd0a8', 6, 16), (1640, 700, '#ff9a4a', 5, 16))]
    for i in range(16): a, b = RNG.uniform(1210, 1690), RNG.uniform(430, 710); (slab(star(a, b, 8, 3.4, 5, RNG.uniform(0, 6)), 6, 9, pick(['#ff8a5a', '#ffb0a0']), gloss(), b=1) if i % 3 == 0 else B(stone()).add(tr(rock(RNG.uniform(3, 7)), a, b, 5), pick(['#c9b48a', '#b8a27a']))) if p.buffer(-14).contains(Point(a, b)) and not ro.buffer(4).contains(Point(a, b)) and math.hypot(a-1575, b-560) > 80 else None
    luz(1575, 590, 130, '160,230,255', .1); orientado(hamburgueseria, 1262, 566, 5, 0, .92, caja=(92, 60))
def rosquilla_():   # barrio de dibujos: rosquilla gigante, coche rosa, sofá y tele
    p = losa('rosquilla', '#7fae4a'); hierba(p.difference(unary_union([sbox(0, 1020, 960, 1108), rrect(636, 1156, 804, 1288, 8), circle(505, 1200, 82, 40)])), ('#6fae44', '#a4d666', '#5a9a3c'), dens=.06); ca = unary_union([LineString([(340, 1064), (900, 1064)]).buffer(33)]).intersection(p.buffer(-3)); slab(ca.buffer(8).intersection(p.buffer(-3)), 3, 6.4, '#cfd0c8', stone(), b=1); slab(ca, 5, 7, '#5a5d66', mat('asfalto', .9, noise=.2, nscale=8, bump=.5, bscale=60), b=.4); [slab(sbox(a, 1062, a+26, 1066).intersection(p), 6, 8.2, '#ffd83a', gloss(), b=.2) for a in range(396, 800, 50)]
    slab(circle(505, 1200, 84, 60), 4, 7, '#d9cfe8', stone(), b=1.6); orientado(rosquilla, 505, 1200, 7, 0, 1.08); sol(505, 1200, 64); orientado(coche, 660, 1064, 7, .04, .92); solcaja(660, 1064, 112, 50, .04)
    slab(rrect(640, 1160, 800, 1284, 8), 4, 6.6, '#7a4fa8', cloth(), b=.6); slab(rrect(648, 1168, 792, 1280, 6).difference(rrect(654, 1174, 786, 1274, 5)), 6, 7.6, '#ffd83a', cloth(), b=.3); orientado(sofa, 720, 1188, 6, 0, 1.05, caja=(98, 44)); orientado(tele, 720, 1262, 6, 0, 1, caja=(44, 26)); luz(724, 1236, 100, '150,220,255', .4)
    [orientado(bidon, a, b, 5, 0, 1, r=14) for a, b in ((850, 1240), (838, 1270), (866, 1268))]; luz(850, 1258, 90, '120,255,110', .25); slab(aff.translate(aff.scale(circle(0, 0, 1, 30), 26, 15, origin=(0, 0)), 838, 1226), 4, 5.6, '#7dff4a', glow(1.5), b=.4); [copa(*q) for q in ((420, 1262, 50, 'v', 1), (604, 1264, 40, 'v', 0))]
def desierto():   # dos soles, un foso con dientes y un deslizador
    fx, fy = 1575, 1180; p = losa('desierto', '#c99a5a', mat('arena4', .95, noise=.14), borde='#ffb04a', foso=circle(1575, 1180, 88, 40)); slab(circle(fx, fy, 92, 40), -96, -72, '#3a1512', mat('carne', .4, coat=.6), b=2)
    def hf(X, Y): d = np.hypot(X-fx, (Y-fy)*1.08); return 5+2*np.sin((X*.8+Y*.45)*.1+3*fnoise(X, Y, .008, 5, 2))+2*fnoise(X, Y, .02, 6, 2)+9*np.exp(-((d-86)/14)**2)-62*np.clip(1-d/78, 0, 1)**.8
    hb, mb = al_borde(p, hf); terrain(1110, 890, 1750, 1330, 3, hb, lambda X, Y, Z_: mix('#cf9f5e', '#f0cd92', .5)*np.clip(1+.03*(Z_-6), .35, 1.15)[..., None], mat('arena4', .95, noise=.14), mask=lambda X, Y: mb(X, Y) & (np.hypot(X-fx, (Y-fy)*1.08) > 26))
    for r, n, z, l in ((62, 20, -14, 20), (46, 16, -28, 17), (33, 12, -40, 14)):
        for i in range(n): a = i*TAU/n+r; B(mat('hueso', .5), True).add(tube(cur([(fx+math.cos(a)*r, fy+math.sin(a)*r*.93, z+7), (fx+math.cos(a)*(r-l*.5), fy+math.sin(a)*(r-l*.5)*.93, z+13), (fx+math.cos(a)*(r-l), fy+math.sin(a)*(r-l)*.93, z+8)]), 3, 7, .5), '#f3ead2')
    slab(circle(fx, fy, 36, 40), -70, -52, '#5a1f1c', mat('carne', .4, coat=.6), b=5); cil(18, 4, fx, fy, -52, '#170607'); sol(fx, fy, 70)
    for i in range(5): a = i*1.26+.4; B(mat('carne', .4, coat=.6), True).add(tube(cur([(fx+math.cos(a)*22, fy+math.sin(a)*22, -40), (fx+math.cos(a)*50, fy+math.sin(a)*46, 0), (fx+math.cos(a+.25)*84, fy+math.sin(a+.25)*78, 24), (fx+math.cos(a+.5)*100, fy+math.sin(a+.5)*92, 12)]), 5, 8, 1.6), '#8a4a38')
    orientado(casa_domo, 1330, 1212, 5, 0, .95, r=45); sol(1330, 1256, 20); orientado(casa_domo, 1240, 1236, 5, 0, .62, r=30); orientado(landspeeder, 1470, 1052, 5, .16, .9); solcaja(1460, 1051, 128, 46, .16); [orientado(vaporador, a, b, 5, 0, 1, r=13) for a, b in ((1668, 1040), (1450, 1262), (1666, 1262))]; (inclina(droide_barril, 1410, 1136, 5, -.5, 1), sol(1410, 1128, 15)); (inclina(lambda: grupo(droide_oro, 0, 0, 0, math.pi/2), 1446, 1150, 5, -.6, 1), sol(1446, 1140, 12))
def ramen():   # puesto de fideos de la aldea, poste de entrenamiento y cerezo
    p = losa('ramen', '#b08a5a', soil()); seed(121); cobbles(p.buffer(-4), 30, 2, 5, ['#c9b492', '#bba583', '#d6c3a2'], 3, 2); orientado(puesto_ramen, 158, 520, 6, 0, 1.0); wall(82, 480, 152, 78); [sol(a, 580, 12) for a in (116, 158, 200)]; luz(158, 566, 140, '255,170,90', .15)
    orientado(tronco_entreno, 98, 652, 5, 0, .95, r=14); orientado(tronco_entreno, 134, 660, 5, 0, .8, r=12); copa(212, 640, 56, 'r', 0); pl(e_hoja(), 6.6, 8, '#8a3b2c', gloss(), .3, 172, 626, .8)
def barco():   # la mesa de mapas está en la proa de un barco pirata que ha atravesado la barrera
    x, y = ST['maps']; P = [(-236, -4), (-204, -56), (-150, -98), (-60, -128), (60, -136), (116, -132)]; cu = Polygon([(x+a, y+b) for a, b in P]+[(x+a, y-b) for a, b in P[::-1]]).buffer(8).buffer(-8); 
    slab(cu.buffer(9), -110, -8, '#7a3f1f', wood(), b=16); slab(cu.buffer(5), -10, 1, '#c98a3f', wood(), b=2); seed(131)
    for i, yy in enumerate(np.arange(y-140, y+140, 17)):
        o = RNG.uniform(0, 80); [slab(g, 0, 7+RNG.uniform(0, .5), pick(['#b98448', '#a8743f', '#c69252', '#9c6a36'], .07), wood(), b=1) for a in np.arange(x-250-o, x+130, 92) for g in polys(sbox(a, yy, a+90.4, yy+15.6).intersection(cu.buffer(-3)))]
    bo = LineString([(x+a, y+b) for a, b in P[::-1]]+[(x+a, y-b) for a, b in P[1:]]); B(wood(), True).add(tube(cur([(a, b, 30) for a, b in bo.coords]), 6, 10), '#8a4b22'); [B(wood(), True).add(tr(lathe([(4, 0), (5, 10), (3.4, 16), (5, 26)], 10), q.x, q.y, 4), '#e8d2a0') for q in (bo.interpolate(i/34, normalized=True) for i in range(35))]; solpath([(a, b) for a, b in bo.coords if a > 40], 9, 16)
    def leon():   # mascarón: un sol con cara de león
        for i in range(14): a = i*TAU/14; el(math.cos(a)*36, math.sin(a)*36, 6, 15, 9, 9, ['#ff9a2a', '#f2801c'][i % 2], gloss(), a)
        B(gloss(), True).add(tr(ball(31, 36, True), 0, 0, 0), '#ffd24a'); [el(s*11, -6, 28, 4, 5, 3, '#15151b', gloss()) for s in (-1, 1)]; el(0, 5, 31, 5, 3.6, 3, '#7a3a1c', gloss()); B(gloss(), True).add(tube(cur([(-13, 8, 27), (-6, 17, 26), (0, 13, 29), (6, 17, 26), (13, 8, 27)]), 1.7, 7), '#7a3a1c')
    grupo(leon, x-262, y, 12, math.pi/2, 1.12)
    B(wood(), True).add(tr(cyl(13, 190, 18, 2), x-118, y, 4), '#7c4e26'); B(wood(), True).add(tr(cyl(24, 14, 20, 3), x-118, y, 150), '#94602f'); B(cloth()).add(tr(tr(cbox(86, 62, 1.6, .6), tilt=('X', -.12)), x-160, y-52, 176), '#15151b'); pl(e_calavera(), 0, 3, '#f5f1e6', cloth(), .5, x-160, y-50, 1.05); 
    for g_, c_, z_ in ((e_calavera(), '#f5f1e6', 183), (el2(0, -7, 15, 3), '#e2b64a', 184), (el2(0, -10, 9, 7), '#efc75c', 184.4), (sbox(-9, -11, 9, -8), '#c8262c', 185)): pl(g_, z_-2, z_, c_, cloth(), .4, x-160, y-50, 1.1)
    B(wood(), True).add(tr(lathe([(62, 0), (62, 28), (66, 31), (66, 37), (60, 39), (57, 36)], 56), x, y, 5), '#8a5a30'); slab(circle(x, y, 56), 34, 43, '#2585ad', gloss()); old = kit.BS.get('x'); grupo(lambda: cz.relief(0, 0), x, y, 5); sol(x, y, 66)
    grupo(lambda: cz.globe(0, 0, 20), x+92, y-92, 6); sol(x+92, y-92, 20); [barrel(a, b, 15, 34, 6) or sol(a, b, 15) for a, b in ((x-52, y+100), (x-20, y+106))]; orientado(cofre, x+64, y+102, 6, -.2, .95, caja=(40, 28))
    def sombrero(): B(mat('paja', .8, noise=.25, nscale=6), True).add(lathe([(30, 0), (31, 1.6), (18, 4), (17, 13), (13, 18), (.5, 20)], 44), '#f0cc6a'); B(cloth(), True).add(tr(lathe([(18.6, 3.6), (18, 10), (17.4, 10)], 44, False), 0, 0, 0), '#d8262c')
    orientado(sombrero, x-52, y+100, 40, 0, .72); [cz.scroll(x+a, y+b, r_) for a, b, r_ in ((-70, -84, .5), (92, 60, 1.2))]
    for s in (-1, 1): B(metal(), True).add(tube([(x-30, y+s*92, 20), (x-30, y+s*146, 22)], 9, 14, 7), '#2f323a'); 
def reves():   # el otro lado: enredaderas, esporas y una grieta roja
    p = losa('reves', '#2a2f42', soil()); seed(141); terrain(50, 1000, 350, 1400, 4, lambda X, Y: 4+5*fnoise(X, Y, .03, 5, 3), lambda X, Y, Z_: mix('#2c3348', '#4a5674', .5)*(1+.06*(Z_-4))[..., None], soil(), mask=lambda X, Y: shapely.contains_xy(p.buffer(-3), X, Y))
    gr = Polygon([(128, 1120), (146, 1088), (158, 1130), (172, 1170), (160, 1230), (170, 1282), (150, 1312), (142, 1260), (126, 1204), (140, 1160)]); slab(gr.buffer(7), 5, 11, '#5a1a24', mat('carne', .4, coat=.6), b=3); slab(gr, 9, 12, '#ff2a1c', glow(3.6), b=1); slab(gr.buffer(-7), 11, 13, '#ffd0a0', glow(5), b=.6); luz(150, 1200, 260, '255,60,40', .3); [sol(*q, 17) for q in ((146, 1112), (158, 1150), (150, 1190), (152, 1228), (156, 1266), (152, 1296))]
    for i in range(17):
        a = i*TAU/17+RNG.uniform(-.15, .15); q = (150, 1200); P = []; d = 26
        for j in range(6): P.append((q[0]+math.cos(a)*d*.7, q[1]+math.sin(a)*d*1.35, 9+3*math.sin(j*2+i))); d += RNG.uniform(16, 26); a += RNG.uniform(-.28, .28)
        P = [v for v in P if p.buffer(6).contains(Point(v[:2]))]; (B(mat('vena', .35, noise=.2, coat=.7), True).add(tube(cur(P), RNG.uniform(4, 6.4), 9, 1.4), pick(['#3a2c3c', '#4a3446', '#2f2634'])) if len(P) > 2 else None)
    for a, b, r_ in ((96, 1066, 17), (216, 1082, 14), (210, 1310, 18), (98, 1330, 15)): B(mat('vena', .35, noise=.2, coat=.7), True).add(tr(lathe([(r_*.8, 0), (r_, r_*.5), (r_*.8, r_*1.1), (r_*.3, r_*1.4)], 18), a, b, 4), '#5a4456'); [B(mat('vena', .35, noise=.2, coat=.7), True).add(tr(tr((np.array([(0, -5, 0), (r_*1.1, 0, 3), (0, 5, 0)]), [[0, 1, 2]]), tilt=('Y', -.5)), a, b, r_*1.4, rot=j*TAU/5), '#8a3a44') for j in range(5)]; sol(a, b, r_*.9)
def salon():   # salón de los ochenta: abecedario con luces en la pared y la mesa de las conexiones
    p = losa('salon', '#6b4522', wood()); x, y = ST['syn']; seed(151); ashlar(p.buffer(-3), 17, 50, 100, 2, 5, ['#8c5a2e', '#7c4e26', '#9a6535'], gap=1.5, b=1.2, m=wood()); rug(rrect(x-108, y-74, x+112, y+76, 8), 7, '#8a3b3b', '#f0c878', 5, 6); grupo(lambda: cz.table(0, 0, 168, 104, 30, '#94602f'), x, y, 6); col_caja(x, y, 172, 108)
    [cz.stool(a, b, c) or sol(a, b, 13) for a, b, c in ((202, 1406, '#3f7a9a'), (302, 1404, '#c9903a'), (384, 1470, '#3f7a9a'))]
    def pared():   # papel pintado con las letras y las bombillas de colores
        caja_(230, 6, 86, 0, 0, 0, '#c9b48a', cloth(), 1); [caja_(.9, 1, 84, -108+i*12, 3.2, 1, '#a88f64', cloth(), .1) for i in range(19)]
    ax, ay = x-14, 1604; caja_(246, 50, 9, ax, ay, 6, '#c9b48a', cloth(), 2); [slab(sbox(ax-120+i*12, ay-24, ax-117+i*12, ay+24), 14, 15.6, '#b09a6c', cloth(), b=.1) for i in range(20)]
    for f, tx in enumerate(['ABCDEFGHIJKLM', 'NOPQRSTUVWXYZ']):
        P = []
        for i, l in enumerate(tx): u, v = ax-108+i*18, ay-11+f*24+RNG.uniform(-1.4, 1.4); words(l, u, v+3, 13, 15.4, .8, '#17171d', SANS); P.append((u, v-9+RNG.uniform(-1.5, 1.5), 17)); B(glow(3.4), True).add(tr(ball(2.5, 10), u, v-8, 18), ['#ff4a3a', '#ffd23a', '#3fb6ff', '#58e07a', '#ff7fe0'][(i*3+f) % 5]); DATA.setdefault('letra', []).append([round(u, 1), round(v-8, 1), (i*3+f) % 5])
        B(gloss(), True).add(tube(cur([(ax-120, P[0][1], 16)]+P+[(ax+120, P[-1][1], 16)]), .8, 6), '#1f3a2a')
    wall(ax-123, ay-25, 246, 50); luz(ax, ay-20, 150, '255,190,120', .12); orientado(lambda: sofa(84, '#8a7a3f'), 128, 1478, 7, -math.pi/2, .95, caja=(84, 42))
def bloques():   # rincón de bloques: mesa de crafteo gigante, horno, cofre y un creeper que no debería estar ahí
    p = losa('bloques', '#6f4d30'); s = 30; x, y = ST['opts']; seed(161)
    for i in range(-4, 15):
        for j in range(-3, 10):
            a, b = 505+(i+.5)*s, 1376+(j+.5)*s; c = sbox(a-s/2, b-s/2, a+s/2, b+s/2)
            if c.intersection(p).area < 560 or c.intersection(CAM.buffer(2)).area > 30 or c.intersection(HUECO).area > 200: continue
            k = 'hierba' if not (3 <= i <= 7 and 1 <= j <= 6) else 'piedra'; grupo(lambda k=k: mc(k), a, b, -24+RNG.choice([0, 0, .8]))
    grupo(lambda: mesa_crafteo(146), x, y, 6); col_caja(x, y, 148, 148); slab(circle(x, y, 64, 60), 32, 34.6, '#3a2a1c', gloss(), b=.5); ringstones(x, y, 62, 68, 28, 31, 5, ['#8b8f94', '#7d8084'], b=1)
    for a, b, k in [(535, 1391, 'tronco'), (535, 1421, 'diam'), (535, 1451, 'red'), (805, 1391, 'crea'), (535, 1601, 'tnt'), (565, 1601, 'tnt'), (805, 1601, 'oro'), (775, 1601, 'diam'), (805, 1571, 'obs'), (805, 1541, 'obs')]:
        if k == 'crea': continue
        grupo(lambda k=k: mc(k), a, b, 6); col_caja(a, b, 30, 30)
    [grupo(horno, a, 1596, 6) or col_caja(a, 1596, 30, 30) for a in (651, 681)]; luz(666, 1620, 130, '255,150,60', .3); (inclina(creeper, 796, 1424, 6, -.55, .95), sol(796, 1416, 16)); orientado(cofre, 716, 1598, 6, 0, .82, caja=(36, 26))
    B(wood()).add(tr(cbox(4, 4, 20, .5), 565, 1391, 6), '#7a5a34'); B(glow(5)).add(tr(cbox(4.6, 4.6, 5, .5), 565, 1391, 25), '#ffd24a'); luz(565, 1391, 80, '255,200,100', .2)
def cueva():   # sala de trofeos en una cueva, con moneda gigante y carta de comodín
    p = losa('cueva', '#2a2d38', borde='#ffcc22'); x, y = ST['ach']; seed(171); cobbles(p.buffer(-4), 40, 2, 5, ['#3f4352', '#383c4a', '#494e5f', '#323644'], 3, 2.4)
    slab(circle(x, y, 134, 72), 4, 8, '#23252f', gloss(), b=1.4); B(gold(), True).add(tr(torus(134, 2.2, 96, 8), x, y, 8), '#e2b64a'); slab(circle(x, y, 78, 64), 7, 11, '#ffcc22', gloss(), b=1.4); slab(circle(x, y, 72, 64), 10, 12, '#17171d', gloss(), b=.6); pl(e_murcielago(), 11, 14, '#ffcc22', gold(), 1, x, y+48, 1.0)
    B(stone(), True).add(tr(lathe([(40, 0), (38, 8), (32, 12), (32, 22), (36, 26), (34, 28)], 40), x, y-4, 11), '#4b4e5c'); grupo(lambda: cz.trofeo(0, 0, 0), x, y-4, 38, 0, .9); sol(x, y-4, 42)
    for i in range(12): a = -.22+(11-i)*(math.pi+.44)/11; u, v = x+math.cos(a)*111, y+math.sin(a)*111; B(gloss(), True).add(tr(lathe([(17, 0), (16, 5), (13, 8), (13, 18), (16, 22), (15, 24)], 28), u, v, 7), '#5a5f72'); B(glow(2), True).add(tr(torus(14.6, 1, 32, 6), u, v, 31), '#6fd6ff'); sol(u, v, 14)
    inclina(moneda_gigante, 912, 1404, 26, -.5, .98); sol(912, 1400, 32); inclina(carta_gigante, 1172, 1408, 24, -.55, .98); sol(1172, 1404, 28); [caja_(60, 20, 22, a, 1622, 4, '#22242e', gloss(), 3) for a in (930, 1040, 1150)]; [luzpieza(50, 8, 3, a, 1619, 25, c, 1.8, .6) for a, c in ((930, '#5fb8ff'), (1040, '#7fd0ff'), (1150, '#5fb8ff'))]; wall(898, 1610, 286, 26)
    orientado(batmovil, 1244, 1480, 5, 0, .92); solcaja(1244, 1480, 52, 146)
def estadio():   # campo de combate con la máquina de cápsulas en forma de bola
    p = losa('estadio', '#3f9a5a', borde='#ffe14d'); x, y = ST['gacha']; slab(p.buffer(-3), 2, 6, '#58b86a', mat('cesped2', .8, noise=.1, nscale=5), b=1); W_ = lambda g: slab(g.intersection(p.buffer(-4)), 5, 7.4, '#f6f7f2', gloss(), b=.3)
    W_(circle(x, y, 160, 90).difference(circle(x, y, 155, 90))); W_(circle(x, y, 118, 90).difference(circle(x, y, 113, 90))); W_(sbox(x-160, y-2.5, x+160, y+2.5).difference(circle(x, y, 115)))
    ro = '#e2332f'; q = ball(88, 72, True); V, F = q; up = [f for f in F if V[f][:, 1].mean() < 0]; dn = [f for f in F if V[f][:, 1].mean() >= 0]; E_ = np.array([1, 1, .5]); [B(gloss(), True).add((V*E_+np.array([x, y, 8]), f), c) for f, c in ((up, ro), (dn, '#f6f6f6'))]; B(gloss(), True).add(tube([(x+math.cos(a)*89, y, 8+math.sin(a)*45) for a in np.linspace(0, math.pi, 40)], 6, 10), '#17171d')
    B(gloss(), True).add(tr(lathe([(50, 0), (50, 52), (46, 56), (40, 56), (40, 48)], 56), x, y, 4), '#17171d'); B(gloss(), True).add(tr(lathe([(46, 54), (45, 59), (41, 60), (40, 55)], 56), x, y, 4), '#f6f6f6'); slab(circle(x, y, 40, 48), 40, 50, '#fbe3ea', gloss(), b=.4); sol(x, y, 90)
    for i in range(20): a = i*TAU/20; cil(4, 4, x+math.cos(a)*97, y+math.sin(a)*97, 5, '#ffd23a', glow(1.6))
    [orientado(lambda c=c, r_=r_: pokebola(r_, c), a, b, 6, g_, 1, r=r_) for a, b, r_, c, g_ in ((1352, 1424, 15, '#e2332f', .3), (1590, 1420, 14, '#2f6fe2', -.4), (1606, 1570, 13, '#22242e', .2), (1346, 1572, 13, '#e2332f', -.2))]; orientado(pantalla_quien, 1470, 1360, 6, 0, .86, caja=(80, 50))
def dulce():   # orilla de caramelo junto al reino de hielo
    p = losa('dulce', '#f7a8c8', mat('azucar', .7, noise=.08), borde='#ff8ad8'); seed(181); slab(p.buffer(-3), 2, 6, '#ffc4dc', mat('azucar', .7, noise=.08), b=1.4); [slab(circle(RNG.uniform(1676, 1836), RNG.uniform(1346, 1624), RNG.uniform(9, 22), 24).intersection(p.buffer(-6)), 4, 6.4+_*.09, pick(['#ffe3ee', '#ff9cc4', '#fff3f7'], .03), mat('azucar', .7, noise=.08), b=.5) for _ in range(15)]
    for a, b, r_, c1, c2 in ((1712, 1392, 27, '#ff4f7f', '#fff3f7'), (1806, 1470, 24, '#5fc8ff', '#fff3f7'), (1704, 1586, 26, '#9a6bff', '#fff3f7')):   # piruletas en espiral
        cil(4, 60, a, b, 5, '#ffffff'); cil(r_, 9, a, b, 62, c1, gloss(), 48, 3); sp = LineString([(a+math.cos(t)*t*r_/20, b+math.sin(t)*t*r_/20) for t in np.linspace(.4, 18.4, 110)]).buffer(r_*.075); slab(sp, 70, 72.6, c2, gloss(), b=.3); sol(a, b, 10)
    [striped(cur([(a, b, 5), (a, b, 56), (a+s*9, b+4, 74), (a+s*30, b+14, 70), (a+s*36, b+26, 52)]), 7, '#e2262c', '#ffffff') or sol(a, b, 9) for a, b, s in ((1800, 1372, -1), (1770, 1604, 1))]
    def magdalena(): B(cloth(), True).add(lathe([(13, 0), (18, 20)], 24, False), '#8fd0ff'); B(gloss(), True).add(tr(swirl(20, 22, 7, .9), 0, 0, 18), '#ff9cc4'); B(gloss(), True).add(tr(ball(4.4, 14), 0, 0, 42), '#e2262c')
    orientado(magdalena, 1746, 1492, 6, 0, 1.1, r=19); [B(mat('goma2', .25, noise=.05, trans=.4, coat=.5), True).add(tr(lathe([(11, 0), (11.6, 5), (8, 12), (.5, 14)], 24), a, b, 6), c) or sol(a, b, 11) for a, b, c in ((1690, 1470, '#58e07a'), (1822, 1560, '#ffb03a'), (1736, 1440, '#ff5a6f'))]
def hielo():   # el Reino Helado, como estaba
    cz.snow(CEL['hielo'].difference(CAM.buffer(2)), *ST['hielo']); x, y = ST['hielo']; sol(x, y, 58); [sol(x+math.cos(a)*155, y+math.sin(a)*145, 22) for a in (-.75+i*(math.pi+1.2)/14 for i in range(15))]; [sol(*q) for q in ((1955, 1335, 20), (2455, 1490, 20), (1980, 1540, 26), (2400, 1310, 20), (2436, 1318, 20))]
    def pinguino(): el(0, 0, 16, 12, 12, 15, '#22242e', gloss()); el(3, 0, 14, 11, 9.4, 13, '#f7f9fb', gloss()); el(1, 0, 32, 10, 10, 9.4, '#22242e', gloss()); el(5.4, 0, 31, 6.4, 7.6, 6.6, '#f7f9fb', gloss()); el(12.6, 0, 31, 5, 3.4, 2.2, '#ffb03a', gloss()); [el(10, s*3.6, 35, 1.6, 1.8, 1.8, '#15151b', gloss()) for s in (-1, 1)]; [el(-1, s*12.4, 17, 7, 2.6, 9, '#22242e', gloss()) for s in (-1, 1)]; [el(7, s*5, 2, 7, 4, 2, '#ffb03a', gloss()) for s in (-1, 1)]
    [(inclina(lambda r_=r_: grupo(pinguino, 0, 0, 0, r_), a, b, 6, -.45, k*1.1), sol(a, b, 12*k)) for a, b, r_, k in ((2060, 1300, .7, 1), (2030, 1322, .3, .8), (2330, 1560, -2.4, 1), (2360, 1544, -2.8, .85), (2300, 1270, 2, .9))]; [copa(*q) for q in ((1890, 1250, 50, 'n', 0), (2500, 1250, 54, 'n', 1), (2496, 1580, 60, 'n', 0), (1930, 1600, 48, 'n', 1))]
def arena():   # la zona de pruebas: rejilla de luz de dentro del ordenador
    x0, y0, x1, y1 = 1960, 560, 2540, 1150; slab(AR, -12, 4, '#0d1018', gloss(), b=2); slab(AR.buffer(4).difference(AR.buffer(.5)), -6, 6, '#37e6ff', glow(2.6), b=.2); q = 38; seed(191); stones([sbox(x0+i*q, y0+j*q, x0+i*q+q, y0+j*q+q) for i in range(16) for j in range(16)], AR.buffer(-3), 3, 3, ['#1a2233', '#161d2c', '#1f283b'], 2, 1, k=.05, m=gloss(), uneven=.3)
    slab(AR.buffer(-3), 1, 3.6, '#2ec8ff', glow(.75), b=.1); L = lambda ax, ay, bx, by, c, w=2, k=3: slab(LineString([(ax, ay), (bx, by)]).buffer(w, cap_style=2), 6, 7.6, c, glow(k), b=.3); [L(1990, yy, 2510, yy, '#ff8a1c') for yy in (820, 872, 924)]
    for a, b in ((2060, 670), (2190, 650), (2320, 650), (2450, 670)): [slab(circle(a, b, r, 40).difference(circle(a, b, r-3.4, 40)), 6, 7.8, c, glow(2.6), b=.3) for r, c in ((34, '#ff8a1c'), (22, '#37e6ff'))]
    g = rrect(2150, 965, 2392, 1055, 14); slab(g.difference(g.buffer(-4)), 6, 7.8, '#58ff9a', glow(2.6), b=.3); [slab(aff.translate(unary_union([sbox(-11, -3.4, 11, 3.4), sbox(-3.4, -11, 3.4, 11)]), a, 1010), 6, 7.6, '#58ff9a', glow(2), b=.3) for a in (2200, 2340)]
    words('MUÑECOS', 2255, 730, 19, 6.4, 1, '#ffb05a', MONO, emit=2.2); words('CURAS', 2270, 1010, 19, 6.4, 1, '#8dffb8', MONO, emit=2.2)
    m = metal(); wall(1960, 556, 590, 22); wall(1960, 1132, 590, 22); wall(2532, 560, 18, 590)
    for a, b, w, d in ((2250, 566, 584, 18), (2250, 1143, 584, 18), (2536, 855, 14, 560)): caja_(w, d, 26, a, b, 2, '#1c2436', gloss(), 3); luzpieza(w-8, d-10, 2, a, b, 27, '#37e6ff', 2.4, .4)
    for a, b in ((1966, 640), (1966, 1072)): caja_(14, 130, 26, a, b, 2, '#1c2436', gloss(), 3); luzpieza(4, 122, 2, a, b, 27, '#ff8a1c', 2.4, .4); wall(a-9, b-65, 18, 130)
    for a, b, k in ((2016, 604, 34), (2050, 602, 28), (2014, 640, 26), (2506, 604, 34), (2472, 602, 28), (2508, 640, 26)): caja_(k, k, k*.8, a, b, 5, '#1f283b', gloss(), 2); luzpieza(k*.62, k*.62, 1.6, a, b, 5+k*.8, '#37e6ff', 1.6, .4); sol(a, b, 18)
    ux, uy = ST['ult']; ringstones(ux, uy, 34, 46, 12, 4, 12, ['#3a2f6a', '#4a3c84'], b=3, m=gloss()); slab(circle(ux, uy, 35), 2, 12, '#1f1840', gloss()); sol(ux, uy, 38); px, py = ST['perks']; caja_(116, 64, 26, px, py, 4, '#1c2436', gloss(), 4); slab(rrect(px-50, py-26, px+50, py+26, 6), 29, 32, '#12402c', gloss(), b=.5); luzpieza(104, 3, 1.6, px, py+29, 30, '#58ff9a', 2.6, .4); col_caja(px, py, 116, 64); luz(2250, 850, 420, '90,220,255', .03); [luz(a, b, 230, '90,220,255', .04) for a in (2080, 2430) for b in (690, 1030)]
def pista():   # plataforma de la cápsula: pista de aterrizaje con franjas
    x, y = ST['start']; m = mat('chapa2', .5, metal=.5, noise=.15, nscale=4); slab(circle(x, y, 170, 90), -10, 4, '#3d4150', m, b=2); ringstones(x, y, 112, 166, 26, 3, 5, ['#7c828a', '#71777f', '#878d95'], b=1.6, m=m); ringstones(x, y, 96, 110, 40, 3, 6, ['#ffc91f', '#1b1c22'], b=.8, k=.02, m=gloss(), gap=0); slab(circle(x, y, 95, 72), 2, 6, '#4b505f', m, b=1)
    [slab(aff.rotate(Polygon([(x-15, y-146), (x+15, y-146), (x, y-122)]), a, origin=(x, y)), 7, 9.4, '#ff8a1c', glow(1.8), b=.4) for a in range(0, 360, 45)]
    for i in range(8): a = i*TAU/8+TAU/16; u, v = x+math.cos(a)*158, y+math.sin(a)*158; B(metal(), True).add(tr(lathe([(9, 0), (8, 8), (5, 11), (5, 16)], 14), u, v, 6), '#8f94a8'); B(glow(4.5), True).add(tr(ball(4.6, 14), u, v, 24), '#ff4a3a' if i % 2 else '#7af0ff'); (sol(u, v, 9) if i not in (1, 2) else None)
    slab(rrect(x-52, y+168, x+52, y+178, 2), 2, 8, '#ffc91f', gloss(), b=1)
def juegos():   # la feria (escenario de festival) y el garaje de las motos de luz
    p = losa('feria', '#4a3a72', stone()); seed(201); cobbles(p.buffer(-3), 32, 1, 5, ['#8a78b8', '#7a68a8', '#9a88c6', '#6a5a98'], 3, 2); orientado(escenario, 1857, 606, 4, 0, .92, caja=(170, 112)); luz(1857, 600, 230, '255,110,220', .3); [cz.stool(a, 716, c) or sol(a, 716, 12) for a, c in ((1812, '#ff4fd0'), (1857, '#ffd83a'), (1902, '#4fe0ff'))]
    p = losa('garaje', '#0d1018', gloss()); seed(202); q = 38; stones([sbox(1736+i*q, 920+j*q, 1774+i*q, 958+j*q) for i in range(-3, 9) for j in range(-1, 9)], p.buffer(-2), 2, 4, ['#1a2233', '#161d2c', '#1f283b'], 2, 1, k=.05, m=gloss(), uneven=.3); slab(p.buffer(-2), 1, 3.4, '#2ec8ff', glow(.75), b=.1)
    for y, c, r_ in ((1052, '#37e6ff', 0), (1130, '#ff8a1c', 0)): slab(sbox(1762, y-2.4, 1806, y+2.4), 5, 24, c, glow(2.2), b=.6); orientado(lambda c=c: moto_luz(c), 1853, y, 7, r_, 1.05, caja=(108, 34)); luz(1853, y, 130, '90,220,255' if y < 1100 else '255,150,60', .1)
def relleno():   # los rincones que no son de ningún mundo se empiedran como el camino
    q = SUE.buffer(3).difference(unary_union([*Z.values(), CAM, RAD, PAD, HUECO, circle(CX, CY, 322, 90), CEL['hielo'], CEL['arena'], LAGO, CHOCO, RIO]).buffer(1)).buffer(-3).buffer(3); seed(210); [(slab(g, -12, 1.4, '#8f8168', soil(), b=1), cobbles(g.buffer(-1), 24, 0, 4, CREMA, 2.6, 1.6)) for g in polys(q) if g.area > 120 and g.buffer(-4).area > 40]
TODO = [base, senda, puerto, torres, plaza, caminos, pista, torneo, tiempo, hangar, portales, hyrule, seta, bikini, rosquilla_, desierto, ramen, barco, reves, salon, bloques, cueva, estadio, dulce, hielo, arena, juegos, relleno]
if __name__ == '__main__':
    a = sys.argv[1:]; out = a[0]; k = float(a[1]) if len(a) > 1 else .4; sp = int(a[2]) if len(a) > 2 else 6; full = (-MG, -MG, W+MG, H+MG); box = tuple(int(q) for q in a[3].split(',')) if len(a) > 3 else full; t = time.time()
    mundo(W, lambda X, Y: X*0+4, H); start(sun=3.4, elev=50, az=-128, warm=(1, .9, .78), sky=(.5, .54, .92), skyk=1.05, soft=2.4); S = os.environ.get('ZONAS')
    for i, f in enumerate(TODO):
        if S and f.__name__ not in S.split(','): continue
        seed(500+i); f(); print(f.__name__, round(time.time()-t), flush=True)
    if not S: datos('multiverso')
    if not os.environ.get('SOLO_DATOS'): shoot(out, *box, k, sp, alpha=True)
