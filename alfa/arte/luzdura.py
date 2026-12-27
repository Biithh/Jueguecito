"""Construcciones de luz sólida de Linterna Verde vistas desde arriba (mirando a la derecha), 16 celdas de 120: cabeza y mango del martillo, puño, guante, sierra, misil, trípode, torreta, coche, cañón, imán, cruz, empuñadura,
hoja, farol y bloque de muro. Cuerpo de cristal verde con luz dentro y cantos encendidos. Diseño propio. python luzdura.py salida.png piezas"""
from vehiculos import *
from shapely.geometry import Point, box as sbx
from shapely.ops import unary_union
OSC, MED, CLA, FIL = '#02371c', '#067a3a', '#17b25f', '#9dffc8'
def cr(): return mat('luzV', .16, noise=.10, nscale=.06, ao=.75, emit=.26, coat=1, spec=.6)
def hondo(): return mat('luzH', .4, noise=.12, nscale=.08, ao=.85, emit=.1, coat=.4)
def fil(): return glow(4)
def cil(r0, r1, h, b, x, y, z): return tr(lathe([(0, 0), (r0-b*.5, 0), (r0, b), (r1, h-b), (r1-b*.5, h), (0, h)], 32), x, y, z, tilt=('Y', math.pi/2))   # cilindro tumbado que crece hacia +x
def an(P_): return list(P_.exterior.coords) if hasattr(P_, 'exterior') else list(P_)+[P_[0]]
def borde(P_, z, r=.8, col=FIL): B(fil(), True).add(tube([(x, y, z) for x, y in an(P_)], r, 8), col)
def bl(P_, z0, z1, col=MED, b=1.6, f=.7, m=None):   # pieza de luz con el canto encendido un poco por dentro
    G = P_ if hasattr(P_, 'geoms') or hasattr(P_, 'exterior') else Polygon(P_); slab(G, z0, z1, col, m or cr(), b)
    if f:
        q = G.buffer(-b*.9); [borde(p, z1+.2, f) for p in (q.geoms if hasattr(q, 'geoms') else [q]) if not p.is_empty]; [borde(list(h.coords)[:-1], z1+.2, f) for p in (q.geoms if hasattr(q, 'geoms') else [q]) for h in p.interiors]
def caja(x0, y0, x1, y1, r=2): return sbx(x0+r, y0+r, x1-r, y1-r).buffer(r)
def talla(P_, z0, z1, d, col, col2):   # bloque tallado como una gema: base oscura, cuatro faldones y mesa clara
    G = Polygon(P_) if isinstance(P_, list) else P_; n = 18
    for i in range(n): slab(G.buffer(-d*i/n, join_style=2), z0+(z1-z0)*i/n, z0+(z1-z0)*(i+1)/n, mix(col, col2, (i/(n-1))**1.6), cr(), .15)
    borde(G.buffer(-d*.96, join_style=2), z1+.2, .75)
def cabeza():   # local 96 × 156: martillo de guerra tallado en luz, con el corazón encendido
    oc = lambda w, a, b, c: Polygon([(-w+c, a), (w-c, a), (w, a+c), (w, b-c), (w-c, b), (-w+c, b), (-w, b-c), (-w, a+c)])
    HO, ME = '#04743a', '#0fa653'; talla(oc(35, -58, 58, 6), 2, 40, 10, HO, ME); talla(oc(40, -38, 38, 10), 6, 56, 12, HO, '#2fd67c')
    for s in (-1, 1):
        talla(oc(48, *sorted((s*47, s*78)), 8), 0, 70, 12, HO, '#46e890'); bl(oc(41, *sorted((s*38, s*46)), 3), 20, 60, '#035026', 2, 0); borde(oc(38, *sorted((s*40, s*44)), 1.5), 60.6, .9)
        [B(cr()).add(tr(lathe([(0, 0), (5.5, 1), (3.4, 5), (0, 8)], 6), x, s*62.5, 69), '#d6ffe6') for x in (-24, 0, 24)]; [B(fil(), True).add(tube([(s2*30, s*20, 56.6), (s2*22, s*31, 56.6), (s2*10, s*31, 56.6)], .7, 6), FIL) for s2 in (-1, 1)]
    bl(Point(0, 0).buffer(25, 8), 50, 60, '#012312', 2.5, 1.2); B(glow(1.5), True).add(tr(lathe([(0, 0), (20, 0), (19, 4), (12, 9), (0, 11)], 8), 0, 0, 58), '#19c76a')
    B(fil(), True).add(tr(torus(20.5, .8, 40, 6), 0, 0, 61), FIL)
