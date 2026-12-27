"""Bosque perdido (3200×3200): santuario en ruinas con la espada, río con salto de agua, aserradero con noria, corro de piedras rúnicas, aldea de setas,
roble hueco habitado, torre caída, estanque y senderos de losas viejas. Diseño propio. python bosque.py salida.png [escala] [muestras] [caja] · … piezas"""
from mapa import *
def hf(X, Y): return 7*fnoise(X, Y, .003, 5)+3*fnoise(X, Y, .012, 6)
mundo(3200, hf)
C = (1600, 1520); ASE = (2860, 640); RUN = (560, 600); SET = (610, 2560); ROB = (430, 1580); TOR = (2830, 2560); EST = (1560, 2700)
PIED = ['#9a9c8c', '#868878', '#aeb09e', '#7a7d70']; MUSGO = ['#5f7f3f', '#7a9a4c', '#4c6a34']; TIERRA = '#7b6242'
RIO = suave(LineString([(2330, -60), (2290, 240), (2410, 520), (2430, 760), (2300, 1050), (2330, 1330), (2480, 1600), (2520, 1900), (2400, 2200), (2380, 2480), (2510, 2790), (2470, 3060), (2520, 3270)]))
CAL = {k: suave(LineString(v)) for k, v in dict(
    n=[(1600, 1210), (1580, 1000), (1650, 760), (1600, 480), (1660, 200), (1640, -40)], s=[(1600, 1830), (1640, 2040), (1560, 2240), (1420, 2380)],
    w=[(1290, 1520), (1080, 1560), (880, 1500), (640, 1560)], e=[(1910, 1520), (2080, 1470), (2220, 1440), (2310, 1436), (2420, 1430), (2600, 1360), (2760, 1200), (2860, 980), (2860, 800)],
    nw=[(1075, 1558), (980, 1330), (1010, 1100), (860, 900), (700, 760)], sw=[(1420, 2380), (1230, 2500), (1010, 2470), (820, 2530)], se=[(1600, 2130), (1800, 2200), (2050, 2300), (2240, 2330), (2380, 2330), (2520, 2370), (2640, 2440), (2740, 2520)]).items()}
PU = [(2330, 1434, -.02, 190, 92), (2385, 2331, .06, 190, 92)]   # puentes: x, y, giro, largo, ancho
agua = RIO.buffer(62).union(Point(2425, 860).buffer(92)).buffer(-14).buffer(14)
def losas(L, w, sd=0, falta=.16): camino(L, w, PIED, 3, z=2, Lx=34, falta=falta, borde=None, kk=.16)
def senderos():
    for k, w in dict(n=66, s=66, w=66, e=66, nw=54, sw=54, se=54).items(): losas(CAL[k], w)
    for x, y, a, L, w in PU: puente(x-math.cos(a)*L/2, y-math.sin(a)*L/2, x+math.cos(a)*L/2, y+math.sin(a)*L/2, w)
def musgo(reg, dens=.02):   # manchas de musgo sobre la piedra
    x0, y0, x1, y1 = reg.bounds; n = int((x1-x0)*(y1-y0)*dens); X, Y = NR.uniform(x0, x1, n), NR.uniform(y0, y1, n); k = shapely.contains_xy(reg, X, Y) & (fnoise(X, Y, .02, 71) > .05); matas(X[k], Y[k], 7, MUSGO, k=7, alto=.6)
def columna(x, y, h, r=17, caida=None):   # columna estriada; `caida`: ángulo si está tumbada
    z = gz(x, y); c = pick(PIED[:3], .05)
    if caida is None:
        B(stone()).add(tr(cbox(r*2.7, r*2.7, 9, 3), x, y, z), pick(PIED)); B(stone(), True).add(tr(lathe([(r*1.2, 9), (r*1.2, 13), (r, 17), (r*.9, h)], 14), x, y, z), c); B(stone()).add(tr(lathe([(r*.9, h), (r*.5, h+3), (r*.3, h+2)], 9), x, y, z), pick(PIED)); sol(x, y, r*1.35)
        if h > 70: B(stone(), True).add(tr(lathe([(r*.9, h), (r*1.25, h+6), (r*1.25, h+10)], 14), x, y, z), c); B(stone()).add(tr(cbox(r*2.7, r*2.7, 8, 2), x, y, z+h+9), pick(PIED))
    else:
        for i in range(4): d = i*r*2.15; px, py = x+math.cos(caida)*d, y+math.sin(caida)*d; B(stone(), True).add(tr(tr(lathe([(r*.6, 0), (r*.95, 1.5), (r*.95, r*1.9), (r*.6, r*2)], 14), 0, 0, 0, tilt=('Y', math.pi/2)), px, py, gz(px, py)+r*.72, rot=caida+RNG.uniform(-.12, .12)), pick(PIED[:3], .06)); sol(px+math.cos(caida)*r, py+math.sin(caida)*r, r*1.05)
def santuario():   # tres anillos de losas, canal seco con raíces, columnas y el pedestal con la espada
    x, y = C; hoyo(circle(x, y, 236, 90).difference(circle(x, y, 200, 90)).difference(unary_union([sbox(x-46, y-400, x+46, y+400), sbox(x-400, y-46, x+400, y+46)])))
    for k, (r0, r1, n) in enumerate([(52, 92, 14), (92, 132, 20), (132, 168, 26), (168, 200, 32), (236, 268, 38), (268, 302, 42)]):
        for i in range(n):
            a0, a1 = (i+(k % 2)*.5)*TAU/n, (i+1+(k % 2)*.5)*TAU/n; m = sector(x, y, r0+1.6, r1-1.6, a0+1.8/r1, a1-1.8/r1, 5)
            if RNG.random() > (.04 if k < 4 else .16): B(stone()).add(prism(m, -5, 4+(3 if k < 4 else 0)+RNG.uniform(-1.6, 1), 2.4), pick(PIED if k != 2 else ['#6f7f86', '#5f7078', '#7f9098'], .07))
    mapa_canal = circle(x, y, 236, 90).difference(circle(x, y, 200, 90)); cr = unary_union([sbox(x-46, y-400, x+46, y+400), sbox(x-400, y-46, x+400, y+46)]); w = mapa_canal.difference(cr)
    pool(w.buffer(2), -13, water('canalb', '#1f6a62', '#6fd0b8', '#e8fff4', scale=1.8), 14); poza(w.buffer(-3), 'agua')
    for q in polys(mapa_canal.intersection(cr)): cobbles(q, 28, -6, 11, PIED, gap=3)
    for i in range(16):   # runas de luz azul en el anillo oscuro
        a = i*TAU/16+.1; px, py = x+math.cos(a)*150, y+math.sin(a)*150
        for s in range(3): b = RNG.uniform(0, TAU); B(glow(3.2)).add(tr(cbox(11, 2.6, 1.6, .5), px+math.cos(b)*3, py+math.sin(b)*3, 7.4, rot=b), '#7fd8ff')
    for i in range(12):   # columnata: enteras, partidas y caídas
        a = (i+.5)*TAU/12; px, py = x+math.cos(a)*285, y+math.sin(a)*285; k = [0, 0, 1, 1, 2, 0, 1, 0, 0, 1, 2, 0][i]
        if k == 2: columna(px, py, 26); columna(px+math.cos(a+.9)*48, py+math.sin(a+.9)*48, 0, 15, a+.9)
        else: columna(px, py, 96 if k == 0 else RNG.uniform(34, 58))
    for a0, a1 in [(TAU*.5/12, TAU*1.5/12), (TAU*7.5/12, TAU*8.5/12-.26)]:   # dintel que aún aguanta
        for j, t in enumerate(np.linspace(a0+.06, a1-.06, 5)): B(stone()).add(tr(cbox(32, 30, 15, 3), x+math.cos(t)*285, y+math.sin(t)*285, 113+[0, 1.1, .5, 1.6, .2][j], rot=t), pick(PIED))
    for r_, z0, h in [(50, 4, 8), (38, 12, 8), (27, 20, 9)]: B(stone()).add(tr(lathe([(r_, 0), (r_, h-2), (r_-3, h)], 8), x, y, z0, rot=math.pi/8), pick(['#b9bcab', '#a5a897', '#c9ccba'], .03))
    B(stone()).add(tr(rock(17, .75, .28), x, y, 34), '#8f9486'); B(metal(), True).add(tube([(x-1, y+1, 38), (x+6, y-9, 66)], 3.4, 6), '#eaf2ff'); B(gold(), True).add(tube([(x-4, y-14, 66), (x+18, y-4, 66)], 2.8, 8), '#ffd166'); B(wood(), True).add(tube([(x+6, y-9, 66), (x+11, y-16, 82)], 2.6, 8), '#28508f'); B(gloss(), True).add(tr(ball(4.6, 14), x+12, y-18, 85), '#4fd2ff'); lamp(x, y+6, 96, '#8fd8ff', 8, 8); luz(x, y, 240, '150,205,255', .12); sol(x, y, 30)
    for i in range(9):   # raíces que han roto el anillo
        a = RNG.uniform(0, TAU); r0 = 330; P_ = [(x+math.cos(a+.05*math.sin(j*1.3+i)*j)*(r0-j*22), y+math.sin(a+.05*math.sin(j*1.3+i)*j)*(r0-j*22), 7+3*math.sin(j*2)) for j in range(7)]; B(wood(), True).add(tube(P_, 7, 8, 1.6), pick(['#6b4e34', '#5c432d'], .08))
    for i in range(26): a, d = RNG.uniform(0, TAU), RNG.uniform(300, 360); bush(x+math.cos(a)*d, y+math.sin(a)*d, RNG.uniform(9, 17), gz(x+math.cos(a)*d, y+math.sin(a)*d), leafs=5, dens=.09, flowers=(['#cfe6ff', '#fff'], .14) if i % 3 == 0 else None) if min(abs(math.sin(a)), abs(math.cos(a))) > .22 else None
    musgo(circle(x, y, 306, 60).difference(circle(x, y, 60)), .03)
def rio():
    pp = unary_union([shapely.affinity.rotate(sbox(x-L/2-6, y-w/2-2, x+L/2+6, y+w/2+2), math.degrees(a), origin=(x, y)) for x, y, a, L, w in PU]); lago(agua, water('riob', '#0f5a66', '#4fc0b4', '#f0fff8', scale=2.1), 'agua', orilla=['#8f9486', '#7a8076', '#a6ab9b'], corte=26, prof=40, puentes=pp, s=(9, 20))
    y0 = 742   # el salto: escalón de roca que cruza el río, con la espuma al pie
    for i in range(11): q = -5+i; B(stone()).add(tr(rock(RNG.uniform(17, 27), .8), 2430+q*15, y0+math.sin(i*1.7)*7-abs(q)*3, -6), pick(['#6f766d', '#858c80', '#5f665f'], .06))
    for i in range(80): px = 2430+RNG.gauss(0, 34); py = y0+20+abs(RNG.gauss(0, 24)); RNG.uniform(4, 11), RNG.uniform(0, 5)   # la espuma la mueve el juego (ftSalto); se gasta el mismo azar para no mover el resto del río
    for i in range(9): px = 2430-60+i*15; RNG.uniform(-3, 3)
    for x, y, r in [(2300, 260, 15), (2395, 1010, 17), (2260, 1130, 13), (2470, 1700, 16), (2540, 1830, 12), (2380, 2150, 15), (2470, 2700, 17), (2500, 2960, 13)]: B(stone()).add(tr(rock(r, .6), x, y, -8), pick(PIED)); matas([x], [y], 9, MUSGO)
    for i in range(230):   # juncos y espadañas en la orilla
        p = agua.buffer(RNG.uniform(2, 16)).exterior.interpolate(RNG.random(), normalized=True) if agua.geom_type == 'Polygon' else None
        if p is None or pp.buffer(26).contains(p) or not (0 < p.x < 3200 and 0 < p.y < 3200): continue
        matas([p.x]*2, [p.y]*2, RNG.uniform(14, 22), ['#4f7f3a', '#76a84c', '#a3c766'], k=11, alto=1.6)
        if i % 5 == 0: z = gz(p.x, p.y); B(leaf(), True).add(tube([(p.x, p.y, z), (p.x+4, p.y-6, z+30)], 1, 5), '#8fa24c'); B(cloth(), True).add(tube([(p.x+4, p.y-6, z+29), (p.x+6, p.y-9, z+41)], 2.7, 7), '#6b4426')
