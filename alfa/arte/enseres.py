"""Cosas que se colocan o caen durante las habilidades, vistas desde arriba. python enseres.py salida.png → img/arte/fx-enseres.webp (celdas de 130, ocho por fila; el orden es el de EF_ENSER en js/150-efectos.js)"""
import bichos; bichos.U = 1
from bichos import *
P = lambda pts, z0, z1, col, m, b=1.5, rot=0, **k: B(m).add(tr(prism(pts, 0, z1-z0, b), 0, 0, z0, rot=rot, **k), col)
def caja(x, y, z, w, d, h, col, m=None, b=1.5, rot=0): B(m or acero()).add(tr(cbox(w, d, h, b), x, y, z, rot=rot), col)
def cil(x, y, z, r, h, col, m=None, b=1.2, n=28): B(m or acero(), True).add(tr(cyl(r, h, n, b), x, y, z), col)
def tubx(x0, x1, y, z, r, col, m=None): T([(x0, y, z), ((x0+x1)/2, y, z), (x1, y, z)], r, col, m or acero(), n=16)
def remache(x, y, z, r=1.4, col='#d8c8a0'): E(x, y, z, r, r, r*.7, col, acero(), n=10)
def barricada(i):   # tramo de 96: tablones cruzados sobre sacos terreros, con estacas afiladas mirando al enemigo (-y)
    seed(20+i); [E(x+RNG.uniform(-2, 2), 13+RNG.uniform(-1, 1), 8, 19, 12, 10, jit('#b09a6a', .07), cloth(), rot=RNG.uniform(-.1, .1)) for x in (-34, 0, 34)]; [E(x, 13, 21, 18, 11, 8, jit('#c2ac7c', .07), cloth(), rot=RNG.uniform(-.12, .12)) for x in (-18, 17)]; [T([(x-14, 13, 29), (x, 13.6, 29.8), (x+14, 13, 29)], .8, '#8a7448', cloth(), n=5) for x in (-18, 17)]
    for j, (y, z) in enumerate(((-2, 14), (-9, 24), (1, 32))): B(wood()).add(tr(tr(cbox(98-j*5, 10.5, 5, 1.2), 0, 0, 0, tilt=('X', .25)), RNG.uniform(-2, 2), y, z, rot=RNG.uniform(-.05, .05)), jit(['#9c6b38', '#b07c44', '#8a5a2c'][j], .06)); [remache(x, y, z+5.6, 1.6, '#3a3230') for x in (-38, 38)]
    B(wood()).add(tr(tr(cbox(46, 9, 5, 1.2), 0, 0, 0), -4+i*5, -3, 38, rot=[.5, -.45, .62][i]), '#a87440')
    for x in (-36, -13, 12, 35): x += RNG.uniform(-3, 3); T([(x, 4, 14), (x+RNG.uniform(-2, 2), -14, 22), (x+RNG.uniform(-3, 3), -26, 27)], 3.8, jit('#8a6034', .07), wood(), 3.4, 9); punta(x, -25, 27, 3.6, 13, -math.pi/2, 1.35, '#e6cfa0', wood())
    T([(-30, -12, 32), (-10, -8, 39), (12, -13, 36), (32, -9, 33)], .9, '#7c848e', acero(), n=6); [punta(x, -10, 36, .8, 4, t, .8, '#a8b0ba', acero()) for x in range(-28, 32, 7) for t in (.6, 3.6)]
def mina():
    cil(0, 0, 0, 40, 14, '#3c4654'); cil(0, 0, 12, 33, 7, '#556274'); B(gold(), True).add(tr(torus(36, 2, 40, 8), 0, 0, 14), '#c89a3a'); [(caja(math.cos(t)*41, math.sin(t)*41, 2, 14, 11, 8, '#6a7686', rot=t), remache(math.cos(t)*42, math.sin(t)*42, 10.6, 2.4)) for t in np.arange(6)*TAU/6]; [caja(math.cos(t)*24, math.sin(t)*24, 18, 12, 4, 2.4, '#ffc81a', gloss(), .6, rot=t) for t in np.arange(8)*TAU/8]; cil(0, 0, 18, 13, 5, '#2a323c'); E(0, 0, 24, 9, 9, 7, '#d8202a', gloss())
