"""Las cuatro salas de esquina del laberinto amarillo, cada una con suelo, paredes y muebles propios (js/149-muros.js las coloca). Diseño propio.
Filas de las dos hojas: 0 piscina interior · 1 sótano sin luz · 2 oficina azul · 3 sala de fiestas abandonada.
python laberinto_salas.py salida.png muebles → muros, jambas y veinte muebles (1040×900, con alfa) · python laberinto_salas.py salida.png suelos → veinte baldosas de 208 · python laberinto_salas.py salida.png plazas → la pieza grande de cada sala (1040×680, con alfa)"""
from laberinto import *
M.sol = dict(sun=1.62, elev=54, az=-128, warm=(1, .965, .88), sky=(.9, .95, 1), skyk=.95, soft=7)
EL = lambda x, y, a, b, n=60: Polygon([(x+math.cos(k*TAU/n)*a*(1+.06*math.sin(k*.6)), y+math.sin(k*TAU/n)*b*(1+.06*math.sin(k*.5+1))) for k in range(n)])
W = ('#f4f7f6', '#8d8f94', '#e8e4da', '#fbeee2')
def fib(j, fn, n=90000):   # pelo corto de moqueta de una fila, con el color que diga fn(u, v, casilla)
    X, Y = NR.uniform(0, 1040, n), NR.uniform(j*208, j*208+208, n); i = np.clip(X//208, 0, 4).astype(int); u, v = X % 208, Y-j*208
    a = NR.uniform(0, TAU, n); L = NR.uniform(1.8, 3.4, n); ca, sa = np.cos(a), np.sin(a); w = 1.15; z = NR.uniform(0, .4, n); V = np.empty((n, 3, 3))
    V[:, 0] = np.c_[X-sa*w, Y+ca*w, z-1.4]; V[:, 1] = np.c_[X+sa*w, Y-ca*w, z-1.4]; V[:, 2] = np.c_[X+ca*L, Y+sa*L, z+.5]; C = fn(u, v, i)*(1+NR.uniform(-.1, .1, n))[:, None]
    C3 = np.repeat(C, 3, 0); C3[0::3] *= .94; C3[1::3] *= .94; nz = np.repeat(np.c_[ca*.05, sa*.05, np.ones(n)], 3, 0); nz /= np.linalg.norm(nz, axis=1, keepdims=True); B(leaf(), True).add((V.reshape(-1, 3), np.arange(3*n), np.full(n, 3)), C3, normals=nz)
def suelos(out):
    slab(sbox(-20, -20, 1060, 850), -14, -1.4, '#5a6064', soil())
    # 0 · piscina: gresite blanco y turquesa; una casilla lleva un vaso con escalones y agua, otra una rejilla
    slab(sbox(-6, -6, 1046, 208), -3, -.9, '#8fb4b4', stone())
    for i in range(5):
        for a in range(8):
            for b in range(8):
                x, y = i*208+a*26+13, b*26+13; m = min(a, b, 7-a, 7-b)
                if i == 3 and m >= 1: continue
                if i == 2 and b in (3, 4): continue
                c = pick(['#c4d8dc', '#b8ced4', '#cde0e2'], .04) if not (i == 1 and m == 1) and not (i == 3) and RNG.random() > .05 else pick(['#5fc4c4', '#4ab2ba', '#7ad2cc'], .06)
                B(gloss()).add(tr(cbox(24.4, 24.4, 1.6+RNG.uniform(0, .25), .5), x, y, -1), c)
        if i == 2: B(metal()).add(tr(cbox(208, 50, 1, .1), i*208+104, 104, -1.4), '#3a4a4c'); [B(pint()).add(tr(cbox(9, 48, 2, .5), i*208+8+k*16, 104, -.9), '#c4d2d0') for k in range(13)]
    x, y = 3*208+104, 104; anillo = lambda r0, r1, z0, z1, c, m: slab(sbox(x-r0, y-r0, x+r0, y+r0).buffer(-14).buffer(14).difference(sbox(x-r1, y-r1, x+r1, y+r1).buffer(-12).buffer(12)), z0, z1, c, m, .6)
    anillo(80, 68, -3, 3, '#f2f7f5', pint()); anillo(69, 56, -4, 1.4, '#8fdcd8', gloss()); slab(sbox(x-57, y-57, x+57, y+57), -3, -.2, '#2fa6b8', gloss(), .1)
    [B(gloss()).add(tr(cbox(12, 12, .3, .1), x-49+a*14, y-49+b*14, -.2), pick(['#3fb8c6', '#2c9cb2', '#58c8ce'], .08)) for a in range(8) for b in range(8)]
    # 1 · sótano: planchas de hormigón, manchas, franja de peligro, rejilla y cables
    for i in range(5):
        for a in range(2):
            for b in range(2): B(stone()).add(tr(cbox(102.6, 102.6, 2, .7), i*208+a*104+52, 208+b*104+52, -1), pick(['#565b62', '#4e535a', '#5d6269'], .05))
        for _ in range(26): B(stone()).add(tr(prism([(0, 0), (RNG.uniform(3, 6), 1), (2, RNG.uniform(3, 6))], 0, 1.4, .3), i*208+RNG.uniform(8, 196), 208+RNG.uniform(8, 196), 1, rot=RNG.uniform(0, 6)), pick(['#6d727a', '#454a50'], .08))
    slab(sbox(208, 208+84, 416, 208+124), .8, 1.25, '#c99a1e', pint(), .1); [slab(Polygon([(208+k*26, 332), (208+k*26+13, 332), (208+k*26+39, 292), (208+k*26+26, 292)]).intersection(sbox(208, 292, 416, 332)), .9, 1.5, '#1c1d20', pint(), .1) for k in range(-1, 8)]
    B(pint()).add(tr(cbox(110, 110, 1.4, .3), 2*208+104, 312, .8), '#24272b'); [B(metal()).add(tr(cbox(4, 104, 2.4, .5), 2*208+56+k*12, 312, 1.4), '#8d9299') for k in range(9)]; B(metal()).add(tr(cbox(108, 5, 2.8, .5), 2*208+104, 312, 1.5), '#a0a5ab')
    slab(EL(3*208+100, 316, 58, 44), .95, 1.08, '#17191d', gloss(), .05); slab(EL(3*208+150, 270, 16, 12), .95, 1.08, '#17191d', gloss(), .05)
    [B(cloth(), True).add(tube(cur([(4*208+x0, 208+30, 3), (4*208+x1, 208+90, 3), (4*208+x2, 208+150, 3), (4*208+x3, 208+184, 3)]), 2.4, 8), c) for x0, x1, x2, x3, c in ((40, 90, 60, 130, '#b03a2a'), (60, 120, 86, 160, '#22252a'))]
    # 2 · oficina: losetas de moqueta azul que cambian de sentido
    slab(sbox(-6, 416, 1046, 624), -3, -1.3, '#2c4256', soil())
    P2 = np.array([lin(c) for c in ('#5b7d9a', '#4e6f8c', '#557791', '#486883')])
    def ofi(u, v, i):
        a, b = (u//52).astype(int), (v//52).astype(int); C = P2[(a*3+b*5+i) % 4]*np.where((a+b) % 2 == 0, 1+.16*np.sin(u*1.2), 1+.16*np.sin(v*1.2))[:, None]
        ac = (i == 1) & (np.isin(a*4+b, [5, 6, 10])) | (i == 3) & (np.isin(a*4+b, [2, 9])); C = np.where(ac[:, None], np.array(lin('#d8a23c')), C); e = np.minimum(u % 52, v % 52); C = np.where((e < 1.6)[:, None], C*.62, C)
        return np.where(((i == 4) & (np.abs(np.hypot(u-120, v-92)-17) < 3))[:, None], C*.5, C)
    fib(2, ofi, 230000); en = lambda i, j, f: grupo(f, i*208+104, j*208+104)
    en(2, 2, lambda: [B(cloth()).add(tr(cbox(17, 23, .6, .1), RNG.uniform(-74, 74), RNG.uniform(-74, 74), 2+k*.3, rot=RNG.uniform(0, 6)), '#f2f0e6') for k in range(7)])
    def regleta():   # registro de suelo abierto: tapa a un lado, cuatro tomas en hilera y un enchufe negro con su cable, que se va bajo la moqueta
        B(metal()).add(tr(cbox(58, 30, 1.6, 1), -30, 34, .6), '#9aa2a8'); B(pint()).add(tr(cbox(51, 23, .8, .5), -30, 34, 1.7), '#3a4248')
        for k in range(4): x = -30+(k-1.5)*12.4; B(pint()).add(tr(cbox(10.4, 17, 1.2, .8), x, 34, 2.2), '#e4e4dc'); [B(pint()).add(tr(cbox(1.5, 4.6, .4, .1), x+q*2.3, 31.6, 3.3), '#1c1f22') for q in (-1, 1)]; B(pint(), True).add(tr(cyl(1.2, .4, 10, .05), x, 38, 3.3), '#1c1f22')
        B(metal()).add(tr(cbox(56, 28, 1.4, .9), -34, -2, .6, rot=.13), '#b4bcc2'); [B(metal()).add(tr(cbox(12, 3, .8, .4), -34, -2+q, 1.9, rot=.13), '#7e878e') for q in (-6,)]; B(pint()).add(tr(cbox(8.4, 11, 7, 2), -23.8, 33.5, 3), '#22252a'); B(cloth(), True).add(tube(cur([(-23.8, 38, 6), (-20, 58, 3), (8, 66, 2.6), (30, 48, 2.6), (58, 60, 2.4), (74, 40, 1.6), (78, 34, -2)]), 1.8, 8), '#26292e')
    en(4, 2, regleta)
    # 3 · fiesta: moqueta violeta de recreativos, con confeti de formas
    slab(sbox(-6, 624, 1046, 838), -3, -1.3, '#2a1740', soil()); COL = [lin(c) for c in ('#ff5fa2', '#ffd23f', '#3fd6d0', '#ff8a3c', '#9be24a', '#7aa8ff')]; base = np.array(lin('#4a2a74')); F = []
    for i in range(5):
        for k in range(15): F.append((i, 26+(k % 4)*52+RNG.uniform(-13, 13), 26+(k//4)*52+RNG.uniform(-13, 13), RNG.uniform(0, 6), k % 5, COL[(k*5+i) % 6]))
    def fie(u, v, i):
        C = np.tile(base, (len(u), 1))*(1+.1*np.sin(u*.06)*np.sin(v*.06))[:, None]
        for q, x, y, a, t, c in F:
            p, r = u-x, v-y; X, Y = p*math.cos(a)+r*math.sin(a), -p*math.sin(a)+r*math.cos(a); d = np.hypot(X, Y); an = np.arctan2(Y, X)
            m = np.abs(d-10) < 3 if t == 0 else np.abs(Y-5*np.sign(np.sin(X*.42))*np.abs((X*.42/math.pi) % 1*2-1)) < 2.6 if t == 1 else d < 9+5*np.cos(an*5) if t == 2 else (np.maximum(np.abs(X)*1.2+Y*.6, -Y) < 8) if t == 3 else d < 4.5
            C = np.where((m & (i == q) & (d < 22))[:, None], np.array(c)*.5+base*.55, C)
        return C
    fib(3, fie, 260000)
    en(2, 3, lambda: [B(pint()).add(tr(cbox(RNG.uniform(5, 9), RNG.uniform(3, 5), .6, .1), RNG.uniform(-90, 90), RNG.uniform(-90, 90), 1.6, rot=RNG.uniform(0, 6)), pick(['#ff5fa2', '#ffd23f', '#3fd6d0', '#ffffff'])) for _ in range(46)])
    en(4, 3, lambda: [B(cloth(), True).add(tube(cur([(x0+k*7, y0+9*math.sin(k*1.3), 2.5+abs(math.sin(k))*3) for k in range(12)]), 1.8, 6), c) for x0, y0, c in ((-70, -40, '#ffd23f'), (-20, 30, '#3fd6d0'), (-60, 66, '#ff5fa2'))])
    shoot(out, 0, 0, 1040, 832, 1.4, 32)
def muebles(out):
    def tab(z, x, y, w, d):   # tabique de cada sala: remate, cara con su dibujo y rodapié
        hor = w > d; L = w if hor else d; U = lambda g, u, v, h: tr(g, *((x+u, y+v) if hor else (x+v, y+u)), h); bx = lambda a, b, h, e=.4: cbox(*((a, b) if hor else (b, a)), h, e); PP, RO = (('#5cc6c8', '#2f8f98'), ('#6e4438', '#26292e'), ('#4f7698', '#2c4258'), ('#e0567c', '#3f2466'))[z]
        B(pint() if z != 1 else stone()).add(tr(cbox(w, d, 80, 0), x, y), PP); B(pint() if z else gloss()).add(U(bx(L, 17, 4), 0, 0, 79), W[z]); [B(pint()).add(U(bx(L, 3, 8), 0, s*12.8, 0), RO) for s in (-1, 1)]; n = int(L/12)
        for k in range(n+1):
            u = -L/2+k*12+6
            if abs(u) > L/2: continue
            if z == 0: [B(gloss()).add(U(bx(10.6, 7.4, 1.2, .3), u, v, 83), pick(['#f2f8f6', '#e2efed'], .03) if (k+(v > 0)) % 5 else '#54c0c4') for v in (-4.2, 4.2)]
            elif z == 1: [B(stone()).add(U(bx(10.4, 7.6, 1.6, .5), u+(v > 0)*5.5*(k < n), v, 82.6), pick(['#9a5a48', '#8a4e3e', '#a86a54', '#7a4438'], .08)) for v in (-4.2, 4.2)]
            elif z == 2 and k % 4 == 0: B(metal()).add(U(bx(2, 18, .8, .2), u, 0, 83), '#8d99a4')
            elif z == 3: B(pint()).add(U(bx(6, 17.4, .8, .1), u, 0, 82.7), '#ff7d9c')
        if z == 2: B(gloss()).add(U(bx(L, 6, 1.2, .2), 0, 0, 82.8), '#7fb4d8')
        if z == 1: B(metal(), True).add(tube([(x-L/2, y+13, 70), (x+L/2, y+13, 70)] if hor else [(x+13, y-L/2, 70), (x+13, y+L/2, 70)], 3, 10), '#8a5a34')
        if z == 3: [B(glow(2.2), True).add(U(ball(2.7, 10), -L/2+13+k*26, s*10.6, 82), ('#ffd24a', '#5fe0e0', '#ff7ab0')[k % 3]) for k in range(int(L/26)) for s in (-1, 1)]
    for z in range(4):
        seed(900+z); tab(z, 260, 24+44*z, 480, 24); tab(z, 24+44*z, 440, 24, 480)
        for i, x in enumerate((560, 620)): B(pint() if z != 1 else stone()).add(tr(cbox(30, 30, 85, 1.4), x, 24+44*z), ('#c6e6e4', '#6c7078', '#c4ccd2', '#7a4aa8')[z]); B(pint() if z else gloss()).add(tr(cbox(22, 22, 3, .8), x, 24+44*z, 85), ('#ffffff', '#c99a1e', '#e8e4da', '#ffd23f')[z])
    lam = lambda p, r, c, m=None: B(m or metal(), True).add(tube(cur(p), r, 9), c)
    # piscina
    def tumbona(): [B(pint()).add(tr(cbox(10, 44, 3, .8), -48+k*13, 0, 16+max(0, k-5)*5.5), '#fbfdfc' if k % 2 else '#eaf3f1') for k in range(9)]; [lam([(-56, s*23, 14), (18, s*23, 14), (60, s*23, 34)], 2.2, '#d8dee0') for s in (-1, 1)]; B(cloth()).add(tr(cbox(60, 30, 2.4, 1), -16, 2, 19, rot=.06), '#f0843c'); [B(cloth()).add(tr(cbox(7, 30.4, 2.7, .8), -34+k*18, 2+(k-1)*1.1, 19, rot=.06), '#fff3dc') for k in range(3)]; B(cloth(), True).add(tr(lathe([(0, 0), (9, 2), (12, 8), (9, 14), (0, 16)], 20), 46, 0, 44), '#4ab6c4')
    def flotador(): T = torus(30, 12, 48, 18); B(gloss(), True).add(tr(T, 0, 0, 12), '#f6f6f2'); [B(gloss(), True).add(tube([(30*math.cos(a+k*.1), 30*math.sin(a+k*.1), 12) for k in range(-4, 5)], 12.5, 18), '#e0483c') for a in np.arange(4)*TAU/4+.4]; lam([(43*math.cos(a), 43*math.sin(a), 10+2*math.sin(a*8)) for a in np.linspace(0, TAU, 40)], 1.5, '#e8dcc0', cloth())
    def palmera():
        B(pint(), True).add(lathe([(26, 0), (33, 24), (35, 30), (29, 30), (28, 25)], 32), '#f4f6f4'); B(gloss(), True).add(tr(torus(33, 2.4, 40, 8), 0, 0, 20), '#4ab2ba'); B(soil(), True).add(tr(cyl(28, 26, 24, 1)), '#4a3424'); lam([(0, 0, 24), (3, 2, 52), (0, 0, 74)], 6, '#8a6a42', wood())
        for k in range(11):
            a = k*TAU/11+RNG.uniform(-.1, .1); L = RNG.uniform(58, 70); p = [(math.cos(a)*L*t, math.sin(a)*L*t, 76+22*math.sin(t*2.7)-t*t*30) for t in np.linspace(0, 1, 9)]; lam(p, 1.6, '#4f7a2c', leaf())
            for q in range(1, 9):
                for s in (-1, 1): t = p[q]; b = a+s*.95; l = 19*math.sin(math.pi*(q/9*.8+.12)); B(leaf(), True).add(tube([t, (t[0]+math.cos(b)*l, t[1]+math.sin(b)*l, t[2]-4)], 3, 6, .5), pick(['#4f9a3a', '#63ac40', '#3c8434'], .08))
    def pato():   # flotador gigante con forma de pato, de lado a lado
        T = torus(38, 17, 48, 18); B(gloss(), True).add(tr(T, 0, 0, 16), '#ffd02e'); el(46, 0, 48, 23, 22, 21, '#ffd834', gloss()); el(68, 0, 46, 13, 10, 5, '#ff8424', gloss()); [(el(58, s*12, 60, 5, 5, 5, '#ffffff', gloss()), el(61, s*13, 63, 2.8, 2.8, 2.8, '#1a1a1e', gloss())) for s in (-1, 1)]; [el(-4, s*48, 28, 26, 11, 9, '#ffbe1e', gloss()) for s in (-1, 1)]; el(-50, 0, 30, 14, 12, 10, '#ffbe1e', gloss()); el(40, 0, 70, 5, 4, 5, '#ffbe1e', gloss())
    def socorro(): [lam([(sx*34, sy*30, 0), (sx*20, sy*18, 60)], 3, '#f4f6f5', pint()) for sx in (-1, 1) for sy in (-1, 1)]; [lam([(38-k*4, -26+k*2, 12+k*14), (38-k*4, 26-k*2, 12+k*14)], 2, '#d8dedc', pint()) for k in range(4)]; B(pint()).add(tr(cbox(46, 42, 4, 1), 0, 0, 60), '#e0483c'); B(pint()).add(tr(cbox(6, 42, 34, 1), -22, 0, 62), '#c23a30'); [B(pint()).add(tr(cbox(44, 5, 4, 1), 0, s*22, 78), '#f4f6f5') for s in (-1, 1)]; el(4, 4, 68, 15, 7, 5, '#e0483c', gloss(), .6); B(pint()).add(tr(cbox(16, 5, 1, .2), 0, 0, 97, rot=0), '#fff')
    # sótano
    def generador(): B(pint()).add(tr(cbox(104, 60, 10, 2), 0, 0), '#22252a'); B(pint()).add(tr(cbox(62, 52, 44, 5), -18, 0, 10), '#c9881e'); [B(pint()).add(tr(cbox(5, 40, 2, .4), -40+k*9, 0, 54), '#2a2620') for k in range(6)]; B(metal(), True).add(tr(cyl(15, 46, 24, 2), 34, 8, 8), '#6c727a'); B(gloss(), True).add(tr(cyl(9, 6, 20, 1), 34, 8, 54), '#1c1e22'); lam([(14, -18, 40), (40, -20, 44), (52, -20, 60)], 5, '#4a4f56'); [B(glow(3)).add(tr(cyl(3.4, 2, 12, .4), 24, -26+k*0, 54) if k == 0 else tr(cbox(8, 4, 1.4, .2), -18, 27, 40), '#ff4030' if k == 0 else '#ffb030') for k in range(2)]; lam([(-50, 20, 8), (-66, 34, 3), (-40, 52, 3), (0, 46, 3)], 2.6, '#1a1c20', cloth())
    def bidones():
        for x, y, c in ((-24, -14, '#2f6a8a'), (24, -18, '#a83a26'), (2, 26, '#3c7a4a')): B(pint(), True).add(tr(lathe([(22, 0), (22, 4), (20.6, 6), (20.6, 18), (22, 20), (20.6, 22), (20.6, 38), (22, 40), (22, 44), (19, 44), (19, 41)], 32), x, y), c); B(pint(), True).add(tr(cyl(19.5, 41.5, 30, .4), x, y), mix(c, '#000000', .28)); B(metal(), True).add(tr(cyl(3.6, 3, 12, .6), x+9, y-6, 41.4), '#b8bcc0'); B(metal(), True).add(tr(cyl(2, 2, 10, .4), x-10, y+6, 41.4), '#b8bcc0')
    def palet(): [B(wood()).add(tr(cbox(100, 13, 4, .8), 0, -36+k*18, 10), pick(['#a07a4a', '#8f6a3e'])) for k in range(5)]; [B(wood()).add(tr(cbox(12, 84, 9, .8), s*43, 0), '#7a5a34') for s in (-1, 0, 1)]; [(B(cloth()).add(tr(cbox(w, d, h, 1.6), x, y, 14, rot=a), c), B(cloth()).add(tr(cbox(w+.4, 6, .5, .1), x, y, 14+h, rot=a), '#d8c49a')) for x, y, w, d, h, a, c in ((-22, -14, 44, 40, 30, .05, '#a8794a'), (26, -8, 36, 46, 24, -.1, '#8f6238'), (-16, 26, 34, 24, 20, .2, '#b88a58'))]; B(pint()).add(tr(cbox(26, 20, 12, 2), 24, 28, 14, rot=.3), '#c83a2a')
    def carro(): B(pint()).add(tr(cbox(84, 46, 40, 3), 0, 0, 8), '#b8302a'); B(pint()).add(tr(cbox(78, 40, 1.4, .3), 0, 0, 48), '#2a2c30'); [B(metal(), True).add(tr(cyl(6, 6, 16, 1), sx*36, sy*22, 0), '#2a2c30') for sx in (-1, 1) for sy in (-1, 1)]; lam([(44, -18, 40), (54, -16, 46), (54, 16, 46), (44, 18, 40)], 2.6, '#c8ccd0'); lam([(-30, -10, 52), (6, -14, 52)], 2.6, '#d0d4d8'); B(metal(), True).add(tr(torus(5, 2, 20, 8), 11, -14.6, 52), '#d0d4d8'); lam([(-26, 8, 52), (-4, 6, 52)], 3.4, '#e0a020', pint()); lam([(-4, 6, 52), (20, 4, 52)], 1.4, '#c0c4c8'); B(pint()).add(tr(cbox(18, 12, 6, 1), 26, 10, 49.6, rot=.4), '#e0b020')
    def cuadro(): B(pint()).add(tr(cbox(96, 34, 74, 2), 0, -8), '#5a6670'); B(pint()).add(tr(cbox(88, 26, 2, .4), 0, -8, 74), '#7c8892'); [B(pint()).add(tr(cbox(38, 4, 50, .6), s*22, 10, 14), '#6c7882') for s in (-1, 1)]; [lam([(x, -20, 76), (x+3, -8, 88), (x-2, 12, 60), (x+6, 34, 4), (x+22, 50, 3)], 3, c, cloth()) for x, c in ((-30, '#c8402c'), (-18, '#22252a'), (-6, '#d8a020'))]; slab(star(26, -8, 11, 5, 3), 76, 77.4, '#ffcc22', pint(), .1); B(pint(), True).add(tr(cyl(9, 5, 20, 1), 30, 24, 0), '#22252a'); B(glow(5), True).add(tr(lathe([(7, 0), (7, 8), (4, 12), (0, 13)], 20), 30, 24, 5), '#ff3a24')
    # oficina
    def cubiculo(): B(wood()).add(tr(cbox(126, 46, 5, 1.4), 0, -26, 30), '#d0b48a'); B(wood()).add(tr(cbox(46, 62, 5, 1.4), -40, 26, 30), '#d0b48a'); B(cloth()).add(tr(cbox(134, 7, 58, 1.6), 0, -53, 0), '#4f7698'); B(cloth()).add(tr(cbox(7, 112, 58, 1.6), -66, 2, 0), '#4f7698'); [B(pint()).add(tr(cbox(38, 5, 24, 1.4), x, -34, 38), '#20242a') for x in (6, 46)]; [B(glow(1)).add(tr(cbox(34, 1.6, 20, .3), x, -30.6, 40), '#7ad0ff') for x in (6, 46)]; B(pint()).add(tr(cbox(42, 13, 3, 1), 26, -14, 35), '#e8e6de'); B(pint(), True).add(tr(cyl(5, 9, 16, 1), -20, -18, 35), '#d8703a'); [B(cloth()).add(tr(cbox(17, 23, 1, .1), -42+k*2, 30-k*3, 35+k, rot=k*.12), '#f6f4ea') for k in range(4)]; [B(cloth()).add(tr(cbox(8, 8, .6, .1), -52+k*11, -20+k*1.5, 35.2, rot=.2*k), c) for k, c in enumerate(('#ffe04a', '#ff8ab0', '#8ae0a0'))]
    def reunion():
        for a in np.arange(5)*TAU/5+.3: grupo(lambda: (B(leaf()).add(tr(cbox(24, 26, 7, 4), 0, 0, 16), '#2f4a62'), B(leaf()).add(tr(cbox(7, 26, 24, 3), 14, 0, 18), '#243a4e'), B(metal(), True).add(tr(cyl(3, 16, 10, 1)), '#8a9098')), 52*math.cos(a), 52*math.sin(a), 0, a)
        B(wood(), True).add(tr(cyl(42, 5, 48, 1.4), 0, 0, 30), '#c09a68'); B(metal(), True).add(tr(cyl(8, 30, 16, 1)), '#8a9098'); [B(cloth()).add(tr(cbox(17, 23, .8, .1), 24*math.cos(a), 24*math.sin(a), 35, rot=a), '#f6f4ea') for a in (.4, 2.2, 4)]; B(pint(), True).add(tr(cyl(6, 4, 16, 1), 0, 0, 35), '#20242a'); B(pint(), True).add(tr(cyl(4, 8, 14, 1), -12, 26, 35), '#e8e6de')
    def servidores(): [(B(pint()).add(tr(cbox(40, 58, 84, 2), x, 0), '#1e2228'), B(pint()).add(tr(cbox(34, 50, 1.4, .4), x, 0, 84), '#2e343c'), [B(pint()).add(tr(cbox(28, 3, 1, .2), x, -18+k*9, 85.4), '#4a525c') for k in range(5)], [B(glow(3)).add(tr(cbox(4, 2.4, 1, .1), x-12+k*8, 26, 85), ('#4ae08a', '#4ae08a', '#ffb030', '#4ab8ff')[(k+i) % 4]) for k in range(4)]) for i, x in enumerate((-43, 0, 43))]; [lam([(x, -28, 80), (x+20, -36, 90), (x+43, -28, 80)], 2, c, cloth()) for x, c in ((-43, '#3a8ad8'), (0, '#d8a020'))]
    def descanso(): B(pint()).add(tr(cbox(34, 34, 44, 4), -34, -8), '#f0f2f2'); B(gloss(), True).add(tr(lathe([(14, 0), (15, 6), (15, 24), (10, 31), (0, 32)], 28), -34, -8, 44), '#58b4e4'); B(pint()).add(tr(cbox(16, 6, 5, 1), -34, 10, 28), '#50585e'); grupo(lambda: (B(pint(), True).add(lathe([(15, 0), (19, 22), (20, 26), (16, 26)], 28), '#e8e6de'), [B(leaf(), True).add(tube(cur([(0, 0, 24), (math.cos(a)*16, math.sin(a)*16, 52), (math.cos(a)*32, math.sin(a)*32, 40+8*math.sin(a*3))]), 7, 8, .8), pick(['#3f8a4a', '#56a052', '#2f7440'], .08)) for a in np.arange(9)*TAU/9]), 28, -6); B(pint(), True).add(tr(lathe([(9, 0), (12, 20), (10, 20), (8, 3)], 24), -2, 34), '#50585e')
    def pizarra(): inclina(lambda: (B(pint()).add(tr(cbox(112, 62, 4, 1), 0, 0), '#c8ccd0'), B(gloss()).add(tr(cbox(104, 54, 1, .2), 0, 0, 4), '#fbfcfc'), [lam([(-44+k*3, -8-6*math.sin(k*.9)+k*.4-k*k*.03, 5.6) for k in range(16)], 1.1, '#2f6fd0', pint())], [B(pint()).add(tr(cbox(8, h, .8, .1), 16+k*12, 20-h/2, 5), c) for k, (h, c) in enumerate(((16, '#e05040'), (26, '#e0a030'), (38, '#40a860')))]), 0, 0, 34, .55); [lam([(s*50, -8, 4), (s*50, 14, 40)], 2, '#8a9098') for s in (-1, 1)]
    # fiesta
    def recreativa(): B(pint()).add(tr(cbox(58, 66, 70, 3), 0, -6), '#4a2a9a'); [B(pint()).add(tr(cbox(4, 72, 84, 1.4), s*30, -6), '#ff5fa2') for s in (-1, 1)]; inclina(lambda: (B(pint()).add(tr(cbox(52, 40, 3, .6), 0, 0), '#14121c'), B(glow(1.8)).add(tr(cbox(42, 30, 1, .2), 0, 0, 3), '#2ad0ff'), [B(glow(3)).add(tr(cbox(6, 5, 1, .1), -14+k*9, -6+(k % 2)*4, 4), c) for k, c in enumerate(('#ffe04a', '#ff5fa2', '#8aff6a', '#ffe04a'))], B(glow(3)).add(tr(cbox(10, 4, 1, .1), 2, 10, 4), '#ffffff')), 0, -6, 70, .35); B(pint()).add(tr(cbox(54, 22, 4, 1), 0, 30, 46), '#1c1a26'); lam([(-14, 30, 50), (-14, 30, 62)], 1.6, '#c8ccd0'); el(-14, 30, 65, 5, 5, 5, '#ff3a3a', gloss()); [B(gloss(), True).add(tr(cyl(3.6, 3, 14, .8), 6+k*9, 27+(k % 2)*6, 50), c) for k, c in enumerate(('#ffe04a', '#4ae0e0', '#8aff6a'))]; B(glow(2.6)).add(tr(cbox(50, 8, 10, 1), 0, -36, 72), '#ffcf3a')
    def bolas():
        B(cloth(), True).add(tr(torus(54, 13, 56, 16), 0, 0, 13), '#3fc6d8'); [B(cloth(), True).add(tube([(54*math.cos(a+k*.07), 54*math.sin(a+k*.07), 13) for k in range(-4, 5)], 13.4, 16), '#ffd23f') for a in np.arange(4)*TAU/4]; B(pint(), True).add(tr(cyl(48, 6, 40, 1)), '#2a1740'); C = ['#ff5a5a', '#ffd23f', '#4ac86a', '#4a9cff', '#ff7ac0', '#ff9a3c']; P = []
        for _ in range(2600):
            r = 44*math.sqrt(RNG.random()); a = RNG.uniform(0, TAU); x, y = r*math.cos(a), r*math.sin(a)
            if all((x-p)**2+(y-q)**2 > 74 for p, q in P): P.append((x, y)); el(x, y, 13+RNG.uniform(-1, 4), 6.6, 6.6, 6.6, pick(C, .04), gloss())
    def tarta():
        B(cloth()).add(tr(cbox(112, 66, 34, 4), 0, 0), '#ffe9f0'); [B(cloth()).add(tr(cbox(9, 66.6, 34.6, 3), -44+k*22, 0), '#ff8ab4') for k in range(5)]; g = lambda r, h, z, c: B(pint(), True).add(tr(lathe([(r, 0), (r, h-3), (r-3, h), (0, h)], 36), -8, 0, z), c); B(pint(), True).add(tr(cyl(25, 2, 32, .6), -8, 0, 34.6), '#e8eaf0'); g(21, 14, 36, '#fff4e2'); g(13, 12, 50, '#ff9ac0'); [el(-8+19*math.cos(a), 19*math.sin(a), 50, 3, 3, 3, '#ff5a7a', gloss()) for a in np.arange(10)*TAU/10]; [(lam([(-8+7*math.cos(a), 7*math.sin(a), 62), (-8+7*math.cos(a), 7*math.sin(a), 70)], 1.3, '#4ac8d8', pint()), B(glow(6), True).add(tr(ball(2, 8), -8+7*math.cos(a), 7*math.sin(a), 73), '#ffc840')) for a in np.arange(5)*TAU/5]
        [B(pint(), True).add(tr(lathe([(9, 0), (0, 22)], 20, False), x, y, 35), c) for x, y, c in ((36, -18, '#4ac8d8'), (42, 14, '#ffd23f'), (-42, 20, '#9be24a'))]; [B(pint(), True).add(tr(cyl(8, 1.4, 20, .4), x, y, 34.6), '#ffffff') for x, y in ((22, 20), (-40, -18), (18, -22))]
    def globos():
        B(pint()).add(tr(cbox(16, 16, 10, 2), 0, 0, 0), '#ffd23f')
        for k, (x, y, z, c) in enumerate(((-26, -18, 70, '#ff5a7a'), (22, -26, 80, '#ffd23f'), (34, 14, 68, '#4ac8d8'), (-8, 24, 76, '#9be24a'), (2, -4, 96, '#b06aff'), (-36, 18, 62, '#ff9a3c'))): lam([(0, 0, 10), (x*.4, y*.5, z*.5), (x, y, z-22)], .8, '#f4f0ff', cloth()); el(x, y, z, 19, 19, 23, c, gloss()); el(x, y, z-23, 3, 3, 3, mix(c, '#000000', .2), gloss())
    def gancho():
        B(pint()).add(tr(cbox(70, 62, 34, 3), 0, 0), '#ff5fa2'); B(pint()).add(tr(cbox(64, 56, 2, .4), 0, 0, 34), '#2a1740'); C = ['#ffd23f', '#4ac8d8', '#9be24a', '#ff9a3c', '#b06aff', '#ffffff']
        for _ in range(24): x, y = RNG.uniform(-26, 26), RNG.uniform(-22, 22); c = pick(C, .04); el(x, y, 40, 8, 7, 7, c); [el(x+s*5, y-5, 45, 3, 3, 3, c) for s in (-1, 1)]
        [lam([(sx*32, sy*28, 34), (sx*32, sy*28, 82)], 2.2, '#e8eaf0') for sx in (-1, 1) for sy in (-1, 1)]; [lam([(-32, s*28, 82), (32, s*28, 82)], 2.6, '#ffd23f', pint()) for s in (-1, 1)]; [lam([(s*32, -28, 82), (s*32, 28, 82)], 2.6, '#ffd23f', pint()) for s in (-1, 1)]; lam([(-32, 2, 80), (32, 2, 80)], 2, '#c8ccd0'); lam([(8, 2, 80), (8, 2, 64)], 1.4, '#c8ccd0'); [lam([(8, 2, 64), (8+9*math.cos(a), 2+9*math.sin(a), 58), (8+5*math.cos(a), 2+5*math.sin(a), 50)], 1.5, '#e0e4e8') for a in np.arange(3)*TAU/3+.5]; B(glow(2.4)).add(tr(cbox(60, 6, 8, 1), 0, 33, 24), '#4ae0e0')
    F = [[tumbona, flotador, palmera, pato, socorro], [generador, bidones, palet, carro, cuadro], [cubiculo, reunion, servidores, descanso, pizarra], [recreativa, bolas, tarta, globos, gancho]]
    for z in range(4):
        for i, f in enumerate(F[z]): seed(1500+z*10+i); grupo(f, 290+i*164, 270+z*164)
    shoot(out, 0, 0, 1040, 860, 1.4, 40, alpha=True)
def plazas(out):   # la pieza grande que hay en el centro de cada sala, vista entera: piscina redonda, caldera, jardín interior y carrusel (base fija y plataforma que gira)
    lam = lambda p, r, c, m=None: B(m or metal(), True).add(tube(cur(p), r, 12), c); aro = lambda R, r, z, c, m=None, sq=1: B(m or pint(), True).add(tr(torus(R, r, 96, 16, sq), 0, 0, z), c)
    def piscina():
        B(gloss(), True).add(tr(cyl(112, 2, 96, .3), 0, 0, -4), '#1f8fa8')
        for r in range(8, 108, 12):
            n = int(TAU*r/12.6)
            for k in range(n): a = k*TAU/n; B(gloss()).add(tr(cbox(10.8, 10.8, .8, .3), r*math.cos(a), r*math.sin(a), -2.2, rot=a), pick(['#37b0c2', '#2a9cb4', '#4cc0cc'], .08) if (r//12+k//3) % 5 else pick(['#e8f6f4', '#9fe0dc']))
        slab(Point(0, 0).buffer(140, 48).difference(Point(0, 0).buffer(113, 48)), -4, 4, '#d3e2e4', pint(), 2); slab(Point(0, 0).buffer(121, 48).difference(Point(0, 0).buffer(110, 48)), 4, 5.4, '#4ab2ba', gloss(), .8)
        for k in range(40): a = k*TAU/40; B(gloss()).add(tr(cbox(12, 18, .8, .3), 131*math.cos(a), 131*math.sin(a), 4, rot=a), pick(['#e2eeee', '#d2e2e4'], .03) if k % 5 else '#4ab2ba')
        for a in (.9, 3.6): [lam([(142*math.cos(a+s*.08), 142*math.sin(a+s*.08), 4), (134*math.cos(a+s*.08), 134*math.sin(a+s*.08), 28), (112*math.cos(a+s*.09), 112*math.sin(a+s*.09), 24), (104*math.cos(a+s*.1), 104*math.sin(a+s*.1), 0)], 2.6, '#eef2f4') for s in (-1, 1)]; [lam([((104-k*2)*math.cos(a-.1), (104-k*2)*math.sin(a-.1), 8-k*5), ((104-k*2)*math.cos(a+.1), (104-k*2)*math.sin(a+.1), 8-k*5)], 2, '#cfd6da') for k in range(2)]
    def caldera():
        slab(Point(0, 0).buffer(112, 40), -2, 4, '#3a3d42', stone(), 2); [B(stone()).add(tr(cbox(15, 9, 5, 1), 106*math.cos(a), 106*math.sin(a), 2, rot=a+math.pi/2), pick(['#8a4e3e', '#7a4438', '#9a5a48'], .08)) for a in np.arange(40)*TAU/40]
        for a, c in ((.2, '#8a5a34'), (1.5, '#6a7078'), (2.7, '#8a5a34'), (4.0, '#6a7078'), (5.2, '#a83a26')): x, y = math.cos(a), math.sin(a); lam([(50*x, 50*y, 62), (98*x, 98*y, 60), (120*x, 120*y, 30), (124*x, 124*y, 0)], 9, c); [B(metal(), True).add(tr(torus(9.6, 2.6, 24, 8), d*x, d*y, 61, rot=a, tilt=('Y', math.pi/2)), '#c0a060') for d in (72, 92)]
        B(pint(), True).add(lathe([(78, 4), (80, 10), (78, 66), (70, 78), (40, 94), (18, 98), (0, 98)], 64), '#54412f'); [aro(R, 3.2, z, '#9a7440', metal()) for R, z in ((79.4, 14), (78.5, 62), (56, 86))]; [B(metal(), True).add(tr(ball(2.6, 8), 78*math.cos(a), 78*math.sin(a), 69), '#d0a860') for a in np.arange(36)*TAU/36]; [B(metal(), True).add(tr(ball(2.2, 8), 50*math.cos(a), 50*math.sin(a), 90), '#d0a860') for a in np.arange(20)*TAU/20]
        B(metal(), True).add(tr(cyl(19, 16, 36, 2), 0, 0, 96), '#2e3136'); B(gloss(), True).add(tr(cyl(13, 1, 30, .2), 0, 0, 112), '#0c0d10'); aro(17, 2.6, 112, '#9a7440', metal())
        for a in (.75, 2.3, 4.9): x, y = 62*math.cos(a), 62*math.sin(a); grupo(lambda: (B(metal(), True).add(tr(cyl(11, 5, 28, 1)), '#d0a860'), B(pint(), True).add(tr(cyl(8.8, 5.6, 26, .3)), '#fbf6e6'), B(pint()).add(tr(cbox(8, 1.6, .8, .1), 2, 1, 5.7, rot=a*2), '#d02a1c')), x, y, 80)
        for a in (.0, 3.4): x, y = 40*math.cos(a), 40*math.sin(a); slab(EL(x, y, 13, 13), 90, 94, '#1c1a18', metal(), .6); [B(glow(4)).add(tr(cbox(3, 20-abs(k)*3, 1, .1), x+k*5, y, 94), '#ff7a20') for k in range(-2, 3)]
        lam([(-30, -34, 92), (-30, -34, 104)], 3, '#9a7440'); aro_ = tr(torus(13, 2.6, 30, 10), -30, -34, 106); B(pint(), True).add(aro_, '#c8301e'); [lam([(-30, -34, 106), (-30+13*math.cos(a), -34+13*math.sin(a), 106)], 1.6, '#c8301e', pint()) for a in np.arange(4)*TAU/4]
    def jardin():
        slab(Point(0, 0).buffer(108, 48).difference(Point(0, 0).buffer(84, 48)), 0, 20, '#d9dde0', pint(), 2.5); n = 44
        for k in range(n): a = k*TAU/n; B(wood()).add(tr(cbox(22, 11.6, 4, 1), 97*math.cos(a), 97*math.sin(a), 20, rot=a), pick(['#c79a62', '#b98c54', '#d2a56c'], .06))
        B(soil(), True).add(tr(cyl(85, 16, 48, 1)), '#4a3626')
        for _ in range(260):
            a = RNG.uniform(0, TAU); r = 82*math.sqrt(RNG.uniform(.12, 1)); x, y = r*math.cos(a), r*math.sin(a); b = RNG.uniform(0, TAU); l = RNG.uniform(9, 17); B(leaf(), True).add(tube([(x, y, 16), (x+math.cos(b)*l*.6, y+math.sin(b)*l*.6, 27), (x+math.cos(b)*l, y+math.sin(b)*l, 20)], 3, 6, .4), pick(['#5a9a3e', '#478a3c', '#74ae4a', '#3a7a3c'], .1))
        for _ in range(30): a = RNG.uniform(0, TAU); r = RNG.uniform(56, 80); x, y = r*math.cos(a), r*math.sin(a); c = pick(['#ffffff', '#ffd23f', '#ff8ab4', '#a8b8ff']); [el(x+3.6*math.cos(q), y+3.6*math.sin(q), 28, 2.7, 2.7, 1.4, c) for q in np.arange(5)*TAU/5]; el(x, y, 29, 2, 2, 1.6, '#e8a020')
        lam([(0, 0, 14), (3, 2, 44), (-2, 0, 70)], 9, '#7a5a3c', wood()); C = [(-20, -14, 78, 34), (22, -18, 82, 32), (4, 22, 80, 36), (-4, -4, 98, 34), (34, 14, 70, 24), (-34, 18, 68, 25)]
        for x, y, z, r in C:
            el(x, y, z, r*.86, r*.86, r*.7, '#356e34', leaf())
            for _ in range(int(r*r*.34)):
                u, v = RNG.uniform(0, TAU), math.acos(RNG.uniform(-.1, 1)); d = r*RNG.uniform(.86, 1.06); X, Y, Z = x+d*math.sin(v)*math.cos(u), y+d*math.sin(v)*math.sin(u), z+d*math.cos(v)*.82; b = u+RNG.uniform(-.8, .8); B(leaf(), True).add(tube([(X, Y, Z), (X+math.cos(b)*5, Y+math.sin(b)*5, Z+1.6), (X+math.cos(b)*9, Y+math.sin(b)*9, Z-1)], 2.9, 6, .3), pick(['#6ab04a', '#54a044', '#82c258', '#3f8a40'], .1))
    def base():
        slab(Point(0, 0).buffer(134, 48), 0, 7, '#3f2466', pint(), 2); slab(Point(0, 0).buffer(126, 48), 7, 9, '#5c348e', pint(), .6)
        for k in range(36): a = k*TAU/36; B(glow(2.6), True).add(tr(ball(3.4, 10), 130*math.cos(a), 130*math.sin(a), 8), ('#ffd24a', '#5fe0e0', '#ff7ab0')[k % 3])
    def tiovivo():
        n = 16
        for k in range(n): a = k*TAU/n; b = a+TAU/n; slab(Polygon([(24*math.cos(a), 24*math.sin(a))]+[(116*math.cos(a+(b-a)*q/6), 116*math.sin(a+(b-a)*q/6)) for q in range(7)]+[(24*math.cos(b), 24*math.sin(b))]), 10, 16, '#fbeee2' if k % 2 else '#ff7d9c', pint(), .6)
        aro(116, 4, 15, '#e0b040', metal()); COL = ('#ffffff', '#4ac8d8', '#ffd23f', '#ff8a5c', '#b48aff', '#9be24a')
        for k in range(6):
            a = k*TAU/6; c = COL[k]
            def caballo():
                el(0, 0, 40, 23, 11, 11, c, gloss()); lam([(16, 0, 44), (27, 0, 54), (33, 0, 60)], 8, c, gloss()); el(39, 0, 60, 11, 5.6, 5.6, c, gloss()); [el(31, s*4, 67, 2, 1.6, 4, c, gloss()) for s in (-1, 1)]; [lam([(13*sx, s*7, 34), (sx*22, s*8, 24), (sx*28, s*8, 18)], 3, c, gloss()) for sx in (-1, 1) for s in (-1, 1)]
                lam([(10, 0, 53), (20, 0, 63), (30, 0, 69)], 3.6, '#8a4a2a' if k % 2 else '#e0b040', cloth()); lam([(-22, 0, 44), (-33, 2, 42), (-41, 0, 30)], 4, '#8a4a2a' if k % 2 else '#e0b040', cloth()); el(-2, 0, 49, 11, 9.6, 4.4, '#d02a5c', leaf()); lam([(2, 0, 14), (2, 0, 96)], 2.2, '#f0c850')
            grupo(caballo, 80*math.cos(a), 80*math.sin(a), 0, a+math.pi/2)
        B(pint(), True).add(tr(lathe([(26, 0), (26, 40), (22, 46), (22, 80), (30, 88), (8, 104), (0, 106)], 40), 0, 0, 12), '#6a3aa8'); [B(pint()).add(tr(prism([(0, -5.6), (30, -8), (30, 8), (0, 5.6)], 0, 2, .3), 0, 0, 101, rot=a, tilt=None), '#ffd23f') for a in np.arange(6)*TAU/6]; [B(metal(), True).add(tube([(20*math.cos(a), 20*math.sin(a), 104), (82*math.cos(a), 82*math.sin(a), 108)], 2.4, 8), '#e0b040') for a in np.arange(6)*TAU/6]; B(glow(2), True).add(tr(ball(8, 20), 0, 0, 118), '#ffe08a')
    for i, f in enumerate((piscina, caldera, jardin, base, tiovivo)): seed(1700+i); grupo(f, 170+(i % 3)*340, 170+(i//3)*340)
    shoot(out, 0, 0, 1040, 680, 1.4, 40, alpha=True)
if __name__ == '__main__': correr('laberinto_salas', [], {'muebles': muebles, 'suelos': suelos, 'plazas': plazas})
