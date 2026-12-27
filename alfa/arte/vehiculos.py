"""Vehículos de habilidad vistos desde arriba y mirando a la derecha, en celdas de 220: avión de pasajeros, carrito de golf descapotado y bomba (js/99-copilot.js, js/31-arrendajo.js). Diseño propio.
python vehiculos.py salida.png piezas"""
from mapa import *
from armas import eje
def laton(): return mat('laton', .28, metal=.3, noise=.06, ao=.6, coat=.7)
def vidrio(): return mat('vidrioV', .06, metal=.1, coat=1)
def cj(x0, x1, w, h, col, m=None, b=1.6, z=4, y=0): B(m or gloss()).add(tr(cbox(x1-x0, w, h, b), (x0+x1)/2, y, z), col)
def pr(P_, z0, z1, col, m=None, b=1.6): B(m or gloss()).add(prism(Polygon(P_), z0, z1, b), col)
def prr(P_, *a, **k): q = Polygon(P_); r = min(17, math.sqrt(q.area)*.26); pr(list(q.buffer(-r).buffer(r, quad_segs=8).exterior.coords)[:-1], *a, **k)   # con las esquinas redondeadas
def suaviza(P, n=26):   # perfil de torno sin quiebros
    from scipy.interpolate import PchipInterpolator as I_; r, h = np.array(P, float).T; t = np.linspace(h[0], h[-1], n); return [(float(a), float(b)) for a, b in zip(I_(h, r)(t), t)]
def franja(v): C = [(0, '#8b5cf6'), (.3, '#2f8df0'), (.55, '#22c9b8'), (.8, '#ffc63a'), (1, '#ff6a4d')]; i = max(k for k in range(4) if v >= C[k][0]); a, b = C[i], C[i+1]; t = min(1, (v-a[0])/(b[0]-a[0])); h = lambda c: np.array([int(c[j:j+2], 16) for j in (1, 3, 5)]); return '#%02x%02x%02x' % tuple(int(q) for q in h(a[1])*(1-t)+h(b[1])*t)
def avion():   # reactor rechoncho: fuselaje pulido con franja de colores que sigue la curva, planchas remachadas, flaps, turbinas con sus álabes
    G, W, L = '#d3dae4', '#b9c4d2', '#7d8a9c'; Z = 40; PF = [(0, 1.5), (14, 6), (34, 11.4), (54, 14), (128, 14.2), (142, 13), (153, 10), (160, 5.6), (164, 0)]; rad = lambda x: float(np.interp(x+98, [p[0] for p in PF], [p[1] for p in PF]))
    def piel(x0, x1, a0, a1, col, m=None, n=60, k=10, e=.35):   # parche que sigue la curva del fuselaje: a es el ángulo desde lo alto
        X, A = np.linspace(x0, x1, n), np.linspace(a0, a1, k); V = [(x, math.sin(a)*(rad(x)+e), Z+math.cos(a)*(rad(x)+e)) for x in X for a in A]; c = np.array([lin(col(x)) if callable(col) else lin(col) for x in X for a in A]); B(m or gloss(), True).add((np.array(V), [[q*k+w, (q+1)*k+w, (q+1)*k+w+1, q*k+w+1] for q in range(n-1) for w in range(k-1)]), c)
    ju = lambda P, c=L, w=.42: B(cloth(), True).add(tube(P, w, 6), c)
    for s in (-1, 1):   # alas en flecha
        pr([(30, s*8), (16, s*24), (-17, s*92), (-21, s*98), (-37, s*98), (-36, s*90), (-20, s*40), (-20, s*8)], Z-9, Z-2, W, None, 2.6); pr([(23, s*12), (11, s*27), (-19, s*88), (-26, s*88), (-10, s*40), (-6, s*12)], Z-2.3, Z-1.2, '#cdd6e1', None, .5)
        for u, v, c in ((.14, .4, '#93a1b4'), (.43, .7, '#93a1b4'), (.75, .93, '#e2703a')): f = lambda q: (-20-17*max(0, (q*98-40)/58), q*98); (a, b), (c0, d) = f(u), f(v); pr([(a-1.5, s*b), (c0-1.5, s*d), (c0+7, s*d), (a+8, s*b)], Z-2.4, Z-.6, c, None, .5)
        for q in (.3, .5, .68, .84): y = q*92; x1 = 30-14*min(1, (y-8)/16)-33*max(0, (y-24)/68); ju([(x1-3, s*y, Z-1.6), (x1-19, s*y, Z-1.4)])
        ju([(20, s*15, Z-1), (8, s*30, Z-1), (-21, s*90, Z-1)], '#8c99ab', .5); pr([(-19, s*94), (-39, s*94), (-45, s*100), (-25, s*100)], Z-5, Z+9, franja(.06 if s < 0 else .92), None, 1); B(glow(6), True).add(tr(ball(2.2, 10), -18, s*95, Z-1), '#ff4a4a' if s < 0 else '#4aff8a')
        Y = s*43; eje([(6, 0), (9, 3), (10.6, 10), (10.4, 24), (8.6, 30)], gloss(), G, 32, Y, Z-9, -9); eje([(10.8, 0), (11.4, 2), (11, 5), (8.6, 5.4), (7, 2), (2.4, 3), (0, 6)], metal(), '#5b6779', 32, Y, Z-9, 20); eje([(7.4, 0), (5.4, 6), (1, 11)], metal(), '#39424e', 24, Y, Z-9, -15); eje([(10.9, 0), (11, .6), (11, 4.4), (10.9, 5)], gloss(), franja(.35 if s < 0 else .78), 32, Y, Z-9, 6)
        cj(-16, 18, 3.4, 5, W, None, 1.4, Z-3, Y); [B(metal(), True).add(tr(cbox(.7, 7, 1.2, .2), 26.4, Y, Z-9, tilt=('X', a)), '#aeb9c8') for a in np.arange(6)*math.pi/6]
        pr([(-62, s*3), (-84, s*37), (-88, s*41), (-99, s*41), (-90, s*3)], Z-3, Z+2, W, None, 1.6); pr([(-90, s*8), (-98, s*38), (-93, s*38), (-84, s*8)], Z+1.2, Z+2.8, '#93a1b4', None, .4)
    eje([(b, a) for a, b in PF], gloss(), G, 56, 0, Z, -98)
    piel(-86, 42, -.36, .36, lambda x: franja(min(1, max(0, (x+86)/128)))); [piel(-86, 42, s*.36-.035, s*.36+.035, '#f6f9fc', e=.5, k=3) for s in (-1, 1)]
    for x in (-58, -34, -8, 18, 40): ju([(x, math.sin(a)*(rad(x)+.1), Z+math.cos(a)*(rad(x)+.1)) for a in np.linspace(-1.5, 1.5, 21)], '#8c99ab', .35)
    for s in (-1, 1): [B(vidrio(), True).add((ball(1, 10)[0]*np.array([1.5, .95, 1.2])+np.array([x, s*math.sin(.82)*rad(x), Z+math.cos(.82)*rad(x)]), ball(1, 10)[1]), '#16233c') for x in range(-50, 40, 5)]
    piel(47, 57, -.95, .95, '#0f1b33', vidrio(), 12, 24, .5); [ju([(46.6, math.sin(a)*(rad(46.6)+.8), Z+math.cos(a)*(rad(46.6)+.8)), (57.4, math.sin(a)*(rad(57.4)+.8), Z+math.cos(a)*(rad(57.4)+.8))], '#dfe6ee', .6) for a in (-.95, -.34, .34, .95)]
    B(gloss()).add(tr(prism([(-58, 0), (-86, 30), (-100, 30), (-92, 0)], -1.9, 1.9, 1), 0, 0, Z+9, tilt=('X', math.pi/2)), franja(.1)); B(glow(7), True).add(tr(ball(2.2, 10), -4, 0, Z+14.8), '#ff5040')