def tnt():   # caja de cartuchos atados
    [cil(-30+i*20, 0, 0, 0, 0, '#c02020') for i in ()]; [T([(-44, y, z), (0, y, z), (44, y, z)], 11, jit('#d02a24', .05), cloth(), n=20) for y, z in ((-33, 12), (-11, 12), (11, 12), (33, 12), (-22, 31), (0, 31), (22, 31))]; [(E(s*44, y, z, 1.6, 10, 10, '#f0d8b0', cloth()), E(s*45.4, y, z, 1.4, 3, 3, '#4a3a2a', cloth())) for s in (-1, 1) for y, z in ((-22, 31), (0, 31), (22, 31))]
    [T([(x, -46, 10), (x, -34, 34), (x, 0, 44), (x, 34, 34), (x, 46, 10)], 3, '#e8d8b0', cloth(), n=8) for x in (-22, 22)]; caja(0, 0, 40, 34, 26, 7, '#2e3440', b=2); caja(-3, -3, 47, 20, 11, 1.6, '#ff3a2a', glow(2), .4); [cil(-10+i*8, 8, 47, 2.4, 2, ['#ffd23a', '#4ad06a', '#e8e8f0'][i], gloss(), .5) for i in range(3)]; [T([(s*16, 6, 44), (s*30, 14*s, 48), (s*38, 22, 38)], 1.3, c, gloss(), n=6) for s, c in ((-1, '#2f6ae0'), (1, '#ffd23a'))]
def yunque():
    caja(-2, 0, 0, 56, 40, 10, '#3a4250', b=3); caja(-2, 0, 10, 32, 24, 14, '#4a5464', b=3); P([(-44, -17), (24, -17), (24, 17), (-44, 17)], 24, 46, '#5e6a7c', acero(), 3); T([(20, 0, 37), (40, 0, 38), (60, 0, 41)], 15, '#5e6a7c', acero(), 2, 20); P([(-42, -14.5), (22, -14.5), (22, 14.5), (-42, 14.5)], 45, 47, '#a8b4c4', acero(), 1); caja(-33, 0, 46.4, 8, 8, 1, '#1a1e26', gloss(), .3); cil(-20, 7, 46.4, 2.6, 1, '#1a1e26', gloss(), .3); words('100 kg', -4, -2, 11, 47, .6, '#2a303a')
def bomba():
    E(0, 0, 40, 40, 40, 40, '#262c38', gloss(), n=44); B(acero(), True).add(tr(lathe([(15, 0), (15, 8), (12, 10)], 24), 12, -14, 72, tilt=('X', .3)), '#7a8494'); T([(14, -18, 80), (22, -30, 92), (36, -34, 88), (44, -28, 80)], 3, '#d8b880', cloth(), n=9); B(gold(), True).add(tr(torus(39.6, 2.4, 44, 8), 0, 0, 40, tilt=('X', .5)), '#e0b04a')
def trampa(ab):   # caja con franjas y dos tapas
    caja(0, 0, 0, 104, 52, 22, '#3a4250', b=3); [P([(-50+i*13, y-3), (-44+i*13, y-3), (-40+i*13, y+3), (-46+i*13, y+3)], 21, 22.6, '#ffc81a', gloss(), .3) for i in range(8) for y in (-22, 22)]
    if ab: caja(0, 0, 15, 88, 33, 8, '#d8fbff', glow(4), .5); [caja(0, s*30, 24, 92, 12, 5, '#8a96a8', b=1.5) for s in (-1, 1)]
    else: [caja(0, s*8.4, 22, 90, 16, 5, '#7a8698', b=1.5) for s in (-1, 1)]; [caja(x, 0, 27, 4, 30, 1.4, '#4a5464', b=.4) for x in (-30, 0, 30)]
    cil(46, 0, 22, 4, 4, '#ff3a2a', glow(3), .6); [caja(s*54, 0, 6, 10, 26, 10, '#5a6474') for s in (-1, 1)]
