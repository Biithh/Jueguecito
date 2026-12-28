"""Cueva de cristal (3200×3200): geoda gigante abierta en el centro, mina de los enanos con su vía, lago de luz con río y puentes, bosque de setas luminosas, dragón de cristal dormido
sobre su tesoro y observatorio de prismas. Diseño propio. python cristal.py salida.png [escala] [muestras] [caja] · … piezas"""
from mapa import *
from scipy.spatial import Voronoi
C = (1600, 1580); MIN = (2520, 640); LAG = (700, 720); DRA = (2560, 2520); SET = (680, 2540); PRI = (1620, 2720)
SITIOS = [(*C, 400), (*MIN, 440), (*LAG, 420), (*DRA, 440), (*SET, 430), (*PRI, 300)]
ALD = (1340, 2290); FOR = (1960, 2300); ORG = (285, 265); GOLE = (2740, 1790); CAP = (2960, 290); RUN = (1980, 2990); ZEN = (640, 1400)   # rincones: aldea, forja, órgano, gólem dormido, capullos, puerta de runas y jardín de arena
SITIOS += [(*ALD, 214), (*FOR, 196), (*ORG, 214), (*GOLE, 165), (*CAP, 190), (*RUN, 200), (*ZEN, 158)]
def hf(X, Y):
    k = np.ones(np.shape(X))
    for x, y, r in SITIOS: k = np.minimum(k, .15+.85*sm((np.hypot(X-x, Y-y)-r*.85)/(r*.4)))
    return (20*fnoise(X, Y, .0032, 51, 3)+4*fnoise(X, Y, .02, 52, 3))*k
mundo(3200, hf); M.sol = dict(sun=2.6, elev=50, az=-128, warm=(.95, .88, 1), sky=(.44, .46, .78), skyk=.82, soft=4)
MOR = ['#a55cf0', '#b978ff', '#8b46dc', '#d29bff']; CIA = ['#3fd6e8', '#6be8f5', '#28b0cf', '#a5f7ff']; ROS = ['#ff6fc0', '#ff94d2', '#e04da4', '#ffbce4']; VER = ['#4fe8a0', '#83f5bf', '#2fc484', '#b8ffdc']; AMB = ['#ffb84a', '#ffd07a', '#e8982a', '#ffe6ae']
RO = ['#6b6478', '#5b5468', '#7d7488', '#4d4660']; LUZ = {id(MOR): ('#b06cff', '176,108,255'), id(CIA): ('#5ae6ff', '90,230,255'), id(ROS): ('#ff7ac8', '255,122,200'), id(VER): ('#5affb0', '90,255,176'), id(AMB): ('#ffb84a', '255,184,74')}
def cris(): return mat('cris', .13, noise=.1, nscale=3, ao=.3, emit=.32, coat=.7)
def punta(L, r, n=6, k=.22): return lathe([(r*.86, -4), (r, L*.1), (r*.9, L*(1-k)), (r*.12, L)], n)
def cristal(x, y, z, L, r, a, inc, c): B(cris()).add(tr(punta(L, r, 6, RNG.uniform(.2, .34)), x, y, z, rot=a+math.pi/2, tilt=('X', inc)), pick(c, .09))   # inc: cuánto se tumba hacia a
def druza(x, y, R, c, n=9, choca=True, foco=True):   # racimo: uno alto en medio y los demás abiertos en abanico
    z = gz(x, y); cristal(x, y, z, R*1.5, R*.3, RNG.uniform(0, 6), .12, c)
    for i in range(n): a = i*TAU/n+RNG.uniform(-.25, .25); d = R*RNG.uniform(.16, .34); inc = RNG.uniform(.5, 1.12); cristal(x+math.cos(a)*d, y+math.sin(a)*d, z, R*RNG.uniform(.6, 1.12), R*RNG.uniform(.12, .22), a, inc, c)
    rocas([(x+math.cos(a)*R*.62, y+math.sin(a)*R*.62, R*RNG.uniform(.14, .26)) for a in np.linspace(0, TAU, 8)[:-1]], RO, False); h, rgb = LUZ[id(c)]
    if foco: lamp(x, y+R*.5, z+R*1.2, h, R*.13, R*.2)
    luz(x, y, R*3.4, rgb, .2); sol(x, y, R*.72) if choca else None
def veta(x, y, L, R, ang, c):   # filón: el suelo se abre en una raja y de ella salen cristales a los dos lados, altos en el centro y pequeños en las puntas
    n = max(5, int(L/(R*.42))); P_ = suave(LineString([(x+math.cos(ang)*L*q+math.sin(ang)*L*.13*s, y+math.sin(ang)*L*q-math.cos(ang)*L*.13*s) for q, s in ((-.5, 0), (-.2, RNG.uniform(-1, 1)), (.15, RNG.uniform(-1, 1)), (.5, 0))]))
    f = [P_.interpolate(q, normalized=True) for q in np.linspace(0, 1, 26)]; w = lambda q: math.sin(math.pi*min(1, max(0, .04+q*.92)))**.7
    up = [(p.x-math.sin(ang)*R*.34*w(i/25)*RNG.uniform(.7, 1.3), p.y+math.cos(ang)*R*.34*w(i/25)*RNG.uniform(.7, 1.3)) for i, p in enumerate(f)]; dn = [(p.x+math.sin(ang)*R*.34*w(i/25)*RNG.uniform(.7, 1.3), p.y-math.cos(ang)*R*.34*w(i/25)*RNG.uniform(.7, 1.3)) for i, p in enumerate(f)]
    g = Polygon(up+dn[::-1]).buffer(0); z = gz(x, y)
    for q in polys(g): slab(q, z+1.4, z+3, '#120e1e', stone(), .3)
    h, rgb = LUZ[id(c)]
    foc = [RNG.uniform(.12, .4), RNG.uniform(.55, .9)]
    for i in range(n):   # crecen a rodales: dos focos con los gigantes y, entre ellos, puntas sueltas en cualquier dirección
        q = (i+.5)/n; p = P_.interpolate(q, normalized=True); z = gz(p.x, p.y); k = w(q)*(.42+.75*max(math.exp(-((q-f_)/.13)**2) for f_ in foc)); base = RNG.uniform(0, TAU)
        for j in range(1+int(k*3.2)): a = base+j*2.4+RNG.uniform(-.6, .6); inc = RNG.uniform(.08, .35)+j*.27; d = R*.13*j; l = R*(1.75-.36*j)*k*RNG.uniform(.6, 1.2); cristal(p.x+math.cos(a)*d+RNG.uniform(-4, 4), p.y+math.sin(a)*d+RNG.uniform(-4, 4), z, max(9, l), max(3, R*(.31-.05*j)*(.3+.7*k)*RNG.uniform(.7, 1.2)), a, min(1.25, inc), c)
        if k > .3: sol(p.x, p.y, R*.55*k+5)
    B0 = [P_.interpolate(q, normalized=True) for q in np.linspace(.02, .98, max(6, int(L/16)))]
    for i, p in enumerate(B0): k = w(i/(len(B0)-1)); s = 1 if i % 2 else -1; d = R*(.42+.34*k)*RNG.uniform(.85, 1.2); B(stone()).add(tr(rock(R*RNG.uniform(.12, .3)*(.5+.5*k)+3, .8), p.x-math.sin(ang)*s*d, p.y+math.cos(ang)*s*d, gz(p.x, p.y), rot=RNG.uniform(0, 6)), pick(RO, .1))
    for q in (.3, .7) if L > 170 else (.5,): p = P_.interpolate(q, normalized=True); lamp(p.x, p.y+R*.5, gz(p.x, p.y)+R*1.5, h, R*.12, R*.3); luz(p.x, p.y, R*2.6+L*.25, rgb, .17)
def geodita(x, y, R, c):   # geoda abierta por arriba: corteza gris, banda clara y la boca forrada de puntas que miran al centro
    z = gz(x, y); o = irreg(Point(x, y).buffer(R), -R*.12, R*.12, 5, 20); h, rgb = LUZ[id(c)]
    B(stone(), True).add(tr(lathe([(R*1.12, -6), (R*1.1, R*.2), (R*.98, R*.46), (R*.84, R*.54), (R*.74, R*.4), (R*.5, R*.14), (R*.2, R*.06), (.2, R*.05)], 26), x, y, z), '#5b5468'); [B(stone()).add(tr(rock(R*RNG.uniform(.2, .34), .9), x+math.cos(a)*R*1.02, y+math.sin(a)*R*1.02, z+R*.12, rot=RNG.uniform(0, 6)), pick(RO, .1)) for a in np.arange(0, TAU, .42)]
    n = 60; w1 = [R*(.8+.05*math.sin(i*TAU/n*5)+.03*math.sin(i*TAU/n*11+1)) for i in range(n)]; an = [Polygon([(x+math.cos(i*TAU/n)*w1[i]*k, y+math.sin(i*TAU/n)*w1[i]*k) for i in range(n)]) for k in (1.1, .99, .9)]; slab(an[0].difference(an[1]), z+R*.4, z+R*.585, '#8d7fb0', gloss(), 1.5); slab(an[1].difference(an[2]), z+R*.36, z+R*.575, '#d9cdf2', gloss(), 1.5)   # bandas de ágata, irregulares
    for rr, m, l, inc in ((.72, 22, .46, 1.0), (.55, 17, .5, .75), (.36, 11, .5, .5), (.14, 5, .62, .2)): [cristal(x+math.cos(a)*R*rr, y+math.sin(a)*R*rr, z+R*(.06+.5*rr*rr), R*l*RNG.uniform(.7, 1.25), R*RNG.uniform(.085, .15), a+math.pi+RNG.uniform(-.4, .4), inc, c) for a in np.arange(m)*TAU/m+RNG.uniform(0, 1)]
    lamp(x, y+R*.2, z+R*1.6, h, R*.14, R*.3); luz(x, y, R*3, rgb, .2); sol(x, y, R*1.05)
def estalagmita(x, y, R, col):   # cono de goteo: anillos ondulados, regueros que bajan, punta clara mojada y su charquito alrededor (azar propio)
    G = random.Random(int(x*7+y)); z = gz(x, y); n, m = 72, 26; q = [G.uniform(0, TAU) for _ in range(4)]; k0 = G.randint(4, 6); ladea = G.uniform(0, TAU); V, C_ = [], []; base = np.array(col if not isinstance(col, str) else lin(col)); cla = lin('#cfc6ee')
    for i in range(m):
        t = i/(m-1); rr = R*1.25*(1-t)**1.35+R*.05*(i < m-1)+.05; h = R*2.7*t**.9; an = 1+.07*math.sin(t*34+q[0])
        for j in range(n): a = j*TAU/n; o = 1+.075*math.sin(a*k0+q[1]+t*1.6)*(1-t*.6)+.025*math.sin(a*11+q[2]); e = rr*o*an; V.append((x+math.cos(a)*e+math.cos(ladea)*R*.3*t*t, y+math.sin(a)*e+math.sin(ladea)*R*.3*t*t, z-5+h)); s = max(0, math.sin(t*34+q[0]+1.2)); C_.append(base*(.72+.5*t+.2*s)*(1-.55*t*t)+cla*(.8*t*t+.1*s*(1-t)))
    F = [[i*n+j, i*n+(j+1) % n, (i+1)*n+(j+1) % n, (i+1)*n+j] for i in range(m-1) for j in range(n)]; B(gloss(), True).add((np.array(V), F), np.array(C_))
def columnas(x, y, R, c):   # órgano de cristal: columnas de caras desiguales apretadas unas contra otras, partidas a distinta altura y a bisel, más altas hacia un lado
    z = gz(x, y); h, rgb = LUZ[id(c)]; G = random.Random(int(x*3+y)); st = R*.46; la = G.uniform(0, TAU); P_ = [(x+(i+j*.5)*st+G.uniform(-.24, .24)*st, y+j*st*.87+G.uniform(-.24, .24)*st) for i in range(-6, 7) for j in range(-5, 6)]; v = Voronoi(P_)
    for (a, b), rg in zip(P_, v.point_region):
        q = v.regions[rg]; d = math.hypot(a-x, b-y)/R; u = ((a-x)*math.cos(la)+(b-y)*math.sin(la))/R
        if not q or -1 in q or d > 1.12 or G.random() < d*.7-.35: continue
        q = Polygon(v.vertices[q]).buffer(-.8)
        if q.is_empty or q.geom_type != 'Polygon': continue
        q = shapely.affinity.scale(q, *(G.uniform(.86, 1),)*2); H = R*max(.16, 1.25*max(0, 1-math.hypot(a-x-math.cos(la)*R*.3, b-y-math.sin(la)*R*.3)/R/1.35)**.8+G.uniform(-.2, .34)); g = prism(q, -4, H, max(1.4, st*.1)); V = np.array(g[0], float); t = V[:, 2] > H*.6; bi, k = G.uniform(0, TAU), G.uniform(.2, .7); V[t, 2] += ((V[t, 0]-a)*math.cos(bi)+(V[t, 1]-b)*math.sin(bi))*k; V[:, 2] += z; B(cris()).add((V, *g[1:]), pick(c, .12) if d < .8 else mix(pick(c), RNG.choice(RO), .45))
    for _ in range(4): a = G.uniform(0, TAU); cristal(x+math.cos(a)*R*.95, y+math.sin(a)*R*.95, z, R*G.uniform(.4, .7), R*G.uniform(.09, .14), a, G.uniform(.5, 1), c)
    rocas([(x+math.cos(a)*R*1.12, y+math.sin(a)*R*1.12, R*RNG.uniform(.12, .22)) for a in np.arange(0, TAU, .7)], RO, False); lamp(x-R*.4, y+R*.7, z+R*2, h, R*.12, R*.3); luz(x, y, R*2.8, rgb, .17); sol(x, y, R*.98)
def agujas(x, y, R, c):   # mata de agujas finísimas que salen de un canto rodado
    z = gz(x, y); B(stone(), True).add(tr(rock(R*.5, .7), x, y, z), pick(RO)); h, rgb = LUZ[id(c)]
    for i in range(70): a = RNG.uniform(0, TAU); inc = RNG.uniform(.05, 1.25)**.9; l = R*RNG.uniform(.7, 1.2); B(cris()).add(tr(punta(l, R*RNG.uniform(.025, .045), 5, .5), x+math.cos(a)*R*.12, y+math.sin(a)*R*.12, z+R*.2, rot=a+math.pi/2, tilt=('X', inc)), mix(pick(c), '#ffffff', .3*inc))
    luz(x, y, R*2.4, rgb, .15); sol(x, y, R*.5)
def parte(g, l, fin):   # corte en bisel, para que los trozos encajen como un cristal partido y no como dados
    V = g[0].copy(); a, b = V[:, 2] < l*.12, V[:, 2] > l*.88; V[a, 2] += .55*V[a, 0]+.2*V[a, 1]
    if not fin: V[b, 2] += .55*V[b, 0]+.2*V[b, 1]
    return (V, *g[1:])
class _Nada:
    def add(self, *a, **k): return self
def mono(L, r, G, roto=0):   # monolito de seis caras desiguales que se estrecha; `roto` lo corta al bies en vez de acabar en punta
    n = 6; w = [r*G.uniform(.78, 1.16) for _ in range(n)]; f = [i*TAU/n+G.uniform(-.2, .2) for i in range(n)]; V = []; ox, oy = r*G.uniform(-.3, .3), r*G.uniform(-.3, .3)
    for h, k in ((0, .9), (L*.12, 1), (L*(.96 if roto else .7), .86 if roto else .74)): V += [(math.cos(b)*q*k+ox*h/L, math.sin(b)*q*k+oy*h/L, h+(roto*r*math.cos(b-1.1)*.7+G.uniform(-.16, .16)*r if h > L*.5 else 0)) for b, q in zip(f, w)]
    V += [(0, 0, 0), (ox*(1 if roto else 1.6), oy*(1 if roto else 1.6), L*(.9 if roto else 1))]; F = [[j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i] for j in range(2) for i in range(n)]+[[2*n+i, 2*n+(i+1) % n, 3*n+1] for i in range(n)]+[[(i+1) % n, i, 3*n] for i in range(n)]
    return np.array(V, float), F