def aserradero():
    x, y = ASE; casa(x+60, y-60, 190, 120, .08, ('#6f8a4a', '#5f7a3f', '#82a058', '#516a36'), '#b98a5a', 50, 42, ridge='#46592f'); casa(x-70, y-36, 90, 96, .08, ('#a9753f', '#94642f', '#b98448', '#855826'), '#9a6f42', 38, 30, chimenea=False, ridge='#6b4522')
    for i, (px, py, a, n) in enumerate([(x+190, y+90, .2, 4), (x-150, y+110, -.5, 3), (x+40, y+190, .05, 4)]):   # pilas de troncos
        def pila():
            for fila in range(2):
                for j in range(n-fila): yy = (j-(n-fila-1)/2)*21; B(wood(), True).add(tr(tube([(-52, yy, 11+fila*18), (52, yy, 11+fila*18)], 10.5, 14), 0, 0, 0), pick(['#7a5535', '#6b492c', '#8a6340'], .06)); [B(wood()).add(tr(tr(cyl(9.4, 1.6, 14, .3), 0, 0, 0, tilt=('Y', math.pi/2)), q*52, yy, 11+fila*18), '#dcb57e') for q in (-1, 1)]
        grupo(pila, px, py, gz(px, py), a); solcaja(px, py, 112, n*21, a)
    px, py = x-60, y+190; z = gz(px, py); [B(wood()).add(tr(cbox(8, 58, 28, 2), px+q, py, z), '#8a5a2b') for q in (-40, 40)]; B(wood()).add(tr(cbox(112, 40, 6, 2), px, py, z+27), '#c98f55'); B(metal()).add(tr(tr(cyl(24, 2.4, 26, .5), 0, 0, 0, tilt=('Y', math.pi/2)), px+4, py, z+34), '#cfd6df'); B(wood(), True).add(tube([(px-70, py, z+40), (px-4, py, z+40)], 9, 12), '#7a5535'); solcaja(px, py, 116, 60)   # banco de sierra
    X, Y = px+NR.normal(0, 40, 500), py+NR.normal(6, 26, 500); matas(X, Y, 4, ['#e8c78e', '#d8b074', '#f3d9a6'], k=3, alto=.2)   # serrín
    # eje de la noria sobre el río: la rueda la mueve el juego
    ex, ey = 2478, 640; z = gz(ex+80, ey); B(wood(), True).add(tube([(ex-6, ey, 30), (x-110, ey, 30)], 7, 12), '#6b4522'); [B(wood()).add(tr(cbox(16, 16, 40, 2), q, ey+s*22, gz(q, ey)-6), '#8a5a2b') for q in (ex+72, ex+180) for s in (-1, 1)]; [B(wood()).add(tr(cbox(18, 62, 8, 2), q, ey, gz(q, ey)+32), '#a9713a') for q in (ex+72, ex+180)]; solcaja((ex+72+x-110)/2, ey, x-110-ex-72, 34)
    valla([(x+230, y-190), (x+262, y+20), (x+240, y+200)], None); [caja(x+a, y+b, 28, a) for a, b in [(150, 26), (180, 4), (-130, 40)]]; barril(x+158, y-10); poste(x-10, y+90); poste(x+120, y+150); [toc(x+a, y+b, r_) for a, b, r_ in [(-210, 20, 22), (-190, 230, 26), (230, 250, 24), (100, 270, 20), (-20, -190, 26), (180, -220, 22)]]
def toc(x, y, r):   # tocón con sus anillos
    z = gz(x, y); B(wood(), True).add(tr(lathe([(r*1.25, -2), (r, 6), (r*.93, 20)], 18), x, y, z), '#6b492c'); [B(wood()).add(tr(cyl(r*q, 1, 22, .2), x, y, z+19+(1-q)), c) for q, c in ((.88, '#dcb57e'), (.66, '#c99b60'), (.48, '#e3c08c'), (.26, '#c08d50'))]; [B(wood(), True).add(tube([(x+math.cos(a)*r*.8, y+math.sin(a)*r*.8, z+7), (x+math.cos(a)*r*1.7, y+math.sin(a)*r*1.7, z-2)], 5, 7, 2), '#5c3f26') for a in np.linspace(.3, TAU+.3, 6)[:-1]]; sol(x, y, r)
def piedras():   # corro de menhires con runas; en el centro, un altar partido con luz
    x, y = RUN; [ringstones(x, y, r0, r1, n, gz(x, y)-3, 6, PIED, off=o) for r0, r1, n, o in ((34, 66, 11, 0), (66, 98, 16, .5))]
    for i in range(9):
        a = i*TAU/9+.35; px, py = x+math.cos(a)*188, y+math.sin(a)*188; z = gz(px, py); h = RNG.uniform(74, 112)
        if i == 4: B(stone()).add(tr(lathe([(24, 0), (25, 40), (18, 96), (7, 104)], 6), px-10, py+40, z+20, rot=a, tilt=('X', 1.35)), pick(PIED)); solcaja(px, py-8, 44, 104)
        else:
            f = lambda g: tr(g, px, py, z, rot=a, tilt=('Y', RNG.uniform(-.05, .05))); B(stone()).add(f(lathe([(27, -8), (28, h*.3), (21, h*.82), (9, h)], 6)), pick(PIED)); sol(px, py, 28); [B(glow(4)).add(tr(tr(cbox(4, 11, 3, .8), -23+k*3.4, RNG.uniform(-5, 5), h*.35+k*12), px, py, z, rot=a), '#8dffd0') for k in range(4)]; luz(px-math.cos(a)*26, py-math.sin(a)*26, 70, '130,255,205', .3)
    z = gz(x, y); B(stone()).add(tr(cbox(66, 40, 20, 4), x, y, z+2, rot=.4), '#8a8d7e'); B(glow(5)).add(tr(prism(star(0, 0, 15, 6, 6), 0, 2, .4), x, y, z+22), '#8dffd0'); lamp(x, y, z+52, '#6dffc4', 5); luz(x, y, 170, '120,255,200', .15); solcaja(x, y, 66, 40, .4)
    for i in range(24): a = i*TAU/24; px, py = x+math.cos(a)*128, y+math.sin(a)*128; flower(px, py, gz(px, py)+7, 6, RNG.choice(['#fff', '#cfe6ff', '#c8ffe6'])); 
    musgo(circle(x, y, 210), .012)
def sombrero(x, y, z, r, c, sd, incl=0, rot=0):   # sombrero ancho y algo torcido, de borde ondulado y más oscuro, con motas desiguales
    R = random.Random(sd); f1, f2 = R.uniform(0, 6), R.uniform(0, 6); n, pr = 56, [(1, -4, 0), (1.02, 1, .05), (.97, .1, .15), (.86, .2, .45), (.68, .29, .75), (.45, .36, .92), (.22, .4, 1), (.02, .41, 1)]; V, C = [], []; ca, sa = math.cos(incl), math.sin(incl)
    borde = lambda a: 1+.045*math.sin(a*3+f1)+.03*math.sin(a*5+f2)+.018*math.sin(a*11)
    def pt(q, h, a): X, Y, Z = math.cos(a)*r*q*borde(a), math.sin(a)*r*q*borde(a), h*r if abs(h) < .9 else h; X, Z = X*ca+Z*sa, Z*ca-X*sa; return (x+X*math.cos(rot)-Y*math.sin(rot), y+X*math.sin(rot)+Y*math.cos(rot), z+Z)
    for q, h, k in pr: V += [pt(q, h, i*TAU/n) for i in range(n)]; C += [lin(c)*(.5+.62*k)]*n
    B(gloss(), True).add((np.array(V), [[j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i] for j in range(len(pr)-1) for i in range(n)]), np.array(C))
    H = lambda q: float(np.interp(q, [0, .22, .45, .68, .86, .97], [.41, .4, .36, .29, .2, .1])); P_ = []
    for _ in range(300):
        q, a = R.uniform(.05, .92), R.uniform(0, TAU); s_ = r*R.uniform(.045, .15)*(1.1-.5*q); px, py = math.cos(a)*q*r, math.sin(a)*q*r
        if all(math.hypot(px-u, py-v) > s_+w+r*.05 for u, v, w in P_): P_.append((px, py, s_))
        if len(P_) > 7+r/6: break
    for u, v, s_ in P_: q, a = math.hypot(u, v)/r, math.atan2(v, u); b = ball(1, 14); B(cloth(), True).add(tr((b[0]*np.array([s_, s_*R.uniform(.75, 1), s_*.3]), b[1]), *pt(q, H(q), a), rot=a+rot), '#fff3e2')
def seta(x, y, r, c, h=None, casa_=False):   # seta gigante; la casa tiene tronco ancho encalado, puerta redonda, ventanas, chimenea y musgo
    z = gz(x, y); sd = int(x*3+y)
    if not casa_:
        h = h or r*.9; B(mat('pie', .8, noise=.1), True).add(tr(lathe([(r*.5, -2), (r*.36, h*.3), (r*.32, h)], 24), x, y, z), '#f1e4cc'); sombrero(x, y, z+h, r, c, sd, .12, sd % 6); sol(x, y, max(10, r*.5)); return
    h = r*.72; M_ = mat('pie', .8, noise=.1); fr = math.pi/2; bx, by = x, y+r*.2; B(M_, True).add(tr(lathe([(r*.98, -3), (r*.86, h*.35), (r*.8, h)], 40), bx, by, z), '#f3e6cd')
    sombrero(x, y-r*.1, z+h, r*1.02, c, sd, .1, -math.pi/2)
    py = by+r*.86; B(wood()).add(tr(tr(prism(unary_union([Point(0, r*.36).buffer(r*.2), sbox(-r*.2, 0, r*.2, r*.36)]), 0, 5, 1), 0, 0, 0, tilt=('X', math.pi/2)), x, py+3, z), '#6b4022'); B(wood(), True).add(tube([(x-r*.24, py+5, z), (x-r*.24, py+5, z+r*.38), (x, py+6, z+r*.62), (x+r*.24, py+5, z+r*.38), (x+r*.24, py+5, z)], 3.6, 8), '#a9713a')
    [B(glow(3)).add(tr(tr(cyl(r*.12, 2, 16, .4), 0, 0, 0, tilt=('X', math.pi/2)), x+q*r*.52, by+r*.72, z+r*.42), '#ffcf70') for q in (-1, 1)]; [B(wood(), True).add(tr(tr(torus(r*.13, 2.2, 18, 6), 0, 0, 0, tilt=('X', math.pi/2)), x+q*r*.52, by+r*.74, z+r*.42), '#a9713a') for q in (-1, 1)]
    for i in range(4): B(stone()).add(tr(cyl(r*(.24-.02*i), 4, 9, 1.2), x+(-1)**i*r*.06, py+r*(.24+i*.34), gz(x, py+r*(.24+i*.34))-1), pick(PIED))
    B(stone()).add(tr(cbox(r*.2, r*.2, r*.42, 2), x-r*.42, y-r*.34, z+h+r*.24), '#a35c44'); B(soil()).add(tr(cbox(r*.12, r*.12, 1, .1), x-r*.42, y-r*.34, z+h+r*.66), '#1c1614')
    for q in (-1, 1): bush(x+q*r*.78, py+r*.02, r*.2, z, leafs=5, dens=.1, flowers=(['#ff9cc0', '#fff', '#ffe08a'], .16)); matas(x+q*r*.95+NR.normal(0, 7, 4), by+r*.3+NR.normal(0, 9, 4), 13, ['#2f6a34', '#4f8f42', '#76b354'])
    matas(x-r*.3+NR.normal(0, r*.16, 9), y-r*.55+NR.normal(0, r*.1, 9), 6, MUSGO, alto=.5) if False else None; lamp(x, py+r*.35, z+24, '#ffbf70', 4); luz(x, py+r*.2, r*1.7, '255,195,115', .2); sol(x, by, r*.84)
