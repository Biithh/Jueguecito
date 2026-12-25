"""Lo que se hace en la nieve de la base: muñeco grande, muñeco pequeño, trineo, fuerte con munición, bola a medio rodar y pala. Diseño propio.
python nieve_juegos.py salida.png [escala] → celdas de 150, seis en fila. Las posa nevada.py (juegos) sobre la foto de la base nevada."""
import bichos; bichos.U = 1
from bichos import *
NV = lambda: mat('nievej', .7, noise=.06, nscale=5, bump=.22, bscale=22, ao=.45)
N1, N2 = '#dfe9f6', '#eef4fd'
def bola(x, y, z, r, col=N1, sd=0):   # bola de nieve apretada a mano: algo abollada
    v, f = ball(r, 44); a = v/r; q = 1+.022*np.sin(a[:, 0]*5+sd)*np.cos(a[:, 1]*4+sd*2)+.016*np.sin(a[:, 2]*9+a[:, 0]*6+sd*3); B(NV(), True).add(tr((v*q[:, None], f), x, y, z), col)
def rama(P, r=1.7, dedos=1):
    T(P, r, '#5a3a20', wood(), r*.6, 8); x, y, z = P[-1]; a = math.atan2(P[-1][1]-P[-2][1], P[-1][0]-P[-2][0]); [T([(x, y, z), (x+math.cos(a+d)*8, y+math.sin(a+d)*8, z+2)], r*.55, '#5a3a20', wood(), .3, 6) for d in (-.6, .1, .7)[:3 if dedos else 0]]
def muneco(k=1, sombrero='chistera'):   # visto desde arriba, mirando hacia abajo (+y)
    bola(0, -3, 20, 27, N1, 1); bola(0, 1, 50, 19.5, N2, 2); bola(0, 5, 74, 14.5, '#f6f9ff', 3); cl = cloth(); c1, c2 = ('#d8303e', '#fff1e2') if sombrero == 'chistera' else ('#2f9a58', '#ffd84a')
    for s in (-1, 1): rama([(s*15, 2, 50), (s*28, -3, 56), (s*41, 5, 58)])
    [E(0, 19+i*.6, 57-i*8, 2, 1.6, 2, '#1c1a20', gloss(), n=12) for i in range(3)]
    B(cl, True).add(tr(tr(torus(14.6, 4, 40, 12), 0, 0, 0), 0, 4, 63), c1); [B(cl, True).add(tr(torus(14.6, 4.25, 6, 12)[0:2], 0, 4, 63), c1) for _ in ()]
    for i in range(6): a = i*TAU/6; T([(math.cos(a)*14.6+0, 4+math.sin(a)*14.6, 66.4), (math.cos(a+.3)*14.6, 4+math.sin(a+.3)*14.6, 66.4)], 2.4, c2, cl, n=8)
    P(Polygon([(6, 15), (14, 13), (22, 34), (14, 37)]), 58, 61, c1, cl, 1); P(Polygon([(17.4, 26), (19.4, 25.2), (21, 29), (12.8, 32), (11.4, 28.4)]), 60.6, 61.8, c2, cl, .4); [T([(14+i*2.6, 36-i*.9, 60), (15.4+i*2.6, 41-i*.9, 58)], .9, c2, cl, .5, 6) for i in range(4)]
    B(gloss(), True).add(tr(lathe([(3.1, 0), (2.5, 6), (.4, 17)], 14), 0, 18, 76, tilt=('X', -1.35)), '#ff8226'); [E(s*5.4, 16.4, 80, 1.9, 1.7, 1.9, '#15131a', gloss(), n=12) for s in (-1, 1)]
    if sombrero == 'chistera': B(cl, True).add(tr(lathe([(.1, 0), (18, 0), (18.6, 1.2), (18, 2.4), (11, 2.6), (10.6, 15), (9.6, 16.4), (.1, 16.6)], 40), -1, 2, 84, tilt=('X', .16)), '#2a2c3c'); B(cl, True).add(tr(torus(11, 1.7, 36, 8), -1, 1.5, 89, tilt=('X', .16)), '#d8303e'); E(-4, -3, 100.5, 7.5, 5.5, 2, '#f4f8ff', NV())
    else: B(metal(), True).add(tr(lathe([(.1, 16), (10, 16), (11, 15), (14, 1), (15.6, .6), (15.6, 0), (13.2, 0)], 40), 1, 3, 82, tilt=('Y', .2)), '#4d8fd8'); B(metal(), True).add(tr(torus(14.8, .9, 40, 8), 1, 3, 83, tilt=('Y', .2)), '#cfe2f6'); T([(-13, 3, 84), (-19, 16, 86), (0, 24, 87), (19, 16, 82), (15, 3, 80)], .7, '#d4dbe6', metal(), n=8); E(4, 1, 99, 5, 4, 1.4, '#f4f8ff', NV())
