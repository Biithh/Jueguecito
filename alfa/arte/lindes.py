"""Lindes: la franja que cierra por fuera los mapas abiertos, para que se vea dónde acaban. python lindes.py salida.png selva|pinar|arrecife|cubos|bosque|nieve|desierto|halloween|pantano → img/arte/linde-<nombre>.webp
Baldosa de 800 × 150 que se repite a lo largo de cada borde del mundo: y = 0 es el borde; de -90 a 0 queda fuera del mapa y de 0 a 60 asoma por dentro. La luz cae casi a plomo porque el juego la gira para los cuatro lados."""
import sys; ARG = sys.argv[:]; sys.argv = sys.argv[:1]
from kit import *
W, MG = 800, 130
def rep(n, i, fn, x):   # el mismo objeto (mismo azar) a los dos lados de la costura
    for d in (-W, 0, W):
        if -MG < x+d < W+MG: seed(n*1000+i); fn(x+d)
def fila(n, cuantos, fn, sep=.25):
    seed(n); P = [(i+.5+RNG.uniform(-sep, sep))*W/cuantos for i in range(cuantos)]
    for i, x in enumerate(P): rep(n, i, fn, x)
def suelo(y1, col, m=None, amp=9):   # fondo macizo con el canto ondulado, que casa en la costura
    xs = np.arange(-MG, W+MG+1, 8.); ys = y1+amp*np.sin(xs*TAU/W*5)+amp*.6*np.sin(xs*TAU/W*11+1)+amp*.4*np.sin(xs*TAU/W*23+2); slab(Polygon([(-MG, -140), *zip(xs, ys), (W+MG, -140)]), -12, 2, col, m or soil(), b=2)
def selva():
    import jurasico as J; matas = J.matas; J.gz = lambda x, y: 0.; suelo(40, '#1f4426', leaf(), 5)
    fila(1, 9, lambda x: J.fronda(x, RNG.uniform(-74, -50), 46, RNG.uniform(62, 78), [(10, 1, .22), (7, .66, .42)], '#1d5230', '#58a046', .2, 40, 13, 5))
    fila(2, 11, lambda x: bush(x, RNG.uniform(-34, -16), RNG.uniform(30, 40), 0, leafs=7, dens=.06, flowers=(['#ff7a4a', '#ffb03c'], .05) if RNG.random() < .4 else None))
    fila(3, 13, lambda x: J.fronda(x, RNG.uniform(4, 20), 8, RNG.uniform(30, 40), [(9, 1, .22), (6, .62, .4)], pick(['#1f5a30', '#2a6a34']), pick(['#5fae4a', '#7cc452']), .2, 40, 11, 5))
    fila(5, 26, lambda x: matas(x+NR.normal(0, 9, 5), 34+NR.normal(0, 6, 5), 17, ['#24603a', '#3f8f42', '#6fb84e'], k=10, alto=1.1))
    fila(4, 7, lambda x: J.hojota(x, RNG.uniform(16, 32), RNG.uniform(22, 30)))
def pinar():
    import camping as Cp; matas = Cp.matas; H = [('#143d26', '#1a4a2c', '#103322', '#5f9a48'), ('#174333', '#1d523c', '#123629', '#62a077'), ('#26501f', '#305f28', '#1e431c', '#93b84e')]; suelo(40, '#1c3d22', leaf(), 5)
    def p(x, y0, y1, r0, r1): s = RNG.randint(1, 9999); y = RNG.uniform(y0, y1); r = RNG.uniform(r0, r1); h = H[RNG.choice((0, 0, 1, 1, 2))]; grupo(lambda: Cp.pino(0, 0, r, s, h), x, y)
    fila(1, 8, lambda x: p(x, -70, -52, 58, 70)); fila(2, 9, lambda x: p(x, -24, -6, 44, 54)); fila(3, 12, lambda x: bush(x, RNG.uniform(12, 26), RNG.uniform(15, 23), 0, leafs=5.5, dens=.08, flowers=(RNG.choice([['#d8433f', '#ff8a7a'], ['#fff', '#ffe08a']]), .08) if RNG.random() < .5 else None))
    fila(5, 30, lambda x: matas(x+NR.normal(0, 9, 6), 34+NR.normal(0, 6, 6), 13, ['#2f6a34', '#4f8f42', '#6aa54c'], k=10, alto=1.1))
    fila(4, 7, lambda x: B(stone()).add(tr(rock(RNG.uniform(12, 20), .75), x, RNG.uniform(22, 34), 3), pick(['#7f8a92', '#6a757c', '#96a1a8'])))
