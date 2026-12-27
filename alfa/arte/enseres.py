"""Cosas que se colocan o caen durante las habilidades, vistas desde arriba. python enseres.py salida.png → img/arte/fx-enseres.webp (celdas de 130, ocho por fila; el orden es el de EF_ENSER en js/150-efectos.js)"""
import os, bichos; bichos.U = 1
from bichos import *
from shapely import affinity
P = lambda pts, z0, z1, col, m, b=1.5, rot=0, **k: B(m).add(tr(prism(pts, 0, z1-z0, b), 0, 0, z0, rot=rot, **k), col)
def caja(x, y, z, w, d, h, col, m=None, b=1.5, rot=0): B(m or acero()).add(tr(cbox(w, d, h, b), x, y, z, rot=rot), col)
def cil(x, y, z, r, h, col, m=None, b=1.2, n=28): B(m or acero(), True).add(tr(cyl(r, h, n, b), x, y, z), col)
def tubx(x0, x1, y, z, r, col, m=None): T([(x0, y, z), ((x0+x1)/2, y, z), (x1, y, z)], r, col, m or acero(), n=16)
def remache(x, y, z, r=1.4, col='#d8c8a0'): E(x, y, z, r, r, r*.7, col, acero(), n=10)
def perro_cohete():   # sabueso-trineo a reacción (mira a +x): se cabalga; lomo con silla, orejas-aleta y dos propulsores. Origen en la silla
    R_, RO, CR, OS, DO = '#d8362e', '#a8201e', '#f2e6cc', '#3a4250', '#f0b63a'; gl = gloss(); ac = acero()
    for s in (-1, 1):
        tubx(-46, -8, s*19, 13, 8.4, '#c4ccd6'); tubx(-22, -14, s*19, 13, 9.4, R_, gl); tubx(-50, -42, s*19, 13, 9.6, OS); E(-51, s*19, 13, 2.4, 7.2, 7.2, '#ffb45a', glow(5)); E(-6, s*19, 13, 11, 8.6, 8.6, R_, gl); [tubx(-38+q*7, -36+q*7, s*19, 13, 9, DO) for q in (0, 1)]
        T([(-30, s*12, 14), (-26, s*16, 14)], 4, OS, ac)
        T([(20, s*13, 12), (34, s*21, 8), (47, s*19, 6)], 5.6, CR, gl, 4.8); E(51, s*19, 6, 8.6, 6.4, 5.4, R_, gl); [E(57, s*19+q*3.6, 6, 2.6, 1.7, 2.4, OS, ac, n=10) for q in (-1, 0, 1)]   # patas delanteras, estiradas
    E(-4, 0, 16, 34, 15.5, 13, R_, gl); E(-30, 0, 16, 13, 12, 11, RO, gl); B(gl).add(tr(prism(rrect(-24, -9.5, 16, 9.5, 8), 0, 5, 2), 0, 0, 26), OS); [B(gl).add(tr(prism(rrect(-20+q*13, -6.5, -12+q*13, 6.5, 2.5), 0, 2, .8), 0, 0, 30.6), '#5a6678') for q in range(3)]
    B(ac, True).add(tr(tr(torus(11.6, 2.7, 34, 10), tilt=('Y', math.pi/2)), 25, 0, 20), DO); E(38, 0, 22, 17, 14, 12, R_, gl); E(53, 0, 18, 12, 8, 7.4, CR, gl); E(63.5, 0, 20, 3.4, 4.2, 3.2, '#20242c', gl); P(Polygon([(30, -3.4), (47, -1.6), (47, 1.6), (30, 3.4)]), 31, 34, CR, gl, 1)
    for s in (-1, 1):
        E(44, s*8, 29, 6, 3.6, 3.4, '#20242c', gl, rot=-s*.35); E(45, s*8.2, 31, 4.4, 2.3, 2.4, '#8af4ff', glow(4), rot=-s*.35)
        T([(33, s*10, 28), (24, s*19, 31), (8, s*25, 32), (-6, s*24, 31)], 5.4, RO, gl, 2.2); T([(29, s*14, 33), (18, s*21.5, 35.6), (6, s*24.6, 35)], 1.5, CR, gl, .8)
        [remache(-10+q*13, s*11.4, 26, 1.5, '#ffe0a0') for q in (0, 1)]
    T([(-40, 0, 20), (-52, 0, 27), (-60, 0, 29)], 3.6, R_, gl, 1.8); E(-62, 0, 29.5, 4.2, 4.2, 4.2, DO, ac)
def barricada(i):   # tramo de 96: tablones cruzados sobre sacos terreros, con estacas afiladas mirando al enemigo (-y)
    seed(20+i); [E(x+RNG.uniform(-2, 2), 13+RNG.uniform(-1, 1), 8, 19, 12, 10, jit('#b09a6a', .07), cloth(), rot=RNG.uniform(-.1, .1)) for x in (-34, 0, 34)]; [E(x, 13, 21, 18, 11, 8, jit('#c2ac7c', .07), cloth(), rot=RNG.uniform(-.12, .12)) for x in (-18, 17)]; [T([(x-14, 13, 29), (x, 13.6, 29.8), (x+14, 13, 29)], .8, '#8a7448', cloth(), n=5) for x in (-18, 17)]
    for j, (y, z) in enumerate(((-2, 14), (-9, 24), (1, 32))): B(wood()).add(tr(tr(cbox(98-j*5, 10.5, 5, 1.2), 0, 0, 0, tilt=('X', .25)), RNG.uniform(-2, 2), y, z, rot=RNG.uniform(-.05, .05)), jit(['#9c6b38', '#b07c44', '#8a5a2c'][j], .06)); [remache(x, y, z+5.6, 1.6, '#3a3230') for x in (-38, 38)]
    B(wood()).add(tr(tr(cbox(46, 9, 5, 1.2), 0, 0, 0), -4+i*5, -3, 38, rot=[.5, -.45, .62][i]), '#a87440')
    for x in (-36, -13, 12, 35): x += RNG.uniform(-3, 3); T([(x, 4, 14), (x+RNG.uniform(-2, 2), -14, 22), (x+RNG.uniform(-3, 3), -26, 27)], 3.8, jit('#8a6034', .07), wood(), 3.4, 9); punta(x, -25, 27, 3.6, 13, -math.pi/2, 1.35, '#e6cfa0', wood())
    T([(-30, -12, 32), (-10, -8, 39), (12, -13, 36), (32, -9, 33)], .9, '#7c848e', acero(), n=6); [punta(x, -10, 36, .8, 4, t, .8, '#a8b0ba', acero()) for x in range(-28, 32, 7) for t in (.6, 3.6)]
def tarta_p(i):   # lo que salta de la tarta del Chef: dos pegotes de nata con cola, copete de manga, fresa, media fresa y un trozo de masa
    na = mat('nata', .42, noise=.06, nscale=.06, ao=1, coat=.25)
    if i < 2: seed(i+3); [E(x, y, z, r, r*.9, r*.75, '#fbe6c4', na) for x, y, z, r in ((8, 0, 8, 15), (-2, 6, 7, 11), (-4, -7, 6, 10), (16, 7, 6, 7))]; T([(4, 0, 8), (-14, (-1)**i*4, 6), (-28, (-1)**i*2, 4)], 8.5, '#fbe6c4', na, 1.4); E(-34, (-1)**i*3, 4, 3.2, 2.6, 2.6, '#fbe6c4', na)
    elif i == 2:
        for k in range(5): r = 21-k*4; [E(math.cos(t+k*.35)*r*.62, math.sin(t+k*.35)*r*.62, 4+k*6, r*.42, r*.42, 5.2, '#fbe6c4', na) for t in np.arange(8)*TAU/8]; E(0, 0, 4+k*6, r*.7, r*.7, 6, '#fbe6c4', na)
        E(0, 0, 32, 4, 4, 6, '#fff0d6', na)
    elif i == 3:
        B(gloss(), True).add(tr(tr(lathe([(.4, -20), (5, -17), (11, -8), (15, 3), (14, 10), (8, 14), (.4, 15)], 30), tilt=('Y', math.pi/2)), 0, 0, 12), '#d81f2e'); [E(x, math.sin(t)*r, 12+math.cos(t)*r, 1.3, .9, .9, '#ffd98a', gloss(), n=8) for x, r in ((-10, 9.6), (-3, 13.2), (5, 15.2)) for t in np.arange(-3, 4)*.5+(x % 2)*.2]
        [P(Polygon([(12, -3), (17, 0), (12, 3), (4, 0)]).buffer(.6), 24, 26, '#4c9a34', leaf(), .6) for _ in (0,)]; [T([(14, 0, 12), (15, math.sin(t)*9, 12+math.cos(t)*9), (9, math.sin(t)*14, 12+math.cos(t)*15)], 2.4, '#4c9a34', leaf(), .7) for t in np.arange(-3, 4)*.55]; T([(14, 0, 13), (22, 1, 15)], 1.6, '#6fae3c', leaf(), 1.2)
    elif i == 4:
        Q = Polygon([(math.cos(t)*(16+3*math.cos(t)), math.sin(t)*15) for t in np.linspace(0, TAU, 40)[:-1]]); P(Q, 0, 10, '#d81f2e', gloss(), 3); P(Q.buffer(-2.6), 9, 11, '#f58c86', gloss(), .6); P(Polygon([(-8, 0), (0, -5), (9, 0), (0, 5)]).buffer(1.5), 10.6, 11.6, '#ffe2da', gloss(), .4); [E(math.cos(t)*12.4, math.sin(t)*10.6, 11, 1.4, .8, .8, '#ffe09a', gloss(), n=8, rot=t) for t in np.arange(12)*TAU/12]
    else:
        seed(9); Q = Polygon([(-20, -9), (-7, -15), (12, -11), (20, 1), (11, 12), (-5, 10), (-17, 6)]); P(Q, 0, 11, '#e0a050', cloth(), 3); P(Q.buffer(-3), 10, 13, '#c77f30', cloth(), 1.4); [E(RNG.uniform(-13, 13), RNG.uniform(-7, 7), 13, RNG.uniform(1.4, 3.4), RNG.uniform(1.4, 3), 1.4, jit('#f0c27a', .08), cloth(), n=8) for _ in range(18)]; [E(x, y, 13, 6, 5, 4, '#fbe6c4', na) for x, y in ((-6, -4), (2, 2))]
def mina():
    cil(0, 0, 0, 40, 14, '#3c4654'); cil(0, 0, 12, 33, 7, '#556274'); B(gold(), True).add(tr(torus(36, 2, 40, 8), 0, 0, 14), '#c89a3a'); [(caja(math.cos(t)*41, math.sin(t)*41, 2, 14, 11, 8, '#6a7686', rot=t), remache(math.cos(t)*42, math.sin(t)*42, 10.6, 2.4)) for t in np.arange(6)*TAU/6]; [caja(math.cos(t)*24, math.sin(t)*24, 18, 12, 4, 2.4, '#ffc81a', gloss(), .6, rot=t) for t in np.arange(8)*TAU/8]; cil(0, 0, 18, 13, 5, '#2a323c'); E(0, 0, 24, 9, 9, 7, '#d8202a', gloss())
def tnt():   # caja de cartuchos atados
    [cil(-30+i*20, 0, 0, 0, 0, '#c02020') for i in ()]; [T([(-44, y, z), (0, y, z), (44, y, z)], 11, jit('#d02a24', .05), cloth(), n=20) for y, z in ((-33, 12), (-11, 12), (11, 12), (33, 12), (-22, 31), (0, 31), (22, 31))]; [(E(s*44, y, z, 1.6, 10, 10, '#f0d8b0', cloth()), E(s*45.4, y, z, 1.4, 3, 3, '#4a3a2a', cloth())) for s in (-1, 1) for y, z in ((-22, 31), (0, 31), (22, 31))]
    [T([(x, -46, 10), (x, -34, 34), (x, 0, 44), (x, 34, 34), (x, 46, 10)], 3, '#e8d8b0', cloth(), n=8) for x in (-22, 22)]; caja(0, 0, 40, 34, 26, 7, '#2e3440', b=2); caja(-3, -3, 47, 20, 11, 1.6, '#ff3a2a', glow(2), .4); [cil(-10+i*8, 8, 47, 2.4, 2, ['#ffd23a', '#4ad06a', '#e8e8f0'][i], gloss(), .5) for i in range(3)]; [T([(s*16, 6, 44), (s*30, 14*s, 48), (s*38, 22, 38)], 1.3, c, gloss(), n=6) for s, c in ((-1, '#2f6ae0'), (1, '#ffd23a'))]
def yunque():   # yunque tumbado de costado, que es como se reconoce: cuerno, mesa, cintura y base, con el peso forjado en la chapa
    C, H = '#39414e', '#4a5362'; M_ = lambda P_: [(x, y) for x, y in P_]
    cu = cur([(-15, -10, 0), (-11, 4, 0), (-17, 16, 0), (-34, 24, 0)], 3); cu = [(p[0], p[1]) for p in cu]; perfil = [(-46, -34), (20, -34), (20, -14)]+[(-x, y) for x, y in cu]+[(36, 38), (-36, 38)]+cu[::-1]+[(-40, -20), (-46, -23)]
    P(perfil, 0, 26, C, acero(), 4); P(Polygon(perfil).buffer(-5.5), 25, 29, H, acero(), 2)
    T([(14, -23, 13), (32, -24, 13), (48, -27, 13), (62, -31, 13)], 12.5, C, acero(), 2.6, 24); P([(-46, -38), (22, -38), (22, -30), (-46, -30)], 3, 23, '#aeb9c8', acero(), 2.4); P([(-36, 33), (36, 33), (36, 39), (-36, 39)], 4, 22, '#6d7888', acero(), 2)
    P(rrect(-21, -4, 21, 12, 3), 28, 30.4, '#2a313c', acero(), 1); [cil(a, b, 30, 1.7, 1.2, '#aeb9c8', acero(), .4) for a, b in ((-18, -1), (18, -1), (-18, 9), (18, 9))]; words('100 kg', 0, 4.2, 11, 30.2, 1.6, '#ffd68a')
    P(rrect(-38, -29, -31, -22, 1), 28, 29.6, '#12151b', acero(), .3)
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
def bloque(i): grupo(lambda: bloque_(i), 0, 0, 0, 0, .86)
def bloque_(i):   # cubo hecho de dados: la cara de arriba en relieve
    C = [['#5f9a3e', '#4d8433', '#74ae4c', '#3f702b'], ['#a4abb6', '#8c94a0', '#b8bec8', '#7a828e'], ['#eef0f4', '#d4d8e0', '#ffffff', '#c0c6d0'], ['#2c2468', '#3c2f8a', '#1e1848', '#5a34b0'], ['#4a4a54', '#383842', '#5c5c68', '#2a2a32']][i]; m = [pelo_(), roca(), acero(), cris_(), roca()][i]; seed(60+i); caja(0, 0, 0, 104, 104, 84, ['#7a5230', C[1], C[1], C[1], C[1]][i], soil() if i == 0 else m, 2)
    for x in range(8):
        for y in range(8): B(m).add(tr(cbox(12.6, 12.6, 14+RNG.choice([0, 2, 4, 6]), 1), -45.5+x*13, -45.5+y*13, 78), jit(RNG.choice(C), .05))
    D_ = [['#7a5232', '#64422a', '#8c6340'], C[:3], C[1:], C[:3], C[1:]][i]
    for h_, r_ in ((52, 57.5), (39, 60), (26, 62), (13, 63.5), (0, 64.5)):   # flancos escalonados: por el pie asoma la cara de los lados y se nota que es un cubo
        for q in range(8):
            for s in (-1, 1): u = -45.5+q*13*1.0; c1, c2 = jit(RNG.choice(D_), .06), jit(RNG.choice(D_), .06); B(m).add(tr(cbox(14.7, 9, 12.6, 1), u*1.12, s*(r_-4), h_), c1); B(m).add(tr(cbox(9, 14.7, 12.6, 1), s*(r_-4), u*1.12, h_), c2)
    if i == 3: [caja(-45.5+RNG.randrange(8)*13, -45.5+RNG.randrange(8)*13, 92, 8, 8, 5, '#b86aff', glow(2.4), 1) for _ in range(5)]
def bloque_alto(i):   # el mismo cubo con su cara de delante a la vista (abajo): seis filas de dados arriba y tres de pared, dentro de la misma huella para que encajen en fila
    C = [['#5f9a3e', '#4d8433', '#74ae4c', '#3f702b'], ['#a4abb6', '#8c94a0', '#b8bec8', '#7a828e'], ['#eef0f4', '#d4d8e0', '#ffffff', '#c0c6d0'], ['#2c2468', '#3c2f8a', '#1e1848', '#5a34b0'], ['#4a4a54', '#383842', '#5c5c68', '#2a2a32']][i]; m = [pelo_(), roca(), acero(), cris_(), roca()][i]; pa = [soil(), roca(), acero(), cris_(), roca()][i]; seed(60+i)
    D_ = [['#7a5232', '#64422a', '#8c6340'], [mix(c, '#5a6274', .3) for c in C[:3]], [mix(c, '#5a6478', .3) for c in C[:3]], C[:3], [mix(c, '#000000', .2) for c in C[:3]]][i]
    caja(0, -13, 0, 104, 78, 84, D_[1], pa, 1.5); caja(0, 39, -6, 103, 26, 14, mix(D_[1], '#000000', .35), pa, .5); D_ = ['#c8844a', '#b06f3a', '#d6965a'] if i == 0 else [mix(c, '#d4dcee', .34) for c in D_]
    for x in range(8):
        for y in range(6): e = x in (0, 7) or y in (0, 5); B(m).add(tr(cbox(12.7, 12.7, 14+(5 if e and RNG.random() < .7 else RNG.choice([0, 2, 4])), 1.1), -45.5+x*13, -45.5+y*13, 78), jit(RNG.choice(C), .05))
        for k in range(3): hb = i == 0 and (k == 0 or (k == 1 and RNG.random() < .35)); c = RNG.choice(C) if hb else RNG.choice(D_); B(m if hb else pa).add(tr(tr(cbox(12.5, 9.4, 9+RNG.choice([0, 1.5]), .9), 0, 0, 0, tilt=('X', -.42)), -45.5+x*13, 31+k*8.7, 84-k*26), jit(c, .06))
    if i == 3: [caja(-45.5+RNG.randrange(8)*13, -45.5+RNG.randrange(6)*13, 92, 8, 8, 5, '#b86aff', glow(2.4), 1) for _ in range(4)]
def cris_(): return mat('obsid', .12, noise=.1, nscale=3, coat=1, ao=.4)
def artefacto(): caja(0, 0, 0, 96, 96, 20, '#e07a50', gloss(), 9); caja(0, 0, 18, 82, 82, 6, '#fff6ea', gloss(), 6); [T([(0, 0, 26), (math.cos(t)*14, math.sin(t)*14, 27), (math.cos(t)*30, math.sin(t)*30, 26)], 5, '#e07a50', gloss(), 3, 10) for t in np.arange(8)*TAU/8]
def cereza(): [E(x, y, 26, 26, 26, 25, '#d81c2c', gloss(), n=36) for x, y in ((-25, 18), (24, 26))]; [T([(x, y, 48), (x*.5+8, y-34, 60), (16, -44, 52)], 2.6, '#4a7a24', leaf(), n=8) for x, y in ((-25, 16), (24, 24))]; [E(30+i*10, -46+i*9, 52, 20, 9, 2, '#4fa83a', leaf(), rot=.6+i*.5) for i in range(2)]
def huevo(): E(0, 0, 38, 34, 44, 36, '#fdf4d0', gloss(), n=44); seed(4); [E(math.cos(t)*r, math.sin(t)*r*1.2, 38+34*math.sqrt(max(0, 1-(r/36)**2)), 3.4, 3.4, 1.6, '#b8d8a0', cloth(), n=9) for t, r in ((RNG.uniform(0, 6.2), RNG.uniform(3, 27)) for _ in range(22))]
def calabaza():
    [E(math.cos(t)*21, math.sin(t)*21, 28, 26, 19, 27, jit('#ec7a1c', .05), gloss(), rot=t) for t in np.arange(9)*TAU/9]; T([(0, 0, 50), (4, -2, 62), (14, -7, 68)], 6, '#5a7a2c', wood(), 4.6, 10); T([(6, 2, 56), (26, 12, 60), (40, 4, 54), (48, 16, 48)], 1.7, '#5a9a34', leaf(), n=7); [E(x, y, 58, 14, 11, 2.4, '#5aa83a', leaf(), rot=r) for x, y, r in ((-14, -8, .4), (10, 16, 1.4))]
def cono(x, y, r):   # altavoz: aro atornillado, membrana hundida y tapa del centro
    B(gloss(), True).add(tr(torus(r*.93, r*.12, 40, 10), x, y, 27), '#15131a'); B(cloth(), True).add(tr(lathe([(0, 27), (r*.3, 27), (r*.42, 28), (r*.6, 27.6), (r*.74, 30.5), (r*.86, 28), (r*.9, 26)], 40), x, y, 0), '#5d556e'); E(x, y, 27, r*.34, r*.34, r*.3, '#a79fb8', gloss(), n=24)
    for k in range(6): a = k*TAU/6+.3; E(x+math.cos(a)*r*.95, y+math.sin(a)*r*.95, 28.4, 1.5, 1.5, 1.2, '#d8d4e0', acero(), n=8)
def mueble(w, h):   # caja forrada con ribete dorado y cantoneras de metal
    B(cloth()).add(tr(cbox(w, h, 26, 5), 0, 0, 0), '#3b3348'); a, b = w/2-6, h/2-6
    for s in (-1, 1): B(gloss()).add(tr(cbox(a*2+2, 2.4, 2, .8), 0, s*b, 25.6), '#e8b83a'); B(gloss()).add(tr(cbox(2.4, b*2+2, 2, .8), s*a, 0, 25.6), '#e8b83a')
    for s in (-1, 1):
        for q in (-1, 1): B(acero(), True).add(tr(cbox(15, 15, 5, 2.4), s*(w/2-6), q*(h/2-6), 24), '#c8ccd8'); E(s*(w/2-6), q*(h/2-6), 29.4, 2, 2, 1.4, '#8a90a0', acero(), n=10)
def ampli(): mueble(96, 96); [cono(s*21, q*19-6, 18) for s in (-1, 1) for q in (-1, 1)]; B(gloss()).add(tr(cbox(76, 11, 4, 1), 0, 37, 25), '#e8b83a'); [B(gloss(), True).add(tr(cyl(3.2, 4, 14, 1), x, 37, 29), c) for x, c in ((-28, '#f4f4f8'), (-17, '#f4f4f8'), (-6, '#f4f4f8'), (5, '#ff4a90'), (28, '#ff3a3a'))]
def torre_(): mueble(76, 118); [cono(s*17, q*31+2, 15) for s in (-1, 1) for q in (-1, 0, 1)]; T([(-14, -52, 27), (-14, -56, 36), (14, -56, 36), (14, -52, 27)], 2.2, '#c8ccd8', acero(), n=8)
def espoleta(z, x=-34, col='#c8ced8'):   # cabeza roscada, palanca y anilla (el objeto mira a +x; la espoleta queda en -x)
    B(acero(), True).add(tr(lathe([(11, 0), (11, 9), (8, 12), (8, 17), (0, 17)], 24), x+4, 0, z, tilt=('Y', -math.pi/2)), col); P([(x-16, -5), (x+30, -7), (x+44, -4), (x+44, 4), (x+30, 7), (x-16, 5)], z+15, z+19, '#8c96a4', acero(), 1); B(acero(), True).add(tr(torus(10, 2.2, 28, 8), x-12, 21, z+4), '#e8c050')
def granada(lazo=False):   # de piña: cuerpo a gajos; la de broma es fucsia y lleva un lazo de regalo
    c = '#f0459a' if lazo else '#5f7434'; h = '#a8206a' if lazo else '#36441c'; E(6, 0, 30, 40, 30, 30, h, gloss() if lazo else mat('granada', .5, metal=.2, noise=.2, nscale=3, ao=.8), n=40)
    for i in range(6):
        u = -.92+i*.37; r = 30*math.cos(u); x = 6+40*math.sin(u)
        for k in range(10): a = k*TAU/10+(i % 2)*.31; q = caja_gajo(x, r, a, u); B(gloss() if lazo else mat('granada2', .45, metal=.25, noise=.25, nscale=3, ao=.8)).add(q, jit(c, .04))
    espoleta(28)
    if lazo: T([(8, -31, 34), (8, -20, 56), (8, 0, 65), (8, 20, 56), (8, 31, 34)], 4.6, '#ffe05a', cloth(), n=12); [E(8+s*5, s*15, 66, 9, 14, 6, '#ffe05a', cloth(), rot=-s*.35) for s in (-1, 1)]; E(8, 0, 68, 6, 6, 6, '#f6c02a', cloth())
def caja_gajo(x, r, a, u): return tr(tr(cbox(11.6, max(5, r*.56), 6, 2.2), 0, 0, 0, tilt=('X', math.pi/2-a)), x, math.cos(a)*(r-1), 30+math.sin(a)*(r-1))
def bomba_azul():   # esfera azul cobalto con remache dorado y mecha encendida
    E(0, 0, 40, 42, 42, 42, '#2348c8', gloss(), n=46); B(gold(), True).add(tr(lathe([(17, 0), (18, 5), (16, 9), (11, 11), (0, 11)], 30), 14, -16, 73, tilt=('X', .35)), '#e8b43c'); B(gold(), True).add(tr(torus(41.6, 3, 48, 8), 0, 0, 40, tilt=('X', .55)), '#e8b43c'); E(-15, 17, 71, 7, 7, 5, '#e8b43c', gold())
    T([(16, -20, 82), (24, -33, 94), (38, -38, 92), (48, -32, 84)], 3.6, '#e8d8b0', cloth(), n=10); E(49, -31, 84, 6, 6, 6, '#ffcf4a', glow(5)); [T([(49, -31, 84), (49+math.cos(a)*13, -31+math.sin(a)*13, 86)], 1.8, '#fff2a0', glow(4), .3, 4) for a in np.arange(6)*TAU/6+.2]
def bomba_pulso():   # disco adhesivo con núcleo azul y tres garras
    cil(0, 0, 0, 42, 13, '#2c3444'); B(acero(), True).add(tr(torus(40, 4.2, 46, 8), 0, 0, 13), '#e6ecf4'); cil(0, 0, 12, 29, 8, '#4a566c'); B(glow(4), True).add(tr(torus(23, 3.4, 40, 8), 0, 0, 21), '#4ad4ff'); E(0, 0, 20, 14, 14, 11, '#b4f2ff', glow(5)); [caja(math.cos(a)*41, math.sin(a)*41, 6, 24, 17, 13, '#f28a2c', gloss(), 3, a) for a in np.arange(3)*TAU/3+.52]; [E(math.cos(a)*34, math.sin(a)*34, 16, 3, 3, 3, '#4ad4ff', glow(4), n=12) for a in np.arange(3)*TAU/3+1.57]
def globo():   # globo de agua lleno de pintura, con su nudo
    E(4, 0, 38, 42, 36, 36, '#18b8d8', gloss(), n=46); E(-34, 0, 38, 12, 11, 11, '#18b8d8', gloss()); B(gloss(), True).add(tr(lathe([(3, 0), (5, 6), (12, 14), (10, 15), (0, 9)], 22), -42, 0, 38, tilt=('Y', -math.pi/2)), '#0e8cb0'); E(14, -14, 66, 13, 7, 3, '#c8fbff', gloss(), rot=.4)
TODAS = [lambda: barricada(0), lambda: barricada(1), lambda: barricada(2), mina, tnt, yunque, lambda: grupo(bomba, 0, 0, 0, 0, .82), lambda: trampa(0), lambda: trampa(1), tripode, lambda: torreta(1), lambda: torreta(2), lambda: torreta(3), dispensador, teleport, robot]+[(lambda i=i: bloque(i)) for i in range(5)]+[artefacto, cereza, huevo, calabaza, ampli, torre_, granada, bomba_azul, lambda: granada(True), bomba_pulso, globo]
def botiquin():   # maletín de primeros auxilios
    caja(0, 4, 0, 96, 74, 24, '#c8ccd4', gloss(), 9); caja(0, 4, 20, 90, 68, 10, '#fbfbf8', gloss(), 8); caja(0, 4, 29, 17, 48, 4.4, '#e0202c', gloss(), 2.4); caja(0, 4, 29.2, 48, 17, 4.4, '#e0202c', gloss(), 2.4)
    T([(-20, -33, 16), (-18, -47, 18), (0, -50, 19), (18, -47, 18), (20, -33, 16)], 4.6, '#3a4250', gloss(), n=18); [caja(s*30, -35, 12, 13, 7, 12, '#e8b83a', gold(), 1.6) for s in (-1, 1)]
    for s in (-1, 1): [(caja(s*41, 4+q*27, 22, 13, 13, 9, '#aeb6c2', acero(), 3), remache(s*42, 4+q*28, 31.4, 2, '#e8ecf4')) for q in (-1, 1)]
def iman():   # herradura con las puntas de acero hacia arriba
    A = np.linspace(0, math.pi, 26); U_ = [(math.cos(a)*44, 8+math.sin(a)*42) for a in A]+[(-44, -18), (-18, -18)]+[(math.cos(a)*18, 8+math.sin(a)*17) for a in A[::-1]]+[(18, -18), (44, -18)]
    P(U_, 0, 24, '#d8202c', gloss(), 5); [P([(s*17.4, -18), (s*44.6, -18), (s*44.6, -44), (s*17.4, -44)][::s], 0, 24.6, '#dfe6f0', acero(), 4) for s in (-1, 1)]
    T([(math.cos(a)*36, 8+math.sin(a)*34, 23.5) for a in np.linspace(.6, 2.5, 18)], 2.2, '#ff8a84', gloss(), .8, 8); [caja(s*31, -19, 1, 28.5, 3.4, 24.6, '#7a0e18', gloss(), .8) for s in (-1, 1)]
