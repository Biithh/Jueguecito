"""Campamento Cristal (3200×3200): gran lago con embarcadero, tobogán e isla de cristal; cabañas de troncos en arco, comedor, plaza de la hoguera con escenario,
cine al aire libre, tiro con arco, circuito de cuerdas entre árboles, tiendas de colores, entrada con autobús y una cabaña abandonada que nadie visita. Diseño propio.
python camping.py salida.png [escala] [muestras] [caja] · … piezas"""
from mapa import *
from cultivos import *
def hf(X, Y): return 7*fnoise(X, Y, .003, 15)+3*fnoise(X, Y, .012, 16)
mundo(3200, hf); M.sol = dict(sun=4.1, elev=46, az=-126, warm=(1, .87, .68), skyk=1.12)
C = (1600, 1692); COM = (800, 760); TIE = (640, 2560); ARC = (2010, 2720); CIN = (2620, 2300); ENT = (1600, 3080); CUE = (2560, 400); ABA = (2870, 2870); BAN = (1240, 340)
CAB = [(560, 1180, .55), (400, 1470, .18), (400, 1790, -.18), (560, 2080, -.55)]
LAGO = irreg(unary_union([Point(2140, 1000).buffer(400), Point(2560, 1180).buffer(360), Point(1880, 760).buffer(230), Point(2840, 1000).buffer(210)]).buffer(-90).buffer(90), -22, 26, 41, 60)
ISLA = irreg(Point(2560, 1150).buffer(120), -10, 14, 6, 34); MU = [sbox(1722, 1040, 2130, 1100), sbox(2070, 970, 2130, 1170)]
PIED = ['#9d9a8c', '#87857a', '#b3b0a1', '#75746b']; TRON = ['#9a6a3c', '#8a5c32', '#a97a48', '#7d522c']; TIERRA = '#8a6d46'
CAL = {k: suave(LineString(v)) for k, v in dict(
    a=[(1600, 3230), (1610, 3000), (1580, 2560), (1640, 2300), (1600, 1960)], b=[(1330, 1560), (1130, 1500), (980, 1330), (930, 1120), (900, 960)], c=[(1310, 1690), (1050, 1700), (800, 1650), (640, 1630)],
    d=[(560, 1330), (640, 1480), (660, 1640), (640, 1800), (560, 1940)], e=[(1400, 1890), (1180, 2100), (960, 2300), (780, 2440)], f=[(1800, 1530), (1840, 1440), (1850, 1300), (1780, 1180), (1700, 1080)],
    g=[(1880, 1760), (2120, 1880), (2330, 2020), (2480, 2130)], h=[(1000, 740), (1180, 620), (1420, 520), (1700, 440), (2000, 380), (2300, 390)], k=[(1480, 2560), (1430, 2590), (1390, 2600)], l=[(560, 880), (430, 700), (350, 540), (300, 430)], m=[(1700, 430), (1745, 350), (1762, 290)], n=[(2300, 2010), (2300, 1900), (2260, 1780)], i=[(2760, 2420), (2840, 2560), (2850, 2700), (2858, 2796)], j=[(1240, 600), (1240, 460)]).items()}
RADIOS = [(*C, 340), (*COM, 330), (*TIE, 330), (*ARC, 330), (*CIN, 350), (*ENT, 230), (*CUE, 330), (*ABA, 220), (*BAN, 130)]+[(x, y, 165) for x, y, _ in CAB]
GOL = (1200, 2610); EST = (2880, 1690); HIN = (2190, 1610); ARB = (262, 290); GUI = (1770, 175); CIR = (905, 2925)   # rincones: minigolf, prado de las estrellas, castillo hinchable, casa del árbol, guiñol y círculo en la hierba
RIN = [(*GOL, 235), (*EST, 205), (*HIN, 190), (*ARB, 205), (*GUI, 175), (*CIR, 190)]; RADIOS += RIN
def senderos():
    for k, L in CAL.items(): M.CAM.append(L.buffer(33 if k in 'ad' else 28))
    for L in CAL.values():   # tierra pisada con troncos medio enterrados a los lados y alguna losa
        for sd in (-1, 1):
            e = L.parallel_offset(38, 'left' if sd > 0 else 'right'); e = e if e.geom_type == 'LineString' else max(e.geoms, key=lambda g: g.length)
            for i in range(int(e.length/62)):
                if RNG.random() < .3: continue
                p, q = e.interpolate(i*62+8), e.interpolate(i*62+8+RNG.uniform(30, 50))
                if any(L2 is not L and L2.distance(p) < 42 for L2 in CAL.values()) or math.hypot(p.x-C[0], p.y-C[1]) < 300: continue
                B(corteza(), True).add(tube([(p.x, p.y, gz(p.x, p.y)+2), (q.x, q.y, gz(q.x, q.y)+2)], RNG.uniform(4, 6), 9), pick(TRON))
        for i in range(int(L.length/58)): p = L.interpolate(i*58+RNG.uniform(0, 40)); B(stone()).add(tr(rock(RNG.uniform(7, 13), .3), p.x+RNG.uniform(-18, 18), p.y+RNG.uniform(-18, 18), gz(p.x, p.y)-1), pick(PIED))
def corteza(): return mat('corteza', .9, noise=.32, nscale=5, bump=.7, bscale=36, ao=.75)
def tronco(P0, P1, r, z=0, col=None, cara=True):   # tronco tumbado con los cortes claros
    a = math.atan2(P1[1]-P0[1], P1[0]-P0[0]); L = math.hypot(P1[0]-P0[0], P1[1]-P0[1]); x, y = (P0[0]+P1[0])/2, (P0[1]+P1[1])/2; B(corteza(), True).add(tr(tube([(-L/2, 0, 0), (0, 0, r*.05), (L/2, 0, 0)], r, 14), x, y, z+r*.86, rot=a), pick(TRON) if col is None else col)
    if cara: [B(wood()).add(tr(tr(tr(cyl(r*.86, 1.6, 14, .3), 0, 0, 0, tilt=('Y', math.pi/2)), q*(L/2), 0, r*.86), x, y, z, rot=a), pick(['#d9b07a', '#cfa36a'])) for q in (-1, 1)]
def cabana(x, y, rot, w, d, techo, n=None, porche=True, h=46, over=16, rota=False):   # cabaña de troncos con porche, tejado de tablilla y chimenea; la puerta mira a +x
    def en():
        for k in range(5):   # troncos de las paredes, cruzados en las esquinas
            for s in (-1, 1): B(corteza(), True).add(tube([(-w/2-9, s*d/2, 6+k*9), (w/2+9, s*d/2, 6+k*9)], 5.4, 10), pick(TRON)); B(corteza(), True).add(tube([(s*w/2, -d/2-9, 10+k*9), (s*w/2, d/2+9, 10+k*9)], 5.4, 10), pick(TRON))
        an = math.atan2(h, d/2+over); sl = math.hypot(h, d/2+over); nr = max(4, round(sl/14)); nc = round((w+2*over)/13)
        for s in (-1, 1):
            for r in range(nr):
                t = (r+.5)/nr
                for c in range(nc):
                    if rota and (RNG.random() < .1 or math.hypot((c/nc-.7)*3, (t-.45)*2.4) < .52): continue
                    u = -w/2-over+(c+.5+(r % 2)*.3)*(w+2*over)/nc; g = tr(cbox((w+2*over)/nc-1.2, sl/nr+6, 4, 1.4), tilt=('X', s*an*-1+(.1*-s))); B(wood()).add(tr(g, u, s*(d/2+over)*(1-t), 50+h*t+RNG.uniform(-1, 1), rot=RNG.uniform(-.03, .03)*(4 if rota else 1)), pick(techo, .12))
        if rota: B(soil()).add(tr(cbox(w-10, d-10, 2, .3), 0, 0, 30), '#120d0c'); [B(wood(), True).add(tube([(q, -d/2-over, 52), (q, 0, 50+h)], 3, 6), '#4a3a2c') for q in (w*.1, w*.24, w*.38)]
        tronco((-w/2-over-4, 0), (w/2+over+4, 0), 6, 46+h, '#5f4024')
        B(stone()).add(tr(cbox(26, 26, 58+h, 3), -w*.28, d*.24), '#8c877a'); [B(stone()).add(tr(rock(RNG.uniform(5, 8), .7), -w*.28+RNG.uniform(-11, 11), d*.24+s*13, 40+h*.5+RNG.uniform(0, 26)), pick(PIED)) for s in (-1, 1) for _ in range(4)]; B(stone()).add(tr(cbox(32, 32, 7, 2), -w*.28, d*.24, 56+h), '#6f6b60'); B(soil()).add(tr(cbox(15, 15, 1, .2), -w*.28, d*.24, 63+h), '#14100e')
        if porche:
            for i in range(7): B(wood()).add(tr(cbox(9.6, d+6, 7, 1.6), w/2+22+i*10.4, 0), pick(['#b98448', '#a9753f', '#c99255']))
            for s in (-1, 1): B(wood()).add(tr(cbox(9, 9, 34, 2), w/2+84, s*(d/2-2)), '#7a4d24'); B(wood(), True).add(tube([(w/2+84, s*d*.5, 30), (w/2+84, s*d*.2, 30)], 3, 8), '#8a5a2b'); B(wood(), True).add(tube([(w/2+20, s*d*.5, 30), (w/2+84, s*d*.5, 30)], 3, 8), '#8a5a2b')
            B(wood()).add(tr(cbox(16, 34, 13, 3), w/2+44, -d*.27, 7), '#6b4526'); B(cloth()).add(tr(cbox(13, 30, 4, 2), w/2+44, -d*.27, 19), pick(['#c0453a', '#3f78a8', '#d99a34'])); B(gloss(), True).add(tr(ball(6, 12), w/2+48, d*.3, 13), pick(['#e8b84a', '#c0453a'])); lantern(w/2+84, d*.5-2, 34, '#ffc46b', 5)
            for i in range(3): B(wood()).add(tr(cbox(12, 34, 5-i, 1.4), w/2+98+i*13, 0), pick(['#94642f', '#a9753f']))
        if n is not None: B(wood()).add(tr(cbox(4, 40, 24, 2), w/2+over-1, 0, 46, tilt=None), '#e9d3a4'); words(str(n), w/2+over+8, 0, 30, 62, 3, '#7a2f1c', rot=math.pi/2)
    z = gz(x, y); grupo(en, x, y, z, rot); solcaja(x, y, w+16, d+14, rot)
    if porche:
        for s in (-1, 1): solcaja(x+math.cos(rot)*(w/2+52)-math.sin(rot)*s*(d/2), y+math.sin(rot)*(w/2+52)+math.cos(rot)*s*(d/2), 66, 12, rot, 0)
        DATA.setdefault('ven', []).extend([[round(x+math.cos(rot)*0-math.sin(rot)*s_*(d/2+14)), round(y+math.sin(rot)*0+math.cos(rot)*s_*(d/2+14)), round(rot+s_*1.57, 2), 30, 96] for s_ in (-1, 1)]+[[round(x+math.cos(rot)*(w/2+20)), round(y+math.sin(rot)*(w/2+20)), rot, 40, 120]]); lx, ly = w/2+84, d*.5-2; luz(x+math.cos(rot)*lx-math.sin(rot)*ly, y+math.sin(rot)*lx+math.cos(rot)*ly, 170, '255,205,130', .15)
TE = [('#7a4a2c', '#8c5834', '#6a3f25', '#99653d'), ('#4f6b45', '#5f7d50', '#43603c', '#6d8c5c'), ('#8a3f30', '#9c4c3a', '#76352a', '#aa5a45'), ('#3f5f72', '#4c7086', '#365264', '#5a8096')]
def cabanas():
    for i, (x, y, a) in enumerate(CAB):
        cabana(x-40, y, a, 170, 130, TE[i], i+1); p = [(x+math.cos(a+s*1.15)*150, y+math.sin(a+s*1.15)*150) for s in (-1, 1)]
        guirnalda(*p[0], *p[1], 70, n=13, caida=20); [poste(*q, 70) for q in p]; px, py = x-30+math.cos(a+2.1)*150, y+math.sin(a+2.1)*140; tendal(px, py, a+1.5) if i % 2 == 0 else (caja(px, py, 30, .4), barril(px+34, py+8))
        bush(x-150, y-70, 26, gz(x, y), flowers=(['#ff8fb4', '#fff'], .15)); bush(x-150, y+76, 24, gz(x, y), flowers=(['#ffd35c', '#fff'], .15))
def tendal(x, y, a):   # cuerda con la colada
    z = gz(x, y); c, s = math.cos(a), math.sin(a); [(B(wood(), True).add(tube([(x+c*q, y+s*q, z), (x+c*q, y+s*q, z+44)], 3, 8), '#7a4d24'), sol(x+c*q, y+s*q, 7)) for q in (-62, 62)]; B(cloth(), True).add(tube([(x-c*62, y-s*62, z+42), (x, y, z+37), (x+c*62, y+s*62, z+42)], .8, 4), '#efe6d0')
    for i, col in enumerate(['#e8574a', '#f2f2ea', '#4a90c4', '#f0b43c', '#7ab35c']): q = -46+i*23; V = [(q+u, 2+7*w+2*math.sin(u*.6+i), 39-w*24) for w in (0, 1) for u in (-8, -3, 3, 8)]; B(cloth(), True).add(tr((np.array(V, float), [[j, j+1, j+5, j+4] for j in range(3)]), x, y, z, rot=a), col)