def arrecife():
    suelo(40, '#2f6c78', stone(), 5); P = ['#6f8388', '#81969a', '#5f7378', '#93a5a6']
    def roca(x, y0, y1, r0, r1): r = RNG.uniform(r0, r1); y = RNG.uniform(y0, y1); B(stone()).add(tr(rock(r, .8, .3), x, y, r*.15, rot=RNG.uniform(0, 6)), pick(P)); [B(stone()).add(tr(rock(r*RNG.uniform(.3, .5), .8, .3), x+math.cos(a)*r*.8, y+math.sin(a)*r*.8, r*.1, rot=a), pick(P)) for a in (RNG.uniform(0, 6), RNG.uniform(0, 6))]
    fila(1, 13, lambda x: roca(x, -82, -62, 32, 44)); fila(2, 15, lambda x: roca(x, -42, -22, 25, 36)); fila(3, 17, lambda x: roca(x, 2, 24, 13, 24)); fila(5, 30, lambda x: roca(x, 32, 40, 5, 11))
    def ramas(x):   # coral en abanico
        y = RNG.uniform(-46, 20); c = pick(['#e8748c', '#e8965c', '#b07fe0', '#e0bc62']); g = RNG.randint(1, 3)
        for q in range(g):
            u, v = x+q*17+RNG.uniform(-4, 4), y+RNG.uniform(-8, 8)
            for i in range(9): a = i*TAU/9+RNG.uniform(-.2, .2); L = RNG.uniform(9, 15); B(gloss(), True).add(tube(cur([(u, v, 26), (u+math.cos(a)*L*.6, v+math.sin(a)*L*.6, 40), (u+math.cos(a+.3)*L, v+math.sin(a+.3)*L, 43)]), 2.7, 8, 1.4), c)
    fila(4, 8, ramas)
def cubos():   # farallón de bloques de 40, más alto hacia fuera, con hierba asomando por los cantos
    import cubos as Q; n = 20; seed(5); A = [[b+20*RNG.randint(0, 2) for _ in range(n)] for b in (170, 110, 40)]; hay = [True]*n
    for f in range(3):
        for i in range(-3, n+3):
            j = i % n
            if f == 2 and not hay[j]: continue
            seed(6000+f*100+j); p = RNG.choice(('roca', 'roca', 'roca2', 'roca')) if RNG.random() < .86 else 'tierra'; Q.bloque(i*40+20, -80+f*40+20, 0, 40, 40, A[f][j], p, 'hierba' if p == 'tierra' else p, t=5, franja='hierba' if p == 'tierra' else None)
def frondas(cols, semillas, r, y0, y1, n, hojas=7, flores=None):   # fila de copas redondas hechas de bolas de hojas
    def una(x): q = RNG.uniform(*r); s = RNG.randint(1, 99); c = RNG.choice(cols); y = RNG.uniform(y0, y1); bush(x, y, q, 0, cols=c, blobs=crown(q, s), leafs=hojas, dens=.075, flowers=flores)
    fila(semillas, n, una)
def bosque():
    import bosque as Bq; matas = Bq.matas; suelo(40, '#24481f', leaf(), 5)
    V = [('#1f4a24', '#2f6b2f', '#4f9a3c', '#8cc85a'), ('#26501f', '#3a7429', '#66a83a', '#a8d45c'), ('#7a3f14', '#a85a1c', '#d8832c', '#f0b050')]
    frondas([V[0], V[1], V[0], V[1], V[2]], 1, (50, 62), -74, -56, 8); frondas([V[0], V[1], V[1]], 2, (36, 46), -30, -14, 10)
    fila(3, 14, lambda x: bush(x, RNG.uniform(10, 24), RNG.uniform(15, 24), 0, leafs=6, dens=.08, flowers=(RNG.choice([['#a56ad8', '#d5b0ff'], ['#fff', '#ffe08a']]), .08) if RNG.random() < .5 else None))
    fila(4, 28, lambda x: matas(x+NR.normal(0, 9, 6), 34+NR.normal(0, 6, 6), 13, ['#356b2c', '#55903a', '#7cb350'], k=10, alto=1.1))
    fila(5, 5, lambda x: B(stone()).add(tr(rock(RNG.uniform(11, 18), .75), x, RNG.uniform(24, 34), 3), pick(['#9a9c8c', '#868878', '#aeb09e'])))
