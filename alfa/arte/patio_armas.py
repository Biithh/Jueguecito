"""Zona de pruebas de la base: patio de armas. Tarimas redondas bajo los muñecos, dos calles de tiro de ladrillo con galones, puesto de curas con estera y botiquín,
pendones en la empalizada, matas en los rincones y arena rastrillada. Lo llama ciudadela.py; gasta su propio azar y devuelve el que había."""
from kit import *
import kit, random
from mapa import irreg
D4 = [(2060, 670), (2190, 650), (2320, 650), (2450, 670)]
def poner(A, fuente):
    e0, n0 = RNG.getstate(), kit.NR; seed(515); _todo(A, fuente); RNG.setstate(e0); kit.NR = n0
def _pol(x, y, a, r): return x+math.cos(a)*r, y+math.sin(a)*r
def tarima(x, y, sd):   # disco de tablones con aro de hierro y una diana pintada, ya comida por los golpes
    R = random.Random(sd); d = circle(x, y, 37, 48); a = R.uniform(-.3, .3)
    for k in range(-4, 5):
        t = shapely.affinity.rotate(sbox(x-40, y+k*8.6-4.1, x+40, y+k*8.6+4.1), a, origin=(x, y), use_radians=True).intersection(d.buffer(-2))
        for p in polys(t): p.area > 20 and B(wood()).add(prism(p, -3, 1.6+R.uniform(-.3, .3), .9), jit(R.choice(['#a8733f', '#96653a', '#b9824a']), .06))
    B(metal(), True).add(tr(torus(37.5, 2.4, 60, 8), x, y, 1), '#5d6068'); [B(metal(), True).add(tr(cyl(1.7, 1.4, 8, .4), *_pol(x, y, q*TAU/8, 37.5), 2.6), '#c0c4cc') for q in range(8)]
    for r0, r1, c in ((25, 31, '#d2452f'), (13, 19, '#f3ead6')):   # la pintura, a trozos
        for q in range(26): b0 = q*TAU/26; R.random() < .86 and slab(Polygon([_pol(x, y, u, r1+R.uniform(-.7, .5)) for u in np.linspace(b0, b0+TAU/26, 4)]+[_pol(x, y, u, r0+R.uniform(-.5, .7)) for u in np.linspace(b0+TAU/26, b0, 4)]), 1, 2.6, c, cloth(), .1)
def calle(x0, x1, y, s, c1, sd):   # calle de tiro: ladrillo a espiga hundido en la arena, encintado de piedra y galones hacia donde vuela la bala
    R = random.Random(sd); reg = irreg(sbox(x0, y-19, x1, y+19), -3, 3, sd, 26, 6); u = x0-20
    for k in range(4):   # cuatro hiladas trabadas a matajunta, con algún ladrillo que falta y otro cambiado
        v = u+(k % 2)*13
        while v < x1+20:
            q = shapely.affinity.rotate(sbox(v+.9, y-19+k*9.6+.8, v+25.1, y-19+k*9.6+8.8), R.uniform(-.025, .025)).intersection(reg)
            for p in polys(q) if not q.is_empty else []: p.area > 30 and R.random() < .955 and B(stone()).add(prism(p, -5, -.2+R.uniform(-.8, .6), 1.3), jit(R.choice(['#b5613c', '#a45333', '#c2714a', '#9a4d33', '#b86a48', '#a45333', '#c9a07a']), .08))
            v += 26
    for s_ in (-1, 1):
        v = x0+4
        while v < x1-10: w = R.uniform(24, 38); R.random() < .95 and B(stone()).add(tr(cbox(min(w, x1-v)-2, 7.4, 6, 1.8), v+w/2, y+s_*21.5+R.uniform(-.8, .8), -4, rot=R.uniform(-.04, .04)), jit('#cfc3a8', .06)); v += w
    for q in np.arange(x0+62, x1-40, 92): slab(Polygon([(q+s*a, y+b) for a, b in ((-9, -11), (0, -11), (9, 0), (0, 11), (-9, 11), (0, 0))]), -.4, .9, c1, cloth(), .15)
def pendon(x, y, a, c, c2, sd):   # asta en la empalizada con un gallardete que ondea hacia dentro
    R = random.Random(sd); B(wood(), True).add(tr(cyl(2.8, 96, 12, .6), x, y), '#6b4426'); B(gold(), True).add(tr(lathe([(3.4, 0), (4.6, 3), (2.6, 7), (.3, 13)], 14), x, y, 95), '#e8b84a'); n = 13; V, F, C = [], [], []
    for i in range(n):
        t = i/(n-1); w = 13*(1-t*.82); o = 4*math.sin(t*6.5+sd)*t; z = 86-10*t+3*math.sin(t*7+sd*2); cx, cy = x+math.cos(a)*(3+t*48)-math.sin(a)*o, y+math.sin(a)*(3+t*48)+math.cos(a)*o
        for s in (-1, 1): V.append((cx-math.sin(a)*w*s, cy+math.cos(a)*w*s, z+s*1.4)); C.append(lin(c2 if i in (3, 4) else c))
    for i in range(n-1): F.append([i*2, i*2+1, i*2+3, i*2+2][::-1])
    B(cloth(), True).add((np.array(V), F), np.array(C)*(1 if 1 else 1))
