"""Supermercado (3200×3200, interior): ocho pasillos dobles con miles de productos, plaza de fruta, horno, carnicería, pescadería, quesos y helados al fondo, neveras a la izquierda,
cafetería, floristería y juguetería a la derecha, cajas con cinta y entrada con puertas de cristal. Marcas inventadas.
python super.py salida.png [escala] [muestras] [caja] · … piezas"""
from mapa import *
import gente as ge
mundo(3200, lambda X, Y: np.zeros(np.shape(X))); M.sol = dict(sun=1.75, elev=54, az=-126, warm=(1, .9, .74), sky=(.78, .84, 1), skyk=.62, soft=8)
PAS_ = [360+i*330 for i in range(8)]; TR = [(420, 1380), (1820, 2780)]; NEG = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def pol(x, y, a, r): return x+math.cos(a)*r, y+math.sin(a)*r
def bal(): return mat('baldosa', .16, noise=.05, nscale=2, coat=.7, ao=.35)
def lac(): return mat('laca', .3, noise=.03, coat=.5, ao=.5)
def plas(): return mat('plastico', .36, noise=.04, coat=.35, ao=.5)
TEMAS = [('CEREALES', ['#f0a83a', '#e2553a', '#3f8fd8', '#f6dc6a', '#8a5ac8'], 'caja'), ('CONSERVAS', ['#c93a32', '#e8c23a', '#4f9a4a', '#d8d4cc', '#c9742e'], 'lata'), ('APERITIVOS', ['#f2c230', '#d8432f', '#3fa0a8', '#7a4ab0', '#f08a2a'], 'bolsa'), ('LIMPIEZA', ['#3fa8e0', '#58c878', '#f088b8', '#f4f4f4', '#f2d23a'], 'bote'), ('BEBIDAS', ['#c8322c', '#3a8a48', '#e89a2a', '#4a6ad0', '#8a3a2a'], 'bote'), ('DESAYUNO', ['#7a4a2a', '#e8c890', '#d85a4a', '#f4ead0', '#5aa0c8'], 'caja'), ('MASCOTAS', ['#e8743a', '#5ab0a0', '#f0d060', '#a86a3a', '#6a7ad0'], 'bolsa'), ('DULCES', ['#ff7ab0', '#8ad8f0', '#ffd84a', '#b888f0', '#ff9a5a'], 'caja')]
def prod(k, x, y, z, c, s=1, rot=0):   # un producto cualquiera, con su etiqueta
    w = RNG.uniform(.92, 1.08)*s
    if k == 'caja': h = RNG.uniform(15, 22)*w; B(lac()).add(tr(cbox(9*w, 12*w, h, .8), x, y, z, rot=rot), c); B(lac()).add(tr(cbox(4.6*w, 7*w, .5, .1), x, y, z+h-.1, rot=rot), '#fff8ea')
    elif k == 'lata': h = 12*w; B(metal(), True).add(tr(cyl(5*w, h, 14, .8), x, y, z), c); B(metal(), True).add(tr(cyl(4*w, .8, 14, .3), x, y, z+h), '#d8dce2')
    elif k == 'bolsa': q = ball(1, 10); B(plas(), True).add(tr((q[0]*np.array([5.6*w, 7.2*w, 8*w]), q[1]), x, y, z+7, rot=rot), c); B(plas()).add(tr(cbox(3, 13*w, 2, .6), x, y, z+13*w, rot=rot), mix(c, '#ffffff', .4))
    else: h = 17*w; B(plas(), True).add(tr(lathe([(4.6*w, 0), (4.9*w, h*.6), (3.6*w, h*.78), (1.9*w, h*.86), (1.9*w, h)], 14), x, y, z), c); B(plas(), True).add(tr(cyl(2.4*w, 2.6, 10, .5), x, y, z+h), '#ffffff')