def rueda(x, y): B(cloth(), True).add(tr(lathe([(0, -7), (15, -7), (17, -5), (17, 5), (15, 7), (0, 7)], 30), x, y, 17, tilt=('X', math.pi/2)), '#1c2129'); [B(cloth()).add(tr(cbox(3, 14, 2, .5), x+math.sin(a)*17, y, 16+math.cos(a)*17), '#2c333e') for a in np.linspace(-1.2, 1.2, 8)]
def carrito():   # abierto por arriba para que se vea a quien conduce: chapa blanca, morro redondo, banco azul acolchado, volante y bolsa de palos detrás
    [rueda(x, y) for x in (-52, 56) for y in (-52, 52)]
    prr([(-88, -46), (70, -46), (88, -38), (96, -18), (96, 18), (88, 38), (70, 46), (-88, 46), (-94, 36), (-94, -36)], 10, 26, '#ccd5e0', None, 6); prr([(-72, -36), (42, -36), (42, 36), (-72, 36)], 25, 27, '#8a94a3', cloth(), .6); [cj(-34, 38, 2, 1.4, '#6b7585', cloth(), .4, 27, y) for y in range(-30, 31, 10)]
    for s in (-1, 1): cj(-78, 48, 11, 24, '#dde4ec', None, 4.6, 16, s*43); prr([(30, s*38), (76, s*38), (82, s*50), (74, s*58), (38, s*58), (28, s*50)], 26, 40, '#dde4ec', None, 6); prr([(-78, s*40), (-30, s*40), (-24, s*50), (-32, s*58), (-74, s*58), (-82, s*50)], 26, 40, '#dde4ec', None, 6); cj(-22, 28, 2.4, 1.6, '#3aa86a', None, .5, 40, s*43)
    prr([(44, -40), (70, -40), (90, -30), (94, 0), (90, 30), (70, 40), (44, 40)], 24, 44, '#dde4ec', None, 8); prr([(52, -8), (88, -6), (88, 6), (52, 8)], 43, 45.4, '#3aa86a', None, .8)
    for s in (-1, 1): eje([(0, 0), (7, 0), (8, 3), (7.4, 6)], laton(), '#d9dfe7', 24, s*27, 36, 86); B(glow(5), True).add(tr(cyl(5.6, 1, 20, .3), 92.6, s*27, 36, tilt=('Y', math.pi/2)), '#ffe9a0')
    B(vidrio()).add(tr(cbox(3, 74, 20, 1), 45, 0, 42), '#9fd2ea'); B(metal(), True).add(tube([(45, -38, 38), (43, -37, 64), (43, 37, 64), (45, 38, 38)], 2.2, 10), '#cfd7e1')
    cj(-64, -30, 70, 15, '#234a9c', cloth(), 6, 24); cj(-76, -62, 72, 34, '#2d5bb8', cloth(), 5, 24); [cj(-60, -33, 1.6, 1.6, '#17346f', cloth(), .4, 38.4, y) for y in (-17, 0, 17)]; [cj(-74, -64, 1.6, 1.6, '#17346f', cloth(), .4, 57.4, y) for y in (-17, 0, 17)]
    B(cloth(), True).add(tr(torus(12, 2.2, 30, 8), 30, -16, 50, tilt=('Y', -.5)), '#1c2129'); [B(metal()).add(tr(cbox(22, 2.4, 1.6, .5), 30, -16, 49, rot=a, tilt=('Y', -.5)), '#8d98a8') for a in (0, math.pi/2)]
    for y, c in ((-18, '#d8432f'), (16, '#2f9e5e')):   # bolsas de palos
        B(cloth(), True).add(tr(lathe([(0, 0), (11, 0), (12.5, 4), (12, 26), (13, 28), (13, 31), (10, 31), (10, 22), (0, 22)], 26), -86, y, 26), c); B(cloth(), True).add(tr(torus(12.8, 1.5, 28, 7), -86, y, 40), '#f3efe2')
        for a, k in ((.3, '#e9edf2'), (1.7, '#caa04a'), (2.9, '#e9edf2'), (4.2, '#3a4452'), (5.3, '#e9edf2')): X, Y = -86+math.cos(a)*6, y+math.sin(a)*6; B(metal(), True).add(tube([(X, Y, 48), (X+math.cos(a)*3, Y+math.sin(a)*3, 66)], .9, 7), '#aeb8c4'); B(metal(), True).add((np.asarray(ball(1, 14)[0])*[5, 3, 2.6]+[X+math.cos(a)*4, Y+math.sin(a)*4, 67], ball(1, 14)[1]), k)
