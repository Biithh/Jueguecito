"""Vehículos de habilidad vistos desde arriba y mirando a la derecha, en celdas de 220: avión de pasajeros, carrito de golf descapotado y bomba (js/99-copilot.js, js/31-arrendajo.js). Diseño propio.
python vehiculos.py salida.png piezas"""
from mapa import *
from armas import eje
def laton(): return mat('laton', .28, metal=.3, noise=.06, ao=.6, coat=.7)
def vidrio(): return mat('vidrioV', .06, metal=.1, coat=1)
def cj(x0, x1, w, h, col, m=None, b=1.6, z=4, y=0): B(m or gloss()).add(tr(cbox(x1-x0, w, h, b), (x0+x1)/2, y, z), col)
def pr(P_, z0, z1, col, m=None, b=1.6): B(m or gloss()).add(prism(Polygon(P_), z0, z1, b), col)
def franja(v): C = [(0, '#8b5cf6'), (.3, '#2f8df0'), (.55, '#22c9b8'), (.8, '#ffc63a'), (1, '#ff6a4d')]; i = max(k for k in range(4) if v >= C[k][0]); a, b = C[i], C[i+1]; t = min(1, (v-a[0])/(b[0]-a[0])); h = lambda c: np.array([int(c[j:j+2], 16) for j in (1, 3, 5)]); return '#%02x%02x%02x' % tuple(int(q) for q in h(a[1])*(1-t)+h(b[1])*t)
def avion():
    G = '#eef2f7'; Z = 40
    for s in (-1, 1):   # alas en flecha con punta doblada, alerones, luz de posición y motor colgado
        pr([(24, s*8), (-20, s*92), (-22, s*98), (-37, s*98), (-36, s*90), (-14, s*8)], Z-6, Z-1, '#c9d3df', None, 1.4); pr([(20, s*10), (-19, s*86), (-24, s*86), (8, s*10)], Z-1.4, Z-.4, '#e6ecf3', None, .3)
        [pr([(-15.6-22*u-1, s*(8+84*u)), (-15.6-22*v-1, s*(8+84*v)), (-9-23*v, s*(8+84*v)), (-9-23*u, s*(8+84*u))], Z-1.2, Z+.4, '#a9b6c6', None, .3) for u, v in ((.12, .42), (.46, .74), (.78, .94))]
        pr([(-20, s*95), (-39, s*95), (-43, s*99), (-24, s*99)], Z-4, Z+8, franja(.1 if s < 0 else .9), None, .8); B(glow(6), True).add(tr(ball(1.8, 8), -19, s*96, Z), '#ff4a4a' if s < 0 else '#4aff8a')
        eje([(5.4, 0), (7.2, 3), (8, 10), (7.6, 22), (6.2, 26)], gloss(), G, 26, s*41, Z-7, -8); eje([(8.2, 0), (8.4, 1.4), (8.2, 4), (6.4, 4.2), (5.4, 2), (2, 3), (0, 5)], metal(), '#4b5666', 26, s*41, Z-7, 17); eje([(5.6, 0), (4, 5), (1, 9)], metal(), '#39424e', 20, s*41, Z-7, -13); eje([(8.2, 0), (8.2, 3)], gloss(), franja(.35), 26, s*41, Z-7, 6)
        pr([(-66, s*3), (-86, s*34), (-88, s*37), (-97, s*37), (-88, s*3)], Z-2, Z+2, '#c9d3df', None, 1); pr([(-88, s*5), (-96, s*35), (-93, s*35), (-83, s*5)], Z+1.6, Z+2.6, '#a9b6c6', None, .3)
    eje([(1.5, 0), (5, 14), (9.6, 34), (11.6, 56), (11.8, 128), (11, 142), (8.4, 154), (4.6, 161), (0, 164)], gloss(), G, 40, 0, Z, -98)
    for i in range(44): v = i/43; x = -80+v*122; r = 11.8 if x > -42 else 3.2+(x+98)/56*8.4; B(gloss()).add(tr(cbox(3.1, 6.4, 1.6, .2), x, 0, Z+r-1), franja(v))
    for s in (-1, 1): [B(vidrio()).add(tr(cbox(2.4, 1.5, 2.2, .4), x, s*8.7, Z+6.6), '#1a2740') for x in range(-52, 42, 5)]
    pr([(48, -7.4), (55, -5.6), (58, 0), (55, 5.6), (48, 7.4), (50, 0)], Z+4, Z+9.4, '#12203a', vidrio(), 1.4); B(gloss()).add(tr(cbox(.9, 13, 1, .2), 52.6, 0, Z+9), '#e6ecf3')
    B(gloss()).add(tr(prism([(-60, 0), (-84, 26), (-97, 26), (-90, 0)], -1.6, 1.6, .8), 0, 0, Z+8, tilt=('X', math.pi/2)), franja(.12)); B(glow(7), True).add(tr(ball(2, 8), -4, 0, Z+12.6), '#ff5040')
