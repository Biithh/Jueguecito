"""Lindes de la beta: lo que cierra por fuera cada mapa abierto, distinto en cada uno, para que se vea dónde acaba.
python lindes.py salida.png <cual> [escala] [muestras] → python lindes.py junta <cual> salida.png → ../img/arte/linde-<cual>.webp
Tira de 800 × 170 que se repite por los cuatro bordes: y = 0 es el borde del mundo, arriba (-110) queda fuera y abajo (60) asoma por dentro, siempre bajo.
El juego la gira para cada lado, así que la luz cae casi a plomo y la sombra la pone él. Usa el taller 3D de la alfa sin tocarlo."""
import sys; ARG = sys.argv[:]; sys.argv = sys.argv[:1]
from mundos import *
from shapely import affinity as aff
W, MG = 800, 120; mundo(W, lambda X, Y: X*0.)
def rep(n, i, fn, x):   # lo mismo, con el mismo azar, a los dos lados de la costura
    for d in (-W, 0, W):
        if -MG < x+d < W+MG: seed(n*1000+i); fn(x+d)
def fila(n, k, fn, sep=.24):
    seed(n); L = [(i+.5+RNG.uniform(-sep, sep))*W/k for i in range(k)]
    for i, x in enumerate(L): rep(n, i, fn, x)
U = lambda a, b: RNG.uniform(a, b)
def suelo_(y1, col, m=None, amp=7, z=0):   # talud macizo con el canto ondulado; casa en la costura
    xs = np.arange(-MG, W+MG+1, 8.); ys = y1+amp*np.sin(xs*TAU/W*4)+amp*.6*np.sin(xs*TAU/W*9+1)+amp*.4*np.sin(xs*TAU/W*21+2); slab(Polygon([(-MG, -150), *zip(xs, ys), (W+MG, -150)]), -14, z, col, m or soil(), b=2)
def poste_(x, y, r, h, c): B(wood(), True).add(tr(lathe([(r, 0), (r*.94, h-3), (r*.6, h)], 12), x, y, 0), c); B(wood(), True).add(tr(lathe([(r*.62, 0), (.1, .6)], 12), x, y, h), '#d9b27a')
def hierbajos(n, k, y, s, cols, alto=1.): fila(n, k, lambda x: matas(x+NR.normal(0, 11, 7), y+NR.normal(0, 6, 7), s, cols, k=10, alto=alto))
PIN = [('#143d26', '#1a4a2c', '#103322', '#5f9a48'), ('#174333', '#1d523c', '#123629', '#62a077'), ('#26501f', '#305f28', '#1e431c', '#93b84e')]
def pino_(x, y, r, h): import camping as Cp; s = RNG.randint(1, 9999); grupo(lambda: Cp.pino(0, 0, r, s, h), x, y)
def tronco(x, y, L, r, a, c='#6a4a30'):   # tronco caído con los anillos a la vista y musgo
    P_ = [(-L/2, 0, r), (-L*.1, U(-4, 4), r+1), (L/2, 0, r)]
    def en(): B(wood(), True).add(tubo(P_, r, 14, r*.86), c); [B(leaf(), True).add(tr(ball(U(5, 9), 9), U(-L*.4, L*.4), U(-3, 3), r*1.7, s=1), pick(['#4f8a3c', '#6ea648'])) for _ in range(6)]
    grupo(en, x, y, 0, a)
def bosque():   # muro de zarzas con troncos caídos y copas redondas detrás
    suelo_(34, '#22391f'); fila(6, 6, lambda x: pino_(x, U(-96, -84), U(52, 62), RNG.choice(PIN))); fila(7, 7, lambda x: pino_(x, U(-52, -44), U(24, 32), RNG.choice(PIN))); fila(1, 6, lambda x: bush(x, U(-80, -64), U(40, 54), 26, squash=.7, cols=RNG.choice([('#1f4d2b', '#2f7a3a', '#58a845', '#9fd564'), ('#28502a', '#3f7d33', '#6ea63e', '#b4d560'), ('#6a3417', '#a4541c', '#cf7a28', '#f0ac48')]), leafs=6, dens=.06))
    fila(2, 5, lambda x: tronco(x, U(-20, -12), U(90, 130), U(13, 16), U(-.16, .16)), .12)
    fila(3, 13, lambda x: bush(x, U(-34, 0), U(18, 26), 0, leafs=5, dens=.07, flowers=(['#c9476a', '#8a2a4a', '#f0d0dc'], .05) if RNG.random() < .5 else None))
    fila(4, 9, lambda x: B(stone()).add(tr(rock(U(9, 16), .7), x, U(8, 24), 2), pick(['#7f8a80', '#6a756a', '#95a08f']))); hierbajos(5, 26, 26, 13, ['#2f6a34', '#4f8f42', '#7ab04e'])
