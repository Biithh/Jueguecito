"""Trozos sueltos para los efectos de combate: hielo, púas, rocas, meteorito, cristales, chatarra y astillas (js/150-efectos.js). Diseño propio.
python trozos.py salida.png piezas"""
from mapa import *
mundo(1040, lambda X, Y: np.zeros(np.shape(X))); M.sol = dict(sun=3.4, elev=48, az=-128, warm=(1, .95, .85), sky=(.72, .84, 1), skyk=.95, soft=3)
def pol(x, y, a, r): return x+math.cos(a)*r, y+math.sin(a)*r
def hie(): return mat('hielo', .1, noise=.10, nscale=2.2, bump=.22, bscale=9, ao=.35, coat=.8)
def pie(): return mat('piedra', .85, noise=.28, nscale=2.6, bump=.6, bscale=16, ao=.7)
def punta(L, r, n=6, k=.28):   # cristal: prisma de n caras que se afila en la punta
    a = np.arange(n)*TAU/n; V = np.concatenate([np.c_[np.cos(a)*r*.82, np.sin(a)*r*.82, np.zeros(n)], np.c_[np.cos(a)*r, np.sin(a)*r, np.full(n, L*(1-k))], [[r*.12, 0, L]]]); return V, [[i, (i+1) % n, n+(i+1) % n, n+i] for i in range(n)]+[[n+i, n+(i+1) % n, 2*n] for i in range(n)]+[list(range(n))[::-1]]
def clava(x, y, L, r, a, inc, c, m, z=-3): B(m).add(tr(punta(L, r, 6, RNG.uniform(.25, .4)), x, y, z, rot=a+math.pi/2, tilt=('X', inc)), pick(c, .06))
def charco_hielo():   # placa de hielo con escarcha en el borde, vetas blancas y agujas en la orilla
    g = irreg(circle(0, 0, 104, 40), -12, 9, 5, 26); slab(g, 0, 5, '#4fa3cf', hie(), 2.4); slab(irreg(circle(0, 0, 78, 34), -14, 10, 8, 26), 5, 6.4, '#7cc4e6', hie(), .8)
    for i in range(7):
        a = i*TAU/7+RNG.uniform(-.2, .2); P_ = [(0, 0)]; [P_.append(pol(*P_[-1], a+RNG.uniform(-.45, .45), 19)) for _ in range(5)]; slab(LineString(P_).buffer(1.1), 6, 7.2, '#ffffff', cloth(), .1); q = P_[3]; slab(LineString([q, pol(*q, a+.8, 20), pol(*pol(*q, a+.8, 20), a+.4, 10)]).buffer(.8), 6, 7.1, '#f4fcff', cloth(), .1)
    for i in range(34): a = i*TAU/34+RNG.uniform(-.08, .08); clava(*pol(0, 0, a, RNG.uniform(86, 98)), RNG.uniform(14, 30), RNG.uniform(3.4, 6), a, RNG.uniform(.7, 1.2), ['#dff6ff', '#b4e6fa', '#8fd2f0'], hie(), 0)
def corona(cols, m, sd, n=22, R=34, L0=46, L1=84, gr=11):   # estallido de púas que salen del suelo hacia fuera
    seed(sd)
    for i in range(n): a = i*TAU/n*1.0+RNG.uniform(-.16, .16); k = i % 3; clava(*pol(0, 0, a, R*(1-.35*k)), RNG.uniform(L0, L1)*(1-.12*k), RNG.uniform(.7, 1.15)*gr, a, [1.12, .8, .45][k]+RNG.uniform(-.1, .1), cols, m)
    [clava(*pol(0, 0, RNG.uniform(0, TAU), RNG.uniform(0, 8)), 60, gr*1.1, RNG.uniform(0, TAU), .12, cols, m) for _ in range(3)]
