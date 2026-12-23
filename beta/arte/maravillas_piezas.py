"""Hoja de piezas de las Maravillas (img/arte/maravillas-piezas.webp): 4×3 celdas de 260, mirando a la derecha.
0 conejo con chaleco y reloj · 1 soldado naipe · 2 flamenco · 3 gato de Cheshire (cuerpo) · 4 su sonrisa · 5 mariposa-tostada (alas abiertas) · 6-11 copas en espiral (malva, turquesa, rosa ×2)
python maravillas_piezas.py salida.png [escala] [muestras]"""
from duat_piezas import *
from maravillas import PALOS, COR, RO, NG, BL
def conejo():
    P = '#fbf6f2'; [el(4, q*5.6, 3, 8, 3.8, 3, P) for q in (-1, 1)]; el(-9, 0, 12, 4.4, 4.4, 4.4, P); ge.cuerpo('#3f6fc0', '#ffd35c', .96, True); el(5, 0, 17, 5, 7, 6, '#e8b848'); el(5, 0, 30, 8, 7.4, 7.2, P); el(12, 0, 28, 3.4, 3.8, 3, P); el(15, 0, 29, 1.2, 1.4, 1, '#ff8fb0'); [el(10.4, q*4, 33, 1.4, 1.5, 1.5, '#c8304a', gloss()) for q in (-1, 1)]; [(B(cloth(), True).add(tube(cur([(1, q*3.6, 34), (-10, q*5, 42), (-27, q*(7+q*2), 41)]), 4, 14, 2.6), P), B(cloth(), True).add(tube(cur([(-3, q*3.9, 40), (-12, q*5, 45), (-24, q*(6.6+q*2), 43.6)]), 1.9, 10, 1.1), '#ffb0c8')) for q in (-1, 1)]
    ge.brazo(-1, [(9, -11, 18), (16, -8, 20)], '#3f6fc0', P); ge.brazo(1, [(8, 12, 18), (14, 13, 17)], '#3f6fc0', P); B(gold(), True).add(tr(lathe([(7, 0), (7.4, 1.4), (6.4, 2.6)], 26, False), 22, -8, 20), OR); slab(circle(22, -8, 6.4, 26), 20, 22, '#fffaf0', gloss(), b=.3); [B(gloss()).add(tube([(22, -8, 23), (22+math.cos(a)*r, -8+math.sin(a)*r, 23)], .5, 5), NG) for a, r in ((-1, 5), (.6, 3.4))]
def soldado():
    g, c = PALOS[0]; [el(6, q*9, 3, 7, 4.4, 3.4, NG) for q in (-1, 1)]; B(cloth()).add(tr(tr(cbox(7, 36, 34, 2), tilt=('Y', -.6)), -8, 0, 3), BL); slab(mover(g, 6, 0, math.pi/2, .36), 25, 29, c, gloss(), b=.4); [slab(mover(g, 6+u, v, math.pi/2, .13), 24+u*-.6, 27+u*-.6, c, gloss(), b=.1) for u, v in ((8, -13), (8, 13))]; el(-15, 0, 40, 8.4, 8, 7.6, '#f0c49a'); B(cloth(), True).add(tr(lathe([(9.6, 0), (9, 5), (3, 9), (.4, 10)], 26), -16, 0, 42), c); slab(mover(g, -16, 0, math.pi/2, .2), 49, 53, OR, gold(), b=.4); [B(cloth(), True).add(tube(cur([(-8, q*17, 26), (3, q*22, 21), (12, q*18, 19)]), 3.4, 10), c) for q in (-1, 1)]; B(wood(), True).add(tube([(-24, 18.5, 18), (40, 18.5, 22)], 1.6, 8), '#7a4a34'); slab(mover(COR, 46, 18.5, -math.pi/2, .4), 19, 25, OR, gold(), b=1.4)
def flamenco():
    R_ = '#ff8fb8'; el(-6, 0, 24, 21, 12, 11, R_); [pluma(-14, q*5, 30, 26, 9, math.pi+q*.18, ['#ff6fa0', '#ffb8d2'][abs(q) % 2]) for q in (-2, -1, 0, 1, 2)]; [pluma(4-i*4, s*9, 31-i*.6, 26, 10, math.pi+s*(-.12+i*.05), ['#ff7aa8', '#ffa8c8'][i % 2]) for i in range(5) for s in (-1, 1)]; B(cloth(), True).add(tube(cur([(10, 0, 28), (24, 5, 38), (22, -5, 52), (34, -3, 58)]), 5, 14, 3.6), R_); el(-22, 0, 33, 14, 9, 5, '#ff7aa8'); el(37, -2, 58, 7, 5, 5, R_); B(gloss(), True).add(tube(cur([(42, -2, 58), (50, -1, 56), (54, 0, 50)]), 3, 10, 1.2), '#2a1c26'); [el(39, -2+q*4.2, 61, 1.2, 1, 1, '#ffe08a', gloss()) for q in (-1, 1)]; [B(gloss(), True).add(tube(cur([(-4, q*5, 16), (-12, q*6, 9), (2, q*6, 1)]), 1.5, 7), '#e8607a') for q in (-1, 1)]