def comedor():   # el gran comedor en L, con mesas de merienda, parrilla y mástil con la bandera
    x, y = COM; cabana(x, y-70, 0, 330, 190, TE[2], None, False, 70, 18); cabana(x-110, y+90, math.pi/2, 170, 150, TE[2], None, False, 56, 16)
    z = gz(x, y+30); [B(wood()).add(tr(cbox(10.5, 86, 7, 1.6), x+i*11.4, y+72, z), pick(['#b98448', '#a9753f', '#c99255'])) for i in range(16)]; words('COMEDOR', x+86, y+70, 25, z+62, 3, '#ffe2a0', emit=.3); solcaja(x+86, y+60, 178, 44); [luz(x+q, y+w, 190, '255,196,110', .12) for q, w in ((-130, 60), (0, 80), (120, 90), (230, 60), (-20, -170))]; [(lantern(x+q, y+w, 40, '#ffc46b', 6), luz(x+q, y+w, 150, '255,196,110', .15)) for q, w in ((116, 230), (-70, 260), (290, 110))]; DATA.setdefault('ven', []).extend([[x+q, y+w, a, 34, 110] for q, w, a in ((-60, -168, -1.57), (60, -168, -1.57), (168, -90, 0), (-196, 60, 3.14), (-196, 130, 3.14))])
    for i, (a, b, q) in enumerate([(x+40, y+190, .1), (x+190, y+170, -.12), (x+250, y+40, 1.5), (x+20, y+300, .3)]):
        def mesa():
            for k in range(4): B(wood()).add(tr(cbox(92, 10, 5, 1.4), 0, -16+k*10.7, 24), pick(['#b98448', '#a9753f', '#c99255']))
            for s in (-1, 1): [B(wood()).add(tr(cbox(92, 8, 4, 1.2), 0, s*(37+k*9), 13), pick(['#a9753f', '#94642f'])) for k in (0, 1)]; B(wood()).add(tr(cbox(8, 92, 6, 1), s*32, 0, 9), '#7a4d24')
            if i % 2 == 0: rug(sbox(-26, -20, 26, 20), 29.4, '#d8433f', '#f6efe0', 4, 3); [B(cloth()).add(tr(cbox(6.4, 6.4, .6, .1), -19+u*12.8, -13+v*12.8, 30), '#f6efe0') for u in range(4) for v in range(3)]
            for _ in range(4): px, py = RNG.uniform(-38, 38), RNG.uniform(-13, 13); B(gloss(), True).add(tr(lathe([(6.6, 0), (7, 1), (4, .7), (.3, .7)], 18), px, py, 31), '#f7f3ea'); B(gloss(), True).add(tr(ball(3, 8), px, py, 33), pick(['#d8433f', '#7cb342', '#e8a33a', '#8a5a2b']))
            B(gloss(), True).add(tr(lathe([(4.4, 0), (5, 11), (4.4, 12), (3.6, 10), (.3, 10)], 16), 30, 2, 30), '#4a90c4')
        grupo(mesa, a, b, gz(a, b), q); solcaja(a, b, 92, 86, q, 0)
    px, py = x+196, y-150; z = gz(px, py); [B(stone()).add(tr(cbox(34, 16, 24, 3), px+20*(i-1), py, z), pick(PIED)) for i in range(3)]
    fx, fy = x+330, y-30; z = gz(fx, fy); ringstones(fx, fy, 0, 30, 9, z, 8, PIED); B(metal(), True).add(tube([(fx, fy, z), (fx, fy, z+190)], 3.4, 10), '#e8ecf2'); B(gold(), True).add(tr(ball(6, 12), fx, fy, z+192), '#f0c552'); sol(fx, fy, 20)   # la bandera la mueve el juego
    parrilla(x-10, y+200); [barril(x-230+i*30, y+20+(i % 2)*18) for i in range(3)]; lena(x+210, y-90, math.pi/2)
def parrilla(x, y): z = gz(x, y); B(metal(), True).add(tr(lathe([(10, 0), (22, 14), (24, 24), (21, 25), (19, 21), (.3, 21)], 28), x, y, z+10), '#2a2d34'); [B(metal(), True).add(tube([(x-20, y-15+i*5, z+36), (x+20, y-15+i*5, z+36)], .8, 5), '#9aa3b0') for i in range(7)]; [B(gloss(), True).add(tube([(x-10+i*7, y-7, z+38), (x-10+i*7, y+6, z+38)], 2.2, 8), '#b5532e') for i in range(4)]; B(glow(3)).add(tr(cyl(17, 1, 20, .2), x, y, z+31), '#ff6a1e'); sol(x, y, 24)
def lena(x, y, a, n=5):
    def en(): [tronco((-30, -n*7+j*14+i*7), (30, -n*7+j*14+i*7), 6.6, i*11) for i in range(3) for j in range(n-i)]
    grupo(en, x, y, gz(x, y), a); solcaja(x, y, 64, n*14, a)