def nieve():
    import nieve as Nv; Nv.gz = lambda x, y: 0.; suelo(38, '#dce8f8', Nv.NV(), 6)
    def p(x, y0, y1, r0, r1): s = RNG.randint(1, 9999); y = RNG.uniform(y0, y1); r = RNG.uniform(r0, r1); grupo(lambda: Nv.pino(0, 0, r, s), x, y)
    fila(1, 8, lambda x: p(x, -72, -54, 58, 70)); fila(2, 9, lambda x: p(x, -26, -8, 42, 52))
    fila(3, 12, lambda x: B(stone()).add(tr(rock(RNG.uniform(11, 20), .75), x, RNG.uniform(12, 28), 2), pick(['#7f8a9c', '#6d7788', '#97a1b2'])))
    fila(4, 17, lambda x: Nv.monton(x, RNG.uniform(16, 36), RNG.uniform(13, 24), 0))
def desierto():   # farallón de roca roja por estratos, con derrubios al pie
    st = mat('mesa', .92, noise=.24, nscale=1.6, bump=.7, bscale=10, ao=.8); xs = np.arange(-MG, W+MG+1, 5.); C = ['#d08a4e', '#a9572f', '#c4733f', '#93472a', '#b9653a', '#cf8650']
    for i, c in enumerate(C):
        ys = 30-i*19+8*np.sin(xs*TAU/W*4+i)+5*np.sin(xs*TAU/W*9+i*2.1)+3.4*np.sin(xs*TAU/W*17+i*1.3)+2.4*np.sin(xs*TAU/W*31+i*4)+1.6*np.sin(xs*TAU/W*53+i*2); slab(Polygon([(-MG, -140-i), *zip(xs, ys), (W+MG, -140-i)]), -6+i*17, 14+i*17, c, st, b=3)
    fila(1, 24, lambda x: B(st).add(tr(rock(RNG.uniform(5, 16), .7, .3), x, RNG.uniform(26, 40), 4, rot=RNG.uniform(0, 6)), pick(C)))
    fila(2, 12, lambda x: B(st).add(tr(rock(RNG.uniform(9, 19), .7, .3), x, RNG.uniform(-80, 10), 70, rot=RNG.uniform(0, 6)), pick(C)))
    import desierto as De; fila(3, 9, lambda x: De.matas(x+NR.normal(0, 5, 5), RNG.uniform(28, 38)+NR.normal(0, 4, 5), 13, ['#7a8a4a', '#9aa85c', '#b8b46a'], k=9, alto=1.2))
def halloween():   # tapia con verja de lanzas y, detrás, la arboleda de otoño
    import cementerio as Ce; Ce.gz = lambda x, y: 0.; NA = ('#5a2410', '#8a3a14', '#c8601c', '#f09a3c'); MO = ('#2f1f4a', '#4a2f74', '#7048a8', '#a882dc'); suelo(-2, '#241f33', soil(), 3)
    frondas([NA, NA, NA, MO], 1, (46, 58), -74, -54, 9, 7.5); I = Ce.PI
    for i in range(-2, 22): seed(300+i % 20); x = i*40+20; B(stone()).add(tr(cbox(39.4, 15, 13+.3*(i % 2), 2), x, 12, 0), pick(I))
    for i in range(-3, 24):
        j = i % 20; x = i*40; seed(400+j)
        if j % 4 == 0: B(stone()).add(tr(cbox(25, 25, 48, 3), x, 12, 0), pick(I)); B(stone()).add(tr(cbox(31, 31, 7, 2), x, 12, 48), pick(I)); B(stone(), True).add(tr(ball(8, 14), x, 12, 60), pick(I))
        for q in (range(1, 4) if j % 4 else range(2, 4)) if False else range(4):
            u = x+q*10
            if not (j % 4 == 0 and q < 2) and not (j % 4 == 3 and q == 3): B(gloss(), True).add(tube([(u, 12, 8), (u, 12, 42)], 2.1, 6), '#8d93bd'); B(gold()).add(tr(lathe([(3.8, 0), (.3, 12)], 6), u, 12, 42), '#e0b85a')
    [B(gloss(), True).add(tube([(-MG, 12, h), (W+MG, 12, h)], 2.1, 6), '#a3a9d2') for h in (20, 35)]
    fila(5, 6, lambda x: Ce.calabaza(x, 33, RNG.uniform(8, 12), z=0)); fila(6, 26, lambda x: Ce.matas(x+NR.normal(0, 8, 4), 28+NR.normal(0, 4, 4), 9, ['#3c4a3a', '#53633f', '#6a5a7a'], k=8, alto=1.1))