def rueda(x, y): B(cloth(), True).add(tr(lathe([(0, -7), (15, -7), (17, -5), (17, 5), (15, 7), (0, 7)], 30), x, y, 17, tilt=('X', math.pi/2)), '#1c2129'); [B(cloth()).add(tr(cbox(3, 14, 2, .5), x+math.sin(a)*17, y, 16+math.cos(a)*17), '#2c333e') for a in np.linspace(-1.2, 1.2, 8)]
def carrito():   # abierto por arriba para que se vea a quien conduce: chapa blanca, morro redondo, banco azul acolchado, volante y bolsa de palos detrás
    [rueda(x, y) for x in (-52, 56) for y in (-52, 52)]
    pr([(-88, -46), (70, -46), (88, -38), (96, -18), (96, 18), (88, 38), (70, 46), (-88, 46), (-94, 36), (-94, -36)], 10, 26, '#e9eef4', None, 6); pr([(-72, -36), (42, -36), (42, 36), (-72, 36)], 25, 27, '#8a94a3', cloth(), .6); [cj(-34, 38, 2, 1.4, '#6b7585', cloth(), .4, 27, y) for y in range(-30, 31, 10)]
    for s in (-1, 1): cj(-78, 48, 11, 24, '#f6f8fb', None, 4.6, 16, s*43); pr([(30, s*38), (76, s*38), (82, s*50), (74, s*58), (38, s*58), (28, s*50)], 26, 40, '#f6f8fb', None, 6); pr([(-78, s*40), (-30, s*40), (-24, s*50), (-32, s*58), (-74, s*58), (-82, s*50)], 26, 40, '#f6f8fb', None, 6); cj(-22, 28, 2.4, 1.6, '#3aa86a', None, .5, 40, s*43)
    pr([(44, -40), (70, -40), (90, -30), (94, 0), (90, 30), (70, 40), (44, 40)], 24, 44, '#f6f8fb', None, 8); pr([(52, -8), (88, -6), (88, 6), (52, 8)], 43, 45.4, '#3aa86a', None, .8)
    for s in (-1, 1): eje([(0, 0), (7, 0), (8, 3), (7.4, 6)], laton(), '#d9dfe7', 24, s*27, 36, 86); B(glow(5), True).add(tr(cyl(5.6, 1, 20, .3), 92.6, s*27, 36, tilt=('Y', math.pi/2)), '#ffe9a0')
    B(vidrio()).add(tr(cbox(3, 74, 20, 1), 45, 0, 42), '#9fd2ea'); B(metal(), True).add(tube([(45, -38, 38), (43, -37, 64), (43, 37, 64), (45, 38, 38)], 2.2, 10), '#cfd7e1')
    cj(-64, -30, 70, 15, '#234a9c', cloth(), 6, 24); cj(-76, -62, 72, 34, '#2d5bb8', cloth(), 5, 24); [cj(-60, -33, 1.6, 1.6, '#17346f', cloth(), .4, 38.4, y) for y in (-17, 0, 17)]; [cj(-74, -64, 1.6, 1.6, '#17346f', cloth(), .4, 57.4, y) for y in (-17, 0, 17)]
    B(cloth(), True).add(tr(torus(12, 2.2, 30, 8), 30, -16, 50, tilt=('Y', -.5)), '#1c2129'); [B(metal()).add(tr(cbox(22, 2.4, 1.6, .5), 30, -16, 49, rot=a, tilt=('Y', -.5)), '#8d98a8') for a in (0, math.pi/2)]
    for y, c in ((-18, '#d8432f'), (16, '#2f9e5e')):   # bolsas de palos
        B(cloth(), True).add(tr(lathe([(0, 0), (11, 0), (12.5, 4), (12, 26), (13, 28), (13, 31), (10, 31), (10, 22), (0, 22)], 26), -86, y, 26), c); B(cloth(), True).add(tr(torus(12.8, 1.5, 28, 7), -86, y, 40), '#f3efe2')
        for a, k in ((.3, '#e9edf2'), (1.7, '#caa04a'), (2.9, '#e9edf2'), (4.2, '#3a4452'), (5.3, '#e9edf2')): X, Y = -86+math.cos(a)*6, y+math.sin(a)*6; B(metal(), True).add(tube([(X, Y, 48), (X+math.cos(a)*3, Y+math.sin(a)*3, 66)], .9, 7), '#aeb8c4'); B(metal(), True).add((np.asarray(ball(1, 14)[0])*[5, 3, 2.6]+[X+math.cos(a)*4, Y+math.sin(a)*4, 67], ball(1, 14)[1]), k)
def bomba():   # panzuda, con aletas, banda de colores y morro rojo
    eje([(3, 0), (12, 14), (25, 44), (31, 76), (29, 104), (20, 128), (0, 140)], gloss(), '#46566c', 40, 0, 40, -56); eje([(30.8, 0), (31.4, 1), (31.4, 11), (30.6, 12)], gloss(), '#25c9b8', 40, 0, 40, 16); eje([(29.6, 0), (30, 1), (28.4, 9), (27.4, 10)], gloss(), '#ffc63a', 40, 0, 40, 32); eje([(22, 0), (14, 8), (0, 16)], gloss(), '#e24432', 36, 0, 40, 70)
    for a in range(4): B(metal()).add(tr(prism([(-16, 6), (-52, 44), (-78, 44), (-64, 0)], -2, 2, .8), 0, 0, 40, tilt=('X', a*math.pi/2+math.pi/4)), '#d8432f')
    eje([(34, 0), (36, 1), (36, 13), (34, 14), (31, 13), (31, 1)], metal(), '#8894a6', 40, 0, 40, -78); [B(metal(), True).add(tr(ball(1.8, 8), x, y, z), '#aab6c6') for x, y, z in ((0, -18, 62), (0, 18, 62), (-20, 0, 60))]
def piezas(out):
    for i, f in enumerate((avion, carrito, bomba)): seed(7+i); grupo(f, 110+i*220+(12 if i == 0 else 0), 110)
    shoot(out, 0, 0, 660, 220, float(os.environ.get('ESC', 2)), 40, alpha=True, expo=-.1)
if __name__ == '__main__': correr('vehiculos', [], {'piezas': piezas})