def aldea():
    x, y = SET
    for dx, dy, r, c in [(-150, -120, 78, '#d8433f'), (70, -190, 66, '#e88a2f'), (215, -30, 74, '#8a5fd0'), (-215, 90, 62, '#3f9fb8'), (-40, 175, 82, '#d8433f'), (190, 190, 58, '#e0b03a')]: seta(x+dx, y+dy, r, c, casa_=True)
    for i in range(34):
        a, d = RNG.uniform(0, TAU), RNG.uniform(120, 400); px, py = x+math.cos(a)*d, y+math.sin(a)*d*.9
        if px < 40 or py > 3150 or any(math.hypot(px-x-q[0], py-y-q[1]) < 118 for q in [(-150, -120), (70, -190), (215, -30), (-215, 90), (-40, 175), (190, 190)]) or CAL['sw'].distance(Point(px, py)) < 60: continue
        r = RNG.uniform(9, 24); c = RNG.choice(['#d8433f', '#e88a2f', '#8a5fd0', '#3f9fb8', '#f0d8b8']); seta(px, py, r, c); [seta(px+math.cos(q)*r*1.8, py+math.sin(q)*r*1.8, r*.55, c) for q in (a, a+2)] if r > 15 else None
    px, py = x+10, y+20; ringstones(px, py, 0.1, 30, 7, gz(px, py)-3, 6, PIED); ringstones(px, py, 30, 58, 13, gz(px, py)-3, 6, PIED, off=.5); fogata(px, py, 15); [toc(px+math.cos(a)*76, py+math.sin(a)*76, 13) for a in (.5, 1.7, 2.9, 4.1, 5.3)]
    pts = [(x-120, y-20), (x+20, y-90), (x+130, y+40), (x+70, y+110), (x-110, y+80)]; [poste(*p, h=50) for p in pts]; [guirnalda(*pts[i], *pts[(i+1) % 5], z=46, n=9, caida=14) for i in range(5)]
def roble():   # roble milenario hueco: por la puerta sale luz; la copa la dibuja el juego
    x, y = ROB; n = 90; V, F = [], []
    for j in range(12):
        t = j/11; r = 118*(1-t)**2.2+82
        for i in range(n): a = i*TAU/n; q = r*(1+.08*math.sin(a*9+t)+.05*math.sin(a*17)+(.34*(1-t)**3*max(0, math.sin(a*5+.4))**2)); V.append((x+math.cos(a)*q, y+math.sin(a)*q, t*150-4))
    for j in range(11): F += [[j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i] for i in range(n)]
    cor = mat('corteza', .95, noise=.35, nscale=5, bump=.9, bscale=40, ao=.75); B(cor, True).add((np.array(V), F), '#75583a'); slab(Polygon([v[:2] for v in V[-n:]]).buffer(1.5), 136, 147, '#6a4f34', cor, 2.5); [B(wood()).add(tr(cyl(q, 3, 40, .4), x, y, 146+i*2), c) for i, (q, c) in enumerate(((78, '#c99b60'), (64, '#dcb57e'), (50, '#bd8b50'), (36, '#dcb57e'), (20, '#b07c42')))]
    for a in np.linspace(.2, TAU+.2, 10)[:-1]: L = RNG.uniform(180, 250); w = RNG.uniform(-.3, .3); B(cor, True).add(tube([(x+math.cos(a)*100, y+math.sin(a)*100, 34), (x+math.cos(a+w*.5)*150, y+math.sin(a+w*.5)*150, 14), (x+math.cos(a+w)*L, y+math.sin(a+w)*L, -5)], 22, 14, 5), pick(['#6b5034', '#7d6040'], .06)); sol(x+math.cos(a+w*.4)*140, y+math.sin(a+w*.4)*140, 18)
    a = -.05; px, py = x+math.cos(a)*116, y+math.sin(a)*116; B(wood()).add(tr(cbox(10, 40, 58, 3), px, py, 2, rot=a), '#5b3a1f'); B(glow(3)).add(tr(cbox(12, 12, 14, 2), px+1, py, 30, rot=a), '#ffcf70'); B(wood()).add(tr(cbox(34, 58, 7, 3), px+16, py, 60, rot=a), '#5f8a3f'); [B(stone()).add(tr(cyl(15-i, 5, 10, 1.4), px+38+i*30, py+(-1)**i*7, gz(px+38+i*30, py)-1), pick(PIED)) for i in range(3)]; lamp(px+34, py, 34, '#ffbf70', 7); luz(px+36, py, 130, '255,195,115', .2); poste(px+34, py-44, 50); poste(px+34, py+44, 50)
    solpath([(x+math.cos(q)*82, y+math.sin(q)*82) for q in np.linspace(0, TAU, 22)], 30, 28); sol(x, y, 76)
    for i in range(30): q, d = RNG.uniform(0, TAU), RNG.uniform(120, 230); px, py = x+math.cos(q)*d, y+math.sin(q)*d; seta(px, py, RNG.uniform(6, 13), RNG.choice(['#e8b05a', '#f0d8b8', '#d8433f'])) if abs(py-y) > 60 else None
    valla([(x+150, y+190), (x+320, y+190), (x+320, y+330), (x+130, y+330), (x+150, y+190)], (x+235, y+190, 30))
    for j in range(3):   # huerto
        yy = y+224+j*36; B(soil(), True).add(tube([(x+170, yy, gz(x+170, yy)-3), (x+300, yy, gz(x+300, yy)-3)], 12, 10), '#5a3f28'); matas(np.linspace(x+176, x+294, 9), np.full(9, yy), 13, [['#3f7f3a', '#6fae4c'], ['#7a3f7a', '#4f8f4a'], ['#5f9a3f', '#a3cc5a']][j], [['#e8762f'], None, ['#ffe08a', '#fff']][j], alto=1.3)
def torre():   # torre de vigía derrumbada y su muro
    x, y = TOR; [ringstones(x, y, 66, 96, 20, gz(x, y)-3+k*15, 14, PIED, off=(k % 2)*.5, b=3, a0=[0, 0, 0, .3, .8, 1.3, 1.9][k], a1=[TAU, TAU, TAU, TAU-.2, TAU-.7, TAU-1.4, TAU-2.4][k]) for k in range(7)]; cobbles(circle(x, y, 66), 26, gz(x, y)-4, 6, PIED, gap=3)
    for i in range(9): a = 2.6+i*.26; B(stone()).add(tr(cbox(34, 17, 9, 2), x+math.cos(a)*50, y+math.sin(a)*50, gz(x, y)+i*9, rot=a), pick(PIED))   # escalera de caracol
    solpath([(x+math.cos(a)*81, y+math.sin(a)*81) for a in np.linspace(0, TAU, 20)], 20, 24); sol(x, y, 62)
    for i in range(46): a, d = RNG.gauss(.2, .5), RNG.uniform(105, 270); px, py = x+math.cos(a)*d, y+math.sin(a)*d; s = RNG.uniform(9, 22)*(1.2-d/340); B(stone()).add(tr(cbox(s*1.5, s, s*.8, 2), px, py, gz(px, py)-2, rot=RNG.uniform(0, 3)), pick(PIED)); sol(px, py, s*.7) if s > 13 else None
    for a, b in [((x-60, y+80), (x-130, y+330)), ((x+30, y+96), (x+60, y+330)), ((x+92, y+10), (x+330, y-60))]:   # restos de muralla
        L = LineString([a, b]); an = math.atan2(b[1]-a[1], b[0]-a[0]); n = int(L.length/30)
        for i in range(n):
            p = L.interpolate((i+.5)*30); f = max(0, 2.6+1.8*math.sin(i*1.3+a[0]))
            if 3 < i < 6 and n > 7: continue
            for k in range(int(f)+1): B(stone()).add(tr(cbox(29, 30-k*2, 14, 3), p.x, p.y, gz(p.x, p.y)-3+k*14, rot=an+RNG.uniform(-.05, .05)), pick(PIED))
            sol(p.x, p.y, 17)
    tienda(x-70, y-262, 104, 84, -.3, '#7d5236', '#d8c090', tipo='cob'); fogata(x+40, y-196, 17); [toc(x+40+math.cos(a)*56, y-196+math.sin(a)*56, 13) for a in (.4, 2.2, 4.3)]; caja(x-146, y-250, 28, .3); barril(x-150, y-216); musgo(Point(x, y).buffer(330), .008)
def estanque():   # estanque de nenúfares con embarcadero y sauce
    x, y = EST; g = irreg(unary_union([Point(x, y).buffer(190), Point(x+190, y+70).buffer(130), Point(x-170, y+90).buffer(110)]).buffer(-40).buffer(40), -12, 16, 23, 46); mu = sbox(x-28, y-215, x+28, y-70)
    lago(g, water('estb', '#1c5a4e', '#5fc4a0', '#efffe8', scale=1.5), 'agua', orilla=['#8f9486', '#7a8076', '#a6ab9b'], corte=26, prof=46, puentes=mu.buffer(4), s=(8, 17))
    for i in range(13): B(wood()).add(tr(cbox(58, 10, 6, 1.6), x, y-208+i*11, 5), pick(['#a9713a', '#94642f', '#b98448'])); 
    for q in (-1, 1): [B(wood(), True).add(tr(cyl(5, 34, 10, 1.5), x+q*28, y-205+j*44, -14), '#7a4d24') for j in range(4)]
    for i in range(5): DATA['agua'].append([x-28+i*14, y-62, 12])
    poste(x-46, y-228, 50); caja(x+56, y-222, 24, .3); hb = Polygon([(-36, -13), (14, -15), (38, 0), (14, 15), (-36, 13)]).buffer(3); grupo(lambda: (B(wood()).add(prism(hb, -12, 2, 3), '#8f5a34'), B(wood()).add(prism(hb.buffer(-5), 0, 2.6, 1), '#5a3820'), [B(wood()).add(tr(cbox(6, 24, 3, 1), q, 0, 2), '#c99b60') for q in (-20, 2)]), x+66, y-120, 0, 1.2)
    for i in range(70):
        p = g.buffer(-RNG.uniform(14, 90)).exterior if g.buffer(-RNG.uniform(14, 90)).geom_type == 'Polygon' else g.exterior; p = p.interpolate(RNG.random(), normalized=True); r = RNG.uniform(9, 18); a0 = RNG.uniform(0, 6)
        if mu.buffer(20).contains(p) or math.hypot(p.x-x-66, p.y-y+120) < 54: continue
        B(leaf(), True).add((np.array([(p.x, p.y, -6)]+[(p.x+math.cos(a0+.4+k*(TAU-.7)/18)*r, p.y+math.sin(a0+.4+k*(TAU-.7)/18)*r, -5.2) for k in range(19)]), [[0, k+1, k+2] for k in range(18)]), pick(['#4f8f4a', '#6fae5c', '#3f7a42'])); flower(p.x+2, p.y, -3, 7, RNG.choice(['#ffb0cf', '#fff', '#ffe08a']), n=8) if i % 3 == 0 else None
# ---------------------------------------------------------------- rincones: siete sitios pequeños repartidos por lo que antes era solo arboleda, cada uno con su senda
OSO = (2895, 1730); FLO = (1985, 640); CVO = (1290, 520); CAR = (2130, 2800); TRO = (1085, 2000); POZ = (215, 1060); AJE = (2045, 1905)
SENDAS = {k: suave(LineString(v)) for k, v in dict(
    oso=[(2620, 1350), (2650, 1480), (2636, 1640), (2650, 1800), (2740, 1900), (2850, 1880), (2884, 1830)], flo=[(1660, 790), (1740, 770), (1850, 690), (1930, 660)], cvo=[(1590, 560), (1500, 520), (1410, 530), (1380, 525)], car=[(2040, 2310), (2050, 2430), (2130, 2540), (2130, 2670)],
    tro=[(1550, 2240), (1440, 2205), (1340, 2196), (1230, 2180)], poz=[(470, 720), (370, 800), (320, 920), (250, 1000)], aje=[(1810, 2190), (1850, 2110), (1920, 2085), (1985, 2084)]).items()}