def mango():   # local 130 × 20, se estira
    B(cr(), True).add(cil(8, 8, 128, 1, -64, 0, 12), MED)
    for x in range(-56, 60, 14): B(hondo(), True).add(tr(torus(8.2, 1.7, 28, 8), x, 0, 12, tilt=('Y', math.pi/2)), OSC); B(fil(), True).add(tr(torus(8.5, .55, 28, 6), x+7, 0, 12, tilt=('Y', math.pi/2)), FIL)
def puno():   # local 23 × 21
    bl(caja(-8, -9, 6, 9, 4), 0, 14, MED, 3, .3)
    for k in (-6.6, -2.2, 2.2, 6.6): B(cr(), True).add(tr(ball(1, 24), 5.6, k, 9, s=(4.4, 2.45, 6)), MED); B(cr(), True).add(tr(ball(1, 20), 0, k, 13.4, s=(4.4, 2, 2.4)), MED); B(fil(), True).add(tube([(8.4, k-1.2, 12.4), (9.6, k, 11.6), (8.4, k+1.2, 12.4)], .22, 6), FIL)
    B(cr(), True).add(tr(ball(1, 24), .6, -9.2, 10, s=(5.6, 2.3, 2.8), rot=.12), CLA); bl(caja(-15, -6.4, -7, 6.4, 2), 1, 11, OSC, 1.4, .3); bl(caja(-13, -7.2, -10.4, 7.2, 1), 2, 13, CLA, .8, .2)
def guante():
    B(cr(), True).add(tr(ball(1, 40), 3, 0, 12, s=(15, 13, 12)), MED); B(cr(), True).add(tr(ball(1, 32), -1, -12, 13, s=(8.4, 4.6, 6), rot=-.3), CLA); bl(caja(-21, -9, -9, 9, 3), 2, 18, OSC, 2, .4)
    for x in (-18, -13): bl(caja(x-1.1, -9.8, x+1.1, 9.8, 1), 3, 19.4, CLA, .7, .2)
    B(fil(), True).add(tube([(-4, -7, 21.4), (0, -3, 24), (1, 0, 24.4), (0, 3, 24), (-4, 7, 21.4)], .36, 6), FIL); B(fil(), True).add(tube([(12, -8, 18), (15.4, -4, 18), (16.4, 0, 18), (15.4, 4, 18), (12, 8, 18)], .36, 6), FIL)
def sierra():
    P_ = []
    for i in range(20):
        a0, a1 = i/20*TAU, (i+.75)/20*TAU; P_ += [(math.cos(a0)*36, math.sin(a0)*36), (math.cos(a1-.1)*46, math.sin(a1-.1)*46), (math.cos(a1)*47, math.sin(a1)*47), (math.cos(a1+.03)*36, math.sin(a1+.03)*36)]
    H = unary_union([Point(0, 0).buffer(8, 30)]+[Point(math.cos(k*TAU/3)*23, math.sin(k*TAU/3)*23).buffer(6.4, 30) for k in range(3)])
    bl(Polygon(P_).buffer(0).difference(H), 0, 7, MED, 1.3, .5); bl(Point(0, 0).buffer(33.5, 60).difference(Point(0, 0).buffer(31, 60)), 7, 9.4, CLA, .6, 0); bl(Point(0, 0).buffer(15, 40).difference(Point(0, 0).buffer(8, 30)), 6, 12, CLA, 1.4, .5)
def misil():
    B(cr(), True).add(tr(lathe([(0, -10), (3, -10), (3.6, -8), (3.7, 6), (2.6, 11), (1.2, 14.4), (0, 15.6)], 32), 0, 0, 6, tilt=('Y', math.pi/2)), MED)
    for x in (-7, 4): B(fil(), True).add(tr(torus(3.8, .32, 32, 6), x, 0, 6, tilt=('Y', math.pi/2)), FIL)
    for s in (-1, 1): bl([(-4, s*2.6), (-9, s*8.6), (-12.4, s*8.8), (-10.4, s*2.6)][::s], 4.6, 6.6, CLA, .5, .22)
    bl([(-3, -.5), (-11, -.5), (-11, .5), (-3, .5)], 8, 12, CLA, .3, 0); B(fil(), True).add(tr(ball(2.6, 16), -10.4, 0, 6), '#eafff4')
