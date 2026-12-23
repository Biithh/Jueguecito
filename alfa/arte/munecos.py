"""Muñecos de la zona de pruebas vistos desde arriba, en celdas de 150: espantapájaros, tirador con cañoncito de madera (dispara hacia abajo) y paciente vendado para las curas (js/05-base.js, js/14-aspecto.js). Diseño propio.
python munecos.py salida.png piezas"""
from mapa import *
from armas import eje
def laton(): return mat('laton', .28, metal=.3, noise=.06, ao=.6, coat=.7)
def E(x, y, z, rx, ry, rz, col, m=None, n=26, rot=0): g = ball(1, n); B(m or cloth(), True).add(tr((np.asarray(g[0])*[rx, ry, rz], g[1]), x, y, z, rot=rot), col)
def paja(x, y, z, a, L, w=1.5, cae=3): c = pick(['#f4d26a', '#e0b244', '#c8952f', '#ffe392', '#b07f26'], .06); B(cloth()).add(tube([(x, y, z), (x+math.cos(a)*L*.5, y+math.sin(a)*L*.5, z+cae*.3), (x+math.cos(a)*L, y+math.sin(a)*L, z-cae)], w, 5, w*.35), c)
def manojo(x, a, n=30):   # mano de paja que asoma por la manga, atada con cuerda
    for i in range(n): b = a+RNG.uniform(-.5, .5); paja(x, RNG.uniform(-4, 4), 20+RNG.uniform(-3, 4), b, RNG.uniform(13, 21), 1.3)
    B(cloth(), True).add(tr(torus(5.6, 1.6, 20, 7), x-math.cos(a)*1, 0, 20, rot=math.pi/2, tilt=('X', math.pi/2)), '#7a4e24')
def saco(col, col2, m=None):   # travesaño, mangas y torso de saco cosido
    B(wood()).add(tr(cbox(104, 8, 7, 1.6), 0, 0, 13), '#8a5a2e'); [E(s*27, 0, 20, 15, 11, 9, col, m) for s in (-1, 1)]; E(0, 1, 20, 24, 17, 13, col, m)
    for s in (-1, 1): B(cloth(), True).add(tr(torus(10.6, 1.3, 26, 6), s*22, 0, 20, rot=math.pi/2, tilt=('X', math.pi/2)), col2)
def sombrero(cinta):   # ala de paja trenzada por capas y copa redonda
    B(cloth(), True).add(tr(lathe([(0, 0), (23, 0), (25, 1.5), (23, 3.4), (12, 5), (0, 5)], 44), 0, 0, 36), '#d9ab42')
    for r, k, L in ((14, 40, 13), (9, 30, 11)):
        for i in range(k): a = i*TAU/k+RNG.uniform(-.05, .05); paja(math.cos(a)*r, math.sin(a)*r, 41.6 if r > 10 else 42.6, a, L+RNG.uniform(-1.5, 3), 1.5, 2.4)
    [B(cloth(), True).add(tr(torus(q, .9, 50, 6), 0, 0, 43.2-(q-12)*.12), '#a87625') for q in (15.5, 20)]
    B(cloth(), True).add(tr(lathe([(11.6, 0), (11.8, 5), (10.4, 9), (6, 11.6), (0, 12.4)], 36), 0, 0, 41), '#f0cc63'); B(gloss(), True).add(tr(lathe([(13.6, 0), (14, 1), (13.4, 4.6), (12, 5.6)], 36), 0, 0, 42.4), cinta)
    for i in range(5): B(cloth(), True).add(tr(torus(2+i*1.7, .4, 30, 6), 0, 0, 53.4-(i*.5)**2*.55), '#d2a03a')
