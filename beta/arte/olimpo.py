"""Monte Olimpo (3200×3200): cumbre de mármol sobre un mar de nubes. Ágora con mosaico del sol, gran templo, tolo de los búhos, jardín del carro solar,
estanque del tridente que cae al vacío, fragua del volcán, estadio, teatro y viñedo. Diseño propio."""
from mundos import *
AZ = ('#3f6f9e', '#37638f', '#4c80b2', '#2f567e'); TE = ('#c8653f', '#b85a38', '#d8794e', '#a84f30'); OR = '#e8b84a'; RAYO = ('rayo', '#8fe9ff')
ISLA = polys(unary_union([irreg(circle(C, C, 1440, 48), -70, 90, 3, 150), circle(C, 560, 480), circle(700, 760, 420), circle(2500, 760, 420), circle(2480, 2440, 430), circle(700, 2440, 430)]).buffer(60).buffer(-60))[0]; ISLA = Polygon(ISLA.exterior)
LLANO = [(C, C, 400), (C, 610, 420), (700, 760, 210), (2480, 730, 160), (2585, 1600, 330), (2470, 2430, 290), (720, 2440, 320), (560, 1590, 60)]
def hf(X, Y):   # suave ondulación, llana donde hay obra
    h = fnoise(X, Y, .004, 5, 3)*7+fnoise(X, Y, .02, 6, 2)*1.8; k = sm((np.hypot(np.maximum(np.abs(X-C)-250, 0), Y-2560)-215)/70)
    for x, y, r in LLANO: k = k*sm((np.hypot(X-x, Y-y)-r)/80)
    return h*k
mundo(3200, hf); M.sol = dict(sun=3.5, elev=44, az=-128, warm=(1, .9, .76), sky=(.5, .64, .92), skyk=.9)
R_ = {k: suave(LineString(v)) for k, v in dict(N=[(C, 1290), (C, 1120), (C, 1010)], NE=[pol(320, -45), (2010, 1230), (2230, 1010), (2360, 890)], E=[(1920, C), (2130, 1580), (2330, 1610)], SE=[pol(320, 45), (2030, 1990), (2170, 2120), (2290, 2250)], S=[(C, 1920), (1590, 2080), (1592, 2230), (C, 2345)], SO=[pol(320, 135), (1180, 2010), (1040, 2140), (930, 2250)], O=[(1280, C), (1080, 1620), (900, 1590)], NO=[pol(320, -135), (1200, 1210), (1010, 1040), (880, 930)]).items()}
ANI = [suave(LineString(v)) for v in ([(900, 740), (1010, 650), (1140, 570), (1225, 545)], [(1965, 545), (2060, 590), (2200, 650), (2330, 700)], [(2370, 1000), (2520, 1090), (2610, 1200), (2610, 1330)], [(2600, 1870), (2600, 2000), (2550, 2110), (2500, 2180)], [(2230, 2480), (2150, 2530), (2060, 2560), (2040, 2560)], [(1160, 2560), (1060, 2540), (960, 2470), (840, 2420)], [(790, 2330), (680, 2200), (600, 2060), (590, 1940), (640, 1830), (740, 1690)], [(750, 1520), (650, 1400), (600, 1270), (640, 1110), (690, 970)])]
CAM_ = unary_union([l.buffer(46) for l in R_.values()]+[l.buffer(34) for l in ANI]); SOL = (2480, 730); TOL = (700, 760); FRA = (2470, 2430); EST = (1600, 2560); TEA = (720, 2440); VIN = (560, 1590); PIS = sbox(2370, 1340, 2820, 1860)
GR = irreg(PIS, 0, 1, 1, 200)
SITIOS = [(C, C, 440), (C, 570, 470), (*SOL, 330), (*TOL, 330), (*FRA, 340), (*TEA, 330), (*VIN, 330), (2590, C, 330)]
def nubes_():
    nubes(-60, -60, 3260, 3260, z=-420, alto=120, sd=4); 
    for x, y, r, s in [(160, 200, 120, 1), (3040, 210, 130, 2), (3060, 3010, 140, 3), (170, 3040, 120, 4), (3130, 1640, 60, 5)]:   # islotes que flotan
        q = irreg(circle(x, y, r, 20), -14, 18, s, 60); acantilado(q, ['#8d8a9c', '#7a7890', '#a09cae'], 3, 15, 34, s); terrain(x-r-30, y-r-30, x+r+30, y+r+30, 6, lambda X, Y: fnoise(X, Y, .02, 6)*5-6, lambda X, Y, Z: ramp(np.clip(.5+fnoise(X, Y, .03, 2)*.5, 0, 1), [(0, '#4f7a4a'), (1, '#8cae62')]), soil(), mask=lambda X, Y, q=q: shapely.contains_xy(q.buffer(8), X, Y)); briznas(q, .1, ('#4c8f4a', '#9cc866', '#3a7a40'))
        seed(60+s); [rota(x+RNG.uniform(-r*.4, r*.4), y+RNG.uniform(-r*.4, r*.4), 13, RNG.uniform(30, 70), rot=RNG.uniform(0, 6), trozos=1) for _ in range(2)]; cipres(x+r*.3, y-r*.3, 22, 90)