def estrella_(R, r, n=5): return [(math.sin(i*math.pi/n)*(r if i % 2 else R), -math.cos(i*math.pi/n)*(r if i % 2 else R)) for i in range(2*n)]
def estrellon():   # estrella de furia: maciza, con un rayo encendido encima
    from shapely.geometry import Polygon as Pg
    R = lambda a, b, k: list(Pg(estrella_(a, b)).buffer(-3).buffer(3+k, quad_segs=6).exterior.coords)[:-1]
    P(R(49, 26, 7), 0, 16, '#f29a16', gloss(), 5)
    e = estrella_(47, 23); V = [(0, 0, 34)]+[(x, y, 15) for x, y in e]; F = [(0, 1+i, 1+(i+1) % 10) for i in range(10)]   # diez facetas que suben al centro
    n = [np.cross(np.subtract(V[b], V[a]), np.subtract(V[c], V[a]))[2] for a, b, c in F]; F = [f if k > 0 else f[::-1] for f, k in zip(F, n)]
    B(gloss()).add((np.array(V, float), F), '#ffc62e')
    P([(7, -31), (-18, 5), (-3.5, 5), (-9, 30), (18, -8), (3.5, -8)][::-1], 22, 37, '#fff6c0', glow(2.2), 1.6)
def escudo_():   # escudo de caballero tumbado
    H = lambda k: [(-42*k, -40*k), (-22*k, -45*k), (0, -49*k), (22*k, -45*k), (42*k, -40*k), (43*k, -8*k), (36*k, 18*k), (22*k, 38*k), (0, 54*k), (-22*k, 38*k), (-36*k, 18*k), (-43*k, -8*k)]
    P(H(1.04), 0, 12, '#c4ccd8', acero(), 4); P(H(.84), 10, 17, '#2464e0', gloss(), 3); P([(-6, -42), (6, -42), (6, 42), (0, 46), (-6, 42)], 16, 21, '#ffc02a', gloss(), 1.8); P([(-34, -13), (34, -13), (34, -1), (-34, -1)], 16, 21, '#ffc02a', gloss(), 1.8)
    B(gloss(), True).add(tr(lathe([(0, 13), (8, 11), (14, 5), (16, 0)], 30), 0, -7, 20), '#ffd050'); [remache(x*.94, y*.94, 12.4, 2.6, '#f4f8ff') for x, y in H(1.0)[::2]]
def cofre_():   # cofre abierto rebosando oro
    seed(31); [caja(0, -6+j*11, 0, 100, 10.4, 24, jit('#9a5c26', .08), wood(), 1.4) for j in range(5)]; caja(0, 16, 17, 86, 40, 8, '#3a1e0c', wood(), 1)
    [caja(0, -47+j*9.4, 20+j*3.4, 100, 9.8, 8, jit('#b06c2e', .08), wood(), 1.6) for j in range(4)]; [caja(s*40, -33, 25, 11, 40, 9, '#e8b83a', gold(), 2) for s in (-1, 1)]
    for s in (-1, 1): caja(s*47, 16, 2, 8, 56, 27, '#e8b83a', gold(), 2.4); caja(0, 16+s*25, 2, 100, 7, 27, '#c8882a', gold(), 2)
    for i in range(54):
        x, y = RNG.uniform(-38, 38), RNG.uniform(0, 32); z = 24+16*max(0, 1-(x/42)**2-((y-16)/22)**2)+RNG.uniform(0, 3); B(gold(), True).add(tr(cyl(7.4, 2.4, 18, .7), x, y, z, tilt=(RNG.choice('XY'), RNG.uniform(-.6, .6))), jit('#ffcf3a', .06))
    [E(x, y, 43, 6, 6, 5, c, gloss(), n=6) for x, y, c in ((-15, 9, '#ff2f4a'), (13, 20, '#2fc8ff'), (24, 8, '#3ae07a'))]; caja(0, 43, 14, 18, 8, 14, '#f4d060', gold(), 2.4); cil(0, 47, 18, 3, 6, '#2a1608')
def tortitas():   # plato de tortitas con sirope, mantequilla y dos lonchas de beicon, visto desde arriba y un poco ladeado
    seed(31); B(gloss(), True).add(tr(lathe([(.4, 3), (34, 3), (40, 5), (56, 11), (58, 13), (56, 14), (40, 8), (.4, 6)], 60), 0, 4), '#dfe8f2'); B(gloss(), True).add(tr(torus(52, 1.4, 60, 6), 0, 4, 12.6), '#5aa0d8')
    for i, (x, y, r) in enumerate(((3, 6, 41), (-3, 3, 40), (2, 1, 38), (-1, 0, 37))): z = 8+i*9; B(cloth(), True).add(tr(lathe([(.4, 0), (r-3, 0), (r, 3), (r, 6), (r-3, 9), (.4, 9.6)], 48), x, y, z), '#f2c878'); B(cloth(), True).add(tr(lathe([(r-1.4, 7.4), (r-4, 9.6), (r-9, 10), (.4, 10.2)], 48), x, y, z), jit('#c8782a', .04))
    sir = mat('sirope', .06, coat=1, spec=.8, ao=.2); DR = [(.15, 40, 4), (.75, 31, 5), (1.45, 42, 5), (2.2, 33, 6), (2.95, 41, 4), (3.7, 30, 5), (4.6, 33, 6), (5.5, 32, 5)]; rr = lambda a: min(35, 22+sum((l-21)*math.exp(-(((a-b+math.pi) % TAU-math.pi)/(w*.052))**2) for b, l, w in DR)); V = [(rr(a)*t*math.cos(a), rr(a)*t*math.sin(a), 44+4*(1-t**7)) for t in np.linspace(.001, 1, 14) for a in np.arange(120)*TAU/120]
    B(sir, True).add((np.array(V), [[k*120+i, (k+1)*120+i, (k+1)*120+(i+1) % 120, k*120+(i+1) % 120] for k in range(13) for i in range(120)]), '#8a3408')
    for a, l, w in DR:
        if l > 39: T([(31*math.cos(a), 31*math.sin(a), 45), (36*math.cos(a), 36*math.sin(a), 43), (38*math.cos(a), 38*math.sin(a)+2, 32), (39*math.cos(a), 39*math.sin(a)+4, 24)], w-.6, '#8a3408', sir, w, 12)
    caja(2, -2, 47, 17, 15, 9, '#ffe27a', gloss(), 2.4, .5)
    for x, y, r in ((-24, -30, -.5), (24, -32, .5)): V = [(x+math.cos(r)*u*30-math.sin(r)*v*7, y+math.sin(r)*u*30+math.cos(r)*v*7, 45+3.6*math.sin(u*10)) for u in np.linspace(-1, 1, 30) for v in (-1, -.33, .33, 1)]; C_ = [lin(('#8f2018', '#f2b09a', '#b8362a', '#8f2018')[j]) for _ in range(30) for j in range(4)]; F = [[i*4+j, (i+1)*4+j, (i+1)*4+j+1, i*4+j+1] for i in range(29) for j in range(3)]; B(cloth(), True).add((np.array(V), [f_[::-1] for f_ in F]), np.array(C_))
def pocion():   # frasco redondo de poción roja, con corcho, collar de oro y etiqueta de corazón
    liq = mat('pocion', .05, coat=1, spec=1, ao=0, emit=.25); E(0, 14, 34, 39, 39, 34, '#e01c2c', liq, n=48); E(-15, 0, 60, 11, 7, 4, '#ffd8d0', gloss(), rot=-.7); E(-24, 12, 57, 4, 4, 2, '#ffe8e0', gloss()); [E(x, y, z, r, r, r*.7, '#ff8a80', glow(.6)) for x, y, z, r in ((14, 26, 61, 4), (22, 14, 59, 3), (8, 38, 57, 3), (20, 32, 55, 2.4))]
    def cu(): B(gloss(), True).add(lathe([(14, 0), (12, 8), (12, 20), (16, 22), (16, 27), (11, 27)], 34), '#d8e8f4'); B(gold(), True).add(tr(torus(13, 3, 34, 9), 0, 0, 5), '#f0b83a'); B(wood(), True).add(tr(lathe([(10.6, 0), (11.6, 11), (10, 14), (.4, 14)], 26), 0, 0, 24), '#b87838')
    grupo(lambda: inclina(cu, 0, 0, 0, -1.571), 0, -20, 34); H_ = Polygon([(11*math.sin(t)**3, 16-(9*math.cos(t)-3.4*math.cos(2*t)-1.4*math.cos(3*t)-.6*math.cos(4*t))) for t in np.linspace(0, TAU, 40, endpoint=False)]); P(H_, 64, 68, '#fff0dc', gloss(), 1.4)
def manzana():   # manzana roja con motas, rabito y hoja
    seed(33); R_ = [(math.cos(t), math.sin(t)) for t in np.arange(1)]; g_ = ball(1, 56); V = g_[0].copy(); a = np.arctan2(V[:, 1], V[:, 0]); w = np.hypot(V[:, 0], V[:, 1]); k = 1+.016*np.cos(a*5)*w; V = np.c_[V[:, 0]*42*k, V[:, 1]*42*k, V[:, 2]*36*(1-.0*w)-22*np.exp(-(w/.26)**2)*(V[:, 2] > 0)+36]; c = np.clip(.5+.5*np.sin(a+.6)+.18*np.sin(a*23), 0, 1)[:, None]; B(gloss(), True).add((V, g_[1]), lin('#d01820')*(1-c*.38)+lin('#ffb03a')*c*.38)
    [E(x, y, 36+36*math.sqrt(max(0, 1-(x*x+y*y)/42**2)), 1.4, 1.4, .8, '#ffe6b0', cloth(), n=7) for x, y in ((RNG.gauss(0, 18), RNG.gauss(0, 18)) for _ in range(26)) if 14 < math.hypot(x, y) < 38]; T([(0, 0, 48), (3, -6, 66), (10, -16, 78)], 3, '#5a3418', wood(), 4, 10); E(26, -26, 72, 21, 9, 3, '#5ab83a', leaf(), rot=-.7); T([(10, -12, 75), (26, -26, 76), (40, -39, 74)], 1, '#c8f0a0', leaf(), n=6); E(-14, -14, 66, 9, 5, 3, '#ffd8c8', gloss(), rot=-.8)
def muslo():   # muslo asado con su hueso
    seed(12); T([(12, -14, 20), (30, -32, 20), (44, -46, 20)], 7.6, '#f6ecd8', cloth(), 6.4, 16); [E(x, y, 20, 9, 9, 8.6, '#fdf6e6', cloth(), n=18) for x, y in ((50, -44), (42, -53))]
    E(-14, 14, 24, 40, 32, 25, '#a8501a', gloss(), rot=-.78, n=44); E(8, -9, 22, 21, 17, 17, '#b85e22', gloss(), rot=-.78, n=30); E(-20, 12, 34, 27, 20, 17, '#c8702a', gloss(), rot=-.78, n=36)
    [T([(-38+i*13, 6+i*10-14, 44-abs(i-1)*3), (-28+i*13, 12+i*10-14, 47-abs(i-1)*3), (-18+i*13, 22+i*10-14, 44-abs(i-1)*3)], 1.8, '#5e260a', cloth(), n=8) for i in range(3)]; [E(-44+i*20, 40-abs(i-1)*4+i*3, 4, 18, 11, 5, jit('#5aa83a', .1), leaf(), rot=i*.6+.4) for i in range(3)]
def moneda_():   # moneda grande con estrella en relieve y canto estriado
    cil(0, 0, 0, 50, 9, '#d8860e', gloss(), 1.6, 56); [caja(math.cos(a)*50, math.sin(a)*50, .6, 4, 3.4, 8, '#e09a22', gloss(), .8, a) for a in np.arange(40)*TAU/40]; B(gloss(), True).add(tr(torus(43, 4, 56, 10), 0, 0, 9), '#ffc62e'); cil(0, 0, 8, 40, 2, '#f7a416', gloss(), .8, 56); P(estrella_(31, 14)[::-1], 9, 16, '#ffd84a', gloss(), 3)
def rota(p, a): return [(x*math.cos(a)-y*math.sin(a), x*math.sin(a)+y*math.cos(a)) for x, y in p]
def flecha_(x0, x1, y=0, w=7, h=17, l=26): return [(x0, y-w), (x1-l, y-w), (x1-l, y-h), (x1, y), (x1-l, y+h), (x1-l, y+w), (x0, y+w)]
def ic_espada():
    a = -math.pi/4; P(rota([(-18, -8.5), (44, -8.5), (60, 0), (44, 8.5), (-18, 8.5)], a), 4, 17, '#dfe8f4', acero(), 5); P(rota([(-16, -1.8), (42, -1.8), (46, 0), (42, 1.8), (-16, 1.8)], a), 14, 18.4, '#7fb4ff', gloss(), .6)
    P(rota([(-26, -26), (-17, -26), (-15, 0), (-17, 26), (-26, 26), (-28, 0)], a), 2, 22, '#ffb81a', gloss(), 4); P(rota([(-50, -6), (-26, -6), (-26, 6), (-50, 6)], a), 4, 17, '#7a3418', cloth(), 4)
    for i in range(3): P(rota([(-46+i*7, -6.6), (-43+i*7, -6.6), (-43+i*7, 6.6), (-46+i*7, 6.6)], a), 5, 18, '#ffb81a', gloss(), .8)
    x, y = rota([(-55, 0)], a)[0]; E(x, y, 12, 9, 9, 9, '#ff2f4a', gloss(), n=24); x, y = rota([(-21, 0)], a)[0]; E(x, y, 21, 5, 5, 4, '#ff2f4a', gloss(), n=18)
def ic_estallido():
    s_ = lambda R, r, n, g: rota(estrella_(R, r, n), g); P(s_(58, 34, 11, .1), 0, 12, '#d8301a', gloss(), 4); P(s_(46, 27, 11, .32), 10, 22, '#ff8a1a', gloss(), 4); P(s_(32, 18, 9, .1), 20, 30, '#ffd23a', gloss(), 4); E(0, 0, 30, 13, 13, 7, '#fff6c8', glow(2.4))
def ic_diana():
    B(gloss(), True).add(tr(torus(37, 7, 60, 14), 0, 0, 10), '#e8edf6'); B(gloss(), True).add(tr(torus(37, 2.4, 60, 8), 0, 0, 17), '#ff3a4a')
    for a in range(4): P(rota([(24, -5), (57, -5), (57, 5), (24, 5)], a*math.pi/2), 4, 22, '#c2cad8', acero(), 2.6); P(rota([(22, -2), (54, -2), (54, 2), (22, 2)], a*math.pi/2), 20, 24, '#ff3a4a', gloss(), .8)
    E(0, 0, 12, 8, 8, 7, '#ff2438', glow(3))
def ic_rapido():
    for i, c in ((0, '#1fae6a'), (1, '#4ff0a0')): x = -34+i*36; P([(x-10, -44), (x+10, -44), (x+40, 0), (x+10, 44), (x-10, 44), (x+18, 0)], i*4, 18+i*5, c, gloss(), 5)
def ic_recarga():
    A = np.linspace(-.35, 4.4, 40); P([(math.cos(a)*48, math.sin(a)*48) for a in A]+[(math.cos(a)*29, math.sin(a)*29) for a in A[::-1]], 2, 20, '#3ac0ff', gloss(), 5)
    c_ = lambda a, r: (math.cos(a)*r, math.sin(a)*r); P([c_(-.3, 16), c_(-.3, 62), (c_(-1.05, 40)[0], c_(-1.05, 40)[1])], 3, 24, '#c8f0ff', gloss(), 4)
def ic_balas():
    for i, x in enumerate((-31, 0, 31)):
        y = [5, -4, 5][i]; T([(x, 42+y, 14), (x, 10+y, 14), (x, -8+y, 14)], 12.6, '#f0b63a', gloss(), n=24); T([(x, 46+y, 14), (x, 42+y, 14)], 14.4, '#c88a1c', gloss(), n=8); T([(x, -8+y, 14), (x, -26+y, 14), (x, -44+y, 14)], 12, '#e0703a', gloss(), 2.4, 18); T([(x-4, 30+y, 26), (x-4, -2+y, 26)], 1.6, '#fff2c0', gloss(), n=8)
def ic_bota():
    P([(-26, -50), (12, -50), (13, -4), (30, 6), (52, 14), (56, 30), (54, 38), (-28, 38), (-30, 10)], 2, 26, '#a8582a', cloth(), 8); P([(-31, 34), (58, 34), (58, 48), (4, 48), (0, 44), (-8, 48), (-31, 48)], 0, 28, '#3a2416', gloss(), 3); P([(-31, -56), (17, -56), (18, -42), (-31, -42)], 0, 31, '#f4e2c0', cloth(), 5)
    T([(4, -30, 27), (16, -26, 28)], 2.6, '#ffd24a', gloss(), n=6); T([(4, -14, 27), (18, -10, 28)], 2.6, '#ffd24a', gloss(), n=6); E(48, 24, 24, 9, 9, 6, '#ffb81a', gloss())
    for i in range(4): P(rota([(0, -5), (34-i*5, -8), (40-i*6, -2), (30-i*5, 5), (0, 5)], math.pi+.62-i*.36), 26+i*1.5, 32+i*1.5, '#eef6ff', cloth(), 2.4, tx=-22, ty=2+i*5) if 0 else P([(x-20, y-2+i*6) for x, y in rota([(0, -5), (34-i*5, -8), (40-i*6, -2), (30-i*5, 5), (0, 5)], math.pi+.62-i*.36)], 26+i*1.5, 32+i*1.5, '#eef6ff', cloth(), 2.4)
def ic_corazon(c='#e8182c'):
    from shapely.geometry import Polygon as Pg_; H = Pg_([(16*math.sin(a)**3*3.3, -(13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a))*3.2-4) for a in np.linspace(0, TAU, 90, endpoint=False)]).buffer(0)
    for d, z, k, b in ((0, 0, -.28, 3), (-4, 13, 0, 9)): q = H.buffer(d).buffer(9).buffer(-12).buffer(3).simplify(.25); P(list(q.exterior.coords)[:-1], z, z+13, mix(c, '#000000' if k < 0 else '#ff8a90', abs(k)), gloss(), b)
    E(-25, -21, 25, 9, 5.5, 3, '#ffd0d4', gloss(), rot=-.6)
def ic_corazon_mas(): ic_corazon('#f0344a'); P([(-6, -24), (6, -24), (6, -8), (22, -8), (22, 4), (6, 4), (6, 20), (-6, 20), (-6, 4), (-22, 4), (-22, -8), (-6, -8)], 24, 35, '#ffffff', gloss(), 3)
def ic_rayo(): R_ = [(12, -58), (-34, 6), (-6, 6), (-18, 58), (36, -14), (6, -14), (24, -58)]; P([(x*1.08, y*1.05) for x, y in R_], 0, 12, '#e07a10', gloss(), 3); P([(x*.92, y*.94) for x, y in R_], 10, 25, '#ffd42a', gloss(), 5)
def ic_copo():
    for i in range(6):
        a = i*TAU/6+math.pi/6; P(rota([(0, -5.4), (52, -5.4), (58, 0), (52, 5.4), (0, 5.4)], a), 2, 18, '#a8e4ff', gloss(), 4)
        for d, l in ((26, 20), (40, 13)):
            for s in (-1, 1): p = rota([(0, -3.8), (l, -3.8), (l+3, 0), (l, 3.8), (0, 3.8)], s*1.0); P(rota([(x+d, y) for x, y in p], a), 3, 16, '#d8f4ff', gloss(), 2.6)
    P(rota(estrella_(20, 17.4, 6), 0), 12, 26, '#ffffff', gloss(), 4)
def ic_gota(): A = np.linspace(-.35, math.pi+.35, 30); P([(0, -58)]+[(math.cos(a)*37, 14+math.sin(a)*37) for a in A], 0, 34, '#d81830', gloss(), 14); E(-15, 16, 31, 6, 12, 3, '#ffc0c8', gloss(), rot=.3)
def ic_perfora():
    P([(-8, -52), (8, -54), (10, -16), (7, -9), (-7, -10), (-10, -18)], 0, 18, '#8a94a8', acero(), 3); P([(-8, 52), (8, 54), (10, 16), (7, 9), (-7, 10), (-10, 18)], 0, 18, '#8a94a8', acero(), 3); [E(math.cos(a)*r, math.sin(a)*r, 14, 3.4, 3, 3, '#c0c8d8', acero(), n=7) for a, r in ((.9, 26), (2.2, 24), (4, 25), (5.4, 27))]
    P(flecha_(-56, 58, 0, 5.6, 17, 32), 14, 30, '#ff7a2a', gloss(), 4); P([(-58, -15), (-44, -15), (-34, -5), (-34, 5), (-44, 15), (-58, 15), (-48, 0)], 13, 26, '#ffd24a', gloss(), 2.6)
def ic_varios():
    for i, a in enumerate((-.62, .62, 0)): P([(x-40, y+(0)) for x, y in rota(flecha_(4, 98 if not a else 90, 0, 5.4, 15, 28), a)], 4+(i == 2)*8, 18+(i == 2)*10, ['#3a9cf0', '#3a9cf0', '#8fe0ff'][i], gloss(), 4)
    E(-40, 0, 16, 13, 13, 11, '#ffffff', glow(1.6))
def ic_libro():
    P([(-40, -50), (42, -50), (44, -46), (44, 46), (42, 50), (-40, 50)], 0, 7, '#5a20a8', cloth(), 2.6); P([(-34, -45), (39, -45), (39, 45), (-34, 45)], 6, 20, '#f6ecd4', cloth(), 1); P([(-40, -50), (42, -50), (44, -46), (44, 46), (42, 50), (-40, 50)], 19, 27, '#7a34d8', cloth(), 3); T([(-40, -48, 13), (-40, 48, 13)], 13.5, '#6428b8', cloth(), n=20)
    for x, y, a in ((34, -40, 0), (34, 40, math.pi/2)): P([(p+x, q+y) for p, q in rota([(-14, -9), (9, -9), (9, 14), (3, 14), (-14, -3)], a)], 25, 30, '#ffc02a', gloss(), 1.6)
    [T([(-53, y, 13), (-46, y, 25), (-34, y, 28)], 2.6, '#ffc02a', gloss(), n=8) for y in (-32, 32)]; P(rota(estrella_(22, 20, 4), 0), 25, 31, '#ffc02a', gloss(), 2); E(4, 0, 30, 0.1, 0.1, 0.1, '#ffffff', gloss(), n=6); E(0, 0, 31, 11, 11, 8, '#38e8ff', gloss(), n=8)
def ic_reloj():
    for s in (-1, 1): P([(-38, s*50-7), (38, s*50-7), (38, s*50+7), (-38, s*50+7)], 0, 32, '#e8a01c', gloss(), 5); T([(s*31, -44, 10), (s*31, 44, 10)], 4, '#c87a14', gloss(), n=8)
    P([(-24, -43), (24, -43), (22, -22), (4, 0), (22, 22), (24, 43), (-24, 43), (-22, 22), (-4, 0), (-22, -22)], 6, 26, '#bfe8f8', gloss(), 7); P([(-17, -30), (17, -30), (14, -18), (2, -4), (-2, -4), (-14, -18)], 24, 29, '#ffc84a', cloth(), 2); P([(-19, 40), (-15, 26), (0, 14), (15, 26), (19, 40)], 24, 29, '#ffc84a', cloth(), 2); T([(0, -4, 27), (0, 16, 27)], 1.6, '#ffc84a', cloth(), n=6); T([(-18, -36, 27), (-17, -24, 27)], 2, '#ffffff', gloss(), n=6)
def ic_llama():
    F_ = [(2, -60), (20, -34), (22, -18), (32, -30), (42, -2), (38, 28), (20, 48), (0, 53), (-20, 48), (-38, 28), (-40, 2), (-28, -22), (-20, -8), (-10, -28)]
    from shapely.geometry import Polygon as Pg_; suav = lambda p: list(Pg_(p).buffer(-4).buffer(8).buffer(-4).exterior.coords)[:-1]
    P(suav(F_), 0, 14, '#e0281a', gloss(), 6); P(suav([(x*.7, y*.7+15) for x, y in F_]), 11, 24, '#ff8a1a', gloss(), 5); P(suav([(x*.4, y*.42+27) for x, y in F_]), 21, 31, '#ffe04a', glow(1.5), 3)
def ic_alcance():
    P([(-60, 0), (-32, -24), (-32, -9), (32, -9), (32, -24), (60, 0), (32, 24), (32, 9), (-32, 9), (-32, 24)], 0, 12, '#1a6a9c', gloss(), 3); P([(-51, 0), (-37, -13), (-37, -4.4), (37, -4.4), (37, -13), (51, 0), (37, 13), (37, 4.4), (-37, 4.4), (-37, 13)], 10, 21, '#6fe0ff', gloss(), 3)
    [P([(x-2.4, 30), (x+2.4, 30), (x+2.4, 46 if x else 50), (x-2.4, 46 if x else 50)], 0, 9, '#e8edf6', gloss(), 1) for x in (-44, -22, 0, 22, 44)]
def ic_copias():
    for x, y, z, c, k in ((-27, 2, 0, '#3a68c8', .82), (27, 2, 0, '#3a68c8', .82), (0, 10, 16, '#7fc0ff', 1)):
        P([(x+a*k, y+b*k) for a, b in ((-25, 38), (-25, 16), (-15, 1), (15, 1), (25, 16), (25, 38))], z, z+16, c, gloss(), 7); E(x, y-17*k, z+13, 16*k, 16*k, 13*k, c, gloss(), n=30)
def ic_estrella(): P(estrella_(60, 32)[::-1], 0, 12, '#e07a10', gloss(), 4); P(estrella_(51, 27)[::-1], 10, 25, '#ffc42a', gloss(), 9); E(-13, -12, 24, 7, 4, 2.4, '#fff6d0', gloss(), rot=-.7)
def ic_veloc():   # velocímetro con la aguja a tope
    P(circle(0, 2, 59), 0, 12, '#5a6478', acero(), 5); P(circle(0, 2, 51), 11, 15, '#141a2c', gloss(), 1.4); A0, A1 = 2.45, 6.98; COL = ['#2fd06a', '#7fdc4a', '#ffd23a', '#ff9a2a', '#f0342e']
    for i, c in enumerate(COL):
        a, b = A0+(A1-A0)*i/5+.03, A0+(A1-A0)*(i+1)/5-.03; q = np.linspace(a, b, 9); P([(math.cos(w)*46, 2+math.sin(w)*46) for w in q]+[(math.cos(w)*33, 2+math.sin(w)*33) for w in q[::-1]], 14, 20, c, gloss(), 1.6)
    [P([(math.cos(w)*r-math.sin(w)*s*1.5, 2+math.sin(w)*r+math.cos(w)*s*1.5) for r, s in ((29, -1), (29, 1), (23, 1), (23, -1))], 14, 18, '#e8eef8', gloss(), .4) for w in np.linspace(A0+.05, A1-.05, 7)]
    P(rota([(-13, -5), (-13, 5), (41, 1.2), (41, -1.2)], 6.5-TAU), 21, 28, '#ff4a3a', gloss(), 1.6); E(0, 2, 26, 10, 10, 8, '#ffc02a', gloss(), n=26); P([(-15, 30), (15, 30), (15, 41), (-15, 41)], 14, 19, '#ffd86a', glow(1.2), 1.4)
def ic_cargador():   # un cargador entre dos flechas que giran
    for g in (0, math.pi):
        q = np.linspace(-1.02, 1.12, 26)+g-math.pi/2; P([(math.cos(w)*57, math.sin(w)*57) for w in q]+[(math.cos(w)*44, math.sin(w)*44) for w in q[::-1]], 0, 13, '#2aa8f0', gloss(), 3.6); w = 1.1+g-math.pi/2; P([(math.cos(w)*r+math.cos(w+1.571)*u, math.sin(w)*r+math.sin(w+1.571)*u) for r, u in ((36, -3), (65, -3), (49, 24))], 0, 15, '#8fe0ff', gloss(), 3.4)
    def carg():
        P([(-15, -16), (15, -16), (18, 32), (-12, 34)], 6, 26, '#3a4358', acero(), 3.4); [P([(-12+k*.06*20, y), (13+k*.06*20, y-1), (13+k*.06*20, y+3), (-12+k*.06*20, y+4)], 25, 28.6, '#6f7c96', acero(), .8) for k, y in enumerate((-6, 4, 14))]; P([(-14, 27), (19.5, 25), (20.5, 34), (-14.5, 37)], 6, 30, '#ffb02a', gloss(), 2.4)
        [(T([(x, -13, 16), (x, -23, 16)], 6, '#ffc83a', gloss(), n=16), E(x, -25, 16, 5.8, 10, 5.8, '#e8703a', gloss(), n=18)) for x in (-7, 7)]
    grupo(carg, 0, -2, 0, .22, .98)
def ic_catalejo():   # catalejo de latón con la lente encendida
    def cat():
        la, ne = '#f0a824', '#5a2f1c'; T([(-56, 0, 22), (-20, 0, 22)], 12.5, ne, wood(), n=26); T([(-22, 0, 22), (14, 0, 22)], 17.5, '#7a3d20', wood(), n=30); T([(12, 0, 22), (50, 0, 22)], 23, '#96502a', wood(), n=34)
        for x, r, l in ((-56, 14.6, 6), (-22, 19.6, 6), (12, 25, 7), (48, 26, 8)): T([(x-l/2, 0, 22), (x+l/2, 0, 22)], r, la, gloss(), n=34)
        P([(52, -20), (56, -20), (58, 0), (56, 20), (52, 20)], 10, 40, '#7fe6ff', glow(1.5), 3)
    grupo(cat, -4, 6, 0, -.62, .94); P(rota(estrella_(17, 5, 4), .2) and [(x+46, y-42) for x, y in rota(estrella_(17, 5, 4), .2)], 44, 50, '#ffffff', glow(2.2), 1)
def ic_flechas():   # tres flechas en abanico
    def fl():
        T([(-30, 0, 10), (62, 0, 10)], 3.7, '#b8743a', wood(), n=12); P([(58, -11), (86, 0), (58, 11), (64, 0)], 4, 17, '#dfe9f6', acero(), 2.6); [P([(-34, s*3), (-24, s*15), (4, s*15), (-6, s*3)], 6, 13, '#ff4a3a', gloss(), 1.6) for s in (-1, 1)]; T([(-6, 0, 10), (0, 0, 10)], 5, '#ffc02a', gloss(), n=12); T([(50, 0, 10), (58, 0, 10)], 5, '#ffc02a', gloss(), n=12)
    for a, z in ((-.62, 0), (.62, 0), (0, 13)): grupo(fl, -30, 0, z, a, .98 if a else 1.03)