def tripode():
    for k in range(3):
        a = k*TAU/3+.52; grupo(lambda: (bl([(6, -3.2), (20, -2.2), (22.6, 0), (20, 2.2), (6, 3.2)], 1, 6, MED, 1, .3), B(cr(), True).add(tr(cyl(3.6, 3, 5, 1), 21, 0, 0), CLA)), rot=a)
    bl(Point(0, 0).buffer(12, 40), 2, 12, MED, 2, .5); bl(Point(0, 0).buffer(7, 30), 11, 15, OSC, 1, .4)
def cabezal():
    for s in (-1, 1):
        B(cr(), True).add(cil(2.3, 2.1, 20, .4, 3, s*4.3, 9), CLA); [B(cr(), True).add(tr(torus(2.4, .6, 24, 8), x, s*4.3, 9, tilt=('Y', math.pi/2)), OSC) for x in (12, 16)]; B(hondo(), True).add(cil(2.9, 2.9, 4, .5, 21, s*4.3, 9), MED); B(fil(), True).add(tr(torus(2.4, .4, 24, 6), 25.2, s*4.3, 9, tilt=('Y', math.pi/2)), FIL)
    bl(caja(-7, -8.4, 9, 8.4, 4), 2, 16, MED, 2.6, .45); bl(caja(-9.6, -5, -5, 5, 1.6), 4, 13, OSC, 1, .3); B(fil(), True).add(tr(ball(1.9, 16), 1, 0, 16), FIL)
def coche():
    for x in (-19, 19):
        for s in (-1, 1): B(hondo(), True).add(tr(cyl(6.6, 6.6, 6, 1.2), x, s*17-3, 6.6, tilt=('X', -math.pi/2)), '#06381f')
    bl([(-31, -11), (-28, -15), (-18, -16), (0, -15), (18, -16), (28, -14), (33, -6), (33, 6), (28, 14), (18, 16), (0, 15), (-18, 16), (-28, 15), (-31, 11)], 3, 15, MED, 3.4, .5)
    bl([(-22, -11.4), (-14, -12.6), (4, -12), (13, -9.6), (13, 9.6), (4, 12), (-14, 12.6), (-22, 11.4)], 14, 22, '#0a7a40', 3.6, .45); bl(caja(-15, -9, 3, 9, 3), 21.4, 24.4, MED, 1.2, .3)
    for s in (-1, 1): B(fil(), True).add(tr(ball(1, 16), 30.4, s*9.4, 12, s=(2.4, 2.8, 1.8)), '#efffF6'); B(fil()).add(tr(cbox(1.6, 5, 2, .4), -30.4, s*9, 11), '#8affc0'); bl([(3, s*15), (6, s*19.4), (9, s*19), (8.6, s*15)][::s], 13, 16, CLA, .5, 0)
    for s in (-1, 1): B(fil(), True).add(tube([(15, s*5, 15.4), (30, s*3.4, 13.6)], .36, 6), FIL)
def canon():
    for s in (-1, 1): B(cr(), True).add(tr(cyl(9, 9, 6, 1.4), -7, s*15.4-3, 9, tilt=('X', -math.pi/2)), OSC); B(fil(), True).add(tr(torus(8.6, .5, 32, 6), -7, s*18.6, 9, tilt=('X', math.pi/2)), FIL)
    B(cr(), True).add(tr(lathe([(0, -21), (2.6, -21), (4, -18), (3, -15), (8, -12.6), (10, -7), (9.4, 6), (7, 26), (9, 28), (9, 33), (6.4, 34), (5.4, 28), (0, 27)], 44), 0, 0, 14, tilt=('Y', math.pi/2)), MED)
    for x, r in ((-9, 10.1), (8, 9.3), (20, 7.9), (33, 8.9)): B(fil(), True).add(tr(torus(r, .5, 40, 6), x, 0, 14, tilt=('Y', math.pi/2)), FIL)
