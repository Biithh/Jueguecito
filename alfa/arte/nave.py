"""Carguero «Albatros» (3200×3200, interior): puente con ventanal, criogenia, enfermería, bodega con grúa, camarotes, nido alienígena, huerto, muelle con el casco abierto y motores, unidos por un pasillo en H.
Lo transparente es espacio (ventanal y brecha): lo pinta js/148-nave.js. Diseño propio. python nave.py salida.png [escala] [muestras] [caja] · … piezas"""
from estrella import *
import gente as ge
mundo(3200, lambda X, Y: np.zeros(np.shape(X))); M.sol = dict(sun=1.35, elev=52, az=-128, warm=(.86, .93, 1), sky=(.42, .56, .7), skyk=.55, soft=5)
T, G = 34, 180; AMA, VER, MOR = '#e8b83a', '#7dff9a', '#b06aff'
SA = dict(crio=(40, 40, 1200, 770), puente=(1166, 40, 2034, 770), enfer=(2000, 40, 3160, 770), bodega=(40, 950, 1440, 2150), camar=(1760, 950, 3160, 1500), nido=(1760, 1466, 3160, 2150), huerto=(40, 2330, 1100, 3160), muelle=(1066, 2330, 2134, 3160), motor=(2100, 2330, 3160, 3160))
R = {k: sbox(*v) for k, v in SA.items()}; IN = {k: v.buffer(-T+4, join_style=2) for k, v in R.items()}
COL = dict(crio='#7ad0f0', puente='#4a8ae0', enfer='#5ad0a0', bodega='#e8a83a', camar='#e07a4a', nido='#a05ad8', huerto='#7ac04a', muelle='#e0e4ea', motor='#e0483a')
NOM = dict(crio='CRIOGENIA', puente='PUENTE', enfer='ENFERMERÍA', bodega='BODEGA', camar='CAMAROTES', nido='BODEGA 2', huerto='HUERTO', muelle='MUELLE', motor='MOTORES')
PU = [(620, 753, 1, G, 1), (1600, 753, 1, 280, 0), (2580, 753, 1, G, 1), (1183, 500, 0, G, 1), (2017, 500, 0, G, 1), (740, 967, 1, G, 1), (1423, 1600, 0, 300, 0), (740, 2133, 1, G, 1), (1777, 1230, 0, G, 1), (2760, 967, 1, G, 1), (1777, 1810, 0, G, 1), (2460, 2133, 1, G, 1), (2960, 1483, 1, G, 1), (570, 2347, 1, G, 1), (1083, 2750, 0, G, 1), (1600, 2347, 1, 280, 0), (2117, 2750, 0, G, 1), (2640, 2347, 1, G, 1)]
HUE = unary_union([sbox(x-g/2, y-60, x+g/2, y+60) if h else sbox(x-60, y-g/2, x+60, y+g/2) for x, y, h, g, _ in PU])
VENT = Polygon([(1270, -30), (1930, -30), (1860, 122), (1340, 122)]); BRE = irreg(Polygon([(1330, 3240), (1360, 3080), (1470, 2990), (1610, 2960), (1760, 3010), (1850, 3090), (1880, 3240)]), -26, 22, 7, 38); shapely.prepare(BRE)
TODO = sbox(0, 0, 3200, 3200); FUE = TODO.difference(unary_union([VENT, BRE])); MUR = unary_union([v.difference(v.buffer(-T, join_style=2)) for v in R.values()]).difference(HUE).difference(BRE.buffer(16))
def cab(P_, r=3, c='#1c2028', z=0): B(cloth(), True).add(tube(cur([(*p, z+r) for p in P_]), r, 8), c)
def cano(P_, r=9, c='#a8703a', z=20, ab=150):   # tubería con abrazaderas
    B(metal() if c != '#c8ccd2' else pint(), True).add(tube([(*p, z) for p in P_], r, 14), c); L = LineString(P_)
    for t in np.arange(ab/2, L.length, ab): p, q = L.interpolate(t), L.interpolate(min(t+2, L.length)); a = math.atan2(q.y-p.y, q.x-p.x); B(acero()).add(tr(cbox(8, r*2+9, z+r+2, 2), p.x, p.y, rot=a), '#3a424e')
def rejilla(x, y, w, d, c='#ffb45a', luzz=True): B(glow(.8)).add(tr(cbox(w-4, d-4, .6, .1), x, y, 1), mix(c, '#000000', .6)) if luzz else B(soil()).add(tr(cbox(w-4, d-4, .6, .1), x, y, 1), '#0a0d12'); [B(metal()).add(tr(cbox(w, 2.6, 2, .4), x, y-d/2+4+k*8, 1.4), '#5a6472') for k in range(int((d-4)/8)+1)]; [B(metal()).add(tr(cbox(3, d, 2.6, .5), x-w/2+q*w, y, 1.4), '#6c788a') for q in (0, .5, 1)]
def avisos(x0, y0, x1, y1, z=0, w=16):   # franja de peligro
    r = sbox(x0, y0, x1, y1); slab(r, z, z+.8, '#1c2028', pint(), .1); L = (x1-x0)+(y1-y0)
    for k in range(int(L/(w*2))+2): u = x0-(y1-y0)+k*w*2; p = Polygon([(u, y1), (u+w, y1), (u+w+(y1-y0), y0), (u+(y1-y0), y0)]) if x1-x0 > y1-y0 else Polygon([(x0, y0-(x1-x0)+k*w*2), (x0, y0-(x1-x0)+k*w*2+w), (x1, y0+k*w*2+w), (x1, y0+k*w*2)]); p = p.intersection(r); p.is_empty or slab(p, z+.6, z+1.4, AMA, pint(), .1)
def grieta(x, y, L, a, c='#14181e'): P_ = [(x, y)]; [P_.append(pol(*P_[-1], a+RNG.uniform(-.7, .7), L/6)) for _ in range(6)]; slab(LineString(P_).buffer(1.6), 0, .9, c, soil(), .1)
def mancha(x, y, r, c, sd): slab(irreg(circle(x, y, r, 18), -r*.3, r*.3, sd, r*.5), 0, .5, c, mat('aceite', .12, noise=.05, coat=.8), .1)
def taquilla(x, y, n, a=0, c='#5a7a9a'): grupo(lambda: [(B(pint()).add(tr(cbox(38, 40, 62, 2), (k-(n-1)/2)*40, 0), pick([c], .06)), B(pint()).add(tr(cbox(30, 30, 1, .3), (k-(n-1)/2)*40, 0, 62), mix(c, '#ffffff', .15)), B(metal()).add(tr(cbox(4, 3, 16, .6), (k-(n-1)/2)*40+11, 21, 28), '#c8ccd2')) for k in range(n)], x, y, 0, a); solcaja(x, y, 40*n, 42, a)
def pantalla(x, y, w, a, c=CIAN):   # monitor de pie inclinado hacia quien mira
    [RNG.uniform(4, 22) for k in range(int((w-20)/9))]; R_ = random.Random(int(x+y*3)); T_ = ['onda'] if w < 70 else ['texto', 'plano', 'barras'] if w > 160 else ['onda', 'texto']
    def en(): B(pint()).add(tr(cbox(w, 14, 40, 2), 0, 0), '#2a313c'); B(pint()).add(tr(cbox(w+4, 34, 6, 2), 0, 12, 36), '#39424f'); grupo(lambda: [lcd(0, (k-(len(T_)-1)/2)*(w-6)/len(T_), 24, (w-6)/len(T_)-8, 43, c if t != 'texto' else VER, t, R_) for k, t in enumerate(T_)], 0, 12, 0, math.pi/2)
    grupo(en, x, y, 0, a)
def baba(x, y, r, sd, c='#4a2a6a'): slab(irreg(circle(x, y, r, 26), -r*.34, r*.22, sd, r*.35), -1, 3, c, mat('resina', .28, noise=.35, nscale=3, bump=.7, bscale=9, coat=.7, ao=.7), 2.4)
def huevo(x, y, s=1, abierto=False):
    m = mat('huevo', .3, noise=.25, nscale=4, bump=.3, bscale=12, coat=.6, trans=.2); B(m, True).add(tr(lathe([(12*s, 0), (21*s, 9*s), (24*s, 22*s), (19*s, 38*s), (9*s, 48*s)]+([] if abierto else [(1, 50*s)]), 26, not abierto), x, y), '#9a6cc0'); a0 = RNG.uniform(0, 1)
    if abierto: B(glow(3), True).add(tr(cyl(10*s, 2, 20, .4), x, y, 30*s), '#58ffc8'); [B(m, True).add(tube(cur([(*pol(x, y, a, 9*s), 46*s), (*pol(x, y, a, 21*s), 54*s), (*pol(x, y, a, 33*s), 44*s)]), 6*s, 10, 1.4), '#b884d8') for a in np.arange(4)*TAU/4+a0]
    else: [B(m, True).add(tube(cur([(*pol(x, y, a, 23*s), 20*s), (*pol(x, y, a, 17*s), 41*s), (x, y, 51*s)]), 2.6*s, 8, 1.4), '#c89ae8') for a in np.arange(5)*TAU/5+a0]; B(glow(3), True).add(tr(ball(3.4*s, 10), x, y, 50*s), '#58ffc8')
    sol(x, y, 21*s); luz(x, y, 110*s, '90,255,200', .12); DATA.setdefault('huevos', []).append([round(x), round(y), round(s*24)])
def tentac(P_, r=10, c='#5a3a78', z=8): B(mat('resina', .28, noise=.35, nscale=3, bump=.7, bscale=9, coat=.7, ao=.7), True).add(tube(cur([(*p, z) for p in P_]), r, 12, 2), c)
def cont(x, y, a, c, n='', L=236, W=96, h=78, alto=0):   # contenedor de carga con nervios y número en el techo
    def en():
        B(pint()).add(tr(cbox(L, W, h, 3), 0, 0, alto), c); [B(pint()).add(tr(cbox(6, W-14, 3, 1), -L/2+18+k*14, 0, alto+h-.5), mix(c, '#ffffff', .1)) for k in range(int((L-30)/14)+1)]; [B(acero()).add(tr(cbox(16, 16, h+3, 2), a_*(L/2-6), b*(W/2-6), alto), '#39424f') for a_ in (-1, 1) for b in (-1, 1)]; [B(pint()).add(tr(cbox(L-8, 7, 4, 1.4), 0, b*(W/2-4), alto+h-1), mix(c, '#000000', .25)) for b in (-1, 1)]
        B(pint()).add(tr(cbox(78, 40, 3, .8), 0, 0, alto+h+1), mix(c, '#000000', .35)); n and words(n, 0, 0, 24, alto+h+4, .8, '#f0e8d8', NEG)
        if RNG.random() < .6: q = RNG.uniform(-L*.3, L*.3); slab(irreg(circle(q, W*.3, 14, 14), -5, 6, int(abs(x+y)), 8).intersection(sbox(-L/2, -W/2+4, L/2, W/2-4)), alto+h+2, alto+h+3, '#7a4a2a', soil(), .1)
    grupo(en, x, y, 0, a); alto or solcaja(x, y, L, W, a)
# ---------------------------------------------------------------- casco
def suelos():
    SIN_REJ.append(sbox(2620, 880, 2900, 960))
    slab(FUE, -60, -12, '#161a20', acero(), 2); PAS = TODO.difference(unary_union(list(R.values()))).difference(unary_union([VENT, BRE])).union(HUE.difference(unary_union(list(IN.values())))); shapely.prepare(PAS); placas(PAS, 64, ['#59636e', '#626d78', '#505963', '#6b7682'])
    placas(IN['crio'], 74, ['#b4c0c8', '#c0ccd4', '#a6b2ba']); placas(IN['puente'].difference(VENT.buffer(8)), 58, ['#4a5668', '#536074', '#424d5e']); placas(IN['enfer'], 58, ['#c4d0cc', '#d0dad6', '#b8c4c0']); placas(IN['bodega'], 100, ['#6f6a60', '#7a746a', '#645f56', '#827c70']); placas(IN['nido'], 80, ['#4a4652', '#534f5c', '#413d48']); placas(IN['huerto'], 70, ['#6a7466', '#747e6e', '#5e685a']); placas(IN['muelle'].difference(BRE), 92, ['#767e88', '#828a94', '#6b737d']); placas(IN['motor'], 66, ['#5a5250', '#645c58', '#4e4745'])
    x0, y0, x1, y1 = IN['camar'].bounds
    for y in np.arange(y0, y1, 26):
        x = x0-RNG.uniform(0, 100)
        while x < x1: e = x+RNG.uniform(90, 200); a, b = max(x0, x+.7), min(x1, e-.7); b-a > 5 and B(wood()).add(tr(cbox(b-a, 25, 8, 1), (a+b)/2, min(y+13, y1-12), -8), pick(['#8a6242', '#96704c', '#7c5638'], .06)); x = e
def mamparos():
    # casco exterior
    slab(sbox(-10, -10, 3210, 3210).difference(sbox(44, 44, 3156, 3156)).difference(unary_union([VENT.buffer(10), BRE.buffer(8)])), -20, 74, '#39424f', acero(), 4)
    for x, y, w, h in ((0, 0, 1290, 42), (1910, 0, 1290, 42), (0, 3158, 1340, 42), (1880, 3158, 1320, 42), (0, 0, 42, 3200), (3158, 0, 42, 3200), (1300, 0, 600, 130)): wall(x, y, w, h)
    for p in polys(MUR): shapely.prepare(p)
    slab(MUR, -10, 56, '#4a5462', acero(), 3); slab(MUR.buffer(-7), 55, 60, '#8a95a2', pint(), 1.4); slab(MUR.buffer(-14), 59, 62, '#5a6470', acero(), .8)
    for k, (x0, y0, x1, y1) in SA.items():
        for hor, a, b, c in ((1, x0, x1, y0), (1, x0, x1, y1-T), (0, y0, y1, x0), (0, y0, y1, x1-T)):
            L = LineString([(a, c+T/2), (b, c+T/2)] if hor else [(c+T/2, a), (c+T/2, b)]).difference(HUE).difference(BRE.buffer(16))
            for s in ([L] if L.geom_type == 'LineString' else L.geoms):
                (u, v), (u2, v2) = s.coords[0], s.coords[-1]; 
                if s.length < 12: continue
                if k == 'puente' and hor and c < 60: continue
                wall(*((u, c, u2-u, T) if hor else (c, v, T, v2-v)))
                for q in np.arange(60, s.length-30, 120): p = s.interpolate(q); B(acero()).add(tr(cbox(*((16, T+8) if hor else (T+8, 16)), 66, 3), p.x, p.y), '#6c7784'); B(glow(4), True).add(tr(cyl(3.4, 2, 10, .4), p.x, p.y, 66), COL[k])
    for x, y, h, g, d in PU:   # marcos, umbral y puertas
        for s in (-1, 1): X, Y = (x+s*(g/2+13), y) if h else (x, y+s*(g/2+13)); B(acero()).add(tr(cbox(*((30, 52) if h else (52, 30)), 74, 5), X, Y), '#7c8794'); avisos(*((X-11, Y-20, X+11, Y+20) if h else (X-20, Y-11, X+20, Y+11)), 74, 9); B(glow(6), True).add(tr(cyl(5, 4, 14, .8), X, Y, 75.4), VER); sol(X, Y, 24)
        r = sbox(x-g/2, y-17, x+g/2, y+17) if h else sbox(x-17, y-g/2, x+17, y+g/2); slab(r, -4, 1.4, '#2a313c', acero(), .4); [slab(sbox(x-g/2, y+q-2, x+g/2, y+q+2) if h else sbox(x+q-2, y-g/2, x+q+2, y+g/2), 1, 2.4, '#8a95a2', metal(), .3) for q in (-10, 10)]; luz(x, y, 170, '190,255,210', .04)
        if d: DATA.setdefault('puertas', []).append([round(x-g/2) if h else x-13, y-13 if h else round(y-g/2), g if h else 26, 26 if h else g])