def ic_sangre():   # gota espesa con brillo y una gotita que salta
    from shapely.geometry import Polygon as Pg_
    def go(k, x, y, z):
        A = np.linspace(-.35, math.pi+.35, 34); q = Pg_([(0, -60)]+[(math.cos(a)*38, 14+math.sin(a)*38) for a in A]).buffer(-3).buffer(3); pt = lambda g: [(u*k+x, v*k+y) for u, v in list(g.exterior.coords)[:-1]]
        P(pt(q), z, z+13*k, '#8a0c22', gloss(), 4*k); P(pt(q.buffer(-6)), z+11*k, z+25*k, '#ea2440', gloss(), 5*k); P(pt(q.buffer(-14)), z+24*k, z+29*k, '#ff4a5e', gloss(), 2.4*k)
    go(1, -7, 4, 0); T([(-27, 14, 29), (-29, 24, 29), (-23, 35, 28)], 3.4, '#ffd6dc', gloss(), n=12); E(-14, -10, 29, 3, 6.5, 2.4, '#ffe2e6', gloss(), rot=.3); go(.36, 43, -26, 0)
# segunda tanda de iconos de mejora: uno por familia, para que no se repitan en la lista
def suav_(p, r=4): from shapely.geometry import Polygon as Pg_; g = Pg_(p).buffer(-r*.6).buffer(r*1.6).buffer(-r); return list(g.exterior.coords)[:-1]
def ic_tambor():   # cargador de tambor con sus balas asomando y la rosca de cuerda
    for i in range(9):
        a = i*TAU/9-.4; x, y = math.cos(a)*41, math.sin(a)*41; T([(x, y, 8), (x, y, 30)], 9.4, '#ffc83a', gloss(), n=20); E(x, y, 33, 6.4, 6.4, 8, '#e8703a', gloss(), n=18)
    P(circle(0, 0, 57), 0, 14, '#2c3444', acero(), 5); P(circle(0, 0, 27), 12, 31, '#4a566e', acero(), 5); P(circle(0, 0, 14), 29, 37, '#ffb02a', gloss(), 3); P(rota([(-22, -4.5), (22, -4.5), (22, 4.5), (-22, 4.5)], .7), 36, 43, '#ffd86a', gloss(), 2)
    P([(-15, -62), (15, -62), (15, -48), (-15, -48)], 2, 22, '#8a98b4', acero(), 3)
def ic_minigun():   # seis cañones de frente con la boca encendida
    P(circle(0, 0, 59), 0, 10, '#39425a', acero(), 4); T([(math.cos(a)*53, math.sin(a)*53, 12) for a in np.linspace(0, TAU, 50)], 5, '#ffb02a', gloss(), n=12)
    for i in range(6): a = i*TAU/6+.26; x, y = math.cos(a)*30, math.sin(a)*30; P(circle(x, y, 14.6), 8, 34, '#8492ac', acero(), 3.4); P(circle(x, y, 8.4), 33.6, 34.6, '#1a1020', gloss(), .2); (E(x, y, 34, 6.4, 6.4, 5, '#ff9a2a', glow(2.2), n=16) if i % 2 else None)
    P(circle(0, 0, 12), 8, 38, '#ffd24a', gloss(), 3); P(rota(estrella_(7.6, 6.6, 6), 0), 37, 41, '#c87a14', gloss(), 1)
def ic_bala():   # un solo proyectil enorme, con estrías
    def b():
        P([(-46, -21), (10, -21), (10, 21), (-46, 21)], 0, 30, '#ffc02a', gloss(), 9); (T([(6, 0, 15), (22, 0, 15), (32, 0, 15)], 20, '#e4572e', gloss(), 18.4, 34), E(31, 0, 15, 31, 18.4, 16, '#e4572e', gloss(), n=40)); P([(-54, -24), (-44, -24), (-44, 24), (-54, 24)], 0, 32, '#c87a14', gloss(), 4); P([(4, -22), (10, -22), (10, 22), (4, 22)], 4, 33, '#c87a14', gloss(), 3); E(-16, -9, 29, 21, 3.4, 2, '#fff2c0', gloss()); E(28, -8, 27, 9, 2.6, 2, '#ffd0b8', gloss(), rot=.24)
    grupo(b, 4, -4, 0, -.72, 1.16)
def ic_puno():   # puño visto de frente con las ondas del golpe
    r = '#e23a3a'; o = '#ffcf9a'
    P(estrella_(62, 45, 9), -4, 3, '#ffb02a', gloss(), 2); P(estrella_(50, 38, 9), 2, 8, '#fff0b0', glow(.8), 1.4)
    P(suav_([(-34, -2), (34, -2), (32, 34), (20, 42), (-22, 42), (-34, 32)], 6), 6, 27, o, gloss(), 7)
    for i in range(4): x = -26+i*17.2; T([(x, -24, 20), (x, -14, 30), (x, 6, 28)], 9.2, o, gloss(), 8.4, 20); E(x, -23, 24, 9, 8, 9, '#ffe0ba', gloss(), n=20)
    T([(-34, 12, 24), (-16, 20, 34), (12, 19, 35)], 9.4, '#ffc088', gloss(), 8.4, 20); P([(-27, 38), (27, 38), (29, 58), (-29, 58)], 4, 30, r, gloss(), 6); P([(-28, 45), (28, 45), (28.6, 50), (-28.6, 50)], 28, 32.5, '#ffffff', gloss(), 1.4)
def ic_hacha():   # hacha de verdugo de doble hoja
    T([(34, 58, 12), (-26, -40, 12)], 5.4, '#7a4420', wood(), n=16); [T([(34-t*68, 58-t*110, 12), (34-t*68-2.4, 58-t*110-4, 12)], 7, '#ffb02a', gloss(), n=16) for t in (.02, .2, .3)]
    def f():
        for s in (-1, 1): q = [(s*6, -20), (s*24, -27), (s*46, -38), (s*56, -14), (s*58, 2), (s*54, 18), (s*44, 40), (s*24, 26), (s*6, 18)]; P(q[::s], 4, 24, '#9fb0cc', acero(), 4); P([(s*47, -37), (s*56.5, -14), (s*59, 2), (s*55, 18), (s*45, 39), (s*47, 17), (s*49, 1), (s*47.6, -14)][::s], 5, 25, '#f2f7ff', acero(), 3)
        P([(-9, -24), (9, -24), (9, 23), (-9, 23)], 2, 30, '#ffb02a', gloss(), 4); E(0, 0, 30, 6.6, 6.6, 5, '#ff3a4a', glow(1), n=18)
    grupo(f, -15, -20, 6, -.552, .8)
def ic_espinas():   # bola de pinchos
    for i in range(12): a = i*TAU/12; L = 61 if i % 2 == 0 else 53; P(rota([(24, -9.4), (L, 0), (24, 9.4)], a), 2+(i % 2)*6, 20, '#c8d4e8', acero(), 3.4)
    E(0, 0, 14, 36, 36, 30, '#4a5674', acero(), n=40)
    for a, r in [(i*TAU/6+.25, 21) for i in range(6)]+[(0, 0)]: x, y = math.cos(a)*r, math.sin(a)*r; B(acero(), True).add(tr(lathe([(7.4, 0), (4.4, 7), (.3, 19)], 16), x, y, 39-r*.36), '#e6eefc'); 
    T([(math.cos(a)*35.6, math.sin(a)*35.6, 16) for a in np.linspace(0, TAU, 50)], 3, '#ffb02a', gloss(), n=10)
def ic_rebote():   # una bola que rebota en una pared y sigue con más fuerza
    P([(-60, 34), (60, 34), (60, 56), (-60, 56)], 0, 22, '#5a6a8a', acero(), 5); [P([(x, 38), (x+13, 38), (x+3, 52), (x-10, 52)], 21, 24.4, '#ffc02a', gloss(), 1) for x in (-46, -18, 10, 38)]
    T([(-52, -46, 8), (-28, -12, 10), (-8, 22, 12)], 2.6, '#2aa8f0', gloss(), 6.6, 14); T([(-4, 22, 12), (12, -4, 14), (24, -22, 16)], 7.4, '#8fe0ff', gloss(), 7.4, 14)
    P([(p+34, q-38) for p, q in rota([(-14, -20), (22, 0), (-14, 20)], -.98)], 6, 24, '#8fe0ff', gloss(), 5); E(-6, 16, 22, 17, 17, 16, '#ff5a3a', gloss(), n=34); E(-11, 10, 36, 4.6, 3.4, 2, '#ffe0d4', gloss(), rot=-.7)
    [P([(p-6, q+33) for p, q in rota([(20, -2), (36, 0), (20, 2.6)], a)], 23, 27, '#fff0b0', glow(1.6), .8) for a in (-.35, -2.79)]
def ic_ala():   # segundo aire: tres ráfagas de viento que se enroscan en la punta
    def racha(x0, x1, y, r, s, w, c, z):   # recta y rizo de vuelta y tres cuartos, más fina donde empieza
        n = 30; q = [(x1+math.sin(t*4.3)*r*(1-t*.42), y+s*(r-math.cos(t*4.3)*r*(1-t*.42)-r*.0), z+t*5) for t in np.linspace(0, 1, n)]
        T([(x0+(x1-x0)*t, y+math.sin(t*3.1)*s*-3, z) for t in np.linspace(0, 1, 9)]+q[1:], w*.34, c, gloss(), w, 18); E(q[-1][0], q[-1][1], q[-1][2], w*1.12, w*1.12, w*1.05, c, gloss(), n=24)
    racha(-54, 16, -8, 19, -1, 8.2, '#e9f6ff', 14); racha(-40, 30, 12, 17, 1, 8.6, '#59c4f4', 12); racha(-30, -6, 32, 12, 1, 7, '#bfe6ff', 14)
def ala_():   # ala blanca: segundo aire
    for i, (a, L, w) in enumerate(((-1.36, 60, 13), (-1.02, 76, 14), (-.68, 84, 14.4), (-.34, 80, 14), (0, 68, 13), (.32, 52, 12))): grupo(lambda: (P(suav_([(0, -w*.5), (L*.55, -w*.72), (L*.9, -w*.5), (L, w*.12), (L*.86, w*.6), (L*.4, w*.6), (0, w*.5)], 3), 0, 12, ['#cfe6ff', '#e4f1ff'][i % 2], gloss(), 3.6), T([(6, 0, 12.4), (L*.8, 0, 12.4)], 1.1, '#9cc4ee', gloss(), n=6)), -34, 34, (5-i)*3.4, a)
    for i, (a, L) in enumerate(((-1.2, 34), (-.75, 40), (-.3, 38), (.1, 30))): grupo(lambda: P(suav_([(0, -7), (L*.7, -8), (L, 0), (L*.7, 8), (0, 7)], 3), 0, 11, '#ffffff', gloss(), 3.6), -34, 34, 20+(3-i)*2.6, a)
    E(-34, 34, 30, 15, 15, 12, '#38c8f0', gloss(), n=30); E(-38, 30, 40, 4.4, 3.4, 2, '#eafcff', gloss(), rot=-.7)
def ic_fenix():   # corazón que renace con alas de fuego
    for s in (-1, 1):
        for i, (a, L) in enumerate(((-.95, 50), (-.55, 60), (-.12, 56), (.32, 44))): q = [(0, -8), (L*.6, -10), (L, -3), (L*.7, 8), (0, 8)]; P([(s*(u+12), v+4) for u, v in rota(q, a)][::s], (3-i)*2.6, 11+(3-i)*2.6, ['#ffd23a', '#ff9a2a', '#ff6a2a', '#e8402a'][i], gloss(), 3.4)
    grupo(lambda: ic_corazon('#f0344a'), 0, 10, 16, 0, .62); P([(p, q-46) for p, q in suav_([(0, -16), (9, -2), (6, 9), (-6, 9), (-9, -2)], 2.4)], 12, 26, '#ffe04a', glow(1.4), 3)
def ic_jeringa():   # inyección de adrenalina
    def f():
        T([(46, 0, 14), (72, 0, 14)], 1.9, '#e6eefc', acero(), .7, 10); P([(36, -7), (48, -4), (48, 4), (36, 7)], 5, 23, '#c8d4e8', acero(), 2); P([(-30, -16), (38, -16), (38, 16), (-30, 16)], 0, 28, '#d4ecfa', gloss(), 8); P([(-12, -11), (34, -11), (34, 11), (-12, 11)], 27, 31, '#ff8a1a', glow(1.2), 3)
        [P([(x, -11), (x+2, -11), (x+2, -2), (x, -2)], 30.6, 32.6, '#5a2408', cloth(), .3) for x in (-2, 8, 18, 28)]; P([(-36, -25), (-29, -25), (-29, 25), (-36, 25)], 2, 27, '#ffb02a', gloss(), 3); T([(-36, 0, 14), (-58, 0, 14)], 5, '#8a98b4', acero(), n=14); P([(-66, -17), (-57, -17), (-57, 17), (-66, 17)], 3, 26, '#e23a3a', gloss(), 3.4)
    grupo(f, -4, 4, 0, -.76, .92); P([(p+46, q+30) for p, q in ((3, -22), (-12, 3), (-2, 3), (-6, 22), (12, -5), (3, -5), (10, -22))], 4, 16, '#ffd42a', gloss(), 2.4)
def ic_doble():   # dos cometas gemelos: un proyectil más
    def c(a, b):
        P(suav_([(-66, 0), (-26, -11), (6, -20), (22, -17), (30, 0), (22, 17), (6, 20), (-26, 11)], 3), 0, 12, a, gloss(), 4); P(suav_([(-38, 0), (-14, -6), (8, -12), (20, 0), (8, 12), (-14, 6)], 2.4), 11, 18, b, gloss(), 3); E(10, 0, 17, 15, 15, 13, '#ffffff', glow(1.2), n=30)
    grupo(lambda: c('#2a7af0', '#8fd8ff'), 14, -23, 0, -.5, .92); grupo(lambda: c('#e8562a', '#ffce5a'), 20, 22, 8, -.5, .92)
def ic_onda():   # onda de choque: tres frentes que se abren, gordos en medio y afilados en las puntas
    for r, w, z, c in ((54, 6.4, 7, '#1f7ad8'), (37, 6, 10, '#45b4f8'), (22, 5, 13, '#a8ecff')):
        for a0 in (-.5, TAU/3-.5, 2*TAU/3-.5):
            q = np.linspace(a0+.13, a0+TAU/3-.13, 15); p = [(math.cos(a)*r, math.sin(a)*r, z) for a in q]; T(p[:8], .8, c, gloss(), w, 14); T(p[7:], w, c, gloss(), .8, 14)
    E(0, 0, 14, 11, 11, 11, '#ffffff', glow(1.6), n=28)
def ic_grande():   # crece: cuatro flechas que empujan las esquinas
    P(suav_([(-20, -20), (20, -20), (20, 20), (-20, 20)], 6), 4, 28, '#ff9a2a', gloss(), 6); E(-8, -9, 28, 6, 4, 2, '#fff0c8', gloss(), rot=-.7)
    for i in range(4): a = i*TAU/4+TAU/8; P(rota([(33, -7), (52, -7), (47, -22), (78, 0), (47, 22), (52, 7), (33, 7)], a), 0, 18, '#3ac878', gloss(), 4.4); P(rota([(37, -2.6), (55, -2.6), (54, -11), (69, 0), (54, 11), (55, 2.6), (37, 2.6)], a), 17, 22, '#b4f8cc', gloss(), 1.8)
def ic_barrido():   # tajo en media luna con el rastro
    from shapely.geometry import Polygon as Pg_
    for r, z, c, k in ((61, 0, '#1f6ad0', 46), (57, 9, '#58b8ff', 33), (53, 17, '#f4fbff', 19)):
        q = np.linspace(-2.6, .85, 44); u = np.linspace(0, 1, 44); slab(Pg_([(math.cos(a)*r-6, math.sin(a)*r+10) for a in q]+[(math.cos(a)*(r-k*math.sin(t*math.pi)**.8*(.5+.6*t))-6, math.sin(a)*(r-k*math.sin(t*math.pi)**.8*(.5+.6*t))+10) for a, t in zip(q[::-1], u[::-1])]), z, z+11, c, gloss() if z < 17 else glow(.9), 0)
    def e(): P([(-6, -4.6), (44, -4.6), (56, 0), (44, 4.6), (-6, 4.6)], 0, 12, '#d8e6fa', acero(), 3.4); P([(-11, -14), (-4, -14), (-4, 14), (-11, 14)], -1, 15, '#ffb02a', gloss(), 3); T([(-10, 0, 6), (-28, 0, 6)], 4.6, '#7a3d20', wood(), n=14); E(-31, 0, 6, 6.4, 6.4, 6, '#ff4a3a', gloss(), n=18)
    grupo(e, -22, 24, 20, .62, .9)
def ic_bateria():   # pila cargada hasta arriba
    P([(-12, -60), (12, -60), (12, -46), (-12, -46)], 4, 26, '#c8d4e8', acero(), 4); P(suav_([(-32, -50), (32, -50), (32, 58), (-32, 58)], 7), 0, 26, '#39425a', acero(), 6)
    for i, c in enumerate(('#ff8a1a', '#ffc02a', '#c8e83a', '#4ade5a')): y = 48-i*24; P(suav_([(-23, y-19), (23, y-19), (23, y), (-23, y)], 3), 25, 32, c, glow(.9), 2.4)
    P([(p*1.1+3, q*1.1+5) for p, q in ((8, -34), (-20, 5), (-4, 5), (-10, 34), (20, -8), (4, -8))], 31, 41, '#ffffff', gloss(), 3)
def ic_tornado():   # torbellino
    for i in range(6): y = -46+i*19; r = 54-i*8.4; x = math.sin(i*1.15)*7; T([(x+math.cos(a)*r, y+math.sin(a)*r*.27, 12+math.sin(a)*9+(6-i)*1.4) for a in np.linspace(-.5+i*.6, TAU*.93-.5+i*.6, 44)], 2, ['#2ac8a8', '#58e8c8', '#a8fae4'][i % 3], gloss(), 8.4-i*.75, 14)
    [E(x, y, 10, 4, 4, 4, '#ffd24a', gloss(), n=12) for x, y in ((46, 22), (-44, 30), (34, 46))]
def ic_crono():   # cronómetro con la recarga acelerada
    P([(-8, -64), (8, -64), (8, -48), (-8, -48)], 4, 22, '#c87a14', gloss(), 4); P(rota([(-7, -61), (7, -61), (7, -50), (-7, -50)], .72), 4, 18, '#c87a14', gloss(), 3); P(circle(0, 6, 53), 0, 16, '#ffb02a', gloss(), 6); P(circle(0, 6, 42), 14, 19, '#f6f2e6', gloss(), 1.4)
    q = np.linspace(-math.pi/2, 2.5, 26); P([(0, 6)]+[(math.cos(a)*37, 6+math.sin(a)*37) for a in q], 18, 21, '#7a5cf0', gloss(), .8); [P(rota([(33, -1.8), (39, -1.8), (39, 1.8), (33, 1.8)], i*TAU/12) and [(p, r_+6) for p, r_ in rota([(33, -1.8), (39, -1.8), (39, 1.8), (33, 1.8)], i*TAU/12)], 20, 23.4, '#39425a', gloss(), .5) for i in range(12)]
    T([(0, 6, 25), (math.cos(2.5)*31, 6+math.sin(2.5)*31, 25)], 3, '#e23a3a', gloss(), n=12); T([(0, 6, 25), (0, -22, 25)], 3, '#39425a', gloss(), n=12); E(0, 6, 26, 6, 6, 5, '#39425a', gloss(), n=18); E(-26, -26, 16, 9, 4, 2, '#fff2c8', gloss(), rot=-.75)
def ic_corona():   # corona con joyas
    [P(q, z, z+17, c, gloss(), 4) for q, z, c in (([(-56, -34), (-20, 14), (-20, 38), (-46, 38)], 0, '#ffb81a'), ([(56, -34), (46, 38), (20, 38), (20, 14)], 0, '#ffb81a'), ([(0, -52), (30, 38), (-30, 38)], 5, '#ffc83a'))]; P([(-48, 30), (48, 30), (46, 50), (-46, 50)], 0, 28, '#e08a10', gloss(), 5); [E(x, y, 14, 8.4, 8.4, 8, '#ffe07a', gloss(), n=22) for x, y in ((-56, -36), (0, -54), (56, -36))]
    [P([(p*k+x, q*k+y) for p, q in rota(estrella_(9, 8.4, 4), 0)], z, z+8, c, gloss(), 2) for x, y, z, k, c in ((0, 40, 27, 1, '#ff3a4a'), (-28, 40, 27, .8, '#38c8f0'), (28, 40, 27, .8, '#38c8f0'), (0, 6, 21, 1.4, '#9a5af4'))]; E(-40, 6, 17, 3, 10, 2, '#fff2c0', gloss(), rot=.5)
def ic_calavera():
    P(suav_([(-24, 18), (24, 18), (21, 54), (-21, 54)], 6), 0, 22, '#d8d2c0', gloss(), 5); E(0, -12, 12, 48, 43, 27, '#f2ecda', gloss(), n=48); [E(s*20, -4, 30, 14, 15, 9, '#2a1636', gloss(), rot=s*.2, n=26) for s in (-1, 1)]; [E(s*20, -3, 37, 5.4, 5.4, 4, '#ff4a8a', glow(2.2), n=16) for s in (-1, 1)]
    P([(0, 10), (7, 22), (-7, 22)], 26, 34, '#2a1636', gloss(), 1); [P([(x-1.6, 32), (x+1.6, 32), (x+1.6, 53), (x-1.6, 53)], 20, 24, '#6a5a62', gloss(), .4) for x in (-11, 0, 11)]; E(-19, -35, 34, 10, 5, 3, '#ffffff', gloss(), rot=-.5)
def ic_veneno():   # redoma con veneno que burbujea
    P(suav_([(-12, -46), (12, -46), (12, -16), (40, 26), (38, 46), (28, 54), (-28, 54), (-38, 46), (-40, 26), (-12, -16)], 5), 0, 24, '#d4f0e0', gloss(), 7); P(suav_([(-20, 6), (20, 6), (32, 28), (30, 42), (23, 47), (-23, 47), (-30, 42), (-32, 28)], 4), 22, 30, '#5ad82a', glow(.8), 4); P([(-17, -54), (17, -54), (17, -45), (-17, -45)], 2, 28, '#c8e8d8', gloss(), 3); P([(-10, -64), (10, -64), (9, -52), (-9, -52)], 5, 22, '#8a5424', wood(), 3)
    [E(x, y, 31, r, r, 4, '#d0ff8a', gloss(), n=18) for x, y, r in ((-12, 32, 6.4), (8, 22, 4.6), (14, 38, 5.4), (-4, 14, 3.4))]; T([(-15, -8, 26), (-29, 18, 26)], 2.6, '#ffffff', gloss(), n=10); E(33, -30, 10, 6, 6, 6, '#8ae84a', gloss(), n=16); E(44, -48, 10, 4, 4, 4, '#8ae84a', gloss(), n=14)
def ic_casco():   # yelmo con penacho
    P(suav_([(4, -62), (34, -58), (54, -36), (58, -4), (46, 2), (40, -24), (22, -42), (2, -46)], 3), 0, 16, '#e23a3a', gloss(), 5); P(suav_([(-38, 0), (-36, -28), (-18, -46), (8, -50), (30, -38), (40, -14), (42, 24), (34, 52), (12, 56), (6, 30), (-30, 28), (-40, 18)], 4), 4, 28, '#9fb0cc', acero(), 9)
    P([(-44, -8), (12, -8), (18, 0), (12, 7), (-44, 7)], 27, 31, '#1a2030', gloss(), 1.2); P([(-46, -15), (30, -15), (34, -9), (-46, -9)], 26, 36, '#ffb02a', gloss(), 3); [P([(x, 13), (x+4, 13), (x+4, 25), (x, 25)], 27, 30, '#1a2030', gloss(), .5) for x in (-30, -20, -10)]; E(24, -11, 33, 6.4, 6.4, 5, '#ffd86a', gloss(), n=18); E(-10, -34, 28, 12, 4.6, 2, '#ffffff', gloss(), rot=-.35)
def ic_engranaje():
    def g(R, n, c, c2):
        p = []
        for i in range(n):
            for a, r in ((-.26, R*.8), (-.17, R), (.17, R), (.26, R*.8)): q = (i+a*1.15)*TAU/n; p.append((math.cos(q)*r, math.sin(q)*r))
        P(p, 0, 16, c, acero(), 4); P(circle(0, 0, R*.6), 15, 21, c2, acero(), 2.4); P(circle(0, 0, R*.27), 20, 24, '#232a3c', gloss(), 1); E(0, 0, 22, R*.14, R*.14, 5, '#ffb02a', glow(1), n=16)
    grupo(lambda: g(45, 9, '#8492ac', '#b8c6e0'), -14, -10, 0); grupo(lambda: g(28, 8, '#e08a10', '#ffc84a'), 35, 34, 5, .2)
def ic_ojo():   # el ojo que todo lo ve
    al = lambda k, e: [(math.cos(t)*62*k, (1 if t < math.pi else -1)*abs(math.sin(t))**1.25*36*e) for t in np.linspace(0, TAU, 60, endpoint=False)]; P(suav_(al(1, 1.08), 1.4), 0, 12, '#7a34d8', gloss(), 5); P(suav_(al(.84, .84), 1.2), 10, 18, '#ffffff', gloss(), 4); E(0, 0, 16, 23, 23, 9, '#38c8f0', gloss(), n=40); E(0, 0, 22, 11, 14, 5, '#1a1030', gloss(), n=24); E(-8, -9, 27, 5.4, 4.4, 2, '#ffffff', glow(1.4), n=14)
    for i in range(5): a = -math.pi/2+(i-2)*.42; P([(p, q) for p, q in rota([(47-abs(i-2)*1.5, -3.6), (64-abs(i-2)*3, 0), (47-abs(i-2)*1.5, 3.6)], a)], 2, 13, '#ffc02a', gloss(), 2.4)
def ic_botiquin():
    T([(-18, -34, 14), (-18, -48, 14), (18, -48, 14), (18, -34, 14)], 5.4, '#c8d4e8', acero(), n=16); P(suav_([(-54, -36), (54, -36), (54, 44), (-54, 44)], 9), 0, 26, '#f4f7fc', gloss(), 7); P([(-55, 26), (55, 26), (52, 45), (-52, 45)], 3, 28, '#d2dcec', gloss(), 4); P([(-9, -24), (9, -24), (9, -5), (28, -5), (28, 13), (9, 13), (9, 32), (-9, 32), (-9, 13), (-28, 13), (-28, -5), (-9, -5)], 26, 35, '#f0344a', gloss(), 3.4); [P([(x-6, -38), (x+6, -38), (x+6, -26), (x-6, -26)], 24, 32, '#ffb02a', gloss(), 2) for x in (-36, 36)]
ICONOS = [ic_espada, ic_estallido, ic_diana, ic_veloc, ic_cargador, ic_balas, ic_bota, ic_corazon, ic_corazon_mas, iman, ic_rayo, lambda: grupo(bomba, -3, 4, 0, 0, .98), ic_copo, ic_sangre, ic_perfora, ic_flechas, escudo_, ic_libro, ic_reloj, ic_llama, ic_catalejo, ic_copias, ic_estrella, moneda_, ic_tambor, ic_minigun, ic_bala, ic_puno, ic_hacha, ic_espinas, ic_rebote, ic_ala, ic_fenix, ic_jeringa, ic_doble, ic_onda, ic_grande, ic_barrido, ic_bateria, lambda: grupo(ic_tornado, 0, 4, 0, 0, .9), ic_crono, ic_corona, ic_calavera, ic_veneno, ic_casco, ic_engranaje, ic_ojo, ic_botiquin]
def espejo(fase):   # espejo oval antiguo tumbado: 0 entero, 1 agrietado con luz por dentro, 2 roto con los dientes de cristal en el marco
    from shapely.geometry import Polygon as Pg_, Point as Pt_; from shapely.ops import voronoi_diagram; from shapely.geometry import MultiPoint
    br, br2, vi = '#b98a4a', '#6a4526', '#8a4ff0'; ov = lambda a, b, n=72: [(a*math.cos(i*TAU/n), b*math.sin(i*TAU/n)) for i in range(n)]; aro = lambda a, b, z, n=73: [(a*math.cos(i*TAU/(n-1)), b*math.sin(i*TAU/(n-1)), z) for i in range(n)]
    P(ov(72, 94), 0, 6, br2, metal(), 3); T(aro(68, 90, 10), 6.4, br, gold(), n=12); T(aro(59, 81, 12), 3.2, '#e2bd78', gold(), n=10); T(aro(76, 98, 6), 2.6, '#8a6234', gold(), n=8)
    for i in range(28): a = i*TAU/28; E(math.cos(a)*68, math.sin(a)*90, 16, 2.7, 2.7, 2.4, '#f2d69a', gold(), n=10)
    for a0 in (0, math.pi/2, math.pi, -math.pi/2):   # volutas y una amatista en cada eje
        rx, ry = (75, 97); cx_, cy_ = math.cos(a0)*rx, math.sin(a0)*ry
        for s in (-1, 1): V = [(cx_+math.cos(a0)*(6+9*math.sin(u*2.6))+math.cos(a0+s*1.571)*(5+25*u-9*u*u*max(0, u-.6)), cy_+math.sin(a0)*(6+9*math.sin(u*2.6))+math.sin(a0+s*1.571)*(5+25*u), 8) for u in np.linspace(0, 1, 14)]; T(V, 3.6, br, gold(), 1.3, 10); E(V[-1][0], V[-1][1], 9, 4, 4, 4, '#e2bd78', gold(), n=12)
        E(cx_+math.cos(a0)*7, cy_+math.sin(a0)*7, 10, 9.4, 9.4, 7, '#6a4526', gold(), n=20); E(cx_+math.cos(a0)*7, cy_+math.sin(a0)*7, 14, 6.4, 6.4, 6, '#b46cff', glow(.9), n=8)
    luna = Pg_(ov(56, 78)); r = random.Random(7)
    if fase == 0:
        P(ov(56, 78), 5, 9, '#231240', gloss(), 1.4); P(ov(44, 64), 8.8, 9.5, '#35205e', gloss(), .4)
        for x0, w, c in ((-26, 13, '#8f6fd0'), (-4, 5, '#7a5cc0')): b = Pg_([(x0-34, 80), (x0-34+w, 80), (x0+34+w, -80), (x0+34, -80)]).intersection(Pg_(ov(50, 71))); P(list(b.exterior.coords)[:-1], 9.4, 10, c, gloss(), .2)
        return
    P(ov(56, 78), 6.1, 6.9, '#0c0418' if fase == 2 else '#c79aff', gloss() if fase == 2 else glow(2.4), .4)
    pts = [(0, 0)]+[(math.cos(a)*R_*.72+r.uniform(-5, 5), math.sin(a)*R_+r.uniform(-5, 5)) for R_, m in ((24, 6), (50, 9), (78, 13)) for a in [i*TAU/m+r.uniform(-.2, .2)+R_ for i in range(m)]]
    for c in voronoi_diagram(MultiPoint(pts), envelope=luna).geoms:
        q = c.intersection(luna); d = q.centroid; e = math.hypot(d.x/56, d.y/78)
        if q.is_empty or q.geom_type != 'Polygon' or (fase == 2 and e < .74 and r.random() > .1): continue
        k = q.buffer(-1.3 if fase == 1 else -1.8); 
        if k.is_empty or k.geom_type != 'Polygon': continue
        z = 7+r.uniform(0, 3); P(list(k.exterior.coords)[:-1], z, z+4, r.choice(['#231240', '#2e1a56', '#3d2470', '#4c3086']), gloss(), .9); L_ = k.buffer(-3)
        if L_.geom_type == 'Polygon' and L_.area > 60 and r.random() < .5: P(list(L_.exterior.coords)[:-1], z+3.8, z+4.6, r.choice(['#7a5cc0', '#5a3c9c']), gloss(), .3)