def tripode():
    [(T([(0, 0, 26), (math.cos(t)*26, math.sin(t)*26, 24), (math.cos(t)*50, math.sin(t)*50, 5)], 4.6, '#6a6258', acero(), 3.4, 10), cil(math.cos(t)*50, math.sin(t)*50, 0, 9, 6, '#3a3632')) for t in np.arange(3)*TAU/3+.5]; cil(0, 0, 18, 22, 14, '#8a4a18'); B(gold(), True).add(tr(torus(20, 2, 36, 8), 0, 0, 32), '#e0a83a')
def torreta(n):
    c = ['#f5a01c', '#e07a14', '#c8481c'][n-1]; caja(-4, 0, 10, 46, 40, 24, c, gloss(), 6); caja(-8, 0, 34, 28, 26, 6, mix(c, '#000000', .35), gloss(), 3); caja(-24, 0, 14, 14, 30, 16, '#4a4440', b=2); [remache(x, y, 34.6, 1.8, '#ffe0a0') for x in (-20, 12) for y in (-15, 15)]
    for y in ((0,) if n == 1 else (-12, 12)): tubx(16, 56, y, 24, 6.5 if n == 1 else 5, '#5a6270'); tubx(50, 60, y, 24, 8 if n == 1 else 6.4, '#2e343e'); [B(acero(), True).add(tr(torus(7.4 if n == 1 else 6, 1.3, 20, 6), x, y, 24, tilt=('Y', math.pi/2)), '#8a94a2') for x in (26, 34, 42)]
    if n > 2: [(caja(-6, s*30, 18, 38, 16, 18, '#7a2418', gloss(), 3), [E(14, s*30+q, 27, 4, 3.4, 4, '#ffd8b0', cloth()) for q in (-4.4, 4.4)]) for s in (-1, 1)]
    E(8, 0, 41, 5, 5, 4, '#ff3a2a', glow(3.4)); T([(-20, 12, 34), (-30, 18, 46), (-34, 20, 58)], 1, '#c8ccd4', acero(), n=5); E(-34, 20, 58, 2.4, 2.4, 2.4, '#ff5a3a', glow(2), n=10)
def dispensador():
    caja(0, 0, 0, 64, 84, 52, '#c4601c', gloss(), 5); caja(0, -16, 51, 48, 36, 4, '#fff4dc', gloss(), 1.6); caja(0, -16, 54, 8, 26, 2.4, '#e8242c', gloss(), .8); caja(0, -16, 54.3, 26, 8, 2.4, '#e8242c', gloss(), .8); caja(0, 22, 51, 48, 26, 3, '#3a4250', b=1.6); [E(-15+i*15, 22, 55, 6, 9, 4, ['#5ae07a', '#ffd23a', '#5ab8ff'][i], glow(1.2)) for i in range(3)]; [cil(s*36, y, 6, 7, 40, '#8a94a2') for s in (-1, 1) for y in (-28, 28)]; [T([(s*36, 28, 44), (s*44, 0, 34), (s*36, -28, 44)], 3, '#2e343e', cuero(), n=8) for s in (-1, 1)]
def teleport():
    cil(0, 0, 0, 58, 10, '#4a4440', b=3, n=48); ringstones(0, 0, 40, 56, 12, 9, 5, ['#6a6258', '#5a524a'], 0, 2, 1.4, m=acero()); B(gold(), True).add(tr(torus(38, 3, 50, 9), 0, 0, 13), '#ffb02a'); cil(0, 0, 9, 35, 3, '#2a2420', gloss(), n=48); [T([(math.cos(t+q)*r, math.sin(t+q)*r, 13) for q, r in ((0, 32), (.5, 26), (1.0, 17), (1.6, 6))], 2.4, '#ffc84a', glow(3), 1, 7) for t in np.arange(4)*TAU/4]; [E(math.cos(t)*48, math.sin(t)*48, 15, 3, 3, 2.4, '#ffd86a', glow(3), n=10) for t in np.arange(6)*TAU/6]