def roca_(): seed(5); acantilado(ISLA, ['#a49cab', '#8f879a', '#b6aebb', '#7d768c'], 6, 19, 44, 1, cresta=['#cfc6bc', '#b8afa8', '#ddd4c8']); vacio(sbox(-200, -200, 3400, 3400).difference(ISLA), 40)
def agora():
    slab(circle(C, C, 330, 120), -14, -5, '#a89c84', stone(), b=1); piso = [('#e9e0cd', '#dccfb4'), ('#8fb4c4', '#7ea6b8')]
    ringstones(C, C, 296, 336, 72, -6, 9, MAR, b=2.6); ringstones(C, C, 252, 292, 60, -6, 7, ['#d9c9a6', '#cdbb94'], b=2); ringstones(C, C, 206, 248, 48, -6, 7, ['#7fa8bc', '#6f9ab0', '#8fb6c8'], b=2); greca(C, C, 257, 288, 28, 1, OR)
    slab(circle(C, C, 204, 96), -6, .5, '#e9e0cd', stone(), b=1); n = 16
    for i in range(n):   # sol de mosaico: rayos rectos y ondulados
        a = i*TAU/n; L = 198 if i % 2 == 0 else 168; w = .105
        if i % 2 == 0: slab(Polygon([(C+math.cos(a)*L, C+math.sin(a)*L), (C+math.cos(a+w)*100, C+math.sin(a+w)*100), (C+math.cos(a-w)*100, C+math.sin(a-w)*100)]), 0, 2.4, '#e8a63a', gloss(), b=.5)
        else: slab(LineString([(C+math.cos(a+.05*math.sin(t*2.1))*(100+t*(L-100)/5), C+math.sin(a+.05*math.sin(t*2.1))*(100+t*(L-100)/5)) for t in np.linspace(0, 5, 24)]).buffer(6), 0, 2.4, '#d0562f', gloss(), b=.5)
    ringstones(C, C, 86, 102, 36, -4, 7, ['#c0603c', '#a84f30'], b=1.6)
    for i in range(48): a = i*TAU/48; slab(circle(C+math.cos(a)*204, C+math.sin(a)*204, 4, 12), 0, 2.6, OR, gold(), b=.5)
    altar(C, C, *RAYO)
    for i in range(16):   # corro de columnas con guirnaldas; se abre en los ocho caminos
        a = 11.25+22.5*i; x, y = pol(368, a); columna(x, y, 16, 120, oro=OR)
    for i in range(8):
        a0, a1 = 11.25+45*i, 33.75+45*i; p, q = pol(368, a0), pol(368, a1); m = pol(352, (a0+a1)/2); B(leaf(), True).add(tube(suave([(*p, 0)[:2], m, (*q, 0)[:2]], 8).coords and [(x, y, 118-26*math.sin(t*math.pi)) for t, (x, y) in zip(np.linspace(0, 1, 17), suave([p, m, q], 8).coords)], 5, 7), '#4f8a3f')
        for t in np.linspace(.1, .9, 7): k = suave([p, m, q], 8).interpolate(t, normalized=True); flower(k.x, k.y, 122-26*math.sin(t*math.pi), 6, RNG.choice(['#fff', '#ffd9e6', '#ffe9a8']))
        brasero(*pol(352, 22.5+45*i), 17, 40)
    M.CAM.append(circle(C, C, 392, 96)); M.CAM += [circle(*TOL, 196), circle(*TEA, 118)]
def gran_templo():
    templo(C, 610, 560, 520, 0, AZ, 112, 6, 5, 17, .58); x = C; ringstones(x, 640, 58, 92, 20, 2, 9, MAR, b=2.5); estatua(x, 640, 3.1, math.pi/2, '#f0e6cf', cosa='rayo'); altar(x, 960, *RAYO)
    for s in (-1, 1):
        brasero(x+s*170, 800, 19, 40); brasero(x+s*170, 660, 19, 40); [columna(x+s*230, y, 14, 90, oro=OR) for y in (930, 1020)]
        estatua(x+s*330, 950, 1.9, math.pi/2, '#e3dac6', cosa=['lira', 'copa'][s > 0]); H_ = [(x+s*390, 330), (x+s*390, 760)]; hedge(LineString(H_), 22, 26); solpath(H_, 11, 15)
        for y in (350, 470, 590, 710): cipres(x+s*440, y, 28, 130)
        X, Y = NR.uniform(x+s*350-14, x+s*350+14, 90), NR.uniform(360, 800, 90); matas(X, Y, 11, ['#3f7a3a', '#6aa850'], ['#ffffff', '#ffe6f0', '#ffcfdf'], alto=1.6)
    slab(sbox(x-60, 230, x+60, 300), -6, 4, MAR[1], stone(), b=2)