def camping():   # cerca de troncos cruzados del campamento, con farolillos, y el pinar detrás
    suelo_(30, '#1e3d22'); fila(1, 9, lambda x: pino_(x, U(-92, -74), U(50, 60), RNG.choice(PIN))); fila(2, 10, lambda x: pino_(x, U(-50, -40), U(30, 38), RNG.choice(PIN)))
    for i in range(8):
        def tramo(x):
            c = pick(['#9a6b40', '#86592f', '#a9774a']); poste_(x, -6, 8, 52, c); [B(wood(), True).add(tubo([(x-3, y0, z0), (x+50, (y0+y1)/2+U(-1, 1), (z0+z1)/2), (x+103, y1, z1)], 5.6, 10, 4.8), pick(['#b07f4e', '#9c6c3f', '#c09058'])) for y0, y1, z0, z1 in ((-10, -2, 20, 40), (-2, -10, 40, 20))]
            if i % 2 == 0: B(wood()).add(tr(cbox(3, 16, 3, .5), x, 2, 52), '#4a3524'); B(metal(), True).add(tr(lathe([(7, 0), (7.6, 2), (5, 12), (1, 15)], 12), x, 10, 34), '#3a3f38'); B(glow(5), True).add(tr(ball(5.4, 12), x, 10, 42), '#ffc266')
        rep(20, i, tramo, i*100+50)
    fila(4, 9, lambda x: bush(x, U(6, 16), U(11, 17), 0, leafs=4.6, dens=.09, flowers=(RNG.choice([['#d8433f', '#ff8a7a'], ['#fff', '#ffe08a'], ['#8a6ad8', '#c4aef4']]), .1))); hierbajos(5, 28, 24, 12, ['#2f6a34', '#4f8f42', '#6aa54c'])
def jurasico():   # valla electrificada de los recintos: postes de hormigón, cables tensos, aisladores y pilotos rojos; la selva empuja por detrás
    import jurasico as J; J.gz = lambda x, y: 0.; suelo_(26, '#214526')
    fila(1, 9, lambda x: J.fronda(x, U(-88, -70), 30, U(56, 68), [(10, 1, .22), (7, .66, .42)], '#1d5230', '#58a046', .2, 40, 12, 5)); fila(2, 10, lambda x: J.fronda(x, U(-48, -36), 0, U(28, 38), [(9, 1, .22), (6, .62, .4)], pick(['#1f5a30', '#2a6a34']), pick(['#5fae4a', '#7cc452']), .2, 40, 10, 5))
    slab(sbox(-MG, -15, W+MG, 5), -4, 7, '#8d918c', stone(), 2)
    for q, y in enumerate((-13, -8, -2.5)): B(metal(), True).add(tube([(x, y, 22+q*15) for x in range(-MG, W+MG+1, 20)], 1.5, 8), '#c9d2d6')
    for i in range(5):
        def p(x):
            B(stone(), True).add(tr(cbox(26, 30, 74, 4), x, -7, 0), '#9a9d97'); B(gloss()).add(tr(cbox(27, 7, 60, .6), x, 5, 4), '#e8b820'); [B(gloss()).add(tr(cbox(27.6, 2.2, 7, .3), x, 7.4, 8+j*13), '#23262a') for j in range(4)]
            [B(gloss(), True).add(tr(lathe([(5, 0), (3.4, 3), (5, 6), (3, 9)], 12), x+s*15, y, 18+q*15), '#7a3a26') for s in (-1, 1) for q, y in enumerate((-13, -8, -2.5))]; B(metal(), True).add(tr(cyl(7, 6, 14), x, -7, 74), '#3a3f44'); B(glow(9), True).add(tr(ball(5, 12), x, -7, 82), '#ff4030')
        rep(30, i, p, i*160+80)
    fila(6, 5, lambda x: J.hojota(x, U(14, 20), U(17, 22))); hierbajos(5, 26, 22, 14, ['#24603a', '#3f8f42', '#6fb84e'], 1.1)