def casco_espejo(i):   # esquirla suelta de ese espejo
    F = [[(-26, 6), (-6, -13), (28, -3), (4, 13)], [(-18, -14), (20, -8), (8, 17)], [(-24, 0), (0, -9), (24, 2), (-2, 9)], [(-14, -12), (12, -14), (18, 6), (-6, 15)]][i]
    P(F, 0, 6, '#3a2270', gloss(), 1.8); from shapely.geometry import Polygon as Pg_; q = Pg_(F).buffer(-4.4); P(list(q.exterior.coords)[:-1], 5.6, 7.4, '#8f6fd0', gloss(), .5); [B(glow(1.4), True).add(tube([(*F[j], 6), (*F[j+1], 6)], .8, 6), '#efe2ff') for j in (0, 1)]
def puno():   # puño cerrado en blanco (el juego lo tiñe del color de cada uno): dorso, cuatro dedos doblados y el pulgar cruzado
    m = cloth(); w = '#ffffff'; E(-16, 0, 40, 62, 56, 38, w, m, n=44); E(-70, 0, 36, 34, 38, 30, w, m, n=36)
    for i in range(4): y = -45+i*30; T([(-10, y*.9, 66), (34, y, 70), (66, y, 50), (62, y, 22)], 17.5, w, m, 15, 20); E(36, y, 72, 17, 16.5, 15, w, m, n=24)
    T([(-44, 50, 40), (0, 68, 52), (40, 56, 50), (58, 36, 40)], 17, w, m, 14, 20); [E(-4, -45+i*30, 60, 22, 17, 16, w, m, n=24) for i in range(4)]; E(-46, 50, 40, 20, 17, 17, w, m, n=24)
def odre(P_, R_, arr=None, m=36, n=70, asp=.9):   # tubo continuo de punta redonda a punta redonda: P_ eje, R_ radios; arr(u, q) arruga la tela
    P_ = np.array(P_, float); T_ = np.linspace(0, 1, len(P_)); s = np.linspace(0, 1, n); A = np.stack([np.interp(s, T_, P_[:, k]) for k in range(3)], 1); r = np.interp(s, T_, R_)
    for _ in range(5): A[1:-1] = (A[:-2]+2*A[1:-1]+A[2:])/4; r[1:-1] = (r[:-2]+2*r[1:-1]+r[2:])/4
    L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(A, axis=0), axis=1))]); V = []
    for i in range(n):
        d = min(L[i], L[-1]-L[i]); k = math.sqrt(max(.0004, 1-max(0, 1-d/r[i])**2)); a = A[min(i+1, n-1)]-A[max(i-1, 0)]; a = math.atan2(a[1], a[0])
        for j in range(m): q = j*TAU/m; R = r[i]*k*(1+(arr(L[i], q) if arr else 0)); V.append((A[i, 0]-math.sin(a)*math.cos(q)*R, A[i, 1]+math.cos(a)*math.cos(q)*R, A[i, 2]+math.sin(q)*R*asp))
    B(cloth(), True).add((np.array(V), [[i*m+j, (i+1)*m+j, (i+1)*m+(j+1) % m, i*m+(j+1) % m] for i in range(n-1) for j in range(m)]), '#ffffff')
def palma():   # mano abierta en blanco hacia +x: dorso, cuatro dedos con sus falanges y el pulgar
    odre([(-88, 0, 26), (-60, 0, 28), (-30, 0, 31), (0, -1, 31), (30, -2, 28)], [30, 33, 43, 50, 44], asp=.62)
    for y, L, ab in ((-36, 60, -.2), (-13, 74, -.05), (12, 72, .07), (34, 55, .22)):
        q = np.linspace(0, 1, 9); odre([(-14+math.cos(ab)*(L+30)*k, y+math.sin(ab)*(L+18)*k, 42+7*math.sin(k*2.6)-14*k*k) for k in q], [11, 14.5, 15.4, 13.6, 13.2, 14, 12.8, 12.4, 12])
    odre([(-50, 34, 30), (-30, 52, 37), (-6, 66, 38), (24, 76, 31)], [19, 18, 15.5, 14])
def brazo():   # fila de arriba, manga con pliegues y puño; fila de abajo, antebrazo desnudo (blancos: se tiñen aparte)
    G = [(26, .05, .5), (58, .035, -.7), (92, .06, .4), (104, .045, -.3), (150, .03, .8), (178, .05, -.5), (196, .06, .35), (209, .05, -.2)]   # pliegues: dónde, cuánto y torcidos
    f = lambda L, q: sum(h*math.exp(-((L-x-9*k*math.cos(q))/5.2)**2)*(.6+.4*math.cos(q*1.0+x)) for x, h, k in G)
    grupo(lambda: (odre([(-124, 0, 26), (-60, 0, 26), (20, 0, 26), (106, 0, 26)], [25, 24.5, 22.5, 21], f, m=48, n=170), [E(x, 0, 26, 5.5, 25, 22.5, '#ffffff', cloth(), n=36) for x in (92, 98, 104)]), 128, 32)
    grupo(lambda: odre([(-124, 0, 26), (-80, 0, 27), (-40, 0, 28), (20, 0, 26), (80, 0, 25), (124, 0, 25)], [22, 23.5, 24, 20.5, 17, 18], m=44, n=110), 128, 96)
def mazos():   # cuatro celdas de 128: cabeza del martillo cohete, su mango, sartén de hierro y su mango
    def cab():
        caja(0, 0, 0, 68, 100, 40, '#c2ccd8', acero(), 7)
        for s in (-1, 1): caja(0, s*48, 0, 80, 24, 47, '#ffc83a', gloss(), 5); [remache(q*30, s*50, 47, 4.4, '#fff0c0') for q in (-1, 1)]
        caja(0, 0, 36, 46, 58, 10, '#6c7a8c', acero(), 3); cil(0, 0, 44, 15, 8, '#ffc83a', gloss(), 2); E(0, 0, 52, 9.5, 9.5, 6, '#48c0ff', glow(2.4), n=24)
        caja(-38, 0, 8, 12, 50, 22, '#3c4654', acero(), 2); [E(-44, q*15, 19, 3.5, 5, 6, '#7ad4ff', glow(2.6), n=16) for q in (-1, 0, 1)]
    def man(a, b, n):
        T([(-60, 0, 14), (0, 0, 14), (60, 0, 14)], 9, a, b, 9, 20); [T([(x, -10, 14), (x+5, 0, 24), (x+10, 10, 14)], 2.6, n, cloth(), 2.6, 8) for x in range(-54, 8, 9)]
        E(-60, 0, 14, 12, 12, 11, '#d8a63a', gold(), n=20); E(30, 0, 14, 4, 11.5, 11.5, '#d8a63a', gold(), n=20)
    def sar():
        cil(0, 0, 0, 58, 16, '#3c4250', acero(), 5, 64); torus_ = [(math.cos(k*TAU/60)*52, math.sin(k*TAU/60)*52, 17) for k in range(61)]; T(torus_, 6.5, '#6a7282', acero(), 6.5, 14)
        cil(0, 0, 14, 45, 3.4, '#23272f', mat('hierro', .34, metal=.5, noise=.12, nscale=.6, coat=.5, ao=.4), 1.5, 56); E(-15, -17, 17, 15, 9, 1.6, '#4a5262', gloss(), rot=-.7, n=24)
        E(-58, 0, 12, 10, 13, 9, '#6a7282', acero(), n=20); [remache(-52, s*7, 22, 3, '#c8d0dc') for s in (-1, 1)]
    grupo(cab, 64, 64); grupo(lambda: man('#7a4a28', wood(), '#3a2416'), 192, 64); grupo(sar, 320, 64)
    grupo(lambda: (T([(-60, 0, 13), (-20, 0, 13), (60, 0, 13)], 8, '#3a404c', acero(), 6.5, 18), T([(-56, 0, 14), (-30, 0, 14), (0, 0, 14)], 11, '#8a5630', wood(), 9.5, 18), [remache(x, 0, 24, 3, '#e0d0a0') for x in (-46, -12)]), 448, 64)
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
def seda():   # telaraña de seda tensada: radios anudados al suelo, espiral que cuelga entre ellos y gotas de rocío
    seed(47); m = mat('seda', .32, coat=.6, ao=.2); N = 13; A_ = [k*TAU/N+RNG.uniform(-.09, .09) for k in range(N)]; R_ = [RNG.uniform(218, 244) for _ in A_]; w = '#f4f8ff'
    for a, r in zip(A_, R_): T([(math.cos(a)*q*r, math.sin(a)*q*r, 26*(1-q)**1.4+2) for q in np.linspace(0, 1, 9)], 1.9, w, m, .7, 6); [T([(math.cos(a)*r*.93, math.sin(a)*r*.93, 4), (math.cos(a+s*.05)*(r+9), math.sin(a+s*.05)*(r+9), 1)], 1.1, w, m, .5, 5) for s in (-1, 1)]; E(math.cos(a)*r*.95, math.sin(a)*r*.95, 3, 5.4, 4.2, 3.2, w, m, rot=a, n=14)
    for j, q in enumerate(np.linspace(.09, .9, 13)):
        for k in range(N):
            a, b = A_[k], A_[(k+1) % N]+(TAU if k == N-1 else 0); u = q+.062*k/N; v = q+.062*(k+1)/N; p0 = np.array([math.cos(a)*u*R_[k], math.sin(a)*u*R_[k]]); p1 = np.array([math.cos(b)*v*R_[(k+1) % N], math.sin(b)*v*R_[(k+1) % N]])
            if RNG.random() < .05: continue
            L = [tuple((p0*(1-s)+p1*s)*(1-.13*math.sin(s*math.pi)))+(26*(1-q)**1.4+2.4-1.5*math.sin(s*math.pi),) for s in np.linspace(0, 1, 7)]; T(L, 1.15, w, m, n=5)
            if RNG.random() < .3: c = L[RNG.randrange(2, 5)]; E(*c, 3, 3, 2.8, '#cfe8ff', gloss(), n=12)
    E(0, 0, 28, 8, 8, 4, w, m, n=20)
def grieta():   # suelo reventado por un golpe: cráter hundido, losas levantadas hacia fuera, cascotes y grietas que se afilan
    from shapely.ops import voronoi_diagram
    from shapely.geometry import MultiPoint
    seed(53); pi = stone(); os_ = cloth(); rad = lambda a: 150*(1+.10*math.sin(a*3+1)+.08*math.sin(a*7+2)+.05*math.sin(a*13)); borde = [(math.cos(a)*rad(a), math.sin(a)*rad(a)) for a in np.linspace(0, TAU, 100)[:-1]]; base = Polygon(borde); B(os_).add(prism(borde, 0, 1.2, .4), '#17110d')
    for k in range(17):   # grietas largas: cuñas oscuras quebradas
        a = k*TAU/17+RNG.uniform(-.13, .13); L = RNG.uniform(190, 244); w = RNG.uniform(5, 10); P = []; y = 0
        for s in range(9): r = 110+(L-110)*s/8; y += RNG.uniform(-7, 7); P.append((r, y, w*(1-s/8)**.8+.3))
        q = [(math.cos(a)*r-math.sin(a)*(v+u), math.sin(a)*r+math.cos(a)*(v+u)) for r, v, u in P]+[(math.cos(a)*r-math.sin(a)*(v-u), math.sin(a)*r+math.cos(a)*(v-u)) for r, v, u in P[::-1]]
        slab(Polygon(q).buffer(0), 0, 1, '#1d1510', os_, .3)
    for k in range(5): f = 1-k*.17; B(os_).add(prism([(math.cos(a)*rad(a+k)*f*.86, math.sin(a)*rad(a+k)*f*.86) for a in np.linspace(0, TAU, 60)[:-1]], 1+k*.3, 1.4+k*.3, .2), mix('#2a1e16', '#5d4634', k/4))   # tierra al descubierto
    pt = []
    for n, r0 in ((9, 62), (13, 98), (17, 136)):
        for k in range(n): a = (k+RNG.uniform(-.34, .34))*TAU/n+r0; r = r0+RNG.uniform(-15, 15); pt.append((math.cos(a)*r, math.sin(a)*r))
    pt += [(math.cos(k*1.05)*28, math.sin(k*1.05)*28+RNG.uniform(-3, 3)) for k in range(6)]
    for c in voronoi_diagram(MultiPoint(pt), envelope=base).geoms:
        for g in polys(c.buffer(0).intersection(base)):
            q = g.centroid; r = math.hypot(q.x, q.y); d = r/155
            if g.area < 160 or d < .27 or RNG.random() < .10: continue
            g = shapely.affinity.scale(g, *(RNG.uniform(.84, .97),)*2); a = math.atan2(q.y, q.x); P = list(g.convex_hull.exterior.coords)[:-1]; P = [(x-q.x, y-q.y) for x, y in P]; an = RNG.uniform(.22, .62)*(1.25-d*.45); gi = RNG.uniform(-.16, .16); col = jit(mix('#6a5c50', RNG.choice(['#a89a8c', '#8c8074', '#bcae9e', '#988a7a']), min(1, .2+d*.9)), .06); e = RNG.uniform(9, 15)
            v, f = prism(P, -e, 0, 2.2)[:2]; v = np.array(v, float); c1, s1 = math.cos(gi), math.sin(gi); v[:, :2] = np.stack([v[:, 0]*c1-v[:, 1]*s1, v[:, 0]*s1+v[:, 1]*c1], 1); ca, sa = math.cos(a), math.sin(a); u = v[:, 0]*ca+v[:, 1]*sa; w = -v[:, 0]*sa+v[:, 1]*ca; z = v[:, 2]; u2 = u*math.cos(an)+z*math.sin(an); z2 = -u*math.sin(an)+z*math.cos(an); m = 1+.05*RNG.random()   # se levantan por dentro, como pétalos
            B(pi).add((np.stack([q.x*m+u2*ca-w*sa, q.y*m+u2*sa+w*ca, z2-z2.min()*.55+3], 1), f), col)
    for k in range(46): a = RNG.uniform(0, TAU); r = 48*math.sqrt(RNG.random()); s = RNG.uniform(3, 12); B(pi).add(tr(rock(s, .55, k+90), math.cos(a)*r, math.sin(a)*r, 2, rot=RNG.uniform(0, 6)), jit(RNG.choice(['#7c6a5a', '#5f4c3c', '#94867a']), .07))
    for k in range(70): a = RNG.uniform(0, TAU); r = RNG.uniform(120, 228)*RNG.uniform(.85, 1); s = RNG.uniform(2.5, 9)*(1.25-r/300); B(pi).add(tr(rock(s, .3, k), math.cos(a)*r, math.sin(a)*r, 1, rot=RNG.uniform(0, 6)), jit(RNG.choice(['#a2968a', '#7c7066', '#5f5248']), .06))
def fisura(n, dx=1024):   # franja de suelo rajado (1024×128, la grieta corre por y=0): hueco hondo y, a los dos lados, placas de tierra anchas que encajan entre sí, más levantadas cuanto más cerca del borde. El juego la dobla y la afila siguiendo cada grieta
    from shapely.ops import voronoi_diagram; from shapely.geometry import MultiPoint
    seed(60+n); ti = mat('tierrapl', .95, noise=.22, nscale=3, bump=.6, bscale=20); os_ = cloth(); ej = lambda x: 6*math.sin(x*.0245+n)+3*math.sin(x*.0613+n*2); an = lambda x, s: 11+4*math.sin(x*.043+s*2+n)+3*math.sin(x*.0982+s)
    xs = np.arange(-6, dx+7, 6); up = [(x, ej(x)-an(x, -1)-RNG.uniform(0, 2.5)) for x in xs]; dn = [(x, ej(x)+an(x, 1)+RNG.uniform(0, 2.5)) for x in xs]
    hueco = Polygon(up+dn[::-1]).buffer(0); slab(hueco.buffer(5), 0, .6, '#3a2818', os_, .2); slab(hueco.buffer(-1), 1, 1.6, '#180e08', os_, .2); slab(hueco.buffer(-6), 2, 2.4, '#060302', os_, .2)
    pts = [(x+RNG.uniform(-9, 9), s*(20+k*17)+ej(x)+RNG.uniform(-5, 5)) for s in (-1, 1) for k in range(3) for x in np.arange(-20+k*9, dx+20, 27+k*3)]
    banda = Polygon([(x, ej(x)-46-6*math.sin(x*.07+n)-RNG.uniform(0, 7)) for x in xs]+[(x, ej(x)+46+6*math.sin(x*.06)+RNG.uniform(0, 7)) for x in xs[::-1]]).buffer(0).difference(hueco)
    for c in voronoi_diagram(MultiPoint(pts)).geoms:
        for q in polys(c.intersection(banda)):
            if q.area < 60: continue
            cx, cy = q.centroid.x, q.centroid.y; d = abs(cy-ej(cx)); 
            if d > 40 and RNG.random() < .55: continue
            q = q.buffer(-1.1, join_style=2)
            if q.is_empty or q.geom_type != 'Polygon': continue
            h = max(1.2, 13*(1-d/52)**1.3)+RNG.uniform(0, 1.4); s = 1 if cy > ej(cx) else -1; g = .30*(1-d/60)*RNG.uniform(.5, 1.2); a2 = RNG.uniform(-.09, .09); v, fc = prism([(a-cx, b-cy) for a, b in q.exterior.coords[:-1]], -8, 0, 1.2)[:2]; v = np.array(v, float)
            B(ti).add((np.stack([cx+v[:, 0], cy+v[:, 1], np.maximum(.1, v[:, 2]+h-v[:, 1]*s*g+v[:, 0]*a2)], 1), fc), jit(RNG.choice(['#a89a88', '#9c8e7c', '#b3a694', '#a29381']), .05))
    for k in range(150): x = RNG.uniform(0, dx); s = RNG.choice((-1, 1)); r = 24+abs(RNG.gauss(0, 15)); B(ti).add(tr(rock(RNG.uniform(1.2, 3.6), .5, k), x, ej(x)+s*r, 1 if r > 44 else 7, rot=RNG.uniform(0, 6)), jit(RNG.choice(['#8c7c6c', '#7a6a5a', '#a2968a']), .08))
def pelicula():   # hoja del celuloide (512×256): arriba, tira que se repite cada 64 px; abajo, un fotograma suelto con la ventana abierta y la bobina
    ce = mat('celul', .16, noise=.08, nscale=3, ao=.4, coat=.9); em = mat('fotog', .3, noise=.1, nscale=4, ao=.3, emit=.22, coat=.7)
    per = lambda x0, x1, y, paso, w, h: unary_union([rrect(x-w/2, y-h/2, x+w/2, y+h/2, min(w, h)*.3) for x in np.arange(x0+paso/2, x1, paso)])
    ti = sbox(-40, 3, 552, 61).difference(unary_union([per(-48, 560, 9.5, 16, 7, 7.4), per(-48, 560, 54.5, 16, 7, 7.4)])); slab(ti, 3, 5, '#1d1713', ce, .5)
    for i in range(-1, 9): slab(rrect(i*64+3, 17, i*64+61, 47, 4), 5, 5.8, ['#8a6a3e', '#a07c48', '#7a5c38'][i % 3], em, .3); slab(rrect(i*64+3, 17, i*64+61, 47, 4).intersection(Polygon([(i*64, 50), (i*64, 36), (i*64+22, 29), (i*64+44, 37), (i*64+64, 32), (i*64+64, 50)])), 5.8, 6.2, '#4a3420', em, .2); slab(Point(i*64+(16+i*7 % 30), 24).buffer(3.6), 5.8, 6.2, '#e8cf96', em, .2)
    x, y = 80, 160; H = lambda V: np.stack([V[:, 0], V[:, 1], V[:, 2]+6*((V[:, 0]-x)/70)**2+3*np.sin((V[:, 1]-y)*.03)], 1)   # fotograma: se comba como celuloide de verdad
    g = rrect(x-76, y-92, x+76, y+92, 5).difference(rrect(x-52, y-80, x+52, y+80, 7)); s_ = [rrect(x+s*64-6, y-92+k*20.4+5, x+s*64+6, y-92+k*20.4+15.6, 3) for s in (-1, 1) for k in range(9)]; slab(g.difference(unary_union(s_)), 4, 7, '#1d1713', ce, .8); slab(rrect(x-55, y-83, x+55, y+83, 8).difference(rrect(x-51, y-79, x+51, y+79, 6)), 7, 8.6, '#c9a45a', gold(), .5)
    x, y = 250, 160; me = metal(); [slab(Point(x, y).buffer(74, 48).difference(unary_union([Point(x+math.cos(a)*40, y+math.sin(a)*40).buffer(19, 24) for a in np.arange(5)*TAU/5]+[Point(x, y).buffer(6)])), z, z+2.4, '#c4cad6', me, .9) for z in (2, 22)]; B(ce, True).add(tr(torus(46, 1, 60, 6), x, y, 10), '#1d1713'); [B(ce, True).add(tr(torus(r, 1.5, 64, 6), x, y, 14), '#2a201a' if i % 2 else '#4a3826') for i, r in enumerate(np.arange(20, 66, 2.6))]; B(me).add(tr(lathe([(14, 0), (13, 5), (8, 6.5)], 28), x, y, 24), '#9aa2b2'); B(me, True).add(tr(torus(74, 1.8, 72, 8), x, y, 23.5), '#e2e8f0')
def papel(img, w, h, forma, z0=0, nx=0):   # hoja de papel pintada con PIL y curvada: cada vértice toma el color del dibujo. forma(x, y) -> (x, y, z)
    a = np.asarray(img.convert('RGB'), float)/255; a = np.where(a <= .04045, a/12.92, ((a+.055)/1.055)**2.4); H, W = a.shape[:2]; nx = nx or W; ny = max(2, round(nx*h/w)); u, v = np.meshgrid(np.linspace(0, 1, nx), np.linspace(0, 1, ny)); x, y, z = forma((u-.5)*w, (v-.5)*h)
    C = a[np.clip((v*(H-1)).round().astype(int), 0, H-1), np.clip((u*(W-1)).round().astype(int), 0, W-1)].reshape(-1, 3); V = np.stack([x, y, z+z0], -1).reshape(-1, 3); i = np.arange((ny-1)*nx).reshape(ny-1, nx)[:, :-1]; B(mat('papel', .72, noise=.05, nscale=4, ao=.7, trans=.15), True).add((V, np.stack([i, i+1, i+nx+1, i+nx], -1).reshape(-1, 4)), C)
def tinta(W, H, fondo):
    from PIL import Image, ImageDraw, ImageFont
    im = Image.new('RGB', (W, H), fondo); return im, ImageDraw.Draw(im), lambda q, n='DejaVuSans-Bold': ImageFont.truetype('/usr/share/fonts/truetype/dejavu/%s.ttf' % n, q)
def guilloche(d, x, y, r, n, k, col, w=1):   # roseta de seguridad: vueltas de una curva trenzada
    for j in range(n): d.line([(x+math.cos(a)*r*(.62+.38*math.sin(a*k+j*TAU/n)), y+math.sin(a)*r*(.62+.38*math.sin(a*k+j*TAU/n))) for a in np.linspace(0, TAU, 260)], fill=col, width=w)
def dib_billete(dorso=False):   # billete propio: orla trenzada, sello con una B, cifras en las esquinas
    im, d, F = tinta(480, 212, '#a9d08f'); V1, V2, V3 = '#14572c', '#2f8248', '#6cad6c'
    for j in range(26): d.line([(x, 106+math.sin(x*.03+j*.24)*(88-j*3)) for x in range(0, 481, 3)], fill=V3, width=1)
    d.rectangle((9, 9, 470, 202), outline=V1, width=7); d.rectangle((20, 20, 459, 191), outline=V2, width=2)
    for x in range(26, 456, 11): [d.ellipse((x-3, y-3, x+3, y+3), fill=V2) for y in (28, 184)]
    guilloche(d, 240, 106, 74, 9, 7, V2); d.ellipse((186, 52, 294, 160), fill='#e9f3da', outline=V1, width=5); f = F(74, 'DejaVuSerif-Bold'); d.text((240, 104), '$' if dorso else 'B', font=f, fill=V1, anchor='mm')
    for x, y in ((68, 58), (412, 58), (68, 154), (412, 154)): guilloche(d, x, y, 34, 5, 5, V2); d.text((x, y), '100', font=F(27), fill='#124a26', anchor='mm', stroke_width=3, stroke_fill='#e4f0d4')
    d.text((336, 106), 'CIEN', font=F(17), fill=V1, anchor='mm'); d.rectangle((118, 88, 168, 124), fill='#c9a24a', outline=V1, width=2); return im.transpose(1) if dorso else im
def dib_cheque():   # cheque de gala: cabecera azul, líneas, cifra grande y firma a pluma
    im, d, F = tinta(1000, 440, '#fbf7ea')
    for j in range(40): d.line([(x, 250+math.sin(x*.012+j*.2)*(165-j*4)) for x in range(0, 1001, 6)], fill='#dfeaf3', width=2)
    d.rectangle((0, 0, 1000, 92), fill='#1d6fd8'); d.rectangle((0, 92, 1000, 100), fill='#f3b63a'); d.text((40, 47), 'BEAST BANK', font=F(52), fill='#ffffff', anchor='lm'); d.text((960, 47), 'N.º 000001', font=F(28), fill='#cfe4ff', anchor='rm')
    d.text((40, 152), 'PÁGUESE A', font=F(24), fill='#50627a', anchor='lm'); d.text((215, 148), 'Todos los de aquí', font=F(48, 'DejaVuSerif-Bold'), fill='#1a2436', anchor='lm'); d.line((205, 180, 960, 180), fill='#8597ad', width=3)
    d.text((40, 250), 'LA CANTIDAD DE', font=F(24), fill='#50627a', anchor='lm'); d.rounded_rectangle((300, 205, 960, 300), 12, fill='#eaf6e6', outline='#2f8a4a', width=6); d.text((630, 252), '$ 1.000.000', font=F(74), fill='#157a38', anchor='mm')
    guilloche(d, 120, 356, 60, 8, 6, '#c58b25', 2); d.text((120, 356), 'B', font=F(56, 'DejaVuSerif-Bold'), fill='#a86c12', anchor='mm'); d.line((600, 392, 950, 392), fill='#8597ad', width=3); d.text((950, 412), 'FIRMA', font=F(18), fill='#50627a', anchor='rm')
    P = [(630, 378), (655, 330), (672, 385), (700, 345), (716, 380), (742, 340), (752, 382), (790, 350), (800, 378), (850, 336), (846, 384), (930, 352)]; Q = [tuple(np.array(P[i])*(1-u)+np.array(P[i+1])*u+np.array([0, 9*math.sin(u*math.pi)*(1 if i % 2 else -1)])) for i in range(len(P)-1) for u in np.linspace(0, 1, 12)]; d.line(Q, fill='#18307c', width=6, joint='curve')
    d.rectangle((0, 0, 999, 439), outline='#1d6fd8', width=8); return im
def billete(i):   # ocho posturas de una vuelta sobre el eje largo, con el papel combado y una esquina que se dobla
    f = i*TAU/8+.22
    def forma(x, y):
        z = 7*np.sin(x*.045+i*.8)+.004*y*y*(1 if i % 2 else -1)+.0016*x*x-2; return x*.985, y*math.cos(f)-z*math.sin(f), y*math.sin(f)+z*math.cos(f)
    papel(dib_billete(math.cos(f) < 0), 118, 52, forma, 40, 240)
def dib_panuelo():   # pañuelo del tiempo: cuadros rojos y azules, ribete y un reloj en cada cuadro
    im, d, F = tinta(720, 720, '#c22b32')
    for i in range(6):
        for j in range(6):
            x, y = i*120, j*120; az = (i+j) % 2; d.rectangle((x, y, x+120, y+120), fill='#2a4fb0' if az else '#c4303a'); d.rectangle((x+7, y+7, x+113, y+113), outline='#3d66cc' if az else '#dc5a5a', width=3); cx, cy = x+60, y+60; d.ellipse((cx-32, cy-32, cx+32, cy+32), fill='#f4ead0', outline='#e0b04a', width=6)
            for k in range(12): a = k*TAU/12; d.line((cx+math.cos(a)*20, cy+math.sin(a)*20, cx+math.cos(a)*25, cy+math.sin(a)*25), fill='#54422c', width=2)
            for a, l, w in ((i*1.3+j*.7, 13, 5), (i*2.1-j*1.9, 20, 3)): d.line((cx, cy, cx+math.cos(a)*l, cy+math.sin(a)*l), fill='#3a2a50', width=w)
    d.rectangle((0, 0, 719, 719), outline='#e6bc5a', width=13); return im