def robot():
    caja(-6, 0, 10, 46, 62, 30, '#7a8a9e', gloss(), 8); E(-2, 0, 44, 21, 21, 18, '#a8b8ca', gloss()); caja(14, 0, 42, 10, 24, 9, '#1a2230', gloss(), 2); caja(17, 0, 45, 6, 16, 4, '#ff3a2a', glow(4), 1); [(tubx(4, 52, s*34, 26, 7, '#5a687a'), E(54, s*34, 26, 9, 9, 9, '#7ae0ff', glow(2.6)), E(0, s*32, 34, 13, 12, 11, '#c8d4e2', gloss())) for s in (-1, 1)]; [caja(-30, s*13, 14, 12, 14, 22, '#4a5668', b=2) for s in (-1, 1)]
def bloque(i):   # cubo hecho de dados: la cara de arriba en relieve
    C = [['#6fc040', '#5aa632', '#84d450', '#4c8f2a'], ['#a4abb6', '#8c94a0', '#b8bec8', '#7a828e'], ['#eef0f4', '#d4d8e0', '#ffffff', '#c0c6d0'], ['#2c2468', '#3c2f8a', '#1e1848', '#5a34b0'], ['#4a4a54', '#383842', '#5c5c68', '#2a2a32']][i]; m = [pelo_(), roca(), acero(), cris_(), roca()][i]; seed(60+i); caja(0, 0, 0, 104, 104, 84, ['#7a5230', C[1], C[1], C[1], C[1]][i], soil() if i == 0 else m, 2)
    for x in range(8):
        for y in range(8): B(m).add(tr(cbox(12.6, 12.6, 14+RNG.choice([0, 2, 4, 6]), 1), -45.5+x*13, -45.5+y*13, 78), jit(RNG.choice(C), .05))
    if i == 3: [caja(-45.5+RNG.randrange(8)*13, -45.5+RNG.randrange(8)*13, 92, 8, 8, 5, '#b86aff', glow(2.4), 1) for _ in range(5)]
def cris_(): return mat('obsid', .12, noise=.1, nscale=3, coat=1, ao=.4)
def artefacto(): caja(0, 0, 0, 96, 96, 20, '#e07a50', gloss(), 9); caja(0, 0, 18, 82, 82, 6, '#fff6ea', gloss(), 6); [T([(0, 0, 26), (math.cos(t)*14, math.sin(t)*14, 27), (math.cos(t)*30, math.sin(t)*30, 26)], 5, '#e07a50', gloss(), 3, 10) for t in np.arange(8)*TAU/8]
def cereza(): [E(x, y, 26, 26, 26, 25, '#d81c2c', gloss(), n=36) for x, y in ((-25, 18), (24, 26))]; [T([(x, y, 48), (x*.5+8, y-34, 60), (16, -44, 52)], 2.6, '#4a7a24', leaf(), n=8) for x, y in ((-25, 16), (24, 24))]; [E(30+i*10, -46+i*9, 52, 20, 9, 2, '#4fa83a', leaf(), rot=.6+i*.5) for i in range(2)]
def huevo(): E(0, 0, 38, 34, 44, 36, '#fdf4d0', gloss(), n=44); seed(4); [E(math.cos(t)*r, math.sin(t)*r*1.2, 38+34*math.sqrt(max(0, 1-(r/36)**2)), 3.4, 3.4, 1.6, '#b8d8a0', cloth(), n=9) for t, r in ((RNG.uniform(0, 6.2), RNG.uniform(3, 27)) for _ in range(22))]
def calabaza():
    [E(math.cos(t)*21, math.sin(t)*21, 28, 26, 19, 27, jit('#ec7a1c', .05), gloss(), rot=t) for t in np.arange(9)*TAU/9]; T([(0, 0, 50), (4, -2, 62), (14, -7, 68)], 6, '#5a7a2c', wood(), 4.6, 10); T([(6, 2, 56), (26, 12, 60), (40, 4, 54), (48, 16, 48)], 1.7, '#5a9a34', leaf(), n=7); [E(x, y, 58, 14, 11, 2.4, '#5aa83a', leaf(), rot=r) for x, y, r in ((-14, -8, .4), (10, 16, 1.4))]