def cor_(): return mat('corteza', .95, noise=.35, nscale=5, bump=.9, bscale=40, ao=.75)
def huella(x, y, a, s=1):   # pisada de oso en el barro
    f = lambda q, r_, w: B(soil()).add(tr(cyl(r_*s, .8, 12, .2), x+(math.cos(a)*q-math.sin(a)*w)*s, y+(math.sin(a)*q+math.cos(a)*w)*s, gz(x, y)+.4), '#3a2b1c'); f(0, 7, 0); [f(9.5-abs(w)*.18, 2.6, w) for w in (-7, -2.4, 2.4, 7)]
def osera():   # peñasco hueco: tejado de roca con pinos enanos y, debajo, la cama de hojas del oso
    seed(401); x, y = OSO; H_ = Point(x-10, y-28).buffer(74).intersection(sbox(x-90, y-90, x+70, y+60)); M_ = irreg(unary_union([Point(x-110, y-70).buffer(92), Point(x+20, y-120).buffer(104), Point(x+130, y-60).buffer(84), Point(x+150, y+30).buffer(50), Point(x-150, y+30).buffer(54)]), -8, 14, 5, 40).difference(H_.buffer(4))
    B(soil()).add(prism(H_.buffer(26), gz(x, y)-3, gz(x, y)+2, 1), '#2a2018'); solmasa(M_.buffer(-4))
    for px, py in dispersa(M_.buffer(-10), 90, 31, 7, 80):
        d = M_.exterior.distance(Point(px, py)) if M_.geom_type == 'Polygon' else 20; r = RNG.uniform(27, 40)+min(18, d*.3); z = gz(px, py)+min(74, d*1.15); B(stone()).add(tr(rock(r, .85), px, py, z), pick(['#8b8f86', '#777c74', '#9ea297', '#686e68'], .06))
    for px, py in dispersa(M_.buffer(-12), 46, 34, 9): d = M_.exterior.distance(Point(px, py)); h = gz(px, py)+min(74, d*1.15)+(27+min(18, d*.3))*.72; [B(leaf(), True).add(tr(rock(RNG.uniform(8, 17), .4), px+RNG.gauss(0, 11), py+RNG.gauss(0, 9), h-RNG.uniform(1, 5)), pick(MUSGO, .1)) for _ in range(4)]
    for a in np.linspace(math.pi*1.02, math.pi*1.98, 8): r = RNG.uniform(25, 33); B(stone()).add(tr(rock(r, .7), x-10+math.cos(a)*78, y-28+math.sin(a)*72, 74+RNG.uniform(-6, 8)), pick(['#8b8f86', '#9ea297', '#7d827a'], .05))   # dintel del cubil
    X, Y = x-10+NR.normal(0, 30, 900), y-34+NR.normal(0, 24, 900); matas(X, Y, 10, ['#a8642a', '#c98a3a', '#8a4e22', '#d8a452'], k=3, alto=.4)   # cama de hojas
    for px, py, r in ((x+62, y+70, 13), (x+88, y+84, 11), (x+70, y+100, 10)): z = gz(px, py); B(gloss(), True).add(tr(lathe([(r*.7, 0), (r, r*.5), (r*.95, r*1.2), (r*.66, r*1.5), (r*.74, r*1.7)], 20), px, py, z), pick(['#b9683a', '#c97a45'])); B(gloss(), True).add(tr(cyl(r*.6, 1.5, 16, .3), px, py, z+r*1.6), '#f2a81e'); sol(px, py, r)
    px, py = x+104, y+66; B(gloss(), True).add(tr(prism(irreg(Point(0, 0).buffer(20), -5, 7, 3, 12), 0, 1.6, .6), px, py, gz(px, py)), '#f0a21c')
    t = [(x-196, y+110), (x-120, y+128), (x-40, y+120)]; B(cor_(), True).add(tube([(a, b, 14) for a, b in t], 17, 16, 14), '#6b5034'); solpath(t, 17, 24); [B(wood(), True).add(tube([(x-150+k*9, y+116+k*1.4, 31), (x-160+k*9, y+134+k*1.4, 27)], 1.5, 5), '#d9b07a') for k in range(4)]   # tronco con zarpazos
    for i, (u, v) in enumerate(((x-20, y+66), (x+4, y+100), (x-26, y+136), (x-8, y+172), (x-44, y+206), (x-30, y+240))): huella(u+(-9 if i % 2 else 9), v, math.pi/2+.2*math.sin(i), 1.15)
    for k in range(3): px, py = x+20+k*26, y+128+(k % 2)*16; B(cloth(), True).add(tube([(px-12, py, 3), (px+10, py+2, 3)], 1.3, 6), '#efe6d2'); [B(cloth(), True).add(tube([(px-7+j*4.5, py-5, 2.5), (px-7+j*4.5, py+6, 2.5)], .8, 5), '#efe6d2') for j in range(4)]; B(cloth(), True).add(tr(ball(4, 10), px+13, py+2, 3), '#efe6d2')   # raspas de pescado
    for px, py, r in ((x+216, y+84, 26), (x-226, y+30, 22), (x+190, y+150, 15), (x-40, y-240, 24)): B(stone()).add(tr(rock(r, .8), px, py, gz(px, py)+r*.2), pick(PIED)); sol(px, py, r); matas(px+NR.normal(0, r*.4, 5), py+NR.normal(0, r*.3, 5), 8, MUSGO, alto=3)
    for i in range(12): a = RNG.uniform(-.4, math.pi+.4); px, py = x+math.cos(a)*RNG.uniform(200, 260), y+math.sin(a)*RNG.uniform(180, 250); helecho(px, py, RNG.uniform(24, 36))
def colmena(x, y, s=1):   # colmena de paja trenzada en su banqueta
    z = gz(x, y); [B(wood()).add(tr(cbox(5*s, 5*s, 16*s, 1), x+a*17*s, y+b*15*s, z), '#7a5232') for a in (-1, 1) for b in (-1, 1)]; B(wood()).add(tr(cbox(46*s, 42*s, 5*s, 1.5), x, y, z+15*s), '#a9753f')
    for k in range(8): r = 20*s*math.sqrt(max(.03, 1-(k/8.2)**2.2)); B(cloth(), True).add(tr(torus(r, 3.3*s, 30, 8), x, y, z+(23+k*4.6)*s), pick(['#e0ad4e', '#d19a3c', '#ecc06a'], .04)); B(cloth(), True).add(tr(cyl(r, 5*s, 22, .5), x, y, z+(20+k*4.6)*s), '#c08a34')
    B(soil(), True).add(tr(ball(4.6*s, 10), x, y+20*s, z+29*s), '#2a1a10'); sol(x, y, 24*s)
def prado():   # claro de flores silvestres por manchas de color, con cuatro colmenas y un banco de tronco
    seed(402); x, y = FLO; S_ = SENDAS['flo'].buffer(26); COL = [['#ff7a9c', '#ffb3c8'], ['#ffd84a', '#fff0a0'], ['#8a7cf0', '#c4bcff'], ['#ffffff', '#f4f0ff'], ['#ff8a4a', '#ffc08a'], ['#5aa8f0', '#bfe0ff']]; H_ = [(x-70, y-96), (x+20, y-124), (x+104, y-84), (x+150, y+6)]; ev = unary_union([S_]+[Point(a, b).buffer(34) for a, b in H_]+[Point(x, y).buffer(38), Point(x+20, y+84).buffer(46)])
    for i, (px, py) in enumerate(dispersa(Point(x, y).buffer(196).difference(ev), 64, 34, 11, 60)): c = COL[int((math.atan2(py-y, px-x)/TAU*6+math.hypot(px-x, py-y)/75) % 6)]; flores(px, py, 15, 22, c, s=(5, 8), libre=ev); matas(px+NR.normal(0, 13, 8), py+NR.normal(0, 13, 8), 13, ['#3f7f3a', '#6fae4c', '#93c860'])
    [colmena(a, b, 1.12) for a, b in H_]; ringstones(x, y, .1, 16, 5, gz(x, y)-3, 6, PIED); ringstones(x, y, 16, 36, 10, gz(x, y)-3, 6, PIED, off=.5)
    B(cor_(), True).add(tube([(x-24, y+84, 13), (x+64, y+90, 13)], 13, 16), '#6b5034'); B(wood()).add(tr(cbox(80, 19, 3, 1), x+20, y+87, 23, rot=.07), '#c99b60'); solcaja(x+20, y+87, 94, 26, .07); barril(x+176, y-54, 13); caja(x-120, y-60, 26, .3)
    for i in range(11):   # girasoles al fondo
        a = -2.6+i*.2; px, py = x+math.cos(a)*188, y+math.sin(a)*176; z = gz(px, py); B(leaf(), True).add(tube([(px, py, z), (px+3, py+3, z+44)], 2, 6), '#5a8a34'); [flower(px+3, py+3, z+44+q, 13-q*2, c, mid='#5a3418', n=11) for q, c in ((0, '#ffc21e'), (1.4, '#ffdb52'))]; matas([px]*2, [py]*2, 16, ['#4f8f42', '#76b354'], alto=1.4)
def ciervo_():   # ciervo de piedra sobre un pedestal con ofrendas; de los cuernos cuelga hiedra
    seed(403); x, y = CVO; [ringstones(x, y, a, b, n, gz(x, y)-3+k*2, 6, PIED, off=k*.5) for k, (a, b, n) in enumerate(((112, 150, 26), (74, 110, 20)))]; z = gz(x, y)
    for r_, z0, h in ((72, 0, 12), (58, 12, 12)): B(stone()).add(tr(lathe([(r_, 0), (r_, h-3), (r_-3, h)], 8), x, y, z+z0, rot=math.pi/8), pick(['#b9bcab', '#a5a897'], .03))
    m = mat('patina', .5, metal=.35, noise=.3, nscale=5, ao=.7); c, c2 = '#5fa892', '#478a78'
    def cv():
        elip(-6, 0, 30, 25, 11.5, 13, c, m); elip(12, 0, 33, 12, 10.5, 13, c, m); elip(-22, 0, 32, 12, 11.5, 13, c, m); elip(-34, 0, 38, 5, 3, 4, c2, m); [elip(q, s_*8, 12, 3.4, 3.2, 14, c2, m) for q in (-22, 14) for s_ in (-1, 1)]
        B(m, True).add(tube([(14, 0, 38), (24, 0, 50), (31, 0, 58)], 8.5, 14, 6), c); elip(39, 0, 60, 10.5, 6, 6.4, c, m); elip(47, 0, 57.5, 4.4, 4, 3.4, c2, m); [elip(32, q*9, 63, 3, 6.4, 1.8, c2, m, rot=q*.5) for q in (-1, 1)]; [B(glow(4), True).add(tr(ball(1.5, 8), 42, q*4.6, 63.4), '#9dffd8') for q in (-1, 1)]
        for q in (-1, 1):   # cornamenta ancha: se reconoce desde arriba
            T_ = cur([(33, q*4, 65), (35, q*14, 76), (31, q*27, 87), (20, q*38, 94), (6, q*43, 98)], 2); B(m, True).add(tube(T_, 3.3, 9, 1.4), '#e0b85a')
            for a_, b_ in (((35, q*13, 75), (50, q*15, 88)), ((32, q*25, 85), (45, q*32, 97)), ((23, q*35, 92), (33, q*47, 102)), ((12, q*41, 97), (15, q*55, 104))): B(m, True).add(tube([a_, tuple((np.array(a_)+np.array(b_))/2+np.array([0, 0, 2])), b_], 2.2, 8, .8), '#e0b85a')
    grupo(cv, x-10, y+14, z+22, -math.pi/2+.5, 1.6); sol(x, y, 74)
    for i in range(14): a = i*TAU/14+.1; px, py = x+math.cos(a)*92, y+math.sin(a)*92; i % 2 and (B(cloth(), True).add(tr(cyl(4.6, 13, 12, 1), px, py, z+3), '#f4ecd8'), B(glow(7), True).add(tr(lathe([(1.4, 0), (2, 3), (.2, 8)], 8), px, py, z+16), '#ffc560'), luz(px, py, 34, '255,190,110', .3)) or (i % 2 == 0 and flores(px, py, 7, 9, RNG.choice([['#fff', '#ffe6f0'], ['#9fb8ff', '#e0e8ff'], ['#ffd35c', '#fff0b8']])))
    for a in (.7, 2.4, 3.9, 5.5): px, py = x+math.cos(a)*190, y+math.sin(a)*184; h = RNG.uniform(48, 74); B(stone()).add(tr(lathe([(20, -6), (21, h*.4), (15, h*.85), (7, h)], 6), px, py, z, rot=a), pick(PIED)); sol(px, py, 21); [B(glow(4)).add(tr(tr(cbox(4, 9, 3, .8), -17+k*3, RNG.uniform(-4, 4), h*.4+k*9), px, py, z, rot=a), '#8dffd0') for k in range(3)]; luz(px, py, 60, '130,255,205', .3)
    luz(x, y, 200, '150,255,215', .12); musgo(circle(x, y, 150), .012); matas(x+NR.normal(-6, 24, 24), y+NR.normal(6, 24, 24), 7, MUSGO, k=7, alto=10)