def cementerio():   # verja de hierro con puntas de lanza entre pilares de piedra con calabazas y cuervos
    import estilos as Es; suelo_(26, '#2c2836'); OT = [('#5a2410', '#a04416', '#d8702a', '#f4a24a'), ('#2e1f4a', '#4a3474', '#6f52a4', '#a487d6')]
    fila(1, 8, lambda x: bush(x, U(-90, -72), U(46, 58), 22, cols=RNG.choice(OT), leafs=6, dens=.06)); slab(sbox(-MG, -16, W+MG, 2), -4, 12, '#5d5a6b', stone(), 2.5)
    for y, z in ((-7, 26), (-7, 56)): B(metal(), True).add(tube([(x, y, z) for x in range(-MG, W+MG+1, 20)], 2.2, 8), '#2b2a36')
    for i in range(int((W+2*MG)/13)): x = -MG+i*(W/62); B(metal(), True).add(tube([(x, -8, 10), (x, 4, 60)], 2, 7), '#6a6880'); B(metal(), True).add(tube([(x, 4, 60), (x, 6, 64), (x, 10, 72)], 3.6, 8, .3), '#8c8aa6')
    for i in range(5):
        def p(x):
            B(stone(), True).add(tr(cbox(40, 34, 62, 4), x, -7, 0), '#75718a'); B(stone(), True).add(tr(cbox(48, 42, 9, 3), x, -7, 60), '#8d89a2')
            if i % 2 == 0: grupo(lambda: Es.calabaza(15, '#ea7f1e', Es.jack()), x, -7, 69)
            else: B(stone(), True).add(tr(ball(13, 18), x, -7, 80), '#a09cb6')
        rep(40, i, p, i*160+80)
    fila(4, 8, lambda x: grupo(lambda: B(stone(), True).add(tr(cbox(18, 7, U(18, 26), 3), 0, 0, 0), pick(['#7f7b92', '#6a667c'])), x, U(14, 22), 0, U(-.3, .3))); hierbajos(5, 24, 22, 12, ['#2f3a2c', '#4a5a38', '#6a5a7a'])
def pantano():   # raíces de manglar trenzadas, juncos y farolillos de hongo
    suelo_(24, '#25301f'); fila(1, 8, lambda x: bush(x, U(-90, -74), U(46, 58), 30, cols=RNG.choice([('#26341a', '#3f5526', '#66803a', '#93a950'), ('#1f3324', '#30533a', '#55805a', '#83ad7c')]), leafs=6, dens=.06))
    def raiz(x):
        for _ in range(7): a = U(-.9, .9); L = U(40, 74); y0 = U(-46, -36); B(wood(), True).add(tubo([(x+U(-8, 8), y0, 46), (x+math.sin(a)*L*.4, y0+18, U(34, 44)), (x+math.sin(a)*L*.8, y0+36, U(12, 22)), (x+math.sin(a)*L, y0+50, -3)], U(5, 8), 9, 2.4), pick(['#5b4a34', '#6d5a3e', '#4c3d2c', '#7a684a']))
        [B(leaf(), True).add(tr(ball(U(5, 9), 9), x+U(-30, 30), U(-44, -20), U(36, 46)), pick(['#6f8a3a', '#8aa34a'])) for _ in range(7)]
    fila(2, 11, raiz)
    def junco(x):
        for _ in range(7): u, v = x+U(-13, 13), U(2, 18); h = U(34, 52); l = (U(-9, 9), U(-2, 12)); B(leaf(), True).add(tube([(u, v, 0), (u+l[0]*.4, v+l[1]*.4, h*.6), (u+l[0], v+l[1], h)], 1.2, 6, .8), '#7c9048'); B(cloth(), True).add(tube([(u+l[0], v+l[1], h), (u+l[0]*1.25, v+l[1]*1.25, h+10)], 2.7, 8, 2.2), '#6a4322')
    fila(3, 8, junco); fila(4, 9, lambda x: [B(glow(2.4), True).add(tr(lathe([(1.5, 0), (U(5, 9), 1), (3, 5), (.2, 6)], 14), x+U(-13, 13), U(10, 24), U(8, 13)), '#9dffb0') for _ in range(3)]); hierbajos(5, 22, 22, 12, ['#33431f', '#566b2e', '#7d8c42'])
