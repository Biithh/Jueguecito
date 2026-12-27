"""Lo que hay fuera de la muralla de la base: la vuelta de ronda. Lo llama ciudadela.py al final de su escena.
   python extramuros.py salida.png piezas   → extramuros-piezas (4 celdas de 260: cesta llena, cesta vacía, dos molinillos). La vida está en js/134-ciudadela.js (cdExtramuros)."""
import sys; from kit import *
W, H, S0 = 2600, 1700, -12
def straw(): return mat('paja', .85, noise=.12, bump=.3)
def E(x, y, z, rx, ry, rz, col, m=None, n=16, rot=0): v, f = ball(1, n); B(m or gloss(), True).add(tr((v*np.array([rx, ry, rz]), f), x, y, z, rot=rot), col)
def T(p, r, col, m=None, r1=None, n=8): B(m or wood(), True).add(tube(p, r, n, r1) if r1 else tube(p, r, n), col)
def C(x, y, z, w, d, h, col, m=None, b=1.2, rot=0): B(m or wood()).add(tr(cbox(w, d, h, b), x, y, z, rot=rot), col)
def caido(x, y, z, r, L, a, col, m=None): B(m or wood(), True).add(tr(tr(cyl(r, L, 16, .8), tilt=('Y', math.pi/2)), x-math.cos(a)*L/2, y-math.sin(a)*L/2, z, rot=a), col)   # cilindro tumbado
def cesta(x, y, z, r, h=12, col='#c08a46'):   # cesto de mimbre
    for i in range(5): B(cloth(), True).add(tr(torus(r*(.8+.05*i), h*.13, 28, 7), x, y, z+h*.1+i*h*.2), (col, '#a8743a')[i % 2])
    B(soil(), True).add(tr(cyl(r*.86, 1, 24, .2), x, y, z+h*.55), '#5a3c1e')
def fruta(x, y, z, r, n, cols, k=.42): [E(x+math.cos(i*2.4)*r*.8*math.sqrt((i+.3)/n), y+math.sin(i*2.4)*r*.8*math.sqrt((i+.3)/n), z+(1-i/n)*r*.35, r*k, r*k, r*k, cols[i % len(cols)]) for i in range(n)]
def farol(x, y, h=30):   # desde arriba: bandeja de hierro, vidrio encendido entre cuatro varillas y caperuza de latón con su pomo
    T([(x, y, S0), (x, y, S0+h)], 1.7, '#3b4150', metal()); B(metal(), True).add(tr(cyl(10.5, 2.4, 6, .5), x, y, S0+h), '#39404f'); E(x, y, S0+h+7, 8, 8, 6.4, '#ffb347', glow(1.5))
    for j in range(6): a = j*TAU/6; T([(x+math.cos(a)*9, y+math.sin(a)*9, S0+h+2), (x+math.cos(a)*8.4, y+math.sin(a)*8.4, S0+h+9), (x+math.cos(a)*3, y+math.sin(a)*3, S0+h+15)], .9, '#4a5264', metal())
    E(x, y, S0+h+15, 4.6, 4.6, 2.4, '#d9a441', gold()); E(x, y, S0+h+18.4, 1.7, 1.7, 1.7, '#f0c862', gold())
def calabaza(x, y, z, r, c):
    for i in range(8): a = i*TAU/8; E(x+math.cos(a)*r*.46, y+math.sin(a)*r*.46, z+r*.55, r*.58, r*.34, r*.56, jit(c, .07), rot=a)
    T([(x, y, z+r*.95), (x+r*.12, y-r*.2, z+r*1.4)], r*.13, '#5d7a34', leaf(), r*.08)
# ---------------------------------------------------------------- lo que rodea todo: senda de losas, flores a rodales y hiedra que cuelga del risco
def senda(rr):
    P = unary_union([rr.buffer(21)]+[circle(x, y, r+17) for x, y, r in [(20, 20, 78), (W-20, 20, 78), (W-20, H-20, 78), (20, H-20, 78), (860, 8, 52), (1220, 8, 52), (8, 660, 50), (8, 1060, 50), (480, H-8, 50), (1900, 8, 50), (1700, H-8, 50), (W-8, 1220, 50), (W-8, 470, 50)]]).buffer(-14).buffer(14).exterior; n = int(P.length/23)
    for i in range(n):
        p = P.interpolate((i+RNG.uniform(-.12, .12))/n, normalized=True)
        if p.x > 2560 and 240 < p.y < 362: continue   # por ahí cae la cascada
        r = RNG.uniform(7, 11); k_ = RNG.randint(5, 8); a = RNG.uniform(0, TAU); x, y = p.x+RNG.gauss(0, 1.3), p.y+RNG.gauss(0, 1.3); B(stone()).add(prism([(x+math.cos(a+j*TAU/k_)*r*RNG.uniform(.74, 1.12), y+math.sin(a+j*TAU/k_)*r*RNG.uniform(.74, 1.12)) for j in range(k_)], S0, S0+RNG.uniform(8.6, 10.4), 1.6), pick(['#cdb892', '#d8c49e', '#bda883', '#e2d2b0', '#b7a58c']))