def sello():
    x = y = 0; slab(circle(x, y, 148, 90), -5, 1.4, '#2a3444', pint(), .3); slab(circle(x, y, 142, 90).difference(circle(x, y, 135, 90)), 1, 2.4, AMA, pint(), .2); slab(circle(x, y, 100, 80).difference(circle(x, y, 96, 80)), 1, 2.4, '#d8dee6', pint(), .2)
    al = [(0, -14), (30, -34), (78, -40), (92, -24), (58, -18), (34, 0), (14, 16), (8, 40), (0, 52)]; slab(Polygon([(a, b) for a, b in al]+[(-a, b) for a, b in al[::-1]]).buffer(1), 1, 3, '#e8edf2', pint(), .4); el(x, y-22, 4, 8, 12, 5, '#f4f6f8'); B(pint()).add(tr(prism([(-4, 0), (4, 0), (0, -16)], 0, 3, .6), x, y-32, 2), NAR)
    letters('CARGUERO ALBATROS', x, y, 118, -math.pi/2, 20, 2, 1.4, pint(), '#f0e4c0', NEG, .152); letters('CUBIERTA TRES', x, y, 118, math.pi/2, 16, 2, 1.4, pint(), '#a8b4c4', NEG, .125, flip=True)
def pasillos():
    # líneas de color que llevan a cada sala
    for (y, L) in ((860, ['crio', 'puente', 'enfer', 'bodega', 'camar']), (2240, ['bodega', 'nido', 'huerto', 'muelle', 'motor'])):
        for i, k in enumerate(L): v = y-24+i*12; slab(sbox(120, v-2.6, 3080, v+2.6).difference(sbox(1330, 0, 1870, 3200)), 0, 1.2, mix(COL[k], '#8a8a8a', .25), pint(), .1)
    for x in (1500, 1700): slab(sbox(x-3, 1010, x+3, 2090), 0, 1.2, AMA, pint(), .1)
    for k, x, y, r in (('crio', 620, 806, 0), ('puente', 1600, 806, 0), ('enfer', 2580, 806, 0), ('bodega', 740, 918, 0), ('camar', 2760, 918, 0), ('bodega', 740, 2186, 0), ('nido', 2460, 2186, 0), ('huerto', 570, 2300, 0), ('muelle', 1600, 2296, 0), ('motor', 2640, 2300, 0)): words(NOM[k], x, y, 36, .4, 1, mix(COL[k], '#ffffff', .68 if k in ('puente', 'nido') else .4), NEG)
    # gran sello de la nave, en el cruce
    grupo(sello, 1600, 1600, 3.4)
    for y in range(1010, 2100, 118): (abs(y-1600) > 190) and [rejilla(1600, y, 130, 74, '#5ad0ff')]
    for x in list(range(180, 1400, 244))+list(range(1860, 3080, 244)):
        for y in (860, 2240): (abs(x-740) > 20) and rejilla(x, y+(0), 84, 46, '#ffb45a', RNG.random() < .6)
    # tuberías pegadas a las paredes del eje y de los pasillos
    for s, X in ((1, 1452), (-1, 1748)):
        for r0, r1 in (((960, 1430), (1770, 2140)) if s > 0 else ((960, 1120), (1340, 1700), (1920, 2140))): cano([(X, r0), (X, r1)], 9, '#a8703a', 26); cano([(X+s*17, r0+8), (X+s*17, r1-8)], 6, '#5a8a9a', 16, 170); wall(*((X-10, r0, 36, r1-r0) if s > 0 else (X-26, r0, 36, r1-r0)))
    for Y, (a, b) in ((784, (60, 500)), (784, (780, 1420)), (784, (1790, 2440)), (784, (2740, 3140)), (2316, (60, 450)), (2316, (700, 1420)), (2316, (1790, 2510)), (2316, (2770, 3140))): cano([(a, Y), (b, Y)], 8, '#8a949e', 24, 180); B(cloth(), True).add(tube([(a+10, Y-13 if Y > 1600 else Y+13, 10), (b-10, Y-13 if Y > 1600 else Y+13, 10)], 3, 8), '#c8482a')
    for x, y in ((1540, 1010), (1660, 2090), (150, 860), (3050, 2240), (3050, 860), (150, 2240)): lamp(x, y, 150, '#d8ecff', 16, 14); luz(x, y, 300, '200,226,255', .04)
    for x, y in ((420, 860), (1100, 860), (2100, 860), (2800, 860), (420, 2240), (1100, 2240), (2100, 2240), (2800, 2240), (1600, 1300), (1600, 1900), (1600, 1600)): lamp(x, y, 170, '#ffe2b8', 13, 14); luz(x, y, 280, '255,226,180', .04)
    # máquinas expendedoras, extintores y cajas olvidadas
    for x, y, a, c in ((1012, 928, 0, '#c8382a'), (2190, 930, 0, '#3a7ac8')): grupo(lambda: (B(pint()).add(tr(cbox(62, 40, 66, 4), 0, 0), c), B(glow(2)).add(tr(cbox(50, 6, 40, 1), 0, -20, 14), '#d8f4ff'), B(pint()).add(tr(cbox(50, 28, 2, .6), 0, 0, 66), mix(c, '#ffffff', .25))), x, y, 0, a); solcaja(x, y, 62, 40, a)
    for x, y in ((1480, 1450), (1730, 1390), (900, 2168), (2300, 932)): B(pint(), True).add(tr(lathe([(9, 0), (9, 26), (5, 32), (3, 38)], 18), x, y), '#d8302a'); B(soil(), True).add(tube(cur([(x, y, 36), (x+10, y+4, 30), (x+8, y+6, 10)]), 1.8, 7), '#16181c')
    for x, y, a, c in ((1690, 1130, .3, '#7a8a5a'), (1512, 1990, -.2, '#9a6a3a'), (3090, 910, 0, '#5a7a9a'), (90, 2196, .1, '#9a6a3a'), (92, 812, 0, '#7a8a5a')): cajon(x, y, 56, 46, a, c)
    for x, y, r, sd in ((1660, 1420, 26, 1), (1400, 870, 30, 2), (2320, 2250, 36, 3), (900, 850, 20, 4)): mancha(x, y, r, '#1a1c22', sd)
    for x, y, L, a in ((1820, 2230, 90, .2), (2050, 2190, 120, -.4), (260, 2260, 70, .6), (1560, 2050, 90, 1.2)): grieta(x, y, L, a)
def puente_():
    X = 1600; neonr(VENT.buffer(10).intersection(sbox(0, 0, 3200, 140)), CIAN, 4, 4, 60); slab(VENT.buffer(26).difference(VENT.buffer(2)).intersection(sbox(0, 0, 3200, 160)), -6, 62, '#39424f', acero(), 4); [slab(LineString([(X+a*.93, -10), (X+a*.76, 128)]).buffer(6), 40, 62, '#5a6678', acero(), 2) for a in (-170, 0, 170)]
    slab(Polygon([(1290, 150), (1910, 150), (1850, 300), (1350, 300)]).buffer(10), 0, 10, '#39424f', acero(), 3)
    for a, w in ((-200, 124), (-68, 124), (68, 124), (200, 124)): consola(X+a, 194-abs(a)*.02, math.pi/2+a*.0006, w, CIAN if abs(a) < 100 else NAR); silla(X+a, 244, -math.pi/2, '#3a5a8a')
    slab(circle(X, 450, 116, 80), 0, 12, '#5a6678', acero(), 4); slab(circle(X, 450, 100, 80), 11, 14, '#7a2a24', cloth(), 1); neonr(circle(X, 450, 108, 80), NAR, 3, 4, 12)
    def trono(): B(pint()).add(tr(cbox(56, 58, 20, 8), 0, 0, 8), '#2a313c'); B(cloth()).add(tr(cbox(44, 44, 8, 5), 4, 0, 27), '#a8542a'); B(pint()).add(tr(cbox(16, 60, 52, 7), -26, 0, 10), '#39424f'); B(cloth()).add(tr(cbox(10, 40, 14, 4), -20, 0, 48), '#c06a34'); [(B(pint()).add(tr(cbox(50, 13, 18, 4), 4, s*30, 24), '#39424f'), B(glow(4)).add(tr(cbox(16, 7, 1, .2), 16, s*30, 42), [CIAN, NAR][s > 0])) for s in (-1, 1)]
    grupo(trono, X, 450, 12, -math.pi/2); sol(X, 450, 36); DATA['holo'] = [[X, 340, 38]]; B(acero(), True).add(tr(lathe([(40, 0), (40, 16), (30, 26), (30, 32)], 30), X, 340), '#4a5464'); B(glow(5), True).add(tr(torus(30, 2.4, 40, 8), X, 340, 32), CIAN); sol(X, 340, 38); luz(X, 340, 200, '90,220,255', .16)
    for s in (-1, 1): pantalla(X+s*296, 654, 170, math.pi, [CIAN, NAR][s > 0]); solcaja(X+s*296, 654, 170, 30); consola(X+s*296, 580, -math.pi/2, 120, [NAR, CIAN][s > 0]); silla(X+s*296, 524, math.pi/2, '#8a4a2a'); [rejilla(X+s*250, y, 60, 60, '#5ad0ff') for y in (380,)]
    for s in (-1, 1): bidon(X+s*380, 176, '#5a6678', 17); lamp(X+s*260, 440, 160, '#cfe6ff', 14, 14); luz(X+s*260, 440, 300, '180,215,255', .04)
    slab(sbox(1470, 590, 1730, 720), 0, 1.2, '#39424f', cloth(), .3); words('ALBATROS', X, 655, 38, 1.2, 1, '#d8dee6', NEG); lamp(X, 620, 170, '#ffe2b8', 13, 14)
def criogenia():
    def capsula(x, y, a, e=0):   # e: 0 dormida, 1 abierta, 2 rota
        def en():
            B(pint()).add(tr(prism(rrect(-78, -38, 78, 38, 26), 0, 26, 5)), '#d4dce2'); slab(rrect(-66, -28, 66, 28, 22), 25, 27, '#9aa8b2', acero(), .8); B(pint()).add(tr(cbox(22, 64, 38, 5), -82, 0), '#5a6a7a'); [B(glow(4)).add(tr(cbox(4, 7, 1, .2), -84, -22+k*11, 38), [VER, CIAN, CIAN, CIAN, NAR][k] if e == 0 else ROJ) for k in range(5)]
            if e == 0: B(glow(1.1)).add(tr(prism(rrect(-62, -24, 62, 24, 20), 27, 28.4, .3)), '#2a7a9a'); el(-38, 0, 31, 10, 9, 5, RNG.choice(['#e6b48c', '#c98d63', '#f0c8a4', '#8a5a3c'])); el(-43, 0, 32, 8, 9.6, 4.6, RNG.choice(['#3a2a1c', '#c86a2a', '#1c1a22', '#d8c08a'])); el(4, 0, 30, 30, 15, 5, '#e8eef2'); el(42, 0, 30, 18, 11, 4, '#c8d4dc'); [slab(rrect(-62+q, -24, -58+q+w, 24, 2), 33, 33.6, '#c8f4ff', glow(.7), .1) for q, w in ((20, 0), (86, 3))]; B(metal(), True).add(tube([(-62, -26, 32), (50, -26, 32), (63, 0, 32), (50, 26, 32), (-62, 26, 32)], 2.6, 8), '#e8f0f4')
            else:
                slab(rrect(-60, -22, 60, 22, 18), 26, 27.6, '#1a2a34', cloth(), .3); inclina(lambda: (B(pint()).add(prism(rrect(-62, -14, 62, 14, 12), 0, 3, 1), '#9ad8ee'),), 0, -40, 40, .5) if e == 1 else [B(gloss()).add(tr(prism([(0, 0), (RNG.uniform(8, 16), RNG.uniform(-6, 6)), (RNG.uniform(2, 8), RNG.uniform(8, 14))], 0, 1.6, .3), RNG.uniform(-60, 80), RNG.uniform(-60, 60), 1 if k % 2 else 27, rot=RNG.uniform(0, 6)), '#aee6f8') for k in range(16)]
        grupo(en, x, y, 0, a); solcaja(x, y, 170, 76, a); luz(*pol(x, y, a, 0), 120, '110,220,255' if e == 0 else '255,90,80', .05 if e == 0 else .3); DATA.setdefault('capsulas', []).append([round(x), round(y), round(a, 2), e])
    for i, x in enumerate((180, 310, 440, 800, 930, 1060)): capsula(x, 178, math.pi/2, 1 if i == 3 else 0)
    for i, x in enumerate((180, 310, 440, 800, 930)): capsula(x, 630, -math.pi/2, {1: 1, 4: 2}.get(i, 0))
    for y, a, b in ((92, 110, 1120), (716, 110, 500), (716, 740, 1010)): cano([(a, y), (b, y)], 10, '#c8ccd2', 34, 130); cano([(a, y+(20 if y < 400 else -20)), (b, y+(20 if y < 400 else -20))], 5, '#5ab0d0', 16, 130)
    for x in (430, 830):   # tanque de nitrógeno con escarcha
        B(pint(), True).add(tr(lathe([(56, 0), (56, 40), (46, 58), (16, 66)], 44), x, 405), '#e4ebf0'); slab(circle(x, 405, 57, 60).difference(circle(x, 405, 50, 60)), 30, 34, '#5ab0d0', pint(), .6); B(metal(), True).add(tr(torus(14, 4, 26, 8), x, 405, 66), '#c8382a'); words('N₂', x, 405, 26, 67, .8, '#3a6a8a', NEG); sol(x, 405, 56); cano([(x, 350), (x, 300), (x-60, 300)], 7, '#5ab0d0', 14, 60)
    F2 = random.Random(5); B(pint()).add(tr(cbox(150, 74, 30, 6), 630, 405), '#c4ccd8'); B(pint()).add(tr(cbox(138, 24, 2, .8), 630, 427, 30), '#8a97a8'); grupo(lambda: (lcd(-10, 0, 36, 74, 33, CIAN, 'onda', F2), lcd(-10, 52, 36, 24, 33, VER, 'texto', F2), lcd(-10, -52, 36, 24, 33, NAR, 'barras', F2), teclado(22, 0, 50, 32, F2)), 630, 405, 0, math.pi/2); [B(glow(3), True).add(tr(cyl(2.4, 1.6, 12, .4), 572+q*7+(q > 4)*68, 427, 32), [ROJ, VER, CIAN, NAR][q % 4]) for q in range(10)]; solcaja(630, 405, 150, 74); luz(630, 405, 180, '90,220,255', .1)
    for k in range(120):   # (se conserva el sorteo para que el resto del mapa no se mueva)
        x, y = RNG.choice([pol(RNG.choice([430, 830]), 405, RNG.uniform(0, TAU), RNG.uniform(60, 170)), (RNG.uniform(110, 1130), RNG.choice([RNG.uniform(262, 300), RNG.uniform(520, 560)]))]); q = irreg(circle(x, y, RNG.uniform(5, 26), 14), -9, 9, k, 9).intersection(IN['crio']); RNG.uniform(0, .6) if q.geom_type == 'Polygon' else None
    F_ = random.Random(77); es = mat('escarcha', .5, noise=.2, bump=.6, bscale=30, coat=.4)   # escarcha: miles de agujitas de hielo, espesas junto a los tanques y ralas al alejarse
    hie = mat('placa_hielo', .16, noise=.12, nscale=5, bump=.5, bscale=16, coat=1)   # la helada de verdad: una placa que se ha ido corriendo por el suelo desde los tanques y las cápsulas, blanca en el filo y azulada dentro
    for i, (x, y, r, e) in enumerate([(430, 405, 104, 1), (830, 405, 112, 1), (180, 268, 46, .8), (440, 262, 52, .7), (930, 266, 50, .8), (310, 548, 48, .7), (800, 546, 54, .8), (1060, 262, 40, .8)]):
        g = irreg(shapely.affinity.scale(circle(x, y, r, 60), 1.15, e), -r*.34, r*.2, 60+i, 26).intersection(IN['crio']); 
        for q in polys(g): slab(q, .1, .9, '#dcecf4', es, .4); [slab(w, .3, 1.5, '#9cc6dc', hie, .5) for w in polys(q.buffer(-6))]; [slab(w, .5, 1.9, '#86b6d2', hie, .4) for w in polys(irreg(q.buffer(-r*.3), -6, 6, i, 14)) if w.area > 200]
    for k in range(5200):
        if k % 5 < 3: a, d = F_.uniform(0, TAU), 52+abs(F_.gauss(0, 46)); cx = F_.choice([430, 830]); d *= 1+.28*math.sin(a*3+cx)+.16*math.sin(a*7); x, y = cx+math.cos(a)*d, 405+math.sin(a)*d
        else: x = y = 0
        if k % 5 > 2:   # la otra mitad nace al pie de cada cápsula y se va deshaciendo
            X, s = F_.choice([(q, s) for s in (-1, 1) for q in ((180, 310, 440, 800, 930, 1060) if s < 0 else (180, 310, 440, 800, 930))]); a, d = F_.gauss(s*-math.pi/2, .75), 74+abs(F_.gauss(0, 34)); x, y = X+math.cos(a)*d*.8, (178 if s < 0 else 630)-s*0+math.sin(a)*d
        if not IN['crio'].contains(Point(x, y)) or float(gnoise(np.array([x]), np.array([y]), .014, 41, 4)[0]) < F_.uniform(-.34, .06): continue
        r = F_.uniform(.7, 2.1); a = F_.uniform(0, TAU); B(es).add(prism([(x+math.cos(a)*r*1.7, y+math.sin(a)*r*1.7), (x+math.cos(a+2)*r*.8, y+math.sin(a+2)*r*.8), (x-math.cos(a)*r*1.3, y-math.sin(a)*r*1.3), (x+math.cos(a-2)*r*.8, y+math.sin(a-2)*r*.8)], .2, .7+.0002*k, .05), mix('#f4fafd', '#b9d4e2', F_.uniform(0, .7)))
    mancha(980, 560, 40, '#3aa080', 9); [lamp(x, 400, 170, '#bfe8ff', 18, 16) for x in (230, 630, 1030)]; [luz(x, 400, 320, '170,226,255', .04) for x in (230, 630, 1030)]
