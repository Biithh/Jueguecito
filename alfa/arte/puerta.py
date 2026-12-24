"""Puerta mágica de Doraemon: cinco celdas de 100x150 (cerrada, cuatro aperturas) con marco, molduras, pomo y el más allá luminoso. python puerta.py salida.png piezas"""
from vehiculos import *
def laca(): return mat('lacaR', .2, noise=.05, nscale=.1, ao=.7, coat=1)
def oro(): return mat('oroP', .22, metal=.9, noise=.08, nscale=.1, ao=.5)
def caja(x0, y0, x1, y1): return shapely.geometry.box(x0, y0, x1, y1)
R1, R2, R3, ORO = '#c23a7c', '#e0588f', '#ee7fae', '#c9973a'
def puerta(ang):
    ext = caja(-37, -66, 37, 62).buffer(-4).buffer(4); hueco = caja(-27, -56, 27, 66)
    slab(caja(-44, 58, 44, 69).buffer(-3).buffer(3), 0, 7, '#9c2d63', laca(), 2)                       # umbral
    slab(ext.difference(hueco), 0, 15, R1, laca(), 2.6); slab(caja(-41, -70, 41, -60).buffer(-3).buffer(3), 0, 20, R2, laca(), 2.6)
    for s in (-1, 1): B(laca(), True).add(tube([(s*32, -57, 15.2), (s*32, 58, 15.2)], 1.5, 10), R3)
    c = math.cos(ang)
    if ang > .02:   # al otro lado: cielo claro
        slab(caja(-27, -56, 27, 60), -2, 0, '#dff4ff', glow(1.7), .2)
        for x, y, r in ((-8, -24, 10), (3, -28, 13), (14, -23, 9), (-14, 18, 8), (-5, 15, 10)): B(glow(2.6)).add(tr(cyl(r, .5, 28, .1), x, y, .4 + r*.02), '#ffffff')
    W = 54*c; X = -27; sx = max(.06, c)
    def hoja():   # la hoja gira sobre la bisagra izquierda: se estrecha y enseña el canto
        q = lambda a, b, u, v: caja(X+a*sx, b, X+u*sx, v)
        slab(q(0, -56, 54, 60), 4 + 26*math.sin(ang)*0, 11, R2, laca(), 1.4)
        for b, v in ((-48, -4), (4, 52)):
            P = q(7, b, 47, v)
            if W > 22: slab(P.difference(P.buffer(-3.2)), 10.6, 13.4, R3, laca(), 1.1); slab(P.buffer(-6.5), 10.6, 13, R3, laca(), 1.6)
        slab(caja(X+W-1.2, -56, X+W+2+6*math.sin(ang), 60), 2, 12.4, '#8f2458', laca(), 1)
        if W > 8: B(oro(), True).add(tr(lathe([(0, 0), (4.6, 0), (4.8, 1.6), (2, 2.6), (2, 4.4), (4.4, 6.4), (4.2, 9), (0, 10.4)], 28), X+W-7*sx, 2, 11), ORO)
        for y in (-42, 0, 44): B(oro(), True).add(tr(cyl(1.9, 9, 14, .4), X, y, 12, 0, 1), ORO)
    hoja()
def piezas(out):
    for i, a in enumerate((0, .55, .95, 1.22, 1.42)): seed(71+i); grupo(lambda: puerta(a), 50+i*100, 76)
    shoot(out, 0, 0, 500, 150, float(os.environ.get('ESC', 2)), int(os.environ.get('MU', 40)), alpha=True, expo=-.2)
if __name__ == '__main__': correr('puerta', [], {'piezas': piezas})