def panuelo(vuelo):   # tela con caída: en el aire ondea entera; posada, hace dunas suaves y se le levantan los picos
    def forma(x, y):
        r = np.hypot(x, y)/120; b = np.exp(-((x-y*.35+18)/20)**2)*9+np.exp(-((x*.3+y-42)/17)**2)*8+np.exp(-((x*.8+y*.6+66)/15)**2)*7; onda = 9*np.sin(x*.055+y*.03+.6)+6*np.sin(y*.07-x*.025+2)+3*np.sin((x+y)*.12)
        z = (onda*1.7+b*.5) if vuelo else onda*.42+b+7*np.maximum(0, r-1.05)**1.5*np.sin(np.arctan2(y, x)*5+1); k = 1-.05*np.abs(np.sin(x*.03+y*.05))*(1.5 if vuelo else .7); s = 5*np.sin(y*.05+x*.02)*(1.6 if vuelo else .8); return x*k+s, y*k+4.5*np.sin(x*.045)*(1.6 if vuelo else .8), z
    papel(dib_panuelo(), 214, 214, forma, 24, 540)
def palo(d, x, y, s, k, col):   # corazón, rombo, trébol o pica con polígonos lisos
    a = np.linspace(0, TAU, 60)
    if k == 'h': d.polygon([(x+s*.062*16*math.sin(q)**3, y-s*.062*(13*math.cos(q)-5*math.cos(2*q)-2*math.cos(3*q)-math.cos(4*q))) for q in a], fill=col)
    else: d.polygon([(x, y-s), (x+s*.72, y), (x, y+s), (x-s*.72, y)], fill=col)
def dib_naipe(r):   # naipe propio de 260×360: índices en dos esquinas y un emblema (copa, flor, corona, sol) en vez de figura
    im, d, F = tinta(520, 720, '#f6efdf'); R, O, N = '#c3202f', '#d19a2c', '#232038'
    if r == 'dorso':
        d.rectangle((0, 0, 519, 719), fill='#f1e8d6'); d.rounded_rectangle((26, 26, 494, 694), 26, fill='#8f1f2f'); d.rounded_rectangle((44, 44, 476, 676), 18, outline='#e7b956', width=6)
        for i in range(-12, 24): d.line((44+i*42, 44, 44+i*42+632, 676), fill='#a93444', width=5); d.line((44+i*42, 676, 44+i*42+632, 44), fill='#a93444', width=5)
        d.rectangle((0, 0, 519, 26), fill='#f1e8d6'); d.rectangle((0, 694, 519, 719), fill='#f1e8d6'); d.rectangle((0, 0, 26, 719), fill='#f1e8d6'); d.rectangle((494, 0, 519, 719), fill='#f1e8d6'); d.rounded_rectangle((44, 44, 476, 676), 18, outline='#e7b956', width=6)
        d.ellipse((150, 250, 370, 470), fill='#5e1220', outline='#e7b956', width=8); palo(d, 260, 356, 78, 'h', '#e7b956'); return im
    d.rounded_rectangle((12, 12, 508, 708), 30, outline='#cdbf9f', width=5)
    if r == '': return im
    def mitad(q):
        q.text((66, 84), r, font=F(104 if r != '10' else 84), fill=R, anchor='mm'); palo(q, 66, 176, 40, 'h', R)
    mitad(d); im2 = im.rotate(180); im.paste(im2.crop((280, 420, 520, 720)), (280, 420)); d.rounded_rectangle((12, 12, 508, 708), 30, outline='#cdbf9f', width=5)
    if r == 'A': [d.line((260, 360, 260+math.cos(i*TAU/24)*(190 if i % 2 else 158), 360+math.sin(i*TAU/24)*(190 if i % 2 else 158)), fill=O, width=9) for i in range(24)]; d.ellipse((130, 230, 390, 490), fill='#f6efdf'); palo(d, 260, 372, 122, 'h', '#8e1322'); palo(d, 260, 362, 116, 'h', R); d.ellipse((190, 292, 232, 322), fill='#f3a0a4')
    elif r == '10': [palo(d, x, y, 40, 'h', R) for x in (190, 330) for y in (170, 290, 410, 530)]; [palo(d, 260, y, 40, 'h', R) for y in (230, 470)]
    else:
        d.rounded_rectangle((128, 130, 392, 590), 18, fill='#fdf8ea', outline=O, width=7)
        if r == 'K': d.polygon([(168, 400), (152, 262), (212, 322), (260, 226), (308, 322), (368, 262), (352, 400)], fill=O, outline=N, width=6); d.rectangle((168, 400, 352, 442), fill=R, outline=N, width=6); [d.ellipse((x-14, y-14, x+14, y+14), fill='#f7d774', outline=N, width=4) for x, y in ((152, 258), (260, 222), (368, 258))]; [palo(d, x, 421, 14, 'd', '#fff2c8') for x in (205, 260, 315)]
        if r == 'Q': [d.ellipse((260+math.cos(i*TAU/7)*62-46, 330+math.sin(i*TAU/7)*62-46, 260+math.cos(i*TAU/7)*62+46, 330+math.sin(i*TAU/7)*62+46), fill=R, outline='#7c1020', width=5) for i in range(7)]; d.ellipse((222, 292, 298, 368), fill='#f2c04a', outline=N, width=5); d.line((260, 440, 260, 560), fill='#2f7a45', width=13); d.polygon([(260, 520), (330, 470), (322, 520)], fill='#3c9656'); d.polygon([(260, 545), (190, 500), (200, 550)], fill='#3c9656')
        if r == 'J': d.polygon([(178, 250), (342, 250), (342, 390), (260, 492), (178, 390)], fill='#2d4f9c', outline=N, width=7); d.polygon([(260, 250), (342, 250), (342, 390), (260, 492)], fill='#3f68c2'); d.line((180, 520, 340, 210), fill='#e6e2d6', width=18); d.line((176, 456, 236, 488), fill=O, width=15); palo(d, 260, 352, 34, 'h', '#f7d774')
    return im
def naipe(r, i):   # cartulina de cantos redondos, algo combada
    seed(80+i); b, c = RNG.uniform(5, 11), RNG.uniform(-.05, .05); 
    def m(x, y): ax, ay = np.maximum(np.abs(x)-50, 0), np.maximum(np.abs(y)-73, 0); k = np.minimum(1, 10/np.maximum(np.hypot(ax, ay), 1e-6)); x, y = np.sign(x)*(np.minimum(np.abs(x), 50)+ax*k), np.sign(y)*(np.minimum(np.abs(y), 73)+ay*k); return x*.985, y, 5+b*(x/60)**2+c*y+3*np.maximum(0, (y+x*.6)/90)**2
    papel(dib_naipe(r), 120, 166, m, 6, 260)
GEMA = (('#8b2fe0', '#d9a8ff'), ('#1d62ee', '#a9d2ff'), ('#dc1f2f', '#ffb0a8'), ('#f3b90f', '#fff0a0'), ('#12a94c', '#a6ffc4'), ('#f2690f', '#ffd0a0'), ('#12a8d8', '#c8f6ff'))
def piedra_(i):   # gema tallada: corona de facetas, mesa plana y una luz dentro
    n = 8; c, l = GEMA[i]; L = [(44, 0), (47, 7), (39, 20), (25, 28)]; a = np.arange(n)*TAU/n; V = [(math.cos(q+(k % 2)*TAU/n/2)*r*.92, math.sin(q+(k % 2)*TAU/n/2)*r, z) for k, (r, z) in enumerate(L) for q in a]; M = mat('tallada%d' % i, .07, noise=0, ao=.2, coat=1, emit=.12)
    for k in range(3):
        for j in range(n):
            o = (k % 2); A, B0, C, D = k*n+j, k*n+(j+1) % n, (k+1)*n+(j-1+o) % n, (k+1)*n+(j+o) % n; u = .5+.5*math.sin(j*2.4+k*1.7)
            B(M).add((np.array([V[A], V[B0], V[D]]), [(0, 1, 2)]), mix(c, l, .3*u)); B(M).add((np.array([V[A], V[D], V[C]]), [(0, 1, 2)]), mix(c, l, .1*(1-u)))
    B(M).add((np.array(V[3*n:]), [tuple(range(n))]), mix(c, l, .28)); E(-9, -9, 28.4, 9, 5, .5, '#ffffff', glow(1.4), n=16, rot=.7)
def xeno_v():   # vértebra de la cola del Acechador (mira a +x): cuerpo de quitina, cresta, costillas hacia atrás y tendones que la unen a la siguiente
    q = mat('quitina', .24, noise=.18, nscale=5, bump=.25, bscale=30, coat=.55, ao=.8); [T([(-40, y, 10), (0, y*1.25, 13), (40, y, 10)], 3.4, '#2c3440', q, n=8) for y in (-9, 9, 0)]
    E(-2, 0, 14, 27, 20, 15, '#39434f', q, n=40); E(9, 0, 16, 17, 23, 13, '#4a5663', q, n=36); B(q, True).add(tr(torus(18.5, 3.2, 40, 8), 10, 0, 17, tilt=('Y', math.pi/2)), '#66737f')
    P([(-26, -2.6), (10, -4.6), (17, 0), (10, 4.6), (-26, 2.6), (-37, 0)], 22, 33, '#5b6874', q, 2.4)
    for s in (-1, 1): T([(6, s*17, 18), (-10, s*28, 19), (-30, s*33, 15)], 5.4, '#54606c', q, r1=.7, n=12); T([(-8, s*15, 22), (-20, s*21, 23), (-33, s*22, 20)], 3.4, '#66737f', q, r1=.6, n=10)
def xeno_a():   # aguijón: hoja de hoz con nervio, contrafilo y canal de ácido encendido; nace en x=0 y mide 190
    q = mat('quitina', .24, noise=.18, nscale=5, bump=.25, bscale=30, coat=.55, ao=.8); E(6, 0, 14, 21, 21, 15, '#4a5663', q, n=36); B(q, True).add(tr(torus(17, 3.4, 40, 8), 18, 0, 16, tilt=('Y', math.pi/2)), '#6d7a86')
    P([(14, -13), (50, -21), (104, -17), (150, -7), (190, 8), (140, 11), (96, 17), (62, 25), (56, 14), (14, 13)], 6, 24, '#5d6a77', q, 5.5); P([(24, -5), (60, -9), (112, -7), (160, 2), (112, 4), (60, 5), (24, 5)], 20, 30, '#38424d', q, 3.4)
    T([(26, 0, 30), (64, -2, 32), (110, -1.5, 31), (150, 1, 28)], 1.9, '#b8ff4a', glow(2.6), r1=.5, n=8); [T([(20, s*12, 18), (8, s*27, 19), (-12, s*32, 15)], 5, '#54606c', q, r1=.7, n=12) for s in (-1, 1)]
def sector(r0, r1, a0, a1, n=10): q = np.linspace(a0, a1, n); return Polygon([(math.cos(a)*r1, math.sin(a)*r1) for a in q]+[(math.cos(a)*r0, math.sin(a)*r0) for a in q[::-1]])
def escenario(luz=0):   # luz=1: las mismas baldosas, todas encendidas; el juego enseña de cada columna lo que toque. tarima redonda de concierto: placas oscuras con luz en las juntas, plataforma central con una nota, celosía de aluminio alrededor, focos y torres de altavoces
    al = mat('alu', .3, metal=.85, noise=.06, nscale=5, ao=.6); neg = mat('tarima', .34, noise=.1, nscale=3, coat=.35, ao=.7); ve, ro = glow(2.6), mat('rosa', .5, noise=0, ao=0, emit=2.4)
    B(neg, True).add(tr(cyl(290, 10, 96, 3), 0, 0, 0), '#10141f'); vid = mat('vidrio', .16, noise=.05, nscale=6, coat=.6, ao=.6); seed(39)
    N = 36; esc_ = lambda q: mix(mix('#19e0cc', '#4a7cff', min(1, q*2)), '#ff4fb8', max(0, q*2-1))   # suelo que es un ecualizador en corro: 36 columnas de baldosas, cada una de siete baldosas, del turquesa al rosa
    for j in range(7):
        r0, r1 = 67+j*26.6, 67+(j+1)*26.6; n = N//2 if j < 1 else N
        for i in range(n):
            a0 = i*TAU/n; on = luz; s = sector(r0, r1, a0, a0+TAU/n, 7).buffer(-.9); d = s.buffer(-3.1); B(neg).add(prism(s.difference(d), 10, 17.5, .8), jit('#3a4460', .06)); c = esc_(j/6)
            B(glow(.8) if on else vid).add(prism(d, 9, 15.6, .5), c if on else jit(mix('#141a2a', c, .1), .05))
            if on: B(vid).add(prism(d.buffer(-2.6), 9, 16.4, .5), mix('#10182a', c, .5))
        if j in (2, 4): B(al, True).add(tr(torus(r1, 1.1, 120, 6), 0, 0, 17.2), '#7d89a6')
    B(al, True).add(tr(torus(254.5, 2.2, 120, 8), 0, 0, 17), '#aeb9cf'); B(ve, True).add(tr(torus(250.6+7.6, 1.2, 120, 6), 0, 0, 16), '#2be8d6'); [remache(math.cos(k*TAU/72)*254.5, math.sin(k*TAU/72)*254.5, 18.6, 1.5, '#e4ebf6') for k in range(72)]
    B(neg, True).add(tr(cyl(60, 28, 72, 4), 0, 0, 8), '#2b3350'); B(al, True).add(tr(torus(58, 3.4, 72, 10), 0, 0, 35), '#cfd8e6'); B(ve, True).add(tr(torus(51, 1.8, 72, 8), 0, 0, 36), '#35f0dc'); [B(neg, True).add(tr(torus(q, .8, 64, 6), 0, 0, 36.4), '#4b5678') for q in (44, 38, 32, 26, 20)]; [T([(math.cos(k*TAU/24)*16, math.sin(k*TAU/24)*16, 36.2), (math.cos(k*TAU/24)*47, math.sin(k*TAU/24)*47, 36.2)], .7, '#3e4866', neg, n=5) for k in range(24)]
    nota = unary_union([affinity.rotate(affinity.scale(Point(0, 0).buffer(1), 13, 9.5), -22, origin=(0, 0)).buffer(0), sbox(7.6, -44, 12.4, 0)]); nota = unary_union([affinity.translate(nota, -19, 19), affinity.translate(nota, 17, 12), Polygon([(-11.4, -26), (29.4, -33), (29.4, -21), (-11.4, -14)])]); B(neg).add(prism(affinity.translate(nota, 0, 4), 36, 39, .9), '#1c5a63')   # apagada: encima baila quien canta
    for r, z in ((262, 22), (284, 22), (273, 40)): B(al, True).add(tr(torus(r, 3, 120, 8), 0, 0, z), '#c6cfdd')
    for i in range(48): a, b = i*TAU/48, (i+.5)*TAU/48; u, v = [np.array([math.cos(q), math.sin(q)]) for q in (a, b)]; [T([(*(u*r), 22), (*((u*r+v*273)/2), 31), (*(v*273), 40)], 1.6, '#aab4c6', al, n=6) for r in (262, 284)]; T([(*(u*262), 22), (*((u*262+v*284)/2), 22), (*(v*284), 22)], 1.5, '#8f9ab0', al, n=6)
    for i in range(16):
        a = (i+.5)*TAU/16; x, y = math.cos(a)*273, math.sin(a)*273; c = '#ff5cb8' if i % 2 else '#3df2de'
        B(gloss()).add(tr(cbox(22, 24, 12, 3), x, y, 40, rot=a), '#191c27'); B(gloss(), True).add(tr(cyl(9.4, 8, 24, 2), x-math.cos(a)*3, y-math.sin(a)*3, 50), '#262b3a'); B(ro if i % 2 else ve, True).add(tr(cyl(6.8, 1.6, 20, .4), x-math.cos(a)*3, y-math.sin(a)*3, 57.4), c)
    for i in range(4): a = math.pi/4+i*math.pi/2; grupo(lambda: (caja(0, 0, 10, 82, 46, 30, '#1a1822', gloss(), 4), caja(0, 0, 38, 78, 42, 3, '#3a3548', gloss(), 1.5), [cono_(q*19, 0, 16, 41) for q in (-1, 1)]), math.cos(a)*222, math.sin(a)*222, 0, a+math.pi/2)
def cono_(x, y, r, z): B(gloss(), True).add(tr(torus(r*.93, r*.12, 40, 10), x, y, z), '#0f0e14'); B(cloth(), True).add(tr(lathe([(0, 0), (r*.3, 0), (r*.42, 1), (r*.6, .6), (r*.74, 3.5), (r*.86, 1), (r*.9, -1)], 40), x, y, z), '#5d556e'); E(x, y, z, r*.34, r*.34, r*.3, '#a79fb8', gloss(), n=24)
def fauces(ab):   # boca del gusano saliendo de la arena, vista desde arriba (ab 1 abierta, 0 cerrada): labio de tres valvas, coronas de dientes y garganta honda; alrededor, la arena que levanta
    R = 118; piel_ = mat('pielg', .55, noise=.25, nscale=3, bump=.5, bscale=20, ao=.8, coat=.2); enc = mat('encia', .22, noise=.12, coat=.6, ao=.5)
    n, m = 150, 34; a = np.linspace(0, TAU, n, False); s = np.linspace(0, 1, m); A, Q = np.meshgrid(a, s); val = np.abs(np.cos(1.5*A+.4)); g = .30+.50*ab   # val: 0 en la comisura entre valvas
    r = R*(1.06-(1.06-g-.1*(1-val)*ab)*Q**1.25); z = 8+62*np.sin(np.pi*np.minimum(1, Q*1.08)*.62)**.8+3.2*np.sin(Q*26)*(1-Q)-10*(1-val)**4*(1-Q*.4)+1.5*np.sin(A*17)*Q; V = np.stack([np.cos(A)*r, np.sin(A)*r, z], -1).reshape(-1, 3); i, j = np.meshgrid(np.arange(m-1), np.arange(n), indexing='ij'); F = np.stack([i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j], -1).reshape(-1, 4)
    q = Q.reshape(-1); C = np.where((np.sin(q*26) > .1)[:, None], lin('#b98048'), lin('#94602f'))*(1-q[:, None]**4)+lin('#a8483c')*q[:, None]**4; C = C*(.72+.28*val.reshape(-1)[:, None]**.5); B(piel_, True).add((V, F), C)
    B(enc, True).add(tr(lathe([(R*g+5, 58), (R*g*.86, 34), (R*g*.62, 4), (R*g*.36, -30), (.5, -50)], 60, False)), '#7c2026'); E(0, 0, -46, R*g*.5, R*g*.5, 6, '#160406', enc)
    for k, (f, nn, L, zz) in enumerate([(1.0, 27, 30, 62), (.8, 21, 25, 40), (.58, 15, 19, 16)]):
        B(enc, True).add(tr(torus(R*g*f+3, 5.5-k, 60, 10), 0, 0, zz-5), ['#b8504a', '#963a3a', '#6e2428'][k])
        for u in range(nn): b = (u+.5*(k % 2))*TAU/nn; c, e = math.cos(b), math.sin(b); r0 = R*g*f+3; T([(c*r0, e*r0, zz-3), (c*(r0-L*.5), e*(r0-L*.5), zz+9), (c*(r0-L), e*(r0-L), zz+4)], 5-k*.8, pick(['#fff1d2', '#f0dcb4'], .05), gloss(), r1=.5, n=8)
    for u in range(18): b = u*TAU/18+.2; c, e = math.cos(b), math.sin(b); T([(c*R*.93, e*R*.93, 40), (c*R*1.06, e*R*1.06, 46), (c*R*1.2, e*R*1.2, 36)], 6, '#f0dcb4', gloss(), r1=.6, n=8)
    ar = mat('arena', .95, noise=.25, nscale=5, bump=.5, bscale=26, ao=.8); n2 = 96; a = np.linspace(0, TAU, n2, False); s = np.linspace(0, 1, 12); A, Q = np.meshgrid(a, s); al = 150+13*np.sin(A*5+1)+8*np.sin(A*11+2)+5*np.sin(A*19); r = R*.98+(al-R*.98)*Q; z = 19*np.sin(np.pi*np.clip(Q*.93+.12, 0, 1))**1.2*(1+.35*np.sin(A*9+3)*Q)-2; i, j = np.meshgrid(np.arange(11), np.arange(n2), indexing='ij')
    B(ar, True).add((np.stack([np.cos(A)*r, np.sin(A)*r, z], -1).reshape(-1, 3), np.stack([i*n2+j, i*n2+(j+1) % n2, (i+1)*n2+(j+1) % n2, (i+1)*n2+j], -1).reshape(-1, 4)), '#d9a663'); seed(9); [B(stone()).add(tr(rock(RNG.uniform(4, 10)), math.cos(b)*d, math.sin(b)*d, 6), pick(['#b98048', '#d9a663', '#8f6236'])) for b, d in [(RNG.uniform(0, TAU), RNG.uniform(128, 158)) for _ in range(26)]]
def zapato():   # zapato rojo gigante visto desde arriba (apunta a la derecha): puntera lustrosa, escote ribeteado, plantilla de cuero y lazo
    U = np.r_[np.linspace(0, .06, 16)**1, np.linspace(.065, .92, 90), np.linspace(.93, 1, 16)]
    an = lambda u: 58*min(1, (1-(1-min(1, u/.13))**2)**.5)*(1-.30*math.exp(-((u-.36)/.15)**2))*(1+.34*math.exp(-((u-.70)/.17)**2))*(max(0, 1-max(0, (u-.72)/.28)**2.6)**.5)
    cen = lambda u: 14*math.sin((u-.25)*math.pi*1.1); X = lambda u: -205+410*u; izq = [(X(u), cen(u)-an(u)) for u in U]; der = [(X(u), cen(u)+an(u)) for u in U[::-1]]; pl = Polygon(izq+der).buffer(0)
    B(gloss()).add(prism(list(pl.buffer(7).exterior.coords)[:-1], 0, 12, 3), '#5c0d12')   # suela
    V, F = [], []; m = 72; n = len(U)   # cuerpo del zapato: secciones en arco, abiertas en el escote
    for u in U:
        w = max(.6, an(u)); h = 40+30*(1-u)+ (16*math.exp(-((u-.8)/.12)**2))
        for k in range(m+1): a = math.pi*k/m; V.append((X(u), cen(u)-math.cos(a)*w, 8+abs(math.sin(a))**.72*h))
    esc = lambda u, k: u < .60 and u > .035 and abs(k/m-.5) < .5-.17-.10*max(0, (u-.40)/.20)**2*3.2
    for i in range(n-1):
        for k in range(m):
            if not esc((U[i]+U[i+1])/2, k+.5): F.append([i*(m+1)+k, (i+1)*(m+1)+k, (i+1)*(m+1)+k+1, i*(m+1)+k+1])
    B(gloss(), True).add((np.array(V), F), '#d3202c'); B(gloss(), True).add((np.array(V)*np.array([.985, .985, .97]), [q[::-1] for q in F]), '#7a1218')
    pt = Polygon([(X(u), cen(u)-an(u)*.86) for u in np.linspace(.05, .72, 24)]+[(X(u), cen(u)+an(u)*.86) for u in np.linspace(.72, .05, 24)]).buffer(0); B(cloth()).add(prism(list(pt.exterior.coords)[:-1], 9, 15, 2), '#e8c48e'); E(X(.16), cen(.16), 15, 30, 25, 5, '#f4dcb0', cloth(), n=30); T([(X(u), cen(u)-an(u)*.70, 16) for u in np.linspace(.08, .6, 12)], 1.2, '#b88a4c', n=5); T([(X(u), cen(u)+an(u)*.70, 16) for u in np.linspace(.08, .6, 12)], 1.2, '#b88a4c', n=5)   # plantilla de cuero
    b = [(X(u), cen(u)-math.cos(math.pi*q)*max(.6, an(u)), 9+abs(math.sin(math.pi*q))**.72*(40+30*(1-u))) for u, q in [(.05, .30), (.12, .17), (.25, .17), (.40, .17), (.50, .20), (.57, .32), (.60, .5), (.57, .68), (.50, .80), (.40, .83), (.25, .83), (.12, .83), (.05, .70), (.035, .5), (.05, .30)]]; T(b, 5.2, '#f0404a', gloss(), n=12)
    for s in (-1, 1): E(X(.665)+0, cen(.66)+s*17, 74, 19, 14, 9, '#ff3b46', gloss(), rot=s*.5, n=24)   # lazo
    E(X(.665), cen(.66), 78, 8, 8, 8, '#ffd35c', gloss(), n=20)
def bolido():   # meteorito: corteza de placas de roca casi juntas sobre un núcleo de lava que asoma por las juntas
    E(0, 0, 0, 100, 100, 100, '#fff', lava('bolido', 9, 2.2, crust='#ff6a10', hot='#ff8a18', core='#ffd060', mid='#e03c08'), n=60)
    for i in range(46):
        z = 1-(i+.5)/46*1.15; r = math.sqrt(max(0, 1-z*z)); a = i*2.39996+RNG.uniform(-.1, .1); x, y = r*math.cos(a), r*math.sin(a); s = RNG.uniform(24, 31)
        B(mat('piedra', .85, noise=.28, nscale=2.6, bump=.6, bscale=16, ao=.7)).add(tr(rock(s, .55), x*97, y*97, z*97, rot=a, tilt=('Y', math.acos(max(-1, min(1, z))))), pick(['#3a2c26', '#4a3830', '#5e483c', '#2c211d'], .06))
def anillo():   # anillo de hierro forjado: canal central, cuerdas en los bordes y ocho sellos remachados
    H = lambda k, c: B(acero(), True).add(tr(torus(*k, 72, 16), 0, 0, 12), c); H((100, 23), '#7288a2'); H((119, 6.5), '#c3d3e4'); H((81, 6.5), '#aabdd2')
    for i in range(72): a = i*TAU/72; E(math.cos(a)*119, math.sin(a)*119, 17, 6, 3.2, 3.6, '#dbe6f1', acero(), n=10, rot=a+.7)
    B(mat('vena', .25, emit=2.2), True).add(tr(torus(100, 3.6, 72, 8), 0, 0, 34), '#4fc3ff')
    for i in range(8): a = i*TAU/8; x, y = math.cos(a)*100, math.sin(a)*100; B(gold(), True).add(tr(cyl(14, 12, 24, 3), x, y, 27), '#c79a3e'); B(acero()).add(tr(cbox(11, 11, 6, 1.2), x, y, 38, rot=a+math.pi/4), '#2c394c')
def corazon():   # corazón de esmalte rojo con filete de oro, antifaz blanco encima y una daga que lo atraviesa
    h = np.array([(16*math.sin(t)**3*6.3, -(13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))*6.3) for t in np.linspace(0, TAU, 120, endpoint=False)]); g = Polygon(h).buffer(0); n, K = len(h), 26
    slab(g.buffer(11), 0, 10, '#e0ab4a', gold(), 4); slab(g.buffer(4), 9, 13, '#4a1a10', cloth(), 1); [E(*g.buffer(7.5).exterior.interpolate(k/44, normalized=True).coords[0], 11, 2.6, 2.6, 2.6, '#ffe2a0', gold(), n=10) for k in range(44)]
    V = [(x*math.cos(u), y*math.cos(u)+4*math.sin(u), 11+46*math.sin(u)) for u in np.linspace(0, math.pi/2-.02, K) for x, y in h]; F = [[k*n+q, k*n+(q+1) % n, (k+1)*n+(q+1) % n, (k+1)*n+q] for k in range(K-1) for q in range(n)]+[list(range((K-1)*n, K*n))]
    B(mat('esmalte', .16, noise=.05, nscale=1.4, coat=1, ao=.3), True).add((np.array(V), F), '#d3121f'); D = 2.25; q = lambda p, z0, z1, c, m, b: P(p, z0, z1, c, m, b, rot=D)
    q([(-7, 0), (-7, 88), (0, 122), (7, 88), (7, 0)], 64, 70, '#b9c6d6', acero(), 2.8); q([(-1.6, 4), (-1.6, 86), (1.6, 86), (1.6, 4)], 69, 70.6, '#5d6b80', acero(), .3); q([(-30, -5), (-24, -9), (24, -9), (30, -5), (22, 5), (-22, 5)], 62, 74, '#e0ab4a', gold(), 3.4); q([(-6, -56), (6, -56), (5, -6), (-5, -6)], 62, 73, '#2c2030', cloth(), 3)
    [q([(-7, -14-k*9), (7, -17-k*9), (7, -20-k*9), (-7, -17-k*9)], 71, 75, '#c8963c', gold(), 1) for k in range(5)]; a = D-math.pi/2; E(math.cos(a)*62, math.sin(a)*62, 68, 10, 10, 9, '#e0ab4a', gold(), n=24); E(math.cos(a)*62, math.sin(a)*62, 76, 5, 5, 4, '#e02838', mat('gema', .08, noise=.08, coat=.9, emit=.15, ao=.3), n=16)
    e = suave(Polygon([(-80, -20), (-62, -34), (-32, -31), (0, -17), (32, -31), (62, -34), (80, -20), (66, 8), (36, 20), (13, 10), (0, -1), (-13, 10), (-36, 20), (-66, 8)]).buffer(6).buffer(-6)) if 'suave' in globals() else Polygon([(-80, -20), (-62, -34), (-32, -31), (0, -17), (32, -31), (62, -34), (80, -20), (66, 8), (36, 20), (13, 10), (0, -1), (-13, 10), (-36, 20), (-66, 8)]).buffer(9, 24).buffer(-9, 24).buffer(-5, 24).buffer(5, 24)
    o = unary_union([shapely.affinity.rotate(shapely.affinity.scale(circle(s*37, -8, 1, 40), 19, 9), s*14) for s in (-1, 1)]); slab(e.buffer(2.6).difference(o.buffer(-2.4)), 72, 78, '#2a141c', cloth(), 1); slab(e.difference(o.buffer(1)), 77, 88, '#d9d2c8', mat('laca', .3, noise=.05, coat=.6), 5)
    slab(e.buffer(-6).difference(o.buffer(5)).difference(e.buffer(-7.6)), 86, 88.6, '#c8963c', gold(), .4)