TODAS = [lambda: barricada(0), lambda: barricada(1), lambda: barricada(2), mina, tnt, yunque, lambda: grupo(bomba, 0, 0, 0, 0, .82), lambda: trampa(0), lambda: trampa(1), tripode, lambda: torreta(1), lambda: torreta(2), lambda: torreta(3), dispensador, teleport, robot]+[(lambda i=i: bloque(i)) for i in range(5)]+[artefacto, cereza, huevo, calabaza]
def puno():   # puño cerrado en blanco (el juego lo tiñe del color de cada uno): dorso, cuatro dedos doblados y el pulgar cruzado
    m = cloth(); w = '#ffffff'; E(-16, 0, 40, 62, 56, 38, w, m, n=44); E(-70, 0, 36, 34, 38, 30, w, m, n=36)
    for i in range(4): y = -45+i*30; T([(-10, y*.9, 66), (34, y, 70), (66, y, 50), (62, y, 22)], 17.5, w, m, 15, 20); E(36, y, 72, 17, 16.5, 15, w, m, n=24)
    T([(-44, 50, 40), (0, 68, 52), (40, 56, 50), (58, 36, 40)], 17, w, m, 14, 20); [E(-4, -45+i*30, 60, 22, 17, 16, w, m, n=24) for i in range(4)]; E(-46, 50, 40, 20, 17, 17, w, m, n=24)
def tela_onda(X, Y, R):   # altura del mantel: arrugas largas y vuelo en el borde
    r = np.hypot(X, Y)/R; a = np.arctan2(Y, X); return 6+3.2*np.sin(X*.035+Y*.02)*np.sin(Y*.03-X*.012)+(r**6)*10*np.sin(a*13+1.2*np.sin(a*3))