def P(pts, z0, z1, col, m, b=1.5): B(m).add(tr(prism(pts, 0, z1-z0, b), 0, 0, z0), col)
def trineo():   # de listones, con patines curvados, cojín atado y cuerda
    w = wood(); gl = gloss()
    for s in (-1, 1): T([(-50, s*17, 5), (-10, s*17, 4), (32, s*17, 5), (47, s*16.4, 11), (51, s*15, 20), (46, s*14, 26)], 3, '#c02c30', gl, 2.6, 10); [T([(x, s*17, 5), (x, s*15, 15)], 2.2, '#8a5628', w, n=8) for x in (-34, 0, 26)]
    [B(w).add(tr(cbox(8, 40, 4, 1), x, 0, 15), '#8a5628') for x in (-34, 0, 26)]; [B(w).add(tr(cbox(88-abs(i)*6, 7.6, 3.6, 1.2), -4, i*8.4, 20), jit(('#c98f4e', '#b97e40', '#d49c5c')[i % 3], .05)) for i in range(-2, 3)]
    T([(46, -14, 26), (48.5, 0, 27), (46, 14, 26)], 2.8, '#c02c30', gl, n=10); cl = cloth(); B(cl, True).add(tr((ball(1, 34)[0]*np.array([22, 16, 5.5]), ball(1, 34)[1]), -20, 0, 26), '#2f6db4'); [T([(-20+d, -17, 25), (-20+d*.9, 0, 31.6), (-20+d, 17, 25)], 1.3, '#ffd05a', cl, n=8) for d in (-10, 10)]
    T([(47, -8, 26), (60, -14, 12), (70, 2, 3), (62, 18, 2), (48, 30, 2), (30, 32, 2)], 1.3, '#e8d6ae', cl, n=8); [E(x, y, 23.4, a, b, 1.7, '#f2f7ff', NV(), rot=r) for x, y, a, b, r in ((-43, -12, 6, 4.5, .3), (-38, -15, 5, 3, 0), (10, 15, 9, 3, .1), (18, 13, 5, 3.4, -.3), (28, -9, 6, 2.6, .1))]
def fuerte():   # muro en arco de bloques de nieve, con almenas, banderín y un montón de bolas
    seed(77); R_ = 50
    for f, (n, r, z, h) in enumerate(((9, R_, 0, 15), (8, R_-1.5, 14, 13))):
        for i in range(n):
            if f and i in (2, 5): continue
            a = math.pi*(1.10+.80*(i+.5)/n); B(NV()).add(tr(cbox(19.4 if not f else 18, 17-f*3, h, 3.4), math.cos(a)*r*1.12, 28+math.sin(a)*r, z, rot=a+math.pi/2+RNG.uniform(-.05, .05)), jit(('#d6e2f1', '#e9f1fb')[f], .025))
    for x, y, z in ((-18, 20, 6), (-6, 24, 6), (6, 20, 6), (-12, 10, 6), (1, 9, 6), (-9, 17, 14.5), (1, 16, 14.5), (-4, 14, 22), (28, 26, 6), (36, 14, 5.4)): bola(x, y, z, 6.8*RNG.uniform(.92, 1.05), N2, x)
    T([(44, 6, 10), (46, 4, 44)], 1.5, '#8a5a30', wood(), n=8); cl = cloth(); q = [(0, -8), (11, -6.5), (22, -8.5), (32, -5.5), (25, 0), (32, 6), (22, 5.5), (11, 7), (0, 6)]; B(cl).add(tr(prism([(x, y) for x, y in q], 0, 1.6, .4), 46, 5, 44, rot=.35), '#e23b4a'); E(46, 4, 46, 2.8, 2.8, 2.8, '#ffcf4a', gold(), n=14)
def rodada(): bola(0, 0, 25, 30, N1, 5); [E(math.cos(a)*24, math.sin(a)*21, 2, 11, 8, 4.5, N2, NV(), rot=a+1.5) for a in (.4, 1.5, 2.3, -.9)]; [B(leaf()).add(tr(prism(rrect(-2.4, -.8, 2.4, .8, .5), 0, .5), x, y, 55.6-.02*(x*x+y*y), rot=x), '#5c9a4a') for x, y in ((-8, 6), (7, -9), (12, 7), (-13, -7), (2, 14))]
def pala():   # clavada de lado en un montoncito
    w = wood(); [E(x, y, 0, r, r*.8, r*.42, N2, NV()) for x, y, r in ((-18, 4, 17), (-28, -5, 12), (-8, 12, 10))]; T([(-8, 0, 12), (44, -12, 9)], 2.4, '#b07a42', w, n=10); T([(43, -20, 9), (46, -4, 9)], 2.6, '#c02c30', gloss(), n=10); B(metal()).add(tr(prism(rrect(-15, -11, 12, 11, 5), 0, 2, .6), -17, 2, 12, rot=-.23), '#8fa3ba'); E(-20, 2, 14, 10, 8, 4.5, N2, NV())
if __name__ == '__main__':
    k = float(sys.argv[2]) if len(sys.argv) > 2 else 1.4; start(sun=2.6, elev=44, az=-128, warm=(1, .93, .84), sky=(.5, .64, .95), skyk=.75, soft=4)
    for i, f in enumerate((lambda: muneco(), lambda: grupo(lambda: muneco(1, 'cubo'), 0, 0, 0, 0, .72), trineo, lambda: grupo(fuerte, -9, 0), rodada, pala)): grupo(f, 75+i*150, 75)
    shoot(sys.argv[1], 0, 0, 900, 150, k, 40, alpha=True, expo=-.25, look='Medium High Contrast')