def tolo():   # templete redondo de los búhos, abierto por el sur
    x, y = TOL
    for i, r in enumerate((196, 182, 168)): ringstones(x, y, r-14, r, 44, -8+i*3, 9, MAR, b=2.5)
    slab(circle(x, y, 156, 80), -6, 3.4, '#d9cfba', stone(), b=1); ringstones(x, y, 104, 154, 32, -2, 7.6, ['#8fb4c4', '#7ea6b8', '#e9e0cd'], b=1.8); ringstones(x, y, 60, 102, 20, -2, 7.6, ['#e9e0cd', '#dccfb4'], b=1.8); altar(x, y, *RAYO, dz=6)
    for i in range(12): a = 15+30*i; columna(*pol(150, a, x, y), 14, 116, z=3) if a not in (75, 105) else None
    for a0, a1 in [(130, 410)]:   # arquitrabe en corro: solo por detrás, donde las columnas ya cierran
        m = 22
        for i in range(m): b0, b1 = rd(140+i*260/m), rd(140+(i+1)*260/m); B(stone()).add(prism(sector(x, y, 139, 161, b0+.004, b1-.004, 5), 124, 142, 2.5), pick(MAR, .05))
        for i in range(m+1): a = rd(140+i*260/m); B(gold(), True).add(tr(ball(5, 12), x+math.cos(a)*150, y+math.sin(a)*150, 146), OR)
    for a in (205, 335): ox, oy = pol(262, a, x, y); buho(ox, oy, 2.1, math.pi/2)
    for i, a in enumerate((195, 225, 255, 285, 315, 345)): libros(*pol(232, a, x, y)) if i % 2 else None
    for a in (150, 175, 0, 30): bx, by = pol(258, a, x, y); banco(bx, by, rd(a))
def buho(x, y, s, rot):
    z = gz(x, y); ringstones(x, y, 16, 34, 10, z-2, 14, MAR, b=2.5); slab(circle(x, y, 30, 30), z+4, z+22, MAR[1], stone(), b=3); m = gold(); c = '#d9ae52'
    def en(): el(0, 0, 14, 10, 12, 14, c, m); el(3, 0, 28, 9, 11, 8, '#e6be62', m); [(el(-3, q*10, 14, 9, 4, 12, '#b98f3a', m), el(9, q*4.6, 30, 3.4, 4, 4, '#fff3d0', gloss()), el(11.6, q*4.6, 30.6, 1.5, 2, 2, '#1a1410', gloss()), B(m, True).add(tr(lathe([(3, 0), (.2, 9)], 8), 2, q*7.6, 33), c)) for q in (-1, 1)]; el(12.6, 0, 27, 2.4, 1.5, 2, '#8a5a1c', m)
    grupo(en, x, y, z+22, rot, s); sol(x, y, 36)
def libros(x, y):   # rollos y libros apilados
    z = gz(x, y); B(wood()).add(tr(cbox(54, 34, 16, 2), x, y, z), '#8a5a34'); sol(x, y, 26)
    for i in range(5): B(cloth(), True).add(tube([(x-20+i*9, y-12, z+20), (x-18+i*9, y+12, z+20)], 4, 10), pick(['#efe0ba', '#e2cf9e'])); B(gold(), True).add(tr(torus(4.4, .8, 16, 6), x-19+i*9, y, z+20), OR) if False else None
    B(cloth()).add(tr(cbox(22, 16, 5, 1), x+6, y+2, z+24, rot=.5), '#8a2f3a')