def carromato():   # el carro del viajero: tejado abombado a listones, rodeado de su mercancía, la hoguera y la ropa tendida
    seed(404); x, y = CAR; z = gz(x, y)
    def carro():
        for px in (-46, 46): B(wood(), True).add(tube([(px, -46, 17), (px, 46, 17)], 3, 8), '#4a3020'); [(B(wood(), True).add(tr(tr(torus(17, 2.6, 28, 8), 0, 0, 0, tilt=('X', math.pi/2)), px, q*44, 18), '#c8443a'), [B(wood(), True).add(tube([(px, q*44, 18), (px+math.cos(a)*16, q*44, 18+math.sin(a)*16)], 1.3, 5), '#e8b04a') for a in np.linspace(0, TAU, 9)[:-1]], B(gold(), True).add(tr(ball(4, 10), px, q*47, 18), '#f2c14e')) for q in (-1, 1)]
        B(wood()).add(tr(cbox(140, 70, 8, 2), 0, 0, 20), '#7a4a2c'); B(wood()).add(tr(cbox(128, 62, 40, 3), 0, 0, 28), '#2f7f78'); [B(gold()).add(tr(cbox(130, 2.4, 3, .6), 0, q*32, 34+k*22), '#f2c14e') for q in (-1, 1) for k in (0, 1)]
        for i, a in enumerate(np.linspace(-1.25, 1.25, 11)): B(wood()).add(tr(tr(cbox(150, 9.6, 3.4, 1), 0, 0, 0, tilt=('X', -a)), 0, math.sin(a)*40, 58+math.cos(a)*30), pick(['#b8353f', '#e8c98a'][i % 2], .04) if False else jit(['#b8353f', '#ecd6a4'][i % 2], .05))
        [B(gold(), True).add(tube([(q*76, math.sin(a)*41, 58+math.cos(a)*32) for a in np.linspace(-1.3, 1.3, 13)], 2.6, 8), '#f2c14e') for q in (-1, 1)]; B(metal(), True).add(tr(cyl(6, 26, 14, 1), -34, -14, 82), '#4a4f58'); B(metal(), True).add(tr(lathe([(10, 0), (9, 2), (1, 8)], 14), -34, -14, 110), '#4a4f58')
        B(wood()).add(tr(cbox(22, 36, 6, 2), 84, 0, 14), '#a9753f'); B(wood()).add(tr(cbox(16, 34, 5, 2), 100, 0, 5), '#94642f'); [B(wood(), True).add(tube([(-70, q*18, 20), (-140, q*13, 14)], 3, 8, 2.2), '#8a5a2b') for q in (-1, 1)]; [B(glow(5), True).add(tr(ball(5, 12), 80, q*28, 56), '#ffcf70') for q in (-1, 1)]
    A = .28; grupo(carro, x-20, y-60, z, A); solcaja(x-20, y-60, 156, 84, A); luz(x+70, y-34, 120, '255,200,120', .2)
    R_ = lambda pts, c, t: rug(Polygon(pts), z+1.4, c, t)
    al = shapely.affinity.rotate(sbox(x+44, y+36, x+150, y+104), 10); rug(al, z+3, '#7a2f6a', '#f2c14e')
    for i, (a, b) in enumerate(((66, 54), (92, 58), (120, 66), (72, 84), (100, 90), (128, 94))):   # mercancía sobre la alfombra
        px, py = x+a, y+b; [lambda: B(gloss(), True).add(tr(lathe([(6, 0), (9, 6), (4, 14), (5.4, 17)], 16), px, py, z+5), '#3f8fd0'), lambda: (B(gold(), True).add(tr(lathe([(4, 0), (8, 5), (7, 9), (1, 13)], 16), px, py, z+5), '#f2c14e'), B(gold(), True).add(tube([(px+6, py, z+11), (px+15, py, z+15)], 1.8, 8), '#f2c14e')), lambda: B(gloss(), True).add(tr(lathe([(7, 0), (9.4, 5), (3.4, 13), (4.6, 16)], 16), px, py, z+5), '#d8433f'), lambda: [B(cloth()).add(tr(cbox(16, 12, 3.4, .8), px, py, z+5+q*3.5, rot=q*.3), c_) for q, c_ in enumerate(('#3a5f9a', '#a83a3a', '#4a8a4a'))], lambda: (B(gloss(), True).add(tr(ball(7.5, 20), px, py, z+13), '#b8a8ff'), B(gold(), True).add(tr(torus(5.5, 1.8, 18, 6), px, py, z+6), '#f2c14e')), lambda: B(gloss(), True).add(tr(lathe([(5, 0), (8, 7), (3, 12), (3.4, 18)], 16), px, py, z+5), '#4adf9a')][i]()
    px, py = x-60, y+84; fogata(px, py, 17); [B(metal(), True).add(tube([(px+math.cos(a)*30, py+math.sin(a)*30, z), (px, py, z+58)], 1.7, 6), '#3a3d45') for a in (.4, 2.5, 4.6)]; B(metal(), True).add(tr(lathe([(4, 0), (13, 4), (15, 11), (12, 17), (13.4, 19)], 22), px, py, z+20), '#2c2f36'); B(gloss(), True).add(tr(cyl(11.5, 1, 18, .2), px, py, z+36), '#c8762a'); [toc(px+math.cos(a)*66, py+math.sin(a)*66, 13) for a in (1.1, 2.4, 3.6)]
    a0, b0, a1, b1 = x-200, y-20, x-170, y-180; [B(wood(), True).add(tube([(a, b, z), (a, b, z+62)], 3, 8), '#7a5232') for a, b in ((a0, b0), (a1, b1))]; [sol(a, b, 8) for a, b in ((a0, b0), (a1, b1))]; B(cloth(), True).add(tube([(a0+(a1-a0)*t, b0+(b1-b0)*t, z+60-math.sin(t*math.pi)*9) for t in np.linspace(0, 1, 9)], .9, 5), '#e8dcc0')
    for i, c_ in enumerate(('#e8d8b0', '#c8443a', '#5a8fd0', '#e8b04a')): t = .17+i*.21; qx, qy = a0+(a1-a0)*t, b0+(b1-b0)*t; B(cloth()).add(*malla_(qx, qy, z+52, 25, 20)) if False else B(cloth(), True).add(tr(prism(shapely.affinity.rotate(Polygon([(-2, -13), (13, -12), (16, 0), (13, 12), (-2, 13)]), 0), 0, 2.4, .8), qx, qy, z+50, rot=math.atan2(b1-b0, a1-a0)+math.pi/2+.1*math.sin(i*2)), c_)
    P_ = [(x+190, y-120), (x+210, y+40), (x+90, y+170), (x-90, y+190)]; [poste(*p, h=54) for p in P_]; [guirnalda(*P_[i], *P_[i+1], z=50, n=10, caida=15) for i in range(3)]; caja(x+118, y-70, 28, .4); caja(x+150, y-86, 24, -.2); barril(x+128, y-104, 14); pot(x+166, y-40, 13, z=z)
    B(cloth()).add(prism(irreg(Point(x-196, y+80).buffer(40), -6, 8, 6, 20), z+.6, z+4, 1), '#d8b45a'); matas(x-196+NR.normal(0, 20, 120), y+80+NR.normal(0, 18, 120), 9, ['#e8c86a', '#d0a84a', '#f4dc8e'], k=3, alto=.4)   # paja del caballo
