"""Oz (3200×3200): un único camino de baldosas amarillas que nace en espiral junto a la casa caída y serpentea hasta la Ciudad Esmeralda. Por el camino: la Kansas gris del tornado, la aldea de casitas
redondas, el maizal del espantapájaros, los manzanos, la cabaña del leñador de hojalata, el campo de amapolas y el bosque embrujado con la torre de la bruja. De día. Diseño propio."""
from mundos import *
AM = ['#f6cc3a', '#ecbc2a', '#ffdc5a', '#e0aa20']; ES = ['#1fae6c', '#2fc884', '#17955a', '#54e0a0']; OR = '#f0c050'; RJ = '#d8243a'
SB = shapely.box(0, 0, 3200, 3200); CIU = (2480, 660); R_C = 470; KAN = (520, 560); ALD = (640, 2560); MAI = (560, 1590); MAN = (1640, 2560); AMA = (1560, 900); BRU = (2700, 2620); HOJ = (1210, 1720)
PU = [(470, 2520), (640, 2700), (900, 2640), (1010, 2380), (960, 2120), (780, 1960), (800, 1790), (1010, 1560), (1300, 1500), (1500, 1640), (1520, 1880), (1640, 2110), (1960, 2190), (2220, 2040), (2270, 1770), (2110, 1560), (1980, 1390), (2060, 1210), (2230, 1120)]
CAM = suave(LineString(PU)); ESP = (470, 2520); CA_ = CAM.buffer(66); shapely.prepare(CA_)
ALTS = [(470, 2520), (300, 2120), (1130, 2860), (640, 1240), (330, 1840), (260, 380), (820, 300), (1230, 620), (1600, 1180), (1900, 760), (2566, 890), (2292, 768), (2900, 1290), (1770, 1800), (1500, 2830), (2010, 2560), (2420, 2300), (2940, 2160), (2880, 2920)]
BOR = SB.buffer(300).difference(irreg(rrect(80, 80, 3120, 3120, 260), -40, 40, 7, 170)); IN_ = SB.buffer(400).difference(BOR); shapely.prepare(IN_)
LAGO = irreg(shapely.affinity.scale(circle(2760, 1690, 180, 40), 1.15, .82), -18, 22, 8, 90)
PLANO = unary_union([LAGO.buffer(60), unary_union([CAM.buffer(100), circle(*CIU, R_C+60), circle(*ESP, 220), circle(*HOJ, 170), circle(*BRU, 260), *[circle(x, y, 90) for x, y in ALTS]])]); shapely.prepare(PLANO)
def hf(X, Y): P_ = shapely.points(X, Y); k = sm(shapely.distance(PLANO, P_)/130); return (fnoise(X, Y, .003, 5, 3)*20+fnoise(X, Y, .02, 6, 2)*2)*k+sm(shapely.distance(IN_, P_)/120)*40
mundo(3200, hf); M.sol = dict(sun=4.3, elev=48, az=-128, warm=(1, .9, .72), sky=(.5, .66, .95), skyk=1.0)
def kans(X, Y): return 1-sm((np.hypot(X-300, (Y-240)*1.1)+fnoise(X, Y, .006, 9, 2)*150-760)/190)   # 1 = Kansas en gris
def emb(X, Y): return 1-sm((np.hypot(X-2860, Y-2780)+fnoise(X, Y, .006, 12, 2)*150-740)/240)
def pop(X, Y): return 1-sm((np.hypot((X-AMA[0])/1.25, Y-AMA[1])+fnoise(X, Y, .007, 15, 2)*130-440)/120)
ESM = Polygon([(0, -80), (40, -40), (40, 40), (0, 80), (-40, 40), (-40, -40)])
def alt(x, y):   # santuario: esmeralda tallada, alargada, engastada en oro
    z = gz(x, y)+2; H = lambda s: mover(ESM, x, y, 0, s); slab(H(1.12), z-14, z-2, '#8a6a2a', stone(), b=2); a = H(1.1).difference(H(.9)); [slab(p, z-6, z+5+RNG.uniform(-.4, .4), AM[i % 4], gloss(), b=1.8) for i in range(22) for p in polys(a.intersection(sector(x, y, 0, 140, i*TAU/22+.014, (i+1)*TAU/22-.014, 3).buffer(.01)))]
    slab(H(.9).difference(H(.82)), z-4, z+8, OR, gold(), b=1.6); b = H(.82); q = list(b.exterior.coords)[:-1]; s = list(H(.5).exterior.coords)[:-1]
    for i in range(6): j = (i+1) % 6; slab(Polygon([q[i], q[j], s[j], s[i]]), z-3, z+2.4, mix(ES[2], ES[3], .2+.7*((i*5) % 6)/5), gloss(), b=.8)
    slab(H(.5), z-3, z+4.4, '#0a3a28', gloss(), b=1.4); c = shapely.affinity.translate(shapely.affinity.scale(simbolo('casa'), .84, .84, origin=(0, 0)), x, y); slab(c.buffer(1.4), z+3, z+6, OR, gold(), b=.5); slab(c.buffer(-.5), z+4, z+8, '#ffe6a0', glow(1.8), b=.6); DATA['altar'].append([round(x), round(y)]); luz(x, y, 130, '255,220,120', .12); lamp(x, y, z+46, '#ffe09a', 5, 14)
