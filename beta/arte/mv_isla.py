"""La isla del cruce de multiversos: contorno, acantilado, caminos comunes, agua que cae y grietas entre mundos (como las que se abren en el cielo)."""
from mv_piezas import *
W, H = 2600, 1700; CX, CY = 1040, 860; ST = cz.ST
CREMA = ['#d9cbb0', '#c9b99b', '#e6dac2', '#bfae90']
def celdas(Z, todo, q=6):   # reparte el suelo entre los mundos: cada punto, para el más cercano; así no quedan huecos entre ellos
    x0, y0, x1, y1 = todo.bounds; X, Y = np.meshgrid(np.arange(x0, x1+q, q), np.arange(y0, y1+q, q)); K = list(Z); D = np.stack([shapely.distance(Z[k], shapely.points(X, Y)) for k in K]); from scipy.ndimage import median_filter as mf; I = mf(D.argmin(0), 9); O = {}
    for i, k in enumerate(K):   # tiras horizontales de casillas de cada mundo
        T = []
        for r in range(I.shape[0]):
            m = np.flatnonzero(np.diff(np.r_[0, (I[r] == i).astype(int), 0])); T += [sbox(x0+a*q-q/2-.1, Y[r, 0]-q/2-.1, x0+b*q-q/2+.1, Y[r, 0]+q/2+.1) for a, b in zip(m[::2], m[1::2])]
        O[k] = unary_union(T).simplify(q*1.1).buffer(0).intersection(todo)
    return O
def arruga(L, sd, amp=7, paso=26):   # línea que se quiebra en zigzag suave
    n = max(3, int(L.length/paso)); P = []; R = __import__('random').Random(sd)
    for i in range(n+1):
        a = L.interpolate(i/n, normalized=True); b = L.interpolate(min(1, i/n+.02), normalized=True); c = L.interpolate(max(0, i/n-.02), normalized=True); d = math.hypot(b.x-c.x, b.y-c.y) or 1; o = 0 if i in (0, n) else (1 if i % 2 else -1)*R.uniform(.35, 1)*amp; P.append((a.x-(b.y-c.y)/d*o, a.y+(b.x-c.x)/d*o))
    return P
def grieta(P, w0, sd, puas=True):   # polígono de bordes afilados alrededor de una línea quebrada, con púas hacia los lados. Devuelve (hueco, púas, alma)
    R = __import__('random').Random(sd); n = len(P); A, B_, S = [], [], []
    for i, (x, y) in enumerate(P):
        a = P[max(0, i-1)]; b = P[min(n-1, i+1)]; d = math.hypot(b[0]-a[0], b[1]-a[1]) or 1; nx, ny = -(b[1]-a[1])/d, (b[0]-a[0])/d; f = min(1, i*.8, (n-1-i)*.8); w = w0*(.55+R.random()*.8)*f; A.append((x+nx*w, y+ny*w)); B_.append((x-nx*w*R.uniform(.6, 1.2), y-ny*w*R.uniform(.6, 1.2)))
        if puas and 0 < i < n-1 and R.random() < .42: s = R.choice((-1, 1)); l = w0*R.uniform(1, 2.6); t = R.uniform(-.8, .8); tx, ty = (b[0]-a[0])/d, (b[1]-a[1])/d; q = R.uniform(2.6, 5); S.append(Polygon([(x-tx*q, y-ty*q), (x+tx*q, y+ty*q), (x+nx*s*(w+l)+tx*l*t, y+ny*s*(w+l)+ty*l*t)]))
    H_ = Polygon(A+B_[::-1]).buffer(0); return H_, unary_union(S) if S else Polygon(), LineString(P)