def banco(x, y, a): z = gz(x, y); grupo(lambda: (B(stone()).add(tr(cbox(22, 84, 7, 2.5), 0, 0, 15), MAR[0]), [B(stone()).add(tr(cbox(18, 12, 16, 2), 0, q*30), MAR[3]) for q in (-1, 1)]), x, y, z, a); solcaja(x, y, 22, 84, a)
def carro_solar():   # estanque redondo con la cuadriga de oro del sol y setos en forma de rayos
    x, y = SOL; ringstones(x, y, 128, 150, 34, -6, 20, MAR, b=3); ag = circle(x, y, 128, 80); hoyo(ag); pool(ag.buffer(2), -4, water('sol', '#1a7f9c', '#7fe0e6', '#ffffff', scale=2.8), 34); poza(circle(x, y, 122, 40), 'agua'); [sol(*pol(120, a, x, y), 30) for a in range(0, 360, 15)]; sol(x, y, 100)
    ringstones(x, y, 40, 74, 12, -30, 40, MAR, b=3); slab(circle(x, y, 70, 48), -20, 14, MAR[1], stone(), b=4); m = gold()
    def caballo(px, py):
        def en():
            c = '#e2b250'; el(0, 0, 22, 19, 8.6, 9, c, m); el(15, 0, 25, 8, 7, 9, c, m); B(m, True).add(tube(cur([(16, 0, 28), (24, 0, 36), (31, 0, 38)]), 5.4, 10, 4), c); el(37, 0, 36, 8, 3.8, 4.4, c, m); [B(m, True).add(tr(lathe([(1.8, 0), (.2, 6)], 6), 31, q*2.6, 41), c) for q in (-1, 1)]; [B(m, True).add(tube(cur([(13+q*2, q*5, 20), (24+q*5, q*6, 17), (23+q*6, q*6, 6)]), 2.4, 8, 1.8), c) for q in (-1, 1)]; [B(m, True).add(tube([(-14, q*5, 18), (-20-q*3, q*6, 2)], 2.8, 8, 2), c) for q in (-1, 1)]
            for i in range(7): t = i/6; el(16+t*12, 0, 34+t*8, 3.6, 2.6, 4, '#fff0b0', m)
            B(m, True).add(tube(cur([(-18, 0, 26), (-28, 2, 24), (-36, -2, 12)]), 3, 8, .8), '#fff0b0')
        grupo(en, px, py, 14, math.pi/2, 1.15)
    [caballo(x+q*21, y+24+(4 if abs(q) == 1 else 12)) for q in (-1.5, -.5, .5, 1.5)]
    def carro(): B(m, True).add(tr(lathe([(17, 0), (18, 14), (16, 22), (14.4, 22), (15, 10), (13, 4)], 26, False), 0, 0, 8), OR); [B(m, True).add(tr(tr(torus(13, 2, 28, 8), tilt=('X', math.pi/2)), -2, q*20, 14), OR) for q in (-1, 1)]; el(-2, 0, 34, 6.6, 10, 8, '#f3cf74', m); el(0, 0, 47, 6.4, 6, 7, '#f3cf74', m); [B(glow(2)).add(tr(prism(star(0, 0, 17, 10, 12), 0, 2, .4), 0, 0, 52), '#ffe08a')]; el(0, 0, 55, 6, 6, 4, '#fff0b0', m)
    grupo(carro, x, y-34, 14, math.pi/2, 1.25); lamp(x, y-20, 110, '#ffd36a', 14, 20); luz(x, y, 240, '255,214,120', .08)
    for i in range(12):
        a = 15+30*i; p, q = pol(196, a, x, y), pol(278, a, x, y)
        if CAM_.buffer(14).intersects(LineString([p, q])): continue
        hedge(LineString([p, q]), 26, 24); solpath([p, q], 13, 17); X, Y = np.array([pol(238+NR.normal(0, 24), a+15+NR.normal(0, 4), x, y) for _ in range(34)]).T; k = libre(CAM_.buffer(12), X, Y); matas(X[k], Y[k], 11, ['#3f7a3a', '#6aa850'], [['#ffd23f', '#ffb52e', '#fff0a8'], ['#ff9a3c', '#ffd08a', '#ff7a3a']][i % 2], alto=1.6)
    altar(x-150, y+280, *RAYO)
def estanque_tridente():
    x0, y0, x1, y1 = PIS.bounds; ag = unary_union([PIS.buffer(-30), sbox(2780, 1560, 3260, 1640)]); ag2 = ag.intersection(ISLA.buffer(24)); hoyo(ag2); pool(ag2.buffer(2), -8, water('nep', '#0f6f9a', '#5fd0e2', '#f2ffff', scale=2.2), 60); poza(ag2.buffer(-6), 'agua')
    br = PIS.difference(PIS.buffer(-30)).difference(sbox(2760, 1556, 3300, 1644)); ashlar(br, 15, 34, 60, -8, 18, MAR, b=3); vacio(ag2.buffer(16), 30)
    q = shapely.affinity.translate(shapely.affinity.scale(simbolo('tridente'), 5.4, 5.4, origin=(0, 0)), 2585, 1600); slab(q.buffer(7), -30, -6.4, '#bfe6ea', stone(), b=1); slab(q, -20, -5, OR, gold(), b=2)
    for (sx, sy), k in zip([(2350, 1330), (2350, 1870), (2840, 1330), (2840, 1870)], ['tridente', 'copa', 'copa', 'tridente']): estatua(sx, sy, 1.8, math.atan2(1600-sy, 2590-sx), '#dfe8e4', cosa=k)
    for y in (1440, 1520, 1680, 1760): columna(2310, y, 14, 80)
    e = ISLA.exterior.intersection(LineString([(2700, 1600), (3300, 1600)])); ex = e.x if e.geom_type == 'Point' else 3040; cascada(ex-6, 1600, 0, 84, 200); altar(2250, 1600, *RAYO)
    ashlar(sbox(2840, 1536, ex-10, 1558), 11, 30, 50, -8, 16, MAR, b=2.5); ashlar(sbox(2840, 1642, ex-10, 1664), 11, 30, 50, -8, 16, MAR, b=2.5)