# ---------------------------------------------------------------- camino
def caminos():
    seed(2); x, y = ESP; c1 = circle(x, y, 172, 70); camino(CAM, 104, AM, rows=6, z=4, kk=.07, Lx=30, borde=['#c89a34', '#b0862a', '#d8ac44'], fuera=circle(x, y, 176), corte=unary_union([circle(x, y, 196), circle(*CIU, R_C+10)]), piedra=(6, 9), sep=30)
    for i in range(9):   # el camino empieza girando sobre sí mismo
        r = 92+i*9.4; n = int(r*TAU/26); [B(stone()).add(prism(sector(x, y, r, r+8.4, a+.02, a+TAU/n-.004+.0, 3), -4, 4+RNG.uniform(-.5, .5), 1.2), pick([AM, [RJ, '#c01c30', '#e8485a']][int(((a-i*.17) % (TAU/2))/(TAU/4))], .06)) for a in np.linspace(0, TAU, n+1)[:-1]]
    ringstones(x, y, 176, 192, 34, -6, 9, ['#c89a34', '#b0862a', '#d8ac44'])
# ---------------------------------------------------------------- Kansas
def kansas():
    seed(3); G = ['#8a8478', '#7a7468', '#9a9488', '#6e695f']
    casa(430, 330, 230, 150, .08, tejado=('#7e776c', '#6e685e', '#8e877b', '#645e55'), muro='#a49c8c', ridge='#5a544b')
    def molino():
        [B(wood()).add(tube([(s*46, t*46, 0), (s*12, t*12, 120)], 4.4, 7), G[0]) for s in (-1, 1) for t in (-1, 1)]; [B(wood()).add(tube([(s*(46-k*11), -(46-k*11), k*38), (s*(46-k*11), (46-k*11), k*38)], 2.6, 6), G[1]) for s in (-1, 1) for k in (0, 1, 2)]; [B(wood()).add(tube([(-(46-k*11), s*(46-k*11), k*38), ((46-k*11), s*(46-k*11), k*38)], 2.6, 6), G[1]) for s in (-1, 1) for k in (0, 1, 2)]; B(wood()).add(tr(cbox(34, 34, 8, 2), 0, 0, 118), G[2])
    grupo(molino, 760, 560, 0, .3); sol(760, 560, 50); DATA['molino'] = [760, 560]
    [valla([(p[0], p[1]) for p in L], cols=(G[0], G[1]), palos=(G[2], G[3])) for L in ([(120, 700), (330, 730), (560, 700)], [(640, 180), (760, 170), (980, 200)], [(900, 420), (960, 560), (920, 700)])]
    def carro(): slab(rrect(-62, -32, 62, 32, 3), 22, 28, G[2], wood(), b=1); [B(wood()).add(tr(cbox(124, 5, 20, 1), 0, s*31, 24), G[0]) for s in (-1, 1)]; [B(wood()).add(tr(cbox(5, 62, 20, 1), s*61, 0, 24), G[1]) for s in (-1, 1)]; [B(wood(), True).add(tr(tr(torus(24, 3.4, 26, 7), tilt=('X', math.pi/2)), s*38, t*42, 24), G[3]) for s in (-1, 1) for t in (-1, 1)]; [B(cloth(), True).add(tr(rock(RNG.uniform(16, 22), .7), RNG.uniform(-40, 40), RNG.uniform(-14, 14), 36), pick(['#a89e84', '#988e74'])) for _ in range(9)]; B(wood()).add(tube([(62, 0, 24), (120, 8, 6)], 3.4, 7), G[1])
    grupo(carro, 620, 820, gz(620, 820), .4); solcaja(620, 820, 126, 74, .4); pozo(210, 560); [barril(x, y) for x, y in ((590, 300), (608, 334))]
    for i in range(14): a, d = RNG.uniform(0, TAU), RNG.uniform(200, 560); x, y = 480+math.cos(a)*d, 480+math.sin(a)*d*.9; (B(wood()).add(tr(tr(cbox(RNG.uniform(40, 80), 9, 5, 1), tilt=('Y', RNG.uniform(-.1, .1))), x, y, gz(x, y)+3, rot=RNG.uniform(0, 6)), pick(G))) if IN_.contains(Point(x, y)) else None
    x, y = 200, 860; B(wood(), True).add(tube([(x, y, 0), (x+6, y-10, 40), (x+30, y-20, 70)], 13, 12, 7), G[3]); [B(wood(), True).add(tube(cur([(x+6, y-10, 40), (x+math.cos(a)*40, y+math.sin(a)*40, 70), (x+math.cos(a+.3)*88, y+math.sin(a+.3)*88, 84)]), 6, 9, 1.2), G[3]) for a in (0, 1.1, 2.3, 3.5, 4.6)]; sol(x, y, 18)