def mantel():   # mesa de picnic servida: mantel de cuadros con pliegues, platos con comida, cubiertos y copas
    R = 236; N = 150; th = np.linspace(0, TAU, 241)[:-1]; B1 = B(cloth()); q = 30
    def pt(x, y): return (x, y, float(tela_onda(x, y, R)))
    P0 = []
    for i in range(-9, 9):
        for j in range(-9, 9):
            c = Polygon([(i*q, j*q), (i*q+q, j*q), (i*q+q, j*q+q), (i*q, j*q+q)]).intersection(Polygon([(math.cos(t)*R*(1+.022*math.sin(t*13+1.2*math.sin(t*3))), math.sin(t)*R*(1+.022*math.sin(t*13+1.2*math.sin(t*3)))) for t in th]))
            for g in polys(c):
                if g.area < 2: continue
                K = 5; V = []; F = []
                for u in range(K):
                    for v in range(K):
                        s = Polygon([(i*q+u*q/K, j*q+v*q/K), (i*q+(u+1)*q/K, j*q+v*q/K), (i*q+(u+1)*q/K, j*q+(v+1)*q/K), (i*q+u*q/K, j*q+(v+1)*q/K)]).intersection(g)
                        for h in polys(s):
                            if h.area > .3: co = list(h.exterior.coords)[:-1]; F.append(tuple(range(len(V), len(V)+len(co)))[::1 if h.exterior.is_ccw else -1]); V += [pt(*p[:2]) for p in co]
                if V: P0.append(((V, F), '#d8322c' if (i+j) & 1 else '#fff4ea'))
    [B1.add(m, c) for m, c in P0]; T([pt(math.cos(t)*R*(1+.022*math.sin(t*13+1.2*math.sin(t*3))), math.sin(t)*R*(1+.022*math.sin(t*13+1.2*math.sin(t*3)))) for t in np.linspace(0, TAU, 160)], 3.2, '#fff4ea', cloth(), n=8); seed(9)
    def plato(x, y, r, f): B(gloss(), True).add(tr(lathe([(0, 0), (r*.7, 0), (r, 5), (r*.98, 6.4), (r*.7, 2.4), (0, 2.2)], 44), x, y, 12), '#f4f6fa'); B(gloss(), True).add(tr(torus(r*.9, .9, 44, 6), x, y, 17), '#5a86c8'); grupo(f, x, y, 14, RNG.uniform(0, 6))
    def pollo(): E(0, 0, 12, 22, 16, 13, '#c8762a', gloss()); [(E(14, s*13, 10, 12, 7, 7, '#b8641e', gloss(), rot=s*.6), T([(22, s*18, 9), (32, s*22, 9)], 2.6, '#fff0d8', cloth(), n=8), E(33, s*22.4, 9, 4, 4.6, 3.6, '#fff0d8', cloth())) for s in (-1, 1)]; [E(math.cos(t)*25, math.sin(t)*22, 4, 6, 6, 5, RNG.choice(['#e8b83a', '#e88a2a', '#5aa83a']), gloss()) for t in np.arange(9)*TAU/9+2]
    def tarta(): cil(0, 0, 0, 20, 13, '#f0c890', cloth(), 2, 40); cil(0, 0, 12, 20.6, 4, '#ff9ac0', gloss(), 1.6, 40); [E(math.cos(t)*14, math.sin(t)*14, 18, 4.4, 4.4, 4, '#fffaf0', cloth()) for t in np.arange(8)*TAU/8]; [E(math.cos(t)*14, math.sin(t)*14, 22, 2.8, 2.8, 2.8, '#d81c2c', gloss()) for t in np.arange(8)*TAU/8]
    def ensalada(): [E(RNG.uniform(-15, 15), RNG.uniform(-15, 15), 4+RNG.uniform(0, 6), 9, 7, 2.6, jit('#6ab83a', .12), leaf(), rot=RNG.uniform(0, 6)) for _ in range(26)]; [E(RNG.uniform(-14, 14), RNG.uniform(-14, 14), 11, 4.4, 4.4, 4, '#e8382c', gloss()) for _ in range(7)]; [E(RNG.uniform(-12, 12), RNG.uniform(-12, 12), 12, 5, 4, 1.6, '#fff4d8', cloth()) for _ in range(5)]
    def pan(): [(E(x, y, 6, 17, 9, 8, jit('#d89a4a', .05), cloth(), rot=r), [T([(x+q*6-3, y-5, 12), (x+q*6+3, y+5, 12)], 1.1, '#f4d8a0', cloth(), n=5) for q in (-1, 0, 1)]) for x, y, r in ((-6, -9, .2), (4, 8, -.3))]
    def sopa(): cil(0, 0, 0, 22, 8, '#e87a2a', gloss(), 1, 40); T([(math.cos(t)*t*2.2, math.sin(t)*t*2.2, 8.6) for t in np.linspace(.5, 6, 20)], 1.2, '#fff4d8', gloss(), n=6); [E(RNG.uniform(-13, 13), RNG.uniform(-13, 13), 8.6, 2.6, 1.6, .8, '#4a9a34', leaf()) for _ in range(7)]
    plato(0, 0, 44, lambda: escala_(pollo, 1.5)); [plato(math.cos(t)*138, math.sin(t)*138, 33, f) for t, f in zip(np.arange(5)*TAU/5+.3, (tarta, ensalada, pan, sopa, tarta))]
    for t in np.arange(5)*TAU/5+.3: [T([(math.cos(t+s*.33)*160, math.sin(t+s*.33)*160, 14), (math.cos(t+s*.33)*116, math.sin(t+s*.33)*116, 14)], 1.7, '#dfe6ee', acero(), n=8) for s in (-1, 1)]; E(math.cos(t+.33)*110, math.sin(t+.33)*110, 14, 7, 4.6, 2, '#dfe6ee', acero(), rot=t); x, y = math.cos(t+.63)*150, math.sin(t+.63)*150; B(gloss(), True).add(tr(lathe([(0, 0), (9, 1), (2, 3), (2, 14), (9, 20), (10, 30), (8.6, 30), (7.6, 21), (0, 19)], 26), x, y, 12), '#e4eef6'); cil(x, y, 36, 8.4, 1, '#a01c3a', gloss(), .3, 26)