def aguja(L, r, n=6, k=.3): a = np.arange(n)*TAU/n+.3; V = np.concatenate([np.c_[np.cos(a)*r*.7, np.sin(a)*r*.7, np.zeros(n)], np.c_[np.cos(a)*r, np.sin(a)*r, np.full(n, L*(1-k))], [[r*.1, r*.05, L]]]); return V, [[i, (i+1) % n, n+(i+1) % n, n+i] for i in range(n)]+[[n+i, n+(i+1) % n, 2*n] for i in range(n)]
def drusa(i):   # penacho de cristales de hielo que sale hacia +x: agujas grandes al centro, pequeñas a los lados y escarcha en el pie
    seed(300+i); C = ['#2f86d6', '#58aeea', '#8fd3f8', '#c8efff', '#3f9ae2']; ice = lambda: mat('hielo', .07, noise=.16, nscale=2.4, bump=.16, bscale=9, coat=1, ao=.35)
    for q in range(13):
        u = (q-6)/6; g = u*.62+RNG.uniform(-.07, .07); L = (205-120*abs(u)**1.1)*RNG.uniform(.8, 1.08); r = (22-10*abs(u))*RNG.uniform(.75, 1.1); B(ice()).add(tr(aguja(L, r, 6, RNG.uniform(.22, .42)), -100+RNG.uniform(-4, 14), u*20, 6+RNG.uniform(0, 14), rot=g+math.pi/2, tilt=('X', RNG.uniform(1.18, 1.42))), jit(C[(q*2+i) % 5], .05))
    [B(ice()).add(tr(aguja(RNG.uniform(22, 46), RNG.uniform(6, 10)), -92+RNG.uniform(-12, 40), RNG.uniform(-34, 34), 14, rot=RNG.uniform(0, 6), tilt=('X', RNG.uniform(.2, .9))), pick(['#e4f8ff', '#b8e6fb', '#7cc6f2'], .04)) for _ in range(12)]
def cubo(i):   # bloque de hielo tallado a golpes: caras planas desiguales, aristas mordidas, escarcha en el canto y agujas que le salen por abajo. La transparencia se la da cubo_alfa()
    seed(500+i); C = ['#5fb4ea', '#86ccf4', '#a9defa']; ice = lambda: mat('hieloc', .1, noise=.22, nscale=2.2, bump=.22, bscale=7, coat=1, ao=.45)
    for k in range(10): a = k*TAU/10+RNG.uniform(-.25, .25); d = 58+6*abs(math.sin(2*a)); B(ice()).add(tr(aguja(RNG.uniform(20, 36), RNG.uniform(7, 11)), math.cos(a)*d*.9, math.sin(a)*d*.9, 3, rot=a+math.pi/2, tilt=('X', RNG.uniform(.9, 1.3))), pick(['#c4ebff', '#8fd0f6'], .04))
    P_ = [(sx*(50+RNG.uniform(-7, 5)), sy*(50+RNG.uniform(-7, 5)), 78+RNG.uniform(-5, 4)) for sx in (-1, 1) for sy in (-1, 1)]
    for u in (-.55, 0, .55): P_ += [(s*(61+RNG.uniform(-3, 4)), u*80+RNG.uniform(-9, 9), 52+RNG.uniform(-9, 9)) for s in (-1, 1)]+[(u*80+RNG.uniform(-9, 9), s*(61+RNG.uniform(-3, 4)), 52+RNG.uniform(-9, 9)) for s in (-1, 1)]
    P_ += [(sx*(56+RNG.uniform(-6, 4)), sy*(56+RNG.uniform(-6, 4)), z) for sx in (-1, 1) for sy in (-1, 1) for z in (0, 48)]+[(RNG.uniform(-24, 24), RNG.uniform(-24, 24), 84+RNG.uniform(0, 5)) for _ in range(4)]
    B(ice()).add(casco(P_), C[0])   # bloque de facetas planas
def casco(P):   # envolvente convexa de unos puntos, con las caras mirando hacia fuera
    from scipy.spatial import ConvexHull; P = np.array(P, float); h = ConvexHull(P); F = []
    for s, e in zip(h.simplices, h.equations): a, b, c = P[s]; F.append(list(s) if np.dot(np.cross(b-a, c-a), e[:3]) > 0 else list(s[::-1]))
    return P, F
def cubo_alfa(png):   # se ve al enemigo dentro: transparente en el centro, denso en el canto y en los brillos
    from PIL import Image; im = np.asarray(Image.open(png).convert('RGBA')).astype(float)/255; H_, W_ = im.shape[:2]; n = H_; yy, xx = np.mgrid[0:H_, 0:W_]; u = ((xx % n)+.5)/n*2-1; v = (yy+.5)/n*2-1; d = np.maximum(np.abs(u), np.abs(v))/.75
    s_ = lambda a, b, x: (lambda t: t*t*(3-2*t))(np.clip((x-a)/(b-a), 0, 1)); L_ = im[..., :3].mean(-1); k = np.clip(.40+.52*s_(.45, .95, d)+.75*s_(.72, .95, L_), 0, 1); w = u+v; vet = (np.exp(-((w+.38)/.085)**2)+.7*np.exp(-((w+.14)/.035)**2)+.45*np.exp(-((w-.42)/.06)**2))*(d < .86)*(.75+.25*np.sin(u*9)); im[..., :3] += (1-im[..., :3])*(vet*.62)[..., None]; k = np.clip(k+vet*.42, 0, 1); fil = np.exp(-((d-.80)/.022)**2)*.55*(u+v < .6); im[..., :3] += (1-im[..., :3])*fil[..., None]; im[..., 3] *= k; Image.fromarray((im*255).astype('uint8')).save(png)
def yoyo():   # yoyó de acero torneado: ranuras concéntricas, corona azul esmaltada, ocho muescas y buje
    B(acero(), True).add(tr(lathe([(0, 20), (22, 20), (24, 17), (28, 17), (30, 21), (60, 27), (63, 22), (67, 22), (70, 28), (98, 24), (108, 14), (110, 4), (106, 0)], 96), 0, 0, 0), '#c9d3e4')
    slab(circle(0, 0, 64, 64).difference(circle(0, 0, 32, 48)), 20, 27.5, '#2f57c8', mat('laca', .16, noise=.05, coat=1), 2)
    for k in range(8): a = k*TAU/8; B(acero(), True).add(tr(cyl(6.5, 5, 24, 1.5), math.cos(a)*85, math.sin(a)*85, 24), '#7d8aa3')
    for k in range(3): slab(shapely.affinity.rotate(Polygon([(34, -7), (60, -13), (60, 13), (34, 7)]), k*120, origin=(0, 0)), 26, 30, '#f2f6ff', acero(), 1.5)
    B(gold(), True).add(tr(cyl(17, 16, 6, 3), 0, 0, 14), '#ffd36a'); E(0, 0, 30, 7, 7, 4, '#8a5a18', acero(), n=24)
def bulbo():   # cápsula voladora con forma de bulbo: gajos dorados con costillas, tres patas con zapata, ojos de buey encendidos y collar de hojas
    for k in range(3): a = k*TAU/3+.5; T([(math.cos(a)*50, math.sin(a)*50, 40), (math.cos(a)*92, math.sin(a)*92, 34), (math.cos(a)*108, math.sin(a)*108, 6)], 5, '#6b6f7c', acero(), n=12); B(gloss(), True).add(tr(cyl(14, 7, 24, 3), math.cos(a)*108, math.sin(a)*108, 0), '#c8402c')
    for k in range(12): a = k*TAU/12; c = '#f2a526' if k % 2 else '#fbbf45'; T([(math.cos(a)*q*82*1.0, math.sin(a)*q*82, 30+92*math.sqrt(max(0, 1-q*q))) for q in np.linspace(.12, 1, 14)], 12, c, gloss(), 23, 18)
    B(cloth()).add(tr(lathe([(74, 24), (84, 34), (78, 60), (54, 96), (20, 112), (0, 114)], 48), 0, 0, 0), '#c8741a'); B(acero(), True).add(tr(torus(83, 5, 60, 12), 0, 0, 38), '#d8dce6')
    for k in range(6): a = k*TAU/6+.26; x, y = math.cos(a)*64, math.sin(a)*64; B(acero(), True).add(tr(torus(9, 2.6, 26, 10), x, y, 92), '#e6e9f0'); E(x, y, 90, 8, 8, 5, '#bff4ff', glow(2.2), n=20)
    for k in range(7): a = k*TAU/7+.1; T([(math.cos(a)*8, math.sin(a)*8, 122), (math.cos(a+.12)*26, math.sin(a+.12)*26, 134), (math.cos(a+.3)*43, math.sin(a+.3)*43, 126)], 8, '#58b83c' if k % 2 else '#7cd652', cloth(), 1.5, 12)
    E(0, 0, 126, 13, 13, 12, '#ffd23f', gloss(), n=30)
def helice():   # flor-hélice de cuatro pétalos rojos con buje
    for k in range(4): a = k*TAU/4; E(math.cos(a)*62, math.sin(a)*62, 12, 46, 21, 6, '#e8372f', gloss(), rot=a+.12, n=34); T([(math.cos(a)*14, math.sin(a)*14, 17), (math.cos(a+.05)*96, math.sin(a+.05)*96, 16)], 2.4, '#ff8a6a', gloss(), .8, 8)
    B(gloss(), True).add(tr(cyl(17, 22, 32, 6), 0, 0, 4), '#ffd23f'); E(0, 0, 26, 8, 8, 6, '#fff3b0', gloss(), n=20)
def taladro(f):   # taladro gigante hacia +x (0…400): cono de acero con dos filos en hélice; f de 0 a 1 avanza media vuelta y casa consigo mismo
    nu, nt = 190, 100; u = np.linspace(0, 1, nu)[:, None]; pp = np.linspace(0, 2, nt, endpoint=False)[None]; p = np.broadcast_to(np.mod(pp+1e-9, 1), (nu, nt)); th = (pp+(u*1.15)**1.25*6.2-f)*TAU/2; h = np.where(p < .8, .58+.42*(p/.8)**1.9, 1-.42*((p-.8)/.2)**.8); r = (84*(1-u)**.93+.6)*np.where(u < .985, h, .8)
    X = np.broadcast_to(u*400, r.shape); V = np.stack([X, np.cos(th)*r, np.sin(th)*r+90], -1).reshape(-1, 3); i = np.arange((nu-1)*nt).reshape(nu-1, nt); j = np.roll(i, -1, 1); F = np.stack([i, j, j+nt, i+nt], -1).reshape(-1, 4)
    pc = p[:-1].reshape(-1); parte = lambda m: F[m][:, ::-1]; ac = mat('acerot', .3, metal=.35, noise=.16, nscale=3, ao=1.0, coat=.45, bump=.05, bscale=30)
    B(ac, True).add((V, parte((pc >= .2) & (pc < .7))), '#9dacbf'); B(ac, True).add((V, parte((pc < .2) | (pc >= .86))), '#3c475a'); B(laton(), True).add((V, parte((pc >= .7) & (pc < .86))), '#e8b04a')
    eje = lambda pf, x, c, m: B(m, True).add(tr(lathe(pf, 48), x, 0, 90, tilt=('Y', math.pi/2)), c); eje([(60, 0), (98, 2), (102, 9), (98, 20), (86, 26)], -24, '#8e1f1c', gloss()); eje([(70, 0), (91, 1), (92, 7), (84, 10)], 0, '#c79a3e', gold())
    for k in range(16): a = (k+.5)*TAU/16; E(-14, math.cos(a)*101, 90+math.sin(a)*101, 5, 5, 5, '#f0d080', gold(), n=12)
def bombarda():   # bomba antigua hacia -x (largo 220): cuerpo remachado de acero verdoso, morro de latón, ventanas con líquido que brilla y cuatro aletas con aro
    eje = lambda pf, x, c, m, n=40: B(m, True).add(tr(lathe(pf, n), x, 0, 60, tilt=('Y', math.pi/2)), c); pf = [(0, 0), (16, 3), (32, 13), (44, 30), (50, 52), (52, 80), (50, 112), (42, 140), (30, 162), (20, 176), (0, 177)]
    eje(pf, -100, '#4c5650', mat('acerob', .36, metal=.55, noise=.3, nscale=2, ao=.9, bump=.08, bscale=26)); eje([(0, -5), (9, -4), (15, 1), (18, 6), (0, 7)], -101, '#d8a448', gold())
    for x, r in ((-62, 46.6), (-20, 52.4), (24, 48.6)): eje([(r-3, 0), (r+1.6, 1), (r+2.2, 4), (r+1.6, 7), (r-3, 8)], x, '#2f3632', acero()); [E(x+4, math.cos(q)*(r+2), 60+math.sin(q)*(r+2), 2.6, 2.6, 2.6, '#c8b88a', acero(), n=10) for q in np.arange(18)*TAU/18]
    for x, w in ((-41, 13), (2, 15)): B(acero()).add(tr(cbox(w*2+7, 25, 5, 3), x, 0, 108), '#8a7a48'); B(glow(2.2), True).add(tr(cbox(w*2, 17, 5, 4), x, 0, 111), '#4cff7a'); [E(x, s*39, 92, w, 5, 5, '#6cff90', glow(1.6)) for s in (-1, 1)]
    for s in (-1, 1): B(acero()).add(tr(prism([(48, s*26), (72, s*20), (112, s*50), (118, s*58), (92, s*58)], 0, 4, 1), 0, 0, 58), '#3a443e')
    B(acero()).add(tr(cbox(62, 4, 44, 1), 84, 0, 70), '#46524a'); eje([(54, 0), (58, 1), (58, 17), (54, 18), (54, 0)], 96, '#7c2f28', acero(), 48)
def laton(): return mat('laton', .28, metal=.3, noise=.06, ao=.6, coat=.7)   # dorado que se ve dorado también en las caras planas
def tragaperras():   # mueble de 230×104 visto de cara: esmalte granate, marco de latón, tres ventanas hundidas (ahí pinta el juego los símbolos) y corona de casino
    rr = lambda w, h, r, dx=0, dy=0: sbox(-w/2+r+dx, -h/2+r+dy, w/2-r+dx, h/2-r+dy).buffer(r, 8); V = [rr(52, 56, 7, x, 6) for x in (-60, 0, 60)]; hu = V[0].union(V[1]).union(V[2])
    B(gloss()).add(prism(rr(226, 100, 20), 0, 16, 4), '#7d1730'); B(laton()).add(prism(rr(230, 104, 22).difference(rr(216, 90, 15)), 0, 22, 3), '#ffc24a')
    B(gloss()).add(prism(rr(206, 74, 10, 0, 5).difference(hu.buffer(3)), 14, 24, 3), '#a81f3c'); [B(laton()).add(prism(v.buffer(5).difference(v), 14, 28, 2), '#ffd676') for v in V]; [B(cloth()).add(prism(v, 14, 17, .5), '#fbf3dc') for v in V]
    B(laton()).add(prism(Polygon([(-46, -36), (-52, -58), (-30, -48), (0, -66), (30, -48), (52, -58), (46, -36)]), 10, 24, 3), '#ffc24a'); [E(x, y, 25, r, r, r*.7, c, gloss(), n=18) for x, y, r, c in ((-51, -58, 5, '#ff5a7a'), (0, -65, 6.5, '#5ad8ff'), (51, -58, 5, '#ff5a7a'), (0, -47, 6, '#ff4a6a'))]
    B(metal(), True).add(tr(cyl(10, 26, 22, 3), 120, 6, 0), '#b8c0cc')