# ---------------------------------------------------------------- aldea y casa caída
def casita(x, y, r, c, a=0, c2='#fff2d8'):   # casa redonda con cúpula de color y puerta
    z = gz(x, y); B(stone(), True).add(tr(lathe([(r*.86, -10), (r*.86, 34), (r*.8, 38)], 40), x, y, z), c2); n = 9
    for i in range(n): t = i/n; r0, r1 = r*(1.14-1.1*t), r*(1.14-1.1*(t+1/n)); h0, h1 = 32+r*1.0*math.sin(t*1.5), 32+r*1.0*math.sin((t+1/n)*1.5); m = max(6, int(r0*TAU/15)); V, F = lathe([(r0, h0-2), (r0, h0+2), (r1, h1+1)], m); B(cloth()).add(tr((V, F), x, y, z, rot=(i % 2)*math.pi/m), lin(c)*(.82+.32*((i % 2)+.2*t)))
    B(gold(), True).add(tr(lathe([(7, 0), (4, 10), (7, 16), (.4, 30)], 16), x, y, z+30+r), OR); ca, sa = math.cos(a), math.sin(a); grupo(lambda: (slab(rrect(-4, -15, 20, 15, 8), 0, 40, mix(c, '#ffffff', .4), wood(), b=4), slab(rrect(18, -11, 34, 11, 4), -4, 5, '#d8c8a8', stone(), b=2), [slab(circle(r*.0+4, s*r*.9, 9, 18), 36, 41, '#ffe08a', glow(1.2), b=1) for s in ()]), x+ca*r*.86, y+sa*r*.86, z, a); sol(x, y, r*1.02)
    for k in range(3): b = a+1.4+k*1.7; bush(x+math.cos(b)*r*1.24, y+math.sin(b)*r*1.24, RNG.uniform(11, 16), gz(x+math.cos(b)*r*1.24, y+math.sin(b)*r*1.24)+3, flowers=(['#ff8ab8', '#ffe08a', '#fff'], .02))
def aldea():
    seed(4); [casita(*p) for p in ((250, 2330, 62, '#4a8fe0', .5), (210, 2560, 54, '#e86a9a', 0), (330, 2790, 66, '#5a6ae8', -.8), (560, 2930, 56, '#e8a03a', -1.2), (760, 2890, 50, '#4ab8c8', -1.6), (840, 2470, 52, '#8a5ae0', 2.6), (470, 2250, 48, '#3fae7a', 1.4), (1180, 2560, 58, '#e8604a', 2.9), (1220, 2300, 50, '#4a8fe0', 3.0))]
    # casa de Kansas caída del cielo, de lado, con las medias a rayas y los zapatos de rubí asomando
    x, y = 740, 2230; z = gz(x, y); a = .38; inclina(lambda: None, 0, 0, 0, 0) if False else None
    grupo(lambda: gable(-88, -62, 88, 62, 34, 40, cols=('#a49c8c', '#948c7c', '#b4ac9c', '#8a8272'), over=11, ridge='#7a7264', walls='#c8c0ae'), x, y, z, a); grupo(lambda: ([slab(sbox(u, -74, u+13, 74), 6, 12+RNG.uniform(-2, 2), pick(['#a49c8c', '#8a8272']), wood(), b=1) for u in range(-108, 100, 14)], B(stone()).add(tr(cbox(24, 24, 100, 2), 44, -26, 0), '#b86a52')), x, y, z, a+.05); solcaja(x, y, 200, 146, a)
    for s in (-1, 1):
        px, py = x+math.cos(a+math.pi/2)*78-math.sin(-a)*0+math.cos(a)*(s*16-30), y+math.sin(a+math.pi/2)*78+math.sin(a)*(s*16-30); d = a+math.pi/2+s*.16; P_ = [(px+math.cos(d)*t, py+math.sin(d)*t, z+10) for t in (0, 20, 44)]; [B(cloth(), True).add(tube([(px+math.cos(d)*(k*6.4), py+math.sin(d)*(k*6.4), z+10), (px+math.cos(d)*(k*6.4+6.6), py+math.sin(d)*(k*6.4+6.6), z+10)], 7, 12), ['#f4f0e8', '#2a2430'][k % 2]) for k in range(7)]; ex, ey = px+math.cos(d)*54, py+math.sin(d)*54; el(ex, ey, z+10, 15, 8.4, 9, '#e01a3c', gloss(), d+s*.3); [B(glow(2)).add(tr(ball(1.2, 6), ex+RNG.uniform(-10, 10), ey+RNG.uniform(-6, 6), z+18), '#ffb0c0') for _ in range(6)]
    # plaza: fuente de caramelo con burbuja y macizos
    for x, y, r in ((960, 2820, 44), (330, 2620, 40), (1080, 2170, 42), (640, 2360, 36)): flowerbed(circle(x, y, r), gz(x, y)+3, ['#ff6a9a', '#ffd84a', '#6ab8ff', '#fff'], .05, 5); curb(circle(x, y, r+6), 7, gz(x, y)-2, 9, ['#f0e4c8', '#e0d2b0'])
    for x, y, s, c in ((1040, 2700, 26, '#ff7ab0'), (1070, 2740, 18, '#ffd04a'), (170, 2700, 24, '#7ac8ff'), (180, 2440, 20, '#ff7ab0'), (1130, 2430, 22, '#c08aff')):   # flores altas como árboles
        z = gz(x, y); B(leaf(), True).add(tube([(x, y, z), (x+4, y-3, z+46)], 4, 8), '#3f8a3a'); [slab(shapely.affinity.rotate(shapely.affinity.translate(shapely.affinity.scale(circle(0, 0, s*.62, 18), 1.3, .72), x+4+s*.9, y-3), b, origin=(x+4, y-3), use_radians=True), z+44+i % 2, z+50+i % 2*3, mix(c, '#ffffff', .18*(i % 2)), cloth(), b=2.4) for i, b in enumerate(np.linspace(0, TAU, 9)[:-1])]; el(x+4, y-3, z+52, s*.42, s*.42, s*.3, '#ffe27a', cloth()); sol(x, y, 12)
