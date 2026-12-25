"""Los trofeos de la vitrina de logros: doce objetos vistos desde arriba, uno por cada tipo de hazaña, y debajo los doce cojines vacíos (con un pico de netherita en el séptimo). python trofeos.py salida.png → img/arte/trofeos.webp (celdas de 130, 6 por fila)"""
from kit import *
import sys
def elip(x, y, z, a, b, c, col, m): q = ball(1, 26); B(m, True).add(tr((q[0]*np.array([a, b, c]), q[1]), x, y, z), col)
def gema(r, h, col, x=0, y=0, z=0, n=8, rot=0): V, F = lathe([(r*.2, 0), (r, h*.55), (r*.62, h), (.3, h)], n); B(gloss()).add(tr((V, F), x, y, z, rot=rot), col)
def cojin(col, rib='#e8c15a'):   # cojín de terciopelo con borlas: todos los trofeos descansan en uno
    X, Y = np.meshgrid(np.linspace(-1, 1, 23), np.linspace(-1, 1, 23)); k = np.clip((1-X**4)*(1-Y**4), 0, 1); s = 47-5*(1-np.minimum(abs(X), abs(Y)))*np.maximum(abs(X), abs(Y))**3; i = np.arange(22*23).reshape(22, 23)[:, :-1].ravel()
    B(cloth(), True).add((np.c_[(X*s).ravel(), (Y*s).ravel(), (12*k**.45-3*np.exp(-(X**2+Y**2)*9)).ravel()], [[a, a+1, a+24, a+23] for a in i]), col)
    P = [(X[a, b]*s[a, b], Y[a, b]*s[a, b], 1.5) for a, b in [(0, j) for j in range(23)]+[(j, 22) for j in range(1, 23)]+[(22, 21-j) for j in range(22)]+[(21-j, 0) for j in range(21)]]; B(gold(), True).add(tube(P, 1.7, 8), rib)
    for a in (-1, 1):
        for b in (-1, 1): elip(a*47, b*47, 2, 4.6, 4.6, 4, rib, gold()); [B(gold(), True).add(tube([(a*48, b*48, 2), (a*(56+j), b*(56-j), .8)], 1.3, 6, .7), rib) for j in (-4, 0, 4)]
Z = 11
def espadas():
    cojin('#8e2438')
    for s in (-1, 1):
        def e(): B(metal()).add(tr(prism([(-6, 0), (-5, -46), (0, -56), (5, -46), (6, 0)], 0, 4.4, 2.6), 0, 6, 0), '#dfe6f2'); B(metal()).add(tr(cbox(1.6, 40, 1, .3), 0, -20, 4.2), '#8f9db5'); B(gold(), True).add(tube(cur([(-15, 4, 3), (0, 8, 4), (15, 4, 3)]), 3, 10), '#f2c14e'); B(wood(), True).add(tube([(0, 10, 3), (0, 27, 3)], 3.4, 10), '#6b2f22'); elip(0, 30, 3.4, 5, 5, 5, '#f2c14e', gold()); gema(3, 3, '#ff4466', 0, 30, 7)
        grupo(e, s*3, 6, Z+(3 if s > 0 else 0), s*.72, .86)
def cabezon():   # cráneo de jefe: cuernos de carnero, corona rota y ojos encendidos
    cojin('#4a2d82')
    for d in (-1, 1):
        H = [(d*17, -8, Z+12), (d*30, -20, Z+15), (d*41, -10, Z+14), (d*39, 7, Z+12), (d*29, 9, Z+15)]; B(leaf(), True).add(tube(cur(H), 7.4, 14, 1.6), '#5a4030'); [B(leaf(), True).add(tr(torus(r, 1.1, 18, 6), x, y, Z+z, rot=a, tilt=('X', math.pi/2)), '#8a6a4c') for x, y, z, r, a in ((d*24, -15.5, 14, 6.6, d*.75+math.pi/2), (d*34, -18, 15, 5.8, -d*.5+math.pi/2), (d*40, -8, 14, 4.8, -d*1.5+math.pi/2))]
    elip(0, -3, Z+6, 23, 21, 15, '#f4ecd6', gloss()); B(gloss()).add(tr(prism([(-14, 0), (14, 0), (11, 23), (-11, 23)], 0, 13, 4), 0, 9, Z), '#eee4ca')
    for d in (-1, 1): elip(d*9.4, 1, Z+17, 7, 7.4, 5, '#2a1636', gloss()); elip(d*9.4, 1.6, Z+21, 3.1, 3.1, 2.4, '#ff5a3a', glow(3)); B(gloss()).add(tr(cbox(15, 4, 4, 1.4), d*9.4, -6.4, Z+18.4, rot=d*.32), '#e0d4b4')
    B(gloss()).add(prism([(0, 8), (3.6, 14.5), (-3.6, 14.5)], Z+13, Z+20, .5), '#2a1636'); [B(gloss()).add(tr(cbox(1.6, 11, 1.4, .3), x, 25.5, Z+12.6), '#5a4450') for x in (-7.5, -2.5, 2.5, 7.5)]
    [B(gold()).add(prism([(x-5, -18), (x+5, -18), (x+k, -18-h)], Z+16, Z+20, 1.4), '#ffcf4d') for x, h, k in ((-11, 13, -3), (0, 17, 0), (11, 9, 3))]; B(gold()).add(tr(cbox(36, 6, 5, 1.6), 0, -18, Z+15.6), '#f2b83e'); gema(3.4, 4, '#ff3b5c', 0, -18, Z+20)
