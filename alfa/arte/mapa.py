"""Piezas comunes de los mapas de exterior: relieve, agua, caminos, vegetación, casas y muebles que se apoyan en el terreno.
Cada mapa hace `from mapa import *`, define su relieve con `mundo(ancho, hf)` y termina con `correr('nombre', [funciones…], suelo)`."""
from kit import *
import kit
class M: W = 3200; H = 3200; hf = None; hoyos = []; hondo = 44; CAM = []; sol = {}
def mundo(W, hf, H=None): M.W, M.H, M.hf = W, H or W, hf
def sm(t): t = np.clip(t, 0, 1); return t*t*(3-2*t)
def gz(x, y): return float(M.hf(np.array([float(x)]), np.array([float(y)]))[0])
def P(x, y): return x, y, gz(x, y)
def suave(L, k=14):   # curva suave por los puntos (Catmull-Rom)
    p = np.array(L.coords if hasattr(L, 'coords') else L, float); p = np.vstack([2*p[0]-p[1], p, 2*p[-1]-p[-2]]); o = []
    for i in range(1, len(p)-2):
        for t in np.linspace(0, 1, k, endpoint=False): o.append(.5*((2*p[i])+(-p[i-1]+p[i+1])*t+(2*p[i-1]-5*p[i]+4*p[i+1]-p[i+2])*t*t+(-p[i-1]+3*p[i]-3*p[i+1]+p[i+2])*t**3))
    return LineString(o+[p[-2]])
def irreg(p, a, b, sd, paso=34, r=9):   # contorno natural: cada punto se desplaza entre a y b hacia fuera
    c = np.array(p.exterior.segmentize(paso).coords[:-1]); q = np.array(p.centroid.coords[0]); d = np.roll(c, -1, 0)-np.roll(c, 1, 0); d /= np.maximum(np.linalg.norm(d, axis=1, keepdims=True), 1e-6); n = np.c_[d[:, 1], -d[:, 0]]; n *= np.sign(np.sum(n*(c-q), 1))[:, None]; R = random.Random(sd); o = np.array([R.uniform(a, b) for _ in c]); o = (o+np.roll(o, 1)*.6+np.roll(o, -1)*.6)/2.2; return Polygon(c+n*o[:, None]).buffer(-r).buffer(r*2).buffer(-r)
def sector(x, y, r0, r1, a0, a1, n=40): t = np.linspace(a0, a1, n); return Polygon([(x+math.cos(a)*r1, y+math.sin(a)*r1) for a in t]+[(x+math.cos(a)*r0, y+math.sin(a)*r0) for a in t[::-1]])
def hoyo(r): M.hoyos.append(r); shapely.prepare(r)
def suelo(cf, step=5, m=None):   # el terreno entero, hundido donde hay agua
    def hf(X, Y):
        h = M.hf(X, Y)
        for r in M.hoyos: h = np.where(shapely.contains_xy(r, X, Y), -M.hondo, h)
        return h
    terrain(-20, -20, M.W+20, M.H+20, step, hf, cf, m or mat('suelo', .85, noise=.12, nscale=3, bump=.35, bscale=18, ao=.35), smooth=True)
def briznas(reg, dens, c, H=(5, 11), w=2.5):   # hierba: c = (oscuro, claro, contraste)
    X, Y = pts_in(reg, int(reg.area*dens)); n = len(X); z = M.hf(X, Y); h = NR.uniform(*H, n)*(1+.25*wob(X, Y, .02, 1)); a = NR.uniform(0, TAU, n); lean = NR.uniform(.35, 1, n)*h; w = w*NR.uniform(.7, 1.3, n); ca, sa = np.cos(a), np.sin(a); V = np.empty((n, 3, 3)); V[:, 0] = np.c_[X-sa*w, Y+ca*w, z]; V[:, 1] = np.c_[X+sa*w, Y-ca*w, z]; V[:, 2] = np.c_[X+ca*lean, Y+sa*lean, z+h]
    c = [lin(q) for q in c]; t = np.clip(.5+.77*fnoise(X, Y, .005, 71)+NR.normal(0, .2, n), 0, 1)[:, None]; C = c[0]*(1-t)+c[1]*t; C = np.where((NR.random(n) < .22)[:, None], c[2], C)*NR.uniform(.85, 1.15, n)[:, None]; C3 = np.repeat(C, 3, 0); C3[0::3] *= .7; C3[1::3] *= .7; nz = np.repeat(np.c_[ca*.35, sa*.35, np.ones(n)], 3, 0); nz /= np.linalg.norm(nz, axis=1, keepdims=True); B(leaf(), True).add((V.reshape(-1, 3), np.arange(3*n), np.full(n, 3)), C3, normals=nz)
def matas(X, Y, s, verdes, petalos=None, k=9, kp=6, alto=1):   # miles de plantas a la vez: k hojas y kp pétalos por planta
    X, Y = np.asarray(X, float), np.asarray(Y, float); n = len(X); z = M.hf(X, Y); s = np.broadcast_to(s, n)*NR.uniform(.8, 1.2, n)
    for m, cols, h0, h1, L, W2, up in [(k, verdes, 0, .55, 1.0, .3, .3)]+([(kp, petalos, .6, .85, .62, .3, .75)] if petalos else []):
        q = np.repeat(np.arange(n), m); a = NR.uniform(0, TAU, n*m); S = s[q]; ca, sa = np.cos(a), np.sin(a); d = NR.uniform(0, .45, n*m)*S; x0, y0 = X[q]+ca*d, Y[q]+sa*d; zz = z[q]+S*alto*(h0+NR.uniform(0, h1-h0+.2, n*m)); ln = S*L*NR.uniform(.7, 1.1, n*m); w = ln*W2; V = np.empty((n*m, 4, 3))
        V[:, 0] = np.c_[x0, y0, zz]; V[:, 1] = np.c_[x0+ca*ln*.55-sa*w, y0+sa*ln*.55+ca*w, zz+ln*.32]; V[:, 2] = np.c_[x0+ca*ln, y0+sa*ln, zz+ln*.18]; V[:, 3] = np.c_[x0+ca*ln*.55+sa*w, y0+sa*ln*.55-ca*w, zz+ln*.32]
        pal = np.array([lin(c) for c in cols]); C = pal[NR.integers(0, len(pal), n*m)]*NR.uniform(.86, 1.14, n*m)[:, None]; N = np.repeat(np.c_[ca*(1-up), sa*(1-up), np.ones(n*m)], 4, 0); N /= np.linalg.norm(N, axis=1, keepdims=True); I = np.arange(4*n*m).reshape(-1, 4)[:, ::-1].ravel(); B(leaf(), True).add((V.reshape(-1, 3), I, np.full(n*m, 4)), np.repeat(C, 4, 0), normals=N)