def tronco_():   # árbol gigante caído hace siglos: cepellón de raíces, corteza con musgo, setas de repisa y el extremo hueco
    seed(405); x, y = TRO; P_ = [(x-215, y-70), (x-110, y-34), (x+10, y-2), (x+120, y+48), (x+214, y+82)]; L_ = LineString(cur(P_, 2)); n = 30; m = 96; V, F, C_ = [], [], []
    for i in range(n+1):
        t = i/n; p = L_.interpolate(t, normalized=True); q = L_.interpolate(min(1, t+.01), normalized=True); o = L_.interpolate(max(0, t-.01), normalized=True); a = math.atan2(q.y-o.y, q.x-o.x); R0 = 60-18*t+16*(1-t)**6
        for j in range(m): b = j*TAU/m; rr = R0*(1+.04*math.sin(b*7+t*3)+.035*math.sin(b*13-t*5)+.022*math.sin(b*19+t*9)); V.append((p.x-math.sin(a)*math.cos(b)*rr, p.y+math.cos(a)*math.cos(b)*rr, R0*.72+math.sin(b)*rr)); C_.append(lin('#75593c')*(.5+.34*(math.sin(b*13-t*5)*.5+.5)+.3*(math.sin(b*19+t*9)*.5+.5)))
    for i in range(n): F += [[i*m+j, i*m+(j+1) % m, (i+1)*m+(j+1) % m, (i+1)*m+j] for j in range(m)]
    B(cor_(), True).add((np.array(V), F), np.array(C_)); solpath([(p.x, p.y) for p in (L_.interpolate(t, normalized=True) for t in np.linspace(.02, .97, 14))], 44, 34)
    a = math.atan2(P_[-1][1]-P_[-2][1], P_[-1][0]-P_[-2][0]); ex, ey = P_[-1]; f = lambda g, d, z_: tr(tr(g, 0, 0, 0, tilt=('Y', math.pi/2)), ex+math.cos(a)*d, ey+math.sin(a)*d, z_, rot=a)
    B(wood(), True).add(f(lathe([(42, 0), (43, 3), (40, 5), (33, 4), (30, -6)], 34, False), -2, 30), '#d0a56c'); B(soil(), True).add(f(cyl(33, 2, 30, .4), -3, 30), '#1f150e')
    for i in range(11): b = i*TAU/11; u, v = -math.sin(a)*math.cos(b)*39, math.cos(a)*math.cos(b)*39; B(wood(), True).add(tube([(ex+u, ey+v, 30+math.sin(b)*39), (ex+u*1.04+math.cos(a)*RNG.uniform(12, 30), ey+v*1.04+math.sin(a)*RNG.uniform(8, 16), 30+math.sin(b)*39)], 7, 7, 1), pick(['#c0905a', '#d8b07c', '#a9794a']))   # astillas
    rx, ry = P_[0]; ar = math.atan2(P_[1][1]-ry, P_[1][0]-rx)+math.pi
    for i in range(26):   # cepellón: raíces abiertas en abanico con tierra
        b = RNG.uniform(0, TAU); d = RNG.uniform(74, 132); u, v = -math.sin(ar)*math.cos(b), math.cos(ar)*math.cos(b); fo = RNG.uniform(16, 54); B(cor_(), True).add(tube(cur([(rx+u*22, ry+v*22, 42+math.sin(b)*20), (rx+u*d*.55+math.cos(ar)*fo*.8, ry+v*d*.55+math.sin(ar)*fo*.8, max(4, 42+math.sin(b)*d*.5)), (rx+u*d+math.cos(ar)*fo*1.5, ry+v*d+math.sin(ar)*fo*1.5, max(2, 42+math.sin(b)*d*.8))], 2), RNG.uniform(8, 15), 10, 2), pick(['#5f4530', '#725438', '#4e3826'], .06))
    [B(soil(), True).add(tr(rock(RNG.uniform(11, 23), .8), rx+math.cos(ar)*RNG.uniform(-6, 30)-math.sin(ar)*RNG.uniform(-62, 62), ry+math.sin(ar)*RNG.uniform(-6, 30)+math.cos(ar)*RNG.uniform(-62, 62), RNG.uniform(14, 60)), '#5a4228') for _ in range(16)]; solpath([(rx+math.cos(ar)*22-math.sin(ar)*w, ry+math.sin(ar)*22+math.cos(ar)*w) for w in (-70, -35, 0, 35, 70)], 26, 30)
    for i in range(44):   # musgo sobre el lomo, por manchas
        t = RNG.uniform(.05, .95); p = L_.interpolate(t, normalized=True); w = RNG.gauss(-8, 17); zz = (60-18*t)*(.72+math.sqrt(max(0, 1-(w/(60-18*t))**2))); matas(p.x+NR.normal(0, 13, 7), p.y+w+NR.normal(0, 5, 7), 9, MUSGO, k=8, alto=(zz-gz(p.x, p.y))/9*.0+1.2) if False else [B(leaf(), True).add(tr(rock(RNG.uniform(6, 13), .45), p.x+RNG.gauss(0, 9), p.y+w+RNG.gauss(0, 4), zz-3), pick(MUSGO, .1)) for _ in range(3)]
    for t, s_ in ((.16, 1), (.22, 1), (.27, 1), (.43, -1), (.49, -1), (.62, 1), (.67, 1), (.8, -1), (.85, -1)):   # setas de repisa
        p = L_.interpolate(t, normalized=True); q = L_.interpolate(t+.01, normalized=True); b = math.atan2(q.y-p.y, q.x-p.x)+s_*math.pi/2; R0 = 60-18*t
        for k in range(3): r = 17-k*3.4; h = Polygon([(math.cos(c)*r*1.15, math.sin(c)*r) for c in np.linspace(-1.75, 1.75, 16)]); g_ = lambda d, zz, c, rr: B(gloss(), True).add(tr(prism(shapely.affinity.scale(h, rr, rr, origin=(0, 0)), 0, 3, 1.4), p.x+math.cos(b)*(R0*.86+d), p.y+math.sin(b)*(R0*.86+d), zz, rot=b), c); g_(0, 14+k*17, '#e88a3a', 1); g_(0, 17.2+k*17, '#f8c878', .66)
    for t in (.36, .57): p = L_.interpolate(t, normalized=True); q = L_.interpolate(t+.01, normalized=True); b = math.atan2(q.y-p.y, q.x-p.x)-math.pi/2+.4; B(cor_(), True).add(tube([(p.x, p.y, 74), (p.x+math.cos(b)*62, p.y+math.sin(b)*62, 98), (p.x+math.cos(b+.3)*106, p.y+math.sin(b+.3)*106, 96)], 13, 12, 6), '#6b5034')
    p = L_.interpolate(.5, normalized=True); px, py = p.x, p.y+4   # nido con huevos en lo alto
    for i in range(70): b = RNG.uniform(0, TAU); r = RNG.uniform(20, 27); B(wood(), True).add(tube([(px+math.cos(b)*r, py+math.sin(b)*r, 92+RNG.uniform(0, 8)), (px+math.cos(b+.7)*r*.96, py+math.sin(b+.7)*r*.96, 92+RNG.uniform(0, 8))], 1.5, 5), pick(['#a07a4a', '#7a5a34', '#c09a62']))
    B(soil()).add(tr(cyl(20, 2, 22, .4), px, py, 90), '#4a3422'); [B(gloss(), True).add(tr((ball(1, 16)[0]*np.array([6.4, 8, 6.4]), ball(1, 16)[1]), px+a_, py+b_, 98, rot=c_), '#a8dcec') for a_, b_, c_ in ((-7, -3, .3), (6, -5, 1.2), (0, 7, 2))]
    for i in range(14): t = RNG.random(); p = L_.interpolate(t, normalized=True); s_ = RNG.choice((-1, 1)); helecho(p.x+RNG.uniform(-10, 10), p.y+s_*RNG.uniform(78, 118), RNG.uniform(22, 34))
    for i in range(9): t = RNG.random(); p = L_.interpolate(t, normalized=True); [mini(p.x+RNG.uniform(-24, 24), p.y+RNG.choice((-1, 1))*RNG.uniform(74, 104), RNG.uniform(6, 12)) for _ in range(2)]
def deseos():   # pozo de los deseos con monedas, banco y farolillos
    seed(406); x, y = POZ; [ringstones(x, y, a, b, n, gz(x, y)-3, 11, PIED, off=o) for a, b, n, o in ((44, 72, 14, 0), (72, 100, 20, .5))]; pozo(x, y)
    for i in range(22): a, d = RNG.uniform(0, TAU), RNG.uniform(52, 104); B(gold(), True).add(tr(cyl(3.6, 1.2, 12, .3), x+math.cos(a)*d, y+math.sin(a)*d, gz(x, y)+3.4), '#ffd24a')
    [poste(x+a, y+b, 46) for a, b in ((-104, -50), (100, 58))]; B(stone()).add(tr(cbox(88, 24, 6, 2), x+4, y+128, 16), '#a5a897'); [B(stone()).add(tr(cbox(12, 22, 16, 2), x+4+q*32, y+128, 0), '#868878') for q in (-1, 1)]; solcaja(x+4, y+128, 88, 26)
    for i in range(16): a = i*TAU/16; flores(x+math.cos(a)*122, y+math.sin(a)*118, 6, 12, [['#fff', '#ffe6f0'], ['#9fb8ff', '#e0e8ff'], ['#ffd35c', '#fff0b8']][i % 3], libre=unary_union([sbox(x-50, y+106, x+58, y+150), SENDAS['poz'].buffer(24)]))
    musgo(circle(x, y, 100), .01)
def ajedrez():   # tablero gigante de una partida que nadie terminó: losas hundidas, musgo y piezas partidas
    seed(407); x, y = AJE; q = 37; z = gz(x, y); W = q*4; R_ = .12; rt = lambda a, b: (x+a*math.cos(R_)-b*math.sin(R_), y+a*math.sin(R_)+b*math.cos(R_))
    for i in range(8):
        for j in range(8):
            if (i, j) in ((0, 7), (7, 1), (4, 7)): continue
            px, py = rt((i-3.5)*q, (j-3.5)*q); B(stone()).add(tr(cbox(q-2.4, q-2.4, 9, 2), px, py, z-4+RNG.uniform(-2, 1.4), rot=R_+RNG.uniform(-.02, .02), tilt=('X', RNG.uniform(-.03, .03))), pick(['#d8d6c4', '#cbc9b6'] if (i+j) % 2 else ['#4f5a58', '#5b6664'], .05))
    for k in range(4):
        for i in range(9): u = (i-4)*q; a, b = ((u, -W-13), (u, W+13), (-W-13, u), (W+13, u))[k]; px, py = rt(a, b); RNG.random() < .9 and B(stone()).add(tr(cbox(q-2 if k < 2 else 20, 20 if k < 2 else q-2, 13, 2.4), px, py, z-4-(k > 1)*1.3, rot=R_+RNG.uniform(-.03, .03)), pick(PIED))
    BL, NE = '#ece8d6', '#3c4648'; S = lambda g, px, py, c, zz=0: B(gloss() if False else mat('marmol', .45, noise=.16, nscale=4, ao=.6), True).add(tr(g, px, py, z+5+zz), c)
    def base(px, py, c, r=14): S(lathe([(r, 0), (r, 3), (r*.86, 6), (r*.6, 9), (r*.46, 14)], 26), px, py, c); sol(px, py, r+1)
    def pieza(k, i, j, c):
        px, py = rt((i-3.5)*q, (j-3.5)*q)
        if k == 'p': base(px, py, c, 11.5); S(lathe([(5.4, 12), (4.4, 22), (7, 24), (3, 25)], 20), px, py, c); S(ball(6.8, 20), px, py, c, 30)
        elif k == 't': base(px, py, c); S(lathe([(8, 12), (7.4, 30), (10.6, 33), (10.6, 41), (7.4, 41), (7.4, 38), (.2, 38)], 24), px, py, c); [S(tr(cbox(6, 4, 5, .8), math.cos(a)*9, math.sin(a)*9, 41, rot=a+math.pi/2), px, py, c) for a in np.linspace(0, TAU, 7)[:-1]]
        elif k == 'a': base(px, py, c); S(lathe([(6.4, 12), (5, 32), (8.6, 34), (5, 36), (8, 41), (6.4, 48), (1, 56)], 22), px, py, c); S(ball(2.8, 12), px, py, c, 57)
        elif k == 'c': base(px, py, c); S(tube([(-3, 0, 12), (-4, 0, 28), (1, 0, 40), (9, 0, 43)], 7.6, 14, 5.4), px, py, c); S(tr((ball(1, 16)[0]*np.array([9.5, 5.4, 5.6]), ball(1, 16)[1]), 11, 0, 41), px, py, c); [S(tr(lathe([(2.4, 0), (.3, 7)], 6), 3, w*3.6, 45), px, py, c) for w in (-1, 1)]; S(tube([(-10, 0, 20), (-10, 0, 34), (-3, 0, 45)], 2.4, 8), px, py, c)
        elif k in 'rk': base(px, py, c, 15.4); S(lathe([(8, 12), (6, 38), (11, 41), (7, 44), (10.6, 56), (8, 58), (.3, 60)], 26), px, py, c); [S(ball(2.3, 10), px+math.cos(a)*9.6, py+math.sin(a)*9.6, c, 57) for a in np.linspace(0, TAU, 8)[:-1]] if k == 'r' else [S(tr(cbox(a, b, 5, 1), 0, 0, 62), px, py, '#f2c14e') for a, b in ((15, 4.6), (4.6, 15))]
    for k, i, j, c in (('t', 0, 0, NE), ('k', 4, 0, NE), ('a', 5, 1, NE), ('p', 2, 1, NE), ('p', 6, 2, NE), ('p', 3, 3, NE), ('c', 5, 3, NE), ('p', 4, 4, BL), ('p', 1, 5, BL), ('r', 2, 4, BL), ('c', 6, 5, BL), ('t', 7, 7, BL), ('k', 5, 6, BL), ('p', 6, 6, BL), ('a', 1, 7, BL)): pieza(k, i, j, c)
    for a, b, c, w in ((-W-62, -30, NE, .5), (W+58, 60, BL, 2.2), (-40, W+58, NE, 1.1), (70, -W-56, BL, 2.9)): px, py = rt(a, b); g = tr(lathe([(11, 0), (11, 3), (6, 9), (4.6, 22), (7, 24), (5.4, 34), (1, 37)], 20), 0, 0, 0, tilt=('X', math.pi/2)); B(mat('marmol', .45, noise=.16, nscale=4, ao=.6), True).add(tr(g, px, py, gz(px, py)+10, rot=w), c); sol(px-math.sin(w)*-16, py-math.cos(w)*16, 13)
    for s_ in (-1, 1): px, py = rt(0, s_*(W+52)); [B(stone()).add(tr(cbox(*d, 2), px+0, py+s_*o, gz(px, py)+h, rot=R_), pick(PIED)) for d, o, h in (((40, 34, 20), 0, -2), ((44, 9, 40), 17, -2))]; solcaja(px, py, 42, 40, R_)
    M_ = shapely.affinity.rotate(sbox(x-W, y-W, x+W, y+W), math.degrees(R_)); musgo(M_, .016)
    for i in range(18): a = RNG.uniform(0, TAU); px, py = x+math.cos(a)*RNG.uniform(200, 232), y+math.sin(a)*RNG.uniform(200, 232); SENDAS['aje'].distance(Point(px, py)) > 34 and helecho(px, py, RNG.uniform(20, 30))