def pantano():   # manglar: copas colgantes, raíces en arco, juncos y agua verde
    import pantano as Pt; matas = Pt.matas; suelo(36, '#2c4a34', soil(), 6); V = [('#26401f', '#3c5a28', '#5f7f36', '#93a852'), ('#1f3f2c', '#2f5c3c', '#4f8450', '#86b070')]
    frondas(V, 1, (48, 60), -74, -56, 8, 8)
    fila(2, 13, lambda x: [Pt.raiz(x, RNG.uniform(-44, -30), math.pi/2+q, RNG.uniform(50, 74), 5.4, 34) for q in (-.8, -.2, .4, .9)]); frondas(V, 3, (30, 40), -34, -20, 11, 7)
    fila(4, 34, lambda x: matas(x+NR.normal(0, 8, 7), RNG.uniform(16, 38)+NR.normal(0, 5, 7), 17, ['#4a6a34', '#6f8a42', '#94a656'], k=9, alto=1.6))
    fila(5, 9, lambda x: B(stone()).add(tr(rock(RNG.uniform(9, 16), .75), x, RNG.uniform(24, 36), 2), pick(['#6c7a68', '#7a856f', '#5f6c5e'])))
def lunar():   # arboleda del valle: copas doradas, violetas y rosas sobre hierba azulada
    import sanctum as Sa; matas = Sa.matas; suelo(38, '#28483c', leaf(), 5); V = [('#4a2f8a', '#7d58c4', '#b08cec', '#eadcff'), ('#7a2456', '#b34682', '#e27cae', '#ffb9d6'), ('#a8641c', '#e09a2c', '#fbcd52', '#fff3b4')]
    frondas(V, 1, (48, 60), -74, -56, 8, 6.6); frondas([('#17483c', '#256a56', '#3f9a78', '#86d4ac'), ('#1c4a48', '#2f7270', '#4fa39c', '#9adcd0')], 2, (32, 44), -28, -12, 11, 7)
    fila(3, 28, lambda x: matas(x+NR.normal(0, 9, 6), 32+NR.normal(0, 6, 6), 13, ['#2f6a55', '#478a6c', '#6bb08c'], k=10, alto=1.1)); fila(4, 7, lambda x: bush(x, RNG.uniform(16, 28), RNG.uniform(11, 16), 0, leafs=5, dens=.1, cols=('#1f5a4a', '#2f7a62', '#54a884', '#9ae0bc'), flowers=(pick([['#ff9ac8', '#ffd0e6'], ['#9adfff', '#e0f6ff']]) if False else RNG.choice([['#ff9ac8', '#ffd0e6'], ['#9adfff', '#e0f6ff']]), .12)))
def cristales(x, y, n, c, r=(20, 34)):   # racimo de prismas que brotan de la roca
    for i in range(n):
        a = i*TAU/n+RNG.uniform(-.3, .3); L = RNG.uniform(*r); q = lathe([(5.4, 0), (6.4, L*.7), (.3, L)], 6); B(mat('cristal_'+c, .12, emit=None, coat=.6), False).add(tr(tr(q, tilt=('Y', .95)), x, y, 30, rot=a), c)