def flores(x, y, n, R, cols, s=(4, 6), libre=None):
    for _ in range(n):
        a, b = x+RNG.gauss(0, R), y+RNG.gauss(0, R*.75)
        if libre is None or not libre.contains(Point(a, b)): flower(a, b, gz(a, b)+7, RNG.uniform(*s), RNG.choice(cols))
def rocas(lista, cols, choca=True, k=.75):
    for x, y, s in lista: B(stone()).add(tr(rock(s, k), x, y, gz(x, y)+s*.22, rot=RNG.uniform(0, 6)), pick(cols, .09)); sol(x, y, s*.95) if choca and s > 11 else None
def libre(reg, X, Y): return ~shapely.contains_xy(reg, X, Y)
def camino(L, w, cols, rows=5, z=3, kk=.1, Lx=26, borde=None, falta=0, fuera=None, corte=None, piedra=(7, 10), sep=34):   # calzada de ladrillo o losa que sigue la curva; `fuera`: región que no pisa (así un ramal muere en el borde del camino principal), `corte`: región sin piedras de borde
    n = int(L.length/Lx); wr = w/rows; M.CAM.append(L.buffer(w/2+5))
    for r in range(rows):
        d = -w/2+wr*(r+.5)
        for i in range(n):
            if RNG.random() < falta: continue
            a, b = (i+(r % 2)*.5)*Lx+1.2, (i+1+(r % 2)*.5)*Lx-1.2
            if b > L.length: continue
            q = []
            for t in (a, b): p, p2 = L.interpolate(t-1 if t+1 > L.length else t), L.interpolate(min(t+1, L.length)); p0 = L.interpolate(t); ux, uy = p2.x-p.x, p2.y-p.y; l = math.hypot(ux, uy) or 1; q.append((p0.x, p0.y, -uy/l, ux/l))
            k = wr/2-1.1; m = Polygon([(q[0][0]+q[0][2]*(d-k), q[0][1]+q[0][3]*(d-k)), (q[1][0]+q[1][2]*(d-k), q[1][1]+q[1][3]*(d-k)), (q[1][0]+q[1][2]*(d+k), q[1][1]+q[1][3]*(d+k)), (q[0][0]+q[0][2]*(d+k), q[0][1]+q[0][3]*(d+k))])
            if not m.is_valid or m.area < 20: continue
            if fuera is not None:
                m = m.difference(fuera)
                if m.is_empty or m.geom_type != 'Polygon' or m.area < 40: continue
            zz = gz(m.centroid.x, m.centroid.y)+z+RNG.uniform(-.8, .8); B(stone()).add(prism(m, zz-7, zz, 1.6), pick(cols, kk))
    if borde:
        for sd in (-1, 1):
            e = L.parallel_offset(w/2+5, 'left' if sd > 0 else 'right'); e = e if e.geom_type == 'LineString' else max(e.geoms, key=lambda g: g.length)
            for i in range(int(e.length/sep)):
                p = e.interpolate((i+.5)*sep+RNG.uniform(-5, 5))
                if (fuera is None or not fuera.buffer(5).contains(p)) and (corte is None or not corte.contains(p)): B(stone()).add(tr(rock(RNG.uniform(*piedra), .38), p.x, p.y, gz(p.x, p.y), rot=RNG.uniform(0, 6)), pick(borde, .1))
def lago(reg, m, tipo, z=-9, orilla=None, corte=17, dentro=None, prof=26, puentes=None, s=(6, 13)):   # agua con orilla de piedras; corta el paso salvo si corte=0
    hoyo(reg); pool(reg.buffer(5), z, m, prof); q = reg.buffer(-8); q = q.difference(puentes) if puentes is not None else q; poza(q, tipo)
    for r in polys(reg):
        for ring in (r.exterior, *r.interiors):
            for i in range(int(ring.length/20) if orilla else 0):
                p = ring.interpolate(i*20+RNG.uniform(-5, 5))
                if puentes is None or not puentes.contains(p): B(stone()).add(tr(rock(RNG.uniform(*s), .6), p.x, p.y, gz(p.x, p.y)-3), pick(orilla, .08))
        if corte:
            k = -corte+2; g = r.buffer(k)
            while not g.is_empty:
                for h in polys(g):
                    for ring in (h.exterior, *h.interiors):
                        for c in ring.segmentize(corte*1.8).coords:
                            if puentes is None or not puentes.buffer(corte-4).contains(Point(c[:2])): DATA['agua'].append([round(c[0]), round(c[1]), corte])
                k -= corte*1.5; g = r.buffer(k)