def rodales(rr, libre):
    COL = [('#ff8fb8', '#ffd84a'), ('#ffffff', '#ffc928'), ('#a78bfa', '#ffe9a0'), ('#ffd84a', '#e08a1c'), ('#ff7a5a', '#ffd84a'), ('#7fb6ff', '#fff2b0')]
    for i in range(150):
        p = rr.buffer(RNG.uniform(34, 60)).exterior.interpolate((i+RNG.random())/150, normalized=True)
        if libre.contains(p): continue
        c = RNG.choice(COL); q = RNG.uniform(6, 13)
        for j in range(RNG.randint(4, 9)): x, y = p.x+RNG.gauss(0, q), p.y+RNG.gauss(0, q*.7); flower(x, y, S0+RNG.uniform(9, 13), RNG.uniform(3, 4.6), c[0], c[1], RNG.choice([5, 6]))
def hiedra(isl, ocup):
    L = isl.exterior; n = 62
    for i in range(n):
        p = L.interpolate((i+RNG.uniform(-.3, .3))/n, normalized=True); q = L.interpolate(L.project(p)+2); a = math.atan2(q.y-p.y, q.x-p.x); a = a-math.pi/2 if not isl.contains(Point(p.x+math.cos(a-math.pi/2)*5, p.y+math.sin(a-math.pi/2)*5)) else a+math.pi/2
        if p.x > 2600 and 200 < p.y < 400 or MUELLES.contains(p): continue
        fl = RNG.choice(['#ffffff', '#ff9ac6', '#c9a4ff', None, None])
        for k in range(RNG.randint(3, 5)):
            b = a+RNG.uniform(-.5, .5); D = RNG.uniform(24, 58); o = (k-1.6)*9; x0, y0 = p.x-math.sin(a)*o-math.cos(a)*7, p.y+math.cos(a)*o-math.sin(a)*7
            P = [(x0+math.cos(b)*D*u+3*math.sin(u*7+k), y0+math.sin(b)*D*u+3*math.cos(u*6+k), S0+5-6*u-95*u**2.2) for u in np.linspace(0, 1, 9)]; T(P, 1.1, '#4d6b34', leaf(), .5, 5)
            for j in range(16): u = (j+.5)/16*8; h = int(u); f = u-h; X, Y, Z = [P[h][m]*(1-f)+P[min(8, h+1)][m]*f for m in range(3)]; r = 4.6*(1-.35*j/16); s = 1 if j % 2 else -1; E(X-math.sin(b)*s*r*.8, Y+math.cos(b)*s*r*.8, Z+1.6, r, r*.66, 1, jit(('#5d9a3e', '#7dbb4e', '#467e38')[(j+k) % 3], .08), leaf(), 9, b+s*.9); (fl and j % 5 == 2 and flower(X, Y, Z+3, 2.8, fl))
# ---------------------------------------------------------------- norte: gallinero, colada, leñera, calabazar y manzanos
def gallinero():
    [C(q*19, w*12, 0, 4, 4, 9, '#6b4522') for q in (-1, 1) for w in (-1, 1)]; C(0, 0, 8, 46, 32, 22, '#d9b27a'); [C(0, 16.4, 11+i*5, 46, 1, .8, '#a87a44', b=.2) for i in range(4)]
    for s in (-1, 1):
        for i in range(5): B(wood()).add(tr(tr(cbox(54, 5.2, 2, .7), tilt=('X', -s*.62)), 0, s*(3+i*4.1), 44-i*3), pick(['#c8503c', '#b8452f', '#d86a4a']))
    C(0, 0, 45.4, 55, 4, 3, '#8f3527'); B(wood()).add(tr(tr(cbox(34, 11, 1.8, .5), tilt=('Y', .34)), 40, 4, 1), '#b98448'); [C(28+i*6, 4, 9.4-i*2.1, 1.6, 10, 1.6, '#7c4e26', b=.3) for i in range(5)]
    C(2, -23, 10, 30, 11, 8, '#c08a46'); [B(soil(), True).add(tr(cyl(4.2, 1, 14, .2), -8+i*10, -23, 17.6), '#6a4a24') for i in range(3)]; [E(-8+i*10+q, -23+w, 19.6, 2.3, 1.9, 1.7, c) for i in range(3) for q, w, c in ((-1.4, -.8, '#fff3e0'), (1.6, .9, '#e8c49a'))]
    B(metal(), True).add(tr(lathe([(9, 0), (9, 3.4), (7.8, 3.4), (7.6, 1.6)], 24), 62, -14), '#9aa6b8'); B(gloss(), True).add(tr(cyl(7.8, 1, 24, .1), 62, -14, 1.6), '#6fc4e8'); C(66, 14, 0, 26, 8, 5, '#8a5a30'); [E(56+i*3.4, 14+(i % 2)*2-1, 5, 2, 1.4, 1, '#f0c44a', soil(), 7) for i in range(7)]
def cercado(x0, x1, y):   # valla de estacas por el lado del vacío
    n = round((x1-x0)/15); [C(x0+(x1-x0)*i/n, y+RNG.gauss(0, .5), S0, 4.4, 3, 21+RNG.uniform(-1.5, 1.5), pick(['#f3ead6', '#e8dcc2', '#fff6e4'])) for i in range(n+1)]; [T([(x0, y+1.4, S0+z), (x1, y+1.4, S0+z)], 1.2, '#e2d5ba') for z in (8, 16)]