# ---------------------------------------------------------------- maizal y espantapájaros
def maizal():
    seed(5); X, Y = [], []; q = irreg(shapely.affinity.scale(circle(*MAI, 330, 60), 1.0, .98), -20, 30, 3, 120).difference(unary_union([CAM.buffer(86), circle(MAI[0], MAI[1], 92), circle(330, 1840, 104), circle(640, 1240, 112), LineString([(560, 1590), (800, 1700)]).buffer(44), LineString([(560, 1590), (420, 1830)]).buffer(40)])).intersection(IN_.buffer(-14)); shapely.prepare(q)
    for u in np.arange(-420, 420, 30):
        for v in np.arange(-420, 420, 17): x, y = MAI[0]+u*.95-v*.3+RNG.uniform(-3, 3), MAI[1]+u*.3+v*.95+RNG.uniform(-3, 3); (X.append(x), Y.append(y)) if q.contains(Point(x, y)) else None
    matas(X, Y, 23, ['#4f8a2a', '#6fae38', '#8fc848', '#3c7424'], ['#ffd23f', '#f0b82a', '#ffe680'], k=8, kp=4, alto=1.5); x, y = MAI; z = gz(x, y); DATA['maiz'] = [x, y, 330]
    B(wood(), True).add(tube([(x, y, z), (x, y, z+50)], 7, 10), '#7a5230'); B(wood(), True).add(tube([(x-62, y+4, z+44), (x+62, y-4, z+44)], 5, 9), '#8a6038'); el(x, y+2, z+44, 23, 17, 15, '#3a6ab0', cloth()); [B(cloth(), True).add(tube([(x+s*14, y, z+46), (x+s*50, y-s*3, z+46)], 9, 12, 8), '#3a6ab0') for s in (-1, 1)]; [slab(sbox(x-14+k*11, y-10, x-8+k*11, y+14), z+56, z+59.5, ['#e8a03a', '#d8483a', '#5a9a4a'][k], cloth(), b=.6) for k in range(3)]
    for s in (-1, 1): [B(cloth()).add(tube([(x+s*50, y, z+45), (x+s*RNG.uniform(62, 74), y+RNG.uniform(-13, 13), z+RNG.uniform(36, 48))], 1.6, 5, .5), pick(['#f0d070', '#d8b450'])) for _ in range(13)]
    el(x, y-4, z+68, 15, 15, 14, '#e8c890', cloth()); [B(cloth()).add(tube([(x+math.cos(a)*12, y-4+math.sin(a)*12, z+66), (x+math.cos(a)*25, y-4+math.sin(a)*25, z+60)], 1.6, 5, .5), pick(['#f0d070', '#d8b450'])) for a in np.linspace(0, TAU, 26)[:-1]]; B(cloth(), True).add(tr(lathe([(24, 0), (25, 2), (14, 6), (10, 20), (.4, 32)], 26), x, y-5, z+76), '#4a5a34'); B(cloth(), True).add(tr(torus(13, 2, 24, 7), x, y-5, z+83), '#c8342a'); sol(x, y, 20)
    for i in range(7): a = RNG.uniform(0, TAU); d = RNG.uniform(56, 84); px, py = x+math.cos(a)*d, y+math.sin(a)*d; el(px, py, gz(px, py)+8, 13, 13, 10, ['#f08a2a', '#e87820'][i % 2], gloss()); B(leaf(), True).add(tube([(px, py, gz(px, py)+17), (px+4, py-3, gz(px, py)+24)], 2, 6, 1), '#3f7a2a')
# ---------------------------------------------------------------- leñador de hojalata y manzanos
def hojalata():
    seed(6); x, y = HOJ; casa(x-20, y+40, 150, 112, -.12, tejado=('#7a8a94', '#6a7a84', '#8a9aa4', '#5e6e78'), muro='#b88a58', ridge='#4e5e68'); z = 0
    for r in range(3): [(B(wood(), True).add(tr(tr(cyl(9, 60, 12, 1.4), tilt=('X', math.pi/2)), x+118+i*18+r*9, y+96, 9+r*15), pick(['#8a5a34', '#9a6a40', '#7a4c2a'])), slab(circle(0, 0, 1, 6), 0, 1, '#fff') if False else None) for i in range(5-r)]
    solcaja(x+154, y+66, 96, 64); B(wood(), True).add(tr(cyl(26, 24, 24, 2), x+90, y-54), '#8a5a34'); slab(circle(x+90, y-54, 24, 24), 23, 25, '#d8b078', wood(), b=.4); B(metal()).add(tr(tr(cbox(20, 5, 16, 1), tilt=('X', .5)), x+92, y-56, 24), '#d0dae0'); B(wood(), True).add(tube([(x+92, y-50, 34), (x+120, y-14, 30)], 2.8, 8), '#9a6a40'); sol(x+90, y-54, 26)
    def tin(): c = '#aebcc6'; m = metal(); [B(m, True).add(tr(cyl(8, 22, 16, 2), 0, q*10), c) for q in (-1, 1)]; B(m, True).add(tr(lathe([(15, 0), (18, 6), (18, 30), (12, 36)], 28), 0, 0, 18), c); [B(m, True).add(tube(cur([(0, q*18, 46), (10, q*30, 40), (24, q*(24-q*6), 38)]), 5, 10), c) for q in (-1, 1)]; B(wood(), True).add(tube([(26, -34, 38), (26, 30, 38)], 2.4, 8), '#9a6a40'); B(m).add(tr(cbox(20, 16, 4, 1), 30, 30, 37), '#e0e8ee'); B(m, True).add(tr(cyl(11, 20, 24, 2), 0, 0, 54), c); B(m, True).add(tr(lathe([(15, 0), (15, 2), (4, 20), (5, 24), (.4, 26)], 24), 0, 0, 74), '#94a4b0'); el(12, 0, 62, 5, 2.6, 2.6, c, m); slab(mover(simbolo('corazon'), 16, 0, -math.pi/2, .22), 45, 51, RJ, gloss(), b=1)
    grupo(tin, x+10, y-96, 0, -1.3, 1.25); sol(x+10, y-96, 26)