def cheshire():
    A_, B_ = '#8a4fc8', '#ff8fd0'; m = mat('pelaje', .8, noise=.14, nscale=6); 
    for i in range(12): t = i/11; el(-34+t*56, 0, 20, 7, 12+9*math.sin(t*math.pi), 13+4*math.sin(t*math.pi), [A_, B_][i % 2], m)
    [el(u, q*20, 7, 9, 6, 6, A_, m) for u in (-20, 20) for q in (-1, 1)]; el(36, 0, 28, 18, 21, 16, A_, m); [el(34-i*7, 0, 41-i*.8, 3, 11-i, 3, B_, m) for i in range(3)]; [B(m, True).add(tr(tr(lathe([(8, 0), (.6, 17)], 5), tilt=('X', -q*.4)), 30, q*13, 36), A_) for q in (-1, 1)]; [el(47, q*9, 38, 4.4, 5, 4, '#ffe95a', glow(1.8)) for q in (-1, 1)]; [el(50, q*9, 40, 1.4, 3.2, 2, NG, gloss()) for q in (-1, 1)]
    P_ = cur([(-34, 0, 20), (-54, 6, 22), (-62, 28, 26), (-46, 42, 30), (-32, 34, 32)]); [el(*np.array(P_[min(len(P_)-1, int(i*(len(P_)-1)/17))]), 7.4, 7.4, 7.4, [B_, A_][i % 2], m) for i in range(18)]; sonrisa(True)
def sonrisa(cuerpo=False):   # de mejilla a mejilla
    x = 50 if cuerpo else 0; k = 1 if cuerpo else 2.5; z = 33 if cuerpo else 6; f = lambda u, v: (x+(8-u*u*.045*0+v)*k*1.0-abs(u)**1.7*.075*k, u*k); T_ = np.linspace(-20, 20, 41); q = Polygon([f(u, 0) for u in T_]+[f(u, 7.4*(1-(u/20.5)**2)+.4) for u in T_[::-1]]); slab(q.buffer(1.3*k), z, z+1.6, '#5a1450', gloss(), b=.3)
    for i in range(12): a, b = -20+i*40/12, -20+(i+1)*40/12; W_ = [f(u, .2) for u in np.linspace(a+.16, b-.16, 5)]+[f(u, 7.2*(1-(u/20.5)**2)+.2) for u in np.linspace(b-.16, a+.16, 5)]; slab(Polygon(W_).buffer(0), z+1, z+3.4*k**.5, '#fffdf2', glow(.9), b=.3)
    [el(*f(0, 0), z, 0, 0, 0, NG) for _ in ()]
    if not cuerpo: [el(-34, s*23, 8, 7, 11, 5, '#ffe95a', glow(1.6)) for s in (-1, 1)]; [el(-32, s*23, 12, 2.6, 7.4, 3, NG, gloss()) for s in (-1, 1)]
def tostada():
    seed(4)
    for s in (-1, 1):
        for (u, v, w, h, a) in ((10, 26, 34, 30, .25), (-20, 22, 26, 24, -.35)):
            q = shapely.affinity.rotate(unary_union([rrect(-h/2, -w/2, h/2, w/2, 5), circle(h/2-3, -w/4, w*.29, 24), circle(h/2-3, w/4, w*.29, 24)]), math.degrees(a*s), origin=(0, 0)); q = shapely.affinity.translate(q, u, s*v); slab(q, 12, 16, '#b8733a', cloth(), b=1); slab(q.buffer(-2.6), 15, 18, '#f4d49a', cloth(), b=.8); slab(irreg(q.buffer(-7), -2, 2, 3, 8), 17, 19.4, '#ffe95a' if u > 0 else '#ff8a9a', gloss(), b=1)
    el(0, 0, 18, 24, 5, 5, '#6a3a24'); el(24, 0, 20, 6, 5.6, 5.4, '#ffe08a'); B(gloss()).add(tr(cbox(8, 8, 7, 1.4), 31, 0, 17), '#fffaf0'); [B(gloss(), True).add(tube(cur([(26, s*3, 24), (36, s*9, 32), (44, s*10, 30)]), .9, 6), NG) for s in (-1, 1)]
def espiral(sd, cols, fl):   # copa redonda recortada en espiral
    R = 96; seed(sd); L_ = [(0, 0, 74, 26)]
    for i in range(46): t = i/45; a = t*TAU*2.6+sd; r = 20+t*62; L_.append((math.cos(a)*r, math.sin(a)*r, 66-52*t+8*math.sin(t*9), 17+7*t))
    bush(0, 0, R, 0, cols=cols, leafs=6.4, dens=.05, squash=.9, blobs=L_, flowers=(fl, .05)); slab(circle(0, 0, 74, 40), 0, 34, lin(cols[0])*.7, leaf(), b=6)
if __name__ == '__main__':
    A_, T_, R_ = ('#3a2470', '#6a44a8', '#9a6cd8', '#e0b0ff'), ('#0f4650', '#1f7a80', '#46b8a8', '#a8f4d8'), ('#7a1f58', '#c04a8a', '#f080b4', '#ffc8e0'); F_ = ['#fff', '#ffe08a']; hoja([(conejo, 2.4), (soldado, 2), (flamenco, 1.7), (cheshire, 1.35), (sonrisa, 1.5), (tostada, 1.6), (lambda: espiral(3, A_, F_), 1), (lambda: espiral(5, A_, F_), 1), (lambda: espiral(7, T_, F_), 1), (lambda: espiral(9, T_, F_), 1), (lambda: espiral(11, R_, F_), 1), (lambda: espiral(13, R_, F_), 1)])