def abrevadero(): C(0, 0, 0, 44, 16, 9, '#8a5a30'); C(0, 0, 8, 38, 11, 1.4, '#58b8de', gloss(), .3); [C(q*21, 0, 0, 3, 18, 11, '#6b4522') for q in (-1, 1)]
def cobertizo():   # aprisco: techo de paja sobre cuatro postes, con pacas debajo
    [T([(q*30, w*15, 0), (q*30, w*15, 30)], 2.4, '#7c4e26') for q in (-1, 1) for w in (-1, 1)]; n = 900; X, Y = NR.uniform(-40, 40, n), NR.uniform(-20, 20, n)
    for s in (-1, 1): B(straw()).add(tr(tr(cbox(80, 25, 4, 1.4), tilt=('X', -s*.42)), 0, s*11, 32), '#d9ad4c')
    [T([(x, y, 43.5-abs(y)*.45), (x+u, y+(6 if y > 0 else -6), 40-abs(y)*.45)], .75, c, straw(), .3, 4) for x, y, u, c in zip(X, Y, NR.normal(0, 1.6, n), [('#f0cc6a', '#c99538', '#e6bb58', '#b5822e')[i % 4] for i in range(n)])]; T([(-39, 0, 42), (39, 0, 42)], 2.8, '#b98432', straw())
def colada():   # la ropa tendida entre las dos torres, con el viento hinchándola
    [T([(q, 0, 0), (q, 0, 42)], 2.4, '#7a4d24') for q in (-66, 66)]; [T([(q, -9, 39), (q, 9, 39)], 1.6, '#7a4d24') for q in (-66, 66)]
    for l, y in ((0, -7), (1, 7)):
        P = lambda u: (u*66, y, 40-5*(1-u*u)); T([P(u) for u in np.linspace(-1, 1, 15)], .7, '#efe6d0', cloth(), n=5)
        for i, (u, w, d, c) in enumerate([(-.74, 22, 24, '#fff8ea'), (-.3, 19, 19, '#e8574a'), (.06, 12, 16, '#f4b83c'), (.44, 26, 25, '#8fc4ee')] if l else [(-.6, 14, 17, '#6fb8a0'), (-.2, 26, 22, '#f7a8c4'), (.3, 13, 18, '#fff8ea'), (.62, 18, 17, '#8a78d8')]):
            x0 = u*66; V = []; F = []; n, m = 9, 7
            for a in range(n):
                for b in range(m): s = a/(n-1)-.5; t = b/(m-1); V.append((x0+s*w*(1+.05*t), y+t*d*.86+2.6*math.sin(s*6+i*2+t*2)*t, 38-t*9+2.4*math.sin(s*8+i)*t))
            for a in range(n-1): F += [[a*m+b, (a+1)*m+b, (a+1)*m+b+1, a*m+b+1] for b in range(m-1)]
            B(cloth(), True).add((np.array(V), F), c); B(cloth(), True).add((np.array(V)-[0, 0, .8], [f[::-1] for f in F]), c); [C(x0+q*w*.36, y, 37, 1.6, 3.4, 4, '#c98b4a', b=.3) for q in (-1, 1)]
            if c in ('#e8574a', '#8fc4ee', '#f7a8c4'): [B(cloth(), True).add(tr(cbox(w*.98, 2.2, .7, .2), x0, y+d*q, 38.6-9*q), '#ffffff') for q in (.36, .6)]
    cesta(38, 19, 0, 11, 10); [E(38+q, 19+w, 9, 5.4, 4, 3, c, cloth()) for q, w, c in ((-3, -2, '#fff8ea'), (4, 1, '#8fc4ee'), (-1, 4, '#f7a8c4'))]
def lenera():
    for j in range(3):
        for i in range(9-j): caido(-34+i*8.6+j*4.3, 0, 4.2+j*7.3, 4.1, 26, math.pi/2, pick(['#7c5230', '#6b4526', '#8a5e38'])); [B(wood(), True).add(tr(tr(cyl(3.6, .6, 14, .1), tilt=('X', math.pi/2)), -34+i*8.6+j*4.3, 13.6, 4.2+j*7.3), '#e6bf86')]
    [C(q, 0, 0, 3, 30, 27, '#5b3a1e') for q in (-41, 40)]; B(wood(), True).add(tr(lathe([(14, 0), (12, 4), (11.6, 14)], 22), 70, 3), '#6b4526'); B(wood(), True).add(tr(cyl(11, .8, 22, .2), 70, 3, 13.6), '#e2b87c'); [B(wood(), True).add(tr(torus(r, .4, 22, 4), 70, 3, 14.6), '#a8763c') for r in (3.4, 7)]
    T([(72, 1, 15), (88, -13, 25)], 1.5, '#b98448'); B(metal()).add(tr(prism([(-6, -4), (3, -3), (3, 3), (-6, 5)], 0, 2.4, .6), 71, 2, 15, rot=2.4), '#c8d2e0'); [caido(92+q, 10+w, 2.6, 2.8, 18, a, '#d9ab70') for q, w, a in ((0, 0, .4), (4, -8, 1.3), (-8, 7, -.5))]
def calabazar(x0, x1, y):
    n = int((x1-x0)/34)
    for i in range(n):
        x = x0+i*34+RNG.uniform(-4, 4); yy = y+RNG.uniform(-7, 7); calabaza(x, yy, S0+3, RNG.uniform(10, 14.5), RNG.choice(['#f08a24', '#e8741a', '#f6a83a', '#f2dfb0'])); T([(x+13*math.cos(a*2.1), yy+9*math.sin(a*2.1), S0+7) for a in np.linspace(0, 2.4, 9)], .9, '#5d8a3a', leaf())
        for j in range(6): a = j*1.05+i; X, Y = x+math.cos(a)*17, yy+math.sin(a)*13; B(leaf(), True).add(tr(prism(star(0, 0, RNG.uniform(6.5, 8.5), 5, 5, a), 0, 1, .4), X, Y, S0+RNG.uniform(9, 12)), pick(['#4d8a3a', '#66a848', '#7cbc54']))