def reino():   # seto recortado del jardín real, con bolas, y setas gigantes detrás
    suelo_(24, '#2f6a2c')
    def seta(x, y, r, c, h): B(cloth(), True).add(tr(lathe([(r*.36, 0), (r*.26, h*.6), (r*.34, h)], 18), x, y, 0), '#f1e4c8'); B(gloss(), True).add(tr(lathe([(r*.3, -2), (r, 0), (r*.96, r*.22), (r*.68, r*.52), (r*.3, r*.66), (.2, r*.69)], 40), x, y, h), c); [B(cloth(), True).add(tr(lathe([(q, 0), (q*.7, q*.34), (.1, q*.42)], 16), x+math.cos(a)*r*d, y+math.sin(a)*r*d, h+r*(.69-.62*d**2.4)-1), '#fff6e6') for a, d, q in [(U(0, 6), 0, r*.2)]+[(j*TAU/6+.4, .62, r*U(.12, .19)) for j in range(6)]]
    fila(1, 7, lambda x: seta(x, U(-88, -74), U(42, 52), pick(['#d8362f', '#e85a8a', '#8a52c8', '#e8922a'], .04), U(54, 74)), .1); L = [(-MG-20, -16), (W+MG+20, -16)]
    hedge([(-MG-20, -14), (W+MG+20, -14)], 34, 38, 0)
    for i in range(8): rep(60, i, lambda x: bush(x, -14, 21, 36, leafs=4.2, dens=.12), i*100+50)
    fila(3, 15, lambda x: flower(x, U(12, 26), 6, U(5, 8), pick(['#ff7ab0', '#ffd23f', '#fff', '#7ab0ff']))); fila(4, 6, lambda x: seta(x, U(12, 20), U(8, 12), pick(['#d8362f', '#e8922a'], .04), 10)); hierbajos(5, 26, 22, 12, ['#2f7a34', '#56a844', '#8fd05a'])
def cristal():   # pared de roca abierta con geodas: racimos de prismas que se asoman
    suelo_(24, '#2b2148', stone()); P_ = ['#4a3a72', '#3c2f60', '#5c4a88', '#33284f']; fila(1, 12, lambda x: B(stone()).add(tr(rock(U(36, 48), .8, .3), x, U(-96, -72), 16), pick(P_))); fila(2, 14, lambda x: B(stone()).add(tr(rock(U(22, 32), .75, .3), x, U(-44, -26), 6), pick(P_)))
    def racimo(x, y, k, cols):
        for j in range(k): a = U(-1.2, 1.2)+math.pi/2; e = U(.45, 1); L = U(30, 58); r = U(5, 9); V, F = lathe([(r*.8, 0), (r, L*.7), (.2, L)], 6); q = math.cos(e*1.2); V = np.array(V); c, s = math.cos(1-e*.7), math.sin(1-e*.7); V = np.stack([V[:, 0]*c+V[:, 2]*s, V[:, 1], V[:, 2]*c-V[:, 0]*s], 1); col = RNG.choice(cols); B(mat('prisma'+col, .1, noise=.1, nscale=6, ao=.2, emit=.75, coat=1)).add(tr((V, F), x+U(-14, 14), y+U(-8, 6), 14, rot=a), col)
    fila(3, 8, lambda x: racimo(x, U(-40, -24), 8, ('#58c8ff', '#a86aff', '#ff6ad0') )); fila(4, 12, lambda x: B(stone()).add(tr(rock(U(9, 15), .7, .3), x, U(6, 22), 1), pick(P_))); fila(5, 8, lambda x: racimo(x, U(4, 14), 3, ('#8ae0ff', '#d0a0ff')) if RNG.random() < .7 else None)
