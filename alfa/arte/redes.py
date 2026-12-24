"""Equipo del Depredador visto desde arriba, en celdas de 256: malla de cable de acero abierta en el suelo (radio 118) y disco de cuchillas (radio 110). Diseño propio. python redes.py salida.png piezas"""
from vehiculos import *
def acero(): return mat('aceroR', .3, metal=.85, noise=.16, nscale=.2, ao=.5)
def malla():
    N, R = 8, 112; V = [(math.cos(i*TAU/N+.2)*R, math.sin(i*TAU/N+.2)*R) for i in range(N)]; O = Polygon(V); paso = 21; f = {}
    def nudo(i, j):   # rejilla en rombo, algo caída y torcida
        if (i, j) not in f:
            x, y = (i-j)*paso*.72, (i+j)*paso*.72; r = math.hypot(x, y); f[i, j] = (x+RNG.uniform(-3.4, 3.4)*(1-r/200), y+RNG.uniform(-3.4, 3.4)*(1-r/200), 3+3.4*RNG.random()+5*max(0, 1-r/40))
        return f[i, j]
    def dentro(p): return O.contains(shapely.geometry.Point(p[0], p[1]))
    def borde_(p, q):   # hasta el cabo del borde
        s = shapely.geometry.LineString([p[:2], q[:2]]).intersection(O.exterior); return (s.x, s.y, 4) if hasattr(s, 'x') else None
    for i in range(-9, 10):
        for j in range(-9, 10):
            a = nudo(i, j)
            for b in (nudo(i+1, j), nudo(i, j+1)):
                A, B_ = dentro(a), dentro(b)
                if not A and not B_: continue
                p, q = (a if A else borde_(a, b)), (b if B_ else borde_(a, b))
                if not p or not q: continue
                m = ((p[0]+q[0])/2+RNG.uniform(-1.4, 1.4), (p[1]+q[1])/2+RNG.uniform(-1.4, 1.4), min(p[2], q[2])-1.4); B(acero(), True).add(tube([p, m, q], .95, 8), RNG.choice(['#8e97a3', '#a9b2bd', '#79828e']))
            if dentro(a): B(acero(), True).add(tr(ball(2.1, 12), *a), '#5b6470')
    pts = [(x, y, 5+RNG.uniform(-.6, .6)) for (ax, ay), (bx, by) in zip(V, V[1:]+V[:1]) for k in np.linspace(0, 1, 7)[:-1] for x, y in [((ax+(bx-ax)*k)*(1-.05*math.sin(k*math.pi)), (ay+(by-ay)*k)*(1-.05*math.sin(k*math.pi)))]]
    for s, c in ((1.4, '#4a525d'), (-1.4, '#6d7783')): B(acero(), True).add(tube([(x*(1+s/120), y*(1+s/120), z) for x, y, z in pts+pts[:1]], 1.5, 10), c)   # cabo doble del borde
    for i, (x, y) in enumerate(V):   # pesos de bronce con garra
        def peso(): B(mat('bronceR', .34, metal=.8, noise=.2, nscale=.15, ao=.6), True).add(tr(lathe([(0, 0), (7.4, 0), (8, 2.5), (6.6, 8), (3.4, 11), (0, 11.4)], 24), 0, 0, 1), '#9a6a34'); [B(acero()).add(tr(prism(Polygon([(5, -2.4), (14.5, -.6), (14.5, .6), (5, 2.4)]), 1, 4.4, .8), 0, 0, 0, a), '#c6ced8') for a in (-.6, 0, .6)]; B(glow(4), True).add(tr(ball(2, 14), 0, 0, 12), '#ff5a3a')
        grupo(peso, x*1.01, y*1.01, 0, i*TAU/N+.2)
def disco():
    P_ = []
    for k in range(6):
        for u, r in ((0, 78), (.18, 86), (.42, 100), (.62, 109), (.74, 110), (.80, 92), (.9, 80)): a = (k+u)*TAU/6; P_.append((math.cos(a)*r, math.sin(a)*r))
    D = Polygon(P_).buffer(0).difference(shapely.geometry.Point(0, 0).buffer(24)); D = D.difference(unary_union([shapely.geometry.Point(math.cos(k*TAU/6+.35)*62, math.sin(k*TAU/6+.35)*62).buffer(9) for k in range(6)]))
    slab(D, 0, 4, '#e6edf5', acero(), 1.6); I = D.buffer(-8).buffer(1); [slab(p, 3.4, 10, '#4b5563', acero(), 3) for p in (I.geoms if hasattr(I, 'geoms') else [I])]
    for k in range(6): B(acero(), True).add(tube([(math.cos(k*TAU/6+a)*r, math.sin(k*TAU/6+a)*r, 10.6) for a, r in ((.1, 54), (.34, 76), (.56, 92), (.68, 98))], 1.2, 8), '#c9d3de')
    slab(shapely.geometry.Point(0, 0).buffer(50, 60).difference(shapely.geometry.Point(0, 0).buffer(24, 40)), 8, 15, '#7d5a30', mat('bronceR', .34, metal=.8, noise=.2, nscale=.15, ao=.6), 2.4)
    B(glow(3), True).add(tube([(math.cos(a)*37, math.sin(a)*37, 15.2) for a in np.linspace(0, TAU, 49)], 1.3, 8), '#ff5a3a')
    for k in range(6): grupo(lambda: (pr([(24, -5), (50, -3), (50, 3), (24, 5)], 14, 18, '#4c535e', acero(), 1.2), B(acero(), True).add(tr(ball(3, 14), 44, 0, 17), '#d3dae2')), rot=k*TAU/6)
def piezas(out):
    for i, f in enumerate((malla, disco)): seed(61+i); grupo(f, 128+i*256, 128)
    shoot(out, 0, 0, 512, 256, float(os.environ.get('ESC', 2)), int(os.environ.get('MU', 40)), alpha=True, expo=-.1)
if __name__ == '__main__': correr('redes', [], {'piezas': piezas})