def manzano(x, y, r, v):
    copa(x, y, r, 'm', v, trunk='#6a4630')
def huerto():
    seed(7); x0, y0 = MAN
    for i, (u, v) in enumerate(((-330, -190), (-110, -230), (110, -170), (-250, 20), (-20, 10), (230, 20), (-360, 220), (40, 250), (250, 230))): x, y = x0+u+RNG.uniform(-16, 16), y0+v+RNG.uniform(-16, 16); manzano(x, y, RNG.uniform(78, 96), i % 2); [el(x+math.cos(a)*d, y+math.sin(a)*d, gz(x+math.cos(a)*d, y+math.sin(a)*d)+5, 5.4, 5.4, 5.4, pick(['#d8243a', '#e84a3a', '#b8182c']), gloss()) for a, d in ((RNG.uniform(0, TAU), RNG.uniform(30, 104)) for _ in range(11))]
    for x, y, a in ((1420, 2660, .3), (1780, 2720, -.4), (1540, 2400, .9)):
        def cesta(): B(cloth(), True).add(tr(lathe([(17, 0), (23, 16), (24, 20), (20, 20), (19, 12)], 28, False), 0, 0), '#b8823e'); [el(RNG.uniform(-11, 11), RNG.uniform(-11, 11), 19, 6, 6, 6, pick(['#d8243a', '#e84a3a', '#8ac83a']), gloss()) for _ in range(11)]; B(cloth(), True).add(tube(cur([(-22, 0, 18), (0, 0, 44), (22, 0, 18)]), 2.4, 8), '#9a6a30')
        grupo(cesta, x, y, gz(x, y), a); sol(x, y, 22)
    B(wood()).add(tr(cbox(10, 10, 4, 1), 0, 0, -50), '#fff'); [caja(*p) for p in ((1880, 2440, 34, .2), (1916, 2452, 30, .7), (1390, 2480, 32, .4))]
# ---------------------------------------------------------------- bosque embrujado
def pelado(x, y, s, a0):   # árbol seco con ramas como garras y cara en el tronco
    z = gz(x, y); c = ['#4a3a44', '#3c2e3a', '#5a4854']; B(wood(), True).add(tr(lathe([(s*.42, -4), (s*.26, 10), (s*.2, s*.6), (s*.1, s*.9)], 12), x, y, z), c[0]); [B(wood(), True).add(tube(cur([(x+math.cos(a)*s*.16, y+math.sin(a)*s*.16, z+8), (x+math.cos(a)*s*.44, y+math.sin(a)*s*.44, z+4), (x+math.cos(a+.3)*s*.7, y+math.sin(a+.3)*s*.7, z-3)]), s*.09, 8, 2), c[1]) for a in np.linspace(a0, a0+TAU, 7)[:-1]]
    for a in np.linspace(a0, a0+TAU, 7)[:-1]:
        a += RNG.uniform(-.2, .2); m = (x+math.cos(a)*s*.55, y+math.sin(a)*s*.55, z+s*.95); B(wood(), True).add(tube(cur([(x, y, z+s*.6), (x+math.cos(a)*s*.24, y+math.sin(a)*s*.24, z+s*.86), m]), s*.09, 9, s*.055), c[0]); [B(wood(), True).add(tube(cur([m, (m[0]+math.cos(a+b)*s*.3, m[1]+math.sin(a+b)*s*.3, m[2]+6), (m[0]+math.cos(a+b*1.6)*s*.52, m[1]+math.sin(a+b*1.6)*s*.52, m[2]-4)]), s*.05, 7, .8), c[2]) for b in (-.6, 0, .55)]
    sol(x, y, s*.3)