def gruta():   # pared de la cueva con vetas de cristal
    suelo(50, '#4a4260', stone(), 8); P = ['#5b5270', '#6a607f', '#4d455f', '#756a8b']
    def roca(x, y0, y1, r0, r1, z=0): r = RNG.uniform(r0, r1); B(stone()).add(tr(rock(r, .85, .3), x, RNG.uniform(y0, y1), z+r*.15, rot=RNG.uniform(0, 6)), pick(P))
    fila(1, 13, lambda x: roca(x, -82, -62, 34, 46, 20)); fila(2, 15, lambda x: roca(x, -42, -22, 26, 38, 10)); fila(3, 17, lambda x: roca(x, -2, 18, 14, 25)); fila(5, 26, lambda x: roca(x, 26, 36, 5, 11))
    fila(4, 5, lambda x: cristales(x, RNG.uniform(-40, 10), RNG.randint(4, 6), RNG.choice(['#58d6ff', '#c07cff', '#ff86c8', '#ffc04a'])))
def dulce():   # algodón de azúcar, piruletas y gominolas sobre glaseado
    suelo(50, '#f294bd', gloss(), 9); m = mat('algodon', .95, noise=.12, nscale=8, bump=.8, bscale=26, ao=.6)
    def nube(x, y0, y1, r0, r1):
        y = RNG.uniform(y0, y1); r = RNG.uniform(r0, r1); c = pick(['#ffb3d6', '#ffc9e2', '#c9d8ff', '#ff9cc8', '#e2c4ff'], .02)
        for a, b, h, q in crown(r, RNG.randint(1, 99), 8): B(m, True).add(tr(ball(q, 18), x+a, y+b, h), c)
    fila(1, 9, lambda x: nube(x, -76, -56, 48, 58)); fila(2, 12, lambda x: nube(x, -32, -14, 28, 38))
    def piruleta(x): y = RNG.uniform(-14, 14); r = RNG.uniform(13, 17); c = RNG.choice(['#ff4f7f', '#58b8ff', '#8a5ce0', '#5fcf6a']); B(gloss()).add(tr(cyl(r, 5, 30, 2), x, y, 60), '#fff7fb'); B(gloss(), True).add(tube([(x+math.cos(t)*r*t/11, y+math.sin(t)*r*t/11, 65.5) for t in np.linspace(.4, 10.4, 60)], 1.9, 6), c)
    fila(3, 7, piruleta); fila(4, 30, lambda x: B(gloss(), True).add(tr(ball(RNG.uniform(4, 8), 12, True), x, RNG.uniform(18, 38), 1), pick(['#ff6f91', '#ffd35c', '#7fe0c0', '#8fb8ff', '#ff9c5c', '#fff'])))
def basalto():   # columnas de basalto con brasa entre ellas
    suelo(50, '#4a2419', soil(), 8); B(glow(1.6)).add(tr(cbox(W+2*MG, 90, 2, .4), W/2, -60, 3), '#ff6a1c'); n = 25; w = W/n; R = w*.5
    for f in range(6):
        for i in range(-3, n+4):
            j = i % n; seed(9000+f*100+j); y = -96+f*w*.87; h = [120, 100, 82, 56, 34, 14][f]+RNG.uniform(-14, 14)
            if f == 5 and RNG.random() < .4: continue
            B(stone()).add(tr(cyl(R*1.1, h, 6, 2), i*w+(f % 2)*w/2, y, 0, rot=math.pi/6), pick(['#4a332c', '#573c33', '#3e2a25', '#64473c']))
    fila(3, 22, lambda x: B(stone()).add(tr(rock(RNG.uniform(5, 12), .7, .3), x, RNG.uniform(16, 36), 2, rot=RNG.uniform(0, 6)), pick(['#5a3a2e', '#6b4636', '#4a3028'])))
