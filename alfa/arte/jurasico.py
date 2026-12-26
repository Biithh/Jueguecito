"""Parque jurásico (3200×3200): centro de visitantes con tejado de palma y esqueleto, recinto del tiranosaurio con foso, corral de raptores con pasarelas, aviario de cristal,
laguna de los cuellos largos, pradera de los herbívoros, vía de coches eléctricos, central de energía, nido con huevos y la gran puerta de antorchas. Diseño propio.
python jurasico.py salida.png [escala] [muestras] [caja] · … piezas | dinos"""
from mapa import *
def hf(X, Y):   # suave; llano bajo la central y el helipuerto
    k = np.minimum(np.clip((np.maximum(np.abs(X-2700)-270, np.abs(Y-2720)-230))/60, 0, 1), np.clip((np.hypot(X-2990, Y-1190)-120)/60, 0, 1)); return (8*fnoise(X, Y, .003, 25)+3*fnoise(X, Y, .012, 26))*k
mundo(3200, hf); M.sol = dict(sun=4.3, elev=48, az=-126, warm=(1, .91, .74), skyk=1.2)
REX = (2050, 250, 950, 750); RAP = (220, 2280, 640, 620); VIS = (1330, 1120, 540, 260); AVI = (640, 640); LAG = (2560, 1720); PRA = (640, 1560); CEN = (2700, 2720); PUE = (1600, 3010); NID = (1330, 620); HEL = (2990, 1190); EXC = (1820, 640); QUI = (1890, 1660); PLA = (1600, 1640)
PIED = ['#8f8f7f', '#78796a', '#a5a592', '#69695d']; HOR = ['#b9bcb4', '#a9aca4', '#c6c9c1']; TIERRA = '#8f6b42'; HOJ = ['#2f6a34', '#4f8f42', '#76b354']
VIA = suave(LineString([(1600, 3235), (1600, 2870), (1600, 2560), (1640, 2300), (1760, 2160), (2050, 2110), (2130, 1900), (2060, 1500), (2120, 1260), (2330, 1110), (2525, 1090)]))
VIA2 = suave(LineString([(1640, 2300), (1420, 2200), (1130, 2160), (900, 2110), (700, 2120), (540, 2180)])); CAM_ = {k: suave(LineString(v)) for k, v in dict(
    plaza=[(1600, 1400), (1600, 1560), (1600, 1800), (1620, 2060), (1640, 2300)], oeste=[(1440, 1650), (1330, 1640), (1150, 1600), (1000, 1560), (860, 1566), (690, 1556)], avi=[(1330, 1250), (1160, 1160), (1010, 980), (900, 820)], nido=[(1160, 1160), (1230, 980), (1296, 830), (1322, 722)], central=[(2050, 2110), (2250, 2300), (2420, 2480), (2500, 2600)], lag=[(2100, 1800), (2190, 1790)], heli=[(2330, 1110), (2560, 1190), (2740, 1170), (2880, 1185)], exc=[(2080, 1300), (1990, 1100), (1880, 900), (1840, 770)], qui=[(1770, 1650), (1830, 1656)]).items()}
LAGO = irreg(unary_union([Point(2560, 1660).buffer(270), Point(2790, 1860).buffer(230), Point(2420, 1850).buffer(180)]).buffer(-70).buffer(70), -20, 24, 51, 56)
def caja_r(x, y, w, h): return sbox(x, y, x+w, y+h)
def pol_(x, y, a, r): return x+math.cos(a)*r, y+math.sin(a)*r
def via():   # calzada de tierra roja con el raíl de los coches por el centro
    for L in (VIA, VIA2):
        M.CAM.append(L.buffer(52)); n = int(L.length/30)
        for i in range(n):
            p, q = L.interpolate(i*30+4), L.interpolate(i*30+6); a = math.atan2(q.y-p.y, q.x-p.x)
            B(stone()).add(tr(cbox(27.6, 25, 6, 1.6), p.x+13*math.cos(a), p.y+13*math.sin(a), gz(p.x, p.y)-3.4, rot=a), pick(HOR)); B(metal()).add(tr(cbox(29.4, 5, 5, 1), p.x+13*math.cos(a), p.y+13*math.sin(a), gz(p.x, p.y)+2, rot=a), '#4a4f58')
            if i % 7 == 3: B(gloss()).add(tr(cbox(12, 25.4, 6.2, 1.6), p.x+13*math.cos(a), p.y+13*math.sin(a), gz(p.x, p.y)-3.3, rot=a), '#f2b92c')
        for s in (-1, 1):
            e = L.parallel_offset(56, 'left' if s > 0 else 'right'); e = e if e.geom_type == 'LineString' else max(e.geoms, key=lambda g: g.length)
            for i in range(int(e.length/46)):
                p = e.interpolate(i*46+RNG.uniform(0, 14))
                if min(VIA.distance(p), VIA2.distance(p), *[c.distance(p) for c in CAM_.values()]) > 44 and not caja_r(*RAP).buffer(30).contains(p): B(stone()).add(tr(rock(RNG.uniform(6, 12), .5), p.x, p.y, gz(p.x, p.y)), pick(PIED))
    for (x, y), a in (((2525, 1090), math.atan2(-20, 195)), ((540, 2180), math.atan2(60, -160))):   # placas giratorias: donde acaba el raíl los coches dan la vuelta
        z = gz(x, y); M.CAM.append(Point(x, y).buffer(92)); B(stone()).add(tr(cyl(80, 6, 56, 2), x, y, z-5), '#8f8a80'); B(metal()).add(tr(cyl(71, 4, 56, 1), x, y, z), '#6d7580')
        [B(gloss()).add(prism(Polygon([pol_(x, y, k*TAU/20+q, w) for q, w in ((0, 73), (0, 79), (.16, 79), (.16, 73))]), z+1, z+3.4, .4), '#f2b92c' if k % 2 else '#2c2f36') for k in range(20)]
        [B(wood()).add(tr(cbox(12, 46, 4, 1), x+math.cos(a)*q, y+math.sin(a)*q, z+4, rot=a), pick(['#7a5636', '#6a4a2e'])) for q in range(-56, 60, 16)]; B(metal()).add(tr(cbox(136, 6, 5, 1), x, y, z+8, rot=a), '#4a4f58'); B(metal(), True).add(tr(cyl(13, 4, 24, 1.4), x, y, z+9), '#b8864a')
        c_ = (x+math.cos(a)*104, y+math.sin(a)*104); B(stone()).add(tr(cbox(16, 74, 26, 3), *c_, z, rot=a), '#a39c8e'); [B(gloss()).add(tr(cbox(17.4, 9, 27, 2), c_[0]-math.sin(a)*q, c_[1]+math.cos(a)*q, z, rot=a), '#d8402f') for q in (-27, -9, 9, 27)]; [(B(glow(3), True).add(tr(ball(5, 12), c_[0]-math.sin(a)*q, c_[1]+math.cos(a)*q, z+31), '#ff8a5a')) for q in (-31, 31)]; solcaja(*c_, 16, 74, a)
    for L in CAM_.values(): camino(L, 60, ['#b59a72', '#a58a62', '#c4aa82', '#97805a'], 4, z=2, Lx=28, falta=.08, fuera=unary_union([VIA.buffer(38), VIA2.buffer(38), LAGO.buffer(8)]), kk=.12)
