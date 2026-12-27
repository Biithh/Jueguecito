"""Barco (3200×3200): «La Luna Rota», galeón fondeado en plena tormenta con un kraken agarrado a la borda. La cubierta útil es la elipse 600×1360 centrada en (1600,1600), igual que en `SHIP`
(js/12-dibujo.js). Alrededor: faro en su islote, naufragio, remolino y arrecifes. Diseño propio. python barco.py salida.png [escala] [muestras] [caja] · … piezas"""
from mapa import *
import gente as ge
CX, CY, AA, BB = 1600, 1600, 600, 1360; MAR = -78; REM = (2790, 860); FARO = (390, 640); NAU = (2790, 2440); KRA = (430, 2060)
def eli(m, n=160): return Polygon([(CX+math.cos(a)*(AA+m), CY+math.sin(a)*(BB+m)) for a in np.linspace(0, TAU, n+1)[:-1]])
def hw(y, m=0): return (AA+m)*math.sqrt(max(0, 1-((y-CY)/(BB+m))**2))
CUB = eli(4); PROA = Polygon([(CX+s*a, b) for s, L in ((1, [(330, 470), (210, 300), (90, 160), (22, 78)]), (-1, [(22, 78), (90, 160), (210, 300), (330, 470)])) for a, b in L]).buffer(12); POPA = rrect(CX-262, 2800, CX+262, 3052, 30); CASCO = unary_union([eli(34), PROA, POPA]).buffer(20).buffer(-20); shapely.prepare(CASCO)
def olas(X, Y):   # mar gruesa: crestas afiladas en dos rumbos, aplastadas junto al casco, y el embudo del remolino
    w = 6*fnoise(X, Y, .0022, 3); a = np.sin(X*.0105+Y*.0165+w); b = np.sin(X*-.013+Y*.0215+w*1.4+2); c = np.sin(X*.034+Y*.027+w*3); h = 21*(1-np.abs(a))**1.7+12*(1-np.abs(b))**1.6+4*c+5*fnoise(X, Y, .02, 9)
    d = np.hypot(X-REM[0], Y-REM[1]); q = np.arctan2(Y-REM[1], X-REM[0]); k = np.clip(1-d/330, 0, 1); s = q+d*.0125+.35*fnoise(X, Y, .012, 21, 3); m = k*(1-k)*4; return MAR+h*(1-k**.6)-95*k**2+m*(8*np.sin(s*3)+5*np.sin(s*8+1)+2.2*np.sin(s*17+2+fnoise(X, Y, .03, 5))+1.2*fnoise(X, Y, .05, 13, 3))
mundo(3200, olas); M.sol = dict(sun=2.25, elev=44, az=-128, warm=(.7, .82, 1), sky=(.34, .46, .72), skyk=.85, soft=3)
MAD = ['#8f6238', '#a06f42', '#7f5530', '#ab7a4a', '#94683c']; OSC = '#4a2f1c'; LAT = '#d8a83a'
def pol(x, y, a, r): return x+math.cos(a)*r, y+math.sin(a)*r
def el(x, y, z, a, b, c, col, m=None, rot=0): B(m or gloss(), True).add(tr((ball(1, 22)[0]*np.array([a, b, c]), ball(1, 22)[1]), x, y, z, rot=rot), col)
def tabla(reg, z, cols, an=21, L=(150, 290), h=5):   # entablado con juntas calafateadas y clavos
    shapely.prepare(reg); x0, y0, x1, y1 = reg.bounds; slab(reg, z-6, z, '#22150c', soil(), .2)
    for i, x in enumerate(np.arange(x0, x1, an)):
        y = y0-RNG.uniform(0, 200)
        while y < y1:
            e = y+RNG.uniform(*L); q = sbox(x+.8, y+1, x+an-.8, e-1); q = q if reg.contains(q) else q.intersection(reg); c = pick(cols, .07)
            for p in polys(q):
                if p.area > 60: B(wood()).add(prism(p, z-3, z+h+RNG.uniform(-.7, .7), 1.1), c)
            for yy in (y+7, e-7): reg.contains(Point(x+an/2, yy)) and B(metal(), True).add(tr(cyl(1.5, 1, 8, .3), x+an/2, yy, z+h-.4), '#3a2a20')
            y = e
ESC = ((250, 1240), (690, 1300), (180, 1560), (2540, 1500), (3010, 1700), (2480, 1900), (2620, 280), (3000, 420), (760, 2760), (330, 2840), (2300, 3080), (700, 170)); TES = (2700, 560)
def roquedo(P, sd, paso=11, tonos=('#1c242c', '#3d4853', '#66717b', '#98a09f'), alga='#3f6b45', k=1., tapa=None):   # escollos de roca viva: riscos facetados con estratos, pie mojado, algas en la línea del agua y copetes claros. P: [x, y, radio, altura]
    from scipy.spatial import Delaunay
    G = np.random.default_rng(sd); P = np.array(P, float); x0, y0 = (P[:, :2]-P[:, 2:3]*1.75).min(0); x1, y1 = (P[:, :2]+P[:, 2:3]*1.75).max(0); X, Y = np.meshgrid(np.arange(x0, x1, paso), np.arange(y0, y1, paso)); X = X.ravel()+G.uniform(-.46, .46, X.size)*paso; Y = Y.ravel()+G.uniform(-.46, .46, Y.size)*paso
    n1, n2 = gnoise(X, Y, .021, sd, 3), gnoise(X, Y, .06, sd+1, 2); Z = np.full(X.shape, MAR-40.)
    for i, (a, b, r_, h) in enumerate(P):
        t = G.uniform(0, TAU); dx, dy = X-a, Y-b; u, v = dx*math.cos(t)+dy*math.sin(t), (-dx*math.sin(t)+dy*math.cos(t))*G.uniform(1.05, 1.5); q = np.maximum(np.abs(u), np.maximum(np.abs(u*.5+v*.87), np.abs(u*.5-v*.87)))*.72+np.hypot(u, v)*.3; d = q/r_*(1+.3*n1+.16*n2); Z = np.maximum(Z, MAR-16+(h+16)*np.clip(1.35*(1-d**1.25), -.6, 1.15)+np.clip(u, -r_, r_)*G.uniform(-.24, .24)+np.clip(v, -r_, r_)*G.uniform(-.24, .24)-(d > 1.25)*60)
    Z = Z+n2*5*k; Z = Z if tapa is None else np.where(np.hypot(X-tapa[0], Y-tapa[1]) < tapa[2], np.minimum(Z, tapa[3]), Z); Z = np.where(Z > MAR+6, Z+2.6*np.sin(Z/4.6+n1*3), Z); T = Delaunay(np.c_[X, Y]).simplices; T = T[(Z[T].max(1) > MAR-16)]; A = np.c_[X, Y, Z][T]; c = np.cross(A[:, 1]-A[:, 0], A[:, 2]-A[:, 0]); T = np.where((c[:, 2] < 0)[:, None], T[:, ::-1], T); A = np.c_[X, Y, Z][T]; m = A.mean(1); H = P[:, 3].max()
    t = np.clip((m[:, 2]-MAR)/H, 0, 1); w = gnoise(m[:, 0], m[:, 1], .035, sd+4, 2); f = np.clip(t+.16*w+G.normal(0, .05, len(t))+.07*np.sin(m[:, 2]/3.2), 0, 1); C = ramp(f, [(0, tonos[0]), (.16, tonos[1]), (.6, tonos[2]), (1, tonos[3])]); al = np.clip(1-np.abs(t-.26)/.32, 0, 1)*np.clip(.35+2*w, 0, 1); C = C*(1-.8*al[:, None])+lin(alga)*.8*al[:, None]; gu = np.clip((t-.72)*4, 0, 1)*np.clip(gnoise(m[:, 0], m[:, 1], .09, sd+8, 2)*3-.7, 0, 1); C = C*(1-.75*gu[:, None])+lin('#e6e6dc')*.75*gu[:, None]
    B(mat('risco', .86, noise=.25, nscale=9, bump=.6, bscale=30, ao=.7)).add((A.reshape(-1, 3), np.arange(3*len(T)).reshape(-1, 3)), np.repeat(C, 3, 0))
def _roc():
    G = random.Random(41); O = []
    for x, y in ESC:
        L = []
        for k in range(G.randint(5, 9)): q = G.uniform(24, 62)*(1.15 if k == 0 else .85); L.append((x+G.gauss(0, 20+k*7), y+G.gauss(0, 16+k*5), q, q*G.uniform(.75, 1.25)))
        O.append(L)
    return O
ROC = _roc()
def espumar(): return unary_union([Point(a, b).buffer(q*.66, 6) for L in ROC for a, b, q, h in L]+[Point(*TES).buffer(120), Point(FARO[0]-12, FARO[1]+4).buffer(168), shapely.affinity.rotate(shapely.affinity.scale(Point(*NAU).buffer(1, 24), 225, 125), -28)])
def mar_():   # la espuma del remolino no va en la foto: la pone el juego girando (remolino.py)
    EP = espumar(); DATA['orilla'] = [[[round(c) for c in p.exterior.interpolate(k/n, normalized=True).coords[0]] for k in range(n)] for p in polys(EP.buffer(16).buffer(-7)) for n in [max(8, int(p.length/26))]]; shapely.prepare(EP)
    def cf(X, Y, Z):
        h = np.clip((Z-MAR+6)/42, 0, 1); n = fnoise(X, Y, .03, 5); C = ramp(np.clip(h+n*.12, 0, 1), [(0, '#07202f'), (.35, '#0f3f55'), (.62, '#1f6a7c'), (.84, '#5fa8b2'), (1, '#dff2f4')]); d = shapely.distance(CASCO, shapely.points(X, Y)); f = np.clip(1-d/(34+26*fnoise(X, Y, .02, 7)), 0, 1); e = shapely.distance(EP, shapely.points(X, Y)); g1, g2 = gnoise(X, Y, .035, 61, 3), gnoise(X, Y, .11, 62, 2); f = np.maximum(f, np.clip(1-(e+g1*14)/20, 0, 1)**1.2*np.clip(.7+.9*g2, 0, 1)*.92); f = np.maximum(f, .75*np.clip(1-np.abs(e+g1*17-34)/6, 0, 1)*np.clip(.5+1.5*g2, 0, 1))   # espuma que rompe contra la roca y un segundo velo mar adentro
        r = np.hypot(X-REM[0], Y-REM[1]); k = np.clip(1-r/330, 0, 1)[..., None]; C = C*(1-.62*k**1.5)+lin('#041420')*.62*k**1.5; w = lin('#e4f4f6'); return C*(1-f[..., None])+w*f[..., None]
    suelo(cf, 3.2, mat('marejada', .16, noise=.05, nscale=5, bump=.55, bscale=26, ao=.15, coat=.8))
    for i, L in enumerate(ROC): roquedo(L, 300+i)   # arrecifes