def seto():   # seto redondeado con flores y setas de lunares
    suelo(36, '#2f6b26', leaf(), 5); V = [('#1f5a24', '#37862f', '#5fb53c', '#a9e05c'), ('#1c5a30', '#2f8440', '#54b458', '#9ce07c')]; F = [(['#ffffff', '#ffe27a'], .05), (['#ff8fc0', '#ffd6e8'], .05), None]
    for q, n, y0, y1, r in ((1, 9, -74, -56, (46, 56)), (2, 12, -32, -16, (30, 40))): frondas(V, q, r, y0, y1, n, 6.6, F[q % 2])
    import reino as Re; fila(3, 28, lambda x: Re.matas(x+NR.normal(0, 9, 6), 30+NR.normal(0, 6, 6), 13, ['#3f8a2f', '#62ad3f', '#8fce58'], k=10, alto=1.1))
    def seta(x): r = RNG.uniform(11, 16); y = RNG.uniform(10, 26); c = RNG.choice(['#e8433a', '#3f7fe0', '#3fae4a', '#f0a02c', '#8f54d0']); B(gloss(), True).add(tr(lathe(cur([(r, 0), (r*.96, r*.35), (r*.6, r*.75), (.4, r*.9)], 4), 26), x, y, 30), c); [B(gloss(), True).add(tr((ball(1, 10)[0]*np.array([r*.24, r*.24, 1.4]), ball(1, 10)[1]), x+math.cos(a)*r*.58, y+math.sin(a)*r*.58, 30+r*.7), '#fffaf0') for a in np.arange(5)*TAU/5]; B(gloss(), True).add(tr((ball(1, 10)[0]*np.array([r*.26, r*.26, 1.4]), ball(1, 10)[1]), x, y, 30+r*.9), '#fffaf0')
    fila(4, 6, seta)
def obras():   # la calle cortada: barreras de hormigón, vallas a rayas, conos y balizas ámbar
    m = mat('asfalto', .9, noise=.2, nscale=10, bump=.4, bscale=80); slab(sbox(-MG, -140, W+MG, 40), -6, .5, '#2f3446', m); n = 10
    for i in range(-2, n+2):
        j = i % n; seed(700+j); x = i*80+40; B(stone()).add(tr(cbox(77, 22, 16, 3), x, -6, 0), pick(['#8b8f9c', '#7d818f'])); B(stone()).add(tr(cbox(77, 9, 34, 2), x, -6, 0), pick(['#a3a7b3', '#959aa8']))
        for q in range(4): B(gloss()).add(tr(cbox(17, 9.6, 3, .8), x-29+q*19.4, -6, 34), '#f08a24' if q % 2 else '#f4f4f0')
        if j % 2 == 0: B(metal(), True).add(tr(cyl(5, 4, 14, 1), x+40, -6, 32), '#30343f'); B(glow(5), True).add(tr(ball(4.4, 12), x+40, -6, 40), '#ffb040')
    def cono(x): y = RNG.uniform(15, 28); B(gloss()).add(tr(cbox(17, 17, 2.4, 1), x, y, .5, rot=RNG.uniform(0, 1.5)), '#2b2d38'); B(gloss(), True).add(tr(lathe([(6.6, 0), (2, 22), (.3, 22.4)], 18), x, y, 2), '#f0702a'); B(gloss(), True).add(tr(lathe([(5.2, 6.6), (3.6, 13)], 18), x, y, 2.6), '#fff')
    fila(2, 5, cono)
    def trasto(x): grupo(lambda: ([B(wood()).add(tr(cbox(52, 40, 6, 1), 0, 0, q*8), pick(['#8a6844', '#7a5a3a'])) for q in range(3)], [B(stone()).add(tr(cbox(12, 7, 6, .8), -18+a*12.6+(b % 2)*3-1.5, -14+b*7.6, 22+c*6.2), pick(['#9a5a44', '#7f4836', '#a86a50', '#8a4e3a'])) for a in range(4) for b in range(5) for c in range(2) if c == 0 or RNG.random() < .7]) if RNG.random() < .5 else [B(metal(), True).add(tr(tr(cyl(9, 84, 18, 1), tilt=('Y', math.pi/2)), -42, b, z), pick(['#5a6274', '#6b7386'])) for b, z in ((-10, 9), (10, 9), (0, 25))], x, RNG.uniform(-64, -46), 0, RNG.uniform(-.3, .3))
    fila(3, 5, trasto)
if __name__ == '__main__':
    out, k = ARG[1:3]; start(sun=2.6, elev=80, az=-90, warm=(1, .94, .84), sky=(.6, .74, .95), skyk=.95, soft=14); globals()[k](); shoot(out, 0, -90, W, 60, 1.5, int(ARG[3]) if len(ARG) > 3 else 32, alpha=True)