def enfermeria():
    for i, x in enumerate((2160, 2330, 2500)):   # camas con biombo
        def en(): B(metal()).add(tr(cbox(74, 146, 16, 3), 0, 0), '#aab5c0'); B(cloth()).add(tr(cbox(66, 138, 12, 5), 0, 0, 16), '#f2f5f4'); B(cloth()).add(tr(cbox(50, 28, 9, 6), 0, -50, 26), '#ffffff'); B(cloth()).add(tr(cbox(70, 78, 5, 2.4), 0, 26, 26), ['#6ac0a8', '#7aa8d8', '#6ac0a8'][i]); B(cloth()).add(tr(cbox(70, 12, 6, 2), 0, -14, 27), '#f2f5f4'); B(metal(), True).add(tube([(44, -60, 0), (44, -60, 78)], 2, 8), '#c8d0d8'); el(44, -60, 74, 7, 7, 12, '#d8504a', gloss())
        grupo(en, x, 160, 0, 0); solcaja(x, 160, 76, 148); x < 2500 and (B(cloth(), True).add(tube([(x+85+math.sin(q*1.1)*4, 82+q*8, 34) for q in range(18)], 6, 8), '#8ad0c0'), wall(x+79, 82, 12, 140)); pantalla(x-20, 78, 50, 0, VER)
    def quiro():   # mesa de operaciones con brazos robot
        slab(circle(0, 0, 118, 80), 0, 5.4, '#a8c4bc', pint(), 1); slab(circle(0, 0, 112, 80).difference(circle(0, 0, 106, 80)), 5, 6.2, '#3a9a7a', pint(), .2); B(metal()).add(tr(cbox(150, 58, 34, 7), 0, 0), '#c8d0d8'); B(cloth()).add(tr(cbox(140, 48, 7, 4), 0, 0, 34), '#3f8a78'); B(pint(), True).add(tr(cyl(28, 20, 36, 4), 0, -92), '#e2e8ea')
        for s in (-1, 1): B(pint(), True).add(tube([(s*8, -88, 26), (s*52, -76, 66), (s*56, -26, 84), (s*22, -6, 64)], 8, 14, 4), '#f0f3f4'); [el(*p, 10, 10, 10, NAR) for p in ((s*52, -76, 66), (s*56, -26, 84))]; B(metal(), True).add(tube([(s*22, -6, 64), (s*14, 2, 46)], 2.4, 8, .8), '#8a949e')
    grupo(quiro, 2440, 470); solcaja(2440, 470, 152, 60); sol(2440, 378, 30); lamp(2440, 480, 130, '#f0fff8', 24, 16); luz(2440, 470, 260, '220,255,240', .03)
    slab(sbox(2690, 74, 3126, 736), 0, 1, '#4a6058', pint(), .2); neonr(sbox(2690, 74, 3126, 736), VER, 3, 2, 0)   # laboratorio de xenobiología
    for i, (x, y) in enumerate(((2790, 160), (2910, 160), (3030, 160), (3060, 300), (3060, 430))):
        B(acero(), True).add(tr(lathe([(48, 0), (48, 14), (41, 20)], 40), x, y), '#39424f'); B(glow(.9), True).add(tr(cyl(40, 34, 40, 3), x, y, 16), ['#1f8a5a', '#1f8a5a', '#1a6a8a', '#1f8a5a', '#6a2a8a'][i]); B(acero(), True).add(tr(torus(42, 5, 44, 8), x, y, 54), '#8a95a2'); [B(glow(3), True).add(tr(ball(RNG.uniform(1.4, 3.4), 8), *pol(x, y, RNG.uniform(0, 6), RNG.uniform(4, 32)), 51), '#c8ffe0') for _ in range(9)]; sol(x, y, 46); luz(x, y, 170, ['90,255,160', '90,255,160', '90,210,255', '90,255,160', '200,110,255'][i], .1); DATA.setdefault('tanques', []).append([x, y, i])
    B(pint()).add(tr(cbox(56, 230, 34, 4), 2760, 480), '#e2e8ea'); solcaja(2760, 480, 56, 230); [(B(gloss(), True).add(tr(lathe([(8, 0), (8.4, 2), (3.4, 14), (3.4, 19), (4.6, 20.4), (4.4, 21.6), (2.6, 21), (2.4, 12)], 20), 2748+RNG.uniform(-10, 22), 390+k*22, 34), c)) for k, c in enumerate(['#5ae0a0', '#e07ad0', '#f0c040', '#5ac0f0', '#e0584a', '#5ae0a0'])]; B(metal(), True).add(tube(cur([(2752, 556, 34), (2752, 556, 58), (2768, 548, 62)]), 5, 10), '#39424f'); B(cloth()).add(tr(cbox(30, 40, 2, .4), 2766, 530, 34, rot=.2), '#f4f0e0'); silla(2830, 470, math.pi, '#5a8a7a')
    def anillo(): B(pint()).add(tr(cbox(180, 46, 26, 6), 40, 0), '#d8e0e4'); B(pint(), True).add(tr(tr(torus(56, 20, 56, 16, 1), tilt=('Y', 1.57)), -10, 0, 48), '#eef2f4'); B(glow(4), True).add(tr(tr(torus(56, 3, 56, 8), tilt=('Y', 1.57)), 11, 0, 48), CIAN)
    grupo(anillo, 2170, 420, 0, 0); solcaja(2200, 420, 190, 60); sol(2160, 372, 24); sol(2160, 468, 24)
    taquilla(2160, 690, 5, 0, '#7ab8a8'); taquilla(2930, 690, 6, 0, '#7ab8a8'); [slab(unary_union([sbox(x-30, y-10, x+30, y+10), sbox(x-10, y-30, x+10, y+30)]), 0, 1.4, '#4ab08a', pint(), .2) for x, y in ((2580, 640),)]; [lamp(x, 330, 170, '#eafff6', 16, 16) for x in (2230, 2640)]; [luz(x, 330, 320, '215,255,240', .03) for x in (2230, 2640)]; lamp(2920, 380, 170, '#8affc0', 14, 16)
def sierpe(P, R, col, n=14):   # cuerpo de grosor variable a lo largo de P; col(u, v) da el color según el largo (0-1) y lo alto que mira la piel (-1 a 1)
    P = np.array(P, float); m = len(P); T = np.gradient(P, axis=0); T /= np.maximum(np.linalg.norm(T, axis=1, keepdims=True), 1e-6); V = []; C = []
    for i in range(m):
        u = np.cross(T[i], [0, 0, 1.]); u /= max(np.linalg.norm(u), 1e-6); w = np.cross(u, T[i]); r = R[i] if hasattr(R, '__len__') else R(i/(m-1))
        for k in range(n): a = k*TAU/n; V.append(P[i]+u*math.cos(a)*r+w*math.sin(a)*r*.8); C.append(col(i/(m-1), math.sin(a)))
    F = [[k*n+i, (k+1)*n+i, (k+1)*n+(i+1) % n, k*n+(i+1) % n] for k in range(m-1) for i in range(n)]; return (np.array(V), F+[list(range(n)), [(m-1)*n+n-1-i for i in range(n)]]), np.array(C)