def crater():   # suelo reventado: losas levantadas alrededor de un hoyo
    slab(irreg(circle(0, 0, 92, 40), -16, 10, 3, 24), 0, .8, '#1c1612', soil(), .2)
    P_ = [pol(0, 0, RNG.uniform(0, TAU), 14+86*math.sqrt(RNG.random())) for _ in range(46)]; borde = irreg(circle(0, 0, 106, 40), -18, 8, 6, 22); hoyo_ = irreg(circle(0, 0, 22, 14), -6, 6, 7, 12)
    for c_ in shapely.voronoi_polygons(shapely.MultiPoint(P_), extend_to=sbox(-130, -130, 130, 130)).geoms:   # pedazos irregulares, más levantados cuanto más lejos del golpe
        q = c_.intersection(borde).difference(hoyo_).buffer(-1.8)
        for p in polys(q):
            if p.area < 50: continue
            p = p.convex_hull; x, y = p.centroid.coords[0]; a = math.atan2(y, x); r = math.hypot(x, y); up = .08+.40*(r/100)**1.6+RNG.uniform(-.06, .06); pr = [((u-x)*math.cos(a)+(v-y)*math.sin(a), -(u-x)*math.sin(a)+(v-y)*math.cos(a)) for u, v in list(p.exterior.coords)[:-1]]; B(pie()).add(tr(prism(pr, -5, 5, 1.6), x, y, 5+r*.13, rot=a, tilt=('Y', -up)), pick(['#6e6258', '#7f7266', '#5c5249'], .08))
    [B(pie()).add(tr(rock(RNG.uniform(3, 8), .8), *pol(0, 0, RNG.uniform(0, TAU), RNG.uniform(60, 114)), 2, rot=RNG.uniform(0, 6)), pick(['#7f7266', '#94867a'], .08)) for _ in range(26)]
def meteoro():   # roca al rojo: costra negra con grietas de lava
    B(lava('meteo', 6.5, 1.8, crust='#1c120e'), True).add(tr(rock(46, .95), 0, 0, 40), '#fff'); [B(pie()).add(tr(rock(RNG.uniform(12, 18), .8), *pol(0, 0, a, RNG.uniform(18, 34)), 62+RNG.uniform(-8, 8), rot=a), pick(['#2c211c', '#3a2c25'], .06)) for a in np.arange(6)*TAU/6]
def piezas(out):
    HI, RO = ['#b4e2f6', '#7cc4e8', '#4a9fd0', '#98d4f0'], ['#8a7c6e', '#6e6258', '#9c8e80']
    for i, f in enumerate([charco_hielo, lambda: corona(HI, hie(), 21), lambda: corona(RO, pie(), 22, 18, 36, 44, 74, 14), crater]): seed(70+i); grupo(f, 130+i*260, 130)
    grupo(meteoro, 80, 340)
    for i in range(6): seed(90+i); B(pie()).add(tr(rock([26, 20, 16, 12, 22, 9][i], .8), 200+i*70, 320, 12, rot=i), pick(RO, .05))
    for i in range(6): seed(110+i); B(hie()).add(tr(punta(52-i*5, 11-i, 6, .4), 660+i*62, 320, 12, rot=math.pi/2, tilt=('X', math.pi/2)), HI[i % 4])
    seed(130); grupo(lambda: corona(['#c89aff', '#a06af0', '#e4ccff', '#8448d8'], mat('gema', .08, noise=.08, coat=.9, emit=.15, ao=.3), 31, 14, 14, 30, 56, 8), 230, 440)
    for i in range(5): seed(140+i); x = 380+i*66; [B(metal()).add(tr(gear_(17), x, 440, 6, rot=.3), '#9aa4b0') if i == 0 else B(metal()).add(tr(prism([(-20, -6), (4, -13), (22, -2), (9, 5), (-6, 13)], 0, 5, 1.4), x, 440, 6, rot=i*1.3), pick(['#7f8a96', '#a8b2bc', '#b8622e'], .05))]
    for i in range(5): seed(150+i); B(wood()).add(tr(prism([(-26, -4), (12, -5), (28, 0), (14, 5), (-22, 4)], 0, 7, 1), 740+i*62, 440, 6, rot=.5*i), pick(['#a87a48', '#8a6034', '#c09260'], .05))
    shoot(out, 0, 0, 1040, 520, 1.2, 40, alpha=True, expo=-.3)
def gear_(r): return prism(unary_union([circle(0, 0, r*.78, 30)]+[shapely.affinity.rotate(sbox(-r*.16, -r, r*.16, r), i*22.5, origin=(0, 0)) for i in range(8)]).difference(circle(0, 0, r*.32, 20)), 0, 6, 1)
if __name__ == '__main__': correr('trozos', [], {'piezas': piezas})
