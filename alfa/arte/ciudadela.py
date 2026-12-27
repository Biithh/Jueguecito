"""La base: una ciudadela flotante. python ciudadela.py <salida.png> [escala] [muestras] [x0,y0,x1,y1]
Todo en píxeles del juego. Las posiciones de estaciones, árboles, setos y farolas están también en js/134-ciudadela.js."""
import sys, os; from kit import *; import kit; from extramuros import extramuros, OCUP
W, H, M = 2600, 1700, 300; CX, CY = 1040, 860
RUNA = '/usr/share/fonts/truetype/freefont/FreeMono.ttf'; FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'
ST = {'start': (1040, 232), 'chars': (240, 250), 'maps': (228, 860), 'syn': (262, 1478), 'opts': (660, 1478), 'ach': (1040, 1470), 'gacha': (1470, 1494), 'net': (1500, 264), 'chamber': (1700, 264), 'hielo': (2170, 1430), 'ult': (2460, 1075), 'perks': (2070, 1065)}
A = (1960, 560, 2550, 1150)   # arena
SAND = ['#cdb892', '#c2ac86', '#d8c49e', '#b9a37e', '#d1bb98']; LIGHT = ['#e6d9bd', '#dccdae', '#efe4cb']; DARK = ['#8c8294', '#7f7689', '#9a90a1']; ROOF = ('#c4583f', '#b34a35', '#d26c4c', '#a5412f'); BLUE = ('#3a67c4', '#3159ad', '#4f7fdb', '#2a4d99'); PURP = ('#6d4fb8', '#5d42a3', '#8266cf', '#503890')
TREES = [(1575, 540, 98, 'v', 1), (505, 1180, 98, 'v', 2), (790, 470, 56, 'r', 3), (440, 660, 56, 'r', 4), (1290, 470, 56, 'r', 5), (1640, 660, 56, 'r', 6), (790, 1250, 56, 'r', 7), (440, 1060, 56, 'r', 8), (1640, 1060, 56, 'r', 9), (1290, 1250, 56, 'r', 10),
         (1860, 150, 66, 'r', 11), (2060, 470, 72, 'v', 12), (2480, 150, 78, 'r', 13), (2490, 420, 64, 'v', 14), (1900, 420, 46, 'v', 15), (1880, 1270, 56, 'n', 16), (1790, 1560, 58, 'n', 17), (2510, 1290, 58, 'n', 18), (2500, 1560, 66, 'n', 19), (1960, 1590, 50, 'n', 20), (104, 1130, 46, 'v', 21), (118, 590, 50, 'v', 22), (480, 1580, 44, 'v', 23), (1260, 1560, 50, 'v', 24)]