def rincones(): [losas_(L) for L in SENDAS.values()]; osera(); prado(); ciervo_(); carromato(); tronco_(); deseos(); ajedrez()
def losas_(L): camino(L, 36, PIED, 2, z=2, Lx=30, falta=.34, borde=None, kk=.16)
SITIOS = [(*C, 380), (*ASE, 330), (*RUN, 260), (*SET, 340), (*ROB, 300), (*TOR, 320), (*EST, 330), (*OSO, 290), (*FLO, 225), (*CVO, 235), (*CAR, 265), (*TRO, 285), (*POZ, 175), (*AJE, 235)]
def arbolado():
    pr = unary_union([Point(x, y).buffer(r) for x, y, r in SITIOS]+[agua.buffer(58)]+[L.buffer(66) for L in CAL.values()]+[L.buffer(54) for L in SENDAS.values()]+[sbox(560, 1740, 780, 1940)]); reg = sbox(46, 46, 3154, 3154).difference(pr)
    for i, (x, y) in enumerate(dispersa(reg, 190, 104, 3, 60)):
        n = float(fnoise(np.array([x]), np.array([y]), .0018, 9, 2)[0]); k = 'n' if n > .2 and RNG.random() < .75 else RNG.choice('aabbc') if n > -.22 or RNG.random() < .3 else RNG.choice('ddc'); copa(x, y, RNG.uniform(58, 96) if k != 'n' else RNG.uniform(50, 74), k, i % 2)
    B2_ = pr.difference(unary_union([Point(x, y).buffer(r-60) for x, y, r in SITIOS]+[agua.buffer(20)]+[L.buffer(44) for L in CAL.values()]+[L.buffer(34) for L in SENDAS.values()])); R2 = sbox(20, 20, 3180, 3180).difference(unary_union([Point(x, y).buffer(r-70) for x, y, r in SITIOS]+[agua.buffer(26)]+[L.buffer(46) for L in CAL.values()]+[L.buffer(34) for L in SENDAS.values()]))
    for x, y in dispersa(R2, 260, 60, 5):   # sotobosque: helechos, arbustos, setas, piedras con musgo y troncos caídos
        k = RNG.random(); z = gz(x, y)
        if k < .4: n = RNG.randint(4, 9); matas(x+NR.normal(0, 24, n), y+NR.normal(0, 18, n), RNG.uniform(18, 28), ['#2f6a34', '#4f8f42', '#76b354'], k=12, alto=1.1)
        elif k < .62: [bush(x+RNG.uniform(-20, 20), y+RNG.uniform(-15, 15), RNG.uniform(12, 22), z, leafs=5.5, dens=.08, flowers=(RNG.choice([['#ff9cc0', '#fff'], ['#ffe08a', '#fff'], ['#b8a0ff', '#fff']]), .1) if RNG.random() < .4 else None) for _ in range(2)]
        elif k < .76: s = RNG.uniform(12, 27); B(stone()).add(tr(rock(s, .75), x, y, z+s*.2), pick(PIED)); B(stone()).add(tr(rock(s*.55, .75), x+s*1.2, y+s*.4, z+s*.1), pick(PIED)); matas(x+NR.normal(0, s*.4, 5), y+NR.normal(0, s*.35, 5), 7, MUSGO, alto=2.6); sol(x, y, s*.95) if s > 15 else None
        elif k < .955: [seta(x+RNG.uniform(-18, 18), y+RNG.uniform(-14, 14), RNG.uniform(5, 11), RNG.choice(['#d8433f', '#e8b05a', '#f0d8b8', '#a56ad8'])) for _ in range(3)] if False else [mini(x+RNG.uniform(-18, 18), y+RNG.uniform(-14, 14), RNG.uniform(5, 10)) for _ in range(4)]
        else:
            a = RNG.uniform(0, 3); L = RNG.uniform(46, 80); r = RNG.uniform(11, 16); B(mat('corteza', .95, noise=.35, nscale=5, bump=.9, bscale=40, ao=.75), True).add(tr(tube([(-L, 0, r*.8), (0, 3, r*.85), (L, 0, r*.7)], r, 14, r*.8), x, y, z, rot=a), pick(['#6b5034', '#7d6040'])); [B(wood()).add(tr(tr(tr(cyl(r*.84, 1.6, 14, .3), 0, 0, 0, tilt=('Y', math.pi/2)), q*L, 0, r*.76), x, y, z, rot=a), '#d0a56c') for q in (-1, 1)]; t = NR.uniform(-L*.8, L*.8, 12); matas(x+t*math.cos(a), y+t*math.sin(a), 8, MUSGO, alto=3); solcaja(x, y, L*2, r*2, a, 0)
def mini(x, y, r): z = gz(x, y); c = RNG.choice(['#d8433f', '#e8b05a', '#f0d8b8', '#a56ad8']); B(mat('pie', .8, noise=.1), True).add(tr(lathe([(r*.4, 0), (r*.3, r*1.2)], 10), x, y, z), '#f1e4cc'); B(gloss(), True).add(tr(lathe([(r*.5, r*.95), (r*1.05, r*.8), (r*1.14, r*.98), (r*1.02, r*1.3), (r*.62, r*1.58), (.4, r*1.7)], 22), x+r*.1, y+r*.08, z), c); dibuja_mini(x+r*.1, y+r*.08, z, r, c)
def dibuja_mini(x, y, z, r, c):   # sombrero con centro tostado, motas en corro y borde claro: que se lea seta desde arriba y no bola (no gasta azar)
    k = int(abs(x*3+y)) % 7; B(cloth(), True).add(tr(lathe([(r*.5, r*1.63), (r*.3, r*1.72), (.3, r*1.76)], 16), x, y, z), mix(c, '#4a1c10', .35)); B(cloth(), True).add(tr(torus(r*1.1, r*.09, 24, 6), x, y, z+r*.92), mix(c, '#fff3dc', .6))
    for n, d, w in ((5, .5, .17), (8, .84, .12)):
        for i in range(n): a = (i+k*.3+(k*i*i % 3)*.12)*TAU/n; h = 1.6-.62*d*d; q = ball(1, 10); B(cloth(), True).add(tr((q[0]*np.array([r*w, r*w*.85, r*.07]), q[1]), x+math.cos(a)*r*d, y+math.sin(a)*r*d, z+r*h, rot=a), '#fff6e6')
def suelo_():
    CAM = unary_union(M.CAM); shapely.prepare(CAM)
    def cf(X, Y, Z):
        n1, n2, n3 = fnoise(X, Y, .004, 1), fnoise(X, Y, .02, 2), fnoise(X, Y, .07, 3, 2); t = np.clip(.45+.45*n1+.3*n2, 0, 1); c = ramp(t, [(0, '#2f5a30'), (.5, '#4a7d3a'), (1, '#74a048')]); h = np.clip((fnoise(X, Y, .0018, 9, 2)*-1-.12)*4+n2*.4, 0, 1)[..., None]*.6; c = c*(1-h)+ramp(np.clip(.5+.5*n3, 0, 1), [(0, '#6b5a2c'), (1, '#a3823c')])*h
        m = np.clip(1-shapely.distance(CAM, shapely.points(X, Y))/22+n3*.3, 0, 1)[..., None]*.85; c = c*(1-m)+lin(TIERRA)*(1+.22*n3[..., None])*m
        for q, R, cc, w in [(C, 300, '#5f6a45', 90), (ASE, 230, '#8a7048', 150), (RUN, 150, '#56703f', 110), (SET, 210, '#6f6440', 150), (TOR, 170, '#6d6a4c', 140), (OSO, 170, '#6f5f42', 150), (CVO, 120, '#5a7044', 110), (CAR, 170, '#76684a', 140), (AJE, 150, '#5f6d48', 110), (POZ, 90, '#6a6a4a', 90), (TRO, 130, '#5f5a38', 150)]: k = (1-sm((np.hypot(X-q[0], Y-q[1])+n2*50-R+w/2)/w))[..., None]*.8; c = c*(1-k)+lin(cc)*(1+.25*n3[..., None])*k
        return c
    suelo(cf); Q = unary_union([*[h.buffer(9) for h in M.hoyos], CAM.buffer(3), circle(*C, 304), Point(*ASE).buffer(150), Point(*SET).buffer(130), Point(*RUN).buffer(100), Point(*TOR).buffer(96), Point(OSO[0]-10, OSO[1]-10).buffer(110), circle(*CVO, 146), circle(*POZ, 98), shapely.affinity.rotate(sbox(AJE[0]-172, AJE[1]-172, AJE[0]+172, AJE[1]+172), 6.9), shapely.affinity.rotate(sbox(CAR[0]+44, CAR[1]+36, CAR[0]+150, CAR[1]+104), 10), sbox(560, 1770, 770, 1920)]); A_ = sbox(0, 0, 3200, 3200)
    briznas(A_.difference(Q), .075, ('#447f35', '#86bd4e', '#356a2c')); L_ = Q.buffer(10); shapely.prepare(L_)
    X, Y = NR.uniform(0, 3200, 26000), NR.uniform(0, 3200, 26000); k = (fnoise(X, Y, .0018, 9, 2) < -.1) & libre(L_, X, Y); matas(X[k], Y[k], 7, ['#d98a2f', '#c8602a', '#e8b83f', '#a8452a'], k=2, alto=.3)   # hojas caídas en la zona de otoño
    seed(9)
    for x, y in dispersa(A_.difference(Q.buffer(24)), 150, 74, 8): flores(x, y, RNG.randint(6, 14), 20, RNG.choice([['#ffffff', '#fff3c4'], ['#9fb8ff', '#d5e0ff'], ['#ffd35c', '#fff0b8'], ['#ff9cc0', '#ffd8e6'], ['#b58cff', '#e2d2ff']]), libre=L_)
def remate():   # (lo último, para no mover el azar de nadie) hierba que se mete entre las losas del ajedrez y los surcos del huerto: así el claro no acaba en línea recta
    seed(414); x, y = AJE; q = 37; W = q*4; R_ = .12; rt = lambda a, b: (x+a*math.cos(R_)-b*math.sin(R_), y+a*math.sin(R_)+b*math.cos(R_)); T = []; G = ('#447f35', '#86bd4e', '#356a2c')
    for i in range(8):
        for j in range(8):
            if (i, j) not in ((0, 7), (7, 1), (4, 7)): p = rt((i-3.5)*q, (j-3.5)*q); T.append(shapely.affinity.rotate(sbox(p[0]-q/2+2, p[1]-q/2+2, p[0]+q/2-2, p[1]+q/2-2), math.degrees(R_)))
    g = shapely.affinity.rotate(sbox(x-196, y-196, x+196, y+196), 6.9).difference(unary_union(T)).difference(unary_union(M.CAM).buffer(3)); briznas(g, .085, G, (5, 11)); cj = g.difference(shapely.affinity.rotate(sbox(x-150, y-150, x+150, y+150), 6.9)); X, Y = pts_in(cj, 170); matas(X, Y, 11, ['#5f9a3a', '#86bd4e', '#3f7a34'], k=8, alto=.9)
    h = irreg(sbox(548, 1758, 782, 1932), -10, 12, 6, 26); S_ = unary_union([sbox(586, 1802+j*34, 738, 1822+j*34) for j in range(3)]); briznas(h.difference(S_), .08, G, (4, 9)); X, Y = pts_in(h.difference(S_.buffer(4)), 40); matas(X[9:], Y[9:], 9, ['#5f9a3a', '#86bd4e', '#3f7a34'], k=7, alto=.8); matas(X[:9], Y[:9], 7, ['#5f9a3a', '#86bd4e'], ['#fff3c4', '#ffffff'], k=6, alto=.8)