def iman():
    U = Point(0, 0).buffer(18, 60).difference(Point(0, 0).buffer(8.5, 40)).intersection(sbx(-20, -20, 0, 20)); bl(unary_union([U, sbx(-.1, -18, 9.6, -8.5), sbx(-.1, 8.5, 9.6, 18)]), 1, 10, MED, 1.6, .45)
    for s in (-1, 1): bl(sbx(10, min(s*8.5, s*18), 17, max(s*8.5, s*18)), 1, 10.6, '#d8ffe9', 1.4, .35)
def cruz(): C = unary_union([sbx(-5, -16, 5, 16), sbx(-16, -5, 16, 5)]).buffer(1).buffer(-2).buffer(1); bl(C, 0, 9, MED, 1.6, .5); bl(C.buffer(-2.7), 8.6, 10.6, '#e6fff1', .7, 0)
def empunadura():   # local -8…29
    B(cr(), True).add(cil(3, 3, 22, .4, 1, 0, 7), OSC); [B(cr(), True).add(tr(torus(3.1, .8, 24, 8), x, 0, 7, tilt=('Y', math.pi/2)), MED) for x in range(4, 22, 4)]; B(cr(), True).add(tr(ball(4.6, 24), -2.6, 0, 7), CLA)
    bl([(22, -15), (26, -14), (29, -7), (30, 0), (29, 7), (26, 14), (22, 15), (23.4, 6), (22.4, 0), (23.4, -6)], 2, 11, MED, 1.4, .4); B(fil(), True).add(tr(ball(2.3, 18), 26, 0, 10.4), FIL)
def hoja():   # local 100 × 20, se estira a lo largo
    slab(Polygon([(-50, -9), (28, -9.4), (50, 0), (28, 9.4), (-50, 9)]), 2, 7, MED, cr(), 2.6); bl([(-50, -2.6), (26, -2.4), (34, 0), (26, 2.4), (-50, 2.6)], 6.6, 8.2, OSC, .6, .3); borde([(-50, -8.4), (28, -8.8), (48.6, 0), (28, 8.8), (-50, 8.4)], 5, .7)
def farol():
    for s in (-1, 1): bl(caja(min(s*15, s*21), -6, max(s*15, s*21), 6, 1.6), 4, 14, MED, 1, .3)
    bl(Point(0, 0).buffer(17, 50), 0, 14, MED, 3, .5); bl(Point(0, 0).buffer(12.4, 40).difference(Point(0, 0).buffer(9.4, 40)), 13, 20, CLA, 1, .3); B(fil(), True).add(tr(ball(1, 24), 0, 0, 14, s=(8.6, 8.6, 4)), '#dcffec'); [bl(caja(min(s*9, s*15), -1.6, max(s*9, s*15), 1.6, .6), 13, 18, OSC, .5, 0) for s in (-1, 1)]
def bloque(): bl(caja(-13, -9, 13, 9, 1.8), 0, 12, MED, 2.2, .45); bl(caja(-9, -5.4, 9, 5.4, 1.2), 11.6, 13.4, OSC, .7, .25)
# celda: pieza, escala, centro en x (JS: GL_ART en 43-forjadora.js)
PIEZAS = [(cabeza, .7, 0), (mango, .85, 0), (puno, 4.6, -2.5), (guante, 2.8, -2), (sierra, 1.2, 0), (misil, 3.7, 1.6), (tripode, 2.4, 0), (cabezal, 3, 8), (coche, 1.62, 1), (canon, 1.85, 4), (iman, 2.9, 0), (cruz, 3.2, 0), (empunadura, 2.9, 11), (hoja, 1.1, 0), (farol, 2.4, 0), (bloque, 4, 0)]
def piezas(out):
    for i, (f, s, cx) in enumerate(PIEZAS):
        if os.environ.get('SOLO', str(i)) != str(i): continue
        seed(30+i); grupo(f, 60+(i % 4)*120-cx*s, 60+(i//4)*120, 0, 0, s)
    shoot(out, 0, 0, 480, 480, float(os.environ.get('ESC', 2.6)), int(os.environ.get('MU', 40)), alpha=True, expo=-.1)
if __name__ == '__main__': correr('luzdura', [], {'piezas': piezas})