def casco():
    poza(sbox(4, 4, 3196, 3196).difference(CASCO.buffer(14)).difference(Point(*FARO).buffer(196)).difference(shapely.affinity.scale(Point(*KRA).buffer(150), 1.7, 1)), 'mar')
    slab(CASCO, MAR-10, -4, '#3f2817', wood(), 3); curb(CASCO.buffer(10), 12, MAR+20, 34, ['#5a3a20', '#4a2f1a'], L=120, b=3); tabla(CUB, 0, MAD)
    slab(CASCO.difference(eli(6)).difference(PROA.buffer(2)).difference(POPA), -6, 15, '#6a4426', wood(), 2.4); curb(eli(34), 15, 14, 7, ['#8a5a30', '#7c5029', '#966538'], L=88, b=2.4)
    n = 220
    for i in range(n):   # clavijas y remaches de latón por toda la borda
        a = i*TAU/n; x, y = CX+math.cos(a)*(AA+14), CY+math.sin(a)*(BB+14); (300 < y < 2790) and B(gold(), True).add(tr(cyl(3, 12, 10, 1), x, y, 14), LAT)
    tabla(PROA.difference(eli(10)), 8, ['#7f5530', '#8f6238'], 18, (90, 160)); curb(PROA.difference(eli(10)), 13, 12, 13, ['#8a5a30', '#7c5029'], L=60)
    B(wood(), True).add(tube([(CX, 420, 26), (CX, 150, 46), (CX, 18, 58)], 13, 16, 7), '#7a4e2a'); [B(wood(), True).add(tr(torus(13.5-k*1.1, 2, 20, 6), CX, 350-k*62, 31+k*5, tilt=('X', math.pi/2)), '#d8c8a0') for k in range(5)]
    P_ = [(CX+math.sin(t*1.0)*0, 238-t*38, 34+6*math.sin(t)) for t in np.linspace(0, 3, 9)]; g = gold(); el(CX, 118, 52, 13, 19, 12, '#e8b84a', g); B(g, True).add(tube([(CX, 108, 54), (CX, 88, 52), (CX, 74, 48)], 6, 12, 4), '#e8b84a')   # mascarón: caballito de mar dorado
    [B(g).add(tr(prism(Polygon([(0, 0), (s*30, -8), (s*36, 8), (s*28, 20), (s*10, 24)]), 0, 4, 1), CX+s*8, 128, 48), '#f2cc6a') for s in (-1, 1)]; [el(CX+s*7, 104, 62, 2.4, 2.4, 2, '#1c1410') for s in (-1, 1)]; [B(g, True).add(tr(ball(4, 10), CX, 104+k*11, 64-k), '#f6d98a') for k in range(4)]
    # espejo de popa con galería acristalada y tres faroles
    B(wood()).add(tr(cbox(508, 120, 30, 6), CX, 2992, -6), '#5a3820'); tabla(sbox(CX-250, 2936, CX+250, 3050), 24, ['#6a4426', '#7a5030'], 24, (110, 120)); [B(gold()).add(tr(cbox(508, 6, 8, 2), CX, y, 26), LAT) for y in (2938, 3048)]
    for i in range(7): x = CX-204+i*68; B(gold()).add(tr(cbox(50, 60, 8, 3), x, 2994, 28), LAT); B(glow(3.2)).add(tr(cbox(42, 52, 3, 1), x, 2994, 35), '#ffc46a'); [B(wood()).add(tr(cbox(42, 2.4, 3, .4), x, 2994+q, 37), OSC) for q in (-12, 12)]; B(wood()).add(tr(cbox(2.4, 52, 3, .4), x, 2994, 37), OSC); luz(x, 3000, 90, '255,190,110', .12)
    [farol(CX+q, 3064, 44, 13) for q in (-190, 0, 190)]
def farol(x, y, z=30, r=9, s=False):   # farol de barco: caja de latón con cristal y llama
    B(gold(), True).add(tr(cyl(r, 5, 8, 1), x, y, z), LAT); B(glow(7), True).add(tr(cyl(r*.72, r*1.5, 8, 1), x, y, z+4), '#ffb850'); B(gold(), True).add(tr(lathe([(r*1.1, 0), (r*.5, r*.6), (r*.2, r*.9)], 8), x, y, z+4+r*1.5), LAT); [B(gold(), True).add(tube([(*pol(x, y, a, r*.9), z+4), (*pol(x, y, a, r*.9), z+4+r*1.5)], 1, 5), LAT) for a in np.linspace(0, TAU, 7)[:-1]]; lamp(x, y, z+40, '#ffb458', 26, 10); luz(x, y, 190, '255,190,110', .3); s and sol(x, y, s)
def soga(x, y, r=22, c='#d8c08a', z=5):   # cabo adujado
    [B(cloth(), True).add(tr(torus(r-k*4.6, 2.7, 34, 7), x+RNG.uniform(-.8, .8), y+RNG.uniform(-.8, .8), z+2.4+(k % 2)*1.6), jit(c, .06)) for k in range(int(r/4.8))]
def castillos():   # castillo de proa y toldilla, un palmo más altos, con balaustrada y escalones
    for y0, s, z in ((712, -1, 9), (2536, 1, 11)):
        reg = CUB.intersection(sbox(0, y0, 3200, 3200) if s > 0 else sbox(0, 0, 3200, y0)); tabla(reg.buffer(-3), z, ['#9a5f36', '#a86a3e', '#8c5430', '#b47446'], 20); slab(reg.difference(sbox(0, y0+16, 3200, 3200) if s > 0 else sbox(0, 0, 3200, y0-16)), 0, z+6.6, '#6a4022', wood(), 2); h = hw(y0)
        for q in (-1, 1):
            a, b = 178, h-104; cx = CX+q*(a+b)/2; B(wood()).add(tr(cbox(b-a, 13, 6, 2), cx, y0, z+24), '#7a4a28'); [B(wood(), True).add(tr(lathe([(4.6, 0), (3, 5), (5.6, 12), (3, 20), (4.4, 25)], 12), CX+q*u, y0, z+1), '#c08a50') for u in np.arange(a+8, b, 19)]; [(B(wood()).add(tr(cbox(18, 18, 34, 3), CX+q*u, y0, z), '#6a4022'), B(gold(), True).add(tr(ball(7, 14), CX+q*u, y0, z+38), LAT)) for u in (a, b)]; wall(cx-(b-a)/2-9, y0-7, b-a+18, 14); farol(CX+q*a, y0+s*2, z+38, 7)
        for k in range(3): B(wood()).add(tr(cbox(330, 15, 3+k*3, 1.4), CX, y0-s*(30-k*13), 4), ['#7a4e2c', '#8a5a34', '#9a683e'][k])
    # timón, bitácora y alfombra
    x, y, z = CX, 2700, 16; rug(rrect(x-150, y-86, x+150, y+110, 16), z, '#8a2430', '#e0b04a'); ge_ = wood(); B(ge_).add(tr(cbox(30, 26, 26, 4), x, y+26, z), '#6a4022'); R = 47; B(ge_, True).add(tr(torus(R*.72, 4.2, 40, 8), x, y, z+32), '#a8683a'); B(gold(), True).add(tr(torus(R*.72, 1.6, 40, 6), x, y, z+36.4), LAT)
    for k in range(8): a = k*TAU/8+.2; B(ge_, True).add(tube([(*pol(x, y, a, 7), z+33), (*pol(x, y, a, R*.8), z+33), (*pol(x, y, a, R), z+33)], 2.6, 8, 3.4), '#8a5430')
    B(gold(), True).add(tr(cyl(10, 9, 20, 2), x, y, z+30), LAT); sol(x, y+8, 44); B(ge_, True).add(tr(cyl(17, 28, 24, 2), x, y-74, z), '#6a4022'); B(gold(), True).add(tr(torus(14, 2.6, 28, 8), x, y-74, z+28), LAT); B(glow(1.6), True).add(tr(cyl(12.6, 1.4, 26, .3), x, y-74, z+27), '#dff0ff'); B(gloss()).add(tr(prism([(-2.6, 0), (0, -10), (2.6, 0), (0, 10)], 0, 1.4, .3), x, y-74, z+29, rot=.6), '#d8323a'); sol(x, y-74, 17)
    [soga(CX+q*210, 2650, 24, z=16) for q in (-1, 1)]; cofre(CX-190, 2790, .5, 16); cofre(CX+176, 2800, -.4, 16, False)
    # proa: cabrestante, campana y anclas
    x, y, z = CX, 520, 15; B(ge_, True).add(tr(cyl(56, 6, 44, 2), x, y, z), '#5a3820'); B(ge_, True).add(tr(lathe([(30, 0), (22, 10), (21, 26), (31, 36), (31, 42), (4, 44)], 32), x, y, z+5), '#8a5a34'); [B(ge_, True).add(tube([(*pol(x, y, a, 20), z+42), (*pol(x, y, a, 84), z+42)], 4.4, 10, 3.4), '#b07a48') for a in np.arange(6)*TAU/6+.3]; [B(metal(), True).add(tr(torus(25, 3, 30, 7), x, y, z+14+k*6), '#8a929c') for k in range(3)]; B(gold(), True).add(tr(ball(10, 18), x, y, z+46), LAT); sol(x, y, 58)
    [B(metal(), True).add(tr(torus(7, 2, 14, 6, 1.5), CX+s*(40+k*12), 470-k*14, z+3, rot=k % 2*1.57-.85*s), '#5f6772') for s in (-1, 1) for k in range(11)]
    for s in (-1, 1): soga(CX+s*170, 610, 26, z=15); ancla(CX+s*250, 470, s*.5)
    B(ge_).add(tr(cbox(52, 10, 34, 2), CX, 640, z), '#6a4022'); B(gold(), True).add(tr(lathe([(15, 0), (12, 6), (9, 16), (3, 20)], 24), CX, 640, z+26), '#f0c05a'); solcaja(CX, 640, 52, 12)
def ancla(x, y, a): grupo(lambda: (B(metal(), True).add(tube([(0, -52, 5), (0, 44, 5)], 5, 10), '#59616d'), B(metal(), True).add(tube([(math.cos(t)*42, 8+math.sin(t)*38, 5) for t in np.linspace(.12, math.pi-.12, 18)], 5, 10), '#59616d'), [B(metal()).add(tr(prism([(-9, 8), (9, 8), (0, -14)], 0, 7, 1.4), s*42, 14, 3, rot=s*.3), '#6d7683') for s in (-1, 1)], B(wood(), True).add(tube([(-28, -40, 7), (28, -40, 7)], 4.4, 9), '#7a4e2a'), B(metal(), True).add(tr(torus(9, 2.4, 22, 7), 0, -62, 5), '#59616d')), x, y, 15, a); sol(x, y, 30)
def cofre(x, y, a=0, z=6, lleno=True):   # cofre con herrajes; lleno, el oro rebosa por la cubierta
    def en():
        B(wood()).add(tr(cbox(74, 46, 26, 3), 0, 0), '#7a3f24'); [B(gold()).add(tr(cbox(6, 48, 27, 1), q, 0), LAT) for q in (-26, 0, 26)]
        if lleno:
            B(wood()).add(tr(cbox(74, 18, 34, 5), 0, -28), '#8a4a2c'); B(gold()).add(tr(cbox(66, 38, 2, .4), 0, 3, 25), '#c8922a')
            for _ in range(120): B(gold(), True).add(tr(cyl(4, 1.4, 12, .3), RNG.uniform(-31, 31), RNG.uniform(-15, 19), 27+RNG.uniform(0, 7), tilt=('X', RNG.uniform(-.5, .5))), pick(['#f6c944', '#ffd968', '#e8b030']))
            for _ in range(70): r = abs(RNG.gauss(0, 30)); q = RNG.uniform(.1, 3); B(gold(), True).add(tr(cyl(4, 1.4, 12, .3), math.cos(q)*(r+16), 24+math.sin(q)*r, .4+RNG.uniform(0, 1.4)), pick(['#f6c944', '#ffd968']))
            [B(gloss(), True).add(tr((ball(1, 6)[0]*np.array([4.4, 4.4, 4]), ball(1, 6)[1]), RNG.uniform(-30, 30), RNG.uniform(-12, 30), 33 if RNG.random() < .6 else 3), c) for c in ('#e0304a', '#3fc8e0', '#5ad07a', '#b070e8', '#e0304a', '#3fc8e0')]; B(gold(), True).add(tr(torus(9, 2, 22, 7), 18, 6, 37, tilt=('X', .5)), '#ffe08a')
        else: B(wood()).add(tr(cbox(74, 40, 12, 6), 0, 0, 25), '#8a4a2c'); [B(gold()).add(tr(cbox(6, 42, 13, 5), q, 0, 25), LAT) for q in (-26, 26)]; B(gold()).add(tr(cbox(12, 6, 14, 2), 0, 22, 16), '#f0c85a')
    grupo(en, x, y, z, a); solcaja(x, y, 74, 46, a)
def palos():   # tres palos con su collar, cabilleros y cabos
    for y, r in ((840, 26), (1920, 32), (2470, 24)):
        B(wood(), True).add(tr(lathe([(r+16, 0), (r+14, 8), (r+3, 14), (r, 30), (r-2, 60)], 36), CX, y, 4), '#7a4e2a'); [B(metal(), True).add(tr(torus(r+1.6, 2.2, 34, 6), CX, y, z), '#4a525e') for z in (26, 44)]; B(wood(), True).add(tr(cyl(r-3, 1.4, 34, .3), CX, y, 64), '#b88850'); [B(wood(), True).add(tr(torus(q, .8, 26, 5), CX, y, 65), '#8a5f36') for q in (6, 12, 18)]
        for s in (-1, 1): B(wood()).add(tr(cbox(8, 92, 22, 2), CX+s*(r+34), y, 4), '#6a4022'); [B(gold(), True).add(tr(cyl(2.2, 12, 8, .6), CX+s*(r+34), y-36+k*14.4, 24), LAT) for k in range(6)]; [B(cloth(), True).add(tr(torus(7, 2, 18, 6, 1.4), CX+s*(r+40), y-36+k*28.8, 14, tilt=('Y', 1.2)), '#dcc896') for k in range(3)]
        sol(CX, y, r+14); solcaja(CX-r-34, y, 10, 92); solcaja(CX+r+34, y, 10, 92); soga(CX+74+r, y+74, 24)
        for s in (-1, 1):   # obenques: cabos tensos con escala, pegados a la borda
            h = hw(y)-6
            for k in range(6): B(cloth(), True).add(tube([(CX+s*(h+10), y-60+k*24, 24), (CX+s*(h-54), y-30+k*12, 66)], 1.7, 6), '#c8b488')
            for q in (.2, .45, .7): B(cloth(), True).add(tube([(CX+s*(h+10-64*q), y-60+30*q, 25+42*q), (CX+s*(h+10-64*q), y+60-30*q, 25+42*q)], 1.2, 5), '#c8b488')
            for k in range(6): B(wood(), True).add(tr(ball(4, 10), CX+s*(h+9), y-60+k*24, 24), '#3a2416')