def escala_(f, k): grupo(f, 0, 0, 0, 0, k)
def placa():   # charco helado: placas de hielo quebradas (celdas de Voronoi) con canto biselado, grietas nevadas y agujas de cristal en el borde
    from shapely.ops import voronoi_diagram
    from shapely.geometry import MultiPoint
    seed(31); th = np.linspace(0, TAU, 90)[:-1]; ra = lambda t: 200*(1+.04*math.sin(t*5+1)+.03*math.sin(t*9+2)); hi = mat('hielo', .10, noise=.16, nscale=3, coat=1, ao=.35); nv = cloth(); base = Polygon([(math.cos(t)*ra(t), math.sin(t)*ra(t)) for t in th])
    B(nv).add(prism(list(base.exterior.coords)[:-1], 0, 6, 3), '#d8f0fc'); pt = []
    for k in range(120): r = 205*((k+.5)/120)**.62; a = k*2.39996; pt.append((math.cos(a)*r+RNG.uniform(-9, 9), math.sin(a)*r+RNG.uniform(-9, 9)))
    for c in voronoi_diagram(MultiPoint(pt), envelope=base).geoms:
        for g in polys(c.intersection(base).buffer(-1.5)):
            if g.area < 40: continue
            q = g.centroid; d = math.hypot(q.x, q.y)/200; h = RNG.uniform(0, 4); B(hi).add(prism(list(g.exterior.coords)[:-1], 2, 9+h, 2.2), jit(mix(RNG.choice(['#3f9ad8', '#58b0e6', '#4aa4e0']), '#c8ecfc', min(1, max(0, d*1.05-.15+RNG.uniform(-.14, .14)))), .03))
    for k in range(84):
        t = k*TAU/84+RNG.uniform(-.05, .05); r = ra(t)-RNG.uniform(2, 18); l = RNG.uniform(14, 46); B(hi).add(tr(lathe([(RNG.uniform(5, 9), 0), (RNG.uniform(4, 8), l*.55), (0, l)], 6), math.cos(t)*r, math.sin(t)*r, 5, rot=t+math.pi/2+RNG.uniform(-.3, .3), tilt=('X', RNG.uniform(.6, 1.2))), jit(RNG.choice(['#c4ecff', '#8cd4f8', '#e8f8ff', '#6cbcec']), .04))
if __name__ == '__main__':
    esc = float(sys.argv[2]) if len(sys.argv) > 2 else 1; LUZ = dict(sun=3.5, elev=48, az=-128, warm=(1, .93, .82), sky=(.5, .62, .9), skyk=.55, soft=4); start(**LUZ); hoja = sys.argv[3] if len(sys.argv) > 3 else 'enseres'
    if hoja == 'enseres': [(seed(800+i), grupo(f, 65+(i % 8)*130, 65+(i//8)*130)) for i, f in enumerate(TODAS)]; shoot(sys.argv[1], 0, 0, 1040, 520, esc, 24, alpha=True, expo=-.1, look='High Contrast')
    elif hoja == 'puno': grupo(puno, 104, 104); shoot(sys.argv[1], 0, 0, 208, 208, esc, 32, alpha=True, expo=-.35)   # fx-puno.webp
    else: grupo({'mantel': mantel, 'placa': placa}[hoja], 256, 256); shoot(sys.argv[1], 0, 0, 512, 512, esc, 28, alpha=True, expo=-.15, look='Medium High Contrast')   # fx-mantel.webp y fx-placa.webp