# ---------------------------------------------------------------- piezas: copas, la del roble, la noria y los animales
VER = [('#1f4f2a', '#2f7238', '#4f9a45', '#8cc860'), ('#2f6a2a', '#4a8f36', '#76b848', '#b8e070'), ('#4f7a24', '#7aa634', '#a8cc48', '#dcee88'), ('#8a4a1c', '#c8782a', '#e8a63c', '#ffdc80')]
def elip(x, y, z, a, b, c, col, m=None, rot=0): q = ball(1, 24); B(m or mat('pelo', .85), True).add(tr((q[0]*np.array([a, b, c]), q[1]), x, y, z, rot=rot), col)
def ojo2(x, y, z, r=1.2): [B(gloss(), True).add(tr(ball(r, 8), x, q*y, z), '#120d0a') for q in (-1, 1)]
def zorro():
    c = '#e07a2c'; elip(-2, 0, 13, 14, 7.5, 8, c); elip(12, 0, 17, 8, 7, 6.6, c); elip(19, 0, 15, 5.4, 3.2, 3, '#fff3e2'); elip(23.6, 0, 15.6, 1.6, 1.7, 1.4, '#241512'); [elip(q, s*5, 5, 2.4, 2.2, 5, '#3a241c') for q in (-9, 7) for s in (-1, 1)]; [B(cloth()).add(tr(lathe([(3.6, 0), (.4, 9)], 5), 8.5, q*5, 20), '#7a3a1c') for q in (-1, 1)]; ojo2(16, 3.4, 20.6); [elip(-17-i*5.4, math.sin(i*.8)*4, 13-i*.6, 6.6-abs(i-1.6)*1.2, 5.4-abs(i-1.6), 4.6, c if i < 3 else '#fff3e2') for i in range(5)]
def cierva():
    c = '#b5793f'; elip(-3, 0, 22, 18, 9, 9.5, c); elip(9, 0, 24, 9, 8, 9, c); elip(-21, 0, 25, 3.6, 2.6, 3, '#fff3e2'); [elip(q, s*5.6, 9, 2.2, 2.1, 10, '#8a5a2e') for q in (-14, 11) for s in (-1, 1)]; [B(gloss(), True).add(tr(ball(1.2, 8), RNG.uniform(-14, 6), d := RNG.uniform(-6, 6), 31-abs(d)*.45), '#fbe8cc') for _ in range(18)]; B(mat('pelo', .85), True).add(tube([(12, 0, 28), (19, 0, 34), (24, 0, 38)], 5.4, 12, 4), c); elip(29, 0, 39, 7, 4.6, 4.4, '#c98f55'); elip(35.4, 0, 37.6, 2.4, 2.5, 2, '#2a1c16'); [elip(24, q*6.4, 41, 2.2, 4.6, 1.3, c, rot=q*.4) for q in (-1, 1)]; ojo2(31, 3.4, 42)
def conejo(): c = '#c9b69c'; elip(-2, 0, 9, 9.5, 7.6, 8, c); elip(8, 0, 13, 6, 5.6, 5.6, c); [elip(1, q*2.8, 19, 7.6, 2, 1.7, '#d9c8b0', rot=-q*.14) for q in (-1, 1)]; elip(-12, 0, 9, 3.6, 3.6, 3.6, '#ffffff'); ojo2(11, 3.4, 16); elip(14, 0, 13, 1.2, 1.3, 1, '#d88a8a'); [elip(-5, q*6, 3, 5.4, 2.8, 2.8, c) for q in (-1, 1)]
def erizo():
    elip(9, 0, 7, 7, 5.6, 5, '#d8b48a'); elip(15.6, 0, 6.6, 1.7, 1.8, 1.6, '#1b1210'); ojo2(12, 3, 10)
    for i in range(150): a, e = RNG.uniform(0, TAU), RNG.uniform(.15, 1.45); d = np.array([math.cos(a)*math.cos(e), math.sin(a)*math.cos(e), math.sin(e)]); p = d*np.array([10, 9, 9])+np.array([-2, 0, 5]); q = p+d*4.4+np.array([-3, 0, 0]); B(cloth(), True).add(tube([tuple(p), tuple(q)], 1.1, 4, .2), pick(['#5b4232', '#7a5a42', '#3f2c20']))
def duende():   # duendecillo de las setas con su farolillo
    [elip(3, q*3.6, 2, 5, 2.8, 2, '#6b3f22') for q in (-1, 1)]; B(cloth(), True).add(lathe([(9, 0), (8, 9), (5, 17)], 18), '#5f8a3f'); elip(1.5, 0, 21, 6.4, 6.4, 6, '#f0c49a'); elip(7.6, 0, 20, 2.2, 1.9, 1.8, '#e8a880'); elip(6, 0, 15.4, 4.4, 5, 4.4, '#f6f1e6'); B(gloss(), True).add(tr(lathe([(13, 0), (13.4, 1.6), (11, 6), (6, 9.4), (.4, 10.6)], 28), -1, 0, 24), '#d8433f'); [B(gloss(), True).add(tr((ball(1, 10)[0]*np.array([2.1, 2.1, .8]), ball(1, 10)[1]), -1+math.cos(a)*d, math.sin(a)*d, z), '#fff6ea') for a, d, z in ((.3, 7, 32.6), (1.7, 8, 31.7), (3, 7, 32.6), (4.4, 8, 31.7), (5.4, 3, 34.2))]; B(wood(), True).add(tube([(4, 9, 13), (14, 9, 17)], .9, 5), '#6b492c'); B(glow(5), True).add(tr(ball(2.8, 10), 15, 9, 13), '#ffd98a')
def oso():
    c = '#6b4528'; elip(-5, 0, 19, 23, 15.5, 16, c); elip(9, 0, 22, 13, 13, 13.5, '#75502f'); elip(24, 0, 23, 10, 9.4, 9, '#7a5433'); elip(33.4, 0, 20.4, 5.6, 5, 4.6, '#b58a5c'); elip(38.4, 0, 21.4, 1.9, 2.3, 1.6, '#1b120e'); [elip(20, q*8.6, 29.4, 3.6, 3.8, 3.4, '#5a3a20') for q in (-1, 1)]; [elip(20.8, q*8.6, 31, 2, 2.2, 1.8, '#a87a58') for q in (-1, 1)]; ojo2(28.6, 4.4, 29, 1.4); elip(-27, 0, 22, 3.6, 3.4, 3.4, '#5a3a20')
    for q, w in ((14, -13), (17, 13), (-17, -13), (-13, 13)): elip(q, w, 6, 7.4, 5.2, 7, '#5a3a20'); [B(cloth(), True).add(tube([(q+6, w+d, 3.4), (q+10.4, w+d*1.1, 1.4)], .9, 5, .3), '#e8dcc0') for d in (-3, -1, 1, 3)]
def caballo():
    c = '#c49a6a'; elip(-8, 0, 28, 22, 10.5, 12, c); elip(10, 0, 29, 11, 10, 12, c); [elip(q, w*6.4, 10, 3, 2.8, 12, '#a87c4e') for q in (-22, 13) for w in (-1, 1)]; B(mat('pelo', .85), True).add(tube([(12, 0, 34), (22, 0, 44), (30, 0, 50)], 7.6, 14, 5), c); elip(38, 0, 50, 10.5, 5.4, 5.4, c); elip(46, 0, 47.6, 4.4, 4.2, 3.6, '#7a583a'); ojo2(38, 4.6, 53.4, 1.3); [elip(31, q*4.4, 56, 3.4, 1.8, 4, c, rot=q*.3) for q in (-1, 1)]
    for i in range(16): t = i/15; elip(8+t*27, RNG.uniform(-2.4, 2.4), 38+t*18, 4.6, 2.8, 3.2, pick(['#4a2f1c', '#5c3c24']))
    [elip(-30-i*4.6, math.sin(i*.9)*2.6, 28-i*2.6, 4.4, 3.4-i*.25, 3.6, '#4a2f1c') for i in range(6)]; B(cloth(), True).add(tr((ball(1, 24)[0]*np.array([12, 11.4, 12.8]), ball(1, 24)[1]), -7, 0, 28.4), '#b8353f'); [B(gold(), True).add(tr(tr(torus(11.6, 1, 28, 6), 0, 0, 0, tilt=('Y', math.pi/2)), -7+q*8.6, 0, 28.6, s=.98), '#f2c14e') for q in (-1, 1)]
def viajero():   # el del carromato: sombrero de ala con pluma, capa y un laúd a la espalda
    [elip(4, q*4.2, 2, 5.6, 3, 2.2, '#4a2f1c') for q in (-1, 1)]; B(cloth(), True).add(tr(lathe([(12.5, 0), (11.4, 9), (7.4, 21), (5, 23)], 22), -1, 0, 0), '#5a3f8a'); [elip(6, q*10.4, 15, 6, 3.2, 3.2, '#e8d8b0') for q in (-1, 1)]; [elip(12.4, q*9.6, 14.4, 2.6, 2.4, 2.4, '#d8a078') for q in (-1, 1)]; elip(1.4, 0, 27, 7, 7, 6.6, '#d8a078'); elip(8, 0, 26, 2.2, 1.9, 1.7, '#c98a62'); elip(6.4, 0, 22, 4, 5, 3.4, '#6b4426')
    B(cloth(), True).add(tr(lathe([(15.4, 0), (15, 1.8), (8.6, 2.6), (8, 9), (5, 11), (.3, 11.4)], 30), 0, 0, 30), '#2f6f5a'); B(cloth(), True).add(tr(torus(8.4, 1.4, 26, 6), 0, 0, 33.4), '#f2c14e'); B(cloth(), True).add(tube([(-3, 8, 36), (-13, 13, 43), (-23, 11, 43)], 2.4, 8, .5), '#e8503a')
    B(wood(), True).add(tr((ball(1, 22)[0]*np.array([9, 7.4, 4]), ball(1, 22)[1]), -13, -2, 18, rot=.5), '#c8843a'); B(soil()).add(tr(cyl(2.6, .8, 14, .2), -13, -2, 21.6), '#24160e'); B(wood()).add(tr(cbox(17, 2.8, 2, .5), -22, -8, 19, rot=.5), '#5a3820')
def piezas(out):
    for i, c in enumerate(VER):
        for v in range(2): seed(300+i*3+v); bush(130+i*260, 130+v*260, 100, 0, cols=c, blobs=crown(100, i*2+v+4), leafs=7.5, dens=.08)
    x, y = 180, 700   # noria vista desde arriba: palas entre dos aros (la mueve el juego girando sus palas)
    for i, f in enumerate([zorro, cierva, conejo, erizo, duende, oso, caballo, viajero]): seed(700+i); grupo(f, 65+i*130+(5 if i == 6 else 0), 585, 0, 0, [2.0, 1.6, 2.6, 2.6, 2.6, 1.5, 1.16, 2.1][i])
    shoot(out, 0, 0, 1040, 650, 1.4, 40, alpha=True)
def copon(out):   # la copa del roble milenario
    seed(77); BL = [(0, -10, 150, 150), (-150, -40, 110, 118), (150, -60, 115, 120), (-70, -170, 110, 112), (90, -180, 105, 108), (-130, 110, 90, 104), (130, 100, 95, 106), (0, 165, 80, 96), (-215, 60, 70, 74), (222, 40, 70, 76), (-190, -150, 70, 76), (205, -160, 70, 74)]
    bush(330, 330, 100, 0, cols=VER[0], leafs=10, dens=.055, blobs=BL); [bush(330+a, 330+b, r, z, cols=VER[1], leafs=9, dens=.06) for a, b, z, r in ((-40, -60, 262, 60), (100, -100, 205, 50), (-150, -70, 196, 46), (60, 70, 225, 52), (-90, 90, 160, 44))]; shoot(out, 0, 0, 660, 660, 1.3, 40, alpha=True)
if __name__ == '__main__': correr('bosque', [senderos, rio, santuario, aserradero, piedras, aldea, roble, torre, estanque, rincones, arbolado, suelo_, remate], {'piezas': piezas, 'copon': copon})