def fragua():   # taller del dios herrero: canales de lava, horno, yunque y ruedas de bronce
    x, y = FRA; piso = irreg(circle(x, y, 262, 28), -16, 18, 8, 70); lav = unary_union([circle(x+70, y-60, 74, 40), LineString([(x+70, y-60), (x+160, y+70), (x+90, y+190), (x-60, y+206), (x-170, y+140)]).buffer(22), LineString([(x+130, y-80), (x+240, y-110), (x+330, y-90), (x+420, y-60)]).buffer(22)]).intersection(ISLA.buffer(20))
    slab(piso.difference(lav.buffer(4)), -14, -4, '#4a4450', stone(), b=1); cobbles(piso.difference(lav.buffer(9)), 40, -6, 7, ['#6f6876', '#5f5866', '#7d7684', '#544e5c'], gap=4); hoyo(lav); pool(lav.buffer(2), -9, lava('magma', 2.2, 5), 20); poza(lav, 'lava'); curb(lav.buffer(9).difference(lav), 9, -8, 13, ['#3f3a46', '#4d4755', '#35303c'], 26); vacio(lav.buffer(24), 26); [luz(*p, 210, '255,130,50', .2) for p in ((x+70, y-60), (x+120, y+150), (x-110, y+190), (x+300, y-90))]; [lamp(*p, 60, '#ff7a2a', 14, 16) for p in ((x+70, y-60), (x+120, y+150), (x-110, y+190), (x+300, y-90))]
    hx, hy = x+70, y-196; ringstones(hx, hy, 10, 84, 14, -4, 60, ['#5f5866', '#6f6876', '#4d4755'], b=5); ringstones(hx, hy, 6, 60, 12, 40, 60, ['#6f6876', '#7d7684'], b=5); ringstones(hx, hy, 26, 42, 10, 90, 34, ['#4d4755', '#3f3a46'], b=4); B(glow(4)).add(tr(cyl(26, 4, 24, 1), hx, hy, 104), '#ff6a1c'); [B(metal(), True).add(tr(torus(r, 3.4, 48, 8), hx, hy, z), '#b0793a') for r, z in ((85, 34), (61, 82))]; sol(hx, hy, 88); lamp(hx, hy, 160, '#ff8a3a', 16, 16); luz(hx, hy, 220, '255,140,60', .25); DATA.setdefault('humo', []).append([round(hx), round(hy)]); B(stone()).add(tr(cbox(54, 50, 26, 3), hx, hy+78), '#3f3a46'); B(glow(4)).add(tr(cbox(34, 40, 6, 1), hx, hy+80, 22), '#ff7a24')
    ax, ay = x-92, y+16; ringstones(ax, ay, 8, 40, 10, -2, 16, ['#6f6876', '#5f5866'], b=3); yq = Polygon([(-46, -9), (-26, -14), (22, -14), (22, 14), (-26, 14), (-46, 9), (-62, 0)]); B(metal()).add(tr(cbox(36, 24, 16, 3), ax, ay, 12), '#4b4f5a'); B(metal()).add(tr(prism(yq, 26, 40, 2.5), ax+8, ay), '#7d8490'); B(glow(2.4)).add(tr(cbox(44, 7, 3, 1), ax+4, ay, 41, rot=.2), '#ffb04a'); sol(ax, ay, 46); B(wood(), True).add(tube([(ax-20, ay+44, 6), (ax+44, ay+54, 6)], 3.2, 8), '#6b4526'); B(metal()).add(tr(cbox(20, 34, 18, 2.5), ax+50, ay+55, 0, rot=.16), '#8b919c'); lamp(ax, ay, 70, '#ffb04a', 5)
    gear(x-206, y-96, 58, 14, '#c08a4a', 14, 2); gear(x-150, y-176, 38, 10, '#8f97a4', 14, 4); [sol(*p) for p in ((x-206, y-96, 58), (x-150, y-176, 38))]; altar(x-20, y+100, *RAYO)
    for i in range(4): a = 200+i*14; px, py = pol(226, a, x, y+20); B(metal(), True).add(tr(tr(lathe([(16, 0), (15, 2), (7, 5), (1, 7)], 28), tilt=('Y', .3)), px, py, 10), ['#c08a4a', '#d9ae52', '#8f97a4'][i % 3])
    for px, py in ((x-60, y-240), (x-20, y-262), (x-230, y+60)): barril(px, py, 16)
    rocas([(x+RNG.uniform(-300, 330), y+RNG.uniform(-300, 320), RNG.uniform(10, 26)) for _ in range(0)], ['#5f5866'])