def curas(x0, y0, x1, y1):   # estera tejida a franjas, dos cruces en su disco, botiquín, vendas y macetas de hierbas
    m = rrect(x0, y0, x1, y1, 14); slab(m, -3, .6, '#e9e2cd', cloth(), .6); k = 0
    for u in np.arange(x0+5, x1-6, 9.5): slab(sbox(u, y0+4, u+4.6, y1-4), .4, 1, '#cfe0ee' if k % 2 else '#dde8ea', cloth(), .05); k += 1
    slab(m.buffer(-3).difference(m.buffer(-10)), .8, 1.7, '#2f6fb5', cloth(), .2); slab(m.buffer(-13).difference(m.buffer(-15)), .8, 1.7, '#2f6fb5', cloth(), .1)
    for s in (-1, 1):
        for v in np.arange(y0+8, y1-6, 5): B(cloth(), True).add(tube([(x0-1 if s < 0 else x1+1, v, 0), ((x0-9 if s < 0 else x1+9), v+RNG.uniform(-2, 2), -1)], .9, 5), '#e9e2cd')
    for cx in (2200, 2340):
        slab(circle(cx, 1010, 33, 50), .8, 2, '#2f6fb5', cloth(), .3); slab(circle(cx, 1010, 29.5, 50), 1.6, 2.6, '#f7f4ea', cloth(), .2); slab(unary_union([sbox(cx-21, 1003.4, cx+21, 1016.6), sbox(cx-6.6, 989, cx+6.6, 1031)]), 2.2, 3.2, '#2f9a58', cloth(), .2)
    x, y = 2270, 1010   # botiquín abierto
    B(wood()).add(prism(sbox(x-19, y-13, x+19, y+13).difference(sbox(x-16, y-10, x+16, y+10)), 0, 16, 1), '#f0ece0'); slab(sbox(x-16, y-10, x+16, y+10), 2, 5, '#c9b48a', cloth(), .1); B(wood()).add(tr(cbox(38, 24, 3, 1), x, y-25, 5), '#f0ece0'); slab(unary_union([sbox(x-8, y-27.5, x+8, y-22.5), sbox(x-2.5, y-33, x+2.5, y-17)]), 8, 9, '#2f9a58', cloth(), .1)
    for i, c in enumerate(('#d8392f', '#3f8f5a', '#3a7ac0', '#e8b84a')): B(gloss(), True).add(tr(lathe([(3, 0), (3.2, 7), (1.4, 9), (1.4, 12)], 12), x-11+i*5.6, y-4, 5), c); B(wood(), True).add(tr(cyl(1.7, 2.4, 8, .4), x-11+i*5.6, y-4, 16.6), '#a8733f')
    [B(cloth(), True).add(tr(cyl(4, 6, 16, 1.4), x-9+i*9, y+5, 5), '#fbf8f0') for i in range(3)]
    for px, py in ((x0-24, y0+14), (x1+26, y0+14)): pot(px, py, 10, None); bush(px, py, 12, 14, leafs=4, flowers=(['#c9a6ff', '#ffffff'], .2))
def _todo(A, fuente):
    [tarima(x, y, 40+i) for i, (x, y) in enumerate(D4)]; calle(2036, 2536, 810, 1, '#f3e2b8', 61); calle(1976, 2470, 900, -1, '#f3e2b8', 62); curas(2148, 952, 2392, 1068)
    P = [('#c22f34', '#f2c24e'), ('#2f62b8', '#f3ead6'), ('#3f8f5a', '#f2c24e'), ('#6d4fb8', '#f3ead6')]
    for i, x in enumerate((2090, 2212, 2346, 2436)): pendon(x, A[1]+4, math.pi/2-.22, *P[i % 4], 70+i)
    for i, y in enumerate((660, 780, 900, 1020)): pendon(A[2]-8, y, math.pi-.3, *P[(i+2) % 4], 80+i)
    for i in range(34):   # matas de hierba y florecillas al pie de la empalizada
        s = i % 3; x, y = (RNG.uniform(A[0]+20, A[2]-30), A[1]+19+RNG.uniform(0, 7)) if s == 0 else (A[2]-25-RNG.uniform(0, 7), RNG.uniform(A[1]+90, A[3]-60)) if s == 1 else (RNG.uniform(A[0]+60, A[2]-60), A[3]-21-RNG.uniform(0, 5)); r = RNG.uniform(6, 12)
        [B(leaf(), True).add(tube([(x+RNG.uniform(-r, r)*.5, y+RNG.uniform(-r, r)*.4, -2), (x+RNG.uniform(-r, r), y+RNG.uniform(-r, r)*.8, RNG.uniform(6, 13))], 1.3, 5, .2), jit(RNG.choice(['#6f9a3a', '#8db54a', '#557f30', '#a9b84e']), .08)) for _ in range(15)]
        if i % 4 == 0: flower(x+2, y, 11, 3.4, RNG.choice(['#ffd84a', '#ffffff', '#ff8ab0']), n=6)
    for px, py, r in ((1984, 584, 15), (2528, 1078, 13), (2530, 700, 12), (1990, 1078, 12)): [B(stone()).add(tr(rock(r*RNG.uniform(.4, 1), .7), px+RNG.uniform(-r, r), py+RNG.uniform(-r, r)*.8, -3, rot=RNG.uniform(0, 6)), pick(['#b7a688', '#a4967c', '#c9b99a'], .06)) for _ in range(5)]
    if os.environ.get('ARENA_NEVADA'): nevado(A)