def pico():   # pico de netherita, con destellos morados
    cojin('#1f6f78')
    def m():
        B(wood()).add(tr(cbox(8, 66, 7, 1.6), 0, 8, 0), '#7a5230'); [B(wood()).add(tr(cbox(8.4, 2, 7.6, .4), 0, y, 0), '#5a3a20') for y in (12, 22, 32)]
        for x, y, w, h in ((0, -26, 30, 11), (-19, -21, 11, 11), (19, -21, 11, 11), (-28, -12, 10, 13), (28, -12, 10, 13), (-33, 0, 8, 13), (33, 0, 8, 13)): B(metal()).add(tr(cbox(w, h, 10, 1.8), x, y, 2), '#4c434d')
        for x, y, w, h in ((0, -30, 28, 2.6), (-20, -25, 8, 2.4), (20, -25, 8, 2.4), (-31, -15, 2.4, 7), (31, -15, 2.4, 7)): B(glow(1.6)).add(tr(cbox(w, h, 1, .3), x, y, 12), '#b48aff')
        gema(6, 5, '#c08aff', 0, -25, 12, 4, .78)
    grupo(m, -4, 0, Z, .7, .82)
def escudo():
    cojin('#25508f'); P = [(-31, -31), (0, -37), (31, -31), (30, 2), (19, 25), (0, 40), (-19, 25), (-30, 2)]; S_ = Polygon(P).buffer(4).buffer(-2); B(gold()).add(prism(S_, Z, Z+6, 2), '#e9b949'); I = Polygon(P).buffer(-5); B(gloss()).add(prism(I, Z+5, Z+8, 1.6), '#3172c9'); q = I.intersection(sbox(0, -60, 60, 60)); B(gloss()).add(prism(q, Z+5, Z+8.4, 1.4), '#eef3fa'); B(gold()).add(prism(star(0, -3, 17, 7.4, 5), Z+8, Z+13, 3), '#ffd86a'); [elip(x*.93, y*.93, Z+7, 2.6, 2.6, 2.2, '#fff0b8', gold()) for x, y in P]
def reloj():
    cojin('#2f6b52'); B(gold(), True).add(tr(cyl(34, 9, 60, 3), 0, 3, Z), '#e6b548'); B(gloss(), True).add(tr(cyl(28, 1.4, 60, .4), 0, 3, Z+8.6), '#fbf5e4'); B(gold(), True).add(tr(torus(30, 2.6, 60, 8), 0, 3, Z+9), '#ffd873')
    for i in range(12): a = i*TAU/12; B(metal()).add(tr(cbox(6 if i % 3 == 0 else 3.6, 2.2, 1, .2), math.cos(a)*22.5, 3+math.sin(a)*22.5, Z+9.8, rot=a), '#2c2a33')
    B(metal()).add(tr(cbox(16, 3, 1.4, .3), 5.6, -1, Z+10.6, rot=-.62), '#24212c'); B(metal()).add(tr(cbox(22, 2, 1.4, .3), -6, -5, Z+11.4, rot=.9), '#b3263c'); elip(0, 3, Z+12, 3, 3, 2.4, '#ffd873', gold()); B(gold(), True).add(tr(cyl(5, 8, 18, 1.4), 0, -34, Z), '#e6b548'); B(gold(), True).add(tr(torus(7, 1.8, 24, 8), 0, -43, Z+4), '#ffd873'); [B(gold(), True).add(tr(torus(3.6, 1.2, 14, 6), 9+i*6.4, -46+i*i*1.5, Z+3-i*.6), '#ffd873') for i in range(5)]