def bomba():   # panzuda, con aletas, banda de colores y morro rojo
    eje(suaviza([(3, 0), (12, 14), (25, 44), (31, 76), (29, 104), (20, 126), (0, 140)], 34), gloss(), '#46566c', 40, 0, 40, -56); eje([(30.8, 0), (31.4, 1), (31.4, 11), (30.6, 12)], gloss(), '#25c9b8', 40, 0, 40, 16); eje([(29.6, 0), (30, 1), (28.4, 9), (27.4, 10)], gloss(), '#ffc63a', 40, 0, 40, 32); eje(suaviza([(22.4, 0), (15, 9), (0, 16)], 12), gloss(), '#e24432', 36, 0, 40, 70)
    for a in range(4): B(metal()).add(tr(prism([(-16, 6), (-52, 44), (-78, 44), (-64, 0)], -2, 2, .8), 0, 0, 40, tilt=('X', a*math.pi/2+math.pi/4)), '#d8432f')
    eje([(34, 0), (36, 1), (36, 13), (34, 14), (31, 13), (31, 1)], metal(), '#8894a6', 40, 0, 40, -78); [B(metal(), True).add(tr(ball(1.8, 8), x, y, z), '#aab6c6') for x, y, z in ((0, -18, 62), (0, 18, 62), (-20, 0, 60))]
def piezas(out):
    for i, f in enumerate((avion, carrito, bomba)): seed(7+i); grupo(f, 110+i*220+(12 if i == 0 else 0), 110)
    shoot(out, 0, 0, 660, 220, float(os.environ.get('ESC', 2)), 40, alpha=True, expo=-.55)
if __name__ == '__main__': correr('vehiculos', [], {'piezas': piezas})