def hoguera():   # la plaza de la hoguera: círculo de losas, bancos de tronco en corro, tótems y escenario
    x, y = C; z = gz(x, y)
    for k, (r0, r1, n) in enumerate([(46, 82, 14), (82, 120, 20), (120, 160, 26)]):
        for i in range(n):
            a0, a1 = (i+(k % 2)*.5)*TAU/n, (i+1+(k % 2)*.5)*TAU/n; m = sector(x, y, r0+1.6, r1-1.6, a0+1.8/r1, a1-1.8/r1, 5); B(stone()).add(prism(m, z-6, z+3+RNG.uniform(-1.4, 1.2), 2.4), pick(PIED if k != 1 else ['#c2a67c', '#b2966c', '#d0b48a'], .07)) if RNG.random() > .05*k else None
    ringstones(x, y, 30, 48, 14, z, 16, PIED, b=4)
    for i in range(8): a = i*TAU/8+.2; B(corteza(), True).add(tube([(x+math.cos(a)*30, y+math.sin(a)*30, z+5), (x+math.cos(a)*5, y+math.sin(a)*5, z+46)], 6, 10, 4), pick(['#5a3a20', '#4a2f1a', '#6d4726']))
    B(glow(5), True).add(tr(ball(14, 12), x, y, z+10), '#ff8a2a'); lamp(x, y, z+70, '#ff9a48', 26, 16); sol(x, y, 50); luz(x, y, 420, '255,160,70', .3); DATA['fuego'].append([x, y, 30])
    for i in range(12):   # bancos
        a = i*TAU/12+TAU/24
        if min(abs((a-q+math.pi) % TAU-math.pi) for q in (math.pi/2, math.pi+.3, 0, -.6, 2.3)) < .16: continue
        px, py = x+math.cos(a)*212, y+math.sin(a)*212; q = a+math.pi/2; tronco((px-math.cos(q)*40, py-math.sin(q)*40), (px+math.cos(q)*40, py+math.sin(q)*40), 13, gz(px, py)); solcaja(px, py, 66, 24, q, 0); B(cloth()).add(tr(cbox(24, 24, 3, 1.4), px+math.cos(q)*14, py+math.sin(q)*14, gz(px, py)+22, rot=q), pick(['#c0453a', '#3f78a8', '#d99a34', '#6d9a4a'])) if i % 2 else None
    ex, ey = x, y-330; z = gz(ex, ey)   # escenario de tablas con telón y guitarra
    for i in range(20): B(wood()).add(tr(cbox(11, 116, 16, 1.8), ex-105+i*11.1, ey, z), pick(['#b98448', '#a9753f', '#c99255', '#94642f']))
    for s in (-1, 1): B(corteza(), True).add(tube([(ex+s*112, ey-54, z), (ex+s*112, ey-54, z+96)], 8, 12), '#7d522c'); B(corteza(), True).add(tube([(ex+s*112, ey+54, z), (ex+s*112, ey+54, z+84)], 8, 12), '#7d522c')
    n = 24; V = [(ex-112+224*i/n, ey-54+j*36-(8*math.sin(i/n*math.pi) if j == 0 else 0), z+100-j*8-7*math.sin(i/n*math.pi*4)**2) for i in range(n+1) for j in (0, 1)]; B(cloth(), True).add((np.array(V), [[2*i, 2*i+1, 2*i+3, 2*i+2] for i in range(n)]), np.array([lin('#c0453a' if (i//3) % 2 else '#f2e6c8') for i in range(n+1) for _ in (0, 1)]))
    guirnalda(ex-112, ey+54, ex+112, ey+54, z+84, n=17, caida=14); sol(ex-112, ey+54, 10); sol(ex+112, ey+54, 10); solcaja(ex, ey-44, 236, 40, 0)
    B(wood(), True).add(tr((ball(1, 18)[0]*np.array([15, 11, 4]), ball(1, 18)[1]), ex-54, ey+8, z+20), '#c9782e'); B(wood()).add(tr(cbox(34, 4, 3, 1), ex-28, ey+8, z+20), '#5a3420'); B(soil()).add(tr(cyl(4, .6, 14, .1), ex-52, ey+8, z+24), '#1a1008'); [B(cloth(), True).add(tr(lathe([(17, 0), (18, 12), (15, 20), (15.6, 21), (.3, 21)], 24), ex+q, ey+4, z+16), c) for q, c in ((46, '#c0453a'), (80, '#3f78a8'))]
    for i, a in enumerate((-2.5, -.64)):   # tótems tallados con alas, de diseño propio
        px, py = x+math.cos(a)*286, y+math.sin(a)*286; z = gz(px, py); totem(px, py, z, i)
def totem(x, y, z, k):
    c = [('#c0453a', '#e8b84a', '#3f8a8a'), ('#3f78a8', '#f0c552', '#c0593a')][k]; B(stone()).add(tr(rock(30, .3), x, y, z), '#8c877a')
    for i in range(3): B(wood(), True).add(tr(lathe([(20-i, 0), (22-i, 6), (22-i, 28), (17-i, 34)], 20), x, y, z+i*34), c[i]); [B(wood()).add(tr(cbox(12, 5, 7, 2), x+21-i, y+s*8, z+i*34+16), '#fbf3dc') for s in (-1, 1)]; B(wood()).add(tr(lathe([(6, 0), (.4, 15)], 5), x+18, y, z+i*34+11, tilt=('Y', 1.4)), '#e8b84a')
    for s in (-1, 1): [B(wood()).add(tr(prism(Polygon([(0, -6), (44-j*9, -4+j*2), (52-j*9, 2+j*2), (0, 6)]), 0, 4, 1.4), x, y+s*(12+j*1), z+88-j*8, rot=s*(1.35-j*.17)), [c[0], '#fbf3dc', c[1]][j]) for j in range(3)]
    B(wood(), True).add(tr(ball(15, 18), x, y, z+106), c[1]); [B(gloss(), True).add(tr(ball(3.4, 10), x+10, y+s*7, z+115), '#1c1410') for s in (-1, 1)]; B(wood()).add(tr(lathe([(5, 0), (.3, 18)], 6), x+12, y, z+108, tilt=('Y', 1.5)), '#c0453a'); sol(x, y, 27)
def lago_():
    pp = unary_union(MU).union(ISLA); lago(LAGO.difference(ISLA), water('lagoc', '#0e5f7a', '#52c4c4', '#a9e6e2', scale=2.7), 'agua', orilla=PIED, corte=30, prof=60, puentes=unary_union(MU).buffer(5), s=(10, 22))
    for m, ax in ((MU[0], 0), (MU[1], 1)):   # embarcadero en T
        x0, y0, x1, y1 = m.bounds; n = int(((x1-x0) if ax == 0 else (y1-y0))/11.4)
        for i in range(n): q = (i+.5)*11.4; B(wood()).add(tr(cbox(10.4, 60, 6, 1.6) if ax == 0 else cbox(60, 10.4, 6, 1.6), x0+q if ax == 0 else (x0+x1)/2, (y0+y1)/2 if ax == 0 else y0+q, 6), pick(['#b98448', '#a9753f', '#c99255', '#94642f']))
    for px, py in [(1960, 1040), (1960, 1100), (2070, 970), (2130, 970), (2130, 1070), (2130, 1170), (2070, 1170)]: B(corteza(), True).add(tr(cyl(7, 44, 12, 2), px, py, -14), '#6b4526'); B(cloth(), True).add(tr(torus(8, 2, 18, 6), px, py, 16), '#efe0b8')
    for a, b in [(1790, 1034), (1790, 1106), (1840, 1034), (1840, 1106), (1890, 1034), (1890, 1106)]: DATA['agua'].append([a, b, 10])
    poste(2064, 1176, 60); poste(2136, 964, 60); lz = 7; B(wood()).add(tr(cbox(30, 18, 16, 2), 2100, 986, 12), '#c0453a'); B(gloss(), True).add(tr(torus(12, 4.4, 26, 10), 2100, 1156, 14), '#ff6a3c'); [B(gloss()).add(tr(cbox(6, 10, 9.4, 1), 2100+math.cos(q)*12, 1156+math.sin(q)*12, 10, rot=q), '#fff') for q in (0, 1.57, 3.14, 4.71)]
    # tobogán hinchable y plataforma
    px, py = 2230, 840; B(wood()).add(tr(cbox(104, 104, 12, 3), px, py, -6), '#a9753f'); [B(wood()).add(tr(cbox(104, 11, 3, 1), px, py-46+i*13, 5), pick(['#c99255', '#b98448'])) for i in range(8)]; [B(gloss(), True).add(tr(tube([(-50, 0, 0), (50, 0, 0)], 11, 14), px, py+s*52, -5), '#ff9a3c' if s > 0 else '#ffd23f') for s in (-1, 1)]
    B(gloss(), True).add(tube(cur([(px-20, py, 52), (px+34, py, 40), (px+80, py+6, 14), (px+120, py+10, -4)]), 15, 18), '#3fa9e0'); B(gloss(), True).add(tube(cur([(px-18, py, 62), (px+34, py, 50), (px+80, py+6, 24), (px+118, py+10, 5)]), 9, 14), '#8fdcff'); [B(metal(), True).add(tube([(px-24, py+s*12, 4), (px-24, py+s*12, 66)], 2.4, 8), '#e8ecf2') for s in (-1, 1)]
    for i in range(20):   # calle de nado con corcheras
        t = i/19; B(gloss(), True).add(tr(ball(6, 12), 1900+t*170, 850-t*120, -5), '#ff5a4a' if i % 2 else '#fff'); B(gloss(), True).add(tr(ball(6, 12), 1960+t*170, 930-t*120, -5), '#ff5a4a' if i % 2 else '#fff')
    # isla de cristal: agujas que nacen de la roca
    x, y = 2560, 1150; rocas_(ISLA)
    for i in range(24):
        a, d = i*2.39996, 82*math.sqrt((i+.3)/24); h = (150-d)*RNG.uniform(.8, 1.25); r = RNG.uniform(9, 17)*(1.25-d/130); lx, ly = math.cos(a)*(12+d*.3), math.sin(a)*(12+d*.3); g = lathe([(r*.86, 0), (r, h*.55), (r*.62, h*.86), (.4, h)], 6); V = g[0].copy(); V[:, 0] += V[:, 2]/h*lx; V[:, 1] += V[:, 2]/h*ly; B(mat('cristal', .1, noise=.05, ao=.2, emit=.55, coat=.8)).add((V+np.array([x+math.cos(a)*d, y+math.sin(a)*d, 4]), g[1]), pick(['#59d8ff', '#8ff0ff', '#6fa8ff', '#b79cff'], .08))
    lamp(x, y, 170, '#7fe0ff', 20, 14); luz(x, y, 330, '130,220,255', .1); luz(x, y, 170, '210,245,255', .1)
    for px, py, r in [(1950, 660, 15), (2350, 1290, 18), (2760, 1330, 16), (2300, 1180, 13), (2860, 870, 15), (2040, 1290, 14)]: B(stone()).add(tr(rock(r, .6), px, py, -8), pick(PIED)); matas([px], [py], 9, ['#5f7f3f', '#7a9a4c'])
    for i in range(330):   # juncos y nenúfares
        q = LAGO.buffer(RNG.uniform(-30, 12)).exterior; p = q.interpolate(RNG.random(), normalized=True)
        if fnoise(np.array([p.x]), np.array([p.y]), .006, 3)[0] < .02 or unary_union(MU).buffer(60).contains(p): continue
        matas([p.x]*2, [p.y]*2, RNG.uniform(14, 23), ['#4f7f3a', '#76a84c', '#a3c766'], k=11, alto=1.6) if M.hoyos[0].buffer(4).exterior.distance(p) < 26 else None
        if i % 3 == 0 and LAGO.buffer(-26).contains(p): pass
    for i in range(46):
        q = LAGO.buffer(-RNG.uniform(34, 90)).exterior.interpolate(RNG.random(), normalized=True); r = RNG.uniform(10, 19); a0 = RNG.uniform(0, 6)
        if unary_union(MU).buffer(60).contains(q) or ISLA.buffer(50).contains(q) or q.y < 900 and q.x < 2360: continue
        nenufar(q.x, q.y, -6, r, a0, pick(['#4f8f4a', '#6fae5c', '#3f7a42'])); flower(q.x+2, q.y, -3, 7, RNG.choice(['#ffb0cf', '#fff', '#ffe08a']), n=8) if i % 3 == 0 else None
    # playa: silla del socorrista, toallas, sombrillas y piraguas en su soporte
    px, py = 1640, 1010; z = gz(px, py); [B(wood()).add(tr(cbox(7, 7, 66, 1.6), px+a*17, py+b*17, z), '#f2ead6') for a in (-1, 1) for b in (-1, 1)]; B(wood()).add(tr(cbox(48, 48, 6, 2), px, py, z+64), '#e8574a'); B(wood()).add(tr(cbox(10, 40, 26, 3), px-18, py, z+70), '#f2ead6'); sol(px, py, 27)
    for a, b, q, c in [(1640, 850, .5, '#e8574a'), (1570, 900, .3, '#4a90c4'), (1650, 730, .7, '#f0b43c')]: z = gz(a, b); [B(cloth()).add(tr(tr(cbox(12, 34, 2, .6), -24+i*12, 0, 1), a, b, z, rot=q), c if i % 2 else '#f6f1e2') for i in range(5)]
    sombrilla(1580, 830, '#e8574a'); sombrilla(1585, 700, '#3fa9a0')
    for i, c in enumerate(['#d8483a', '#f0b43c', '#3f8fc4', '#6fae5c']): a, b = 1530, 1010+i*42; grupo(lambda: canoa(c), a, b, gz(a, b)+16, .06); solcaja(a, b, 130, 34, .06, 0)
    [B(wood()).add(tr(cbox(9, 180, 14, 2), 1530+s*34, 1074, gz(1530, 1074)), '#7a4d24') for s in (-1, 1)]
def rocas_(reg): slab(reg, -40, 2, '#6f7a80', stone(), b=8); [B(stone()).add(tr(rock(RNG.uniform(12, 24), .7), p.x, p.y, -4), pick(['#7f8a92', '#6a757c', '#96a1a8'])) for p in [reg.exterior.interpolate(i/22, normalized=True) for i in range(22)]]
def sombrilla(x, y, c):
    z = gz(x, y); n = 12; V = [(0, 0, 74)]+[(math.cos(i*TAU/n)*44, math.sin(i*TAU/n)*44, 52) for i in range(n)]+[(math.cos((i+.5)*TAU/n)*38, math.sin((i+.5)*TAU/n)*38, 50) for i in range(n)]; [B(cloth()).add(tr((np.array([V[0], V[1+i], V[1+n+i], V[1+(i+1) % n]]), [[0, 1, 2], [0, 2, 3]]), x, y, z), c if i % 2 else '#fbf5e4') for i in range(n)]; B(wood(), True).add(tube([(x, y, z), (x, y, z+80)], 2.4, 8), '#f2ead6'); B(gold(), True).add(tr(ball(4, 10), x, y, z+78), '#e8b84a'); sol(x, y, 10)
def canoa(c, L=62, w=16):
    P_ = [(math.cos(a)*L*(1 if abs(math.cos(a)) > .02 else 1), math.sin(a)*w*(1-.25*abs(math.cos(a)))) for a in np.linspace(0, TAU, 40)[:-1]]; Q = Polygon(P_); B(gloss()).add(prism(Q, -8, 5, 3), c); B(wood()).add(prism(Q.buffer(-3.4), 0, 5.8, .5), '#5a3420'); [B(wood()).add(tr(cbox(8, w*1.7, 3, 1), q, 0, 5), '#c99b60') for q in (-28, 0, 26)]; B(gloss(), True).add(tube([(-L+2, 0, 8), (-L+14, 0, 6)], 2.4, 8), '#fff4dc')
def tiendas():   # corro de tiendas de colores con su fogata
    x, y = TIE; fogata(x, y, 22); col = ['#d8583f', '#3f8f9c', '#e0a03a', '#6f8f45', '#8a5aa8', '#c8506f', '#3f6fae']
    for i, c in enumerate(col):
        a = i*TAU/7+.5
        if abs((a+.75+math.pi) % TAU-math.pi) < .4: continue
        px, py = x+math.cos(a)*205, y+math.sin(a)*195; tp = ('iglu', 'tunel', 'cono', 'iglu', 'lisa', 'tunel', 'iglu')[i]; tienda(px, py, 108 if tp != 'tunel' else 116, 96 if tp != 'tunel' else 80, a+math.pi, c, ('#f0e6cc', '#2f4a63', '#e8d3a0', '#fbf3dc', '#efe2c4', '#f2c14a', '#33415c')[i], 50, tp); qx, qy = x+math.cos(a+.38)*165, y+math.sin(a+.38)*160; mochila(qx, qy, col[(i+3) % 7]) if i % 2 else barril(qx, qy, 12)
    for i in range(6): a = i*TAU/6+.2; q = a+math.pi/2; px, py = x+math.cos(a)*82, y+math.sin(a)*82; tronco((px-math.cos(q)*22, py-math.sin(q)*22), (px+math.cos(q)*22, py+math.sin(q)*22), 10, gz(px, py)); solcaja(px, py, 46, 18, q, 0)
    L = [(x+math.cos(a)*275, y+math.sin(a)*255) for a in np.linspace(.2, 5.4, 7)]; [poste(*q, 62) for q in L]; [guirnalda(*p, *q, 74, n=13) for p, q in zip(L, L[1:])]
def mochila(x, y, c): z = gz(x, y); B(cloth()).add(tr(cbox(20, 26, 26, 6), x, y, z, rot=.4), c); B(cloth(), True).add(tr(tr(tube([(-14, 0, 0), (14, 0, 0)], 6, 12), 0, 0, 30), x, y, z, rot=2), '#e8dcc0'); B(leaf()).add(tr(cbox(9, 14, 12, 3), x+13, y+4, z), '#7a4a2a'); sol(x, y, 14)
def arqueria():   # tiro con arco: calles con cal, dianas y arqueros
    x, y = ARC; z = gz(x, y)
    for i in range(5):
        px = x-200+i*100; tx, ty = px, y-120; q = gz(tx, ty); [B(wood(), True).add(tube([(tx+s*24, ty-22, q), (tx+s*6, ty+4, q+66)], 3, 7), '#7a4d24') for s in (-1, 1)]
        def diana():
            B(cloth(), True).add(tr(lathe([(33, 0), (35, 5), (33, 12), (.4, 12)], 36), 0, 0, 0), '#d9bb78')
            for r, c in ((30, '#f5f1e6'), (24, '#23262e'), (18, '#3f8fc4'), (12, '#d8433f'), (6, '#f5cf3f')): B(cloth()).add(tr(cyl(r, 1, 32, .2), 0, 0, 12+(30-r)*.05), c)
            for _ in range(3): a, b = RNG.uniform(-18, 18), RNG.uniform(-18, 18); B(wood(), True).add(tube([(a, b, 12), (a+3, b+22, 26)], 1, 5), '#e8d8b0'); B(cloth()).add(tr(cbox(5, 7, 1, .2), a+3, b+22, 26), pick(['#d8433f', '#3f8fc4', '#fff']))
        inclina(diana, tx, ty, q+38, -.5); solcaja(tx, ty, 72, 40)
        for s in (-50, 50):   # calles de cuerda blanca tensada entre estacas
            if s > 0 and i < 4: continue
            Y = [y-74+k*56 for k in range(5)]; [B(wood(), True).add(tube([(px+s, v, gz(px+s, v)-3), (px+s, v, gz(px+s, v)+15)], 2.6, 7), '#8a5a30') for v in Y]; [B(cloth(), True).add(tube([(px+s, v+56*u, gz(px+s, v+56*u)+13-3*math.sin(u*math.pi)) for u in np.linspace(0, 1, 7)], 1.7, 6), '#f6f2e4') for v in Y[:-1]]
    B(wood(), True).add(tube([(x-256, y+84, gz(x-256, y+84)+3), (x+256, y+84, gz(x+256, y+84)+3)], 5, 10), '#e8dcc0')   # listón blanco desde el que se tira
    for px in (x-280, x+280): z = gz(px, y+100); [B(wood()).add(tr(cbox(6, 6, 40, 1), px, y+100+q, z), '#7a4d24') for q in (-30, 30)]; B(wood(), True).add(tube([(px, y+66, z+38), (px, y+134, z+38)], 3, 7), '#a9753f'); [B(wood(), True).add(tube(cur([(px+4, y+78+i*16, z+4), (px+16, y+78+i*16, z+22), (px+4, y+78+i*16, z+42)]), 1.6, 7), c) for i, c in enumerate(['#c0453a', '#c9782e', '#3f78a8', '#6fae5c'])]; solcaja(px, y+100, 20, 74, 0)
    [paja(x-250+i*62, y-190, 0) for i in range(9)]; solcaja(x, y-150, 520, 100)   # detrás de las dianas no se pasa
def paja(x, y, a): z = gz(x, y); B(mat('paja', .95, noise=.3, nscale=9, bump=.9, bscale=60)).add(tr(cbox(56, 32, 30, 5), x, y, z, rot=a), pick(['#d9b458', '#cda548', '#e4c36a'])); [B(cloth()).add(tr(cbox(2.4, 33, 30.6, 4), x+s*14, y, z, rot=a), '#8a5a2b') for s in (-1, 1)]; solcaja(x, y, 56, 32, a, 0)
def cine():   # cine de verano: sábana entre dos mástiles, mantas, pufs, puesto de palomitas y proyector
    x, y = CIN; z = gz(x, y-190); T0, T1 = y-226, y-104   # pantalla reclinada en un bastidor de madera; de día enseña el cartel pintado y de noche el juego proyecta la película
    pz = lambda v: z+128-v*92; solcaja(x, y-164, 356, 124); [B(corteza(), True).add(tube([(x+s_*172, T0-10, z), (x+s_*172, T0-10, z+132)], 8, 12), '#7d522c') for s_ in (-1, 1)]; [B(corteza(), True).add(tube([(x+s_*172, T0-12, z+128), (x+s_*172, T1+8, pz(1))], 7, 12), '#8a5c32') for s_ in (-1, 1)]
    for yy, zz in ((T0-8, pz(0)), (T1+8, pz(1))): B(corteza(), True).add(tube([(x-186, yy, zz), (x+186, yy, zz)], 8, 12), '#8a5c32'); [B(cloth(), True).add(tr(torus(8.6, 2, 14, 6), x+q, yy, zz, tilt=('Y', 1.57)), '#e8dcc0') for q in (-172, 172)]
    n = 24; pt = lambda u, v, e=0: (x-160+320*u, T0+(T1-T0)*v+1.6*math.sin(u*19), pz(v)+2.4*math.sin(u*14+v*4)+e); quad = lambda u0, v0, u1, v1, e, c, m=12: B(cloth(), True).add((np.array([pt(u0+(u1-u0)*i/m, v0+(v1-v0)*w/4, e) for i in range(m+1) for w in range(5)]), [[5*i+w, 5*i+w+1, 5*i+w+6, 5*i+w+5] for i in range(m) for w in range(4)]), c)
    quad(0, 0, 1, 1, 0, '#f4ecd8', n); quad(.03, .06, .97, .94, 1.2, '#23315e', n); [B(cloth(), True).add(tr(cyl(rr, .6, 24, .1), *pt(u, v, 2.6)), c) for u, v, rr, c in [(.84, .38, 20, '#ffe9a8'), (.81, .33, 4.6, '#e8cc84'), (.87, .46, 3.4, '#e8cc84'), (.86, .29, 2.6, '#e8cc84')]]; [B(cloth()).add(tr(prism(star(0, 0, q, q*.42, 5), 0, .6, .1), *pt(u, v, 2.6)), '#fff6d8') for u, v, q in ((.1, .2, 5), (.2, .74, 4), (.36, .16, 3.4), (.7, .78, 4.4), (.58, .15, 3), (.08, .6, 3))]
    words('ESTA NOCHE', x-34, T0+42, 22, pz(.3)+7, 1.4, '#ffd35c'); words('LA LUNA DE QUESO', x-34, T0+76, 19, pz(.6)+7, 1.4, '#fff6e0'); [B(cloth(), True).add(tube([(x+s_*160, T0+(T1-T0)*v, pz(v)), (x+s_*172, T0+(T1-T0)*v, pz(v)+2)], 1, 5), '#e8dcc0') for s_ in (-1, 1) for v in (.1, .37, .63, .9)]; DATA['pantalla'] = [x-160, round(T0), 320, round(T1-T0)]
    for i, (a, b, q) in enumerate([(-130, -40, .1), (0, -30, -.06), (130, -44, .08), (-75, 60, -.12), (70, 58, .1), (-160, 130, .2), (180, 78, -.15)]):
        c = ['#c0453a', '#3f78a8', '#6fae5c', '#8a5aa8', '#e0a03a', '#3f9c94', '#c8506f'][i]; rug(shapely.affinity.rotate(sbox(x+a-42, y+b-30, x+a+42, y+b+30), math.degrees(q)), gz(x+a, y+b)+9, c, '#f6efdc', 5, 4)
        [B(cloth(), True).add(tr((ball(1, 18)[0]*np.array([12, 9, 6]), ball(1, 18)[1]), x+a+s*18, y+b+14, gz(x+a, y+b)+13), '#fbf3e0') for s in (-1, 1)]; cubo(x+a+4, y+b-10) if i % 2 == 0 else None
    for a, b, c in [(-230, 20, '#d8583f'), (230, 10, '#3f8f9c'), (0, 150, '#e0a03a'), (-235, 110, '#6f8f45')]: B(cloth(), True).add(tr((ball(1, 26)[0]*np.array([30, 28, 20]), ball(1, 26)[1]), x+a, y+b, gz(x+a, y+b)+10), c); B(cloth(), True).add(tr(ball(4, 8), x+a, y+b, gz(x+a, y+b)+29), lin(c)*.6); sol(x+a, y+b, 27)
    puesto(x-250, y+240, 110, 58, .3, ('#d8433f', '#fff4e0'), ('#fff0b0', '#ffe27a', '#fff6d0', '#ffd860')); px, py = x+20, y+230; z = gz(px, py); B(wood()).add(tr(cbox(44, 34, 28, 3), px, py, z), '#7a4d24'); B(metal()).add(tr(cbox(30, 22, 16, 3), px, py, z+28), '#3a3f4a'); [B(metal(), True).add(tr(torus(8, 2.4, 20, 8), px+s*9, py+4, z+46), '#9aa3b0') for s in (-1, 1)]; B(glow(4), True).add(tr(cyl(5, 6, 14, 1), px, py-14, z+34), '#fff2c8'); solcaja(px, py, 46, 38); luz(px, py, 90, '255,240,200', .3)
    P_ = [(x-300, y-120), (x-310, y+100), (x-120, y+290), (x+160, y+290), (x+300, y+100), (x+300, y-120)]; [poste(*q, 70) for q in P_]; [guirnalda(*p, *q, 80, n=13) for p, q in zip(P_, P_[1:])]
def cubo(x, y): z = gz(x, y); [B(cloth()).add(tr(prism(sector(0, 0, .1, 8, i*TAU/10, (i+1)*TAU/10, 3), 0, 12, .4), x, y, z), '#d8433f' if i % 2 else '#fff') for i in range(10)]; [B(gloss(), True).add(tr(ball(2.2, 7), x+RNG.uniform(-5, 5), y+RNG.uniform(-5, 5), z+13), '#fff2b8') for _ in range(14)]
def cuerdas():   # parque de aventura: plataformas en los árboles, puentes de tablas, red y tirolina
    P_ = [(2320, 330), (2500, 240), (2700, 300), (2800, 470), (2620, 560), (2420, 520)]
    for i, (a, b) in enumerate(P_):
        z = gz(a, b); B(corteza(), True).add(tr(lathe([(26, 0), (17, 10), (15, 118)], 14), a, b, z), '#7d5a3a'); B(wood()).add(tr(cyl(13.6, 1.5, 16, .3), a, b, z+117), '#d9b07a'); [B(wood()).add(tr(prism(sector(0, 0, 18, 52, k*TAU/12+.02, (k+1)*TAU/12-.02, 4), 66, 72, 1.6), a, b, z), pick(['#b98448', '#a9753f', '#c99255'])) for k in range(12)]; [B(wood(), True).add(tube([(a+math.cos(k*TAU/6)*47, b+math.sin(k*TAU/6)*47, z+72), (a+math.cos(k*TAU/6)*47, b+math.sin(k*TAU/6)*47, z+96)], 2, 6), '#7a4d24') for k in range(6)]; B(cloth(), True).add(tr(torus(47, 1.4, 32, 5), a, b, z+95), '#efe0b8'); sol(a, b, 20); lantern(a+44, b+14, 97, '#ffc46b', 5); luz(a+20, b+10, 190, '255,196,110', .15)
    for i, (p, q) in enumerate(zip(P_, P_[1:]+P_[:1])):
        z = 76; d = math.hypot(q[0]-p[0], q[1]-p[1]); ux, uy = (q[0]-p[0])/d, (q[1]-p[1])/d; a, b = (p[0]+ux*50, p[1]+uy*50), (q[0]-ux*50, q[1]-uy*50); L = d-100; h = lambda t: z-16*math.sin(t*math.pi); pt = lambda t, o, e: (a[0]+ux*L*t-uy*o, a[1]+uy*L*t+ux*o, h(t)+e)
        for o in (-15, 15): B(cloth(), True).add(tube([pt(t, o, 0) for t in np.linspace(0, 1, 9)], 1.8, 6), '#d8c090'); B(cloth(), True).add(tube([pt(t, o*1.2, 24) for t in np.linspace(0, 1, 9)], 1.4, 6), '#d8c090')
        if i % 3 == 0: [B(wood()).add(tr(cbox(10, 34, 4, 1), *pt((k+.5)/int(L/15), 0, 0), rot=math.atan2(uy, ux)), pick(['#c99255', '#a9753f'])) for k in range(int(L/15))]
        elif i % 3 == 1: [B(corteza(), True).add(tr(cyl(11, 7, 12, 1.4), *pt((k+.5)/int(L/28), 0, -2)), pick(['#c99255', '#b98448'])) for k in range(int(L/28))]
        else: [B(cloth(), True).add(tube([pt(k/14, -15, 0), pt((k+s)/14, 15, 0)], 1.2, 5), '#efe0b8') for k in range(14) for s in (-1, 1) if 0 <= k+s <= 14]
    B(cloth(), True).add(tube([(2800, 470, 100), (2760, 640, 70), (2700, 790, 36)], 1.6, 6), '#4a4f5a'); [B(wood()).add(tr(cbox(7, 26, 4, 1), 2320-52-i*8, 330, 62-i*11), '#a9753f') for i in range(6)]
    z = gz(2560, 400); B(wood()).add(tr(cbox(150, 22, 90, 3), 2560, 392, z), '#8a5a2b'); [B(wood()).add(tr(cbox(24, 24, 3, 1), 2500+i*25, 400, z+90), pick(['#c99255', '#b98448'])) for i in range(6)]; [B(gloss(), True).add(tr(rock(6, .7), 2494+RNG.uniform(0, 132), 404+RNG.uniform(0, 3), z+RNG.uniform(10, 84)), c) for c in ['#e8574a', '#f0b43c', '#3fa9e0', '#6fae5c']*6]; solcaja(2560, 394, 156, 30); [B(cloth()).add(tr(cbox(48, 40, 9, 4), 2510+i*50, 432, z), c) for i, c in enumerate(['#3f78a8', '#c0453a', '#3f78a8'])]
def entrada():   # arco de troncos con el nombre, autobús, aparcabicis y buzón
    x, y = 1600, 3000; [(B(corteza(), True).add(tube([(x+s*130, y, gz(x, y)), (x+s*130, y, gz(x, y)+120)], 13, 14), '#7d522c'), B(stone()).add(tr(rock(30, .4), x+s*130, y, gz(x, y)), '#8c877a'), sol(x+s*130, y, 24)) for s in (-1, 1)]; tronco((x-150, y-4), (x+150, y-4), 11, gz(x, y)+118, '#8a5c32'); B(wood()).add(tr(cbox(258, 62, 9, 4), x, y+26, gz(x, y)+118), '#6b4022'); B(wood()).add(tr(cbox(246, 50, 3, 2), x, y+26, gz(x, y)+127), '#8a5a30'); words('CAMPAMENTO', x, y+16, 27, gz(x, y)+130, 4, '#ffe9b8', emit=.25); words('CRISTAL', x, y+41, 27, gz(x, y)+130, 4, '#9fecff', emit=.7)
    luz(x, y+20, 150, '255,220,160', .1); poste(x-190, y-10, 66); poste(x+190, y-10, 66)
    def bus():
        am = mat('chapa', .3, noise=.04, coat=.7, ao=.5); B(am).add(prism(rrect(-118, -36, 118, 36, 13), 10, 62, 7), '#f2b52c'); B(am).add(prism(rrect(-108, -30, 84, 30, 9), 62, 68, 3), '#f7c84a'); B(gloss()).add(prism(rrect(88, -29, 104, 29, 4), 40, 63.5, 1), '#1d2a3a'); B(am).add(prism(rrect(104, -28, 142, 28, 9), 10, 40, 5), '#f2b52c'); [B(glow(2), True).add(tr(ball(5, 10), 141, s*19, 28), '#fff2c0') for s in (-1, 1)]
        [B(gloss()).add(tr(cbox(24, 1.6, 14, .5), -92+i*30, s*36.4, 40), '#22324a') for i in range(6) for s in (-1, 1)]; [B(gloss()).add(tr(cbox(236, 1.4, 4, .4), 0, s*36.6, 30), '#23262e') for s in (-1, 1)]; [B(soil(), True).add(tr(tr(cyl(15, 11, 20, 3), 0, 0, 0, tilt=('X', math.pi/2)), q, s*35+5, 15), '#17191f') for q in (-76, 70, 116) for s in (-1, 1)]
        [B(metal()).add(tr(cbox(34, 24, 5, 2), q, 0, 68), '#d8dce4') for q in (-100,)]; B(metal(), True).add(tube([(-96, -24, 72), (-16, -24, 72)], 1.6, 6), '#c8ceda'); B(metal(), True).add(tube([(-96, 24, 72), (-16, 24, 72)], 1.6, 6), '#c8ceda'); [B(leaf()).add(tr(cbox(26, 18, 12, 3), -82+i*30, RNG.uniform(-8, 8), 69, rot=RNG.uniform(-.2, .2)), c) for i, c in enumerate(['#c0453a', '#3f78a8', '#6f8f45'])]; words('CAMPAMENTO', 40, 0, 14, 68.4, 1.4, '#23262e')
    grupo(bus, 1240, 3060, gz(1240, 3060), -.1); solcaja(1252, 3058, 268, 78, -.1)
    for i in range(5): px, py = 1850+i*30, 3080; z = gz(px, py); B(metal(), True).add(tube(cur([(px, py-20, z), (px, py-20, z+26), (px, py+20, z+26), (px, py+20, z)]), 2, 8), '#9aa3b0')
    for i, c in enumerate(['#d8433f', '#3fa9a0']): grupo(lambda: ([B(soil(), True).add(tr(tr(torus(13, 1.8, 26, 6), tilt=('X', math.pi/2)), q, 0, 13), '#17191f') for q in (-22, 22)], B(metal(), True).add(tube([(-22, 0, 13), (-4, 0, 30), (16, 0, 30), (22, 0, 13)], 1.9, 8), c), B(metal(), True).add(tube([(16, -11, 37), (16, 11, 37)], 1.6, 7), '#c8ceda'), B(leaf()).add(tr(cbox(12, 7, 4, 2), -7, 0, 32), '#3a2a20')), 1866+i*58, 3082, gz(1866, 3082), 1.5)
    solcaja(1910, 3080, 150, 50)
def abandonada():   # la cabaña que nadie visita: tejado hundido, tablones, valla rota, cuervos y una luz que no debería estar
    x, y = ABA; cabana(x, y, .12, 170, 130, ('#4a4440', '#564e48', '#3f3a37', '#605850'), None, False, 46, 14, True); lamp(x+30, y, 40, '#9fffb0', 9, 10); luz(x+20, y, 150, '150,255,170', .6)
    for i in range(3): a = (x+110, y-40+i*34); B(wood()).add(tr(cbox(8, 50, 5, 1), *a, gz(*a)+30, rot=RNG.uniform(-.5, .5)), '#6b5f52')
    valla([(x-170, y-150), (x+30, y-160), (x+190, y-150)], (x-20, y-156, 40), ('#5a5048', '#665a50'), ('#6b5f54', '#5a5048')); valla([(x-180, y-140), (x-185, y+60), (x-170, y+170)], (x-183, y+20, 50), ('#5a5048', '#665a50'), ('#6b5f54', '#5a5048'))
    for i in range(3): px, py = x-120+i*8, y+130+i*14; B(stone()).add(tr(cbox(26, 9, 34, 5), x-110+i*44, y+140, gz(x, y+140)-3, rot=RNG.uniform(-.2, .2)), '#7a7f7a'); sol(x-110+i*44, y+140, 14)
    seco(x+190, y+60, 60); seco(x-120, y-90, 52)
def seco(x, y, r):
    z = gz(x, y); B(corteza(), True).add(tr(lathe([(r*.28, 0), (r*.17, 10), (r*.12, r)], 10), x, y, z), '#4a4038'); sol(x, y, 14)
    for i in range(7): a = i*TAU/7+RNG.uniform(-.3, .3); q = r*RNG.uniform(.8, 1.2); p1 = (x+math.cos(a)*q*.5, y+math.sin(a)*q*.5, z+r*1.05); p2 = (x+math.cos(a+.25)*q, y+math.sin(a+.25)*q, z+r*1.25); B(corteza(), True).add(tube([(x, y, z+r*.8), p1, p2], 5, 7, 1.4), '#4a4038'); [B(corteza(), True).add(tube([p1, (p1[0]+math.cos(a+s*.9)*q*.4, p1[1]+math.sin(a+s*.9)*q*.4, z+r*1.3)], 2.4, 6, .6), '#53483f') for s in (-1, 1)]
def banos():   # caseta de baños y mapa del campamento
    x, y = BAN; cabana(x, y, 0, 150, 100, TE[3], None, False, 40, 12); z = gz(x, y); B(wood()).add(tr(cbox(8, 8, 60, 2), 1420, 700, gz(1420, 700)), '#7a4d24'); B(wood()).add(tr(cbox(8, 8, 60, 2), 1510, 700, gz(1420, 700)), '#7a4d24'); inclina(lambda: (B(wood()).add(cbox(112, 72, 5, 2), '#8a5a2b'), B(cloth()).add(tr(cbox(100, 60, 1, .3), 0, 0, 5), '#e9dcb4'), plano_()), 1465, 706, gz(1465, 700)+48, .5); words('CAMPING', 1465, 687.2, 7.4, gz(1465, 700)+47, .5, '#f6e7c0'); solcaja(1465, 700, 112, 16); poste(1540, 712, 58)
def huerto():   # huerto, colmenas y tótem de señales
    x, y = 1240, 1130; z = gz(x, y)
    for i in range(4): B(wood()).add(tr(cbox(150, 32, 12, 3), x, y-75+i*50, z), '#8a5a2b'); B(soil()).add(tr(cbox(142, 25, 2, .3), x, y-75+i*50, z+11.5), '#4a3422'); grupo(lambda: surco([1, 0, 3, 2][i], 0, -74, 148), x, y-75+i*50, z+3.6, math.pi/2); solcaja(x, y-75+i*50, 150, 32, 0, 0)
    espanta(x+110, y+10); px, py = 1500, 2020; z = gz(px, py); B(wood()).add(tr(cbox(9, 9, 92, 2), px, py, z), '#7a4d24'); sol(px, py, 9)
    for i, (t, a, c) in enumerate([('LAGO', -.7, '#3f8fc4'), ('CABAÑAS', 3.5, '#c0453a'), ('CINE', .5, '#8a5aa8'), ('ARCO', 1.9, '#6fae5c')]): grupo(lambda: (B(wood()).add(prism(Polygon([(4, -9), (70, -9), (82, 0), (70, 9), (4, 9)]), 0, 5, 1.6), c), words(t, 38, 0, 12, 5, 1.6, '#fff8e4', rot=0 if math.cos(a) > 0 else math.pi)), px, py, z+58+i*8, a, .72)
def espanta(x, y): z = gz(x, y); B(wood(), True).add(tube([(x, y, z), (x, y, z+54)], 3, 8), '#7a4d24'); B(wood(), True).add(tube([(x-34, y, z+38), (x+34, y, z+38)], 2.6, 8), '#7a4d24'); B(cloth()).add(tr(cbox(34, 16, 26, 5), x, y, z+18), '#c0453a'); [B(cloth(), True).add(tube([(x+s*12, y, z+38), (x+s*30, y, z+38)], 6, 10), '#c0453a') for s in (-1, 1)]; B(cloth(), True).add(tr(ball(10, 16), x, y, z+52), '#e8d3a0'); B(cloth(), True).add(tr(lathe([(17, 0), (15, 2), (8, 4), (6, 14)], 22), x, y, z+57), '#a8823a'); briznal(x, y, 7, 20, z+61, z+58, 420, PAJ, .7); briznal(x, y, 1, 7.6, z+73, z+62, 200, PAJ, .7, .15); B(cloth(), True).add(tr(torus(8, 1.5, 28, 8), x, y, z+63), '#3a7a94'); [B(cloth(), True).add(tr(cbox(8, 5, 1.6, .5), x+s*34, y, z+38, rot=u), '#e0b85c') for s in (-1, 1) for u in (-.5, 0, .5)]; sol(x, y, 14)
AGUAS = LAGO
def minigolf():   # minigolf de cinco hoyos: calles de fieltro con su bordillo de madera, molino, rizo, puente, laguito y dinosaurio
    seed(1001); x, y = GOL; z = gz(x, y); fi = mat('fieltro', .95, noise=.06, nscale=9, bump=.25, bscale=90, ao=.45); hoy = []; calles = []
    def calle(P, h, n, c='#3f9c52'):   # P: polilínea o región; h: hoyo; n: número
        g = P if P.geom_type == 'Polygon' else P.buffer(25, cap_style=3, join_style=1); calles.append(g.buffer(6, join_style=1)); slab(g, z-1, z+4, c, fi, .4); slab(g.buffer(6, join_style=1).difference(g), z-2, z+10, pick(['#c99255', '#b98448'], .05), wood(), 1.6); [B(wood()).add(tr(prism(star(0, 0, 5, 2.4, 6), 0, .5, .1), p.x, p.y, z+4), '#5fbf6c') for p in ()]
        B(cloth(), True).add(tr(cyl(6.4, .5, 22, .1), *h, z+4), '#e9f5e0'); B(soil(), True).add(tr(cyl(4.6, .6, 20, .1), *h, z+4.2), '#14100e'); B(wood(), True).add(tube([(*h, z+4), (*h, z+58)], 1.3, 6), '#f3ead6'); V = [(h[0]+u*24, h[1]+v*14+2*math.sin(u*5), z+57-3*u) for u in (0, .33, .66, 1) for v in (0, 1)]; B(cloth(), True).add((np.array(V), [[i*2, i*2+1, i*2+3, i*2+2] for i in range(3)]), ['#d8433f', '#3f78a8', '#e0a03a', '#8a5aa8', '#3f9c94'][n-1]); hoy.append((*h, n))
        words(str(n), h[0]+11, h[1]+7, 11, z+57, 1, '#ffffff')
    calle(LineString([(x-180, y-140), (x-60, y-140), (x-60, y-60)]), (x-60, y-72), 1); calle(LineString([(x+10, y-150), (x+180, y-150), (x+180, y-70)]), (x+180, y-82), 2, '#4aa85a'); calle(LineString([(x-180, y-60), (x-180, y+120)]), (x-180, y+108), 3, '#4aa85a'); calle(shapely.affinity.rotate(Polygon([(x-90, y+40), (x+70, y+40), (x+70, y+92), (x+16, y+92), (x+16, y+150), (x-40, y+150), (x-40, y+92), (x-90, y+92)]), 0), (x-12, y+132), 4); calle(LineString([(x+130, y+10), (x+130, y+140), (x+190, y+140)]), (x+186, y+140), 5)
    def molino():   # molino a caballo de la calle 1
        B(wood(), True).add(tr(lathe([(33, 0), (31, 6), (23, 66), (24, 70), (.3, 70)], 8), 0, 0, 0), '#f3ead6'); [B(wood()).add(tr(cbox(4, 10, 3, .8), math.cos(a)*27, math.sin(a)*27, 34, rot=a), '#3f78a8') for a in np.arange(.39, 6.2, TAU/8)]; B(wood(), True).add(tr(lathe([(29, 0), (26, 8), (12, 24), (.4, 32)], 8), 0, 0, 68), '#d8433f'); B(soil()).add(tr(cbox(62, 24, 22, 8), 0, 0, 3), '#2a1c14')
    grupo(molino, x-110, y-140, z, 0); sol(x-110, y-140, 30); DATA['molino'] = [x-110, y-112]
    B(gloss(), True).add(tube([(x+100+30*math.cos(a), y-150-11+22*(a-1.571)/TAU*1.0, z+34+30*math.sin(a)) for a in np.linspace(-1.571, 4.712, 30)], 5, 10), '#e8574a'); B(gloss(), True).add(tube([(x+100+30*math.cos(a), y-150-11+22*(a-1.571)/TAU*1.0, z+34+30*math.sin(a)+6) for a in np.linspace(-1.571, 4.712, 30)], 1.6, 6), '#ffd35c')
    q = irreg(Point(x-180, y+34).buffer(21), -2, 3, 5, 20); pool(q, z+5, water('mini', '#1f7fa8', '#7fdcea', '#ffffff', scale=2.4), 8, 3); [B(stone()).add(tr(rock(5, .6), *q.exterior.interpolate(t, normalized=True).coords[0], z+4), pick(PIED)) for t in np.linspace(0, 1, 15)[:-1]]; [B(wood()).add(tr(cbox(50, 6.4, 3, .8), x-180, y+12+k*7.4, z+9+5*math.sin(k/6*math.pi)), pick(['#c99255', '#a9753f'])) for k in range(7)]
    def dino():   # dinosaurio de cartón piedra que mira pasar la bola
        el = lambda a, b, c_, rx, ry, rz, col: B(gloss(), True).add(tr((ball(1, 22)[0]*np.array([rx, ry, rz]), ball(1, 22)[1]), a, b, c_), col); el(0, 0, 24, 30, 21, 22, '#6fbf4a'); B(gloss(), True).add(tube(cur([(-22, 0, 22), (-48, 6, 14), (-70, -4, 8)]), 14, 12, 2), '#6fbf4a'); B(gloss(), True).add(tube(cur([(18, 0, 34), (34, 0, 54), (44, 0, 74)]), 12, 12, 9), '#6fbf4a'); el(54, 0, 78, 18, 13, 11, '#7acb54'); [el(56, s_*7, 86, 3.6, 3.6, 3.6, '#ffffff') or el(58, s_*7.6, 88.6, 1.8, 1.8, 1.8, '#17191f') for s_ in (-1, 1)]; [B(gloss(), True).add(tr(lathe([(7, 0), (.4, 15)], 7), a, 0, b), '#ff9a3a') for a, b in ((-40, 20), (-22, 38), (-4, 44), (14, 44), (28, 58))]; [el(a, s_*18, 9, 8, 8, 11, '#5fae3f') for a in (-12, 14) for s_ in (-1, 1)]
    minigolf.calles = calles; grupo(dino, x+62, y-30, z, .5); solcaja(x+62, y-30, 110, 40, .5); caja(x-120, y+178, 26, .3); [B(metal(), True).add(tube([(x-128+k*9, y+170, z+16), (x-134+k*9, y+150, z+50)], 1.3, 6), '#c8ceda') for k in range(3)]; [B(gloss(), True).add(tr(ball(3.4, 10), *p, z+7), c) for p, c in (((x-60, y-104), '#ffffff'), ((x+20, y+62), '#ffd23f'), ((x+130, y+70), '#ff8a7a'), ((x-180, y-34), '#8fd0ff'))]
    puesto(x+30, y+206, 100, 50, 0, ('#3f9c52', '#fff4e0'), ('#ffffff', '#ffd23f', '#ff8a7a', '#8fd0ff')); [poste(x+a, y+b, 62) for a, b in ((-222, -170), (222, -176), (226, 176), (-226, 150))]
def estrellas():   # prado de las estrellas: telescopio grande en su tarima, corro de piedras con las fases de la luna, mantas y termos
    seed(1002); x, y = EST; z = gz(x, y); slab(circle(x, y, 78, 60), z-3, z+7, '#2c3a6a', wood(), 2); [B(wood()).add(prism(g, z+7, z+9, .5), pick(['#a9753f', '#b98448', '#9a6a38'], .05)) for k in range(13) for g in polys(sbox(x-80, y-78+k*12, x+80, y-78+k*12+10.8).intersection(circle(x, y, 74, 60)))]; [B(gold()).add(tr(prism(star(0, 0, q, q*.42, 5), 0, .8, .2), x+math.cos(a)*62, y+math.sin(a)*62, z+9, rot=a), '#ffd35c') for a, q in zip(np.arange(0, TAU, TAU/9), (7, 5, 6)*3)]
    def tel():
        [B(wood(), True).add(tube([(math.cos(a)*36, math.sin(a)*36, 0), (0, 0, 50)], 3.6, 8), '#7a4d24') for a in (.4, 2.5, 4.6)]; B(metal(), True).add(tr(cyl(9, 10, 16, 2), 0, 0, 46), '#3a3f4a'); q = math.pi/2-.5
        def tub(): B(gloss(), True).add(tr(lathe([(9, -56), (9, -40), (13, -38), (15, -10), (15, 48), (18, 50), (18, 62), (15, 62), (15, 52), (.3, 50)], 28), 0, 0, 0), '#f3ead6'); [B(gold(), True).add(tr(torus(r_, 2, 28, 7), 0, 0, h), '#e8b84a') for r_, h in ((13.6, -36), (15.4, 0), (18.4, 50), (18.4, 62))]; B(glass('#bfe6ff')).add(tr(cyl(15, 1, 24, .2), 0, 0, 58), '#bfe6ff'); B(metal(), True).add(tube([(13, 14, -30), (13, 14, 16)], 3, 8), '#3a3f4a')
        inclina(tub, 0, 0, 66, q)
    grupo(tel, x, y-4, z+8, .5); sol(x, y, 34)
    for i in range(8):   # fases de la luna
        a = i*TAU/8-math.pi/2; X, Y = x+math.cos(a)*142, y+math.sin(a)*134; Z = gz(X, Y); B(stone()).add(prism(irreg(Point(X, Y).buffer(25), -2, 3, i, 18), Z-4, Z+16, 4), pick(PIED)); d = circle(X, Y, 16, 36); B(cloth()).add(prism(d, Z+15.6, Z+17, .1), '#1f2a50'); f = i/8; o = 32*(1-abs(1-2*f))*(1 if f < .5 else -1); L_ = d.difference(circle(X-32*(f*2 if f < .5 else f*2-2), Y, 16.2, 36)) if i not in (0, 4) else (d if i == 4 else circle(X, Y, 16, 36).difference(circle(X, Y, 14.6, 36))); slab(L_, Z+17, Z+18.4, '#fff3c8', glow(.9), .2); sol(X, Y, 23)
    for a, b, q, c in ((-150, 142, .6, '#3f4f9a'), (152, 136, -.6, '#8a5aa8'), (148, -142, .6, '#3f9c94')):
        X, Y = x+a*.93, y+b*.93; rug(shapely.affinity.rotate(sbox(X-34, Y-24, X+34, Y+24), math.degrees(q)), gz(X, Y)+5, c, '#f6efdc', 5, 4); B(cloth(), True).add(tr((ball(1, 16)[0]*np.array([11, 8, 5]), ball(1, 16)[1]), X-14, Y-6, gz(X, Y)+10, rot=q), '#fbf3e0'); B(metal(), True).add(tr(cyl(4.4, 17, 14, 1.4), X+16, Y+4, gz(X, Y)+6), '#c0453a')
    B(cloth()).add(tr(cbox(24, 18, .8, .2), x+40, y+44, z+10, rot=.3), '#1f2a50'); [B(cloth()).add(tr(prism(star(0, 0, 2.2, .9, 5), 0, .3, .05), x+40+RNG.uniform(-9, 9), y+44+RNG.uniform(-6, 6), z+11), '#ffe9a8') for _ in range(9)]; [flores(x+a, y+b, 9, 20, ['#9fb8ff', '#ffffff'], (3, 5)) for a, b in ((-166, -30), (168, 10), (20, 172), (-60, -172))]
def hinchable():   # castillo hinchable de colores, cama elástica y soplador
    seed(1003); x, y = HIN; z = gz(x, y); go = mat('goma', .3, noise=.03, coat=.6, ao=.5, bump=.05); CC = ['#e8574a', '#ffc23a', '#3fa9e0', '#6fbf4a', '#b06cd8']
    def cas():
        B(go).add(prism(rrect(-88, -74, 88, 74, 16), 0, 18, 8), '#3f78d8'); [B(go, True).add(tube([(-78, -62+k*13.8, 17), (78, -62+k*13.8, 17)], 7.6, 12), CC[k % 5]) for k in range(10)]
        for a, b in ((-82, -68), (82, -68), (-82, 68), (82, 68)):   # torres por anillos con capirote
            [B(go, True).add(tr((torus(12, 9, 24, 10)[0], torus(12, 9, 24, 10)[1]), a, b, 14+k*13), [CC[0], CC[1]][k % 2]) for k in range(6)]; B(go, True).add(tr(lathe([(24, 0), (20, 10), (10, 32), (1, 46)], 22), a, b, 84), CC[2]); B(go, True).add(tr(ball(5, 12), a, b, 132), CC[1])
        for (a, b), (c, d) in (((-62, -72), (62, -72)), ((-86, -48), (-86, 48)), ((86, -48), (86, 48))): [B(go, True).add(tube([(a, b, 26+k*14), (c, d, 26+k*14)], 8.6, 12), CC[(k+3) % 5]) for k in range(3)]; [B(go, True).add(tr(ball(9, 12), a+(c-a)*t, b+(d-b)*t, 70), CC[1]) for t in (.1, .37, .63, .9)]
        B(go).add(prism(rrect(-34, 70, 34, 116, 10), 0, 9, 4), CC[3]); [B(go, True).add(tube([(s_*62, 72, 22), (s_*40, 74, 22)], 8.6, 12), CC[4]) for s_ in (-1, 1)]
    grupo(cas, x-28, y-26, z, .06); [solcaja(x-28+a, y-26+b, w, d, .06) for a, b, w, d in ((0, -72, 190, 24), (-86, 0, 24, 150), (86, 0, 24, 150))]; [sol(x-28+a, y-26+68, 24) for a in (-80, 84)]
    X, Y = x+130, y+84; [B(metal(), True).add(tube([(X+math.cos(a)*50, Y+math.sin(a)*50, z), (X+math.cos(a)*50, Y+math.sin(a)*50, z+22)], 2.4, 7), '#9aa3b0') for a in np.arange(0, 6.2, TAU/8)]; slab(circle(X, Y, 42, 48), z+20, z+22, '#1d2230', cloth(), .3); B(go, True).add(tr(torus(49, 6, 48, 10, .7), X, Y, z+22), '#3fa9e0'); [B(metal(), True).add(tube([(X+math.cos(a)*42, Y+math.sin(a)*42, z+22), (X+math.cos(a)*45, Y+math.sin(a)*45, z+23)], .8, 5), '#c8ceda') for a in np.arange(0, 6.28, TAU/40)]; slab(star(X, Y, 14, 6, 5), z+22, z+22.6, '#ffd35c', cloth(), .1); sol(X, Y, 50)
    X, Y = x-150, y-84; B(go).add(tr(cbox(30, 26, 26, 7), X, Y, z), '#e0a03a'); B(metal(), True).add(tr(torus(8, 1.6, 18, 6), X, Y, z+27), '#3a3f4a'); B(go, True).add(tube(cur([(X+13, Y+4, z+12), (X+26, Y+12, z+11), (X+44, Y+10, z+12)]), 7, 12), '#3f78d8'); sol(X, Y, 18); [B(leaf()).add(tr(cbox(12, 7, 5, 2), x-54+k*11, y+116+(k % 2)*7, z, rot=.2*k), c) for k, c in enumerate(('#d8433f', '#d8433f', '#3f78a8', '#3f78a8', '#f0b43c'))]
def casarbol():   # la gran casa del árbol: roble enorme talado a la mitad, dos cabañas, pasarela, tobogán, escala de cuerda y columpio de rueda
    seed(1004); x, y = ARB; z = gz(x, y); B(corteza(), True).add(tr(lathe([(62, -4), (44, 14), (36, 40), (34, 90)], 26), x, y, z), '#6b4c30')
    for i in range(8): a = i*TAU/8+RNG.uniform(-.2, .2); L = RNG.uniform(78, 116); B(corteza(), True).add(tubo([(x+math.cos(a)*36, y+math.sin(a)*36, z+22), (x+math.cos(a)*L*.7, y+math.sin(a)*L*.7, z+9), (x+math.cos(a+.2)*L, y+math.sin(a+.2)*L, z-4)], 15, 10, 3), '#5f4329'); sol(x+math.cos(a)*62, y+math.sin(a)*62, 15)
    P = Polygon([(x+math.cos(i*TAU/8+.39)*112, y+math.sin(i*TAU/8+.39)*108) for i in range(8)]); [B(wood()).add(prism(g, z+88, z+93, .8), pick(['#b98448', '#a9753f', '#c99255'], .05)) for k in range(24) for g in polys(sbox(x-116, y-112+k*9.6, x+116, y-112+k*9.6+8.8).intersection(P)) if g.area > 20]; E_ = list(P.exterior.coords)[:-1]; [B(wood(), True).add(tube([(*p, z+90), (*p, z+118)], 3, 7), '#7a4d24') for p in E_]
    for i in range(8):
        if i in (1, 6): continue
        [B(cloth(), True).add(tube([(*E_[i], z+h), (*E_[(i+1) % 8], z+h)], 1.5, 6), '#e8d2a6') for h in (106, 116)]
    def cab(c): B(wood()).add(cbox(78, 62, 34, 3), '#a9753f'); gable(-39, -31, 39, 31, 34, 28, cols=c, over=9, tile=12, ridge='#5a3a22', walls='#b98448'); B(glow(1.4)).add(tr(cbox(15, 2, 13, 1), 14, 32, 14), '#ffd98a'); B(soil()).add(tr(cbox(16, 2, 26, 1), -16, 32, 0), '#2a1c14')
    grupo(lambda: cab(('#4f7a4a', '#446b40', '#5a8a54', '#3a5f38')), x-34, y-44, z+93, -.12); grupo(lambda: cab(('#3f78a8', '#356890', '#4a88ba', '#2c587c')), x+52, y+44, z+93, .5) if 0 else None; solcaja(x-34, y-44, 90, 74, -.12)
    B(corteza(), True).add(tubo([(x+30, y+10, z+86), (x+38, y+18, z+128), (x+66, y+30, z+150)], 20, 12, 12), '#6b4c30'); B(wood(), True).add(tr(cyl(12, 2, 18, .4), x+67, y+30, z+149), '#d9b07a'); [bush(x+66+a, y+30+b, r_, z+138+h, leafs=6.5, dens=.12) for a, b, r_, h in ((0, 0, 24, 8), (22, -14, 18, 0), (-18, 16, 17, 0), (20, 18, 19, -4))]
    slab(circle(x+30, y+62, 27, 36), z+93, z+95, '#c0453a', cloth(), .3); slab(circle(x+30, y+62, 23, 36).difference(circle(x+30, y+62, 19, 36)), z+95, z+95.8, '#f6efdc', cloth(), .1); [B(cloth(), True).add(tr((ball(1, 14)[0]*np.array([9, 8, 5]), ball(1, 14)[1]), x+30+a, y+62+b, z+99), c) for a, b, c in ((-16, 4, '#e0a03a'), (15, -8, '#3f9c94'))]; B(wood()).add(tr(cbox(22, 16, 13, 2), x+66, y-34, z+93, rot=.3), '#8a5a2b'); B(gold()).add(tr(cbox(4, 17, 14, .6), x+66, y-34, z+93, rot=.3), '#e8b84a')   # alfombra, cojines y cofre del tesoro
    B(wood(), True).add(tube([(x-82, y+10, z+92), (x-82, y+10, z+190)], 2.6, 7), '#7a4d24'); V = [(x-82+u*46, y+10+v*24+4*math.sin(u*6), z+188-u*5) for u in np.linspace(0, 1, 9) for v in (0, 1)]; B(cloth(), True).add((np.array(V), [[i*2, i*2+1, i*2+3, i*2+2] for i in range(8)]), '#23262e'); B(cloth(), True).add(tr(cyl(5.4, .5, 16, .1), x-60, y+20, z+190), '#f6efdc')
    T = [(x+98, y-46), (x+150, y-60), (x+186, y-20), (x+182, y+40), (x+160, y+92)]; T_ = cur([(*p, h) for p, h in zip(T, (z+92, z+72, z+46, z+24, z+8))], 3); V = []; m = 9; n = len(T_)   # tobogán
    for i, p in enumerate(T_): q, o = T_[min(n-1, i+1)], T_[max(0, i-1)]; a = math.atan2(q[1]-o[1], q[0]-o[0])+1.571; V += [(p[0]+math.cos(a)*u*16, p[1]+math.sin(a)*u*16, p[2]+9*abs(u)**2.4) for u in np.linspace(-1, 1, m)]
    B(gloss(), True).add((np.array(V), [[i*m+j, i*m+j+1, (i+1)*m+j+1, (i+1)*m+j] for i in range(n-1) for j in range(m-1)]), '#e8574a'); [B(gloss(), True).add(tube(V[e::m], 3, 8), '#ff8a6a') for e in (0, m-1)]; [B(wood(), True).add(tube([(*T[k], z), (*T[k], (z+60, z+38, z+18)[k-1])], 3, 7), '#7a4d24') for k in (1, 2, 3)]; [sol(*p, 18) for p in T[1:4]]
    [B(cloth(), True).add(tube([(x-20+q*9, y+104, z+92), (x-20+q*9, y+138, z+2)], 1.5, 6), '#e8d2a6') for q in (-1, 1)]; [B(wood(), True).add(tube([(x-30, y+104+k*4.8, z+92-k*12.6), (x-10, y+104+k*4.8, z+92-k*12.6)], 1.9, 6), '#c99255') for k in range(8)]
    B(corteza(), True).add(tubo([(x-30, y+16, z+70), (x-90, y+50, z+104), (x-140, y+76, z+112)], 14, 10, 7), '#6b4c30'); DATA['rueda'] = [x-136, y+82]; [bush(x-150+a, y+62+b, r_, z+106, leafs=6.5, dens=.12) for a, b, r_ in ((0, 0, 21), (-20, 12, 16), (12, -14, 15))]
    [barril(x+a, y+b, 13) for a, b in ((60, 132), (86, 146))]; poste(x-60, y+130, 60)
def guinol():   # teatrillo de guiñol con telón, dos títeres y banquitos
    seed(1005); x, y = GUI; z = gz(x, y); solcaja(x, y-84, 150, 60)
    def tea(): B(wood()).add(tr(cbox(150, 46, 52, 4), 0, 0, 0), '#c0453a'); [B(wood()).add(tr(cbox(15, 47, 50, 1), -68+i*27.2, 0, 1), '#f3ead6') for i in range(6)]; B(soil()).add(tr(cbox(112, 34, 3, .6), 0, 2, 51), '#1f1830'); [B(cloth(), True).add(tr(tube([(s_*(58-k*7), -14, 56), (s_*(60-k*5), 16, 54)], 5, 9), 0, 0, 0), '#a8233a') for s_ in (-1, 1) for k in range(4)]; B(wood()).add(tr(cbox(162, 14, 14, 4), 0, -24, 52), '#e0a03a'); [B(cloth(), True).add(tr(ball(8.4, 14), -66+k*22, -16, 62), ['#d8433f', '#f3ead6'][k % 2]) for k in range(7)]; B(gold()).add(tr(prism(star(0, 0, 13, 6, 5), 0, 3, .6), 0, -26, 67), '#ffd35c'); B(wood()).add(tr(cbox(118, 9, 5, 1.6), 0, 23, 51), '#e0a03a')
    grupo(tea, x, y-84, z)
    for j in range(3):
        for s_ in (-1, 1): X, Y = x+s_*52, y-14+j*46; B(wood()).add(tr(cbox(82, 17, 6, 2), X, Y, z+15), pick(['#b98448', '#c99255'])); [B(wood()).add(tr(cbox(7, 15, 16, 1), X+q*32, Y, z), '#7a4d24') for q in (-1, 1)]; solcaja(X, Y, 82, 18, 0, 0)
    P_ = [(x-132, y-110), (x-138, y+112), (x+138, y+112), (x+132, y-110)]; [poste(*p, 62) for p in P_]; [guirnalda(*P_[i], *P_[i+1], z+66, ('#ffd98a', '#ff8a7a', '#8fd0ff'), 10) for i in (0, 2)]; DATA['guinol'] = [x, y-80]
def circulo_():   # círculo en la hierba: anillos perfectos aplastados, un cono de tráfico, cinta y la linterna que alguien olvidó
    seed(1006); x, y = CIR; z = gz(x, y); g = unary_union([circle(x, y, 118, 80).difference(circle(x, y, 96, 80)), circle(x, y, 62, 60).difference(circle(x, y, 42, 60)), circle(x, y, 18, 40)]+[circle(x+math.cos(a)*142, y+math.sin(a)*142, r_, 30) for a, r_ in ((0, 24), (TAU/3, 24), (2*TAU/3, 24))]+[LineString([(x+math.cos(a)*62, y+math.sin(a)*62), (x+math.cos(a)*142, y+math.sin(a)*142)]).buffer(6) for a in (0, TAU/3, 2*TAU/3)]); circulo_.g = g
    X, Y = NR.uniform(x-172, x+172, 30000), NR.uniform(y-172, y+172, 30000); shapely.prepare(g); k = shapely.contains_xy(g, X, Y); X, Y = X[k], Y[k]; V, F = [], []
    a = np.arctan2(Y-y, X-x)+1.571+NR.normal(0, .12, len(X)); L = NR.uniform(12, 20, len(X)); w = 1.1; ca, sa = np.cos(a), np.sin(a); Zz = z+1.2+NR.uniform(0, 2.4, len(X)); q = np.stack([np.stack([X-sa*w, Y+ca*w, Zz], 1), np.stack([X+sa*w, Y-ca*w, Zz], 1), np.stack([X+ca*L, Y+sa*L, Zz+1.2], 1)], 1).reshape(-1, 3); co = np.repeat(np.stack([lin(c) for c in ('#a9b452', '#7f9a40', '#c2c468', '#688a38')])[NR.integers(0, 4, len(X))], 3, 0); B(leaf()).add((q, [[i*3, i*3+1, i*3+2] for i in range(len(X))]), co)
    [B(gloss(), True).add(tr(lathe([(9, 0), (9, 2), (6.4, 2.4), (4.4, 12), (1.4, 22), (.3, 22)], 18), *p, z), '#ff7a2a') or B(gloss(), True).add(tr(cyl(4.9, 4, 18, .5), *p, z+9), '#ffffff') for p in ((x-150, y+34), (x-118, y+104), (x-40, y+152))]; [B(cloth(), True).add(tube([(*p, z+17), ((p[0]+q[0])/2, (p[1]+q[1])/2, z+11), (*q, z+17)], 1.8, 6), '#ffd23f') for p, q in (((x-150, y+34), (x-118, y+104)), ((x-118, y+104), (x-40, y+152)))]; [sol(*p, 9) for p in ((x-150, y+34), (x-118, y+104), (x-40, y+152))]
    B(metal(), True).add(tube([(x+78, y+18, z+5), (x+100, y+26, z+5)], 4, 10, 6), '#3a3f4a'); luz(x+118, y+32, 60, '255,240,190', .2); B(glow(3), True).add(tr(ball(4.4, 10), x+101, y+26.4, z+5), '#fff2c8'); tr_ = [(x+10, y-14), (x+34, y+8)]; [B(gloss(), True).add(tr(ball(3.6, 10), *p, z+4), '#8fffb0') for p in tr_]; luz(x, y, 170, '150,255,190', .16)
def rincones(): minigolf(); estrellas(); hinchable(); casarbol(); guinol(); circulo_()
def arbolado():
    pr = unary_union([Point(x, y).buffer(r) for x, y, r in RADIOS]+[AGUAS.buffer(54)]+[L.buffer(70) for L in CAL.values()]+[sbox(1090, 1000, 1400, 1260), sbox(1420, 640, 1960, 1420), sbox(1080, 2970, 2020, 3200), sbox(1390, 640, 1560, 760)]+[Point(a, b).buffer(150) for a, b in ((2320, 330), (2500, 240), (2700, 300), (2800, 470), (2620, 560), (2420, 520))]+[LineString([(2800, 470), (2760, 640), (2700, 790)]).buffer(125)]); reg = sbox(40, 40, 3160, 3160).difference(pr)
    for i, (x, y) in enumerate(dispersa(reg, 210, 100, 13, 60)): n = float(fnoise(np.array([x]), np.array([y]), .002, 19, 2)[0]); k = 'n' if n > -.05 or RNG.random() < .35 else RNG.choice('vva' if n < -.3 else 'vvo'); copa(x, y, RNG.uniform(60, 94) if k != 'n' else RNG.uniform(54, 82), k, i % 3)
    R2 = sbox(20, 20, 3180, 3180).difference(unary_union([Point(x, y).buffer(r*.72) for x, y, r in RADIOS]+[Point(x, y).buffer(r*.97) for x, y, r in RIN]+[AGUAS.buffer(26)]+[L.buffer(48) for L in CAL.values()]+[sbox(1090, 1000, 1400, 1260), sbox(1420, 640, 1960, 1420), sbox(1080, 2970, 2020, 3200)]+[LineString([(2800, 470), (2760, 640), (2700, 790)]).buffer(48)]))
    for x, y in dispersa(R2, 270, 60, 15):
        k = RNG.random(); z = gz(x, y)
        if math.hypot(x-HIN[0]-130, y-HIN[1]-82) < 105: x += 9e4   # nada encima de la cama elástica
        if k < .42: n = RNG.randint(4, 9); matas(x+NR.normal(0, 24, n), y+NR.normal(0, 18, n), RNG.uniform(18, 28), ['#2f6a34', '#4f8f42', '#76b354'], k=12, alto=1.1)
        elif k < .68: [bush(x+RNG.uniform(-20, 20), y+RNG.uniform(-15, 15), RNG.uniform(12, 22), z, leafs=5.5, dens=.08, flowers=(RNG.choice([['#d8433f', '#ff8a7a'], ['#4f5fc8', '#8a9aff'], ['#fff', '#ffe08a']]), .1) if RNG.random() < .5 else None) for _ in range(2)]
        elif k < .95: s = RNG.uniform(12, 27); B(stone()).add(tr(rock(s, .75), x, y, z+s*.2), pick(PIED)); B(stone()).add(tr(rock(s*.55, .75), x+s*1.2, y+s*.4, z+s*.1), pick(PIED)); sol(x, y, s*.95) if s > 15 else None
        else: a = RNG.uniform(0, 3); L = RNG.uniform(40, 70); tronco((x-math.cos(a)*L, y-math.sin(a)*L), (x+math.cos(a)*L, y+math.sin(a)*L), RNG.uniform(10, 14), z-3, pick(['#6b5a44', '#7a6348', '#5f5140'])); matas(x+NR.uniform(-L*.7, L*.7, 14)*math.cos(a), y+NR.uniform(-L*.7, L*.7, 14)*math.sin(a), 8, ['#5f7f3f', '#7a9a4c'], alto=3); solcaja(x, y, L*2, 26, a, 0)
def plano_():   # el plano del camping que cuelga de los postes: lago, pinar, senderos, tiendas y el «estás aquí»
    c = cloth(); P = lambda g, col, z, h=.35: [B(c).add(prism(q, z, z+h, .08), col) for q in polys(g)]
    P(sbox(-49, -29, 49, -20), '#7a3b24', 6)
    P(irreg(Point(18, 4).buffer(17), -4, 4, 3, 8, 2), '#3f8fae', 6); P(irreg(Point(18, 4).buffer(12), -3, 3, 5, 8, 2), '#6fbdd2', 6.3); P(Point(21, 5).buffer(3), '#8fb45c', 6.6)
    for L in ([(-46, 12), (-30, 7), (-14, 10), (-2, 2), (2, -12), (6, -18)], [(-14, 10), (-10, 20), (4, 25), (30, 25), (46, 20)], [(-30, 7), (-32, -6), (-22, -16)]): P(LineString(cur(L)).buffer(1.1), '#b98a50', 6.4)
    for x, y in ((-44, -8), (-39, -12), (-43, -16), (-36, -4), (-8, -14), (-14, -10), (-12, -17), (40, -14), (44, -8), (36, -17), (42, 9), (-40, 22), (-34, 25), (-46, 26)): P(Polygon([(x-2.8, y+3), (x+2.8, y+3), (x, y-4)]), '#4d7a44', 6.5)
    for x, y, q in ((-23, 2, '#d8433f'), (-18, 18, '#e8a63a'), (-6, -4, '#3f6fa8'), (-26, 16, '#8a5aa8')): P(Polygon([(x-3.4, y+2.6), (x+3.4, y+2.6), (x, y-3)]), q, 6.7); P(Polygon([(x-1, y+2.6), (x+1, y+2.6), (x, y-.6)]), '#3a2418', 7)
    P(Point(-2, 14).buffer(3.6).difference(Point(-2, 14).buffer(1.8)), '#e0352b', 6.8); P(Point(-2, 14).buffer(1.1), '#e0352b', 6.8)
def suelo_():
    CAM = unary_union(M.CAM); shapely.prepare(CAM); PL = LAGO.buffer(1); shapely.prepare(PL)
    def cf(X, Y, Z):
        n1, n2, n3 = fnoise(X, Y, .004, 1), fnoise(X, Y, .02, 2), fnoise(X, Y, .07, 3, 2); t = np.clip(.45+.45*n1+.3*n2, 0, 1); c = ramp(t, [(0, '#2f5a34'), (.5, '#477c3c'), (1, '#6f9d48')])
        for q, R, cc, w in [(C, 270, TIERRA, 90), (COM, 250, '#7a7046', 170), (TIE, 230, '#86704a', 130), (ARC, 230, '#6f8a42', 120), (CIN, 260, '#5f8a42', 140), (CUE, 260, '#7f6c46', 150), (ABA, 190, '#4f4f42', 140), (ENT, 330, TIERRA, 160), (GOL, 210, '#6f8a48', 110), (EST, 130, '#466a44', 120), (HIN, 150, '#6a9a4a', 110), (ARB, 150, '#7a6a44', 120), (GUI, 130, '#86704a', 110)]+[((x, y), 130, '#7d6d46', 110) for x, y, _ in CAB]: k = (1-sm((np.hypot(X-q[0], Y-q[1])+n2*50-R+w/2)/w))[..., None]*.8; c = c*(1-k)+lin(cc)*(1+.25*n3[..., None])*k
        d = shapely.distance(PL, shapely.points(X, Y)); pm = np.clip((1980-X+n2*50)/150, 0, 1)*np.clip((Y-590+n3*50)/130, 0, 1)*np.clip((1330-Y+n2*80)/190, 0, 1); pm = pm*pm*(3-2*pm); w = 34+236*pm; k = (np.clip(1-(d+n2*26-w*.55)/(w*.5), 0, 1)*(.55+.45*pm))[..., None]; c = c*(1-k)+lin('#dcc28c')*(1+.16*n3[..., None])*k   # playa
        m = np.clip(1-shapely.distance(CAM, shapely.points(X, Y))/22+n3*.3, 0, 1)[..., None]*.92; return c*(1-m)+lin(TIERRA)*(1.05+.24*n3[..., None])*m
    def arena(X, Y):   # la misma cuenta que pinta la playa: dónde hay arena de verdad
        n2, n3 = fnoise(X, Y, .02, 2), fnoise(X, Y, .07, 3, 2); d = shapely.distance(PL, shapely.points(X, Y)); pm = np.clip((1980-X+n2*50)/150, 0, 1)*np.clip((Y-590+n3*50)/130, 0, 1)*np.clip((1330-Y+n2*80)/190, 0, 1); pm = pm*pm*(3-2*pm); w = 34+236*pm; return np.clip(1-(d+n2*26-w*.55)/(w*.5), 0, 1)*(.55+.45*pm)
    suelo(cf); gx, gy = np.meshgrid(np.arange(1392, 1930, 9.), np.arange(630, 1310, 9.)); ar = arena(gx, gy) > .3; PLA = LAGO.buffer(178).intersection(sbox(1400, 640, 1920, 1300)).intersection(unary_union([sbox(u-4.6, v-4.6, u+4.6, v+4.6) for u, v in zip(gx[ar], gy[ar])]).buffer(4)); Q = unary_union([*[h.buffer(9) for h in M.hoyos], CAM.buffer(3), PLA, circle(*C, 250), circulo_.g.buffer(2), sbox(GOL[0]-212, GOL[1]-182, GOL[0]+222, GOL[1]+232), Point(*EST).buffer(80), Point(*GUI).buffer(118), sbox(HIN[0]-122, HIN[1]-106, HIN[0]+66, HIN[1]+94), Point(*TIE).buffer(170), Point(1600, 3080).buffer(170), irreg(sbox(1112, 3022, 1376, 3100), -14, 16, 5, 24), *[sbox(1165, 1039+k*50, 1315, 1071+k*50) for k in range(4)], *[irreg(Point(x+84, y).buffer(66), -24, 22, int(y), 16) for x, y, _ in CAB]]); A_ = sbox(0, 0, 3200, 3200)
    briznas(A_.difference(Q), .075, ('#3f7a35', '#7fb64e', '#33662c')); L_ = Q.buffer(10); shapely.prepare(L_)
    X, Y = NR.uniform(0, 3200, 15000), NR.uniform(0, 3200, 15000); k = (fnoise(X, Y, .002, 19, 2) > 0) & libre(L_, X, Y); matas(X[k], Y[k], 6, ['#8a5f32', '#a3743c', '#6f4a26'], k=3, alto=.2)   # pinaza
    seed(9)
    for x, y in dispersa(A_.difference(Q.buffer(24)), 130, 78, 8): flores(x, y, RNG.randint(5, 12), 20, RNG.choice([['#ffffff', '#fff3c4'], ['#9fb8ff', '#d5e0ff'], ['#ffd35c', '#fff0b8'], ['#ff8a7a', '#ffd8c6']]), libre=L_)
def remate():   # (lo último, para no mover el azar de nadie) césped corto entre las calles del minigolf, que se despeina hacia el bosque en vez de acabar a escuadra
    seed(1011); x, y = GOL; CA = unary_union(minigolf.calles).buffer(1.5); g = irreg(sbox(x-226, y-196, x+236, y+246), -14, 16, 7, 34).difference(CA).difference(unary_union(M.CAM).buffer(3)); den = irreg(sbox(x-196, y-166, x+206, y+216), -26, 12, 8, 40)
    briznas(g.intersection(den), .1, ('#4c8a3a', '#8cc25a', '#3f7a34'), (3, 6), 2.1); briznas(g.difference(den), .085, ('#3f7a35', '#7fb64e', '#33662c'), (5, 11)); X, Y = pts_in(g.difference(den), 170); matas(X[26:], Y[26:], 10, ['#5f9a3a', '#86bd4e', '#3f7a34'], k=7, alto=.8); matas(X[:26], Y[:26], 7, ['#5f9a3a', '#86bd4e', '#3f7a34'], ['#ffffff', '#fff3c4'], k=6, alto=.8); shapely.prepare(CA)
    for a, b in ((x-28, y-22), (x+104, y+118), (x-116, y-14), (x+58, y-88), (x+150, y-24)): X, Y = np.array([RNG.gauss(a, 13) for _ in range(9)]), np.array([RNG.gauss(b, 11) for _ in range(9)]); k = ~shapely.contains_xy(CA.buffer(5), X, Y); matas(X[k], Y[k], 6.4, ['#5f9a3a', '#86bd4e'], ['#ffffff', '#ffd6e4'], k=6, alto=.7)
# ---------------------------------------------------------------- piezas: vecinos del campamento
def pino(cx, cy, R, sd, hue):   # abeto desde arriba: nueve pisos de ramas, cada una con sus ramitas de aguja; oscuro por dentro y tierno en las puntas
    seed(sd); V, F, C_ = [], [], []; c1 = lin(hue[3])
    for k in range(9):
        r = R*(1-k/9.4); n = 15-k; z = k*21; o = RNG.uniform(0, 1)
        for i in range(n):
            a = (i+o)*TAU/n+RNG.uniform(-.1, .1); L = r*RNG.uniform(.82, 1.08); c0 = jit(RNG.choice(hue[:3]), .16); m = max(7, int(L/5)); cv = RNG.uniform(-.16, .16); pt = lambda t: (math.cos(a+cv*t)*L*t, math.sin(a+cv*t)*L*t, z+14-30*t*t); B(leaf(), True).add(tr(tube([pt(q/6) for q in range(7)], 2.4, 5, .8), cx, cy), c0*.6)
            for j in range(m+1):
                t = .08+.92*j/m; x_, y_, z_ = pt(t); w = (L*.34*math.sin(math.pi*min(1, t*.78+.2))**.7+3)*RNG.uniform(.82, 1.12)
                for s in ((-1, 1) if j < m else (0,)):
                    for e in range(3):   # tres abanicos de agujas por ramita
                        q = a+cv*t+s*(1.0-.35*t+(e-1)*.2); l = w*(1-.16*abs(e-1)); ca, sa = math.cos(q), math.sin(q); h = 1.7; b = len(V)
                        V += [(cx+x_-sa*h*.5, cy+y_+ca*h*.5, z_), (cx+x_+ca*l*.55-sa*h, cy+y_+sa*l*.55+ca*h, z_+2.2), (cx+x_+ca*l, cy+y_+sa*l, z_-4), (cx+x_+ca*l*.55+sa*h, cy+y_+sa*l*.55-ca*h, z_+.6), (cx+x_+sa*h*.5, cy+y_-ca*h*.5, z_)]; F.append([b+4, b+3, b+2, b+1, b])
                        u = np.clip(t*.55+k*.045+RNG.uniform(-.1, .1), 0, 1); C_ += [mix(c0*.75, c1, u*g) for g in (.25, .6, 1, .6, .25)]
    B(leaf()).add((np.array(V, float), F), np.array(C_))
def copas(out):
    for v, H in enumerate([('#143d26', '#1a4a2c', '#103322', '#5f9a48'), ('#174333', '#1d523c', '#123629', '#62a077')]): pino(130+v*260, 130, 104, 41+v, H)
    pino(650, 130, 98, 47, ('#26501f', '#305f28', '#1e431c', '#93b84e')); shoot(out, 0, 0, 1040, 260, 1.4, 48, alpha=True)
def piezas(out):
    import gente as g
    def campista(cam, gorra, pelo, moch, mel=0): g.cuerpo(cam, '#6a5a3c', .84, False); g.cabeza(pelo=pelo, melena=mel); B(cloth(), True).add(tr(lathe([(8.4, 0), (8.2, 4), (5, 7.4), (.4, 8)], 24), 0, 0, 32), gorra); B(cloth(), True).add(tr((ball(1, 16)[0]*np.array([6, 6.4, 1.4]), ball(1, 16)[1]), 8, 0, 33), gorra); B(cloth()).add(tr(cbox(11, 17, 17, 4), -12, 0, 9), moch); B(cloth(), True).add(tr(tr(tube([(-9, 0, 0), (9, 0, 0)], 3.6, 10), rot=math.pi/2), -12, 0, 28), '#efe0b8')
    def monitor(): g.cuerpo('#d8433f', '#3f5a78'); g.cabeza(pelo='#6b3f22', melena=2); B(gloss(), True).add(tr(ball(2, 8), 9, 4, 17), '#f5cf3f'); [g.brazo(s, [(7, s*12, 17)], '#d8433f') for s in (-1, 1)]; B(wood()).add(tr(cbox(12, 15, 2, .6), 13, 9, 18), '#8a5a2b'); B(cloth()).add(tr(cbox(10, 12, .6, .2), 13, 9, 20), '#fffaf0')
    def malvavisco(): g.cuerpo('#f0b43c', '#4a6a8a', .84, False); g.cabeza(pelo='#2a2230', melena=1); g.brazo(1, [(9, 8, 17), (15, 5, 16)], '#f0b43c'); B(wood(), True).add(tube([(12, 6, 15), (44, 1, 20)], .9, 6), '#7a4d24'); [B(cloth(), True).add(tr(tr(cyl(4, 5, 14, 1.4), tilt=('Y', math.pi/2)), 36+i*5.6, 1.6, 19.4), c) for i, c in enumerate(['#fff7ea', '#f2d9a8'])]
    def arquera(): g.cuerpo('#6f8f45', '#5a4630', .9, False); g.cabeza(pelo='#c9782e', melena=3); g.brazo(1, [(8, 13, 19), (19, 9, 20)], '#6f8f45'); g.brazo(-1, [(4, -13, 19), (6, -6, 20)], '#6f8f45'); B(wood(), True).add(tube(cur([(10, -16, 20), (21, -6, 20), (22, 8, 20), (13, 27, 20)]), 1.5, 8), '#8a3f20'); B(cloth(), True).add(tube([(10, -16, 20), (6, 2, 20), (13, 27, 20)], .5, 4), '#fff'); B(wood(), True).add(tube([(5, 2, 21), (30, 9, 21)], .8, 5), '#efe0b8')
    def mapache():
        c = '#8a8d94'; g.elip(-2, 0, 11, 13, 8.6, 9, c); g.elip(11, 0, 14, 7.6, 7.4, 6.8, '#a4a7ae'); [g.elip(14.6, s*3.4, 17, 2.8, 2.6, 2, '#23252c') for s in (-1, 1)]; g.elip(17.6, 0, 13.4, 4, 2.8, 2.6, '#f2f0ea'); g.elip(21.2, 0, 14.4, 1.4, 1.5, 1.3, '#14151a'); [g.elip(7.4, s*5.8, 19.4, 2.4, 2.2, 2.6, '#5a5d66') for s in (-1, 1)]; [B(gloss(), True).add(tr(ball(1, 8), 16, s*3.4, 18.8), '#ffe9a0') for s in (-1, 1)]; [g.elip(-15-i*4.6, 0, 11, 3.4, 6-abs(i-2)*.5, 5.4-abs(i-2)*.5, ['#23252c', '#a4a7ae'][i % 2]) for i in range(6)]; [g.elip(q, s*6, 3, 3, 2.6, 3.4, '#33353d') for q in (-8, 7) for s in (-1, 1)]
    def pato(): g.elip(-1, 0, 7, 11, 7.4, 6.4, '#a98a62'); g.elip(-9, 0, 9, 5, 4.4, 3.4, '#4a3a2c'); [g.elip(-2, s*5.6, 10, 8, 2.6, 3, '#8a6c48', rot=-s*.08) for s in (-1, 1)]; g.elip(8.4, 0, 13, 5, 4.6, 4.8, '#1f7a4a'); g.elip(6.4, 0, 9.4, 4, 4.4, 2.4, '#fff'); g.elip(14, 0, 12, 3.6, 2.4, 1.2, '#f0b43c'); [B(gloss(), True).add(tr(ball(.9, 8), 11, s*2.8, 16), '#0d0d10') for s in (-1, 1)]
    def patito(): g.elip(0, 0, 5, 6.6, 5, 4.6, '#ffd84a'); g.elip(5.6, 0, 9, 3.8, 3.6, 3.6, '#ffe06a'); g.elip(9.6, 0, 8.4, 1.8, 1.4, .8, '#ff9a3c')
    for i, f in enumerate([lambda: campista('#4a90c4', '#c0453a', '#5b3a22', '#e0a03a'), lambda: campista('#e8574a', '#f0b43c', '#2a2230', '#6f8f45', 3), lambda: campista('#6fae5c', '#3f5fa8', '#c9782e', '#8a5aa8', 1), monitor, malvavisco, arquera, mapache, pato]): seed(700+i); grupo(f, 65+i*130+(17 if i == 6 else 0), 65, 0, 0, [2.4, 2.4, 2.4, 2.4, 2, 2, 1.9, 3][i])
    def bote(k, c, d):
        canoa(c, 78, 19)
        for j, q in enumerate((-26, 22)): grupo(lambda: (g.cuerpo(d[j], '#ff8a3a', .8, False), g.cabeza(pelo=['#5b3a22', '#c9782e', '#2a2230', '#e8c46a'][k*2+j], melena=j*2), B(cloth(), True).add(tr(torus(8, 3, 20, 8), 0, 0, 18), '#ff8a3a')), q, 0, 4)
    grupo(lambda: bote(0, '#d8483a', ('#4a90c4', '#f2f2ea')), 160, 230, 14, 0, 1.45); grupo(lambda: bote(1, '#3f8fc4', ('#f0b43c', '#6fae5c')), 430, 230, 14, 0, 1.45); grupo(patito, 600, 230, 0, 0, 3)
    B(wood()).add(tr(cbox(86, 4, 4, 1.4), 760, 230, 8), '#c99255'); [B(wood()).add(tr(prism(rrect(-13, -8, 13, 8, 6), 0, 3, 1), 760+s*52, 230, 8), '#d8483a') for s in (-1, 1)]   # remo
    grupo(g.perro, 930, 230, 0, 0, 2.6); shoot(out, 0, 0, 1040, 300, 1.4, 40, alpha=True)
if __name__ == '__main__': correr('camping', [senderos, lago_, hoguera, cabanas, comedor, tiendas, arqueria, cine, cuerdas, entrada, abandonada, banos, huerto, rincones, arbolado, suelo_, remate], {'piezas': piezas, 'copas': copas})
