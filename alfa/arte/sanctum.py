"""Sanctum, la luna de los dos soles (3200×3200): palacio bajo el escudo, aldea de colores, cultivos en pétalos, bosque de otro mundo,
carguero estrellado, campamento nómada, vórtice verde y lago. Diseños propios. python sanctum.py salida.png [escala] [muestras] [caja] · … piezas"""
from mapa import *
C = 1600; DOME = 360; PAL = (1600, 1350); ANO = (2790, 420); NAVE = (420, 430); GAB = (440, 2770); LAGO = (2730, 2740)
CRI = (1010, 170); ARB = (2150, 165); REL = (3010, 1110); MOT = (3010, 2040); RUI = (185, 1240); TER = (205, 2060); SON = (1080, 3010); NID = (2150, 3015)   # rincones: cápsulas de sueño, árbol corazón, reloj de los dos soles, pista de motos, portal en ruinas, termas de colores, antenas y nido de ciervos
RIN = [(*CRI, 175), (*ARB, 172), (*REL, 175), (*MOT, 172), (*RUI, 168), (*TER, 182), (*SON, 180), (*NID, 172)]
def llano(X, Y):   # el terreno se allana bajo cada rincón
    k = 1.
    for a, b, q in RIN: k = k*np.clip((np.hypot(X-a, Y-b)-q*.84)/(q*.4), 0, 1)
    return k
AV = {'E': 0, 'S': 90, 'O': 180, 'NE': -45, 'NO': -135}; r_ = math.radians
def pol(r, a): return C+math.cos(r_(a))*r, C+math.sin(r_(a))*r
CULT = [(-126, -96, 0), (-84, -54, 1), (-36, -8, 2), (8, 37, 3), (53, 82, 4), (98, 127, 5), (143, 172, 0), (188, 216, 1)]
ANI = [(884, 988), (1004, 1118), (1134, 1262)]   # tres anillos de bancales, con cuatro caballones cada uno
def lomo(X, Y):   # caballones: el suelo de los bancales sube y baja en surcos
    d = np.hypot(X-C, Y-C); a = np.degrees(np.arctan2(Y-C, X-C)); h = d*0.
    for r0, r1 in ANI: h += np.where((d > r0) & (d < r1), .5-.5*np.cos((d-r0)/(r1-r0)*4*TAU), 0)
    e = d*0.
    for a0, a1, k in CULT: q = (a-a0) % 360; e = np.maximum(e, np.clip(np.minimum(q, a1-a0-q)*18/8, 0, 1)*(q < a1-a0))
    return h*e
def hf(X, Y):
    d = np.hypot(X-C, Y-C); h = fnoise(X, Y, .004, 5, 3)*10*sm((d-1290)/200)+fnoise(X, Y, .02, 6, 2)*1.6*(d > 400); h = h*llano(X, Y); a = np.hypot(X-ANO[0], Y-ANO[1]); return h*sm((a-150)/150)-34*(1-sm((a-60)/190))+10*np.exp(-((a-250)/40)**2)+7*lomo(X, Y)
mundo(3200, hf)
ang = lambda a, b, r0, r1: sector(C, C, r0, r1, r_(a), r_(b))
SAL = {a: suave(LineString([pol(800, a), pol(1000, a), pol(1290, a+t), pol(1480, a+t*2), pol(R, a+e)])) for a, t, e, R in [(0, 1, 3, 1640), (90, -1, -4, 1640), (180, 1, 2, 1640), (-45, 1, 1, 1400), (-135, -1, 0, 1420), (45, 1, 2, 1330), (135, -1, -1, 1400), (-90, 1, 2, 1640)]}
PASEO = suave(LineString([pol(800, 45), pol(1000, 45), (2412, 2430), (2462, 2560), (2470, 2690), (2512, 2738)]))   # el camino del lago rodea la orilla hasta la pasarela
SAL[45] = PASEO
RADIOS = {a: LineString([pol(365, a), pol(775, a)]) for a in AV.values()}
VIAS = unary_union([v.buffer(40) for v in SAL.values()]+[v.buffer(48) for v in RADIOS.values()]+[circle(C, C, 836, 120).difference(circle(C, C, 764, 120)), circle(C, C, 384, 96)])
ST_ = ['#d9ccb4', '#cbbda3', '#e4d9c4', '#bfb198']; PIZ = ('#43597f', '#3a4d70', '#52699a', '#32435f')
# ---------------------------------------------------------------- plaza y palacio
def plaza():
    slab(circle(C, C, 372, 120), -14, -5, '#8f826d', stone(), b=1); luna = (C, 1662); med = circle(*luna, 150); pie = sbox(1412, 1228, 1788, 1474); hechas = []
    for r0, r1, n, c in [(338, 368, 74, ['#efe6d4', '#e2d6c0']), (300, 338, 60, ST_), (262, 300, 54, ST_), (224, 262, 46, ['#c9a9a4', '#b99690', '#d8bab4']), (190, 224, 40, ST_)]:
        for i in range(n):
            a0, a1 = i*TAU/n, (i+1)*TAU/n; m = sector(C, C, r0+1.4, r1-1.4, a0+1.4/r1, a1-1.4/r1, 4)
            if not pie.intersects(m) and not med.buffer(20).intersects(m.centroid): hechas.append(m); B(stone()).add(prism(m.difference(med.buffer(6)) if m.intersects(med.buffer(6)) else m, -6, 1+RNG.uniform(-.6, .6), 2), pick(c, .08)) if m.difference(med.buffer(6)).geom_type == 'Polygon' else None
    cobbles(circle(C, C, 262).difference(unary_union([*hechas, med.buffer(4), pie]).buffer(1.6)).buffer(-1).buffer(1), 36, -3, 5.4, ST_, gap=2.4); cobbles(circle(C, C, 366, 96).intersection(pie.buffer(46)).difference(pie), 30, -3, 5, ST_, gap=3)
    x, y = luna; ringstones(x, y, 128, 152, 30, -4, 9, ['#2b3164', '#333a72', '#262b58'], b=2.5); B(gold()).add(tr(lathe([(128, -4), (128, 4), (125, 6), (119, 6), (117, 4), (117, -2)], 96, False), x, y), '#e8b84a'); slab(circle(x, y, 118, 96), -6, 2, '#1d1f52', gloss(), b=.5)
    for i in range(70): a, d = RNG.uniform(0, TAU), 112*math.sqrt(RNG.random()); B(glow(3)).add(tr(prism(star(0, 0, RNG.uniform(1.4, 3.2), 1, 4), 0, .6, .1), x+math.cos(a)*d, y+math.sin(a)*d, 2.2), '#cfe0ff')
    for sx, sy, R, c1, c2, n in [(-20, -8, 40, '#ffc94a', '#f49a2c', 16), (54, 34, 21, '#ff6a4a', '#d23a3a', 12)]:   # los dos soles
        for i in range(n):
            a = i*TAU/n; L = R*(1.75 if i % 2 == 0 else 1.42); w = .16 if i % 2 == 0 else .1; tip = (math.cos(a)*L, math.sin(a)*L)
            for s in (-1, 1): m = (math.cos(a+s*w)*R*1.12, math.sin(a+s*w)*R*1.12); B(gloss()).add(tr((np.array([(math.cos(a)*R*1.05, math.sin(a)*R*1.05, 5), (*tip, 2.4), (*m, 2.4)]), [[0, 1, 2]] if s > 0 else [[0, 2, 1]]), x+sx, y+sy), c1 if s < 0 else c2)
        B(gold(), True).add(tr(lathe([(R, 2), (R, 5), (R*.93, 7), (R*.86, 6)], 48, False), x+sx, y+sy), '#ffd97a'); B(gloss(), True).add(tr(lathe([(R*.87, 5), (R*.6, 8), (R*.2, 9.5)], 40), x+sx, y+sy), c1)
    letters('SANCTUM', x, y, 140, -math.pi/2, 20, 5, 1.6, None, '#ffcf5a', '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', .15); letters('SANCTUM', x, y, 140, math.pi/2, 20, 5, 1.6, None, '#ffcf5a', '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', .15, flip=True)
    for i in range(8):   # pilones del escudo de radiación
        px, py = pol(374, 22.5+45*i); ringstones(px, py, 17, 27, 8, -2, 9, ['#8e94a5', '#7d8395'], b=2); B(metal()).add(tr(lathe([(17, 4), (16, 16), (9, 22), (7, 74), (12, 82), (12, 88), (6, 92)], 8), px, py), '#5b6478')
        for j in range(4): a = j*TAU/4+r_(22.5+45*i); B(metal()).add(tr(tr(cbox(16, 3, 40, 1), 11, 0, 8, tilt=None), px, py, 0, rot=a), '#444c60')
        B(glow(7), True).add(tr(ball(9, 14), px, py, 98), '#8fe9ff'); B(glow(6), True).add(tr(torus(13, 1.7, 24, 6), px, py, 62), '#8fe9ff'); lamp(px, py, 112, '#7adfff', 7); sol(px, py, 21); luz(px, py, 130, '130,230,255', .1)
    for a in (35, 55, 125, 145):   # bancos y jardineras junto al borde
        px, py = pol(318, a); q = r_(a); grupo(lambda: (B(stone()).add(tr(cbox(24, 78, 15, 3)), '#e2d6c0'), B(soil()).add(tr(cbox(16, 70, 3, 1), 0, 0, 14), '#4a3422')), px, py, 0, q); solcaja(px, py, 24, 78, q)
        X, Y = px-math.sin(q)*np.linspace(-32, 32, 15), py+math.cos(q)*np.linspace(-32, 32, 15); matas(X, Y, 11, ['#2f7a3a', '#58a845'], [['#ff8fc0', '#ffd0e4', '#fff'], ['#b58cff', '#e2d2ff']][int(a) % 2], alto=2.2)