def abre(H_, S, L, sd, z=4):   # la grieta encendida: fondo azul profundo, filo blanco, alma de luz y esquirlas de cristal flotando
    seed(sd); T = unary_union([H_, S]).buffer(0); slab(T.buffer(3.4, join_style=2), z-12, z+.8, '#6a4bff', glow(1.5), b=.2); slab(T.buffer(1.5, join_style=2), z-6, z+2, '#7fdcff', glow(3), b=.2); slab(T, z-2, z+3, '#c4f0ff', glow(2.6), b=.2)
    D = H_.buffer(-1.9, join_style=2); slab(D, z, z+4, '#2a55ff', glow(1.5), b=.2); slab(H_.buffer(-4, join_style=2), z+2, z+4.8, '#160f66', glow(1.1), b=.2); slab(LineString(arruga(L, sd, 2.6, 15)).buffer(1.05).intersection(H_), z+3, z+6, '#ffffff', glow(5), b=.2)
    cr = mat('esquirla', .06, noise=.05, ao=.15, emit=.75, coat=1); n = int(L.length/17)
    for i in range(n):
        q = L.interpolate(RNG.random(), normalized=True); a = RNG.uniform(0, TAU); d = RNG.uniform(4, 21); r = RNG.uniform(2.6, 6.4); P = Polygon([(math.cos(a+j*2.1+RNG.uniform(-.4, .4))*r*RNG.uniform(.7, 1.5), math.sin(a+j*2.1)*r*RNG.uniform(.7, 1.5)) for j in range(3)]); B(cr).add(tr(tr(prism(P, 0, 2.4, .8), tilt=('X', RNG.uniform(-.7, .7))), q.x+math.cos(a)*d, q.y+math.sin(a)*d, z+RNG.uniform(8, 30)), RNG.choice(['#8fe4ff', '#b9a2ff', '#e6fbff', '#6f8dff', '#c8f4ff']))
def contorno():   # orilla de la isla, con salientes donde caen las aguas
    rr = rrect(-62, -62, W+62, H+62, 170); e = rr.exterior; P = []
    for i in range(420): t = i/420; p = e.interpolate(t, normalized=True); q = e.interpolate((t+.002) % 1, normalized=True); d = math.hypot(q.x-p.x, q.y-p.y) or 1; n = ((q.y-p.y)/d, -(q.x-p.x)/d); w = 21*math.sin(t*TAU*6+1)+15*math.sin(t*TAU*11+2)+8*math.sin(t*TAU*29+.7)+6*math.sin(t*TAU*61); P.append((p.x+n[0]*w, p.y+n[1]*w))
    g = Polygon(P).buffer(0); g = unary_union([g if g.contains(Point(CX, CY)) else g]+[circle(a, b, 128, 40) for a, b in ((20, 20), (W-20, 20), (20, H-20), (W-20, H-20))]).buffer(30).buffer(-60).buffer(30); return g
def isla(I, aguas):   # césped, tierra, peñascos y roca que se pierde hacia abajo
    for d, z0, z1, c in [(-34, -900, -640, '#7f93b5'), (-24, -700, -430, '#7b84a0'), (-14, -500, -240, '#82798a'), (-5, -300, -90, '#8d7d78')]: slab(I.buffer(d), z0, z1, c, stone(), b=14)
    slab(I.difference(aguas), -110, -17, '#6e5a44', soil(), b=8); e = I.exterior; n = int(e.length/20); seed(31)
    for i in range(n*2):
        p = e.interpolate((i/2+RNG.uniform(-.3, .3))/n, normalized=True); a = math.atan2(p.y-H/2, (p.x-W/2)*.65); d = RNG.uniform(-10, 40) if i % 2 else RNG.uniform(-8, 8)
        q = Point(p.x+math.cos(a)*d, p.y+math.sin(a)*d)
        if aguas.buffer(4).contains(q): continue
        B(stone()).add(tr(rock(RNG.uniform(15, 34) if d > 6 else RNG.uniform(11, 21), .86), q.x, q.y, -22-max(0, d)*6), mix(lin('#94836f'), lin('#7c8bb0'), min(1, max(0, d/40)))*RNG.uniform(.85, 1.12))