def puente(xa, ya, xb, yb, w=58, cols=('#c08a4e', '#ad7a42', '#cf9a5c'), z=0):
    a = math.atan2(yb-ya, xb-xa); L = math.hypot(xb-xa, yb-ya); n = int(L/11); c, s_ = math.cos(a), math.sin(a)
    def en():
        for i in range(n): t = (i+.5)/n; B(wood()).add(tr(cbox(10, w, 6, 1.6), L*t, 0, 1+9*math.sin(t*math.pi)), pick(list(cols)))
        for s in (-1, 1): B(wood(), True).add(tube([(L*t, s*(w/2-2), 18+10*math.sin(t*math.pi)) for t in np.linspace(0, 1, 9)], 3.4, 8), '#8a5a2b'); [B(wood()).add(tr(cbox(6, 6, 24, 1.5), L*t, s*(w/2-2), 3), '#7a4d24') for t in (0, .33, .67, 1)]
    grupo(en, xa, ya, z, a)
    for s in (-1, 1):
        for q in np.linspace(0, L, max(3, int(L/22))): DATA['agua'].append([round(xa+c*q-s_*s*(w/2+8)), round(ya+s_*q+c*s*(w/2+8)), 9])
def valla(P_, hueco=None, cols=('#a9753f', '#94642f'), palos=('#b98448', '#a6733a')):
    L = LineString(P_); n = int(L.length/30); cerca = lambda p: hueco and math.hypot(p.x-hueco[0], p.y-hueco[1]) < (hueco[2] if len(hueco) > 2 else 26)
    for i in range(n+1):
        p = L.interpolate(min(i*30, L.length)); z = gz(p.x, p.y)
        if cerca(p): continue
        B(wood()).add(tr(cbox(6.5, 6.5, 24, 1.6), p.x, p.y, z), pick(list(cols))); sol(p.x, p.y, 9)
        if i < n:
            q = L.interpolate(min((i+1)*30, L.length))
            if cerca(q): continue
            for h in (10, 19): B(wood(), True).add(tube([(p.x, p.y, z+h+RNG.uniform(-1, 1)), (q.x, q.y, z+h+RNG.uniform(-1, 1))], 2.4, 6), pick(list(palos)))
            sol((p.x+q.x)/2, (p.y+q.y)/2, 9)
def pozo(x, y):
    z = gz(x, y); ringstones(x, y, 17, 29, 12, z-2, 20, ['#b3b0a4', '#9f9c90', '#c4c1b4'], b=3); B(water('pozo', '#0b3a4c', '#1f6f86', '#9fe0ea')).add(tr((np.array([(math.cos(i*TAU/20)*18, math.sin(i*TAU/20)*18, 6) for i in range(20)]), [list(range(20))]), x, y, z), '#333333'); [B(wood()).add(tr(cbox(5, 5, 46, 1), x+s*25, y, z), '#7a4d24') for s in (-1, 1)]; B(wood(), True).add(tube([(x-27, y, z+40), (x+27, y, z+40)], 3.4, 8), '#a9753f'); B(wood()).add(tr(cyl(7, 11, 12), x+3, y, z+20), '#a9753f'); sol(x, y, 31)
def solcaja(x, y, w, d, rot=0, m=2):   # caja girada hecha de círculos, para lo que no va recto
    r = min(w, d)/2+m; L = max(w, d)/2-min(w, d)/2; n = max(1, math.ceil(L*2/(r*.9))) if L > 2 else 0; a = rot+(0 if w >= d else math.pi/2)
    for i in range(n+1): q = (-L+2*L*i/n) if n else 0; sol(x+math.cos(a)*q, y+math.sin(a)*q, r)
def solmasa(reg, r=26, salvo=None):   # colisión de una masa irregular: círculos por dentro de su contorno y relleno
    for p in polys(reg.buffer(-r*.8)):
        for ring in (p.exterior, *p.interiors):
            for c in ring.segmentize(r*1.2).coords:
                if salvo is None or not salvo.contains(Point(c[:2])): sol(c[0], c[1], r)
        q = p.buffer(-r*2.2); x0, y0, x1, y1 = q.bounds if not q.is_empty else (0, 0, 0, 0)
        for x in np.arange(x0, x1+1, r*3.2):
            for y in np.arange(y0, y1+1, r*3.2):
                if not q.is_empty and q.contains(Point(x, y)) and (salvo is None or not salvo.contains(Point(x, y))): sol(x, y, r*2)
def casa(x, y, w, d, rot=0, tejado=('#c8553d', '#b84a36', '#d66a4a', '#a84032'), muro='#e9dcc0', z=44, h=34, over=9, tile=12, ridge='#7c3528', chimenea=True):
    def en():
        gable(-w/2, -d/2, w/2, d/2, z, h, cols=tejado, over=over, tile=tile, ridge=ridge, walls=muro)
        if chimenea: s = 1 if w >= d else 0; cx, cy = (w*.3, d*.18) if s else (w*.18, d*.3); B(stone()).add(tr(cbox(15, 15, z+h+12, 2), cx, cy), '#a78f7c'); B(stone()).add(tr(cbox(19, 19, 5, 1.5), cx, cy, z+h+12), '#8d7868'); B(soil()).add(tr(cbox(9, 9, 1, .2), cx, cy, z+h+17), '#1c1512')
    grupo(en, x, y, gz(x, y), rot); solcaja(x, y, w+4, d+4, rot)
def viento(x0, y0, z0, x1, y1): B(cloth(), True).add(tube([(x0, y0, z0), ((x0+x1)/2, (y0+y1)/2, z0*.42), (x1, y1, 1)], .8, 4), '#d8cbb0'); B(wood()).add(tr(cyl(2.3, 7, 6, .6), x1, y1, -1), '#6b4526')   # cuerda tensa y su estaca
def poza_(e, z, c, sd, q0=.35):   # agua de una poza: pálida en la orilla, viva en medio y honda en el centro, con vetas que la rizan
    m = mat('agua_t', .12, noise=.1, nscale=6, bump=.35, bscale=26, coat=1, ao=0); C0 = e.centroid; P_ = [e.exterior.interpolate(i/64, normalized=True).coords[0] for i in range(64)]; V, C_ = [], []; pal = [lin('#f4fff8'), mix(lin(c), lin('#ffffff'), .5), lin(c), mix(lin(c), lin('#0c2a4a'), .28), mix(lin(c), lin('#0c2a4a'), .55)]
    for k in range(15):
        t = 1-k/14
        for i, (a, b) in enumerate(P_): X, Y = C0.x+(a-C0.x)*t, C0.y+(b-C0.y)*t; V.append((X, Y, z)); q = min(3.999, max(0, (1-t)*6.2+q0+.9*fnoise(np.array([X]), np.array([Y]), .05, 40+sd, 2)[0])); j = int(q); g = 1+.28*math.sin((X+Y)*.16+4*fnoise(np.array([X]), np.array([Y]), .03, 60+sd, 2)[0])**6; C_.append((pal[j]*(1-(q-j))+pal[j+1]*(q-j))*g)
    B(m, True).add((np.array(V), [[k*64+i, k*64+(i+1) % 64, (k+1)*64+(i+1) % 64, (k+1)*64+i] for k in range(14) for i in range(64)]), np.array(C_))