def palacio():
    x, y = PAL; x0, y0, x1, y1 = 1425, 1238, 1775, 1462; wall(x0-5, y0-5, x1-x0+10, y1-y0+10); W_ = '#e6dac2'; slab(sbox(x0-14, y0-14, x1+14, y1+10), -6, 7, '#cbbda3', stone(), b=3)
    for i in range(5): slab(sbox(x-74+i*4, y1+2, x+74-i*4, y1+46-i*9), -6, 3+i*5, ['#efe6d4', '#e2d6c0'][i % 2], stone(), b=2)
    rug(sbox(x-22, y1-2, x+22, y1+38), 24, '#6d3fa8', '#e8b84a', 4, 4)
    slab(sbox(x0+22, y0+20, x1-22, y1-16), 0, 60, W_, stone(), b=4); ashlar(sbox(x0+26, y0+24, x1-26, y1-20), 20, 26, 40, 58, 5, ST_, gap=2.5)
    for a, b in [((x0+6, y0+6, x0+78, y1-6), 1), ((x1-78, y0+6, x1-6, y1-6), 1), ((x0+60, y0+4, x1-60, y0+70), 0)]: gable(*a, 78, 44, PIZ, over=7, tile=12, ridge='#d9a441', walls=W_)
    gable(x-64, y1-74, x+64, y1-8, 74, 38, PIZ, over=7, tile=12, ridge='#d9a441', walls=W_)
    for i in range(13): q = x0+82+i*(x1-x0-164)/12; B(stone()).add(tr(cbox(12, 12, 18, 2), q, y1-12, 60), '#efe6d4') if abs(q-x) > 76 else None
    # rosetón: cúpula de vidriera con nervios dorados
    R = 58; cy_ = y-4; ringstones(x, cy_, R, R+15, 26, 56, 18, ['#efe6d4', '#e2d6c0'], b=3); pal = ['#ff5d8f', '#ffb13d', '#48c6ff', '#8c62ff', '#3fd99a', '#ff7a4a']; m, n = 7, 24
    for i in range(n):
        for j in range(m):
            t0, t1 = j/m, (j+1)/m; f = lambda t: (R*math.cos(t*1.45), 74+44*math.sin(t*1.5)); (r0, z0), (r1, z1) = f(t0), f(t1); a0, a1 = i*TAU/n, (i+1)*TAU/n; c = pal[(i//2+j*(2 if j % 2 else 1)) % 6] if (i+j) % 3 else '#fff3d6'
            B(mat('vidriera', .12, noise=.1, nscale=9, ao=.2, emit=.75, coat=1)).add((np.array([(x+math.cos(a0)*r0, cy_+math.sin(a0)*r0, z0), (x+math.cos(a1)*r0, cy_+math.sin(a1)*r0, z0), (x+math.cos(a1)*r1, cy_+math.sin(a1)*r1, z1), (x+math.cos(a0)*r1, cy_+math.sin(a0)*r1, z1)]), [[0, 1, 2, 3]]), jit(c, .1))
        if i % 2 == 0: a = i*TAU/n; B(gold(), True).add(tube([(x+math.cos(a)*R*math.cos(t*1.45), cy_+math.sin(a)*R*math.cos(t*1.45), 75.5+44*math.sin(t*1.5)) for t in np.linspace(0, 1, 9)], 1.7, 6), '#f0c552')
    [B(gold(), True).add(tr(torus(R*math.cos(t*1.45), 1.6, 48, 6), x, cy_, 75+44*math.sin(t*1.5)), '#f0c552') for t in (0, .28, .57, .84)]; B(gold(), True).add(tr(lathe([(9, 0), (7, 5), (3, 9), (2.4, 26), (.3, 34)], 16), x, cy_, 116), '#f7d271'); lamp(x, cy_, 150, '#ffe2b0', 4, 20); luz(x, cy_, 190, '255,214,170', .06)
    for tx, ty, r, h in [(x0+16, y0+16, 36, 126), (x1-16, y0+16, 36, 126), (x0+20, y1-18, 32, 108), (x1-20, y1-18, 32, 108), (x-74, y1-12, 21, 112), (x+74, y1-12, 21, 112), (x, y0+24, 30, 170)]:
        ringstones(tx, ty, 4, r, 14 if r > 25 else 10, 0, h, ST_, b=2); B(stone(), True).add(tr(lathe([(r*.98, 0), (r*.98, h-12), (r+6, h-4), (r+6, h+2), (r*.6, h+3)], 28), tx, ty), W_); coneroof(tx, ty, r+7, h, r*2.0, PIZ, 11, ball_r=5)
        for i in range(6): a = i*TAU/6; B(glow(4)).add(tr(tr(cbox(2.4, 6, 15, 1), r*.985, 0, h-34), tx, ty, 0, rot=a), '#ffd488')
    for s in (-1, 1):   # estandartes y hiedra
        px = x+s*118; B(wood(), True).add(tube([(px, y1-6, 58), (px, y1+30, 72)], 2.2, 6), '#d9a441'); V = [(px-15, y1+4, 66), (px+15, y1+4, 66), (px+15, y1+27, 70), (px-15, y1+27, 70)]; B(cloth()).add(tr(cbox(34, 5, 46, 1), px, y1+6, 14), '#6d3fa8'); B(gold()).add(tr(cbox(12, 6, 12, 1), px, y1+7.5, 34, rot=0), '#f0c552')
        bush(x+s*160, y1+18, 20, 0, flowers=(['#ff8fc0', '#fff'], .2)); bush(x+s*92, y1+22, 14, 0, flowers=(['#b58cff', '#fff'], .2)); sol(x+s*160, y1+20, 18)
# ---------------------------------------------------------------- caminos
def vias():
    seed(31)
    for a, L in RADIOS.items(): camino(L, 78, ['#d8c3a0', '#c9b28c', '#e4d2b2', '#bda57f'], 6, borde=['#b9a78a', '#a5947a', '#cdbb9e'])
    n = 176
    for r0, r1, k in [(768, 786, 0), (786, 806, .5), (806, 832, 0)]: ringstones(C, C, r0, r1, n, -2, 6, ['#d8c3a0', '#c9b28c', '#e4d2b2', '#bda57f'], off=k, b=1.6)
    for a, L in SAL.items(): camino(L if a != 45 else PASEO, 62 if a in (0, 90, 180) else 54, ['#c4b08e', '#b39f7c', '#d2bf9f', '#a8946f'], 5, falta=.05, fuera=REG_L.buffer(-8) if a == 45 else None, borde=['#9fa08c', '#8c8d7a', '#b3b49f'])
    M.CAM.append(circle(C, C, 838, 120).difference(circle(C, C, 762, 120)))
    can = circle(C, C, 866, 160).difference(circle(C, C, 846, 160)).difference(unary_union([v.buffer(36) for v in SAL.values()])); hoyo(can); pool(can.buffer(3), -7, water('canal', '#137a94', '#6fdbe0', '#f0ffff', scale=2.6), 9); poza(can, 'agua', 1.2)
    for p in polys(can): curb(p.buffer(6).difference(p), 5, -8, 11, ['#cfc4ae', '#beb29a'], 22, b=1.5) if False else [B(stone()).add(tr(rock(RNG.uniform(5, 8), .7), q.x, q.y, 1), pick(['#cfc4ae', '#b3a78f'])) for q in [p.exterior.interpolate(t) for t in np.arange(0, p.exterior.length, 15)]]
# ---------------------------------------------------------------- aldea
MUR = ['#f2c9a2', '#f0a89a', '#a9d3cf', '#f1dc9c', '#c9b5e6', '#e9dcc0', '#9fc4e6']; TEJ = [('#c8553d', '#b84a36', '#d66a4a', '#a84032'), PIZ, ('#8a4f9e', '#7a438d', '#9d63b0', '#693879'), ('#3f8f86', '#357d75', '#52a69c', '#2b6962'), ('#d08a3c', '#bf7b30', '#e09c50', '#a96a27')]
def casa_l(x, y, w, d, q, t, m, z, ridge):   # casa en L con patio y chimenea
    def en(): gable(-w/2, -d/2, w/2, d*.1, z, 32, cols=t, over=8, tile=12, ridge=ridge, walls=m); gable(-w/2, -d/2+8, -w/2+d*.72, d*.62, z-6, 28, cols=t, over=8, tile=12, ridge=ridge, walls=m); B(stone()).add(tr(cbox(15, 15, z+44, 2), w*.28, -d*.2), '#a78f7c'); B(stone()).add(tr(cbox(19, 19, 5, 1.5), w*.28, -d*.2, z+42), '#8d7868'); cobbles(sbox(-w/2+d*.75, d*.14, w/2, d*.6), 14, 0, 4, ST_, gap=2); B(wood()).add(tr(cbox(30, 14, 14, 2), w*.2, d*.42), '#8a5a2b'); [bush(w*.2+i*9, d*.42, 8, 14, dens=.14, flowers=(['#ff8fc0', '#ffd35c', '#fff'], .5)) for i in (-1, 0, 1)]
    grupo(en, x, y, gz(x, y), q); solcaja(x, y, w, d, q)
def torreon(x, y, R, t, m, h=84):   # casa redonda con tejado de cono, balcón y veleta
    z = gz(x, y); ringstones(x, y, 6, R+5, 16, z, 12, ST_, b=2.5); B(stone(), True).add(tr(lathe([(R, 6), (R, h), (R+5, h+5)], 32), x, y, z), m); coneroof(x, y, R+11, z+h, R*1.5, t, 11); [B(glow(3)).add(tr(tr(cbox(3, 9, 14, 1), R, 0, h-34), x, y, z, rot=i*TAU/5+.5), '#ffd488') for i in range(5)]; B(gold(), True).add(tube([(x-13, y, z+h+R*1.5+20), (x+15, y-4, z+h+R*1.5+20)], 1.6, 6), '#f0c552'); sol(x, y, R+6); luz(x, y, 90, '255,205,130', .12)
def quiosco(x, y):   # templete de música con toldo de gajos
    ringstones(x, y, 4, 52, 20, 0, 12, ['#efe6d4', '#e2d6c0'], b=3); n = 16
    for i in range(n):
        a0, a1 = i*TAU/n, (i+1)*TAU/n; f = lambda q, R, z: (x+math.cos(q)*R, y+math.sin(q)*R, z); B(cloth()).add((np.array([f(a0, 46, 58), f(a1, 46, 58), f(a1, 18, 78), f(a0, 18, 78), f(a0, 2, 96), f(a1, 2, 96)]), [[0, 1, 2, 3], [3, 2, 5, 4]]), '#6d4fb8' if i % 2 else '#f6ecd6'); B(cloth()).add((np.array([f(a0, 46, 58), f(a1, 46, 58), f((a0+a1)/2, 52, 47)]), [[0, 2, 1]]), '#6d4fb8' if i % 2 else '#f6ecd6')
    B(gold(), True).add(tr(lathe([(7, 0), (9, 5), (3, 10), (2, 22), (.3, 26)], 16), x, y, 94), '#f0c552'); sol(x, y, 50)
    for i in range(5): a = i*TAU/5+.3; px, py = x+math.cos(a)*76, y+math.sin(a)*76; bush(px, py, 13, 0, dens=.12, flowers=(['#ff8fc0', '#ffd35c', '#fff'], .35))
def aldea():
    k = 0; LIB = VIAS.buffer(8)
    for s0 in (0, 90):
        for r, As in [(492, (24, 45, 66)), (650, (17, 32, 58, 73)), (652, (45,))]:
            for a in As:
                if s0 == 0 and r == 492 and a == 45: continue   # aquí va el templete, con aire alrededor
                x, y = pol(r, s0+a); w, d = RNG.uniform(74, 96), RNG.uniform(58, 68); k += 1; q = r_(s0+a+90); T_, W_, RI = TEJ[k*2 % 5], MUR[k*3 % 7], ['#7c3528', '#d9a441', '#4f2a5c', '#24544e', '#7f4d18'][k*2 % 5]; q += RNG.uniform(-.06, .06)
                if k in (5, 10, 16): torreon(x, y, RNG.uniform(33, 39), T_, W_, RNG.uniform(74, 100)); d = 78
                elif k in (3, 8, 13, 15): casa_l(x, y, 104, 82, q, T_, W_, 46, RI); d = 80
                else: casa(x, y, w, d, q, T_, W_, z=RNG.uniform(38, 54), ridge=RI)
                fx, fy = pol(r-d/2-16, s0+a); B(wood()).add(tr(cbox(20, 5, 26, 1.5), *pol(r-d/2-2, s0+a), 0, rot=q), '#6b3f22'); B(cloth()).add(tr(cbox(24, 16, 1.5, .5), fx, fy, 1, rot=q), pick(['#a8323a', '#3f6ea8', '#6d3fa8']))
                for s in (-1, 1): px, py = fx+math.cos(q)*s*(w*.36), fy+math.sin(q)*s*(w*.36); bush(px, py, 12, 0, dens=.12, flowers=(RNG.choice([['#ff8fc0', '#fff'], ['#ffd35c', '#fff'], ['#b58cff', '#fff'], ['#ff7a5c', '#ffe0c0']]), .22))
        x, y = pol(560, s0+45)   # placita con pozo, puestos y guirnaldas
        pozo(*pol(572, s0+45)) if s0 else quiosco(*pol(524, s0+45)); [puesto(*pol(R, s0+a), rot=r_(s0+a-90), cols=c) for R, a, c in [(575, 28, ('#c9483b', '#f5ead2')), (575, 62, ('#3f7fc0', '#f5ead2'))]]
        P_ = [pol(430, s0+34), pol(430, s0+56), pol(572, s0+37), pol(572, s0+53), pol(735, s0+38), pol(735, s0+52)]; [poste(*p) for p in P_]; [guirnalda(*P_[a], *P_[b]) for a, b in [(0, 1), (0, 2), (1, 3), (2, 3), (2, 4), (3, 5)]]
        for R, a in [(712, 24), (712, 66), (560, 15), (560, 75)]: caja(*pol(R, s0+a), 26, RNG.uniform(0, 1)); barril(*pol(R+26, s0+a+1), 12)
    # jardín real tras el palacio, invernadero, colmenas, molino
    for s in (-1, 1):
        H_ = [pol(r, -90+s*a) for r, a in [(440, 8), (440, 32), (560, 34), (560, 8)]]; hedge(LineString(H_), 18, 24); solpath(H_, 10, 14)
        H_ = [pol(r, -90+s*a) for r, a in [(620, 7), (620, 33), (730, 34), (730, 8)]]; hedge(LineString(H_), 18, 24); solpath(H_, 10, 14)
        for r, a, n in [(500, 21, 70), (675, 21, 80)]:
            X, Y = np.array([(px+NR.normal(0, 42), py+NR.normal(0, 22)) for px, py in [pol(r, -90+s*a)] for _ in range(n)]).T; matas(X, Y, 10, ['#2f7a3a', '#58a845'], ['#ff8fc0', '#ffd0e4', '#c93a78'] if (s > 0) == (r > 600) else ['#b58cff', '#e6d8ff', '#7d4fd1'], alto=1.3)
    x, y = pol(588, -90); ringstones(x, y, 44, 58, 18, 0, 15, ['#efe6d4', '#e2d6c0'], b=3); pool(circle(x, y, 46), 8, water('fuente', '#137a94', '#6fdbe0', '#f0ffff', scale=3), 22); poza(circle(x, y, 43), 'agua'); B(stone(), True).add(tr(lathe([(14, 0), (9, 16), (12, 30), (24, 36), (26, 40), (20, 41), (7, 40), (5, 56), (8, 62), (2, 66)], 28), x, y), '#efe6d4'); sol(x, y, 58)
    for i in range(6): a = i*TAU/6; B(gold(), True).add(tr(ball(4, 10), x+math.cos(a)*51, y+math.sin(a)*51, 17), '#f0c552')
    grupo(invernadero, *pol(585, -22), 0, r_(-22)); solcaja(*pol(585, -22), 230, 104, r_(-22)); luz(*pol(585, -22), 150, '190,255,200', .05)
    for i in range(6): x, y = pol(700+(i % 2)*36, -29+i*4.4); colmena(x, y)
    molino(*pol(610, -158)); x, y = pol(470, -160); casa(x, y, 90, 66, r_(-70), TEJ[4], MUR[5], ridge='#7f4d18')
    for i, (R, a) in enumerate([(520, -147), (548, -150), (690, -147), (715, -150), (690, -168)]): hx, hy = pol(R, a); B(straw(), True).add(tr(tr(lathe([(2, 0), (17, 1), (18, 4), (18, 26), (17, 29), (2, 30)], 24), 0, 0, -15, tilt=('Y', math.pi/2)), hx, hy, 17, rot=RNG.uniform(0, 3)), pick(['#e0b84f', '#d1a63f'])); sol(hx, hy, 19)
def straw(): return mat('paja', .95, noise=.3, nscale=9, bump=.7, bscale=50)
def invernadero():
    w, d = 220, 96; slab(sbox(-w/2, -d/2, w/2, d/2), -4, 10, '#cbbda3', stone(), b=3); slab(sbox(-w/2+7, -d/2+7, w/2-7, d/2-7), 6, 12, '#4a3422', soil(), b=1); g = mat('cristal', .04, noise=0, ao=0, coat=1); g.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = .16
    for i in range(3):
        X = NR.uniform(-w/2+16, w/2-16, 46); Y = (i-1)*27+NR.normal(0, 4, 46); [bush(a, b, 7, 12, leafs=3.5, dens=.18, flowers=([['#ff8fc0', '#fff'], ['#ffd35c', '#ff8a3a'], ['#7fe0ff', '#fff']][i], .4)) for a, b in zip(X[:16], Y[:16])]
    N = 13; arco = [(-d/2*math.cos(t), 14+54*math.sin(t)) for t in np.linspace(0, math.pi, 11)]
    for i in range(N): q = -w/2+4+i*(w-8)/(N-1); B(metal(), True).add(tube([(q, a, z) for a, z in arco], 1.7, 6), '#f3f0e6')
    for j in (0, 3, 5, 7, 10): B(metal(), True).add(tube([(-w/2+4, *arco[j]), (w/2-4, *arco[j])], 1.6, 6), '#f3f0e6')
    V = [(s*(w/2-4), a, z) for s in (-1, 1) for a, z in arco]; B(g, True).add((np.array(V), [[j, j+1, 12+j, 11+j] for j in range(10)]), '#dff8ff')
def colmena(x, y): z = gz(x, y); [B(straw(), True).add(tr(torus(11-abs(i-1)*2.2-(3 if i > 2 else 0), 4.2, 24, 8), x, y, z+8+i*6), '#e6b94c' if i % 2 else '#d6a53a') for i in range(4)]; B(wood()).add(tr(cbox(28, 28, 6, 1.5), x, y, z), '#8a5a2b'); B(soil()).add(tr(cyl(3, 2, 10, .2), x, y+12, z+10), '#2b1a0c'); sol(x, y, 15)
def molino(x, y):
    z = gz(x, y); ringstones(x, y, 6, 50, 18, 0, 14, ST_, b=3); B(stone(), True).add(tr(lathe([(44, 8), (34, 96), (37, 100), (37, 106)], 36), x, y, z), '#efe6d4'); coneroof(x, y, 42, z+104, 40, TEJ[0], 11); [B(wood()).add(tr(cbox(8, 14, 3, 1), x+math.cos(a)*40, y+math.sin(a)*40, z+70, rot=a), '#6b3f22') for a in (.5, 2.4, 4)]; sol(x, y, 52)
# ---------------------------------------------------------------- cultivos en pétalos
FLO = [(['#3b6b34', '#5b8f45'], ['#ff7ab4', '#ffb3d5', '#e0508f']), (['#4a6b5a', '#6d9480'], ['#9b7bf0', '#c9b5ff', '#7450d6']), (['#4a7a3a', '#76a552'], ['#ffe27a', '#fff2b8', '#ffc53d']), (['#357a6a', '#55a28d'], ['#5cc8f5', '#b5e8ff', '#2f9ad6']), (['#4c7a35', '#79ad4c'], ['#ff8a4c', '#ffc38a', '#f0602c']), (['#3b6b44', '#5b8f5d'], ['#ffffff', '#ffe3f0', '#ffc4de']), (['#b98a2e', '#d9b04a', '#f0d070'], None)]
PLAN = [('rosa', 'azul', 'trigo'), ('fresa', 'naranja', 'lavanda'), ('blanco', 'girasol', 'morado'), ('col', 'rosa', 'naranja'), ('azul', 'calabaza', 'amarillo'), ('lavanda', 'trigo', 'tomate'), ('morado', 'col', 'rosa'), ('girasol', 'blanco', 'azul')]
TUL = {'rosa': [['#ff7ab4', '#e0508f'], ['#ffb3d5', '#ff8fc0'], ['#ffd6e8', '#ffb3d5'], ['#ff7ab4', '#d83f82']], 'azul': [['#2f9ad6', '#5cc8f5'], ['#5cc8f5', '#8fdcff'], ['#b5e8ff', '#e6f8ff'], ['#3f86dc', '#5cc8f5']], 'naranja': [['#f0602c', '#ff8a4c'], ['#ff8a4c', '#ffa968'], ['#ffc38a', '#ffe0b8'], ['#e8482c', '#ff8a4c']], 'blanco': [['#ffffff', '#fff2f8'], ['#ffe3f0', '#ffffff'], ['#fff6d8', '#ffffff'], ['#ffffff', '#f2e6ff']], 'morado': [['#7450d6', '#9b7bf0'], ['#9b7bf0', '#b79cff'], ['#d9caff', '#c9b5ff'], ['#6238c4', '#8a66ea']], 'amarillo': [['#ffc53d', '#ffe27a'], ['#ffe27a', '#fff2b8'], ['#fff6cf', '#ffe88f'], ['#ffae2e', '#ffd35c']]}
VER = {'azul': ['#357a6a', '#55a28d'], 'morado': ['#4a6b5a', '#6d9480'], 'naranja': ['#4c7a35', '#79ad4c']}
def cultivos():
    import cultivos as cu; LIB = VIAS.buffer(16); shapely.prepare(LIB); GR = r_(1); ST = mat('barro', .9, noise=.25, nscale=9, bump=.3, bscale=40)
    def fila(r, a0, a1, paso, jr=1.5, m=14):   # plantas a lo largo de un caballón, con las puntas desiguales
        a0, a1 = a0+RNG.uniform(.2, 1.1), a1-RNG.uniform(.2, 1.1); n = max(2, int((a1-a0)*GR*r/paso)); t = np.linspace(a0, a1, n)+NR.normal(0, paso*.12/r/GR, n); q = r+NR.normal(0, jr, n); X, Y = C+np.cos(np.radians(t))*q, C+np.sin(np.radians(t))*q; g = libre(LIB, X, Y) & (X > m) & (Y > m) & (X < 3200-m) & (Y < 3200-m); return X[g], Y[g]
    def cosa(r, a, dx=0):   # un punto del bancal que se pueda pisar
        x, y = pol(r, a); return (x, y) if LIB.disjoint(Point(x, y).buffer(20)) and 40 < x < 3160 and 40 < y < 3160 else None
    def cesto(x, y, cols, k=1):   # cesta de mimbre con lo recogido
        z = gz(x, y); grupo(lambda: ([B(cloth(), True).add(tr(torus(11.5+q*.9, 1.7, 30, 7), 0, 0, 2+q*2.9), ('#d8a05a', '#a8743a')[q % 2]) for q in range(5)], B(soil(), True).add(tr(cyl(12, 1, 24, .2), 0, 0, 9), '#5a3c1e'), [el(math.cos(q*2.4)*9.4*math.sqrt((q+.3)/13), math.sin(q*2.4)*9.4*math.sqrt((q+.3)/13), 14-q*.18, 3.9, 3.9, 3.7, pick(cols, .05)) for q in range(13)]), x, y, z, 0, k); sol(x, y, 14)
    def gavilla(x, y, a):   # haz de espigas atado, tumbado en el rastrojo
        z = gz(x, y); n = 150; u = NR.uniform(-1, 1, n); v = NR.uniform(-.5, .5, n); X = x+math.cos(a)*u*9-math.sin(a)*v*17*(.55+.5*abs(u)); Y = y+math.sin(a)*u*9+math.cos(a)*v*17*(.55+.5*abs(u)); cu.hebras(X, Y, z+5+7*(1-(2*v)**2), a+v*.5*u, 34, 1.1, ['#e8c45a', '#f4dc86', '#d1a63f', '#c08e30']); xe, ye = x+math.cos(a)*24, y+math.sin(a)*24; cu.hebras(xe-math.sin(a)*v*26, ye+math.cos(a)*v*26, z+6+6*(1-(2*v)**2), a+v*1.1, 15, 2, ['#f6d978', '#e2b244', '#fbe9a6']); cl([(x-math.sin(a)*q*7.5, y+math.cos(a)*q*7.5, z+13.5-6*q*q) for q in (-1, -.6, 0, .6, 1)], 1.8, '#9a4a2c', cloth())
    for i, (a0, a1, k_) in enumerate(CULT):
        for j, (r0, r1) in enumerate(ANI):
            t = PLAN[i][j]; p = (r1-r0)/4; F = [r0+(q+.5)*p for q in range(4)]; am = a0+(a1-a0)*RNG.uniform(.56, .72); seed(100+i*7+j)
            if t in TUL:   # flores: cada caballón de un tono, y un tramo ya cortado con brotes nuevos
                corte = RNG.random() < .5
                for q, r in enumerate(F):
                    X, Y = np.concatenate([np.array(fila(r+d, a0, a1, 9.5, 1.8)) for d in (-p*.27, 0, p*.27)], 1); w = np.degrees(np.arctan2(Y-C, X-C)); f = ((w-am) % 360 < 5.5) if corte and q > 1 else np.zeros(len(X), bool)
                    if (~f).any(): matas(X[~f], Y[~f], 10.5, VER.get(t, ['#3b6b34', '#5b8f45']), TUL[t][q], k=6, kp=8, alto=1.15)
                    if f.any(): matas(X[f][::3], Y[f][::3], 6, ['#6ab04a', '#93cf62'], k=5, alto=.7)
                if corte and (c := cosa(F[2], am+2.6)): cesto(*c, TUL[t][0]+TUL[t][1]+['#fff'])
            elif t == 'lavanda':   # cojines de espigas en hilera apretada
                for q, r in enumerate(F):
                    X, Y = fila(r, a0, a1, 21, 1.2)
                    for x, y in zip(X, Y): m = 46; u = NR.uniform(0, TAU, m); d = np.sqrt(NR.random(m))*p*.4; matas(x+np.cos(u)*d, y+np.sin(u)*d, 7.4-d*.16, ['#56785e', '#7fa07f'], ['#8a5fe0', '#a884f5', '#6d43c4', '#c9b0ff'], k=3, kp=6, alto=1.7)
            elif t == 'trigo':   # trigal alto, con un claro ya segado: rastrojo y gavillas
                Q = ang(a0+.4, a1-.4, r0+3, r1-3).difference(LIB).intersection(sbox(6, 6, 3194, 3194)); S_ = ang(am, am+(8 if i else 10), r0+(r1-r0)*.3, r1+6); briznas(Q.difference(S_), .34, ('#c9952f', '#f0cf6a', '#e0b244'), (15, 27), 2.1); X, Y = pts_in(Q.difference(S_), int(Q.area*.055)); h_ = NR.normal(.5, .5, len(X)); NR.uniform(.6, 1.2, len(X)); cu.espigas(X[::2], Y[::2], np.full(len(X), 24.)[::2]+NR.uniform(0, 5, len(X))[::2], (.55+.9*(gnoise(X, Y, 1/150, 71)-.5)*2+(h_-.5)*.55)[::2], 15)
                for r in np.arange(r0+(r1-r0)*.34, r1-6, 8): X, Y = fila(r, am, am+(8 if i else 10), 5, .8); briznas(unary_union([Point(x, y).buffer(1.6) for x, y in zip(X, Y)]), .5, ('#b98a2e', '#dcb860', '#a87a2c'), (4, 8), 1.6) if len(X) else None
                for q, (d, e) in enumerate(((2.2, .5), (4.6, .78), (6.6, .5))): c = cosa(r0+(r1-r0)*e, am+d); c and gavilla(*c, r_(am+90)+RNG.uniform(-.5, .5))
            elif t == 'col':   # coles y lombardas por tramos
                for q, r in enumerate(F):
                    for n, (x, y) in enumerate(zip(*fila(r, a0, a1, 27, 1.5))): cu.repollo(x, y, RNG.uniform(11.5, 14.5), ('#a86ab0', '#5a7a68') if (q+n//9) % 3 == 1 else ('#9cd062', '#5a9a40'))
                if c := cosa(r1+8, (a0+a1)/2+4): cesto(*c, ['#9cd062', '#7fb84c', '#a86ab0'])
            elif t == 'girasol':   # girasoles grandes, cada uno mirando un poco distinto
                for q, r in enumerate(F):
                    X, Y = fila(r, a0, a1, 25, 2.5); matas(np.repeat(X, 4)+NR.normal(0, 6, len(X)*4), np.repeat(Y, 4)+NR.normal(0, 6, len(X)*4), 11.5, ['#3f8038', '#569a44', '#6fae50'], None, 6)
                    for x, y in zip(X, Y): b = RNG.uniform(10.5, 13.5); cu.girasol(x+RNG.uniform(-3, 3), y+RNG.uniform(-3, 3), b, gz(x, y))
            elif t == 'calabaza':   # calabazas entre hojas anchas y zarcillos
                for q, r in enumerate(F):
                    X, Y = fila(r, a0, a1, 12, 6); matas(X, Y, 13.5, ['#3f8038', '#569a44', '#74b456'], ['#ffc53d', '#ffe27a'] if q == 1 else None, 5, 2, 1)
                    for x, y in zip(*fila(r, a0, a1, 52, 5)): cu.calabaza(x, y, RNG.uniform(11, 16.5))
                if c := cosa(r1+8, (a0+a1)/2-5): cesto(*c, ['#e8791e', '#f08e2a'], 1.05)
            elif t == 'tomate':   # tomateras con cañas cruzadas
                for q, r in enumerate(F):
                    for x, y in zip(*fila(r, a0, a1, 36, 1.5)):
                        z = gz(x, y); [cl([(x+c_*11, y+d*9, z), (x-c_*2, y-d*2, z+36)], 1.2, '#d8b878', n=6) for c_ in (-1, 1) for d in (-1, 1)]; matas(NR.normal(x, 7, 22), NR.normal(y, 7, 22), 9.5, ['#3a7a34', '#4e9440', '#6aac4c'], None, 6, alto=1.5); [el(x+RNG.uniform(-11, 11), y+RNG.uniform(-11, 11), z+22, 4.4, 4.4, 4, pick(['#e23a24', '#e8502a', '#f0b02a'], .04)) for _ in range(6)]
                if c := cosa(r1+8, (a0+a1)/2+3): cesto(*c, ['#e23a24', '#e8502a', '#f08a2a'])
            elif t == 'fresa':   # fresas sobre paja
                for q, r in enumerate(F):
                    X, Y = np.concatenate([np.array(fila(r+d, a0, a1, 5, 2)) for d in (-9, 9)], 1); cu.hebras(X, Y, np.full(len(X), 3.), NR.uniform(0, 3, len(X)), 15, 1.1, cu.PAJ); X, Y = fila(r, a0, a1, 14, 2.5); matas(X, Y, 11.5, ['#2f7a3a', '#4a9a44', '#7cc058'], ['#ffffff', '#fff6d8'], 9, 1, .8)
                    for x, y in zip(*fila(r, a0, a1, 6.5, 7)): el(x, y, gz(x, y)+9, 2.7, 2.7, 3, pick(['#e8243a', '#d81c30', '#ff5a5a'], .04))
                if c := cosa(r1+8, (a0+a1)/2-4): cesto(*c, ['#e8243a', '#d81c30', '#ff4a50'])
    seed(77)
    for a0, a1, k in CULT:
        for a in (a0+2.5, (a0+a1)/2, a1-2.5):   # mojones con farolillo en las lindes
            x, y = pol(1270, a)
            if LIB.disjoint(Point(x, y)) and 20 < x < 3180 and 20 < y < 3180: B(wood()).add(tr(cbox(7, 7, 40, 1.5), x, y), '#6b4526'); B(glow(5), True).add(tr(ball(4.5, 10), x, y, 43), '#ffd98a'); sol(x, y, 9); luz(x, y, 60, '255,205,130', .2)
    for R, a in [(1061, -110), (1061, -22), (1061, 67), (1061, 158)]:   # espantapájaros
        x, y = pol(R, a); B(wood()).add(tr(cbox(5, 5, 44, 1), x, y), '#6b4526'); B(wood(), True).add(tube([(x-27, y, 32), (x+27, y, 32)], 2.4, 6), '#8a5a2b'); B(cloth(), True).add(tr(lathe([(11, 14), (13, 26), (8, 38)], 12), x, y), pick(['#b5332f', '#3f6ea8'])); B(cloth(), True).add(tr(lathe([(21, 44), (19, 46), (9, 48), (8, 56), (1, 58)], 20), x, y), '#dcb24a'); sol(x, y, 13)
# ---------------------------------------------------------------- bosque
def bosque():
    PR = unary_union([v.buffer(96) for v in (SAL[0], SAL[180])]+[Point(a, b).buffer(q) for a, b, q in RIN]+[Point(*ANO).buffer(300), Point(*NAVE).buffer(330), Point(*GAB).buffer(290), Point(*LAGO).buffer(400)]+[v.buffer(52) for v in SAL.values()]); reg = sbox(50, 50, 3150, 3150).difference(circle(C, C, 1310, 120)).difference(PR); K = 'mtrg'
    for i, (x, y) in enumerate(dispersa(reg, 120, 98, 3)): n = float(fnoise(np.array([x]), np.array([y]), .0016, 9, 2)[0]); copa(x, y, RNG.uniform(52, 82), 'q' if i % 6 == 1 else 'h' if i % 7 == 3 else K[min(3, max(0, int(2+n*3.4)))] if RNG.random() < .8 else RNG.choice(K), i % 2, trunk='#5d4a5e')
    for c, (R, n) in {NAVE: (330, 9), GAB: (300, 14), ANO: (330, 8)}.items():   # orla de árboles alrededor de cada sitio
        for x, y in dispersa(Point(*c).buffer(R+90).difference(Point(*c).buffer(R-20)).intersection(sbox(50, 50, 3150, 3150)).difference(unary_union([v.buffer(56) for v in SAL.values()]+[circle(C, C, 1310, 120)]+[Point(a, b).buffer(q) for a, b, q in RIN])), n, 110, int(R)): copa(x, y, RNG.uniform(50, 74), RNG.choice(K), n % 2, trunk='#5d4a5e')
    R2 = reg.difference(unary_union([v.buffer(44) for v in SAL.values()]))
    for x, y in dispersa(R2, 90, 60, 5):   # helechos, bulbos que brillan y rocas
        k = RNG.random(); z = gz(x, y)
        if k < .4: X, Y = x+NR.normal(0, 22, 14), y+NR.normal(0, 18, 14); matas(X, Y, RNG.uniform(14, 20), *RNG.choice([(['#2f6f6a', '#4fa39a', '#7fd6c4'], None), (['#6a3f7a', '#9a63ad', '#c890d8'], None), (['#2f6b3f', '#4f9a54'], ['#ff9ad0', '#ffd0ea'])]), k=12, alto=.8)
        elif k < .7:
            c, rgb = RNG.choice([('#6ff0ff', '110,240,255'), ('#c68cff', '198,140,255'), ('#ff8fd0', '255,143,208')])
            for _ in range(6): a, d = RNG.uniform(0, TAU), RNG.uniform(6, 26); px, py = x+math.cos(a)*d, y+math.sin(a)*d; h = RNG.uniform(9, 20); B(leaf(), True).add(tube([(px, py, z-1), (px+3, py-3, z+h)], 1.4, 6), '#4f7f6a'); B(glow(2.2), True).add(tr(ball(RNG.uniform(3, 5.4), 12), px+3, py-3, z+h+2), c)
            lamp(x, y, z+30, c, 2.2, 10); luz(x, y, 90, rgb, .12)
        else: rocas([(x, y, RNG.uniform(13, 26)), (x+24, y+10, RNG.uniform(7, 12))], ['#8d8a9a', '#7a7788', '#a29fae'])
# ---------------------------------------------------------------- rincones del bosque de otro mundo
def el(x, y, z, a, b, c, col, m=None, rot=0, n=20): q = ball(1, n); B(m or gloss(), True).add(tr((q[0]*np.array([a, b, c]), q[1]), x, y, z, rot=rot), col)
def cl(P_, w, c, m=None, n=9, w1=None): B(m or wood(), True).add(tube(P_, w, n, w1) if w1 else tube(P_, w, n), c)
def pr(a, w, x=0, y=0): return x+math.cos(a)*w, y+math.sin(a)*w
def losas(x, y, w, n=1): cobbles(irreg(circle(x, y, w), -9, 8, n, 40), 32, -3, 5, ST_, gap=3)
def capsulas():   # siete cápsulas de sueño en corro alrededor de un núcleo de hielo; una está abierta y vacía
    seed(4001); x, y = CRI; me_ = mat('capsula', .3, noise=.05, coat=.6, ao=.5); slab(circle(x, y, 134, 60), -3, 4, '#5d6a80', metal(), 2); [B(metal()).add(prism(ang2(x, y, k, 8, 52, 128), 4, 6, .8), ['#6f7d96', '#66748c'][k % 2]) for k in range(8)]; slab(circle(x, y, 134, 60).difference(circle(x, y, 129, 60)), 4, 7, '#ffb84a', gloss(), .8)
    for k in range(7):
        a = k*TAU/7+.3; X, Y = pr(a, 92, x, y); ab = k == 2
        def cap():
            B(me_).add(prism(rrect(-37, -20, 37, 20, 17), 0, 15, 5), '#e8edf4'); B(metal()).add(prism(rrect(-32, -15, 32, 15, 13), 14, 16, 1), '#2a3346')
            if ab: el(0, 0, 13, 25, 11, 3, '#dfe6f2', cloth()); el(-18, 0, 16, 8, 9, 3, '#f6f8fc', cloth()); B(glass('#a8e8ff'), True).add(tr(tr((ball(1, 24, True)[0]*np.array([31, 15, 11]), ball(1, 24, True)[1]), tilt=('X', 1.1)), 0, 25, 8), '#a8e8ff')
            else: el(0, 0, 14, 22, 9, 6, '#5f7fb0', cloth()); el(-20, 0, 17, 7, 6.4, 6, '#e8c0a0', cloth()); el(-23, 0, 18.6, 6, 7, 5, ['#4a3426', '#c98a3a', '#2a2430', '#a8482a', '#e8d8b8', '#5a3a6a', '#3a3a44'][k], cloth()); B(mat('hielo_c', .08, coat=1, spec=.7, emit=0, trans=.0, ao=0), True).add(tr((ball(1, 24, True)[0]*np.array([33, 16, 13]), ball(1, 24, True)[1]), 0, 0, 15), '#8fd8f0') if 0 else None; [cl([(-32*q, -15.4*math.sqrt(max(0, 1-(q)**2))*w, 16) for w in (-1, 1)] if 0 else [(q, -15, 16), (q, 0, 26), (q, 15, 16)], 1.3, '#dff6ff', gloss()) for q in (-8, 12, 26)]
            [el(q, 21, 9, 2.4, 1.6, 2.4, ['#6dffb0', '#6dffb0', '#ff6a5a' if ab else '#6dffb0'][j], glow(3), n=8) for j, q in enumerate((-12, 0, 12))]
        grupo(cap, X, Y, 6, a+math.pi, 1.05); solcaja(X, Y, 80, 44, a, 6); cl(cur([(*pr(a, 52, x, y), 8), (*pr(a+.12, 44, x, y), 10), (*pr(a, 30, x, y), 12)]), 3, '#2a3346', cloth()); luz(X, Y, 80, '130,225,255', .18)
    B(metal(), True).add(tr(lathe([(32, 0), (30, 12), (20, 16), (.3, 16)], 28), x, y, 4), '#3a465c'); [B(glow(.45)).add(tr(tr(prism([pr(u, 7*q) for u in np.arange(6)*TAU/6], 0, 30*q, 2), tilt=('X', t)), x+a, y+b, 17), '#8fe8ff') for a, b, q, t in ((0, 0, 1.3, .1), (11, 5, .8, -.4), (-10, 6, .9, .5), (3, -12, .7, .3))]; sol(x, y, 30); luz(x, y, 190, '120,220,255', .3); lamp(x, y, 60, '#8fe0ff', 3, 10); DATA['cripto'] = [x, y]
def ang2(x, y, k, n, w0, w1): return sector(x, y, w0, w1, k*TAU/n+.02, (k+1)*TAU/n-.02)
def corazon():   # el árbol corazón: tocón inmenso de anillos que laten, raíces vivas, velas y ofrendas
    seed(4002); x, y = ARB; co = mat('cortezal', .85, noise=.34, nscale=5, bump=.9, bscale=16, ao=.8); B(co, True).add(tr(lathe([(80, -4), (62, 14), (56, 40), (58, 46), (54, 47)], 40), x, y), '#5a4668')
    for i in range(11): a = i*TAU/11+RNG.uniform(-.12, .12); L = RNG.uniform(112, 156); w = RNG.uniform(-.3, .3); P_ = [(*pr(a, 50, x, y), 26), (*pr(a+w*.3, L*.72, x, y), 13), (*pr(a+w, L, x, y), -4)]; cl(cur(P_), 15, '#54405f', co, 10, 3); cl(cur([(p[0], p[1], p[2]+13-j*4.5) for j, p in enumerate(P_)]), 1.5, '#ff9ae0', glow(1.8), 6); [sol(*pr(a+w*.2, q, x, y), 13) for q in (70, 92)]
    for j, (w, c) in enumerate(((54, '#c9a0d8'), (45, '#e0bce8'), (37, '#b98ac8'), (28, '#e8c8f0'), (19, '#c79ad6'), (10, '#ffd0f4'))): B(wood()).add(tr(cyl(w, 1.2, 44, .2), x, y, 46+j*.5), c)
    [B(glow(1.6), True).add(tr(torus(w, 1.1, 50, 6), x, y, 47.6+j*.5), '#ff8ae0') for j, w in enumerate((49.5, 32.5, 14.5))]; sol(x, y, 62); luz(x, y, 210, '255,140,220', .26); lamp(x, y, 90, '#ff9ae0', 4, 12); DATA['corazon'] = [x, y]
    for i in range(9): a = i*TAU/9+.17; X, Y = pr(a, 122+(i % 3)*13, x, y); h = RNG.uniform(8, 16); B(cloth(), True).add(tr(cyl(4.6, h, 12, 1), X, Y, 0), '#f6ecd8'); el(X, Y, h+5, 2, 2, 4.6, '#ffd98a', glow(4), n=8); luz(X, Y, 60, '255,210,140', .25); DATA['fuego'].append([round(X), round(Y), 3])
    for a, c in ((.55, '#e0a03a'), (2.5, '#3f9c94'), (4.6, '#c0453a')): X, Y = pr(a, 148, x, y); B(cloth(), True).add(tr(lathe([(8, 0), (15, 8), (17, 12), (13, 11), (.3, 5)], 24), X, Y, 1), c); [el(X+u, Y+v, 12, 4.6, 4.6, 4.6, q) for u, v, q in ((-5, 2, '#ff8a5a'), (5, 3, '#ffd35c'), (0, -5, '#c890d8'))]; sol(X, Y, 14)
def dossoles():   # reloj de los dos soles: disco de piedra con dos agujas, marcas doradas y las órbitas de los soles
    seed(4003); x, y = REL; slab(circle(x, y, 136, 90), -3, 5, '#a89a86', stone(), 2); ringstones(x, y, 104, 134, 26, 3, 6, ST_, b=2); slab(circle(x, y, 102, 80), 3, 8, '#2b3164', gloss(), .8); [B(gold(), True).add(tr(torus(w, 2.2, 70, 7), x, y, 8.4), '#e8b84a') for w in (101, 72, 44)]; slab(circle(x, y, 42, 60), 6, 9.4, '#e8dcc4', stone(), 1)
    for k in range(24): a = k*TAU/24; g = k % 6 == 0; p = pr(a, 86, x, y); B(gold()).add(tr(prism(star(0, 0, 9, 4, 4 if k % 3 else 8), 0, 1.6, .3) if k % 3 == 0 else cbox(9, 2.6, 1.6, .4), *p, 8, rot=a), '#ffd35c' if g else '#e8b84a')
    for i in range(46): p = pr(RNG.uniform(0, TAU), RNG.uniform(47, 100), x, y); B(glow(2)).add(tr(prism(star(0, 0, RNG.uniform(1.3, 2.6), .8, 4), 0, .5, .1), *p, 8.2), '#cfe0ff')
    for a, h, c, w in ((-2.2, 54, '#e8b84a', 1), (-.55, 34, '#ff8a5a', .8)): V = np.array([(*pr(a, 36*w), 0), (*pr(a+math.pi, 30*w), 0), (*pr(a+math.pi, 26*w), h)]); n_ = np.array([-math.sin(a)*2.6, math.cos(a)*2.6, 0]); B(gold()).add((np.vstack([V-n_, V+n_])+[x, y, 9], [[0, 1, 2], [5, 4, 3], [0, 3, 4, 1], [1, 4, 5, 2], [2, 5, 3, 0]]), c)
    sol(x, y, 28); DATA['soles'] = [x, y]
    for k in range(4): a = k*math.pi/2+.79; X, Y = pr(a, 150, x, y); B(stone(), True).add(tr(lathe([(17, 0), (15, 8), (10, 11), (10, 40), (15, 44), (15, 48), (.3, 48)], 22), X, Y), '#cbbda3'); el(X, Y, 58, 11, 11, 11, ['#ffcf5a', '#ff8a5a'][k % 2], glow(1.6)); sol(X, Y, 17); luz(X, Y, 90, ['255,215,130', '255,150,110'][k % 2], .25)
def motovo(x, y, a, c, k=1.02):   # moto voladora: morro en cuña, dos toberas anulares, sillín, manillar y aletas
    ch = mat('chapa_m', .3, noise=.06, coat=.7, ao=.5)
    def en():
        B(ch).add(prism(Polygon([(52, 0), (34, 11), (6, 13), (-22, 9), (-40, 13), (-46, 8), (-46, -8), (-40, -13), (-22, -9), (6, -13), (34, -11)]).buffer(2), 12, 25, 5), c); B(ch).add(prism(Polygon([(47, 0), (32, 5), (12, 6), (12, -6), (32, -5)]), 24, 29, 2), '#fff4e0'); el(20, 0, 29, 12, 7, 6, '#2a3a5a')
        B(cloth()).add(prism(rrect(-30, -7, 6, 7, 6), 24, 31, 3), '#2a2320'); cl([(12, -17, 32), (9, -6, 31), (9, 6, 31), (12, 17, 32)], 2, '#c8ced6', metal()); [el(12.6, s_*18, 32, 2.6, 4, 2.6, '#23212a') for s_ in (-1, 1)]; el(50, 0, 21, 4, 5, 3.4, '#fff0c0', glow(3.4))
        for q in (30, -34):
            for s_ in (-1, 1): X, Y = q, s_*23; B(ch, True).add(tr(torus(11, 4, 30, 9), X, Y, 15), '#e8edf4'); B(metal(), True).add(tr(cyl(9.4, 3, 24, .6), X, Y, 11), '#23303f'); el(X, Y, 14, 3.4, 3.4, 3, c); [B(metal()).add(tr(cbox(16, 2, 1.4, .4), X, Y, 14, rot=j*TAU/6+q), '#8f9ab0') for j in range(3)]; cl([(q, s_*10, 18), (q, s_*13, 17)], 4, '#5a6270', metal())
        [B(ch).add(prism(Polygon([(-38, s_*8), (-60, s_*17), (-62, s_*13), (-46, s_*4)]), 18, 21, .8), c) for s_ in (-1, 1)]; [el(-48, s_*5, 18, 3, 3.4, 3.4, '#7fe8ff', glow(2.6)) for s_ in (-1, 1)]
    grupo(en, x, y, gz(x, y)+7, a, k); solcaja(x, y, 104*k, 56*k, a)
def pista():   # pista de las motos voladoras: hexágono con luces, dos motos, bidones, caja de herramientas y manga de viento
    seed(4004); x, y = MOT; h = Polygon([pr(k*TAU/6, 116, x, y) for k in range(6)]); slab(h.buffer(9, join_style=2), -3, 4, '#3a4152', metal(), 2); slab(h, 3, 6.4, '#5d6880', metal(), 1); [B(metal()).add(prism(Polygon([(x, y), pr(k*TAU/6+.03, 108, x, y), pr((k+1)*TAU/6-.03, 108, x, y)]).difference(circle(x, y, 46)), 6, 7.4, .6), ['#66728a', '#727f98'][k % 2]) for k in range(6)]; slab(circle(x, y, 27, 50).difference(circle(x, y, 22.6, 50)), 6, 8.4, '#ffc23a', gloss(), .5); slab(unary_union([sbox(x-10, y-13, x-5, y+13), sbox(x+5, y-13, x+10, y+13), sbox(x-6, y-2.6, x+6, y+2.6)]), 6, 8.4, '#ffc23a', gloss(), .5)
    [el(*pr(k*TAU/12+.26, 107 if k % 2 else 101, x, y), 8, 3.4, 3.4, 2.6, '#6ff0ff' if k % 2 else '#ffb84a', glow(3), n=9) for k in range(12)]; [luz(*pr(k*TAU/6, 104, x, y), 60, '120,230,255', .22) for k in range(6)]
    motovo(x-54, y+4, -1.15, '#ff7a3a', .74); motovo(x+54, y-4, 1.99, '#3fb0a8', .74); [barril(x+a, y+b, 13) for a, b in ((118, 78), (138, 56))]; caja(x+112, y+108, 28, .3); B(metal()).add(tr(cbox(44, 22, 20, 3), x-116, y-92, 0, rot=.5), '#d8433f'); solcaja(x-116, y-92, 46, 24, .5)
    X, Y = x-34, y+140; B(metal(), True).add(tr(cyl(3, 78, 10), X, Y), '#c8ced6'); [B(cloth(), True).add(tr(tr(lathe([(11-k*1.4, 0), (9.6-k*1.4, 15)], 18, False), tilt=('Y', math.pi/2)), X+6+k*15, Y+k*1.4, 74-k*1.6), ['#ff7a3a', '#fff4e0'][k % 2]) for k in range(5)]; sol(X, Y, 9)
def portal():   # portal en ruinas: arco de piedra tumbado con runas vivas, columnas partidas, musgo y escalones
    seed(4005); x, y = RUI; losas(x, y, 128, 5); PI2 = ['#8d8a9a', '#7a7788', '#a29fae']; slab(circle(x, y, 62, 60), 3, 7, '#1c2a44', gloss(), .6)
    for k in range(15):
        if k in (4, 9): continue
        a = k*TAU/15; q = sector(x, y, 62, 93, a+.015, a+TAU/15-.015); B(stone()).add(prism(q, 2, 24+(k % 3)*3, 3), pick(PI2, .08)); p = pr(a+TAU/30, 78, x, y); B(glow(2.2)).add(tr(prism([Polygon([(-5, -7), (5, -7), (0, 7)]), star(0, 0, 8, 3, 4), circle(0, 0, 5.4, 6), Polygon([(-7, -2), (7, -2), (7, 2), (-7, 2)]), Polygon([(-6, -6), (-2, -6), (6, 6), (2, 6)])][k % 5], 0, 1.6, .2), *p, 25+(k % 3)*3, rot=a), '#7fffe0'); sol(*p, 18)
    [B(stone(), True).add(tr(rock(w, .7), *pr(a, d, x, y), 5), pick(PI2)) for a, d, w in ((1.9, 84, 13), (2.15, 100, 9), (3.98, 80, 12), (4.2, 98, 10), (1.6, 112, 7))]
    for a, h in ((-.9, 62), (.75, 20), (2.5, 44), (3.6, 30)): X, Y = pr(a, 132, x, y); [B(stone(), True).add(tr(cyl(18-(j % 2), 14, 14, 2), X+RNG.uniform(-1, 1), Y, j*13), pick(PI2)) for j in range(max(1, h//13))]; B(stone()).add(tr(cbox(44, 44, 7, 2), X, Y, -2, rot=a), pick(PI2)); sol(X, Y, 21); matas(np.array([X+16]), np.array([Y+14]), 13, ['#2f6f6a', '#4fa39a', '#7fd6c4'], k=11)
    X, Y = pr(.2, 118, x, y); B(stone(), True).add(tr(tr(cyl(16, 70, 14, 2), tilt=('X', 1.571)), X, Y+30, 15, rot=.4), pick(PI2)); solcaja(X, Y, 34, 76, .4)
    [el(*pr(RNG.uniform(0, 6.3), RNG.uniform(64, 128), x, y), 6, RNG.uniform(8, 17), RNG.uniform(7, 12), 4, pick(['#3f7f5a', '#5f9a5a', '#7a6aa6']), leaf(), RNG.uniform(0, 3), 12) for _ in range(22)]; luz(x, y, 170, '120,255,225', .28); DATA['portal'] = [x, y]
def termas():   # termas en terrazas: ocho pozas de colores con borde de travertino, toallas, faroles y un puentecillo
    seed(4006); x, y = TER; tv = mat('travertino', .75, noise=.24, nscale=5, bump=.6, bscale=18, ao=.7); DATA['termas'] = []
    for k, (a, b, w, h, c) in enumerate(((0, -14, 56, 26, '#3fd8e0'), (-84, -52, 38, 17, '#5fa8ff'), (82, -58, 42, 15, '#b07aff'), (-86, 46, 40, 10, '#ff8fc8'), (78, 50, 44, 11, '#ffc05a'), (-4, 82, 42, 9, '#6fe08a'), (4, -112, 34, 12, '#ff8a7a'))):
        q = irreg(circle(x+a, y+b, w), -6, 7, k+3, 26); B(tv).add(prism(q, -4, h, 5), pick(['#f0e2cc', '#e6d4ba', '#f6ead8'])); [B(tv).add(prism(irreg(circle(x+a, y+b, w+5+j*6), -5, 6, k+20+j, 26), -4, h-5-j*6, 3), pick(['#e0cbae', '#d2b896', '#c8a884'])) for j in range(max(1, int(h//7)))]; poza_(q.buffer(-6), h+.4, c, k); luz(x+a, y+b, w*1.7, '%d,%d,%d' % tuple(int(int(c[i:i+2], 16)) for i in (1, 3, 5)), .16); DATA['termas'].append([round(x+a), round(y+b), round(w-9), c])
    [sol(x+a, y+b, w) for a, b, w in ((0, -14, 46), (-84, -52, 28), (82, -58, 32))]
    for a, b, q, c in ((-140, -4, .3, '#ff8a7a'), (146, 0, -.4, '#3f9c94'), (-52, 132, .1, '#ffd35c')): rug(shapely.affinity.rotate(sbox(x+a-13, y+b-24, x+a+13, y+b+24), math.degrees(q)), 4, c, '#fff4e0', 4, 3)
    [poste(x+a, y+b, 56) for a, b in ((-44, -84), (128, 106), (-138, 98))]; el(x+20, y+134, 6, 9, 9, 7, '#fff4e0', cloth()); [el(x+32+j*3, y+128+j*6, 3, 6, 3, 2, '#c98a4a') for j in range(2)]
def antenas():   # escucha del cielo: tres parabólicas, una sonda caída, consola con pantalla y cables
    seed(4007); x, y = SON; losas(x+4, y+18, 92, 9)
    for a, b, w, t, c in ((-92, -44, 62, -.5, '#e8edf4'), (54, -72, 48, .5, '#e8edf4'), (108, 34, 36, .2, '#ffb84a')):
        X, Y = x+a, y+b
        def pla(): B(metal(), True).add(tr(lathe([(.3, 6), (w*.3, 7.6), (w*.62, 13), (w*.88, 22), (w, 29), (w+2, 27), (w*.86, 18), (w*.6, 9), (.3, 1)], 48)), c); [cl([(*pr(k*TAU/12, w*.12), 8), (*pr(k*TAU/12, w*.62), 14), (*pr(k*TAU/12, w*.96), 28.6)], .8, '#a8b2c4', metal(), 5) for k in range(12)]; [B(metal(), True).add(tr(torus(w*q, .7, 44, 5), 0, 0, h), '#a8b2c4') for q, h in ((.4, 10), (.72, 17))]; [cl([(*pr(k*TAU/3, w*.7), 17), (0, 0, w*.8)], 1.5, '#5a6270', metal()) for k in range(3)]; el(0, 0, w*.8, 5, 5, 6, '#ff6a5a', glow(2.4))
        B(metal(), True).add(tr(lathe([(w*.4, 0), (w*.36, 7), (w*.16, 11), (w*.14, 24), (.3, 24)], 24), X, Y), '#5a6270'); inclina(pla, X, Y, 24, t); sol(X, Y, w*.74); luz(X, Y, w*1.5, '255,150,130', .1)
    def sonda(): B(gold(), True).add(tr(cbox(44, 40, 34, 5), 0, 0, 4), '#e8b84a'); [B(gloss()).add(tr(tr(cbox(58, 34, 2.4, .8), tilt=('X', s_*.12)), s_*54, 0, 20), '#27407a') for s_ in (-1, 1)]; [B(metal()).add(tr(cbox(1.4, 33, 1, .2), s_*(32+k*11), 0, 23), '#a8c0f0') for s_ in (-1, 1) for k in range(5)]; el(0, 0, 41, 12, 12, 8, '#e8edf4', metal()); cl([(0, 0, 44), (6, -8, 70)], 1.4, '#c8ced6', metal())
    B(soil(), True).add(tr(lathe([(66, -2), (58, 9), (44, 4), (30, -4), (.4, -4)], 40), x-70, y+92, 1), '#5f4a44'); grupo(sonda, x-70, y+92, -2, .55); solcaja(x-70, y+92, 130, 44, .55)
    X, Y = x+28, y+52; B(metal()).add(tr(cbox(70, 26, 26, 4), X, Y), '#4a566e'); B(glow(1.1)).add(tr(tr(cbox(42, 17, 1.6, .5), tilt=('X', .25)), X-6, Y-1, 27), '#6dffb0'); [el(X+24, Y-6+k*6, 28, 2.4, 2.4, 1.6, c, glow(2), n=8) for k, c in enumerate(('#ff6a5a', '#ffd35c', '#6dffb0'))]; solcaja(X, Y, 72, 28); luz(X, Y, 90, '110,255,180', .2); DATA['consola'] = [X-6, Y]; [cl(cur([(X-30, Y+8, 4), (X+a*.5-20, Y+b*.5+20, 3), (x+c_, y+d_, 4)]), 2, '#2a3040', cloth(), 6) for a, b, c_, d_ in ((-90, -40, -86, -18), (30, -90, 52, -44), (70, 0, 92, 40))]
def nido():   # claro de los ciervos lunares: nido de hierba plateada, cría dormida, sal de roca, abrevadero y flores que brillan
    seed(4008); x, y = NID; B(straw(), True).add(tr(torus(66, 17, 60, 10, .62), x, y, 4), '#8f86b8'); slab(circle(x, y, 60, 50), 0, 4, '#6f689c', straw(), 1)
    for k in range(260): a = RNG.uniform(0, TAU); w = RNG.uniform(50, 84); t = a+1.57+RNG.uniform(-.5, .5); p = pr(a, w, x, y); z = 15-abs(w-66)*.5; L = RNG.uniform(9, 17); cl([(p[0]-math.cos(t)*L, p[1]-math.sin(t)*L, z), (p[0], p[1], z+RNG.uniform(2, 5)), (p[0]+math.cos(t)*L, p[1]+math.sin(t)*L, z)], 1.1, pick(['#b8b0dc', '#9a92c4', '#d0caec', '#7f78ac']), straw(), 4)
    def cria(q=1): c = '#5a68a8'; el(0, 0, 10, 24, 17, 11, c, cloth()); el(-22, 6, 9, 9, 8, 7, c, cloth()); cl(cur([(14, 4, 14), (22, 18, 12), (10, 26, 9)]), 7, c, cloth(), 12, 6); el(2, 27, 10, 11, 7.6, 7, '#6a78b8', cloth(), .2); el(-7, 26, 9, 4, 4, 3.6, '#c8d0f0', cloth()); [el(11+j*2, 27+s_*8, 13, 6, 3.4, 2, '#7f8cc8', cloth(), .9*s_) for j, s_ in ((0, -1), (0, 1))]; [el(RNG.uniform(-14, 14), RNG.uniform(-10, 9), 20.4-RNG.uniform(0, 1.4), 2.2, 2, 1, '#e8f4ff', glow(1.2), n=8) for _ in range(9)]; el(-24, -4, 11, 5, 4, 4, '#e8f0ff', cloth())
    grupo(cria, x-16, y-6, 4, .3, 1.1); grupo(cria, x+26, y+16, 4, 2.4, .95); sol(x, y, 40); DATA['cria'] = [x-14, y+22]
    for a, b, q in ((104, -58, 1.), (126, -40, .7), (108, -28, .6)): B(glow(.35)).add(tr(prism(irreg(circle(0, 0, 20*q), -3, 4, 5, 7), 0, 30*q, 5), x+a, y+b, 0), '#ffc8dc'); sol(x+a, y+b, 18*q)
    q = irreg(circle(x-114, y-46, 36), -5, 6, 11, 22); slab(q.buffer(9), -3, 6, '#7a7788', stone(), 3); slab(q, 5, 7, '#5fc8e8', gloss(), .4); sol(x-114, y-46, 36); luz(x-114, y-46, 90, '130,220,255', .16)
    for _ in range(26): a = RNG.uniform(0, TAU); p = pr(a, RNG.uniform(98, 156), x, y); c, h = RNG.choice([('#6ff0ff', 14), ('#c68cff', 18), ('#ffd0ea', 11)]); cl([(*p, -1), (p[0]+2, p[1]-3, h)], 1.3, '#4f7f6a', leaf(), 6); [el(p[0]+2+math.cos(u)*4, p[1]-3+math.sin(u)*4, h+2, 3.4, 2, 1.4, c, glow(1.3), u, 8) for u in np.arange(5)*TAU/5]
def rincones(): capsulas(); corazon(); dossoles(); pista(); portal(); termas(); antenas(); nido()
# ---------------------------------------------------------------- carguero estrellado
def chapas(reg, pal):   # planchas de fuselaje de varios tamaños, con remaches, juntas y quemaduras
    x0, y0, x1, y1 = reg.bounds; xs = [x0]
    while xs[-1] < x1: xs.append(xs[-1]+RNG.choice([46, 62, 84]))
    for a, b in zip(xs, xs[1:]):
        ys = sorted([y0, y1]+RNG.sample([-26, -10, 12, 28], 2))
        for c, d in zip(ys, ys[1:]):
            for g in polys(sbox(a+.8, c+.8, b-.8, d-.8).intersection(reg)):
                if g.area < 60: continue
                z = 61+RNG.uniform(0, 3); q = np.clip((g.centroid.x-x0)/(x1-x0)*1.6+RNG.uniform(-.1, .25), 0, 1); B(metal()).add(prism(g, 54, z, 1.6), mix('#5b4a44', RNG.choice(pal), .25+.75*float(q))); R_ = g.buffer(-4.5)
                if not R_.is_empty and R_.geom_type == 'Polygon': [B(metal(), True).add(tr(ball(1.1, 6, True), p.x, p.y, z-.2), '#7d8492') for p in [R_.exterior.interpolate(t) for t in np.arange(0, R_.exterior.length, 11)]]
def nave():
    x, y = NAVE; q = -.62; pal = ['#c9cdd6', '#b6bbc6', '#dadde4']; B(soil()).add(drapa(Point(x+20, y+20).buffer(190), '#3a3330')[0], '#3a3330') if False else None
    def en():
        casco = Polygon([(-190, -46), (-150, -66), (90, -66), (170, -34), (204, 0), (170, 34), (90, 66), (-150, 66), (-190, 46)]); slab(casco, 14, 46, '#8d93a1', metal(), b=8); slab(casco.buffer(-16), 44, 62, '#a9aebb', metal(), b=7)
        for s in (-1, 1):   # alas y motores
            slab(Polygon([(-120, s*60), (30, s*60), (-40, s*128), (-140, s*128)]).buffer(3), 20, 34, '#9ba1ae', metal(), b=4); slab(Polygon([(-108, s*76), (0, s*76), (-46, s*118), (-124, s*118)]), 33, 37, '#c4682f', metal(), b=1)
            for ex in (-150, -92): B(metal(), True).add(tr(lathe([(17, 0), (20, 10), (20, 52), (15, 60)], 24, False), 0, 0, 0, tilt=('Y', -math.pi/2)) if False else tr(cyl(19, 34, 24, 4), ex, s*100, 18), '#6d7482'); B(metal(), True).add(tr(torus(15, 3), ex, s*100, 52), '#3e4452'); B(glow(2), True).add(tr(cyl(11, 2, 20, .5), ex, s*100, 48), '#ffab5a')
        chapas(casco.buffer(-20), pal); slab(sbox(-150, -9, 60, 9), 62, 68, '#6d7482', metal(), b=2); [slab(sbox(-140+i*28, -26, -122+i*28, 26), 62, 66, '#5b6170', metal(), b=1.5) for i in range(6)]
        slab(Polygon([(96, -30), (142, -20), (160, 0), (142, 20), (96, 30)]), 60, 72, '#1c2a44', gloss(), b=5); [B(metal()).add(tr(cbox(4, 60, 14, 1), 108+i*20, 0, 60), '#b6bbc6') for i in range(2)]
        words('AURORA IX', -46, 45, 21, 64, 1.5, '#c4682f', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'); [B(glow(6)).add(tr(cbox(6, 6, 3, 1), a, b, 66), c) for a, b, c in [(-176, -30, '#ff5a4a'), (-176, 30, '#6fff9a'), (70, -52, '#ffd98a'), (70, 52, '#ffd98a')]]
        slab(Polygon([(-262, -28), (-186, -28), (-186, 28), (-262, 28)]), -2, 6, '#7c8290', metal(), b=2); [B(metal()).add(tr(cbox(5, 50, 3, .6), -254+i*15, 0, 6), '#4b515e') for i in range(5)]   # rampa
    grupo(en, x, y, gz(x, y), q); c, s = math.cos(q), math.sin(q); en2 = lambda a, b: (x+a*c-b*s, y+a*s+b*c); solcaja(*en2(0, 0), 370, 128, q); [solcaja(*en2(-90, b), 110, 58, q) for b in (-98, 98)]; lamp(*en2(-215, 0), 60, '#ffd98a', 8); luz(*en2(-215, 0), 150, '255,214,150', .1)
    for a, b, k in [(-250, 80, 0), (-222, 96, 1), (-262, -70, 0), (-60, 186, 1), (-28, 192, 0), (60, 150, 1)]: px, py = en2(a, b); (B(metal()).add(tr(cbox(36, 26, 22, 3), px, py, gz(px, py), rot=q+a), pick(['#c4682f', '#6d7482', '#4f7a86'])), sol(px, py, 19)) if k == 0 else (B(metal(), True).add(tr(cyl(13, 32, 20, 3), px, py, gz(px, py)), pick(['#c4682f', '#8d93a1'])), sol(px, py, 14))
    for i in range(26): a = RNG.uniform(0, TAU); d = RNG.uniform(150, 260); px, py = x+math.cos(a)*d, y+math.sin(a)*d; B(stone()).add(tr(rock(RNG.uniform(4, 10), .6), px, py, gz(px, py)), pick(['#4a4348', '#5d555a']))
# ---------------------------------------------------------------- campamento nómada
def moto(x, y, a, c):
    def en():
        for q in (-19, 19): B(soil(), True).add(tr(tr(torus(8.5, 4, 24, 8), 0, 0, 0, tilt=('X', math.pi/2)), q, 0, 11), '#23212a')
        B(metal(), True).add(tube([(-16, 0, 15), (-4, 0, 22), (10, 0, 23), (19, 0, 13)], 5, 10, 3), c); B(cloth()).add(tr(cbox(20, 9, 5, 2), -8, 0, 24), '#2a2320'); B(metal(), True).add(tube([(13, -11, 28), (10, 0, 26), (13, 11, 28)], 1.6, 6), '#aab0bb'); B(glow(4), True).add(tr(ball(3, 8), 18, 0, 23), '#fff0c0')
    grupo(en, x, y, gz(x, y), a); sol(x, y, 20)
def nomadas():
    x, y = GAB; fogata(x, y, 24)
    for i, (a, d, w, h, c) in enumerate([(200, 150, 104, 82, '#7a8a5a'), (262, 165, 96, 78, '#b5793f'), (352, 172, 104, 84, '#6f5a86'), (150, 170, 92, 74, '#9a4a3f'), (92, 165, 100, 80, '#4f7a78')]): px, py = x+math.cos(r_(a))*d, y+math.sin(r_(a))*d; tienda(px, py, w, h, r_(a)+math.pi, c, '#dccfae', 48, tipo=('lisa', 'cob', 'cono', 'lisa', 'cono')[i]); luz(px, py, 80, '255,190,110', .25)
    for a in (20, 100, 160, 240, 300): px, py = x+math.cos(r_(a))*66, y+math.sin(r_(a))*66; z = gz(px, py); B(wood(), True).add(tr(tube([(0, -22, 8), (0, 22, 8)], 8.5, 12), px, py, z, rot=r_(a)), pick(['#8a5a34', '#74492a'])); solcaja(px, py, 17, 44, r_(a), 0)
    moto(x+138, y+34, .5, '#b5402f'); moto(x+150, y+74, .8, '#3f5a78'); [caja(x+a, y+b, 28, a) for a, b in [(-20, 118), (14, 124), (110, -120)]]; barril(x+60, y+132); pts = [(x-120, y-120), (x+30, y-190), (x+190, y-60), (x+120, y+140), (x-70, y+165), (x-190, y+30)]; [poste(*p, h=54) for p in pts]; [guirnalda(*pts[i], *pts[(i+1) % 6], z=50, n=11, caida=18) for i in range(6)]
def jitc(c): return '#%02x%02x%02x' % tuple(min(255, int(int(c[i:i+2], 16)*1.35+18)) for i in (1, 3, 5))
# ---------------------------------------------------------------- vórtice
def vortice():
    x, y = ANO; n, m = 120, 26; V, F, Cc = [], [], []
    for j in range(m):
        t = j/(m-1); R0 = 6+92*t
        for i in range(n): a = i*TAU/n; R = R0*(1+t*t*(.07*math.sin(a*5+1)+.05*math.sin(a*8+2.2)+.03*math.sin(a*17))); b = .5+.5*math.sin(a*4-math.log(R/6)*4.2); V.append((x+math.cos(a)*R, y+math.sin(a)*R, -31+b*5*(1-t)+t*2)); Cc.append((lin('#0c5a40')*(1-b)+lin('#5dffb0')*b)*(1.5-t*1.15))
    for j in range(m-1): F += [[j*n+i, (j+1)*n+i, (j+1)*n+(i+1) % n, j*n+(i+1) % n][::-1] for i in range(n)]
    B(mat('anomalia', .3, noise=.2, nscale=5, ao=0, emit=1.5), True).add((np.array(V), F), np.array(Cc)); lamp(x, y, 40, '#4dffa8', 60, 40); luz(x, y, 330, '80,255,170', .2); [DATA['agua'].append([round(x+math.cos(i*TAU/9)*58), round(y+math.sin(i*TAU/9)*58), 26]) for i in range(9)]; DATA['agua'].append([x, y, 44])
    for i in range(58): a = i*TAU/58+RNG.uniform(-.05, .05); d = 103+7*math.sin(a*5+1)+RNG.uniform(-6, 9); s_ = RNG.uniform(7, 17); B(stone()).add(tr(rock(s_, .7), x+math.cos(a)*d, y+math.sin(a)*d, gz(x+math.cos(a)*d, y+math.sin(a)*d)-3), pick(['#33423f', '#445451', '#27332f', '#566663'], .07))   # borde roto
    for i in range(9):   # menhires con runas verdes
        a = i*TAU/9+.2; px, py = x+math.cos(a)*176, y+math.sin(a)*176; z = gz(px, py); h = RNG.uniform(56, 84); g = lathe([(17, -6), (18, h*.35), (13, h*.85), (5, h)], 6); B(stone()).add(tr(g, px, py, z, rot=a, tilt=('Y', -.16)), pick(['#5b6468', '#4b5458', '#6d767a'])); sol(px, py, 20)
        for k in range(3): B(glow(5)).add(tr(tr(cbox(3, 9, 2.2, .6), 9-k*5, 0, h*.62+k*8), px, py, z, rot=a+math.pi, tilt=('Y', -.16)), '#6dffb8')
    for _ in range(70): a, d = RNG.uniform(0, TAU), RNG.uniform(104, 290); px, py = x+math.cos(a)*d, y+math.sin(a)*d; B(stone()).add(tr(rock(RNG.uniform(4, 13), .7), px, py, gz(px, py)), pick(['#3f4a4a', '#55605f', '#2f3a3a']))
    for i in range(26): a, d = RNG.uniform(0, TAU), RNG.uniform(110, 250); px, py = x+math.cos(a)*d, y+math.sin(a)*d; B(mat('cristalv', .1, ao=.3, emit=.6, coat=1)).add(tr(lathe([(4.5, 0), (5, 14), (.4, RNG.uniform(20, 38))], 6), px, py, gz(px, py), tilt=('X', RNG.uniform(-.5, .5))), pick(['#3fe0a0', '#2fb98a', '#8dffd0']))
# ---------------------------------------------------------------- lago
REG_L = irreg(unary_union([Point(*LAGO).buffer(235), Point(LAGO[0]+140, LAGO[1]+120).buffer(170), Point(LAGO[0]-150, LAGO[1]+110).buffer(120)]).buffer(-40).buffer(40), -14, 18, 21, 44)
def lago_():
    x, y = LAGO; reg = REG_L; isla = irreg(Point(x+30, y+20).buffer(92), -8, 10, 22); w = reg.difference(isla).intersection(sbox(-20, -20, 3220, 3220)); PT = sbox(x-268, y-46, x-40, y+42)
    lago(w, water('lagos', '#0f5f86', '#62d6d2', '#effffb', scale=1.7), 'agua', orilla=['#a5a3b3', '#8f8d9e', '#bbb9c8'], corte=26, prof=46, puentes=PT, s=(8, 17)); puente(x-222, y-4, x-46, y+6, 50, cols=('#b9a28a', '#a68f78', '#c9b49d'))
    copa(x+44, y+6, 84, 'b', 0, trunk='#e8e2dc'); luz(x+44, y+6, 220, '255,235,250', .08); ringstones(x+44, y+6, 46, 56, 20, gz(x+44, y+6)-2, 7, ['#efe6d4', '#e2d6c0'])
    for i in range(7): a = r_(40+i*46); px, py = x+44+math.cos(a)*68, y+6+math.sin(a)*66; B(stone(), True).add(tr(lathe([(7, 0), (6, 9), (8, 12), (3, 15)], 8), px, py, gz(px, py)), '#cfc4ae'); B(glow(5), True).add(tr(ball(3.2, 8), px, py, gz(px, py)+17), '#ffc9ea'); luz(px, py, 46, '255,190,230', .3)
    for i in range(34):
        p = reg.buffer(-RNG.uniform(16, 60)).exterior.interpolate(RNG.random(), normalized=True); r = RNG.uniform(8, 16); a0 = RNG.uniform(0, 6)
        if w.buffer(-10).contains(p) and not PT.contains(p): B(leaf(), True).add((np.array([(p.x, p.y, -6)]+[(p.x+math.cos(a0+.4+k*(TAU-.7)/18)*r, p.y+math.sin(a0+.4+k*(TAU-.7)/18)*r, -5.2) for k in range(19)]), [[0, k+1, k+2] for k in range(18)]), pick(['#3f8f6a', '#57ab7c', '#2f7a5c'])); flower(p.x+2, p.y, -3, 5.5, RNG.choice(['#ff9ec7', '#e6d2ff', '#fff'])) if i % 3 == 0 else None
    for bx, by, a in [(x-190, y+150, .5), (x+150, y-140, -.7)]:   # barcas
        h = Polygon([(-34, -13), (14, -15), (38, 0), (14, 15), (-34, 13)]).buffer(3); grupo(lambda: (B(wood()).add(prism(h, -12, 2, 3), '#c98f55'), B(wood()).add(prism(h.buffer(-5), 0, 2.6, 1), '#7a4d2a'), [B(wood()).add(tr(cbox(6, 24, 3, 1), q, 0, 2), '#d8b07a') for q in (-20, 2)], B(wood(), True).add(tube([(-10, -30, 5), (4, 30, 5)], 1.8, 6), '#8a5a2b')), bx, by, 0, a)
    rocas([(x-352, y-112, 24), (x-338, y-80, 14), (x+60, y-268, 28), (x+96, y-262, 15)], ['#8d8a9a', '#7a7788', '#a29fae'])
# ---------------------------------------------------------------- suelo
def suelo_():
    CAM = unary_union(M.CAM); shapely.prepare(CAM); CU = unary_union([ang(a0, a1, r0, r1) for a0, a1, k in CULT for r0, r1 in [(884, 988), (1004, 1118), (1134, 1262)]]).difference(VIAS.buffer(12)); shapely.prepare(CU); T = 'tierra'
    def cf(X, Y, Z):
        n1, n2, n3 = fnoise(X, Y, .005, 1), fnoise(X, Y, .02, 2), fnoise(X, Y, .07, 3, 2); d = np.hypot(X-C, Y-C); t = np.clip(.5+.4*n1+.3*n2, 0, 1); c = ramp(t, [(0, '#3f7a3e'), (.6, '#5b9a4a'), (1, '#7ab456')]); b = ramp(np.clip(t+.15*n3, 0, 1), [(0, '#2f5f56'), (.45, '#47806a'), (.8, '#5f7f86'), (1, '#7c6f97')]); k = sm((d-1270+n2*90+n1*60)/170)[..., None]; c = c*(1-k)+b*k
        s = shapely.distance(CU, shapely.points(X, Y)); k = np.clip(1-s/6, 0, 1)[..., None]; r = lomo(X, Y); c = c*(1-k)+ramp(np.clip(.12+.62*r+.22*n3, 0, 1), [(0, '#4a3322'), (1, '#7d5a3a')])*k
        k = (1-sm((d-366)/12))[..., None]*.94; c = c*(1-k)+ramp(np.clip(.5+.45*n2+.3*n3, 0, 1), [(0, '#5a5138'), (.6, '#7d7256'), (.86, '#6f7a4a'), (1, '#5f7d42')])*k   # tierra y algo de musgo entre las losas de la plaza
        m = np.clip(1-shapely.distance(CAM, shapely.points(X, Y))/15, 0, 1)[..., None]*.8; c = c*(1-m)+lin('#8f7752')*m
        for q, R, cc, w in [(ANO, 270, '#26332f', 130), (NAVE, 210, '#4a4340', 120), (GAB, 120, '#7d6548', 90)]: k = (1-sm((np.hypot(X-q[0], Y-q[1])+n2*46-R+w/2)/w))[..., None]*.92; c = c*(1-k)+lin(cc)*(1+.25*n3[..., None])*k
        return c
    suelo(cf); Q = unary_union([*[h.buffer(8) for h in M.hoyos], CAM.buffer(4), CU, Point(*ANO).buffer(215), Point(*NAVE).buffer(190), Point(*GAB).buffer(110), circle(C, C, 376, 90), Point(*CRI).buffer(136), Point(*ARB).buffer(74), Point(*REL).buffer(140), Point(*MOT).buffer(122), Point(*RUI).buffer(118), Point(*NID).buffer(82), Point(SON[0]+4, SON[1]+18).buffer(86)]+[Point(TER[0]+a, TER[1]+b).buffer(q) for a, b, q in ((0, -14, 74), (-84, -52, 52), (82, -58, 54), (-86, 46, 48), (78, 50, 50), (-4, 82, 46), (4, -112, 42))]); A_ = sbox(0, 0, 3200, 3200)
    R1, R2 = irreg(circle(C, C, 1290, 100), -95, 75, 5, 74), None; R2 = R1.buffer(-46); briznas(A_.intersection(R1).difference(Q), .08, ('#58a03f', '#93d057', '#478c3a')); briznas(A_.difference(R2).difference(Q), .06, ('#3f7f6a', '#7fc08a', '#7a6aa6'), (5, 13))
    seed(9); L_ = Q.buffer(10); shapely.prepare(L_)
    for x, y in dispersa(A_.difference(Q.buffer(24)), 130, 70, 8): flores(x, y, RNG.randint(7, 15), 20, RNG.choice([['#ff8fc0', '#ffd0e4'], ['#b58cff', '#e2d2ff'], ['#7fe0ff', '#d8f7ff'], ['#ffd35c', '#fff0b8'], ['#ffffff', '#ffe9f3']]), libre=L_)
# ---------------------------------------------------------------- piezas: copas de árboles de otro mundo y aspas del molino
def elip(x, y, z, a, b, c, col, m=None, rot=0): q = ball(1, 24); B(m or mat('pelo', .85, noise=.2, nscale=14, bump=.3, bscale=70), True).add(tr((q[0]*np.array([a, b, c]), q[1]), x, y, z, rot=rot), col)
def ciervo():   # ciervo lunar: pelaje azul noche, lunares y cornamenta de luz; mira a la derecha
    c, c2 = '#3d4f8a', '#6f86c4'; m = mat('pelo', .85); elip(-4, 0, 22, 19, 9.5, 10, c, m); elip(9, 0, 24, 10, 8.5, 10, c, m); elip(-23, 0, 24, 6, 3.4, 4, '#dfe8ff'); [elip(q, s*6, 9, 2.4, 2.2, 10, '#2c3866') for q in (-15, 11) for s in (-1, 1)]
    for i in range(22): a, d = RNG.uniform(-17, 9), RNG.uniform(-7, 7); B(glow(1.6), True).add(tr(ball(RNG.uniform(.8, 1.4), 8), a, d, 31.4-abs(d)*.5), '#aee9ff')
    B(m, True).add(tube([(12, 0, 28), (19, 0, 34), (25, 0, 39)], 6, 12, 4.4), c); elip(29, 0, 40, 7.5, 5, 4.6, c2, m); elip(36, 0, 38.6, 2.8, 2.8, 2.4, '#1b2242'); [elip(24.5, q*6.4, 42, 2.2, 4.4, 1.3, c2, rot=q*.5) for q in (-1, 1)]; [B(gloss(), True).add(tr(ball(1.1, 8), 31, q*3.6, 43), '#0d1020') for q in (-1, 1)]
    for q in (-1, 1): [B(mat('asta', .5, emit=.9), True).add(tube(P, r, 8, .5), '#9ff2ff') for P, r in (([(26, q*2.4, 43), (19, q*9, 52), (20, q*17, 60), (28, q*22, 66)], 1.7), ([(19.4, q*10, 53), (9, q*13, 60)], 1.2), ([(20, q*16, 59), (10, q*22, 66)], 1.1), ([(23, q*19, 62), (33, q*17, 68)], 1))]
def piezas(out):
    # cuatro especies con silueta propia: glicinia (muchos racimos), helecho gigante, cerezo en flor y acacia de copas sueltas
    for v in range(2):   # glicinia: cascada de flor malva con la hoja nueva asomando
        seed(300+v); bush(130, 130+v*260, 100, 0, cols=('#4a2f8a', '#7d58c4', '#b08cec', '#eadcff'), blobs=crown(100, v+4, 10), leafs=5.6, dens=.13, flowers=(['#8fc06a', '#c4e29a', '#f6eeff', '#6f9f58'], .13))
    for v in range(2):
        seed(306+v); X0, Y0 = 390, 130+v*260
        for ring, (nf, Lf, z0) in enumerate([(13, 118, 40), (9, 88, 58), (6, 54, 74)]):
            for i in range(nf):
                a = i*TAU/nf+ring*.4+v*.7+RNG.uniform(-.1, .1); L_ = Lf*RNG.uniform(.88, 1.06); cv = RNG.uniform(-.32, .32); P_ = []
                for k in range(19): t = k/18; q = a+cv*t*t; P_.append((X0+math.cos(q)*L_*t, Y0+math.sin(q)*L_*t, z0+34*math.sin(t*2.5)-30*t*t))
                B(wood(), True).add(tube(P_, 1.9, 6, .5), '#1d5a52')
                for k in range(1, 19):
                    x_, y_, z_ = P_[k]; t = k/18; w = Lf*.215*math.sin(math.pi*min(1, t*.86+.13))**.75; q = math.atan2(P_[k][1]-P_[k-1][1], P_[k][0]-P_[k-1][0])
                    for sd in (-1, 1): u = q+sd*(1.12-.35*t); ca, sa = math.cos(u), math.sin(u); h = 3.4; c = mix(['#124a4c', '#1d6f6a', '#2f9a8c'][ring], ['#2f9a8c', '#58c4ac', '#a4f0d4'][ring], t*.55+.2+RNG.uniform(-.12, .12)); B(leaf()).add((np.array([(x_, y_, z_), (x_+ca*w*.45-sa*h, y_+sa*w*.45+ca*h, z_+2), (x_+ca*w, y_+sa*w, z_-7), (x_+ca*w*.45+sa*h, y_+sa*w*.45-ca*h, z_-1)]), [[0, 3, 2], [0, 2, 1]]), c)
                B(glow(1.8), True).add(tr(ball(2.1, 8), *P_[-1]), '#a8fff0') if i % 2 == 0 else None
        for i in range(7): a = i*TAU/7; B(leaf(), True).add(tr(tube([(math.cos(a)*3, math.sin(a)*3, 80), (math.cos(a)*9, math.sin(a)*9, 96), (math.cos(a)*5, math.sin(a)*5, 101)], 2.4, 7, 2.9), X0, Y0), '#7fe0c0')
    for v in range(2): seed(312+v); bush(650, 130+v*260, 100, 0, cols=('#7a2456', '#b34682', '#e27cae', '#ffb9d6'), blobs=crown(100, v+8, lob=7), leafs=6.4, dens=.1, flowers=(['#ffd3e6', '#fff', '#ff9ccb'], .16))
    for v in range(2):   # acacia dorada: copa ancha y achatada, de hoja grande
        seed(318+v); bush(910, 130+v*260, 102, 0, cols=('#a8641c', '#e09a2c', '#fbcd52', '#fff3b4'), blobs=crown(102, v+15, 11), leafs=6.8, dens=.1, squash=.62, flowers=(['#fffbe0', '#ffe27a'], .1))
    seed(340); bush(130, 650, 100, 0, cols=('#b58fa8', '#e2c3d6', '#f8e6f0', '#ffffff'), blobs=crown(100, 31), leafs=7, dens=.08)
    for v in range(2):   # conífera de cristal: pisos de agujas que brillan en la punta
        seed(360+v); X0 = 130+v*260
        for k in range(9):
            t = k/8; R = 104*(1-t)**.8+7; n = int(9+13*(1-t))
            for i in range(n):
                a = i*TAU/n+k*.37+RNG.uniform(-.06, .06); L_ = R*RNG.uniform(.86, 1.08); w = 9.5*(1-t*.55); z = 14+k*21; ca, sa = math.cos(a), math.sin(a); u = lambda r_1, w_, z_: (X0+ca*r_1-sa*w_, 910+sa*r_1+ca*w_, z_); c = [('#17506a', '#2a86a0'), ('#3a2a78', '#6a52b8')][v]
                B(leaf()).add((np.array([u(2, -w*.6, z+20), u(L_*.55, -w, z+7), u(L_, 0, z-9), u(L_*.55, w, z+7), u(2, w*.6, z+20), u(L_*.5, 0, z+15)]), [[0, 5, 1], [1, 5, 2], [2, 5, 3], [3, 5, 4], [0, 4, 5]][:4]), jit(mix(c[0], c[1], t*.7+.15+.15*(i % 2)), .08)); B(glow(1.6), True).add(tr(ball(1.7, 6), *u(L_, 0, z-7)), ['#9ff6ff', '#e2b8ff'][v]) if i % 2 == 0 else None
        B(glow(2.2), True).add(tr(lathe([(5, 0), (6, 4), (.3, 22)], 6), X0, 910, 206), ['#c8fbff', '#f2dcff'][v])
    for v in range(2):   # seta gigante de otro mundo: sombrero abollado con radios, borde ondulado, láminas asomando y manchas en anillos
        seed(380+v); X0 = 650+v*260; c = [('#8e2560', '#e0609c', '#ffc4e0'), ('#1d6270', '#3fb0ac', '#b4fff0')][v]
        def seta(cx, cy, R, z0, sd, tl):
            na, nr = 72, 20; V, F, C = [], [], []
            for k in range(nr+1):
                t = k/nr
                for i in range(na):
                    a = i*TAU/na; on = 1+.055*math.sin(3*a+sd)+.035*math.sin(5*a+sd*2.3)+.018*math.sin(11*a+sd); r = R*t*(1+(on-1)*t); z = z0+R*(.62*(1-t**2.3)+.045*math.sin(a*2+sd)*t)+1.3*math.sin(a*18)*t**4*R/100
                    V.append((cx+math.cos(a)*r+tl[0]*(1-t)*R, cy+math.sin(a)*r+tl[1]*(1-t)*R, z))
            for k in range(nr):
                for i in range(na): F.append([k*na+i, (k+1)*na+i, (k+1)*na+(i+1) % na, k*na+(i+1) % na])
            VV = np.array(V)
            for k in range(nr):   # del centro oscuro al borde claro, con vetas
                for i in range(na): f = F[k*na+i]; B(mat('sombrero', .38, noise=.2, nscale=4, bump=.1, bscale=16, coat=.4), True).add((VV[f], [[0, 1, 2, 3]]), mix(c[0], c[1], min(1, (k/nr)**1.6+(.1 if i % 4 < 2 else 0)*(k/nr))))
            P_ = VV[-na:]; [B(cloth(), True).add(tube([tuple(P_[i]), tuple((P_[i]+P_[(i+1) % na])/2+(0, 0, -2)), tuple(P_[(i+1) % na])], 1.5*R/100+.4, 6), mix(c[1], c[2], .22)) for i in range(na)]
            for t, n in ((.0, 1), (.3, 6), (.56, 10), (.79, 15)):
                for i in range(n):
                    a = i*TAU/n+t*5+RNG.uniform(-.13, .13); q = R*RNG.uniform(.045, .1)*(1.25-.6*t) if n > 1 else R*.13; k = int(t*nr); p = VV[k*na+int(a/TAU*na) % na]; e = ball(1, 14); B(glow(1.05), True).add(tr((e[0]*np.array([q*(1-.35*t), q*RNG.uniform(.9, 1.35), q*.35]), e[1]), p[0], p[1], p[2], rot=a), jit(c[2], .05))
        seta(X0, 910, 94, 40, v*2+1, (.1, -.06)); seta(X0+(74 if v else -78), 910+72, 35, 26, v+4, (-.1, .1)); seta(X0+(-86 if v else 80), 910+(-62 if v else 60), 24, 20, v+7, (.1, .1)) if v else seta(X0+34, 910+98, 22, 16, 9, (.1, .1))
    x, y = 390, 650
    for i in range(4):   # aspas vistas desde arriba
        a = i*TAU/4; f = lambda g: tr(g, x, y, 0, rot=a); B(wood()).add(f(tr(cbox(116, 6, 5, 1.5), 58, 0, 0)), '#6b3f22'); B(cloth()).add(f((np.array([(22, 3, 4), (114, 3, 4), (114, 30, 1), (22, 26, 1)]), [[3, 2, 1, 0]])), '#fbf3e2'); [B(wood()).add(f(tr(cbox(3, 27, 3, .6), 24+k*22, 16, 3)), '#8a5a2b') for k in range(5)]; B(wood()).add(f(tr(cbox(94, 3, 3, .6), 68, 28, 2)), '#8a5a2b')
    B(gold(), True).add(tr(ball(10, 16), x, y, 6), '#e8b84a'); grupo(ciervo, 650, 650, 0, 0, 2.6); shoot(out, 0, 0, 1040, 1040, 1.4, 40, alpha=True)
if __name__ == '__main__': correr('sanctum', [plaza, palacio, vias, aldea, cultivos, nave, nomadas, vortice, lago_, rincones, bosque, suelo_], {'piezas': piezas})