def bruja():
    seed(8); bx, by = BRU; K = ['#4a4458', '#3e384c', '#565066', '#353042']
    ringstones(bx, by, 172, 206, 40, -6, 9, K); ringstones(bx, by, 128, 170, 26, -6, 7, ['#5a5468', '#4e485c']); slab(circle(bx, by, 128, 60), -8, 2, '#2e2a3a', stone(), b=1)
    tower(bx, by-40, 74, 150, ['#3a2a5a', '#4a3670', '#2e2148', '#5a4484'], 120, st=K); sol(bx, by-40, 86)
    for s, h in ((-1, 90), (1, 110)): tower(bx+s*96, by+24, 34, h, ['#3a2a5a', '#4a3670', '#2e2148'], 70, st=K); sol(bx+s*96, by+24, 42)
    [B(glow(2.6)).add(tr(cbox(10, 5, 22, 1), bx+math.cos(a)*75, by-40+math.sin(a)*75, 96, rot=a+math.pi/2), '#9aff5a') for a in (.7, 1.57, 2.4)]; cauldx, cy = bx, by+112; B(metal(), True).add(tr(lathe([(20, 0), (36, 12), (38, 26), (32, 36), (35, 40), (29, 40), (28, 30)], 36, False), cauldx, cy), '#2a2832'); slab(circle(cauldx, cy, 29, 30), 28, 33, '#7aff3a', glow(1.7), b=1); [B(gloss(), True).add(tr(ball(RNG.uniform(3, 7), 12), cauldx+RNG.uniform(-18, 18), cy+RNG.uniform(-18, 18), 33), '#c8ff8a') for _ in range(9)]; sol(cauldx, cy, 38); luz(cauldx, cy, 220, '140,255,80', .28); lamp(cauldx, cy, 90, '#8aff4a', 12, 12); DATA['caldero'] = [cauldx, cy]
    [pelado(*p) for p in ((2330, 2560, 96, 0), (2440, 2820, 104, 1), (2960, 2440, 92, 2), (3010, 2720, 100, .6), (2620, 2960, 98, 1.6), (2740, 2270, 88, .3), (2240, 2790, 80, 2.2), (2560, 2370, 74, 1.1), (3010, 3010, 84, .2), (2270, 3010, 86, 1.4))]
    for x, y, r in ((2360, 2690, .3), (2880, 2350, -.5)):   # carteles que avisan
        def car(): B(wood(), True).add(tube([(0, 0, 0), (0, 0, 44)], 5, 9), '#5a4640'); B(wood()).add(tr(tr(cbox(96, 40, 6, 1.6), tilt=('X', .9)), 0, 6, 34), '#7a6250'); 
        grupo(car, x, y, gz(x, y), r); words('ATRÁS', x-2, y+10, 19, gz(x, y)+44, 4, '#2a1a20', rot=r); sol(x, y, 14)
    for _ in range(26):   # setas venenosas y calabazas
        a, d = RNG.uniform(0, TAU), RNG.uniform(240, 620); x, y = bx+math.cos(a)*d, by+math.sin(a)*d
        if not IN_.buffer(-30).contains(Point(x, y)) or CA_.contains(Point(x, y)) or any(math.hypot(x-p, y-q) < 100 for p, q in ALTS): continue
        z = gz(x, y); s = RNG.uniform(7, 13); B(cloth(), True).add(tr(cyl(s*.34, s, 10, 1), x, y, z), '#d8d0c0'); B(gloss(), True).add(tr(lathe([(s, 0), (s*.9, s*.4), (s*.4, s*.8), (.4, s*.86)], 18), x, y, z+s*.8), pick(['#8a3ab0', '#6a2a90', '#b04ac8'])); [B(glow(1.2), True).add(tr(ball(s*.13, 7), x+math.cos(b)*s*.5, y+math.sin(b)*s*.5, z+s*1.5), '#c8ff9a') for b in (0, 1.6, 3.2, 4.8)]