def medalla():
    cojin('#7a3a1e'); [B(cloth()).add(prism([(s*4, -46), (s*22, -40), (s*9, -8), (s*-3, -10)], Z+(1 if s > 0 else 0), Z+3+(1 if s > 0 else 0), .8), c) for s, c in ((-1, '#d9344b'), (1, '#f3eee2'))]; B(gold()).add(tr(gear_(29, 20), 0, 12, Z+2), '#f0bd4a'); B(gold(), True).add(tr(torus(21, 2, 50, 8), 0, 12, Z+9.4), '#ffe08a'); B(gold()).add(prism(star(0, 12, 17, 7.6, 5), Z+8, Z+13.4, 3.4), '#fff0b0')
def gear_(r, n): return prism([(math.cos(i*TAU/n/2)*(r if i % 2 else r-3.4), math.sin(i*TAU/n/2)*(r if i % 2 else r-3.4)) for i in range(n*2)], 0, 7.4, 2)
def martillo():
    cojin('#39424f')
    def m(): B(wood(), True).add(tube([(0, -6, 9), (0, 44, 6)], 3.8, 12), '#7b4a28'); [B(leaf(), True).add(tr(torus(4, 1.4, 14, 6), 0, 16+i*5, 7.4), '#c9a35a') for i in range(5)]; elip(0, 46, 6, 6, 6, 6, '#f2c14e', gold()); B(metal()).add(tr(cbox(54, 24, 17, 4), 0, -16, 0), '#8f9cb4'); [B(gold()).add(tr(cbox(7, 27, 19, 3), s*22, -16, -.6), '#f2c14e') for s in (-1, 1)]; gema(7, 5, '#5fd4ff', 0, -16, 16); [B(glow(1.8)).add(prism([(x, y) for x, y in z_], 16.6, 17.4, .1), '#8fe4ff') for z_ in ([(-15, -21), (-9, -17), (-12, -15), (-16, -10), (-13, -16)], [(15, -21), (9, -17), (12, -15), (16, -10), (13, -16)])]
    grupo(m, -3, -3, Z, .62, .9)
def cofre():
    cojin('#1f6f78'); B(wood()).add(tr(cbox(64, 38, 18, 3), 0, 12, Z-2), '#8a5128'); [B(gold()).add(tr(cbox(6, 41, 19, 2), x, 12, Z-2), '#e9b949') for x in (-24, 24)]; B(wood()).add(tr(cbox(54, 28, 1, .2), 0, 11, Z+16), '#3a2012')
    for _ in range(64): a, r = RNG.uniform(0, TAU), RNG.uniform(0, 1)**.5; B(gold(), True).add(tr(cyl(4.6, 1.6, 16, .6), math.cos(a)*r*23, 11+math.sin(a)*r*11, Z+17+(1-r)*8+RNG.uniform(0, 3), tilt=((RNG.uniform(-1, 1), RNG.uniform(-1, 1), .1), RNG.uniform(-.6, .6))), jit('#ffcf4d', .06))
    B(wood()).add(tr(cbox(64, 22, 9, 4), 0, -19, Z+6), '#9a5d30'); [B(gold()).add(tr(cbox(6, 24, 10, 3), x, -19, Z+6), '#e9b949') for x in (-24, 24)]; gema(5, 6, '#ff4466', -10, 14, Z+27); gema(4.4, 5, '#4fdc7c', 11, 8, Z+27); [B(gold(), True).add(tr(cyl(4.6, 1.8, 16, .6), x, y, Z), '#ffcf4d') for x, y in ((-38, 37), (37, 35), (30, 41))]
def cristal():
    cojin('#24243c'); [gema(r, h, c, x, y, Z-2, 6, a) for r, h, c, x, y, a in ((21, 30, '#b06bff', 0, 0, .2), (11, 18, '#7f4bff', -24, 10, .6), (12, 19, '#d48bff', 22, 14, 1), (9, 15, '#8d5bff', 14, -23, .3), (8, 13, '#e0a8ff', -16, -21, .8))]; [B(glow(2.2)).add(prism(star(x, y, s, s*.2, 4), Z+31, Z+31.6, .1), '#fff4ff') for x, y, s in ((-6, -7, 8), (25, 10, 5), (-25, 6, 4))]