def caido(x, y, R, c):   # monolito desplomado: el tocón astillado y dos trozos que rodaron cada uno por su lado
    global B, sol; q, w = B, sol; B = lambda *a, **k: _Nada(); sol = lambda *a: None; e0 = RNG.getstate(); a = RNG.uniform(0, TAU); RNG.setstate(e0)
    try: caido_0(x, y, R, c)   # gasta su azar de siempre: así no se mueve el resto del mapa
    finally: B, sol = q, w
    e0 = RNG.getstate(), NR.bit_generator.state; G = random.Random(int(x*7+y)); z = gz(x, y); u = np.array([math.cos(a), math.sin(a)]); v = np.array([-u[1], u[0]]); X, Y = x-u[0]*R*1.35, y-u[1]*R*1.35; cl = c[3]
    P_ = lambda L, r, px, py, pz, an, inc, col, roto=0: B(cris()).add(tr(mono(L, r, G, roto), px, py, pz, rot=an+math.pi/2, tilt=('X', inc)), jit(col, .05))
    sol(X, Y, R*.46); P_(R*.62, R*.42, X, Y, z-5, a+.4, .16, c[0], 1); [P_(R*G.uniform(.4, .72), R*G.uniform(.13, .22), X+math.cos(b)*R*.36, Y+math.sin(b)*R*.36, z-4, b, G.uniform(.35, .8), G.choice(c), G.choice([0, 1])) for b in (a+1.5, a+2.7, a+3.6, a+4.7)]
    p = np.array([x, y])-u*R*.72+v*R*.1; [sol(*(p+R*t*np.array([math.cos(a+.3), math.sin(a+.3)])), R*.36) for t in (.25, .75)]; P_(R*1.02, R*.4, *p, z+R*.34, a+.3, 1.5, c[0], 1); P_(R*.5, R*.17, *(p+u*R*.3-v*R*.2), z+R*.36, a-.9, .95, c[1]); P_(R*.36, R*.12, *(p+u*R*.55+v*R*.34), z+R*.4, a+1.3, .8, cl)   # el trozo grande, con cristales que le habían crecido encima
    p = np.array([x, y])+u*R*.62-v*R*.26; [sol(*(p+R*t*np.array([math.cos(a-.42), math.sin(a-.42)])), R*.3) for t in (.25, .65)]; P_(R*1.05, R*.3, *p, z+R*.3, a-.42, 1.66, c[1]); P_(R*.4, R*.13, *(p+u*R*.4+v*R*.05), z+R*.3, a+.5, .9, c[0])   # la punta, clavada de morro
    for i in range(26): t = G.uniform(-.6, 1.7); w = G.gauss(0, .42); l = R*G.uniform(.08, .26); P_(l, l*G.uniform(.26, .42), *(np.array([x, y])+u*R*t+v*R*w), z+1, G.uniform(0, 6), G.uniform(1.15, 1.55), G.choice(c), i % 2)
    RNG.setstate(e0[0]); NR.bit_generator.state = e0[1]
def caido_0(x, y, R, c):   # cristal gigante desplomado y roto en tres, con el tocón todavía en pie
    z = gz(x, y); a = RNG.uniform(0, TAU); u = np.array([math.cos(a), math.sin(a)]); h, rgb = LUZ[id(c)]; X = x-u[0]*R*1.35; Y = y-u[1]*R*1.35
    B(cris()).add(tr(lathe([(R*.42, -4), (R*.4, R*.4), (R*.3, R*.62), (R*.1, R*.5)], 6), X, Y, z, rot=a), pick(c)); rocas([(X+math.cos(b)*R*.55, Y+math.sin(b)*R*.55, R*RNG.uniform(.14, .24)) for b in np.arange(0, TAU, .9)], RO, False); d = -R*.72; c0 = pick(c)
    for l, r, fin in ((R*.72, R*.36, 0), (R*.62, R*.33, 0), (R*.9, R*.3, 1)): P_ = [(r*.8, 0), (r, l*.06), (r, l*.94), (r*.84, l)] if not fin else [(r*.8, 0), (r, l*.06), (r*.92, l*.62), (r*.1, l)]; B(cris()).add(tr(parte(lathe(P_, 6), l, fin), x+u[0]*d, y+u[1]*d, z+r*.82, rot=a+math.pi/2+RNG.uniform(-.2, .2), tilt=('X', math.pi/2)), jit(c0, .05)); sol(x+u[0]*(d+l*.5), y+u[1]*(d+l*.5), r*1.1); d += l-R*.02
    sol(X, Y, R*.42); [B(cris()).add(tr(punta(RNG.uniform(6, 16), RNG.uniform(3, 6), 5, .4), x+RNG.gauss(0, R*.7), y+RNG.gauss(0, R*.7), z+2, rot=RNG.uniform(0, 6), tilt=('X', RNG.uniform(1.1, 1.5))), pick(c)) for _ in range(12)]; lamp(x, y+R*.8, z+R*1.6, h, R*.12, R*.3); luz(x, y, R*3, rgb, .17)
CAL = {k: suave(LineString(v)) for k, v in dict(ne=[(1822, 1358), (1960, 1160), (2140, 980), (2280, 800)], no=[(1376, 1382), (1250, 1180), (1130, 1010), (1030, 900), (984, 852)], se=[(1836, 1816), (2000, 1990), (2150, 2160), (2316, 2336)], so=[(1370, 1806), (1200, 1960), (1060, 2130), (900, 2320), (786, 2452)], s=[(1602, 1916), (1580, 2180), (1610, 2420), (1620, 2536)], e=[(1916, 1584), (2060, 1552), (2280, 1520), (2560, 1560), (2860, 1520), (3140, 1540)], n=[(1594, 1284), (1610, 980), (1560, 700), (1610, 420), (1590, 230), (1600, 70)], ald=[(1130, 2050), (1180, 2150), (1262, 2226)], for_=[(1590, 2290), (1690, 2310), (1800, 2310)], run=[(1716, 2848), (1810, 2890), (1920, 2900)]).items()}
RIO = suave(LineString([(420, 1060), (300, 1300), (380, 1560), (560, 1760), (470, 2000), (260, 2180)])).buffer(46).union(Point(216, 2204).buffer(104)).union(Point(150, 2250).buffer(70))
VIA = suave(LineString([(2660, 860), (2760, 1080), (2700, 1300), (2480, 1420), (2360, 1640), (2460, 1880), (2640, 2060), (2680, 2200)]))
def caminos(): [camino(CAL[k], 74, ['#7d70a6', '#6f6396', '#8d80b6', '#64598a'], 4, z=2, Lx=31, falta=.15, borde=RO, kk=.1, sep=46) for k in CAL]
def via():   # traviesas y raíles de la mina
    L = VIA.length; n = int(L/21)
    for i in range(n+1): p = VIA.interpolate(i*21); q = VIA.interpolate(min(L, i*21+3)); a = math.atan2(q.y-p.y, q.x-p.x) if i < n else a; B(wood()).add(tr(cbox(9, 60, 6, 1.5), p.x, p.y, gz(p.x, p.y)-1, rot=a+RNG.uniform(-.05, .05)), pick(['#7a5a48', '#6a4c3e', '#8a6853']))
    for s in (-1, 1): g = VIA.offset_curve(s*18); P_ = [(x, y, gz(x, y)+8) for x, y in g.segmentize(16).coords]; B(metal(), True).add(tube(P_, 2.6, 7), '#b9bdd0')
    M.CAM.append(VIA.buffer(36))