def fundir(a, b, t): t = min(1, max(0, t)); return np.array(lin(a))*(1-t)+np.array(lin(b))*t
def especimenes():   # cinco tanques de líquido con hondura: una anguila abisal, un cefalópodo, una medusa, el tanque reventado y una cría acorazada
    bi = mat('bicho', .3, noise=.22, nscale=9, bump=.35, bscale=45, ao=.6, coat=.7, emit=.16); liq = mat('liquido', .1, noise=.1, nscale=5, ao=.3, coat=1, emit=.34)
    def tanque(x, y, c0, c1, c2, sd):   # líquido: oscuro contra la pared, encendido en el centro, con hebras de luz que se retuercen
        nr, na = 22, 84; V = [(x, y, 55)]; C = [lin(c2)]; F = []; q = random.Random(sd); f = [(q.randint(2, 5), q.uniform(2, 6), q.uniform(0, 6)) for _ in range(3)]
        for i in range(1, nr+1):
            r = i/nr
            for k in range(na): a = k*TAU/na; h = sum(math.sin(m_*a+w_*r*2.2+p_) for m_, w_, p_ in f)/3; g = r+h*.10; c = fundir(c2, c1, g*1.9) if g < .5 else fundir(c1, c0, (g-.5)*2.3); hz = math.exp(-(h/.055)**2)*(1-r)*.45; V.append((x+math.cos(a)*38*r, y+math.sin(a)*38*r, 55)); C.append(np.clip(np.array(c)+hz*np.array(lin(c2)), 0, 1))
        F = [[0, 1+k, 1+(k+1) % na] for k in range(na)]+[[1+(i-1)*na+k, 1+i*na+k, 1+i*na+(k+1) % na, 1+(i-1)*na+(k+1) % na] for i in range(1, nr) for k in range(na)]; B(liq, True).add((np.array(V), F), np.array(C))
        for _ in range(16): a, d, r = q.uniform(0, TAU), 34*math.sqrt(q.random()), q.uniform(.5, 1.7); B(gloss(), True).add(tr(ball(r, 10), x+math.cos(a)*d, y+math.sin(a)*d, 56), c2)
    def ojo(x, y, z, r, a, iris, ranura=True): B(gloss(), True).add(tr(ball(r, 16), x, y, z), iris); B(gloss(), True).add(tr((ball(1, 12)[0]*np.array([r*.26 if ranura else r*.5, r*.74 if ranura else r*.5, r*.4]), ball(1, 12)[1]), x, y, z+r*.78, rot=a), '#0a0c10'); B(glow(4), True).add(tr(ball(r*.17, 8), x-r*.3, y-r*.3, z+r*.98), '#ffffff')
    # anguila abisal
    x, y = 2790, 160; tanque(x, y, '#04251b', '#0f6a4a', '#4fe0a0', 1); N = 90; al = lambda t: .4+t*10.4; ra = lambda t: 5.5+20*t**.85; P = [(x+math.cos(al(t))*ra(t), y+math.sin(al(t))*ra(t), 57+2*t) for t in np.linspace(0, 1, N)]; gr = [1.0+4.6*min(1, t*1.5)-.6*max(0, t-.9)*10*.1 for t in np.linspace(0, 1, N)]
    for s, w in ((1, 4.6), (-1, 2.4)):   # aletas onduladas a los dos lados
        A = [(x+math.cos(al(t))*(ra(t)+s*gr[i]*.7), y+math.sin(al(t))*(ra(t)+s*gr[i]*.7)) for i, t in enumerate(np.linspace(0, 1, N))][8:80]; Z = [(x+math.cos(al(t))*(ra(t)+s*(gr[i]+w*(.7+.3*math.sin(i*1.25))*min(1, i/30))), y+math.sin(al(t))*(ra(t)+s*(gr[i]+w*(.7+.3*math.sin(i*1.25))*min(1, i/30)))) for i, t in enumerate(np.linspace(0, 1, N))][8:80]
        for k in range(len(A)-1): B(bi).add(prism([A[k], A[k+1], Z[k+1], Z[k]] if s > 0 else [Z[k], Z[k+1], A[k+1], A[k]], 55.6, 56.4, .05), fundir('#1d7a5c', '#7fe0b4', .5+.5*math.sin(k*1.25)))
    B(bi, True).add(*sierpe(P, gr, lambda u, v: fundir(fundir('#0d4a38', '#2fae80', .5+.5*math.sin(u*62)), '#d8ffe8', max(0, v-.72)*2.6))); hx, hy, _ = P[-1]; ha = al(1)+math.pi/2+.25; di = lambda f_, l: (hx+math.cos(ha)*f_-math.sin(ha)*l, hy+math.sin(ha)*f_+math.cos(ha)*l)
    B(bi, True).add(tr((ball(1, 20)[0]*np.array([8.6, 5.9, 4.4]), ball(1, 20)[1]), *di(4, 0), 59.5, rot=ha), '#1f8a66'); B(bi, True).add(tr((ball(1, 16)[0]*np.array([5.2, 3.7, 2.6]), ball(1, 16)[1]), *di(11, 0), 58.6, rot=ha), '#54c89c'); [ojo(*di(6.5, s*3.9), 62.4, 1.9, ha, '#ffc83a') for s in (-1, 1)]; [B(bi, True).add(tube([(*di(-1.5-k*1.9, s*3), 62.4-k*.4), (*di(-2.6-k*1.9, s*5.4), 60.4)], .5, 6), '#0a3a2c') for k in range(3) for s in (-1, 1)]; [B(gloss(), True).add(tr(lathe([(.55, 0), (.05, 2.4)], 6), *di(11.5+k*1.2, s*(3-k*.5)), 58.6, tilt=('Y', .9*s)), '#f4fff6') for k in range(3) for s in (-1, 1)]
    # cefalópodo
    x, y = 2910, 160; tanque(x, y, '#06281a', '#157a4e', '#62ecaa', 2); a0 = -2.1; q = random.Random(12); cx, cy = x+math.cos(a0)*9, y+math.sin(a0)*9; bx, by = x-math.cos(a0)*3, y-math.sin(a0)*3
    for k in range(8):
        a = a0+math.pi+(k-3.5)*.56; L = q.uniform(25, 31); gi = (1 if k % 2 else -1)*q.uniform(1.6, 2.6); p = [bx+math.cos(a)*5, by+math.sin(a)*5]; an = a; T_ = []
        for i in range(34): u = i/33; T_.append((p[0], p[1], 57.4-1.4*u+.8*math.sin(i*.5+k))); an += gi*(.02+.16*u*u); d_ = L/33*1.18; p = [p[0]+math.cos(an)*d_, p[1]+math.sin(an)*d_]; e = math.hypot(p[0]-x, p[1]-y); p = p if e < 34.5 else [x+(p[0]-x)*34.5/e, y+(p[1]-y)*34.5/e]
        B(bi, True).add(*sierpe(T_, lambda u: 3.6*(1-u)**.8+.55, lambda u, v: fundir(fundir('#c4563a', '#7a2430', u), '#ffc49a', max(0, v-.7)*2.2), 12)); [B(gloss(), True).add(tr(torus(.95*(1-i/36)+.2, .32, 10, 6), T_[i][0]-math.sin(a)*2.4*(1-i/33)*(1 if k % 2 else -1), T_[i][1]+math.cos(a)*2.4*(1-i/33)*(1 if k % 2 else -1), T_[i][2]+1.6*(1-i/33)), '#ffe4cc') for i in range(3, 30, 3)]
    B(bi, True).add(tr((ball(1, 26)[0]*np.array([15, 11.4, 8.5]), ball(1, 26)[1]), cx, cy, 60, rot=a0), '#c8583c'); B(bi, True).add(tr((ball(1, 20)[0]*np.array([8.6, 9.4, 6.5]), ball(1, 20)[1]), bx, by, 59.5, rot=a0), '#b84a36')
    for _ in range(30): t, r = q.uniform(0, TAU), math.sqrt(q.random())*.82; u_, v_ = math.cos(t)*r, math.sin(t)*r; z_ = 60+8.5*math.sqrt(1-r*r); e = q.uniform(.7, 1.9); B(gloss(), True).add(tr((ball(1, 10)[0]*np.array([e, e*.8, .45]), ball(1, 10)[1]), cx+math.cos(a0)*u_*15-math.sin(a0)*v_*11.4, cy+math.sin(a0)*u_*15+math.cos(a0)*v_*11.4, z_), q.choice(['#7a2430', '#ffb98a', '#8e2f34']))
    [ojo(bx-math.sin(a0)*s*7.6+math.cos(a0+math.pi)*2, by+math.cos(a0)*s*7.6+math.sin(a0+math.pi)*2, 64, 2.7, a0+math.pi/2, '#ffe07a') for s in (-1, 1)]
    # medusa
    x, y = 3030, 160; tanque(x, y, '#041a3a', '#0e4f86', '#58c4ff', 3); q = random.Random(5)
    for k in range(26):
        a = k*TAU/26+q.uniform(-.05, .05); L = q.uniform(9, 15); gi = q.uniform(-.5, .5); P = cur([(x+math.cos(a)*17, y+math.sin(a)*17, 56.5), (x+math.cos(a+gi*.3)*(18+L*.4), y+math.sin(a+gi*.3)*(18+L*.4), 56.2), (x+math.cos(a+gi*.1)*(18+L*.75), y+math.sin(a+gi*.1)*(18+L*.75), 56), (x+math.cos(a+gi*.5)*(19+L), y+math.sin(a+gi*.5)*(19+L), 55.6)], 2); B(bi, True).add(*sierpe(P, lambda u: .85*(1-u)+.22, lambda u, v: fundir('#ffd6f4', '#7aa8ff', u), 7))
    nr, na = 16, 144; V = []; C = []
    for i in range(nr+1):
        r = i/nr
        for k in range(na): a = k*TAU/na; lo = abs(math.sin(a*8)); R_ = 21*r*(1-.10*(1-lo)*r**3); V.append((x+math.cos(a)*R_, y+math.sin(a)*R_, 57+9*math.sqrt(max(0, 1-r**2.4))*(1-.10*(1-lo)*r))); ra_ = math.exp(-(math.sin(a*8)/.16)**2)*(.25+.75*r); c = fundir('#e8f6ff', '#5a86e8', r*1.15); c = fundir('#5a86e8', '#c890f0', (r-.8)*5) if r > .8 else c; C.append(np.clip(c*(1-.45*ra_), 0, 1))
    B(bi, True).add((np.array(V), [[i*na+k, (i+1)*na+k, (i+1)*na+(k+1) % na, i*na+(k+1) % na] for i in range(nr) for k in range(na)]), np.array(C))
    for k in range(4): a = k*TAU/4+.4; g_ = torus(3.1, 1.05, 24, 8); B(glow(1.5), True).add(tr((g_[0]*np.array([1, 1.25, 1]), g_[1]), x+math.cos(a)*6.6, y+math.sin(a)*6.6, 65, rot=a), '#ff8ad8')
    # el tanque reventado: vacío, con un resto de líquido, el sensor colgando y los dientes de cristal
    x, y = 3060, 300; q = random.Random(9); slab(Point(x, y).buffer(38, 40), 54, 55, '#0b1613', pint(), .1); [B(metal(), True).add(tr(torus(r, .8, 60, 6), x, y, 55), '#263430') for r in (30, 20, 10)]; slab(irreg(Point(x+8, y+9).buffer(17), -4, 4, 3, 8, 2), 55, 55.8, '#23c070', liq, .4); slab(irreg(Point(x+10, y+10).buffer(9), -2, 2, 3, 6, 2), 55.6, 56.2, '#7af0b0', liq, .3); vi = mat('cristal', .06, noise=0, ao=.2, coat=1, spec=1); cb = pint()
    B(cb, True).add(tube(cur([(x-34, y-10, 57), (x-20, y-16, 60), (x-10, y-4, 57), (x-2, y-8, 56)]), 1.5, 8), '#d8a02a'); B(cb, True).add(tube(cur([(x-33, y-16, 57), (x-22, y-24, 60), (x-8, y-19, 57), (x+3, y-22, 56)]), 1.2, 8), '#c8443a'); B(glow(5), True).add(tr(ball(1.5, 10), x-1, y-8, 57), '#ffd060'); k = 0; a = .15
    while a < TAU-.05:
        w = q.choice([.13, .22, .3, .55, .7]); l = q.uniform(4, 9)+w*q.uniform(4, 22) if not .1 < a < .9 else q.uniform(1, 3); m_ = a+w*q.uniform(-.2, 1.2); p0, p1 = (x+math.cos(a)*38, y+math.sin(a)*38), (x+math.cos(a+w)*38, y+math.sin(a+w)*38); p2 = (x+math.cos(m_)*(38-l), y+math.sin(m_)*(38-l)); z = 57.5; c = q.choice(['#4a8a78', '#5fa390', '#3a7264']); B(vi).add((np.array([(*p0, z), (*p1, z), (*p2, z+2.4)]), [[0, 1, 2]] if (p1[0]-p0[0])*(p2[1]-p0[1])-(p1[1]-p0[1])*(p2[0]-p0[0]) > 0 else [[0, 2, 1]]), c); [B(vi, True).add(tube([(*p_, z+.2), (*p2, z+2.6)], .55, 6, .4), '#d8fff0') for p_ in (p0, p1)]; a += w+(q.uniform(.1, .35) if q.random() < .4 else 0)
    for _ in range(9): X, Y = x+q.uniform(-58, -30), y+q.uniform(-6, 44); e = q.uniform(2.5, 6); an = q.uniform(0, 6); math.hypot(X-x, Y-y) > 50 and B(vi).add(prism([(X+math.cos(an+t)*e*k_, Y+math.sin(an+t)*e*k_) for t, k_ in ((0, 1), (2, .6), (4, .8))], 3, 4.2, .2), '#a8e8d0')
    # cría acorazada, a medio enroscar
    x, y = 3060, 430; tanque(x, y, '#1d0730', '#5a1f86', '#d084ff', 5); K = 11; eje_ = [(x+math.cos(a)*15-2, y+math.sin(a)*17) for a in np.linspace(3.9, 0.35, K)]
    for k in range(K):
        p, n_ = eje_[k], eje_[min(K-1, k+1)]; pr_ = eje_[max(0, k-1)]; an = math.atan2(n_[1]-pr_[1], n_[0]-pr_[0]); w = 10.8*math.sin(math.pi*(.22+.70*(k+.6)/K))**.8; c = fundir('#3c2a6a', '#8a5ac8', k/K)
        for s in (-1, 1): L = w*.9+5.5; f_ = -.5; B(bi, True).add(*sierpe(cur([(p[0]-math.sin(an)*s*w*.6, p[1]+math.cos(an)*s*w*.6, 57), (p[0]-math.sin(an)*s*L+math.cos(an)*1.5, p[1]+math.cos(an)*s*L+math.sin(an)*1.5, 57.6), (p[0]-math.sin(an)*s*(L+3)+math.cos(an)*-4, p[1]+math.cos(an)*s*(L+3)+math.sin(an)*-4, 55.8)], 2), lambda u: 1.05*(1-u)+.25, lambda u, v: fundir('#c8a0f8', '#ffe0ff', u), 7))
        B(bi, True).add(tr((ball(1, 24)[0]*np.array([4.9, w, 5.6]), ball(1, 24)[1]), *p, 58+k*.12, rot=an), c); B(glow(1.6), True).add(tr((ball(1, 10)[0]*np.array([.75, w*.55, .6]), ball(1, 10)[1]), p[0]+math.cos(an)*2.6, p[1]+math.sin(an)*2.6, 62.4+k*.12, rot=an), '#ff8af0')
    p, an = eje_[-1], math.atan2(eje_[-1][1]-eje_[-2][1], eje_[-1][0]-eje_[-2][0]); hd = lambda f_, l: (p[0]+math.cos(an)*f_-math.sin(an)*l, p[1]+math.sin(an)*f_+math.cos(an)*l); B(bi, True).add(tr((ball(1, 22)[0]*np.array([6.6, 7.6, 5.4]), ball(1, 22)[1]), *hd(4, 0), 60, rot=an), '#a878e0'); [ojo(*hd(6.4, s*4.4), 63.4, 1.9, an, '#aaffee', False) for s in (-1, 1)]; [ojo(*hd(8.6, s*1.7), 62.6, .95, an, '#aaffee', False) for s in (-1, 1)]; [B(bi, True).add(*sierpe(cur([(*hd(8, s*3), 61), (*hd(13, s*8), 63), (*hd(12, s*13), 61)], 2), lambda u: .8*(1-u)+.2, lambda u, v: fundir('#c8a0f8', '#ffe0ff', u), 7)) for s in (-1, 1)]
def labo():   # laboratorio de xenobiología: baldosa hexagonal, círculo de contención, especímenes en los tanques, mangueras al muro y el rastro de algo que se ha escapado
    seed(733); R0 = sbox(2700, 84, 3116, 726); pt, gl, me = pint(), gloss(), metal(); r = 21; dx = r*math.sqrt(3); ZC = Point(2928, 452)
    for j in range(24):   # baldosas
        for i in range(15):
            x, y = 2700+i*dx+(j % 2)*dx/2, 84+j*r*1.5; h = Polygon([pol(x, y, q*TAU/6+math.pi/6, r-1.1) for q in range(6)]).intersection(R0).difference(ZC.buffer(86))
            for p in polys(h): p.area > 30 and B(pt).add(prism(p, .4, 2.6, .5), pick(['#5b7f72', '#52756a', '#648a7c', '#4b6c62'], .05))
    # círculo de contención: franja de aviso, foso de luz y emblema de peligro biológico
    slab(ZC.buffer(85, 40), .4, 2.4, '#27343a', pt, .3)
    for k in range(24): B(pt).add(prism(sector(2928, 452, 72, 83, k*TAU/24, (k+.5)*TAU/24, 6), 2, 3.4, .3), '#e8b22e')
    B(glow(3.4), True).add(tr(torus(66, 1.8, 80, 8), 2928, 452, 3), '#5affa0'); slab(ZC.buffer(62, 40), 2, 3.4, '#3d534e', pt, .3); L_ = []
    for k in range(3):   # tres medias lunas que se abrazan
        a = k*TAU/3-math.pi/2; c = Point(*pol(2928, 452, a, 25)).buffer(24, 30).difference(Point(*pol(2928, 452, a, 34)).buffer(18.5, 30)); L_.append(c)
    em = unary_union(L_).union(Point(2928, 452).buffer(17, 24).difference(Point(2928, 452).buffer(12, 24))).difference(unary_union([LineString([(2928, 452), pol(2928, 452, k*TAU/3-math.pi/2, 60)]).buffer(2.6) for k in range(3)]+[Point(2928, 452).buffer(5.4)])); slab(em, 3, 4.6, '#e8b22e', pt, .3)
    especimenes(); V = [(2790, 160), (2910, 160), (3030, 160), (3060, 300), (3060, 430)]
    # mangueras de los tanques al muro y un colector
    for x, y in V[:3]: B(me, True).add(tube(cur([(x, y-44, 20), (x+4, y-62, 14), (x, 80, 22)]), 5, 10), '#39424f'); B(me, True).add(tr(torus(7, 2, 16, 8), x, 88, 22), '#d8a02a')
    for x, y in V[3:]: B(me, True).add(tube(cur([(x+44, y, 20), (x+56, y+5, 14), (3122, y, 22)]), 5, 10), '#39424f')
    B(me, True).add(tube(cur([(3020, 330, 7), (2990, 300, 5), (2920, 250, 5), (2850, 262, 5), (2790, 330, 5), (2782, 366, 12)]), 4.2, 10), '#2c3640'); [B(me, True).add(tr(cyl(5.4, 4, 14, .8), a, b, 4), '#d8a02a') for a, b in ((2920, 250), (2850, 262))]
    # el que falta: charco, gotas, un rastro de ventosas y la rejilla forzada por la que se fue
    Lm = mat('limo', .08, noise=.05, coat=1, emit=.35); slab(irreg(Point(3010, 322).buffer(20), -5, 5, 3, 9, 3), 2.4, 5.2, '#4fe08a', Lm, 1.6)
    PT = cur([(3006, 330), (2990, 378), (3006, 540), (2976, 600), (2900, 622), (2822, 640)], 3); D_ = LineString([(p[0], p[1]) for p in PT])
    for k in range(int(D_.length/13)): p = D_.interpolate(k*13); s_ = 1 if k % 2 else -1; p2 = D_.interpolate(k*13+2); an = math.atan2(p2.y-p.y, p2.x-p.x); q = 1-.55*k*13/D_.length; X, Y = p.x-math.sin(an)*s_*7, p.y+math.cos(an)*s_*7; [B(Lm, True).add(tr((g_[0]*np.array([1.12, .9, 1]), g_[1]), X, Y, 2.8, rot=an+s_*.5), '#4fe08a') for g_ in (torus(4.4*q+.8, 1.15*q+.35, 18, 7, .8), ball(1.5*q+.4, 8, True))]; k % 5 == 2 and B(Lm, True).add(tube(cur([(X, Y, 2.6), (X-math.cos(an)*9*q, Y-math.sin(an)*9*q+1, 2.5), (X-math.cos(an)*17*q, Y-math.sin(an)*17*q-1, 2.3)]), 1.5*q, 6, .3), '#3fc878')
    slab(rrect(2756, 634, 2826, 676, 4), 1.4, 3.4, '#10181c', pt, .3); B(me, True).add(tube([(2762, 638, 3), (2768, 656, 7), (2760, 672, 3)], 1.8, 8), '#5a6672'); [slab(LineString([(2758, y), (2824, y)]).buffer(.8), 3, 3.8, '#1f2c33', pt, .1) for y in (646, 660)]; grupo(lambda: [B(me).add(tr(cbox(62, 4, 5, .8), 0, q, 0), '#7a8692') for q in (-17, 17)]+[B(me).add(tr(cbox(3.6, 34, 5, .8), q*9-27, 0, 0), '#7a8692') for q in range(7)], 2768, 700, 3, -.32); B(Lm, True).add(tr((ball(1, 14, True)[0]*np.array([9, 6, 4]), ball(1, 14, True)[1]), 2816, 642, 2.6), '#4fe08a')
    # en la mesa: placas de cultivo, gradilla y notas; en el suelo, papeles que nadie recogió
    for k, c in enumerate(('#e8f4e0', '#f4dce8', '#dceaf8')): X, Y = 2746+(k % 2)*4, 384+k*20; B(gl, True).add(tr(cyl(8, 3, 24, .8), X, Y, 34), c); [B(gl, True).add(tr(ball(RNG.uniform(1, 2.2), 6), X+RNG.uniform(-4, 4), Y+RNG.uniform(-4, 4), 37), ['#5aa860', '#c84a8a', '#3a7ac8'][k]) for _ in range(6)]
    B(me).add(tr(cbox(16, 44, 9, 1.2), 2774, 512, 34), '#8a95a2'); [B(glow(1.4), True).add(tr(cyl(2.8, 9, 10, .8), 2770+a*8, 496+b*8, 40), ['#5affa0', '#5ad0ff', '#d88aff'][(a+b) % 3]) for a in (0, 1) for b in range(5)]
    for x, y, r_ in ((2874, 556, .4), (2860, 372, -.5), (2888, 330, 1.1)): B(cloth()).add(tr(cbox(24, 32, .7, .1), x, y, 2.6, rot=r_), '#e8e6da'); [B(cloth()).add(tr(tr(cbox(15, 1.6, .5, .1), 0, -9+q*6, 0), x, y, 3.2, rot=r_), '#7a8a94') for q in range(4)]
