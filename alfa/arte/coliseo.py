"""Coliseo romano: arena de tierra rastrillada con mosaico, trampillas, columnas y leones de bronce; graderío con velas de lona, palco imperial y cuatro puertas con reja.
python coliseo.py salida.png [escala] [muestras] [x0,y0,x1,y1] · python coliseo.py salida.png piezas"""
from mapa import *
from shapely import affinity
C = 1600; R = 1250; mundo(3200, lambda X, Y: X*0.)
M.sol = dict(sun=3.7, elev=44, az=-126, warm=(1, .84, .64), sky=(.52, .62, .85), skyk=.82)
MAR = ['#efe4cf', '#e2d5bc', '#f5ecda', '#d6c7ab']; TRA = ['#d9c39c', '#cbb389', '#e3d0ad', '#bfa67b']; DIAG = [math.radians(45+90*i) for i in range(4)]; ESC = [math.radians(22.5*i+11.25) for i in range(16)]
pol = lambda r, a: (C+math.cos(a)*r, C+math.sin(a)*r)
TRAMPAS = [pol(520 if k % 2 else 900, k*TAU/10+.3) for k in range(10)]   # las mismas del juego (12-dibujo.js)
F0, PASO, NT = 1296, 44, 7   # primera grada, fondo y número de gradas a la vista
def banda(r0, r1, a0, a1, n=30): return sector(C, C, r0, r1, a0, a1, n)
HUECO = unary_union([LineString([pol(1200, a), pol(1424, a)]).buffer(104, cap_style=2) for a in DIAG]); PALCO = sbox(C-210, -30, C+210, 356); MUS = sbox(C-170, 3200-316, C+170, 3240)
RAY = unary_union([LineString([pol(1280, a), pol(2400, a)]).buffer(26.5, cap_style=2) for a in ESC]); shapely.prepare(RAY)
TODO = sbox(-20, -20, 3220, 3220)
# ---------------------------------------------------------------- arena
def mosaico():
    slab(circle(C, C, 196, 120), -8, -1, '#7d6a4c', stone(), b=1); ringstones(C, C, 176, 198, 44, -4, 6, MAR, b=2)
    P_ = {'c': '#f3ead6', 'r': '#b2402f', 'a': '#2f5f94', 'o': '#d9a441', 'n': '#2a2630', 'v': '#3f7a5c'}; r = 172; k = 0
    while r > 22:
        n = max(10, int(TAU*r/7.4))
        for i in range(n):
            a = (i+.5*(k % 2))*TAU/n; u = a/TAU; q = 'c'
            if r > 160: q = 'n' if r > 166 else 'o'
            elif r > 136:   # greca de olas
                f = (u*24) % 1; h = (r-136)/24; q = 'a' if math.hypot((f-.42)*1.6, h-.45) < .36+.5*(1-f)*(h < .4) else 'c'
            elif r > 130: q = 'n'
            elif r > 60: f = abs(((u*16+.5) % 1)-.5)*2; t = (r-60)/70; f2 = abs(((u*16) % 1)-.5)*2; q = 'o' if f < .82*(1-t) else 'r' if f2 < .95*(1-t*.75) else 'c' if r < 124 else 'v'
            elif r > 54: q = 'n'
            else: q = 'o' if (int(u*8+r/14) % 2) else 'r'
            B(gloss()).add(tr(cbox(6.4, min(6.6, TAU*r/n-1), 5, .8), C+math.cos(a)*r, C+math.sin(a)*r, -4+RNG.uniform(-.4, .4), rot=a), jit(P_[q], .1))
        r -= 7.4; k += 1
    B(gold(), True).add(tr(lathe([(24, -4), (24, 3), (21, 5), (12, 6), (.3, 7)], 48), C, C), '#e8b84a')
    letters('· FORTES FORTVNA ADIVVAT ·', C, C, 214, -math.pi/2, 24, 0, 2.6, None, '#a8854f', '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', .108)
def rueda():   # calzada medio enterrada: un anillo une las cinco trampillas de dentro, cinco radios salen del mosaico y entre trampilla y trampilla hay un medallón con las armas de cada gladiador
    seed(77); vacio = unary_union([sbox(x-84, y-84, x+84, y+84) for x, y in TRAMPAS]+[circle(*pol(520, k*TAU/10+.3), 72, 60) for k in range(0, 10, 2)]+[circle(C, C, 236, 80)]); shapely.prepare(vacio)
    def losa_(r, a, w, d, rot):
        x, y = pol(r, a); hund = float(fnoise(np.array([x]), np.array([y]), .012, 9)[0])
        if hund > .34 or vacio.contains(Point(x, y)): return
        B(stone()).add(tr(cbox(w-RNG.uniform(1.6, 3.4), d-RNG.uniform(1.6, 3.4), 6, 1.8), x, y, -4.2+max(0, .2-hund)*1.6, rot=rot+RNG.uniform(-.02, .02)), mix(pick(TRA, .1), '#cfa46a', .18+max(0, hund)*1.3))
    for f, (r, w) in enumerate(((489, 22), (513, 26), (541, 26), (567, 18))):
        n = int(TAU*r/40); [losa_(r, (k+.5*(f % 2))*TAU/n, w, TAU*r/n, (k+.5*(f % 2))*TAU/n) for k in range(n)]
    for q in range(1, 10, 2):
        a = q*TAU/10+.3
        for i, r in enumerate(range(240, 476, 27)):
            for j in (-1, 0, 1) if i % 2 else (-.75, .75): p = j*(23 if i % 2 else 23); losa_(math.hypot(r, p), a+math.atan2(p, r), 27, 23 if i % 2 else 34.5, a)
    L = lambda P, w: LineString(P).buffer(w, cap_style=2); pol2 = lambda r, a: (math.cos(a)*r, math.sin(a)*r)
    tri = unary_union([L([(0, 40), (0, -26)], 3.6), L([(-19, -14), (19, -14)], 3.4)]+[L([(x, -12), (x, -36)], 3.4) for x in (-19, 0, 19)]+[Polygon([(x-7, -32), (x, -44), (x+7, -32)]) for x in (-19, 0, 19)])
    aspa = lambda h: unary_union([affinity.rotate(h, s*45, origin=(0, 0)) for s in (-1, 1)])   # dos gladios en aspa
    gla = aspa(Polygon([(-4.4, 13), (-4.4, -34), (0, -46), (4.4, -34), (4.4, 13)])); pun = aspa(unary_union([L([(-9, 17), (9, 17)], 3), L([(0, 17), (0, 34)], 2.8), circle(0, 37, 4.6, 12)]))
    esc_ = unary_union([Polygon([(-24, -36), (24, -36), (28, 0), (24, 36), (-24, 36), (-28, 0)])]); umbo = unary_union([circle(0, 0, 10, 20)]+[L([(0, 0), (sx*20, sy*28)], 3) for sx in (-1, 1) for sy in (-1, 1)])
    cas = unary_union([circle(0, -5, 27, 40), Polygon([(-27, 0), (27, 0), (25, 20), (13, 36), (0, 42), (-13, 36), (-25, 20)]), L([(-35, -1), (35, -1)], 3.6)]).difference(unary_union([L([(-19, 7), (-7, 11)], 4.8), L([(19, 7), (7, 11)], 4.8), L([(0, 16), (0, 46)], 2.6)]))   # yelmo de frente: ala, ojos y la ranura que parte la visera
    cre = circle(0, -8, 42, 40).difference(circle(0, -4, 31, 40)).difference(sbox(-50, 0, 50, 50))
    lau = unary_union([affinity.rotate(affinity.translate(affinity.scale(circle(0, 0, 1, 16), 10, 5), *pol2(33+3*(j % 2), math.radians(g))), g+62*s, origin='centroid') for s in (-1, 1) for j, g in enumerate(range(90-s*18, 90-s*166, -s*15))]); sol_ = star(0, 0, 17, 7, 8)
    M_ = [((tri, 'a'),), ((pun, 'o'), (gla, 'a')), ((umbo, 'o'), (esc_, 'r')), ((cas, 'o'), (cre, 'r')), ((sol_, 'o'), (lau, 'v'))]; CO = {'r': '#b2402f', 'a': '#2f5f94', 'o': '#d9a441', 'v': '#3f7a5c'}
    for m, q in enumerate(range(0, 10, 2)):
        a = q*TAU/10+.3; x0, y0 = pol(520, a); rot = 0; ca, sa = math.cos(rot), math.sin(rot); slab(circle(x0, y0, 62, 60), -8, -1, '#7d6a4c', stone(), b=1); ringstones(x0, y0, 58, 70, 22, -4, 5, MAR, b=1.6); [shapely.prepare(g) for g, _ in M_[m]]
        borde = unary_union([g for g, _ in M_[m]]).buffer(3.1); shapely.prepare(borde)   # teselas menudas y contorno oscuro: la figura se lee a tamaño de juego
        for r_, c in ((54.6, '#2a2630'), (51, '#2a2630'), (47.6, '#d9a441')):   # cenefa en redondo
            n = int(TAU*r_/3.8); [B(gloss()).add(tr(cbox(3.2, TAU*r_/n-.5, 5, .4), x0+math.cos(k*TAU/n)*r_, y0+math.sin(k*TAU/n)*r_, -4+RNG.uniform(-.35, .35), rot=k*TAU/n), jit(c, .1)) for k in range(n)]
        for u in np.arange(-55, 56, 3.7):
            for v in np.arange(-55, 56, 3.7):
                d = math.hypot(u, v)
                if d > 45.6: continue
                c = next((CO[k] for g, k in M_[m] if g.contains(Point(u, v))), '#3a2f33' if borde.contains(Point(u, v)) else '#f3ead6'); B(gloss()).add(tr(cbox(3.25, 3.25, 5, .4), x0+u*ca-v*sa, y0+u*sa+v*ca, -4+RNG.uniform(-.35, .35), rot=rot), jit(c, .1))