def nevado(A):   # la misma arena en Navidad: ventisqueros contra los troncos, gorros de nieve en postes, cajas y paja, y corros a medio derretir
    n = mat('nieve_a', .6, noise=.03, nscale=9, bump=.35, bscale=34); x0, y0, x1, y1 = A; R = random.Random(9)
    def cant(X, Y):
        b = np.minimum(np.minimum(Y-y0-6, y1-6-Y), x1-8-X); w = 26+30*(.5+.5*np.clip(gnoise(X, Y, .016, 21, 2)*2.2, -1, 1)); esq = np.exp(-(np.hypot(X-x0-40, Y-y0-46)/95)**2)*.9+np.exp(-(np.hypot(X-x1+40, Y-y1+60)/80)**2)*.6
        q = 1-b/w+esq*.6; c = (gnoise(X, Y, .02, 33, 3)-.13)*3.2; lib = np.ones_like(X)
        for px, py in D4+[(2060, 1072), (2460, 1074)]: lib = np.minimum(lib, np.clip((np.hypot(X-px, Y-py)-46)/16, 0, 1))
        for a0, b0, a1, b1 in ((2030, 784, 2545, 836), (1968, 874, 2478, 926), (2110, 938, 2432, 1100), (2110, 690, 2400, 745), (2015, 1020, 2140, 1100), (2150, 848, 2360, 870)): dd = np.hypot(np.maximum(np.maximum(a0-X, X-a1), 0), np.maximum(np.maximum(b0-Y, Y-b1), 0)); lib = np.minimum(lib, np.clip(dd/18, 0, 1))
        return np.maximum(q, np.minimum(c, .5))-(1-lib)*1.6
    hf = lambda X, Y: -8.5+18*np.clip(cant(X, Y)+.1, 0, 1.1)**.5+1.3*gnoise(X, Y, .06, 5, 2)*np.clip(cant(X, Y)*4, 0, 1)
    terrain(x0+6, y0+6, x1-8, y1-6, 1.7, hf, lambda X, Y, Z: np.clip(1-np.clip((3-Z)/7, 0, 1), 0, 1)[..., None]*lin('#e2e9f6')+np.clip((3-Z)/7, 0, 1)[..., None]*lin('#c3d4ec'), n, smooth=True, mask=lambda X, Y: cant(X, Y) > -.1)
    for a, b in [((x0+4, y0+4), (x1-6, y0+4)), ((x1-8, y0+4), (x1-8, y1-4)), ((x1-6, y1-6), (x0+4, y1-6))]:
        k = round(math.hypot(b[0]-a[0], b[1]-a[1])/16)
        for i in range(k): t = (i+.5)/k; r = R.uniform(7.4, 9.6); R.random() < .93 and B(n, True).add(tr(ball(r, 14), a[0]+(b[0]-a[0])*t+R.uniform(-1, 1), a[1]+(b[1]-a[1])*t+R.uniform(-1, 1), 67+R.uniform(-1.5, 2), s=(1, 1, .95)), '#e3eaf6')
    def gorro(x, y, w, d, z, rot, h=7): B(n, True).add(tr(cbox(w, d, h, min(h, w, d)*.48), x, y, z, rot=rot), '#e3eaf6'); [B(n, True).add(tr(ball(R.uniform(4, 7), 12), x+R.uniform(-w, w)*.32, y+R.uniform(-d, d)*.32, z+h*.7, s=(1, 1, .5)), '#e6edf8') for _ in range(4)]
    for x, y, r in [(2016, 604, .1), (2050, 602, -.1), (2014, 640, .3), (2506, 604, 0), (2472, 602, .2), (2508, 640, -.2)]: gorro(x+R.uniform(-2, 2), y+R.uniform(-2, 2), R.uniform(24, 31), R.uniform(24, 31), 33, r)
    for x, y, r in [(2130, 596, 0), (2180, 594, .15), (2380, 596, -.1)]: gorro(x, y, 34, 17, 23, r)
    gorro(2280, 588, 100, 5, 40, 0, 4)
    for x in (2170, 2214, 2380, 2424): B(n, True).add(tr(ball(9, 14), x-1, 1111, 12, s=(1.4, .5, .5)), '#e3eaf6')
    for x, y in ((2124, 966), (2418, 966)): [B(n, True).add(tr(ball(R.uniform(3, 5.4), 10), x+R.uniform(-7, 7), y+R.uniform(-7, 7), 24, s=(1, 1, .6)), '#e3eaf6') for _ in range(5)]