PAL = {'v': ('#23512c', '#357f3b', '#63ad48', '#b3dc6c'), 'r': ('#8a3560', '#cb6394', '#f3a3c6', '#ffe0ec'), 'n': ('#2a5a55', '#4b8a86', '#a5cfd0', '#f4fbff')}
LAMPS = [(890, 400), (1190, 400), (890, 585), (1190, 585), (905, 1135), (1175, 1135), (905, 1330), (1175, 1330), (322, 690), (322, 1030), (560, 742), (560, 978), (1520, 742), (1520, 978), (1760, 742), (1760, 978), (420, 180), (660, 200), (1370, 190), (1860, 640), (1860, 1090), (420, 1530), (850, 1560), (1620, 1560), (1960, 1290), (170, 480), (170, 1240)]
HEDGES = []   # (x0,y0,x1,y1): también chocan
WALLT = 56
C0 = circle(CX, CY, 300, 96)
def piezas(out):   # piezas sueltas que el juego mueve: copas de árbol, engranajes y trofeos. Celdas de 260
    start(sun=3.7, elev=47, az=-128, warm=(1, .87, .7), sky=(.52, .63, .86), skyk=1.05, soft=2.2)
    for i in range(4): seed(200+i); bush(130+i*260, 130, 100, 0, cols=PAL['v'] if i < 3 else ('#6b5a1f', '#a98a2c', '#dcb945', '#fbe88a'), blobs=crown(100, i+1), leafs=8, dens=.07)
    for i in range(3): seed(210+i); bush(130+i*260, 390, 100, 0, cols=PAL['r'], blobs=crown(100, i+11), leafs=7, dens=.08)
    for i in range(1):   # abeto nevado
        x, y = 910, 390; seed(220)
        for l in range(6):
            R = 100*(1-l/6.4); nb = 13-l
            for j in range(nb): a = j*TAU/nb+l*.5; B(leaf(), True).add(tr(tr((np.array([(R*.15, -R*.2, 14), (R*.6, -R*.17, 6), (R, 0, -4), (R*.6, R*.17, 6), (R*.15, R*.2, 14), (R*.5, 0, 14)]), [[0, 1, 5], [1, 2, 5], [2, 3, 5], [3, 4, 5], [4, 0, 5]]), 0, 0, l*24), x, y, 0, rot=a+RNG.uniform(-.08, .08)), pick(['#2f6b52', '#3a7d60', '#2a5e4a'])); B(mat('nieve', .7)).add(tr(tr((np.array([(R*.1, -R*.13, 17), (R*.55, -R*.11, 9.5), (R*.86, 0, 1), (R*.55, R*.11, 9.5), (R*.1, R*.13, 17), (R*.45, 0, 17)]), [[0, 1, 5], [1, 2, 5], [2, 3, 5], [3, 4, 5], [4, 0, 5]]), 0, 0, l*24), x, y, 0, rot=a+RNG.uniform(-.05, .05)), '#eef4fc') if RNG.random() < .72 else None
    gear(130, 650, 118, 14, '#d99a34', 30); gear(390, 650, 118, 9, '#a9b3c4', 30); gear(650, 650, 118, 9, '#c2623f', 30)
    for i, c in enumerate(['#f4c244', '#d5dde8', '#d58a52', '#4a3a30']): cup(845+(i % 2)*130, 585+(i//2)*130, 34, c, m=gold() if i < 3 else stone())
    shoot(out, 0, 0, 1040, 780, 1.4, 40, alpha=True)
def main():
    if len(sys.argv) > 2 and sys.argv[2] == 'piezas': return piezas(sys.argv[1])
    out = sys.argv[1]; k = float(sys.argv[2]) if len(sys.argv) > 2 else .5; smp = int(sys.argv[3]) if len(sys.argv) > 3 else 20; crop = tuple(map(float, sys.argv[4].split(','))) if len(sys.argv) > 4 else (-M, -M, W+M, H+M)
    start(sun=3.7, elev=47, az=-128, warm=(1, .87, .7), sky=(.52, .63, .86), skyk=1.05, soft=2.2)
    # ---------------- isla: césped exterior y acantilado que se pierde en la niebla
    seed(3); th = np.linspace(0, TAU, 220, endpoint=False); rr = rrect(-6, -6, W+6, H+6, 90)
    def rim(d, a, sd): b = rr.buffer(d); L = b.exterior.length; P = []; n = 260; 
    def blobrim(d, amp, sd):
        ring = rr.buffer(d, quad_segs=16).exterior; n = 300; P = []
        for i in range(n): t = i/n; p = ring.interpolate(t, normalized=True); c = (p.x-W/2, p.y-H/2); L = math.hypot(*c); w = amp*(math.sin(t*TAU*9+sd)+.7*math.sin(t*TAU*17+sd*2)+.5*math.sin(t*TAU*31+sd*3)+.3*math.sin(t*TAU*53+sd)); P.append((p.x+c[0]/L*w, p.y+c[1]/L*w))
        return Polygon(P).buffer(0)
    isl = blobrim(68, 9, 1); canal = LineString([(2380, 306), (2450, 312), (2520, 300), (2600, 300), (2720, 300)]).buffer(23, cap_style=2)
    for d, amp, z0, z1, c in [(128, 13, -900, -640, '#7f93b5'), (114, 12, -700, -430, '#7b84a0'), (100, 11, -500, -240, '#82798a'), (86, 10, -300, -90, '#8d7d78')]: slab(blobrim(d, amp, d*.1), z0, z1, c, stone(), b=14)
    for i in range(420):
        t = i/420; e = blobrim if False else None; p = rr.buffer(68+RNG.uniform(5, 52)).exterior.interpolate(t, normalized=True); d = rr.distance(p); B(stone()).add(tr(rock(RNG.uniform(16, 38), .9), p.x, p.y, -20-(d-68)*7), mix(lin('#94836f'), lin('#7c8bb0'), min(1, max(0, (d-72)/48)))*RNG.uniform(.85, 1.1))
    lawn(isl.difference(rr.buffer(-30)).difference(canal.buffer(7)), -12, dens=.08, cols=('#69ac45', '#93cc5c', '#559a3f'), base='#4a7c34'); slab(isl.difference(canal.buffer(4)), -90, -18, '#6e5a44', soil(), b=8); cascada(canal, isl)
    for i in range(150):
        p = rr.buffer(RNG.uniform(30, 60)).exterior.interpolate(RNG.random(), normalized=True); bush(p.x+(9e4 if OCUP.contains(p) else 0), p.y, RNG.uniform(8, 17), -14, leafs=5, dens=.09, flowers=((['#ffd35c', '#fff'], .1) if i % 4 == 0 else None))
    # ---------------- murallas y torres
    rc = [(20, 20), (W-20, 20), (W-20, H-20), (20, H-20), (20, 20)]; rampart(rc, 74, 92)
    for i, (x, y) in enumerate(rc[:4]): tower(x, y, 78, 150, (BLUE, BLUE, BLUE, BLUE)[i], rh=105)
    for x, y in [(860, 8), (1220, 8)]: tower(x, y, 52, 170, PURP, rh=95)
    for x, y in [(8, 660), (8, 1060), (480, H-8), (1900, 8), (1700, H-8), (W-8, 1220), (W-8, 470)]: tower(x, y, 50, 118, None)
    for f_, (x, y) in zip([cabrestante, telescopio, hoguera, catapulta, bandera, ballesta, hoguera], [(8, 660), (8, 1060), (480, H-8), (1900, 8), (1700, H-8), (W-8, 1220), (W-8, 470)]): azotea(x, y); grupo(f_, x, y, 116)
    # ---------------- patio: una sola explanada de losas con cuatro jardines dentro
    court = rrect(56, 56, W-56, H-56, 30)
    gard = []
    for sx in (-1, 1):
        for sy in (-1, 1):
            x0, x1 = (340, CX-118) if sx < 0 else (CX+118, 1740); y0, y1 = (372, CY-100) if sy < 0 else (CY+100, 1348); gard.append(rrect(x0, y0, x1, y1, 26).difference(C0.buffer(30, quad_segs=24)).buffer(-12).buffer(12))
    rough = unary_union([sbox(1800, 56, W-56, 540), sbox(1830, 1170, W-56, H-56)]); smoothr = rrect(1815, 40, W+40, 536, 70).union(rrect(1845, 1176, W+40, H+40, 70)).intersection(court)
    apse = unary_union([circle(*ST['chars'], 190), circle(*ST['syn'], 190), circle(ST['maps'][0]-30, ST['maps'][1], 190)])
    lawnW = court.intersection(unary_union([sbox(56, 56, 210, H-56), sbox(56, 56, 1810, 150), sbox(56, H-150, 1840, H-56)])).difference(apse.buffer(8)).difference(sbox(860, 0, 1220, 400)).difference(sbox(880, 1300, 1200, H)).difference(rrect(500, 1370, 830, H, 10)).difference(circle(*ST['gacha'], 170)).difference(sbox(1330, 40, 1800, 420)).buffer(-14).buffer(14)
    pave = court.difference(unary_union(gard)).difference(smoothr).difference(lawnW).difference(sbox(A[0]-16, A[1]-16, W, A[3]+16)).difference(C0)
    slab(court.buffer(30), -40, -11, '#6f6554', soil(), b=1); slab(pave.buffer(2), -12, -4.5, '#a6957a', stone(), b=1)
    seed(11); special = unary_union([circle(*ST['start'], 176), circle(*ST['chars'], 140), rrect(ST['maps'][0]-140, ST['maps'][1]-140, ST['maps'][0]+130, ST['maps'][1]+140, 30), rrect(ST['syn'][0]-150, ST['syn'][1]-120, ST['syn'][0]+140, ST['syn'][1]+120, 16), rrect(515, 1385, 805, 1640, 8), rrect(ST['ach'][0]-150, 1370, ST['ach'][0]+150, 1640, 8), circle(*ST['gacha'], 140), rrect(1400, 169, 1800, 352, 24)])
    aveN = sbox(CX-62, 330, CX+62, CY-296); border = pave.difference(pave.buffer(-15)); bands = unary_union([sbox(360, CY-66, CX-312, CY-52), sbox(360, CY+52, CX-312, CY+66), sbox(CX+312, CY-66, 1925, CY-52), sbox(CX+312, CY+52, 1925, CY+66), sbox(CX-60, CY+312, CX-46, 1362), sbox(CX+46, CY+312, CX+60, 1362)]); body = pave.buffer(-15).difference(special.buffer(6)).difference(aveN.buffer(8)).difference(bands)
    for q_ in polys(bands): ashlar(q_, 14, 26, 40, -6, 6, DARK, ang=0 if q_.bounds[2]-q_.bounds[0] > 30 else math.pi/2)
    cobbles(body, 43, -6, 6, SAND, gap=3, b=2.4, k=.07); ashlar(aveN.buffer(8), 24, 30, 50, -6, 6, DARK, ang=0)
    curb(pave, 13, -6, 7.5, LIGHT, 36); curb(special.buffer(6), 11, -6, 6.6, LIGHT, 30)
    # ---------------- plaza central: canal, aros de losas y el medallón
    ch = C0.difference(circle(CX, CY, 268)); ax = unary_union([sbox(CX-118, 0, CX+118, H), sbox(0, CY-100, W, CY+100)]); wat = ch.difference(ax.buffer(4)); slab(C0, -40, -16, '#4a5a60', stone(), b=1); pool(wat.buffer(3), -9, water(), 16)
    brid = ch.intersection(ax.buffer(4)); slab(brid, -14, -4, '#a6957a', stone(), b=1); cobbles(brid, 40, -6, 6, SAND, gap=3)
    for a in range(4): curb(polys(wat)[a].buffer(5), 9, -10, 14, LIGHT, 26)
    slab(circle(CX, CY, 268), -30, -4, '#7d705c', stone(), b=1); ringstones(CX, CY, 246, 266, 60, -6, 8, LIGHT, b=2.6); ringstones(CX, CY, 214, 246, 44, -6, 6, SAND); ringstones(CX, CY, 182, 214, 38, -6, 6, SAND, off=.5); ringstones(CX, CY, 160, 182, 34, -6, 6, DARK)
    B(gold()).add(tr(lathe([(160, -6), (160, 3), (157, 5), (150, 5), (147, 3), (147, -2)], 96, False), CX, CY), '#e8b84a'); slab(circle(CX, CY, 148, 96), -8, 0, '#2c2358', gloss(), b=.5)
    slab(circle(CX, CY, 112, 80).difference(circle(CX, CY, 108, 80)), -2, 2, '#e8b84a', gold(), b=.5)
    for i in range(16):   # rosa de los vientos de mármol y latón
        a = i*TAU/16-math.pi/2; big = i % 4 == 0; L = 106 if big else 82 if i % 2 == 0 else 58; w = .30 if big else .24 if i % 2 == 0 else .15; z = 7 if big else 5 if i % 2 == 0 else 3; q = L*.36
        for s in (-1, 1): tip = (CX+math.cos(a)*L, CY+math.sin(a)*L); mid = (CX+math.cos(a+s*w*1.4)*q, CY+math.sin(a+s*w*1.4)*q); B(gloss()).add((np.array([(CX, CY, z+3), (*tip, 1), (*mid, 1)]), [[0, 1, 2]] if s > 0 else [[0, 2, 1]]), ('#f4e6c4' if s < 0 else '#c9973a') if big else ('#cfc3ea' if s < 0 else '#8a78c4'))
    B(gold(), True).add(tr(lathe([(21, 0), (20, 7), (13, 11), (4, 13)], 32), CX, CY), '#f0c552')
    letters('ASEDIO', CX, CY, 129, -math.pi/2, 30, 0, 4, None, '#f2c860', FONT, .2); letters('ASEDIO', CX, CY, 129, math.pi/2, 30, 0, 4, None, '#f2c860', FONT, .2, flip=True)
    for i in range(12):
        a = i*TAU/12+TAU/24
        if abs(math.sin(a)) < .9 and abs(math.cos(a)) < .9 or True: 
            for d in (-.09, .09): B(gold()).add(tr(cyl(2.6, 4, 12, 1), CX+math.cos(a+d)*129, CY+math.sin(a+d)*129), '#f2c860') if min(abs(((a+d-t+math.pi) % TAU)-math.pi) for t in (-math.pi/2, math.pi/2)) > .7 else None
    # ---------------- los cuatro jardines
    JAR = []
    for gi, g in enumerate(gard):
        seed(20+gi); curb(g, 12, -8, 14, LIGHT, 32, b=3); c = g.centroid; sx = -1 if c.x < CX else 1; sy = -1 if c.y < CY else 1; x0, y0, x1, y1 = g.bounds; inn = g.buffer(-10)
        ox, oy = (x0+x1)/2-sx*-40, (y0+y1)/2-sy*-10; ox = 505 if sx < 0 else 1575; oy = 540 if sy < 0 else 1180
        big = (sx < 0) == (sy < 0)   # noroeste y sureste: fuente; los otros dos: gran roble con banco
        path = circle(ox, oy, 74); beds = g.buffer(-16).difference(g.buffer(-44)); 
        rays = unary_union([LineString([(ox, oy), (ox+math.cos(t)*600, oy+math.sin(t)*600)]).buffer(24, cap_style=2) for t in (0, math.pi/2, math.pi, -math.pi/2)]).intersection(g.buffer(-4)); walk = path.union(rays).intersection(g.buffer(-3))
        lawn(inn.difference(walk.buffer(4)), 0, dens=.13, stripes=46, cols=('#74bd48', '#a3dc62', '#5fa843'), base='#4f8a36'); JAR.append(g.buffer(-58).difference(walk.buffer(8))); slab(walk, -6, 0, '#a08a66', soil(), b=1); cobbles(walk, 26, -3, 5, LIGHT, gap=2.5, b=2, minA=40)
        for part in polys(g.buffer(-9).difference(g.buffer(-30)).difference(walk.buffer(14))): flowerbed(part, 0, [['#ff7fae', '#ffc4da', '#ffffff'], ['#ffb93a', '#fff0b8', '#ff8a3a'], ['#a78bfa', '#e2d6ff', '#7fb0ff'], ['#ff6a5c', '#ffc79a', '#fff6ea']][gi], dens=.03, size=5)
        ln = polys(g.buffer(-40))[0].exterior.difference(walk.buffer(30)); 
        for s in (ln.geoms if ln.geom_type == 'MultiLineString' else [ln]):
            if s.length > 30: hedge(s, 20, 24, cols=('#2c6a33', '#3f8f42', '#62b84c', '#a5dd68')); HEDGES.append([[round(p[0]), round(p[1])] for p in s.simplify(1.5).coords])
        if big:   # fuente de dos tazas
            ringstones(ox, oy, 52, 64, 18, 0, 17, LIGHT, b=3.5); slab(circle(ox, oy, 54), -4, 4, '#5d7a80', stone()); pool(circle(ox, oy, 53), 9, water(), 26); B(stone(), True).add(tr(lathe([(15, 0), (9, 14), (11, 26), (25, 34), (27, 38), (23, 38), (20, 33)], 32), ox, oy), '#e6dcc6'); pool(circle(ox, oy, 21), 36, water(), 16); B(stone(), True).add(tr(lathe([(7, 30), (4, 46), (8, 52), (9, 55), (3, 56)], 20), ox, oy), '#efe6d2')
        else:
            ringstones(ox, oy, 40, 56, 14, 0, 15, ['#a8733f', '#9a6535', '#b9834c'], b=3, m=wood()); slab(circle(ox, oy, 38), -2, 9, '#4a3422', soil())
    seed(27); relojsol(630, 640); topiario(1460, 632); ajedrez(630, 1082); invernadero(1460, 1084)
    # ---------------- portal de batalla
    seed(31); x, y = ST['start']; dk = ['#4a4358', '#423b50', '#544c64', '#3b3548']
    for r0, r1, n, z, h in [(140, 172, 40, -4, 13), (112, 142, 34, -4, 24)]: ringstones(x, y, r0, r1, n, z, h, dk, b=3)
    ringstones(x, y, 76, 113, 16, -4, 36, ['#6b6280', '#5f5673', '#776d8d'], b=4); slab(circle(x, y, 78), -10, 10, '#1a0d10', stone())
    B(gold(), True).add(tr(lathe([(79, 26), (79, 34), (75, 36), (72, 33), (72, 10)], 72, False), x, y), '#d99a3a')
    for i in range(16):   # runas encendidas
        a = i*TAU/16+TAU/32; letters('ᚠᚢᚦᚨᚱᚲᚷᚹᚺᛃᛇᛈᛉᛋᛏᛟ'[i], x, y, 94, a, 27, 31, 3, None, '#ff8a35', RUNA, .1, emit=9)
    for i in range(4):
        a = i*TAU/4+TAU/8; px, py = x+math.cos(a)*156, y+math.sin(a)*156; B(stone()).add(tr(lathe([(20, 0), (20, 14), (15, 18), (9, 92), (0.5, 108)], 4), px, py, 0, rot=a+TAU/8), '#372f49'); B(glow(6)).add(tr(cyl(4.5, 3, 4, .5), px, py, 100), '#ff9a45') if False else None
        for q in (-1, 1): brazier(x+math.cos(a+q*.32)*158, y+math.sin(a+q*.32)*158, 11, 26, e=8) if i in (0, 1) and q == (1 if i == 1 else -1) or i in (2, 3) else None
    lamp(x, y, 40, '#ff7a2a', 60, 40)
    rug(sbox(CX-40, 402, CX+40, CY-268), 1, '#a8282c', '#e8b84a', 5, 6)
    for i in range(5): t = 440+i*36; B(cloth()).add(tr(prism([(-13, 0), (0, -9), (13, 0), (0, 9)], 0, 1.2, .3), CX, t, 3), '#e8b84a')
    for r0, k_, c in [(400, 0, 0)]: pass
    # ---------------- personajes: rotonda con columnata
    seed(41); x, y = ST['chars']; ringstones(x, y, 112, 138, 34, -4, 9, LIGHT, b=3); ringstones(x, y, 80, 112, 26, -4, 9, ['#c9b891', '#bda980']); slab(circle(x, y, 82), -4, 5, '#8c2f3a', cloth()); slab(circle(x, y, 78).difference(circle(x, y, 72)), 4, 7, '#e8b84a', cloth(), b=.5); ringstones(x, y, 30, 48, 14, 0, 16, LIGHT, b=3); slab(circle(x, y, 31), 0, 14, '#3a2d63', gloss()); B(gold(), True).add(tr(lathe([(49, 0), (49, 6), (46, 8), (44, 8)], 48, False), x, y), '#e8b84a')
    for i in range(9): a = math.pi*.80+i*math.pi*.9/8; px, py = x+math.cos(a)*158, y+math.sin(a)*158; B(stone()).add(tr(cbox(27, 27, 10, 2.5), px, py, rot=a), LIGHT[0]); B(stone(), True).add(tr(lathe([(11, 8), (9.5, 14), (8.5, 84), (13, 92)], 20), px, py), '#efe6d0')
    ringstones(x, y, 144, 172, 14, 92, 15, LIGHT, a0=math.pi*.775, a1=math.pi*1.725, b=3); ringstones(x, y, 150, 166, 28, 106, 6, ['#d8784f', '#c9683f'], a0=math.pi*.775, a1=math.pi*1.725)
    for i in range(6): a = i*TAU/6+.52; px, py = x+math.cos(a)*97, y+math.sin(a)*97; B(stone(), True).add(tr(cyl(20, 13, 28, 3), px, py), '#d9cbb0'); B(gloss()).add(tr(cyl(15.5, 14.5, 28, 1), px, py), '#4a3b78')
    # ---------------- mesa de mapas: pabellón con el mundo en relieve
    seed(51); x, y = ST['maps']; R = rrect(x-140, y-140, x+130, y+140, 30); ashlar(R.buffer(-6), 15, 60, 110, -4, 7, ['#a8733f', '#9a6535', '#b9834c', '#8c5a2e'], ang=math.pi/2, gap=1.5, b=1.2, m=wood()); rug(circle(x, y, 104), 3, '#2f6f9c', '#f0d08a', 6, 7)
    B(wood(), True).add(tr(lathe([(62, 0), (62, 28), (66, 31), (66, 37), (60, 39), (57, 36)], 56), x, y), '#8a5a30'); slab(circle(x, y, 56), 34, 38, '#2585ad', gloss()); relief(x, y)
    for i in range(5): a = -.9+i*.45; 
    for px, py, rr_ in [(x-20, y-118, 0), (x-20, y+118, math.pi)]: shelf(px, py, 130, rr_)
    globe(x+100, y-100, 21); [scroll(x+q, y+w, a) for q, w, a in [(96, 92, .4), (106, 74, .9), (-62, 92, 1.2), (-70, -84, 1.9)]]
    awning(x-150, y-150, x-92, y+150, 88, ['#2f7fb8', '#f4ead0'])
    # ---------------- sinergias: gabinete del estratega
    seed(61); x, y = ST['syn']; ashlar(rrect(x-150, y-120, x+140, y+120, 16), 17, 50, 100, -4, 7, ['#8c5a2e', '#7c4e26', '#9a6535'], gap=1.5, b=1.2, m=wood()); rug(rrect(x-108, y-78, x+112, y+82, 8), 3, '#3f7a4e', '#f0d08a', 5, 6); table(x, y, 168, 104, 30, '#94602f')
    shelf(x-20, y+112, 230, math.pi); shelf(x-146, y-6, 170, -math.pi/2); 
    for i, (px, py) in enumerate([(x-60, y-70), (x+40, y-72), (x+104, y+2)]): silla(px, py, [math.pi/2, math.pi/2, math.pi][i])
    # ---------------- ajustes: taller y fragua
    seed(71); x, y = ST['opts']; ashlar(rrect(515, 1385, 805, 1640, 8), 17, 28, 36, -4, 7, ['#a35c44', '#94503b', '#b36a50', '#874734'], gap=2, b=1.6); gable(520, 1590, 800, 1630, 62, 30, ('#5b6b86', '#4f5e78', '#6a7b97'), ridge='#3f4c62', walls='#b9a98a')
    slab(circle(x, y, 74), -4, 9, '#3a404c', metal()); B(metal(), True).add(tr(lathe([(76, 0), (76, 12), (71, 14), (69, 9)], 56, False), x, y), '#8a93a3')
    for i in range(12): a = i*TAU/12; B(gold()).add(tr(cyl(3.2, 4, 6, 1), x+math.cos(a)*72, y+math.sin(a)*72, 11), '#d9a441')
    table(x-104, y+44, 46, 120, 26, '#8a5a30'); tools(x-104, y+44); barrel(x+112, y+78); barrel(x+122, y+48, 12, 28); crate(x+112, y-60, 32, .2); anvil(x+104, y+4); forge(x+6, y+118)
    # ---------------- logros: sala de trofeos al aire libre
    seed(81); x, y = ST['ach']; ashlar(rrect(x-150, 1370, x+150, 1640, 8), 30, 30, 30, -4, 7, ['#efe6d4', '#e2d6c0', '#f6efe2'], gap=2, b=1.6); rug(sbox(x-26, 1372, x+26, 1425), 3, '#a8282c', '#e8b84a', 4, 4)
    for r, h, c in [(64, 9, '#e6dac0'), (56, 20, '#4a3f66'), (46, 32, '#392f52')]: B(gloss() if c != '#e6dac0' else stone(), True).add(tr(cyl(r, h, 56, 3), x, y), c)
    [B(gold(), True).add(tr(torus(q, 1.8, 56, 8), x, y, z_), '#e8b84a') for q, z_ in ((55, 20), (45, 32))]; trofeo(x, y, 34); ringstones(x, y, 98, 124, 20, -2, 14, LIGHT, b=3, a0=-.35, a1=math.pi+.35)
    for i in range(12): a = -.22+i*(math.pi+.44)/11; B(gloss()).add(tr(cyl(9.5, 4, 24, 1), x+math.cos(a)*111, y+math.sin(a)*111, 12), '#7c2230')
    slab(rrect(x-132, 1602, x+132, 1626, 4), 0, 92, '#e6dac0', stone(), b=4); 
    for i in range(6): B(stone(), True).add(tr(cyl(11, 96, 20, 3), x-115+i*46, 1597), '#f4ecda')
    gable(x-140, 1588, x+140, 1630, 98, 24, ROOF)
    # ---------------- gachapón: carpa de feria
    seed(91); x, y = ST['gacha']; pas = ['#f7a8c4', '#fbe6d2', '#a9d8e6', '#fbe6d2']
    for r0, r1, n in [(112, 138, 32), (86, 112, 24), (40, 86, 16)]: 
        for i in range(n): ringstones(x, y, r0, r1, 1, -4, 8, [pas[(i+(r0 > 100)) % 4]], a0=i*TAU/n, a1=(i+1)*TAU/n, k=.04)
    n = 20   # toldo a rayas con festón
    for i in range(n):
        a0, a1 = i*TAU/n, (i+1)*TAU/n; c = '#e23b5a' if i % 2 else '#fff4e2'; V = []; q = 6
        for r, z in [(38, 104), (62, 90), (84, 66), (90, 58)]: V += [(x+math.cos(a0+(a1-a0)*t)*r*(1+(0.05*math.sin(t*math.pi) if r == 90 else 0)), y+math.sin(a0+(a1-a0)*t)*r*(1+(0.05*math.sin(t*math.pi) if r == 90 else 0)), z+(3 if 0 < t < 1 else 0)) for t in np.linspace(0, 1, q)]
        B(cloth(), True).add((np.array(V), [[k_*q+j, k_*q+j+1, (k_+1)*q+j+1, (k_+1)*q+j][::-1] for k_ in range(3) for j in range(q-1)]), c); B(glow(8), True).add(tr(ball(3.6, 10), x+math.cos(a0)*92, y+math.sin(a0)*92, 60), '#ffd98a')
    B(gloss(), True).add(tr(lathe([(44, 60), (44, 100), (47, 104), (47, 112), (40, 114), (37, 108)], 48), x, y), '#e02f4e'); B(gold(), True).add(tr(lathe([(41, 112), (41, 117), (37, 119), (35, 116)], 48, False), x, y), '#f0c552'); slab(circle(x, y, 37), 90, 96, '#5a1730', gloss())
    for i in range(46): a = i*2.39996; d = 31*math.sqrt(i/46); c = ['#ff5d7a', '#ffc93c', '#4fb3ff', '#6bd06b', '#b68cff', '#ff9a4a'][i*7 % 6]; q = 6.4; zz = 101+(1-(d/31)**2)*12; B(gloss(), True).add(tr(ball(q, 14), x+math.cos(a)*d, y+math.sin(a)*d, zz), c); B(gloss(), True).add(tr(lathe([(q*1.04, -.8), (q*1.04, .8)], 14, False), x+math.cos(a)*d, y+math.sin(a)*d, zz), '#fff')
    B(glass(), True).add(tr(lathe([(40, 0), (39, 12), (34, 24), (24, 33), (10, 38), (1, 39)], 48), x, y, 112), '#ffffff')
    # ---------------- teletransportador: círculo arcano con su consola
    seed(101); R = rrect(1400, 169, 1800, 352, 24); hexfloor(R.buffer(-5), 19, ['#4b4668', '#433e5e', '#555075']); x, y = ST['chamber']; ringstones(x, y, 60, 84, 18, 0, 13, ['#6d6590', '#7c74a0'], b=3); slab(circle(x, y, 60), -2, 6, '#1a1433', gloss()); B(metal(), True).add(tr(lathe([(61, 8), (61, 15), (56, 17), (53, 14), (53, 6)], 64, False), x, y), '#b9a7e8')
    for i in range(18): a = i*TAU/18+.17; B(glow(6)).add(tr(cbox(7, 2.4, 1.6, .5), x+math.cos(a)*72, y+math.sin(a)*72, 13, rot=a), '#b77dff')
    for i in range(3): a = i*TAU/3-math.pi/2; px, py = x+math.cos(a)*100, y+math.sin(a)*100; B(metal()).add(tr(lathe([(17, 0), (17, 8), (11, 12), (8, 60), (12, 64), (12, 70), (4, 74)], 8), px, py), '#5b5480'); B(glow(9), True).add(tr(ball(6.5, 14), px, py, 80), '#c89bff'); lamp(px, py, 90, '#b070ff', 5)
    x, y = ST['net']; console(x, y); 
    for d in (-14, 0, 14): B(metal(), True).add(tube([(x+34, y+d*.8, 8), (x+60, y+d*1.4+10, 4), (x+88, y+d*1.3-4, 4), (x+118, y+d*.7, 10)], 4), '#2b2542'); B(glow(5)).add(tr(cbox(4, 9, 2), x+80, y+d*1.35, 6), '#b77dff')
    # ---------------- arena de pruebas
    seed(111); ar = sbox(A[0], A[1], A[2], A[3]); slab(ar.buffer(10), -30, -6, '#b98a4a', soil()); sandy(ar)
    for a_, b_ in [((A[0]+4, A[1]+4), (A[2]-6, A[1]+4)), ((A[2]-8, A[1]+4), (A[2]-8, A[3]-4)), ((A[2]-6, A[3]-6), (A[0]+4, A[3]-6))]: palisade(a_, b_)
    ringstones(*ST['ult'], 34, 46, 14, -4, 12, DARK, b=3); slab(circle(*ST['ult'], 35), -2, 9, '#2f2358', gloss()); table(*ST['perks'], 118, 66, 28, '#8a5a30'); slab(rrect(ST['perks'][0]-51, ST['perks'][1]-26, ST['perks'][0]+51, ST['perks'][1]+26, 6), 27, 31, '#1f6b45', cloth(), b=.5)
    for px, py, r_ in [(2016, 604, .1), (2050, 602, -.1), (2014, 640, .3), (2506, 604, 0), (2472, 602, .2), (2508, 640, -.2)]: crate(px, py, 34, r_)
    for px, py, r_ in [(2130, 596, 0), (2180, 594, .15), (2380, 596, -.1)]: hay(px, py, r_)
    rackw(2280, 588); atrezo()
    # ---------------- jardín del estanque
    seed(121); g = smoothr.intersection(sbox(0, 0, W, 560)).difference(canal.buffer(5)); pond = Polygon([(2230+math.cos(t)*(205+18*math.sin(t*3+1)+10*math.sin(t*5)), 300+math.sin(t)*(118+12*math.sin(t*2)+8*math.sin(t*4+2))) for t in np.linspace(0, TAU, 90, endpoint=False)]); walk = LineString([(1790, 300), (1880, 290), (1960, 330), (2040, 400)]).buffer(24).union(LineString([(1960, 330), (1985, 250), (2040, 175), (2130, 130)]).buffer(18))
    lawn(g.difference(pond.buffer(6)).difference(walk), 0, dens=.12, cols=('#6db246', '#98d45e', '#58a040'), base='#4a8234'); slab(pond.buffer(8), -40, -24, '#6b5a40', soil()); pool(pond.union(canal.intersection(sbox(0, 0, 2600, H))), -10, water(), 70, 6); slab(canal.buffer(8).intersection(sbox(0, 0, 2560, H)), -40, -24, '#6b5a40', soil()); steps(walk.intersection(g.buffer(6)))
    for i in range(46): t = i*TAU/46+RNG.uniform(-.05, .05); p = pond.union(canal.intersection(sbox(0, 0, 2530, H))).buffer(8).exterior.interpolate(i/46, normalized=True); B(stone()).add(tr(rock(RNG.uniform(9, 20), .7), p.x+RNG.uniform(-3, 3), p.y+RNG.uniform(-3, 3), 0, rot=RNG.uniform(0, 6)), pick(['#9a9aa2', '#86868f', '#aaa79f']))
    for i in range(26): p = pond.buffer(RNG.uniform(20, 34)).exterior.interpolate(RNG.random(), normalized=True); bush(p.x, p.y, RNG.uniform(10, 20), 0, dens=.09, flowers=(['#ff9cc0', '#fff'], .14) if i % 2 else None)
    for px, py, r_ in [(2130, 260, 15), (2160, 285, 11), (2330, 350, 16), (2362, 330, 11), (2310, 240, 13), (2110, 330, 10)]: lily(px, py, -8, r_)
    bridge(2260, 170, 2215, 425); stonelamp(2030, 215); stonelamp(2462, 360)
    # ---------------- patio helado
    seed(131); g = smoothr.intersection(sbox(0, 1100, W, H)); x, y = ST['hielo']; None if os.environ.get('SIN_NIEVE') else snow(g, x, y)
    # ---------------- explanada: mosaico del sol y carro de flores
    seed(137); mosaico(700, 266); grupo(carro, 556, 196, 0, -.08)
    # ---------------- casas, faroles y vida
    seed(141); lawn(lawnW, 0, dens=.12, cols=('#6db246', '#98d45e', '#58a040'), base='#4a8234'); curb(lawnW, 10, -8, 10, LIGHT, 32)
    for a_ in [(470, 66, 700, 142, 64, 42), (1330, 62, 1400, 150, 60, 34)]: gable(*a_[:4], a_[4], a_[5], ROOF)
    gable(1440, 62, 1760, 140, 66, 42, PURP, ridge='#3d2b75'); gable(880, 1700, 881, 1701, 1, 1) if False else None
    for px, py in [(520, 92), (640, 110)]: B(stone()).add(tr(cbox(17, 17, 44, 2), px, py, 74), '#a35c44'); B(soil()).add(tr(cbox(10, 10, 1, .1), px, py, 118), '#1c1614')
    for px, py in LAMPS: lantern(px, py)
    for px, py, c in [(862, 330, ['#ff8fb8', '#fff']), (1218, 330, ['#ff8fb8', '#fff']), (1610, 1330, ['#ffc64d', '#fff']), (905, 1365, ['#ffc64d', '#fff']), (1175, 1365, ['#ffc64d', '#fff']), (384, 800, ['#8fb8ff', '#fff']), (384, 920, ['#8fb8ff', '#fff']), (1880, 742, ['#ff7a6b', '#fff']), (1880, 978, ['#ff7a6b', '#fff']), (740, 160, ['#ff8fb8', '#fff']), (460, 172, ['#ffc64d', '#fff'])]: pot(px, py, 15, c)
    for px, py, s_, r_ in [(730, 120, 32, .1), (762, 128, 26, .5), (1300, 100, 30, .2), (880, 1600, 30, .1), (850, 1612, 24, .6), (1640, 1610, 32, -.2)]: crate(px, py, s_, r_)
    for px, py in [(790, 110), (1290, 132), (1610, 1600), (1605, 1628)]: barrel(px, py)
    for i in range(26): p = lawnW.buffer(-16); q = polys(p); r_ = RNG.choice(q); a_ = r_.exterior.interpolate(RNG.random(), normalized=True); bush(a_.x, a_.y, RNG.uniform(10, 19), 0, dens=.09, flowers=((['#fff', '#ffd35c'], .14) if i % 2 else None))
    for tx, ty, tr_, c, s in TREES: tree(tx, ty, tr_, s)
    for px, py, a_ in [(1935, 660, 0), (1935, 1060, 0), (560, 742+15, math.pi/2)][:2]: bench(px, py, a_)
    for px, py in [(1360, 770), (1500, 770), (1360, 950), (1500, 950), (580, 770), (440, 770), (580, 950), (440, 950)]: bench(px+70, py+(12 if py < 860 else -12), math.pi/2)
    banners(); import patio_armas; patio_armas.poner(A, FONT); None if os.environ.get('SIN_JUEGOS') else jardines(unary_union(JAR))
    prados()
    boca_canal(); extramuros(rr, isl)
    import json; json.dump(HEDGES, open(out+'.setos.json', 'w')); shoot(out, *crop, k, smp, alpha=True, expo=.0)

# ---------------------------------------------------------------- mobiliario
def sector(x, y, r0, r1, a0, a1, n=40): t = np.linspace(a0, a1, n); return Polygon([(x+math.cos(a)*r1, y+math.sin(a)*r1) for a in t]+[(x+math.cos(a)*r0, y+math.sin(a)*r0) for a in t[::-1]])
def boca_canal():   # por dónde se va el agua: bóveda de dovelas que asoma del muro, y reja de hierro
    seed(777); L = ['#d9cbb0', '#c9b99b', '#e6dac2', '#cfc0a2']; fe = mat('hierro', .45, .75, noise=.2, bump=.15, bscale=20); cx, cy = 2541, 300
    slab(sector(cx, cy, 0, 30, math.pi/2, math.pi*1.5), 44, 62, '#b8a888', stone(), 3)
    for i in range(9):   # dovelas en abanico, la clave más grande
        a0 = math.pi/2+i*math.pi/9; q = i == 4; B(stone()).add(prism(sector(cx, cy, 25, 47 if q else 41, a0+.022, a0+math.pi/9-.022, 6), 40, 78 if q else 70+RNG.uniform(-2, 2), 3.4), '#efe4cc' if q else pick(L))
    for q in (-1, 1): B(stone()).add(tr(cbox(30, 17, 74, 3.4), cx-14, cy+q*46, -14), pick(L)); B(stone(), True).add(tr(lathe([(10, 0), (11, 4), (6.4, 8), (7.4, 13), (.5, 22)], 14), cx-16, cy+q*46, 60), '#efe4cc')
    for i in range(7):   # barrotes que bajan de la bóveda al agua
        y = cy-27+i*9; x = cx-math.sqrt(max(0, 41**2-(y-cy)**2)); B(fe, True).add(tube(cur([(x+3, y, 58), (x-4, y, 54), (x-12, y, 28), (x-15, y, -14)], 4), 1.9, 9), '#3a3f4a')
    B(fe, True).add(tube([(cx-math.sqrt(max(0, 41**2-u*u))-11.5, cy+u, 30) for u in np.linspace(-28, 28, 15)], 1.7, 8), '#3a3f4a')
    B(mat('hondo', .9), True).add(tr(cbox(34, 58, 1, .1), cx-22, cy, -9.3), '#0c2a3a')   # la sombra del túnel sobre el agua
def cascada(canal, isl):   # el desagüe del estanque: arco en la muralla, pretiles y salto de agua al mar de nubes
    L = ['#d9cbb0', '#c9b99b', '#e6dac2']; fuera = canal.intersection(sbox(2590, 0, 2674, H)); slab(canal.buffer(6).intersection(sbox(2500, 0, 2676, H)), -60, -22, '#5d6a70', stone(), 1); pool(fuera, -13, water(), 14, 4)
    for x in (2538, 2622):   # bocas del arco a los dos lados del muro
        for i in range(9): a = -math.pi/2+(i-4)*.32; B(stone()).add(tr(cbox(16, 13, 22, 2.5), x, 300+(i-4)*7.6, 70+10*math.cos((i-4)*.38)), pick(L))
        for q in (-1, 1): B(stone()).add(tr(cbox(24, 18, 96, 3), x, 300+q*36, -14), pick(L)); B(stone(), True).add(tr(lathe([(11, 0), (12, 5), (7, 9), (8, 14), (.5, 24)], 12), x, 300+q*36, 82), '#efe4cc')
    for q in (-1, 1): [B(stone()).add(tr(rock(RNG.uniform(11, 18), .8), 2640+i*15, 300+q*(33+i*2.4)+RNG.uniform(-3, 3), -12-i*3), pick(['#94836f', '#a39482', '#7f7468'])) for i in range(5)]
    n, m = 26, 40; V, F, C = [], [], []   # lámina que se curva sobre el borde y cae abriéndose
    for j in range(m):
        t = j/(m-1); x = 2668+92*(1-(1-t)**1.7); z = -13-(t**1.9)*560; w = 23+17*t
        for i in range(n): u = i/(n-1)*2-1; e = .5+.5*math.sin(u*13+2*math.sin(u*5)); V.append((x+3.5*e*(1-t)+4*math.sin(u*9)*t, 300+u*w+3*math.sin(t*9+u*4)*t, z+5*e)); k = min(1, .28+.5*e+.45*t+.5*abs(u)**6); C.append(lin('#4fb4d8')*(1-k)+lin('#f3fcff')*k)
    for j in range(m-1): F += [[j*n+i, (j+1)*n+i, (j+1)*n+i+1, j*n+i+1] for i in range(n-1)]
    B(mat('salto', .25, noise=.05, ao=.1, coat=.5), True).add((np.array(V), F), np.array(C))
    for i in range(16): t = RNG.random(); q = RNG.choice([-1, 1]); B(stone()).add(tr(rock(RNG.uniform(14, 26), .9), 2676+t*84, 300+q*(40+22*t+RNG.uniform(0, 14)), -30-t*440), mix(lin('#8d7d6c'), lin('#7c8bb0'), t)*RNG.uniform(.85, 1.1))
def bench(x, y, a):
    for i in range(3): B(wood()).add(tr(tr(cbox(7, 74, 4, 1.2), -8+i*8, 0, 16), x, y, 0, rot=a), pick(['#b9834c', '#a8733f']))
    for s in (-1, 1): B(metal()).add(tr(tr(cbox(27, 5, 16, 1.5), 0, s*28), x, y, 0, rot=a), '#3a3d45')
def table(x, y, w, d, h, col):
    for sx in (-1, 1):
        for sy in (-1, 1): B(wood()).add(tr(cbox(9, 9, h-4), x+sx*(w/2-8), y+sy*(d/2-8)), jit(col, .1)*.7)
    n = max(3, round(min(w, d)/17)); ver = d > w
    for i in range(n): B(wood()).add(tr(cbox(w-6, (d-6)/n-1, 6, 1.4) if not ver else cbox((w-6)/n-1, d-6, 6, 1.4), x+(0 if not ver else -(w-6)/2+(i+.5)*(w-6)/n), y+(-(d-6)/2+(i+.5)*(d-6)/n if not ver else 0), h-6), jit(col, .12))
    for r, L, o in [(0, w, d/2-2), (math.pi/2, d, w/2-2)]:
        for s in (-1, 1): B(wood()).add(tr(tr(cbox(L, 6, 7, 1.6), 0, s*o), x, y, h-6, rot=r), jit(col, .06)*.8)
def stool(x, y, c='#b23a48'): B(wood(), True).add(tr(lathe([(11, 0), (13, 20), (13, 23)], 20), x, y), '#7c4e26'); B(cloth(), True).add(tr(lathe([(12.5, 22), (13.5, 26), (9, 30), (1, 31)], 20), x, y), c)
BOOKS = ['#a83b3b', '#2f5f94', '#3f7a4e', '#c99a3a', '#6b4a94', '#d8c9a6', '#7c4e26', '#1f7f86']
def shelf(x, y, w, rot, d=26, h=58):   # estantería vista desde arriba: los libros asoman por delante
    B(wood()).add(tr(cbox(w, d*.62, h, 2), x, y, rot=rot), '#6b4426'); B(wood()).add(tr(tr(cbox(w+4, d*.5, 5, 1.6), 0, -3, h-1), x, y, 0, rot=rot), '#8a5a30'); u = -w/2+4
    while u < w/2-6:
        b = RNG.uniform(5, 9); B(cloth()).add(tr(tr(cbox(b-1, RNG.uniform(13, 18), RNG.uniform(16, 26), 1), u+b/2, d*.35+RNG.uniform(0, 3), h-24), x, y, 0, rot=rot), pick(BOOKS)); u += b
        if RNG.random() < .1: u += 9
    for i in range(int(w/36)): q = -w/2+18+i*36+RNG.uniform(-5, 5); (B(cloth()).add(tr(tr(cbox(15, 11, 6, 1), q, -4, h+4), x, y, 0, rot=rot+RNG.uniform(-.2, .2)), pick(BOOKS)) if i % 3 else B(gold(), True).add(tr(tr(ball(5, 12), q, -4, h+8), x, y, 0, rot=rot), '#e8b84a'))
def scroll(x, y, a): B(cloth(), True).add(tr(tube([(-17, 0, 6), (17, 0, 6)], 4.2, 10), x, y, 3, rot=a), '#efe0b8'); [B(wood(), True).add(tr(tube([(s*17, 0, 6), (s*21, 0, 6)], 2.6, 8), x, y, 3, rot=a), '#8a5a30') for s in (-1, 1)]; B(cloth(), True).add(tr(tube([(-2, 0, 6), (2, 0, 6)], 4.8, 10), x, y, 3, rot=a), '#b23a48')
def globe(x, y, r):
    B(wood(), True).add(tr(lathe([(r*.9, 0), (r*.9, 6), (r*.3, 12), (r*.25, 24)], 24), x, y), '#7c4e26'); g = ball(r, 28); V = g[0]; n = wob(V[:, 0], V[:, 1], .13, 3)+wob(V[:, 1], V[:, 2], .1, 1)*.7; C = np.where((n > .25)[:, None], lin('#6fae4a'), lin('#2f86b8')); C = np.where((n > .75)[:, None], lin('#d8b866'), C); B(gloss(), True).add(tr(g, x, y, r+20), C)
    B(gold(), True).add(tr(lathe([(r+6, r+18), (r+6, r+22), (r+2, r+22), (r+2, r+18)], 40, False), x, y), '#e8b84a')
def relief(x, y):   # continentes con montañas, bosques, desierto y nieve sobre la mesa
    seed(55); n = 80; R = 55; xs = np.linspace(-R, R, n); X, Y = np.meshgrid(xs, xs); d = np.hypot(X, Y); h = wob(X, Y, .06, 4)*.6+wob(X, Y, .13, 2)*.35+.12-np.clip((d-42)/12, 0, 1)*1.5; ridge = np.abs(wob(X, Y, .1, 9)); Z = np.where(h > 0, h*11+np.clip(h-.25, 0, 1)*22*(1-ridge), -3); hh = Z
    cols = [(0, '#e6cf92'), (2.2, '#7fb850'), (7, '#4f8f3e'), (12, '#8d7b66'), (18, '#f7fafc')]; C = np.zeros((n*n, 3)); zf = Z.ravel()
    for (z0, c0) in cols: C[zf >= z0] = lin(c0)
    des = (X.ravel() > 12) & (Y.ravel() > 4) & (zf > 0) & (zf < 9); C[des] = lin('#e0b562'); F = [[j*n+i, j*n+i+1, (j+1)*n+i+1, (j+1)*n+i] for j in range(n-1) for i in range(n-1) if max(hh[j, i], hh[j, i+1], hh[j+1, i], hh[j+1, i+1]) > -2 and d[j, i] < 54]
    B(stone(), True, 'rel').add((np.c_[X.ravel()+x, Y.ravel()+y, zf+39], F), C)
    for i in range(6): a = i*1.1; q = 20+i*5; B(cloth()).add(tr(cbox(7, 4, 3, 1), x+math.cos(a)*q, y+math.sin(a)*q, 38.5, rot=a), '#f4ead0')
def awning(x0, y0, x1, y1, z, cols, n=None):   # toldo a rayas que cae hacia la derecha
    n = n or round((y1-y0)/22)
    for i in range(n):
        ya, yb = y0+i*(y1-y0)/n, y0+(i+1)*(y1-y0)/n; V = []; q = 5
        for fx, zz in [(0, 14), (.55, 8), (.94, -4), (1, -14)]: V += [(x0+(x1-x0)*fx+(5*math.sin(t*math.pi) if fx == 1 else 0), ya+(yb-ya)*t, z+zz+2*math.sin(t*math.pi)) for t in np.linspace(0, 1, q)]
        B(cloth(), True).add((np.array(V), [[k*q+j, (k+1)*q+j, (k+1)*q+j+1, k*q+j+1] for k in range(3) for j in range(q-1)]), cols[i % 2])
    for yy in (y0+4, y1-4): B(wood(), True).add(tr(cyl(4, z-10, 12), x1-4, yy), '#7c4e26')
def tools(x, y):
    for i, (dx, dy, r) in enumerate([(-6, -44, .3), (8, -22, 1.3), (-4, 6, -.4), (6, 34, .8)]): B(wood(), True).add(tr(tube([(-11, 0, 0), (9, 0, 0)], 2, 8), x+dx, y+dy, 29, rot=r), '#a8733f'); B(metal()).add(tr(tr(cbox(8, 14, 6, 1.4), 11, 0), x+dx, y+dy, 26, rot=r), '#aab2c0')
    for i in range(4): B(gold()).add(tr(cyl(4+i % 2*2, 3, 10, 1), x+RNG.uniform(-14, 14), y-10+i*14, 26), '#d9a441')
def anvil(x, y): B(wood(), True).add(tr(cyl(17, 16, 20, 2), x, y), '#7c4e26'); B(metal()).add(tr(cbox(34, 15, 11, 2.4), x, y, 24), '#5f6775'); B(metal()).add(tr(cbox(16, 10, 9, 2), x, y, 15), '#4b525e'); B(metal(), True).add(tr(tube([(16, 0, 31), (32, 0, 32)], 6, 10, 1), x, y), '#5f6775')
def forge(x, y):
    B(stone()).add(tr(cbox(88, 44, 34, 3), x, y), '#8a7f74'); ashlar(sbox(x-42, y-20, x+42, y+20), 13, 18, 26, 32, 5, ['#8a7f74', '#7b7067', '#9a8f83']); B(glow(5)).add(tr(cbox(46, 22, 3, 1), x, y, 35), '#ff5a14')
    for i in range(26): B(glow(9) if i % 3 == 0 else soil()).add(tr(rock(5), x+RNG.uniform(-20, 20), y+RNG.uniform(-9, 9), 38), '#ffab45' if i % 3 == 0 else '#241712')
    lamp(x, y, 58, '#ff7a2a', 14)
def hexfloor(region, r, cols):
    x0, y0, x1, y1 = region.bounds; cells = []; j = 0
    for y in np.arange(y0-r, y1+r, r*1.5):
        cells += [Polygon([(x+(j % 2)*r*.866+math.cos(math.pi/6+k*TAU/6)*r, y+math.sin(math.pi/6+k*TAU/6)*r) for k in range(6)]) for x in np.arange(x0-r, x1+r, r*1.732)]; j += 1
    slab(region, -10, -4, '#5a35a0', glow(1.2), b=.5); stones(cells, region, -4, 7, cols, 2.6, 1.8, uneven=.5)
def console(x, y):   # mesa de mando con pantalla inclinada y teclas de luz
    B(metal()).add(tr(cbox(70, 92, 24, 6), x, y), '#4a4370'); B(metal()).add(tr(cbox(58, 80, 6, 4), x, y, 23), '#5f5788'); B(gloss()).add(tr(cbox(34, 66, 4, 2), x+6, y, 28), '#140f2b'); B(glow(2.2)).add(tr(cbox(29, 60, 1, .4), x+6, y, 32), '#3f2a86')
    for i in range(5):
        for j in range(2): B(glow(4)).add(tr(cbox(6, 9, 3, 1), x-23+j*9, y-28+i*14, 28), ['#b77dff', '#7dd3fc', '#f9a8d4'][(i+j) % 3])
    for s in (-1, 1): B(gold(), True).add(tr(cyl(4, 5, 12, 1.5), x+28, y+s*36, 28), '#e8b84a')
def sandy(ar):
    x0, y0, x1, y1 = ar.bounds; n = 6; nx, ny = int((x1-x0)/n), int((y1-y0)/n); X, Y = np.meshgrid(np.linspace(x0, x1, nx), np.linspace(y0, y1, ny)); r = np.hypot(X-x0-20, (Y-(y0+y1)/2)); Z = np.sin(r*.42+wob(X, Y, .02)*1.2)*1.1+wob(X, Y, .017, 3)*2.2; t = np.clip(.5+.5*wob(X, Y, .011, 6), 0, 1)[..., None]; C = lin('#e2bb74')*t+lin('#d3a65c')*(1-t); C = arena_usada(X, Y, C); C = escarcha(X, Y, C) if os.environ.get('ARENA_NEVADA') else C; F = [[j*nx+i, j*nx+i+1, (j+1)*nx+i+1, (j+1)*nx+i] for j in range(ny-1) for i in range(nx-1)]; B(soil(), True, 'arena').add((np.c_[X.ravel(), Y.ravel(), Z.ravel()-3], F), C.reshape(-1, 3))
    dx, dy = x0-990, y0-290
    for t_, xx, yy, c, w in [('MUÑECOS', 1285, 452, '#7a4a24', 152), ('LÍNEA DE TIRO', 1285, 585, '#a83a28', 214), ('CURAS', 1300, 823, '#2a62a4', 112)]:   # tablón pintado con letras claras: se lee aunque le caiga encima una sombra
        R = random.Random(len(t_)); X_, Y_ = xx+dx, yy+dy
        for k in (-1, 1): u0, u1 = X_-w/2-R.uniform(0, 5), X_+w/2+R.uniform(0, 5); B(wood()).add(prism(sbox(u0, Y_+k*7.6-7.1, u1, Y_+k*7.6+7.1), -3, .6, 1), jit(c, .05)); [B(metal(), True).add(tr(cyl(1.5, 1, 8, .3), u, Y_+k*7.6, .7), '#d8cfae') for u in (u0+5, u1-5)]
        words(t_, X_, Y_, 21, .4, 1.7, '#fff1d0', FONT, sp=1.25)
    for i in range(60): B(stone()).add(tr(rock(RNG.uniform(2, 4.5)), RNG.uniform(x0+30, x1-30), RNG.uniform(y0+30, y1-30), -2), pick(['#b98a4a', '#a47a45']))
def escarcha(X, Y, C):   # en Navidad la arena está helada: se apaga y se blanquea, salvo donde se pisa y se dispara
    C = C*.5+lin('#8f8a8c')*.5; g_ = np.clip(.62+gnoise(X, Y, .017, 71, 3)*2.4, 0, 1); pis = np.zeros_like(X)
    for px, py in ((2060, 670), (2190, 650), (2320, 650), (2450, 670)): pis = np.maximum(pis, np.clip(1.5-np.hypot(X-px, Y-py-22)/52, 0, 1))
    for yy in (762, 855, 940): pis = np.maximum(pis, np.clip(1-abs(Y-yy-9*np.sin(X*.021+yy))/17, 0, 1)*.8)
    m = (g_*(1-pis*.75)*.92)[..., None]; return C*(1-m)+lin('#dfe7f4')*m
def arena_usada(X, Y, C):   # quemaduras, surcos de pisadas y arena removida
    R = random.Random(8); C = C.copy()
    for px, py, q, k in [(2110, 720, 26, .8), (2392, 700, 32, .85), (2250, 760, 20, .7), (2470, 830, 24, .7), (2040, 860, 18, .6), (2330, 905, 16, .6), (2180, 690, 15, .7)]:
        a = np.arctan2(Y-py, X-px); d = np.hypot(X-px, Y-py)/(q*(1+.25*np.sin(a*7+px)+.15*np.sin(a*13))); m = (np.clip(1.25-d, 0, 1)*k)[..., None]; C = C*(1-m)+lin('#3a2616')*m; m = (np.clip(1-abs(d-1.35)/.3, 0, 1)*.3)[..., None]; C = C*(1-m)+lin('#f3d9a0')*m
    for px, py in ((2060, 670), (2190, 650), (2320, 650), (2450, 670)): d = np.hypot(X-px, Y-py*1.0); m = (np.clip(1-abs(d-62)/24, 0, 1)*(.5+.5*np.sin(d*.9))*.34)[..., None]; C = C*(1-m)+lin('#a9803f')*m   # rastrillado en círculos alrededor de cada muñeco
    b_ = np.minimum(np.minimum(Y-A[1], A[3]-Y), A[2]-X); m = (np.clip(1-b_/(46+16*np.sin(X*.05)*np.sin(Y*.043+1)), 0, 1)*.5)[..., None]; C = C*(1-m)+lin('#9a7a42')*m   # tierra más húmeda junto a los troncos
    for yy in (690, 780, 870): m = (np.clip(1-abs(Y-yy-6*np.sin(X*.02))/26, 0, 1)*(.28+.1*np.sin(X*.11)))[..., None]; C = C*(1-m)+lin('#b98848')*m
    return C
def atrezo():   # flechas clavadas, escudos, barriles de armas, huellas y tablones
    def flecha(x, y, a, c): q = lambda t: (x-math.cos(a)*t, y-math.sin(a)*t, t*.75); B(wood(), True).add(tube([q(-1), q(24)], 1.1, 6), '#c99b60'); [B(cloth()).add((np.array([q(18), q(26), (q(26)[0]-math.sin(a)*s_*4, q(26)[1]+math.cos(a)*s_*4, q(26)[2]+1), (q(20)[0]-math.sin(a)*s_*3.4, q(20)[1]+math.cos(a)*s_*3.4, q(20)[2]+1)]), [[0, 1, 2, 3]] if s_ > 0 else [[3, 2, 1, 0]]), c) for s_ in (-1, 1)]
    for i, (x, y) in enumerate([(2052, 682), (2076, 664), (2196, 668), (2212, 640), (2182, 648), (2322, 664), (2346, 640), (2338, 682), (2462, 690), (2440, 668), (2478, 704), (2372, 708), (2400, 742), (2130, 752)]): flecha(x, y, -math.pi/2+RNG.uniform(-.35, .35), ['#e23b4a', '#f4ead0', '#3f7fd0'][i % 3])
    for i, (x, c, d_) in enumerate([(2170, '#a8282c', '#e8b84a'), (2214, '#2f5fae', '#e6eef8'), (2380, '#3f7a4e', '#e8b84a'), (2424, '#6d4fb8', '#e6eef8')]): grupo(lambda: (B(gloss(), True).add(tr(lathe([(18, 0), (17, 3), (9, 6), (0.4, 7)], 28), 0, 0, 0, tilt=('X', -.75)), c), B(metal(), True).add(tr(torus(17.4, 2, 28, 8), 0, 0, 0, tilt=('X', -.75)), d_), B(gold(), True).add(tr(ball(4.6, 12), 0, 4.6, 5), '#e8b84a')), x, 1118, 18)
    barrel(1992, 1112, 15, 30); [B(metal(), True).add(tube([(1992+a, 1112+b, 26), (1992+a*2.6, 1112+b*2.6-6, 58)], 1.7, 6, .6), '#dfe7f0') for a, b in ((-5, 2), (4, 4), (0, -6), (7, -3))]; barrel(2524, 1118, 15, 30); [B(wood(), True).add(tube([(2524+a, 1118+b, 26), (2524+a*2.4, 1118+b*2.4-6, 56)], 1.4, 6), '#c99b60') for a, b in ((-5, 2), (4, 4), (0, -6), (7, -3), (-3, 5))]
    for x, y, a, n in [(1985, 700, .2, 9), (2010, 940, -.35, 8), (2420, 990, 2.6, 8), (2300, 1000, .4, 7), (2130, 830, -.1, 10)]:
        for i in range(n): px, py = x+math.cos(a)*i*17-math.sin(a)*(5 if i % 2 else -5), y+math.sin(a)*i*17+math.cos(a)*(5 if i % 2 else -5); B(cloth()).add(tr(prism([(math.cos(u)*6, math.sin(u)*(3.4-math.cos(u)*.6)) for u in np.linspace(0, TAU, 14)[:-1]], -2.2, -.7, .3), px, py, 0, rot=a), '#b98a4c')
    for x, y, a in [(1984, 1000, .15), (1986, 1014, .1), (1983, 1029, .18)]: B(wood()).add(tr(cbox(44, 11, 4, 1), x+16, y, -1, rot=a-.1), pick(['#a8733f', '#8c5a2e']))
def palisade(a, b):
    L = math.hypot(b[0]-a[0], b[1]-a[1]); n = round(L/16); ang = math.atan2(b[1]-a[1], b[0]-a[0])
    for i in range(n): t = (i+.5)/n; r = RNG.uniform(7.6, 8.8); B(wood()).add(tr(lathe([(r, 0), (r, 56+RNG.uniform(-3, 3)), (r*.25, 72+RNG.uniform(-3, 3))], 10), a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t), pick(['#9a6535', '#8a5a30', '#a8733f']))
    for s in (-1, 1): B(wood()).add(tr(tr(cbox(L, 4, 8, 1.4), 0, s*9), (a[0]+b[0])/2, (a[1]+b[1])/2, 34, rot=ang), '#6b4426')
def hay(x, y, r):
    B(soil()).add(tr(cbox(42, 26, 24, 4), x, y, rot=r), '#d9ad4c'); n = 160; V, I, S, C, N = leaves(np.c_[x+NR.uniform(-21, 21, n), y+NR.uniform(-13, 13, n), np.full(n, 24.5)], np.tile([0, 0, 1.0], (n, 1)), 6, ('#b98a34', '#e6c05e', '#f4d885'), asp=.14, hi=NR.random(n)); B(leaf(), True).add((V, I, S), C, normals=N)
    for s in (-10, 10): B(wood()).add(tr(tr(cbox(2.4, 27, 25.4, .8), s, 0), x, y, rot=r), '#8a5a30')
def rackw(x, y):   # armero con espadas, lanzas y escudos
    B(wood()).add(tr(cbox(110, 10, 34, 2), x, y), '#7c4e26'); B(wood()).add(tr(cbox(116, 13, 5, 1.6), x, y, 32), '#94602f')
    for i in range(5):
        u = x-44+i*22; B(metal()).add(tr(prism([(-2.6, 0), (2.6, 0), (2.4, 26), (0, 32), (-2.4, 26)], 0, 3, 1), u, y+3, 34), '#d6dde8'); B(gold()).add(tr(cbox(13, 4, 4, 1), u, y+2, 34), '#d9a441'); B(wood(), True).add(tr(tube([(0, -9, 36), (0, 1, 36)], 2, 8), u, y), '#5b3a1e')
def lily(x, y, z, r):
    a0 = RNG.uniform(0, 6); B(leaf()).add(tr(prism([(0, 0)]+[(math.cos(a0+t)*r, math.sin(a0+t)*r) for t in np.linspace(.25, TAU-.25, 18)], 0, 1.6, .4), x, y, z), pick(['#4f9a4a', '#5fae52']))
    if r > 12:
        for lay, (q, n, c) in enumerate([(8, 8, '#ff9cc4'), (5.5, 7, '#ffd0e2')]):
            for i in range(n): a = i*TAU/n+lay; B(leaf()).add(tr(tr((np.array([(0, 0, 0), (q*.5, -q*.28, 2), (q, 0, 3.5), (q*.5, q*.28, 2)]), [[0, 1, 2, 3]]), 0, 0, lay*1.5), x+2, y-2, z+2, rot=a), c)
        B(leaf()).add(tr(cyl(2, 5, 8, 1), x+2, y-2, z+2), '#ffd84a')
def bridge(xa, ya, xb, yb):   # puente curvo rojo
    L = math.hypot(xb-xa, yb-ya); a = math.atan2(yb-ya, xb-xa); n = round(L/12)
    for i in range(n): t = (i+.5)/n; z = 34*math.sin(t*math.pi); B(wood()).add(tr(cbox(L/n-1, 62, 5, 1.4), xa+(xb-xa)*t, ya+(yb-ya)*t, z, rot=a, tilt=('Y', -math.atan(34*math.pi/L*math.cos(t*math.pi)))), pick(['#b9834c', '#a8733f', '#c08d58']))
    for s in (-1, 1):
        P = [(xa+(xb-xa)*t-math.sin(a)*s*32, ya+(yb-ya)*t+math.cos(a)*s*32, 22+34*math.sin(t*math.pi)) for t in np.linspace(0, 1, 16)]; B(gloss(), True).add(tube(P, 4, 8), '#c8322f')
        for p in P[::3]: B(gloss(), True).add(tr(cyl(5, p[2]+4, 10, 1.5), p[0], p[1]), '#c8322f'); B(gold(), True).add(tr(ball(4.4, 10), p[0], p[1], p[2]+7), '#e8b84a')
def stonelamp(x, y): B(stone()).add(tr(lathe([(15, 0), (15, 7), (8, 10), (7, 30), (14, 34), (14, 38), (9, 40), (9, 52)], 6), x, y), '#a9a69c'); B(stone()).add(tr(lathe([(21, 52), (20, 55), (5, 66), (1, 72)], 6), x, y), '#bbb8ad'); lamp(x, y, 46, '#ffc46b', 5)
def steps(region):
    slab(region, -8, -1, '#6a8a45', soil()) ; cobbles(region, 34, -3, 6, ['#b9b4a6', '#a9a396', '#c7c2b4'], gap=6, b=3)
def huellas_nieve(x, y, lake, g):   # botas que entran desde las losas, patas de pingüino con la raya de la cola y los dos patines del trineo
    P = []; R = random.Random(812); lib = g.buffer(-10).difference(lake.buffer(12)); shapely.prepare(lib)
    for (x0, y0), a0, giro, n_, tipo in (((-300, -20), .1, .004, 12, 0), ((-250, 60), .35, -.05, 26, 0), ((-215, -40), 1.3, .035, 40, 1), ((190, 130), -.4, -.05, 34, 1), ((-60, -215), .3, .02, 46, 1), ((120, 185), 2.9, .012, 40, 1), ((-186, 100), 2.7, .02, 60, 2), ((90, -190), .55, .03, 24, 0), ((285, -30), 2.2, .04, 26, 1)):
        px, py, a = x+x0, y+y0, a0
        for i in range(n_):
            a += giro+.05*math.sin(i*.4); q = (15, 8, 3)[tipo]; px += math.cos(a)*q; py += math.sin(a)*q; s = 1 if i % 2 else -1
            for d in ([s*5.5] if tipo == 0 else [s*3.6] if tipo == 1 else [-9, 9]):
                X_, Y_ = px-math.sin(a)*d, py+math.cos(a)*d
                if not shapely.contains_xy(lib, X_, Y_): continue
                if tipo == 0: P.append((X_, Y_, a, 6.6, 3.5))
                elif tipo == 1: P += [(X_+math.cos(a+e)*2.4, Y_+math.sin(a+e)*2.4, a+e, 3.2, 1.05) for e in (-.55, 0, .55)]
                else: P.append((X_, Y_, a, 3.4, 2))
            if tipo == 1 and i % 7 < 3 and shapely.contains_xy(lib, px, py): P.append((px, py, a, 5, .9))
    return P
def snow(g, x, y):   # nieve con ventisqueros, lago helado y corona de cristales. El borde se funde en dos fotos: NIEVE=llena (nieve por todas partes; guarda la máscara) y NIEVE=nada (losas limpias); las une funde_nieve.py
    g0 = g; g = unary_union([g]+[circle(1858+RNG.uniform(-34, 30), RNG.uniform(1200, 1630), RNG.uniform(16, 44), 24) for _ in range(20)]+[circle(RNG.uniform(1900, 2520), 1180, RNG.uniform(8, 20), 24) for _ in range(14)]).buffer(12).buffer(-12).intersection(sbox(0, 1158, W-52, H-52)); gv = g; g = unary_union([g0, sbox(A[0]+4, 1140, W-52, 1200)]).buffer(30).buffer(-30).intersection(sbox(0, 1140, W-52, H-52)); gn = g; g = g.buffer(120).intersection(sbox(0, 1096, W-52, H-52)); x0, y0, x1, y1 = g.bounds; n = 1.8; nx, ny = int((x1-x0)/n)+2, int((y1-y0)/n)+2; X, Y = np.meshgrid(x0+np.arange(nx)*n, y0+np.arange(ny)*n); lake = Polygon([(x+math.cos(t)*(108+9*math.sin(t*3)+5*math.sin(t*7)), y+math.sin(t)*(104+8*math.sin(t*4+1))) for t in np.linspace(0, TAU, 90, endpoint=False)])
    dl = shapely.distance(lake, shapely.points(X, Y)); de = shapely.distance(gn.exterior, shapely.points(X, Y))*np.where(shapely.contains_xy(gn, X, Y), 1, -1); bd = np.clip(dl/40, 0, 1)*np.clip(de/60, .1, 1); u_, v_ = X*.9+Y*.43, -X*.43+Y*.9; rz = np.sin(v_*.21+5*fnoise(X, Y, .011, 3, 2))*np.clip(.55+1.4*fnoise(X, Y, .009, 12, 2), 0, 1)   # lomos que alarga el viento y ondas finas
    PI = [(x_, y_, a_, w_, l_) for x_, y_, a_, w_, l_ in huellas_nieve(x, y, lake, gn)]; KT = __import__('scipy.spatial').spatial.cKDTree(np.array([q[:2] for q in PI])); PA = np.array(PI); d_, j_ = KT.query(np.stack([X.ravel(), Y.ravel()], 1), distance_upper_bound=14); ok = np.isfinite(d_); q = PA[j_[ok]]; ax, ay = X.ravel()[ok]-q[:, 0], Y.ravel()[ok]-q[:, 1]; e_ = np.hypot((ax*np.cos(q[:, 2])+ay*np.sin(q[:, 2]))/q[:, 3], (-ax*np.sin(q[:, 2])+ay*np.cos(q[:, 2]))/q[:, 4]); pz = np.zeros(X.size); pz[ok] = np.clip(1.5-e_*1.1, 0, 1)-.35*np.exp(-((e_-1.7)/.35)**2); pz = pz.reshape(X.shape)
    al = 8+15*fnoise(u_*.4, v_, .014, 9, 3); Z = (al+2.2*rz)*bd+2+5*np.exp(-((dl-16)/9)**2)-3*pz*np.clip(de/20, 0, 1); gf = gn.union(sbox(1900, 1172, W+400, H+400)); df = shapely.distance(gf.exterior, shapely.points(X, Y))*np.where(shapely.contains_xy(gf, X, Y), 1, -1); fz = np.clip((df+84+80*fnoise(X, Y, .013, 41, 3)+44*fnoise(X, Y, .045, 42, 3))/165, 0, 1); fz = fz*fz*(3-2*fz); modo = os.environ.get('NIEVE', 'llena'); fz = np.where((Y < 1152) & (X > A[0]-6), 0, fz); sv = np.clip((60-df)/60, 0, 1); Z = Z*(1-sv)+np.maximum(Z, 6.5+1.6*fnoise(X, Y, .03, 44, 3))*sv
    if modo == 'llena': np.savez(os.path.join(os.environ.get('NIEVE_M', '/tmp'), 'nieve_m.npz'), fz=fz.astype('f4'), x0=x0, y0=y0, n=n)
    else: Z = np.where(fz < .97, -13, Z)
    Z = Z+7*np.exp(-np.clip(Y-1166, 0, 99)/13)*(X > A[0]+20)*(Y > 1150)*(fz > .97); hondo = (np.clip((9-al)/14, 0, 1)*.4+np.clip(pz, 0, 1)*.5)[..., None]; CN = lin('#bccfe8')*(1-hondo)+lin('#7ea4d0')*hondo; m = shapely.contains_xy(g, X, Y) & (dl > 0)
    from scipy.ndimage import binary_dilation; ex = binary_dilation(m, np.ones((3, 3))) & ~shapely.contains_xy(g, X, Y); q_ = shapely.line_interpolate_point(g.exterior, shapely.line_locate_point(g.exterior, shapely.points(X[ex], Y[ex]))); X[ex] = shapely.get_x(q_); Y[ex] = shapely.get_y(q_); Z[ex] = -8; m |= ex; jj, ii = np.nonzero(m[:-1, :-1] & m[:-1, 1:] & m[1:, :-1] & m[1:, 1:]); c0 = jj*nx+ii; F = np.stack([c0, c0+1, c0+nx+1, c0+nx], 1)
    slab(g0.difference(lake), -14, -4, '#c9d8ea', soil()); B(mat('nieve', .7, noise=.05, ao=.3, bump=.25, bscale=40), True).add((np.c_[X.ravel(), Y.ravel(), Z.ravel()], F.ravel(), np.full(len(F), 4)), CN.reshape(-1, 3))
    # la nieve se deshilacha sobre las losas: calvas de contorno blando que se van perdiendo y copos sueltos
    seed(977); ra = []   # (se conserva el azar para que grietas y cristales sigan donde estaban)
    for p in (gv.exterior.interpolate(d) for d in np.arange(0, gv.exterior.length, 5)):
        izq = p.x < 1905 and 1195 < p.y < 1640
        if not izq and not (p.y < 1192 and p.x < 2540): continue
        for _ in range(3 if izq else 1): a = (math.pi if izq else -math.pi/2)+RNG.uniform(-.9, .9); d = RNG.expovariate(1/(24 if izq else 7)); r = max(1.3, RNG.uniform(4, 13)*math.exp(-d/38)); ra.append(Point(p.x+math.cos(a)*d, p.y+math.sin(a)*d).buffer(r, 10))
    slab(lake.buffer(4), -20, -3, '#4f9fc8', gloss()); 
    for k, (d, c) in enumerate([(q*5, mix('#a6d8ee', '#1f6fb0', (q/9)**.8)) for q in range(10)]): slab(lake.buffer(-d), -3, -1+k*.12, c, gloss(), b=.1)
    for i in range(20):   # grietas blancas del hielo
        a = RNG.uniform(0, TAU); p = [(x+math.cos(a)*RNG.uniform(44, 62), y+math.sin(a)*RNG.uniform(44, 62))]
        for _ in range(4): a += RNG.uniform(-.7, .7); p.append((p[-1][0]+math.cos(a)*16, p[-1][1]+math.sin(a)*16))
        q = LineString(p).buffer(RNG.uniform(.35, .7)).intersection(lake.buffer(-3)); slab(q, 0, .8, '#f4fcff', gloss(), b=.1)
    sn = mat('nieve', .7); B(sn, True).add(tube([(p[0], p[1], 1) for p in lake.buffer(7).exterior.coords], 9, 10), '#c3d5ec')
    snowman(x-215, y-95); snowman(x+285, y+60); sled(x-190, y+110); [B(mat('hielo', .08, noise=.08, nscale=5, ao=.5, coat=1, trans=.35)).add(tr(cbox(34, 34, 28, 4), x+a_, y+b_, c_, rot=d_), '#9fdcf5') for a_, b_, c_, d_ in [(230, -120, 0, .1), (266, -112, 0, -.2), (246, -116, 28, .5)]]
    ice = mat('hielo', .08, noise=.08, nscale=5, ao=.5, coat=1, trans=.35)
    for i in range(15):   # corona de cristales al fondo (sur y este): agujas, racimos, losas y drusas, cada una distinta
        a = -.75+i*(math.pi+1.2)/14; px, py = x+math.cos(a)*158, y+math.sin(a)*148; k = [0, 2, 1, 0, 3, 1, 2, 0, 1, 3, 0, 2, 1, 0, 3][i]
        if k == 0: aguja(px, py, 15, RNG.uniform(88, 122), .22, a, 0); [aguja(px+math.cos(q)*17, py+math.sin(q)*15, RNG.uniform(6, 9), RNG.uniform(34, 60), .4, q, 1) for q in (a+1.2, a-1.1, a+2.6)]
        elif k == 1: [aguja(px+math.cos(q)*RNG.uniform(6, 15), py+math.sin(q)*RNG.uniform(6, 13), RNG.uniform(6, 10), RNG.uniform(40, 78), .55, q, j % 3) for j, q in enumerate(np.linspace(a-1.7, a+1.7, 7))]
        elif k == 2: B(gloss()).add(tr(cbox(44, 15, 62, 5), px, py, -4, rot=a+math.pi/2+RNG.uniform(-.2, .2), tilt=('X', RNG.uniform(-.3, .3))), '#5f9fd6'); B(gloss()).add(tr(cbox(28, 11, 84, 4), px+math.cos(a)*11, py+math.sin(a)*11, -4, rot=a+1.9, tilt=('X', .22)), '#86bfe6'); aguja(px-math.sin(a)*20, py+math.cos(a)*20, 7, 46, .3, a+1, 1)
        else: [aguja(px+RNG.uniform(-20, 20), py+RNG.uniform(-16, 16), RNG.uniform(3.5, 6), RNG.uniform(18, 42), .5, RNG.uniform(0, TAU), RNG.randint(0, 2)) for _ in range(15)]
    corazon(x, y)
    for i in range(22): p = lake.buffer(RNG.uniform(26, 120)).exterior.interpolate(RNG.random(), normalized=True); (B(stone()).add(tr(rock(RNG.uniform(7, 16), .7), p.x, p.y, 4), pick(['#8b98b0', '#a3aec4'])) if g.contains(p) and math.hypot(p.x-x, p.y-y) > 130 else None)
def snowman(x, y):
    sn = mat('nieve', .7); B(sn, True).add(tr(ball(23, 20), x, y, 16), '#e6eefa'); B(sn, True).add(tr(ball(15, 18), x+1, y+3, 44), '#eef4fc'); B(cloth(), True).add(tr(lathe([(15, 50), (15.5, 56), (12, 58)], 20, False), x+1, y+3), '#d23c4c'); B(cloth()).add(tr(cbox(8, 24, 3, 1), x+14, y+18, 40, rot=.5), '#d23c4c'); B(cloth(), True).add(tr(lathe([(14, 0), (14, 2), (9, 3), (9, 14), (7, 15)], 20), x+1, y+1, 56), '#2b2d3a'); B(cloth()).add(tr(lathe([(3, 0), (.4, 16)], 8), x+1, y+15, 48, tilt=('X', -1.4)), '#ff8c2e')
    for s in (-1, 1): B(wood(), True).add(tube([(x+s*18, y+4, 26), (x+s*34, y-3, 32), (x+s*42, y+4, 34)], 1.8, 6), '#5b3a1e')
def sled(x, y):
    for i in range(4): B(wood()).add(tr(tr(cbox(74, 9, 4, 1), 0, -17+i*11.5), x, y, 14, rot=-.35), '#b9834c')
    for s in (-1, 1): B(gloss(), True).add(tr(tube([(-40, s*20, 4), (30, s*20, 4), (44, s*18, 10), (46, s*14, 20)], 2.6, 8), x, y, 0, rot=-.35), '#c8322f')
def aguja(x, y, R, h, le, a, k=0, z=-4):   # cristal hexagonal afilado: azul hondo en la base y casi blanco en la punta, cada cara con su tono
    n = 6; T = (math.cos(a)*h*le, math.sin(a)*h*le); o = RNG.uniform(0, 1); f = [RNG.uniform(.85, 1.12) for _ in range(n)]; P = lambda q, t, g: [(T[0]*t+math.cos(o+j*TAU/n)*q*f[j], T[1]*t+math.sin(o+j*TAU/n)*q*f[j], h*g) for j in range(n)]
    V = P(R, 0, 0)+P(R*1.06, .55, .6)+P(R*.5, .86, .88)+[(*T, h)]; c = [('#1f5fa8', '#4f9fdc', '#a9dcf6'), ('#3b7fc4', '#7fc0ea', '#d3effc'), ('#4a63b8', '#8a9fe0', '#cfd8fa')][k]; V = np.array(V)+np.array([x, y, z])
    for j in range(n):
        q = (j+1) % n; g = RNG.uniform(.86, 1.14)
        for F, c_ in (([j, q, n+q, n+j], c[0]), ([n+j, n+q, 2*n+q, 2*n+j], c[1]), ([2*n+j, 2*n+q, 3*n], c[2])): B(gloss()).add((V[F], [list(range(len(F)))]), lin(c_)*g)
def corazon(x, y):   # el corazón del patio: un bloque de hielo limpio con una espada antigua atrapada, en un corro de agujas
    cl = glass('#cfeeff', .04); hexa = Polygon([(x+math.cos(i*TAU/6+.3)*(37+3*math.sin(i*2.1)), y+math.sin(i*TAU/6+.3)*(35+3*math.sin(i*1.7))) for i in range(6)]); slab(hexa.buffer(3), -3, 4, '#1b5a9a', gloss(), 1)
    def espada(): B(metal()).add((np.array([(0, -5.4, 0), (44, -4.2, 0), (56, 0, 0), (44, 4.2, 0), (0, 5.4, 0), (0, 0, 3), (46, 0, 2.4)]), [[0, 1, 6, 5], [1, 2, 6], [2, 3, 6], [3, 4, 5, 6]]), '#eef6ff'); B(gold()).add(tr(cbox(6, 30, 6, 2), -2, 0, -2), '#f2bf3e'); B(cloth(), True).add(tube([(-4, 0, 1), (-21, 0, 1)], 3, 10), '#7a2430'); B(gold(), True).add(tr(ball(5, 12), -24, 0, 1), '#f2bf3e'); B(gloss(), True).add(tr(ball(2.6, 10), -2, 0, 5), '#e0283a')
    grupo(espada, x-9, y+13, 12, -.95, .92); B(cl).add(prism(hexa, 2, 40, 5), '#ffffff'); lamp(x+6, y-4, 9, '#5cc6ff', 5, 6)
    for i in range(11): a = i*TAU/11+.2; d = 47+(i % 3)*5; aguja(x+math.cos(a)*d, y+math.sin(a)*d*.95, [13, 8, 10][i % 3], [96, 46, 66][i % 3], .34, a, i % 3)
    lamp(x, y, 92, '#8fd8ff', 7, 26)
# ---------------------------------------------------------------- remates: torres, jardines y explanada
def azotea(x, y):   # suelo de lajas con trampilla de hierro
    for r0, r1, n in ((26, 41, 15), (10, 26, 9)): ringstones(x, y, r0, r1, n, 108, 7, ['#a89a80', '#988a72', '#b8a98c'], b=2)
    slab(circle(x, y, 10), 106, 114, '#8f826c', stone(), 1); B(wood()).add(tr(cbox(22, 22, 3, 1), x+17, y+17, 114, rot=.3), '#7c4e26'); B(metal(), True).add(tr(torus(3.4, 1, 14, 6), x+21, y+20, 118), '#3a3d45')
def cabrestante(): [B(wood()).add(tr(cbox(7, 9, 26, 1.5), 0, s*17), '#6b4522') for s in (-1, 1)]; B(wood(), True).add(tube([(0, -20, 20), (0, 20, 20)], 7.6, 14), '#a8733f'); [B(cloth(), True).add(tr(torus(8.4, 1.6, 20, 7), 0, -11+i*3.4, 20, tilt=('X', math.pi/2)), '#d8c08a') for i in range(7)]; [B(wood(), True).add(tube([(-math.cos(a)*17, s*23, 20-math.sin(a)*13), (math.cos(a)*17, s*23, 20+math.sin(a)*13)], 1.8, 6), '#c08d58') for a in (.3, 1.87) for s in (-1, 1)]
def telescopio(): [B(wood(), True).add(tube([(0, 0, 30), (math.cos(a)*17, math.sin(a)*17, 0)], 2.2, 7), '#7c4e26') for a in (.5, 2.6, 4.7)]; B(gold(), True).add(tube([(9, 9, 26), (-8, -8, 40)], 5, 16, 6.6), '#e0a63a'); B(gold(), True).add(tube([(-7, -7, 39), (-23, -23, 53)], 7.6, 18, 9), '#c98f2c'); B(gloss(), True).add(tr(ball(8, 14), -23.4, -23.4, 53), '#8fd0ff'); B(metal(), True).add(tube([(9, 9, 26), (14, 14, 22)], 3.4, 10), '#3a3d45')
def hoguera(): B(metal()).add(lathe([(16, 0), (13, 5), (19, 20), (22, 24), (18, 24), (15, 14)], 10), '#3f4350'); B(glow(5)).add(tr(cyl(16, 2, 16, .5), 0, 0, 16), '#ff5a14'); [B(glow(3) if i % 3 else glow(1)).add(tr(rock(5), math.cos(i*2.4)*12*math.sqrt(i/12), math.sin(i*2.4)*12*math.sqrt(i/12), 19), ['#8a2a10', '#ff7a1c', '#ffa23a'][i % 3]) for i in range(12)]; lamp(0, 0, 50, '#ff8a2a', 9, 10)
def catapulta():
    [B(wood()).add(tr(cbox(58, 6, 9, 1.4), 0, s*13, 4), '#8c5a2e') for s in (-1, 1)]; [B(wood()).add(tr(cbox(6, 32, 7, 1.4), q, 0, 5), '#a8733f') for q in (-24, 0, 24)]; [B(wood(), True).add(tr(tr(cyl(10, 5, 18, 1), 0, 0, 0, tilt=('X', math.pi/2)), a, s*20-2.5*s, 9), '#6b4522') for a in (-20, 20) for s in (-1, 1)]; B(wood(), True).add(tube([(16, 0, 14), (-24, 0, 34)], 3.4, 9), '#c08d58'); B(metal(), True).add(tr(lathe([(1, 0), (9, 3), (11, 8), (9.6, 8), (7, 4)], 16), -27, 0, 32), '#4b5160'); B(stone(), True).add(tr(rock(7), -27, 0, 40), '#8d8577'); [B(cloth(), True).add(tube([(2, s*11, 13), (2, s*2, 22)], 2, 7), '#d8c08a') for s in (-1, 1)]
def bandera(): B(wood(), True).add(tube([(0, 0, 0), (0, 0, 90)], 3, 10, 2), '#7c4e26'); B(gold(), True).add(tr(ball(5, 14), 0, 0, 92), '#f2bf3e'); [B(cloth()).add(tr(cbox(17, 13, 13, 2), a, b, 0, rot=c), '#a8733f') for a, b, c in ((-22, 14, .3), (-24, -8, .1))]; B(cloth(), True).add(((lambda n: (np.array([(3+i*4.6, (j-4)*3.6+3.4*math.sin(i*.75), 78+3*math.sin(i*.75+j*.2)-i*.3) for i in range(n) for j in range(9)]), [[i*9+j, (i+1)*9+j, (i+1)*9+j+1, i*9+j+1] for i in range(n-1) for j in range(8)]))(13)), '#c5313a')
def ballesta(): B(wood(), True).add(lathe([(13, 0), (11, 5), (5, 8), (5, 18)], 16), '#6b4522'); B(wood()).add(tr(cbox(62, 9, 7, 2), 4, 0, 18), '#a8733f'); B(wood(), True).add(tube([(24, 0, 23), (18, -18, 24), (4, -31, 25)], 3.4, 9, 1.8), '#7c4e26'); B(wood(), True).add(tube([(24, 0, 23), (18, 18, 24), (4, 31, 25)], 3.4, 9, 1.8), '#7c4e26'); [B(cloth(), True).add(tube([(4, s*31, 25), (-14, 0, 26)], .8, 5), '#f4ead0') for s in (-1, 1)]; B(metal(), True).add(tube([(-14, 0, 27), (40, 0, 27)], 1.5, 7, .4), '#dfe7f0')
def trofeo(x, y, z):   # copa grande inclinada hacia quien mira, con asas anchas, estrella y laurel
    def f():
        g = gold(); B(stone(), True).add(lathe([(25, 0), (25, 9), (22, 11), (.1, 11)], 6), '#3a2c52'); B(g, True).add(lathe([(18, 11), (18, 15), (11, 19), (5.5, 25), (4.6, 36), (8, 40), (17, 46), (27, 58), (31, 74), (31, 88), (34, 92), (34, 96), (30, 96), (28, 90), (27, 74), (20, 56), (1, 48)], 48), '#f2b832')
        for s_ in (-1, 1): B(g, True).add(tube([(s_*29, 0, 86), (s_*43, 0, 91), (s_*54, 0, 84), (s_*54, 0, 70), (s_*42, 0, 58), (s_*25, 0, 55)], 3.8, 12), '#e8a92a')
        B(g, True).add(tr(ball(6.4, 16), 0, 0, 38), '#ffd76a'); B(g, True).add(tr(torus(31.4, 1.6, 48, 8), 0, 0, 82), '#c98a1e'); B(gloss()).add(tr(tr(prism(star(0, 0, 14, 6, 5), 0, 4, 1), 0, 0, 0, tilt=('X', math.pi/2)), 0, 30, 66), '#d23a4a')
    inclina(f, x, y+44, z+22, -1.15); [B(leaf(), True).add(tr((np.array([(0, 0, 0), (5, -3, 1.6), (13, 0, 1), (5, 3, 1.6)]), [[0, 1, 2, 3]]), x+math.cos(a)*50, y+math.sin(a)*50, 34-6, rot=a+math.pi/2*s_+.35*s_), pick(['#d9a22e', '#f2c552'])) for s_ in (-1, 1) for a in [math.pi/2+s_*(.25+i*.17) for i in range(9)]]
def silla(x, y, a):   # silla con respaldo; a = hacia dónde mira
    def f(): B(wood()).add(tr(cbox(24, 25, 4, 1.4), 0, 0, 18), '#7c4e26'); B(cloth(), True).add(tr(cbox(20, 21, 5, 2.4), 0, 0, 22), '#b23a48'); [B(wood()).add(tr(cbox(3.6, 3.6, 18, .8), p*9, q*9.6), '#5b3a1e') for p in (-1, 1) for q in (-1, 1)]; [B(wood(), True).add(tube([(-11, q*10.5, 18), (-15, q*10.5, 48)], 2.2, 8), '#5b3a1e') for q in (-1, 1)]; B(wood()).add(tr(cbox(5, 25, 13, 2), -15, 0, 38), '#94602f'); B(gold(), True).add(tr(ball(2.6, 10), -15.4, -10.5, 52), '#e8b84a'); B(gold(), True).add(tr(ball(2.6, 10), -15.4, 10.5, 52), '#e8b84a')
    grupo(f, x, y, 3, a)
def relojsol(x, y):
    ringstones(x, y, 40, 54, 16, -2, 9, LIGHT, b=2.6); slab(circle(x, y, 41), -2, 13, '#efe6d2', stone(), 1.5); B(gold(), True).add(tr(torus(39, 1.7, 56, 8), x, y, 13), '#e8b84a')
    for i in range(12): a = i*TAU/12; B(gold() if i % 3 == 0 else soil()).add(tr(cbox(10 if i % 3 == 0 else 6, 2.6 if i % 3 == 0 else 1.6, 1.4, .3), x+math.cos(a)*31, y+math.sin(a)*31, 13, rot=a), '#d99a34' if i % 3 == 0 else '#5b4a3a')
    B(gold()).add((np.array([(x-3, y+16, 13), (x+3, y+16, 13), (x-1.5, y-15, 13), (x+1.5, y-15, 13), (x, y-15, 44)]), [[0, 1, 4], [1, 3, 4], [3, 2, 4], [2, 0, 4]]), '#e8b84a'); flowerbed(circle(x, y, 70).difference(circle(x, y, 56)), 0, ['#fff3c4', '#ffd35c', '#ff9a4a'], dens=.035, size=4.6)
def topiario(x, y):   # conejo gigante de seto con su lazo, sentado en un macizo
    flowerbed(circle(x, y, 62).difference(circle(x, y, 40)), 0, ['#a78bfa', '#ffffff', '#ff9cc8'], dens=.035, size=4.6); C_ = ('#2c6a33', '#3f8f42', '#62b84c', '#a5dd68')
    bush(x, y, 30, 0, cols=C_, leafs=4, dens=.13, blobs=[(0, 14, 20, 32), (-20, 26, 10, 15), (20, 26, 10, 15), (-13, 41, 8, 11), (13, 41, 8, 11), (0, -12, 56, 23), (0, 1, 60, 12), (-11, -30, 70, 10), (-14, -42, 72, 9), (-16, -53, 70, 7), (11, -30, 70, 10), (15, -42, 72, 9), (19, -52, 70, 7)])
    [B(gloss(), True).add(tr(ball(3.2, 12), x+s_*9, y+2, 74), '#17120f') for s_ in (-1, 1)]; B(gloss(), True).add(tr(ball(3.4, 12), x, y+12, 73), '#ff8fb0'); [B(cloth(), True).add(tr((ball(1, 14)[0]*np.array([11, 6.4, 4]), ball(1, 14)[1]), x+s_*11, y+20, 62, rot=s_*.3), '#c5313a') for s_ in (-1, 1)]; B(cloth(), True).add(tr(ball(5, 12), x, y+20, 64), '#e8485a')
def ajedrez(x, y):   # tablero gigante de mármol con la partida a medias
    n, q = 8, 16; o = n*q/2; slab(sbox(x-o-9, y-o-9, x+o+9, y+o+9), -4, 13, '#8c5a2e', wood(), 2)
    for i in range(n):
        for j in range(n): B(gloss()).add(tr(cbox(q-1, q-1, 4, .8), x-o+(i+.5)*q, y-o+(j+.5)*q, 11), pick(['#f3ead6', '#e6dbc2'], .03) if (i+j) % 2 == 0 else pick(['#4a3f66', '#40365a'], .05))
    PZ = [('p', 0, 1, 1), ('p', 1, 2, 1), ('p', 4, 3, 1), ('p', 6, 1, 1), ('p', 7, 1, 1), ('k', 6, 0, 1), ('t', 5, 0, 1), ('c', 5, 2, 1), ('d', 3, 0, 1), ('p', 0, 6, 0), ('p', 1, 6, 0), ('p', 3, 4, 0), ('p', 5, 6, 0), ('p', 7, 5, 0), ('k', 6, 7, 0), ('t', 0, 7, 0), ('c', 2, 5, 0), ('d', 4, 5, 0)]
    for k, i, j, b in PZ:
        c = '#2b2340' if b else '#fbf4e4'; X, Y = x-o+(i+.5)*q, y-o+(j+.5)*q; Z7 = 15; h = dict(p=14, t=18, c=20, d=27, k=30)[k]; m = gloss()
        B(m, True).add(tr(lathe([(6.6, 0), (6.4, 3), (3.2, 6), (2.8, h*.62), (4.8, h*.68), (4.4, h*.72)]+([(4.6, h*.8), (0.4, h)] if k in 'pd' else [(5.2, h*.9), (5.2, h), (0.4, h)]), 16), X, Y, Z7), c)
        if k == 'k': B(gold()).add(tr(cbox(8, 2.4, 2, .4), X, Y, Z7+h), '#e8b84a'); B(gold()).add(tr(cbox(2.4, 8, 2, .4), X, Y, Z7+h), '#e8b84a')
        elif k == 'd': [B(gold(), True).add(tr(ball(1.5, 8), X+math.cos(a)*4.4, Y+math.sin(a)*4.4, Z7+h*.86), '#e8b84a') for a in np.linspace(0, TAU, 7)[:-1]]
        elif k == 't': [B(m).add(tr(cbox(3, 3, 3.4, .5), X+math.cos(a)*4, Y+math.sin(a)*4, Z7+h), c) for a in np.linspace(.4, TAU+.4, 5)[:-1]]
        elif k == 'c': B(m, True).add(tr((ball(1, 12)[0]*np.array([3.4, 7, 4.4]), ball(1, 12)[1]), X, Y+2, Z7+h, rot=.4), c)
def invernadero(x, y):   # casita de cristal con armazón blanco y plantas dentro
    slab(sbox(x-62, y-42, x+62, y+42), -4, 6, '#d9cbb0', stone(), 2); fr = mat('blanco', .5, ao=.4, noise=.04); w = '#f6f3ea'
    for i in range(3):
        yy = y-24+i*24
        if i == 1: continue
        B(wood()).add(tr(cbox(104, 14, 12, 2), x, yy, 6), '#8c5a2e'); [bush(x-46+j*15.4, yy, RNG.uniform(7, 10), 14, leafs=4.4, dens=.13, flowers=([['#ff5a6a', '#ffb93a', '#ff8fc8', '#ffffff', '#ffe05a', '#b68cff', '#ff7a3a'][j], '#fff'], .3)) for j in range(7)]
    for i in range(6): X = x-60+i*24; [B(fr).add(tube([(X, y+s_*40, 6), (X, y+s_*40, 34), (X, y, 60)], 1.5, 5), w) for s_ in (-1, 1)]
    for yy, z_ in ((-40, 34), (40, 34), (0, 60), (-20, 47), (20, 47)): B(fr).add(tube([(x-61, y+yy, z_), (x+61, y+yy, z_)], 1.7, 5), w)
    [bush(x+a_, y+b_, r_, z_, leafs=4.4, dens=.13, cols=('#2c6a33', '#3f8f42', '#62b84c', '#a5dd68'), flowers=(['#ff6f9c', '#ffd0e0', '#ff3f6e'], .3)) for a_, b_, r_, z_ in [(-58, -38, 13, 30), (-40, -42, 10, 32), (-22, -36, 8, 36), (58, 38, 13, 30), (40, 42, 10, 32), (24, 36, 9, 36), (-60, -14, 9, 44), (-30, -2, 9, 54), (-8, 3, 11, 54), (14, -4, 8, 55), (60, 12, 9, 44), (54, -38, 9, 32), (-52, 40, 9, 32)]]   # rosal trepador
    B(fr).add(tr(cbox(5, 24, 26, 1), x+62, y, 6), '#3f7a8f'); pot(x+74, y-28, 9, ['#ff8fb8', '#fff']); pot(x+74, y+28, 9, ['#ffc64d', '#fff'])
def mosaico(x, y):   # sol de mosaico en la explanada
    ringstones(x, y, 70, 82, 30, -4, 7, DARK, b=2); ringstones(x, y, 58, 70, 24, -4, 7, LIGHT, b=2); slab(circle(x, y, 58), -5, 1.6, '#2f6f9c', gloss(), 1); B(gold(), True).add(tr(torus(57, 1.8, 72, 8), x, y, 2), '#e8b84a')
    for i in range(16): a = i*TAU/16; L, w = (52, .2) if i % 2 == 0 else (40, .15); [B(gloss()).add((np.array([(x+math.cos(a+s_*w)*21, y+math.sin(a+s_*w)*21, 3), (x+math.cos(a)*L, y+math.sin(a)*L, 2.4), (x+math.cos(a)*19, y+math.sin(a)*19, 5)]), [[0, 1, 2]] if s_ < 0 else [[0, 2, 1]]), ('#ffd45e' if s_ < 0 else '#e09a2a') if i % 2 == 0 else ('#f08a4a' if s_ < 0 else '#c95a2e')) for s_ in (-1, 1)]
    B(gold(), True).add(tr(lathe([(21, 0), (20, 5), (12, 8), (.5, 9)], 36), x, y, 1), '#f2c04a')
def carro():   # carro de flores con toldo a medias
    B(wood()).add(tr(cbox(78, 42, 14, 2), 0, 0, 14), '#a8733f'); [B(wood(), True).add(tr(tr(torus(14, 2.6, 26, 8), 0, 0, 0, tilt=('X', math.pi/2)), a, s_*25, 15), '#6b4522') for a in (-22, 22) for s_ in (-1, 1)]; [B(wood(), True).add(tube([(38, s_*14, 20), (70, s_*11, 8)], 2.2, 7), '#7c4e26') for s_ in (-1, 1)]
    for i in range(5):
        for j in range(3): bush(-30+i*15, -13+j*13, 8.5, 27, leafs=4, dens=.13, flowers=([['#ff5a7a', '#ffd35c', '#a78bfa', '#ffffff', '#ff9a4a'][(i*2+j) % 5], '#fff6e0'], .4))
    [B(cloth()).add(tr(cbox(15, 20, 2.4, .8), -30+i*15, -26, 52, tilt=('X', .35)), '#e23b5a' if i % 2 else '#fff4e2') for i in range(5)]; [B(wood(), True).add(tube([(a, -19, 26), (a, -19, 54)], 1.5, 6), '#7c4e26') for a in (-36, 36)]
def jardines(R):   # lo que da vida al césped: siega a franjas, margaritas, y en cada jardín un juego o una labor a medias
    import mapa; mapa.M.hf = lambda X, Y: np.zeros(np.shape(X)); seed(401); wd = wood(); cl = cloth(); gl = gloss(); mt = metal()
    libre = R.difference(unary_union([circle(630, 640, 76), sbox(552, 1004, 708, 1160), circle(1460, 632, 70), sbox(1384, 1030, 1544, 1138)])); shapely.prepare(libre)
    x0, y0, x1, y1 = libre.bounds; X, Y = pts_in(libre, int(libre.area*.1)); k = np.floor((X-CX)/38).astype(int) % 2 == 0
    for m, c, a0 in ((k, ('#b4ec70', '#d2f78e', '#9cdc5e'), -.35), (~k, ('#3f8a34', '#549e3e', '#33752c'), math.pi-.35)):   # franja clara peinada a un lado, oscura al otro
        X_, Y_ = X[m], Y[m]; n = len(X_); a = a0+NR.normal(0, .5, n); h = NR.uniform(6, 10, n); w = 3*NR.uniform(.7, 1.3, n); ca, sa = np.cos(a), np.sin(a); ln = h*NR.uniform(.7, 1.2, n); V = np.empty((n, 3, 3)); V[:, 0] = np.c_[X_-sa*w, Y_+ca*w, np.zeros(n)]; V[:, 1] = np.c_[X_+sa*w, Y_-ca*w, np.zeros(n)]; V[:, 2] = np.c_[X_+ca*ln, Y_+sa*ln, h]
        t = NR.random(n)[:, None]; C = lin(c[0])*(1-t)+lin(c[1])*t; C = np.where((NR.random(n) < .2)[:, None], lin(c[2]), C); B(leaf(), True).add((V.reshape(-1, 3), np.arange(n*3), np.full(n, 3)), np.repeat(C, 3, 0))
    X, Y = pts_in(libre, 760); q = fnoise(X, Y, .02, 402, 2) > .2; NEN = []
    for x, y in zip(X[q], Y[q]):   # margaritas y ranúnculos a corros, sin montarse
        if any((x-a)**2+(y-b)**2 < 90 for a, b in NEN): continue
        NEN.append((x, y)); am = RNG.random() < .22; flower(x, y, 9.5, RNG.uniform(3.6, 5.2), '#ffd84a' if am else '#ffffff', '#f0a020' if am else '#ffc928', 5 if am else 9)
    M_ = lambda f, x, y, a: grupo(f, x, y, 0, a)
    def croquet():   # los aros van inclinados hacia el sur: de canto, vistos desde arriba, serían una raya
        def aro(c):
            L = [(-11, 0, 5), (-11, 9, 13), (-9.6, 15, 18), (-5.6, 19.4, 21), (0, 21, 22), (5.6, 19.4, 21), (9.6, 15, 18), (11, 9, 13), (11, 0, 5)]; B(mt, True).add(tube(suave_(L), 1.75, 10), '#fffdf6'); [B(gl, True).add(tr(cyl(3.1, 4, 14, 1), s*11, -.5, 5), c) for s in (-1, 1)]; B(gl, True).add(tube(suave_(L)[22:27], 2.3, 10), c)
        V = ((-58, -26, .12, '#e23b4a'), (-30, 0, -.2, '#2f7fd8'), (2, -27, .1, '#ffc62e'), (42, 0, -.15, '#2f9a58')); [M_(lambda: aro(c), x, y, a) for x, y, a, c in V]
        for x, y, c in ((-52, 14, '#e23b4a'), (-6, 22, '#2f7fd8'), (14, 6, '#ffc62e'), (62, 22, '#2f9a58')): B(gl, True).add(tr(ball(6.8, 20), x, y, 12), c); B(gl, True).add(tr(tr(torus(6.7, .9, 24, 6), tilt=('X', .7)), x, y, 12), '#fff6e0')
        def mazo():
            B(wd, True).add(tube([(8, 0, 14), (58, 0, 13)], 2.2, 10), '#d8a868'); B(cl, True).add(tube([(44, 0, 13.4), (59, 0, 13)], 2.9, 10), '#e23b4a'); B(wd, True).add(tube([(0, -15, 14), (0, 15, 14)], 6.6, 18), '#9a4e2a')
            for s in (-1, 1): B(mt, True).add(tube([(0, s*15, 14), (0, s*12.6, 14)], 7, 18), '#e8c060'); B(gl, True).add(tube([(0, s*8, 14), (0, s*6, 14)], 6.9, 18), '#fffdf6')
        M_(mazo, 32, -27, .06)
        def estaca():   # la meta, tumbada de un golpe, con sus franjas de color
            C5 = ('#e23b4a', '#ffc62e', '#2f7fd8', '#2f9a58', '#fffdf6'); [B(gl, True).add(tube([(k*6.4, 0, 13), (k*6.4+6.5, 0, 13)], 3.5, 14), c) for k, c in enumerate(C5)]; B(gl, True).add(tr(ball(4.8, 16), 35, 0, 13), '#e8c060'); B(wd, True).add(tube([(0, 0, 13), (-10, 0, 12)], 3.4, 12, .6), '#d8a868')
        M_(estaca, 82, -4, .9)
    def merienda():
        n, m, q = 9, 7, 9.4
        for i in range(n):
            for j in range(m): z = 11.4+1.3*math.sin(i*1.3+j*.8); B(cl).add(tr(cbox(q+.3, q+.3, 1.8, .2), (i-(n-1)/2)*q, (j-(m-1)/2)*q, z), ('#d8384a' if i % 2 and j % 2 else '#fff6ea' if not (i % 2 or j % 2) else '#ee8f96'))
        def cesta(): B(wd, True).add(tr((lathe([(12, 0), (15, 11), (16.5, 13), (13.4, 12), (11, 4), (.5, 4)], 34)[0]*np.array([1.25, .9, 1]), lathe([(12, 0), (15, 11), (16.5, 13), (13.4, 12), (11, 4), (.5, 4)], 34)[1]), 0, 0, 13), '#b9803f'); [B(wd, True).add(tr((torus(12.4+k*1.05, 1.1, 34, 6)[0]*np.array([1.25, .9, 1]), torus(12, 1.1, 34, 6)[1]), 0, 0, 14.5+k*3.4), ('#d8a05a', '#a06a30')[k % 2]) for k in range(4)]; B(wd, True).add(tube([(0, -14, 24), (0, -9, 36), (0, 0, 40), (0, 9, 36), (0, 14, 24)], 1.7, 8), '#8a5a2c'); [B(gl, True).add(tr(ball(4.6, 14), a, b, 21), c) for a, b, c in ((-9, 2, '#d8283a'), (-3, -5, '#7fb83a'), (6, 3, '#d8283a'))]; B(cl, True).add(tube([(-2, 6, 22), (12, -7, 25)], 3.6, 12, 2.8), '#e0a85a')
        M_(cesta, -24, -12, .3)
        for x, y in ((16, 14), (30, -14)): B(gl, True).add(tr(cyl(8.6, 1.6, 28, .6), x, y, 13.4), '#fffdf6'); B(gl, True).add(tr(torus(7.6, .6, 28, 6), x, y, 15), '#5a9ad8')
        g_ = [(0, 0), (12, -4), (12, 4)]; B(gl).add(tr(prism(g_, 0, 5, .8), 11, 14, 15), '#ffd35c'); B(gl, True).add(tr(cyl(4, 8, 18, 1), 5, -18, 13.4), '#2f7fd8'); B(gl, True).add(tr(cyl(3.2, .8, 18, .2), 5, -18, 21), '#7a4a22')
        [B(cl).add(tr(tr(cbox(11, 14, 1.4, .3), tilt=('Y', s*.14)), -8+s*5.6, 17, 14, rot=0), '#fffaf0') for s in (-1, 1)]; B(cl).add(tr(cbox(25, 16.4, 1, .3), -8, 17, 12.8), '#7a3a8a'); [B(soil()).add(tr(cbox(7.6, .9, .4, .1), -8+s*5.8, 11.6+k*2.6, 16.2), '#8a8478') for s in (-1, 1) for k in range(5)]
        B(cl, True).add(tr((ball(1, 16)[0]*np.array([13, 10, 5]), ball(1, 16)[1]), 34, 10, 14, rot=.4), '#4f9ad0'); [B(gl, True).add(tr(ball(1.2, 8), 34+a*7, 10+b*5, 18.4), '#fff') for a in (-1, 0, 1) for b in (-1, 1)]
    def cometa():
        p = [(-34, 0), (6, -23), (26, 0), (6, 23)]; o = (6, 0); C4 = ('#e8364e', '#ffc62e', '#2f7fd8', '#36a85a')
        for k in range(4): a, b = p[k], p[(k+1) % 4]; B(cl).add(prism([o, a, b], 12, 13.4, .2), C4[k])
        B(wd, True).add(tube([(-34, 0, 14), (26, 0, 14)], 1.3, 8), '#8a5a2c'); B(wd, True).add(tube([(6, -23, 14), (6, 23, 14)], 1.3, 8), '#8a5a2c'); L = [(-34-k*7, 9*math.sin(k*.75), 12) for k in range(11)]; B(cl, True).add(tube(L, 1, 6), '#fffdf6')
        for k in range(2, 11, 2): x, y, z = L[k]; [B(cl).add(tr(prism([(0, 0), (s*8, -4.6), (s*8, 4.6)] if s > 0 else [(0, 0), (-8, 4.6), (-8, -4.6)], 0, 2, .3), x, y, z, rot=1.2), C4[(k//2) % 4]) for s in (-1, 1)]
        Q = suave_([(6, 0, 14), (30, -20, 11), (52, -8, 11), (44, 16, 11), (62, 22, 11), (74, 6, 12)]); B(cl, True).add(tube(Q, .7, 6), '#fffdf6'); B(wd, True).add(tube([(70, -4, 13), (78, 16, 13)], 3, 12), '#c98b4a'); B(cl, True).add(tube([(72.4, 2, 13), (75.8, 10.5, 13)], 5.4, 14), '#fff3e0')
    def plantel(x, y, z, c, r):   # una mata lista para plantar: corona de hojas y tres flores que se distinguen
        for k in range(9): a = k*TAU/9+RNG.uniform(-.2, .2); q = r*RNG.uniform(1.15, 1.45); B(leaf(), True).add(tr(prism([(0, 0), (q*.5, -q*.3), (q, 0), (q*.5, q*.3)], 0, 1, .2), x, y, z+.6*(k % 3), rot=a, tilt=('Y', -.2)), pick(['#4f9a3c', '#6bb84a', '#3f8a34'], .06))
        for k in range(3): a = k*TAU/3+RNG.uniform(0, 1); flower(x+math.cos(a)*r*.56, y+math.sin(a)*r*.56, z+4.4+k*.7, r*.62, c, '#ffc928' if c != '#ffd35c' else '#e8842a', 6)
    def jardinero():
        def carretilla(): B(mt).add(prism([(-20, -15), (14, -17), (24, -9), (24, 9), (14, 17), (-20, 15)], 13, 27, 3), '#3f8f6a'); B(soil()).add(prism([(-17, -12), (13, -14), (21, -7), (21, 7), (13, 14), (-17, 12)], 24, 28.4, 1), '#4a3222'); [B(wd, True).add(tube([(20, s*7, 10), (-22, s*16, 15), (-50, s*17, 22)], 2.2, 8), '#b9803f') for s in (-1, 1)]; [B(cl, True).add(tube([(-44, s*16.8, 20.8), (-52, s*17, 22.6)], 3, 10), '#2a2430') for s in (-1, 1)]; B(soil(), True).add(tr(tr(torus(7.5, 3.4, 24, 8), tilt=('X', math.pi/2)), 32, 0, 9), '#2a2a30'); [plantel(a, b, 27, c, 5.4) for a, b, c in ((-11, -7, '#ff5a7a'), (3, 8, '#ffd35c'), (14, -6, '#a78bfa'), (-11, 7, '#ff9a4a'), (2, -7, '#ffffff'), (15, 6, '#ff7ab8'))]
        M_(carretilla, 6, -4, .25)
        def regadera(): B(mt, True).add(tr(lathe([(10, 0), (10.6, 16), (8, 18), (7.4, 15), (.5, 14)], 28), 0, 0, 8), '#4f8fd0'); B(mt, True).add(tube([(9, 0, 13), (19, 0, 21), (27, 0, 26)], 2.6, 10, 1.8), '#4f8fd0'); B(mt, True).add(tr(tr(cyl(5.6, 2, 18, .6), tilt=('Y', .7)), 28, 0, 26), '#c8d4e2'); B(mt, True).add(tube([(-10, 0, 12), (-19, 0, 20), (-10, 0, 27), (4, 0, 25)], 1.7, 8), '#3a70ac')
        M_(regadera, -58, 6, 2.5)
        for x, y, c, f in ((56, -20, '#c9683f', '#ff5a7a'), (72, -8, '#d8784f', '#ffd35c'), (60, 14, '#b95a34', '#ffffff')): B(stone(), True).add(tr(lathe([(6.4, 0), (8.6, 14), (9.8, 14), (9.8, 17), (7.6, 17), (7, 12), (.5, 12)], 24), x, y, 6), c); plantel(x, y, 18, f, 6.6)
        B(wd, True).add(tube([(-28, 26, 13), (-14, 24, 13)], 2, 8), '#a8562f'); B(mt).add(tr(prism([(0, -4), (12, -3), (17, 0), (12, 3), (0, 4)], 12, 13.6, .4), -14, 24, 0, rot=-.14), '#c8d4e2')
    seed(402); grupo(croquet, 640, 470, 0, 0, 1.25); seed(403); grupo(merienda, 1430, 470, 0, .14, 1.2); seed(404); grupo(cometa, 660, 1246, 0, -.12, 1.15); seed(405); grupo(jardinero, 1392, 1248, 0, 0, 1.15)
def suave_(P): P = [np.array(p, float) for p in P]; o = []; Q = [P[0]]+P+[P[-1]]; [o.extend([tuple(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3)) for t in np.linspace(0, 1, 7)[:-1]]) for a, b, c, d in zip(Q, Q[1:], Q[2:], Q[3:])]; return o+[tuple(P[-1])]
def prados():   # los dos prados junto a la muralla oeste: un colmenar con su lavanda y una hamaca con lo que se está leyendo
    wd = wood(); cl = cloth(); gl = gloss(); mt = metal()
    def patas(w, d, h): [B(wd).add(tr(cbox(5, 5, h, .8), sx*w, sy*d), '#6b4522') for sx in (-1, 1) for sy in (-1, 1)]
    def corcho():   # colmena de paja trenzada
        B(wd).add(tr(cbox(50, 44, 5, 1.2), 0, 0, 8), '#8a5a2e'); [B(soil()).add(tr(cbox(50.4, .9, .5, .1), 0, y, 13), '#4a2c14') for y in (-11, 0, 11)]; patas(20, 17, 9); n = 8
        for i in range(n): u = i/(n-1); R_ = 19.5*math.sqrt(max(.02, 1-(u*.985)**2.6)); B(cl, True).add(tr(torus(R_, 2.7, 40, 9), 0, 0, 15+i*4.1), ('#e2b058', '#d29c44')[i % 2]); [B(cl, True).add(tr(tube([(R_+2, -1.4, 0), (R_+2.4, 1.4, 1)], .7, 5), 0, 0, 15+i*4.1, rot=j*TAU/18+i*.17), '#a87428') for j in range(18 if R_ > 9 else 8)]
        B(cl, True).add(tr(cyl(11, 4, 30, 1), 0, 0, 40), '#c08a38'); B(cl, True).add(tr(torus(8.4, 2.4, 34, 8), 0, 0, 44), '#e2b058'); B(cl, True).add(tr(torus(4.6, 2.2, 26, 8), 0, 0, 46.4), '#d29c44'); B(cl, True).add(tr(ball(3.4, 14), 0, 0, 48), '#f0c878'); B(soil(), True).add(tr(tr(cyl(4.4, 3, 16, .5), tilt=('Y', math.pi/2)), 21, 0, 18), '#2a1808'); B(wd).add(tr(cbox(12, 16, 2, .6), 28, 0, 12), '#a8733f')
    def caja_(c, c2, pisos, t_):
        patas(15, 13, 9)
        for i in range(pisos): B(wd).add(tr(cbox(38, 32, 11, 1), 0, 0, 9+i*12), (c, c2)[i % 2]); [B(soil(), True).add(tr(tr(cbox(8, 2.4, 1, .4), tilt=('Y', math.pi/2)), 19, 0, 15+i*12, rot=math.pi/2), '#4a3018')]
        z = 9+pisos*12; B(mt).add(tr(cbox(44, 38, 4.4, 1.4), 0, 0, z), t_); [B(mt).add(tr(cbox(42, 1, .7, .2), 0, y, z+4.3), c2) for y in (-10, 0, 10)]; B(stone()).add(tr(cbox(15, 9, 7, 1), -6, 3, z+4.4, rot=.4), '#c2603c'); B(wd).add(tr(cbox(13, 20, 2, .6), 25, 0, 11), '#c98b4a'); B(soil()).add(tr(cbox(1.2, 15, 4, .1), 19.4, 0, 12), '#241408')
    def tocon():   # tocón con dos tarros de miel, el ahumador y el velo colgado
        B(wd, True).add(lathe([(17, 0), (15, 5), (14, 15), (13.4, 16)], 26), '#7c5230'); B(wd, True).add(tr(cyl(13, .8, 26, .2), 0, 0, 15.8), '#e0b87c'); [B(wd, True).add(tr(torus(r, .4, 26, 5), 0, 0, 16.7), '#a8763c') for r in (3, 6.4, 10)]
        for x, y in ((-5, -5), (5.4, -4)): B(glass()).add(tr(cyl(4.4, 7, 20, .8), x, y, 16.6), '#ffd890'); B(gl, True).add(tr(cyl(3.9, 6, 20, .5), x, y, 16.9), '#f59a14'); B(cl, True).add(tr(cyl(4.9, 1.6, 20, .5), x, y, 23.4), '#e23b4a' if x < 0 else '#fff6e6')
        B(mt, True).add(tr(lathe([(4, 0), (4, 7), (1.6, 11)], 18), 0, 6, 16.6), '#aab4c2'); B(cl, True).add(tr(tr(cbox(5, 7, 3, 1.2), tilt=('X', .3)), -6, 8, 17), '#8a4a2a')
    def lavanda(x0, y0, x1, y1, n):
        for i in range(n):
            u = i/(n-1); x = x0+(x1-x0)*u+RNG.gauss(0, 1); y = y0+(y1-y0)*u+RNG.gauss(0, 1)
            for j in range(13): a = j*2.4+RNG.random(); r = 5+4.6*RNG.random(); q = (x+math.cos(a)*r, y+math.sin(a)*r); h = 15+5*RNG.random(); B(leaf(), True).add(tube([(x, y, 2), (x+math.cos(a)*r*.6, y+math.sin(a)*r*.6, h*.6), (*q, h)], .55, 5), '#7f9c62'); [B(cl, True).add(tr(ball(1.75-.25*k, 7), q[0]+math.cos(a)*k*1.3, q[1]+math.sin(a)*k*1.3, h+k*1.9), ('#8f62e0', '#a884f0', '#7646cc')[(j+k) % 3]) for k in range(4)]
    def hamaca():   # tela a rayas entre dos postes, combada, con cojín, libro abierto y sombrero
        L = 62; n = 30; m = 14; X, Y = np.meshgrid(np.linspace(-1, 1, n), np.linspace(-1, 1, m), indexing='ij'); w = 21*(1-.42*np.abs(X)**2.4); Z = 12+22*np.abs(X)**1.9+7*Y**2; P_ = np.stack([X*46, Y*w, Z], -1)
        for j in range(m-1): V = np.concatenate([P_[:, j], P_[:, j+1]]); B(cl).add((V, [[i, i+1, n+i+1, n+i] for i in range(n-1)]), ('#e8543a', '#fff2dc', '#e8543a', '#fff2dc', '#2f9ad0', '#fff2dc', '#ffc23a')[j % 7])
        for s in (-1, 1):
            B(wd, True).add(tr(cyl(4.6, 52, 16, 1.4), s*70, 0), '#7c4e26'); B(wd, True).add(tr(ball(5.6, 14, True), s*70, 0, 51), '#a8733f'); B(cl, True).add(tr(torus(5, 1.3, 20, 6), s*70, 0, 38), '#e8d8b0')
            B(wd, True).add(tube([(s*47, -14, 36), (s*47, 14, 36)], 1.7, 8), '#c98b4a'); [B(cl, True).add(tube([(s*47, y, 36), (s*66, y*.12, 40)], .55, 5), '#efe0b8') for y in np.linspace(-12.6, 12.6, 9)]; [B(cl, True).add(tube([(s*47, y, 36), (s*44.6, y*1.02, 32)], .6, 5), '#efe0b8') for y in np.linspace(-12, 12, 9)]
            [B(cl, True).add(tube([(s*x, w_*q, z_) for x, w_, z_ in zip(np.linspace(0, 46, 12), 21*(1-.42*np.linspace(0, 1, 12)**2.4), 19.4+22*np.linspace(0, 1, 12)**1.9)], 1.1, 6), '#fff6e6') for q in (-1, 1)]
        B(cl, True).add(tr(tr((ball(1, 20)[0]*np.array([9, 13.4, 4.6]), ball(1, 20)[1]), tilt=('Y', -.5)), -30, 0, 26), '#ffd35c')
        def libro(): B(cl).add(tr(cbox(25, 17, 1, .3), 0, 0), '#7a3a8a'); [B(cl).add(tr(tr(cbox(11.4, 15, 1.6, .5), tilt=('Y', s*.16)), s*5.8, 0, 1.6), '#fffaf0') for s in (-1, 1)]; [B(soil()).add(tr(cbox(8, .8, .3, .1), s*5.9, y, 3.7), '#8a8478') for s in (-1, 1) for y in np.arange(-5, 6, 2.4)]
        grupo(libro, 8, 2, 16.6, .5)
    def mesita():   # limonada, sandía y un farolillo
        B(wd, True).add(lathe([(6, 0), (4, 3), (3.4, 16), (9, 20)], 18), '#7c4e26'); B(wd, True).add(tr(cyl(17, 3.4, 34, 1), 0, 0, 20), '#c98b4a'); B(wd, True).add(tr(torus(16.4, 1.1, 34, 6), 0, 0, 23), '#a06a30')
        B(glass()).add(tr(lathe([(5.4, 0), (6.2, 10), (6.6, 12)], 22), -6, -5, 23.4), '#e8f6ff'); B(gl, True).add(tr(cyl(5.2, 8, 22, .6), -6, -5, 23.6), '#ffe04a'); B(gl, True).add(tr(cyl(3, 1, 16, .3), -5, -4, 31.8), '#fff3a0'); B(gl, True).add(tube([(-7, -6, 28), (-10, -10, 39)], .8, 6), '#e23b4a')
        q = np.linspace(0, math.pi, 14); B(gl).add(tr(prism([(9*math.cos(a), 9*math.sin(a)) for a in q], 0, 3, .5), 5, 3, 23.6, rot=-.5), '#2f9a48'); B(gl).add(tr(prism([(7.6*math.cos(a), 7.6*math.sin(a)+.2) for a in q], 0, 3.5, .4), 5, 3, 23.7, rot=-.5), '#f2435a'); [B(gl, True).add(tr(ball(.6, 6), 5+a, 3+b, 27.3), '#2a1810') for a, b in ((-2, 3), (1.4, 2), (3.6, 0), (.6, 4.6))]
    seed(406); grupo(corcho, 92, 474, 0, .22); grupo(lambda: caja_('#fff4de', '#2f7fae', 2, '#58a8dc'), 88, 524, 0, -.08); grupo(lambda: caja_('#fff4de', '#c98420', 1, '#ffc23a'), 137, 505, 0, .16); grupo(tocon, 186, 527, 0, .3); lavanda(112, 446, 146, 462, 4); lavanda(150, 540, 178, 560, 3); lavanda(72, 556, 96, 562, 3)
    seed(407); grupo(hamaca, 116, 1244, 0, 1.02); grupo(mesita, 176, 1277, 0, .2); [flower(x, y, 9.5, RNG.uniform(4, 5.4), c, '#ffc928', 7) for x, y, c in ((76, 1290, '#ff9ac6'), (86, 1302, '#ffffff'), (70, 1306, '#ffc4da'), (186, 1200, '#ffffff'), (194, 1212, '#ff9ac6'), (180, 1214, '#ffd84a'))]
def banners():   # estandartes colgados por dentro de la muralla y a los lados del portal
    for x, y, c in [(700, 62, '#a8282c'), (300, 60, '#d9a441'), (1160+720, 62, '#6d4fb8')]: pass
    for s in (-1, 1): 
        x = CX+s*205; B(wood(), True).add(tr(cyl(5, 118, 12), x, 330), '#5b3a1e'); B(gold(), True).add(tr(ball(6, 12), x, 330, 122), '#e8b84a')
        V = []; n = 9
        for i in range(n): t = i/(n-1); V += [(x+s*(4+t*62), 330-13+5*math.sin(t*7), 104-6*t), (x+s*(4+t*62), 330+13+5*math.sin(t*7), 88-6*t)]
        V[-2] = (V[-2][0]-s*0, V[-2][1], V[-2][2]); B(cloth(), True).add((np.array(V), [[i*2, i*2+1, i*2+3, i*2+2] if s < 0 else [i*2, i*2+2, i*2+3, i*2+1] for i in range(n-1)]), '#b52a30')
if __name__ == '__main__': main()