def estadio():   # pista ovalada de arena con marcas, podio y trofeos: el sitio más despejado del mapa
    x, y = EST; ov = LineString([(x-240, y), (x+240, y)]).buffer(200, 48); inn = LineString([(x-240, y), (x+240, y)]).buffer(86, 32); slab(ov.buffer(14).difference(ov), -8, 8, MAR[1], stone(), b=3) if False else None; q = ov.buffer(13).difference(ov.buffer(-5)).difference(unary_union([R_['S'].buffer(46), *[l.buffer(36) for l in ANI]])); [ringp(p) for p in polys(q)]
    terrain(x-460, y-220, x+460, y+220, 6, lambda X, Y: 1.5+fnoise(X, Y, .03, 3)*1.1, lambda X, Y, Z: ramp(np.clip(.5+.5*fnoise(X, Y, .05, 8), 0, 1), [(0, '#d2a86c'), (.6, '#e3bf86'), (1, '#efd3a2')]), mat('arena', .95, noise=.1, nscale=6, bump=.35, bscale=60, ao=.3), mask=lambda X, Y: shapely.contains_xy(ov.buffer(3), X, Y)); PIST.append(ov)
    for r in (124, 162): slab(LineString([(x-240, y), (x+240, y)]).buffer(r, 40).exterior.buffer(1.6), 1.5, 3.6, '#fff6e4', stone(), b=.3)
    slab(inn, -6, 3.4, '#5f9a48', soil(), b=2); INN.append(inn); curb(inn.buffer(5), 8, -2, 8, MAR, 30, 2); [slab(sbox(x-60+i*24, y+88+(i % 2)*0, x-60+i*24+6, y+198), 1.5, 3.6, '#fff6e4', stone(), b=.3) for i in (0,)]
    for i in range(4): B(stone()).add(tr(cbox(30, 26, 5, 1.5), x-86, y+104+i*26, 1), '#c0603c'); words(['I', 'II', 'III', 'IV'][i], x-86, y+104+i*26, 17, 6.4, 1, '#fff6e4', rot=0)
    altar(x, y, *RAYO, dz=4); [columna(x+s*250, y, 15, 90, oro=OR) for s in (-1, 1)]; [cup(x+s*150, y, 17, OR, 6) or sol(x+s*150, y, 20) for s in (-1, 1)]
def ringp(p): curb(p.buffer(-8), 16, -6, 15, MAR, 40, 3) if not p.buffer(-8).is_empty else None
PIST, INN = [], []
def teatro():
    x, y = TEA; f = -48   # abre hacia el camino
    A0, A1 = f+100, f+260
    slab(circle(x, y, 118, 72), -8, 1, '#d9cfba', stone(), b=2); ringstones(x, y, 84, 116, 26, -4, 7, ['#e9e0cd', '#dccfb4'], b=2)
    for k in range(6): r = 138+k*30; ringstones(x, y, r, r+29, 13+k*3, -4, 14+k*13, MAR if k % 2 else ['#dccfb4', '#d2c4a6', '#e6dcc4'], a0=rd(A0), a1=rd(A1), b=3)
    for a in (A0+40, A0+80, A0+120):
        for k in range(12): r = 140+k*15; B(stone()).add(tr(cbox(14, 22, 12+k*6.6, 2), *pol(r, a, x, y), 0, rot=rd(a)), '#c9b48c')
    for k in range(6):
        for i in range(5+k): a = A0+9+(i+.5)*(A1-A0-18)/(5+k); r = 152+k*30; q = pol(r, a, x, y); (B(cloth(), True).add(tr(cbox(16, 20, 4, 1.6), *q, 11+k*13, rot=rd(a)), pick(['#a8323a', '#3f6ea8', '#d9a441'])) if RNG.random() < .55 else None)
    [sol(*pol(r, a, x, y), 17) for r, st in ((152, 7), (190, 5.6), (228, 4.6), (266, 4), (304, 3.5)) for a in np.arange(A0+3, A1-2, st)]; altar(*pol(2, 0, x, y), *RAYO, dz=4)
    for a in (f-62, f+62): px, py = pol(176, a, x, y); estatua(px, py, 1.6, rd(a+180), '#e3dac6', cosa='lira' if a < f else 'copa')
    for s in (-1, 1):   # máscaras de la comedia y la tragedia
        px, py = pol(86, f+180+s*34, x, y); M_ = gloss(); B(M_, True).add(tr(lathe([(17, 0), (17, 3), (13, 7), (5, 9), (.4, 9.4)], 30), px, py, 3), '#f3ead6'); [slab(circle(px+q*6, py-4, 3, 14), 9, 12.6, '#241a1a', M_, b=.3) for q in (-1, 1)]; slab(LineString([(px-7, py+(5 if s > 0 else 9)), (px, py+(9 if s > 0 else 5)), (px+7, py+(5 if s > 0 else 9))]).buffer(1.8), 9, 13, '#241a1a', M_, b=.3)