def canon(x, y, a):   # cañón en su cureña, mirando a +x
    def en():
        [B(wood()).add(tr(cbox(58, 9, 16, 2), -4, s*13, 5), '#7a3f24') for s in (-1, 1)]; B(wood()).add(tr(cbox(40, 26, 6, 1), -6, 0, 5), '#6a3820'); [B(wood(), True).add(tr(tr(cyl(8, 6, 18, 1), tilt=('X', 1.57)), u, s*21+3, 8), '#3a2416') for u in (-24, 14) for s in (-1, 1)]
        L = lathe([(1, 0), (6, 2), (5, 8), (12.6, 12), (13, 40), (10.6, 44), (9.4, 78), (11.6, 82), (11.6, 90), (6.6, 90), (6.2, 78)], 26); B(mat('hierro', .34, metal=.8, noise=.12, ao=.6), True).add(tr(tr(L, tilt=('Y', math.pi/2)), -42, 0, 25), '#3e4650'); [B(gold(), True).add(tr(tr(torus(q, 1.6, 26, 6), tilt=('Y', math.pi/2)), u, 0, 25), LAT) for u, q in ((-28, 13), (0, 12), (40, 11.4))]
        [B(cloth(), True).add(tube(cur([(-38, s*4, 22), (-20, s*30, 6), (22, s*34, 6)]), 2, 7), '#d8c08a') for s in (-1, 1)]
    grupo(en, x, y, 5, a); solcaja(x-math.cos(a)*4, y, 80, 42, a)