def fronda(X0, Y0, Z0, r, anillos, c1, c2, ancho=.2, sube=34, foliolos=17, grosor=3.2, cae=30):   # corona de hojas pinnadas: helechos y palmeras
    c1, c2 = (lin(c) if isinstance(c, str) else np.array(c) for c in (c1, c2))
    for ring, (nf, Lf, z0) in enumerate(anillos):
        for i in range(nf):
            Lr = Lf*r; a = i*TAU/nf+ring*.43+RNG.uniform(-.12, .12); L_ = Lr*RNG.uniform(.88, 1.06); cv = RNG.uniform(-.3, .3); P_ = []; k_ = r
            for k in range(foliolos+1): t = k/foliolos; q = a+cv*t*t; P_.append((X0+math.cos(q)*L_*t, Y0+math.sin(q)*L_*t, Z0+k_*(z0+sube/100*math.sin(t*2.5)-cae/100*t*t)))
            B(wood(), True).add(tube(P_, 1.8*r/100+.4, 6, .4), mix(c1, '#5a5a2a', .4)); VV, C_ = [], []
            for k in range(1, foliolos+1):
                x_, y_, z_ = P_[k]; t = k/foliolos; w = Lr*ancho*math.sin(math.pi*min(1, t*.86+.13))**.7; q = math.atan2(P_[k][1]-P_[k-1][1], P_[k][0]-P_[k-1][0]); h = grosor*r/100*1.1
                for sd in (-1, 1): u = q+sd*(1.12-.4*t); ca, sa = math.cos(u), math.sin(u); VV += [(x_, y_, z_), (x_+ca*w*.45-sa*h, y_+sa*w*.45+ca*h, z_+2), (x_+ca*w, y_+sa*w, z_-.09*w-3), (x_+ca*w*.45+sa*h, y_+sa*w*.45-ca*h, z_-1)]; C_ += [mix(c1, c2, np.clip(t*.5+.2+ring*.14+RNG.uniform(-.14, .14), 0, 1))]*4
            F = []; [F.extend([[4*j, 4*j+3, 4*j+2], [4*j, 4*j+2, 4*j+1]]) for j in range(len(VV)//4)]; B(leaf()).add((np.array(VV), F), np.array(C_))
def helecho(x, y, r): fronda(x, y, gz(x, y), r, [(9, 1, .22), (6, .62, .4)], pick(['#1f5a30', '#2a6a34']), pick(['#5fae4a', '#7cc452']), .2, 40, 11, 5)
def palmera(x, y, r, v): z = gz(x, y); B(corteza(), True).add(tube([(x+4, y+6, z), (x+8, y+2, z+r*.7), (x, y, z+r*1.3)], r*.12, 12, r*.08), '#8a6f4c'); [B(leaf(), True, 'sombra').add(tr(tube([(0, 0, r*1.3), (r*.5, 0, r*1.5), (r, 0, r*1.05)], r*.17, 6, r*.03), x, y, z, rot=i*TAU/10+v), '#305020') for i in range(10)]; DATA['copa'].append([round(x), round(y), round(r), 'p', v]); sol(x, y, max(10, r*.17))
def corteza(): return mat('corteza', .9, noise=.32, nscale=5, bump=.7, bscale=36, ao=.75)
def seto_reg(reg, n, sep=46, sd=3, h=(24, 42)):
    for x, y in dispersa(reg, n, sep, sd): helecho(x, y, RNG.uniform(*h)) if RNG.random() < .6 else matas(x+NR.normal(0, 18, 6), y+NR.normal(0, 14, 6), RNG.uniform(16, 26), HOJ, k=12, alto=1.1)
def hiladas(x0, y0, x1, y1, z0, h, cols, ridge=True, vuelo=0):   # tejado de palma por hiladas deshilachadas, a cuatro aguas
    cx, cy = (x0+x1)/2, (y0+y1)/2; w, d = x1-x0, y1-y0; n = int(d/2/10)
    for k in range(n):
        t = k/n; a0, b0, a1, b1 = x0+d/2*t, y0+d/2*t, x1-d/2*t, y1-d/2*t; per = [(a0, b0, a1, b0, 0, -1), (a1, b0, a1, b1, 1, 0), (a1, b1, a0, b1, 0, 1), (a0, b1, a0, b0, -1, 0)]; VV, C_ = [], []
        for ax, ay, bx, by, nx, ny in per:
            L = math.hypot(bx-ax, by-ay); m = int(L/4.6)
            for i in range(m): s = (i+RNG.random())/m; px, py = ax+(bx-ax)*s, ay+(by-ay)*s; l = RNG.uniform(20, 32); w_ = RNG.uniform(2, 3.4); z = z0+h*t; j = RNG.uniform(-3, 3); tx, ty = -ny, nx; VV += [(px+nx*(l-13)+tx*j-tx*w_*.4, py+ny*(l-13)+ty*j-ty*w_*.4, z-6), (px+nx*(l-13)+tx*j+tx*w_*.4, py+ny*(l-13)+ty*j+ty*w_*.4, z-6), (px-nx*13+tx*w_, py-ny*13+ty*w_, z+h/n+5), (px-nx*13-tx*w_, py-ny*13-ty*w_, z+h/n+5)]; C_ += [jit(RNG.choice(cols), .16)*(.66+.62*t)*(1.16 if nx < 0 or ny < 0 else .84)]*4
        F = [[4*j, 4*j+1, 4*j+2, 4*j+3] for j in range(len(VV)//4)]+[[4*j+3, 4*j+2, 4*j+1, 4*j] for j in range(len(VV)//4)]; B(mat('palma', .92, noise=.2, nscale=8, ao=.7)).add((np.array(VV), F), np.array(C_))
    B(soil()).add(prism(sbox(x0+10, y0+10, x1-10, y1-10), z0-14, z0, 1), '#3b2a17')
    if ridge and w > d: B(corteza(), True).add(tube([(x0+d/2-8, cy, z0+h+5), (x1-d/2+8, cy, z0+h+5)], 9, 12), '#7a5a34'); [B(cloth(), True).add(tr(tr(torus(9.4, 2, 20, 6), 0, 0, 0, tilt=('Y', math.pi/2)), x0+d/2+i*(w-d)/6, cy, z0+h+5), '#e8d3a0') for i in range(7)]
PAL = ['#c79a52', '#b5873f', '#d8ae66', '#a4783a']
def visitantes():   # centro de visitantes: gran tejado de palma, cúpula de cristal con el esqueleto, alas, escalinata y estanques
    x, y, w, d = VIS; cx, cy = x+w/2, y+d/2; wall(x, y, w, d); B(stone()).add(tr(cbox(w, d, 60, 5), cx, cy), '#b8a488'); hiladas(x-14, y-10, x+w+14, y+d+6, 62, 128, PAL)
    for s in (-1, 1): hiladas(cx+s*205-62, y+d-66, cx+s*205+62, y+d+38, 52, 38, PAL, False); solcaja(cx+s*205, y+d+14, 100, 44)
    B(stone(), True).add(tr(lathe([(92, 0), (92, 150), (86, 156)], 60), cx, cy), '#a89478'); ringstones(cx, cy, 78, 96, 22, 156, 12, ['#d8c8a8', '#c8b694'], b=3); hueso(cx, cy, 168)
    g = glass('#cfeef2', .03); B(g, True).add(tr(lathe([(79, 0), (74, 26), (56, 48), (30, 60), (.4, 64)], 40), cx, cy, 164), '#dff4f4')
    for i in range(10): a = i*TAU/10; B(metal(), True).add(tube([(cx+math.cos(a)*r, cy+math.sin(a)*r, 164+z) for r, z in ((80, 0), (75, 27), (57, 49), (31, 61), (0, 65))], 2.4, 6), '#e8ddc4')
    [B(metal(), True).add(tr(torus(r, 2, 48, 6), cx, cy, 164+z), '#e8ddc4') for r, z in ((75, 27), (31, 61))]
    for i in range(7): B(stone()).add(tr(cbox(190-i*4, 14, 34-i*5, 2.4), cx, y+d+8+i*13), pick(['#d8c8a8', '#c8b694'])) ; 
    inclina(lambda: (B(wood()).add(cbox(236, 38, 7, 3), '#5a3a1c'), B(wood()).add(tr(cbox(226, 28, 2, 1), 0, 0, 7), '#7a5228'), words('PARQUE JURÁSICO', 0, 0, 25, 9.5, 3, '#ffd35c', emit=.35)), cx, y+d+2, 78, .7)
    for s in (-1, 1):   # columnas talladas, antorchas y estanques con cascada
        px = cx+s*116; B(stone(), True).add(tr(lathe([(17, 0), (13, 8), (12, 62), (17, 70)], 20), px, y+d+66, gz(px, y+d+66)), '#c8b694'); B(metal(), True).add(tr(lathe([(12, 0), (18, 12), (15, 13), (.3, 8)], 20), px, y+d+66, 72), '#6a5030'); B(glow(4), True).add(tr(ball(8, 10), px, y+d+66, 84), '#ff9a3c'); sol(px, y+d+66, 18); DATA['fuego'].append([round(px), round(y+d+60), 13]); luz(px, y+d+66, 190, '255,180,100', .25)
        q = irreg(Point(cx+s*205, y+d+120).buffer(58), -8, 10, 8+s, 24); lago(q, water('fuente', '#1a6a6a', '#6fd0b8', '#e8fff4', scale=3), 'agua', orilla=PIED, corte=20, prof=22, s=(8, 14))
    for i, (a, b) in enumerate([(x-34, y+30), (x-34, y+200), (x+w+34, y+30), (x+w+34, y+200)]): helecho(a, b, 44); sol(a, b, 14)
def hueso(cx, cy, z):   # esqueleto de saurópodo bajo la cúpula
    c = '#f2e8d0'; P_ = [(-62+i*6.6, 16*math.sin(i*.33), 14+4*math.sin(i*.3)) for i in range(20)]; B(gloss(), True).add(tr(tube(P_, 3, 8, 1.6), cx, cy, z-14), c)
    for i in range(4, 13): x_, y_, z_ = P_[i]; r = 15*math.sin((i-3)/10*math.pi)+4; [B(gloss(), True).add(tr(tube(cur([(x_, y_, z_), (x_+1, y_+s*r, z_-2), (x_+2, y_+s*r*.8, z_-12)]), 1.4, 6), cx, cy, z-14), c) for s in (-1, 1)]
    for i, s in ((5, -1), (5, 1), (12, -1), (12, 1)): x_, y_, z_ = P_[i]; B(gloss(), True).add(tr(tube([(x_, y_+s*6, z_), (x_+7, y_+s*20, z_-4), (x_+2, y_+s*30, z_-12)], 2.3, 7), cx, cy, z-14), c)
    B(gloss(), True).add(tr((ball(1, 14)[0]*np.array([10, 6, 5]), ball(1, 14)[1]), cx+68, cy+2, z+2), c)
def valla(x, y, w, d, gate, gap, alto=70):   # vallas eléctricas: zócalo de hormigón, postes inclinados con luz ámbar y cables; la puerta queda abierta (la mecánica la lleva el juego)
    gx = x+w/2; L = [((x+8, y+8), (x+8, y+d-8)), ((x+w-8, y+8), (x+w-8, y+d-8))]; oth = [((x+8, y+8), (x+w-8, y+8)), ((x+8, y+d-8), (x+w-8, y+d-8))]; k = 1 if gate == 'bottom' else 0; L.append(oth[1-k]); a, b = oth[k]; L += [(a, (gx-gap/2, a[1])), ((gx+gap/2, a[1]), b)]
    for p, q in L:
        n = max(1, round(math.hypot(q[0]-p[0], q[1]-p[1])/80)); an = math.atan2(q[1]-p[1], q[0]-p[0]); m = int(math.hypot(q[0]-p[0], q[1]-p[1])/40)
        for i in range(m): t = (i+.5)/m; px, py = p[0]+(q[0]-p[0])*t, p[1]+(q[1]-p[1])*t; B(stone()).add(tr(cbox(38.6, 18, 18, 3), px, py, gz(px, py)-4, rot=an), pick(HOR)); 
        for i in range(n+1):
            t = i/n; px, py = p[0]+(q[0]-p[0])*t, p[1]+(q[1]-p[1])*t; z = gz(px, py); B(stone()).add(tr(cbox(26, 26, 24, 4), px, py, z-2, rot=an), '#8f928a'); B(metal()).add(tr(cbox(11, 11, alto, 2), px, py, z+10, rot=an), '#4f5660'); B(gloss()).add(tr(cbox(12, 12, 9, 2), px, py, z+alto*.55, rot=an), '#f2b92c'); B(glow(4), True).add(tr(ball(5, 10), px, py, z+alto+12), '#ffb03c')
        for h in (28, 42, 56, 70): B(metal(), True).add(tube([(p[0], p[1], gz(*p)+h), (q[0], q[1], gz(*q)+h)], 1.3, 5), '#d5dae2')
    for s in (-1, 1):   # pilares de la puerta y hojas abiertas
        py = a[1]; px = gx+s*(gap/2+4); z = gz(px, py); B(stone()).add(tr(cbox(34, 40, 92, 5), px, py, z-4), '#a9aca4'); B(gloss()).add(tr(cbox(35, 41, 9, 2), px, py, z+66), '#f2b92c'); B(glow(5), True).add(tr(ball(7, 12), px, py, z+92), '#ff5a3c'); q = -.25 if s < 0 else math.pi+.25; dy = 1 if gate == 'bottom' else -1
        for j in range(5): B(metal(), True).add(tube([(px-s*12, py+dy*(10+j*17), z+4), (px-s*12, py+dy*(10+j*17), z+66)], 3, 8), '#6a717c')
        for h in (18, 40, 62): B(metal(), True).add(tube([(px-s*12, py+dy*6, z+h), (px-s*12, py+dy*82, z+h)], 3, 8), '#6a717c')
        solcaja(px-s*12, py+dy*44, 10, 84); luz(px, py, 150, '255,150,90', .3)
    return L
def rex():   # recinto del gran carnívoro: selva, foso, puesto de la cabra, mirador y el coche volcado
    x, y, w, d = REX; valla(x, y, w, d, 'bottom', 200); cx, cy = x+w/2, y+d/2; ch = irreg(Point(x+220, y+250).buffer(120), -14, 16, 31, 40); lago(ch, water('charca', '#2f5f3f', '#8ab86a', '#e8ffd8', scale=2), 'agua', orilla=PIED, corte=24, prof=30, s=(9, 18))
    z = gz(cx+60, cy+40); B(wood(), True).add(tube([(cx+60, cy+40, z), (cx+60, cy+40, z+40)], 4, 8), '#7a4d24'); ringstones(cx+60, cy+40, 24, 42, 10, z, 8, PIED); sol(cx+60, cy+40, 12)   # poste de la cabra
    for i in range(26): a, r = RNG.uniform(0, TAU), RNG.uniform(50, 230); costilla(cx+200+math.cos(a)*r*.7, cy-60+math.sin(a)*r*.6) if i < 5 else B(gloss(), True).add(tr(tube([(-9, 0, 2), (9, RNG.uniform(-4, 4), 2)], 1.8, 6), cx+200+math.cos(a)*r, cy-60+math.sin(a)*r, gz(cx+200, cy-60)+1, rot=a*3), '#efe4c8')
    px, py = x+w-150, y+150; z = gz(px, py)   # torre de observación
    for a in (-1, 1): [B(wood(), True).add(tube([(px+a*34, py+b*34, z), (px+a*26, py+b*26, z+120)], 5, 8), '#7a5a34') for b in (-1, 1)]
    [B(wood()).add(tr(cbox(80, 10, 6, 1.4), px, py-35+i*10.6, z+88), pick(['#a9753f', '#94642f'])) for i in range(8)]; hiladas(px-50, py-50, px+50, py+50, z+122, 34, PAL, False); solcaja(px, py, 78, 78)
    todo(2230, 1130, .5, volcado=True); huellas([(2525, 960), (2500, 1080), (2440, 1190), (2340, 1290)], 26)
def costilla(x, y):
    a = RNG.uniform(0, TAU); z = gz(x, y)
    def en(): B(gloss(), True).add(tube([(-34, 0, 5), (0, 3, 7), (34, 0, 4)], 3, 8), '#f2e8d0'); [B(gloss(), True).add(tube(cur([(-24+i*8, 0, 6), (-24+i*8, s*13, 13), (-20+i*8, s*21, 2)]), 1.7, 6), '#efe4c8') for i in range(7) for s in (-1, 1)]
    grupo(en, x, y, z, a)
def huellas(P_, s):   # pisadas de tres dedos en el barro
    L = suave(LineString(P_)); n = int(L.length/70)
    for i in range(n):
        p, q = L.interpolate(i*70), L.interpolate(i*70+4); a = math.atan2(q.y-p.y, q.x-p.x); x, y = p.x-math.sin(a)*(18 if i % 2 else -18), p.y+math.cos(a)*(18 if i % 2 else -18); z = gz(x, y)
        def en(): [B(soil(), True).add(tr((ball(1, 12)[0]*np.array([s*.62, s*.19, 1.2]), ball(1, 12)[1]), math.cos(u)*s*.5, math.sin(u)*s*.5, .3, rot=u), '#4a3420') for u in (-.55, 0, .55)]; B(soil(), True).add((ball(1, 14)[0]*np.array([s*.42, s*.36, 1.3]), ball(1, 14)[1]), '#4a3420')
        grupo(en, x, y, z+1, a)
def coche(c='#4f9a4a', v='#f2c83c'):   # coche eléctrico de la visita: techo de burbuja, franjas y defensa
    m = mat('chapa', .28, noise=.03, coat=.8, ao=.5); B(m).add(prism(rrect(-56, -26, 56, 26, 12), 8, 28, 5), c); B(m).add(prism(Polygon([(22, -22), (54, -18), (54, 18), (22, 22)]).buffer(2), 28, 32, 2), c); [B(m).add(tr(cbox(16, 53, 21, 4), q, 0, 8, rot=.0), v) for q in (-34, 38)]; B(gloss()).add(prism(rrect(-46, -21, 20, 21, 9), 28, 48, 7), '#1c2a34'); B(m).add(prism(rrect(-38, -16, 8, 16, 7), 46, 50, 2), v)
    B(glass('#bfe8f0'), True).add(tr((ball(1, 24)[0]*np.array([20, 14, 8]), ball(1, 24)[1]), -14, 0, 49), '#dff6fa'); [B(soil(), True).add(tr(tr(cyl(13, 10, 20, 3), 0, 0, 0, tilt=('X', math.pi/2)), q, s*25+5, 12), '#17191c') for q in (-34, 34) for s in (-1, 1)]; [B(glow(2.4), True).add(tr(ball(4, 10), 56, s*15, 21), '#fff2c0') for s in (-1, 1)]; B(metal(), True).add(tube(cur([(54, -22, 14), (64, -20, 14), (64, 20, 14), (54, 22, 14)]), 2.4, 8), '#3a3f48'); [B(gloss()).add(tr(cbox(8, 3, 3, 1), -58, s*18, 20), '#e0382c') for s in (-1, 1)]
def todo(x, y, a, volcado=False): (inclina(lambda: grupo(coche, 0, 0, 0, a), x, y, gz(x, y)+22, 1.1, 1.05) if volcado else grupo(coche, x, y, gz(x, y)+5, a, 1.05)); solcaja(x, y, 122, 56, a)
def raptores():   # corral de los cazadores: muros de hormigón, pasarela, grúa y maleza alta
    x, y, w, d = RAP; valla(x, y, w, d, 'top', 140, 86); z = gz(x, y)
    for q in range(12): B(metal()).add(tr(cbox(50, 44, 4, 1), x+45+q*50, y+d-60, 92), pick(['#8a929e', '#7a828e'])) ; 
    for s in (-1, 1): B(metal(), True).add(tube([(x+20, y+d-60+s*22, 118), (x+w-20, y+d-60+s*22, 118)], 2, 6), '#f2b92c'); [B(metal(), True).add(tube([(x+24+i*59, y+d-60+s*22, 0), (x+24+i*59, y+d-60+s*22, 118)], 2.4, 6), '#5a616c') for i in range(11)]
    [sol(x+24+i*59, y+d-60, 12) for i in range(11)]; seto_reg(caja_r(x+60, y+150, w-120, d-280), 34, 52, 5, (30, 48)); gx, gy = x+w-70, y+110; z = gz(gx, gy)   # grúa que baja la comida
    B(metal()).add(tr(cbox(54, 54, 20, 4), gx, gy, z), '#f2b92c'); B(metal()).add(tr(cbox(16, 16, 130, 2), gx, gy, z+16), '#e0a620'); P0, P1 = (gx, gy, z+146), (gx-190, gy+90, z+176); [B(metal(), True).add(tube([(P0[0], P0[1]+s*7, P0[2]), (P1[0], P1[1]+s*4, P1[2])], 3, 6), '#f2b92c') for s in (-1, 1)]; [B(metal(), True).add(tube([(P0[0]+(P1[0]-P0[0])*i/12, P0[1]+(P1[1]-P0[1])*i/12+(7 if i % 2 else -7), P0[2]+30*i/12), (P0[0]+(P1[0]-P0[0])*(i+1)/12, P0[1]+(P1[1]-P0[1])*(i+1)/12+(-7 if i % 2 else 7), P0[2]+30*(i+1)/12)], 1.6, 5), '#e0a620') for i in range(12)]; B(metal(), True).add(tube([P1, (P1[0], P1[1], z+60)], 1.2, 5), '#2a2d34'); B(metal()).add(tr(cbox(44, 34, 30, 3), P1[0], P1[1], z+32), '#8a929e'); sol(gx, gy, 34)
    px, py = x+w+80, y+300; B(stone()).add(tr(cbox(120, 90, 46, 5), px+20, py, gz(px, py)), '#a9aca4'); B(metal()).add(tr(cbox(128, 98, 7, 2), px+20, py, gz(px, py)+46), '#5f6a5a'); solcaja(px+20, py, 120, 90); grupo(caseta_g, px+20, py, gz(px, py)+53)
def caseta_g():   # azotea del puesto de guardia: chapa con peto, trampilla, aire, foco, antena parabólica, macetas y musgo
    r = sbox(-64, -49, 64, 49); slab(r.difference(r.buffer(-6, join_style=2)), -1, 7, '#8f978a', stone(), 1.6); [B(metal()).add(tr(cbox(7.4, 84, 1.6, .6), -50+i*11.1, 0, -.4), pick(['#6d7a68', '#64705f', '#77846f'])) for i in range(10)]
    B(metal()).add(tr(cbox(30, 30, 6, 2), -38, -20), '#c9a02e'); B(metal()).add(tr(cbox(24, 24, 3, 1), -38, -20, 5.6), '#8a929e'); B(metal(), True).add(tube([(-44, -14, 9), (-44, -14, 13), (-32, -14, 13), (-32, -14, 9)], 1.4, 7), '#2a2d34')
    B(metal()).add(tr(cbox(34, 24, 16, 3), 6, -26), '#a9b0b8'); B(metal(), True).add(tr(cyl(9, 1.6, 26, .4), 6, -26, 16), '#3a4048'); [B(metal()).add(tr(cbox(16, 2.6, 1.6, .4), 6, -26, 17.6, rot=k*math.pi/4), '#c9ced6') for k in range(4)]
    B(metal(), True).add(tr(cyl(4, 14, 14, 1), 44, -24), '#5a616c'); B(gloss(), True).add(tr(lathe([(2, 0), (11, 3), (17, 9), (15.6, 9.4), (10, 4.4), (.4, 2)], 34), 44, -24, 14), '#e8e4d8'); B(metal(), True).add(tube([(44, -24, 16), (48, -20, 30)], 1, 6), '#5a616c'); B(gloss(), True).add(tr(ball(2.6, 10), 48, -20, 31), '#e8433a')
    B(metal()).add(tr(cbox(16, 13, 10, 3), 50, 32), '#2f343c'); B(glow(4), True).add(tr(cyl(5.4, 1.4, 20, .4), 50, 32, 10), '#ffe2a0'); [B(cloth()).add(tr(cbox(19, 11, 8, 4), -50+i*17, 34+(i % 2)*1.5, 0, rot=RNG.uniform(-.1, .1)), pick(['#a8946a', '#998660', '#b8a47a'])) for i in range(4)]; [B(cloth()).add(tr(cbox(19, 11, 8, 4), -41+i*17, 34, 7.4), pick(['#a8946a', '#998660'])) for i in range(3)]
    seed(5); [bush(a, b, s, 0, leafs=4, dens=.12) for a, b, s in ((26, 34, 9), (18, 40, 6), (-58, 6, 6))]; [B(leaf(), True).add(tr((ball(1, 9)[0]*np.array([RNG.uniform(4, 9), RNG.uniform(3, 6), 1.2]), ball(1, 9)[1]), RNG.uniform(-56, 56), RNG.uniform(-8, 24), .8), pick(['#5f7f3f', '#7a9a4c', '#4c6a34'])) for _ in range(12)]
def aviario():   # cúpula geodésica de cristal con árboles, roca y cascada dentro
    x, y = AVI; R = 250; z = 0; ringstones(x, y, R-12, R+22, 60, -4, 26, HOR, b=3); sol(x, y, R+16); g = irreg(Point(x-40, y+60).buffer(80), -10, 12, 4, 30); hoyo(g); pool(g.buffer(4), -6, water('avi', '#1a6a6a', '#6fd0b8', '#e8fff4', scale=2.4), 22); poza(g.buffer(-6), 'agua')
    for i in range(16): a = i*TAU/16; q = RNG.uniform(16, 40); B(stone()).add(tr(rock(q, .9), x-60+math.cos(a)*RNG.uniform(20, 80), y-70+math.sin(a)*44, 10+RNG.uniform(0, 40)), pick(PIED))
    for px, py, r in [(110, -90, 78), (-150, 40, 66), (100, 110, 70), (10, -160, 60), (-120, -130, 58)]: fronda(x+px, y+py, 30, r, [(11, 1, .5), (7, .66, .74)], '#1f5a30', '#7cc452', .18, 34, 13, 4)
    for i in range(46): a, d = RNG.uniform(0, TAU), RNG.uniform(70, 226); px, py = x+math.cos(a)*d, y+math.sin(a)*d; matas([px]*2, [py]*2, 18, HOJ, k=11) if not g.contains(Point(px, py)) else None
    V = []; h = lambda r: 210*math.sqrt(max(0, 1-(r/R)**2))+24; an = [(0, 1), (62, 6), (122, 12), (178, 18), (222, 24), (R, 30)]
    pt = lambda k, i: (lambda r, n: (x+math.cos((i+.5*(k % 2))*TAU/n)*r, y+math.sin((i+.5*(k % 2))*TAU/n)*r, h(r)))(*an[k])
    B(glass('#d8f2f4', .02), True).add(tr(lathe([(R*math.cos(q), 24+210*math.sin(q)) for q in np.linspace(0, 1.55, 14)], 60), x, y), '#e8fafa')
    for k in range(1, 6):
        r, n = an[k]
        for i in range(n):
            p = pt(k, i); B(metal(), True).add(tube([p, pt(k, (i+1) % n)], 2.8, 6), '#e6ebe8'); B(metal(), True).add(tr(ball(5, 8), *p), '#c9d2ce'); a = math.atan2(p[1]-y, p[0]-x); m = an[k-1][1]; c = sorted(range(m), key=lambda j: math.hypot(pt(k-1, j)[0]-p[0], pt(k-1, j)[1]-p[1]))[:2 if m > 1 else 1]; [B(metal(), True).add(tube([p, pt(k-1, j)], 2.2, 6), '#d6ddd9') for j in c]
    px, py = x+math.cos(.62)*(R+30), y+math.sin(.62)*(R+30); grupo(lambda: (B(stone()).add(tr(cbox(74, 84, 58, 5), 10, 0), '#a9aca4'), B(gloss()).add(tr(cbox(75, 85, 8, 2), 10, 0, 40), '#f2b92c'), B(metal()).add(tr(cbox(6, 46, 44, 2), 46, 0), '#5a616c')), px, py, gz(px, py), .62); solcaja(px, py, 84, 84, .62)
def laguna():
    lago(LAGO, water('lagunaj', '#1a5f5a', '#6cc9a4', '#c8f0d0', scale=2.4), 'agua', orilla=PIED, corte=30, prof=56, s=(10, 24)); hoja = LAGO.buffer(-30)
    for i in range(60):
        p = hoja.exterior.interpolate(RNG.random(), normalized=True); px, py = p.x+RNG.uniform(-14, 14), p.y+RNG.uniform(-14, 14); r = RNG.uniform(13, 30); a0 = RNG.uniform(0, 6); B(leaf(), True).add((np.array([(px, py, -6)]+[(px+math.cos(a0+.3+k*(TAU-.5)/20)*r, py+math.sin(a0+.3+k*(TAU-.5)/20)*r, -4.6) for k in range(21)]), [[0, k+1, k+2] for k in range(20)]), pick(['#4f8f4a', '#6fae5c', '#3f7a42'])); flower(px+2, py, -2, 10, RNG.choice(['#ffb0cf', '#fff']), n=9) if i % 4 == 0 else None
    for i in range(190):
        p = LAGO.buffer(RNG.uniform(2, 20)).exterior.interpolate(RNG.random(), normalized=True)
        if CAM_['lag'].distance(p) > 60: matas([p.x]*2, [p.y]*2, RNG.uniform(16, 28), ['#3f7f3a', '#66a84c', '#a3c766'], k=11, alto=1.7)
    for i in range(12): B(wood()).add(tr(cbox(10.4, 70, 6, 1.6), 2196+i*11.4, 1790, 6), pick(['#a9753f', '#94642f', '#b98448'])); 
    for q in (-1, 1): B(wood(), True).add(tube([(2192, 1790+q*34, 30), (2330, 1790+q*34, 30)], 3, 7), '#7a5a34')
def pradera():   # pradera de los herbívoros: hierba alta, comedero, rocas y valla baja de troncos
    x, y = PRA; [B(wood()).add(tr(cbox(110, 40, 20, 4), x+a, y+b, gz(x+a, y+b), rot=q), '#8a5a2b') or matas(x+a+NR.uniform(-46, 46, 26), y+b+NR.uniform(-13, 13, 26), 13, HOJ, k=8, alto=2.4) or solcaja(x+a, y+b, 110, 40, q) for a, b, q in [(-60, -210, .1), (200, -150, -.4)]]
    for a, b, s in [(-260, 60, 34), (-230, 100, 22), (250, 190, 30), (30, 250, 24)]: B(stone()).add(tr(rock(s, .8), x+a, y+b, gz(x+a, y+b)+6), pick(PIED)); sol(x+a, y+b, s*.95)
    p = irreg(Point(x-120, y+230).buffer(74), -10, 10, 17, 26); hoyo(p); B(gloss()).add(prism(p.buffer(6), -14, -9, 1), '#5f4426'); [slab(irreg(Point(x-120+RNG.uniform(-46, 46), y+230+RNG.uniform(-42, 42)).buffer(RNG.uniform(10, 20)), -5, 5, 60+k, 14).intersection(p.buffer(-4)), -10, -7.6+k*.22, pick(['#6f5232', '#7a5c3a', '#54381f']), soil(), b=1.2) for k in range(9)]   # grumos de barro removido
    for k in range(9): a, q = k*2.3, 18+k*7; [B(gloss(), True).add(tr((ball(1, 10)[0]*np.array([5.2, 2, 1]), ball(1, 10)[1]), x-120+math.cos(a)*q*.7+math.cos(a+1.6+u)*6, y+230+math.sin(a)*q*.7+math.sin(a+1.6+u)*6, -7.4, rot=a+1.6+u), '#4a3018') for u in (-.6, 0, .6)]   # pisadas de tres dedos
def central():   # central eléctrica: transformadores, torres con aisladores, caseta y cables
    x, y = CEN; cobbles(sbox(x-250, y-200, x+250, y+210), 46, gz(x, y)+1, 5, HOR, gap=3); z = gz(x, y)+4
    for i in range(3):
        px, py = x-160+i*150, y-90; B(metal()).add(tr(cbox(96, 74, 54, 5), px, py, z), '#7f8f7a'); [B(metal()).add(tr(cbox(4, 66, 44, 1), px-60+j*6, py, z+4), '#6a7866') for j in range(3)]; [B(metal()).add(tr(cbox(4, 66, 44, 1), px+48+j*6, py, z+4), '#6a7866') for j in range(3)]; B(gloss()).add(tr(cbox(97, 14, 55, 4), px, py, z), '#f2b92c')
        for q in (-28, 0, 28): [B(gloss(), True).add(tr(lathe([(9-j, 0), (10-j, 3), (6, 5)], 16), px+q, py, z+54+j*6), '#9a4a2c' if j % 2 else '#b55c38') for j in range(4)]; B(glow(3), True).add(tr(ball(4.4, 10), px+q, py, z+82), '#8fe0ff')
        solcaja(px, py, 122, 78); luz(px, py, 130, '140,220,255', .5)
    for s in (-1, 1):
        px, py = x+s*180, y+110; [B(metal(), True).add(tube([(px+a*30, py+b*30, z), (px+a*7, py+b*7, z+170)], 3.2, 6), '#9aa3ae') for a in (-1, 1) for b in (-1, 1)]
        for h, r in ((40, 24), (80, 18), (120, 13)): [B(metal(), True).add(tube([(px+r*math.cos(k*TAU/4+.785)*1.3, py+r*math.sin(k*TAU/4+.785)*1.3, z+h), (px+r*math.cos(k*TAU/4+2.356)*1.3, py+r*math.sin(k*TAU/4+2.356)*1.3, z+h)], 2, 5), '#9aa3ae') for k in range(4)]
        for h, w in ((132, 62), (164, 44)): B(metal(), True).add(tube([(px, py-w, z+h), (px, py+w, z+h)], 3, 6), '#9aa3ae'); [B(gloss(), True).add(tr(lathe([(5, 0), (3, 4), (5, 8), (3, 12)], 12), px, py+q*w, z+h-13), '#b55c38') for q in (-1, 1)]
        solcaja(px, py, 64, 64)
    for q in (-62, 62): B(metal(), True).add(tube([(x-180, y+110+q, z+120), (x, y+110+q, z+96), (x+180, y+110+q, z+120)], 1.5, 5), '#2a2d34'); 
    B(metal(), True).add(tube([(x-180, y+48, z+120), (x-300, y-40, z+100), (x-440, y-160, z+110)], 1.5, 5), '#2a2d34'); B(stone()).add(tr(cbox(110, 80, 50, 5), x+10, y+160, z), '#a9aca4'); B(metal()).add(tr(cbox(118, 88, 7, 2), x+10, y+160, z+50), '#6f7a68'); B(gloss()).add(tr(prism(Polygon([(-14, 12), (14, 12), (0, -14)]), 0, 1.6, .4), x+10, y+160, z+57), '#f2b92c'); B(soil()).add(tr(prism(Polygon([(2, -7), (-5, 3), (-1, 3), (-3, 10), (5, 0), (1, 0)]), 0, 1, .2), x+10, y+160, z+58.6), '#1a1a1a'); solcaja(x+10, y+160, 112, 82)
def nido():   # nido gigante con huevos (uno eclosionando) y puesto de la bióloga
    x, y = NID; z = gz(x, y); R = 74
    for i in range(210): a = RNG.uniform(0, TAU); r = R+RNG.gauss(0, 9); q = a+math.pi/2+RNG.uniform(-.5, .5); L = RNG.uniform(18, 34); px, py = x+math.cos(a)*r, y+math.sin(a)*r; h = z+RNG.uniform(3, 18)*(1-abs(r-R)/26); B(corteza(), True).add(tube([(px-math.cos(q)*L, py-math.sin(q)*L, h), (px, py, h+3), (px+math.cos(q)*L, py+math.sin(q)*L, h)], 2.5, 6, 1.5), pick(['#8a6a3c', '#a3824c', '#6f5430', '#b99a5c']))
    matas(x+NR.uniform(-55, 55, 90), y+NR.uniform(-55, 55, 90), 10, ['#c9a85c', '#b08f48', '#dcc07a'], k=5, alto=.3)
    for i in range(7):
        a = i*TAU/6; px, py = (x+math.cos(a)*36, y+math.sin(a)*34) if i < 6 else (x, y); e = lathe([(.3, 0), (9, 3), (14, 11), (14.6, 18), (11, 29), (5, 36), (.3, 38)], 26); B(gloss(), True).add(tr(e, px, py, z+3, tilt=('Y', .5), rot=a), pick(['#f0e6cc', '#e6dcc4'])); [B(gloss(), True).add(tr(ball(RNG.uniform(1, 2.2), 7), px+math.cos(a)*7+RNG.gauss(0, 5.5), py+math.sin(a)*7+RNG.gauss(0, 5.5), z+31), '#a8895c') for _ in range(5)] if False else None
    solmasa(Point(x, y).buffer(R+14), 24); luz(x, y, 150, '255,225,160', .1); tienda(x+190, y-60, 114, 92, 2.5, '#6f8450', '#d8c79c', 52, tipo='lisa'); [caja(x+150+i*34, y+40, 28, .2*i) for i in range(2)]; z = gz(x-160, y+20); B(wood()).add(tr(cbox(80, 40, 30, 3), x-160, y+20, z), '#a9753f'); [B(glass('#c8f0ff')).add(tr(cyl(6, 18, 14, 2), x-180+i*20, y+20, z+30), '#dff') for i in range(3)]; [B(glow(1.6), True).add(tr(cyl(4.6, 9, 12, 1), x-180+i*20, y+20, z+31), c) for i, c in enumerate(['#ffb03c', '#7fe07a', '#ff7a9a'])]; solcaja(x-160, y+20, 80, 40)
def puerta():   # la gran puerta: pilares de piedra con cráneos tallados, vigas y antorchas
    x, y = PUE; z = gz(x, y)
    for s in (-1, 1):
        px = x+s*150; B(stone()).add(tr(cbox(104, 104, 26, 6), px, y, z-4), '#8f8f7f')
        for k in range(6): B(stone()).add(tr(cbox(86-k*4, 86-k*4, 26, 5), px, y, z+20+k*26, rot=RNG.uniform(-.03, .03)), pick(['#a5a592', '#8f8f7f', '#99998a']))
        B(wood()).add(tr(cbox(96, 96, 12, 4), px, y, z+176), '#6b4a28'); B(metal(), True).add(tr(lathe([(20, 0), (30, 16), (26, 17), (.4, 10)], 26), px, y, z+188), '#5a4630'); B(glow(4), True).add(tr(ball(14, 12), px, y, z+204), '#ff9a3c'); solcaja(px, y, 104, 104); DATA['fuego'].append([round(px), round(y), 22]); luz(px, y, 260, '255,170,90', .3); lamp(px, y, z+226, '#ff9a48', 14, 12)
        for j in range(3): helecho(px+s*(80+j*46), y+RNG.uniform(-40, 40), RNG.uniform(36, 52)); sol(px+s*(80+j*46), y, 16)
    for q in (-34, 34): B(corteza(), True).add(tube([(x-150, y+q, z+170), (x, y+q, z+186), (x+150, y+q, z+170)], 13, 12), '#7a5a34')
    inclina(lambda: (B(wood()).add(cbox(214, 58, 9, 5), '#5a3a1c'), B(wood()).add(tr(cbox(202, 46, 3, 2), 0, 0, 9), '#7f5830'), words('BIENVENIDOS', 0, -8, 22, 12, 3, '#ffd35c', emit=.4), words('NO DAR DE COMER AL GRANDE', 0, 13, 10.5, 12, 2, '#fff0c8', emit=.3)), x, y+20, z+190, .35)
    for a, b, q in [(1470, 2820, -1.5), (1730, 2700, 1.62)]: todo(a, b, q)
def helipuerto():   # plataforma redonda con la H, luces de borde, manga de viento y el helicóptero de la isla (las aspas las gira el juego)
    x, y = HEL; slab(circle(x, y, 122, 60), -8, 6, '#6f757c', stone(), b=2); ringstones(x, y, 118, 134, 40, -4, 12, HOR, b=2); B(gloss()).add(tr(torus(100, 3.4, 80, 6), x, y, 6), '#f2b92c'); [B(cloth()).add(tr(cbox(*q, 1.4, .3), x+a, y+b, 6), '#f4f1e6') for q, a, b in (((13, 92), -30, 0), ((13, 92), 30, 0), ((60, 13), 0, 0))]
    for i in range(12): a = i*TAU/12; B(glow(5), True).add(tr(ball(4.4, 10), x+math.cos(a)*112, y+math.sin(a)*112, 8), '#7fffb0')
    def heli():
        m = mat('chapa', .28, noise=.03, coat=.8, ao=.5); q = ball(1, 30); c = '#c8d2d8'; B(m, True).add(tr((q[0]*np.array([46, 23, 22]), q[1]), 14, 0, 34), c); B(m, True).add(tr((q[0]*np.array([40, 23.4, 12]), q[1]), 10, 0, 30), '#c8503a'); B(gloss(), True).add(tr((q[0]*np.array([24, 18, 16]), q[1]), 38, 0, 39), '#17303c'); B(m).add(tr(cbox(2, 30, 3, 1), 42, 0, 54), c); B(m, True).add(tube([(-18, 0, 42), (-70, 0, 46), (-118, 0, 50)], 10, 14, 4), c); B(m).add(tr(cbox(16, 46, 4, 1.6), -96, 0, 49), '#c8503a'); B(m).add(tr(cbox(24, 5, 30, 2), -116, 0, 42), '#c8503a'); B(m, True).add(tr(lathe([(16, 0), (14, 8), (7, 14), (5, 20)], 24), 6, 0, 52), '#8a949c')
        for s in (-1, 1): B(metal(), True).add(tube(cur([(-28, s*28, 6), (0, s*28, 3), (44, s*28, 3), (58, s*27, 9)]), 3, 8), '#3a4048'); [B(metal(), True).add(tube([(a, s*18, 20), (a, s*28, 5)], 2.4, 7), '#3a4048') for a in (-10, 30)]
    grupo(heli, x-4, y+4, 5, -.55, 1.08); solcaja(x+6, y-2, 108, 54, -.55); solcaja(x-66, y+42, 90, 20, -.55); px, py = x-118, y-96; B(metal(), True).add(tube([(px, py, 0), (px, py, 84)], 2.6, 8), '#d8dce4'); sol(px, py, 9)
    for i in range(5): B(cloth(), True).add(tube([(px+4+i*11, py+i*3, 84-i*1.4), (px+15+i*11, py+3+i*3, 82.6-i*1.4)], 7-i*.8, 12, 6.2-i*.8), '#e8573a' if i % 2 == 0 else '#f6f1e2')
    [caja(x+94+i*8, y+100-i*34, 30, .3*i) for i in range(2)]
def excavacion():   # yacimiento: foso escalonado con cuadrícula de cuerda, un cráneo enorme a medio sacar, toldo y herramientas
    x, y = EXC; z = gz(x, y); g = irreg(Point(x, y).buffer(104), -10, 9, 91, 40); hoyo(g); slab(g.buffer(12), -60, -30, '#8a6438', soil(), b=2); slab(g.buffer(10).difference(g.buffer(-16)), -34, -15, '#a07a48', soil(), b=4); solmasa(g, 24); X_, Y_ = NR.uniform(x-96, x+96, 260), NR.uniform(y-96, y+96, 260); [B(stone(), True).add(tr(rock(RNG.uniform(1.6, 4), .7), a, b, -30), pick(['#a07a48', '#6f5030', '#b89060'])) for a, b in zip(X_, Y_) if g.buffer(-18).contains(Point(a, b))]
    def craneo():
        c = '#efe4c8'; m = gloss(); q = ball(1, 26); B(m, True).add(tr((q[0]*np.array([34, 26, 15]), q[1]), -26, 0, 6), c); B(m, True).add(tr((q[0]*np.array([42, 15, 12]), q[1]), 24, 0, 4), c); [B(m, True).add(tr((q[0]*np.array([9, 6.4, 5]), q[1]), -16, s*13, 16), '#5a4326') for s in (-1, 1)]; [B(m, True).add(tr((q[0]*np.array([11, 4, 4]), q[1]), 14, s*8.6, 12), '#5a4326') for s in (-1, 1)]; [B(m, True).add(tr((q[0]*np.array([3, 2, 2]), q[1]), 56, s*5, 12), '#5a4326') for s in (-1, 1)]
        for s in (-1, 1): B(m, True).add(tube(cur([(-54, s*20, 2), (-20, s*29, 0), (30, s*24, -2), (68, s*7, -3)]), 5, 10, 3), c); [B(m, True).add(tr(tr(lathe([(2.8, 0), (.3, 11)], 7), tilt=('X', -s*1.2)), -6+i*7.6, s*(24-i*1.6), 0), '#fff8e6') for i in range(9)]
    grupo(craneo, x+4, y+6, -27, -.5, 1.05); [B(gloss(), True).add(tr(ball(8.6, 12), x-62-i*13, y+44+i*9-i*i*1.6, -26), '#efe4c8') for i in range(4)]
    for i in range(5): t = -84+i*42; [B(cloth(), True).add(tube([(x+t, y-106, z+7), (x+t, y+106, z+7)], .8, 5), '#f6f1e2'), B(cloth(), True).add(tube([(x-106, y+t, z+7), (x+106, y+t, z+7)], .8, 5), '#f6f1e2')]; [B(wood(), True).add(tube([(a, b, z-2), (a, b, z+13)], 2.2, 6), '#a9753f') for a, b in ((x+t, y-106), (x+t, y+106), (x-106, y+t), (x+106, y+t))]
    ax, ay = x+70, y-150; tienda(ax, ay, 108, 80, .1, '#c98f3f', '#f2e6c8', 50, tipo='cob'); wx, wy = x-140, y-70; B(wood()).add(tr(cbox(70, 40, 26, 3), wx, wy, gz(wx, wy), rot=.3), '#a9753f'); [B(gloss(), True).add(tr(tr(tube([(-10, 0, 0), (10, 0, 0)], 2.4, 7), rot=.6*i), wx-18+i*18, wy+i*4, gz(wx, wy)+29), '#efe4c8') for i in range(3)]; solcaja(wx, wy, 70, 40, .3)
    for i in range(3): qx, qy = x-128+i*22, y+118+i*8; B(soil()).add(tr(rock(24-i*4, .6), qx, qy, gz(qx, qy)), '#8f6b42'); sol(qx, qy, 18)
    [B(wood(), True).add(tube([(x+112, y+34+i*16, z+4), (x+152, y+44+i*16, z+5)], 1.8, 6), '#7a4d24') or B(metal()).add(tr(cbox(16, 13, 3, 1), x+158, y+45+i*16, z+4, rot=.25), '#9aa3ae') for i in range(2)]
def quiosco_():   # quiosco de recuerdos y mesas con sombrillas de palma
    x, y = QUI; puesto(x+30, y-46, 110, 56, 0, ('#3f8a5a', '#f5ead2'), ('#7ac35a', '#ffd23f', '#e8573a', '#5ab4d8'))
    for a, b in ((x-30, y+58), (x+58, y+66)): z = gz(a, b); B(wood(), True).add(tr(cyl(25, 5, 26, 1.4), a, b, z+20), '#a9753f'); [B(wood(), True).add(tr(cyl(9, 14, 14, 1.6), a+math.cos(q)*36, b+math.sin(q)*36, z), '#7a4d24') for q in (.5, 2.6, 4.7)]; [B(mat('palma', .92, noise=.2, nscale=8, ao=.7)).add(tr((np.array([(0, 0, 66), (30, -5, 46), (34, 0, 44), (30, 5, 46)]), [[0, 1, 2, 3], [3, 2, 1, 0]]), a, b, z, rot=q*TAU/22), pick(PAL, .14)) for q in range(22)]; sol(a, b, 30)
def volcan():   # respiradero en la esquina: cono de roca con lava
    x, y = 1000, 2850; reg = irreg(Point(x, y).buffer(150), -16, 20, 71, 44)
    for k in range(60): a = RNG.uniform(0, TAU); d = RNG.uniform(56, 160); s = RNG.uniform(18, 40)*(1.2-d/300); B(stone()).add(tr(rock(s, .9), x+math.cos(a)*d, y+math.sin(a)*d, gz(x, y)+66*(1-d/170)), pick(['#4a4444', '#5a5250', '#3a3536', '#6a605c']))
    B(lava('lavaj', 2.4, 6), True).add(tr(cyl(62, 40, 40, 2), x, y, gz(x, y)), '#ffffff'); solmasa(reg, 26); poza(Point(x, y).buffer(54), 'lava'); luz(x, y, 300, '255,120,50', .25); lamp(x, y, 110, '#ff7a30', 18, 20)
LIB = unary_union([caja_r(*REX).buffer(40), caja_r(*RAP).buffer(46), sbox(1240, 1060, 1960, 1560), Point(*AVI).buffer(320), LAGO.buffer(54), Point(*PRA).buffer(330), sbox(2430, 2500, 2970, 2940), Point(*PUE).buffer(330), Point(*NID).buffer(250), Point(*PLA).buffer(230), Point(*HEL).buffer(176), Point(*EXC).buffer(210), Point(*QUI).buffer(130), Point(1000, 2850).buffer(190), sbox(860, 2500, 1060, 2660), Point(2230, 1130).buffer(110), Point(2525, 1090).buffer(150), Point(540, 2180).buffer(150), VIA.buffer(82), VIA2.buffer(82)]+[L.buffer(66) for L in CAM_.values()])
def arbolado():
    RED_ = unary_union([VIA, VIA2, *CAM_.values()])   # los senderos respiran: ninguna copa encima
    reg = sbox(40, 40, 3160, 3160).difference(LIB); rx = caja_r(*REX).buffer(-90).difference(unary_union([Point(2270, 500).buffer(190), Point(2600, 680).buffer(170), Point(2850, 400).buffer(110), sbox(2400, 760, 2650, 1010)]))
    for i, (x, y) in enumerate([p for p in dispersa(reg, 230, 96, 23, 60) if RED_.distance(Point(p)) > 96]+dispersa(rx.difference(sbox(2330, 420, 2780, 900)), 9, 120, 24, 60)): k = RNG.choice('ppjjjhh'); r = RNG.uniform(74, 104) if k == 'j' else RNG.uniform(62, 88); palmera(x, y, r, i % 2) if k == 'p' else copa(x, y, r, k, i % 2, trunk='#6a5236')
    R2 = sbox(20, 20, 3180, 3180).difference(unary_union([LIB.buffer(-22)])); 
    for x, y in [p for p in dispersa(R2, 330, 54, 25) if RED_.distance(Point(p)) > 70]+dispersa(caja_r(*REX).buffer(-40).difference(Point(2270, 500).buffer(150)), 46, 60, 26):
        k = RNG.random(); z = gz(x, y)
        if k < .4: helecho(x, y, RNG.uniform(26, 46))
        elif k < .64: n = RNG.randint(4, 9); matas(x+NR.normal(0, 24, n), y+NR.normal(0, 18, n), RNG.uniform(18, 30), HOJ, k=12, alto=1.1)
        elif k < .8: hojota(x, y, RNG.uniform(20, 34))
        elif k < .9: [flower(x+RNG.gauss(0, 16), y+RNG.gauss(0, 12), z+12, RNG.uniform(7, 11), RNG.choice(['#ff5a4a', '#ff9a3c', '#ff6fa8', '#ffd84a']), n=5) for _ in range(5)]; matas(x+NR.normal(0, 16, 5), y+NR.normal(0, 12, 5), 18, HOJ, k=10)
        else: s = RNG.uniform(14, 30); B(stone()).add(tr(rock(s, .75), x, y, z+s*.2), pick(PIED)); matas(x+NR.normal(0, s*.4, 6), y+NR.normal(0, s*.35, 6), 7, ['#5f7f3f', '#7a9a4c'], alto=2.6); sol(x, y, s*.95) if s > 15 else None
def hojota(x, y, r):   # planta de hoja grande, tipo costilla
    z = gz(x, y); c = pick(['#2f7a3a', '#3f8f42', '#257040'])
    for i in range(8):
        a = i*TAU/8+RNG.uniform(-.2, .2); L = r*RNG.uniform(.8, 1.15); n = 7; V = [(0, 0, 8)]
        for s in (1, -1): 
            for j in (range(1, n+1) if s > 0 else range(n-1, 0, -1)): t = j/n; w = L*.36*math.sin(math.pi*t**.8)*(1 if j % 2 else .72); V.append((L*t, s*w, 8+14*math.sin(t*2.6)-7*t))
        B(leaf(), True).add(tr((np.array(V), [[0, j, j+1] for j in range(1, len(V)-1)]), x, y, z, rot=a), jit(c, .12)); B(leaf(), True).add(tr(tube([(0, 0, 9), (L*.5, 0, 22), (L*.96, 0, 11)], 1.1, 5, .4), x, y, z, rot=a), '#9fd06a')
def plaza():
    x, y = PLA; ringstones(x, y, 150, 176, 19, gz(x, y)-2, 9, HOR, b=3, a0=-math.pi/2+1.5, a1=-math.pi/2-1.5+TAU); slab(Polygon([pol_(x, y, a, r) for r, L in ((177, np.linspace(-1.48, 1.48, 60)), (149, np.linspace(1.48, -1.48, 60))) for a in L-math.pi/2]), gz(x, y)-2, gz(x, y)+7, HOR[0], stone(), 2);   # placa de una pieza bajo el rótulo
    cobbles(circle(x, y, 148, 60).difference(circle(x, y, 64, 40)), 34, gz(x, y)-1, 6, ['#b59a72', '#a58a62', '#c4aa82', '#97805a'], gap=3)
    slab(circle(x, y, 62, 50), gz(x, y)-4, gz(x, y)+4, '#e2d2a8', stone(), b=2); z = gz(x, y)+4; B(gloss(), True).add(tube(cur([(x-30, y+18, z+1), (x-10, y-20, z+1), (x+20, y-14, z+1), (x+26, y+12, z+1), (x+4, y+16, z+1)]), 4, 8, 1.6), '#7a6440')   # fósil enroscado en el suelo
    for i in range(18): t = i/17; a = -2.4+t*5.2; r = 40-t*22; px, py = x+math.cos(a)*r, y+math.sin(a)*r; [B(gloss(), True).add(tube([(px, py, z+1), (px+math.cos(a+s*.2)*s*9, py+math.sin(a+s*.2)*s*9, z)], 1.3, 5), '#7a6440') for s in (-1, 1)]
    for i in range(6): a = i*TAU/6+.52; px, py = x+math.cos(a)*196, y+math.sin(a)*196; poste(px, py, 66)
    letters('· HACE 65 MILLONES DE AÑOS ·', x, y, 163, -math.pi/2, 17, gz(x, y)+6, 2, None, '#6a4a28', step=.095)
def suelo_():
    CAM = unary_union(M.CAM+[circle(*PLA, 176)]); shapely.prepare(CAM); PL = LAGO; shapely.prepare(PL); rx, rp = caja_r(*REX), caja_r(*RAP)
    def cf(X, Y, Z):
        n1, n2, n3 = fnoise(X, Y, .004, 1), fnoise(X, Y, .02, 2), fnoise(X, Y, .07, 3, 2); t = np.clip(.45+.45*n1+.3*n2, 0, 1); c = ramp(t, [(0, '#28542c'), (.5, '#3f7636'), (1, '#6b9a40')]); inr = shapely.contains_xy(rx, X, Y) | shapely.contains_xy(rp, X, Y); k = (np.where(inr, np.clip(.5+n2+.6*n1, 0, 1), 0)*.75)[..., None]; c = c*(1-k)+lin('#6a4c2c')*(1+.3*n3[..., None])*k
        for q, R, cc, w in [(PRA, 300, '#9a9a48', 180), (NID, 200, '#8f7442', 130), (CEN, 300, '#7a7058', 140), (PUE, 260, TIERRA, 160), ((1000, 2850), 190, '#4a3a34', 110), ((1600, 1450), 260, '#8f7a4c', 170), (EXC, 220, '#94703f', 130), (HEL, 200, '#7a7058', 90), (QUI, 130, '#8f7a4c', 90)]: k = (1-sm((np.hypot(X-q[0], Y-q[1])+n2*50-R+w/2)/w))[..., None]*.8; c = c*(1-k)+lin(cc)*(1+.25*n3[..., None])*k
        d = shapely.distance(PL, shapely.points(X, Y)); k = (np.clip(1-(d+n2*22)/34, 0, 1)*.8)[..., None]; c = c*(1-k)+lin('#a08a58')*(1+.16*n3[..., None])*k; m = np.clip(1-shapely.distance(CAM, shapely.points(X, Y))/22+n3*.3, 0, 1)[..., None]*.95; return c*(1-m)+lin(TIERRA)*(1.05+.26*n3[..., None])*m
    suelo(cf); Q = unary_union([*[h.buffer(9) for h in M.hoyos], CAM.buffer(2), sbox(1320, 1110, 1880, 1480), Point(*AVI).buffer(262), sbox(2440, 2510, 2960, 2940), Point(1000, 2850).buffer(130), Point(*NID).buffer(90), Point(*PUE).buffer(110), Point(*HEL).buffer(132), Point(*EXC).buffer(112)]); A_ = sbox(0, 0, 3200, 3200)
    briznas(A_.difference(Q).difference(unary_union([rx, rp])), .075, ('#3a7a30', '#7fb848', '#2c6428'), H=(6, 14)); briznas(unary_union([rx, rp]).difference(Q), .03, ('#3f6f2c', '#8a9a44', '#5a5a2a')); L_ = Q.buffer(10); shapely.prepare(L_)
    briznas(Point(*PRA).buffer(300).difference(Q), .035, ('#8a9a3c', '#d0c45a', '#6a8a34'), H=(12, 26), w=2.8); huellas([(760, 2230), (800, 2130), (960, 2080), (1100, 2040)], 15); huellas([(560, 1900), (620, 1760), (760, 1640), (860, 1500)], 22); huellas([(2420, 1400), (2360, 1450), (2340, 1560)], 30)
    X, Y = NR.uniform(0, 3200, 16000), NR.uniform(0, 3200, 16000); k = libre(L_, X, Y) & (fnoise(X, Y, .005, 8) > .02); matas(X[k], Y[k], 6, ['#8a7a3a', '#6f8a3a', '#a3944c'], k=2, alto=.2)
# ---------------------------------------------------------------- piezas
def E(x, y, z, a, b, c, col, m=None, rot=0, tilt=None): q = ball(1, 26); B(m or PIEL(), True).add(tr((q[0]*np.array([a, b, c]), q[1]), x, y, z, rot=rot, tilt=tilt), col)
def PIEL(): return mat('escama', .8, noise=.34, nscale=6, bump=.9, bscale=60, ao=.75)
def cuerpo_(P_, R_, c1, c2, rayas=0, cap=0, cresta=0):   # cuerpo por secciones: P_ eje, R_ radios (y, z); lomo oscuro, flanco claro, rayas
    P_ = np.array(P_, float); n = 56; T = np.linspace(0, 1, len(P_)); t = np.linspace(0, 1, n); A = np.stack([np.interp(t, T, P_[:, k]) for k in range(3)], 1); R = np.stack([np.interp(t, T, np.array(R_, float)[:, k]) for k in range(2)], 1)
    for _ in range(3): A[1:-1] = (A[:-2]+2*A[1:-1]+A[2:])/4; R[1:-1] = (R[:-2]+2*R[1:-1]+R[2:])/4
    for e in range(cap): g_ = math.sqrt(max(.02, 1-(1-(e+.2)/cap)**2)); R[e] *= g_; R[-1-e] *= g_
    m = 30; V, C_ = [], []
    for i in range(n):
        d = A[min(i+1, n-1)]-A[max(i-1, 0)]; a = math.atan2(d[1], d[0])
        for j in range(m):
            q = j*TAU/m; y, z = math.cos(q)*R[i, 0], math.sin(q)*R[i, 1]; V.append((A[i, 0]-math.sin(a)*y, A[i, 1]+math.cos(a)*y, A[i, 2]+z)); k = max(0, math.sin(q)); s = rayas and math.sin(i*rayas+math.cos(q)*1.4) > .35; C_.append(mix(c2, c1, k**.6)*(.5 if s and k > .1 else 1)*(.72 if k > .985 else 1)*NR.uniform(.9, 1.1))
    F = [[i*m+j, (i+1)*m+j, (i+1)*m+(j+1) % m, i*m+(j+1) % m] for i in range(n-1) for j in range(m)]; B(PIEL(), True).add((np.array(V), F), np.array(C_))
    for i in range(2, n-2, 2) if cresta else []: h = cresta*(.5+.5*math.sin(math.pi*i/n)); [B(PIEL(), True).add(tr(lathe([(h*.62*w_, 0), (h*.3*w_, h*.7*w_), (.2, h*w_)], 6), A[i, 0]+q*1.5, A[i, 1]+q*R[i, 0]*.36, A[i, 2]+R[i, 1]*(1-abs(q)*.07)-1), mix(lin(c1), lin('#1c2214'), .62)) for q, w_ in ((0, 1), (-1, .6), (1, .6))]
    return A, R
def ojos(x, y, z, r, c='#ffd23c'): [(B(gloss(), True).add(tr(ball(r, 12), x, s*y, z), c), B(gloss(), True).add(tr((ball(1, 8)[0]*np.array([r*.7, r*.22, r*.5]), ball(1, 8)[1]), x+r*.15, s*(y+r*.2), z+r*.72), '#0c0a08')) for s in (-1, 1)]
def garras(x, y, z, a, s, c='#e8dcc0'): [B(gloss(), True).add(tr(tr(lathe([(s*.24, 0), (.2, s)], 7), s*.6, q*s*.55, 0, tilt=('Y', 1.45)), x, y, z, rot=a+q*.35), c) for q in (-1, 0, 1)]
RX = ('#8f4a2a', '#e6bd80')
def dinos(out):   # el gran carnívoro por partes (el juego lo anima): cuerpo, cola, cabeza cerrada, cabeza abierta y pata
    seed(1); grupo(lambda: (cuerpo_([(-64, 0, 60), (-36, 0, 66), (-6, 0, 68), (22, 0, 70), (46, 0, 78), (72, 0, 88)], [(18, 20), (35, 33), (44, 38), (39, 35), (27, 25), (20, 18)], *RX, rayas=.62, cap=7, cresta=8), [E(-14, s*34, 60, 30, 19, 26, RX[0], rot=-s*.12) for s in (-1, 1)], [E(34, s*27, 70, 16, 10, 15, RX[0]) for s in (-1, 1)], [(B(PIEL(), True).add(tube(cur([(38, s*30, 68), (52, s*43, 58), (67, s*37, 54)]), 6, 10, 3.4), RX[0]), garras(67, s*37, 54, -s*.2, 9)) for s in (-1, 1)]), 150, 90, 0, 0, 1.25)
    grupo(lambda: cuerpo_([(8, 0, 62), (-30, 0, 61), (-80, 0, 55), (-135, 0, 48), (-182, 0, 44)], [(23, 24), (20, 20), (12, 12), (6, 6), (1.2, 1.2)], *RX, rayas=.55, cap=5, cresta=7), 530, 90, 0, 0, 1.25)
    def cabeza(ab):
        J = 20 if ab else 4; w = 1.16 if ab else .98; q0 = 8 if ab else 0; f = lambda t: 29*(1-.5*t**1.7)
        B(PIEL(), True).add(tr(prism(Polygon([(-8+t*(82+q0), s_*w*f(t)) for s_, T in ((-1, np.linspace(0, .94, 9)), (1, np.linspace(.94, 0, 9))) for t in T]).buffer(2.4), 0, 10, 4), 0, 0, 77-J), RX[1]); B(gloss()).add(tr(prism(Polygon([(0+t*(72+q0), s_*(w*f(t)-4.4)) for s_, T in ((-1, np.linspace(0, .94, 9)), (1, np.linspace(.94, 0, 9))) for t in T]), 0, 3, 1), 0, 0, 86-J), '#8a3038'); E(38+q0, 0, 90-J, 24, 7.5, 3.4, '#d8707a')
        for i in range(10): t = .12+.8*i/9; [B(gloss(), True).add(tr(lathe([(2.5, 0), (.2, 9+3*(i % 2))], 7), -4+t*(80+q0), s*(w*f(t)-2.4), 85-J), '#fff6e0') for s in (-1, 1)]
        cuerpo_([(-34, 0, 86), (-16, 0, 92), (2, 0, 97), (18, 0, 97), (36, 0, 95), (56, 0, 92), (70, 0, 88)], [(18, 18), (24, 21), (31, 23), (27, 19), (19, 14), (18, 13), (13, 9)], *RX, rayas=.46, cap=6, cresta=5)
        for s in (-1, 1): E(11, s*21, 109, 13, 5.4, 5.4, '#5a2c1a', rot=-s*.2); E(28, s*14, 106, 10, 3.2, 3.6, '#6b3620', rot=-s*.14); E(66, s*5, 97, 2.6, 1.7, 1.4, '#14140c'); E(-4, s*24, 98, 12, 8, 10, RX[0])
        ojos(18, 23, 106, 5, '#ffd02c')
        for i in range(9): t = i/8; [B(gloss(), True).add(tr(tr(lathe([(2.2, 0), (.2, 9)], 7), tilt=('X', math.pi+s*.35)), 22+t*46, s*(23-t*8), 90-t*2), '#fff6e0') for s in (-1, 1)]
    grupo(lambda: cabeza(0), 640, 90, 0, 0, 1.25); grupo(lambda: cabeza(1), 820, 90, 0, 0, 1.25); grupo(lambda: (E(0, 0, 34, 27, 16, 20, RX[0]), E(17, 0, 16, 18, 10, 12, RX[1]), [E(33, q*9, 8, 13, 5, 6, RX[0], rot=q*.3) for q in (-1, 0, 1)], garras(42, 0, 8, 0, 12)), 960, 200, 0, 0, 1.25)
    # cabeza y cuello del gigante de la laguna y pteranodonte por partes
    V1 = ('#a8683a', '#ecca8c')   # el gigante de la laguna es una sola tira de la cola al hocico (x de 30 a 690, y 280): el juego la corta en rodajas y la dobla por el espinazo
    def titan_():
        X_ = [-318, -280, -230, -180, -136, -96, -50, 0, 46, 82, 114, 150, 200, 250, 282, 300, 318, 334, 344]; RY = [1.2, 4, 8.5, 15, 26, 43, 57, 62, 54, 39, 27, 20, 16, 14, 14.5, 21, 20, 14.5, 9]; Z_ = [40, 44, 48, 54, 60, 66, 72, 76, 77, 78, 80, 84, 88, 92, 94, 97, 95, 92, 90]
        cuerpo_([(x, 0, z) for x, z in zip(X_, Z_)], [(r, r*(.92 if r > 30 else 1) if x < 290 else r*.8) for x, r in zip(X_, RY)], *V1, rayas=.52, cap=4, cresta=6.5)
        for k in range(46): a = RNG.uniform(-1, 1); x = RNG.uniform(-120, 84); r = np.interp(x, X_, RY); y = a*r*.8; z = np.interp(x, X_, Z_)+r*.92*math.sqrt(max(0, 1-(y/r)**2)); E(x, y, z-1.4, RNG.uniform(3, 6.4), RNG.uniform(2.6, 5), 2, pick(['#7d4a26', '#c9925a', '#8f5a30'], .05))
        for s in (-1, 1): E(302, s*14.6, 110, 11, 4.4, 5, '#6b3d20', rot=-s*.2); E(335, s*6, 104, 2.8, 2, 1.6, '#1c120c'); E(328, s*5, 100, 8, 5, 5, '#c08550')
        ojos(307, 17.6, 106, 4.4, '#ffb03c')
    grupo(titan_, 350, 280)
    for q, s in ((0, 1), (1, -1)): grupo(lambda s=s: (cuerpo_([(-6, -s*8, 34), (0, s*12, 28), (8, s*30, 18), (17, s*46, 10), (24, s*58, 6)], [(17, 20), (20, 20), (15, 15), (17, 9), (12, 5)], *V1, rayas=.5, cap=7), [E(26+(1-abs(j))*4+j*s*-7, s*62+j*s*5, 5, 5, 4, 3.4, '#efe2c4', gloss()) for j in (-1, 0, 1)]), 780+q*130, 340)   # patas de remar: izquierda y derecha
    c = '#b5623a'; ala = lambda s: (np.array([(10, 0, 30), (22, s*60, 34), (6, s*128, 30), (4, s*104, 29), (-7, s*92, 29), (-4, s*72, 30), (-17, s*56, 28), (-13, s*36, 29), (-24, s*12, 28)], float), [q if s > 0 else q[::-1] for q in ([0, 1, 7, 8], [1, 5, 6, 7], [1, 3, 4, 5], [1, 2, 3])])
    def ptero(): cuerpo_([(-26, 0, 30), (-6, 0, 32), (14, 0, 33), (28, 0, 34)], [(4, 4), (10, 9), (10, 9), (5, 5)], '#8a4a2c', '#e0b080'); cuerpo_([(26, 0, 34), (36, 0, 37), (48, 0, 36), (72, 0, 33)], [(5, 5), (6.6, 6), (4, 3.6), (.8, .8)], '#8a4a2c', '#f0c070'); cuerpo_([(38, 0, 40), (22, 0, 44), (4, 0, 45)], [(3.6, 5), (2.6, 4), (.7, 1)], '#d8433f', '#e8784a'); ojos(38, 5, 40, 1.8); [B(cloth(), True).add(ala(s), c) for s in (-1, 1)]; [B(PIEL(), True).add(tube([(21, s*60, 34.6), q_], 1, 6, .5), '#8a4a2c') for s in (-1, 1) for q_ in ((-7, s*92, 30), (-17, s*56, 29), (-23, s*13, 29))]; [B(PIEL(), True).add(tube(cur([(12, s*6, 31), (24, s*60, 36), (6, s*130, 31)]), 2.8, 8, .8), '#7a3f26') for s in (-1, 1)]; [B(PIEL(), True).add(tube([(-22, s*5, 29), (-46, s*11, 28)], 2, 6, 1), '#7a3f26') for s in (-1, 1)]
    grupo(ptero, 160, 490, 0, 0, 1.0); shoot(out, 0, 0, 1040, 640, 1.4, 40, alpha=True)
def piezas(out):
    import gente as g; LJ = [('#1c4a26', '#2f6f33', '#4f9a42', '#8cc85a'), ('#23502a', '#3f7f36', '#6aac48', '#a8d86c')]
    for v in range(2): seed(300+v); fronda(130+v*260, 130, 0, 118, [(11, 1, .5), (9, .82, .7), (6, .5, .86)], '#1f5a2c', '#86cc54', .19, 30, 19, 3.2, 34); [B(gloss(), True).add(tr(ball(6, 12), 130+v*260+math.cos(i*2.1)*9, 130+math.sin(i*2.1)*9, 100), '#8a5a2c') for i in range(3)]
    for v in range(2): seed(306+v); bush(650+v*260, 130, 100, 0, cols=LJ[v], blobs=crown(100, v+14, 12), leafs=7.4, dens=.13, flowers=(['#ff6a4a', '#ff9a5a'], .03) if v else None)
    for v in range(2): seed(312+v); fronda(130+v*260, 390, 0, 108, [(15, 1, .36), (11, .74, .56), (8, .46, .72)], ['#2a6a34', '#3a7a30'][v], ['#8fd45c', '#b4dc5a'][v], .17, 44, 21, 2.6, 30)
    def tri():   # herbívoro de tres cuernos
        c = ('#7a6a4a', '#c8b48a'); cuerpo_([(-46, 0, 22), (-34, 0, 26), (-8, 0, 30), (16, 0, 28), (30, 0, 26)], [(6, 6), (17, 17), (23, 21), (19, 18), (13, 13)], *c, rayas=.5); cuerpo_([(-44, 0, 22), (-60, 0, 16), (-76, 0, 10)], [(8, 8), (4.4, 4.4), (.8, .8)], *c); B(PIEL(), True).add(tr(prism(sector(0, 0, 2, 27, -1.9, 1.9, 18), 0, 5, 2), 34, 0, 32, rot=math.pi, tilt=None), '#a8543a'); [B(gloss(), True).add(tr(lathe([(2.6, 0), (.3, 6)], 6), 34+math.cos(math.pi+q)*27, math.sin(math.pi+q)*27, 34), '#f0e4c8') for q in np.linspace(-1.8, 1.8, 11)]; cuerpo_([(32, 0, 32), (46, 0, 30), (60, 0, 26), (68, 0, 22)], [(13, 11), (12, 11), (7, 8), (2.6, 4)], *c); [B(gloss(), True).add(tube(cur([(44, s*8, 38), (58, s*12, 46), (72, s*10, 48)]), 3.2, 9, .6), '#f6ecd4') for s in (-1, 1)]; B(gloss(), True).add(tr(lathe([(3, 0), (.4, 11)], 8), 60, 0, 32, tilt=('Y', .7)), '#f6ecd4'); ojos(50, 10, 36, 1.8); [E(q, s*17, 8, 8, 7, 10, c[0]) for q in (-26, 14) for s in (-1, 1)]
    def stego():
        c = ('#4f7a5a', '#b8c890'); cuerpo_([(-34, 0, 24), (-12, 0, 32), (12, 0, 30), (32, 0, 20), (44, 0, 14)], [(9, 10), (20, 20), (18, 18), (9, 9), (5.6, 5.6)], *c, rayas=.6); cuerpo_([(-30, 0, 24), (-54, 0, 18), (-78, 0, 14)], [(10, 10), (5, 5), (1.2, 1.2)], *c); E(49, 0, 14, 7.6, 4.6, 4.4, c[0]); ojos(51, 3.8, 17, 1.1); [E(q, s*14, 7, 6.6, 6, 9, c[0]) for q in (-18, 20) for s in (-1, 1)]
        for i in range(17): t = i/16; s = 1 if i % 2 else -1; z = 24+26*math.sin(t*2.5+.35); r = 4+8*math.sin(math.pi*t); B(PIEL()).add(tr(tr(prism(Polygon([(-r*.7, 0), (-r, r), (0, r*2.1), (r, r), (r*.7, 0)]), 0, 2.4, .7), 0, 0, 0, tilt=('X', 1.571+s*.5)), 38-t*92, s*4, z), ['#d86a3a', '#e88a4a'][i % 2])
        [B(gloss(), True).add(tr(lathe([(1.8, 0), (.2, 14)], 7), -70-j*6, s*2, 15, tilt=('X', -s*1.2)), '#f0e4c8') for s in (-1, 1) for j in (0, 1)]
    def compy(): c = ('#5a8f3a', '#d0d88a'); cuerpo_([(-9, 0, 13), (0, 0, 14), (9, 0, 16), (15, 0, 20)], [(3.6, 4), (5.6, 5.6), (4.4, 4.4), (2.4, 2.4)], *c, rayas=.7); cuerpo_([(-8, 0, 13), (-20, 0, 13), (-34, 0, 12)], [(3.8, 3.8), (2, 2), (.4, .4)], *c, rayas=.6); cuerpo_([(14, 0, 21), (19, 0, 23), (27, 0, 21.6)], [(3, 3), (3.4, 3), (1, 1)], *c); ojos(19, 2.8, 24.6, 1); [E(1, s*4.6, 6, 4, 2.4, 6.6, c[0]) for s in (-1, 1)]; [B(PIEL(), True).add(tube([(1, s*5, 2), (8, s*5.6, 1)], 1.2, 6, .6), '#3a5a28') for s in (-1, 1)]
    def cabra(): c = '#f2ece0'; E(-2, 0, 17, 14, 7.6, 8.6, c); E(14, 0, 23, 6.6, 4.4, 5, c); E(20, 0, 20, 3.6, 2.6, 2.6, '#d8c8b0'); [B(gloss(), True).add(tube(cur([(12, s*2.6, 28), (6, s*5, 34), (0, s*7, 32)]), 1.5, 7, .5), '#8a7a60') for s in (-1, 1)]; [E(11, s*6.4, 25, 1.8, 4, 1, c, rot=s*.5) for s in (-1, 1)]; [E(q, s*5, 6, 2, 2, 7, '#e0d8c8') for q in (-11, 8) for s in (-1, 1)]; B(cloth(), True).add(tr(tr(torus(5, 1.2, 16, 6), tilt=('Y', .9)), 10, 0, 20), '#d8433f'); ojos(16, 3.6, 25, .9, '#e8c040')
    def guarda(): g.cuerpo('#c8b07a', '#6a5a3c'); g.cabeza(pelo='#4a3020'); B(cloth(), True).add(tr(lathe([(14, 0), (14, 1.4), (8, 3), (7.4, 9), (.4, 10)], 26), 0, 0, 34), '#d8c08a'); B(cloth(), True).add(tr(torus(7.8, 1.1, 24, 6), 0, 0, 38), '#5a3420'); g.brazo(1, [(9, 11, 17), (13, 7, 18)], '#c8b07a'); B(metal(), True).add(tube([(12, 8, 18), (24, 7, 19)], 1.8, 8), '#2a2d34'); B(glow(3), True).add(tr(ball(2.4, 8), 25, 7, 19), '#fff0b0')
    def bata(): g.cuerpo('#f4f4f0', '#e4e4de'); g.cabeza(pelo='#c9782e', melena=3); [g.brazo(s, [(8, s*9, 18), (13, s*4, 18)], '#f4f4f0') for s in (-1, 1)]; B(gloss(), True).add(tr((ball(1, 18)[0]*np.array([6, 4.4, 4.4]), ball(1, 18)[1]), 15, 0, 20), '#f0e6cc')
    def bebe(): grupo(compy, 0, 0, 0, 0, .8)
    for i, (f, k) in enumerate([(compy, 2.6), (cabra, 2.5), (guarda, 2.4), (bata, 2.4)]): seed(700+i); grupo(f, 595+i*130, 325, 0, 0, k)
    seed(720); grupo(tri, 670, 460, 0, 0, 1.25); grupo(stego, 890, 460, 0, 0, 1.25); grupo(coche, 120, 600, 0, 0, 1.5); grupo(lambda: coche('#c8503a', '#f4ecd8'), 340, 600, 0, 0, 1.5); shoot(out, 0, 0, 1040, 680, 1.4, 40, alpha=True)
if __name__ == '__main__': correr('jurasico', [plaza, via, visitantes, rex, raptores, aviario, laguna, pradera, central, nido, puerta, helipuerto, excavacion, quiosco_, volcan, arbolado, suelo_], {'piezas': piezas, 'dinos': dinos})