def vinedo():
    x, y = VIN; altar(x+300, y+10, *RAYO)
    for i in range(6):   # hileras de vides en espaldera
        yy = y-214+i*62+(40 if i > 2 else -16); L = [(x-190, yy), (x+(120 if i in (2, 3) else 220), yy)]; solpath(L, 10, 13)
        for t in np.arange(L[0][0], L[1][0]+1, 62): B(wood()).add(tr(cbox(6, 6, 44, 1), t, yy, gz(t, yy)), '#8a5a34')
        for z in (24, 40): B(wood(), True).add(tube([(L[0][0], yy, z), (L[1][0], yy, z)], 1.4, 6), '#a8763f')
        for t in np.arange(L[0][0]+14, L[1][0]-6, 23): bush(t, yy+RNG.uniform(-3, 3), RNG.uniform(13, 17), 22, cols=('#2c5a2a', '#4c8a38', '#7ab54a', '#b4dc70'), leafs=6, dens=.07); [B(gloss(), True).add(tr(ball(3.1, 8), t+RNG.uniform(-9, 9), yy+RNG.choice((-1, 1))*RNG.uniform(8, 13), 36+RNG.uniform(-5, 4)), pick(['#6a2f8a', '#8a3fa8', '#4f2470'])) for _ in range(9)]
    for i, (a, b) in enumerate([(x-240, y-20), (x-246, y+30), (x-210, y+10)]): anfora(a, b, 1.35, c=['#c4693c', '#b0522c', '#d8834e'][i])
    anfora(x-236, y-90, 1.3, .7); lx, ly = x+60, y-8; ringstones(lx, ly, 34, 48, 14, 0, 22, ['#b98a58', '#a8763f'], b=3); slab(circle(lx, ly, 35, 32), 0, 12, '#5a1f5e', gloss(), b=1); [B(gloss(), True).add(tr(ball(4, 8), lx+RNG.uniform(-24, 24), ly+RNG.uniform(-24, 24), 14), pick(['#7a35a0', '#93489e'])) for _ in range(34)]; sol(lx, ly, 48)
def senderos():
    LO = ['#e4dac6', '#d8cdb6', '#eee6d6', '#cbbfa6']; fu = unary_union([circle(C, C, 338), sbox(C-330, 300, C+330, 912), PIS.buffer(14), circle(*TOL, 198), circle(*SOL, 152), circle(*EST, 10), *[circle(*a, 84) for a in DATA['altar']], *PIST])
    for l in R_.values(): camino(l, 74, LO, 5, fuera=fu, borde=['#b8b0a4', '#a49c92', '#cbc3b6'], corte=fu.buffer(8), falta=.02)
    for l in ANI: camino(l, 50, LO, 3, fuera=unary_union([fu, *[q.buffer(42) for q in R_.values()]]), borde=['#b8b0a4', '#a49c92'], corte=fu.buffer(8), falta=.1)
def praderas():   # santuarios sueltos entre la hierba, para que haya uno cerca en todo el mapa
    for x, y in [(1010, 1290), (2120, 1330), (1010, 1920), (2130, 1870), (2790, 1090), (430, 1060), (2730, 2110), (1330, 2850), (430, 2020), (1090, 420), (2090, 420)]: altar(x, y, *RAYO, dz=2); seed(int(x+y)); [columna(*pol(118, a, x, y), 11, RNG.uniform(30, 62)) if RNG.random() < .5 else rota(*pol(118, a, x, y), 11, RNG.uniform(16, 30), rot=RNG.uniform(0, 6), trozos=1) for a in (45, 225)]