def alianza():   # dos brazaletes enlazados
    cojin('#8a5a18'); B(gold(), True).add(tr(torus(20, 4.6, 50, 12), -12, 2, Z+4), '#ffd05a'); B(metal(), True).add(tr(torus(20, 4.6, 50, 12, 1), 12, 2, Z+5.6), '#cfe0f2'); B(gold(), True).add(tube([(-12+math.cos(a)*20, 2+math.sin(a)*20, Z+9.4) for a in np.linspace(.35, 1.4, 12)], 4.6, 12), '#ffd05a'); gema(6, 6, '#ff4466', -12, -18, Z+7); gema(6, 6, '#38b6ff', 12, -18, Z+8); [elip(x+math.cos(a)*20, 2+math.sin(a)*20, Z+9, 1.5, 1.5, 1.5, '#fff6dc', gold()) for x, b in ((-12, 2.4), (12, -1)) for a in np.linspace(b, b+1.6, 6)]
def gemas():   # siete gemas alrededor de un sol
    cojin('#f0ead8', '#d9a63a'); B(gold()).add(prism(star(0, 0, 20, 12, 7), Z, Z+5, 2.4), '#ffcf4d'); elip(0, 0, Z+4, 9, 9, 6, '#fff0b0', gold()); [gema(9.4, 11, c, math.cos(i*TAU/7-1.57)*32, math.sin(i*TAU/7-1.57)*32, Z-1, 8, i) for i, c in enumerate(('#23c06a', '#ffd23a', '#2f7bff', '#b34bff', '#e6eef8', '#37d6e6', '#ff3f55'))]
def antifaz():
    cojin('#a83c6e'); O = unary_union([Point(-16, 0).buffer(19), Point(16, 0).buffer(19), sbox(-14, -13, 14, 8)]).buffer(-3).buffer(3); O = O.difference(Point(-15, 2).buffer(8.4)).difference(Point(15, 2).buffer(8.4)); slab(O, Z, Z+6, '#f6f1e6', gloss(), b=2); slab(O.intersection(sbox(0, -60, 60, 60)), Z+.4, Z+6.6, '#26222e', gloss(), b=2)
    for x in (-15, 15): B(gold(), True).add(tr(torus(9.4, 1.6, 36, 8), x, 2, Z+7), '#ffd05a')
    for i, (a, c) in enumerate(zip(np.linspace(-1.05, 1.05, 7), ['#ff5f7e', '#ffb03a', '#5fd46a', '#4fc3ff', '#8f6bff', '#ff7ad0', '#ffd84a'])): x, y = math.sin(a)*22, -14-math.cos(a)*6; B(cloth(), True).add(tube(cur([(x, y, Z+7), (x+math.sin(a)*13, y-math.cos(a)*14, Z+13), (x+math.sin(a)*24, y-math.cos(a)*22, Z+8)]), 5.4, 10, 1.2), c)
    gema(6, 6, '#ff3b5c', 0, -12, Z+7)
def dados():
    cojin('#1d3b2c')
    for x, y, a, c, p, n in ((-15, 9, .4, '#f4efe2', '#b3263c', 5), (18, -11, -.5, '#b3263c', '#fff4dc', 6)):
        def d():
            B(gloss()).add(cbox(33, 33, 30, 5), c); [B(gloss(), True).add(tr(cyl(3.3, 1, 18, .3), u*9, v*9, 29.6), p) for u, v in {5: ((-1, -1), (1, 1), (1, -1), (-1, 1), (0, 0)), 6: ((-1, -1), (-1, 0), (-1, 1), (1, -1), (1, 0), (1, 1))}[n]]
        grupo(d, x, y, Z-2, a)
TODOS = [espadas, cabezon, escudo, reloj, medalla, martillo, cofre, cristal, alianza, gemas, antifaz, dados]
VACIOS = ['#8e2438', '#4a2d82', '#25508f', '#2f6b52', '#7a3a1e', '#39424f', pico, '#24243c', '#8a5a18', ('#f0ead8', '#d9a63a'), '#a83c6e', '#1d3b2c']   # los mismos cojines sin nada encima: el juego les pone el símbolo de cada logro
TODOS += [c if callable(c) else (lambda c=c: cojin(*(c if isinstance(c, tuple) else (c,)))) for c in VACIOS]
if __name__ == '__main__':
    start(sun=3.9, elev=48, az=-128, warm=(1, .9, .74), sky=(.55, .65, .86), skyk=1.1, soft=2.2)
    for i, f in enumerate(TODOS): seed(700+i); grupo(f, 65+(i % 6)*130, 65+(i//6)*130)
    shoot(sys.argv[1], 0, 0, 780, 520, float(sys.argv[2]) if len(sys.argv) > 2 else 1.6, int(sys.argv[3]) if len(sys.argv) > 3 else 40, alpha=True)