def desierto():   # pared de cañón en estratos, con cactus y huesos al pie
    seed(9); xs = np.arange(-MG, W+MG+1, 10.); CO = ['#c4703a', '#dd9450', '#b55f34', '#e8b06a', '#a4522e', '#d98848', '#eec084']
    for i, c in enumerate(CO):
        y = 16-i*17; f = lambda x, i=i: y+7*np.sin(x*TAU/W*3+i*1.3)+6*np.sin(x*TAU/W*8+i*2.1)+3*np.abs(np.sin(x*TAU/W*19+i)); slab(Polygon([(-MG, -170), *zip(xs, f(xs)), (W+MG, -170)]), -6 if i == 0 else i*17-19, i*17+(0 if i else -1), c, stone(), b=3.5)
    fila(2, 15, lambda x: B(stone()).add(tr(rock(U(7, 16), .75, .3), x, U(4, 26), 0), pick(['#c9783f', '#dda060', '#a9592f'])))
    def cactus(x): y = U(16, 24); B(leaf(), True).add(tr(lathe([(7*math.cos(a)**.6*(1), 17+17*math.sin(a)) for a in np.linspace(-1.4, 1.45, 10)], 14), x, y, 0), '#4f8a45'); [B(leaf(), True).add(tubo([(x, y, 16), (x+s*12, y+U(-2, 4), 17), (x+s*14, y+U(0, 5), 30)], 4.2, 10, 3), '#5c9a4e') for s in (-1, 1)]; flower(x, y, 35, 4.5, '#ff6a8a')
    fila(3, 5, cactus); fila(4, 9, lambda x: matas(x+NR.normal(0, 6, 4), 24+NR.normal(0, 4, 4), 12, ['#9a8a3a', '#b8a552', '#c9b468'], k=9))
def nieve():   # muro de hielo azul con la nieve amontonada en las repisas y carámbanos
    hielo_ = mat('hielo_l', .16, noise=.12, nscale=3, ao=.4, emit=.12, coat=1); nv = mat('nieve_l', .9, noise=.03, nscale=5, ao=.35, emit=.1, bump=.15, bscale=26); suelo_(30, '#cfdff0', nv, 6, 3)
    def bloque(x, y0, y1, r0, r1, h): r = U(r0, r1); y = U(y0, y1); n = RNG.randint(5, 7); o = U(0, 6); P_ = Polygon([(x+math.cos(o+k*TAU/n)*r*U(.85, 1.1), y+math.sin(o+k*TAU/n)*r*.8) for k in range(n)]).convex_hull; H_ = h*U(.8, 1.2); B(hielo_).add(prism(P_, -6, H_, 5), pick(['#7ec4ee', '#5fa9de', '#9bd8f6', '#4c92cc'])); q = P_.buffer(-r*.34); slab(aff.translate(q, U(-.1, .1)*r, -r*.16).buffer(r*.1), H_-1, H_+4, '#dfeaf6', nv, 3)
    fila(1, 10, lambda x: bloque(x, -100, -84, 42, 54, 92)); fila(2, 13, lambda x: bloque(x, -58, -44, 28, 38, 56)); fila(3, 15, lambda x: bloque(x, -20, -8, 17, 25, 28))
    fila(4, 12, lambda x: el(x, U(10, 24), 2, U(18, 30), U(8, 12), U(5, 9), '#d9e6f4', nv)); fila(5, 7, lambda x: [B(hielo_, True).add(tr(lathe([(U(4, 6), 0), (.2, U(20, 34))], 7), x+U(-12, 12), U(8, 18), 0), pick(['#a8defa', '#c9eeff'])) for _ in range(3)])