def manzano(x, y, r, sd):
    seed(sd); T([(x, y, S0), (x+1, y, S0+26)], 4, '#6b4526', None, 3); bush(x, y, r, S0+28, blobs=[(math.cos(a)*r*.46, math.sin(a)*r*.42, 2, r*.62) for a in (0, 1.3, 2.6, 3.9, 5.1)]+[(0, 0, 8, r*.62)], leafs=5.6, dens=.1); [E(x+math.cos(i*2.4)*r*.86*math.sqrt((i+.5)/15), y+math.sin(i*2.4)*r*.8*math.sqrt((i+.5)/15), S0+28+r*(.95-.34*i/15), 3.4, 3.4, 3.4, ('#e23b34', '#f2553c', '#f6c23c')[i % 3]) for i in range(15)]
def escalera(): [T([(q, 0, 0), (q*.7, -20, 44)], 1.6, '#b98448') for q in (-7, 7)]; [T([(-7+.3*i, -2.9*i-2, 6.4*i+4), (7-.3*i, -2.9*i-2, 6.4*i+4)], 1.2, '#c99a58') for i in range(6)]
# ---------------------------------------------------------------- oeste: viña, girasoles y mirador
def vina(x, y0, y1):
    n = round((y1-y0)/52); [T([(x, y0+(y1-y0)*i/n, S0), (x, y0+(y1-y0)*i/n, S0+36)], 2.2, '#7c5a38') for i in range(n+1)]; [T([(x, y0, S0+z), (x, y1, S0+z)], .6, '#c9ccd4', metal(), n=5) for z in (20, 33)]
    for i in range(int((y1-y0)/6)):
        y = y0+i*6+RNG.uniform(-2, 2)
        for j in range(3): a = RNG.uniform(0, TAU); B(leaf(), True).add(tr(tr(prism(star(0, 0, RNG.uniform(5.4, 7.6), 4.2, 5, a), 0, .9, .3), tilt=('X', RNG.uniform(-.5, .5))), x+RNG.gauss(0, 6), y, S0+RNG.uniform(22, 37)), pick(['#5a9a3c', '#77b84c', '#94cc5c', '#4b8636']))
    for i in range(int((y1-y0)/21)):
        y = y0+11+i*21+RNG.uniform(-4, 4); s = 1 if i % 2 else -1; c = ('#7a3aa8', '#9a4ec4', '#642e92') if i % 3 else ('#b8d458', '#d2e67a', '#9cc040'); [E(x+s*(11+w*1.5), y+q, S0+34-w*2.4, 3, 3, 3, c[(k+w) % 3], n=10) for w in range(4) for k, q in enumerate(np.linspace(-1, 1, 4-w)*(4-w)*1.7 if w < 3 else [0])]
def girasoles(x, y0, n):
    for i in range(n):
        X, Y = x+(-1)**i*7+RNG.gauss(0, 1), y0+i*25; s = RNG.uniform(10.5, 13); T([(X-3, Y+4, S0), (X, Y, S0+36)], 1.5, '#5b8a34', leaf()); [E(X-2+math.cos(a)*9, Y+2+math.sin(a)*9, S0+13+4*j, 8.4, 5, 1, ('#5a9a3c', '#77b84c')[j % 2], leaf(), 10, a) for j, a in enumerate((.6, 2.4, 4.1, 5.5))]
        for v, m in ((0, 14), (1, 13)): [B(leaf(), True).add(tr(tr((ball(1, 10)[0]*np.array([s*.42, s*.17, .7]), ball(1, 10)[1]), tilt=('Y', .12)), X+math.cos(u)*s*(.8 if v else .72), Y+math.sin(u)*s*(.8 if v else .72), S0+38+v, rot=u), jit('#f8c02a' if v else '#ec9e1e', .07)) for u in np.arange(m)*TAU/m+v*.24]
        E(X, Y, S0+39, s*.46, s*.46, 3, '#5a3418', soil()); [E(X+math.cos(q*2.4)*s*.1*math.sqrt(q), Y+math.sin(q*2.4)*s*.1*math.sqrt(q), S0+41.6, .8, .8, .8, ('#9a6a30', '#3a2010')[q % 2], soil(), 6) for q in range(14)]