def balas(x, y): [B(mat('hierro', .34, metal=.8, noise=.12, ao=.6), True).add(tr(ball(7, 14), x+dx, y+dy, z), '#454d58') for dx, dy, z in [(-14, -8, 12), (0, -8, 12), (14, -8, 12), (-7, 4, 12), (7, 4, 12), (0, 16, 12), (-7, -4, 22), (7, -4, 22), (0, 8, 22), (0, 0, 32)]]; sol(x, y, 21)
def cubierta():
    for y in range(900, 2361, 210):
        for s in (-1, 1): h = hw(y)-46; canon(CX+s*h, y, 0 if s > 0 else math.pi); (y//210) % 2 == 0 and balas(CX+s*(h-8), y+72)
    for y, w, d in ((1390, 230, 170), (2215, 190, 130)):   # escotillas enrejadas: se ve la bodega encendida
        slab(sbox(CX-w/2-15, y-d/2-15, CX+w/2+15, y+d/2+15).difference(sbox(CX-w/2, y-d/2, CX+w/2, y+d/2)), 3, 10, '#6a4022', wood(), 2); B(glow(.9)).add(tr(cbox(w, d, 1, .1), CX, y, 4), '#c8742a'); [B(wood()).add(tr(cbox(24, 24, .8, .1), CX-w/2+20+k*31, y+RNG.uniform(-d/3, d/3), 5), pick(['#7a4a26', '#8a5a30', '#5a3418'])) for k in range(int(w/32))]
        [B(wood()).add(tr(cbox(5, d, 4, .8), x, y, 6), '#4a2f1a') for x in np.arange(CX-w/2+10, CX+w/2, 18)]; [B(wood()).add(tr(cbox(w, 5, 4, .8), CX, yy, 6.6), '#5a3a22') for yy in np.arange(y-d/2+10, y+d/2, 18)]; luz(CX, y, 210, '255,160,80', .16); lamp(CX, y, 26, '#ffa050', 10, 14)
    def bote():   # bote salvavidas con lona a medio quitar
        Q = Polygon([(math.cos(a)*108, math.sin(a)*40*(1-.16*math.cos(a)*(math.cos(a) > 0))) for a in np.linspace(0, TAU, 60)]); slab(Q, 4, 26, '#e8e0cc', wood(), 3); slab(Q.buffer(-6), 25, 26.6, '#6a4022', wood(), .3); slab(Q.difference(Q.buffer(-6)), 24, 31, '#c84a3a', wood(), 2); [B(wood()).add(tr(cbox(13, 66, 4, 1), u, 0, 27), '#b07a48') for u in (-50, -8, 34)]; [B(wood(), True).add(tube([(-70, s*13, 34), (64, s*18, 33)], 2.6, 8), '#d8b078') for s in (-1, 1)]; [B(wood()).add(tr(cbox(26, 10, 2, .6), 72, s*19, 32), '#d8b078') for s in (-1, 1)]; slab(Q.intersection(sbox(-120, -60, -58, 60)).buffer(3), 27, 33, '#c8b890', cloth(), 2)
    grupo(bote, 1262, 1390, 0, math.pi/2+.03); solcaja(1262, 1390, 78, 210)
    x, y = 1905, 1210   # gallinero
    B(wood()).add(tr(cbox(110, 70, 8, 2), x, y, 4), '#6a4022'); [B(cloth()).add(tr(cbox(100, 60, 1, .2), x, y, 12), '#d8b85a')]; [B(wood(), True).add(tube([(x-52+k*13, y-34, 12), (x-52+k*13, y-34, 42), (x-52+k*13, y+34, 42), (x-52+k*13, y+34, 12)], 1.8, 6), '#a8784a') for k in range(9)]
    for u, v, c in ((-28, -8, '#f4ecdc'), (6, 10, '#c86a34'), (32, -10, '#f4ecdc')): el(x+u, y+v, 20, 12, 8.4, 9, c, cloth()); el(x+u+11, y+v, 27, 5, 4.6, 5, c, cloth()); el(x+u+12, y+v, 32, 3.4, 1.2, 2, '#e0303a'); el(x+u+17, y+v, 27, 2.4, 1.2, 1.2, '#f0a030')
    solcaja(x, y, 110, 70)
    x, y = 1345, 1700   # mesa de cartas
    B(wood()).add(tr(cbox(128, 84, 7, 2), x, y, 26, rot=.12), '#7a4e2a'); [B(wood()).add(tr(cbox(9, 9, 24, 1), x+a, y+b, 4), '#5a3820') for a in (-52, 52) for b in (-32, 32)]; B(cloth()).add(tr(cbox(100, 62, 1.2, .3), x-2, y, 33, rot=.18), '#e8d4a0'); [B(cloth()).add(tr(prism(irreg(Point(a, b).buffer(r), -3, 4, r, 8, 3), 0, .8, .2), x, y, 34.2, rot=.18), '#a8b070') for a, b, r in ((-26, -8, 13), (16, 12, 9), (30, -16, 7))]; [B(gloss(), True).add(tr(cyl(1.6, .8, 8, .1), x-24+k*7, y+4+math.sin(k)*6, 34.6), '#c8303a') for k in range(8)]; [B(gloss()).add(tr(cbox(12, 2.6, 1, .2), x+36, y+16, 35, rot=q), '#c8303a') for q in (.8, -.8)]; B(gold(), True).add(tr(cyl(8, 3, 20, .8), x-44, y+24, 33), LAT); B(cloth(), True).add(tr(cyl(4, 12, 12, 1), x+50, y-24, 33), '#f4ead0'); B(glow(9), True).add(tr(ball(3, 8), x+50, y-24, 48), '#ffc060'); lamp(x+50, y-24, 66, '#ffb860', 9, 6); luz(x+40, y-20, 130, '255,200,120', .35); solcaja(x, y, 128, 84, .12)
    cofre(1862, 1690, .25); farol(1935, 1600, 6, 9, 11)
    x, y = 1330, 2110   # fogón con caldero
    B(stone()).add(tr(cbox(104, 84, 20, 4), x, y, 4), '#6a6a70'); [B(stone()).add(tr(cbox(24, 18, 7, 2), x-38+a*25, y-32+b*64, 23), pick(['#8a5a4a', '#7a4e40', '#9a6858'])) for a in range(4) for b in (0, 1)]; [B(glow(6), True).add(tr(ball(RNG.uniform(4, 8), 8), x+RNG.uniform(-32, 32), y+RNG.uniform(-18, 18), 24), pick(['#ff7a1a', '#ffb040', '#e84a10'])) for _ in range(22)]; B(mat('hierro', .34, metal=.8, noise=.12, ao=.6), True).add(tr(lathe([(18, 0), (32, 10), (34, 24), (30, 34), (33, 37), (29, 37), (26, 28)], 34), x, y, 26), '#2c323a'); B(gloss(), True).add(tr(cyl(27.4, 2, 34, .4), x, y, 53.2), '#c86a2a'); [el(x+RNG.uniform(-18, 18), y+RNG.uniform(-18, 18), 56, 4, 3, 2.4, c) for c in ('#f0a040', '#6ab04a', '#f4e4c0', '#d84a3a', '#f0a040', '#6ab04a')]; luz(x, y, 200, '255,150,60', .4); lamp(x, y+40, 40, '#ff8a3a', 14, 12); solcaja(x, y, 104, 84); DATA['humo'] = [[x, y]]
    x, y = 1862, 2110   # pescado del día en cajones con hielo
    for k, (u, v) in enumerate(((-36, -24), (36, -24), (-36, 32), (36, 32))):
        B(wood()).add(tr(cbox(64, 48, 20, 2), x+u, y+v, 4), '#a8784a'); B(mat('hielo', .12, noise=.02, coat=1, ao=.2)).add(tr(cbox(56, 40, 2, .4), x+u, y+v, 23), '#d8ecf6')
        if k == 3: el(x+u, y+v, 30, 14, 12, 10, '#e06a6a'); [B(gloss(), True).add(tube(cur([(x+u+math.cos(a)*9, y+v+math.sin(a)*8, 28), (x+u+math.cos(a+.3)*22, y+v+math.sin(a+.3)*16, 27), (x+u+math.cos(a+.8)*26, y+v+math.sin(a+.8)*20, 25)]), 3.4, 8, 1.2), '#d85a5a') for a in np.linspace(0, TAU, 9)[:-1]]
        else: [grupo(lambda: (el(0, 0, 4, 17, 5.4, 4, c), B(gloss()).add(prism([(-15, 0), (-25, -6), (-22, 0), (-25, 6)], 3, 5, .6), c), el(12, 2.4, 6.4, 1.4, 1.4, 1, '#14181c')), x+u+RNG.uniform(-3, 3), y+v-13+j*9, 25, RNG.uniform(-.2, .2)+math.pi*(j % 2)) for j, c in enumerate(RNG.sample(['#8aa4b8', '#f0906a', '#6a88a8', '#e0b04a', '#9ab8a8'], 4))]
    solcaja(x, y+4, 136, 104)
    for x, y in ((1335, 1130), (1850, 1010), (1290, 2330), (1905, 2330), (1480, 610), (1716, 2560+40), (1790, 1480)):   # barriles y cajas estibados
        q = 0 if y > 700 else 14; q = 16 if y > 2536 else q; barrel(x-20, y, 19, 40, 5+q); barrel(x+22, y+6, 19, 40, 5+q); sol(x-20, y, 20); sol(x+22, y+6, 20); (y not in (610, 2600)) and (crate(x+2, y+44, 38, RNG.uniform(-.3, .3), 5), sol(x+2, y+44, 24))
    for k in range(10):   # ropa tendida entre el trinquete y la borda
        x = 1690+k*27; c = [['#f4ecdc', '#c8323a'], ['#f4ecdc', '#2f5a9a'], ['#e8c050', '#e8c050']][k % 3]; [B(cloth()).add(tr(cbox(21, 5, 5, .6), x, 838+j*5, 58-j*4), c[j % 2]) for j in range(6)] if k % 4 != 3 else None
    B(cloth(), True).add(tube([(1630, 836, 62), (1800, 836, 58), (1965, 836, 60)], 1.4, 6), '#d8c8a0')
    for i in range(17): x, y = RNG.uniform(1080, 2120), RNG.uniform(780, 2500); r = irreg(Point(x, y).buffer(RNG.uniform(14, 40)), -7, 8, i, 13, 4).intersection(eli(-14)); slab(r, 5.4, 6.4, '#1c120a', glass('#1c120a', .03), .1)
    for i in range(9):   # estrellas de mar y algas que trajo la ola
        a = RNG.uniform(0, TAU); y = RNG.uniform(900, 2400); s = RNG.choice((-1, 1)); x = CX+s*(hw(y)-RNG.uniform(90, 170)); B(cloth()).add(tr(prism(star(0, 0, 15, 6, 5).buffer(1.6), 0, 4, 1.6), x, y, 6, rot=a), pick(['#f0803a', '#e85a6a', '#d8a050'])) if i % 2 else [B(leaf(), True).add(tube(cur([(x, y, 7), (x+RNG.uniform(-22, 22), y+RNG.uniform(-14, 14), 9), (x+RNG.uniform(-44, 44), y+RNG.uniform(-26, 26), 6.6)]), 2.4, 6, 1), '#2f6a4a') for _ in range(5)]
    for y in (1090, 1700, 2180):
        for s in (-1, 1): farol(CX+s*(hw(y)+20), y, 22, 8)
def taracea():   # rosa de los vientos embutida en la cubierta, trancanil oscuro siguiendo el casco, red puesta a secar y rayuela de tiza de la marinería
    seed(9107); X, Y = CX, 1683; T = lambda r, z, c, m=None, b=.4: slab(r, 3, z, c, m or wood(), b); aro = lambda a, b: Point(X, Y).buffer(b, 60).difference(Point(X, Y).buffer(a, 60))
    T(Point(X, Y).buffer(168, 60), 6.3, '#3a2214')
    for k in range(32):   # cenefa de dovelas alternas y marcas de rumbo
        q = Polygon([(X, Y), pol(X, Y, (k-.47)*TAU/32, 260), pol(X, Y, (k+.47)*TAU/32, 260)]); T(q.intersection(aro(146, 163)), 7, jit(['#b98a52', '#7c4e2a'][k % 2], .08))
        q = Polygon([(X, Y), pol(X, Y, (k-.485)*TAU/32, 260), pol(X, Y, (k+.485)*TAU/32, 260)]); T(q.intersection(aro(104, 142)), 6.9, jit('#c79c62', .07))
        d = 14 if k % 4 == 0 else 8; k % 8 and T(Polygon([pol(X, Y, k*TAU/32-.022*d/8, 141), pol(X, Y, k*TAU/32+.022*d/8, 141), pol(X, Y, k*TAU/32, 141-d)]), 7.5, '#3a2214', None, .1)
    T(aro(142.6, 145.4), 7.6, LAT, gold()); T(aro(101, 103.6), 7.6, LAT, gold()); T(Point(X, Y).buffer(101, 60), 6.8, '#8c3a26' if 0 else '#5f3d22')
    for q, (n, R, r, off, cc) in enumerate(((8, 88, 24, TAU/16, ('#a8713c', '#6d4424')), (4, 104, 26, TAU/8, ('#c9803e', '#8f4a26')), (4, 133, 30, 0, ('#f0d49a', '#a8452f')))):   # estrella de tres órdenes, cada punta mitad clara y mitad oscura
        for k in range(n):
            a = k*TAU/n+off
            for s in (0, 1): T(Polygon([(X, Y), pol(X, Y, a, R), pol(X, Y, a+(1 if s else -1)*TAU/n/2, r)]), 7.5+q*.5, jit(cc[s], .05), None, .25)
    B(gold(), True).add(tr(lathe([(17, 4), (17, 8.6), (13, 10.6), (7, 11.6), (.3, 12.2)], 40), X, Y), '#e8b84a'); [B(gold(), True).add(tr(ball(2, 10), *pol(X, Y, k*TAU/8, 13), 10.8), '#fff0b8') for k in range(8)]
    for k, l in enumerate('ESON'): a = k*TAU/4; x, y = pol(X, Y, a+.115 if 0 else a, 0); T(Point(*pol(X, Y, a, 154)).buffer(17), 8.6, '#3a2214'); T(Point(*pol(X, Y, a, 154)).buffer(17).difference(Point(*pol(X, Y, a, 154)).buffer(14.6)), 9, LAT, gold()); words(l, *pol(X, Y, a, 154), 21, 8.8, .5, '#f6e2b0', '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf')
    reg = lambda a, b: eli(a).difference(eli(b)).intersection(sbox(0, 742, 3200, 2508))   # trancanil: dos tablas oscuras que siguen la curva, con clavos de latón
    for k in range(150):
        a0, a1 = (k-.485)*TAU/150, (k+.485)*TAU/150; q = Polygon([(CX, CY), (CX+math.cos(a0)*3000, CY+math.sin(a0)*3000*BB/AA), (CX+math.cos(a1)*3000, CY+math.sin(a1)*3000*BB/AA)])
        for j, (u, v) in enumerate(((-2, -17), (-18, -33))): [T(p, 7.4-j*.5, jit(['#5f3c20', '#6e4726'][(k+j) % 2], .08)) for p in polys(q.intersection(reg(u, v)))]
        x, y = CX+math.cos(k*TAU/150)*(AA-25), CY+math.sin(k*TAU/150)*(BB-25); 760 < y < 2490 and B(gold(), True).add(tr(cyl(2, 1.4, 8, .4), x, y, 6.6), LAT)
    x, y = 1432, 2000   # red de pesca extendida, con corchos
    P = irreg(shapely.affinity.scale(Point(0, 0).buffer(76), .92, 1.12), -14, 12, 3, 26, 4); m = 13
    for i in range(-7, 8):
        for s in (-1, 1):
            L = LineString([(-120, i*m*1.42-120*s), (120, i*m*1.42+120*s)]).intersection(P)
            for l in ([L] if L.geom_type == 'LineString' else L.geoms): len(l.coords) > 1 and l.length > 6 and B(cloth(), True).add(tube([(x+a+2*math.sin(b*.09), y+b+2*math.sin(a*.08), 6.8+.8*math.sin(a*.2+b*.17)) for a, b in (l.interpolate(q, normalized=True).coords[0] for q in np.linspace(0, 1, 9))], .85, 5), '#d9cba0')
    R_ = P.exterior; n = 13; B(cloth(), True).add(tube([(x+a, y+b, 7.6) for a, b in (R_.interpolate(q, normalized=True).coords[0] for q in np.linspace(0, 1, 44))], 1.9, 6), '#b89a62')
    for k in range(n): a, b = R_.interpolate(k/n, normalized=True).coords[0]; B(cloth(), True).add(tr(lathe([(1, -7), (5.4, -5), (6.4, 0), (5.4, 5), (1, 7)], 14), x+a, y+b, 11, tilt=('X', math.pi/2), rot=k*TAU/n), ['#d8462e', '#f2e6c8'][k % 2])
    TZ = []; x, y, h = 1700, 1105, 38   # rayuela de tiza
    C = [(0, 0), (0, 1), (-.5, 2), (.5, 2), (0, 3), (-.5, 4), (.5, 4), (0, 5)]
    for k, (u, v) in enumerate(C): u, v = x+u*h, y+50-v*h; o = lambda: RNG.uniform(-1.6, 1.6); TZ.append([(u-h/2+o(), v-h/2+o()), (u+h/2+o(), v-h/2+o()), (u+h/2+o(), v+h/2+o()), (u-h/2+o(), v+h/2+o()), (u-h/2+o(), v-h/2+o())]); words(str(k+1), u, v, 17, 6.2, .7, '#ddd2bb', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', rot=RNG.uniform(-.12, .12))
    slab(unary_union([LineString(q).buffer(1.25, cap_style=1) for q in TZ]), 5, 6.9, '#ddd2bb', cloth(), .1); B(gold(), True).add(tr(cyl(6, 1.6, 20, .5), x+8, y+16, 6.8), '#ffd35a')
def faena():   # lo que deja la marinería a medias: partida de dados, hamaca, armero, fruta fresca, la bandera por coser y la fregona (último paso, con su propio azar)
    seed(9311); cl = cloth(); w = wood(); x, y = 2008, 1880   # partida de dados sobre un barril
    barrel(x, y, 34, 40, 5); B(w, True).add(tr(cyl(44, 5, 40, 1.4), x, y, 45), '#8a5a30'); [B(w).add(tr(cbox(1.4, 84-abs(q)*.7, .6, .1), x+q, y, 50), '#5a3820') for q in (-28, -14, 0, 14, 28)]; sol(x, y, 40)
    for k in range(3): a = .5+k*TAU/3; X, Y = pol(x, y, a, 78); barrel(X, Y, 18, 26, 5); B(cl, True).add(tr(lathe([(17, 0), (16, 5), (.3, 7)], 26), X, Y, 31), ['#b2402f', '#2f5a9a', '#c89a3a'][k]); sol(X, Y, 18)
    [B(gloss()).add(tr(cbox(6, 6, 6, 1.2), x+u, y+v, 50, rot=r), '#f6efe0') for u, v, r in ((-6, 4, .3), (6, -3, 1.1))]; [B(gloss(), True).add(tr(cyl(.9, .5, 8, .1), x+u, y+v, 56), '#c22a30') for u, v in ((-6, 4), (4.4, -4.4), (7.6, -1.6))]; [B(gold(), True).add(tr(cyl(3.6, 1.4, 14, .3), x+20+RNG.gauss(0, 6), y+14+RNG.gauss(0, 6), 50+k*.7), '#f2c23a') for k in range(11)]
    for j in range(5): B(cl).add(tr(cbox(9, 13, .6, .1), x-24+j*5.4, y-20-abs(j-2)*-1.5, 50+j*.3, rot=(j-2)*.2), '#fbf4e4'); B(cl).add(tr(prism([(0, -2.4), (1.8, 0), (0, 2.4), (-1.8, 0)], 0, .3, .05), x-24+j*5.4, y-20-abs(j-2)*-1.5, 50.7+j*.3, rot=(j-2)*.2), ['#c22a30', '#1c1c24'][j % 2])
    for u, v in ((-26, 20), (30, -12)): B(gold(), True).add(tr(lathe([(6, 0), (6.6, 10), (5.6, 10), (5, 3), (.3, 3)], 20), x+u, y+v, 50), '#b8bec8'); B(gloss(), True).add(tr(cyl(5, .6, 18, .1), x+u, y+v, 57), '#7a3a1a')
    x, y = 1208, 1990   # hamaca colgada entre dos postes, con su almohada y un libro
    for s in (-1, 1): B(w, True).add(tr(lathe([(8, 0), (8, 62), (10, 64), (10, 68), (.3, 69)], 16), x, y+s*112, 5), '#6a4022'); sol(x, y+s*112, 12); [B(cl, True).add(tube([(x, y+s*108, 58), (x+q*9, y+s*74, 44-abs(q)*-2)], 1, 6), '#d8c08a') for q in (-3, -1.5, 0, 1.5, 3)]
    n, m = 25, 13; V = [(x+(j/(m-1)-.5)*2*(28+6*math.cos((i/(n-1)-.5)*math.pi)), y-76+i*152/(n-1), 22+22*(abs(i/(n-1)-.5)*2)**2+16*(abs(j/(m-1)-.5)*2)**2) for i in range(n) for j in range(m)]; F = [[i*m+j, i*m+j+1, (i+1)*m+j+1, (i+1)*m+j] for i in range(n-1) for j in range(m-1)]; K = np.array([lin(['#e8dcc0', '#3f7a8a', '#e8dcc0', '#c8543a'][(j//2) % 4]) for i in range(n) for j in range(m)]); B(cl, True).add((np.array(V, float), F), K)
    el(x, y-50, 40, 19, 11, 7, '#f6efe0', cl); B(cl).add(tr(cbox(15, 20, 4, .8), x+4, y+16, 29, rot=.4), '#7a2f24'); B(cl).add(tr(cbox(13, 17, 1, .2), x+4, y+16, 33, rot=.4), '#f3e8d0'); B(gloss(), True).add(tr(lathe([(7, 0), (7, 14), (3, 20), (3, 28), (.3, 28)], 18), x-34, y+66, 5), '#3f7a4a')
    x, y = 1996, 1392   # armero: chafarotes y picas
    def arm():
        B(w).add(tr(cbox(150, 12, 8, 2), 0, 0, 34), '#6a4022'); [B(w).add(tr(cbox(10, 34, 40, 2), s*70, 0, 0), '#5a3820') for s in (-1, 1)]; B(w).add(tr(cbox(144, 10, 6, 1.4), 0, 10, 8), '#7a4e2a')
        for k in range(6): q = -52+k*21; B(metal(), True).add(tube(cur([(q, 4, 40), (q+3, -18, 45), (q+11, -38, 42)]), 3, 8, .7), '#dfe5ee'); B(gold(), True).add(tr(torus(5.4, 1.5, 18, 6), q, 8, 40, tilt=('X', 1.2)), '#d9a441'); B(w, True).add(tube([(q, 6, 40), (q, 18, 36)], 2.4, 8), '#3a2214')
    grupo(arm, x, y, 5, -math.pi/2+.06); solcaja(x, y, 40, 154, .06)
    for k, (u, v, r, c, c2) in enumerate(((-40, 0, .06, '#f2d23a', '#e0b820'), (26, -8, -.1, '#f08a2a', '#d86a18'), (-6, 56, .2, '#7a4a2a', '#5a3218'))):   # limones, naranjas y cocos: contra el escorbuto
        def caj():
            [B(w).add(tr(cbox(58, 5, 22, 1), 0, s*22, 0), '#a8784a') for s in (-1, 1)]; [B(w).add(tr(cbox(5, 48, 22, 1), s*27, 0, 0), '#b98a52') for s in (-1, 1)]; B(w).add(tr(cbox(54, 44, 3, .5), 0, 0, 6), '#5a3820'); g = 6.4 if k < 2 else 10
            for i in range(-2, 3):
                for j in range(-1, 2): (k < 2 or i in (-1, 0, 1) and j != 1) and el(i*(10 if k < 2 else 17), j*13+(6 if k == 2 else 0)*(1 if j else 1), 19+RNG.uniform(-2, 3), g*(1.16 if k == 0 else 1), g, g, pick([c, c2]), cl if k == 2 else None, RNG.uniform(0, 3))
        grupo(caj, 1284+u, 962+v, 5, r); solcaja(1284+u, 962+v, 58, 48, r)
    [el(1284+a, 962+b, 11, 7, 6, 6, '#f2d23a') for a, b in ((-84, 34), (-62, 52))]; el(1346, 1010, 11, 6.2, 6.2, 6.2, '#f08a2a')
    # la bandera negra tendida en cubierta, a medio coser, con su costurero
    def ban():
        n, m = 34, 22; V = [((i/(n-1)-.5)*168, (j/(m-1)-.5)*106+math.sin(i*.5)*1.6, 1.6+1.5*math.sin(i*.55+j*.3)*math.sin(j*.5+.6)+(9*max(0, (i/(n-1)-.86)/.14)*math.sin(j*.9)**2)) for i in range(n) for j in range(m)]; B(cl, True).add((np.array(V, float), [[i*m+j, i*m+j+1, (i+1)*m+j+1, (i+1)*m+j] for i in range(n-1) for j in range(m-1)]), '#20222c'); P = lambda q, z=4.4, c='#efe8d6': slab(q, z-1.4, z, c, cl, .3)
        for s in (-1, 1): L = shapely.affinity.rotate(Polygon([(-52, -3), (30, -3.4), (48, 3), (30, 2.6), (-52, 3)]), s*28, origin=(0, 0)); P(shapely.affinity.translate(L if s > 0 else shapely.affinity.scale(L, 1, 1), 0, 8), 4.2, '#c8ccd6'); P(shapely.affinity.translate(shapely.affinity.rotate(rrect(-40, -9, -35, 9, 2), s*28, origin=(0, 0)), 0, 8), 5, '#d9a441')
        cr = circle(0, -8, 23, 40).union(rrect(-13, 4, 13, 24, 5)); cr = cr.difference(circle(-9, -6, 6.4, 20)).difference(circle(9, -6, 6.4, 20)).difference(Polygon([(0, 2), (-4, 10), (4, 10)])).difference(unary_union([sbox(q-.9, 15, q+.9, 25) for q in (-7, 0, 7)])); P(cr, 6.4); P(rrect(-24, -24, 24, -17, 3), 7.4, '#b2402f'); [P(circle(q, -20.5, 2.2, 10), 8, '#efe8d6') for q in (-14, 0, 14)]; P(Polygon([(23, -22), (40, -30), (36, -21), (42, -14)]), 7, '#b2402f')
        [B(cl, True).add(tube([(-80+k*9, 49, 4), (-76+k*9, 49, 4.6)], .8, 5), '#efe8d6') for k in range(13)]; B(cl, True).add(tube(cur([(38, 49, 4), (62, 62, 3), (84, 54, 3), (100, 66, 8)]), .7, 6), '#efe8d6')
        B(cl, True).add(tr(lathe([(17, 0), (20, 10), (19, 13), (16, 11), (.3, 4)], 26), 112, 66), '#b98a52'); [B(cl, True).add(tr(tr(cyl(4.6, 10, 14, .8), tilt=('X', 1.57)), 112+a, 66+b, 12), c) for a, b, c in ((-7, 3, '#c22a30'), (4, -1, '#efe8d6'), (2, 10, '#2f5a9a'))]
    grupo(ban, 1822, 1940, 5.4, -.14); sol(1822+118, 1940+48, 18)
    x, y = 1228, 1800   # cubo, fregona y el brillo de lo recién fregado
    B(w, True).add(tr(lathe([(17, 0), (21, 28), (18.6, 28), (16, 6), (.3, 6)], 26), x, y, 5), '#8a5a30'); [B(metal(), True).add(tr(torus(r, 1.4, 28, 6), x, y, z), '#6c7380') for r, z in ((18.6, 13), (20.4, 25))]; B(gloss(), True).add(tr(cyl(17.6, .8, 26, .1), x, y, 27), '#8fc4d4'); [B(gloss(), True).add(tr(ball(r, 12), x+a, y+b, 27), '#f4fbff') for a, b, r in ((-6, 4, 4), (0, 7, 3), (5, 2, 4.4), (-1, -4, 3.4))]; sol(x, y, 21)
    B(w, True).add(tube([(x+30, y+56, 12), (x+118, y+20, 9)], 2.6, 9), '#b98a52'); [B(cl, True).add(tube(cur([(x+30, y+56, 12), (x+30+math.cos(a)*14, y+56+math.sin(a)*14, 10), (x+30+math.cos(a+.3)*27, y+56+math.sin(a+.3)*27, 6.4)]), 2.6, 7, 1.4), pick(['#e8e0cc', '#d2c8b0'])) for a in np.linspace(0, TAU, 17)[:-1]]
    slab(irreg(shapely.affinity.rotate(shapely.affinity.scale(circle(x+72, y+62, 46, 40), 1.6, .5), -14), -7, 7, 55, 26, 4), 5.4, 6.3, '#2a1a10', glass('#2a1a10', .02), .1)
    x, y = 1306, 2694   # catalejo de latón en su trípode, en la toldilla
    [B(w, True).add(tube([(x, y, 66), (*pol(x, y, q*TAU/3+.4, 28), 17)], 2.8, 8), '#7a4e2a') for q in range(3)]; dx, dy = math.cos(2.7), math.sin(2.7); [B(gold() if i % 2 else cl, True).add(tube([(x+dx*a, y+dy*a, 68+a*.08), (x+dx*b, y+dy*b, 68+b*.08)], r, 20, r), ['#7a2f24', '#e0ae4a'][i % 2]) for i, (a, b, r) in enumerate(((-26, 4, 6), (2, 8, 7.6), (8, 34, 7.4), (32, 38, 9), (38, 62, 8.8), (60, 66, 10.6)))]; sol(x, y, 22)
def faro():   # islote del faro con la casita del farero
    x, y = FARO; M.hf_ = None; RF = []
    for _ in range(70): a, d = RNG.uniform(0, TAU), 190*RNG.random()**.45; r = RNG.uniform(30, 70)*(1.25-d/260); rock(r, .95, .3); pick(['#4a545e', '#5a656f', '#3e4852', '#68737c']); RF.append((x+math.cos(a)*d, y+math.sin(a)*d*.9, r*1.12, 18-d*.12+r*.95))
    roquedo(RF, 340, tapa=(x-6, y+10, 112, -14))
    hf = M.hf; M.hf = lambda X, Y: np.full_like(np.asarray(X, float), 6.); q = irreg(Point(x-6, y+10).buffer(122), -14, 12, 3, 26, 8); slab(q, MAR, 1, '#5b4a34', soil(), 4); L = q.exterior   # tierra parda con la hierba comida por el viento y la orilla de piedra
    cam = unary_union([LineString(suave(LineString([(x+126, y+66), (x+70, y+62), (x+20, y+50), (x-22, y+74)])).coords).buffer(11), LineString([(x+34, y+50), (x+32, y+20)]).buffer(11), circle(x+30, y-26, 66, 40)]).intersection(q.buffer(-4)); hu = shapely.affinity.rotate(sbox(x-96, y-62, x-34, y-18), -14); casa_ = shapely.affinity.rotate(sbox(x-114, y+18, x-26, y+86), -17)
    pr = unary_union([irreg(Point(x+a, y+b).buffer(r_), -9, 10, 40+i, 18, 5) for i, (a, b, r_) in enumerate([(-50, -12, 78), (-14, 92, 46), (62, 78, 34), (76, -78, 34), (-96, 60, 36)])]).intersection(q.buffer(-9)); lawn(pr.difference(unary_union([cam.buffer(3), hu.buffer(3)])), 2.2, .12, ('#7f9650', '#9cab62', '#657d44', '#b5b572'), (4, 8), 2.4, 0, '#66743f'); cobbles(cam, 19, 0, 5, ['#a8a49a', '#98948a', '#b8b4a8', '#c2beb2'], gap=2.4)
    for d in np.arange(0, L.length, 13): p = L.interpolate(d+RNG.uniform(-4, 4)); r_ = RNG.uniform(6, 15); B(stone(), True).add(tr(rock(r_, .8, .25), p.x+RNG.uniform(-5, 5), p.y+RNG.uniform(-5, 5), -2, rot=RNG.uniform(0, 6)), pick(['#5a656f', '#68737c', '#7a848c', '#4a545e']))
    for _ in range(26): p = Point(x-6+RNG.uniform(-116, 116), y+10+RNG.uniform(-116, 116)); q.buffer(-8).contains(p) and cam.distance(p) > 5 and hu.distance(p) > 6 and casa_.distance(p) > 8 and B(stone(), True).add(tr(rock(RNG.uniform(2.5, 7), .7), p.x, p.y, 1), pick(['#7a848c', '#949c9f', '#68737c']))
    slab(hu, 0, 4, '#4a3420', soil(), 1.4); co = lambda u, v: shapely.affinity.rotate(Point(x-96+62*u, y-62+44*v), -14, origin=hu.centroid)   # huerto con coles, tomates y su valla
    for i in range(3):
        for k in range(5): p = co(.12+.19*k, .2+.3*i); bush(p.x, p.y, 4.6 if i != 1 else 5.6, 4, [('#2f6b2a', '#4f9a3c', '#7cc054', '#a8dc78'), ('#5f8f6a', '#86b58a', '#b4d8ac', '#d8eecb'), ('#2f6b2a', '#4f9a3c', '#7cc054', '#a8dc78')][i], 3.4, .16); i == 0 and [B(gloss(), True).add(tr(ball(1.5, 8), p.x+RNG.uniform(-4, 4), p.y+RNG.uniform(-4, 4), 11), '#e8432f') for _ in range(3)]
    H_ = [co(u, v) for u, v in ((-.08, -.12), (.5, -.12), (1.08, -.12), (1.08, .5), (1.08, 1.12), (.62, 1.12), (.3, 1.12), (-.08, 1.12), (-.08, .5))]; [B(wood()).add(tr(cyl(2.2, 15, 8, .8), p.x, p.y, 1), '#c9b48c') for p in H_]; [B(wood(), True).add(tube([(p.x, p.y, 12), (n.x, n.y, 12)], 1.3, 6), '#b39c72') for i, (p, n) in enumerate(zip(H_, H_[1:]+H_[:1])) if i != 5]
    flores(x+62, y+80, 26, 26, ['#ffffff', '#ffd24a', '#f58ab4'], (3, 4.6), unary_union([cam.buffer(5), casa_])); flores(x-96, y-2, 14, 16, ['#ffffff', '#ffd24a'], (3, 4.4), unary_union([cam.buffer(5), hu.buffer(9), casa_])); [bush(x+a, y+b, r_, 2, ('#3c5a34', '#5b7d46', '#83a35c', '#b0c480'), 4.4, .1) for a, b, r_ in ((92, 34, 11), (-8, 118, 10), (86, -92, 12), (-110, 6, 10), (16, 108, 7))]
    barrel(x+14, y+94, 9, 20, 2); crate(x+38, y+92, 17, .3, 2); B(cloth(), True).add(tr(torus(9, 2.6, 26, 8), x+66, y+44, 4), '#cdb98a')   # tonel, cajón y cabo enrollado
    def barca(): p = [(-34, 0), (-24, -13), (6, -15), (30, -8), (40, 0), (30, 8), (6, 15), (-24, 13)]; P_ = Polygon(cur(p+[p[0]], 2)[:-1]).buffer(0); slab(P_, 0, 12, '#c8402f', wood(), 3); slab(P_.buffer(-3), 10, 12.6, '#f0e6d0', wood(), .5); slab(P_.buffer(-5.4), 11.8, 13, '#6d4726', wood(), .3); [B(wood()).add(tr(cbox(6, 25-abs(q)*.3, 2, .6), q, 0, 13), '#a9753f') for q in (-16, 8)]; [B(wood(), True).add(tube([(-24, s*3, 16), (22, s*7, 16)], 1.3, 6), '#d8b98a') for s in (-1, 1)]
    grupo(barca, x+214, y+118, MAR+34, -.35); B(cloth(), True).add(tube([(x+240, y+80, 4), (x+242, y+96, -14), (x+238, y+108, MAR+48)], 1.2, 6), '#d8cbb0'); [B(wood()).add(tr(cyl(4.4, 30, 10, 1.2), x+a, y+b, -18), '#6b4526') for a, b in ((124, 40), (124, 92), (242, 42), (242, 92))]
    fx, fy = x+30, y-26; z = 8
    for k in range(6): r0, r1 = 52-k*4, 48-k*4; B(stone(), True).add(tr(lathe([(r0, 0), (r1, 40)], 48, False), fx, fy, z+k*40), ['#f4f0e8', '#d0382f'][k % 2])
    B(metal(), True).add(tr(cyl(44, 6, 48, 2), fx, fy, z+240), '#2f3742'); [B(metal(), True).add(tr(torus(42, 1.4, 48, 6), fx, fy, z+q), '#5a6572') for q in (252, 262)]; B(glow(9), True).add(tr(cyl(19, 26, 28, 3), fx, fy, z+246), '#ffe6a0'); [B(metal(), True).add(tube([(*pol(fx, fy, a, 23), z+246), (*pol(fx, fy, a, 23), z+274)], 1.6, 6), '#2f3742') for a in np.linspace(0, TAU, 9)[:-1]]; B(metal(), True).add(tr(lathe([(30, 0), (22, 10), (9, 20), (2, 28)], 32), fx, fy, z+274), '#c8322c'); lamp(fx, fy+60, 200, '#ffe0a0', 60, 20); luz(fx, fy, 300, '255,230,160', .1)
    casa(x-70, y+52, 74, 56, -.3, ('#4a5a6a', '#56687a', '#3e4c5a', '#64788a'), '#e8e0d0', 30, 22, 7, 10, '#38444f', True); M.hf = hf; [B(glow(4)).add(tr(cbox(10, 5, 1.6, .4), *rot2(x-70, y+52, -.3, q, 40), 8), '#ffc870') for q in (-14, 14)]; luz(x-60, y+94, 100, '255,200,120', .2)
    for k in range(9): B(wood()).add(tr(cbox(12, 46, 5, 1), x+128+k*13, y+66, -6, rot=.05), pick(MAD))
    DATA['faro'] = [[fx, fy]]
def tesoro():   # islote del tesoro: arena con palmeras, cofre a medio desenterrar, balsa varada, hoguera apagada y un mensaje en una botella
    x, y = TES; ns = len(DATA['sol']); Q = irreg(Point(x, y).buffer(128), -20, 14, 6, 40, 14); Q2 = Q.buffer(-24); shapely.prepare(Q); BO = Q.boundary; shapely.prepare(BO)
    def h_(X, Y): d = shapely.distance(BO, shapely.points(X, Y)); d = np.where(shapely.contains_xy(Q, X, Y), d, -d); return MAR-26+60*sm((d+34)/86)-80*(1-sm((d+66)/36))+gnoise(X, Y, .02, 66, 2)*4*sm(d/30)+.8*np.sin(d*.42+gnoise(X, Y, .015, 67, 2)*4)*sm(d/20)
    def c_(X, Y, Z): d = shapely.distance(BO, shapely.points(X, Y)); d = np.where(shapely.contains_xy(Q, X, Y), d, -d); n = gnoise(X, Y, .03, 68, 3); c = ramp(np.clip((d+26+n*8)/90, 0, 1), [(0, '#2a6470'), (.2, '#6f9a90'), (.32, '#a58f68'), (.45, '#d2b27a'), (.7, '#e8cf96'), (1, '#efdcae')]); q = np.clip(1-np.abs(d-2+n*9)/4.5, 0, 1)[..., None]; return c*(1-.85*q)+lin('#f4fbfb')*.85*q
    h0 = M.hf; terrain(x-190, y-190, x+190, y+190, 3.4, h_, c_, mat('arenaT', .9, noise=.12, nscale=16, bump=.3, bscale=70), True, lambda X, Y: np.hypot(X-x, Y-y) < 178); M.hf = h_; gz_ = lambda a, b: float(h_(np.array([a]), np.array([b]))[0])
    roquedo([(x-108, y-54, 40, 52), (x-128, y-18, 30, 34), (x-84, y-92, 30, 40), (x+104, y+74, 34, 44), (x+76, y+104, 24, 30), (x+128, y+40, 22, 26)], 342, 9)
    briznas(irreg(Point(x-20, y-26).buffer(52), -14, 10, 9, 18, 6), .16, ('#7f9a3f', '#b4c763', '#5f8238'), (7, 15), 2.2); matas(x-20+NR.normal(0, 34, 16), y-26+NR.normal(0, 28, 16), 13, ['#3f7a3a', '#6aa850', '#9acb68'], None, 9)
    for px, py, L, a, R_, sd in ((x-44, y-44, 74, .7, 62, 1), (x-6, y-62, 62, -.9, 54, 2), (x-62, y+6, 52, 2.4, 46, 3)):   # palmeras inclinadas: tronco anillado y palmas con sus foliolos
        G = random.Random(sd); z = gz_(px, py); T_ = [(px+math.cos(a)*L*.62*t**1.7, py+math.sin(a)*L*.62*t**1.7, z+L*1.25*t) for t in np.linspace(0, 1, 15)]; B(wood(), True).add(tube(T_, 6, 10, 3.6), '#8a6a45'); [B(wood(), True).add(tr(torus(5.7-2.2*i/14, 1, 14, 6), *T_[i]), '#6d4f31') for i in range(1, 14)]; tx, ty, tz = T_[-1]
        for k in range(11):
            b = k*TAU/11+G.uniform(-.2, .2); Lk = R_*G.uniform(.85, 1.1); E_ = [(tx+math.cos(b+.16*t)*Lk*t, ty+math.sin(b+.16*t)*Lk*t, tz+9*math.sin(t*2.2)-25*t*t) for t in np.linspace(0, 1, 13)]; B(leaf(), True).add(tube(E_, 1.3, 6, .5), '#7d9a4a'); c = pick(['#3f8a3c', '#5aa648', '#2f7440', '#76b850'], .05)
            for i in range(1, 13):
                q0, q1 = np.array(E_[i-1]), np.array(E_[i]); D_ = (q1-q0)/np.linalg.norm(q1-q0); w = Lk*.3*math.sin(math.pi*min(1, .14+i/13*.92))**.7
                for s_ in (-1, 1): N_ = np.array([-D_[1], D_[0], 0])*s_; e = q0+N_*w+D_*w*.75+np.array([0, 0, -w*.35]); B(leaf()).add((np.array([q0, q0+D_*3.4+N_*.6, e+D_*1, e]), [[0, 1, 2, 3] if s_ < 0 else [3, 2, 1, 0]]), jit(c, .07))
        [B(gloss(), True).add(tr(ball(4.6, 12), tx+math.cos(q)*6, ty+math.sin(q)*6, tz-2), '#7a5230') for q in (.4, 2.5, 4.4)]
    cx, cy = x+42, y+6; hoyo_ = irreg(Point(cx, cy).buffer(31), -5, 4, 4, 14, 5); slab(hoyo_, gz_(cx, cy)-2, gz_(cx, cy)+1, '#9a7a4c', soil(), .4); [B(soil(), True).add(tr(rock(G.uniform(6, 13), .55, .3), cx+math.cos(a)*36, cy+math.sin(a)*33, gz_(cx+math.cos(a)*36, cy+math.sin(a)*33)-1), pick(['#d6b67e', '#c8a66c', '#e2c68e'], .03)) for a in np.arange(17)*TAU/17+.2 if abs(math.sin(a/2-.4)) > .25]; grupo(lambda: cofre(0, 0, .35, 0), cx, cy, gz_(cx, cy)-7, 0, .82)
    grupo(lambda: (B(wood(), True).add(tube([(-34, 0, 3), (22, 0, 3)], 2.3, 9), '#a9753f'), B(metal()).add(prism([(22, -8), (34, -8), (44, 0), (34, 8), (22, 8)], 1, 4, .8), '#8d98a6'), B(wood(), True).add(tube([(-36, -6, 3), (-36, 6, 3)], 2, 8), '#6b4526')), x+88, y-10, gz_(x+88, y-10)+1, 2.2)
    grupo(lambda: ([B(wood(), True).add(tube([(-46, -22+k*9, 6), (46+(k % 2)*7, -22+k*9, 6)], 4.4, 10), pick(['#8a6238', '#9c7244', '#7a5430'])) for k in range(6)], [B(wood(), True).add(tube([(q, -27, 11), (q, 28, 11)], 2.8, 8), '#6b4526') for q in (-28, 28)], [B(cloth(), True).add(tr(torus(5.2, 1.2, 14, 6), q, -22+k*9, 8, tilt=('X', math.pi/2)), '#d8c08a') for q in (-28, 28) for k in range(6)], B(wood(), True).add(tube([(0, 0, 8), (10, 2, 60)], 2.6, 8), '#8a6238')), x+6, y+112, gz_(x+6, y+112)+5, .22)
    fx, fy = x+4, y+56; z = gz_(fx, fy); [B(stone()).add(tr(rock(5.4, .7), fx+math.cos(a)*17, fy+math.sin(a)*17, z+1), pick(['#8a8f94', '#6d747b', '#a3a6a5'])) for a in np.arange(9)*TAU/9]; B(soil(), True).add(tr(cyl(13, 1.6, 20, .8), fx, fy, z-.4), '#2a2420'); [B(wood(), True).add(tube([(fx+math.cos(a)*12, fy+math.sin(a)*12, z+3), (fx-math.cos(a)*9, fy-math.sin(a)*9, z+6)], 2.2, 7), '#3a2a20') for a in (.3, 1.4, 2.5)]
    grupo(lambda: (B(glass('#7fd0b0', .05), True).add(tr(tr(lathe([(0, 0), (6, .6), (6.4, 3), (6.4, 15), (4, 20), (2.4, 23), (2.4, 29), (0, 29)], 22), tilt=('Y', math.pi/2)), -14, 0, 5), '#7fd0b0'), B(cloth(), True).add(tube([(-9, 0, 5), (3, 1, 5)], 2.8, 10), '#f6e8c4'), B(cloth(), True).add(tube([(14, 0, 5), (19, 0, 5)], 2.3, 9), '#b07a44')), x-26, y+82, gz_(x-26, y+82)+1, -.5)
    [B(gloss()).add(tr(prism(star(0, 0, 8, 3.4, 5), 0, 3, 1.2), x+a, y+b, gz_(x+a, y+b)+.5, rot=a), c) for a, b, c in ((-30, 102, '#f0803a'), (66, 64, '#e85a6a'))]; [B(stone(), True).add(tr(ball(2.6, 10), x+a, y+b, gz_(x+a, y+b)+1), '#f6ead8') for a, b in ((-88, 40), (-76, 58), (30, 60), (44, 78), (100, 20))]; M.hf = h0; seed(5); del DATA['sol'][ns:]   # está en alta mar: no choca con nada
def rot2(x, y, a, u, v): return x+math.cos(a)*u-math.sin(a)*v, y+math.sin(a)*u+math.cos(a)*v
def naufragio():   # costillas de un barco partido entre las rocas
    x, y = NAU; RF = []
    for _ in range(40): a, d = RNG.uniform(0, TAU), RNG.uniform(60, 230); r = RNG.uniform(20, 56); rock(r, .8, .3); pick(['#3e4852', '#4a545e', '#5a656f']); RF.append((x+math.cos(a)*d*1.1, y+math.sin(a)*d*.8, r*1.1, r*.85+4))
    RF = [(a, b, c, min(d, 34)) if abs((a-x)*math.sin(.5)+(b-y)*math.cos(.5)) < 100 else (a, b, c, d) for a, b, c, d in RF]; roquedo(RF, 341)
    def en():
        B(wood(), True).add(tube([(-250, 0, 0), (0, 6, -6), (230, -8, 6)], 13, 12, 9), '#5a3f2a')
        for k in range(15):
            u = -220+k*31; w = 96*math.sqrt(max(0.05, 1-(u/265)**2))
            for s in (-1, 1): q = RNG.uniform(.55, 1.05); B(wood(), True).add(tube(cur([(u, 0, 0), (u+RNG.uniform(-3, 3), s*w*.7, 10), (u+RNG.uniform(-6, 6), s*w*q, 46*q)]), 6.4, 9, 4), pick(['#6a4a30', '#5a3f2a', '#7a5a3c']))
        for k in range(26): u, s = RNG.uniform(-220, 60), RNG.choice((-1, 1)); w = 96*math.sqrt(max(.05, 1-(u/265)**2)); B(wood()).add(tr(cbox(RNG.uniform(60, 130), 15, 5, 1), u, s*w*RNG.uniform(.35, .98), RNG.uniform(8, 30), rot=RNG.uniform(-.08, .08), tilt=('X', s*.5)), pick(['#6a4e34', '#7a5c40', '#58402a']))
        B(wood(), True).add(tube([(40, -10, 12), (150, 96, 26), (270, 190, 6)], 11, 12, 6), '#6a4a30'); B(cloth()).add(tr(prism(irreg(Polygon([(130, 40), (250, 60), (260, 150), (180, 170)]), -10, 8, 5, 18, 4), 0, 3, 1), 0, 0, 8), '#a8a89a')
    grupo(en, x, y, MAR+26, -.5); [bush(x+a, y+b, 20, MAR+30, cols=('#1f4a3a', '#2f6a50', '#4a8a68', '#7ab890'), leafs=5) for a, b in ((-190, 60), (110, -110), (170, 120))]
def piel_k(): return mat('kraken', .42, noise=.1, nscale=7, coat=.45, bump=.55, bscale=26, ao=.75)
def tono_k(X, Y, vi=0.):   # piel moteada: vino, con sombras casi negras y vetas rosadas; vi (0-1) la aclara hacia el vientre
    o, c0, c1, c2 = (lin(q) for q in ('#4a1636', '#8f2f5c', '#c2577c', '#f0b0b8')); X, Y = np.asarray(X, float), np.asarray(Y, float); vi = np.asarray(vi, float)[..., None]
    a = np.clip((fnoise(X, Y, .022, 31, 4)-.02)*2.4, 0, 1)[..., None]*.6; b = np.clip((fnoise(X, Y, .05, 7, 4)-.12)*2.6, 0, 1)[..., None]*.24; c = c0*(1-vi)+c1*vi; c = c*(1-a)+o*a; return c*(1-b)+c2*b
def brazo(P, r0, sg, sd, r1=1.4, ini=.06, k0=26):   # brazo de carne con dos hileras de ventosas por el lado sg; P: recorrido
    m = piel_k(); P = np.array(P, float); K = len(P)-1; T = np.gradient(P, axis=0); T /= np.linalg.norm(T, axis=1, keepdims=True); U = np.stack([-T[:, 1], T[:, 0], 0*T[:, 0]], 1); U /= np.linalg.norm(U, axis=1, keepdims=True); W_ = np.cross(T, U); t = np.arange(K+1)/K; R_ = (r0-r1)*(1-t)**.85*(1+.03*np.sin(np.arange(K+1)*1.3))+r1
    b = np.arange(k0)*TAU/k0; V = P[:, None]+(U[:, None]*np.cos(b)[None, :, None]*sg+W_[:, None]*np.sin(b)[None, :, None])*R_[:, None, None]; vi = np.broadcast_to(np.clip((np.cos(b)-.25)/.6, 0, 1), V.shape[:2]); C = tono_k(V[..., 0]+sd*90, V[..., 1]+b*14, vi)
    F = [[i*k0+k, (i+1)*k0+k, (i+1)*k0+(k+1) % k0, i*k0+(k+1) % k0] for i in range(K) for k in range(k0)]; F = F if sg > 0 else [q[::-1] for q in F]; B(m, True).add((V.reshape(-1, 3), F), C.reshape(-1, 3)); el(*P[-1], r1*1.1, r1*1.1, r1*1.1, '#8f2f5c', m)
    vt = mat('ventosa', .4, noise=.06, coat=.4, ao=.7); L = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; d = L[-1]*ini
    while d < L[-1]*.95:
        k = int(np.searchsorted(L, d)); s_ = R_[k]*.21; u = U[k]*sg; an = math.atan2(u[1], u[0])
        for co, si, e in ((.88, .5, .8), (.6, .82, .35)): c = P[k]+u*R_[k]*co+np.array([0, 0, R_[k]*si])+T[k]*(e > .5)*s_*1.3; s_ > .5 and (B(vt, True).add(tr(torus(s_, s_*.46, 14, 7), *c, rot=an, tilt=('Y', e)), '#f2c4bc'), B(vt, True).add(tr((ball(1, 8)[0]*np.array([s_*.8, s_*.8, s_*.3]), ball(1, 8)[1]), *c, rot=an, tilt=('Y', e)), '#8a4a56'))
        d += max(3., s_*2.7)
def hervor_(pts, sd, k=1):   # burbujas de todos los tamaños donde el agua toca la piel: pts son [x, y, nx, ny] del contorno
    q = random.Random(sd); es = mat('espuma', .55, noise=.05, trans=0, ao=.5)
    for i, (x, y, nx, ny) in enumerate(pts):
        for _ in range(6): d = abs(q.gauss(0, 1)); s_ = max(.7, q.uniform(1.4, 4.8)*(1-.3*d))*k; e = -3+d*6*k; tx = q.gauss(0, 4); el(x+nx*e-ny*tx, y+ny*e+nx*tx, MAR+8+q.uniform(1, 4), s_, s_, s_*.7, '#f4fbfd' if i % 3 else '#cfe6ee', es)
def kraken():   # la bestia asoma a babor: manto moteado con aletas que ondulan, ojos encendidos entre párpados y brazos que se hunden; los tentáculos que se mueven los pone el juego
    x, y = KRA; m = piel_k(); XS = np.array([-292, -286, -268, -225, -140, -45, 25, 62, 100, 140, 168, 178, 181]); WS = np.array([2, 20, 46, 88, 124, 118, 92, 82, 93, 86, 54, 22, 2]); from scipy.interpolate import PchipInterpolator as PI
    an = PI(XS, WS); X = np.concatenate([np.linspace(-292, -262, 40, endpoint=False), np.linspace(-262, 160, 380, endpoint=False), np.linspace(160, 181, 34)]); W_ = an(X)*(1+.012*np.sin(X*.13)); n = 190; b = np.linspace(-.25, math.pi+.25, n); XX, BB_ = np.meshgrid(X, b, indexing='ij'); YY = np.cos(BB_)*W_[:, None]; H_ = np.sin(BB_)*W_[:, None]*(.80-.12*np.clip((XX+20)/80, 0, 1))
    H_ = H_+6*np.exp(-(YY/9)**2)*np.clip(W_[:, None]/90, 0, 1)*np.clip((40-XX)/70, 0, 1)+2.4*fnoise(XX, YY, .05, 3, 3); V = np.stack([x+XX, y+YY, MAR+14+H_], -1); R_ = random.Random(3); C = tono_k(XX, YY, np.clip(1.15-np.sin(BB_)*2.2, 0, .8))
    for k in range(34):   # ocelos: centro claro con su cerco oscuro, en dos franjas a los lados del lomo
        u = -250+k*7.6; v = (1 if k % 2 else -1)*float(an(u))*R_.uniform(.22, .74); r = R_.uniform(5, 12)*(1-.3*(u > 0)); d = np.hypot(XX-u, (YY-v)/.86)/r; q = np.clip(1.5-d, 0, 1)[..., None]*.8; C = C*(1-q)+lin('#3a0f2a')*q; q = np.clip((.85-d)*5, 0, 1)[..., None]*.9; C = C*(1-q)+lin('#f0a0b4')*q
    I = np.arange(len(X)*n).reshape(len(X), n); F = np.stack([I[:-1, :-1], I[1:, :-1], I[1:, 1:], I[:-1, 1:]], -1).reshape(-1, 4); B(m, True).add((V.reshape(-1, 3), F), C.reshape(-1, 3))
    for s in (-1, 1):   # aletas: velos carnosos que ondulan, más oscuros en la base y con el borde pálido
        a, h = 150, 46; G = []; CC = []
        for i in range(a+1):
            t = i/a; u = -282+t*230; la = 108*math.sin(math.pi*t**.9)**1.25*(1+.06*math.sin(t*31)); w0 = float(an(u))*.86
            for k in range(h+1): q = k/h; G.append((x+u-26*q*q*min(1, la/50), y+s*(w0+la*q), MAR+30+(12*math.sin(t*15+1)+5*math.sin(t*33))*q+16*(1-q)-10*q*q)); CC.append((u, w0+la*q, .1+.75*max(0, q-.62)/.38+.12*math.sin(q*40+t*3)*(1-q)))
        CC = np.array(CC); F = [[i*(h+1)+k, (i+1)*(h+1)+k, (i+1)*(h+1)+k+1, i*(h+1)+k+1] for i in range(a) for k in range(h)]; B(m, True).add((np.array(G), F if s > 0 else [q[::-1] for q in F]), tono_k(CC[:, 0]*1.6, CC[:, 1]*s, np.clip(CC[:, 2], 0, 1))*(.72+.28*np.clip(CC[:, 2:3]*2, 0, 1)))
    for s in (-1, 1):   # ojo de ámbar con el iris estriado, la pupila rasgada y su párpado arrugado
        ex, ey = x+116, y+s*62; z = MAR+66; B(m, True).add(tr(lathe(cur([(36, -26), (34, -6), (29, 6), (22, 11), (19.4, 7)], 5), 40), ex, ey, z), '#7a284e'); [B(m, True).add(tr(torus(r, 1.5, 40, 7), ex, ey, z+h), '#5a1a3a') for r, h in ((33.4, -2), (29, 6.4))]
        B(glow(2.6), True).add(tr((ball(1, 34)[0]*np.array([21, 21, 15]), ball(1, 34)[1]), ex, ey, z+4), '#ffb21f'); [B(glow(3.4), True).add(tr(tube([(math.cos(a)*7, math.sin(a)*7, 18.3), (math.cos(a)*15, math.sin(a)*15, 14.6)], .8, 5, .4), ex, ey, z), '#ffe27a') for a in np.arange(26)*TAU/26]; el(ex+1, ey, z+18, 13, 4.2, 2.6, '#120810', gloss()); el(ex-6, ey-7, z+18.4, 2.6, 2.2, 1, '#ffffff', glow(1.5)); luz(ex, ey, 120, '255,210,70', .1)
    for i, (a, L, gi) in enumerate(((.5, 330, .55), (-.45, 310, -.6), (1.15, 290, -.7), (-1.2, 290, .65), (1.8, 240, .8), (-1.85, 250, -.8))):   # brazos que salen de la cabeza, se enroscan y se hunden
        t = np.linspace(0, 1, 80); q = a+gi*(1.9*t**1.6-.5*t); X_ = x+112+np.cumsum(np.cos(q))*L/80; Y_ = y+math.copysign(38, a)*min(1, abs(a))+np.cumsum(np.sin(q))*L/80; Z_ = MAR+14+15*np.sin(t*7.5+i)*(1-t)-30*np.clip((t-.86)/.14, 0, 1)**1.4; brazo(np.stack([X_, Y_, Z_], 1), 31, 1 if gi > 0 else -1, i, ini=.2)
        T_ = np.arctan2(np.gradient(Y_), np.gradient(X_)); r = 31*(1-t)**.85; ii = range(20, 77, 2); hervor_([(X_[k]-math.sin(T_[k])*r[k]*s, Y_[k]+math.cos(T_[k])*r[k]*s, -math.sin(T_[k])*s, math.cos(T_[k])*s) for k in ii for s in (-1, 1)], 60+i, .62)
    hervor_([(x+u, y+s*float(an(u)), 0, s) for s in (-1, 1) for u in np.arange(-40, 100, 5)]+[(x-290, y+v, -1, 0) for v in np.arange(-26, 27, 5)], 51, .9)
    # ("ojos": donde el juego dibuja el parpadeo)
    DATA['ojos'] = [[x+116, y-62], [x+116, y+62]]
# ---------------------------------------------------------------- piezas
def tentaculo(f, L=210):   # tentáculo que asoma del agua y se enrosca, con la misma piel que la bestia
    sg = 1 if f > 0 else -1; K = 96; P_ = [(-104, 0, -30)]; a = -.1*f
    for i in range(K): t = i/K; a += f*(.004+.074*t*t+.14*max(0, t-.72)**1.4); P_.append((P_[-1][0]+math.cos(a)*L*1.72/K*(1-.42*t), P_[-1][1]+math.sin(a)*L*1.72/K*(1-.42*t), -30+50*min(1, t*6)+42*math.sin(t*2.3)))
    brazo(P_, 29, sg, f, 1.1, .16, 40)
    es = mat('espuma', .55, noise=.05, trans=0, ao=.5)   # hervor de espuma donde rompe el agua: burbujas de todos los tamaños, más prietas junto a la piel, y un reguero hacia fuera
    for k in range(620):
        a = RNG.uniform(0, TAU); d = abs(RNG.gauss(0, 1)); rr = 30+d*8+5*math.sin(a*3+f)+4*math.sin(a*7+1); z = RNG.uniform(1, 4); s_ = max(.7, RNG.uniform(1.4, 5.2)*(1-.27*d)); x, y = -92+math.cos(a)*rr*1.12, math.sin(a)*rr
        if x > -78 and abs(y) < 27: continue
        el(x, y, z, s_, s_, s_*.7, '#f4fbfd' if k % 3 else '#cfe6ee', es)
def vela(W, pr, emb=False):   # verga con la vela hinchada hacia proa (arriba): paños que se abomban entre cabos, frunces que nacen de las anillas, costuras, remiendos cosidos y el emblema pintado en la lona
    n, m, K = 780, 120, 5; V, F, C = [], [], []; cre, cre2, roj, cos_, par = lin('#f6e8c8'), lin('#ead8b2'), lin('#b23a34'), lin('#a8875a'), lin('#c89a5a'); ey = -pr*.6
    for j in range(m+1):
        for i in range(n+1):
            u, v = i/n*2-1, j/m; q = (u+1)/2*K; p = q-math.floor(q); lob = math.sin(math.pi*min(1, max(0, p)))**.75; k = min(K-1, int(q))
            x = u*W*(1-.07*v**1.5); y = -pr*math.sin(v*2.2)*(1-.42*u*u)*(.84+.2*lob)-5
            z = 128+34*lob*math.sin(math.pi*min(1, v*1.12))**.8-74*v*v+5*math.sin(q*TAU*4+math.sin(k*3)*2)*math.exp(-v*5.5)+2.6*math.sin(u*17+v*8+k)*v+1.6*math.sin(u*41-v*6); V.append((x, y, z))
            c = cre if k % 2 == 0 else cre2; c = c*(.93+.07*math.sin(u*9+v*5))
            if .13 < v < .2 or .84 < v < .9: c = roj*(.95+.1*math.sin(u*30))   # dos franjas teñidas
            if min(p, 1-p) < .018 or v < .025 or v > .975: c = cos_   # costuras y vaina del cabo
            for px, pv, pw, ph, col in ((-.52, .5, .036, .13, lin('#d2a060')), (.7, .42, .03, .12, lin('#8f4a3c')), (.3, .66, .024, .1, lin('#c7b083'))):
                du, dv = abs(u-px)/pw, abs(v-pv)/ph
                if du < 1 and dv < 1: c = lin('#5a4028') if max(du, dv) > .86 and int((u*W+y)*.22) % 2 else col
            if emb:
                r = math.hypot(x, (y-ey)*1.05)*1.2
                sua = lambda d: min(1, max(0, d/1.6+.5))
                if r < 47 and v < .86: lun = sua(33-r)*sua(math.hypot(x-13, y-ey+5)*1.2-27); c = c+(roj-c)*sua(45-r); c = c+(lin('#fbf0d4')-c)*max(lun, sua(41-r)*sua(r-37.5))
            C.append(c)
    F = [[j*(n+1)+i, j*(n+1)+i+1, (j+1)*(n+1)+i+1, (j+1)*(n+1)+i] for j in range(m) for i in range(n)]
    lona = mat('lona', .85, noise=.05, nscale=60, bump=.08, bscale=90, ao=.55); B(lona, True).add((np.array(V), F), np.array(C))
    for k in range(1, K): i = k*n//K; B(cloth(), True).add(tube([(V[j*(n+1)+i][0], V[j*(n+1)+i][1], V[j*(n+1)+i][2]+2) for j in range(0, m+1, 6)], 1.9, 6), '#b8935a')   # cabos entre paños
    for rv in (.4,):   # rizos: cabitos que cuelgan
        for k in range(K*3): i, j = int((k+.5)*n/(K*3)), int(rv*m); a_ = V[j*(n+1)+i]; (emb and abs(a_[0]) < 60) or B(cloth(), True).add(tube([(a_[0], a_[1], a_[2]+2), (a_[0]+2, a_[1]+7, a_[2]+2.4), (a_[0]+RNG.uniform(-3, 4), a_[1]+14, a_[2]+1.6)], 1.1, 5), '#8a6a3c')
    B(wood(), True).add(tube([(-W-22, 0, 158), (0, 0, 162), (W+22, 0, 158)], 9, 14, 6), '#8a5a30'); [B(metal(), True).add(tr(cyl(8.4, 5, 16, 1), s*(W+20), 0, 154), '#c9a24a') for s in (-1, 1)]
    for k in range(int(W/16)): u = -W+16+k*32; u < W and B(cloth(), True).add(tr(torus(10.6, 1.9, 16, 6), u, 0, 160, tilt=('Y', math.pi/2)), '#e0c48a')
def pirata(c1, c2, piel, pelo, cab, extra=None): ge.cuerpo(c1, c2, 1, False); ge.cabeza(piel, pelo, 1); [ge.brazo(s, [(8, s*13, 18), (16, s*9, 19)], c1, piel) for s in (-1, 1)]; cab(); extra and extra()
def panuelo(c): B(cloth(), True).add(tr(lathe([(8.8, 0), (8.6, 4), (5.4, 8.6), (.4, 9.6)], 26), 0, 0, 32), c); [B(cloth()).add(tr(prism([(0, 0), (-12, -5+q*5), (-10, 1+q*5)], 0, 2, .4), -7, 0, 34), c) for q in (0, 1)]; [el(math.cos(a)*5, math.sin(a)*5, 40, 1.3, 1.3, .8, '#fff4e0', cloth()) for a in np.linspace(0, TAU, 7)[:-1]]
def tricornio(): B(cloth()).add(tr(prism(Polygon([pol(0, 0, a, 21 if k % 2 == 0 else 13) for k, a in enumerate(np.linspace(0, TAU, 7)[:-1])]).buffer(3), 0, 5, 1.6), 0, 0, 35), '#2a2036'); B(gold()).add(tr(prism(Polygon([pol(0, 0, a, 21 if k % 2 == 0 else 13) for k, a in enumerate(np.linspace(0, TAU, 7)[:-1])]).buffer(3).difference(Polygon([pol(0, 0, a, 21 if k % 2 == 0 else 13) for k, a in enumerate(np.linspace(0, TAU, 7)[:-1])]).buffer(1)), 0, 1, .2), 0, 0, 40), LAT); B(cloth(), True).add(tr(lathe([(9, 0), (8, 8), (.4, 10)], 24), 0, 0, 38), '#3a2c4a'); B(cloth(), True).add(tube(cur([(-6, 6, 44), (-16, 12, 48), (-27, 9, 46)]), 4, 8, 1.4), '#e0404a')
def piezas(out):
    fre = lambda: (B(wood(), True).add(tube([(14, -8, 22), (30, 10, 4)], 1.6, 7), '#c89a60'), [B(cloth(), True).add(tube([(30, 10, 5), (38+RNG.uniform(-6, 6), 16+RNG.uniform(-8, 8), 1)], 1.8, 6), '#e8ecf0') for _ in range(9)])
    ca = lambda: (B(metal(), True).add(tube([(16, 7, 19), (40, 5, 23)], 3.6, 12, 4.6), '#d8a83a'), B(gloss(), True).add(tr(tr(cyl(4.4, 1, 14, .2), tilt=('Y', 1.57)), 40, 5, 23), '#bfe8ff'))
    gorro = lambda: B(cloth(), True).add(tr(lathe([(8.6, 0), (9.6, 7), (10.4, 11), (7, 14), (.4, 15)], 24), 0, 0, 33), '#ffffff'); cuch = lambda: B(metal(), True).add(tube([(16, 9, 20), (30, 6, 20)], 1.4, 6), '#c8ced6')
    for i, f in enumerate([lambda: pirata('#8a2436', '#f0c860', '#e6b48c', '#7a2f1c', tricornio), lambda: pirata('#f4ecdc', '#3a5a9a', '#c98d63', '#2b1c18', lambda: panuelo('#c8323a'), fre), lambda: pirata('#e8e4dc', '#c8323a', '#e6b48c', '#4a2f1c', gorro, cuch), lambda: pirata('#3a6a5a', '#e8c050', '#8a5a3c', '#1c1410', lambda: panuelo('#3a78c8'), ca), lambda: pirata('#c88a3a', '#4a2f1c', '#f0c8a4', '#d8a050', lambda: panuelo('#5aa04a'))]): seed(850+i); grupo(f, 65+i*130, 70, 0, 0, 1.6)
    def loro(): c = cloth(); el(0, 0, 10, 12, 7, 7, '#e0302e', c); el(12, 0, 14, 6, 5.6, 6, '#e0302e', c); el(18, 0, 13, 3.4, 2, 2.4, '#f4e0a0'); [el(14, s*4.6, 17, 1.4, 1.4, 1, '#14181c') for s in (-1, 1)]; [B(c).add(tr(prism([(6, s*4), (-4, s*28), (-12, s*30), (-14, s*20), (-9, s*5)], 0, 2, .5), 0, 0, 12), k) for s in (-1, 1) for k in ('#2f7ad8',)]; [B(c).add(tr(prism([(6, s*5), (0, s*18), (-7, s*17), (-6, s*5)], 0, 2.4, .5), 0, 0, 13), '#ffd23f') for s in (-1, 1)]; B(c).add(tr(prism([(-10, -3), (-34, -5), (-36, 0), (-34, 5), (-10, 3)], 0, 2, .4), 0, 0, 9), '#2fae5a')
    grupo(loro, 715, 70, 0, 0, 1.5); grupo(ge.gato, 845, 70, 0, 0, 1.6)
    def cofa(): B(wood(), True).add(tr(cyl(42, 7, 44, 2), 0, 0, 0), '#8a5a34'); [B(wood(), True).add(tr(torus(40, 2.6, 44, 7), 0, 0, z), '#6a4022') for z in (12, 24)]; [B(wood(), True).add(tube([(*pol(0, 0, a, 40), 4), (*pol(0, 0, a, 40), 25)], 2, 6), '#a8703e') for a in np.linspace(0, TAU, 17)[:-1]]; B(wood(), True).add(tr(cyl(11, 60, 22, 2), 0, 0, 0), '#7a4e2a')
    grupo(cofa, 975, 65)
    for i, f in enumerate((1, -1, .62)): seed(870+i); grupo(lambda: tentaculo(f, (210, 210, 192)[i]), 140+i*280, 290, 0, 0, .98)
    def tibu(): B(gloss()).add(tr(prism([(-16, -2.6), (10, -1), (16, 0), (10, 1), (-16, 2.6)], 0, 24, 5), 0, 0, 0), '#5a6a78'); el(-4, 0, 0, 40, 15, 5, '#3a4a58'); B(gloss()).add(tr(prism([(-38, 0), (-60, -13), (-52, 0), (-60, 13)], 0, 5, 1), 0, 0, 0), '#4a5a68')
    grupo(tibu, 920, 200); barrel(910, 300, 20, 26, 0); crate(985, 300, 38, .3, 0)
    grupo(lambda: vela(470, 94, True), 520, 590); grupo(lambda: vela(380, 79), 420, 790); shoot(out, 0, 0, 1040, 830, 1.4, 40, alpha=True)
if __name__ == '__main__': correr('barco', [mar_, casco, castillos, palos, cubierta, faro, naufragio, kraken, taracea, faena, tesoro], {'piezas': piezas})