def cubos():   # escalera de bloques con antorchas, vetas de mineral y hierba en los cantos
    n = 20; q = 40; seed(7); T_ = {'r': ['#8a8a8e', '#7c7c80', '#96969a'], 't': ['#8a5f3e', '#7c5436'], 'h': ['#6fb346', '#5fa03a', '#7dc252']}; mk = lambda: mat('bloque_l', .9, noise=.05, nscale=2, ao=.55)
    A = [[b+20*RNG.randint(0, 2) for _ in range(n)] for b in (140, 90, 40)]; K = [[RNG.random() for _ in range(n)] for _ in range(3)]; ME = ['#4fe0e8', '#f2c53a', '#e8463a', '#3fd06a', '#2b2b30']
    for f in range(3):
        for i in range(-3, n+3):
            j = i % n; seed(800+f*100+j); x, y, h = i*q+20, -100+f*q, A[f][j]; hier = K[f][j] > (.86, .74, .5)[f]
            if f == 2 and K[f][j] < .12: continue
            for a in range(4):   # la cara de arriba, en 4×4 píxeles gordos
                for b in range(4): cc = pick(T_['h' if hier else 'r'], .05); B(mk()).add(tr(cbox(10.1, 10.1, h, .4), x-15+a*10, y-15+b*10, 0), cc)
            if not hier and K[f][j] < .2: c = RNG.choice(ME); [B(gloss()).add(tr(cbox(8, 8, h+1.2, .5), x-15+a*10, y-15+b*10, 0), c) for a, b in RNG.sample([(a, b) for a in range(4) for b in range(4)], 3)]
            if f == 2 and j % 5 == 2: B(wood()).add(tr(cbox(6, 6, h+20, .5), x, y, 0), '#7a5230'); B(glow(7)).add(tr(cbox(7, 7, 7, .5), x, y, h+19), '#ffd24a')
    fila(4, 9, lambda x: B(mk()).add(tr(cbox(14, 14, U(5, 9), .5), round(x/10)*10, RNG.choice((10, 20, 30)), 0), pick(T_['r']+T_['t'])))
def namek():   # agujas de roca redondeadas como las del planeta, con espuma al pie y árboles bola
    foam = mat('espuma_l', .8, noise=.05, nscale=6, emit=.25, trans=.2); R_ = ['#7f9a86', '#93ad94', '#6d8876', '#a9bfa2']
    def aguja(x, y0, y1, r0, r1, h, ver=.5):
        r = U(r0, r1); y = U(y0, y1); h *= U(.8, 1.2); n = RNG.randint(3, 4); V, F = lathe([(r*1.08, -8), (r, h*.2), (r*.9, h*.55), (r*.93, h*.7), (r*.7, h*.94), (r*.3, h), (.2, h)], 20); a = np.arctan2(V[:, 1], V[:, 0]); k = 1+.09*np.sin(a*n+U(0, 6))+.05*np.sin(a*7); V[:, 0] *= k; V[:, 1] *= k*.92; B(stone(), True).add(tr((V, F), x, y, 0), pick(R_, .05)); B(foam, True).add(tr(torus(r*1.12, 2.6, 30, 6, .4), x, y, -7), '#e6fff6')
        if RNG.random() < ver: [B(wood(), True).add(tube([(x, y, h*.9), (x+3, y+2, h+16)], 2.4, 8, 1.8), '#5a5a4a'), bush(x+3, y+2, r*U(.42, .6), h+16, cols=('#1d6a7a', '#2f93a0', '#56bcbc', '#9be4d8'), leafs=4.4, dens=.12)]
    slab(sbox(-MG, -170, W+MG, -60), -14, -8, '#3f8f8a', stone(), 1); fila(1, 10, lambda x: aguja(x, -98, -80, 38, 50, 96, .9)); fila(2, 12, lambda x: aguja(x, -52, -36, 25, 34, 58, .7)); fila(3, 13, lambda x: aguja(x, -12, 2, 12, 19, 26, .4)); fila(4, 10, lambda x: aguja(x, 14, 26, 6, 9, 10, 0))
EX = {'nieve': -.55, 'desierto': -.45, 'namek': -.2, 'cristal': -.35, 'cementerio': -.45, 'pantano': -.3, 'bosque': -.15}
if __name__ == '__main__':
    if ARG[1] == 'junta':
        from PIL import Image; im = Image.open(ARG[3]).convert('RGBA'); im.save(os.path.join(AQ, '..', 'img', 'arte', 'linde-'+ARG[2]+'.webp'), quality=72, method=6, alpha_quality=85); print(im.size)
    else:
        start(sun=2.5, elev=78, az=-90, warm=(1, .94, .84), sky=(.6, .74, .95), skyk=.95, soft=12); globals()[ARG[2]](); shoot(ARG[1], 0, -110, W, 60, float(ARG[3]) if len(ARG) > 3 else 1, int(ARG[4]) if len(ARG) > 4 else 8, alpha=True, expo=EX.get(ARG[2], 0))