def trampillas():
    for x, y in TRAMPAS:
        for i in range(4):
            a = i*TAU/4
            for q in (-1, 0, 1): B(stone()).add(tr(tr(cbox(16, 40, 7, 2), 63, q*42, -3), x, y, rot=a), pick(TRA, .08))
        B(soil()).add(tr(cbox(110, 110, 2, .4), x, y, -3), '#2a1a10')
        for s in (-1, 1):
            for i in range(5): B(wood()).add(tr(cbox(50, 19, 4, 1.4), x+s*26, y-41+i*20.5, 0), pick(['#8a5a30', '#7a4d28', '#996838']))
            for q in (-30, 30): B(metal()).add(tr(cbox(44, 6, 2.4, .8), x+s*28, y+q, 3.6), '#4a4d55'); [B(metal(), True).add(tr(ball(2, 8), x+s*d, y+q, 6.2), '#8a8f9a') for d in (12, 30, 46)]
            B(metal(), True).add(tr(torus(6, 1.4, 18, 6), x+s*9, y, 4.6), '#5a5d66')
def columnas():
    for k in range(16):
        x, y = pol(1120, k*TAU/16); rota = k in (1, 4, 7, 10, 14); h = RNG.uniform(26, 60) if rota else 150; B(stone()).add(tr(cbox(70, 70, 10, 3), x, y, -2, rot=k*TAU/16), pick(MAR)); B(stone(), True).add(tr(lathe([(32, 8), (33, 12), (30, 17), (26, 19)], 36), x, y), pick(MAR)); n = 20
        a = np.arange(n*2)*TAU/(n*2); rr = np.where(np.arange(n*2) % 2, 24.5, 21.5); P_ = [(math.cos(q)*w, math.sin(q)*w) for q, w in zip(a, rr)]; B(stone()).add(tr(prism(P_, 17, h, 1), x, y), pick(MAR, .04)); sol(x, y, 34)
        if not rota:
            B(stone(), True).add(tr(lathe([(23, h), (29, h+4), (33, h+9), (30, h+11)], 32), x, y), '#f3e8d2'); B(stone()).add(tr(cbox(74, 74, 11, 3), x, y, h+10, rot=k*TAU/16), '#efe4cf'); B(gold(), True).add(tr(lathe([(15, 0), (24, 9), (26, 13), (22, 12), (17, 8), (.4, 7)], 28), x, y, h+20), '#d79a3a'); B(glow(3), True).add(tr(lathe([(19, 0), (8, 6), (.3, 8)], 16), x, y, h+27), '#ff8a2a'); lamp(x, y, h+60, '#ff9a48', 5, 10); luz(x, y, 210, '255,170,90', .25); DATA['fuego'].append([round(x-h*.0), round(y), 13])
        else:
            for _ in range(9): q, d = RNG.uniform(0, TAU), RNG.uniform(36, 88); B(stone()).add(tr(rock(RNG.uniform(5, 14), .8, .2), x+math.cos(q)*d, y+math.sin(q)*d, 2, rot=q), pick(MAR))
            q = RNG.uniform(0, TAU); B(stone()).add(tr(prism(P_, 0, 34, 1), x+math.cos(q)*74, y+math.sin(q)*74, 21, tilt=('X', 1.4)), pick(MAR)); sol(x+math.cos(q)*74, y+math.sin(q)*74, 22)
def leon():   # león de bronce tumbado sobre su pedestal; mira a la derecha
    m = mat('bronce', .34, metal=.85, noise=.3, nscale=5, ao=.75); e = lambda x, y, z, a, b, c, col='#a86f35', rot=0: B(m, True).add(tr((ball(1, 26)[0]*np.array([a, b, c]), ball(1, 26)[1]), x, y, z, rot=rot), col)
    B(stone()).add(cbox(150, 84, 26, 4), '#d6c7ab'); B(stone()).add(tr(cbox(138, 72, 8, 3), 0, 0, 26), '#efe4cf'); e(-16, 0, 50, 46, 22, 20); e(-42, 0, 48, 22, 26, 20); [e(-40, s*20, 42, 24, 9, 12, rot=s*.25) for s in (-1, 1)]; [B(m, True).add(tube([(16, s*13, 44), (44, s*15, 40), (62, s*14, 39)], 8, 14, 7), '#a86f35') for s in (-1, 1)]; [e(64, s*14, 40, 9, 8, 6) for s in (-1, 1)]
    B(m, True).add(tube(cur([(-62, 6, 46), (-74, 22, 42), (-58, 36, 40), (-34, 38, 40)]), 3.4, 10, 2.6), '#a86f35'); e(-30, 38, 41, 9, 6, 5, '#7a4a20')
    for i in range(26): a = i*TAU/26; [B(m, True).add(tube(cur([(26+math.cos(a)*8, math.sin(a)*10, 72), (24+math.cos(a)*q*.7, math.sin(a)*q, 70-j*6), (20+math.cos(a)*(q+6)*.7, math.sin(a)*(q+5)+math.sin(i*2.1)*3, 56-j*7)]), 4.6, 8, 1.4), ['#7a4a20', '#8c5627'][(i+j) % 2]) for j, q in enumerate((17, 25))]
    e(30, 0, 72, 17, 15, 14); e(44, 0, 68, 10, 9, 8); e(53, 0, 70, 3, 4, 3, '#5a3517'); [e(24, s*12, 82, 5, 4, 4) for s in (-1, 1)]; [B(glow(2), True).add(tr(ball(1.8, 8), 42, s*6, 77), '#ffd27a') for s in (-1, 1)]
def leones():
    for k in range(4): a = k*TAU/4+TAU/8; x, y = pol(700, a); grupo(leon, x, y, 0, a, 1.12); solcaja(x, y, 164, 92, a); luz(x, y, 100, '255,214,150', 0)
def armas():   # panoplias y restos de combate
    for k, (r, a) in enumerate([(1010, .02), (1010, 1.6), (1010, 3.12), (1010, 4.7)]):
        x, y = pol(r, a)
        def en():
            B(wood(), True).add(tube([(0, -52, 26), (0, 52, 26)], 3.4, 8), '#7a4d28'); [B(wood(), True).add(tube([(-12, s*46, 0), (0, s*46, 28), (12, s*46, 0)], 3, 8), '#8a5a30') for s in (-1, 1)]
            for i in range(5): q = -36+i*18; B(wood(), True).add(tube([(18, q, 0), (-10, q+3, 44)], 1.8, 8), '#a9753f'); B(metal(), True).add(tr(lathe([(3.4, 0), (.2, 14)], 6), -10, q+3, 43, tilt=('Y', -.55)), '#dfe6f2')
        grupo(en, x, y, 0, a); solcaja(x, y, 34, 108, a)
        for s, c in ((-1, '#b2402f'), (1, '#2f5f94')): px, py = x-math.sin(a)*s*78, y+math.cos(a)*s*78; B(gloss(), True).add(tr(lathe([(27, 0), (26, 4), (14, 10), (.3, 12)], 40), px, py, 2), c); B(gold(), True).add(tr(torus(26, 2.4, 40, 8), px, py, 4), '#e8b84a'); B(gold(), True).add(tr(ball(7, 14, True), px, py, 12), '#e8b84a')
    seed(77)
    for i in range(26):   # espadas clavadas, cascos, huesos y escudos sueltos: no estorban
        r, a = 1190*math.sqrt(RNG.uniform(.05, .98)), RNG.uniform(0, TAU); x, y = pol(r, a)
        if any(math.hypot(x-p, y-q) < 100 for p, q in TRAMPAS) or r < 230: continue
        k = i % 5; b = RNG.uniform(0, TAU)
        if k == 0: B(metal()).add(tr(prism([(-3, 0), (-2.6, -34), (0, -42), (2.6, -34), (3, 0)], 0, 2, 1), x, y, 1, rot=b), '#cfd6e2'); B(gold()).add(tr(cbox(16, 4, 3, 1), x, y, 1, rot=b), '#d9a441'); B(wood(), True).add(tr(tube([(0, 2, 2.4), (0, 13, 2.4)], 2, 8), x, y, 0, rot=b), '#5a3a20')
        elif k == 1: B(gold(), True).add(tr(lathe([(11, 0), (11, 5), (8, 11), (.3, 13)], 26), x, y, 1), '#c98f3a'); B(cloth(), True).add(tr(tube([(-14, 0, 8), (0, 0, 16), (12, 0, 9)], 3, 8), x, y, 0, rot=b), '#b2402f')
        elif k == 2: [B(gloss(), True).add(tr(tube([(-12, j*7, 2), (12, j*7+RNG.uniform(-5, 5), 2)], 1.7, 8), x, y, 0, rot=b), '#f0e8d4') for j in range(3)]
        elif k == 3: B(wood()).add(tr(prism(rrect(-13, -20, 13, 20, 5), 0, 4, 2), x, y, 1, rot=b), '#a83a2c'); B(gold(), True).add(tr(ball(5, 12, True), x, y, 5), '#e8b84a')
        else: [B(wood(), True).add(tr(tube([(-22, j*3, 2), (20, -j*5, 2)], 1.6, 6), x, y, 0, rot=b), '#94642f') for j in range(2)]
def carro():   # carro de carreras volcado y su rueda
    x, y = pol(860, 2.62)
    def en(): B(wood()).add(prism(Polygon([(-34, -30), (10, -32), (34, 0), (10, 32), (-34, 30)]), 6, 12, 2), '#7a2f24'); B(gold(), True).add(tube(cur([(-32, -30, 30), (12, -32, 34), (36, 0, 36), (12, 32, 34), (-32, 30, 30)]), 3, 10), '#d9a441'); [B(wood()).add(tr(cbox(44, 4, 22, 1), -10, s*31, 10), '#9c3b2d') for s in (-1, 1)]; B(wood(), True).add(tube([(30, 0, 10), (112, 6, 4)], 3.4, 8), '#a9753f'); rueda(-8, -50)
    def rueda(a, b): B(wood(), True).add(tr(torus(27, 3.6, 40, 10), a, b, 8), '#8a5a30'); B(gold(), True).add(tr(ball(6, 12), a, b, 8), '#d9a441'); [B(wood(), True).add(tr(tube([(5, 0, 8), (26, 0, 8)], 2, 8), a, b, 0, rot=i*TAU/8), '#a9753f') for i in range(8)]
    grupo(en, x, y, 0, .5); solcaja(x, y, 90, 70, .5); rueda(x+120, y+70); sol(x+120, y+70, 22)