def nenufar(x, y, z, r, a0, c):   # hoja de nenúfar de verdad: nervios claros que salen del corte, borde ondulado y vuelto hacia arriba, algo más tostado
    n, m = 54, 7; V, C_ = [], []; b = np.array(lin(c) if isinstance(c, str) else c); G = random.Random(int(x*5+y)); f = G.uniform(0, 6)
    for i in range(n+1):
        a = a0+.34+(TAU-.68)*i/n; ne = max(0, math.cos((i/n)*TAU*7.5))**6; o = 1+.035*math.sin(a*5+f)+.02*math.sin(a*11+f)
        for j in range(m+1): t = j/m; R = r*t*o; V.append((x+math.cos(a)*R, y+math.sin(a)*R, z+(.9 if t < .1 else 0)+1.7*max(0, t-.8)/.2+.5*ne*t)); k = 1-.16*t+.1*math.sin(a*3+f); q = b*k; q = q*(1-.5*ne*(1-.4*t))+lin('#c6e59a')*.5*ne*(1-.4*t); w = max(0, t-.84)/.16; C_.append(q*(1-.5*w)+lin('#8a6a3a')*.5*w)
    B(leaf(), True).add((np.array(V), [[i*(m+1)+j, i*(m+1)+j+1, (i+1)*(m+1)+j+1, (i+1)*(m+1)+j] for i in range(n) for j in range(m)]), np.array(C_))