def simbolo(k):   # los seis símbolos de los rodillos, de bulto
    if k == 0: q = [(-24, -27), (25, -27), (25, -15), (6, 27), (-9, 27), (8, -13), (-13, -13), (-13, -7), (-24, -7)]; B(laton()).add(prism(Polygon(q).buffer(3.4, 6), 0, 6, 2), '#ffcc55'); B(gloss()).add(prism(q, 5, 13, 3), '#e2223c')
    elif k == 1: [(B(laton()).add(prism(sbox(-31, y-9.6, 31, y+9.6).buffer(2), 0, 6, 2), '#ffcc55'), B(gloss()).add(prism(sbox(-30, y-8, 30, y+8), 5, 9, 2), c)) for y, c in ((-19, '#22283c'), (0, '#c02038'), (19, '#22283c'))]; [words('BAR', 0, y+.5, 14, 9, 2, '#fff2cc', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf') for y in (-19, 0, 19)]
    elif k == 2: grupo(lambda: piedra_(6), 0, 0, 0, 0, .66)
    elif k == 3: B(laton(), True).add(tr(cbox(10, 10, 6, 3), 0, -27, 4), '#d89a2e'); B(laton()).add(prism(Polygon([(-7, -25), (7, -25), (14, -18), (17, -4), (20, 8), (28, 17), (28, 22), (-28, 22), (-28, 17), (-20, 8), (-17, -4), (-14, -18)]).buffer(1.5, 6), 0, 15, 9), '#ffc63e'); E(0, 25, 8, 6.5, 6.5, 6.5, '#b87a22', laton()); E(-8, -8, 15, 3, 9, 1, '#fff6d8', glow(1.2), rot=.25)
    elif k == 4: [T([(x, y, 12), (x*.4+4, -10, 14), (8, -27, 12)], 1.9, '#3f8a34', gloss()) for x, y in ((-13, 12), (13, 15))]; [(E(x, y, 11, 14, 14, 11, '#d8182e', gloss(), n=34), E(x-5, y-6, 20.5, 3.6, 2.4, 1, '#ffe0e0', glow(1.3), rot=-.6)) for x, y in ((-13, 12), (13, 15))]; B(gloss()).add(tr(prism(Polygon([(0, 0), (9, -7), (20, -6), (26, 0), (19, 6), (8, 6)]), 0, 2.4, 1), 4, -25, 12, rot=.25), '#58b048')
    else: B(gloss(), True).add(tr((ball(1, 40)[0]*np.array([26, 18.5, 15]), ball(1, 40)[1]), 0, 0, 12, rot=-.35), '#ffd62e'); E(24, -9, 12, 6, 5, 5, '#f2bc1e', gloss(), rot=-.35); E(-24, 9, 12, 5, 4.4, 4.4, '#f2bc1e', gloss(), rot=-.35); E(-6, -7, 25, 8, 3, 1, '#fffbe0', glow(1.2), rot=-.35); B(gloss()).add(tr(prism(Polygon([(0, 0), (8, -7), (19, -5), (24, 1), (15, 6), (6, 5)]), 0, 2.4, 1), 14, -20, 10, rot=-.1), '#58b048')
def pluma(x, y, z, a, l, w, col):   # pluma: hoja de punta redonda con raquis, tumbada en la dirección a
    s = [(0, -.12), (.18, -.42), (.55, -.5), (.86, -.36), (1, 0), (.86, .36), (.55, .5), (.18, .42), (0, .12)]; B(cloth()).add(tr(prism([(q*l, v*w) for q, v in s], 0, 1.1, .4), x, y, z, rot=a), col); T([(x, y, z+1.3), (x+math.cos(a)*l*.5, y+math.sin(a)*l*.5, z+1.6), (x+math.cos(a)*l*.93, y+math.sin(a)*l*.93, z+1.2)], .55, '#cfd6de' if float(np.mean(col)) > .6 else '#a88a60', cloth(), n=5)
def aguila(bat, pleg=0):   # rapaz de cabeza blanca hacia +x: bat de -1 a 1 (alas abajo o arriba), pleg 1 = picado con las alas recogidas
    seed(31); an = .55*bat*(1-pleg)+.12; Z = lambda d: 34+d*math.sin(an)*(.6+.4*d/120); K = math.cos(an)*(1-.12*max(0, -bat))
    for s in (-1, 1):
        hom, mu, pu = (12, 11), (20-12*pleg, 52-26*pleg), (6-58*pleg, 96-62*pleg); put = lambda q, a, l, w, c, dz: pluma(q[0], s*q[1]*K, Z(q[1])+dz, s*a if s > 0 else -a, l, w, c)
        for i in range(12): u = i/11; q = (hom[0]+(mu[0]-hom[0])*u-8, hom[1]+(mu[1]-hom[1])*u); put(q, math.pi-.10-.18*u*(1-pleg), 46-5*u, 11, jit('#4a3018', .06), -3+i*.14)
        for i in range(10): u = i/9; q = (mu[0]+(pu[0]-mu[0])*u*.55-3, mu[1]+(pu[1]-mu[1])*u*.55); put(q, (math.pi-.28)-(1.12*u)*(1-pleg)-.0*pleg, 50+16*math.sin(u*2.4), 10.5, jit('#33200f', .06), -1.4+i*.18)
        for f_, (l, w, c, n) in enumerate([(25, 10, '#5f4022', 17), (18, 9, '#7a5630', 16), (12, 8, '#94703f', 15)]):
            for i in range(n):
                u = i/(n-1); q = (hom[0]+(mu[0]-hom[0])*u*2, hom[1]+(mu[1]-hom[1])*u*2) if u < .5 else (mu[0]+(pu[0]-mu[0])*(u-.5)*1.25, mu[1]+(pu[1]-mu[1])*(u-.5)*1.25); put((q[0]-3+f_*3.4, q[1]), math.pi-.12-(.95*max(0, u-.45))*(1-pleg), l, w, jit(c, .07), 1.5+f_*1.7+i*.05)
        T([(hom[0]+5, s*hom[1]*K, Z(hom[1])+3), (mu[0]+7, s*mu[1]*K, Z(mu[1])+4), (pu[0]+6, s*pu[1]*.86*K, Z(pu[1])+3)], 4.6, '#8a6438', cloth(), r1=1.6, n=10)
    [pluma(-30, k*2.6, 27+abs(k)*-.4, math.pi+k*.13, 42-abs(k)*1.6, 11, jit('#f2f5f7', .02)) for k in (-4, 4, -3, 3, -2, 2, -1, 1, 0)]
    E(-6, 0, 33, 33, 14, 13, '#5a3c20', cloth(), n=30)
    for i in range(90): u = RNG.random(); a = RNG.uniform(-1.15, 1.15); r = 13.6*math.sqrt(max(.05, 1-((u*58-32+6)/34)**2)); pluma(-34+u*56, math.sin(a)*r, 33+math.cos(a)*r*.98, math.pi+RNG.uniform(-.2, .2), 11, 6.4, jit(['#6b4826', '#5a3c20', '#7d5830'][i % 3], .05))
    E(29, 0, 38, 14, 10.5, 10, '#f6f8fa', mat('nieveplu', .9, noise=.05, nscale=9, bump=1.1, bscale=22, streak=(1, 6, 1)), n=30); [pluma(25-abs(a)*2, math.sin(a)*10, 35+math.cos(a)*10, math.pi+a*.22, 15, 7, jit('#eef2f5', .02)) for a in (-1.2, 1.2, -.8, .8, -.4, .4, 0)]
    T([(39, 0, 39), (47, 0, 39), (53, 0, 35), (54, 0, 30)], 4.6, '#f2b01e', gloss(), r1=1.1, n=14); [(E(36, s*7.2, 41, 2.5, 2.2, 2.4, '#f7c948', gloss()), E(37, s*8, 41.6, 1.4, 1.2, 1.4, '#14100a', gloss()), T([(33, s*7.4, 44), (39, s*6.4, 43.4)], 1.1, '#d8dde2', cloth(), n=6)) for s in (-1, 1)]
def espadin(f):   # espada de motosierra hacia +x (0…300): guía de acero con ranura y tres vaciados, y cadena dentada que corre alrededor (f de 0 a 1 avanza un paso de dos eslabones)
    G = rrect(-6, -15, 292, 15, 14.8); H = G
    for x in (70, 132, 194): H = H.difference(rrect(x, -5, x+40, 5, 5))
    slab(H, 8, 17, '#c3ccd8', acero(), 1.6); slab(G.buffer(-10), 7, 8, '#30343c', metal(), .3); slab(rrect(22, -11.5, 252, -9.6, .9), 17, 17.7, '#e8432e', gloss(), .3); slab(rrect(22, 9.6, 252, 11.5, .9), 17, 17.7, '#e8432e', gloss(), .3)
    for x in (12, 270): B(acero(), True).add(tr(cyl(5.4, 5, 20, 1.6), x, 0, 17), '#f0f3f8'); slab(rrect(x-3.4, -.8, x+3.4, .8, .4), 22, 22.5, '#3a3f49', metal(), .2)
    L = G.buffer(3.2).exterior; n = 44; paso = L.length/n
    for i in range(n):
        q = (i+f*2)*paso % L.length; a, b = L.interpolate(q), L.interpolate((q+1.5) % L.length); r = math.atan2(b.y-a.y, b.x-a.x); s = -1 if L.is_ccw else 1; k = i % 2
        B(acero(), True).add(tr(prism([(-6.2, -2.4), (6.2, -2.4), (6.2, 2.4), (-6.2, 2.4)], 0, 7, 1), a.x, a.y, 9, rot=r), '#5c6470' if k else '#828b99'); B(gold(), True).add(tr(cyl(1.5, 2, 10, .5), a.x, a.y, 16), '#d9b25a')
        if k: B(acero(), True).add(tr(prism([(-6, s*1), (5.6, s*1), (6.4, s*8.6), (2.2, s*6.8), (-4.6, s*4.2)][::1 if s > 0 else -1], 0, 6, 1), a.x, a.y, 10.5, rot=r), '#eef2f8')
def eslabones():   # tramo de cadena hacia +x que se repite cada 80: eslabón plano y eslabón de canto
    for k in range(-1, 5):
        x = k*80; slab(rrect(x-27, -15, x+27, 15, 15).difference(rrect(x-17.5, -6, x+17.5, 6, 6)), 9, 17, '#9aa3b1', acero(), 3.2); T([(x+20, 0, 13), (x+27, 0, 22), (x+53, 0, 22), (x+60, 0, 13)], 5, '#c2cad6', acero(), n=14)
def monticulo(f):   # tierra removida que avanza hacia +x: lomo de terrones cuarteado, garras que asoman y migas que ruedan (f, fase del empuje; None = agujero con su corona)
    so = mat('tierrat', .97, noise=.3, nscale=4, bump=.9, bscale=26, ao=.8); C = ['#7a4e2c', '#8c5c34', '#69421f', '#9a6a3e', '#5a3820']; seed(41)
    if f is None:
        B(cloth(), True).add(cyl(25, 1.4, 40, .2), '#0a0502'); B(so, True).add(lathe([(17, 1.2), (21, 2), (26, 9), (32, 15), (37, 11), (41, 2)], 60), '#3c2412')
        for i in range(150): a = RNG.uniform(0, TAU); r = RNG.triangular(24, 54, 34); s = RNG.uniform(3.4, 8.5)*(1-abs(r-33)/34); B(so, True).add(tr(rock(max(1.8, s), .75), math.cos(a)*r, math.sin(a)*r, max(1, 14-abs(r-32)*.9)), jit(pick(C), .06))
        for i in range(34): a = RNG.uniform(0, TAU); r = RNG.uniform(46, 62); B(so, True).add(tr(rock(RNG.uniform(1.2, 3), .8), math.cos(a)*r, math.sin(a)*r, 1), pick(C))
        return
    B(so, True).add(tr((ball(1, 40)[0]*np.array([41, 33, 25]), ball(1, 40)[1]), -2, 0, 0), '#5a3820')
    for i in range(150):
        u = RNG.uniform(-1, 1); w = RNG.uniform(-1, 1); p = RNG.uniform(0, 1)
        if u*u+w*w > 1: continue
        h = 25*math.sqrt(max(0, 1-u*u-w*w)); k = math.sin((f+p)*TAU); s = RNG.uniform(5, 10.5)*(1.12-.4*(u*u+w*w)); B(so, True).add(tr(rock(s, .72), -2+u*40+k*1.6, w*32, h*.94+k*2.2-2), jit(pick(C), .07))
    for i in range(20): q = (RNG.random()+f) % 1; s = RNG.choice([-1, 1]); a = s*RNG.uniform(.5, 2.7); B(so, True).add(tr(rock(RNG.uniform(1.6, 3.8), .8), math.cos(a)*(38+q*18), math.sin(a)*(30+q*17), 2+6*math.sin(math.pi*q)), pick(C))
    for s in (-1, 1):   # garras rosadas apartando la tierra
        k = 5*math.sin((f+(0 if s > 0 else .5))*TAU); E(36+k, s*17, 9, 9, 7, 6, '#e8a0a8', gloss()); [T([(42+k, s*17+q*4.4, 10), (49+k, s*17+q*5.6, 9), (54+k, s*17+q*6, 4)], 1.9, '#f4ead4', gloss()) for q in (-1, 0, 1)]
    E(40, 0, 13, 6.5, 6, 5.5, '#3a2618', cloth()); E(46, 0, 14, 3.6, 3.4, 3.2, '#ff8fa4', gloss())
def buceo(f):   # charco de tinta vivo, en blanco (el juego lo tiñe): lomo brillante, lóbulos que respiran, onda de proa hacia +x y gotas sueltas
    n, m = 120, 26; a = np.arange(n)*TAU/n; R = 40*(1+.09*np.sin(a*3+f*TAU)+.07*np.sin(a*5-f*TAU*2+1)+.05*np.sin(a*8+f*TAU))*(1+.13*np.cos(a)); t = np.linspace(0, 1, m)
    r = R[None]*np.sin(t*math.pi/2)[:, None]; X, Y = r*np.cos(a), r*np.sin(a)*.86; d = np.hypot(X-6, Y); Z = 11*np.sqrt(np.clip(1-(r/R[None])**2.6, 0, 1))+2.6*np.sin(d*.34-f*TAU)*np.clip(1-r/R[None], 0, 1)+7*np.exp(-((X-14)**2+(Y*.8)**2)/150)
    V = np.stack([X, Y, Z], -1).reshape(-1, 3); i = np.arange((m-1)*n).reshape(m-1, n); j = np.roll(i, -1, 1); B(mat('tintav', .09, noise=.02, nscale=3, coat=1, ao=.5), True).add((V, np.stack([i, i+n, j+n, j], -1).reshape(-1, 4)), '#b8b8b8')
    seed(7)
    for k in range(9): q = (RNG.random()+f) % 1; b = math.pi+RNG.uniform(-1.3, 1.3); u = 44+q*14; s = 4.6*(1-q)+1; E(math.cos(b)*u, math.sin(b)*u*.86, s*.4, s*1.25, s, s*.8, '#b8b8b8', gloss(), b)
def ho_hilo():   # carrete de madera con seda enrollada y la hebra suelta
    m = mat('seda', .32, coat=.6, ao=.2); q = lambda z: (rota([(-24, z-5), (24, z-5), (24, z+5), (-24, z+5)], .5)); [P(q(z), 0, 30, '#a4602c', wood(), 5) for z in (-34, 34)]; [T([(math.cos(.5)*x-math.sin(.5)*y, math.sin(.5)*x+math.cos(.5)*y, z) for x, y, z in [(-21, w, 8), (-19, w+1, 20), (0, w+2.2, 30), (19, w+3.2, 20), (21, w+4, 8)]], 3.2, '#eef4ff' if k % 2 else '#d6e0f4', m) for k, w in enumerate(np.arange(-29, 27, 5.4))]; T([(6, 26, 22), (28, 24, 12), (44, 34, 8), (40, 50, 8), (22, 48, 8), (30, 56, 8)], 2.6, '#f4f8ff', m, 1.4)
def ho_trampa(): grupo(seda, 0, 0, 0, 0, .245); N = 13; [E(math.cos(k*TAU/8)*52, math.sin(k*TAU/8)*52, 8, 6, 6, 6, '#c8202c', gloss()) for k in range(8)]
def ho_cuchilla(): [P(rota([(6, -10), (30, -17), (54, -8), (60, 8), (40, -1), (18, 5), (6, 9)], k*TAU/3), 10, 18, '#a9b6cc', acero(), 4) for k in range(3)]; cil(0, 0, 6, 17, 18, '#b3202c', gloss(), 3); cil(0, 0, 22, 7, 6, '#ffd45a', laton(), 1.5)
def ho_puas(): [B(acero(), True).add(tr(lathe([(1, 0), (5.6, 14), (4.4, 40), (2.6, 74), (.3, 104)], 16), -46+0*k, k*6, 14+k*k*.6, rot=k*.25+math.pi/2, tilt=('X', math.pi/2)), '#aebad0') for k in (-2, -1, 0, 1, 2)]; E(-44, 0, 16, 12, 17, 11, '#b3202c', cloth()); [T([(-46, s*4, 16), (-54, s*12, 14), (-60, s*22, 10)], 3.2, '#d8303c', cloth(), 1.5) for s in (-1, 1)]
def ho_esporas():
    seed(5); E(0, 4, 22, 37, 37, 30, '#6f8f2a', mat('espora', .5, noise=.3, nscale=5, bump=.3, bscale=12, ao=.8, coat=.3)); [E(math.cos(a)*r, 4+math.sin(a)*r, z, 7, 7, 7, '#d6ff5a', glow(1.7)) for a, r, z in [(.3, 20, 45), (1.7, 23, 43), (2.9, 21, 45), (4.2, 24, 42), (5.3, 22, 44), (0, 0, 52)]]; [B(acero(), True).add(tr(lathe([(6.5, 0), (4, 10), (.4, 22)], 12), math.cos(a)*33, 4+math.sin(a)*33, 16, rot=a+math.pi/2, tilt=('X', math.pi/2.1)), '#4f3b1c') for a in np.arange(9)*TAU/9+.2]; T([(4, -4, 50), (14, -26, 52), (4, -44, 40), (18, -56, 30)], 4, '#e8dcb4', cloth(), 2.4)
def ho_gancho():
    m = mat('seda', .32, coat=.6, ao=.2); T([(-56, 50, 6), (-48, 24, 8), (-30, 34, 8), (-24, 12, 10), (-8, 8, 14)], 4.6, '#eef4ff', m); T([(-10, 10, 16), (24, -22, 18)], 6.5, '#a9b6cc', acero()); [T([(22, -20, 18), (22+math.cos(b)*26, -20+math.sin(b)*26, 22), (22+math.cos(b+s*.75)*38, -20+math.sin(b+s*.75)*38, 14)], 6.4, '#a9b6cc', acero(), .8) for b, s in ((-2.35, -.9), (-.785, 0), (.78, .9))]; cil(-8, 8, 6, 9, 16, '#b3202c', gloss(), 2.5)
def ho_canto():
    B(laton(), True).add(tr(torus(42, 6, 60, 16), 0, 0, 12), '#ffc83a'); [E(math.cos(k*TAU/8)*42, math.sin(k*TAU/8)*42, 18, 5.4, 5.4, 5, '#c8202c' if k % 2 else '#fff2c0', gloss()) for k in range(8)]; P(rota([(math.cos(a)*11-6, math.sin(a)*8.4+14) for a in np.arange(26)*TAU/26], -.2), 8, 22, '#f2f5ff', gloss(), 4); T([(6, 12, 16), (6, -24, 16)], 3.4, '#f2f5ff', gloss()); T([(6, -24, 16), (14, -14, 16), (18, -4, 15)], 4.4, '#f2f5ff', gloss(), 1.6)
def ho_rosario(): [E(math.cos(a)*36, -10+math.sin(a)*38, 10, 7.6, 7.6, 7.6, '#c8202c' if k % 5 else '#ffd45a', gloss()) for k, a in enumerate(np.arange(20)*TAU/20+1.571)]; T([(0, 28, 9), (0, 40, 9)], 2.6, '#ffd45a', laton()); P([(-5, 36), (5, 36), (5, 43), (14, 43), (14, 51), (5, 51), (5, 66), (-5, 66), (-5, 51), (-14, 51), (-14, 43), (-5, 43)], 5, 15, '#ffd45a', laton(), 3)
def musica(doble):   # nota suelta en blanco (el juego la tiñe)
    m = mat('tintav', .09, noise=.02, nscale=3, coat=1, ao=.5); w = '#c4c4c4'; cab = lambda x, y: P([(x+px, y+py) for px, py in rota([(math.cos(a)*17, math.sin(a)*12.5) for a in np.arange(26)*TAU/26], -.42)], 8, 26, w, m, 6)
    if doble: cab(-26, 34); cab(20, 26); T([(-12, 28, 17), (-12, -34, 17)], 4.4, w, m); T([(34, 20, 17), (34, -42, 17)], 4.4, w, m); P([(-16, -30), (38, -46), (38, -28), (-16, -12)][::-1][::-1], 9, 25, w, m, 4)
    else: cab(-10, 34); T([(4, 28, 17), (4, -44, 17)], 4.6, w, m); P([(0, -48), (8, -48), (14, -30), (30, -16), (32, 2), (24, 16), (24, 0), (16, -10), (0, -16)], 9, 24, w, m, 4)
HORNET = [ho_hilo, ho_trampa, ho_cuchilla, ho_puas, ho_esporas, ho_gancho, ho_canto, ho_rosario]
def espectro(f):   # fantasma visto desde arriba, mirando a +x: cabezota redonda con carita, dos bracitos y una cola larga que culebrea y acaba en jirones; f, fase del vuelo
    m = mat('sabana', .42, noise=.05, nscale=5, ao=.7, coat=.45, trans=.2); F = f*TAU
    def cinta(P0, L, w, z, fase, k=9.0, am=8, a0=math.pi, col='#f4f5fb'):   # cuerpo que se afila: sección ovalada barrida a lo largo de una línea que ondea
        n, q = 40, 70; u = np.linspace(0, 1, q); ox = P0[0]+math.cos(a0)*u*L; oy = P0[1]+math.sin(a0)*u*L; d = am*np.sin(u*k*.62-F+fase)*u**1.2; ox += -math.sin(a0)*d; oy += math.cos(a0)*d; W_ = w(u); b = np.arange(n)*TAU/n
        tx, ty = np.gradient(ox), np.gradient(oy); h = np.hypot(tx, ty); nx, ny = -ty/h, tx/h
        V = np.stack([np.repeat(ox, n)+np.outer(nx*W_, np.cos(b)).ravel(), np.repeat(oy, n)+np.outer(ny*W_, np.cos(b)).ravel(), np.repeat(z(u), n)+np.outer(W_*.86, np.sin(b)).ravel()], 1); i = np.arange((q-1)*n).reshape(q-1, n); j = np.roll(i, -1, 1); B(m, True).add((V, np.stack([i, i+n, j+n, j], -1).reshape(-1, 4)), col)
    cuerpo = lambda u: np.where(u < .3, 26*np.sqrt(np.clip(1-((.3-u)/.3)**2, 0, 1)), 26*(1-np.clip((u-.3)/.7, 0, 1))**.85)+.15
    cinta((41, 0), 98, cuerpo, lambda u: 30-u*10, 0, am=11)
    for s in (-1, 1): cinta((-12, s*9), 36, lambda u: 8*(1-u)**.8+.2, lambda u: 24-u*8, s*.8-.4, am=6, a0=math.pi-s*.12)
    for s in (-1, 1): cinta((14, s*19), 24, lambda u: np.where(u > .72, 7.2*np.sqrt(np.clip(1-((u-.72)/.28)**2, 0, 1)), 5.8+1.4*u/.72)+.05, lambda u: 27-u*4, s, am=3, a0=s*(1.02+.16*math.sin(F)), k=5)
    for s in (-1, 1): E(24.5, s*9.2, 48, 8.4, 5.2, 7, '#0b0a10', gloss(), s*.1); E(27.6, s*9.2-1.8, 54.4, 2.3, 1.8, 1.2, '#ffffff', glow(2)); E(17, s*17.4, 43, 3.6, 3.4, 3, '#ffb3c4', cloth())
    T([(34.5, -4, 45.5), (36.4, 0, 44.4), (34.5, 4, 45.5)], 1.5, '#0b0a10', gloss())
def gota_(f):   # disparo de tinta hacia +x, en blanco: cabeza gorda y lustrosa, cola que se retuerce y se rompe en gotas
    n, m = 60, 24; u = np.linspace(0, 1, 90); cx = 34-u*66; w = np.where(u < .3, 17*np.sqrt(np.clip(1-((.3-u)/.3)**2, 0, 1)), 17*(.5+.5*np.cos(np.clip((u-.3)/.7, 0, 1)*math.pi))**.8)+.9*u; cy = 5.5*np.sin(u*7.5-f*TAU)*u**1.3; w = w*(1+.09*np.sin(u*15-f*TAU))
    b = np.arange(n)*TAU/n; V = np.stack([np.repeat(cx, n), np.repeat(cy, n)+np.outer(w, np.cos(b)).ravel(), 14+np.outer(w*.8, np.sin(b)).ravel()], 1); i = np.arange(89*n).reshape(89, n); j = np.roll(i, -1, 1); B(mat('tintav', .09, noise=.02, nscale=3, coat=1, ao=.5), True).add((V, np.stack([i, i+n, j+n, j], -1).reshape(-1, 4)), '#b8b8b8')
    for k in range(4): q = (k/4+f) % 1; E(-24-q*32, 11*math.sin(k*2.4+1)*(.5+q), 12, 5*(1-q)+.8, 4*(1-q)+.7, 4*(1-q)+.7, '#b8b8b8', gloss())
FB = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def rr_(w, h, r, x=0, y=0): return sbox(x-w/2+r, y-h/2+r, x+w/2-r, y+h/2-r).buffer(r, 10)
def gacha_sala():   # sala del gachapón vista de cara (760×380): pared tapizada, telones de terciopelo, estantes con premios envueltos, arco de bombillas y tarima
    seed(77); n = 190; X = np.linspace(-20, 780, n); m = 60; Y = np.linspace(-20, 370, m); XX, YY = np.meshgrid(X, Y); q = np.abs(np.sin((XX+YY)*math.pi/76)*np.sin((XX-YY)*math.pi/76))**.45; V = np.stack([XX, YY, -40+q*9], -1).reshape(-1, 3); i = np.arange((m-1)*n).reshape(m-1, n)[:, :-1]
    B(mat('capitone', .55, noise=.08, ao=.7, coat=.15), True).add((V, np.stack([i, i+1, i+n+1, i+n], -1).reshape(-1, 4)), '#4a2a78')
    for a in range(-1, 12):
        for b in range(-1, 7):
            for d in (0, 38): E(a*76+d, b*76+d, -36, 3.2, 3.2, 2.4, '#e8b64a', laton(), n=12)
    for s, x0, x1 in ((1, -30, 78), (-1, 682, 790)):   # telones
        w = np.linspace(x0, x1, 120); h = np.linspace(-20, 352, 40); W, H = np.meshgrid(w, h); k = 1-.34*np.exp(-((H-250)/52)**2); c = x0 if s > 0 else x1; W2 = c+(W-c)*k; Z = -14+9*np.sin((W-c)*.36+np.sin(H*.012)*.8)+4*np.sin((W-c)*.83+1); V = np.stack([W2, H, Z], -1).reshape(-1, 3); i = np.arange(39*120).reshape(39, 120)[:, :-1]
        B(cloth(), True).add((V, np.stack([i, i+1, i+121, i+120], -1).reshape(-1, 4)), '#a01c3c'); T([(c, 246, 2), (c+s*36, 254, 6), (c+s*70, 244, 0)], 4.2, '#ffc24a', laton(), n=10); E(c+s*50, 262, 6, 7, 11, 6, '#ffc24a', laton())
    B(cloth(), True); 
    for a in range(9): x = a*95; pts = [(x-47.5+95*u, -8+34*math.sin(math.pi*u)) for u in np.linspace(0, 1, 16)]; P([(x-47.5, -30)]+pts+[(x+47.5, -30)], -6, 6, jit('#b8233f', .03), cloth(), 4); T([(px, py, 5) for px, py in pts], 2.4, '#ffc24a', laton(), n=8)
    for y, z in ((118, 0), (212, 0)):   # estantes a la derecha con premios
        for x in (585,): caja(x, y, -26, 150, 7, 26, '#7a4a26', wood(), 2); [caja(x+s*60, y+9, -26, 6, 14, 16, '#c8922e', laton(), 1.5) for s in (-1, 1)]
        for k, x in enumerate((532, 572, 612, 646)):
            c = ['#3fa8e0', '#f2689a', '#6ac24a', '#ffb02a', '#a86af0', '#ff6a4a', '#4ad8c8', '#f7e04a'][(k+(4 if y > 150 else 0))]; w = [32, 26, 34, 24][k]; h = [30, 38, 26, 34][(k+(y > 150)) % 4]
            caja(x, y-3.5-h/2, -22, w, h, 20, c, gloss(), 2.5); caja(x, y-3.5-h/2, -21, 5, h+.6, 21.4, '#fff2d0', gloss(), 1); caja(x, y-3.5-h*.55, -21, w+.6, 5, 21.4, '#fff2d0', gloss(), 1); [E(x+s*5, y-6-h, -8, 6.4, 4, 4, '#fff2d0', gloss(), rot=s*.5) for s in (-1, 1)]
    P([(-20, 352), (780, 352), (780, 400), (-20, 400)], -10, 14, '#5a2f1a', wood(), 2); B(laton()).add(prism(sbox(-20, 350, 780, 355.5), 8, 18, 1.5), '#ffc24a')
    for a in range(26): x = 15+a*30; E(x, 368, 15, 5.4, 5.4, 3, '#7a4a18', laton(), n=16); E(x, 368, 18, 3.6, 3.6, 3.4, '#ffe2a0', glow(3.2), n=14)
def gacha_maq():   # máquina de cápsulas vista de cara: base esmaltada, aro de latón, peana, boca de salida, ranura y rótulo. El origen es el (170,190) del escenario; escala 1,5 ya aplicada
    B(laton(), True).add(tr(torus(76, 5.5, 72, 14), 0, -60, 10), '#ffc24a'); B(mat('fondo', .5, noise=.05, ao=.6), True).add(tr(cyl(76, 3, 64, 1), 0, -60, -8), '#1a1440')
    B(gloss()).add(prism(Polygon([(-74, 14), (74, 14), (88, 142), (-88, 142)]).buffer(6, 8), 0, 34, 12), '#d81f3a'); B(laton()).add(prism(rr_(172, 17, 8, 0, 16), 6, 40, 5), '#ffc24a'); [remache(x, 16, 41, 2.6, '#fff0b8') for x in range(-72, 73, 18)]
    B(laton()).add(prism(rr_(194, 15, 6, 0, 150), 0, 42, 4), '#ffc24a'); [(E(s*74, 158, 26, 13, 8, 12, '#e0a030', laton())) for s in (-1, 1)]
    B(laton()).add(prism(rr_(122, 28, 10, 0, 45), 26, 38, 3), '#ffc24a'); B(gloss()).add(prism(rr_(114, 20, 7, 0, 45), 30, 39.5, 2), '#3a1050'); words('GACHAPÓN', 0, 45.5, 15, 39.6, 2.4, '#ffe9a0', FB)
    B(laton()).add(prism(rr_(74, 62, 14, -39, 97).difference(rr_(60, 48, 9, -39, 97)), 24, 42, 4), '#ffc24a'); B(cloth()).add(prism(rr_(62, 50, 9, -39, 97), 30, 34.6, .5), '#120a1c'); B(gloss()).add(prism(rr_(58, 10, 4, -39, 118), 33, 41, 3), '#8a1428'); B(gloss()).add(prism(rr_(58, 14, 4, -39, 80), 33, 39, 3), '#2a1838')
    cil(45, 90, 26, 30, 10, '#ffc24a', laton(), 3, 48); cil(45, 90, 33, 25, 5, '#f6ead0', gloss(), 2, 48); [T([(45+math.cos(a)*19, 90+math.sin(a)*19, 38.4), (45+math.cos(a)*23, 90+math.sin(a)*23, 38.4)], 1, '#8a2030', gloss(), n=6) for a in np.arange(12)*TAU/12]
    B(laton()).add(prism(rr_(26, 13, 4, 45, 131), 28, 40, 2), '#ffd676'); B(cloth()).add(prism(rr_(16, 3.4, 1.4, 45, 131), 38, 40.6, .3), '#1a1008')
    for s in (-1, 1): [E(s*(80+j*2.9), 38+j*26, 30, 3.8, 3.8, 3.6, '#fff0c0', glow(2.2), n=12) for j in range(4)]
    B(laton(), True).add(tr(lathe([(0, 0), (22, 0), (25, 6), (18, 12)], 40), 0, -137, 6), '#ffc24a'); P([(-26, -133), (26, -133), (18, -146), (-18, -146)], 4, 22, '#ffc24a', laton(), 4); B(laton()).add(tr(prism(star(0, 0, 18, 9, 5).buffer(1.2, 6), 0, 9, 2.6), 0, -156, 10), '#ffe06a')
def bisel(poly, z0, z1, b, h, col, m):   # extruye cualquier forma, con huecos y entrantes, y le talla un bisel de ancho b y alto h (prism se lía con lo muy cóncavo)
    for p in polys(poly):
        p = shapely.geometry.polygon.orient(p, 1); den = p.buffer(-b, join_style=2, mitre_limit=3); V, F, k = [], [], 0
        def tapa(g, zf):
            nonlocal k
            for q in polys(g):
                for t in shapely.constrained_delaunay_triangles(q).geoms: c = np.array(t.exterior.coords[:-1]); u, w = c[1]-c[0], c[2]-c[0]; c = c if u[0]*w[1]-u[1]*w[0] > 0 else c[::-1]; V.append(np.c_[c, zf(c)]); F.append([k, k+1, k+2]); k += 3
        tapa(den, lambda c: np.full(3, z1)); borde = p.boundary; tapa(p.difference(den), lambda c: np.array([z1-h if borde.distance(Point(q)) < b*.3 else z1 for q in c]))
        for r in (p.exterior, *p.interiors): c = np.array(r.coords[:-1]); n = len(c); V.append(np.concatenate([np.c_[c, np.full(n, z0)], np.c_[c, np.full(n, z1-h)]])); F += [[k+i, k+(i+1) % n, k+n+(i+1) % n, k+n+i] for i in range(n)]; k += 2*n
        B(m).add((np.concatenate(V), F), col)
def logo():   # rótulo de la portada (900×300 visto de cara): letras de oro macizo sobre placa de esmalte, con una espada que las cruza por detrás y un escudo
    LE = [(132, [(0, 80), (38, -80), (94, -80), (132, 80), (88, 80), (81, 46), (51, 46), (44, 80)], [(57, 14), (66, -36), (75, 14)]),
        (118, [(118, -80), (20, -80), (0, -58), (0, -6), (18, 16), (76, 16), (76, 44), (8, 44), (-4, 80), (98, 80), (118, 58), (118, 4), (100, -18), (42, -18), (42, -44), (106, -44)], None),
        (108, [(0, -80), (108, -80), (98, -44), (42, -44), (42, -18), (90, -18), (82, 16), (42, 16), (42, 44), (100, 44), (110, 80), (0, 80)], None),
        (124, [(0, -80), (76, -80), (124, -40), (124, 40), (76, 80), (0, 80)], [(42, -42), (62, -42), (82, -24), (82, 24), (62, 42), (42, 42)]), (62, None, None),
        (136, [(44, -80), (92, -80), (136, -42), (136, 42), (92, 80), (44, 80), (0, 42), (0, -42)], [(58, -42), (78, -42), (94, -24), (94, 24), (78, 42), (58, 42), (42, 24), (42, -24)])]
    x, L, xe = 0, [], 0
    for w, o, h in LE:
        if o: q = Polygon(o) if h is None else Polygon(o).difference(Polygon(h)); L.append(affinity.translate(q, x, 0).buffer(-2).buffer(2, 4))
        else: xe = x+w/2
        x += w+15
    m = (x-15)/2; L = [affinity.skew(affinity.translate(q, -m, 0), xs=7, origin=(0, 0)) for q in L]; g = L[0]
    for q in L[1:]: g = g.union(q)
    f = g.buffer(16, 6).union(affinity.skew(sbox(xe-m-34, -70, xe-m+34, 70), xs=7, origin=(0, 0))); f = f.buffer(4).buffer(-4); f = Polygon(f.exterior) if f.geom_type == 'Polygon' else f
    bisel(f, 0, 14, 4, 4, '#34175a', gloss()); bisel(f.difference(f.buffer(-7)), 2, 22, 2.2, 3, '#d8912e', laton())
    for q in L: bisel(q.buffer(5, 5), 10, 27, 3, 4, '#a01838', gloss()); bisel(q, 20, 50, 10, 12, '#ffc84a', laton())
    def espada():   # la I
        B(metal()).add(prism(Polygon([(-15, 62), (-15, -96), (0, -136), (15, -96), (15, 62)]), 24, 52, 13), '#e6eefa'); B(laton()).add(prism(Polygon([(-44, 50), (-36, 66), (0, 62), (36, 66), (44, 50), (34, 82), (0, 78), (-34, 82)]).buffer(3, 6), 26, 60, 7), '#ffc84a')
        T([(0, 78, 42), (0, 98, 42), (0, 118, 42)], 10, '#6a1a2a', cloth(), n=16); [T([(-9.6, 84+k*8, 42), (0, 86+k*8, 53), (9.6, 84+k*8, 42)], 1.8, '#ffc84a', laton(), n=8) for k in range(4)]; E(0, 128, 42, 15, 15, 14, '#ffc84a', laton()); E(0, 128, 55, 7, 7, 5, '#ff3a4e', gloss()); E(0, 66, 58, 8, 8, 6, '#38b6ff', gloss())
    a = math.radians(7); grupo(espada, xe-m, 0, 0, -a, 1)
def gacha_manivela(): B(metal(), True).add(tr(cbox(9, 40, 7, 2.5), 0, -17, 4), '#d8dee8'); cil(0, 0, 0, 10, 13, '#ffc24a', laton(), 3); E(0, -38, 12, 11, 11, 10, '#e2223c', gloss(), n=34)
def capsula(m):   # media cápsula (m -1 la de arriba, neutra para teñirla; 1 la de abajo, blanca) y el canto por dentro
    a = np.linspace(0, math.pi, 40) + (math.pi if m < 0 else 0); n = 20; b = np.linspace(0, math.pi/2, n); A, Q = np.meshgrid(a, b); V = np.stack([np.cos(A)*np.cos(Q)*52, np.sin(A)*np.cos(Q)*52, np.sin(Q)*52], -1).reshape(-1, 3); i = np.arange((n-1)*40).reshape(n-1, 40)[:, :-1]; F = np.stack([i, i+1, i+41, i+40], -1).reshape(-1, 4)
    B(mat('plastico', .16, noise=.02, ao=.3, coat=1), True).add((V, F), '#e6e6e6' if m < 0 else '#f7f4ec'); B(mat('plastico', .16, noise=.02, ao=.3, coat=1), True).add(tr(tube([(math.cos(t)*53, 0, math.sin(t)*53) for t in np.linspace(0, math.pi, 24)], 3.4, 10), 0, m*3, 0), '#d2d2d2' if m < 0 else '#e8e2d2')
def anillo_(r0, r1, n=60): A = np.linspace(0, TAU, n+1); return Polygon([(math.cos(a)*r1, math.sin(a)*r1) for a in A[:-1]], [[(math.cos(a)*r0, math.sin(a)*r0) for a in A[:-1]]] if r0 else [])
# símbolos de los carteles de la base (hoja «lugares», 4×3 de 128): cápsula, busto, duelo, diana, pedestal, mapa, monitor, portal, engranaje, copa, yunque y eslabones
def lu_capsula():
    a = -.5; f = lambda s: [rota([(math.cos(q)*46, math.sin(q)*46-s*3) for q in np.linspace(math.pi if s > 0 else 0, TAU if s > 0 else math.pi, 34)], a)][0]
    P(f(1), 0, 34, '#ff3f6e', gloss(), 15); P(f(-1), 0, 34, '#f6f1e6', gloss(), 15); P(rota([(-50, -9), (50, -9), (50, 9), (-50, 9)], a), 6, 36, '#ffc02a', gloss(), 3); P(estrella_(17, 8.5)[::-1], 34, 43, '#fff2c0', gloss(), 3); E(-20, -26, 32, 11, 6, 3, '#ffd6e0', gloss(), rot=-.7)
def lu_busto():
    P([(-44, 50), (-42, 26), (-26, 12), (26, 12), (42, 26), (44, 50)], 0, 18, '#2f6fd8', gloss(), 8); P([(-13, 10), (13, 10), (0, 34)], 14, 22, '#f4f7ff', gloss(), 2.4); E(0, -20, 14, 29, 30, 20, '#ffcf9e', gloss(), n=40)
    P([(-31, -20), (-30, -44), (-10, -57), (16, -55), (31, -40), (31, -18), (24, -28), (8, -32), (-14, -27), (-24, -30)], 16, 36, '#6a3a1c', cloth(), 6); [E(s*10, -13, 32, 3.6, 5, 3, '#2a1a14', gloss(), n=14) for s in (-1, 1)]
def lu_duelo(): [grupo(ic_espada, 0, 4, z, r, .96) for r, z in ((0, 0), (-math.pi/2, 9))]
def lu_diana():
    for r, z, c in ((52, 0, '#d8202e'), (41, 6, '#f6f1e6'), (29, 12, '#d8202e'), (17, 18, '#f6f1e6'), (8, 24, '#ffc02a')): P([(math.cos(a)*r, math.sin(a)*r) for a in np.arange(56)*TAU/56], z, z+11, c, gloss(), 2.4)
    P(rota(flecha_(6, 74, 0, 3.6, 3.7, 10), -.8), 36, 44, '#7a4a24', wood(), 2); [P([(x+math.cos(-.8)*60, y+math.sin(-.8)*60) for x, y in rota([(-6, 0), (4, -11), (16, -11), (8, 0), (16, 11), (4, 11)], -.8)], 38, 46, '#3ad07a', cloth(), 2)]
def lu_pedestal():
    P([(-44, 50), (44, 50), (38, 34), (-38, 34)], 0, 16, '#c9b58a', gloss(), 4); P([(-32, 34), (32, 34), (26, 20), (-26, 20)], 4, 18, '#e6d6ac', gloss(), 3.4); F_ = [(2, -58), (22, -30), (30, -6), (22, 14), (0, 20), (-22, 14), (-30, -6), (-18, -24), (-12, -10), (-6, -30)]
    from shapely.geometry import Polygon as Pg_; suav = lambda p: list(Pg_(p).buffer(-5).buffer(11, 8).buffer(-6, 8).exterior.coords)[:-1]; P(suav(F_), 8, 24, '#7a2ee0', gloss(), 6); P(suav([(x*.62, y*.6+3) for x, y in F_]), 20, 31, '#c98aff', glow(1.4), 4)
def lu_mapa():
    for i, x in enumerate((-46, -15, 16)): s = 7 if i % 2 else -7; P([(x, -40+s), (x+31, -40-s), (x+31, 40-s), (x, 40+s)], 0 if i % 2 else 3, 12 if i % 2 else 15, ['#f4e2b4', '#e0c88e'][i % 2], cloth(), 1.4)
    T([(-34, 24, 17), (-22, 6, 17), (-6, 12, 16), (6, -2, 16), (16, 4, 17)], 2.6, '#c8742a', gloss(), n=20); [P([(24+a, -14+b) for a, b in rota([(-13, -3.4), (13, -3.4), (13, 3.4), (-13, 3.4)], q)], 15, 24, '#e0202e', gloss(), 1.6) for q in (.78, -.78)]; P([(-38, -30), (-18, -34), (-14, -16), (-32, -12)], 13, 18, '#5cae4a', cloth(), 2)
def lu_monitor():
    P([(-52, -42), (52, -42), (52, 28), (-52, 28)], 0, 20, '#3a4458', gloss(), 5); P([(-44, -35), (44, -35), (44, 21), (-44, 21)], 18, 23, '#1fb8e8', glow(1.1), 1); P([(-12, 28), (12, 28), (16, 44), (-16, 44)], 0, 12, '#8a94a8', acero(), 2); P([(-30, 42), (30, 42), (34, 52), (-34, 52)], 0, 14, '#c2cad8', acero(), 3)
    [(E(x, -14, 25, 8, 8, 6, '#ffffff', gloss(), n=24), P([(x-14, 12), (x-10, -1), (x+10, -1), (x+14, 12)], 22, 29, '#ffffff', gloss(), 3)) for x in (-19, 19)]
def lu_portal():
    bisel(anillo_(38, 54), 0, 18, 5, 5, '#8a94a8', acero()); [remache(math.cos(a)*46, math.sin(a)*46, 19, 4, '#ffc02a') for a in np.arange(8)*TAU/8]; cil(0, 0, 0, 38, 4, '#2a1060', gloss())
    for j in range(3): T([(math.cos(j*TAU/3+u*3.6)*36*(1-u), math.sin(j*TAU/3+u*3.6)*36*(1-u), 6+u*9) for u in np.linspace(0, .94, 22)], 6.4, ['#b46aff', '#7a5cff', '#e09aff'][j], glow(1.5), 2.4, 10)
def lu_engranaje():
    q = anillo_(17, 41)
    for a in range(8): q = q.union(Polygon(rota([(36, -10), (55, -7), (55, 7), (36, 10)], a*TAU/8)))
    bisel(q, 0, 22, 4, 4, '#c2cad8', acero()); bisel(anillo_(20, 32), 20, 27, 2, 2, '#ffb81a', gloss())
def lu_copa():
    [T([(s*26, -36, 14), (s*48, -36, 14), (s*48, -12, 14), (s*22, 2, 14)], 5, '#f0a81c', gloss(), n=20) for s in (-1, 1)]; P([(-32, -48), (32, -48), (28, -16), (16, 6), (6, 12), (-6, 12), (-16, 6), (-28, -16)], 0, 32, '#ffc42a', gloss(), 11); P([(-36, -54), (36, -54), (36, -44), (-36, -44)], 2, 34, '#ffdc6a', gloss(), 4)
    P([(-6, 10), (6, 10), (9, 30), (-9, 30)], 4, 22, '#f0a81c', gloss(), 3); P([(-26, 30), (26, 30), (30, 50), (-30, 50)], 0, 24, '#7a3418', gloss(), 4); P([(x, y-22) for x, y in estrella_(15, 7.5)[::-1]], 30, 38, '#fff2c0', gloss(), 2.4)
def lu_yunque():
    P([(-34, 50), (34, 50), (30, 36), (14, 28), (14, 12), (46, 6), (58, -10), (-30, -10), (-32, -2), (-54, -8), (-44, 8), (-14, 14), (-14, 28), (-30, 36)], 0, 22, '#7a86a0', acero(), 5); P([(-30, -14), (58, -14), (58, -6), (-30, -6)], 10, 27, '#a8b4cc', acero(), 3)
    P([(x+8, y-26) for x, y in rota([(-5, -4), (5, -4), (5, 46), (-5, 46)], -1.1)], 24, 34, '#8a5226', wood(), 3); P([(x+6, y-30) for x, y in rota([(-20, -12), (20, -12), (20, 12), (-20, 12)], -1.1)], 26, 44, '#ffb81a', gloss(), 5)
def lu_eslabones():
    for x, y, c, f in ((-17, 9, '#3aa0ff', 3.6), (17, -9, '#ffb81a', .6)): B(gloss(), True).add(tr(tube([(*rota([(math.cos(a)*32, math.sin(a)*21)], -.5)[0], math.sin(a+f)*7) for a in np.linspace(0, TAU, 60)], 8.4, 16), x, y, 16), c)
LUGARES = [lu_capsula, lu_busto, lu_duelo, lu_diana, lu_pedestal, lu_mapa, lu_monitor, lu_portal, lu_engranaje, lu_copa, lu_yunque, lu_eslabones]
# ---------------------------------------------------------------- fx-reino.webp: símbolos del modo del Reino Helado (DH_IC en js/130-deshielo.js)
def re_caramelo():
    [P([(s*30, -6), (s*60, -26), (s*54, -8), (s*62, 0), (s*54, 9), (s*60, 26), (s*30, 6)], 2, 13, '#ff9ccc', gloss(), 3) for s in (-1, 1)]; E(0, 0, 16, 34, 32, 24, '#f0468e', gloss(), n=40)
    for q in range(5): a = q*TAU/5; T([(math.cos(a+u*1.5)*31*u, math.sin(a+u*1.5)*29*u, 17+23*math.sqrt(max(0, 1-u*u))) for u in np.linspace(.05, .97, 14)], 4, '#fff4fa', gloss(), 4, 10)
    E(-12, -12, 37, 8, 4, 2.4, '#ffffff', gloss(), rot=-.7)
def re_luna():
    c = shapely.difference(circle(0, 0, 50, 70), circle(20, -12, 42, 70)); bisel(c, 0, 24, 7, 9, '#a87af4', gloss()); [P([(x+a, y+b) for a, b in estrella_(r, r*.42)[::-1]], 4, 18, '#ffe07a', gloss(), 2) for x, y, r in ((22, -18, 17), (44, 18, 11))]; [E(x, y, 22, r, r, 2.4, '#7a4ad0', gloss()) for x, y, r in ((-36, 6, 7), (-20, 32, 5), (-26, -20, 4))]
def re_cubo():
    m = mat('hielo', .07, noise=.16, nscale=2.4, bump=.16, bscale=9, coat=1, ao=.35); P([(-46, -40), (-8, -52), (44, -42), (52, 4), (42, 44), (-4, 52), (-48, 40), (-54, -2)], 0, 38, '#4ab4e8', m, 13); P([(-32, -28), (0, -36), (28, -30), (8, -10), (-22, 2)], 37, 42, '#c8f2ff', m, 3); T([(6, -2, 40), (18, 14, 40), (14, 30, 38)], 1.6, '#ffffff', gloss(), 1, 8); T([(18, 14, 40), (34, 16, 38)], 1.3, '#ffffff', gloss(), .8, 8)
def corona_(oro, joya, base=1):
    P([(-46, 34), (-54, -22), (-28, 4), (0, -46), (28, 4), (54, -22), (46, 34)][::-1], 0, 18, oro, gloss(), 6); P([(-48, 24), (48, 24), (46, 42), (-46, 42)], 2, 25, mix(oro, '#ffffff', .25), gloss(), 4); [E(x, y, 14, r, r, r*.8, joya, gloss(), n=22) for x, y, r in ((-54, -26, 7), (0, -50, 9), (54, -26, 7))]; [E(x, 33, 25, 7, 5.6, 5, joya, gloss(), n=20) for x in (-28, 0, 28)]
def re_corona(): corona_('#ffc02a', '#ff3a4e')
def re_calavera():
    P([(-34, -14), (-26, -40), (0, -50), (26, -40), (34, -14), (30, 12), (18, 20), (18, 38), (-18, 38), (-18, 20), (-30, 12)], 0, 30, '#f2ecd8', gloss(), 11); [E(s*14, -6, 27, 9.6, 11, 6, '#14301e', gloss()) for s in (-1, 1)]; [E(s*14, -5, 32, 4.4, 5, 3, '#5aff8a', glow(3)) for s in (-1, 1)]; P([(0, 8), (5, 18), (-5, 18)], 27, 31, '#3a3428', gloss(), 1); [B(gloss()).add(tr(cbox(2, 14, 3, .6), x, 31, 27), '#6a6048') for x in (-8, 0, 8)]
    [T([(s*26, -36, 14), (s*48, -44, 16), (s*54, -60, 22)], 6.4, '#5a4a40', gloss(), 1.4, 12) for s in (-1, 1)]; P([(-30, -34), (-24, -56), (-10, -44), (0, -62), (10, -44), (24, -56), (30, -34)], 20, 33, '#b8963a', gold(), 3)
def re_tridente():
    a = -.62; q = lambda L: rota(L, a); T([(*p, 12) for p in q([(0, 62), (0, -16)])], 5.6, '#7a2a18', gloss(), 5.6, 14); bisel(Polygon(q([(-29, -52), (-35, -28), (-27, -8), (0, 2), (27, -8), (35, -28), (29, -52), (20, -34), (17, -20), (6, -15), (8, -46), (0, -64), (-8, -46), (-6, -15), (-17, -20), (-20, -34)])), 4, 24, 3, 5, '#ff8a2a', gloss()); [E(*q([(0, y)])[0], 16, 8, 8, 7, '#ffc42a', gloss()) for y in (4, 60)]
def re_ojo():
    P([(math.cos(t)*58, math.sin(t)*36*(1-.24*math.cos(t)**2)) for t in np.linspace(0, TAU, 41)[:-1]], 0, 18, '#f6eedc', gloss(), 9); E(0, 0, 14, 28, 28, 14, '#ffb21a', gloss(), n=40); [T([(math.cos(a)*11, math.sin(a)*11, 27), (math.cos(a)*24, math.sin(a)*24, 21)], 1.3, '#a85a08', gloss(), .7, 6) for a in np.linspace(0, TAU, 17)[:-1]]; E(0, 0, 25, 8, 22, 6, '#1a0a24', gloss(), n=30); E(-9, -12, 31, 5, 4, 2.4, '#ffffff', gloss()); T([(math.cos(t)*56, math.sin(t)*35*(1-.24*math.cos(t)**2), 9) for t in np.linspace(0, TAU, 60)], 4.6, '#7a4ad0', gloss(), n=12)
def re_medallon():
    T([(-34, -60, 6), (-16, -34, 10)], 6, '#2a6ab0', cloth(), 6, 12); T([(34, -60, 6), (16, -34, 10)], 6, '#2a6ab0', cloth(), 6, 12); B(gloss(), True).add(tr(cyl(46, 16, 60, 5), 0, 8, 2), '#ffbe2a'); B(gloss(), True).add(tr(cyl(36, 4, 60, 1.6), 0, 8, 17), '#1a4a78')
    for a in np.linspace(0, TAU, 7)[:-1]: T([(0, 8, 23), (math.cos(a)*28, 8+math.sin(a)*28, 23)], 3.4, '#e8fbff', gloss(), 2.4, 10); [T([(math.cos(a)*17, 8+math.sin(a)*17, 23), (math.cos(a+s*.5)*26, 8+math.sin(a+s*.5)*26, 23)], 2.2, '#9ae4ff', gloss(), 1.4, 8) for s in (-1, 1)]
def re_lupa(): bisel(shapely.affinity.translate(anillo_(27, 39), -14, -14), 4, 22, 4, 5, '#ffb81a', gloss()); B(gloss(), True).add(tr(cyl(28, 5, 50, 1), -14, -14, 6), '#8adcf6'); E(-24, -26, 11, 11, 5, 2, '#ffffff', gloss(), rot=-.7); T([(14, 14, 12), (24, 24, 12)], 8, '#ffcf5a', gloss(), 8, 16); T([(24, 24, 12), (50, 50, 12)], 11, '#8a4a22', wood(), 9, 18)
def re_pagina():
    P(rota([(-36, -50), (36, -50), (36, 50), (-36, 50)], .14), 0, 10, '#d8c090', cloth(), 2); P(rota([(-36, -50), (22, -50), (36, -36), (36, 50), (-36, 50)], -.05), 11, 20, '#fff6de', cloth(), 2); [P(rota([(-24, y), (u, y), (u, y+5), (-24, y+5)], -.05), 19, 22, '#8a7452', cloth(), .8) for y, u in ((-32, 14), (-18, 25), (-4, 20), (10, 25), (24, 4))]; E(17, 31, 22, 9, 9, 5, '#e0303c', gloss(), n=26)
def re_tulipan():
    T([(0, 6, 8), (3, 34, 8), (0, 60, 8)], 5, '#3f9a3a', gloss(), 4, 12); [P([(0, 54), (s*18, 36), (s*40, 12), (s*34, 38), (s*14, 56)][::s], 2, 13, '#58b848', gloss(), 3) for s in (-1, 1)]; [E(s*17, -20, 16, 17, 32, 14, '#f0508e', gloss(), rot=s*.22, n=30) for s in (-1, 1)]; E(0, -16, 22, 18, 34, 15, '#ff7ab0', gloss(), n=32); E(-6, -28, 36, 4, 11, 2, '#ffe0ee', gloss(), rot=.1)
def re_candado(): T([(-22, 0, 14), (-22, -26, 14), (-12, -44, 14), (12, -44, 14), (22, -26, 14), (22, 0, 14)], 7.4, '#b8c2d4', acero(), n=18); P([(-38, -6), (38, -6), (38, 50), (-38, 50)], 0, 30, '#ffb81a', gloss(), 8); E(0, 16, 29, 8, 8, 4, '#4a2a08', gloss()); P([(-4, 18), (4, 18), (6, 36), (-6, 36)], 27, 32, '#4a2a08', gloss(), 1)
def re_carrito():
    T([(-60, -40, 12), (-44, -40, 12), (-24, 24, 12), (42, 24, 12)], 5, '#c2cad8', acero(), n=14); P([(-38, -28), (56, -28), (44, 14), (-26, 14)], 4, 22, '#3aa0ff', gloss(), 5); [T([(-34+k*17.5, -26, 23), (-24+k*15, 12, 23)], 2.4, '#d8f0ff', gloss(), n=8) for k in range(1, 5)]; T([(-33, -8, 23), (49, -8, 23)], 2.4, '#d8f0ff', gloss(), n=8); [(B(soil(), True).add(tr(cyl(11, 14, 26, 3), x, 44, 4), '#2c323e'), E(x, 44, 19, 5, 5, 3, '#ffc42a', gloss())) for x in (-16, 34)]
def re_martillo(): P(rota([(-6, -20), (6, -20), (7, 62), (-7, 62)], .72), 6, 20, '#9a5a2a', wood(), 4); q = lambda L: rota(L, .72); P(q([(-40, -46), (30, -46), (44, -34), (44, -20), (30, -10), (-40, -10)]), 0, 34, '#8a96b0', acero(), 7); P(q([(-14, -49), (12, -49), (12, -7), (-14, -7)]), 2, 38, '#ffb81a', gloss(), 4); [P([(x+a, y+b) for a, b in estrella_(r, r*.36)[::-1]], 8, 16, '#c8f4ff', gloss(), 1.6) for x, y, r in ((-48, 30, 13), (-30, 50, 9))]
def re_destello(): P([(math.cos(a)*r, math.sin(a)*r) for k in range(16) for a, r in [(k*TAU/16-1.571, 60 if k % 4 == 0 else 34 if k % 2 == 0 else 15)]], 0, 20, '#ffd84a', gloss(), 5); E(0, 0, 18, 15, 15, 8, '#fffbe0', glow(2), n=28)
REINO = [ic_copo, re_caramelo, ic_llama, re_luna, re_cubo, re_corona, re_calavera, re_tridente, re_ojo, re_medallon, re_lupa, re_pagina, re_tulipan, re_candado, re_carrito, re_martillo, re_destello, ic_rayo, ic_recarga, lu_duelo]
def rejilla_(tapa):   # respiradero: 0 = marco atornillado con el conducto a oscuras; 1 = la tapa de lamas, con la bisagra a la izquierda
    M = acero()
    if not tapa:
        marco = rrect(-62, -44, 62, 44, 9).difference(rrect(-50, -32, 50, 32, 4))
        slab(marco, 0, 7, '#6d7788', M, 1.6); slab(rrect(-52, -34, 52, 34, 4), -1, .6, '#05070b', mat('hueco', .9), 0)
        for y in (-22, -8, 8, 22): caja(0, y, .7, 96, 2.4, 1.2, '#1b212c', M, .3)
        for x, y in ((-56, -38), (56, -38), (-56, 38), (56, 38), (0, -38), (0, 38)): cil(x, y, 7, 3.2, 1.6, '#aab4c4', M)
        for y in (-20, 20): cil(-55, y, 7, 4, 4, '#3b4454', M)
    else:
        slab(rrect(-50, -32, 50, 32, 5).difference(rrect(-42, -25, 42, 25, 3)), 2, 9, '#8b96a8', M, 1.6); slab(rrect(-43, -26, 43, 26, 3), 1, 1.6, '#0d1119', mat('hueco', .9), 0)
        for k in range(6):
            y = -20.5+k*8.2; P([(-42, y-3.4), (42, y-3.4), (42, y+.6), (-42, y+.6)], 4, 7.4, '#9aa5b7', M, .7); P([(-42, y+.8), (42, y+.8), (42, y+2.6), (-42, y+2.6)], 2.5, 4.5, '#4b5566', M, .4)
        P([(38, -9), (45, -9), (45, 9), (38, 9)], 8, 12, '#e23b46', gloss(), 1.4)


if __name__ == '__main__':
    esc = float(sys.argv[2]) if len(sys.argv) > 2 else 1; LUZ = dict(sun=3.5, elev=48, az=-128, warm=(1, .93, .82), sky=(.5, .62, .9), skyk=.55, soft=4); start(**LUZ); hoja = sys.argv[3] if len(sys.argv) > 3 else 'enseres'
    if hoja == 'enseres': [(seed(800+i), grupo(f, 65+(i % 8)*130, 65+(i//8)*130)) for i, f in enumerate(TODAS) if i >= int(os.environ.get('DESDE', 0)) and str(i) == os.environ.get('SOLO', str(i))]; shoot(sys.argv[1], 0, 0, 1040, 520, esc, 24, alpha=True, expo=-.1, look='High Contrast')
    elif hoja == 'altavoz': grupo(ampli, 65, 65); grupo(torre_, 195, 65); shoot(sys.argv[1], 0, 0, 260, 130, esc, 24, alpha=True, expo=-.1, look='High Contrast')
    elif hoja == 'meteoro': grupo(bolido, 128, 128); shoot(sys.argv[1], 0, 0, 256, 256, esc, 40, alpha=True, expo=.15, look='Medium High Contrast')   # fx-meteoro.webp
    elif hoja == 'anillo': grupo(anillo, 128, 128); shoot(sys.argv[1], 0, 0, 256, 256, esc, 40, alpha=True, expo=.05, look='Medium High Contrast')   # fx-anillo.webp
    elif hoja == 'cubo': [grupo(lambda i=i: cubo(i), 80+i*160, 80) for i in range(4)]; shoot(sys.argv[1], 0, 0, 640, 160, esc, 40, alpha=True, expo=-.1, look='Medium High Contrast'); cubo_alfa(sys.argv[1])   # fx-cubo.webp
    elif hoja == 'sierra': [grupo(lambda i=i: espadin(i/4), 14, 32+i*64) for i in range(4)]; grupo(eslabones, 0, 288); shoot(sys.argv[1], 0, 0, 320, 320, esc, 40, alpha=True, expo=-.15, look='Medium High Contrast')   # fx-sierra.webp
    elif hoja == 'yoyo': grupo(yoyo, 120, 120); shoot(sys.argv[1], 0, 0, 240, 240, esc, 40, alpha=True, expo=-.35, look='Medium High Contrast')   # fx-yoyo.webp
    elif hoja == 'natap': [grupo(lambda i=i: tarta_p(i), 40+i*80, 40) for i in range(6)]; shoot(sys.argv[1], 0, 0, 480, 80, esc, 48, alpha=True, expo=-.4, look='Medium High Contrast')   # fx-natap.webp
    elif hoja == 'corazon': grupo(corazon, 150, 150); shoot(sys.argv[1], 0, 0, 300, 300, esc, 40, alpha=True, expo=.05, look='Medium High Contrast')   # fx-corazon.webp
    elif hoja == 'hielo': [grupo(lambda i=i: drusa(i), 130+(i % 2)*260, 80+(i//2)*160) for i in range(4)]; shoot(sys.argv[1], 0, 0, 520, 320, esc, 40, alpha=True, expo=.0, look='Medium High Contrast')   # fx-hielo.webp
    elif hoja == 'fisura': [grupo(lambda n=n: fisura(n), 0, 64+n*128) for n in range(2)]; shoot(sys.argv[1], 0, 0, 1024, 256, esc, 36, alpha=True, expo=-.15, look='Medium High Contrast')   # fx-fisura.webp
    elif hoja == 'topo': [grupo(lambda f=f: monticulo(f), 64+i*128, 64) for i, f in enumerate((0, .33, .66, None))]; shoot(sys.argv[1], 0, 0, 512, 128, esc, 40, alpha=True, expo=.05, look='Medium High Contrast')   # fx-topo.webp
    elif hoja == 'buceo': [grupo(lambda f=f: buceo(f), 64+i*128, 64) for i, f in enumerate((0, .25, .5, .75))]; shoot(sys.argv[1], 0, 0, 512, 128, esc, 40, alpha=True, expo=-.5, look='High Contrast')   # fx-buceo.webp
    elif hoja == 'hornet': [grupo(f, 64+(i % 4)*128, 64+(i//4)*128) for i, f in enumerate(HORNET[:7]+[lambda: grupo(ho_rosario, 0, -11, 0, 0, .84)])]; shoot(sys.argv[1], 0, 0, 512, 256, esc, 48, alpha=True, expo=.1, look='Medium High Contrast')   # fx-hornet.webp: herramientas de la rueda
    elif hoja == 'nota': [grupo(lambda d=d: musica(d), 64+d*128, 64) for d in (0, 1)]; shoot(sys.argv[1], 0, 0, 256, 128, esc, 40, alpha=True, expo=-.1, look='Medium High Contrast')   # fx-nota.webp
    elif hoja == 'tinta': [grupo(lambda i=i: (espectro if i < 4 else gota_)((i % 4)/4), 64+(i % 4)*128+(8 if i < 4 else 0), 64+(i//4)*128) for i in range(8)]; shoot(sys.argv[1], 0, 0, 512, 256, esc, 40, alpha=True, expo=-.1, look='Medium High Contrast')   # fx-tinta.webp: arriba el fantasma, abajo el disparo
    elif hoja == 'cine': pelicula(); shoot(sys.argv[1], 0, 0, 512, 256, esc, 40, alpha=True, expo=.05, look='Medium High Contrast')   # fx-cine.webp
    elif hoja == 'billete': [grupo(lambda i=i: billete(i), 66+(i % 4)*132, 38+(i//4)*76) for i in range(8)]; shoot(sys.argv[1], 0, 0, 528, 152, esc, 40, alpha=True, expo=.1, look='Medium High Contrast')   # fx-billete.webp
    elif hoja == 'cheque': grupo(lambda: papel(dib_cheque(), 480, 211, lambda x, y: (x, y, 9+6*np.sin(x*.016+.6)+np.maximum(0, (x*.8+y)-190)**1.7*.05+np.maximum(0, (-x*.8-y)-200)**1.7*.05), 0, 960), 256, 124); shoot(sys.argv[1], 0, 0, 512, 248, esc, 48, alpha=True, expo=.05, look='Medium High Contrast')   # fx-cheque.webp
    elif hoja == 'naipes': [grupo(lambda r=r, i=i: naipe(r, i), 65+i*130, 90) for i, r in enumerate(['10', 'J', 'Q', 'K', 'A', 'dorso', ''])]; shoot(sys.argv[1], 0, 0, 910, 180, esc, 40, alpha=True, expo=.02, look='Medium High Contrast')   # fx-naipes.webp
    elif hoja == 'gemas': [grupo(lambda i=i: piedra_(i), 52+i*104, 52) for i in range(6)]; shoot(sys.argv[1], 0, 0, 624, 104, esc, 48, alpha=True, expo=.1, look='Medium High Contrast')   # fx-gemas.webp
    elif hoja == 'mina': [grupo(lambda i=i: bloque_alto(i), 60+i*120, 60) for i in range(5)]; shoot(sys.argv[1], 0, 0, 600, 120, esc, 48, alpha=True, expo=-.1, look='Medium High Contrast')   # fx-mina.webp
    elif hoja == 'xeno': grupo(xeno_v, 48, 40); grupo(xeno_a, 124, 40); shoot(sys.argv[1], 0, 0, 324, 80, esc, 48, alpha=True, expo=-.55, look='Medium High Contrast')   # fx-xeno.webp
    elif hoja in ('escenario', 'escenarioluz'): escenario(hoja != 'escenario'); shoot(sys.argv[1], -300, -300, 300, 300, esc, 40, alpha=True, expo=.05, look='Medium High Contrast')   # fx-escenario.webp
    elif hoja == 'espejo': [grupo(lambda f=f: espejo(f), 110+f*220, 130) for f in range(3)]; [grupo(lambda i=i: casco_espejo(i), 695, 34+i*64) for i in range(4)]; shoot(sys.argv[1], 0, 0, 730, 260, esc, 48, alpha=True, expo=.05, look='Medium High Contrast')   # fx-espejo.webp: de Badeline
    elif hoja == 'fauces': [grupo(lambda ab=ab: fauces(ab), 170+i*340, 170) for i, ab in enumerate((1, .5, 0))]; shoot(sys.argv[1], 0, 0, 1020, 340, esc, 40, alpha=True, expo=.02, look='Medium High Contrast')   # fx-fauces.webp
    elif hoja == 'panuelo': [grupo(lambda i=i: panuelo(i == 0), 130+i*260, 130) for i in range(2)]; shoot(sys.argv[1], 0, 0, 520, 260, esc, 48, alpha=True, expo=-.05, look='Medium High Contrast')   # fx-panuelo.webp: en el aire y posado
    elif hoja == 'taladro': [grupo(lambda i=i: taladro(i/6), 35+(i % 2)*450, 110+(i//2)*220) for i in range(6)]; shoot(sys.argv[1], 0, 0, 900, 660, esc, 32, alpha=True, expo=-.1, look='Medium High Contrast')   # fx-taladro.webp
    elif hoja == 'aguila': [grupo((lambda i=i: aguila(math.cos(i*TAU/7))) if i < 7 else (lambda: aguila(.3, 1)), 140+(i % 4)*260, 130+(i//4)*260, 0, 0, .92) for i in range(8)]; shoot(sys.argv[1], 0, 0, 1040, 520, esc, 32, alpha=True, expo=.1, look='Medium High Contrast')   # fx-aguila.webp
    elif hoja == 'bulbo': grupo(bulbo, 128, 128); grupo(helice, 384, 128); shoot(sys.argv[1], 0, 0, 512, 256, esc, 28, alpha=True, expo=-.1, look='Medium High Contrast')   # fx-bulbo.webp
    elif hoja == 'perro': grupo(perro_cohete, 72, 40); shoot(sys.argv[1], 0, 0, 144, 80, esc, 64, alpha=True, expo=.05, look='Medium High Contrast')   # fx-perro.webp: el perro cohete de Mega Man
    elif hoja == 'bomba': grupo(bombarda, 122, 70); shoot(sys.argv[1], 0, 0, 260, 140, esc, 40, alpha=True, expo=.05, look='Medium High Contrast')   # fx-bomba.webp
    elif hoja == 'tragaperras': grupo(tragaperras, 130, 80); [grupo(lambda k=k: simbolo(k), 40+k*80, 190) for k in range(6)]; grupo(lambda: E(0, 0, 12, 12, 12, 11, '#e2223c', gloss(), n=34), 300, 60); shoot(sys.argv[1], 0, 0, 480, 230, esc, 48, alpha=True, expo=.05, look='Medium High Contrast')   # fx-tragaperras.webp
    elif hoja == 'botin': [grupo(f, 64+i*128, 64) for i, f in enumerate((botiquin, iman, lambda: grupo(bomba, -3, 4, 0, 0, .98), estrellon, escudo_, cofre_, muslo, moneda_))]; shoot(sys.argv[1], 0, 0, 1024, 128, esc, 48, alpha=True, expo=.1, look='Medium High Contrast')   # fx-botin.webp: lo que se recoge del suelo
    elif hoja == 'merienda': [grupo(f, 64+i*128, 64) for i, f in enumerate((tortitas, pocion, manzana))]; shoot(sys.argv[1], 0, 0, 384, 128, esc, 64, alpha=True, expo=.1, look='Medium High Contrast')   # fx-merienda.webp: lo que lleva Finn en la mochila (lgMerienda)
    elif hoja == 'rejilla': grupo(lambda: rejilla_(0), 80, 64); grupo(lambda: rejilla_(1), 240, 64); shoot(sys.argv[1], 0, 0, 320, 128, esc, 64, alpha=True, expo=.1, look='Medium High Contrast')   # fx-rejilla.webp: respiradero del Impostor (hueco con marco y tapa de lamas)
    elif hoja == 'lugares': [grupo(f, 64+(i % 4)*128, 64+(i//4)*128) for i, f in enumerate(LUGARES)]; shoot(sys.argv[1], 0, 0, 512, 384, esc, 48, alpha=True, expo=.1, look='Medium High Contrast')   # fx-lugares.webp: símbolos de los carteles de la base (ST_ICON en js/05-base.js)
    elif hoja == 'reino': [grupo(f, 64+(i % 5)*128, 64+(i//5)*128) for i, f in enumerate(REINO)]; shoot(sys.argv[1], 0, 0, 640, 512, esc, 48, alpha=True, expo=.1, look='Medium High Contrast')   # fx-reino.webp
    elif hoja == 'iconos': d0 = int(os.environ.get('DESDE', 0)); [grupo(f, 64+(i % 8)*128, 64+(i//8)*128) for i, f in enumerate(ICONOS) if i >= d0]; shoot(sys.argv[1], 0, d0//8*128, 1024, 768, esc, 48, alpha=True, expo=.1, look='Medium High Contrast')   # fx-iconos.webp: símbolos de las mejoras (EF_ICONO en js/05-base.js)
    elif hoja == 'logo': grupo(logo, 450, 160); shoot(sys.argv[1], 0, 0, 900, 320, esc, 48, alpha=True, expo=.1, look='Medium High Contrast')   # logo.webp: rótulo de la portada
    elif hoja == 'sala': gacha_sala(); shoot(sys.argv[1], 0, 0, 760, 380, esc, 48, expo=-.35, look='Medium High Contrast')   # gacha-sala.webp
    elif hoja == 'maquina': grupo(gacha_maq, 110, 190); grupo(gacha_manivela, 270, 70); [grupo(lambda m=m: capsula(m), 290, 200+k*110) for k, m in enumerate((-1, 1))]; shoot(sys.argv[1], 0, 0, 360, 380, esc, 48, alpha=True, expo=.05, look='Medium High Contrast')   # gacha-maquina.webp
    elif hoja == 'palma': grupo(palma, 104, 104); shoot(sys.argv[1], 0, 0, 208, 208, esc, 40, alpha=True, expo=-.35)   # fx-palma.webp
    elif hoja == 'brazo': brazo(); shoot(sys.argv[1], 0, 0, 256, 128, esc, 40, alpha=True, expo=-.35)   # fx-brazo.webp
    elif hoja == 'mazos': mazos(); shoot(sys.argv[1], 0, 0, 512, 128, esc, 40, alpha=True, expo=-.2)   # fx-mazos.webp
    elif hoja == 'puno': grupo(puno, 104, 104); shoot(sys.argv[1], 0, 0, 208, 208, esc, 32, alpha=True, expo=-.35)   # fx-puno.webp
    else: grupo({'mantel': mantel, 'placa': placa, 'seda': seda, 'grieta': grieta, 'zapato': zapato}[hoja], 256, 256); shoot(sys.argv[1], 0, 0, 512, 512, esc, 28, alpha=True, expo=-.15, look='Medium High Contrast')   # fx-mantel.webp y fx-placa.webp