def verde():
    pr = unary_union([Point(a, b).buffer(r) for a, b, r in SITIOS]+[EST_.buffer(40) for EST_ in PIST]+[CAM_.buffer(34)]+[circle(*a, 110) for a in DATA['altar']]); reg = ISLA.buffer(-60).difference(pr); K = 0
    for i, (x, y) in enumerate(dispersa(reg, 74, 104, 3, 60)):
        n = float(fnoise(np.array([x]), np.array([y]), .003, 9, 2)[0])
        if n > .12: [cipres(x+q*34, y+q2*30, RNG.uniform(22, 30), RNG.uniform(90, 140)) for q, q2 in [(-1, .3), (.6, -.6), (.8, .9)]]
        elif i % 5 == 4: rota(x, y, 17, RNG.uniform(26, 66), rot=RNG.uniform(0, 6), trozos=2)
        else: copa(x, y, RNG.uniform(56, 84), 'ovc'[i % 3] if i % 4 else 'o', i % 2)
    for x, y in dispersa(ISLA.buffer(-24).difference(unary_union([pr.buffer(-50), CAM_.buffer(12)])), 120, 74, 6):
        k = RNG.random(); z = gz(x, y)
        if k < .35: s = RNG.uniform(10, 24); rocas([(x, y, s), (x+s*1.3, y+s*.4, s*.5)], ['#cfc6bc', '#b8afa8', '#ddd4c8']); matas(x+NR.normal(0, s*.6, 6), y+NR.normal(0, s*.6, 6), 9, ['#5a8a45', '#86b45a'], alto=1.6)
        elif k < .75: [bush(x+RNG.uniform(-20, 20), y+RNG.uniform(-15, 15), RNG.uniform(11, 19), z, leafs=5, dens=.09, cols=('#3a5f3a', '#5f8f55', '#93bb78', '#cbe4a8'), flowers=(RNG.choice([['#fff', '#ffe9f2'], ['#c9b5ff', '#efe6ff'], ['#ffe08a', '#fff']]), .16)) for _ in range(2)]
        else: anfora(x, y, 1.1, RNG.choice([None, RNG.uniform(0, 6)]))
def suelo_():
    CAM = unary_union(M.CAM); shapely.prepare(CAM); I2 = ISLA.buffer(10); shapely.prepare(I2); FR = circle(*FRA, 270); MAR_ = ISLA.exterior
    def cf(X, Y, Z):
        n1, n2, n3 = fnoise(X, Y, .004, 1), fnoise(X, Y, .02, 2), fnoise(X, Y, .07, 3, 2); c = ramp(np.clip(.5+.5*n1+.25*n2, 0, 1), [(0, '#4f8248'), (.5, '#6d9c50'), (1, '#93b768')]); P_ = shapely.points(X, Y)
        b = np.clip(1-shapely.distance(MAR_, P_)/70+n2*.6, 0, 1)[..., None]*.9; c = c*(1-b)+ramp(np.clip(.5+n3, 0, 1), [(0, '#a89d8e'), (1, '#d6ccbb')])*b
        m = np.clip(1-shapely.distance(CAM, P_)/20+n3*.4, 0, 1)[..., None]*.85; c = c*(1-m)+lin('#c9b891')*(1+.2*n3[..., None])*m; k = (1-sm((np.hypot(X-FRA[0], Y-FRA[1])+n2*40-250)/90))[..., None]*.92; return c*(1-k)+lin('#4a4450')*(1+.4*n3[..., None])*k
    def h2(X, Y):
        h = hf(X, Y)
        for r in M.hoyos: h = np.where(shapely.contains_xy(r, X, Y), -M.hondo, h)
        return h
    terrain(0, 0, 3200, 3200, 5, h2, cf, mat('suelo', .85, noise=.12, nscale=3, bump=.35, bscale=18, ao=.35), mask=lambda X, Y: shapely.contains_xy(I2, X, Y))
    Q = unary_union([*[h.buffer(9) for h in M.hoyos], CAM.buffer(2), circle(*FRA, 280), circle(*TOL, 198), circle(*TEA, 122), *[p.buffer(14) for p in PIST], *[circle(*a, 84) for a in DATA['altar']]]); T_ = sector(*TEA, 118, 330, rd(52), rd(212)); Q = unary_union([Q, T_]); shapely.prepare(Q)
    G = ISLA.buffer(-26).difference(Q); briznas(G, .07, ('#4c8f3f', '#a2cf68', '#3a7a38')); briznas(INN[0].buffer(-4), .12, ('#4c8f3f', '#8ac658', '#3a7a38'), H=(4, 7))
    for x, y in dispersa(G.buffer(-10), 210, 56, 8): flores(x, y, RNG.randint(6, 13), 19, RNG.choice([['#ffffff', '#fff3c4'], ['#9fb8ff', '#d5e0ff'], ['#ffd35c', '#fff0b8'], ['#ff9cc0', '#ffd8e6'], ['#fff', '#ffe9f2']]), libre=Q)
if __name__ == '__main__': correr('olimpo', [nubes_, roca_, agora, gran_templo, tolo, carro_solar, estanque_tridente, fragua, estadio, teatro, vinedo, senderos, praderas, verde, suelo_])