def malla(f, nu, nv, col, m=None, dos=True):   # paño: f(u, v) → punto; con dos caras para que no salga negro del revés
    V = [f(i/nu, j/nv) for i in range(nu+1) for j in range(nv+1)]; F = [[a, a+1, a+nv+2, a+nv+1] for i in range(nu) for j in range(nv) for a in [i*(nv+1)+j]]; p, q, r = (np.array(V[k]) for k in F[len(F)//2][:3]); F = F if np.cross(q-p, r-q)[2] > 0 else [f_[::-1] for f_ in F]; B(m or cloth(), True).add((np.array(V, float), F), col)
def t_lisa(w, d, h, c1, c2):   # a dos aguas, de lona lisa: faldón de refuerzo, remiendos y la boca abierta con las hojas recogidas
    P = lambda u, q, s: ((u-.5)*w*(1+.05*q)+(-.16*w*(1-q)**2 if u > .97 else 0), s*d/2*q**.92, h*(1-q)-(5+1.6*math.cos(u*TAU*2.5))*math.sin(q*math.pi)); Z = lambda p, k: (p[0], p[1], p[2]+k); c0 = lin(c1); bo = '#120d0b'
    B(mat('boca', .95), True).add(prism(Polygon([(w*.3, -d*.4), (w*.53, -d*.46), (w*.53, d*.46), (w*.3, d*.4)]), 0, 2, .4), bo)
    for s in (-1, 1):
        for i in range(4): malla(lambda u, v: P(.21*(i+u), v*(1-.0), s), 6, 10, c0*(1.06, .93, 1.02, .97)[i]); B(cloth(), True).add(tube([Z(P(.21*(i+1), k/9, s), .5) for k in range(10)], .7, 5), c0*.5) if i < 4 else None
        malla(lambda u, v: Z(P(.84*u, .8+.2*v, s), 1.1), 14, 3, lin(c2)*.92); malla(lambda u, v: Z(P(.84*u, .1*v, s), 1.2), 14, 2, lin(c2)*.92)
        malla(lambda u, v: (w*.34+w*.21*u*(1-v*.35), s*(d*.5*v**.9*(1-.1*u)+u*4*(1-v)), h*(1-v)*(1-.12*u)+1.5*math.sin(u*9+v*4)), 8, 10, c0*1.12); B(cloth(), True).add(tube([(w*(.55-.07*v), s*(d*.45*v**.9+4*(1-v)), h*(1-v)*.9+1) for v in np.linspace(.08, 1, 9)], 2.5, 7), lin(c2))
        for u in (.02, .42, .82): p = P(u, .97, s); viento(p[0], p[1], 7, p[0]+(u-.42)*w*.16, s*d*.72)
    q = .5; malla(lambda u, v: Z(P(.3+.13*u, .34+.24*v, -1), 1.3), 4, 4, lin(c2)*.8); [B(cloth(), True).add(tube([Z(P(.3+.13*u0, .34+.24*v0, -1), 1.8), Z(P(.3+.13*u1, .34+.24*v1, -1), 1.8)], .6, 4), '#3a2c20') for u0, v0, u1, v1 in ((0, 0, 1, 0), (1, 0, 1, 1), (1, 1, 0, 1), (0, 1, 0, 0))]
    B(wood(), True).add(tube([(-w/2-9, 0, h+1.5), (w*.52, 0, h+1.5)], 2.3, 7), '#6b4526'); B(cloth(), True).add(tr(cbox(w*.16, d*.42, 3, 1.4), w*.55, 0, 1), jit(c2, .05)); viento(-w/2-6, 0, h, -w*.74, 0)
def t_cono(w, d, h, c1, c2):   # cónica: gajos cosidos, corona de palos que asoman por el agujero del humo, boca con las hojas atadas y vientos alrededor
    n = 12; h = h*1.35; sc = lambda a, r: (math.cos(a)*w/2*r, math.sin(a)*d/2*r); c0 = lin(c1); aro = lambda a: 1+.045*abs(math.cos(a*n/2))
    B(mat('boca', .95), True).add(prism(Polygon([(0, 0), *[sc(a, .97) for a in np.linspace(-.42, .42, 6)]]), 0, h*.2, .4), '#120d0b')
    for i in range(n):
        a0 = (i+.5)*TAU/n; a1 = a0+TAU/n
        if i == n-1: continue
        f = lambda u, v: (*sc(a0+(a1-a0)*u, (.12+.88*v)*(1-(1-aro(a0+(a1-a0)*u))*v)), h*(1-v)**1.12-3*math.sin(u*math.pi)*math.sin(v*math.pi)+2); malla(f, 6, 10, c0*(1+.05*(-1)**i)); malla(lambda u, v: (*f(u, .84+.16*v)[:2], f(u, .84+.16*v)[2]+1.2), 6, 2, lin(c2)); malla(lambda u, v: (*f(u, .42+.05*v)[:2], f(u, .42+.05*v)[2]+1), 6, 1, lin(c2)*.8); B(cloth(), True).add(tube([(*sc(a1, .12+.88*v), h*(1-v)**1.12+2.6) for v in np.linspace(0, 1, 9)], .7, 5), c0*.45)
    for s in (-1, 1): malla(lambda u, v: (*sc(s*(TAU/n/2+.03+.2*u), .14+.88*v), h*(1-v)**1.12+3+3*math.sin(u*math.pi)), 5, 8, c0*1.14); B(cloth(), True).add(tube([(*sc(s*(TAU/n/2-.02), .16+.88*v), h*(1-v)**1.12+4) for v in np.linspace(0, 1, 8)], 2.5, 7), lin(c2)); 
    B(mat('boca', .95), True).add(tr(cyl(w*.05, 2, 12, .3), 0, 0, h+1), '#120d0b')
    for k in range(6): a = k*TAU/6+.3; B(wood(), True).add(tube([(math.cos(a)*w*.06, math.sin(a)*w*.06, h-4), (-math.cos(a)*w*.13, -math.sin(a)*w*.13, h+22)], 1.9, 6), pick(['#7a5230', '#6b4526', '#8a6238'], .05))
    for k in range(1, n, 2): a = k*TAU/n+.26; p = sc(a, .95); q = sc(a, 1.3); viento(p[0], p[1], 9, q[0], q[1]) if abs(math.sin(a/2)) > .25 else None
    B(cloth(), True).add(tr(cbox(w*.2, d*.26, 3, 1.4), w*.55, 0, 1), jit(c2, .05))
def t_cob(w, d, h, c1, c2):   # cobertizo: una sola lona que cae hacia atrás, sujeta delante por dos palos, con remiendos y la cama asomando
    h = h*.95; c0 = lin(c1); L = lambda u, v: ((u-.5)*w*(1-.07*math.sin(v*math.pi)), -d*.5+d*.74*v+(5*math.sin(u*math.pi) if v > .98 else 0), h*(v**.8)*(1-.16*math.sin(u*math.pi)*v)+2+1.2*math.sin(u*14+v*3)); Z = lambda u, v, k: (*L(u, v)[:2], L(u, v)[2]+k)
    B(mat('boca', .95), True).add(prism(rrect(-w*.46, -d*.1, w*.46, d*.27, 4), 0, 1.6, .4), '#1a120d'); B(cloth(), True).add(tr(cbox(w*.56, d*.24, 5, 2), -w*.12, d*.34, 1, rot=.03), jit(c2, .04)); B(cloth(), True).add(tr(cbox(w*.2, d*.2, 7, 3), -w*.3, d*.34, 4, rot=.1), '#e8dfc8'); [B(cloth(), True).add(tr(cbox(3, d*.24, 5.6, 1), -w*.12+k*w*.09, d*.34, 1.3, rot=.03), c0) for k in (0, 1, 2)]
    malla(L, 16, 12, c0); [B(cloth(), True).add(tube([Z(u, v, .6) for v in np.linspace(0, 1, 11)], .7, 5), c0*.5) for u in (.25, .5, .75)]; malla(lambda u, v: Z(u, .92+.08*v, 1), 16, 2, lin(c2)); malla(lambda u, v: Z(u, .08*v, 1), 16, 2, lin(c2)*.85)
    for u0, v0, a, b, c in ((.13, .3, .2, .26, lin(c2)*.8), (.6, .55, .17, .2, c0*1.35)):
        malla(lambda u, v: Z(u0+a*u, v0+b*v, 1.2), 5, 5, c); [B(cloth(), True).add(tube([Z(u0+a*p, v0+b*q, 1.8), Z(u0+a*r, v0+b*t, 1.8)], .6, 4), '#3a2c20') for p, q, r, t in ((0, 0, 1, 0), (1, 0, 1, 1), (1, 1, 0, 1), (0, 1, 0, 0))]
    for s in (-1, 1): B(wood(), True).add(tube([(s*w*.49, d*.27, 0), (s*w*.485, d*.24, h+9)], 2.4, 7), '#7a5230'); viento(s*w*.485, d*.24, h+3, s*w*.6, d*.62); viento(s*w*.5, -d*.46, 4, s*w*.58, -d*.64)
    viento(0, -d*.47, 4, 0, -d*.68)
def t_iglu(w, d, h, c1, c2):   # iglú de varillas: ocho paños tensos, dos arcos cruzados, faldón, ventana de red y puerta de media luna con la hoja recogida; la boca mira a +x
    c0, k2 = lin(c1), lin(c2); w *= .96; se = lambda a: 1/(abs(math.cos(a))**2.7+abs(math.sin(a))**2.7)**(1/2.7); n = 8
    def D(a, r, k=0): z = h*1.02*(1-r**2.3)**.62 if r < 1 else 0; q = r*(1-.03*abs(math.sin(a*n/2+math.pi/2))*math.sin(min(1, r)*math.pi)); return (math.cos(a)*w/2*se(a)*q, math.sin(a)*d/2*se(a)*q, z+k)
    for i in range(n):
        a0 = (i-.5)*TAU/n; f = lambda u, v: D(a0+u*TAU/n, .02+.98*v); malla(f, 10, 16, c0*(1.1 if i % 2 else .94)); malla(lambda u, v: D(a0+u*TAU/n, .84+.17*v, .9), 10, 4, k2*(1 if i % 2 else .92)); malla(lambda u, v: D(a0+u*TAU/n, .02+.3*v, 1), 10, 5, k2*1.02)
        B(cloth(), True).add(tube([D(a0, r, 1.4) for r in np.linspace(.05, 1, 14)], .8, 5), c0*.42)
    for s_ in (-1, 1): a = math.atan2(d*s_, w)*1.0; B(gloss(), True).add(tube([D(a, r, 2.4) for r in np.linspace(1.03, 0, 14)]+[D(a+math.pi, r, 2.4) for r in np.linspace(.07, 1.03, 14)], 1.5, 7), '#2b3340')
    bo = mat('boca', .95); malla(lambda u, v: D(-.36+.72*u, 1-(.12+.42*math.sin(u*math.pi)**.6)*v, 2.2), 14, 8, lin('#120d0b'), bo); B(cloth(), True).add(tube([D(-.36+.72*u, 1-(.12+.42*math.sin(u*math.pi)**.6), 3) for u in np.linspace(0, 1, 15)], 1.3, 6), k2)
    B(cloth(), True).add(tube([D(.42, r, 4.4) for r in np.linspace(.56, 1.0, 7)], 3.4, 9), c0*1.15); [B(cloth(), True).add(tr(torus(3.7, .8, 12, 6), *D(.42, r, 4.4), rot=.42, tilt=('Y', math.pi/2)), k2) for r in (.66, .88)]
    for s_ in (-1, 1): malla(lambda u, v: D(s_*(math.pi/2)-.24+.48*u, .55+.2*v, 1.6), 6, 4, lin('#39424c')); B(cloth(), True).add(tube([D(s_*(math.pi/2)-.24+.48*u, .55+.2*v, 2.2) for u, v in ((0, 0), (1, 0), (1, 1), (0, 1), (0, 0))], .9, 5), k2)
    for a in (.72, -.72, math.pi-.72, math.pi+.72): p = D(a, .97, 3); viento(p[0], p[1], 14, p[0]*1.36, p[1]*1.4)
    B(cloth(), True).add(tr(cbox(w*.2, d*.36, 2.6, 1.2), w*.6, 0, .6), jit(c2, .06)); [B(leaf(), True).add(tr(ball(4, 10), w*.6+3, s_*5, 4), '#5a3a24') for s_ in (-1, 1)]
def t_tunel(w, d, h, c1, c2):   # túnel de tres arcos: la tela se hunde entre arco y arco, fondo redondo y el porche abierto como una visera
    c0, k2 = lin(c1), lin(c2); w *= 1.16; h *= .9; A = [-w*.5, -w*.3, w*.06, w*.42]; R = lambda x: 1-.42*max(0, (-x-w*.3)/(w*.2))**2-.1*max(0, (x-w*.06)/(w*.36))
    def T(x, b, k=0):
        hu = 0
        for p, q in zip(A[1:], A[2:]):
            if p < x < q: hu = 5*math.sin((x-p)/(q-p)*math.pi)
        r = R(x); return (x, math.cos(b)*(d/2*r-hu*.6+k), max(0, math.sin(b))**.9*(h*r-hu)+k)
    X = [np.linspace(p, q, 9) for p, q in zip(A, A[1:])]
    for i, xs in enumerate(X):
        malla(lambda u, v: T(xs[0]+(xs[-1]-xs[0])*u, math.pi*v), 9, 22, c0*(.9, 1.06, .97)[i]); malla(lambda u, v: T(xs[0]+(xs[-1]-xs[0])*u, math.pi*(.4+.2*v), .9), 9, 6, k2*(1.04, .97, 1.04)[i])
    malla(lambda u, v: (-w*.5-9*math.sin(v*math.pi/2)*math.sin(u*math.pi), T(-w*.5, math.pi*u)[1]*(1-v*.02), T(-w*.5, math.pi*u)[2]*(1-v)), 16, 6, c0*.84)
    for x in A[1:]: B(gloss(), True).add(tube([T(x, b, 1.8) for b in np.linspace(0, math.pi, 22)], 1.7, 7), '#2b3340')
    B(mat('boca', .95), True).add(prism(Polygon([(A[2]+4, -d*.4), (w*.45, -d*.4), (w*.45, d*.4), (A[2]+4, d*.4)]), 0, 2, .3), '#150f0c'); malla(lambda u, v: (w*.42+w*.2*v, (u-.5)*d*(.74+.1*v), h*.9*math.sin(math.pi*(.18+.64*u))**.5-3*math.sin(u*math.pi)*v-h*.12*v+2), 14, 7, k2*1.05)   # visera
    for s_ in (-1, 1): p = (w*.62, s_*d*.42, h*.62); B(gloss(), True).add(tube([(p[0], p[1], 0), p], 1.4, 7), '#2b3340'); viento(*p, w*.78, s_*d*.62); viento(-w*.3, s_*d*.44, 12, -w*.42, s_*d*.74); viento(w*.06, s_*d*.46, 12, w*.06, s_*d*.8)
    B(cloth(), True).add(tr(tr(tube([(-11, 0, 0), (11, 0, 0)], 5.5, 12), 0, 0, 6), w*.52, -d*.16, 0, rot=1.4), jit(c1, .05)); B(cloth(), True).add(tr(cbox(w*.16, d*.3, 2.6, 1.2), w*.56, d*.12, .6), jit(c2, .05))
def tienda(x, y, w, d, rot, c1, c2='#e9dcc0', h=46, tipo='raya'):   # tienda de campaña con costuras, vientos y entrada: raya (dos aguas a rayas), lisa (dos aguas con boca), cono, cob (cobertizo), iglu (varillas cruzadas) o tunel (de arcos); estas dos, con la boca hacia +x
    if tipo != 'raya': st = RNG.getstate(); grupo(lambda: {'lisa': t_lisa, 'cono': t_cono, 'cob': t_cob, 'iglu': t_iglu, 'tunel': t_tunel}[tipo](w, d, h, c1, c2), x, y, gz(x, y), rot); solcaja(x, y, w*.92, d*.86, rot, 0); RNG.setstate(st); [jit(c1, .05) for _ in range(14)]; return   # el azar queda como si fuera la de rayas: lo de alrededor no se mueve
    def en():
        n = 7; m = 9; hb = 5   # paños cosidos: cada uno con sus propios vértices, para que la raya salga limpia
        P = lambda t, q, s: (t*w*(1+.05*q), s*d/2*q**.92, h*(1-q)-(4+2.4*math.cos(t*TAU*n/2))*math.sin(q*math.pi)-1.2*abs(math.sin((t+.5)*n*math.pi))**.5*q)
        for s in (-1, 1):
            for i in range(n):
                V, F = [], []
                for u in range(hb+1):
                    for j in range(m+1): V.append(P((i+u/hb)/n-.5, j/m, s))
                for u in range(hb):
                    for j in range(m): a = u*(m+1)+j; f = [a, a+1, a+m+2, a+m+1]; F.append(f if s < 0 else f[::-1])
                B(cloth(), True).add((np.array(V), F), jit(c1 if i % 2 == 0 else c2, .05))
                if i: B(cloth(), True).add(tube([(p[0], p[1], p[2]+.5) for p in (P(i/n-.5, k/8, s) for k in range(9))], .55, 5), lin(c1)*.55)
        B(wood(), True).add(tube([(-w/2-10, 0, h+2), (w/2+10, 0, h+2)], 2.2, 6), '#6b4526')
        for sx in (-1, 1):
            for s in (-1, 1): B(cloth(), True).add(tube([(sx*w*.46, s*d*.44, 6), (sx*w*.6, s*d*.74, 0)], .9, 4), '#d8cbb0'); B(wood()).add(tr(cbox(4, 4, 6), sx*w*.6, s*d*.74), '#6b4526')
    grupo(en, x, y, gz(x, y), rot); solcaja(x, y, w*.92, d*.86, rot, 0)
def fogata(x, y, r=17, col='255,150,60'):
    z = gz(x, y); [B(stone()).add(tr(rock(r*.42, .8), x+math.cos(i*TAU/9)*r, y+math.sin(i*TAU/9)*r, z+2), pick(['#8c8780', '#6f6a64'])) for i in range(9)]; B(soil()).add(tr(cyl(r*.8, 2, 16, .5), x, y, z), '#1d1512')
    for i in range(5): a = i*TAU/5+.4; B(wood(), True).add(tube([(x+math.cos(a)*r*.75, y+math.sin(a)*r*.75, z+3), (x-math.cos(a)*r*.12, y-math.sin(a)*r*.12, z+11)], r*.17, 7), pick(['#5a3a20', '#6d4726']))
    B(glow(5), True).add(tr(ball(r*.34, 10), x, y, z+4), '#ff8a2a'); lamp(x, y, z+32, '#ff9a48', 9, 12); sol(x, y, r+3); luz(x, y, 200, col, .3); DATA['fuego'].append([round(x), round(y), round(r*.8)])
def poste(x, y, h=58, col='#ffd08a', rgb='255,205,130', r=90, metalc='#3a3d45'):   # farola: poste con farolillo y tapa
    lantern(x, y, h, col); sol(x, y, 7); luz(x, y, r, rgb, .15)
def guirnalda(x0, y0, x1, y1, z=52, cols=('#ffd98a', '#ff9ad0', '#8fe8ff'), n=9, caida=14):   # ristra de bombillas entre dos postes
    pts = [(x0+(x1-x0)*t, y0+(y1-y0)*t, z-caida*math.sin(t*math.pi)) for t in np.linspace(0, 1, n+2)]; B(cloth(), True).add(tube(pts, .8, 4), '#3a3340')
    for i, p in enumerate(pts[1:-1]): B(glow(7), True).add(tr(ball(3.4, 8), p[0], p[1], p[2]-3), cols[i % len(cols)])
def puesto(x, y, w=84, d=46, rot=0, cols=('#c9483b', '#f5ead2'), genero=('#ff8a3a', '#ffd23f', '#7cc354', '#c3547c'), que='fruta'):   # puesto de mercado: toldo a rayas y cajas de fruta
    def en():
        B(wood()).add(tr(cbox(w, 20, 22, 2), 0, d*.42), '#a9753f'); n = 10
        for i in range(n):
            a, b = -w/2+w*i/n, -w/2+w*(i+1)/n; V = [(a, -d*.5, 58), (b, -d*.5, 58), (b, d*.16, 46), (a, d*.16, 46), ((a+b)/2, d*.24, 40)]; B(cloth()).add((np.array(V), [[3, 2, 1, 0], [3, 4, 2]]), cols[i % 2])
        for i in range(4):
            cx = -w/2+w*(i+.5)/4; B(wood()).add(tr(cbox(w/4-3, 16, 5, 1), cx, d*.43, 22), '#8a5a2b')
            for q in range(9):   # mismo sorteo sea cual sea el género, para no mover el resto del mapa
                gx, gy, gz_ = cx+RNG.uniform(-w/10, w/10), d*.43+RNG.uniform(-5, 5), 29+RNG.uniform(0, 2); c = pick([genero[i % len(genero)]], .12); G_ = random.Random(int(x*3+y+i*41+q*7))
                if que == 'fruta': B(gloss(), True).add(tr(ball(3.4, 8), gx, gy, gz_), c)
                elif que == 'pez':   # pescado sobre hielo picado
                    B(gloss()).add(tr(ball(1.7, 5), gx, gy, 27.6), '#e6f4fa')
                    if q < 3: X = cx-w/12+q*w/14; a = 1.45+G_.uniform(-.15, .15); B(gloss(), True).add(tr(lathe([(.2, -7.5), (2, -4), (2.6, 0), (1.7, 5), (.6, 7.6)], 12), X, d*.43, 30, rot=a-math.pi/2, tilt=('X', 1.57)), c); B(gloss()).add(prism([(X-2.4, d*.43+7), (X+2.4, d*.43+7), (X, d*.43+3.4)], 29.4, 30.6, .2), mix(c, '#20303c', .3))
                elif que == 'flor':   # ramos en cubos
                    if q < 7: flower(cx+math.cos(q*TAU/6)*(4.6 if q < 6 else 0), d*.43+math.sin(q*TAU/6)*(4.6 if q < 6 else 0), 31+(q == 6)*2, 3.4, c, '#fff2b0')
                    elif q == 7: [B(leaf()).add(tr(prism([(0, -1.6), (7.5, 0), (0, 1.6)], 0, .8, .2), cx+math.cos(t)*4, d*.43+math.sin(t)*4, 30, rot=t), '#4f9a4a') for t in np.arange(0, TAU, .7)]
                elif que == 'loza':   # cuencos y teteras
                    if q < 3: X, Y = cx+(-4.6, 4.6, 0)[q], d*.43+(-3, -3, 4)[q]; B(gloss(), True).add(tr(lathe([(1.6, 0), (4.2, 2.6), (4.4, 3.4), (3.6, 3), (1, 1.4), (.1, 1.2)], 18), X, Y, 27), c); q == 2 and B(gloss(), True).add(tr(ball(2.9, 12), X, Y, 30), mix(c, '#ffffff', .4))
    grupo(en, x, y, gz(x, y), rot); solcaja(x-math.sin(rot)*0, y, w, d, rot)
def caja(x, y, s=30, r=0): crate(x, y, s, r, gz(x, y)); sol(x, y, s*.56)
def barril(x, y, r=14): barrel(x, y, r, 32, gz(x, y)); sol(x, y, r)
def copa(x, y, r, kind, v=0, tronco=True, trunk='#6b4a30'): z = gz(x, y); tree(x, y, r, v+1, trunk) if tronco else None; DATA['copa'].append([round(x), round(y), round(r), kind, v]); sol(x, y, max(9, r*.17))
def dispersa(reg, n, sep, sd=1, tries=30):   # puntos repartidos sin amontonarse
    R = random.Random(sd); x0, y0, x1, y1 = reg.bounds; o = []; shapely.prepare(reg)
    for _ in range(n*tries):
        if len(o) >= n: break
        x, y = R.uniform(x0, x1), R.uniform(y0, y1)
        if reg.contains(Point(x, y)) and all((x-a)**2+(y-b)**2 > sep*sep for a, b in o): o.append((x, y))
    return o
def helecho(x, y, r, cols=('#4f8a34', '#6fae44', '#3f7030'), nv=9):   # frondes de verdad, con sus hojitas a los lados
    z = gz(x, y); n = RNG.randint(8, 11); V, F, C_ = [], [], []
    for i in range(n):
        a = i*TAU/n+RNG.uniform(-.2, .2); L = r*RNG.uniform(.85, 1.15); c = pick(list(cols), .08)
        for j in range(nv):
            t = (j+1)/(nv+1); bx, by, bz = x+math.cos(a)*L*t, y+math.sin(a)*L*t, z+r*.62*math.sin(t*2.5); w = L*.3*(9/nv)**.35*(1-t)**.7*(.4+t if t < .4 else 1)
            for s in (-1, 1): q = a+s*1.05; k = len(V); V += [(bx-math.cos(a)*L*.4/nv, by-math.sin(a)*L*.4/nv, bz), (bx+math.cos(q)*w, by+math.sin(q)*w, bz-2), (bx+math.cos(a)*L*.45/nv, by+math.sin(a)*L*.45/nv, bz)]; F.append([k, k+1, k+2] if s > 0 else [k+2, k+1, k]); C_ += [c, c*1.25, c]
    B(leaf(), True).add((np.array(V), F), np.array(C_))
def luzsol(**k): d = dict(sun=3.35, elev=47, az=-128, warm=(1, .88, .72), sky=(.5, .62, .88), skyk=.86, soft=2.4); d.update(M.sol); d.update(k); start(**d)
def correr(nombre, partes, extra=None, hide=(), alpha=False):   # python <mapa>.py salida.png [escala] [muestras] [x0,y0,x1,y1] · python <mapa>.py salida.png <pieza>
    a = sys.argv[1:]; out = a[0]
    if len(a) > 1 and extra and a[1] in extra: luzsol(); return extra[a[1]](out)
    full = [0, 0, M.W, M.H]; k = float(a[1]) if len(a) > 1 else .3; sp = int(a[2]) if len(a) > 2 else 12; box = [int(q) for q in a[3].split(',')] if len(a) > 3 else full; t = time.time(); luzsol()
    for i, f in enumerate(partes): seed(400+i); f(); print(f.__name__, round(time.time()-t), flush=True)
    if box == full: datos(nombre)
    if os.environ.get('SOLO_DATOS'): return   # solo colisiones y luces, sin foto
    shoot(out, *box, k, sp, hide=hide, alpha=alpha)