# ---------------------------------------------------------------- Ciudad Esmeralda
def ciudad():
    seed(9); x, y = CIU; [ringstones(x, y, r, r+40, int(r*TAU/52), -6, 7, [ES[2], '#2a9a68'] if i % 2 else ['#e8f4e4', '#d4e8d4'], b=1.6, m=gloss()) for i, r in enumerate(range(150, R_C-40, 42))]; slab(circle(x, y, 150, 60), -8, 1, '#e8f4e4', gloss(), b=1); slab(star(x, y, 148, 84, 16), -2, 3.4, '#2a9a68', gloss(), b=.8)
    G = [math.pi*.62, math.pi*.02, math.pi*1.12]; wm = cristal(ES[1], .22)   # puertas
    for i in range(48):
        a = i*TAU/48; m = a+TAU/96
        if min(abs((m-g+math.pi) % TAU-math.pi) for g in G) < .19: continue
        slab(sector(x, y, R_C-34, R_C+6, a+.006, a+TAU/48-.006, 4), -8, 62+4*(i % 2), ES[i % 3], wm, b=5); slab(sector(x, y, R_C-26, R_C-2, a+.012, a+TAU/48-.012, 4), 60, 68, OR, gold(), b=1.4); sol(x+math.cos(m)*(R_C-14), y+math.sin(m)*(R_C-14), 32)
    def aguja(px, py, r, h, c, n=8, choca=True, a=0): B(wm).add(tr(lathe([(r*1.1, 0), (r, 6), (r*.84, h*.72), (.4, h)], n), px, py, 0, rot=a), c); B(gold(), True).add(tr(torus(r*1.0, 2.4, 30, 7), px, py, 7), OR); B(gold(), True).add(tr(lathe([(3, 0), (4.6, 5), (.4, 22)], 10), px, py, h-6), OR); sol(px, py, r*1.05) if choca else None
    for g in G:
        for s in (-1, 1): aguja(x+math.cos(g+s*.21)*(R_C-14), y+math.sin(g+s*.21)*(R_C-14), 40, 190, ES[1]); luz(x+math.cos(g+s*.21)*(R_C-14), y+math.sin(g+s*.21)*(R_C-14), 150, '120,255,180', .12)
        ca, sa = math.cos(g), math.sin(g); rug(Polygon([(x+ca*r-sa*w, y+sa*r+ca*w) for r, w in ((190, -30), (R_C+20, -30), (R_C+20, 30), (190, 30))]), 7, '#1a8a58', OR, 5, 5)
    # palacio: racimo de agujas de cristal
    px, py = x, y-70; [aguja(px+math.cos(a)*d, py+math.sin(a)*d*.9, r, h, c, 8, True, a) for r, h, c, a, d in ((58, 330, ES[1], 0, 0), (36, 230, ES[3], .5, 74), (34, 210, ES[0], 1.5, 78), (38, 240, ES[1], 2.6, 74), (30, 190, ES[3], 3.7, 82), (36, 220, ES[0], 4.7, 80), (30, 200, ES[1], 5.6, 84), (20, 130, ES[3], 1.0, 112), (20, 120, ES[0], 2.05, 112), (18, 120, ES[1], 3.15, 116), (18, 130, ES[0], 4.2, 116), (18, 120, ES[3], 5.2, 116), (18, 120, ES[1], .05, 118))]; luz(px, py, 380, '110,255,175', .14); lamp(px, py, 260, '#7affb8', 14, 40); DATA['palacio'] = [px, py]
    for i in range(22):   # casas con cúpula verde
        a = .3+i*TAU/22; d = 386
        if min(abs((a-g+math.pi) % TAU-math.pi) for g in G) < .27 or any(math.hypot(x+math.cos(a)*d-p, y+math.sin(a)*d-q) < 120 for p, q in ALTS): continue
        hx, hy = x+math.cos(a)*d, y+math.sin(a)*d; B(gloss(), True).add(tr(lathe([(38, 0), (38, 34), (42, 37)], 30), hx, hy), '#e8f4e4'); B(gloss(), True).add(tr(lathe([(41, 0), (40, 12), (30, 30), (12, 42), (5, 54), (.4, 62)], 30), hx, hy, 36), ES[i % 4]); [B(gold(), True).add(tube(cur([(hx+math.cos(b)*41, hy+math.sin(b)*41, 38), (hx+math.cos(b)*30, hy+math.sin(b)*30, 67), (hx+math.cos(b)*6, hy+math.sin(b)*6, 90)]), 1.6, 6), OR) for b in np.linspace(0, TAU, 9)[:-1]]; B(gold(), True).add(tr(ball(5, 14), hx, hy, 99), OR); sol(hx, hy, 42)
    for i, a in enumerate((.72, 1.32, 2.55, 3.05, 4.3, 4.9, 5.6)):   # puestos del mercado y setos recortados
        q = (x+math.cos(a)*282, y+math.sin(a)*282); grupo(lambda: puesto(0, 0, 78, 44, 0, ('#1f9a62', '#f4f0dc')), *q, 0, a+math.pi/2) if False else puesto(*q, 78, 44, a-math.pi/2, ('#1f9a62', '#f4f0dc')) if min(math.hypot(q[0]-p, q[1]-r) for p, r in ALTS) > 125 else None
    for a in np.linspace(.12, TAU+.12, 13)[:-1]: q = (x+math.cos(a)*222, y+math.sin(a)*222); (poste(*q, 62, '#c8ffd8', '170,255,200', 110, OR) if min(math.hypot(q[0]-p, q[1]-r) for p, r in ALTS) > 100 else None)
    # globo a rayas amarrado en la puerta del camino (el que se eleva lo pone el juego)
    gx, gy = 1830, 1040; z = gz(gx, gy); B(cloth()).add(tr(cbox(46, 46, 30, 6), gx, gy, z), '#b8823e'); slab(rrect(gx-17, gy-17, gx+17, gy+17, 5), z+29, z+31, '#4a3020', wood(), b=.3); [B(cloth(), True).add(tr(ball(8, 12), gx+s*26, gy+t*26, z+12), '#d8c8a0') for s in (-1, 1) for t in (-1, 1)]; sol(gx, gy, 30); DATA['globo'] = [gx, gy]
# ---------------------------------------------------------------- vegetación
def flora():
    seed(10); no = unary_union([LAGO.buffer(40), CA_.buffer(12), circle(*CIU, R_C+60), circle(*ESP, 210), circle(*BRU, 230), circle(*HOJ, 200), circle(*MAI, 370), *[circle(x, y, 128) for x, y in ALTS], *[circle(x, y, r+46) for x, y, r in DATA['sol'] if r > 24]]); shapely.prepare(no); n = 0
    for x, y in dispersa(IN_.buffer(-60).intersection(SB), 120, 170, 5):
        k, e = kans(np.array([x]), np.array([y]))[0], emb(np.array([x]), np.array([y]))[0]
        if k > .2 or e > .3 or pop(np.array([x]), np.array([y]))[0] > .4 or no.contains(Point(x, y)): continue
        copa(x, y, RNG.uniform(62, 92), 'v', n % 2); n += 1
    for _ in range(170):   # orla de árboles del borde
        t = RNG.uniform(0, 4); s = t % 1*3200; o = RNG.uniform(-30, 74); x, y = ((s, o), (3200-o, s), (3200-s, 3200-o), (o, 3200-s))[int(t)]; k, e = kans(np.array([x]), np.array([y]))[0], emb(np.array([x]), np.array([y]))[0]; r = RNG.uniform(34, 58); bush(x, y, r, gz(x, y)-8, cols=('#3a3834', '#57534c', '#777268', '#98927f') if k > .5 else ('#1a1428', '#2c2240', '#43365c', '#5e4c7a') if e > .5 else ('#1f4d2b', '#2f7a3a', '#58a845', '#9fd564'), leafs=7, dens=.05); sol(max(6, min(3194, x)), max(6, min(3194, y)), r*.8)
    X, Y = NR.uniform(90, 3110, 60000), NR.uniform(90, 3110, 60000); q = (pop(X, Y) > .35+NR.random(60000)*.4) & (kans(X, Y) < .15) & libre(unary_union([CA_, circle(*CIU, R_C+30), *[circle(x, y, 86) for x, y in ALTS], circle(1830, 1040, 44)]), X, Y); X, Y = X[q][:5200], Y[q][:5200]; matas(X, Y, 13, ['#3f7a34', '#5a9a40', '#2f6428'], [RJ, '#f03a44', '#b8142c', '#ff5a4a'], k=4, kp=7, alto=1.3); [slab(circle(x, y, 2.6, 8), gz(x, y)+17, gz(x, y)+20, '#1a1218', gloss(), b=.4) for x, y in zip(X[::3], Y[::3])]
    X, Y = NR.uniform(90, 3110, 9000), NR.uniform(90, 3110, 9000); q = (pop(X, Y) < .1) & (kans(X, Y) < .1) & (emb(X, Y) < .1) & (fnoise(X, Y, .006, 44, 3) > .12) & libre(no, X, Y); matas(X[q][:1300], Y[q][:1300], 8, ['#3f7a34', '#6aae44'], ['#ffffff', '#ffd84a', '#8ab8ff', '#ff9ac8'], k=5, kp=5)
    rocas([(x, y, RNG.uniform(8, 20)) for x, y in dispersa(IN_.buffer(-60).intersection(SB).difference(no), 46, 200, 9)], ['#a8a294', '#968f82', '#bab4a4'])
