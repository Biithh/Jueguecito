"""Pista de hielo que deja Gunter al deslizarse, vista desde arriba: hielo pulido con dos surcos de la barriga y nieve apartada a los lados. python -B pista.py salida.png → img/arte/fx-pista.webp (1440×192, con alfa; quality 86)
El juego pega las dos puntas tal cual y corta del centro lo que mida el recorrido."""
from vehiculos import *
from kit import hielo_lago
W, H = 1440, 192
def irr(y, k, sd, x0, x1, paso=14):   # borde irregular a lo largo de la pista
    X = np.arange(x0, x1+1, paso); r = np.random.default_rng(sd); n = np.convolve(r.normal(size=len(X)+4), [.25, .5, 1, .5, .25], 'valid'); return [(float(x), float(y+k*v)) for x, v in zip(X, n)]
def pieza():
    seed(12); r = lambda a, b: RNG.uniform(a, b); L = W/2-26
    fin = lambda s: [(s*(L+18*math.cos(a)), 50*math.sin(a)*-s) for a in np.linspace(-1.2, 1.2, 9)]   # puntas redondeadas
    slab(Polygon(irr(-69, 2, 3, -L, L)+[(L+14, -34), (L+20, 0), (L+14, 34)]+irr(69, 2, 4, -L, L)[::-1]+[(-L-14, 34), (-L-20, 0), (-L-14, -34)]).buffer(0), 0, 9, '#8fcdea', hielo_lago('pista', '#1b6a99', '#8fd6f2', '#f2faff'), 3)
    esc = mat('escarcha', .5, noise=.1, nscale=.2, ao=.5, coat=.4); o = B(esc, True)
    for s in (-1, 1):   # surcos de la barriga: dos rayas esmeriladas que se afinan
        for y0, w in ((20, 2.6), (30, 1.2)):
            for a, b in ((-L+30, -230), (-250, 210), (190, L-30)): P = [(a+(b-a)*q, s*(y0+3*math.sin(q*5+y0+a)), 9.6) for q in np.linspace(0, 1, 26)]; o.add(tube([(x, y, z) for x, y, z in P], w*.75, 8, .3), '#f6fcff')
    nv = mat('nievepista', .9, noise=.04, nscale=.3, bump=.25, bscale=.7, ao=.8); q = B(nv, True); N, M = 420, 16   # nieve apartada: un cordón continuo que da la vuelta, con bultos y altura desigual
    borde = []; a1 = L-8
    for i in range(N):
        t = i/N*4
        if t < 1.8: x, y, nx, ny = -a1+2*a1*t/1.8, -70, 0, -1
        elif t < 2: g = -math.pi/2+math.pi*(t-1.8)/.2; x, y, nx, ny = a1+22*math.cos(g), 70*math.sin(g), math.cos(g), math.sin(g)
        elif t < 3.8: x, y, nx, ny = a1-2*a1*(t-2)/1.8, 70, 0, 1
        else: g = math.pi/2+math.pi*(t-3.8)/.2; x, y, nx, ny = -a1+22*math.cos(g), 70*math.sin(g), math.cos(g), math.sin(g)
        borde.append((x, y, nx, ny))
    X = np.array([p[0] for p in borde]); Y = np.array([p[1] for p in borde]); fn = lambda s, d: np.asarray(fnoise(X, Y, s, d)); n1, n2, n3 = fn(.012, 5), fn(.05, 9), fn(.022, 14); V = []; F = []; col = []
    for i, (x, y, nx, ny) in enumerate(borde):
        w = 14+9*float(n1[i])+7*float(n2[i]); h = 14+9*float(n3[i])+9*float(n2[i]); de = 7*float(n3[i])
        for j in range(M+1): v = j/M*2-1; d = v*w+de; V.append((x+nx*d, y+ny*d, max(-1, h*(1-abs(v)**2.2)+1.6*math.sin(x*.21+j*.9)*(1-v*v))))
    for i in range(N):
        for j in range(M): c = i*(M+1)+j; e = ((i+1) % N)*(M+1)+j; F.append((c, e, e+1, c+1))
    q.add((np.array(V), F), '#f3f9fe'); mg = B(nv, True)
    for i in range(70): mg.add(tr(ball(r(1.6, 4), 10), r(-L, L), RNG.choice((-1, 1))*r(48, 60), 9), '#f6fbff')
    cr = mat('esquirla', .08, noise=.05, coat=1, ao=.5); k = B(cr)
    for i in range(16): k.add(tr(rock(r(3, 6), .6), r(-L, L), RNG.choice((-1, 1))*r(56, 80), r(6, 12), r(0, 6)), RNG.choice(('#bfe9fb', '#8fd0ee', '#e6f7ff')))
def hoja(out): grupo(pieza, W/2, H/2); shoot(out, 0, 0, W, H, 1, int(os.environ.get('MU', 60)), alpha=True, expo=-.75)
if __name__ == '__main__': correr('pista', [], {'hoja': hoja})