def estanteria():
    for i, x in enumerate(PAS_):
        for j, (y0, y1) in enumerate(TR):
            tm = TEMAS[(i*2+j*3+i//4) % 8]; L = y1-y0; cx = x+35; base = ['#e8ecf0', '#d8dee4'][j]
            B(lac()).add(tr(cbox(74, L, 10, 2), cx, (y0+y1)/2), '#3a4450'); B(lac()).add(tr(cbox(12, L-6, 84, 2), cx, (y0+y1)/2), base)
            for s in (-1, 1):
                for k, (d, z) in enumerate([(27, 12), (17, 40), (9.5, 66)]):   # baldas escalonadas: se ven los tres frentes desde arriba
                    B(lac()).add(tr(cbox([18, 12, 8][k], L-6, 3, .8), cx+s*d, (y0+y1)/2, z-3), base); B(lac()).add(tr(cbox(1.8, L-6, 5, .5), cx+s*(d+[9.4, 6.6, 4.6][k]), (y0+y1)/2, z-4), ['#e2453a', '#2f9a5a', '#f0a82a', '#3f7fd0'][(i+j) % 4]); y = y0+9
                    while y < y1-10:
                        c = RNG.choice(tm[1]); n = RNG.randint(3, 7)
                        for _ in range(n):
                            if y > y1-10: break
                            if RNG.random() < .05: y += 13; continue
                            prod(tm[2], cx+s*(d+RNG.uniform(-.8, .8)), y, z, jit(c, .05), [1.05, .92, .8][k], RNG.uniform(-.06, .06)); y += 13.4
                        y += 2
            y = y0+30
            while y < y1-30: w = RNG.uniform(26, 44); RNG.random() < .4 and B(cloth()).add(tr(cbox(15, w, RNG.uniform(9, 16), 1), cx, y+w/2, 84, rot=RNG.uniform(-.05, .05)), pick(['#c99a62', '#b8864e', '#d8ae78'])); y += w+RNG.uniform(6, 40)
            for q in (y0, y1):   # cabecera con oferta apilada y número de pasillo
                s = -1 if q == y0 else 1; B(lac(), True).add(tr(cbox(74, 14, 92, 5), cx, q+s*2), ['#e2453a', '#2f9a5a', '#f0a82a', '#3f7fd0'][(i+j) % 4]); words(str(i+1), cx, q+s*2, 21, 92, 2, '#ffffff', NEG)
                if q in (y1, y0): B(wood()).add(tr(cbox(62, 34, 9, 2), cx, q+s*30), '#a9753f'); c = RNG.choice(tm[1]); [prod(tm[2], cx-22+a*11, q+s*(20+b*11), 9+z*13, jit(c, .06), 1) for z in range(3) for a in range(z//2, 5-z//2) for b in range(2)]; solcaja(cx, q+s*28, 62, 34)
            wall(x, y0-6, 70, L+12); xx = x+200; yy = (y0+y1)/2
def suelo_():   # baldosas grandes pulidas con franja de color por zonas, sendero principal y flechas pintadas
    Z = sbox(-20, -20, 3220, 3220); BUL = sbox(-20, 1400, 3220, 1800); CAF = rrect(2790, 420, 3230, 1380, 30); FLO = rrect(2790, 1820, 3230, 2780, 30); HOR = sbox(-20, 250, 830, 400); CAJ = sbox(-20, 2860, 3220, 3220)
    slab(Z, -10, -2, '#8a8f94', stone())
    def losas(reg, t, cols, m=None, rot=False, z=0):
        shapely.prepare(reg); x0, y0, x1, y1 = reg.bounds
        for a in np.arange(math.floor(x0/t)*t, x1, t):
            for b in np.arange(math.floor(y0/t)*t, y1, t):
                q = sbox(a+.7, b+.7, a+t-.7, b+t-.7); q = q if reg.contains(q) else q.intersection(reg)
                for p in polys(q): p.area > 30 and B(m or bal()).add(prism(p, -6, z, .6), jit(cols[int(round(a/t)+round(b/t)) % len(cols)], .035))
    PAS = [sbox(x+122, a+6, x+278, b-46 if b < 1500 else b-6) if b < 1500 else sbox(x+122, a+46, x+278, b-6) for x in PAS_[:7] for a, b in TR]
    losas(Z.difference(unary_union([BUL, CAF, FLO, CAJ, HOR]+PAS)), 60, ['#d8ccb6', '#cdbfa6'])
    TI = [['#d9a08c', '#e3b39f'], ['#9dbd9c', '#aecbab'], ['#dcbb7c', '#e6c98f'], ['#93b0c9', '#a6c0d5']]
    for k, g in enumerate(PAS): c = TI[(k//2+k % 2) % 4]; losas(g.buffer(-8), 39, c); slab(g.difference(g.buffer(-8)), -6, .6, mix(c[0], '#3a2c24', .35), bal(), .4)   # alfombra de baldosa de color en cada pasillo; losas(BUL, 50, ['#c9ae82', '#b99b6c']); losas(HOR, 30, ['#e8dcc6', '#b8452f']); losas(CAJ, 60, ['#aebac4', '#a0adb8']); losas(FLO, 50, ['#a9c39c', '#9ab68c'])
    for k in range(46): B(wood()).add(tr(cbox(432, 20, 5, .8), 3010, 431+k*21, -5), pick(['#b9804a', '#a87240', '#c98f58', '#9c683a'], .06))
    V = lambda r, c, z=1: slab(r, -1, z, c, lac(), .3)
    for y in (1412, 1788): V(sbox(-20, y-5, 3220, y+5), '#2f9a5a'); V(sbox(-20, y-11+(22 if y < 1500 else -4), 3220, y-7+(22 if y < 1500 else -4)), '#f0a82a')
    V(sbox(1545, 1800, 1555, 2850).union(sbox(1645, 1800, 1655, 2850)).intersection(sbox(0, 0, 1, 1)), '#fff') if False else None
    for i in range(7):   # flecha y nombre de pasillo pintados en el suelo
        x = PAS_[i]+200
        for y, s, j in ((1352, -1, 0), (1850, 1, 1)): c = ['#e2453a', '#2f9a5a', '#f0a82a', '#3f7fd0'][(i+j) % 4]; V(Point(x, y).buffer(36), c); V(Polygon([(x-15, y+s*-2), (x, y+s*18), (x+15, y+s*-2), (x+5, y+s*-2), (x+5, y-s*16), (x-5, y-s*16), (x-5, y+s*-2)]), '#ffffff', 2)
    for x, y in ((1600, 1600),): [V(Point(x, y).buffer(r).difference(Point(x, y).buffer(r-9)), c) for r, c in ((150, '#2f9a5a'), (132, '#f0a82a'))]; [V(Polygon([pol(x, y, a-.2, 118), pol(x, y, a, 126), pol(x, y, a+.2, 118), pol(x, y, a, 40)]), c, 1.4) for a, c in zip(np.linspace(0, TAU, 13)[:-1], ['#2f9a5a', '#f0a82a', '#e2453a']*4)]; V(Point(x, y).buffer(38), '#2f9a5a', 2); words('AHORRA', x, y, 15, 2, 1, '#ffffff', NEG)
    for i, x in enumerate(PAS_[:7]):   # luces de techo reflejadas en el pulido
        for y in (560, 760, 960, 1160, 1980, 2180, 2380, 2600): B(mat('brillo', .3, noise=0, ao=0, emit=.12)).add(tr(cbox(16, 92, .4, .1), x+200, y, .1), '#fffdf4')
def cartel(txt, x, y, w, c, z=108, s=30): B(lac()).add(tr(cbox(w, 34, 10, 4), x, y, z), c); B(gold()).add(tr(cbox(w-10, 26, 1, .3), x, y, z+9.6), mix(c, '#ffffff', .12)); words(txt, x, y+1, s, z+10.4, 3, '#fffdf4', NEG); [B(metal(), True).add(tr(cyl(1.6, z, 8, .2), x+q*(w/2-14), y), '#8a9098') for q in (-1, 1)]
def fondo():   # el frente fresco: obradores detrás y mostradores con cristal delante
    B(lac()).add(tr(cbox(3240, 26, 120, 3), 1600, 6), '#c8ccd0'); slab(sbox(0, 18, 3200, 190), 0, 1.4, '#d8d4ca', bal()); wall(0, 0, 3200, 246)
    def mostrador(x0, x1, c, y=214): B(lac()).add(tr(cbox(x1-x0-6, 66, 40, 4), (x0+x1)/2, y), c); B(lac()).add(tr(cbox(x1-x0-16, 48, 2, .5), (x0+x1)/2, y-4, 39), '#f4f6f8'); B(glass('#dff4ff')).add(tr(cbox(x1-x0-12, 4, 26, 1), (x0+x1)/2, y+30, 40), '#dff4ff'); [B(metal()).add(tr(cbox(4, 52, 27, 1), q, y, 40), '#aab2ba') for q in np.linspace(x0+6, x1-6, max(2, int((x1-x0)/140)))]
    # horno
    mostrador(110, 800, '#a86a3a'); [B(stone()).add(tr(cbox(120, 90, 100, 6), 220+i*170, 74), '#8a4a34') or 0 for i in range(3)]
    for i in range(3): x = 220+i*170; B(soil(), True).add(tr(cyl(34, 2, 30, .3), x, 74, 100), '#1c100a'); B(glow(2.4), True).add(tr(cyl(24, 2, 30, .3), x, 74, 101), '#ff8a30'); [B(cloth(), True).add(tr((ball(1, 12)[0]*np.array([9, 6, 5]), ball(1, 12)[1]), x+math.cos(a)*13, 74+math.sin(a)*13, 105, rot=a), '#d8943f') for a in np.linspace(0, TAU, 5)[:-1]]
    for i in range(3): x = 680; B(wood()).add(tr(cbox(170, 26, 40, 2), x, 60+i*0), '#a9753f') if i == 0 else None
    [B(cloth(), True).add(tr((ball(1, 12)[0]*np.array([26, 6, 6]), ball(1, 12)[1]), 610+k*19, 62, 45, rot=1.3), pick(['#d8a05a', '#c98a40', '#e8b878'])) for k in range(9)]
    for i in range(44):
        x, y = 134+(i % 22)*30, 202+(i//22)*18; k = (i//3) % 5; c = pick(['#d89a4a', '#c8843a', '#e8b870'])
        if k == 0: B(cloth(), True).add(tr((ball(1, 12)[0]*np.array([12, 5.4, 5]), ball(1, 12)[1]), x, y, 44, rot=.5), c)
        elif k == 1: B(cloth(), True).add(tr(torus(6, 3.4, 18, 8), x, y, 45), pick(['#ff8fc0', '#7a4526', '#fff0dc']))
        elif k == 2: B(cloth(), True).add(tr(tube([(math.cos(a)*7, math.sin(a)*7, 0) for a in np.linspace(.4, math.pi+.6, 9)], 4, 8, 1.6), x, y, 44), c)
        elif k == 3: B(cloth(), True).add(tr(lathe([(5, 0), (7, 6), (6.4, 9), (.4, 13)], 14), x, y, 41), pick(['#ff9ab8', '#fff2dc', '#8a5230'])); B(gloss(), True).add(tr(ball(2, 8), x, y, 55), '#e02a3a')
        else: B(cloth(), True).add(tr((ball(1, 14)[0]*np.array([9, 9, 6]), ball(1, 14)[1]), x, y, 44), c)
    cartel('HORNO', 455, 140, 210, '#a4582c')
    # carnicería y charcutería
    mostrador(806, 1396, '#b83a34'); [B(metal(), True).add(tube([(840, 70, 110), (1360, 70, 110)], 3, 8), '#c8ced4')]
    for i in range(11): x = 860+i*46; B(gloss(), True).add(tr(lathe([(3, 0), (13, 10), (15, 24), (9, 42), (3, 52)], 16), x, 72, 56) if i % 2 else tr(tr(cyl(7, 58, 14, 6), tilt=('X', 1.2)), x, 92, 70), pick(['#a8322c', '#c8564a', '#8a2822']))
    for i in range(38):
        x, y = 830+(i % 19)*30, 200+(i//19)*19; k = i % 4; R_ = pick(['#c8323a', '#d8545a', '#b02a30'])
        if k < 2: q = Point(0, 0).buffer(9); B(gloss(), True).add(tr(prism(shapely.affinity.scale(q, 1.3, .8), 0, 4, 1.6), x, y, 41, rot=RNG.uniform(-.5, .5)), R_); B(gloss(), True).add(tr(torus(7.4, 1.3, 18, 6), x, y, 44.6), '#f6e0d4')
        elif k == 2: [B(gloss(), True).add(tr(tube([(-10, 0, 0), (0, 3, 0), (10, 0, 0)], 2.8, 8), x, y+(e-1)*6, 44), '#b8583a') for e in range(3)]
        else: B(gloss(), True).add(tr(cyl(8, 9, 20, 2), x, y, 41), '#e8a0a0')
    cartel('CARNES', 1100, 140, 220, '#a02a26')
    # pescadería: hielo picado y peces
    mostrador(1402, 1996, '#2f7fb0')
    for _ in range(620): B(mat('hielo', .12, noise=.02, coat=1, ao=.2)).add(tr(rock(RNG.uniform(2.4, 5), .8), RNG.uniform(1416, 1984), RNG.uniform(188, 236), 41), pick(['#eaf6ff', '#d8ecfa', '#ffffff'], .02))
    for i in range(24):
        x, y = 1440+(i % 12)*46, 200+(i//12)*22; a = RNG.uniform(-.2, .2); c = pick(['#8aa4b8', '#f0906a', '#6a88a8', '#d85a4a', '#b8c4cc'])
        if i % 6 == 5: grupo(lambda: (ge.elip(0, 0, 4, 10, 8, 5, '#e2452f', gloss()), [B(gloss(), True).add(tube(cur([(6, s*4, 4), (14, s*9, 5), (20, s*4, 5)]), 2.4, 8, 3.4), '#e2452f') for s in (-1, 1)], [B(gloss(), True).add(tube([(-4+q*4, s*6, 3), (-5+q*5, s*13, 2)], 1, 5), '#c8351f') for q in range(3) for s in (-1, 1)]), x, y, 45, a+1.2, .9); continue
        grupo(lambda: (ge.elip(0, 0, 4, 16, 6, 4, c, gloss()), B(gloss()).add(prism([(-14, 0), (-24, -7), (-21, 0), (-24, 7)], 3, 5, .6), c), ge.elip(4, 0, 6, 9, 3, 2.4, '#e8eef2', gloss()), ge.elip(11, 2.6, 7, 1.4, 1.4, 1, '#14181c', gloss())), x, y, 45, a+math.pi*(i % 2))
    cartel('PESCADO', 1700, 140, 240, '#1f6a9a')
    # quesos y encurtidos
    mostrador(2002, 2496, '#d8a030')
    for i in range(34):
        x, y = 2028+(i % 17)*28, 200+(i//17)*20; k = i % 4; c = pick(['#f2c84a', '#e8a83a', '#fbeeb8', '#f0d88a'])
        if k == 0: B(gloss(), True).add(tr(cyl(11, 10, 26, 2.4), x, y, 41), c); B(gloss(), True).add(tr(cyl(8, 1, 22, .3), x, y, 51), mix(c, '#ffffff', .3))
        elif k == 1: B(gloss()).add(tr(prism([(-10, -7), (11, 0), (-10, 7)], 0, 9, 1), x, y, 41, rot=RNG.uniform(-.6, .6)), c)
        elif k == 2: B(gloss(), True).add(tr(cyl(7, 16, 16, 2), x, y, 41), '#a8302a'); B(gloss(), True).add(tr(cyl(5, 1, 14, .2), x, y, 57), '#f6e8c0')
        else: B(glass('#d8f0d8'), True).add(tr(cyl(8, 14, 18, 1.4), x, y, 41), '#d8f0d8'); [B(gloss(), True).add(tr(ball(2.6, 8), x+RNG.uniform(-4, 4), y+RNG.uniform(-4, 4), 52), '#7a9a3a') for _ in range(6)]
    for i in range(7): B(gloss(), True).add(tr(cyl(26, 20, 30, 4), 2050+i*64, 70, 30), pick(['#e8b03a', '#f4d878', '#b8432f'])); B(wood()).add(tr(cbox(60, 44, 30, 2), 2050+i*64, 70), '#8a5a2b')
    cartel('QUESOS', 2250, 140, 220, '#b87a18')
    # helados: arcones con tapa de cristal
    for i in range(6):
        x = 2550+i*92; B(lac(), True).add(tr(cbox(86, 72, 40, 7), x, 208), '#f4f8fb'); B(lac()).add(tr(cbox(88, 6, 14, 2), x, 243, 14), ['#ff8fc0', '#58c8e8', '#ffd84a'][i % 3]); B(soil()).add(tr(cbox(72, 52, 1, .2), x, 206, 40), '#bfe2f2'); [prod('caja', x-28+a*11.4, 188+b*13, 38, pick(['#ff8fc0', '#7a4a2a', '#fff0d0', '#8ad8b0', '#c83a4a', '#5ab0e8']), .82) for a in range(6) for b in range(4)]; B(glass('#dff4ff')).add(tr(cbox(74, 54, 1.2, .3), x, 206, 53), '#dff4ff'); luz(x, 210, 90, '190,235,255', .08)
    for i in range(3):   # cucurucho gigante de la heladería
        x = 2600+i*200; B(cloth(), True).add(tr(swirl(30, 44, 6, 1.4, amp=.14), x, 80, 60), ['#ff9cc6', '#fff4e0', '#9fe0c8'][i]); B(gloss(), True).add(tr(ball(6, 12), x, 80, 106), '#e02a3a'); B(cloth(), True).add(tr(cyl(33, 60, 30, 3), x, 80), '#d8a05a')
    cartel('HELADOS', 2790, 140, 240, '#d84a86'); [luz(x, 215, 260, '255,232,190', .04) for x in (300, 620, 1000, 1300, 1700, 2250)]
def neveras():   # pared izquierda de puertas de cristal con luz fría
    for y0, y1 in TR:
        n = int((y1-y0)/80); B(lac()).add(tr(cbox(62, y1-y0, 96, 4), 26, (y0+y1)/2), '#2e3842'); wall(-10, y0, 66, y1-y0)
        for i in range(n):
            y = y0+(i+.5)*(y1-y0)/n; B(glow(.9)).add(tr(cbox(16, 72, 2, .4), 44, y, 95), '#d8f2ff'); [prod(['bote', 'lata', 'caja'][i % 3], 46, y-29+q*9.8, 84, pick([['#f4f8ff', '#8ad0f0', '#ffd0e0'], ['#c8322c', '#3a8a48', '#e89a2a'], ['#f4f4f0', '#8ac8f0', '#f0d060']][i % 3]), .8) for q in range(7)]; B(glass('#cfeeff')).add(tr(cbox(3, 74, 100, 1), 57, y), '#cfeeff'); B(metal()).add(tr(cbox(4, 4, 104, 1), 57, y-40), '#c8d0d6'); luz(70, y, 86, '190,230,255', .03)
        words('FRÍO', 20, (y0+y1)/2, 34, 97, 1.5, '#cfeeff', NEG, rot=-math.pi/2)
def monton(x, y, w, d, z, f, n):   # montaña de fruta dentro de su cajón
    for _ in range(n): a, b = RNG.uniform(-.5, .5), RNG.uniform(-.5, .5); f(x+a*w, y+b*d, z+14*(1-max(abs(a), abs(b))*1.7))
def fruta(k, x, y, z):
    esf = lambda r, c: B(gloss(), True).add(tr(ball(r, 10), x, y, z+r*.4), pick(c, .07))
    if k == 'manzana': esf(5.4, ['#d8322c', '#c02a2a', '#e8583a']); B(leaf(), True).add(tr(ball(1.3, 6), x, y, z+7.6), '#4a7a2a')
    elif k == 'naranja': esf(6, ['#f08a20', '#f8a030'])
    elif k == 'limon': q = ball(1, 10); B(gloss(), True).add(tr((q[0]*np.array([6.4, 4.4, 4.4]), q[1]), x, y, z+2, rot=RNG.uniform(0, 3)), pick(['#f6dc3a', '#ffe86a']))
    elif k == 'platano': [B(gloss(), True).add(tr(tube([(math.cos(a)*11, math.sin(a)*11, 0) for a in np.linspace(.2, 1.9, 7)], 2.6, 7, 1.4), x+q*4, y-6, z+3), pick(['#f8d438', '#ffe060'])) for q in (-1, 0, 1)]
    elif k == 'uva': [B(gloss(), True).add(tr(ball(2.4, 8), x+RNG.gauss(0, 4), y+RNG.gauss(0, 5), z+RNG.uniform(0, 5)), pick(['#6a3a9a', '#7f4fb0'])) for _ in range(11)]
    elif k == 'lechuga': bush(x, y, 9, z, cols=('#3a7a2a', '#5aa83a', '#8ad050', '#d0f090'), leafs=5, dens=.3)
    elif k == 'tomate': esf(5.2, ['#e23a2a', '#f05a3a'])
    elif k == 'berenjena': q = ball(1, 12); B(gloss(), True).add(tr((q[0]*np.array([10, 5, 5]), q[1]), x, y, z+3, rot=RNG.uniform(-.4, .4)), '#4a2458')
    elif k == 'zanahoria': B(gloss(), True).add(tr(tr(lathe([(3.2, 0), (.5, 19)], 10), tilt=('Y', 1.57)), x-8, y, z+3, rot=RNG.uniform(-.25, .25)), pick(['#f07a20', '#e86a18'])); B(leaf(), True).add(tr(ball(3, 6), x-10, y, z+3), '#4f9a3a')
    elif k == 'pimiento': esf(5.4, ['#e8322a', '#f2b820', '#3f9a3a'])
    elif k == 'sandia':
        a = RNG.uniform(0, 3); q = ball(1, 24); C = ramp(np.clip(.5+.7*np.sin(np.arctan2(q[0][:, 1], q[0][:, 2])*9), 0, 1), [(0, '#1f5a2a'), (1, '#5fa84a')]); B(gloss(), True).add(tr((q[0]*np.array([17, 14, 14]), q[1]), x, y, z+8, rot=a), C)
def isla(x, y, ks, W=196, H=150):   # isla de cajones de madera inclinados, con toldillo de listones y pizarras
    B(wood(), True).add(tr(cbox(W+14, H+14, 12, 5), x, y), '#7a5030'); n = len(ks)//2; w = W/n
    for i, k in enumerate(ks):
        cx, cy = x-W/2+(i % n+.5)*w, y+(-1 if i < n else 1)*H/4; B(wood()).add(tr(cbox(w-3, H/2-3, 24, 2), cx, cy), '#b98448'); B(soil()).add(tr(cbox(w-10, H/2-10, 1, .2), cx, cy, 24), '#4a3420'); m = {'sandia': 7, 'lechuga': 14, 'platano': 16, 'uva': 16, 'berenjena': 26, 'zanahoria': 38}.get(k, 62)
        monton(cx, cy, w-16, H/2-16, 25, lambda a, b, z: fruta(k, a, b, z), m); s = -1 if i < n else 1; B(soil()).add(tr(cbox(26, 3, 15, .8), cx, y+s*(H/2+3), 18), '#20282a'); words(RNG.choice(['1,20', '0,95', '2,50', '1,75', '3,10']), cx, y+s*(H/2+3), 9, 33, .6, '#fffbe8', NEG)
    solcaja(x, y, W+14, H+14, 0, 0)
def plaza():
    isla(1100, 1600, ['manzana', 'naranja', 'platano', 'uva', 'limon', 'manzana']); isla(2100+320, 1600, ['tomate', 'lechuga', 'zanahoria', 'berenjena', 'pimiento', 'lechuga'])
    x, y = 1862, 1600; B(cloth()).add(tr(cbox(150, 130, 5, 3), x, y), '#4f9a48'); [fruta('sandia', x-52+a*35+(b % 2)*8, y-40+b*34, 5) for a in range(4) for b in range(3)]; [fruta('sandia', x-32+a*34, y-20+b*34, 24) for a in range(3) for b in range(2)]; q = Polygon([pol(0, 0, a, 22) for a in np.linspace(0, math.pi, 16)]); B(gloss()).add(tr(prism(q, 0, 9, 1), x+58, y+54, 6, rot=.5), '#2f7a3a'); B(gloss()).add(tr(prism(q.buffer(-3), 0, 10, .6), x+58, y+54, 6, rot=.5), '#ec4a4a'); solcaja(x, y, 150, 130)
    x, y = 440, 1600   # pirámide de latas de la oferta de la semana
    B(lac()).add(tr(cbox(150, 150, 8, 3), x, y), '#e2453a'); [B(lac()).add(tr(cbox(150, 8, .8, .2), x, y-62+q*31, 7.6), '#ffd23f') for q in range(5)]
    for k in range(6): n = 7-k; [(B(metal(), True).add(tr(cyl(8.6, 16, 18, 1), x+(a-(n-1)/2)*18, y+(b-(n-1)/2)*18, 8+k*16), ['#e2453a', '#fff2dc'][(a+b+k) % 2]), B(metal(), True).add(tr(cyl(7, .8, 18, .3), x+(a-(n-1)/2)*18, y+(b-(n-1)/2)*18, 24+k*16), '#d8dde2')) for a in range(n) for b in range(n) if k == 5 or a in (0, n-1) or b in (0, n-1) or True]
    solcaja(x, y, 150, 150)
    for x in (3000,):   # máquina de premios con peluches
        y = 1600; B(lac(), True).add(tr(cbox(110, 110, 52, 8), x, y), '#e84a8a'); B(lac()).add(tr(cbox(92, 92, 2, .4), x, y, 52), '#3a2a6a'); [ge.elip(x+RNG.uniform(-36, 36), y+RNG.uniform(-36, 36), 58+RNG.uniform(0, 8), *[RNG.uniform(8, 11)]*3, pick(['#ffb0d0', '#8ad8f0', '#ffe07a', '#b8f0a0', '#d0a8ff'])) for _ in range(30)]; [B(glow(3), True).add(tr(ball(3, 8), x+a*52, y+b*52, 56), '#fff0a0') for a, b in [(p, q) for p in (-1, -.5, 0, .5, 1) for q in (-1, 1)]+[(q, p) for p in (-.5, 0, .5) for q in (-1, 1)]]; B(metal(), True).add(tube([(x-50, y-10, 96), (x+50, y-10, 96)], 2.6, 8), '#d0d6dc'); B(metal(), True).add(tube([(x+10, y-10, 96), (x+10, y-10, 74)], 2, 8), '#d0d6dc'); [B(metal(), True).add(tube([(x+10, y-10, 76), (x+10+math.cos(a)*9, y-10+math.sin(a)*9, 68), (x+10+math.cos(a)*5, y-10+math.sin(a)*5, 60)], 1.4, 6), '#e8ecf0') for a in (0, 2.1, 4.2)]; solcaja(x, y, 110, 110); luz(x, y, 150, '255,150,210', .2)
def maceta(x, y, r=17, f=None): pot(x, y, r, f); sol(x, y, r)
def cafeteria():
    x0, x1 = 2800, 3200; B(wood()).add(tr(cbox(70, 330, 46, 4), 3150, 640), '#7a4a2a'); B(stone()).add(tr(cbox(76, 336, 5, 2), 3150, 640, 46), '#efe6d8'); wall(3112, 474, 100, 332)
    B(metal(), True).add(tr(cbox(38, 60, 34, 5), 3156, 540, 51), '#c83a34'); [B(metal(), True).add(tr(cyl(5, 8, 14, 1), 3132, 524+i*16, 51), '#d8dde2') for i in range(3)]; [B(gloss(), True).add(tr(cyl(5, 7, 16, 1), 3136+(i % 3)*13, 590+(i//3)*13, 51), '#ffffff') for i in range(9)]
    for i in range(4): y = 660+i*34; B(gloss(), True).add(tr(cyl(14, 3, 28, .8), 3148, y, 51), '#ffffff'); c = ['#7a4a2a', '#ffd0dc', '#f6e4a8', '#c84a4a'][i]; B(cloth(), True).add(tr(cyl(11, 12, 28, 2), 3148, y, 54), c); [B(gloss(), True).add(tr(ball(1.8, 8), *pol(3148, y, a, 8), 67), '#e02a3a') for a in np.linspace(0, TAU, 7)[:-1]]
    cartel('CAFÉ', 3010, 442, 190, '#5a3420')
    for i, (x, y) in enumerate([(2900, 600), (3010, 740), (2890, 880), (3040, 960), (2900, 1090), (3060, 1180), (2920, 1290)]):
        c = ['#e2553a', '#3fa0a8', '#f0b03a'][i % 3]; B(metal(), True).add(tr(cyl(4, 32, 12, 1), x, y), '#3a3d45'); B(wood(), True).add(tr(cyl(27, 5, 40, 2), x, y, 32), '#c9935a'); n = 2+i % 2
        for k in range(n): a = i*1.1+k*TAU/n; cx, cy = pol(x, y, a, 43); B(cloth(), True).add(tr(cyl(12.5, 7, 24, 3), cx, cy, 20), c); B(metal(), True).add(tr(cyl(3, 20, 8, .5), cx, cy), '#3a3d45'); B(wood(), True).add(tube([(*pol(cx, cy, a+t, 13), 38) for t in np.linspace(-1, 1, 8)], 2.6, 8), '#7a4a2a'); sol(cx, cy, 11); p = pol(x, y, a, 15); B(gloss(), True).add(tr(cyl(6, 1.2, 20, .4), *p, 37), '#ffffff'); B(gloss(), True).add(tr(cyl(3.6, 5, 16, .8), *p, 38), '#ffffff'); B(gloss(), True).add(tr(cyl(2.8, .4, 14, .1), *p, 43), '#6a3a1c')
        k = i % 3; B(gloss(), True).add(tr(ball(4, 10), x, y, 40), '#ff8fb0') if k == 0 else B(cloth()).add(tr(cbox(13, 18, .8, .2), x+2, y, 37, rot=.4), '#fff8ea'); sol(x, y, 24)
    [maceta(px, py, 20) for px, py in ((2815, 455), (2815, 720), (2815, 1000), (2815, 1345), (3175, 1345))]; luz(3010, 640, 330, '255,205,140', .06); luz(2990, 1080, 300, '255,205,140', .06); [lamp(px, py, 130, '#ffcf90', 6, 9) for px, py in ((2900, 600), (3040, 960), (2920, 1290), (3140, 640))]
def floristeria():
    cartel('FLORES', 3010, 1846, 220, '#3f8a4a')
    for i, y in enumerate((1930, 2010, 2090, 2170)):   # gradas de cubos con ramos
        B(wood()).add(tr(cbox(250, 46, 10+i*0, 2), 2990, y), '#a9753f'); wall(2866, y-22, 250, 44)
        for k in range(7): x = 2888+k*34; c = [['#e8324a', '#ff8a9a'], ['#ffd23f', '#fff0a0'], ['#ffffff', '#ffe8f0'], ['#b070e8', '#dcc0ff'], ['#ff8a3a', '#ffc890'], ['#ff7ab8', '#ffd0e8'], ['#5aa0f0', '#c0dcff']][(k*3+i) % 7]; B(metal(), True).add(tr(lathe([(10, 0), (13, 24), (12, 24)], 20), x, y, 10), '#c8d4d8'); [flower(x+RNG.gauss(0, 6.4), y+RNG.gauss(0, 6.4), 38+RNG.uniform(0, 9), RNG.uniform(5.4, 7.6), RNG.choice(c), n=6) for _ in range(12)]; bush(x, y, 9, 30, cols=('#28592c', '#3f8038', '#69a848', '#9fd070'), leafs=4, dens=.18)
    # juguetería: pelotas, tren de madera, oso gigante, bloques
    slab(rrect(2830, 2300, 3170, 2740, 40), -1, 1.4, '#6ab8e8', cloth()); [slab(Point(2870+(i % 4)*85, 2340+(i//4)*90).buffer(9), 1, 2, pick(['#ffd84a', '#ff8fb8', '#fff']), cloth(), .2) for i in range(20)]
    x, y = 3080, 2400; c, p = '#c98a52', '#f0d0a0'; ge.elip(x, y, 26, 36, 33, 30, c); ge.elip(x+4, y+12, 46, 24, 20, 14, p); ge.elip(x, y-32, 50, 25, 23, 20, c); ge.elip(x+2, y-24, 64, 12, 9, 7, p); ge.elip(x+2, y-20, 71, 4, 3, 2.4, '#2a1a12', gloss()); [ge.elip(x+s*20, y-46, 54, 9, 9, 8, c) for s in (-1, 1)]; [ge.elip(x+s*9, y-33, 69, 2.6, 2.6, 2, '#1a1410', gloss()) for s in (-1, 1)]; [ge.elip(x+s*36, y-4, 26, 13, 17, 12, c) for s in (-1, 1)]; [ge.elip(x+s*22, y+36, 14, 15, 17, 13, c) for s in (-1, 1)]; [ge.elip(x+s*22, y+46, 16, 9, 8, 8, p) for s in (-1, 1)]; B(cloth(), True).add(tr(torus(18, 5, 26, 10), x, y-14, 42), '#e2453a'); sol(x, y-6, 46)
    B(metal()).add(tr(cbox(120, 120, 6, 2), 2900, 2420), '#f0b03a'); [B(gloss(), True).add(tr(ball(15, 16), 2856+RNG.uniform(0, 88), 2376+RNG.uniform(0, 88), 12+RNG.uniform(0, 14)), pick(['#e2453a', '#ffd23f', '#3f8fd8', '#4fae4a', '#ff8fc0'], .04)) for _ in range(34)]; [B(metal(), True).add(tube([(2842+a*116, 2362+b*116, 0), (2842+a*116, 2362+b*116, 40)], 3, 8), '#8a9098') for a in (0, 1) for b in (0, 1)]; [B(metal(), True).add(tube([(2842+a*116, 2362+b*116, 40), (2842+c_*116, 2362+d*116, 40)], 2.4, 8), '#8a9098') for a, b, c_, d in ((0, 0, 1, 0), (1, 0, 1, 1), (1, 1, 0, 1), (0, 1, 0, 0))]; solcaja(2900, 2420, 120, 120)
    R_ = [pol(2990, 2620, a, 82) for a in np.linspace(0, TAU, 41)]; [B(wood(), True).add(tube([(2990+math.cos(a)*r, 2620+math.sin(a)*r*.8, 4) for a in np.linspace(0, TAU, 60)], 1.8, 6), '#8a5a2b') for r in (76, 88)]; [B(wood()).add(tr(cbox(18, 5, 2, .4), 2990+math.cos(a)*82, 2620+math.sin(a)*66, 1.6, rot=a), '#c9935a') for a in np.linspace(0, TAU, 37)[:-1]]
    for i, (a, b, c) in enumerate([(2970, 2610, 'A'), (3000, 2624, 'B'), (2984, 2616, 'C')]): B(wood()).add(tr(cbox(20, 20, 20, 2), a, b, 2+(20 if i == 2 else 0), rot=i*.5), ['#e2453a', '#3f8fd8', '#ffd23f'][i]); words(c, a, b, 14, 22+(20 if i == 2 else 0), .8, '#ffffff', NEG, rot=i*.5)
    sol(2986, 2616, 24); DATA['tren'] = [[2990, 2620, 82, 66]]; luz(3000, 2060, 260, '220,255,210', .04)
def cajas_():   # líneas de caja con cinta, pantalla y separadores; en medio, la entrada
    XS = [200+i*180 for i in range(5)]+[2280+i*180 for i in range(5)]
    for i, x in enumerate(XS):
        y = 3010; B(lac(), True).add(tr(cbox(58, 210, 34, 6), x, y), '#e8ecef'); B(lac()).add(tr(cbox(62, 214, 6, 2), x, y, 10), '#2f9a5a'); B(soil()).add(tr(cbox(34, 128, 1.6, .4), x-6, y-34, 34), '#22262b'); [B(soil()).add(tr(cbox(34, 1.4, .5, .1), x-6, y-94+q*12, 35.4), '#3a3f46') for q in range(11)]
        [prod(RNG.choice(['caja', 'lata', 'bolsa', 'bote']), x-6+RNG.uniform(-9, 9), y-88+q*17, 35.6, pick(['#e2453a', '#3f8fd8', '#ffd23f', '#4fae4a', '#ff8fb8', '#f4f4f0'])) for q in range(6) if RNG.random() < .75]; B(metal()).add(tr(cbox(30, 34, 2, .5), x-6, y+54, 34), '#c0c8ce'); B(lac()).add(tr(cbox(26, 5, 20, 1.4), x+8, y+36, 44, rot=.3), '#20262c'); B(glow(1.4)).add(tr(cbox(22, 1, 15, .3), x+8, y+39, 47, rot=.3), '#8fe0ff'); B(metal(), True).add(tr(cyl(2, 60, 8, .4), x+22, y-90), '#8a9098'); B(glow(2.4 if i % 4 != 2 else .2)).add(tr(cbox(24, 24, 9, 3), x+22, y-90, 60), '#58e08a' if i % 4 != 2 else '#c84a3a'); words(str(i+1), x+22, y-90, 15, 69, 1, '#ffffff', NEG); wall(x-30, y-106, 60, 212); luz(x+22, y-90, 60, '110,255,160' if i % 4 != 2 else '255,120,100', .12)
        [prod('caja', x+40, y-70+q*11, 10, pick(['#ff7ab0', '#8ad8f0', '#ffd84a', '#b888f0']), .7) for q in range(8)] if False else None
    X0 = 1600   # entrada
    slab(rrect(1390, 3090, 1810, 3230, 12), -1, 3, '#39424a', cloth()); words('BIENVENIDOS', X0, 3140, 34, 3, 1, '#c8d4dc', NEG); [B(glass('#cfeeff')).add(tr(cbox(150, 6, 100, 2), X0+s*240, 3190), '#cfeeff') for s in (-1, 1)]; [B(metal()).add(tr(cbox(12, 14, 112, 2), X0+q, 3190), '#aeb6bc') for q in (-318, -166, 166, 318)]; [wall(X0+s*240-80, 3178, 160, 40) for s in (-1, 1)]
    for s in (-1, 1): maceta(X0+s*150, 3110, 24, ['#ff8fb0', '#fff'])
    [B(lac()).add(tr(cbox(1200, 26, 110, 3), q, 3196), '#c8ccd0') for q in (520, 2680)]; wall(-10, 3176, 1290, 60); wall(1920, 3176, 1290, 60)
    for k in range(9): x, y = 1140, 2960+k*13; B(metal()).add(tr(cbox(1, 1, 1, .1), x, y), '#000') if False else None
    for bx in (1130, 1210):   # carritos encajados
        for k in range(8): y = 2960+k*18; B(metal(), True).add(tube([(bx-18, y-22, 34), (bx+18, y-22, 34), (bx+22, y+24, 38), (bx-22, y+24, 38), (bx-18, y-22, 34)], 1.8, 6), '#b8c2ca'); [B(metal(), True).add(tube([(bx-18+q*7.2, y-22, 26), (bx-22+q*8.8, y+24, 28)], .8, 4), '#9aa4ac') for q in range(6)]; B(plas(), True).add(tube([(bx-22, y+27, 41), (bx+22, y+27, 41)], 2.6, 8), '#e2453a')
        solcaja(bx, 3022, 48, 190)
    B(lac(), True).add(tr(cbox(230, 60, 42, 6), 2020, 2990), '#2f9a5a'); B(lac()).add(tr(cbox(238, 68, 5, 2), 2020, 2990, 42), '#f4f6f4'); words('INFORMACIÓN', 2020, 3008, 21, 47, 1, '#2f9a5a', NEG); solcaja(2020, 2990, 230, 60); B(lac()).add(tr(cbox(26, 6, 18, 1), 1960, 2982, 47), '#20262c'); pot(2100, 2984, 10, ['#ffd84a', '#fff'], 47)
def detalles():   # charco con cartel amarillo, cajas a medio colocar, palé, globos caídos, escalera
    for x, y in ((890, 700), (2210, 2480)): q = irreg(Point(x, y).buffer(34), -9, 12, int(x), 18); slab(q, -1, .8, '#bfe0ee', mat('charco', .02, noise=0, coat=1, ao=0), .2); B(plas()).add(tr(tr(cbox(22, 4, 34, 1), tilt=('X', .35)), x+40, y-10), '#ffd21f'); B(plas()).add(tr(tr(cbox(22, 4, 34, 1), tilt=('X', -.35)), x+40, y+12), '#ffd21f'); words('!', x+40, y-2, 20, 32, .6, '#20242a', NEG); sol(x+40, y, 13)
    for x, y in ((560, 1130), (1550, 2060), (1890, 1000), (2550, 700), (1220, 2560)):
        B(wood()).add(tr(cbox(78, 62, 9, 1), x-50, y), '#a9753f'); [B(cloth()).add(tr(cbox(24, 26, RNG.uniform(16, 22), 1), x-74+a*25, y-14+b*28, 9+c*20, rot=RNG.uniform(-.07, .07)), pick(['#c99a62', '#b8864e', '#d8ae78'])) for a in range(3) for b in range(2) for c in range(2) if c == 0 or RNG.random() < .55]; solcaja(x-50, y, 78, 62)
    for x, y in ((1240, 860), (2860-300, 2200)): [B(metal(), True).add(tube([(x+s*13, y-26, 0), (x+s*9, y, 78)], 2, 6), '#e8b030') for s in (-1, 1)]; [B(metal(), True).add(tube([(x+s*13, y+26, 0), (x+s*9, y, 78)], 2, 6), '#8a9098') for s in (-1, 1)]; [B(metal()).add(tr(cbox(24-k*1.6, 7, 2, .5), x, y-24+k*5, 6+k*15), '#c8ced4') for k in range(5)]; sol(x, y, 20)
# ---------------------------------------------------------------- piezas
def carrito(carga=True, asa='#e2453a'):
    m = metal(); [B(m, True).add(tube([(-22+k*.6, s*(15-k*0), 12+k*9), (24, s*(12+k*.8), 13+k*9)], 1.3, 6), '#c4ccd4') for k in range(3) for s in (-1, 1)]; [B(m, True).add(tube([(-22+q*7.6, -14, 13), (-22+q*7.6, 14, 13)], .8, 5), '#a8b2ba') for q in range(7)]; [B(m, True).add(tube([(-22, -12+q*6, 12), (24, -11+q*5.4, 13)], .8, 5), '#a8b2ba') for q in range(5)]
    B(m, True).add(tube([(-22, -16, 31), (24, -13.4, 31), (24, 13.4, 31), (-22, 16, 31), (-22, -16, 31)], 1.8, 7), '#dde3e8'); [B(m, True).add(tube([(24, s*4, 13), (24, s*4.4, 31)], .9, 5), '#c4ccd4') for s in (-1, 0, 1)]; B(plas(), True).add(tube([(-29, -16, 36), (-29, 16, 36)], 2.6, 9), asa); [B(m, True).add(tube([(-22, s*15, 31), (-29, s*15, 36)], 1.6, 6), '#c4ccd4') for s in (-1, 1)]; [B(soil(), True).add(tr(cyl(3, 4, 10, .5), a, s*12), '#22262b') for a in (-20, 20) for s in (-1, 1)]
    if carga: [prod(k, a, b, 14, c, 1) for k, a, b, c in [('caja', -13, -6, '#f0a83a'), ('bote', -12, 7, '#3fa8e0'), ('bolsa', 0, -5, '#e2453a'), ('lata', 1, 8, '#4fae4a'), ('caja', 12, 5, '#8a5ac8'), ('bolsa', 12, -6, '#ffd23f')]]
def cliente(c1, c2, pelo, piel, melena): ge.cuerpo(c1, c2); ge.cabeza(piel, pelo, melena); [ge.brazo(s, [(9, s*12, 18), (17, s*10, 20)], c1, piel) for s in (-1, 1)]; grupo(lambda: carrito(), 48, 0)
def reponedor(): ge.cuerpo('#2f9a5a', '#ffffff', 1, False); ge.cabeza('#c98d63', '#2b1c18'); B(cloth(), True).add(tr(lathe([(8.4, 0), (8.2, 4), (5, 8), (.4, 9)], 24), 0, 0, 33), '#2f9a5a'); B(cloth(), True).add(tr((ball(1, 14)[0]*np.array([8, 7, 1.4]), ball(1, 14)[1]), 9, 0, 34), '#248048'); [ge.brazo(s, [(9, s*12, 18), (17, s*9, 18)], '#ffffff', '#c98d63') for s in (-1, 1)]; B(cloth()).add(tr(cbox(22, 26, 18, 1), 22, 0, 12), '#c99a62'); B(cloth()).add(tr(cbox(22.4, 4, .8, .2), 22, 0, 30), '#e8d8b0')
def pescadero(): ge.cuerpo('#3f7fb0', '#ffffff'); B(cloth(), True).add(tr(cbox(6, 17, 15, 3), 8, 0, 5), '#f4f6f8'); ge.cabeza('#e6b48c', '#6a4a2a'); B(cloth(), True).add(tr(lathe([(8.6, 0), (9.6, 7), (10.4, 11), (7, 14), (.4, 15)], 24), 0, 0, 33), '#ffffff'); [ge.brazo(s, [(9, s*13, 17), (16, s*10, 17)], '#3f7fb0') for s in (-1, 1)]
def robot():   # robot fregona: disco con cepillos, ojos de luz y rastro mojado
    m = lac(); B(m, True).add(lathe([(22, 3), (24, 8), (23, 16), (16, 21), (.4, 22)], 44), '#f2f6f8'); B(m, True).add(tr(torus(23.4, 1.8, 44, 8), 0, 0, 9), '#3fb0c8'); B(soil(), True).add(tr((ball(1, 20)[0]*np.array([5, 13, 4]), ball(1, 20)[1]), 15, 0, 17), '#17222c'); [B(glow(4), True).add(tr(ball(2.6, 10), 18.4, s*5, 19), '#7ff0ff') for s in (-1, 1)]; [B(cloth(), True).add(tube([(17, s*16, 3), (17+math.cos(a)*11, s*16+math.sin(a)*11, 2)], 1.2, 5), '#58c8e0') for s in (-1, 1) for a in np.linspace(0, TAU, 13)[:-1]]; B(glow(2), True).add(tr(ball(3, 10), -8, 0, 23), '#ff9a3a')
def loco(): B(wood()).add(tr(cbox(26, 13, 9, 3), 0, 0, 3), '#e2453a'); B(wood()).add(tr(cbox(10, 14, 16, 2), -9, 0, 3), '#3f8fd8'); B(wood(), True).add(tr(cyl(3, 11, 12, 1), 8, 0, 11), '#ffd23f'); [B(wood(), True).add(tr(tr(cyl(4, 3, 14, .6), tilt=('X', 1.57)), a, s*8+1.5, 4), '#2a2d36') for a in (-8, 7) for s in (-1, 1)]
def vagon(c): B(wood()).add(tr(cbox(20, 13, 8, 2), 0, 0, 3), c); [B(gloss(), True).add(tr(ball(4, 10), -5+q*5, 0, 12), k) for q, k in enumerate(['#ffd23f', '#ff8fb8', '#8ad8f0'])]
def piezas(out):
    for i, a in enumerate([('#e2705a', '#fff', '#5b3a22', '#e6b48c', 3), ('#4a7ac8', '#ffd76a', '#2b1c18', '#a8714a', 0), ('#7a5ac0', '#fff', '#c8c4bc', '#f0c8a4', 2), ('#e0a03a', '#5a3a2a', '#1c1410', '#7a5236', 1)]): seed(800+i); grupo(lambda: cliente(*a), 60+(i % 4)*200, 75, 0, 0, 1.6)
    for i, f in enumerate([reponedor, pescadero, ge.nina, ge.gato, robot, lambda: carrito(False), lambda: carrito(True, '#2f9a5a')]): seed(820+i); grupo(f, 65+i*130, 225, 0, 0, 1.6)
    grupo(loco, 840, 60, 0, 0, 1.6); grupo(lambda: vagon('#4fae4a'), 840, 110, 0, 0, 1.6); grupo(lambda: vagon('#f0a82a'), 900, 110, 0, 0, 1.6); shoot(out, 0, 0, 1040, 300, 1.4, 40, alpha=True)
if __name__ == '__main__': correr('super', [suelo_, estanteria, fondo, neveras, plaza, cafeteria, floristeria, cajas_, detalles], {'piezas': piezas})