def bodega():
    x0, y0, x1, y1 = IN['bodega'].bounds
    for i, (x, y) in enumerate(((290, 1130), (290, 1970), (1190, 1130), (1190, 1970))):   # bahías numeradas
        r = sbox(x-190, y-130, x+190, y+130); slab(r.difference(r.buffer(-6)), 0, 1.4, AMA, pint(), .2)
    [words(str(i+1), x, y, 74, .6, 1, AMA, NEG) for i, (x, y) in enumerate(((500, 1330), (500, 1780), (960, 1330), (960, 1780)))]
    TON = ['#c8542a', '#3a6a9a', '#d8a03a', '#4a7a5a', '#8a3a3a', '#7a8490']
    for x, y, a, c, n, al in ((250, 1090, 0, 0, 'AL-07', 0), (250, 1196, 0, 1, 'AL-12', 0), (300, 1140, .06, 2, 'AL-31', 78), (1210, 1090, 0, 3, 'AL-22', 0), (1180, 1200, .05, 4, 'AL-19', 0), (240, 1920, 0, 5, 'AL-03', 0), (250, 2026, -.04, 0, 'AL-44', 0), (1200, 1910, 0, 1, 'AL-08', 0), (1210, 2016, 0, 2, 'AL-50', 0), (1170, 1960, -.08, 3, 'AL-27', 78), (170, 1560, math.pi/2, 3, 'AL-15', 0), (284, 1570, math.pi/2, 4, 'AL-61', 0)): cont(x, y, a, TON[c], n, alto=al)
    slab(rrect(560, 1370, 920, 1730, 20), 0, 3, '#39424f', acero(), 1.4); [avisos(*q, 2) for q in ((570, 1380, 910, 1396), (570, 1704, 910, 1720), (570, 1396, 586, 1704), (894, 1396, 910, 1704))]; slab(sbox(738, 1398, 742, 1702), 2, 4, '#10141a', soil(), .3); [slab(rrect(600+k*150, 1420, 720+k*150+10, 1680, 10), 2.6, 5, '#59636e', acero(), 1.2) for k in range(2)]; [slab(LineString([(620+k*150, 1440+q*44), (706+k*150, 1440+q*44)]).buffer(5), 4.6, 7, '#6b7682', acero(), 1) for k in range(2) for q in range(6)]   # gran compuerta de carga del suelo
    for X in (120, 1360): [B(acero()).add(tr(cbox(20, 20, 8, 2), X, y), '#d8a03a') for y in range(1010, 2110, 90) if abs(y-1600) > 160 or X < 500]
    def carretilla(): B(pint()).add(tr(cbox(74, 52, 26, 6), -6, 0, 8), AMA); B(pint()).add(tr(cbox(22, 50, 34, 6), -36, 0, 8), '#39424f'); B(cloth()).add(tr(cbox(22, 26, 10, 4), -8, 0, 34), '#2a2e36'); [B(metal(), True).add(tube([(-24, s*22, 34), (-22, s*22, 74), (18, s*22, 74), (26, s*22, 34)], 2.6, 8), '#39424f') for s in (-1, 1)]; [B(metal()).add(tr(cbox(70, 9, 4, 1), 66, s*14, 3), '#8a949e') for s in (-1, 1)]; B(acero()).add(tr(cbox(8, 46, 66, 2), 34, 0, 2), '#39424f'); [B(soil(), True).add(tr(tr(cyl(12, 10, 20, 2), tilt=('X', 1.57)), a, s*28+5, 12), '#16181c') for a in (-28, 20) for s in (-1, 1)]; B(glow(6), True).add(tr(cyl(4, 5, 12, 1), -30, 0, 44), NAR)
    grupo(carretilla, 1030, 1470, 0, 2.5, 1.1); solcaja(1022, 1476, 92, 58, 2.5); luz(1050, 1450, 90, '255,150,50', .5)
    def pale(c, n):
        [B(wood()).add(tr(cbox(12, 92, 4, .8), -42+k*17, 0, 8), '#a8784a') for k in range(6)]; [B(wood()).add(tr(cbox(100, 9, 8, .8), 0, q), '#8a5e36') for q in (-38, 0, 38)]
        for i in range(n): B(pint() if c else wood()).add(tr(cbox(40, 38, 30+(i % 2)*10, 2.4), -23+(i % 2)*46, -22+(i//2)*44, 12, rot=RNG.uniform(-.06, .06)), pick([c or '#b8854f']))
    for x, y, a, c, n in ((420, 1390, .2, None, 4), (420, 1720, -.1, '#5a8a7a', 3), (1110, 1700, .4, None, 4), (650, 1090, 0, '#8a6aa8', 4), (860, 1240, .3, None, 2), (900, 2030, 0, '#b85a3a', 4), (560, 1960, -.2, None, 3)): grupo(lambda: pale(c, n), x, y, 0, a); solcaja(x, y, 100, 92, a)
    for x, y, c in ((880, 1110, '#d8482a'), (925, 1130, '#d8482a'), (890, 1152, '#3a7a9a'), (630, 2050, '#3a7a9a'), (590, 2076, '#d8a03a'), (1330, 1420, '#d8482a'), (1330, 1790, '#5a8a5a'), (1290, 1810, '#d8a03a')): bidon(x, y, c, 20)
    [cab([(1330, 1300+k*2), (1240, 1330+k*8), (1290, 1390), (1180, 1370+k*6)], 2.6, '#c8a45a') for k in range(2)]; [B(cloth(), True).add(tr(torus(24-k*5, 3, 32, 8), 700, 1240, 3+k*3), '#c8a45a') for k in range(3)]
    for x, y, r, sd in ((820, 1330, 40, 11), (520, 1850, 34, 12), (1080, 1560, 26, 13)): mancha(x, y, r, '#20222a', sd)
    [lamp(x, y, 210, '#ffd9a0', 26, 20) for x in (420, 740, 1060) for y in (1300, 1840)]; [luz(x, y, 360, '255,214,160', .04) for x in (420, 1060) for y in (1300, 1840)]; luz(740, 1550, 300, '255,214,160', .04); DATA['grua'] = [120, 1360, 1040, 2070]
def manta(x0, y0, x1, y1, z, c, sd, franja=None):   # colcha con pliegues que cae por los lados
    def hf(X, Y): u, v = (X-x0)/(x1-x0), (Y-y0)/(y1-y0); caida = np.clip((np.minimum(v, 1-v)*(y1-y0))/7, 0, 1); return z+5*caida**.5+2.6*gnoise(X*.6, Y*1.5, .05, sd, 3)*caida+1.1*np.sin(X*.16+np.sin(Y*.1+sd)*1.6)*caida
    def cf(X, Y, Z): t = np.clip((Z.ravel()-z)/7, 0, 1); C1 = ramp(t, [(0, mix_(c, .45)), (.6, c), (1, mix_(c, 1.25))]); f = (X.ravel()-x0)/(x1-x0); C2 = np.tile(lin(franja or c), (len(t), 1)); return np.where(((f > .08) & (f < .16))[:, None] if franja else np.zeros((len(t), 1), bool), C2*(.6+.5*t[:, None]), C1)
    terrain(x0, y0, x1, y1, 2, hf, cf, cloth(), tag='manta')
def mix_(c, k): return mix(c, '#000000', 1-k) if k < 1 else mix(c, '#ffffff', k-1)
def encimera(x, y, w):   # cocina del carguero: placa con olla y sartén, fregadero con agua, tabla con verdura, tostadora, cafetera y tarros
    R_ = random.Random(9); Z = 42; L = x-w/2; B(pint()).add(tr(cbox(w, 54, 38, 3), x, y), '#c8bca4'); B(stone()).add(tr(cbox(w+6, 60, 4, 1.6), x, y-1, 38), '#6a5c50'); solcaja(x, y, w, 54); [B(metal(), True).add(tube([(L+30+k*62, y-31, 28), (L+52+k*62, y-31, 28)], 1.6, 8), '#d6dce4') for k in range(int(w/62))]
    X = L+62; B(gloss()).add(tr(cbox(96, 48, 1.4, .5), X, y-1, Z), '#14161b')   # placa
    for q, (a, b, r) in enumerate(((-26, -11, 10), (-26, 12, 8), (26, -11, 8), (26, 12, 10))): [B(glow(2.6) if q == 1 else metal(), True).add(tr(torus(k, .8, 30, 6), X+a, y+b, Z+1.6), '#ff5a3a' if q == 1 else '#4a515c') for k in (r, r*.68, r*.36)]
    [B(metal(), True).add(tr(cyl(2.2, 2, 12, .5), X-6+k*4.6, y+19, Z+1.4), '#d6dce4') for k in range(4)]
    B(metal(), True).add(tr(lathe([(16, 0), (17, 3), (17, 15), (18.4, 16), (17, 17), (15.4, 15), (15, 9)], 36, False), X-26, y-11, Z+2), '#b8c2cc'); B(gloss(), True).add(tr(cyl(15.4, .8, 34, .2), X-26, y-11, Z+13), '#c8621f'); [B(gloss(), True).add(tr(rock(R_.uniform(2, 3.4), .6), *pol(X-26, y-11, R_.uniform(0, 6), R_.uniform(1, 12)), Z+13.6), R_.choice(['#e8a040', '#7ab04a', '#d8482f', '#f0d8a0'])) for _ in range(15)]; [B(metal(), True).add(tr(torus(4, 1.3, 14, 6), X-26+s*20, y-11, Z+13), '#8f9bab') for s in (-1, 1)]
    B(metal(), True).add(tr(lathe([(12, 0), (14, 4), (13, 4.4), (11.4, 1.4), (.4, 1.2)], 32, False), X+26, y+8, Z+2), '#2b2f36'); B(metal(), True).add(tube([(X+26, y+21, Z+5), (X+24, y+42, Z+8)], 2.2, 8), '#5a3a22'); B(cloth(), True).add(tr(lathe([(8, 0), (7, .8), (.4, 1)], 20), X+25, y+7, Z+3.6), '#f8f4e6'); el(X+26, y+6, Z+5, 3.2, 3.2, 1.8, '#ffb52a', gloss())
    X = L+186; B(metal()).add(prism(rrect(X-40, y-22, X+40, y+20, 5).difference(unary_union([rrect(X-35, y-14, X-2, y+16, 5), rrect(X+3, y-14, X+35, y+16, 5)])), Z, Z+2, .6), '#c2ccd6')   # fregadero de dos senos
    [B(metal()).add(prism(rrect(X+a, y-14, X+b, y+16, 5), Z-3, Z-1, .2), '#7a8792') for a, b in ((-35, -2), (3, 35))]; pool(rrect(X-34, y-13, X-3, y+15, 5), Z+.2, water('fregadero', '#1f6a86', '#8ad8e6', '#ffffff', scale=5), 9, 2); [B(gloss(), True).add(tr(ball(R_.uniform(1.4, 3.4), 10, True), X-30+R_.random()*13, y-10+R_.random()*22, Z+.4), '#f6fdff') for _ in range(16)]
    B(pint(), True).add(tr(cyl(9, 1.6, 24, .6), X+16, y+4, Z-.8), '#f0f0ea'); B(pint(), True).add(tr(cyl(7.6, 1.6, 24, .6), X+23, y-3, Z+.8), '#e07a4a'); B(metal(), True).add(tube(cur([(X, y-19, Z+1), (X, y-19, Z+18), (X-3, y-10, Z+20), (X-9, y-3, Z+15)]), 2.4, 10), '#e4eaf0'); [B(metal(), True).add(tr(cyl(2.6, 4, 12, 1), X+s*9, y-19, Z+1), c) for s, c in ((-1, '#d8482a'), (1, '#3a7ac0'))]
    X = L+278; B(wood()).add(tr(cbox(66, 40, 3, 1), X, y+1, Z, rot=-.05), '#d8a868'); [B(gloss(), True).add(tr(cyl(5.4-k*.3, 1.4, 18, .3), X-24+k*5.4, y+6-k*.6, Z+3, rot=k), '#e2442f') for k in range(4)]; [B(gloss(), True).add(tr(cyl(4.4-k*.3, .5, 16, .1), X-24+k*5.4, y+6-k*.6, Z+4.4), '#f49a78') for k in range(4)]; el(X+16, y-7, Z+8, 7, 7, 6, '#d8382a', gloss()); B(leaf(), True).add(tr(prism(star(0, 0, 5, 1.6, 5), 0, 1, .2), X+16, y-7, Z+13), '#3f8a3a')
    [B(leaf(), True).add(tr(prism([(0, 0), (9, -3.6), (13, 0), (9, 3.6)], 0, 1, .2), X-14+R_.uniform(-4, 4), y-9, Z+3+k*.8, rot=k*.95), R_.choice(['#6ab04a', '#8ad05a', '#4a9a3a'])) for k in range(7)]; B(metal()).add(tr(prism([(0, -3.4), (24, -2.4), (28, 2.6), (0, 3.4)], 0, 1, .2), X-2, y+12, Z+3.2, rot=.12), '#dfe6ec'); B(wood()).add(tr(cbox(15, 5.4, 3, 1), X-9, y+11.4, Z+3, rot=.12), '#4a2a18')
    X = L+348; B(metal()).add(tr(cbox(38, 26, 22, 5), X, y-4, Z), '#d8dee6'); [B(soil()).add(tr(cbox(28, 4.4, .6, .1), X, y-9+q*10, Z+21.8), '#1a1512') for q in (0, 1)]; [B(cloth()).add(tr(cbox(23, 3, 6, 1.4), X, y-9+q*10, Z+20), '#c88a44') for q in (0, 1)]; B(pint(), True).add(tr(cyl(3, 3, 12, .8), X+16, y+11, Z+4), '#c8382a')
    X = L+396; B(pint()).add(tr(cbox(34, 40, 34, 4), X, y-3, Z), '#a8322a'); B(metal()).add(tr(cbox(24, 14, 1.4, .3), X, y-12, Z+34), '#d6dce4'); [B(gloss(), True).add(tr(cyl(3, 1.4, 12, .4), X-8+k*8, y+4, Z+34), ['#e8b83a', VER, CIAN][k]) for k in range(3)]; B(pint(), True).add(tr(lathe([(6, 0), (6.6, 9), (5.6, 9), (5, 2)], 18, False), X, y+22, Z), '#f0f0ea'); B(gloss(), True).add(tr(cyl(5.4, .6, 18, .1), X, y+22, Z+6.6), '#3a2010')
    [(B(gloss(), True).add(tr(cyl(6, 14, 20, 1), L+122+k*0, y-18+k*13, Z), c), B(wood(), True).add(tr(cyl(6.4, 3, 20, .8), L+122, y-18+k*13, Z+14), '#a8784a')) for k, c in enumerate(('#e8c070', '#c86a3a', '#f0ead8'))]
def futbolin(x, y, a):   # mesa de futbolín: campo, porterías, ocho barras con sus jugadores y marcador de cuentas
    def en():
        B(wood()).add(tr(cbox(178, 98, 34, 4), 0, 0, 8), '#6a3f22'); [B(wood()).add(tr(cbox(12, 12, 12, 2), p*78, q*38), '#4a2a18') for p in (-1, 1) for q in (-1, 1)]; slab(rrect(-76, -38, 76, 38, 6), 41, 43, '#2f8a48', cloth(), .2); [slab(sbox(-76+k*19, -38, -66.5+k*19, 38), 43, 43.4, '#3a9a54', cloth(), .05) for k in range(8)]
        ra = lambda p: slab(p, 43.4, 43.9, '#f0f6ee', pint(), .05); [ra(q) for q in (sbox(-.7, -38, .7, 38), circle(0, 0, 14, 30).difference(circle(0, 0, 12.6, 30)))]; [ra(rrect(min(s*76, s*54), -18, max(s*76, s*54), 18, 1).difference(rrect(min(s*77, s*55.4), -16.6, max(s*77, s*55.4), 16.6, 1))) for s in (-1, 1)]; [B(soil()).add(tr(cbox(6, 24, 1, .2), s*78, 0, 42), '#0e1014') for s in (-1, 1)]
        B(wood()).add(prism(rrect(-89, -49, 89, 49, 6).difference(rrect(-76, -38, 76, 38, 5)), 42, 54, 2.4), '#8a5630'); el(12, 9, 46, 2.6, 2.6, 2.6, '#ffffff', gloss())
        for k in range(8):
            X = -66.5+k*19; rojo = k in (0, 1, 3, 5); c = '#d8382a' if rojo else '#2f6ac8'; n = [1, 2, 3, 5, 5, 3, 2, 1][k] if 0 else [1, 2, 3, 5, 5, 3, 2, 1][k]; s = 1 if rojo else -1; d = [4, -6, 5, 0, -2, 7, 3, -5][k]; B(metal(), True).add(tube([(X, -62+d if s > 0 else -50, 58), (X, 50 if s > 0 else 62+d, 58)], 1.6, 8), '#d6dce4'); B(cloth(), True).add(tube([(X, s*-1*(62)+d, 58), (X, s*-1*(74)+d, 58)], 3.6, 12), '#1a1c20')
            for i in range(n): Y = (i-(n-1)/2)*(64/max(n, 2.6))+d*.6; B(pint()).add(tr(cbox(6, 8.4, 11, 2), X, Y, 50), c); el(X, Y, 64, 3, 3, 3, '#f0c8a0'); B(pint()).add(tr(cbox(4, 5, 9, 1), X+s*2.6, Y, 44, rot=0), '#20242c')
        [B(gloss(), True).add(tr(ball(2, 8), -30+k*5+(k > 6)*9, -45.6, 55.6), '#d8382a' if k < 7 else '#2f6ac8') for k in range(12)]
    grupo(en, x, y, 0, a); solcaja(x, y, 178, 98, a)
def estante(x, y, w, a):   # librería baja vista de arriba: lomos, un tocadiscos y una planta
    def en():
        R_ = random.Random(12); B(wood()).add(tr(cbox(w, 34, 46, 3), 0, 0), '#7a4a2a'); B(wood()).add(tr(cbox(w+4, 36, 3, 1), 0, 0, 46), '#93602f'); u = -w/2+5
        while u < w*.02: q = R_.uniform(3.4, 7); B(cloth()).add(tr(cbox(q-.6, R_.uniform(17, 23), R_.uniform(12, 17), .7), u+q/2, 3, 49, rot=R_.uniform(-.04, .04)), R_.choice(['#b8402e', '#2f5a8a', '#d8b04a', '#3f7a52', '#6a4a7a', '#e8e0cc', '#1f2a3a'])); u += q
        X = w*.2; B(pint()).add(tr(cbox(36, 28, 5, 1.4), X, 0, 49), '#c8bca4'); B(gloss(), True).add(tr(cyl(11.4, 1, 40, .2), X-4, 0, 54), '#14141a'); [B(metal(), True).add(tr(torus(r, .3, 34, 4), X-4, 0, 55.1), '#3a3a46') for r in (9.6, 7.6, 5.8)]; B(gloss(), True).add(tr(cyl(3.6, .5, 20, .1), X-4, 0, 55), '#e8582a'); B(metal(), True).add(tube([(X+13, -9, 57), (X+12, 3, 57), (X+4, 6, 56)], .9, 6), '#d6dce4'); pot(w*.43, 0, 9, None, 49) if 0 else None; B(pint(), True).add(tr(lathe([(7, 0), (9, 12), (8, 12), (7, 9)], 20, False), w*.42, 0, 49), '#d8703a'); bush(w*.42, 0, 12, 58, leafs=4)
    grupo(en, x, y, 0, a); solcaja(x, y, w, 36, a)
def camarotes():
    def litera(c1, c2): [B(metal(), True).add(tube([(a*72, b*36, 0), (a*72, b*36, 66)], 3.4, 8), '#5a6678') for a in (-1, 1) for b in (-1, 1)]; B(cloth()).add(tr(cbox(142, 70, 12, 5), 0, 0, 44), '#e8e2d4'); B(cloth()).add(tr(cbox(28, 50, 9, 6), -52, 0, 54), '#ffffff'); manta(-20, -40, 74, 40, 57, c1, len(c1)+int(c1[1:3], 16), c2)
    for i, (x, c1, c2) in enumerate(((1900, '#c8542a', '#f0c060'), (2090, '#3a6a9a', '#d8e4f0'), (2280, '#4a8a5a', '#e8e0a0'), (2470, '#7a4a8a', '#f0b0d0'))): grupo(lambda: litera(c1, c2), x, 1036, 0, 0); solcaja(x, 1036, 148, 76); B(pint()).add(tr(cbox(34, 30, 24, 3), x+92, 1010), '#7a5a3a'); el(x+92, 1010, 30, 5, 5, 7, '#ffd890', glow(3)); luz(x+92, 1014, 110, '255,214,140', .06); sol(x+94, 1012, 17)
    # cocina en ele
    encimera(2420, 1436, 420)
    rug(circle(2070, 1290, 150, 70), 0, '#8a3a34', '#e8c070', 7, 8); B(wood(), True).add(tr(cyl(62, 6, 50, 2.4), 2070, 1290, 28), '#a8703e'); B(metal(), True).add(tr(cyl(12, 28, 20, 1), 2070, 1290), '#5a6678'); sol(2070, 1290, 60); [silla(*pol(2070, 1290, a, 94), a+math.pi, c) for a, c in ((.3, '#d8a03a'), (1.7, '#4a7a8a'), (3.2, '#d8a03a'), (4.7, '#4a7a8a'))]
    for k in range(18): a, d = RNG.uniform(0, 6), RNG.uniform(6, 48); B(cloth()).add(tr(cbox(9, 13, .6, .1), *pol(2070, 1290, a, d), 34+k*.05, rot=a*2), RNG.choice(['#f6f2e6', '#f6f2e6', '#c8382a']))
    [B(pint(), True).add(tr(lathe([(6, 0), (6.6, 12), (5.4, 12), (5, 3)], 18, False), *pol(2070, 1290, a, 44), 34), c) for a, c in ((.8, '#e07a4a'), (2.6, '#f0f0ea'), (4.1, '#5a9ac0'))]
    rug(rrect(2600, 1130, 3010, 1370, 16), 0, '#2f5a6a', '#e0b060', 7, 8)
    def sofa(w, c): B(leaf()).add(tr(cbox(60, w, 20, 8), 0, 0, 3), c); B(leaf()).add(tr(cbox(18, w+6, 42, 8), -30, 0, 2), mix(c, '#000000', .2)); [B(leaf()).add(tr(cbox(54, 15, 30, 7), 0, s*(w/2+2), 3), mix(c, '#000000', .1)) for s in (-1, 1)]; [B(cloth()).add(tr(cbox(22, 26, 10, 5), -10, q*w*.32, 21, rot=.3*q), cc) for q, cc in ((-1, '#e8c060'), (1, '#6ac0b0'))]
    grupo(lambda: sofa(190, '#b8602e'), 2805, 1140, 0, math.pi/2); solcaja(2805, 1136, 214, 62); B(wood()).add(tr(cbox(110, 54, 5, 2), 2805, 1250, 20), '#7a4a2a'); solcaja(2805, 1250, 110, 54); B(cloth()).add(tr(cbox(26, 34, 3, .8), 2780, 1250, 25, rot=.3), '#3a6a9a'); el(2835, 1244, 29, 7, 7, 6, '#e0803a', gloss()); pantalla(2805, 1352, 150, math.pi, '#ffb45a'); solcaja(2805, 1352, 150, 22)
    def maquina(c): B(pint()).add(tr(cbox(62, 66, 60, 5), 0, 0), c); B(pint()).add(tr(cbox(56, 24, 30, 3), 0, 36, 10), '#22262e'); B(glow(2)).add(tr(cbox(46, 20, 1, .2), 0, 10, 60), '#e05ae0'); [B(glow(4)).add(tr(cbox(5, 5, .8, .1), -18+k*9, 6+(k*5) % 11, 61), ['#fff07a', CIAN][k % 2]) for k in range(5)]; B(gloss(), True).add(tr(ball(4, 12), -14, 40, 46), '#e03a3a'); [B(glow(3), True).add(tr(cyl(3.4, 2, 10, .4), 4+k*9, 40, 40), c2) for k, c2 in enumerate([AMA, CIAN, VER])]
    grupo(lambda: maquina('#3a2a6a'), 3080, 1050, 0, 0); solcaja(3080, 1056, 64, 80); grupo(lambda: maquina('#a8322a'), 3004, 1050, 0, 0); solcaja(3004, 1056, 64, 80); luz(3040, 1090, 150, '230,110,255', .2)
    pot(1822, 1440, 22, None, 0); bush(1822, 1440, 30, 26, leafs=6); sol(1822, 1440, 24); pot(3096, 1400, 22); bush(3096, 1400, 32, 26, leafs=6); sol(3096, 1400, 24)
    B(wood()).add(tr(prism(unary_union([circle(0, 0, 17), circle(24, 0, 13)]), 0, 8, 2), 2640, 1080, 2, rot=2.2), '#c87a34'); grupo(lambda: (B(wood()).add(tr(cbox(60, 6, 4, 1), 60, 0, 8), '#4a2a18'), slab(circle(8, 0, 6), 10, 11, '#1c1410', soil(), .1)), 2640, 1080, 2, 2.2)   # guitarra
    [lamp(x, y, 160, '#ffc888', 17, 16) for x, y in ((2070, 1200), (2430, 1220), (2805, 1220))]; [luz(x, y, 320, '255,200,130', .04) for x, y in ((2070, 1250), (2430, 1240), (2805, 1230), (3040, 1330))]
    futbolin(2430, 1258, .06); estante(1850, 1130, 120, math.pi/2)
    F_ = random.Random(3)   # botas, ropa y una caja al pie de las literas
    for i, X in enumerate((1950, 2140, 2330, 2520)): [B(leaf()).add(tr(cbox(17, 7.6, 7, 3), X-12+s*5, 1088+s*0+F_.uniform(-3, 3)+s*9*0, 0, rot=1.5+F_.uniform(-.3, .3)), ['#3a2a20', '#22262e', '#6a4326', '#e0e4ea'][i]) for s in (-1, 1)]
    for X, Y, c in ((2060, 1098, '#4a7ac0'), (2456, 1102, '#d8a03a')): B(cloth(), True).add(tr(prism(irreg(circle(0, 0, 17, 20), -5, 6, int(X), 12, 6), 0, 4, 1.8), X, Y), c); B(cloth(), True).add(tr(prism(irreg(circle(3, -2, 10, 16), -3, 3, int(Y), 8, 4), 3, 7, 1.6), X, Y), mix(c, '#ffffff', .15))
def nido():
    r = IN['nido']; m = irreg(Polygon([(1960, 1520), (2300, 1490), (2860, 1570), (3150, 1640), (3150, 2120), (2700, 2124), (2620, 2040), (2300, 2020), (2060, 1960), (1930, 1760)]), -34, 34, 21, 46).intersection(r); shapely.prepare(m); slab(m, -1, 2.6, '#3a2650', mat('resina', .28, noise=.35, nscale=3, bump=.7, bscale=9, coat=.7, ao=.7), 2.4)
    for k in range(44):
        x, y = RNG.uniform(1960, 3130), RNG.uniform(1500, 2110)
        if m.contains(Point(x, y)): q = irreg(circle(x, y, RNG.uniform(24, 70), 20), -16, 14, k, 22).intersection(m); q.is_empty or q.geom_type != 'Polygon' or slab(q, 2, 4+k*.06, pick(['#4a2f66', '#3f2858', '#573a74', '#33304e'], .1), mat('resina', .28, noise=.35, nscale=3, bump=.7, bscale=9, coat=.7, ao=.7), 2)
    X, Y = 2620, 1810   # reina dormida: capullo central con venas de luz
    for k in range(11): a = k*TAU/11+RNG.uniform(-.15, .15); L = RNG.uniform(210, 360); P_ = [pol(X, Y, a+math.sin(q*2+k)*.18, 70+q*L) for q in (0, .3, .6, 1)]; tentac(P_, 17, RNG.choice(['#5a3a78', '#6a4488', '#4a3266'])); B(glow(2.4), True).add(tube(cur([(*p, 24-i*5) for i, p in enumerate(P_[:3])]), 2.2, 6, .8), '#58ffc8')
    B(mat('huevo', .3, noise=.25, nscale=4, bump=.3, bscale=12, coat=.6, trans=.2), True).add(tr(lathe([(96, 0), (104, 24), (84, 62), (44, 88), (12, 96)], 60), X, Y), '#6a4488')
    for k in range(9): a = k*TAU/9; B(mat('huevo', .3, noise=.25, nscale=4, bump=.3, bscale=12, coat=.6, trans=.2), True).add(tube(cur([(*pol(X, Y, a, 104), 14), (*pol(X, Y, a+.12, 84), 64), (*pol(X, Y, a+.3, 40), 92), (*pol(X, Y, a+.5, 10), 98)]), 7, 12, 3), '#8a5aa8'); B(glow(4), True).add(tube(cur([(*pol(X, Y, a+.34, 98), 34), (*pol(X, Y, a+.44, 74), 74), (*pol(X, Y, a+.6, 36), 95)]), 2, 6, .8), '#58ffc8')
    B(glow(5), True).add(tr(lathe([(17, 0), (13, 8), (2, 12)], 24), X, Y, 92), '#a0ffe0'); sol(X, Y, 104); DATA['reina'] = [X, Y]; luz(X, Y, 380, '90,255,200', .14); lamp(X, Y, 150, '#5affc8', 16, 14)
    for i, (x, y, s) in enumerate(((2310, 1640, 1), (2362, 1610, .8), (2390, 1668, 1.15), (2450, 2020, 1), (2400, 1980, .8), (2840, 1640, 1.1), (2900, 1610, .85), (2890, 1680, 1), (3060, 1800, 1.1), (3080, 1870, .9), (3010, 1850, .8), (2860, 2060, 1), (2920, 2084, 1.15), (3000, 2060, .9), (2130, 1800, .9), (2110, 1860, 1.1), (2560, 1560, .8), (3100, 2090, 1))): huevo(x, y, s*1.22, i in (3, 8, 13, 14))
    for x, y, a in ((2200, 1560, .3), (2750, 2080, -.2)): cajon(x, y, 70, 60, a, '#8a6a3a'); baba(x+20, y+30, 34, int(x))
    cont(1990, 2060, .12, '#7a8490', 'AL-66'); tentac([(2090, 2010), (2030, 2050), (1960, 2090), (1890, 2100)], 11, z=80); tentac([(2300, 2030), (2200, 2040), (2110, 2060)], 12); cajon(1870, 1560, 64, 50, .1, '#5a7a9a'); cajon(1940, 1546, 54, 50, -.2, '#9a6a3a'); bidon(1850, 1960, '#d8a03a')
    for x, y, r in ((2240, 1880, 44), (2980, 1960, 38), (2480, 1700, 30)): q = irreg(circle(x, y, r, 24), -10, 10, x, 18); slab(q, 3, 5, '#1f9a70', mat('baba', .05, noise=.35, nscale=5, emit=.25, coat=1, ao=.3), 1.6); [B(glow(2.4), True).add(tr(ball(RNG.uniform(2, 6), 12), x+RNG.gauss(0, r*.36), y+RNG.gauss(0, r*.36), 5), '#6affc8') for _ in range(9)]; luz(x, y, r*3.4, '80,255,170', .1)
    for x, y in ((1880, 1700), (3090, 1560)): lamp(x, y, 160, '#ff6a5a', 9, 12); luz(x, y, 240, '255,90,80', .4)
def huerto():
    def banco(x, y, w, d, cols, pet=None, k=9):   # mesa de cultivo con agua y plantas
        B(pint()).add(tr(cbox(w, d, 26, 4), x, y), '#d8dee0'); slab(sbox(x-w/2+7, y-d/2+7, x+w/2-7, y+d/2-7), 24, 27, '#3a2c20', soil(), .3); solcaja(x, y, w, d) if w != d else sol(x, y, w/2); n = int(w*d/330); X, Y = [], []
        for a in np.arange(x-w/2+20, x+w/2-12, 27):
            for b in np.arange(y-d/2+19, y+d/2-12, 25): X.append(a+RNG.uniform(-3, 3)); Y.append(b+RNG.uniform(-3, 3))
        hf0 = M.hf; M.hf = lambda A, Bb: np.full(np.shape(A), 27.); matas(X, Y, 15, cols, pet, k); M.hf = hf0; [B(metal(), True).add(tube([(x-w/2+10, y+s*(d/2-3), 30), (x+w/2-10, y+s*(d/2-3), 30)], 2.4, 7), '#5ab0d0') for s in (-1, 1)]; luz(x, y, max(w, d)*.75, '255,150,230', .05)
    V = ['#3f8a3a', '#5aa84a', '#2f7030']; L_ = ['#8ac04a', '#a8d860', '#6aa83a']; RO = ['#7a2a5a', '#9a3a6a', '#5a8a3a']
    for x, y, c, p in ((240, 2470, V, ['#ff4a3a', '#ff7a4a']), (240, 2580, L_, None), (240, 2690, V, ['#ffe04a']), (240, 2900, RO, None), (240, 3010, L_, ['#ffffff'])): banco(x, y, 260, 74, c, p)
    for x, y, c, p in ((880, 2470, V, ['#c05ae0', '#e08aff']), (880, 2580, L_, None), (880, 2920, V, ['#ff9a3a']), (880, 3030, RO, None)): banco(x, y, 250, 74, c, p)
    x, y = 570, 2760; slab(circle(x, y, 172, 90), 0, 16, '#c8ced0', pint(), 5); slab(circle(x, y, 156, 90), 15, 18, '#3a2c20', soil(), .5); pool(circle(x, y, 156, 90).difference(circle(x, y, 122, 80)), 19, water('estanquito', '#0c4a5a', '#3ab0b0'), 13, 4); X, Y = pts_in(circle(x, y, 118), 700); hf0 = M.hf; M.hf = lambda A, Bb: np.full(np.shape(A), 18.); matas(X, Y, 9, V, ['#ffffff', '#ffd0f0'], 7, 5); M.hf = hf0; sol(x, y, 168); arbol(x, y, 170, 'n', 4); solcaja(x, y, 200, 200)
    for i, a in enumerate(RNG_a(16)):   # nenúfares con su corte, cada uno a su altura (a la misma se pintaban de negro donde se pisaban)
        r = RNG.uniform(7, 12); c = pick(V); P_ = Polygon([(0, 0)]+[(math.cos(b)*r, math.sin(b)*r) for b in np.linspace(.32, TAU-.32, 26)]); B(leaf(), True).add(tr(prism(P_, 0, .9, .3), *pol(x, y, a, 139+(i*37 % 11-5)*.8), 20.2+i*.3, rot=i*2.4), c)
        if i % 5 == 2: [B(leaf(), True).add(tr(prism(Polygon([(0, -1.2), (3.4, -1.7), (6, 0), (3.4, 1.7), (0, 1.2)]), 0, .7, .2), *pol(x, y, a, 139), 25.6+k*.07, rot=k*TAU/8), '#ffd6ea') for k in range(8)]; B(gold(), True).add(tr(ball(1.7, 10), *pol(x, y, a, 139), 26.8), '#ffd24a')
    for x, y in ((130, 2790), (1010, 2690)): B(pint(), True).add(tr(lathe([(44, 0), (44, 70), (34, 84), (8, 88)], 40), x, y), '#5aa0c8'); words('H₂O', x, y, 24, 89, .8, '#eaf6ff', NEG); sol(x, y, 44)
    cano([(100, 2392), (470, 2392)], 7, '#5ab0d0', 22, 120)
    for k in range(9): x, y = RNG.choice([(1052, RNG.uniform(2880, 3110)), (RNG.uniform(120, 1000), 3108), (88, RNG.uniform(2400, 3100))]); bush(x, y, RNG.uniform(20, 34), 0, leafs=6)
    for P_ in ([(1050, 3100), (900, 3105), (720, 3080), (640, 3110), (520, 3090)], [(84, 3060), (84, 2960), (96, 2860)]): B(leaf(), True).add(tube(cur([(*p, 5) for p in P_]), 4, 8, 2), '#3a6a2a'); L2 = LineString(P_); matas(*zip(*[L2.interpolate(t).coords[0] for t in np.arange(8, L2.length, 11)]), 11, V, None, 6)
    B(metal(), True).add(tr(lathe([(13, 0), (15, 22), (14, 23), (12, 4)], 24, False), 430, 3040), '#8a949e'); [lamp(x, y, 150, '#ff9ae8', 13, 14) for x in (240, 880) for y in (2520, 2960)]; lamp(570, 2520, 170, '#fff0d0', 15, 14); lamp(570, 3000, 170, '#fff0d0', 15, 14); luz(570, 2700, 380, '255,240,205', .03)
def RNG_a(n): return [RNG.uniform(0, TAU) for _ in range(n)]
def muelle():
    pista(1600, 2680, 200, 7, NAR)
    def lanza():   # lanzadera de carga, rechoncha
        m = pint(); B(m).add(prism(rrect(-120, -58, 96, 58, 30), 16, 62, 10), '#e0dccc'); B(m).add(prism(rrect(-104, -40, 60, 40, 18), 60, 74, 6), '#c8542a'); el(74, 0, 48, 44, 44, 20, '#e0dccc'); el(86, 0, 58, 26, 34, 13, '#1a3a5a', gloss()); el(94, -12, 67, 10, 8, 4, '#a8e4fa', gloss()); [(B(m).add(prism([(20, s*54), (-40, s*112), (-92, s*112), (-84, s*54)], 24, 36, 4), '#c8c2ae'), B(m).add(prism([(-30, s*98), (-44, s*112), (-90, s*112), (-88, s*98)], 35, 38, 1), '#c8542a'), B(metal(), True).add(tube([(-140, s*36, 38), (-96, s*36, 40)], 20, 24, 24), '#39424f'), B(glow(4), True).add(tr(tr(cyl(15, 2, 24, .3), tilt=('Y', -1.57)), -139, s*36, 38), '#ffb45a')) for s in (-1, 1)]; words('07', -34, 0, 44, 74.5, 1, '#f4ecd8', NEG, rot=math.pi/2); [B(metal()).add(tr(cbox(16, 60, 3, 1), q, 0, 74), '#39424f') for q in (-92,)]
    grupo(lanza, 1600, 2680, 2, -math.pi/2, 1.12); [solcaja(1600, 2680+a, w, d) for a, w, d in ((-60, 110, 110), (40, 140, 160), (90, 230, 70))]
    # brecha: chapa desgarrada, espuma de sellado y cinta
    for ring in (BRE.exterior,):
        L = LineString(ring.coords)
        for t in np.arange(0, L.length, 15):
            p, q = L.interpolate(t), L.interpolate((t+3) % L.length)
            if p.y > 3190: continue
            a = math.atan2(q.y-p.y, q.x-p.x)+RNG.uniform(-.5, .5)+math.pi/2; w = RNG.uniform(9, 20); l = RNG.uniform(14, 40); B(metal()).add(tr(prism([(-8, -w/2), (-8, w/2), (l, RNG.uniform(-4, 4))], 0, 3, .6), p.x, p.y, RNG.uniform(-4, 12), rot=a if BRE.contains(Point(p.x+math.cos(a)*12, p.y+math.sin(a)*12)) else a+math.pi), pick(['#7a828c', '#5a626c', '#a0a8b0', '#4a3a34'], .1))
    B(glow(3), True).add(tube([(*p, 3) for p in BRE.buffer(24).intersection(sbox(0, 0, 3200, 3150)).exterior.coords[:-1] if p[1] < 3140], 3, 7), CIAN); Q = BRE.buffer(24).exterior
    for t in np.arange(0, Q.length, 74): p = Q.interpolate(t); p.y < 3120 and (B(acero(), True).add(tr(cyl(11, 16, 18, 2), p.x, p.y), '#39424f'), B(glow(6), True).add(tr(ball(5, 10), p.x, p.y, 17), CIAN))
    n0 = len(DATA['sol']); solmasa(BRE.buffer(26), 24); DATA['agua'] += DATA['sol'][n0:]; del DATA['sol'][n0:]; luz(1600, 3040, 420, '90,220,255', .1)
    for k in range(40): x, y = RNG.uniform(1180, 2010), RNG.uniform(2900, 3110); BRE.buffer(30).contains(Point(x, y)) or B(metal()).add(tr(prism([(0, 0), (RNG.uniform(6, 18), RNG.uniform(-5, 5)), (RNG.uniform(0, 9), RNG.uniform(6, 14))], 0, 2.4, .4), x, y, 0, rot=RNG.uniform(0, 6)), pick(['#7a828c', '#5a626c', '#c8542a'], .1))
    for i in range(7): grieta(*pol(1600, 3100, -math.pi/2+(i-3)*.4, 190+(i % 2)*40), 110, -math.pi/2+(i-3)*.4)
    taquilla(1200, 2420, 4, 0, '#c8542a'); taquilla(1990, 2420, 4, 0, '#c8542a')
    for x, y, a, c in ((1170, 2560, .1, '#5a7a9a'), (1166, 2626, -.1, '#9a6a3a'), (2050, 2570, .2, '#7a8a5a'), (2030, 2960, -.3, '#9a6a3a'), (1170, 2960, .4, '#5a7a9a')): cajon(x, y, 70, 54, a, c)
    [B(cloth(), True).add(tube(cur([(1880, 2620, 6), (1930, 2560, 6), (1900, 2500, 6), (1800, 2560, 6), (1730, 2640, 34), (1672, 2690, 62)]), 7, 12), '#1c1e24'), B(metal(), True).add(tube([(1692, 2674, 54), (1660, 2700, 66)], 11, 18), '#c8ccd2')]; bidon(1890, 2636, '#d8482a', 26); luz(1600, 2680, 320, '255,190,120', .04); [lamp(x, 2540, 190, '#ffe0b8', 20, 18) for x in (1300, 1900)]; lamp(1600, 2930, 150, '#7ae4ff', 18, 16); [avisos(*q) for q in ((1380, 2366, 1820, 2384),)]
def motores():
    x, y = 2630, 2740; slab(circle(x, y, 196, 100), 0, 3, '#39424f', acero(), 1.4); [slab(sector(x, y, 156, 190, a+.03, a+TAU/16-.03), 2, 5, AMA if k % 2 else '#1c2028', pint(), .4) for k, a in enumerate(np.arange(16)*TAU/16)]; slab(circle(x, y, 146, 90), 2, 30, '#5a6472', acero(), 6); slab(circle(x, y, 124, 90).difference(circle(x, y, 60, 60)), 29, 36, '#7a8490', acero(), 3)
    for k in range(12): a = k*TAU/12; B(acero()).add(tr(cbox(58, 14, 12, 3), *pol(x, y, a, 92), 34, rot=a), '#39424f'); B(glow(5)).add(tr(cbox(44, 4, 1, .2), *pol(x, y, a, 92), 46, rot=a), NAR)
    B(glow(7), True).add(tr(lathe([(52, 0), (56, 14), (40, 36), (10, 46)], 50), x, y, 30), '#ff8a2a'); B(metal(), True).add(tr(torus(60, 7, 60, 12), x, y, 38), '#c8ccd2'); [B(metal(), True).add(tube(cur([(*pol(x, y, a, 62), 40), (*pol(x, y, a, 36), 72), (*pol(x, y, a+.5, 8), 84)]), 5, 10), '#8a949e') for a in np.arange(4)*TAU/4+.4]; sol(x, y, 150); DATA['nucleo'] = [x, y, 60]; luz(x, y, 460, '255,150,60', .16); lamp(x, y, 170, '#ff9a4a', 26, 20)
    for s, X in ((-1, 2334), (1, 3040)):   # dos motores tumbados con turbina
        def mot():
            for i, (a, b, r, c) in enumerate(((-250, -190, 62, '#39424f'), (-190, -60, 74, '#7a8490'), (-60, 60, 66, '#a8703a'), (60, 180, 74, '#7a8490'), (180, 250, 84, '#39424f'))): B(acero() if i % 2 == 0 else pint(), True).add(tube([(a, 0, 40), (b, 0, 40)], r, 40), c)
            [B(metal(), True).add(tr(tr(torus(76, 5, 50, 8), tilt=('Y', 1.57)), a, 0, 40), '#c8ccd2') for a in (-190, -125, -60, 60, 120, 180)]; [B(metal(), True).add(tube([(-60, q, 104-abs(q)*.4), (60, q, 104-abs(q)*.4)], 5, 8), '#e0b080') for q in (-40, -20, 0, 20, 40)]; [B(glow(4)).add(tr(cbox(24, 5, 1, .2), a, q, 113), NAR) for a in (-125, 120) for q in (-12, 0, 12)]; [B(acero()).add(tr(cbox(26, 170, 26, 4), a, 0), '#2a313c') for a in (-160, 0, 150)]
        grupo(mot, X, 2820, 0, math.pi/2); solcaja(X, 2820, 156, 520); cano([(X, 2560), (X, 2480), (X-s*200, 2480)], 13, '#a8703a', 30, 90); B(metal(), True).add(tube(cur([(X-s*198, 2480, 30), (X-s*216, 2480, 26), (X-s*222, 2480, -6)]), 13, 16), '#a8703a'); slab(circle(X-s*222, 2480, 24, 40), 0, 5, '#39424f', acero(), 1.4); wall(min(X, X-s*200)-14, 2464, 228, 32); cano([(X-s*78, 2740), (x+s*146, 2740)], 17, '#8a949e', 34, 70); wall(min(X-s*78, x+s*146), 2720, abs(X-s*78-x-s*146), 40)
    for X, a in ((2500, 0), (2860, 0)): consola(X, 3090, -math.pi/2, 130, NAR); silla(X, 3046, math.pi/2, '#8a3a2a')
    [(slab(circle(X, Y, 60, 60).difference(circle(X, Y, 50, 60)), 0, 7, '#8a949e', acero(), 2), slab(circle(X, Y, 50, 60), -1, .6, '#0a0d12', soil(), .1)) for X, Y in ((2630, 2980), (2500, 2950), (2830, 2920), (2630, 2450))]; DATA['ventis'] = [[2630, 2980], [2500, 2950], [2830, 2920], [2630, 2450]]; [bidon(X, Y, c, 21) for X, Y, c in ((2150+20, 2420, '#d8482a'), (3096, 2420, '#d8482a'), (3096, 2470, '#d8a03a'))]
    grupo(lambda: (B(pint()).add(tr(cbox(80, 44, 34, 4), 0, 0), '#b8322a'), [B(metal()).add(tr(cbox(70, 3, 5, .6), 0, 23, 6+k*9), '#c8ccd2') for k in range(3)], [B(metal(), True).add(tube([(-26+k*16, -12, 36), (-22+k*16, 12, 36)], 2.2, 7), '#c8ccd2') for k in range(4)]), 2630, 3106, 0, 0); solcaja(2630, 3106, 80, 44); mancha(2500, 3000, 34, '#1c1a1a', 31); mancha(2760, 2560, 26, '#1c1a1a', 32); [lamp(X, 2980, 170, '#ffb878', 15, 16) for X in (2480, 2830)]; [luz(X, 2980, 260, '255,190,130', .05) for X in (2430, 2830)]
def huertas(x, y, a, sd):   # cajas de la cosecha
    R_ = random.Random(sd)
    def en():
        for k, (c, r) in enumerate((('#e2402f', 5), ('#ff8a2a', 4), ('#7ac04a', 7))):
            X = (k-1)*50; B(wood()).add(prism(sbox(X-23, -18, X+23, 18).difference(sbox(X-20, -15, X+20, 15)), 0, 17, .8), '#b98a52'); slab(sbox(X-20, -15, X+20, 15), 3, 6, '#5a3c22', soil(), .1)
            for u in np.arange(-15, 16, r*1.75):
                for v in np.arange(-10, 11, r*1.75): h = 9+R_.uniform(0, 5); el(X+u+R_.uniform(-1, 1), v+R_.uniform(-1, 1), h, r, r, r*.9, jit(c, .08), gloss()) if k < 2 else [B(leaf(), True).add(tr(prism([(0, -2), (6.4, -3.4), (8, 0), (6.4, 3.4), (0, 2)], 0, .8, .2), X+u, v, h+w, rot=w*.6+q*TAU/6, tilt=('Y', -.3)), jit(c, .1)) for w in range(2) for q in range(6)]
    grupo(en, x, y, 0, a); solcaja(x, y, 150, 38, a)
def sacos(x, y, a, sd):   # sacos de tierra, uno abierto con la pala clavada
    def en():
        for k, (u, v, z, r) in enumerate(((-24, 0, 0, .1), (22, 4, 0, -.15), (-2, -2, 13, .5))): B(cloth(), True).add(tr(prism(rrect(-24, -15, 24, 15, 9), 0, 14, 6), u, v, z, rot=r), ['#c8a878', '#b8986a', '#d2b488'][k]); [B(cloth(), True).add(tr(tr(torus(3.6, 1.6, 12, 6), 0, 0, 0), u+s*25*math.cos(r), v-s*25*math.sin(r)*-1, z+7), '#a88a5a') for s in (-1, 1)]
        slab(irreg(circle(52, 12, 15), -5, 5, sd, 9), 0, 5, '#3a2618', soil(), 2); B(wood(), True).add(tube([(50, 10, 8), (84, -14, 26)], 2, 8), '#a8784a'); B(metal()).add(tr(prism([(-9, -6), (6, -7), (6, 7), (-9, 6)], 0, 2, .6), 48, 12, 6, rot=-.6), '#8f9bab')
    grupo(en, x, y, 0, a); solcaja(x, y, 92, 40, a)
def uso():   # lo que se ha ido quedando por ahí: registros abiertos, rejas, aceite, carros y repuestos
    R_ = random.Random(21); LI = [('carrito', 2185, 2560, 1.57), ('bobina', 2190, 3090, 0), ('generador', 1300, 2790, .15), ('carrito', 1760, 2470, .3), ('bobina', 1880, 2900, 0), ('robot', 1600, 1130, 1.2), ('carrito', 1010, 1090, .2), ('robot', 760, 1130, .5), ('bobina', 1300, 1345, 0), ('generador', 470, 1560, 1.5), ('sacos', 830, 2790, .2), ('huertas', 264, 2796, 0), ('sacos', 330, 3090, -.1), ('carrito', 2570, 560, 1.4), ('robot', 1060, 330, 2.6)]
    for i, (t, x, y, a) in enumerate(LI):
        if not cabe(x, y, dict(generador=60, armario=46, carrito=34, huertas=40, sacos=36).get(t, 30)): print('no cabe', t, x, y); continue
        carrito(x, y, a, R_, ['#c8482a', '#3a7ac0', '#d9a02e'][i % 3]) if t == 'carrito' else bobina(x, y, R_, ['#2f6ac8', '#e8a83a', '#c8482a'][i % 3]) if t == 'bobina' else generador(x, y, a, R_, ['#4a8a5a', '#e8a83a'][i % 2]) if t == 'generador' else armario(x, y, a, R_, 2) if t == 'armario' else sacos(x, y, a, i) if t == 'sacos' else huertas(x, y, a, i) if t == 'huertas' else robot(x, y, a, R_)
    FI = unary_union([Point(*p).buffer(46) for p in REJ_]+[LineString(q).buffer(26) for q in TUB_]); no = dict(crio=[sbox(340, 270, 450, 360), sbox(740, 270, 850, 360)], bodega=[sbox(560, 1370, 920, 1730), *[sbox(x-200, y-140, x+200, y+140) for x in (290, 1190) for y in (1130, 1970)], *[circle(x, y, 60) for x in (500, 960) for y in (1330, 1780)]], muelle=[circle(1600, 2680, 230), BRE.buffer(70)], motor=[circle(2630, 2740, 210), *[circle(*p, 74) for p in DATA['ventis']], sbox(2290, 2440, 3080, 2520), sbox(2380, 2710, 2990, 2770)], huerto=[circle(570, 2760, 190)], enfer=[sbox(2680, 60, 3160, 760), circle(2440, 470, 140), circle(2580, 640, 44)], puente=[sbox(1280, 100, 1920, 320), circle(1600, 450, 130), sbox(1460, 580, 1740, 740), *[circle(x, 380, 46) for x in (1350, 1850)]])
    for k, (nom, q) in enumerate(dict(crio=3, bodega=9, muelle=6, motor=8, huerto=5, enfer=3, puente=4).items()): reg = IN[nom].buffer(-20).difference(unary_union(no[nom]+[FI])); suelovivo(reg, q, 300+k, ['roce', 'reja', 'aceite', 'arqueta', 'escotilla', 'aceite'] if nom not in ('crio', 'enfer') else ['reja', 'arqueta', 'escotilla'], 46, dict(crio=CIAN, enfer='#7affc8', huerto='#ff9ae8').get(nom, '#ff9a4a'))
def piezas(out):
    def trip(c1, c2, casco=None, piel='#e6b48c', pelo='#3a2a1c', extra=None):
        B(cloth(), True).add(tr(lathe([(13, 0), (14, 12), (11, 22), (5, 26)], 26), 0, 0), c1); [el(0, s*11, 21, 6.4, 6, 5.6, c2, cloth()) for s in (-1, 1)]; ge.brazo(1, [(9, 13, 18), (17, 9, 19)], c1, piel); ge.brazo(-1, [(9, -13, 18), (17, -9, 19)], c1, piel)
        ge.cabeza(piel, pelo, 0); casco and (el(-1, 0, 36, 9.6, 9.6, 6, casco, gloss()), B(gloss()).add(tr(cbox(8, 14, 2, .8), 9, 0, 34), casco)); extra and extra()
    llave = lambda: B(metal(), True).add(tube([(17, 9, 19), (36, 2, 20)], 2.6, 10), '#c8ccd2'); tablet = lambda: (B(pint()).add(tr(cbox(12, 17, 2, .6), 21, 0, 19), '#22262e'), B(glow(2)).add(tr(cbox(9, 14, .6, .1), 21, 0, 21), CIAN))
    for i, f in enumerate((lambda: trip('#c8642a', '#3a4250', AMA, extra=llave), lambda: trip('#e8ecee', '#5ab09a', None, '#c98d63', '#1c1a22', tablet), lambda: trip('#3a5a7a', '#c8a03a', '#22344a', '#f0c8a4', '#c86a2a'))): seed(960+i); grupo(f, 65+i*130, 70, 0, 0, 1.6)
    def carro(): B(pint()).add(tr(cbox(56, 40, 14, 4), 0, 0, 5), AMA); [B(soil(), True).add(tr(tr(cyl(8, 6, 16, 1.4), tilt=('X', 1.57)), a, s*20+3, 8), '#16181c') for a in (-18, 18) for s in (-1, 1)]; B(wood()).add(tr(cbox(34, 30, 24, 2), -6, 0, 19), '#b8854f'); B(pint()).add(tr(cbox(10, 30, 18, 3), 24, 0, 12), '#39424f'); el(27, 0, 32, 4.6, 4.6, 4.6, CIAN, glow(5))
    def aspira(): B(pint(), True).add(tr(lathe([(24, 0), (26, 6), (22, 14), (4, 18)], 40), 0, 0), '#e2e6ea'); B(pint(), True).add(tr(cyl(13, 4, 30, 1), 0, 0, 14), '#39424f'); B(glow(4), True).add(tr(torus(9, 1.4, 26, 6), 0, 0, 18.4), VER); [B(cloth(), True).add(tube([(18, s*14, 3), (30, s*18, 2)], 1.6, 6, .8), '#39424f') for s in (-1, 1)]
    def larva(c, c2, n=5):
        m = mat('huevo', .3, noise=.25, nscale=4, bump=.3, bscale=12, coat=.6, trans=.2)
        for k in range(n): el(16-k*11, math.sin(k*1.1)*4, 10, 11-k*1.2, 11.5-k*1.5, 10-k*1.1, c if k % 2 else c2, m)
        [B(m, True).add(tube(cur([(12-k*12, s*8, 9), (15-k*12, s*20, 13), (20-k*12, s*27, 2)]), 2.4, 7, .8), c2) for k in range(3) for s in (-1, 1)]; [el(23, s*4.6, 15, 2.6, 2.6, 2.6, '#58ffc8', glow(5)) for s in (-1, 1)]; [B(m, True).add(tube(cur([(22, s*4, 14), (33, s*9, 20), (41, s*5, 16)]), 1.5, 6, .5), c) for s in (-1, 1)]
    grupo(carro, 455, 70, 0, 0, 1.25); grupo(aspira, 585, 70, 0, 0, 1.4); grupo(lambda: larva('#8a5aa8', '#5a3a78'), 715, 70, 0, 0, 1.5); grupo(lambda: larva('#3a8a8a', '#2a5a6a', 4), 845, 70, 0, 0, 1.5); grupo(lambda: ge.gato('#8a8f98', '#5a5f68', '#f0f2f4'), 975, 70, 0, 0, 1.6)
    # hoja de puerta (95×28), turbina, gancho de la grúa, medusa del tanque
    B(pint()).add(tr(cbox(94, 28, 52, 3), 65, 210), '#c8ccd2'); B(acero()).add(tr(cbox(84, 16, 3, 1), 65, 210, 52), '#5a6472'); B(glow(5)).add(tr(cbox(40, 3, 1, .2), 58, 210, 55), ROJ); [B(pint()).add(tr(cbox(5, 26, 4, .8), 88+k*8, 210, 52), AMA) for k in range(3)]
    B(acero(), True).add(tr(cyl(16, 26, 26, 4), 230, 240), '#c8ccd2'); [B(metal()).add(tr(prism([(12, -5), (76, -20), (82, 4), (14, 9)], 0, 5, 1.4), 230, 240, 6, rot=k*TAU/9), '#8a949e') for k in range(9)]
    B(pint()).add(tr(cbox(96, 70, 26, 5), 400, 240, 20), AMA); B(metal(), True).add(tr(tr(cyl(20, 54, 28, 2), tilt=('X', 1.57)), 400, 267, 46), '#39424f'); [B(metal(), True).add(tr(tr(torus(20.5, 2, 30, 6), tilt=('X', 1.57)), 400, 219+k*8, 46), '#c8ccd2') for k in range(6)]; [B(soil(), True).add(tr(cyl(9, 16, 16, 2), 400+a*42, 240+b*36, 14), '#22262e') for a in (-1, 1) for b in (-1, 1)]; B(glow(6), True).add(tr(cyl(5, 6, 14, 1), 434, 240, 46), NAR)
    m = mat('medusa', .2, noise=.1, trans=.5, coat=.8, ao=.2, emit=.5); B(m, True).add(tr(lathe([(26, 0), (27, 6), (20, 16), (4, 21)], 36), 560, 230, 10), '#8affc8'); [B(m, True).add(tube(cur([(*pol(560, 230, a, 18), 9), (*pol(560, 230, a+.3, 34), 5), (*pol(560, 230, a+.15, 50), 3), (*pol(560, 230, a+.4, 62), 1)]), 2.6, 7, .6), '#5ae0a8') for a in np.arange(9)*TAU/9]; B(glow(4), True).add(tr(ball(7, 14), 560, 230, 26), '#e0fff0')
    bush(840, 330, 116, 0, cols=('#1f5a34', '#2f8a4a', '#6ad070', '#d8ffa8'), blobs=crown(114, 5, 11), leafs=7.5, dens=.1, flowers=(['#ffffff', '#ffc0e0'], .05))
    slab(sbox(20, 420, 620, 470), 10, 20, '#d8a03a', acero(), 3); slab(sbox(20, 436, 620, 454), 18, 24, '#39424f', acero(), 1.4); [slab(Polygon([(30+k*40, 422), (46+k*40, 422), (62+k*40, 434), (46+k*40, 434)]), 19, 21, '#1c2028', pint(), .3) for k in range(14)]
    shoot(out, 0, 0, 1040, 520, 1.4, 40, alpha=True)
if __name__ == '__main__': correr('nave', [suelos, mamparos, pasillos, puente_, criogenia, enfermeria, bodega, camarotes, nido, huerto, muelle, motores, labo, uso], {'piezas': piezas}, alpha=True)