def orla(I, dentro, aguas):   # jardín exterior y murete que marca por dónde no se pasa
    f = I.buffer(-9).difference(dentro.buffer(-6)).difference(aguas.buffer(5)); lawn(f, -9, dens=.08, cols=('#5fae45', '#9ad85c', '#4a9a3f'), base='#4a7c34'); seed(33)
    for i in range(130):
        p = I.exterior.interpolate(RNG.random(), normalized=True); a = math.atan2(p.y-H/2, (p.x-W/2)*.65); d = RNG.uniform(16, 60); q = Point(p.x-math.cos(a)*d, p.y-math.sin(a)*d)
        if f.buffer(-11).contains(q) and not aguas.buffer(18).contains(q): bush(q.x, q.y, RNG.uniform(8, 16), -11, leafs=5, dens=.09, flowers=((RNG.choice([['#ffd35c', '#fff'], ['#ff8ad0', '#fff'], ['#8fdcff', '#fff']]), .1) if i % 3 == 0 else None))
    m = rrect(33, 33, W-33, H-33, 40).difference(rrect(51, 51, W-51, H-51, 26)).difference(aguas.buffer(9)); slab(m, -14, 8, '#8f8168', stone(), b=1); curb(rrect(33, 33, W-33, H-33, 40).difference(aguas.buffer(9)), 18, 4, 18, CREMA, 36)
    seed(34)
    for i in range(34):   # cristales de grieta que han brotado en el murete
        p = rrect(42, 42, W-42, H-42, 34).exterior.interpolate((i+RNG.uniform(.1, .9))/34, normalized=True)
        if aguas.buffer(20).contains(p): continue
        for j in range(RNG.randint(2, 4)): r = RNG.uniform(4, 8); l = r*RNG.uniform(3, 5); a = RNG.uniform(0, TAU); B(mat('esquirla', .06, noise=.05, ao=.15, emit=.75, coat=1)).add(tr(tr(tr(lathe([(r*.7, 0), (r, l*.25), (r*.8, l*.7), (.3, l)], 6), tilt=('Y', RNG.uniform(.3, .9))), rot=a), p.x+math.cos(a)*6, p.y+math.sin(a)*6, 14), RNG.choice(['#7fdcff', '#a58bff', '#5f7dff', '#d5f6ff']))
def salto(x, y, ang, w, c0='#4fb4d8', c1='#f3fcff', m=None, L=104):   # lámina que se curva sobre el borde y cae abriéndose, en la dirección `ang`
    n, mm = 26, 40; V, F, C = [], [], []; ca, sa = math.cos(ang), math.sin(ang)
    for j in range(mm):
        t = j/(mm-1); u0 = L*(1-(1-t)**1.7); z = -4-(t**1.9)*560; w_ = w+w*.75*t
        for i in range(n): u = i/(n-1)*2-1; e = .5+.5*math.sin(u*13+2*math.sin(u*5)); a = u0+3.5*e*(1-t)+4*math.sin(u*9)*t; b = u*w_+3*math.sin(t*9+u*4)*t; V.append((x+ca*a-sa*b, y+sa*a+ca*b, z+5*e)); k = min(1, .28+.5*e+.45*t+.5*abs(u)**6); C.append(lin(c0)*(1-k)+lin(c1)*k)
    for j in range(mm-1): F += [[j*n+i, (j+1)*n+i, (j+1)*n+i+1, j*n+i+1] for i in range(n-1)]
    B(m or mat('salto', .25, noise=.05, ao=.1, coat=.5), True).add((np.array(V), F), np.array(C)); seed(int(x+y))
    for i in range(16): t = RNG.random(); q = RNG.choice([-1, 1]); a, b = -6+t*L*.8, q*(w+16+w*.7*t+RNG.uniform(0, 12)); B(stone()).add(tr(rock(RNG.uniform(12, 24), .9), x+ca*a-sa*b, y+sa*a+ca*b, -26-t*440), mix(lin('#8d7d6c'), lin('#7c8bb0'), t)*RNG.uniform(.85, 1.1))