# ---------------------------------------------------------------- muro, puertas y gradas
def muro():
    n = 360; pr = [(R+1, -4), (R+1, 8), (R+5, 9), (R+9, 24), (R+17, 56), (R+15, 58), (R+15, 64), (R+36, 64)]; cols = ['#d6c7ab', '#efe4cf', '#8e2f26', '#a83a2c', '#a83a2c', '#d9a441', '#efe4cf', '#efe4cf']
    ok = lambda a: not HUECO.contains(Point(*pol(R+20, a))); V, F, K = [], [], []
    for i in range(n+1): a = i*TAU/n; V += [(*pol(r, a), z) for r, z in pr]; K += [lin(c) for c in cols]
    m = len(pr); F = [[i*m+j, i*m+j+1, (i+1)*m+j+1, (i+1)*m+j][::-1] for i in range(n) if ok((i+.5)*TAU/n) for j in range(m-1)]; B(mat('estuco', .7, noise=.18, nscale=4, bump=.2, bscale=20)).add((np.array(V), F), np.array(K)); W = []
    for i in range(150):   # remate de mármol
        a0, a1 = i*TAU/150, (i+1)*TAU/150
        if ok((a0+a1)/2): B(stone()).add(prism(banda(R+14, R+40, a0+.0012, a1-.0012, 4), 60, 70, 2.5), pick(MAR))
    for i in range(48):   # escudos dorados y estandartes que cuelgan sobre la arena
        a = (i+.5)*TAU/48
        if not ok(a) or not ok(a-.05) or not ok(a+.05): continue
        if i % 3 == 1:
            c, c2 = [('#b2402f', '#e8b84a'), ('#2f5f94', '#f0e4c8'), ('#6d3a86', '#e8b84a')][(i//3) % 3]
            def ban(): V = [(q, s*21, z) for q, z in ((40, 71), (12, 71), (4, 40), (-7, 18), (-14, 3)) for s in (-1, 1)]; B(cloth(), True).add((np.array(V, float), [[2*j, 2*j+1, 2*j+3, 2*j+2] for j in range(4)]), c); B(cloth(), True).add((np.array([(-14, -21, 3), (-14, 21, 3), (-30, 0, 1)], float), [[0, 1, 2]]), c2); B(gold()).add(tr(prism(star(0, 0, 11, 5, 8), 0, 1.4, .3), 1, 0, 36, tilt=('Y', -1.0)), c2); [B(cloth()).add((np.array([(12, s*17-1.5, 71.8), (12, s*17+1.5, 71.8), (4, s*17+1.5, 40.8), (4, s*17-1.5, 40.8), (-13, s*17+1.5, 4.6), (-13, s*17-1.5, 4.6)], float), [[0, 1, 2, 3], [3, 2, 4, 5]]), c2) for s in (-1, 1)]
            grupo(ban, *pol(R+13, a), 0, a)
        else: grupo(lambda: (B(gold(), True).add(tr(lathe([(13, 0), (12, 3), (5, 6), (.3, 7)], 28), 0, 0, 0, tilt=('Y', -1.1)), '#e8b84a')), *pol(R+10, a), 40, a)
def gradas():
    for k in range(24): slab(banda(F0+k*PASO, F0+(k+1)*PASO+2, 0, TAU, 240).buffer(0).difference(HUECO).difference(PALCO).difference(MUS).intersection(TODO), 30+k*15, 46+k*15, '#a08a66', stone(), b=1)   # relleno bajo las juntas
    for k in range(24):   # cada grada: asiento de piedra, canto claro y cojines
        r0 = F0+k*PASO; z = 58+k*15; n = int(TAU*r0/74)
        for i in range(n):
            a0, a1 = i*TAU/n, (i+1)*TAU/n; a = (a0+a1)/2; x, y = pol(r0+PASO/2, a)
            if not (-60 < x < 3260 and -60 < y < 3260) or HUECO.buffer(-40).contains(Point(x, y)): continue
            g = banda(r0, r0+PASO+4, a0+.0011, a1-.0011, 3); g = g.difference(HUECO) if r0 < 1580 else g; g = g.difference(RAY).difference(PALCO.buffer(3)).difference(MUS.buffer(3)); L_ = polys(g)
            for g in L_: B(stone()).add(prism(g, z-26, z+RNG.uniform(-1, 1), 2.4), pick(TRA if k % 7 else MAR, .06)) if g.area > 90 else None
            for g in polys(banda(r0, r0+9, a0+.0011, a1-.0011, 3).difference(HUECO).difference(RAY).difference(PALCO.buffer(3)).difference(MUS.buffer(3))): B(stone()).add(prism(g, z-2, z+3, 1.2), pick(MAR, .05)) if g.area > 40 else None
        for e in ESC:   # escaleras radiales
            x, y = pol(r0+20, e)
            if not (-60 < x < 3260 and -60 < y < 3260) or PALCO.contains(Point(x, y)) or MUS.contains(Point(x, y)): continue
            for j in range(3): grupo(lambda: B(stone()).add(cbox(PASO/3-.8, 50, 24, 1.6), ['#cbb389', '#d9c39c', '#c2aa80'][j]), *pol(r0+PASO*(j+.5)/3, e), z-24+j*5, e)
def velas():   # toldos de lona a rayas tensados entre mástiles
    for i in range(16):
        a0, a1 = i*TAU/16+.21-math.pi/16*2, (i+1)*TAU/16+.18-math.pi/16*2; a = (a0+a1)/2; x, y = pol(1720, a); r0, r1 = 1606, 1932
        if min(abs((a-q+math.pi) % TAU-math.pi) for q in [k*math.pi/2 for k in range(4)]) < .3: continue
        c1, c2 = [('#b8432f', '#f3e4c4'), ('#e0b050', '#f7ecd2'), ('#b8432f', '#f3e4c4'), ('#3f6f9c', '#f3e4c4')][i % 4]; N, m = 13, 16; V, K, F = [], [], []; en = lambda s, t, h=0: (*pol(r0+(r1-r0)*t+20*math.sin(s*math.pi)*(1-t)*1.6, a0+(a1-a0)*s), 250+t*80-34*math.sin(s*math.pi)*math.sin(t*math.pi*.8+.3)+3*math.cos(s*N*TAU)+h)
        for k in range(N):   # paños cosidos de uno en uno: el borde entre colores queda limpio
            o = len(V); c = lin(c1 if k % 2 == 0 else c2)
            for u in range(5):
                for v in range(m+1): V.append(en((k+u/4)/N, v/m)); K.append(np.array(c)*(1-.1*(v == m)-.12*abs(u/2-1)**3))
            F += [[o+u*(m+1)+v, o+u*(m+1)+v+1, o+(u+1)*(m+1)+v+1, o+(u+1)*(m+1)+v][::-1] for u in range(4) for v in range(m)]
        B(cloth(), True).add((np.array(V), F), np.array(K)); [B(cloth(), True).add(tube([en(k/N, t, 1.2) for t in np.linspace(0, 1, 12)], .9, 5), mix(c1, '#2a1a10', .35)) for k in range(1, N)]   # costuras
        for k in range(N):   # faldón de festones con ribete y borla
            p0, p1, pm = en(k/N, 0, 1), en((k+1)/N, 0, 1), en((k+.5)/N, 0, 1); d = pol(1, a); d = (d[0]-pol(0, a)[0], d[1]-pol(0, a)[1]); arc = [(p0[0]+(p1[0]-p0[0])*t-d[0]*17*math.sin(t*math.pi)**.7, p0[1]+(p1[1]-p0[1])*t-d[1]*17*math.sin(t*math.pi)**.7, pm[2]-9*math.sin(t*math.pi)) for t in np.linspace(0, 1, 13)]
            o = np.array([pm]+arc); cara = np.cross(o[4]-o[0], o[8]-o[0])[2] > 0; B(cloth(), True).add((o, [[0, q+1, q+2] if cara else [0, q+2, q+1] for q in range(12)]), c2 if k % 2 == 0 else c1); B(gold(), True).add(tube(arc, 1.3, 6), '#e0b050'); B(gold(), True).add(tr(ball(2.6, 10), *arc[6]), '#f2cf6a')
        B(wood(), True).add(tube([en(t, 0, 3) for t in np.linspace(0, 1, 24)], 1.8, 7), '#efe4cf')
        for q in (a0, a1): p, w = pol(r0-26, q), pol(r1+20, q); B(wood(), True).add(tube([(*p, 60), (*p, 270)], 6, 10), '#7a4d28'); B(gold(), True).add(tr(ball(9, 14), *p, 272), '#e8b84a'); B(cloth(), True).add(tube([(*p, 262), (*pol(r0, q), 250)], 1.5, 5), '#efe4cf'); B(wood(), True).add(tube([(*pol(r0, q), 252), (*w, 334)], 3.4, 8), '#8a5a30')
def puertas():
    for a in DIAG:
        x, y = pol(R, a)
        def en():
            for i in range(12):   # rampa empedrada que se mete en los fosos
                for j in range(5): B(stone()).add(tr(cbox(15, 33, 8, 2), 8+i*16, -70+j*35, -8.8-i*2.4), pick(['#a08a66', '#8f7a58', '#b09a74']))
            B(soil()).add(tr(cbox(30, 200, 130, 1), 186, 0, -60), '#140d09')
            for s in (-1, 1):
                B(stone()).add(tr(cbox(176, 24, 100, 4), 90, s*94, -10), '#c9b38a'); [B(stone()).add(tr(cbox(42, 30, 9, 2.4), 32+i*45, s*96, 90), pick(MAR)) for i in range(4)]
                B(stone()).add(tr(cbox(74, 74, 150, 5), 14, s*118, -4), '#dccaa4'); B(stone()).add(tr(cbox(86, 86, 14, 4), 14, s*118, 144), '#efe4cf'); B(gold(), True).add(tr(lathe([(20, 0), (32, 14), (35, 20), (30, 19), (22, 12), (.4, 10)], 32), 14, s*118, 158), '#c98f3a'); B(glow(3), True).add(tr(lathe([(26, 0), (10, 8), (.3, 10)], 18), 14, s*118, 168), '#ff8a2a')
            for i in range(9): B(metal(), True).add(tube([(26, -76+i*19, -4), (30, -76+i*19, 96)], 4.4, 10), '#5b5e68'); B(metal(), True).add(tr(lathe([(7, 0), (.2, 20)], 8), 30, -76+i*19, 92, tilt=('Y', -1.2)), '#b9c0cc')
            [B(metal(), True).add(tube([(26+z*.04, -86, z), (26+z*.04, 86, z)], 4, 8), '#484b54') for z in (30, 62, 90)]
            for i in range(11): t = (i-5)/5.5; B(stone()).add(tr(cbox(34, 19, 26, 4), 168, t*92, 128-34*t*t, tilt=('X', -t*.5)), pick(MAR if i % 2 else ['#c98d5a', '#b87c4b']))   # arco de dovelas
            B(gold()).add(tr(prism(star(0, 0, 20, 9, 8), 0, 5, 2), 164, 0, 156), '#e8b84a')
        grupo(en, x, y, 0, a)
        for s in (-1, 1): px, py = x+math.cos(a)*14-math.sin(a)*s*118, y+math.sin(a)*14+math.cos(a)*s*118; DATA['fuego'].append([round(px), round(py), 19]); luz(px, py, 230, '255,170,90', .25); lamp(px, py, 215, '#ff9a48', 7, 12)
def palco():   # palco del emperador
    x, y1 = C, 338; slab(PALCO, 40, 84, '#d9c39c', stone(), b=4); ashlar(PALCO.buffer(-8), 46, 50, 80, 80, 8, ['#f3ead6', '#e6d9c0', '#d8b8a8'], b=2); [B(stone()).add(tr(cbox(420, 12, 18, 3), x, y1+q, 84), '#efe4cf') for q in (6,)]
    for i in range(15): B(stone(), True).add(tr(lathe([(6, 0), (4, 6), (7, 14), (4, 22), (6, 26)], 12), x-196+i*28, y1-10, 90), '#f5ecda')
    B(stone()).add(tr(cbox(420, 16, 8, 3), x, y1-10, 116), '#efe4cf'); rug(sbox(x-62, -20, x+62, y1-30), 89, '#7a2f8a', '#e8b84a', 6, 6); lion = [(x+s*150, 292) for s in (-1, 1)]
    B(gold()).add(tr(cbox(66, 60, 20, 5), x, 176, 90), '#e0aa42'); B(cloth()).add(tr(cbox(50, 44, 10, 5), x, 182, 109), '#8e2f7a'); B(gold()).add(tr(cbox(74, 14, 70, 6), x, 146, 90), '#e8b84a'); [B(gold(), True).add(tr(ball(r_, 16), x+q, 146, 158+r_*.6), '#f7d271') for q, r_ in ((-34, 6.5), (-22, 4), (22, 4), (34, 6.5))]; B(gold(), True).add(tr(lathe([(13, 0), (13, 4), (10, 7), (9, 7)], 28), x, 146, 159), '#f7d271'); B(gloss(), True).add(tr(ball(8.4, 20, half=True), x, 146, 164), '#a3247a'); [B(gold(), True).add(tr(ball(4.4, 10), x+s*(15+k*3.4), 146+(k-1.5)*3, 160, s=(1.7, .6, .5), rot=s*(.5-k*.25)), '#ffe08a') for s in (-1, 1) for k in range(4)];  [B(gold(), True).add(tube([(x+s*32, 152, 122), (x+s*33, 204, 122)], 5, 12), '#e8b84a') for s in (-1, 1)]
    for s in (-1, 1):   # mesas con fruta, columnas y dosel recogido a los lados
        B(gold(), True).add(tr(lathe([(10, 0), (5, 10), (5, 24), (26, 30), (26, 33), (.3, 33)], 30), x+s*96, 210, 88), '#d9a441'); [B(gloss(), True).add(tr(ball(6, 10), x+s*96+RNG.uniform(-15, 15), 210+RNG.uniform(-15, 15), 126), pick(['#7a2f8a', '#c0392b', '#7cb342', '#e8a33a'], .1)) for _ in range(16)]
        for yy in (40, 300): B(stone(), True).add(tr(lathe([(18, 0), (18, 6), (13, 10), (12, 150), (18, 158), (18, 164)], 24), x+s*186, yy, 84), '#f5ecda'); B(gold(), True).add(tr(ball(12, 16), x+s*186, yy, 256), '#e8b84a')
        n = 24; V = [(x+s*(210-w*78-8*math.sin(i*1.4)*w), 10+i*320/n, 250-w*22+5*math.sin(i*1.4)) for i in range(n+1) for w in (0, .5, 1)]; F = [[i*3+j, i*3+j+1, i*3+j+4, i*3+j+3] for i in range(n) for j in (0, 1)]; B(cloth(), True).add((np.array(V), F if s < 0 else [f[::-1] for f in F]), '#8e3aa0'); B(gold(), True).add(tube([(x+s*(132-8*math.sin(i*1.4)), 10+i*320/n, 229+5*math.sin(i*1.4)) for i in range(n+1)], 2.4, 6), '#e8b84a')
        lam = (x+s*128, 296); B(gold(), True).add(tr(lathe([(14, 0), (6, 6), (5, 34), (19, 44), (22, 50), (17, 48), (.4, 44)], 26), *lam, 88), '#c98f3a'); DATA['fuego'].append([round(lam[0]), lam[1], 12]); luz(*lam, 170, '255,190,120', .25)
def musica():   # tribuna de los músicos: tambores, gong y trompas
    y0 = 3200-316; slab(MUS, 40, 82, '#d9c39c', stone(), b=4); ashlar(MUS.buffer(-8), 46, 50, 80, 78, 8, ['#e6d9c0', '#d9c39c'], b=2); B(stone()).add(tr(cbox(340, 14, 26, 3), C, y0+8, 82), '#efe4cf')
    for i, (q, w, r) in enumerate([(-112, 70, 36), (-34, 60, 30), (44, 70, 36)]): B(wood(), True).add(tr(lathe([(r*.86, 0), (r, 12), (r, 34), (r*.95, 38)], 32), C+q, y0+w, 86), ['#a83a2c', '#2f5f94', '#a83a2c'][i]); B(cloth(), True).add(tr(cyl(r*.94, 3, 36, 1), C+q, y0+w, 122), '#f3e4c4'); B(gold(), True).add(tr(torus(r*.95, 2.6, 40, 8), C+q, y0+w, 124), '#e8b84a'); [B(gold(), True).add(tr(ball(2.6, 8), C+q+math.cos(j*TAU/10)*r, y0+w+math.sin(j*TAU/10)*r, 122), '#e8b84a') for j in range(10)]
    B(gold(), True).add(tr(lathe([(46, 0), (46, 5), (38, 6), (18, 8), (.4, 12)], 48), C+124, y0+74, 92), '#d9a441'); B(gold(), True).add(tr(torus(46, 3.4, 48, 8), C+124, y0+74, 96), '#f7d271')
    for q in (-120, -40, 40, 120): B(gold(), True).add(tube(cur([(C+q-24, y0+190, 100), (C+q, y0+150, 104), (C+q+26, y0+170, 106), (C+q+10, y0+214, 106)]), 4, 12, 10), '#e8b84a')
def fuera():   # anillo exterior y jardín de cipreses en las esquinas
    slab(circle(C, C, 2010, 160).difference(circle(C, C, 1950, 160)).intersection(TODO), 0, 372, '#cbb389', stone(), b=5)
    n = 170
    for i in range(n):
        a = i*TAU/n; x, y = pol(1980, a)
        if -40 < x < 3240 and -40 < y < 3240: grupo(lambda: B(stone()).add(cbox(56, 60, 10, 4), pick(MAR)), x, y, 372, a); grupo(lambda: B(stone()).add(cbox(22, 34, 24, 4), pick(TRA)), *pol(2000, a), 380, a) if i % 2 == 0 else None
    J = TODO.difference(circle(C, C, 2012, 160)); lawn(J, -2, .07, ('#6f8f3e', '#a3b857', '#5c7a36'))
    for x, y in dispersa(J.difference(circle(C, C, 2060)), 46, 46, 3): B(leaf(), True).add(tr(lathe([(8, 0), (17, 16), (15, 60), (7, 110), (.3, 134)], 12), x, y), '#2f5a34'); leaves(np.array([(x+math.cos(q)*r, y+math.sin(q)*r, z) for q, z, r in [(RNG.uniform(0, TAU), z, 17*(1-z/140)+2) for z in np.random.default_rng(int(abs(x))).uniform(6, 128, 260)]]), np.tile([0, 0, 1.], (260, 1)), 6, ('#1f4527', '#336b38', '#5a944a'))
def arena():
    def cf(X, Y, Z):
        n1, n2, n3 = fnoise(X, Y, .004, 1), fnoise(X, Y, .018, 2), fnoise(X, Y, .09, 3, 2); d = np.hypot(X-C, Y-C); a = np.arctan2(Y-C, X-C); t = np.clip(.52+.34*n1+.26*n2, 0, 1); c = ramp(t, [(0, '#b98f58'), (.5, '#d6ae74'), (1, '#ecca92')])
        ras = np.sin((d+n1*26+np.sin(a*3)*18)/5.2)*.5+.5; c = c*(1-.13*ras*np.clip(.6+n2, 0, 1))[..., None]   # surcos del rastrillo
        for r0, s in ((985, 1), (1022, 2), (610, 3), (640, 4)): k = np.exp(-((d-r0-np.sin(a*5+s)*16)/5)**2)*np.clip(.5+n3, 0, 1); c = c*(1-.34*k)[..., None]   # rodadas de carros
        h = np.clip(n2*1.4-.62+.4*n3, 0, 1)[..., None]*.55; c = c*(1-h)+lin('#8f6238')*h; b = sm((d-1180)/70)[..., None]*.35; return c*(1-b)+lin('#9c7446')*b
    suelo(cf, 5, mat('arena', .95, noise=.14, nscale=5, bump=.55, bscale=26, ao=.3)); [B(stone()).add(tr(rock(RNG.uniform(1.6, 5), .6), *pol(1230*math.sqrt(RNG.random()), RNG.uniform(0, TAU)), .6), pick(['#a88456', '#8f6e46', '#c9a878'])) for _ in range(700)]
    for k in range(72): a = k*TAU/72; sol(*pol(R+44, a), 40)   # por si algo vuela fuera, que no pise la grada
# ---------------------------------------------------------------- piezas: público, emperador y trampilla abierta (celdas de 130, 8 por fila)
def elip(x, y, z, a, b, c, col, m=None, rot=0): q = ball(1, 24); B(m or mat('pelo', .85), True).add(tr((q[0]*np.array([a, b, c]), q[1]), x, y, z, rot=rot), col)
def romano(i, arriba):   # espectador sentado visto desde arriba; mira a la derecha
    P_ = [('#f3ead6', '#b2402f', '#e6b48c', '#4a2f1c'), ('#b2402f', '#e8b84a', '#c98a5e', '#2a1c14'), ('#3f6f9c', '#f3e4c4', '#f0c8a4', '#a8622c'), ('#7a9a4a', '#f3ead6', '#8a5a3a', '#1c1512'), ('#d9a441', '#8e2f26', '#e6b48c', '#6b4526'), ('#f3ead6', '#6d3a86', '#b87a50', '#d8d2c8'), ('#a85a7a', '#f7e6d2', '#f0c8a4', '#7a3a1c'), ('#4f8f86', '#f3e4c4', '#6d4630', '#17110d')][i]; t, f, p, h = P_
    [elip(11, s*7, 6, 11, 5.4, 6, t, cloth()) for s in (-1, 1)]; elip(0, 0, 10, 11, 16, 12, t, cloth()); B(cloth(), True).add(tube(cur([(-6, -13, 16), (4, -6, 22), (8, 4, 19), (2, 13, 14)]), 3.6, 10), f); elip(1, 0, 27, 8.6, 8, 8, p); elip(-1.6, 0, 29.4, 8.4, 8.4, 7.4, h)
    if i in (2, 6): elip(-8, 0, 27, 6, 6.4, 6, h)
    if i == 5: B(gold(), True).add(tr(torus(8.2, 1.2, 24, 6), -1, 0, 31), '#e8c15a')
    if arriba: [B(cloth(), True).add(tube(cur([(0, s*13, 18), (6, s*19, 26), (13, s*17, 40)]), 3.8, 10, 3), p) for s in (-1, 1)]; [elip(14, s*17, 42, 3.8, 3.4, 3.4, p) for s in (-1, 1)]
    else: [B(cloth(), True).add(tube(cur([(0, s*14, 17), (8, s*13, 14), (15, s*6, 13)]), 3.6, 10, 2.8), p) for s in (-1, 1)]
def emperador():
    elip(2, 0, 10, 16, 20, 12, '#f5ecda', cloth()); [elip(15, s*8, 7, 12, 6, 7, '#f5ecda', cloth()) for s in (-1, 1)]; B(cloth(), True).add(tube(cur([(-10, -18, 15), (4, -9, 24), (10, 6, 21), (2, 19, 14)]), 6, 12), '#8e3aa0'); elip(2, 0, 30, 10, 9.4, 9, '#e6b48c'); elip(-1, 0, 32, 9.6, 9.8, 8, '#8c8378')
    for i in range(22): a = i*2.4; r = 8.4*math.sqrt(i/22); elip(-1+math.cos(a)*r, math.sin(a)*r, 39-r*r*.05, 2.5, 2.2, 1.9, pick(['#8c8378', '#9d9488', '#7b7268']))   # rizos canos
    hoja = [(0, 0), (2, -1.5), (4.6, -1.7), (7.4, 0), (4.6, 1.7), (2, 1.5)]
    for s in (-1, 1):   # corona de laurel: dos ramas de hojas en punta, abiertas en la frente y atadas atrás con cinta roja
        B(gold(), True).add(tube([(-1+math.cos(a)*9.9, s*math.sin(a)*9.9, 35.4) for a in np.linspace(math.pi, .34, 16)], .7, 6), '#c89a2c')
        for i in range(8): a = math.pi-.2-i*.36; [B(gold()).add(tr(tr(prism(hoja, 0, .9, .25), 0, 0, 0, s=.82 if i < 7 else .7, tilt=('Y', -.25)), -1+math.cos(a)*9.9, s*math.sin(a)*9.9, 35.6+q*.5, rot=s*(a-math.pi/2+(.62 if q else -.62))), '#ffe08a' if q else '#e0ae36') for q in (0, 1)]
        B(cloth(), True).add(tube(cur([(-10.6, 0, 35.6), (-15, s*3, 33), (-19, s*2.4, 30), (-23, s*5, 27)]), 1.3, 6, .7), '#c02f35')
    B(cloth(), True).add(tube(cur([(-2, 15, 19), (5, 22, 20), (14, 24, 20)]), 7.4, 14, 6.6), '#f0e4d0'); [B(cloth(), True).add(tube(cur([(q, 15.5+q*.4, 26-q*.1), (q+2.4, 20.5+q*.25, 27-q*.1), (q+3, 27+q*.12, 23)]), .8, 6, .4), '#d8c8ae') for q in (0, 4, 8)]; B(gold(), True).add(tube([(13.4, 24, 20), (15.6, 24, 20)], 7.2, 16), '#e8b84a')   # manga de la túnica con su galón
    B(cloth(), True).add(tube([(15, 24, 20), (21.5, 22.6, 20)], 4, 12, 3.4), '#e6b48c'); B(gold(), True).add(tube([(18.4, 23.3, 20), (19.8, 23, 20)], 4.3, 14), '#e0ae36'); elip(25, 21.6, 20.6, 4.6, 5, 3.6, '#e6b48c'); [B(cloth(), True).add(tube(cur([(27, 18.4+q*2.2, 21), (31, 18.6+q*2.1, 22), (29.6, 18.8+q*2.1, 24.6)]), 1.35, 8, 1.1), '#e2ac82') for q in range(4)]; B(cloth(), True).add(tube(cur([(23.4, 24.6, 22), (26, 28.6, 22.6), (29.6, 30.6, 22.8)]), 1.7, 8, 1.25), '#e6b48c'); B(gold(), True).add(tube([(2, -26, 14), (32, -22, 20)], 2.4, 10), '#e8b84a'); elip(34, -22, 20, 5, 5, 5, '#f7d271', gold())
def foso(abierta):
    B(soil()).add(cbox(108, 108, 1, .2), '#120b08'); [B(wood()).add(tr(cbox(4, 104, 34, 1), s*56, 0, -8), '#6b4526') for s in (-1, 1)]
    for i in range(5):
        for j in range(5): h = 34 if abierta else 13; B(metal(), True).add(tr(lathe([(7.4, 0), (5.6, h*.4), (.2, h)], 10), -40+i*20, -40+j*20, 1), '#cfd6e2'); B(metal(), True).add(tr(torus(7, 1.6, 14, 6), -40+i*20, -40+j*20, 1.6), '#5a5d66')
def piezas(out):
    for i in range(8): seed(900+i); grupo(lambda: romano(i, False), 62+i*130, 65, 0, 0, 1.75); grupo(lambda: romano(i, True), 56+i*130, 195, 0, 0, 1.75)
    grupo(emperador, 60, 325, 0, 0, 1.7); grupo(lambda: foso(True), 195, 325); grupo(lambda: foso(False), 325, 325); [grupo(lambda: gladiador(i), 440+i*130, 325, 0, 0, 1.5) for i in range(3)]; seed(931); grupo(leonvivo, 880, 325, 0, 0, 1.05); shoot(out, 0, 0, 1040, 390, 1.5, 40, alpha=True)
def medallon():   # corazón del mosaico: medallón de bronce con corona de laurel, dos gladios cruzados y el sol en el pomo
    seed(77); O, Q, br = '#e8b84a', '#8a5423', mat('broncem', .3, metal=.9, noise=.25, nscale=4, ao=.8)
    B(br, True).add(tr(lathe([(43, -4), (43, 4), (40.5, 7), (37.5, 7), (36, 4.6), (.3, 4.6)], 72), C, C), '#a86f35'); B(gold(), True).add(tr(torus(40, 1.5, 72, 8), C, C, 7), O)
    [B(gold(), True).add(tr(ball(1.7, 10), C+math.cos(i*TAU/36)*37, C+math.sin(i*TAU/36)*37, 6), O) for i in range(36)]
    B(gold(), True).add(tube([(C+math.cos(b)*29, C+math.sin(b)*29, 6) for b in np.linspace(-1.15, 4.29, 40)], 1, 8), '#c99432')
    for s in (-1, 1):   # las dos ramas nacen abajo y casi se tocan arriba
        for i in range(12):
            b = math.pi/2+s*(.22+i*.222); d = b+s*math.pi/2
            for w in (-1, 1): q = ball(1, 14); B(gold(), True).add(tr((q[0]*np.array([5, 1.9, 1.5]), q[1]), C+math.cos(b)*(29+w*3)+math.cos(d)*2, C+math.sin(b)*(29+w*3)+math.sin(d)*2, 7, rot=d-w*s*.55), jit(O, .08))
            if i % 3 == 1: B(gloss(), True).add(tr(ball(1.5, 10), C+math.cos(b)*24.4, C+math.sin(b)*24.4, 6.6), '#b2402f')
    B(gloss()).add(tr(prism(Polygon([(0, 0), (-7, 6), (-3, 5), (0, 2), (3, 5), (7, 6)]), 0, 2.4, .6), C, C+29, 7), '#b2402f')
    B(gloss(), True).add(tr(lathe([(22.5, 4), (22.5, 7.4), (20.5, 8.2), (.3, 8.2)], 64), C, C), '#7d1f1c'); B(gold(), True).add(tr(torus(22.4, 1.2, 64, 8), C, C, 7.8), O)
    for s in (-1, 1):   # gladios con hoja de hombros, guarda y puño de hueso
        h = 8.6+(s > 0)*2.6; f = lambda g: tr(g, C, C, h, rot=-math.pi/2+s*.72); m = mat('hojam', .2, metal=.5, noise=.08, ao=.6, coat=.6)
        B(m).add(f(prism(Polygon([(-7, -2.7), (13, -2.3), (18, -2.9), (25, 0), (18, 2.9), (13, 2.3), (-7, 2.7)]), 0, 1.6, .8)), '#dfe5ee'); B(gold()).add(f(tr(cbox(2.6, 10, 2.6, .8), -8, 0, 0)), O); B(gloss(), True).add(f(tube([(-9, 0, 1.4), (-17, 0, 1.4)], 1.7, 10)), '#f3ead6'); B(gold(), True).add(f(tr(ball(2.8, 14), -19, 0, 1.6)), O)
    B(gold(), True).add(tr(lathe([(6.4, 0), (6, 2.4), (3.6, 4), (.3, 4.6)], 32), C, C, 11.4), O); [B(gold()).add(tr(prism(Polygon([(5, -1.5), (9.6, 0), (5, 1.5)]), 0, 1.6, .4), C, C, 11.8, rot=i*TAU/12), O) for i in range(12)]; B(gloss(), True).add(tr(ball(2.5, 16), C, C, 15.6), '#b2402f')
# ---------------------------------------------------------------- la vida de la arena: lo que rodea al combate (último paso, con su propio azar)
def saco(x, y, z, r, c='#c8a878'): elip(x, y, z+r*.55, r, r*.8, r*.62, c, cloth(), RNG.uniform(0, 3))
def coloso():   # la cabeza y la mano de una estatua gigante que se vino abajo, medio hundidas
    m = mat('marmolc', .5, noise=.2, nscale=5, ao=.85, bump=.25, bscale=14); v = lambda x, y, z, a, b, c, col='#efe4cf', rot=0: elip(x, y, z, a, b, c, col, m, rot)
    Z = lambda x, y: 16+50*math.sqrt(max(0, 1-(x/82)**2-(y/60)**2)); cv = lambda P_, r, c, r1=None: B(m, True).add(tube(cur(P_), r, 10, r1), c)
    def cab():   # tumbada boca arriba: frente hacia -x, barbilla hacia +x
        v(0, 0, 16, 82, 60, 50); v(40, 0, 22, 44, 47, 44, '#ece0c8'); v(66, 0, 30, 21, 25, 23, '#efe4cf'); [v(24, s*26, 40, 27, 21, 20, '#efe4cf') for s in (-1, 1)]; [v(2, s*59, 22, 17, 8, 18, '#e2d5bc') for s in (-1, 1)]; [cv([(-9, s*62, 34), (2, s*67, 40), (13, s*62, 32)], 2.6, '#f5ecda') for s in (-1, 1)]
        for s in (-1, 1):   # cuencas en sombra, globo, párpados y cejas
            v(4, s*22, 60, 11, 15, 6.4, '#a8937a'); v(4.6, s*22, 62.4, 8, 11.6, 6, '#f8f1e2'); cv([(6, s*9, 65), (-4, s*21, 69.4), (6, s*35, 62)], 2.8, '#efe4cf', 1.6); cv([(7, s*9, 65), (12, s*21, 66.6), (7, s*35, 62)], 1.9, '#e2d5bc', 1.2); cv([(-7, s*7, 65), (-15, s*22, 65.4), (-7, s*42, 54.6)], 4.8, '#ece0c8', 1.8)
        v(9, 0, 68, 21, 7, 10, '#f5ecda'); v(25, 0, 71, 9.4, 9.4, 9.6, '#f8f1e2'); [v(27, s*8.6, 66, 6, 5, 5.4, '#ece0c8') for s in (-1, 1)]; [v(32, s*4.6, 66.6, 2.6, 2.8, 3, '#5a4a38') for s in (-1, 1)]
        v(41, 0, 62, 4.6, 15, 6, '#e8dac0'); v(49, 0, 61.4, 5.4, 12.6, 6.4, '#f0e5d0'); cv([(44.6, -15, 62), (45.6, 0, 67.6), (44.6, 15, 62)], 1.2, '#6b5842'); v(57, 0, 56, 6, 10, 4, '#d6c7ab')
        for k in range(150):   # rizos alrededor de la frente
            a = RNG.uniform(1.75, TAU-1.75); q = RNG.uniform(.62, 1.0); X, Y = math.cos(a)*82*q, math.sin(a)*60*q
            if X > -24-abs(Y)*.12 and abs(Y) < 46: continue
            B(m, True).add(tr(torus(RNG.uniform(5, 7), 3.3, 14, 8), X, Y, Z(X, Y)+1, rot=a, tilt=('Y', .75*q*q)), pick(['#e2d5bc', '#cfbf9f', '#efe4cf']))
        for s in (-1, 1):   # corona de laurel de bronce, con verdín
            for k in range(11): Y = s*(4+k*5.2); X = -29+Y*Y*.006; [B(gold(), True).add(tr((ball(1, 12)[0]*np.array([11, 4.4, 2.6]), ball(1, 12)[1]), X+w*6, Y, Z(X, Y)+6-abs(Y)*.03, rot=s*(math.pi/2-w*.55)), pick(['#c98f3a', '#7f9a72', '#d9a441', '#b98030'])) for w in (-1, 1)]
        B(gloss(), True).add(tr(ball(6, 18), -31, 0, 71), '#b2402f'); cv([(-18, 34, 57), (4, 41, 55), (20, 36, 60), (36, 40, 50), (52, 34, 44)], .9, '#5e4c38', .5); cv([(20, 36, 60), (28, 26, 64)], .7, '#5e4c38', .3)
    grupo(cab, *pol(930, 1.13), -8, .95, 1.18); sol(*pol(930, 1.13), 80)
    def mano(): v(0, 0, 12, 34, 30, 22); v(-34, 0, 10, 24, 21, 20, '#e2d5bc'); [B(m, True).add(tube(cur([(22, q*13, 20), (46, q*15, 26-abs(q)*2), (62+(1.5-abs(q))*7, q*16, 16)]), 7.6, 12, 6), '#efe4cf') for q in (-1.5, -.5, .5, 1.5)]; B(m, True).add(tube(cur([(4, -26, 16), (26, -44, 22), (46, -46, 16)]), 8.4, 12, 6.6), '#efe4cf'); B(stone()).add(tr(rock(22, .8, .3), -56, 4, 6), '#cbb89a')
    x, y = pol(1090, .985); grupo(mano, x, y, 0, 3.7, 1.1); sol(x, y, 44)
    for _ in range(34): a, d = RNG.uniform(0, TAU), RNG.uniform(84, 176); x, y = pol(930, 1.13); B(stone()).add(tr(rock(RNG.uniform(3, 14), .8, .2), x+math.cos(a)*d, y+math.sin(a)*d, 1, rot=a), pick(MAR))
    x, y = pol(930, 1.13); [B(leaf(), True).add(tube([(x+a*88+q, y+b*78, 0), (x+a*92+q*2, y+b*82, RNG.uniform(10, 20))], 1.5, 5, .3), pick(['#9a9a4a', '#7f8a3a', '#b8a85a'])) for a, b in (( .7, .7), (-.8, .5), (-.2, -1), (.95, -.3)) for q in range(-6, 7, 2)]
def fiera():   # jaula de ruedas con la puerta abierta; el león dormita fuera, encadenado a su estaca (lo dibuja el juego)
    x, y = pol(960, 2.12); m = metal()
    def en():
        B(wood()).add(tr(cbox(170, 96, 12, 3), 0, 0, 16), '#6b4526'); [B(wood()).add(tr(cbox(160, 13, 3, .8), 0, -36+q*14.4, 28), pick(['#8a5a30', '#7a4d28', '#94642f'], .05)) for q in range(6)]; [B(cloth(), True).add(tube([(RNG.uniform(-70, 60), RNG.uniform(-38, 38), 32), (RNG.uniform(-70, 60)*.2+q, RNG.uniform(-38, 38), 33)], .9, 5), pick(['#e8c96a', '#d2ac48', '#f0d98a'])) for q in range(-60, 60, 2)]
        for s in (-1, 1): [B(m, True).add(tube([(-78+i*13, s*44, 28), (-78+i*13, s*44, 82)], 2.2, 8), '#4a505c') for i in range(13)]; B(wood()).add(tr(cbox(170, 8, 7, 2), 0, s*44, 80), '#7a2f24')
        [B(m, True).add(tube([(-80, -36+i*12, 28), (-80, -36+i*12, 82)], 2.2, 8), '#4a505c') for i in range(7)]; [B(wood()).add(tr(cbox(8, 96, 7, 2), q, 0, 80), '#7a2f24') for q in (-80, -26, 28, 82)]; [B(gold(), True).add(tr(ball(5.4, 14), q, s*44, 90), '#e8b84a') for q in (-80, 82) for s in (-1, 1)]
        [B(wood(), True).add(tr(tr(torus(23, 4, 36, 9), tilt=('X', 1.57)), q, s*56, 24), '#5a3a20') for q in (-54, 54) for s in (-1, 1)]; [B(gold(), True).add(tr(tr(cyl(6, 6, 14, 1), tilt=('X', 1.57)), q, s*58, 24), '#d9a441') for q in (-54, 54) for s in (-1, 1)]
        def reja(): [B(m, True).add(tube([(0, i*12, 28), (0, i*12, 80)], 2.2, 8), '#4a505c') for i in range(8)]; [B(m).add(tr(cbox(5, 88, 5, 1), 0, 42, z), '#39404c') for z in (30, 78)]
        grupo(reja, 84, 44, 0, -.7+0); B(wood()).add(tr(cbox(64, 52, 5, 1.4), 114, 0, 12, tilt=('Y', .3)), '#8a5a30'); [B(wood()).add(tr(cbox(4, 50, 3, .6), 98+q*13, 0, 19-q*4), '#5a3a20') for q in range(4)]; B(wood(), True).add(tube([(-84, 0, 20), (-150, 0, 5)], 4, 10), '#a9753f')
    grupo(en, x, y, 0, -1.2); solcaja(x, y, 172, 104, -1.2); LX, LY = x+math.cos(-1.2)*236+20, y+math.sin(-1.2)*236+26; DATA['leon'] = [round(LX), round(LY)]; sol(LX, LY, 44)
    ex, ey = LX+92, LY+30; B(metal(), True).add(tr(lathe([(7, 0), (6, 16), (9, 18), (.3, 21)], 16), ex, ey), '#4a505c'); [B(metal(), True).add(tr(torus(4.6, 1.3, 14, 6), ex+(LX+30-ex)*t+math.sin(t*3.1)*4, ey+(LY-4-ey)*t+math.sin(t*3.1)*16, 1.6, tilt=('X', (i % 2)*1.2)), '#6c7380') for i, t in enumerate(np.linspace(.08, .95, 9))]
    B(gloss(), True).add(tr(lathe([(22, 0), (25, 7), (22, 8), (19, 4), (.3, 4)], 30), LX-14, LY+82), '#b8643a'); B(gloss(), True).add(tr(cyl(18, .8, 28, .1), LX-14, LY+82, 5), '#7fb8d0'); [B(gloss(), True).add(tube([(LX+50+q*9, LY+70, 2.4), (LX+66+q*9, LY+80-q*5, 2.4)], 2.4, 8, 2), '#f3ead6') for q in range(3)]
def huellas(P_, paso=30, s=1):   # pisadas de león: almohadilla y cuatro dedos apretados en la arena
    l = LineString(cur(P_)); n = int(l.length/paso)
    for i in range(1, n):
        p, q = l.interpolate(i*paso).coords[0], l.interpolate(i*paso+4).coords[0]; a = math.atan2(q[1]-p[1], q[0]-p[0]); w = 11*(1 if i % 2 else -1); x, y = p[0]-math.sin(a)*w, p[1]+math.cos(a)*w
        g = [circle(x, y, 5.4*s, 14)]+[circle(x+math.cos(a+b)*8.6*s, y+math.sin(a+b)*8.6*s, 2.4*s, 8) for b in (-.8, -.28, .28, .8)]; [slab(c, 0, .5, '#8a5f33', soil(), .1) for c in g]
def patio():   # rincón de entrenamiento: tres postes con escudo de paja, armero de madera, abrevadero y ánforas
    for a, r in ((3.34, 900), (3.52, 830), (3.62, 990)):
        x, y = pol(r, a); b = a+math.pi+.3; B(wood(), True).add(tr(lathe([(13, 0), (12, 60), (10, 78), (.3, 79)], 18), x, y), '#8a5a30'); [B(cloth(), True).add(tr(torus(12.6, 2.4, 26, 7), x, y, z), '#d8b86a') for z in (30, 36, 42, 62, 68)]; B(wood(), True).add(tube([(x-math.sin(b)*30, y+math.cos(b)*30, 52), (x+math.sin(b)*30, y-math.cos(b)*30, 52)], 4, 10), '#a9753f'); X, Y = x-math.sin(b)*30+math.cos(b)*7, y+math.cos(b)*30+math.sin(b)*7
        B(cloth(), True).add(tr(tr(lathe([(17, 0), (16, 4), (.3, 6)], 26), tilt=('Y', 1.2)), X, Y, 50, rot=b), '#e2c47a'); B(cloth(), True).add(tr(tr(lathe([(7, 5), (.3, 7)], 20), tilt=('Y', 1.2)), X, Y, 50, rot=b), '#b2402f'); sol(x, y, 18); DATA.setdefault('poste', []).append([round(x), round(y)])
        [B(cloth(), True).add(tube([(x+RNG.gauss(0, 34), y+RNG.gauss(0, 34), .8), (x+RNG.gauss(0, 34), y+RNG.gauss(0, 34), 1.2)], .8, 4), pick(['#e8c96a', '#d2ac48'])) for _ in range(0)]; [B(cloth(), True).add(tr(tube([(-7, 0, .9), (7, RNG.uniform(-2, 2), 1.1)], .8, 4), x+RNG.gauss(0, 30), y+RNG.gauss(0, 30), 0, rot=RNG.uniform(0, 3)), pick(['#e8c96a', '#d2ac48', '#c89a3a'])) for _ in range(46)]
    x, y = pol(1090, 3.43)
    def abre(): B(stone()).add(tr(cbox(112, 44, 26, 4), 0, 0), '#d6c7ab'); B(soil()).add(tr(cbox(98, 30, 1, .3), 0, 0, 25.4), '#5a4a38'); B(gloss()).add(tr(cbox(96, 28, 1, .3), 0, 0, 26), '#4f9ab8'); [B(gloss(), True).add(tr(torus(r, .5, 24, 5), -20, 2, 27.2), '#cfeaf2') for r in (6, 11)]; B(cloth(), True).add(tr(cbox(16, 24, 6, 3), 44, 4, 26, rot=.3), '#f3ead6')
    grupo(abre, x, y, 0, 3.43+math.pi/2); solcaja(x, y, 112, 44, 3.43+math.pi/2)
    for q, (dx, dy, tum) in enumerate(((-8, -92, 0), (22, -112, 0), (52, -84, 1))):
        def anf(): B(gloss(), True).add(tr(lathe([(5, 0), (13, 8), (18, 24), (14, 38), (6, 46), (6, 54), (9, 56), (6, 57), (4.6, 52)], 26), 0, 0), ['#b8643a', '#a8552f', '#c67a48'][q]); B(gloss(), True).add(tr(torus(18, 1.2, 28, 6), 0, 0, 25), '#2a1a14'); [B(gloss(), True).add(tube(cur([(s*6, 0, 52), (s*17, 0, 47), (s*15, 0, 34)]), 2, 8), '#a8552f') for s in (-1, 1)]
        if tum: n0 = {k: len(b.V) for k, b in BS.items()} if 'BS' in globals() else None; B(gloss(), True).add(tr(tr(lathe([(5, 0), (13, 8), (18, 24), (14, 38), (6, 46), (6, 54), (9, 56), (6, 57), (4.6, 52)], 26), tilt=('Y', 1.45)), x+dx, y+dy, 17, rot=2.4), '#c67a48'); slab(irreg(circle(x+dx-48, y+dy+44, 22), -5, 5, 31, 12, 4), 0, .5, '#7a2a3a', gloss(), .1)
        else: grupo(anf, x+dx, y+dy, 0, q*1.3)
        sol(x+dx, y+dy, 17)
def escorpion():   # balista de asedio apuntando al centro, con su fardo de virotes
    x, y = pol(930, 5.95); a = 5.95+math.pi; w = wood()
    def en():
        [B(w, True).add(tube([(0, 0, 34), (q*44-10, s*38, 2)], 4.4, 10), '#7a4d28') for q in (-1, 1) for s in (-1, 1)]; B(w).add(tr(cbox(150, 15, 10, 2), 6, 0, 40), '#94642f'); B(w).add(tr(cbox(130, 5, 3, .8), 10, 0, 50), '#5a3a20'); B(w).add(tr(cbox(16, 86, 30, 3), 56, 0, 36), '#8a5a30'); [B(metal()).add(tr(cbox(18, 5, 31, 1), 56, s*q, 36), '#5a606c') for s in (-1, 1) for q in (16, 40)]
        [B(cloth(), True).add(tr(cyl(9, 38, 20, 2), 56, s*28, 32), '#e8d8b0') for s in (-1, 1)]; [B(gold(), True).add(tr(cyl(11, 5, 22, 1.4), 56, s*28, 68), '#d9a441') for s in (-1, 1)]; [B(w, True).add(tube(cur([(56, s*28, 54), (42, s*58, 55), (20, s*82, 56)]), 5, 12, 3.4), '#6b4526') for s in (-1, 1)]; [B(cloth(), True).add(tube([(20, s*82, 56), (-30, 0, 54)], 1.3, 7), '#f3e8d0') for s in (-1, 1)]
        B(w, True).add(tube([(-30, 0, 55), (92, 0, 55)], 2.6, 10), '#b9803f'); B(metal(), True).add(tr(tr(lathe([(6, 0), (.2, 20)], 6), tilt=('Y', 1.57)), 90, 0, 55), '#dfe6f2'); [B(cloth()).add(tr(cbox(20, 1.4, 9, .3), -18, s*4, 52), '#b2402f') for s in (-1, 1)]; [B(w, True).add(tr(tube([(0, -18, 0), (0, 18, 0)], 3, 8), -62, 0, 44, rot=q), '#5a3a20') for q in (.5, 2.1)]; B(metal(), True).add(tr(tr(cyl(8, 20, 18, 1), tilt=('X', 1.57)), -62, 10, 44), '#6c7380')
    grupo(en, x, y, 0, a, 1.1); solcaja(x, y, 176, 92, a)
    X, Y = pol(1050, 6.02); grupo(lambda: ([(B(wood(), True).add(tube([(-52, q*8-28+j*4, 5+j*7), (44, q*8-28+j*4, 5+j*7)], 2.8, 9), pick(['#b9803f', '#a9753f'])), B(metal(), True).add(tr(tr(lathe([(5.4, 0), (.2, 16)], 6), tilt=('Y', 1.57)), 43, q*8-28+j*4, 5+j*7), '#dfe6f2'), B(cloth()).add(tr(cbox(16, 1.6, 8, .3), -44, q*8-28+j*4, 2+j*7), pick(['#b2402f', '#f3ead6']))) for j in range(3) for q in range(8-j)], [B(cloth(), True).add(tube([(q, -34, 2), (q, -30, 20), (q, 0, 27), (q, 30, 20), (q, 34, 2)], 2, 8), '#7a4d28') for q in (-20, 22)]), X, Y, 0, a+.4); solcaja(X, Y, 108, 70, a+.4)
    p = pol(300, 5.95-.12); [grupo(lambda: (B(wood(), True).add(tube([(-34, 0, 26), (0, 0, 2)], 2.6, 9), '#b9803f'), [B(cloth()).add(tr(cbox(15, 1.4, 8, .3), -28, 0, 18, rot=0), '#b2402f')], slab(irreg(circle(2, 0, 9), -3, 3, 5+k, 8, 2), 0, .6, '#8f6238', soil(), .1)), *pol(r, b), 0, a+.1) for k, (r, b) in enumerate(((400, .32), (440, .2)))]
def metas():   # las metas de las carreras: tres conos dorados sobre medio zócalo, a cada lado del palco
    for s in (-1, 1):
        x, y = 1600+s*206, 700; H = shapely.affinity.scale(circle(x, y, 48, 40), 1.25, .8); B(stone()).add(prism(H, 0, 16, 3), '#d6c7ab'); B(stone()).add(prism(H.buffer(-6), 16, 24, 2), '#8e2f26'); B(gold(), True).add(tube([(*p, 21) for p in H.buffer(-3).exterior.coords], 1.6, 8), '#e8b84a')
        for q in (-1, 0, 1): B(gold(), True).add(tr(lathe([(14, 0), (14, 4), (11, 7), (4.6, 78), (6.6, 82), (6.8, 88), (.3, 95)], 30), x+q*30, y+(6 if q else -6), 24), '#d9a441'); [B(gold(), True).add(tr(torus(r, 1.3, 26, 6), x+q*30, y+(6 if q else -6), z), '#f2c94e') for r, z in ((10.4, 40), (8.4, 58), (6.6, 78))]
        sol(x-24, y, 38); sol(x+24, y, 38)
def suelto():   # rastrillado en abanico, el rastrillo olvidado, red y tridente, pétalos bajo el palco y huellas
    for a0, a1 in ((1.25, 1.85), (2.5, 3.1), (3.76, 4.36), (5.02, 5.62)):
        for j in range(11): r = 258+j*13.5; [B(soil(), True).add(tube([(*pol(r+q+math.sin(a*7+a0)*2.4, a), z) for a in np.linspace(a0+.03*((j*3) % 4), a1-.035*((j*5) % 4), 34)], 2.6, 7, .5), c) for q, z, c in ((0, -1.3, '#c89c62'), (4.6, -1.5, '#e6c28a'))]
    x, y = pol(336, 1.2); grupo(lambda: (B(wood(), True).add(tube([(0, 0, 4), (104, 0, 3)], 2.6, 9), '#a9753f'), B(wood()).add(tr(cbox(8, 60, 6, 1.4), 0, 0, 2), '#7a4d28'), [B(wood(), True).add(tube([(-1, -27+q*6, 4), (-13, -27+q*6, 1)], 1.3, 6), '#5a3a20') for q in range(10)]), x, y, 0, .5)
    X, Y = pol(850, 1.76)   # red del reciario
    r = irreg(circle(X, Y, 66), -14, 12, 61, 14, 6); shapely.prepare(r)
    for k in range(-7, 8):
        for u, v in ((1, 0), (0, 1)):
            P_ = [(X+t*u+k*10*v+math.sin(t*.06+k)*4, Y+t*v+k*10*u+math.cos(t*.07+k*1.7)*4) for t in range(-80, 81, 8)]; L = LineString(P_).intersection(r)
            for q in getattr(L, 'geoms', [L]): q.length > 8 and B(cloth(), True).add(tube([(*c, 1.6+math.sin(c[0]*.13+c[1]*.09)*1.2) for c in q.coords], 1.1, 6), '#efe2c0')
    [B(metal(), True).add(tr(ball(3.6, 10), *r.exterior.interpolate(t).coords[0], 3), '#6c7380') for t in np.arange(0, r.length, 27)]; grupo(lambda: (B(wood(), True).add(tube([(-74, 0, 4), (40, 0, 5)], 2.6, 10), '#8a5a30'), B(metal(), True).add(tube(cur([(62, -14, 5), (46, -13, 5), (40, 0, 5), (46, 13, 5), (62, 14, 5)]), 2.2, 9), '#cfd6e2'), B(metal(), True).add(tube([(40, 0, 5), (70, 0, 5)], 2.2, 9), '#cfd6e2'), [B(metal(), True).add(tr(tr(lathe([(4, 0), (.2, 13)], 6), tilt=('Y', 1.57)), q, v, 5), '#eef2f8') for q, v in ((60, -14), (68, 0), (60, 14))]), X-6, Y-104, 0, -.35)
    for _ in range(420):   # pétalos que llueven del palco
        x, y = 1600+RNG.gauss(0, 92), 400+abs(RNG.gauss(0, 74)); q = ball(1, 8); B(cloth(), True).add(tr((q[0]*np.array([4.6, 3, .9]), q[1]), x, y, 1, rot=RNG.uniform(0, 6)), pick(['#e0405a', '#f08a9a', '#c22a48', '#ffd9df', '#f2c94e'], .05))
    for x, y in ((1512, 432), (1690, 446), (1610, 486)): [B(leaf(), True).add(tr((ball(1, 8)[0]*np.array([6, 2.6, 1.6]), ball(1, 8)[1]), x+math.cos(b)*14, y+math.sin(b)*14, 2, rot=b+1.9), pick(['#6a9a3a', '#86b04a'])) for b in np.linspace(0, TAU, 14)[:-1]]
    x, y = DATA['leon']; X, Y = pol(960, 2.12); huellas([(X+44, Y-112), (x-60, y+60), (x-20, y+10)]); huellas([(x-6, y-60), (1190, 2090), (1300, 1990), (1370, 1850)]); [huellas([pol(r0, a0), pol((r0+r1)/2, a0+.09), pol(r1, a0+.02)], 34, .62) for r0, r1, a0 in ()]
def juegos():
    for i, f in enumerate((coloso, fiera, patio, escorpion, metas, suelto)): seed(2700+i); f()
def gladiador(i):   # aprendiz visto desde arriba; mira a la derecha
    p, c, h = [('#c98a5e', '#b2402f', '#4a2f1c'), ('#8a5a3a', '#3f6f9c', '#1c1512'), ('#f0c8a4', '#d9a441', '#a8622c')][i]; sk = cloth()
    [elip(4+s*7, s*8, 5, 11, 5.4, 5, '#7a4d28') for s in (-1, 1)]; elip(0, 0, 9, 12, 15, 9, c, cloth()); elip(0, 0, 17, 10.6, 16.4, 11, p, sk); B(cloth(), True).add(tube(cur([(-6, -14, 20), (4, -2, 28), (4, 12, 22)]), 2.6, 9), '#5a3a20')
    if i == 1: B(gold(), True).add(tr(lathe([(10.6, 0), (10, 6), (6, 11), (.3, 13)], 28), 1, 0, 27), '#c98f3a'); B(cloth(), True).add(tube(cur([(-13, 0, 33), (-2, 0, 44), (10, 0, 37)]), 3.2, 9), '#b2402f')
    else: elip(1.6, 0, 31, 8.6, 8, 8, p); elip(-1, 0, 33, 8.4, 8.4, 7.4, h)
    B(sk, True).add(tube(cur([(2, 15, 20), (12, 19, 20), (22, 13, 18)]), 4.4, 10, 3.6), p); B(wood()).add(tr(prism(rrect(-3, -15, 3, 15, 2.6), 0, 26, 1.2), 26, 13, 6, rot=.12), '#a83a2c'); B(gold(), True).add(tr(tr(ball(4.6, 12, True), tilt=('Y', 1.57)), 29, 13, 20), '#e8b84a')
    B(sk, True).add(tube(cur([(2, -15, 20), (12, -21, 22), (22, -17, 22)]), 4.4, 10, 3.6), p); elip(24, -16.6, 22, 4, 4, 4, p, sk); B(wood(), True).add(tube([(18, -17.4, 22), (52, -13, 24)], 2.2, 9, 1.7), '#d8b47a'); B(wood()).add(tr(cbox(3, 13, 4, 1), 28, -16, 21, rot=.12), '#8a5a30')
def leonvivo():   # león echado, visto desde arriba: melena en mechones, zarpas por delante y la cola recogida
    f = '#d9a35a'; e = lambda *a, col=f, rot=0: elip(*a, col, cloth(), rot); e(-14, 0, 14, 36, 19, 16); e(-38, 2, 13, 19, 23, 16); [e(-34, s*20, 8, 18, 8, 8, rot=s*.3) for s in (-1, 1)]; [e(34, s*13, 6, 22, 6.4, 6) for s in (-1, 1)]; [e(54, s*13, 6, 7, 7, 5.4, col='#e6b872') for s in (-1, 1)]; B(cloth(), True).add(tube(cur([(-54, 6, 9), (-66, 24, 6), (-48, 38, 5), (-24, 36, 5)]), 3, 9, 2.4), f); e(-20, 36, 6, 8, 5, 4.6, col='#6a3a1c')
    for j, (q, z) in enumerate(((23, 15), (17, 23), (10, 29))): [B(cloth(), True).add(tube(cur([(20+math.cos(a)*q*.4, math.sin(a)*q*.4, z+5), (20+math.cos(a)*q*.86, math.sin(a)*q*.9, z+3), (20+math.cos(a+.2)*q*1.22, math.sin(a+.2)*q*1.22, z-6)]), 4.2, 8, 1), pick(['#7a4420', '#93562a', '#a8662f', '#5f3318'], .05)) for a in np.arange(26-j*4)*TAU/(26-j*4)+j*.13]
    e(27, 0, 31, 13, 11.6, 10); e(38, 0, 29, 9, 7.4, 7, col='#ecc88a'); e(45.5, 0, 31, 2.8, 3.6, 2.6, col='#4a2a1c'); [e(20, s*11, 38, 4.4, 4.4, 3.6, col='#c08a48') for s in (-1, 1)]; [B(cloth(), True).add(tube([(31, s*3.6, 40), (34, s*7.6, 37.5)], .9, 6), '#3a2414') for s in (-1, 1)]; B(gold(), True).add(tube([(2, s*15, 20) if s else (2, 0, 33) for s in (-1, 0, 1)], 2, 8), '#8a5423')
if __name__ == '__main__': correr('coliseo', [arena, mosaico, trampillas, columnas, leones, armas, carro, muro, gradas, velas, puertas, palco, musica, fuera, rueda, medallon, juegos], {'piezas': piezas})