def geoda():   # la gran geoda partida: corteza de roca, banda de ágata y dientes de cristal alrededor del corazón
    x, y = C; [ringstones(x, y, r0, r1, n, gz(x, y)-3, 7, c, off=o) for r0, r1, n, o, c in ((262, 292, 58, 0, ['#8d80b6', '#7d70a6']), (296, 330, 54, .5, ['#6f6396', '#64598a', '#7d70a6']), (334, 370, 60, .2, ['#5a4f7c', '#67598c']))]
    z = gz(x, y); corte = lambda a: any(abs((a-g+math.pi) % TAU-math.pi) < .27 for g in (-math.pi/2, math.pi/2, 0, math.pi))
    for i in range(150):
        a = i*TAU/150
        if corte(a): continue
        for d, s in ((232, 21), (214, 15)): dd = d+RNG.uniform(-7, 7); B(stone()).add(tr(rock(s*RNG.uniform(.8, 1.25), .95), x+math.cos(a)*dd, y+math.sin(a)*dd, z+3, rot=RNG.uniform(0, 6)), pick(RO, .1))
        if i % 3 == 0: sol(x+math.cos(a)*222, y+math.sin(a)*222, 26)
    for r0, r1, c in ((196, 204, '#f2e6ff'), (187, 196, '#7f5ac8'), (180, 187, '#e8b8ff'), (172, 180, '#5a3aa0')):
        for g in (0, 1, 2, 3): a0 = g*math.pi/2+.28; slab(sector(x, y, r0, r1, a0, a0+math.pi/2-.56, 30), z-2, z+16-(204-r1)*.22, c, gloss(), 1.4)
    for i in range(170):
        a = i*TAU/170
        if corte(a): continue
        c = MOR if (i//21) % 2 else ROS; r = RNG.uniform(140, 176); cristal(x+math.cos(a)*176, y+math.sin(a)*176, z+2, RNG.uniform(24, 66), RNG.uniform(5, 10.5), a+math.pi+RNG.uniform(-.3, .3), RNG.uniform(.75, 1.25), c)
    cobbles(circle(x, y, 138), 28, z-3, 5, ['#6a5896', '#7a66aa', '#5b4b84'], gap=2.4); ringstones(x, y, 64, 78, 20, z, 12, ['#e8b8ff', '#c79aff'], m=gloss())
    B(glow(1.4)).add(tr(cyl(62, 3, 40, .5), x, y, z+2), '#7a3fd0'); h = z+6
    for L, r, a, inc, c in [(168, 27, 0, .05, CIA), (112, 18, .4, .42, MOR), (104, 17, 1.7, .5, ROS), (116, 18, 2.9, .46, CIA), (98, 16, 4.1, .52, MOR), (108, 17, 5.2, .44, ROS), (62, 11, 1, .8, CIA), (66, 11, 2.3, .82, MOR), (60, 11, 3.5, .8, ROS), (64, 11, 4.7, .84, CIA), (58, 10, 5.8, .8, MOR)]: cristal(x+math.cos(a)*(18 if inc > .1 else 0), y+math.sin(a)*(18 if inc > .1 else 0), h, L, r, a, inc, c)
    lamp(x, y+70, z+120, '#a8c8ff', 26, 26); lamp(x-90, y-60, 90, '#c07aff', 12, 16); lamp(x+100, y-40, 90, '#ff8ad0', 10, 16); luz(x, y, 330, '176,120,255', .22); sol(x, y, 78); [candil(x+math.cos(a)*312, y+math.sin(a)*312) for a in (.5, 1.07, 2.07, 2.64, 3.64, 4.21, 5.21, 5.78)]
def candil(x, y):   # poste de mina con farol de cristal
    z = gz(x, y); B(wood(), True).add(tube([(x, y, z), (x, y, z+50)], 3.6, 8), '#6a4c3e'); B(wood(), True).add(tube([(x, y, z+48), (x+15, y+9, z+46)], 2.4, 7), '#7a5a48'); B(metal()).add(tr(lathe([(7, 0), (5.4, 5), (1, 8)], 6), x+16, y+10, z+38), '#3a3550'); B(glow(5)).add(tr(lathe([(4.6, 0), (5.6, 5), (4.6, 10)], 6), x+16, y+10, z+29), '#ffd07a'); B(stone()).add(tr(rock(8, .5), x, y, z), pick(RO)); lamp(x+16, y+15, z+32, '#ffb85a', 4, 5); luz(x+16, y+12, 125, '255,190,100', .2); sol(x, y, 8)
def gemas(x, y, R, n, cols, h=.4):   # montón de tesoro
    z = gz(x, y)
    for i in range(n): a = RNG.uniform(0, TAU); d = R*math.sqrt(RNG.random()); s = RNG.uniform(3.4, 7.5); zz = z+(R-d)*h; B(cris()).add(tr(lathe([(.2, -s*.7), (s, 0), (s*.6, s*.5)], 6), x+math.cos(a)*d, y+math.sin(a)*d, zz+s*.5, rot=RNG.uniform(0, 6), tilt=('X', RNG.uniform(-.6, .6))), pick(RNG.choice(cols), .08))
def bocamina(x, y, z):   # galería que baja bajo la roca: rampa de tablas entre muretes, pórtico con linterna y la vía que entra en lo oscuro
    e0 = RNG.getstate(); e1 = NR.bit_generator.state; seed(77); w = 58; T = sbox(x-w, y-60, x+w, y+118); hoyo(T.buffer(6)); zb = lambda Y: z-46+44*np.clip((Y-(y+18))/100, 0, 1)
    slab(sbox(x-w-6, y-70, x+w+6, y+20), z-52, z-47, '#0b0812', soil(), .5)
    for i in range(12): yy = y+22+i*8.6; B(wood()).add(tr(cbox(w*2-4, 7.6, 5, 1.2), x+RNG.uniform(-1.5, 1.5), yy, float(zb(yy))-5, tilt=('X', .4)), mix('#120c12', pick(['#6a4c3e', '#7a5a48', '#5c4236']), min(1, .12+i*.11)))
    for q in (-1, 1):   # muretes de sillares que bajan con la rampa
        for i in range(8): yy = y+14+i*14.4; [B(stone()).add(tr(cbox(15, 13.4, 13, 2.6), x+q*(w+7)+RNG.uniform(-1, 1), yy, z-46+k*13, rot=RNG.uniform(-.05, .05)), pick(['#6f6396', '#64598a', '#7d70a6'])) for k in range(5) if z-46+k*13 > float(zb(yy))-14]
        B(stone()).add(tr(cbox(28, 26, 34, 4), x+q*(w+8), y+126, z-4), '#5b5082'); B(cris()).add(tr(punta(26, 8, 6, .5), x+q*(w+8), y+126, z+29), CIA[1]); luz(x+q*(w+8), y+126, 70, '110,235,255', .3); sol(x+q*(w+8), y+126, 16)
    V_ = [(x, Y) for Y in (y-60, y-20, y+18)]+[(x, y+18+k*12) for k in range(1, 9)]+[(x, y+130), (x, y+176)]
    for q in (-1, 1): B(metal(), True).add(tube([(X+q*18, Y, float(zb(Y))+4) for X, Y in V_], 2.8, 8), '#c4c9dc')
    for i in range(4): yy = y+130+i*15; B(wood()).add(tr(cbox(58, 8, 5, 1.4), x, yy, z-1, rot=RNG.uniform(-.05, .05)), pick(['#7a5a48', '#6a4c3e']))
    B(wood()).add(tr(cbox(56, 13, 20, 2.5), x, y+186, z), '#8a3f3a'); [B(metal()).add(tr(cbox(8, 14, 21, 1), x+q*16, y+186, z), '#c9cde0') for q in (-1, 1)]; sol(x-16, y+186, 10); sol(x+16, y+186, 10)   # tope al final de la vía
    for d, h, c in ((6, 0, '#a97a52'), (-24, -18, '#4a3630'), (-50, -26, '#2c2024')):   # tres pórticos, cada uno más hondo y más oscuro
        [B(wood()).add(tr(cbox(19, 19, 118, 3), x+q*(w-4), y+d, z-46), c) for q in (-1, 1)]; B(wood()).add(tr(cbox(w*2+44, 21, 18, 3), x, y+d, z+66+h), c)
        if d == 6: [B(wood(), True).add(tube([(x+q*(w-6), y+d+6, z+34), (x+q*(w-34), y+d+6, z+68)], 5, 8), '#8a6448') for q in (-1, 1)]; [B(metal()).add(tr(cbox(9, 23, 20, 1.5), x+q*(w+2), y+d, z+66), '#4a4460') for q in (-1, 1)]; B(wood()).add(tr(cbox(70, 30, 5, 2), x, y+d+4, z+88), '#5a4032'); B(wood()).add(tr(cbox(64, 24, 4, 1.5), x, y+d+4, z+91), '#e2c08a'); [(B(wood(), True).add(tube([(x-15*q, y+d+13, z+97), (x+13*q, y+d-4, z+97)], 1.9, 7), '#7a4a2c'), B(metal(), True).add(tubo([(x+q*4, y+d-7, z+98), (x+q*14, y+d-5, z+99), (x+q*18, y+d+5, z+98)], 2.2, 7, .7), '#4a4e66')) for q in (-1, 1)]
    for a, b, R_, h in ((-52, -34, 50, 66), (6, -46, 58, 70), (58, -30, 46, 64), (-24, -88, 54, 44), (44, -92, 52, 44)): B(stone()).add(tr(rock(R_, .55), x+a, y+b, z+h, rot=RNG.uniform(0, 6)), pick(RO, .08))   # la roca sigue por encima
    for q in (-1, 1): B(glow(5)).add(tr(lathe([(5, 0), (6.6, 6), (5, 12)], 6), x+q*(w+15), y+18, z+44), '#ffd07a'); B(metal()).add(tr(lathe([(8, 0), (6, 5), (1, 9)], 6), x+q*(w+15), y+18, z+56), '#3a3550'); lamp(x+q*(w+15), y+30, z+50, '#ffb85a', 5, 6); luz(x+q*(w+15), y+18, 120, '255,190,100', .25)
    grupo(lambda: mina.carro(AMB), x, y+150, z+3, math.pi/2+.02); sol(x, y+150, 30)
    M.CAM.append(sbox(x-w-20, y-60, x+w+20, y+196)); RNG.setstate(e0); NR.bit_generator.state = e1
def mina():
    x, y = MIN; z = gz(x, y)
    def carro(lleno): B(metal()).add(tr(cbox(54, 36, 6, 2), 0, 0, 10), '#4a4460'); slab(rrect(-31, -22, 31, 22, 5).difference(rrect(-26, -17, 26, 17, 4)), 14, 36, '#8d6a5a', metal()); [B(metal(), True).add(tr(tr(torus(7, 2.6, 20, 8), 0, 0, 0, tilt=('X', math.pi/2)), a, s*20, 9), '#33304a') for a in (-17, 17) for s in (-1, 1)]; [B(cris()).add(tr(lathe([(.2, -4), (6, 0), (3.6, 3)], 6), RNG.uniform(-21, 21), RNG.uniform(-12, 12), 30+RNG.uniform(0, 7), rot=RNG.uniform(0, 6)), pick(lleno)) for _ in range(34)]
    mina.carro = carro
    # boca de la mina con entibado, junto a la pared norte
    for i in range(26): a = math.pi+i*math.pi/25; B(stone()).add(tr(rock(RNG.uniform(34, 58), .95), x+120+math.cos(a)*150, y-240+math.sin(a)*96, z+16, rot=RNG.uniform(0, 6)), pick(RO, .08)); sol(x+120+math.cos(a)*150, y-240+math.sin(a)*96, 44)
    irreg(Point(x+120, y-262).buffer(96), -10, 10, 4); [(pick(RO), pick(RO), pick(RO)) for _ in range(4)]; wall(x+30, y-350, 180, 110)   # (gasta los mismos números al azar que la boca vieja: el resto del mapa no se mueve)
    bocamina(x+120, y-240, z)
    lamp(x+120, y-180, 44, '#ffb85a', 9, 8); luz(x+120, y-180, 190, '255,180,90', .25)
    for a, b, w, d, r, c in [(-250, -150, 96, 84, .3, '#c9a27a'), (-280, 60, 92, 80, -.15, '#a88ac2'), (-120, -260, 88, 78, .1, '#8ab0b8')]: tienda(x+a, y+b, w, d, r, c, '#efe2c4', 50, tipo={'#a88ac2': 'cono', '#c9a27a': 'cob'}.get(c, 'lisa'))
    fogata(x-150, y-40); [B(wood(), True).add(tube([(x-150+math.cos(a)*56-math.sin(a)*24, y-40+math.sin(a)*52+math.cos(a)*24, z+8), (x-150+math.cos(a)*56+math.sin(a)*24, y-40+math.sin(a)*52-math.cos(a)*24, z+8)], 8, 10), '#7a583f') for a in (.6, 2.4, 4.3)]
    # torno con noria de cubos y cinta de cribado
    X, Y = x+30, y+60; ringstones(X, Y, 44, 62, 16, z, 16, RO); B(soil()).add(tr(cyl(44, 2, 32, .3), X, Y, z+3), '#0c0914'); [B(wood()).add(tr(cbox(14, 14, 74, 2), X+s*62, Y, z), '#8a6448') for s in (-1, 1)]; B(wood(), True).add(tube([(X-74, Y, z+72), (X+74, Y, z+72)], 8, 12), '#7a583f'); [B(cloth(), True).add(tr(tr(torus(9.4, 1.7, 20, 6), 0, 0, 0, tilt=('Y', math.pi/2)), X-15+i*3.4, Y, z+72), '#d9bf8f') for i in range(10)]; barrel(X+4, Y, 14, 24, z+22); sol(X, Y, 62); [sol(X+s*62, Y, 12) for s in (-1, 1)]
    for a, b, R, cs in [(200, 60, 50, [CIA, MOR]), (230, -60, 36, [ROS]), (-30, 190, 38, [AMB, VER])]: gemas(x+a, y+b, R, int(R*6), cs); luz(x+a, y+b, R*2.6, LUZ[id(cs[0])][1], .2); sol(x+a, y+b, R*.8)
    grupo(lambda: carro(CIA), x+190, y+190, gz(x+190, y+190), .4); sol(x+190, y+190, 34)
    [caja(x+a, y+b, 32, r) for a, b, r in [(-60, -170, .2), (-20, -160, -.1), (-42, -140, .5), (-330, -60, .3), (260, 130, .1)]]; [barril(x+a, y+b, 15) for a, b in [(-80, 130), (-110, 150), (280, 20), (10, -120)]]; [candil(x+a, y+b) for a, b in [(-190, 130), (176, 14), (-330, -240), (120, 200), (290, -160), (-200, -180)]]
    for a, b, r in [(-60, 60, .4), (90, 150, 2.2), (-190, -100, 1.2)]: xx, yy = x+a, y+b; c, s = math.cos(r), math.sin(r); B(wood(), True).add(tube([(xx, yy, z+4), (xx+c*40, yy+s*40, z+5)], 2.4, 8), '#9a7252'); B(metal(), True).add(tubo([(xx+c*36+s*16, yy+s*36-c*16, z+4), (xx+c*42, yy+s*42, z+7), (xx+c*36-s*16, yy+s*36+c*16, z+4)], 3, 8, 1), '#c9cde0')
def laguna():
    x, y = LAG; g = irreg(unary_union([Point(x, y).buffer(250), Point(x-170, y+170).buffer(150), Point(x+130, y-130).buffer(150)]).buffer(-40).buffer(40), -18, 24, 14, 60); isla = irreg(Point(x-10, y-10).buffer(74), -5, 8, 6, 24); laguna.g = unary_union([g, RIO]); r = laguna.g.difference(isla)
    P_ = [LineString([(x+70, y+30), (x+262, y+120)]).buffer(34),  ]; pu = unary_union([P_[0], sbox(200, 1270, 440, 1350), sbox(400, 1950, 600, 2030)]); agua = water('laguna', '#0b3f7a', '#3fd8ea', '#d0ffff', scale=2, wave=.3); lago(r, agua, 'agua', orilla=RO, corte=20, puentes=pu, prof=60, s=(8, 18)); laguna.r = r
    puente(x+52, y+20, x+272, y+126, 56, ('#8a6ab0', '#7a5aa0', '#9a7ac2')); puente(205, 1312, 432, 1312, 60, ('#8a6ab0', '#7a5aa0', '#9a7ac2')); puente(384, 1990, 616, 1990, 60, ('#8a6ab0', '#7a5aa0', '#9a7ac2'))
    druza(x-10, y-24, 46, CIA, 10); [B(cris()).add(tr(lathe([(.4, 0), (s, 2), (s*.8, 5), (.4, 6)], 7), x+a, y+b, -6), pick(CIA)) for a, b, s in [(130, -190, 10), (-190, 30, 12), (-60, 200, 9), (180, -60, 8)]]
    for _ in range(70):   # nenúfares de luz
        p = Point(x+RNG.uniform(-340, 320), y+RNG.uniform(-300, 330))
        if not r.buffer(-26).contains(p) or pu.distance(p) < 30: continue
        q = RNG.uniform(8, 17); a0 = RNG.uniform(0, 6); B(leaf()).add(tr(prism([(0, 0)]+[(math.cos(a0+t)*q, math.sin(a0+t)*q) for t in np.linspace(.3, TAU-.3, 16)], 0, 1.6, .4), p.x, p.y, -7.6+.17*(_ % 9)), pick(['#3f8aa0', '#4fa890', '#5a78c0']))
        if RNG.random() < .4: flower(p.x+2, p.y, -4, 8, RNG.choice(['#ffb8ec', '#e0c8ff']), '#fff2a0'); luz(p.x, p.y, 50, '255,190,240', .3)
    lamp(x, y, 90, '#4fdcf0', 26, 40); lamp(x-150, y+180, 80, '#4fdcf0', 14, 30); luz(x, y, 380, '80,220,240', .12); [druza(x+a, y+b, R, c, 7) for a, b, R, c in [(-300, -210, 44, MOR), (300, -230, 38, CIA), (330, 60, 30, ROS), (-330, 330, 34, VER), (90, 300, 28, MOR)]]
    [B(stone(), True).add(tr(lathe([(R, -6), (R*.7, R*.6), (R*.4, R*1.5), (R*.14, R*2.6), (.3, R*3)], 12), x+a, y+b, gz(x+a, y+b)), pick(RO)) for a, b, R in [(-250, -290, 26), (-220, -320, 18), (210, -320, 24), (360, -120, 20)]]
def dragon():   # dragón de cristal dormido, enroscado sobre un montón de oro y gemas
    x, y = DRA; z = gz(x, y); g = irreg(Point(x, y).buffer(228), -14, 20, 8, 34); [ringstones(x, y, r0, r1, n, z-3, 6, ['#6a5896', '#7a66aa', '#5b4b84'], off=o) for r0, r1, n, o in ((250, 284, 50, 0), (288, 326, 56, .5))]
    H = lambda X, Y: 46*np.clip(1-(np.hypot(X-x, Y-y)/225)**2, 0, 1)+z+3*fnoise(X, Y, .05, 3, 2); terrain(x-240, y-240, x+240, y+240, 7, H, lambda X, Y, Z: ramp(np.clip(.5+.5*fnoise(X, Y, .09, 5, 2), 0, 1), [(0, '#c98a1e'), (.5, '#f0bc3a'), (1, '#ffe08a')]), gold(), mask=lambda X, Y: shapely.contains_xy(g, X, Y))
    for i in range(1500): a = RNG.uniform(0, TAU); d = 236*math.sqrt(RNG.random()); X, Y = x+math.cos(a)*d, y+math.sin(a)*d; zz = float(H(np.array([X]), np.array([Y]))[0]); B(gold()).add(tr(cyl(RNG.uniform(4, 6), 1.8, 12, .5), X, Y, zz, rot=RNG.uniform(0, 6), tilt=('X', RNG.uniform(-.7, .7))), pick(['#ffd35c', '#f0b83a', '#ffe79a'])) if i % 5 else B(cris()).add(tr(lathe([(.2, -4), (6, 0), (3.6, 3)], 6), X, Y, zz+3, rot=RNG.uniform(0, 6)), pick(RNG.choice([MOR, CIA, ROS, VER])))
    esc = mat('escama', .22, noise=.16, nscale=9, coat=.7, bump=.35, bscale=60, emit=.1); n = 90; P_, R_ = [], []
    for i in range(n): t = i/(n-1); a = .5+t*TAU*1.32; r = 84+58*math.sin(t*math.pi*.9)+t*34; P_.append((x+math.cos(a)*r*1.04, y+math.sin(a)*r*.98, z+56+10*math.sin(t*9)-t*26)); R_.append(9+37*math.sin(min(1, (t*1.02+.02))**.8*math.pi)**.75 if t < .97 else 3)
    P_ = P_[::-1]; R_ = [max(3, r) for r in R_[::-1]]   # la cola queda fuera y el cuello dentro
    V, F = [], []; m = 22
    for i, (px, py, pz) in enumerate(P_):
        q0, q1 = P_[max(0, i-1)], P_[min(n-1, i+1)]; d = np.array([q1[0]-q0[0], q1[1]-q0[1]]); d = d/np.linalg.norm(d); nx, ny = -d[1], d[0]
        for j in range(m): b = j*TAU/m; V.append((px+nx*math.cos(b)*R_[i], py+ny*math.cos(b)*R_[i], pz+math.sin(b)*R_[i]*.9))
    F = [[i*m+j, i*m+(j+1) % m, (i+1)*m+(j+1) % m, (i+1)*m+j][::-1] for i in range(n-1) for j in range(m)]; B(esc, True).add((np.array(V), F), '#7a54d8')
    for i in range(2, n-3):   # cresta de cristales y filas de escamas claras
        px, py, pz = P_[i]; q1 = P_[i+1]; a = math.atan2(q1[1]-py, q1[0]-px); r = R_[i]
        if i % 2 == 0: B(cris()).add(tr(punta(8+r*.7, 2.4+r*.13, 5, .5), px, py, pz+r*.82, rot=a-math.pi/2, tilt=('X', .55)), pick(CIA, .06))
        for s in (-1, 1): B(esc).add(tr(cbox(r*.3+3, r*.3+2, 3, 1.2), px-math.sin(a)*s*r*.52, py+math.cos(a)*s*r*.52, pz+r*.74, rot=a+.78), pick(['#a583f2', '#9270ea', '#b79bff']))
    # cabeza apoyada, con cuernos, párpados cerrados y ollares
    hx, hy, hz = P_[-1]; ha = math.atan2(P_[-1][1]-P_[-4][1], P_[-1][0]-P_[-4][0])
    def cab(): q = ball(1, 22); [B(esc, True).add(tr((q[0]*np.array(s), q[1]), *p), c) for s, p, c in [((34, 26, 20), (14, 0, 0), '#7a54d8'), ((26, 17, 13), (44, 0, -4), '#8a64e6'), ((9, 8, 5), (18, 15, 13), '#a583f2'), ((9, 8, 5), (18, -15, 13), '#a583f2')]]; [B(cris(), True).add(tubo([(0, s*14, 12), (-22, s*26, 24), (-46, s*30, 22), (-62, s*22, 28)], 7, 10, 1.4), '#8ff0ff') for s in (-1, 1)]; [B(gloss(), True).add(tubo([(12, s*21, 11), (19, s*22.6, 13), (27, s*19, 10)], 1.6, 6), '#2b1a5a') for s in (-1, 1)]; [B(soil(), True).add(tr(ball(2.6, 8), 65, s*6, 3), '#2b1a5a') for s in (-1, 1)]; [B(cris()).add(tr(punta(15-i*2, 3, 5, .5), 2+i*11, 0, 18-i*2, rot=-math.pi/2, tilt=('X', .5)), '#8ff0ff') for i in range(3)]
    grupo(cab, hx, hy, hz+12, ha)
    i = int(n*.52); wx, wy, wz = P_[i]; wa = math.atan2(P_[i+1][1]-wy, P_[i+1][0]-wx)   # alas plegadas
    mem = mat('membrana', .5, noise=.12, trans=.5, emit=.12)
    def ala(s):
        H_ = (0, s*22, 34); T = [(-128, s*44, 22), (-118, s*78, 14), (-92, s*102, 10), (-54, s*108, 10)]; K = (34, s*66, 48); B(esc, True).add(tubo([H_, (22, s*46, 50), K], 8, 10, 6), '#9270ea')
        for q in T: B(esc, True).add(tubo([K, ((K[0]+q[0])/2, (K[1]+q[1])/2, 46), q], 4.6, 8, 1.6), '#a583f2')
        Q = [H_]+T
        for a_, b_ in zip(Q[:-1], Q[1:]):
            V = []; k = 9
            for u in np.linspace(0, 1, k):
                for v in np.linspace(0, 1, k): e = np.array(a_)*(1-v)+np.array(b_)*v; e = e*(1-.12*math.sin(v*math.pi)*1)+np.array(K)*.12*math.sin(v*math.pi); p = np.array(K)*(1-u)+e*u; V.append((p[0], p[1], p[2]+6*math.sin(u*math.pi)-3*math.sin(v*math.pi)))
            f = [[i_*k+j, i_*k+j+1, (i_+1)*k+j+1, (i_+1)*k+j] for i_ in range(k-1) for j in range(k-1)]; B(mem, True).add((np.array(V), f if s < 0 else [q[::-1] for q in f]), '#c04fd0')
    grupo(lambda: [ala(-1), ala(1)], wx, wy, wz, wa); lamp(x, y+30, 190, '#ffcf7a', 26, 40); lamp(x-120, y+160, 90, '#b06cff', 12, 20); luz(x, y, 330, '255,200,110', .14); sol(x, y, 214)
    for a in np.linspace(0, TAU, 9)[:-1]+.4: xx, yy = x+math.cos(a)*350, y+math.sin(a)*338; [B(stone()).add(tr(cyl(24-(k == 0)*-6, 17, 10, 2), xx, yy, gz(xx, yy)+k*17-2), pick(RO)) for k in range(RNG.choice([1, 2, 4]))]; druza(xx, yy-2, 20, RNG.choice([MOR, CIA]), 5, False, False) if RNG.random() < .4 else None; sol(xx, yy, 30)
def setal():
    x, y = SET; pal = [('#5a3fd0', '#8ff0ff'), ('#1f9ab0', '#d8ffb8'), ('#c03f9a', '#ffd8f4')]
    for i, (a, b, r) in enumerate([(-20, -30, 0), (-230, -130, 96), (190, -170, 88), (-140, 180, 104), (210, 130, 98), (30, 290, 74), (-320, 60, 72), (0, -290, 70), (340, -30, 66)]):
        if r: gigante(x+a, y+b, r, 'h' if i % 2 else 'g', i % 2)
    r0 = 132; [ringstones(x, y, r_, r_+q, n, gz(x, y)-3, 6, ['#6a5896', '#5b4b84', '#7a66aa'], off=o) for r_, q, n, o in ((96, 34, 24, 0), (62, 32, 16, .5))]
    for i in range(18): a = i*TAU/18; setita(x+math.cos(a)*148, y+math.sin(a)*142, RNG.uniform(11, 17), pal[i % 3])   # corro de hadas
    B(stone()).add(tr(lathe([(54, 0), (50, 10), (40, 14)], 9), x, y, gz(x, y)), '#8d80b6'); druza(x, y, 34, VER, 8)
    for _ in range(120):
        a = RNG.uniform(0, TAU); d = RNG.uniform(175, 430); X, Y = x+math.cos(a)*d, y+math.sin(a)*d*.95
        if CAL['so'].distance(Point(X, Y)) > 56 and RIO.distance(Point(X, Y)) > 24: setita(X, Y, RNG.uniform(6, 15), RNG.choice(pal))
def gigante(x, y, r, kind, v): z = gz(x, y); B(gloss(), True).add(tr(lathe([(r*.3, -3), (r*.2, 14), (r*.16, 40), (r*.19, 56), (r*.14, 62), (.3, 63)], 18), x, y, z), '#cdbde8'); tree(x, y, r, v+1, '#cdbde8'); DATA['copa'].append([round(x), round(y), round(r), kind, v]); sol(x, y, r*.24); h = ('#6be8f5', '107,232,245') if kind == 'h' else ('#ff94d2', '255,148,210'); lamp(x, y+r*.35, 34, h[0], 9, 14); luz(x, y, r*2, h[1], .22)
PRF = [(0, .6), (.18, .585), (.38, .53), (.58, .43), (.76, .29), (.9, .14), (.985, .02), (1, -.05), (.95, -.1)]
def alto(q): return np.interp(q, [a for a, _ in PRF[:8]], [b for _, b in PRF[:8]])
def sombrero(r, c1, c2, c3, sd, n=220, k=46):   # sombrero de seta visto desde arriba: piel satinada con vetas, borde ondulado más claro y laminillas que asoman
    R = random.Random(sd); f = [R.uniform(0, TAU) for _ in range(6)]; q = np.concatenate([np.linspace(0, .985, k), [1, .95]]); a = np.linspace(0, TAU, n, endpoint=False); Q, A = np.meshgrid(q, a, indexing='ij'); w = 1+Q**3*(.045*np.sin(A*5+f[0])+.03*np.sin(A*8+f[1])+.012*np.sin(A*23+f[2]))
    h = np.concatenate([alto(q[:-2]), [-.05, -.1]])[:, None]+Q**4*(.03*np.sin(A*8+f[1])+.012*np.sin(A*23+f[2]))+.012*np.sin(A*3+f[3]+Q*6)*Q; X, Y = np.cos(A)*Q*r*w, np.sin(A)*Q*r*w; vet = .5+.5*np.sin(A*46+3*np.sin(A*7+f[4])+4*fnoise(X, Y, .05, sd, 2)); m = fnoise(X, Y, .03, sd+5, 3)
    t = np.clip((1-Q)**.8*1.05+.16*m, 0, 1)[..., None]; C = lin(c1)*(1-t)+lin(c2)*t; C = C*(1-.24*(vet*np.clip((Q-.3)/.5, 0, 1))[..., None]); b = np.clip((Q-.9)/.09, 0, 1)[..., None]; C = C*(1-b*.8)+lin(c3)*b*.8
    V = np.stack([X, Y, h*r], -1).reshape(-1, 3); K = k+2; I = np.arange((K-1)*n).reshape(K-1, n); F = np.stack([I, I+n, np.roll(I, -1, 1)+n, np.roll(I, -1, 1)], -1).reshape(-1); B(mat('piel', .34, noise=.06, coat=.35, ao=.45, bump=.25, bscale=40, emit=.1), True).add((V, F, np.full((K-1)*n, 4)), C.reshape(-1, 3))
def motas(r, c, sd):   # verrugas claras de contorno irregular, grandes arriba y pequeñas hacia el borde
    R = random.Random(sd)
    for i in range(44):
        a = i*2.39996+R.uniform(-.25, .25); q = .1+.8*math.sqrt(i/44); s = r*(.095-.066*q)*R.uniform(.55, 1.4); h = float(alto(q))*r; n = 22; f = [R.uniform(0, TAU) for _ in range(3)]; V, x, y = [], math.cos(a)*q*r, math.sin(a)*q*r; sl = np.interp(q, [0, .5, 1], [0, .5, 1.5])
        for rr, hh in [(1, -.12), (.92, .16), (.66, .32), (.3, .4), (.02, .42)]: V += [(x+math.cos(b)*s*rr*(1+.16*math.sin(b*3+f[0])+.1*math.sin(b*5+f[1])), y+math.sin(b)*s*rr*(1+.16*math.sin(b*3+f[0])+.1*math.sin(b*5+f[1])), h+hh*s-(math.cos(b)*math.cos(a)+math.sin(b)*math.sin(a))*s*rr*sl) for b in np.linspace(0, TAU, n, endpoint=False)]
        B(mat('verruga', .6, noise=.14, nscale=8, bump=.5, bscale=40, emit=.55), True).add((np.array(V), [[k*n+j, k*n+(j+1) % n, (k+1)*n+(j+1) % n, (k+1)*n+j] for k in range(4) for j in range(n)]), c)
def setita(x, y, r, p): z = gz(x, y); B(gloss(), True).add(tr(lathe([(r*.34, 0), (r*.26, r*1.1)], 9), x, y, z), '#cdbde8'); B(gloss(), True).add(tr(lathe([(r, 0), (r*.9, r*.36), (r*.52, r*.68), (.4, r*.8)], 18), x, y, z+r), p[0]); [B(glow(1.6), True).add(tr(ball(r*.13, 7), x+math.cos(a)*r*.58, y+math.sin(a)*r*.58, z+r*1.6), p[1]) for a in np.linspace(0, TAU, 6)[:-1]+r]; luz(x, y, r*5, '150,215,255', .25); DATA.setdefault('setas', []).append([round(x), round(y), round(r)])   # se pisan: no chocan y sueltan esporas (FT.cristal)
def prismas():   # observatorio: un rayo de luz que cae del techo y rebota en cuatro prismas hasta hacerse arcoíris
    x, y = PRI; z = gz(x, y); [ringstones(x, y, r0, r1, n, z-3, 7+k, c, off=o) for k, (r0, r1, n, o, c) in enumerate(((0, 60, 9, 0, ['#d8ccf5', '#c4b5ea']), (62, 100, 20, .5, ['#8d80b6', '#7d70a6']), (103, 142, 28, 0, ['#6f6396', '#7d70a6']), (145, 190, 34, .5, ['#64598a', '#6f6396'])))]
    slab(circle(x, y, 152).difference(circle(x, y, 146)), z, z+9, '#f0c552', gold(), 1); B(gold()).add(prism(star(x, y, 58, 24, 8), z+3, z+7, 1), '#f0c552'); q = 0
    for i, a in enumerate((-.75, .75, 2.4, 3.88)): xx, yy = x+math.cos(a)*122, y+math.sin(a)*122; B(stone()).add(tr(cyl(25, 16, 8, 3), xx, yy, z+4), '#8d80b6'); B(gold()).add(tr(torus(19, 2.4, 28, 8), xx, yy, z+21), '#f0c552'); B(cris()).add(tr(lathe([(.4, 0), (15, 22), (14, 34), (.4, 58)], 6), xx, yy, z+20, rot=a), [CIA, ROS, AMB, VER][i][1]); lamp(xx, yy+18, z+60, LUZ[id([CIA, ROS, AMB, VER][i])][0], 6, 8); sol(xx, yy, 26)
    B(gold()).add(tr(lathe([(20, 0), (15, 5), (8, 9), (6, 22), (11, 30)], 20), x, y, z+7), '#e8b84a'); B(cris()).add(tr(lathe([(.4, 0), (20, 24), (18, 40), (.4, 66)], 8), x, y, z+34), '#f2f6ff'); lamp(x, y+20, 150, '#f4f0ff', 20, 14); luz(x, y, 250, '220,215,255', .12); sol(x, y, 24); [candil(x+a, y+b) for a, b in [(-200, -130), (200, -130), (-200, 130), (200, 130)]]
def corro(x, y, anillos, cols=('#8d80b6', '#7d70a6', '#6f6396')): [ringstones(x, y, r0, r1, n, gz(x, y)-3, 6, list(cols), off=o) for r0, r1, n, o in anillos]
def aldea():   # casitas excavadas en geodas: corteza de roca, claraboya de cristales, porche con su puerta y ventanas encendidas
    seed(601); x, y = ALD; corro(x, y, ((0, 34, 7, 0), (37, 66, 15, .5), (69, 98, 24, 0)))
    for k, (a, d, R, c) in enumerate(((-2.55, 138, 60, CIA), (-.95, 146, 66, ROS), (.42, 142, 56, AMB), (2.0, 146, 62, VER))):
        hx, hy = x+math.cos(a)*d, y+math.sin(a)*d*.95; z = gz(hx, hy); b = math.atan2(y-hy, x-hx); h, rgb = LUZ[id(c)]
        B(stone(), True).add(tr(lathe([(R*1.02, -4), (R, R*.3), (R*.86, R*.62), (R*.62, R*.84), (R*.5, R*.88), (R*.42, R*.7), (.3, R*.66)], 26), hx, hy, z), '#6b6084'); [B(stone()).add(tr(rock(R*RNG.uniform(.2, .32), .8), hx+math.cos(q)*R*1.0, hy+math.sin(q)*R*1.0, z+R*.1, rot=RNG.uniform(0, 6)), pick(RO, .1)) for q in np.arange(0, TAU, .36) if abs((q-b+math.pi) % TAU-math.pi) > .55]
        [B(stone()).add(tr(rock(R*RNG.uniform(.11, .2), .55), hx+math.cos(q)*R*t, hy+math.sin(q)*R*t, z+R*(.92-.62*t*t), rot=RNG.uniform(0, 6)), pick(['#7a6f94', '#6b6084', '#8a7fa6'], .06)) for q, t in ((RNG.uniform(0, TAU), RNG.uniform(.62, .9)) for _ in range(34))]
        for r0, r1, col in ((.5, .56, '#d9cdf2'), (.56, .61, '#8d7fb0')): slab(circle(hx, hy, R*r1, 40).difference(circle(hx, hy, R*r0, 40)), z+R*.72, z+R*(.95 if r0 == .5 else .92), col, gloss(), 1.4)
        for rr, m, l, inc in ((.42, 15, .3, .9), (.26, 9, .36, .55), (.08, 4, .42, .2)): [cristal(hx+math.cos(q)*R*rr, hy+math.sin(q)*R*rr, z+R*.64, R*l*RNG.uniform(.8, 1.2), R*RNG.uniform(.07, .11), q+math.pi, inc, c) for q in np.arange(m)*TAU/m+k]
        lamp(hx, hy+6, z+R*1.6, h, 7, 12); luz(hx, hy, R*2.4, rgb, .2); sol(hx, hy, R*1.06)
        def porche(): B(wood()).add(tr(cbox(34, 40, 6, 2), 6, 0, 36), '#7a5a48'); [B(wood()).add(tr(cbox(35, 3, 2.4, .8), 6, q, 42), '#94705a') for q in (-13, 0, 13)]; [B(wood(), True).add(tube([(19, q, 0), (19, q, 37)], 2.6, 7), '#6a4c3e') for q in (-16, 16)]; B(wood()).add(tr(cbox(4, 22, 32, 1.4), -8, 0, 0), '#c0503a' if k % 2 else '#3f7ab0'); B(stone()).add(tr(cbox(22, 34, 4, 1.4), 28, 0, 0), '#9a8fc0'); B(glow(3)).add(tr(ball(4, 10), 22, 17, 28), '#ffd07a')
        grupo(porche, hx+math.cos(b)*R*.98, hy+math.sin(b)*R*.98, z, b); lamp(hx+math.cos(b)*(R+30), hy+math.sin(b)*(R+30), 30, '#ffb85a', 4, 6); luz(hx+math.cos(b)*(R+22), hy+math.sin(b)*(R+22), 74, '255,190,100', .28)
        for q in (b+1.0, b-1.0): B(glow(2.6)).add(tr(cbox(4, 15, 13, 1), hx+math.cos(q)*R*.99, hy+math.sin(q)*R*.99, z+13, rot=q, tilt=('Y', .3)), '#ffc868'); B(wood()).add(tr(cbox(5, 2, 14, .5), hx+math.cos(q)*R*1.0, hy+math.sin(q)*R*1.0, z+13, rot=q, tilt=('Y', .3)), '#5a4034')
        q = b+2.4; B(stone()).add(tr(lathe([(9, 0), (7.4, 26), (9, 28), (9, 32), (5, 32), (4.6, 24)], 12), hx+math.cos(q)*R*.66, hy+math.sin(q)*R*.66, z+R*.5), '#5b5468')
    B(stone()).add(tr(lathe([(24, 0), (24, 14), (20, 16), (17, 12), (16, 6), (.3, 6)], 24), x, y, gz(x, y)+3), '#8d80b6'); druza(x, y, 20, CIA, 6, False, False); sol(x, y, 25); [candil(x+a, y+b) for a, b in ((-60, 62), (62, -58))]
    P0, P1 = (x+20, y+176), (x+116, y+150)   # tendedero y huerto de setas
    [B(wood(), True).add(tube([(*p, 0), (*p, 40)], 3, 7), '#6a4c3e') or sol(*p, 7) for p in (P0, P1)]; B(cloth(), True).add(tube([(*P0, 38), ((P0[0]+P1[0])/2, (P0[1]+P1[1])/2, 33), (*P1, 38)], .8, 5), '#e8dcff'); [B(cloth()).add(tr(cbox(14, 11, 2, .6), P0[0]+(P1[0]-P0[0])*t, P0[1]+(P1[1]-P0[1])*t+4, 34, rot=-.26), c) for t, c in ((.2, '#c0503a'), (.42, '#f2ecff'), (.62, '#3f7ab0'), (.82, '#f0b83a'))]
    for i in range(3): [setita(x-190+j*19, y+20+i*20, RNG.uniform(6, 9), [('#5a3fd0', '#8ff0ff'), ('#1f9ab0', '#d8ffb8'), ('#c03f9a', '#ffd8f4')][i]) for j in range(4)]
    slab(sbox(x-203, y+8, x-120, y+72), gz(x-160, y+40)-2, gz(x-160, y+40)+3, '#3a2a30', soil(), b=2); [B(wood()).add(tr(cbox(w, d, 9, 1.4), x-161+a, y+40+b, 1), '#7a5a48') for a, b, w, d in ((0, -34, 92, 5), (0, 34, 92, 5), (-44, 0, 5, 68), (44, 0, 5, 68))]
def forja():   # forja donde los enanos funden cristal: horno con chimenea, balsa de vidrio líquido, moldes, yunque y estantes de frascos
    seed(602); x, y = FOR; z = gz(x, y); corro(x, y, ((60, 94, 20, 0), (97, 130, 28, .5), (133, 160, 36, 0)), ('#6a5a5e', '#5c4e54', '#77666a')); slab(circle(x, y, 60, 40), z-4, z+2, '#4a3f48', stone(), b=1)
    fu = lava('vidrio', 2.6, 2.4, crust='#4a0c44', hot='#e83aa8', core='#ffb87a', mid='#a01a80')
    hx, hy = x-10, y-104; B(stone()).add(prism(rrect(hx-74, hy-46, hx+74, hy+46, 14), 0, 70, 6), '#5b4f5c'); [B(stone()).add(tr(cbox(RNG.uniform(26, 40), 20, 8, 2), hx-54+i*36, hy-30+j*22, 66, rot=RNG.uniform(-.05, .05)), pick(['#6f6070', '#7d6d7c', '#5f5262'], .06)) for i in range(4) for j in range(3)]; solcaja(hx, hy, 150, 94)
    B(stone()).add(tr(lathe([(30, 0), (25, 40), (29, 44), (29, 54), (19, 54), (18, 30), (.3, 28)], 18), hx-34, hy-14, 68), '#4a3f4a'); B(glow(3), True).add(tr(cyl(18, 2, 18, .4), hx-34, hy-14, 96), '#ff6ad0'); [B(metal(), True).add(tr(torus(30, 2.2, 24, 6), hx-34, hy-14, 68+q), '#a8856a') for q in (12, 34)]
    B(soil()).add(prism(rrect(hx+4, hy+40, hx+52, hy+50, 4), 0, 34, 1), '#1a0a18'); B(glow(4)).add(prism(rrect(hx+9, hy+46, hx+47, hy+52, 3), 2, 28, 1), '#ff8ad8'); lamp(hx+28, hy+76, 30, '#ff7ac8', 16, 12); luz(hx+28, hy+80, 170, '255,120,200', .3)
    ba = rrect(x-34, y-26, x+34, y+30, 16); slab(ba.buffer(13).difference(ba), z-2, z+17, '#6f6070', stone(), b=3); B(fu, True).add(prism(ba.buffer(1), z, z+9, .3), '#ffffff'); poza(ba, 'lava'); sol(x-14, y+2, 32); sol(x+14, y+2, 32); lamp(x, y+4, 60, '#ff7ad0', 11, 18); luz(x, y, 200, '255,110,200', .3); [B(metal()).add(tr(cbox(4, 26, 3, 1), x+a, y-52, z+2), '#8d7a6a') for a in (0, 10, 20, 30, 40, 50)]; B(stone()).add(tr(cbox(16, 34, 15, 2), x+20, y-46, z), '#4a3f4a'); B(fu, True).add(tr(cbox(9, 36, 2, .5), x+20, y-46, z+14), '#ffffff')   # canal del horno a la balsa
    for i, c in enumerate((CIA, MOR, ROS, AMB, VER)): a = .15+i*.42; mx, my = x+math.cos(a)*112, y+math.sin(a)*112; B(stone()).add(tr(cbox(34, 34, 11, 3), mx, my, z, rot=a), '#564a58'); B(soil()).add(tr(prism(star(0, 0, 11, 11, 3) if i % 2 else Point(0, 0).buffer(10.6), 10, 11.6, .2), mx, my, z, rot=a), '#1c1420'); B(cris()).add(tr(lathe([(8.6, 0), (9, 5), (5, 11), (.3, 12)], 6), mx, my, z+9, rot=a), c[0]); luz(mx, my, 54, LUZ[id(c)][1], .22); sol(mx, my, 18)
    yx, yy = x-104, y+34; B(wood(), True).add(tr(cyl(19, 22, 18, 2), yx, yy, z), '#6a4c3e'); B(metal()).add(tr(prism(Polygon([(-26, -4), (-8, -9), (20, -9), (20, 9), (-8, 9), (-26, 4), (-36, 0)]), 30, 40, 2), yx, yy, z, rot=.3), '#7f8496'); B(metal()).add(tr(cbox(18, 10, 10, 2), yx, yy, z+21, rot=.3), '#5f6476'); sol(yx, yy, 22); grupo(lambda: (B(wood(), True).add(tube([(-16, 0, 3), (18, 0, 3)], 2.2, 8), '#9a7252'), B(metal()).add(tr(cbox(12, 22, 11, 2.4), 20, 0, -2), '#c9cde0')), yx+4, yy-2, z+41, -.6)
    ex, ey = x+124, y-88; B(wood()).add(tr(cbox(40, 104, 8, 2), ex, ey, 34), '#7a5a48'); solcaja(ex, ey, 42, 106)
    for i in range(12): c = [CIA, ROS, VER, AMB, MOR][i % 5]; px, py = ex-9+(i % 2)*18, ey-42+(i//2)*17; B(glass(c[1])).add(tr(lathe([(5.4, 0), (6.6, 5), (5, 11), (2, 13), (2, 18), (3, 19)], 14), px, py, 42), c[1]); B(glow(1.6), True).add(tr(cyl(4.6, 7, 12, 1), px, py, 43), c[0])
    [B(stone()).add(tr(rock(RNG.uniform(8, 15), .9), x-150+RNG.gauss(0, 14), y-40+RNG.gauss(0, 13), RNG.uniform(2, 14), rot=RNG.uniform(0, 6)), pick(['#1f1a26', '#2c2434'])) for _ in range(22)]; sol(x-150, y-40, 28); barril(x+70, y+146, 15); caja(x-60, y+140, 30, .3); [candil(x+a, y+b) for a, b in ((-150, 74), (150, 40))]
def organo():   # órgano de cristales con cinco hileras de tubos y gradas talladas en semicírculo
    seed(603); x, y = ORG; z = gz(x, y); a0 = .75
    for k, R in enumerate((122, 154, 186)): slab(sector(x, y, R, R+20, a0-1.05, a0+1.05, 40), z-2, z+11+k*8, ['#8d80b6', '#7d70a6', '#6f6396'][k], stone(), 3); [sol(x+math.cos(q)*(R+10), y+math.sin(q)*(R+10), 12) for q in np.linspace(a0-1.0, a0+1.0, 7+k*3) if abs(q-a0) > .12]
    slab(sector(x, y, 118, 210, a0-.1, a0+.1, 8), z-1, z+38, '#9a8fc0', stone(), 2) if 0 else None; corro(x, y, ((0, 30, 6, 0), (33, 66, 14, .5), (69, 104, 22, 0)))
    def en():
        B(stone()).add(prism(rrect(-64, -112, 14, 112, 10), 0, 22, 5), '#4a4163'); B(gloss()).add(prism(rrect(16, -56, 44, 56, 6), 0, 26, 4), '#5b4b84'); [B(gloss()).add(tr(cbox(15, 6, 3, 1), 31, -45+i*7.5, 25), '#f2ecff') for i in range(13)]; [B(gloss()).add(tr(cbox(9, 4, 4.4, 1), 27, -41+i*7.5, 25.6), '#2a2140') for i in range(12) if i % 7 not in (2, 6)]; B(cloth()).add(prism(rrect(56, -26, 74, 26, 6), 12, 20, 3), '#b03a78'); [B(wood()).add(tr(cbox(4, 4, 13, 1), 65, q, 0), '#6a4c3e') for q in (-18, 18)]
        for h in range(4):
            c = [MOR, ROS, CIA, VER][h]; n = 15-h
            for i in range(n): u = (i-(n-1)/2)/((n-1)/2); L = (150-h*26)*(.5+.5*abs(u)**1.4); rr = 6.8-h*.6; B(cris()).add(tr(lathe([(rr, 0), (rr, L-rr*1.4), (rr*.55, L), (.2, L+1)], 6), -48+h*14, u*100, 20), pick(c, .06)); B(gold()).add(tr(torus(rr+.6, 1.2, 12, 6), -48+h*14, u*100, 28), '#e8b84a')
    grupo(en, x-34, y-32, z, a0); solcaja(x-52, y-49, 84, 228, a0); solcaja(x-14, y-12, 32, 114, a0); lamp(x-20, y-10, 190, '#c79aff', 22, 24); lamp(x-90, y+30, 120, '#ff8ad0', 9, 14); lamp(x+40, y-90, 120, '#6be8f5', 9, 14); luz(x-30, y-28, 250, '190,140,255', .2); [candil(x+a, y+b) for a, b in ((-20, 128), (134, -44))]
def dormido():   # gólem gigante que se quedó dormido recostado: roca, musgo que brilla y cristales en la espalda
    seed(604); x, y = GOLE; z = gz(x, y)
    def rr(s, a, b, h, c='#5a4f7c', q=.9): B(stone()).add(tr(rock(s, q), a, b, h, rot=RNG.uniform(0, 6)), jit(c, .07))
    def en():
        L1, L2 = '#7568a0', '#9084b8'; rr(54, 0, 0, 26); rr(44, 36, 8, 28, '#665a8a'); rr(38, -36, -4, 22)
        for q, (A_, M_) in enumerate((((30, 60), (72, 92)), ((34, -52), (80, -78)))): rr(25, *A_, 20, L1); rr(18, (A_[0]+M_[0])/2+4, (A_[1]+M_[1])/2, 16, '#665a8a'); rr(22, *M_, 14, L2); [rr(9, M_[0]+18, M_[1]-10+k*10, 9, L2, .8) for k in range(3)]
        for q, (A_, M_) in enumerate((((-66, 34), (-120, 52)), ((-66, -36), (-122, -46)))): rr(27, *A_, 16, L1); rr(18, (A_[0]+M_[0])/2, (A_[1]+M_[1])/2, 13, '#665a8a'); rr(25, *M_, 14, L2); [rr(9, M_[0]-20, M_[1]-9+k*9, 9, L2, .8) for k in range(3)]
        rr(34, 88, 8, 28, '#a59aca'); [B(stone()).add(tr(cbox(9, 19, 8, 2.4), 106, 8+q*14, 46, tilt=('Y', .5)), '#c9bfe6') for q in (-1, 1)]; [B(glow(1.2)).add(tr(cbox(6, 14, 3, .8), 114, 8+q*14, 41, tilt=('Y', .7)), '#7df0ff') for q in (-1, 1)]; B(soil()).add(tr(cbox(3, 20, 3, 1), 124, 8, 26, tilt=('Y', .4)), '#2a2140')   # párpados entreabiertos y boca
        [B(cris()).add(tr(punta(L, w, 6, .3), a, b, h, rot=q+math.pi/2, tilt=('X', i)), pick(CIA)) for a, b, h, L, w, q, i in ((-6, 0, 66, 58, 11, 3.1, .35), (-22, 22, 52, 46, 9, 2.2, .7), (-24, -22, 52, 44, 9, 4.0, .7), (18, 26, 58, 38, 8, 1.3, .7), (16, -24, 58, 36, 8, 5.0, .7), (-46, 0, 44, 36, 8, 3.1, .9))]
        for _ in range(60): a, b = RNG.gauss(0, 42), RNG.gauss(0, 36); d = math.hypot(a, b); [B(leaf(), True).add(tr(rock(RNG.uniform(5, 11), .4), a, b, max(8, 74-d*.62)), pick(['#3f9a8a', '#4fb89a', '#2f7a78'], .1))] if d < 88 else None
    grupo(en, x, y, z, 2.7, 1.0); [sol(x+math.cos(2.7)*a-math.sin(2.7)*b, y+math.sin(2.7)*a+math.cos(2.7)*b, q) for a, b, q in ((0, 0, 62), (62, 8, 44), (-56, 0, 44), (56, 78, 34), (62, -66, 34), (-100, 44, 34), (-100, -40, 34))]; lamp(x-20, y+50, 130, '#5ae6ff', 14, 18); luz(x, y, 210, '90,230,255', .16); [setita(x+math.cos(a)*d, y+math.sin(a)*d, RNG.uniform(7, 13), ('#1f9ab0', '#d8ffb8')) for a, d in ((.9, 128), (1.2, 134), (4.1, 128), (4.5, 132), (5.9, 134))]
def capullos():   # nidal de las polillas de luz: hilos de seda tendidos entre columnas y capullos que brillan
    seed(605); x, y = CAP; z = gz(x, y); se = mat('seda', .5, noise=.1, trans=.4, emit=.35); P_ = [(x+math.cos(a)*d, y+math.sin(a)*d*.94) for a, d in zip(np.linspace(0, TAU, 8)[:-1]+.3, (134, 150, 126, 146, 138, 152, 130))]
    for i, (a, b) in enumerate(P_): B(stone(), True).add(tr(lathe([(38, -4), (29, 12), (20, 40), (15, 74), (17, 88), (11, 96), (.3, 98)], 11), a, b, z, rot=i), '#8d80b6'); rocas([(a+math.cos(q)*36, b+math.sin(q)*36, RNG.uniform(9, 15)) for q in np.arange(i, i+TAU, 1.4)], RO, False); sol(a, b, 32)
    for i in range(7):
        a, b = P_[i], P_[(i+1) % 7]
        for h, c, k in ((z+92, 14, .2), (z+80, 20, .1)): B(se, True).add(tube([(a[0]+(b[0]-a[0])*t+(x-(a[0]+b[0])/2)*k*math.sin(math.pi*t), a[1]+(b[1]-a[1])*t+(y-(a[1]+b[1])/2)*k*math.sin(math.pi*t), h-c*math.sin(math.pi*t)) for t in np.linspace(0, 1, 13)], 1.1, 6), '#e6dcff')
        [B(se, True).add(tr(torus(17.5-k*2.2, 1.5, 22, 6), a[0], a[1], z+82+k*4), '#f4eeff') for k in range(3)]   # la seda da tres vueltas a cada columna
        for q in (-.35, .4): t = math.atan2(a[1]-y, a[0]-x)+q; B(se, True).add(tube([(a[0], a[1], z+84), (a[0]+math.cos(t)*26, a[1]+math.sin(t)*26, z+38), (a[0]+math.cos(t)*52, a[1]+math.sin(t)*52, z+2)], .9, 5), '#d8ccff')
        B(se, True).add(tube([(a[0]+(x-a[0])*t, a[1]+(y-a[1])*t, z+92-18*math.sin(math.pi*t)-14*t) for t in np.linspace(0, 1, 11)], 1.7, 6), '#e6dcff')
        for k in range(2, 9): t = k/9; q = P_[(i+1) % 7]; f = lambda p: (p[0]+(x-p[0])*t, p[1]+(y-p[1])*t, z+92-18*math.sin(math.pi*t)-14*t); u, v = f(a), f(q); B(se, True).add(tube([(u[0]+(v[0]-u[0])*w+(x-(u[0]+v[0])/2)*.14*math.sin(math.pi*w), u[1]+(v[1]-u[1])*w+(y-(u[1]+v[1])/2)*.14*math.sin(math.pi*w), u[2]+(v[2]-u[2])*w-5*math.sin(math.pi*w)) for w in np.linspace(0, 1, 7)], .95, 5), '#d8ccff')
    for i, (a, d, s_, c, h) in enumerate(((0, 0, 1.5, '#b48cff', '176,120,255'), (.8, 66, 1.0, '#7fe6ff', '110,225,255'), (2.1, 74, 1.1, '#ff9ad8', '255,140,210'), (3.3, 62, .9, '#8dffc0', '120,255,180'), (4.4, 76, 1.1, '#7fe6ff', '110,225,255'), (5.5, 68, 1.0, '#ffd07a', '255,200,110'))):
        px, py = x+math.cos(a)*d, y+math.sin(a)*d; g = lathe([(.3, -26), (7, -23), (13, -12), (15, 0), (12, 13), (6, 23), (.3, 26)], 20); V = g[0].copy(); w = 1+.07*np.sin(V[:, 2]*1.3); V[:, 0] *= w; V[:, 1] *= w
        B(mat('capullo', .4, noise=.12, coat=.4, emit=.5), True).add(tr((V*s_, *g[1:]), px, py, z+72, rot=a+.6, tilt=('X', 1.35)), c); [B(se, True).add(tr(tr(torus(14.6*s_, .9, 26, 5), 0, 0, 0), px, py, z+72, rot=a+.6, tilt=('X', 1.35)), '#f4eeff')]; lamp(px, py+14, z+118, c, 5, 10); luz(px, py, 96*s_, h, .24)
def runas():   # la gran puerta sellada: hoja redonda de piedra con anillos de runas, dos guardianes y escalinata
    seed(606); x, y = RUN; z = gz(x, y); ru = glow(2.2)
    for k in range(4): slab(sector(x, y+20, 96+k*22, 122+k*22, math.pi+.18, TAU-.18, 40), z-2, z+20-k*5, ['#9a8fc0', '#8d80b6', '#7d70a6', '#6f6396'][k], stone(), 3)
    slab(circle(x, y+20, 100, 60), z-2, z+22, '#4a4163', stone(), 3); B(stone()).add(prism(circle(x, y+20, 84, 60), z+20, z+30, 4), '#6f6396')
    for r0, r1, h, c in ((80, 86, 32, '#e8b84a'), (48, 52, 34, '#e8b84a')): slab(circle(x, y+20, r1, 60).difference(circle(x, y+20, r0, 60)), z+28, z+h, c, gold(), 1)
    slab(circle(x, y+20, 48, 50), z+28, z+35, '#5a4f7c', stone(), 2); [slab(sbox(x-1.6, y-64, x+1.6, y+104), z+22, z+36.4, '#120e1e', stone(), .2)]
    def runa(k, t): G = [[(-6, 7), (-6, -7), (5, -2), (-6, 2)], [(-5, 7), (0, -7), (5, 7), (-3, 2), (3, 2)], [(-6, -6), (6, 6), (0, 0), (6, -6), (-6, 6)], [(0, 7), (0, -7), (6, -1), (0, 3), (-6, -1)], [(-5, 7), (-5, -7), (5, 7), (5, -7)], [(-6, 0), (0, -7), (6, 0), (0, 7), (-6, 0)]][k % 6]; B(ru, True).add(tube([(a*t, b*t, 0) for a, b in G], 1.3*t, 6), '#7df0ff')
    for i in range(14): a = i*TAU/14+.22; grupo(lambda: runa(i, 1.0), x+math.cos(a)*66, y+20+math.sin(a)*66, z+31.4, a+math.pi/2)
    for i in range(6): a = i*TAU/6+.52; grupo(lambda: runa(i+2, .9), x+math.cos(a)*30, y+20+math.sin(a)*30, z+36, a+math.pi/2)
    B(gold()).add(tr(torus(13, 2, 28, 8), x, y+20, z+36), '#e8b84a'); cristal(x, y+20, z+35, 15, 10, 0, .05, CIA)
    for q in (-1, 1):   # guardianes de piedra con su lanza de cristal
        gx, gy = x+q*150, y+4; B(stone()).add(tr(cbox(62, 62, 22, 5), gx, gy, z), '#5b5082')
        def gu(): B(stone(), True).add(lathe([(24, 0), (20, 20), (22, 40), (13, 52), (.3, 54)], 14), '#8d80b6'); [B(stone(), True).add(tr(ball(10, 14), 0, e*21, 38), '#7d70a6') for e in (-1, 1)]; B(stone(), True).add(tr(lathe([(13, 0), (14, 9), (10, 18), (3, 26), (.3, 27)], 14), 3, 0, 50), '#9a8fc0'); [B(ru, True).add(tr(ball(2, 8), 14, e*4.4, 60), '#7df0ff') for e in (-1, 1)]; [B(stone(), True).add(tubo([(0, e*20, 36), (13, e*20, 30), (22, e*7, 32)], 5.6, 9, 4.4), '#7d70a6') for e in (-1, 1)]; B(wood(), True).add(tube([(24, -6, 4), (24, -6, 74)], 2.4, 8), '#4a3a5c'); B(cris()).add(tr(punta(26, 6, 6, .7), 24, -6, 72), CIA[1])
        grupo(gu, gx, gy, z+21, -math.pi/2, 1.05); sol(gx, gy, 36); candil(x+q*104, y-120)
    solmasa(circle(x, y+20, 100), 26); lamp(x, y-10, 130, '#7df0ff', 18, 22); luz(x, y+20, 260, '110,235,255', .2)
def arena():   # jardín de arena rastrillada: surcos alrededor de tres monolitos, puentecillo y farol de piedra
    seed(607); x, y = ZEN; z = gz(x, y); g = irreg(Point(x, y).buffer(128), -8, 10, 81, 30); S_ = [(x-46, y-26, 34, CIA), (x+44, y-40, 25, MOR), (x+14, y+52, 28, ROS)]; sa = mat('arenaz', .9, noise=.12, nscale=9, ao=.6)
    def H(X, Y):
        d = np.min([np.hypot(X-a, Y-b)-r_ for a, b, r_, _ in S_], 0); q = np.where(d < 34, d, 34+(Y-y+9*np.sin((X-x)*.03))*.8); return z+3+1.7*np.sin(q*.78)
    terrain(x-150, y-150, x+150, y+150, 2.2, H, lambda X, Y, Z: ramp(np.clip((Z-z-1.3)/3.4, 0, 1), [(0, '#9a8dba'), (.5, '#b8acd4'), (1, '#d2c8ea')]), sa, mask=lambda X, Y: shapely.contains_xy(g, X, Y))
    for i in range(int(g.exterior.length/17)): p = g.exterior.interpolate(i*17); B(stone()).add(tr(rock(RNG.uniform(8, 14), .7), p.x, p.y, gz(p.x, p.y)+2, rot=RNG.uniform(0, 6)), pick(RO, .1))
    for a, b, r_, c in S_: B(stone()).add(tr(rock(r_*.92, .5), a, b, z+3, rot=RNG.uniform(0, 6)), '#4a4163'); [cristal(a+math.cos(q)*r_*.2*(k > 0), b+math.sin(q)*r_*.2*(k > 0), z+9, r_*(2.1 if k == 0 else 1.1), r_*(.42 if k == 0 else .22), q, .06 if k == 0 else .55, c) for k, q in enumerate((0, .8, 2.9, 5.0))]; sol(a, b, r_*.8); luz(a, b, r_*3.4, LUZ[id(c)][1], .16); lamp(a, b+r_, 90, LUZ[id(c)][0], 5, 10)
    lx, ly = x-116, y+88; B(stone()).add(tr(cbox(26, 26, 8, 2), lx, ly, z+2), '#8d80b6'); B(stone()).add(tr(cbox(11, 11, 18, 2), lx, ly, z+9), '#7d70a6'); B(glow(3)).add(tr(cbox(17, 17, 12, 2), lx, ly, z+27), '#ffd07a'); [B(stone()).add(tr(cbox(4, 4, 13, 1), lx+a*8.4, ly+b*8.4, z+27), '#7d70a6') for a in (-1, 1) for b in (-1, 1)]; B(stone()).add(tr(lathe([(23, 0), (24, 3), (12, 9), (5, 14), (.3, 16)], 6), lx, ly, z+39), '#5b4b84'); [B(stone(), True).add(tube([(lx+math.cos(q)*4, ly+math.sin(q)*4, z+54), (lx+math.cos(q)*13, ly+math.sin(q)*13, z+48.5), (lx+math.cos(q)*24, ly+math.sin(q)*24, z+42)], 1.8, 6), '#b8acd4') for q in np.arange(6)*TAU/6]; B(gold(), True).add(tr(ball(4.4, 12), lx, ly, z+57), '#e8b84a'); luz(lx, ly, 100, '255,200,120', .25); sol(lx, ly, 15)
    grupo(lambda: (B(wood(), True).add(tube([(-44, 0, 3), (40, 0, 3)], 2, 7), '#9a7252'), B(wood()).add(tr(cbox(5, 34, 4, 1), 42, 0, 1), '#8a6448'), [B(wood()).add(tr(cbox(12, 2.4, 3, .6), 49, q*6, 1), '#8a6448') for q in range(-2, 3)]), x+84, y+82, z+8, 2.3)
def rincones(): aldea(); forja(); organo(); dormido(); capullos(); runas(); arena()
CRE = [[(1180, 330), (1290, 470), (1330, 640)], [(1900, 260), (1860, 460), (1960, 640)], [(980, 1180), (860, 1330), (880, 1500)], [(1160, 2560), (1240, 2720), (1200, 2920)], [(2140, 2560), (2190, 2700), (2230, 2860)], [(3000, 960), (2960, 1180), (3040, 1340)], [(2960, 1740), (3010, 1900), (2930, 2040)], [(120, 1720), (200, 1860), (140, 2060)], [(1960, 1700), (2140, 1780), (2230, 1900)]]
def boca(x, y, w, d):   # galería en la pared: hueco negro, peldaños que se pierden dentro y dintel de cristales (d: hacia dónde entra)
    c, s = math.cos(d), math.sin(d); L = lambda a, b: (x+a*c-b*s, y+a*s+b*c); slab(Polygon([L(-10, -w), L(26, -w*1.02), L(70, -w*.8), L(70, w*.8), L(26, w*1.02), L(-10, w)]), 1, 3.4, '#07050c', soil(), .3)
    [B(stone()).add(tr(cbox(12, w*2-10-i*8, 7-i*1.6, 1.6), *L(-14+i*14, 0), 2, rot=d), mix(lin('#8d80b6'), lin('#0c0914'), i*.27)) for i in range(4)]
    for q in (-1, 1): [B(stone()).add(tr(rock(RNG.uniform(17, 27), 1.2), *L(-12+k*17, q*(w+12)), 4+k*8, rot=RNG.uniform(0, 6)), pick(RO, .1)) for k in range(5)]; druza(*L(-16, q*(w+26)), 24, CIA if q > 0 else MOR, 6)
    candil(*L(-34, w+20)); candil(*L(-34, -w-20))
def crestas():   # paredes de roca que parten la cueva en salas, con cristales incrustados
    boca(1600, 52, 44, -math.pi/2); boca(3150, 1540, 44, 0)
    for P_ in CRE:
        L = suave(LineString(P_)); n = int(L.length/15); c = RNG.choice([MOR, CIA, ROS])
        for i in range(n+1):
            p = L.interpolate(i*15); q = i/n; w = math.sin(math.pi*min(1, max(0, .08+q*.84)))**.5
            for j in range(3): s = RNG.uniform(17, 33)*w+6; B(stone()).add(tr(rock(s, 1.15), p.x+RNG.uniform(-22, 22)*w, p.y+RNG.uniform(-22, 22)*w, gz(p.x, p.y)+j*17*w, rot=RNG.uniform(0, 6)), pick(RO, .12))
            if RNG.random() < .3: cristal(p.x, p.y, gz(p.x, p.y)+34*w, RNG.uniform(20, 46), RNG.uniform(4, 8), RNG.uniform(0, 6), RNG.uniform(.3, .9), c)
            sol(p.x, p.y, 30*w+8) if i % 2 == 0 else None
        m = L.interpolate(.5, normalized=True); druza(m.x, m.y+44, 30, c, 7)
DUNAS = [(1760, 520, 150, 1.4), (1000, 1570, 200, .3), (2060, 1230, 190, -.7), (2900, 1190, 170, 1.7), (2030, 2010, 130, .8), (330, 2010, 120, 1.2), (1130, 720, 150, 1.0), (2300, 2960, 170, .1), (460, 3010, 200, .1), (2480, 200, 160, .2), (620, 1720, 150, 1.3)]
VEN = [([(1998, 1690), (2110, 1690), (2230, 1640), (2330, 1700), (2520, 1690)], CIA), ([(1912, 1312), (2030, 1330), (2110, 1230), (2270, 1190), (2400, 1090), (2560, 1130)], ROS), ([(1700, 1186), (1760, 1040), (1740, 900), (1850, 790), (1800, 650), (1820, 470)], MOR), ([(1440, 1200), (1400, 1060), (1290, 960), (1290, 800), (1180, 700), (1160, 560)], CIA), ([(1196, 1600), (1100, 1650), (980, 1665), (850, 1650), (740, 1720), (650, 1690)], VER), ([(1240, 1760), (1120, 1800), (1010, 1900), (880, 1900), (790, 2010)], ROS), ([(1480, 1960), (1440, 2080), (1500, 2190), (1470, 2330), (1500, 2450)], MOR), ([(1730, 1960), (1790, 2060), (1900, 2110), (1920, 2130)], AMB)]
CALZ = [(2075, 1130, 120, 3, -.8, .62), (1150, 1800, 130, 4, .2, .6), (2960, 1250, 110, 5, 1.4, .7), (1770, 760, 95, 6, 1.4, .6), (700, 1800, 100, 7, .4, .6), (2330, 3020, 120, 8, 0, .5), (330, 3060, 110, 9, .1, .5), (2330, 2030, 84, 10, .8, .6)]; TRA = (1140, 640, 96); AMO = (2158, 1985, 66); HUE = (1034, 1590, 250)
LIB = [(TRA[0], TRA[1], 150), (AMO[0], AMO[1], 100), (HUE[0], HUE[1], 120), (HUE[0]-150, HUE[1]-20, 80)]+[(a, b, r*.62) for a, b, r, *_ in CALZ]   # sitio despejado para lo que va encima del suelo
def resto():
    pr = unary_union([Point(a, b).buffer(r*.93) for a, b, r in SITIOS]+[L.buffer(64) for L in CAL.values()]+[sbox(180, 1250, 460, 1372), sbox(360, 1930, 640, 2050)]+[VIA.buffer(64), RIO.buffer(50)]+[LineString(P_).buffer(70) for P_ in CRE]+[LineString(P_).buffer(30) for P_, _ in VEN]+[Point(a, b).buffer(r) for a, b, r in LIB]); reg = sbox(70, 70, 3130, 3130).difference(pr); Q = [MOR, CIA, ROS, VER, AMB]
    ya = []; libre = lambda x, y, d: all(math.hypot(x-a, y-b) > d+r for a, b, r in ya)
    for i, (x, y) in enumerate(dispersa(reg.buffer(-34), 40, 400, 4, 60)[:13]):   # vetas grandes, medianas y pequeñas; entre unas y otras queda roca desnuda
        L, R = ((300, 62), (190, 46), (110, 34))[i % 3]; ang = RNG.uniform(0, TAU); fuera = [a for a in np.arange(ang, ang+math.pi, .2) if reg.contains(LineString([(x-math.cos(a)*L*.5, y-math.sin(a)*L*.5), (x+math.cos(a)*L*.5, y+math.sin(a)*L*.5)]).buffer(R*.5))]
        if not fuera: L, R = 100, 32
        ang = fuera[0] if fuera else ang; c = [MOR, CIA, MOR, ROS, CIA, VER, AMB][i % 7]; veta(x, y, L, R, ang, c); ya.append((x, y, L*.55)); [druza(x+math.cos(a)*(L*.5+38), y+math.sin(a)*(L*.5+38), RNG.uniform(15, 24), c, 5, True, False) for a in (ang+RNG.uniform(-.4, .4), ang+math.pi+RNG.uniform(-.4, .4)) if reg.contains(Point(x+math.cos(a)*(L*.5+38), y+math.sin(a)*(L*.5+38)))]
    k = 0
    for x, y in dispersa(reg.buffer(-26), 90, 250, 11, 60):
        if k >= 17 or not libre(x, y, 105): continue
        c = [VER, MOR, ROS, CIA, AMB, CIA, ROS, MOR, VER, CIA, AMB, MOR, CIA, ROS, VER, ROS, AMB][k % 17]; (geodita, columnas, agujas, caido, druza)[k % 5](x, y, (50, 46, 44, 48, 42)[k % 5]*RNG.uniform(.85, 1.15), c); ya.append((x, y, 60)); k += 1
    for i, (x, y) in enumerate(dispersa(reg, 90, 96, 6, 40)):
        if i % 3: [B(stone()).add(tr(rock(q, .9), x+math.cos(b)*w, y+math.sin(b)*w, gz(x, y)+q*.2, rot=RNG.uniform(0, 6)), pick(RO, .12)) for b, w, q in [(RNG.uniform(0, 6), 0, RNG.uniform(16, 30))]+[(RNG.uniform(0, 6), RNG.uniform(22, 40), RNG.uniform(6, 15)) for _ in range(3)]]; sol(x, y, 26); continue
        R = RNG.uniform(18, 38); estalagmita(x, y, R, pick(RO, .1)); sol(x, y, R*.85)
    pal = [('#5a3fd0', '#8ff0ff'), ('#1f9ab0', '#d8ffb8'), ('#c03f9a', '#ffd8f4')]
    for x, y in dispersa(reg, 170, 58, 8, 30):
        if RNG.random() < .5: rocas([(x+RNG.uniform(-14, 14), y+RNG.uniform(-14, 14), RNG.uniform(6, 20)) for _ in range(3)], RO)
        else: [setita(x+RNG.uniform(-18, 18), y+RNG.uniform(-18, 18), RNG.uniform(6, 13), RNG.choice(pal)) for _ in range(2)]
    borde = sbox(-30, -30, 3230, 3230).difference(irreg(sbox(34, 34, 3166, 3166).buffer(0), -26, 12, 3, 60)); BO = unary_union([sbox(1552, -30, 1648, 80), sbox(3120, 1492, 3230, 1588)])
    for _ in range(1500):
        s = RNG.randrange(4); t = RNG.uniform(0, 3200); d = RNG.uniform(-10, 34); x, y = [(t, d), (t, 3200-d), (d, t), (3200-d, t)][s]; R = RNG.uniform(18, 44)
        if BO.contains(Point(x, y)): continue
        B(stone()).add(tr(rock(R, 1), x, y, 6+(34-d)*.6, rot=RNG.uniform(0, 6)), pick(RO, .1))
    for i in range(90): t = RNG.uniform(60, 3140); d = 44; x, y = [(t, d), (t, 3200-d), (d, t), (3200-d, t)][i % 4]; None if BO.buffer(30).contains(Point(x, y)) else druza(x, y, RNG.uniform(16, 32), RNG.choice(Q), 6, True, i % 4 == 0)
def suelo_():
    CAM = unary_union(M.CAM); shapely.prepare(CAM); LI = unary_union([Point(TRA[0], TRA[1]).buffer(112), Point(AMO[0], AMO[1]).buffer(80)]+[shapely.affinity.rotate(shapely.affinity.scale(Point(a, b).buffer(r), 1, al), an, use_radians=True) for a, b, r, _, an, al in CALZ]); shapely.prepare(LI)
    def cf(X, Y, Z):
        n1, n2, n3 = fnoise(X, Y, .004, 1), fnoise(X, Y, .018, 2), fnoise(X, Y, .08, 3, 2); t = np.clip(.5+.3*n1+.25*n2+.12*n3, 0, 1); c = ramp(t, [(0, '#231f33'), (.35, '#363048'), (.65, '#4a4260'), (1, '#6a5f7c')])
        for x, y, r, col in [(*LAG, 370, '#2c5470'), (*SET, 420, '#2c5450'), (*MIN, 360, '#6b5248'), (*DRA, 320, '#6a4c4a'), (*C, 420, '#4a3a6e'), (2900, 1560, 330, '#4a3f5c'), (1560, 420, 330, '#3a4a66'), (*ALD, 190, '#5a4a52'), (*FOR, 170, '#5c4048'), (*ORG, 200, '#4a3a6e'), (*GOLE, 140, '#2c5054'), (*CAP, 180, '#4a3f6c'), (*RUN, 190, '#2f4a66'), (*ZEN, 150, '#40406a')]: p = (1-sm((np.hypot(X-x, Y-y)+n2*50-r)/120))[..., None]*.65; c = c*(1-p)+lin(col)*(1+.25*n3[..., None])*p   # cada sitio con su color
        # estratos: la roca de la cueva aflora en capas de distinto tono, cada una con su canto claro a la luz y su sombra al otro lado
        h = lambda x, y: gnoise(x, y, .0021, 61, 2)*4.4+gnoise(x, y, .009, 62, 2)*.34; H0 = h(X, Y)+10; dx = h(X+5, Y+5)+10-H0; i = np.floor(H0).astype(int); f = H0-i; g_ = np.maximum(np.abs(dx)/7.07, 3e-3); borde = np.minimum(f, 1-f)/g_
        T_ = np.array([lin(q) for q in ('#4b4170', '#39406a', '#5d4f80', '#3c3760', '#42557c', '#584a74', '#34345a', '#655c8e')]); capa = T_[i % 8]; c = c*.45+capa*(.62+.38*t[..., None]+.12*n3[..., None])
        fino = .5+.5*np.sin(f*22+n3*1.4); c = c*(1+.10*(fino[..., None]-.5))   # láminas finas dentro de cada capa
        can = np.exp(-(borde/3.2)**2)[..., None]; cae = np.sign(dx)*np.where(f < .5, 1, 1)
        c = c*(1-can*.4*(f > .5)[..., None])+0*c; c = c*(1-can*.36*(f <= .5)[..., None])+lin('#a596d6')*can*.36*(f <= .5)[..., None]
        for x, y, r, a in DUNAS:   # polvo de cristal acumulado: claro, con rizos como los de una duna
            q = np.hypot((X-x)*math.cos(a)+(Y-y)*math.sin(a), (-(X-x)*math.sin(a)+(Y-y)*math.cos(a))*1.5)+n2*46+n3*8; m = np.clip((r-q)/46, 0, 1)[..., None]; m = m*m*(3-2*m); u = (X-x)*math.cos(a+.5)+(Y-y)*math.sin(a+.5); ri = np.sin(u*.33+gnoise(X, Y, .02, 63, 2)*3.4); arena_ = lin('#9d90cc')*(1+.17*ri[..., None]+.1*n3[..., None]+.12*n2[..., None]); c = c*(1-m*.9)+arena_*m*.9
        v = np.abs(fnoise(X+40*n2, Y+40*n1, .0075, 9, 2)); w = np.clip(1-v/.011, 0, 1)[..., None]**1.4*sm((fnoise(X, Y, .0045, 77, 2)+.05)/.3)[..., None]; c = c*(1-w*.6)+lin('#8a62c8')*w*.6   # vetas finas de mineral
        m = np.clip(1-shapely.distance(CAM, shapely.points(X, Y))/22+n3*.4, 0, 1)[..., None]*.5; return c*(1-m)+lin('#3a3058')*m
    suelo(cf, 6, mat('caverna', .72, noise=.26, nscale=3, bump=.9, bscale=11, ao=.8, spec=.5)); seed(9); g = laguna.g.buffer(14)
    for _ in range(9000):   # esquirlas y musgo que brilla
        px, py = RNG.uniform(10, 3190), RNG.uniform(10, 3190); q = Point(px, py)
        if CAM.contains(q) or g.contains(q) or LI.contains(q): continue
        k = RNG.random(); z = gz(px, py)
        if k < .3: B(cris()).add(tr(punta(RNG.uniform(5, 15), RNG.uniform(1.6, 3.4), 5, .4), px, py, z, rot=RNG.uniform(0, 6), tilt=('X', RNG.uniform(.2, 1))), pick(RNG.choice([MOR, CIA, ROS])))
        elif k < .75: B(stone()).add(tr(rock(RNG.uniform(1.6, 5), .6), px, py, z), pick(RO, .12))
        else: matas(np.array([px]), np.array([py]), RNG.uniform(5, 10), ['#3f7a90', '#4a9a92', '#5a5ab0'], k=7)
# ---------------------------------------------------------------- piezas
def elip(x, y, z, a, b, c, col, m=None): q = ball(1, 24); B(m or mat('pelo', .85), True).add(tr((q[0]*np.array([a, b, c]), q[1]), x, y, z), col)
def enano(c1='#c0503a', barba='#e8d8c0'): [elip(4, q*5, 2, 6, 3.6, 2.6, '#3a2a24') for q in (-1, 1)]; elip(0, 0, 13, 11, 13.4, 11, c1); [B(cloth(), True).add(tubo([(0, q*12, 18), (8, q*15, 15), (15, q*9, 14)], 4.6, 9, 3.6), c1) for q in (-1, 1)]; elip(3, 0, 25, 8, 8, 7, '#e8b48f'); [elip(9.5, q*3.4, 20, 4.6, 4, 6, barba) for q in (-1, 0, 1)]; elip(11, 0, 25, 2.4, 2.4, 2.2, '#d99a78'); B(metal(), True).add(tr(lathe([(10.6, 0), (10.4, 1.6), (8.4, 2.6), (7.6, 7), (4, 10), (.4, 11)], 26), .4, 0, 28), '#f0b83a'); B(glow(4), True).add(tr(ball(2.6, 10), 8.6, 0, 33), '#fff0b0'); B(wood(), True).add(tube([(14, -12, 13), (17, 17, 15)], 1.7, 8), '#8a6448'); B(metal(), True).add(tubo([(9, 18, 15), (17, 17.6, 17), (26, 15, 15)], 2.5, 8, .8), '#c9cde0')
def polilla():
    elip(0, 0, 9, 11, 4, 4, '#e8dcff'); elip(9, 0, 10, 4.4, 4, 4, '#c9b4f5'); mem = mat('ala', .5, noise=.1, emit=.5)
    for q in (-1, 1):
        for P_, c1, c2, zz in [([(5, 3), (13, 13), (20, 25), (16, 34), (4, 34), (-3, 23), (-3, 8)], '#5ab4f0', '#d8f6ff', 11), ([(-1, 3), (0, 15), (-7, 25), (-18, 25), (-25, 15), (-19, 6), (-8, 3)], '#8a5ae8', '#e6d0ff', 10)]:
            for k, (e, c) in enumerate([(0, c1), (-2.2, c2), (-4.4, c1)]):
                g = Polygon(P_).buffer(-4).buffer(4).buffer(e); B(mem, True).add(prism([(x, y*q) for x, y in g.exterior.coords[:-1]], zz+k*.5, zz+.6+k*.5, .2), c)
        B(glow(1.4), True).add(tr(cyl(4.2, .6, 18, .2), 10, q*24, 13.2), '#fff0ff'); B(cloth(), True).add(tr(cyl(2, .7, 14, .2), 10, q*24, 13.6), '#3a2a6a'); B(cloth(), True).add(tubo([(12, q*2, 12), (18, q*5, 14), (22, q*10, 13)], .8, 5), '#e8dcff')
def golem(): rr = lambda s, x, y, z, c='#5a4f7c': B(stone()).add(tr(rock(s, .9), x, y, z, rot=RNG.uniform(0, 6)), jit(c, .08)); rr(21, 0, 0, 20); [rr(12, 4, q*22, 22) for q in (-1, 1)]; [rr(9, 14, q*25, 14, '#67598c') for q in (-1, 1)]; rr(11, 9, 0, 34, '#67598c'); [B(glow(4), True).add(tr(ball(2, 8), 18, q*4, 38), '#7df0ff') for q in (-1, 1)]; [B(cris()).add(tr(punta(L, r, 6, .3), x, y, 30, rot=a+math.pi/2, tilt=('X', i)), pick(CIA)) for x, y, L, r, a, i in [(-8, 0, 26, 5, 3.1, .5), (-10, 9, 20, 4, 2.4, .7), (-10, -9, 20, 4, 3.9, .7), (-2, 17, 16, 3.6, 1.6, .7), (-2, -17, 16, 3.6, 4.7, .7)]]
def ajolote(): c = '#ffb0d8'; B(gloss(), True).add(tubo([(-34, 4, 5), (-22, -3, 6), (-8, 0, 8), (6, 0, 9)], 4, 12, 9), c); elip(-20, 0, 7, 16, 2.4, 8, '#ff94c8', gloss()); elip(14, 0, 10, 11, 12, 8, c, gloss()); [B(gloss(), True).add(tubo([(8, q*10, 11), (4, q*(17+k*2), 14), (-4+k*7, q*(23+k), 12)], 2, 7, .7), '#ff4f9a') for q in (-1, 1) for k in range(3)]; [elip(18, q*7.4, 15, 2, 2, 2, '#1a1530', gloss()) for q in (-1, 1)]; [B(gloss(), True).add(tubo([(a, q*7, 5), (a+3, q*14, 3), (a+7, q*17, 2)], 2.4, 7, 1.4), c) for a in (4, -10) for q in (-1, 1)]
def piezas(out):
    for i, (c1, c2, c, r) in enumerate([('#8f1f6e', '#ff7ac4', '#ffd6f0', 1), ('#5a2396', '#c070ff', '#ffe6b0', 2), ('#0f4f86', '#3fd0dc', '#d8fff0', 3), ('#2c2a9a', '#7a86ff', '#a8f4ff', 4)]): seed(500+i); grupo(lambda: [sombrero(110, c1, c2, c, r), motas(108, c, r)], 130+i*260, 130)
    for i, (f, k) in enumerate([(lambda: mina_carro(), 1.15), (enano, 2.0), (lambda: enano('#3f7ab0', '#c0622a'), 2.0), (polilla, 1.5), (golem, 1.55), (ajolote, 1.5)]): seed(700+i); grupo(f, 65+i*130+[0, -6, -6, 0, 0, 6][i], 325, 0, 0, k)
    shoot(out, 0, 0, 1040, 390, 1.4, 40, alpha=True)
def mina_carro(): B(metal()).add(tr(cbox(54, 36, 6, 2), 0, 0, 10), '#4a4460'); slab(rrect(-31, -22, 31, 22, 5).difference(rrect(-27, -18, 27, 18, 4)), 14, 36, '#a8745a', metal()); [B(metal()).add(tr(cbox(4, 46, 24, 1), a, 0, 13), '#6b5a66') for a in (-20, 20)]; [B(cris()).add(tr(lathe([(.2, -4), (6, 0), (3.6, 3)], 6), RNG.uniform(-21, 21), RNG.uniform(-12, 12), 30+RNG.uniform(0, 7), rot=RNG.uniform(0, 6)), pick(RNG.choice([MOR, CIA, ROS]))) for _ in range(38)]
def ribera():   # cantos en el tramo del río que se quedaba con la orilla recta
    seed(977); L = RIO.buffer(3).exterior
    for d in np.arange(0, L.length, 15):
        p = L.interpolate(d+RNG.uniform(-3, 3))
        if not (1372 < p.y < 1940) or RNG.random() < .1: continue
        r = RNG.uniform(7, 15); q = L.interpolate(d+1); n = math.atan2(q.y-p.y, q.x-p.x)+math.pi/2; o = RNG.uniform(-3, 5); X, Y = p.x+math.cos(n)*o, p.y+math.sin(n)*o; B(stone()).add(tr(rock(r, .72), X, Y, RNG.uniform(-3, 1)+r*.2, rot=RNG.uniform(0, 6)), pick(RO, .07))
def quebrada(P, w0, w1, G, paso=7):   # raja de luz: contorno mellado que se afila
    Q = np.array(LineString(P).segmentize(paso).coords); n = len(Q); t = np.linspace(0, 1, n); o = np.cumsum([G.uniform(-1, 1) for _ in range(n)]); o = (o-np.linspace(o[0], o[-1], n))*2.1; d = np.gradient(Q, axis=0); d /= np.maximum(np.hypot(*d.T), 1e-6)[:, None]; N_ = np.c_[-d[:, 1], d[:, 0]]; Q = Q+N_*o[:, None]; w = np.maximum(.5, (w0*(1-t)+w1*t)*np.array([G.uniform(.45, 1.35) for _ in range(n)])); return Polygon(list(map(tuple, Q+N_*w[:, None]))+list(map(tuple, (Q-N_*w[:, None])[::-1]))).buffer(0), Q
def rock_(G, r): return rock(r, .8)
def venas():   # la luz de la gran geoda corre por las grietas del suelo hasta los rincones de la cueva, y donde asoma crecen cristalitos
    G = random.Random(31); no = unary_union([Point(a, b).buffer(r*.9) for a, b, r in SITIOS[1:]]+[Point(*C).buffer(392)]+M.CAM+[VIA.buffer(34), RIO.buffer(30)]+[LineString(P_).buffer(44) for P_ in CRE]); DATA['venas'] = []
    for P, c in VEN:
        h, rgb = LUZ[id(c)]; L = suave(LineString(P)); g, Q = quebrada(L.coords, 4.6, .7, G); R_ = [g]; DATA['venas'].append([[round(v) for p in L.simplify(4).coords for v in p], rgb])
        for k in range(5): t = G.uniform(.1, .9); p = L.interpolate(t, normalized=True); q = L.interpolate(t+.03, normalized=True); a = math.atan2(q.y-p.y, q.x-p.x)+G.choice([-1, 1])*G.uniform(.5, 1.1); l = G.uniform(50, 130)*(1.1-t); R_.append(quebrada([(p.x, p.y), (p.x+math.cos(a)*l*.5, p.y+math.sin(a)*l*.5), (p.x+math.cos(a+.4)*l, p.y+math.sin(a+.4)*l)], 2.2*(1.1-t), .35, G)[0])
        R_ = unary_union(R_).difference(no)
        for q in polys(R_.buffer(.7, join_style=2)): drape(q, M.hf, 1.1, '#1a1430', stone(), 9)
        for q in polys(R_.buffer(-1.2)): drape(q, M.hf, 1.6, mix(h, '#241a4a', .35), glow(.9), 9)
        fo = [G.uniform(0, 1) for _ in range(4)]   # el filón no es una raya: cristalitos que brotan de la raja, a rodales, grandes en los focos y como granos entre ellos
        for d in np.arange(6, L.length-6, 3.4):
            t = d/L.length; p = L.interpolate(d); p = Q[min(len(Q)-1, int(t*len(Q)))]; k = (.3+.95*max(math.exp(-((t-f_)/.055)**2) for f_ in fo))*(1.15-.6*t)
            if no.contains(Point(*p)) or G.random() < .22: continue
            a = G.uniform(0, TAU); x, y = p[0]+G.uniform(-1, 1)*(2+7*k), p[1]+G.uniform(-1, 1)*(2+7*k); cristal(x, y, M.hf(np.array([x]), np.array([y]))[0]-1, G.uniform(9, 30)*k+4, G.uniform(1.8, 4.6)*k+1, a, G.uniform(.2, 1.05), c)
            if k > .8 and G.random() < .3: B(stone()).add(tr(rock_(G, G.uniform(4, 9)), x+math.cos(a)*15, y+math.sin(a)*15, gz(x, y)), pick(RO, .1))
        for t in (.15, .4, .65, .9): p = L.interpolate(t, normalized=True); luz(p.x, p.y, 120, rgb, .1)
def calzada(x, y, R, sd, ang, al):   # calzada de basalto: losas naturales de muchas caras que se apretaron al enfriarse, a distinta altura, comidas por los bordes
    G = random.Random(sd); reg = irreg(shapely.affinity.rotate(shapely.affinity.scale(Point(x, y).buffer(R), 1, al), ang, use_radians=True), -R*.3, R*.12, sd, 40).difference(unary_union(M.CAM).buffer(8)); P_ = []; t = 0; x0, y0, x1, y1 = reg.buffer(40).bounds
    while t < 9000:
        t += 1; p = (G.uniform(x0, x1), G.uniform(y0, y1)); s = 27
        if all((p[0]-a)**2+(p[1]-b)**2 > s*s for a, b in P_): P_.append(p)
    v = Voronoi(P_)
    for i, rg in enumerate(v.point_region):
        q = v.regions[rg]
        if not q or -1 in q: continue
        q = Polygon(v.vertices[q])
        if not reg.contains(q.centroid) or q.area > 2600: continue
        e = reg.exterior.distance(q.centroid); k = min(1, e/60)
        if G.random() > .5+.9*k: continue
        q = q.buffer(-1.7).buffer(-1.5).buffer(1.5); z = gz(q.centroid.x, q.centroid.y); H = 1.5+k*(3+7*(.5+.5*float(gnoise(np.array([q.centroid.x]), np.array([q.centroid.y]), .02, sd, 2)[0])*1.6))+G.uniform(0, 2.4)
        for w in polys(q): B(stone()).add(prism(w, z-6, z+H, 2.2), jit(mix(G.choice(['#5d5580', '#4c4a72', '#6d6494', '#454063', '#57618c']), '#b9aee6', .12*k*G.random()), .05))
def travertino(x, y, R, sd, a0, c='#2fb4d8'):   # pozas escalonadas: cada una rebosa en la siguiente, con el reborde calizo ondulado
    G = random.Random(sd); luz(x, y, R*1.5, '90,225,245', .2); N_ = [(0, 0, .42, 15), (.42, -.5, .36, 11), (.44, .42, .34, 11), (.84, -.12, .37, 7), (.86, .62, .3, 5), (.8, -.86, .29, 5), (1.22, .3, .28, 2.5), (1.2, -.52, .3, 2.5)]
    for i, (u, w, q, h) in enumerate(sorted(N_, key=lambda n: n[3])):
        X, Y = x+R*(math.cos(a0)*(u-.55)-math.sin(a0)*w), y+R*(math.sin(a0)*(u-.55)+math.cos(a0)*w); n = 96; k1, k2, f1, f2 = G.choice([5, 6, 7]), G.choice([11, 13]), G.uniform(0, 6), G.uniform(0, 6); W = lambda e: Polygon([(X+math.cos(t)*R*q*e*(1+.05*math.sin(t*k1+f1)+.03*math.sin(t*k2+f2)), Y+math.sin(t)*R*q*e*(1+.05*math.sin(t*k1+f1)+.03*math.sin(t*k2+f2))) for t in np.linspace(0, TAU, n, endpoint=False)]); z = gz(X, Y)+h
        for e, dz, col in ((1.16, -h*.62, '#7f76a4'), (1.09, -h*.3, '#a79dcb'), (1.03, -.4, '#aba2cd')): slab(W(e), z-h-6, z+dz, col, gloss(), 1.6)
        slab(W(1).difference(W(.9)), z-4, z+2.2, '#c9c0e6', gloss(), 1.1); poza_(W(.91), z+.7, c, sd+i, 1.15)
    P0 = (x-R*.55*math.cos(a0), y-R*.55*math.sin(a0)); druza(P0[0]-R*.44*math.cos(a0), P0[1]-R*.44*math.sin(a0), R*.24, CIA, 8, False, False)
def amonite(x, y, R, sd):   # fósil enorme que asoma en la roca lavada: espiral de costillas, con su losa rota alrededor
    G = random.Random(sd); z = gz(x, y); los = irreg(Point(x, y).buffer(R*1.35), -R*.2, R*.16, sd, 26); slab(los, z-5, z+2, '#4d466c', stone(), 1.6); slab(los.buffer(-R*.08), z-2, z+3.2, '#6d6592', stone(), 1.4); n = 230; vue = 3.1; V, C_ = [], []; m = 13
    for i in range(n):
        t = i/(n-1); a = t*vue*TAU+.6; r = R*1.02*math.exp(-1.25*(1-t)*vue/1.6); w = r*.46+1.1; cx, cy = x+math.cos(a)*(r-w*.45), y+math.sin(a)*(r-w*.45); cos = .5+.5*math.sin(i*TAU/4.6)
        for j in range(m): b = math.pi*j/(m-1); o = -math.cos(b)*w*.62; V.append((cx+math.cos(a)*o, cy+math.sin(a)*o, z+3+math.sin(b)*(w*.5)*(1+.16*cos))); C_.append(lin('#d9c9a8')*(.62+.45*cos*math.sin(b)) if G.random() < .97 else lin('#8b7a96'))
    F = [[i*m+j, i*m+j+1, (i+1)*m+j+1, (i+1)*m+j][::-1] for i in range(n-1) for j in range(m-1)]; B(gloss(), True).add((np.array(V), F), np.array(C_)); [cristal(x+math.cos(a)*R*1.25, y+math.sin(a)*R*1.25, z, G.uniform(12, 24), G.uniform(3, 5), a, .6, AMB) for a in (.4, 2.2, 2.5, 4.4)]
def costillar(x, y, L, a0, sd):   # esqueleto de una bestia antigua a medio enterrar: espinazo, costillas que se cierran y cráneo con cuernos
    G = random.Random(sd); hue = lambda: jit(G.choice(['#e8dcc4', '#d6c8ae', '#f0e6d2']), .04); m = mat('hueso', .6, noise=.16, nscale=2, bump=.2, bscale=30); pt = lambda u, w, z: (x+math.cos(a0)*u*L-math.sin(a0)*(w*L+.07*L*math.sin(u*3.4)), y+math.sin(a0)*u*L+math.cos(a0)*(w*L+.07*L*math.sin(u*3.4)), gz(x, y)+z)
    for i in range(19): u = -.5+i*.054; s = .024*L*(1-.65*max(0, u)*1.6); B(m, True).add(tr(ball(max(2.4, s), 12), *pt(u, 0, 8*(1-abs(u))+2), rot=a0, s=(.8, 1.1, 1)), hue()); i % 2 == 0 and B(m, True).add(tube(cur([pt(u, 0, 10), pt(u+.012, 0, 17)]), 1.7, 6, .5), hue())
    for i in range(8):
        u = -.36+i*.075; g = math.sin(math.pi*(i+1.4)/9.4)
        for s in (-1, 1):
            if (i, s) in ((3, 1), (6, -1)): B(m, True).add(tube(cur([pt(u, 0, 8), pt(u+.01, s*.07, 14)]), 3, 8, 2), hue()); continue
            B(m, True).add(tube(cur([pt(u, 0, 8), pt(u+.02, s*.11*g, 26*g), pt(u+.05, s*.2*g, 20*g), pt(u+.085, s*.21*g, -3)]), 3.1, 8, 1.3), hue())
    X, Y, Z = pt(-.62, 0, 6); q = lambda u, w, z=0: (X+math.cos(a0)*u-math.sin(a0)*w, Y+math.sin(a0)*u+math.cos(a0)*w, Z+z); k = L*.1
    B(m, True).add(tr(ball(k*.62, 20), *q(0, 0), rot=a0, s=(1.05, .86, .7)), '#eadfc8'); B(m, True).add(tr(ball(k*.42, 18), *q(-k*.72, 0, -2), rot=a0, s=(1.5, .72, .6)), '#e2d6bd'); [B(stone(), True).add(tr(ball(k*.17, 12), *q(-k*.16, s*k*.36, k*.27), s=(1.2, 1, .7)), '#241c30') for s in (-1, 1)]; [B(stone(), True).add(tr(ball(k*.06, 8), *q(-k*1.2, s*k*.12, k*.12)), '#241c30') for s in (-1, 1)]
    for s in (-1, 1): B(m, True).add(tube(cur([q(k*.2, s*k*.4, k*.2), q(k*.5, s*k*.95, k*.4), q(k*.05, s*k*1.5, k*.3), q(-k*.6, s*k*1.55, k*.1)]), k*.13, 10, .8), '#cbbb9d')
    for _ in range(9): u, w = G.uniform(-.7, .55), G.uniform(-.3, .3); p = pt(u, w, 1); a = G.uniform(0, 6); B(m, True).add(tube([p, (p[0]+math.cos(a)*G.uniform(9, 20), p[1]+math.sin(a)*G.uniform(9, 20), p[2])], 1.8, 6, 1.4), hue())
def mantos():
    venas(); [calzada(*q) for q in CALZ]
    travertino(*TRA, 21, .5); amonite(*AMO, 22); costillar(*HUE, .18, 23); sol(AMO[0], AMO[1], 46); sol(HUE[0]-156, HUE[1]-28, 24)
if __name__ == '__main__': correr('cristal', [caminos, via, geoda, mina, laguna, dragon, setal, prismas, crestas, rincones, resto, suelo_, ribera, mantos], {'piezas': piezas})