def suelo_():
    PV = np.array([lin(c) for c in ('#5fae3e', '#8ccc50', '#3f8f38')]); no = unary_union([LAGO.buffer(6), CA_.buffer(-6), circle(*CIU, R_C+8), circle(*ESP, 188), circle(*BRU, 200), *[circle(x, y, 84) for x, y in ALTS]])
    def base(X, Y):
        n1, n2 = fnoise(X, Y, .0035, 1), fnoise(X, Y, .03, 2, 2); c = ramp(np.clip(.5+.7*n1+.3*n2, 0, 1), [(0, '#3f8f3a'), (.5, '#6cb646'), (1, '#a6d65a')]); k, e, p = (f(X, Y)[..., None] for f in (kans, emb, pop)); g = ramp(np.clip(.5+.6*n1+.7*n2, 0, 1), [(0, '#6a6457'), (.5, '#8c8574'), (1, '#aea68f')]); d = ramp(np.clip(.5+.6*n1+.6*n2, 0, 1), [(0, '#231b33'), (.5, '#3c3150'), (1, '#5a4c6e')]); c = c*(1-p*.4)+lin('#4a8a36')*p*.4; c = c*(1-k)+g*k; return c*(1-e)+d*e
    def cf(X, Y, Z): c = base(X, Y)*.74; m = sm(1-(shapely.distance(CAM, shapely.points(X, Y))-58)/40)[..., None]*.6; return c*(1-m)+lin('#a8803a')*m
    suelo(cf, 5); G = SB.difference(no); shapely.prepare(G); X, Y = pts_in(G, 700000); k = kans(X, Y); s = NR.random(len(X)) > k*.55; X, Y, k = X[s], Y[s], k[s]; hierba(X, Y, base(X, Y), (5, 11), 2.6, punta=1.25)
def laguna():
    seed(12); lago(LAGO, water('laguna', '#1a6a8a', '#6ad8d0', '#f0fff8', scale=2.2), 'estanque', z=-8, orilla=['#b8b0a0', '#a49c8c', '#c8c0b0'], corte=17, prof=24)
    for _ in range(26):
        a, d = RNG.uniform(0, TAU), RNG.uniform(60, 165); x, y = 2760+math.cos(a)*d*1.1, 1690+math.sin(a)*d*.78; s = RNG.uniform(10, 18)
        if LAGO.buffer(-18).contains(Point(x, y)): slab(circle(x, y, s, 22).difference(Polygon([(x, y), (x+s*2, y-s*.5), (x+s*2, y+s*.5)])), -5, -2.4, pick(['#3f9a4a', '#5ab85a', '#2f8044']), leaf(), b=.5); (flower(x-3, y, 1, 7, RNG.choice(['#ff9ac8', '#fff', '#ffd0e4'])) if RNG.random() < .5 else None)
    for i in range(6): slab(shapely.affinity.rotate(sbox(2560+i*17, 1706, 2574+i*17, 1748), -8, origin=(2560, 1727)), 6, 11, pick(['#a8743f', '#94642f', '#b98448']), wood(), b=1)
    for _ in range(60): p = LAGO.exterior.interpolate(RNG.random(), normalized=True); x, y = p.x+RNG.uniform(-6, 10), p.y+RNG.uniform(-6, 10); B(leaf(), True).add(tube([(x, y, 0), (x+RNG.uniform(-6, 6), y-6, 30)], 1.6, 6, .8), '#4a8a3a'); B(cloth(), True).add(tube([(x, y-6, 28), (x+1, y-9, 40)], 3, 8), '#7a4a28')
def cosas(): seed(11); [alt(x, y) for x, y in ALTS]
if __name__ == '__main__': correr('oz', [caminos, kansas, aldea, maizal, hojalata, huerto, bruja, ciudad, laguna, flora, cosas, suelo_])