def panuelo(c): B(cloth()).add(prism(Polygon([(-17, 9), (0, 15), (17, 9), (21, 25), (9, 21), (1, 30), (-8, 21), (-20, 24)]), 24, 33, 2.4), c); [B(cloth(), True).add(tr(ball(1.3, 8), x, y, 33.4), '#fff1d0') for x, y in ((-12, 18), (-3, 22), (6, 18), (14, 18))]
def espanta(): seed(3); saco('#dcc08a', '#8a6430'); manojo(42, 0); manojo(-42, math.pi); B(cloth()).add(prism(Polygon([(-20, -13), (-9, -16), (-8, -5), (-19, -4)]), 26, 31, 1), '#5f86b0'); panuelo('#c93a34'); sombrero('#c93a34')
def tirador():
    seed(4); saco('#a9b8c8', '#5a6c80'); manojo(42, 0); manojo(-42, math.pi); panuelo('#3b74bd')
    for s in (-1, 1): B(wood()).add(tr(cbox(5, 26, 9, 1.4), s*8, 30, 10), '#7a4c26'); B(wood(), True).add(tr(cyl(8, 4, 24, 1), s*12.4, 38, 14, tilt=('Y', math.pi/2)), '#9a6432')
    eje_y(0, 20, [(6, 0), (7.4, 3), (7, 14), (6, 30), (7.6, 34), (7.6, 39), (5.4, 39)], '#8a5a30', 20); [eje_y(0, y, [(7.4, 0), (8.4, 1), (8.4, 3), (7.4, 4)], '#e2ab3c', 20, laton()) for y in (30, 41, 53)]; eje_y(0, 58.6, [(5, 0), (4.8, .6)], '#120d08', 20); sombrero('#3b74bd')
def eje_y(x, y, P_, c, z, m=None): V, F = lathe(P_, 26); B(m or wood(), True).add(tr((V, F), x, y, z, tilt=('X', -math.pi/2)), c)
def cruz(x, y, z, a, b): B(gloss()).add(tr(cbox(a*2, b*2, 1.6, .4), x, y, z), '#e23d3a'); [B(gloss()).add(tr(cbox(b*2, a-b, 1.6, .4), x, y+s*(a+b)/2, z), '#e23d3a') for s in (-1, 1)]
def paciente():   # en una camilla de lona: cabeza vendada con parche, brazo en cabestrillo y manta con cruz
    seed(5); [B(wood()).add(tr(cbox(6, 116, 6, 1.6), s*26, 4, 6), '#96622f') for s in (-1, 1)]; [B(wood()).add(tr(cbox(58, 5, 5, 1.4), 0, y, 5), '#7a4c26') for y in (-42, 48)]; B(cloth()).add(tr(cbox(50, 96, 5, 2), 0, 3, 8), '#e8e2d0'); [B(cloth()).add(tr(cbox(50.6, 1.4, 1, .3), 0, y, 13), '#c9c0a8') for y in range(-38, 50, 11)]
    E(0, -32, 17, 21, 12, 7, '#ffffff'); E(0, 4, 20, 20, 24, 10, '#dcc08a')
    B(cloth()).add(tr(cbox(46, 46, 12, 5), 0, 27, 13), '#4a8fd6'); B(cloth()).add(tr(cbox(47, 9, 13, 3), 0, 6, 13), '#f4f7fb'); [B(gloss()).add(tr(cbox(*w, 1.6, .5), 0, 30, 25), c) for w, c in (((26, 26), '#f4f7fb'),)]; cruz(0, 30, 26.6, 9, 3.4)
    E(-19, 4, 22, 7, 14, 6, '#dcc08a', rot=.3); E(13, 4, 26, 15, 6.4, 6, '#f7f4ea', rot=-.35); [B(cloth(), True).add(tr(torus(6.4, 1, 18, 6), 6+i*5, 6.4-i*1.8, 26, rot=math.pi/2-.35, tilt=('X', math.pi/2)), '#d8d2c0') for i in range(4)]
    E(0, -27, 31, 16.5, 16.5, 14, '#e2c793')
    for i in range(16): a = RNG.uniform(-.9, .9)-math.pi/2; paja(math.cos(a)*9, -27+math.sin(a)*9, 40, a, RNG.uniform(10, 15), 1.5, 5)
    for k, (dy, t) in enumerate(((0, .10), (4.6, -.12))): B(cloth(), True).add(tr(torus(16.4, 2.8, 44, 8), 0, -27+dy, 32, rot=t, tilt=('X', math.pi/2-.55)), ['#ffffff', '#ece7d8'][k])
    B(gloss()).add(tr(cbox(11, 11, 1.6, .5), 6, -23, 46), '#ffffff'); cruz(6, -23, 47.6, 4.2, 1.5)
def piezas(out):
    for i, f in enumerate((espanta, tirador, paciente)): grupo(f, 75+i*150, 75)
    shoot(out, 0, 0, 450, 150, float(os.environ.get('ESC', 2.4)), 40, alpha=True, expo=-.2)
if __name__ == '__main__': correr('munecos', [], {'piezas': piezas})