def tarima(P, L=None):   # tablones sobre vigas, con el contorno P
    x0, y0, x1, y1 = P.bounds; i = 0; x = x0
    while x < x1: q = P.intersection(sbox(x+.5, y0-1, x+8.3, y1+1)); [B(wood()).add(prism(g, 0, 4, .8), ('#b98448', '#a9753f', '#c99255', '#b07c44')[(i*7+3*(i//2)) % 4]) for g in polys(q) if g.area > 6]; x += 8.8; i += 1
def mirador():   # balcón de tablas que vuela sobre el vacío: barandilla, banco, farol y mesa con té
    P = sbox(-34, -52, 34, 52).union(circle(-34, 0, 52).intersection(sbox(-90, -52, -34, 52))); tarima(P); [T([(-20, q, 0), (-62, q*.6, -46)], 3.4, '#6b4522') for q in (-34, 0, 34)]
    A = [(20, -52)]+[(-34, -52)]+[(-34+52*math.cos(a), 52*math.sin(a)) for a in np.linspace(-math.pi/2, -3*math.pi/2, 13)][1:-1]+[(-34, 52), (20, 52)]; [T([(x, y, 3), (x, y, 25)], 1.9, '#8a5a30') for x, y in A]; [E(x, y, 26, 2.8, 2.8, 2.8, '#e8b84a', gold(), 12) for x, y in A]; T([(x, y, 23) for x, y in A], 2, '#c98b4a'); T([(x, y, 13) for x, y in A], .9, '#e8dcc0', cloth(), n=5)
    [C(-14+i*5, 0, 12, 4.2, 44, 2, '#c99255', b=.6) for i in range(3)]; [C(-9, w, 4, 12, 3, 8, '#5f6775', metal()) for w in (-17, 17)]; [C(1.5, 0, 16+i*4, 2, 44, 3, '#b98448', b=.5) for i in range(2)]; C(-10, -12, 14, 9, 12, 3, '#e8574a', cloth(), 1.4, .2)
    B(wood(), True).add(tr(lathe([(7, 0), (3, 3), (2.6, 12), (11, 15), (11, 17)], 22), -46, 18, 4), '#a8733f'); B(gloss(), True).add(tr(lathe([(3.4, 0), (4.8, 3), (3, 6), (.6, 8)], 18), -48, 17, 21), '#e8f0f8'); T([(-44, 17, 23), (-40, 17, 26)], .8, '#e8f0f8', gloss()); [B(gloss(), True).add(tr(lathe([(1.6, 0), (2.6, 2.4), (2.2, 2.4), (1.4, .8)], 14), *q, 21), '#fff') for q in ((-42, 22), (-50, 24))]
def tele():   # catalejo de latón apuntando al horizonte
    [T([(0, 0, 24), (math.cos(a)*11, math.sin(a)*11, 0)], 1.5, '#7c4e26') for a in (0, 2.1, 4.2)]; T([(12, 0, 23), (-8, 0, 29)], 3.4, '#d9a441', gold()); T([(-8, 0, 29), (-22, 0, 33)], 4.6, '#3a6fa8', gloss()); T([(-22, 0, 33), (-24, 0, 33.6)], 5.4, '#e8b84a', gold()); T([(12, 0, 23), (18, 0, 21.4)], 2.4, '#3b4150', metal())
# ---------------------------------------------------------------- sur: muelle de carga, embarcadero del pescador, tienda y semillero
def muelle():   # plataforma de tablones que vuela sobre las nubes, con su grúa: de la polea cuelga la cesta que dibuja el juego
    tarima(sbox(-78, -26, 78, 74)); [T([(q, 26, 0), (q, 2, -58)], 4, '#6b4522') for q in (-60, -20, 20, 60)]; C(0, 73, -5, 158, 6, 8, '#7c4e26'); [(C(q, 70, 3, 8, 8, 16, '#6b4522'), B(gold(), True).add(tr(cyl(4.6, 2, 14, .6), q, 70, 19), '#e8b84a')) for q in (-74, -30, 30, 74)]
    [T([(a, 70, 15), ((a+b)/2, 70, 9), (b, 70, 15)], 1.4, '#e2cfa0', cloth()) for a, b in ((-74, -30), (30, 74))]
    C(-14, 18, 4, 22, 22, 5, '#5f6775', metal()); C(-14, 18, 8, 13, 13, 44, '#8a5a30'); B(wood()).add(tr(tr(cbox(8, 92, 8, 1.4), tilt=('X', -.06)), -14, 62, 50), '#a8733f'); T([(-14, 18, 26), (-14, 58, 50)], 3, '#6b4522'); [C(-14, w, 49, 11, 4, 11, '#5f6775', metal()) for w in (24, 60, 98)]
    B(metal(), True).add(tr(tr(torus(8, 2.4, 22, 8), tilt=('Y', math.pi/2)), -14, 104, 52), '#4a5262'); B(gold(), True).add(tr(ball(3, 10), -14, 104, 52), '#e8b84a'); T([(-14, 104, 60), (-14, 30, 60), (-14, 10, 30)], 1.3, '#efe0b8', cloth()); B(wood(), True).add(tr(tr(cyl(6.6, 20, 18, .8), tilt=('Y', math.pi/2)), -24, 8, 26), '#c99255'); T([(-2, 8, 26), (2, 8, 26), (2, 16, 32), (7, 16, 32)], 1.5, '#3b4150', metal())
    for x, y, s, r in ((-56, 6, 28, .12), (-55, 7, 20, .5), (52, 0, 30, -.1), (30, -8, 22, .3)): crate(x, y, s, r, 4 if s != 20 else 31)
    barrel(-32, -8, 11, 25, 4); barrel(60, 34, 12, 27, 4); [E(q, w, 8, 11, 8, 7, c, cloth(), 16, a) for q, w, c, a in ((-60, 42, '#e2cfa0', .2), (-46, 50, '#d4be8a', -.5), (34, 44, '#e2cfa0', 1.1))]; [T([(-60+q, 42, 13), (-60+q, 42, 17)], 1.6, '#a87a44', cloth()) for q in (0,)]
    cesta(44, 24, 4, 10, 9); fruta(44, 24, 12, 9, 9, ['#f08a24', '#f6a83a', '#e8741a'], .4)
def embarcadero():   # pasarela estrecha para pescar nubes: cubo, farol, redes y una caña de repuesto
    tarima(sbox(-22, -34, 22, 78)); [T([(q, 20, 0), (q, -2, -50)], 3, '#6b4522') for q in (-14, 14)]; [C(q*20, w, 0, 6, 6, 15+4*(w > 60), '#7c4e26') for q in (-1, 1) for w in (-24, 24, 72)]; C(0, 76, -4, 46, 5, 7, '#7c4e26')
    B(metal(), True).add(tr(lathe([(6, 0), (7.4, 11), (6.8, 11), (6.4, 8)], 20), -12, 44, 4), '#8fa6bc'); B(gloss(), True).add(tr(cyl(6.6, 1, 20, .2), -12, 44, 11), '#dff2ff'); [E(-12+q, 44+w, 13, 4, 1.8, 1.6, '#bfe0f6', gloss(), 10, a) for q, w, a in ((-1, -1, .5), (2, 2, -.7))]
    T([(12, 6, 5), (16, 60, 7)], 1.1, '#c98b4a', None, .5); T([(q, w, 5) for q, w in [(10+7*math.cos(a), 18+6*math.sin(a)) for a in np.linspace(0, TAU*2.6, 40)]], .7, '#e8dcc0', cloth(), n=5)
def acampada():   # tienda de quien vigila: lona a dos aguas, manta, tetera y corro de piedras (la lumbre la pone el juego)
    n = 16
    for s in (-1, 1):
        V, F = [], []
        for i in range(n):
            for j in range(8): u = i/(n-1); w = j/7; V.append((-34+68*u, s*(1+w*25+1.6*math.sin(u*math.pi*2)*w), 34*(1-w)-2.6*math.sin(w*math.pi)-2*math.sin(u*math.pi)*(1-w)+.2))
        for i in range(n-1): F += [[i*8+j, (i+1)*8+j, (i+1)*8+j+1, i*8+j+1][::s] for j in range(7)]
        c = np.array([lin('#e8a23c') if (int(v[0]+34)//9) % 2 else lin('#fff0d2') for v in V]); B(cloth(), True).add((np.array(V), F), c); B(cloth(), True).add((np.array(V)-[0, 0, 1], [f[::-1] for f in F]), c)
    T([(-38, 0, 32.4), (38, 0, 32.4)], 1.5, '#7c4e26'); [T([(q*37, 0, 32), (q*56, 0, 0)], .7, '#efe6d0', cloth(), n=5) for q in (-1, 1)]; [T([(q, s*26, 1), (q, s*31, 0)], 1, '#7c4e26') for q in (-30, 0, 30) for s in (-1, 1)]
    for i in range(11): a = i*TAU/11; B(stone()).add(tr(rock(RNG.uniform(4.4, 6), .8), 78+math.cos(a)*15, math.sin(a)*15, 1), pick(['#8c8a92', '#a29f9a', '#77757e']))
    B(soil(), True).add(tr(cyl(13, 1.4, 24, .4), 78, 0, 0), '#2c221c'); [caido(78, 0, 4, 2.6, 22, a, '#5a3a20') for a in (.3, 1.4, 2.5)]; C(116, 6, 0, 40, 18, 2.6, '#5a78c8', cloth(), 1); [C(116, 6+q, 2.4, 40, 2, .6, '#f2e2b0', cloth(), .2) for q in (-5, 5)]; E(102, 6, 5, 7, 8, 3.4, '#fff4dc', cloth())
    caido(78, -26, 5, 5, 34, .1, '#7c5230'); B(metal(), True).add(tr(lathe([(5, 0), (6.4, 4), (4, 8), (1, 9.4)], 18), 96, -20), '#4a5262')
def semillero():   # tres bancales de madera con lechugas, fresas y lombardas, regadera y carretilla con tierra
    for i, (c, k) in enumerate((('#8fd05a', 0), ('#4d8a3a', 1), ('#8a5ab8', 0))):
        x = -58+i*50; C(x, 0, 0, 44, 30, 9, '#a8733f'); C(x, 0, 8, 39, 25, 1.6, '#4a3220', soil())
        for q in (-12, 0, 12):
            for w in (-7, 6):
                if k: E(x+q, w, 11, 5, 4, 3, c, leaf()); [E(x+q+a, w+b, 13, 1.7, 1.5, 1.7, '#e8303c') for a, b in ((-2.6, 1), (2, -1.6), (1, 2.6))]
                else: [E(x+q+math.cos(a)*3, w+math.sin(a)*3, 11.6, 3.9, 2.7, 1.8, jit(c, .12), leaf(), 9, a) for a in np.arange(6)*TAU/6]; E(x+q, w, 13.4, 2.4, 2.4, 2, jit(c, .1), leaf(), 10)
    B(metal(), True).add(tr(cyl(7, 13, 20, 1.2), 88, -6), '#4a9ad0'); T([(94, -6, 3), (106, -4, 14)], 1.5, '#4a9ad0', metal()); E(107, -4, 14.6, 3, 3, 2, '#3a7fb0', metal()); T([(82, -6, 12), (76, -6, 17), (82, -6, 4)], 1.2, '#3a7fb0', metal())
def setitas(x, y, n, sd):   # corro de setas que alumbran un poco
    seed(sd)
    for i in range(n): a = i*TAU/n+RNG.uniform(-.2, .2); r = RNG.uniform(4.4, 7); X, Y = x+math.cos(a)*26, y+math.sin(a)*13; h = RNG.uniform(8, 13); T([(X, Y, S0), (X, Y, S0+h)], r*.32, '#f4ead4', cloth()); B(gloss(), True).add(tr(lathe([(r, 0), (r*.95, r*.24), (r*.6, r*.6), (.2, r*.74)], 20), X, Y, S0+h-1), ('#e8483c', '#f0a030', '#d85ab0')[i % 3]); [E(X+math.cos(q*2.4)*r*.5, Y+math.sin(q*2.4)*r*.5, S0+h+r*.46, r*.17, r*.17, r*.1, '#fff8e8', n=8) for q in range(5)]
# ---------------------------------------------------------------- este: guirnaldas, columpio, nido y globo en reparación
def banderines(x, y0, y1):
    N = 4; Y = np.linspace(y0, y1, N+1); [(T([(x, y, S0), (x, y, S0+44)], 2.2, '#8a5a30'), E(x, y, S0+46, 3.4, 3.4, 3.4, '#e8b84a', gold(), 12)) for y in Y]; COL = ['#e8574a', '#f7c23c', '#5ab4e0', '#7ac45a', '#c478e0', '#fff4e0']
    for i in range(N):
        a, b = Y[i], Y[i+1]; q = lambda u: (x+6*math.sin(math.pi*u), a+(b-a)*u, S0+42-15*math.sin(math.pi*u)); T([q(u) for u in np.linspace(0, 1, 13)], .8, '#efe6d0', cloth(), n=5)
        for j in range(6): u = (j+.6)/6.2; X, Yy, Z = q(u); V = np.array([(X, Yy-5.6, Z), (X, Yy+5.6, Z), (X+17, Yy+3*math.sin(j*2.1), Z-5)]); B(cloth()).add((V, [[0, 1, 2]]), COL[(j+i) % 6]); B(cloth()).add((V-[0, 0, .6], [[2, 1, 0]]), COL[(j+i) % 6])
def globo():   # cesta de globo aerostático a medio remendar: mimbre, sacos de lastre, quemador y la vela plegada con sus parches
    C(0, 0, 0, 34, 34, 22, '#b98448', None, 3); C(0, 0, 21, 27, 27, 1.6, '#5a3c1e', soil()); [T([(q*17, -17, 23), (q*17, 17, 23)], 2.4, '#8a4a2a', cloth()) for q in (-1, 1)]; [T([(-17, q*17, 23), (17, q*17, 23)], 2.4, '#8a4a2a', cloth()) for q in (-1, 1)]; [C(0, 0, 4+i*5, 35, 35, .9, '#a06f38', None, .3) for i in range(4)]
    [E(q*21, w, 10, 5, 5, 8, '#d8c08a', cloth()) for q in (-1, 1) for w in (-8, 8)]; B(metal(), True).add(tr(cyl(5, 8, 18, 1), 0, 0, 22), '#8f9bb0'); [T([(q*14, w*14, 23), (0, 0, 38)], 1, '#6a7488', metal()) for q in (-1, 1) for w in (-1, 1)]; B(gold(), True).add(tr(torus(7, 1.6, 22, 7), 0, 0, 37), '#e8b84a')
    COL = ['#e8574a', '#fff2dc', '#4f9ad8', '#fff2dc', '#f7c23c', '#fff2dc']
    for i in range(12): y = 34+i*8.4; w = 23+4*math.sin(i*1.3); z = 5+3*math.sin(i*2.1); E(2*math.sin(i*1.9), y, z, w, 6.4, 6+2*math.sin(i), COL[i % 6], cloth(), 22, .06*math.sin(i*2))
    C(6, 70, 13, 14, 12, 1, '#7ac45a', cloth(), .4, .4); [T([(6+7*math.cos(a), 70+6*math.sin(a), 14.2), (6+9*math.cos(a), 70+8*math.sin(a), 14)], .4, '#fff', cloth(), n=4) for a in np.arange(8)*TAU/8]; T([(0, 18, 22), (-12, 30, 14), (-6, 44, 13)], .9, '#efe6d0', cloth()); T([(0, 18, 22), (12, 30, 14), (8, 44, 13)], .9, '#efe6d0', cloth())
def nido(x, y):
    for i in range(46): a = RNG.uniform(0, TAU); r = RNG.uniform(11, 16); T([(x+math.cos(a)*r, y+math.sin(a)*r, S0+3+RNG.uniform(0, 7)), (x+math.cos(a+.9)*r, y+math.sin(a+.9)*r, S0+3+RNG.uniform(0, 8))], .9, ('#8a6438', '#a87f4c', '#6b4a28')[i % 3], soil(), n=5)
    B(soil(), True).add(tr(cyl(12, 2, 20, .4), x, y, S0+1), '#5a4022'); [E(x+q, y+w, S0+6, 4.6, 3.6, 3.6, '#cfe8e2', gloss(), 14, a) for q, w, a in ((-4, -2, .4), (4, -3, 1.4), (0, 5, -.4))]; [E(x+math.cos(a)*q, y+math.sin(a)*q, S0+7.4, .7, .7, .5, '#7a8a78', n=6) for a, q in ((0, 4), (2, 5), (3.6, 4), (5, 3))]
MUELLES = unary_union([sbox(-190, 1170, 0, 1320), sbox(590, 1700, 800, 1900), sbox(1140, 1700, 1232, 1900), sbox(1930, 1700, 2010, 1800)])
OCUP = unary_union([sbox(270, -80, 490, -20), sbox(520, -80, 790, -20), sbox(950, -80, 1130, -20), sbox(1290, -80, 1420, -20), sbox(1480, -80, 1760, -20), sbox(2040, -80, 2300, -20), sbox(-90, 180, -20, 600), sbox(-90, 730, -20, 1000), sbox(-150, 1180, -20, 1310), sbox(-90, 1430, -20, 1580), sbox(600, 1715, 790, 1880), sbox(1140, 1715, 1230, 1830), sbox(1840, 1715, 2010, 1790), sbox(1330, 1715, 1470, 1790), sbox(180, 1715, 330, 1790), sbox(2615, 600, 2690, 930), sbox(2610, 1340, 2690, 1500), sbox(2620, 1020, 2690, 1070)]).buffer(4)   # donde hay algo: ahí no nacen matas, flores ni hiedra
def extramuros(rr, isl):
    seed(510); senda(rr); seed(511); ocup = OCUP
    rodales(rr, ocup); seed(512); hiedra(isl, ocup); objetos()
def objetos():   # aparte, para poder sacar su silueta (`mascara`): la nevada los respeta
    g = lambda f, x, y, r=0, s=1: grupo(f, x, y, S0, r, s)
    seed(513); g(gallinero, 312, -46, 0, .92); cercado(280, 500, -70); seed(514); g(cobertizo, 552, -48, 0, .9); g(abrevadero, 742, -52, .08, .8); seed(515); g(colada, 1040, -52, 0, .98); seed(516); g(lenera, 1330, -46, 0, .86); seed(517); calabazar(1500, 1760, -46)
    [manzano(x, y, r, sd) for x, y, r, sd in ((2080, -46, 27, 518), (2176, -50, 24, 519), (2270, -46, 28, 520))]; g(escalera, 2128, -34, .5, .8); cesta(2222, -40, S0, 11, 10); fruta(2222, -40, S0+9, 10, 12, ['#e23b34', '#f2553c', '#f6c23c'], .34)
    seed(521); vina(-54, 200, 590); cesta(-50, 612, S0, 10, 9); fruta(-50, 612, S0+8, 9, 14, ['#7a3aa8', '#9a4ec4', '#642e92'], .27); seed(522); girasoles(-52, 742, 11); grupo(mirador, -72, 1246, 2); grupo(tele, -112, 1214, 6, .25, 1.1); farol(-34, 1190); farol(-34, 1302)
    seed(523); grupo(muelle, 696, 1748, 2); farol(612, 1734, 34); farol(786, 1734, 34); seed(524); grupo(embarcadero, 1186, 1752, 2); farol(1156, 1730, 32); seed(525); g(acampada, 1880, 1752, 0, .9); seed(526); g(semillero, 1390, 1750, 0, .88); setitas(260, 1750, 9, 527); setitas(2180, 1752, 8, 528)
    seed(529); banderines(2652, 616, 920); seed(530); g(globo, 2650, 1358, 0, .94); nido(2656, 1046)
def piezas(out):
    start(sun=3.7, elev=47, az=-128, warm=(1, .87, .7), sky=(.52, .63, .86), skyk=1.05, soft=2.2); seed(9)
    for i in range(2):
        def cs():
            for j in range(7): B(cloth(), True).add(tr(torus(46+j*3.4, 4.6, 40, 8), 0, 0, 6+j*7), ('#c99250', '#a8743a')[j % 2]); [T([(math.cos(a)*47, math.sin(a)*47, 4), (math.cos(a)*68, math.sin(a)*68, 50)], 2.4, '#8a5a2c') for a in np.arange(16)*TAU/16]
            B(cloth(), True).add(tr(torus(68, 6, 44, 9), 0, 0, 52), '#8a4a2a'); B(soil(), True).add(tr(cyl(60, 2, 40, .4), 0, 0, 14), '#5a3c1e')
            if not i: crate(-20, -16, 46, .2, 16); crate(24, 20, 38, -.3, 16); barrel(28, -26, 18, 40, 16); [E(-26+q, 30+w, 30, 15, 13, 12, c, cloth()) for q, w, c in ((0, 0, '#e2cfa0'), (-14, -8, '#d4be8a'))]
            [T([(math.cos(a)*66, math.sin(a)*66, 54), (0, 0, 120)], 2.2, '#efe0b8', cloth()) for a in np.arange(4)*TAU/4+math.pi/4]; B(metal(), True).add(tr(torus(9, 3, 24, 8), 0, 0, 122), '#5f6775')
        grupo(cs, 130+i*260, 130)
        def mo():
            C1, C2 = (('#e8574a', '#fff2dc'), ('#4f9ad8', '#ffe28a'))[i]
            for k in range(8): a = k*TAU/8; u, v = np.array([math.cos(a), math.sin(a)]), np.array([math.cos(a+.72), math.sin(a+.72)]); B(cloth()).add(prism([(0, 0), tuple(u*84), tuple(v*70)], 4+(k % 2)*.5, 7+(k % 2)*.5, .8), C1 if k % 2 else C2); B(cloth()).add(prism([(0, 0), tuple(v*70), tuple((u*.35+v*.65)*50)], 9, 16, 2), C2 if k % 2 else C1)
            B(gold(), True).add(tr(ball(11, 20), 0, 0, 18), '#f2bf3e')
        grupo(mo, 650+i*260, 130)
    shoot(out, 0, 0, 1040, 260, 1, 64, alpha=True)
if __name__ == '__main__':   # … salida.png piezas | mascara
    if sys.argv[2:] == ['mascara']: start(); objetos(); shoot(sys.argv[1], -300, -300, 2900, 2000, .7, 6, alpha=True)
    else: piezas(sys.argv[1])
