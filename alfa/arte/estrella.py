"""Estación de combate (3200×3200): «Bastión Aurora», una cubierta octogonal en órbita. Lo que falta de la foto es transparente: por debajo se ve el espacio con un planeta que se mueve con la cámara
(js/146-fotos.js). Isla de mando en el centro, foso de energía con cuatro puentes y ocho sectores: hangar, lanzadera, reactor, invernadero, gran cañón, cantina, taller y sala de cartas.
Diseño propio. python estrella.py salida.png [escala] [muestras] [caja] · … piezas · … planeta"""
from mapa import *
from naval import *
import gente as ge
mundo(3200, lambda X, Y: np.zeros(np.shape(X))); M.sol = dict(sun=2.3, elev=42, az=-130, warm=(1, .93, .84), sky=(.42, .52, .86), skyk=.62, soft=2.2)
C = 1600; CIAN, NAR, ROJ = '#5ae6ff', '#ff9a3a', '#ff4a4a'; NEG = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
AC = ['#8f9bab', '#9ca8b8', '#828e9e', '#a9b4c3']; OSC = ['#4a5464', '#556072', '#414a59', '#606c7f']; BLA = ['#d6dce4', '#e2e7ee', '#c9d0da']
def pol(x, y, a, r): return x+math.cos(a)*r, y+math.sin(a)*r
def oct_(m): k = 600+m*.42; return Polygon([(k, m), (3200-k, m), (3200-m, k), (3200-m, 3200-k), (3200-k, 3200-m), (k, 3200-m), (m, 3200-k), (m, k)])
CUB = oct_(26); PUE = unary_union([sbox(C-115, 0, C+115, 3200), sbox(0, C-115, 3200, C+115)]); FOSO = circle(C, C, 690, 160).difference(circle(C, C, 540, 160)).difference(PUE)
VEN = [circle(x, y, 118, 60) for x in (408, 2792) for y in (468, 2732)]   # miradores de cristal en las cuatro esquinas del octógono
PISO = CUB.difference(FOSO).difference(unary_union(VEN)); shapely.prepare(PISO)
def acero(): return mat('acero', .42, metal=.55, noise=.16, nscale=6, bump=.08, bscale=40, ao=.6, coat=.2)
def pint(): return mat('pintura', .38, noise=.08, nscale=5, ao=.55, coat=.4)
def el(x, y, z, a, b, c, col, m=None, rot=0): B(m or pint(), True).add(tr((ball(1, 24)[0]*np.array([a, b, c]), ball(1, 24)[1]), x, y, z, rot=rot), col)
def neon(P_, c=CIAN, r=2.4, e=5, z=1): B(glow(e), True).add(tube([(*p, z) for p in P_], r, 6), c)
def neonr(reg, c=CIAN, w=4, e=4, z=0): slab(reg.difference(reg.buffer(-w)), z, z+1.6, c, glow(e), .2)
REJ_, TUB_ = [], []
SIN_REJ = []   # sitios con rótulo en el suelo: ahí no cae ninguna rejilla
def placas(reg, t, cols, m=None, z=0):   # chapas de tamaños distintos, con junta, remaches y alguna rejilla
    shapely.prepare(reg); x0, y0, x1, y1 = reg.bounds; ya = set()
    for i in range(int(x0//t), int(x1//t)+1):
        for j in range(int(y0//t), int(y1//t)+1):
            if (i, j) in ya: continue
            w, d = RNG.choice([(1, 1), (1, 1), (2, 1), (1, 2), (2, 2)]); w = w if all((i+a, j+b) not in ya for a in range(w) for b in range(d)) else 1; d = d if all((i+a, j+b) not in ya for a in range(w) for b in range(d)) else 1; ya |= {(i+a, j+b) for a in range(w) for b in range(d)}
            q = sbox(i*t+1.2, j*t+1.2, (i+w)*t-1.2, (j+d)*t-1.2); ent = reg.contains(q); q = q if ent else q.intersection(reg); c = pick(cols, .05); h = z+RNG.uniform(-.6, .6)
            for p in polys(q): p.area > 40 and B(m or chapa()).add(prism(p, z-12, h, 1.6), c)
            if ent and RNG.random() < .3: [B(metal(), True).add(tr(cyl(1.7, 1, 8, .3), a, b, h), '#3a4250') for a in (i*t+8, (i+w)*t-8) for b in (j*t+8, (j+d)*t-8)]
            if ent and RNG.random() < .06: x, y = (i+w/2)*t, (j+d/2)*t; REJ_.append((x, y))
            else: continue
            if not any(k.contains(Point(x, y)) for k in SIN_REJ): B(soil()).add(tr(cbox(44, 44, .8, .2), x, y, h), '#10141c'); [B(metal()).add(tr(cbox(44, 3, 2, .4), x, y-18+k*7.2, h+.6), '#6c788a') for k in range(6)]
def cubierta():
    slab(CUB.difference(FOSO).difference(unary_union(VEN)), -60, -12, '#20252f', acero(), 2); isla = circle(C, C, 540, 160); aro = circle(C, C, 900, 160).difference(circle(C, C, 690, 160)); rest = PISO.difference(circle(C, C, 900, 160)); shapely.prepare(rest)
    placas(PISO.intersection(isla), 62, BLA); placas(PISO.intersection(aro.union(PUE.intersection(circle(C, C, 692))).difference(isla)), 58, OSC); SUE = [['#6f8d9a', '#7e9ba8', '#62808d', '#8aa6b2'], ['#93b0a0', '#a3bfae', '#86a393', '#b0cabb'], ['#a0937e', '#aea18b', '#928570', '#b9ad98'], ['#b0927c', '#bda089', '#a3856f', '#c7ab95'], ['#7b89b0', '#8896bb', '#6e7ca2', '#96a3c6'], ['#a19c8a', '#aea997', '#938e7d', '#bbb6a4'], BLA, AC]   # cada sector, con su chapa: reactor, jardín, cañón, cantina, cartas, hangar, puente y lanzadera
    for k in range(8): cu = rest.intersection(Polygon([(C, C)]+[pol(C, C, (k-.5+q/6)*TAU/8, 2600) for q in range(7)])); placas(cu, 80, SUE[k])
    curb(CUB, 26, -8, 34, ['#39424f', '#465062'], L=120, b=4, m=acero()); solmasa_borde()
    for reg, c in ((FOSO, CIAN),):
        for p in polys(reg): curb(p.buffer(20), 18, -4, 18, ['#39424f', '#465062'], L=60, b=3, m=acero()); neonr(p.buffer(4), c, 4, 4, 2)
    for v in VEN: neonr(v.buffer(13), CIAN, 4, 4, 1); [B(acero()).add(tr(cbox(236, 7, 6, 1.6), *v.centroid.coords[0], -4, rot=a), '#5a6678') for a in (0, math.pi/3, 2*math.pi/3)]; curb(v.buffer(12), 12, -4, 9, ['#39424f', '#465062'], L=40, m=acero()); x, y = v.centroid.coords[0]; luz(x, y, 220, '90,200,255', .05)
    [neonr(circle(C, C, r+2, 160).difference(circle(C, C, r-2, 160)).difference(PUE), c, 9, 3, 1) for r, c in ((888, NAR), (702+14, CIAN))]
    for k in range(48):   # flechas del pasillo circular
        a = k*TAU/48; x, y = pol(C, C, a, 800); min(abs(x-C), abs(y-C)) > 140 and slab(shapely.affinity.rotate(Polygon([(x-16, y-9), (x, y), (x-16, y+9), (x-9, y+9), (x+9, y), (x-9, y-9)]), a+math.pi/2, origin=(x, y), use_radians=True), 0, 1.4, '#e8b83a', pint(), .2)
    for a, w in ((0, 0), (1, 1)):   # franjas de aviso en los puentes
        for s in (-1, 1):
            for q in (548, 684):
                for k in range(11): u, v = C-105+k*21, C+s*q; p = Polygon([(u-10, v-8), (u, v-8), (u+10, v+8), (u, v+8)]); p = p if a == 0 else shapely.affinity.rotate(p, 90, origin=(C, C)); slab(p, 0, 1.2, '#e8b83a', pint(), .2)
    for k in range(8):   # mamparos radiales con hueco de paso y número de sector
        a = k*TAU/8+TAU/16; seg = [(930, 1050), (1230, 1700)]
        for r0, r1 in seg:
            L = LineString([pol(C, C, a, r0), pol(C, C, a, r1)]).intersection(CUB.buffer(-20))
            if L.is_empty or L.length < 30: continue
            slab(L.buffer(15, cap_style=2), 0, 58, '#5a6678', acero(), 4); slab(L.buffer(8, cap_style=2), 57, 62, '#aab5c4', acero(), 1.4); [B(glow(4), True).add(tr(ball(4, 8), *L.interpolate(t).coords[0], 62), NAR) for t in np.arange(18, L.length, 74)]; solpath([tuple(q) for q in L.coords], 17, 26)
            for e in (0, 1): p = L.interpolate(e, normalized=True); B(acero(), True).add(tr(lathe([(25, 0), (25, 52), (18, 66), (8, 70)], 8), p.x, p.y), '#7c8898'); B(glow(5), True).add(tr(cyl(7, 3, 16, .6), p.x, p.y, 69), CIAN); sol(p.x, p.y, 25)
    names = ['REACTOR', 'JARDÍN', 'CAÑÓN', 'CANTINA', 'CARTAS', 'HANGAR', 'PUENTE', 'NAVE']
    for k in range(8): a = k*TAU/8; x, y = pol(C, C, a, 944); d = ((math.degrees(a)+90) % 360); f = d > 95 and d < 265; words(names[k], x, y, 33, .6, 1, '#ffd98a', NEG, emit=.5); [slab(circle(*pol(x, y, q, 88 if q in (0, math.pi) else 0), 7), 0, 1.4, NAR, glow(2), .2) for q in (0, math.pi)]
def solmasa_borde():
    n0 = len(DATA['sol']); [solmasa(p, 26) for p in polys(FOSO.buffer(6))]; fuera = sbox(0, 0, 3200, 3200).difference(CUB.buffer(-14)); [solmasa(p, 34) for p in polys(fuera)]; DATA['agua'] += DATA['sol'][n0:]; del DATA['sol'][n0:]
def consola(x, y, a, w=92, c=CIAN, casco='#c4ccd8', temas=None):   # el pupitre entero está en naval.py; aquí se gasta el mismo azar de antes para no mover lo demás
    [pick([ROJ, NAR, '#6aff8a', CIAN]) for k in range(int((w-14)/8))]; [(RNG.uniform(4, 12), RNG.uniform(-3, 3)) for k in range(int((w-26)/7))]; R_ = random.Random(int(x*7+y*13+w)); grupo(lambda: puesto_(w, c, R_, casco, temas), x, y, 0, a); solcaja(*pol(x, y, a, -8), 50, w+2, a); luz(*pol(x, y, a, 26), 100, '90,220,255', .08)
def silla(x, y, a, c='#3a5a9a'): grupo(lambda: butaca(c, random), x, y, 0, a); sol(x, y, 15)
def bidon(x, y, c=NAR, r=20): B(pint(), True).add(tr(lathe([(r, 0), (r, 14), (r-2, 16), (r-2, 22), (r, 24), (r, 40), (r-4, 44)], 26), x, y), c); B(metal(), True).add(tr(cyl(r*.4, 4, 16, 1), x, y, 44), '#c8d0da'); B(glow(4), True).add(tr(torus(r*.68, 1.4, 26, 6), x, y, 44.6), CIAN); sol(x, y, r)
def cajon(x, y, w=64, d=46, a=0, c='#5a7a9a', h=36): grupo(lambda: (B(pint()).add(tr(cbox(w, d, h, 4), 0, 0), c), B(pint()).add(tr(cbox(w-14, d-14, 3, 1), 0, 0, h), mix(c, '#ffffff', .2)), [B(metal()).add(tr(cbox(8, d+2, h+2, 1.4), q*w*.3, 0), '#39424f') for q in (-1, 1)], B(glow(4)).add(tr(cbox(10, 4, 1, .2), 0, d*.2, h+3), CIAN)), x, y, 0, a); solcaja(x, y, w, d, a)
def mando():
    slab(circle(C, C, 236, 100), 0, 12, '#aeb8c6', acero(), 3); slab(circle(C, C, 226, 100), 11, 14, '#39424f', acero(), 1); neonr(circle(C, C, 230, 100), CIAN, 3, 5, 12); [slab(sector(C, C, 150, 216, a+.05, a+TAU/8-.05), 13, 16, ['#7c8898', '#8c98a8'][k % 2], acero(), 1) for k, a in enumerate(np.arange(8)*TAU/8)]
    slab(star(C, C, 130, 52, 8), 13, 16, '#2f4a8a', pint(), 1); slab(star(C, C, 70, 28, 8, math.pi/8-math.pi/2), 15, 18, '#e8b83a', pint(), 1); neonr(circle(C, C, 142, 90), NAR, 3, 4, 13)
    for k in range(8):
        a = k*TAU/8+TAU/16; consola(*pol(C, C, a, 330), a+math.pi, 150); silla(*pol(C, C, a, 288), a, ['#3a5a9a', '#b8542a'][k % 2])
    for k in range(4): a = k*TAU/4+TAU/8; x, y = pol(C, C, a, 460); B(acero(), True).add(tr(lathe([(40, 0), (40, 10), (28, 16), (24, 70), (34, 80), (34, 90)], 8), x, y), '#8f9bab'); B(glow(5), True).add(tr(lathe([(20, 0), (22, 10), (12, 26), (.4, 30)], 20), x, y, 90), CIAN); sol(x, y, 40); luz(x, y, 220, '90,220,255', .12); lamp(x, y, 140, '#6ae0ff', 14, 12)
    [neonr(circle(*pol(C, C, a+d, 460), 16), CIAN, 3, 4, 0) for a in np.arange(4)*TAU/4 for d in (-.35, .35)]
def caza(x, y, a, c='#d8dee6', c2='#c8482a', s=1):   # caza de alas en flecha
    def en():
        m = pint(); B(m, True).add(tube([(-60, 0, 30), (-30, 0, 34), (40, 0, 32), (96, 0, 27), (122, 0, 25)], 25, 22, 3), c); [B(m).add(prism([(26, s_*14), (-30, s_*106), (-66, s_*112), (-70, s_*96), (-46, s_*18)], 26, 34, 3), c) for s_ in (-1, 1)]; [B(m).add(prism([(-2, s_*52), (-32, s_*100), (-60, s_*106), (-62, s_*98), (-40, s_*52)], 33, 36, 1.4), c2) for s_ in (-1, 1)]; [B(m).add(prism([(-44, s_*12), (-78, s_*34), (-88, s_*34), (-72, s_*10)], 34, 60, 3), c2) for s_ in (-1, 1)]
        el(30, 0, 48, 27, 12, 11, '#1a3a5a', gloss()); el(37, -3, 55, 11, 4, 4, '#8ad8f8', gloss()); [B(metal(), True).add(tube([(-84, s_*14, 30), (-52, s_*14, 32)], 11, 18, 13), '#4a5464') for s_ in (-1, 1)]; [B(glow(6), True).add(tr(tr(cyl(8, 2, 18, .3), tilt=('Y', -1.57)), -84, s_*14, 30), CIAN) for s_ in (-1, 1)]; [B(metal(), True).add(tube([(-34, s_*108, 30), (32, s_*108, 30)], 4.4, 10, 3), '#5a6678') for s_ in (-1, 1)]; [B(glow(4), True).add(tr(ball(3.4, 8), -64, s_*110, 34), ROJ if s_ < 0 else '#6aff8a') for s_ in (-1, 1)]; slab(star(-22, 62, 11, 4.6, 5), 36, 37, '#ffffff', m, .2)
    grupo(en, x, y, 0, a, s); [solcaja(*pol(x, y, a, q*s), 40*s, d*s, a) for q, d in ((90, 40), (50, 60), (12, 90), (-28, 200), (-62, 220))]
def pista(x, y, r, n, c=NAR): slab(circle(x, y, r, 90), 0, 4, '#39424f', acero(), 1.6); neonr(circle(x, y, r-10, 90), c, 5, 3, 3); [slab(sector(x, y, r-34, r-22, a, a+.16), 3, 5, '#e8b83a', pint(), .3) for a in np.arange(20)*TAU/20]; words(str(n), x, y+r*.62, r*.4, 4, 1, '#e8b83a', NEG); [B(glow(6), True).add(tr(cyl(5, 4, 12, 1), *pol(x, y, a, r+9), 0), c) for a in np.arange(8)*TAU/8]; luz(x, y, r*1.6, '255,170,90', .05)
def hangar():   # noroeste
    for k, (x, y, a) in enumerate(((560, 900, -.75), (900, 560, -.85))): pista(x, y, 160, k+1); caza(x, y, a, c2=['#c8482a', '#2f6ac8'][k], s=1.05)
    for x, y, a in ((1010, 890, .4), (1070, 830, .9), (680, 1160, 0), (430, 1130, .2)): cajon(x, y, a=a, c=pick(['#5a7a9a', '#b8743a', '#6a8a5a']))
    [bidon(x, y, c) for x, y, c in ((720, 700, '#c8482a'), (766, 676, '#e8b83a'), (690, 742, '#e8b83a'))]
    def carro(): B(pint()).add(tr(cbox(96, 50, 16, 4), 0, 0, 8), '#e8a83a'); B(pint()).add(tr(cbox(30, 44, 22, 5), 32, 0, 14), '#e8a83a'); B(gloss()).add(tr(cbox(16, 36, 3, 1), 34, 0, 36), '#1a3a5a'); [B(soil(), True).add(tr(tr(cyl(11, 9, 18, 2), tilt=('X', 1.57)), a, b*25+4, 11), '#1a1d24') for a in (-30, 32) for b in (-1, 1)]; [B(metal(), True).add(tube([(-34+k*14, -14, 28), (-34+k*14, 14, 28)], 5, 10), '#c8d0da') for k in range(4)]
    grupo(carro, 780, 960, 0, .8); solcaja(780, 960, 98, 54, .8)
def puente():   # norte: ventanal panorámico y puestos de pilotaje
    for k in range(7): x = 1330+k*90; B(acero()).add(tr(cbox(82, 26, 46, 4), x, 78), '#7c8898'); ventanal(x, 74, 70, 20, 46.4, random.Random(k+3)); B(glow(3)).add(tr(cbox(68, 2.4, 2, .3), x, 90, 46), CIAN)
    wall(1286, 64, 630, 30); slab(rrect(1300, 150, 1900, 470, 40), 0, 10, '#8f9bab', acero(), 3); slab(rrect(1312, 162, 1888, 458, 34), 9, 12, '#39424f', acero(), 1); neonr(rrect(1306, 156, 1894, 464, 36), CIAN, 3, 4, 10)
    for k, x in enumerate((1420, 1600, 1780)): consola(x, 232, math.pi/2, 140, [CIAN, NAR, CIAN][k]); silla(x, 290, -math.pi/2, '#b8542a')
    grupo(lambda: butaca('#d9a02e', random, True), 1600, 400, 14, -math.pi/2); sol(1600, 400, 15); [consola(1600+s*230, 400, math.pi/2+s*1.2, 80, NAR) for s in (-1, 1)]
    for s in (-1, 1): B(acero(), True).add(tr(lathe([(44, 0), (44, 12), (30, 20), (30, 26)], 40), 1600+s*380, 330), '#7c8898'); B(glow(3), True).add(tr(cyl(26, 3, 36, .5), 1600+s*380, 330, 26), CIAN); sol(1600+s*380, 330, 44); DATA.setdefault('holo', []).append([1600+s*380, 330])
def lanzadera():   # noreste: nave de transporte grande con rampa
    X, Y, A = 2330, 870, 2.36; pista(X, Y, 292, 3, CIAN)
    def en():
        m = pint(); B(m).add(prism(Polygon([(-190, -70), (110, -76), (186, -44), (206, 0), (186, 44), (110, 76), (-190, 70)]), 12, 64, 12), '#dfe4ea'); B(m).add(prism(Polygon([(-170, -44), (90, -48), (150, -24), (160, 0), (150, 24), (90, 48), (-170, 44)]), 62, 84, 10), '#eef1f5'); [B(m).add(prism([(40, s*74), (-60, s*176), (-150, s*182), (-160, s*74)], 22, 38, 5), '#cfd6df') for s in (-1, 1)]; [B(m).add(prism([(-20, s*110), (-74, s*168), (-140, s*172), (-144, s*110)], 37, 41, 1.6), '#2f6ac8') for s in (-1, 1)]; [B(m).add(prism([(-150, s*24), (-206, s*38), (-214, s*30), (-196, s*20)], 80, 116, 4), '#2f6ac8') for s in (-1, 1)]
        B(gloss()).add(prism(Polygon([(116, -30), (156, -18), (164, 0), (156, 18), (116, 30)]), 84, 90, 3), '#1a3a5a'); [B(gloss()).add(tr(cbox(22, 12, 2, .6), -120+k*42, s*30, 84), '#1a3a5a') for k in range(5) for s in (-1, 1)]; slab(sbox(-170, -6, 88, 6), 84, 86, '#e8b83a', m, .4); [B(metal(), True).add(tube([(-222, s*q, 44), (-180, s*q, 44)], 19, 22, 22), '#4a5464') for s in (-1, 1) for q in (24, 62)]; [B(glow(5), True).add(tr(tr(cyl(14, 2, 20, .4), tilt=('Y', -1.57)), -222, s*q, 44), CIAN) for s in (-1, 1) for q in (24, 62)]; [slab(sbox(-168+k*46, s*50-(17 if s < 0 else 0), -166+k*46, s*50+(17 if s > 0 else 0)), 63.6, 65, '#9aa4b2', m, .2) for k in range(7) for s in (-1, 1)]; [slab(sbox(-186, s*58, 104, s*58+1.6), 63.6, 65, '#9aa4b2', m, .2) for s in (-1, 1)]   # juntas del casco
        [(B(acero(), True).add(tr(tr(lathe([(17, 0), (26, 34), (24, 34), (14, 4)], 26), tilt=('Y', -1.57)), -214, s*q, 44), '#39424f'), B(glow(6), True).add(tr(tr(cyl(15, 2, 20, .4), tilt=('Y', -1.57)), -218, s*q, 44), CIAN)) for s in (-1, 1) for q in (24, 62)]; [B(pint()).add(prism([(-60, s*96), (-52, s*96), (-134, s*170), (-142, s*170)], 38.4, 41.6, .6), '#e8b83a') for s in (-1, 1)]
        [B(acero()).add(tr(cbox(26, 18, 5, 1.6), -100+k*62, s*18, 84), '#aab5c4') for k in range(3) for s in (-1, 1)]; B(metal(), True).add(tube([(-60, 0, 84), (-60, 0, 112)], 2, 8), '#8f9bab'); el(-60, 0, 114, 4, 4, 4, ROJ, glow(6)); [slab(irreg(Point(-190+RNG.uniform(-10, 40), RNG.uniform(-60, 60)).buffer(RNG.uniform(8, 18)), -4, 6, k, 12), 64.2, 64.8, '#8a8f98', m, .1) for k in range(7)]   # toberas, franjas, tapas, antena y hollín
    grupo(en, X, Y, 0, A); [solcaja(*pol(X, Y, A, q), 80, d, A) for q, d in ((170, 80), (110, 140), (40, 160), (-40, 250), (-110, 350), (-180, 150))]; [cajon(x, y, a=a, c=pick(['#5a7a9a', '#b8743a'])) for x, y, a in ((2660, 1080, .3), (2700, 1140, .1), (2090, 640, -.4), (2050, 580, 0))]; [bidon(2760, 1040+k*46, '#2f6ac8') for k in range(2)]
def reactor():   # este: núcleo en su pozo, con conductos y condensadores
    x, y = 2830, 1600; [slab(circle(x, y, r, 90), a, b, c, acero(), 2) for r, a, b, c in ((190, 0, 10, '#7c8898'), (172, 9, 13, '#39424f'))]; ringstones(x, y, 104, 134, 12, 12, 34, ['#aeb8c6', '#9ca8b8'], gap=5, b=5, m=acero()); B(glow(7), True).add(tr(ball(66, 48), x, y, 40), '#7af0ff'); [B(acero(), True).add(tr(torus(80, 6, 60, 10), x, y, 48, tilt=t), '#c4ccd8') for t in (('X', .55), ('Y', .6))]; sol(x, y, 134); luz(x, y, 560, '110,230,255', .14); lamp(x, y, 150, '#7af0ff', 60, 30); neonr(circle(x, y, 182, 90), CIAN, 4, 5, 11)
    for k in range(6): a = k*TAU/6+.52; B(acero(), True).add(tube(cur([(*pol(x, y, a, 128), 34), (*pol(x, y, a, 170), 40), (*pol(x, y, a, 214), 20), (*pol(x, y, a, 236), 6)]), 11, 14), '#e8a83a'); B(acero(), True).add(tr(lathe([(32, 0), (32, 12), (24, 18), (24, 56), (30, 62), (14, 72)], 20), *pol(x, y, a, 254)), '#8f9bab'); B(glow(5), True).add(tr(torus(24, 3, 30, 7), *pol(x, y, a, 254), 40), CIAN); sol(*pol(x, y, a, 254), 32)
    [consola(2520, 1600+s*110, 0, 120, NAR) for s in (-1, 1)]; [cajon(3070, 1600+q, 50, 90, 0, '#5a6678', 60) for q in (-260, -150, 150, 260)]
    DATA['nucleo'] = [x, y]
def jardin():   # sureste: invernadero hidropónico con un árbol en su burbuja
    x, y = 2330, 2330; r = circle(x, y, 250, 90); x, y = 2480, 2480; g = irreg(circle(x, y, 210), -20, 20, 3, 40, 10); curb(g, 13, 0, 24, ['#d6dce4', '#c4ccd8'], L=50, m=pint()); slab(g.buffer(-11), 4, 14, '#2f5a34', soil(), 1); x, y = 2476, 2478; ag = unary_union([irreg(circle(x-72, y+88, 62), -9, 9, 5, 24, 5), LineString(cur([(x-72, y+88), (x-128, y+20), (x-112, y-62), (x-62, y-126)])).buffer(11)]); sen = LineString(cur([(x+178, y-88), (x+118, y-22), (x+58, y+56), (x-4, y+46), (x-22, y+20)])); arco = lambda r0, r1, a0, a1: Polygon([pol(x, y, e, r1) for e in np.linspace(a0, a1, 30)]+[pol(x, y, e, r0) for e in np.linspace(a1, a0, 30)]).buffer(-6).buffer(6); PAR = [(arco(*q), c) for q, c in (((132, 178, -2.05, -.95), ['#ff6ab8', '#ffa8dc', '#ffffff']), ((132, 176, .35, 1.15), ['#ffd84a', '#ff9a3a', '#fff2b0']), ((92, 120, .5, 1.2), ['#8ad8ff', '#5a9aff', '#ffffff']))]
    lawn(g.buffer(-14).difference(unary_union([ag.buffer(8), circle(x-2, y-32, 40), *[q.buffer(5) for q, _ in PAR], *[Point(sen.interpolate(k, normalized=True)).buffer(16) for k in np.linspace(0, 1, 9)]])), 14, .11, ('#3f8a45', '#5ab058', '#2f7040'), (5, 10)); solmasa(g, 28); ax, ay = x-2, y-32; ringstones(ax, ay, 26, 40, 13, 13, 8, ['#d6dce4', '#c4ccd8'], b=2, m=pint()); tree(ax, ay, 82, 4, '#6b4a30'); DATA['copa'].append([ax, ay, 82, 'h', 0]); neonr(g.buffer(8), '#6aff9a', 4, 3, 0); luz(x, y, 380, '120,255,170', .05)
    # dentro: estanque con nenúfares y arroyo, sendero de losas hasta el árbol, parterres en arco y bolas de luz
    pool(ag.buffer(3), 14.4, water('estanque', '#0b4a62', '#49c8cc', '#e4ffff', scale=2.6), 44, 4); orilla = ag.buffer(6).exterior
    for q in np.arange(0, orilla.length, 13): px, py = orilla.interpolate(q).coords[0]; s_ = RNG.uniform(6, 10); B(stone()).add(tr(rock(s_, .7), px, py, 15, rot=RNG.uniform(0, 6)), pick(['#c4ccd8', '#a4b0c0', '#e2e7ee'], .06))
    for px, py, s_ in ((-88, 70, 12), (-60, 104, 14), (-96, 108, 10), (-50, 78, 9)): B(leaf(), True).add(tr(cyl(s_, 1.4, 22, .6), x+px, y+py, 15), '#4ea85a'); flower(x+px+2, y+py, 17.5, s_*.5, pick(['#ffd0ec', '#ffffff']), n=7)
    for q in np.linspace(0, 1, 9): px, py = sen.interpolate(q, normalized=True).coords[0]; B(pint()).add(tr(prism(irreg(circle(0, 0, 15.5, 16), -1.6, 1.6, int(q*20), 10, 3).simplify(.6), 13, 19, 2), px, py), pick(['#d6dce4', '#c4ccd8'], .05)); neonr(circle(px, py, 9, 20), '#6aff9a', 1.8, 2.6, 19)
    for q, cols in PAR: curb(q.buffer(5), 5, 13, 9, ['#e2e7ee', '#d0d8e2'], L=26, b=1.4, m=pint()); slab(q, 13, 17, '#3a2618', soil(), 0); flowerbed(q.buffer(-4), 17, cols, .02, 5.4)
    for px, py, s_ in ((150, 6, 17), (142, 52, 13), (-150, -86, 16), (-158, 24, 13), (4, 152, 17), (34, 164, 12), (-20, -168, 13), (112, -128, 13)): g.buffer(-14).contains(Point(x+px, y+py)) and bush(x+px, y+py, s_, 20, cols=('#2f7a3a', '#5ab04a', '#9ad85a', '#e4f8a0'), leafs=4)
    for px, py in ((-24, 72), (96, -72), (-106, -100), (62, 104), (-150, 66)): B(acero(), True).add(tr(cyl(7, 8, 16, 1.6), x+px, y+py, 14), '#8f9bab'); B(glow(5), True).add(tr(ball(6, 14), x+px, y+py, 25), '#b8ffd0')
    for k in range(5):   # bancales con luz rosa
        bx, by = [(2140, 2420), (2140, 2510), (2140, 2600), (2420, 2800), (2560, 2800)][k]; B(pint()).add(tr(cbox(118, 56, 22, 5), bx, by), '#d6dce4'); [bush(bx-40+q*27, by, 15, 20, cols=[('#1f5a3a', '#2f8a4a', '#6ac05a', '#c8f080'), ('#5a1f3a', '#a8325a', '#e0608a', '#ffb0c8')][(k+q) % 2], leafs=4) for q in range(4)]; B(glow(4)).add(tr(cbox(110, 4, 3, .6), bx, by-24, 34), '#ff8af0'); solcaja(bx, by, 118, 56); luz(bx, by, 130, '255,140,240', .05)
    [depositoagua(px, py, 46, random.Random(int(px))) for px, py in ((2760, 2290), (2300, 2790))]
def canon():   # sur: el gran cañón de haz apunta al espacio
    x, y = 1600, 2790; [slab(circle(x, y, r, 90), a, b, c, acero(), 2) for r, a, b, c in ((200, 0, 12, '#7c8898'), (180, 11, 15, '#39424f'))]; B(acero(), True).add(tr(lathe([(140, 0), (139, 16), (133, 32), (122, 46), (106, 58), (86, 68), (62, 75), (34, 79), (.4, 80)], 96), x, y, 14), '#aeb8c6'); neonr(circle(x, y, 190, 90), ROJ, 4, 4, 13)
    zc = lambda r: float(np.interp(r, [0, 34, 62, 86, 106, 122, 133, 139], [80, 79, 75, 68, 58, 46, 32, 16]))+14   # blindaje de la cúpula: gajos con junta, remaches y una escotilla
    for k in range(10): a = k*TAU/10+.16; B(cloth(), True).add(tube([(x+math.cos(a)*r, y+math.sin(a)*r, zc(r)-.2) for r in (52, 70, 88, 106, 120, 131, 138)], 1.5, 6), '#4c5665'); [B(metal(), True).add(tr(ball(2.5, 10), x+math.cos(a+e)*r, y+math.sin(a+e)*r, zc(r)), '#d4dce6') for e in (-.07, .07) for r in (66, 84, 102, 118, 130)]
    for r in (52, 112): B(cloth(), True).add(tr(torus(r, 1.4, 90, 6), x, y, zc(r)-.2), '#4c5665')
    for k in range(5): a = k*TAU/10+.16+TAU/20+(k > 2)*TAU/2; B(pint()).add(tr(cbox(26, 9, 2.4, 1), x+math.cos(a)*92, y+math.sin(a)*92, zc(92)-1.4, rot=a+math.pi/2), ['#e8b83a', '#39424f'][k % 2])
    for s in (-1, 1): B(acero(), True).add(tube([(x+s*40, y-60, 84), (x+s*40, y+120, 88), (x+s*40, y+300, 84)], 21, 20, 15), '#6c788a'); [B(acero(), True).add(tr(tr(torus(22, 5, 30, 8), tilt=('X', 1.57)), x+s*40, y+q, 87), '#e8a83a') for q in (40, 110, 180, 250)]; B(glow(5), True).add(tr(ball(12, 16), x+s*40, y+302, 84), ROJ); solcaja(x+s*40, y+210, 44, 190)
    B(pint()).add(tr(cbox(74, 90, 26, 8), x, y-34, 80), '#c8482a'); B(gloss()).add(tr(cbox(50, 26, 4, 2), x, y-60, 105), '#1a3a5a'); sol(x, y, 140); luz(x, y, 330, '255,90,80', .1); [consola(x+s*300, y-60, math.pi/2+s*1.57, 110, ROJ) for s in (-1, 1)]
    for s in (-1, 1): [(B(pint(), True).add(tr(lathe([(17, 0), (17, 44), (12, 58), (3, 66)], 20), x+s*(330+k*42), y+110), '#d6dce4'), B(glow(4), True).add(tr(torus(15, 2, 24, 6), x+s*(330+k*42), y+110, 44), ROJ), sol(x+s*(330+k*42), y+110, 18)) for k in range(3)]
def litera(X, Y, k):   # litera con cabecero, manta arrugada con su embozo, almohada hundida y las cosas de cada cual
    c = ['#3a5a9a', '#c8482a', '#4a8a5a'][k]; G = random.Random(50+k); cl = cloth(); ar = lambda u, v: 2.2*math.sin(u*7+v*5+k)*math.sin(v*9-u*4+k*2)+1.3*math.sin(u*17+v*6+k)
    B(pint()).add(tr(cbox(84, 152, 16, 6), X, Y), '#6a7688'); B(pint()).add(tr(cbox(84, 12, 40, 4), X, Y-72), '#8a96a8'); B(pint()).add(tr(cbox(84, 9, 27, 4), X, Y+73), '#8a96a8'); B(glow(2.4)).add(tr(cbox(40, 3, 1.4, .4), X, Y-72, 40), '#ffe2b0'); B(cl).add(tr(cbox(70, 134, 12, 6), X, Y, 16), '#e8ecf2')
    tor = [.12, -.2, 0][k]; bor = lambda u: .02+.05*math.sin(u*5+k)+tor*(u-.5)   # la manta no llega recta: cada una se levantó a su manera
    B(cl, True).add(malla_(lambda u, v: (X-39+78*u, Y-20+(bor(u)+v*(1-bor(u)))*88, 29+6*(math.sin(math.pi*min(1, max(0, u)))**.35)+ar(u, v)-(5 if u in (0, 1) else 0)-(7 if v == 1 else 0)), 26, 30), c)
    B(cl, True).add(malla_(lambda u, v: (X-38+76*u, Y-30+bor(u)*88+v*18, 30.5+6.4*(math.sin(math.pi*u)**.35)+2.6*math.sin(math.pi*v)+ar(u, .1)*.6-(5 if u in (0, 1) else 0)), 26, 6), mix(c, '#ffffff', .62))
    B(cl, True).add(malla_(lambda u, v: (X-25+50*u+G_o(k, v), Y-62+28*v, 27+11*(math.sin(math.pi*u)*math.sin(math.pi*v))**.4-4.2*math.exp(-((u-.5)**2*9+(v-.5)**2*8))+.6*math.sin(u*21+v*8)), 22, 14), '#fbfcfe')
    if k == 0: B(cl).add(tr(cbox(17, 24, 3.4, 1), X+16, Y+18, 37, rot=.5), '#e8b83a'); B(cl).add(tr(cbox(14, 21, .6, .1), X+16, Y+18, 40.2, rot=.5), '#fff6dc')
    elif k == 1: B(gloss(), True).add(tube(cur([(X-22, Y+16, 38), (X-24, Y+4, 40), (X-10, Y-2, 41), (X+2, Y+6, 40), (X, Y+17, 38)]), 1.8, 8), '#22262e'); [B(gloss(), True).add(tr(cyl(6, 5, 18, 1.6), X+a, Y+17, 36), '#2f9ad0') for a in (-22, 0)]
    else: [B(cl, True).add(tr(ball(r, 14), X+a, Y+b, 36+h), q) for a, b, r, h, q in ((-8, 26, 8.5, 0, '#c98d4a'), (-8, 14, 6.6, 3, '#d89c58'), (-13, 10, 2.6, 6, '#b87a3a'), (-3, 10, 2.6, 6, '#b87a3a'), (-17, 22, 3.4, 0, '#d89c58'), (1, 22, 3.4, 0, '#d89c58'), (-13, 34, 3.8, 0, '#d89c58'), (-3, 34, 3.8, 0, '#d89c58'))]   # un osito
def G_o(k, v): return (2, -3, 0)[k]*(v-.5)*2
def malla_(f, nu, nv): V = [f(i/nu, j/nv) for i in range(nu+1) for j in range(nv+1)]; return (np.array(V, float), [[i*(nv+1)+j, (i+1)*(nv+1)+j, (i+1)*(nv+1)+j+1, i*(nv+1)+j+1] for i in range(nu) for j in range(nv)])
def cantina():   # suroeste: mesas, barra y literas
    x0, y0 = 690, 2270; slab(circle(728, 2474, 216, 80).intersection(PISO), 0, 3, '#7a4a34', pint(), .6); neonr(circle(728, 2474, 216, 80).intersection(PISO.buffer(-4)), NAR, 4, 3, 2)
    B(pint()).add(tr(cbox(60, 270, 36, 6), 560, 2480), '#c4ccd8'); B(glow(2)).add(tr(cbox(4, 260, 3, .6), 592, 2480, 30), NAR); B(wood()).add(tr(cbox(66, 276, 4, 1.4), 560, 2480, 36), '#8a5a3a'); solcaja(560, 2480, 66, 276); [B(gloss(), True).add(tr(cyl(5, 10, 14, 1), 560+RNG.uniform(-18, 18), 2370+k*26, 40), pick([CIAN, '#ff8ad0', '#ffd84a', '#8aff9a'])) for k in range(9)]; [(B(metal(), True).add(tr(cyl(3, 18, 10, 1), 622, 2380+k*50), '#6c788a'), B(pint(), True).add(tr(cyl(14, 7, 22, 3), 622, 2380+k*50, 17), '#c8482a')) for k in range(5)]
    for x, y in ((760, 2370), (850, 2520), (730, 2620)): B(metal(), True).add(tr(cyl(7, 24, 14, 1), x, y), '#6c788a'); B(pint(), True).add(tr(cyl(38, 5, 36, 2), x, y, 24), '#e2e7ee'); [B(gloss(), True).add(tr(cyl(9, 1.6, 18, .5), *pol(x, y, a, 20), 29), pick(['#5a7a9a', '#e8a83a'])) for a in (0, 2.1, 4.2)]; [silla(*pol(x, y, a, 58), a+math.pi, '#b8542a') for a in (.5, 2.6, 4.7)]; sol(x, y, 38)
    for k in range(3): X, Y = 690+k*96, 2880; litera(X, Y, k); solcaja(X, Y, 80, 150)
def cartas():   # oeste: sala de cartas estelares
    x, y = 380, 1600; [slab(circle(x, y, r, 90), a, b, c, acero(), 2) for r, a, b, c in ((200, 0, 8, '#7c8898'), (188, 7, 10, '#1a2238'))]; [slab(circle(x, y, r, 80).difference(circle(x, y, r-2, 80)), 10, 11, '#3a6a9a', glow(1.4), .1) for r in (70, 118, 166)]; B(acero(), True).add(tr(lathe([(54, 0), (54, 14), (34, 22), (34, 30)], 40), x, y, 8), '#8f9bab'); B(glow(4), True).add(tr(cyl(29, 3, 36, .5), x, y, 37), CIAN); sol(x, y, 54); DATA.setdefault('holo', []).append([x, y]); luz(x, y, 330, '90,200,255', .1)
    for a in (-2.4, -1.57, 1.57, 2.4): consola(*pol(x, y, a, 262), a+math.pi, 120, CIAN)
    consola(112, 1600, 0, 150, NAR); [cajon(640, 1600+s*200, 50, 50, .2, '#5a7a9a') for s in (-1, 1)]
def detalles():
    seed(44)
    for k in range(16):   # torretas de defensa en el borde y luces de posición
        a = k*TAU/16+TAU/32; p = CUB.buffer(-64).exterior.interpolate(CUB.buffer(-64).exterior.project(Point(*pol(C, C, a, 1700)))); x, y = p.x, p.y; b = math.atan2(y-C, x-C)
        peana(x, y); DATA.setdefault('torretas', []).append([round(x), round(y), round(b, 2)])
    [B(glow(6), True).add(tr(ball(6, 10), *CUB.buffer(-12).exterior.interpolate(t).coords[0], 26), [CIAN, ROJ][int(t//150) % 2]) for t in np.arange(0, CUB.exterior.length, 150)]
    for k in range(16):   # bancos de luz del pasillo circular
        if k in (13, 14): continue   # pisarían el borde de la plataforma 3
        a = k*TAU/16+TAU/32; x, y = pol(C, C, a, 868); B(acero(), True).add(tr(lathe([(17, 0), (17, 6), (9, 10), (9, 52), (15, 56), (15, 60)], 10), x, y), '#8f9bab'); B(glow(6), True).add(tr(lathe([(10, 0), (8, 8), (.4, 11)], 14), x, y, 60), '#fff0d0'); sol(x, y, 17); luz(x, y, 170, '255,235,200', .06)
    P_ = PISO.difference(circle(C, C, 910)).buffer(-30)
    for _ in range(16):   # tuberías del suelo con válvula
        x, y = RNG.uniform(200, 3000), RNG.uniform(200, 3000); L = [(x, y), (x+RNG.choice((-1, 1))*RNG.uniform(60, 140), y)]; L.append((L[1][0], y+RNG.choice((-1, 1))*RNG.uniform(60, 140)))
        if P_.contains(LineString(L).buffer(20)) and all(LineString(L).distance(Point(a, b)) > r+30 for a, b, r in DATA['sol']): [B(acero(), True).add(tube(cur([(p[0]+q, p[1]+q, 4) for p in L]), 4.4, 10), c) for q, c in ((0, '#c87a3a'), (11, '#5a8ab0'))]; TUB_.append(L); [brida((L[i][0]+5.5), (L[i][1]+5.5), 0 if i == 0 else math.pi/2, 11) for i in (0, 2)]
# ---------------------------------------------------------------- la vida de cada sector (encima de lo anterior, con su propio azar)
def cab(P_, r=3.4, c='#1c2028', z=0): B(cloth(), True).add(tube(cur([(*p, z+r) for p in P_]), r, 8), c)
def raya(P_, w=4, c='#e8b83a', z=0): [slab(q, z, z+1.3, c, pint(), .2) for q in polys(LineString(P_).buffer(w, cap_style=2, join_style=2).intersection(PISO.buffer(-34))) if q.area > 20]
def trazos(P_, w=4, c='#e8b83a', L=26, h=16):
    l = LineString(P_); t = 0
    while t < l.length: raya([l.interpolate(t).coords[0], l.interpolate(min(t+L, l.length)).coords[0]], w, c); t += L+h
def alfombra(reg, c, t): rug(reg, 1, c, t, 5, 6)
def taq(x, y, n, a, c): grupo(lambda: [(B(pint()).add(tr(cbox(38, 40, 62, 2), (k-(n-1)/2)*40, 0), pick([c], .06)), B(pint()).add(tr(cbox(30, 30, 1, .3), (k-(n-1)/2)*40, 0, 62), mix(c, '#ffffff', .18)), B(metal()).add(tr(cbox(4, 3, 16, .6), (k-(n-1)/2)*40+11, 21, 28), '#c8ccd2')) for k in range(n)], x, y, 0, a); solcaja(x, y, 40*n, 42, a)
def conten(x, y, a, c, n, L=214, W=88, h=70, z=0):
    def en(): B(pint()).add(tr(cbox(L, W, h, 3), 0, 0, z), c); [B(pint()).add(tr(cbox(6, W-14, 3, 1), -L/2+18+k*14, 0, z+h-.5), mix(c, '#ffffff', .12)) for k in range(int((L-30)/14)+1)]; [B(acero()).add(tr(cbox(16, 16, h+3, 2), p*(L/2-6), q*(W/2-6), z), '#39424f') for p in (-1, 1) for q in (-1, 1)]; [B(pint()).add(tr(cbox(L-8, 7, 4, 1.4), 0, q*(W/2-4), z+h-1), mix(c, '#000000', .25)) for q in (-1, 1)]; B(pint()).add(tr(cbox(84, 38, 3, .8), 0, 0, z+h+1), mix(c, '#000000', .4)); words(n, 0, 0, 24, z+h+4, .8, '#f0e8d8', NEG)
    grupo(en, x, y, 0, a); z or solcaja(x, y, L, W, a)
def mampara(k, t, d):   # punto pegado al mamparo k: t = distancia al centro, d = separación (+ hacia el sector siguiente) y su ángulo
    a = k*TAU/8+TAU/16; x, y = pol(C, C, a, t); return x-math.sin(a)*d, y+math.cos(a)*d, a
def torretas():   # ocho peanas en el paso entre sectores y las dieciséis del borde: la cabeza la dibuja el juego (piezas) y se activan con monedas
    for k in range(8):
        x, y, a = mampara(k, 990, 62*(-1 if k in (4, 6, 7) else 1)); slab(circle(x, y, 46, 40), 0, 2, '#2b323d', pint(), .4); [slab(sector(x, y, 38, 45, q*TAU/12, (q+.5)*TAU/12, 5), 1.6, 3, '#e8b83a', pint(), .2) for q in range(12)]; peana(x, y); DATA.setdefault('torretas', []).append([round(x), round(y), round(a, 2)])
def peana(x, y): B(acero(), True).add(tr(lathe([(32, 0), (32, 12), (25, 20), (24, 30), (18, 34), (.4, 34)], 30), x, y), '#6c788a'); B(glow(3.4), True).add(tr(torus(28.5, 1.7, 36, 7), x, y, 16), NAR); [B(metal(), True).add(tr(cyl(2.6, 2, 8, .5), *pol(x, y, q*TAU/6, 21), 32), '#c8d0da') for q in range(6)]; sol(x, y, 32)
def v_mando():
    [(slab(sector(C, C, 231, 269, m-w, m+w, 60), .1, .9, '#1f3358', pint(), .3), slab(sector(C, C, 266, 269, m-w, m+w, 60), .9, 1.3, '#e8b83a', pint(), .1)) for m, w in ((-math.pi/2, .72), (math.pi/2, 1.02))]   # el rótulo va en claro sobre una banda azul: azul sobre la chapa no se leía
    letters('BASTIÓN AURORA', C, C, 245, -math.pi/2, 25, 1, 1.6, pint(), '#f4f7ff', NEG, .096); letters('ÓRBITA ALTA · CUBIERTA UNO', C, C, 257, math.pi/2, 21, 1, 1.6, pint(), '#f4f7ff', NEG, .073, flip=True)
    for k in range(72): a = k*TAU/72; r = 424 if k % 6 else 414; slab(sector(C, C, r, 436, a-.004, a+.004, 3), 0, 1.4, '#7f8fa6' if k % 6 else '#3a5a9a', pint(), .1)
    [slab(p, 0, 1.4, '#3a5a9a', pint(), .1) for p in polys(circle(C, C, 441, 120).difference(circle(C, C, 438, 120)))]
    for k in range(4): a = k*TAU/4; [slab(shapely.affinity.rotate(Polygon([(q, 0), (q-20, -26), (q-8, -26), (q+14, 0), (q-8, 26), (q-20, 26)]), a, origin=(0, 0), use_radians=True).__class__([(C+u*math.cos(a)-v*math.sin(a), C+u*math.sin(a)+v*math.cos(a)) for u, v in [(q, 0), (q-20, -26), (q-8, -26), (q+14, 0), (q-8, 26), (q-20, 26)]]), 0, 1.5, '#e8b83a', pint(), .2) for q in (474, 500)]
    for k in range(8): a = k*TAU/8+TAU/16; b = (round((a-TAU/8)/(TAU/4)))*TAU/4+TAU/8; cab([pol(C, C, a, 350), pol(C, C, a, 384), pol(C, C, a*.55+b*.45, 408), pol(C, C, b+(a-b)*.16, 432)], 4, ['#2f4a8a', '#39424f'][k % 2])
def v_hangar():
    m = pint(); raya([(724, 1010), (905, 1130)], 3); raya([(790, 912), (962, 1030)], 3); trazos([(756, 962), (930, 1080)], 4, '#f0e4c0'); trazos([(700, 780), (780, 700)], 4, '#f0e4c0')   # calles de rodaje
    X, Y, A = 772, 236, 2.75; slab(rrect(X-168, Y-138, X+168, Y+138, 20).difference(rrect(X-162, Y-132, X+162, Y+132, 16)), 0, 1.4, '#e8b83a', m, .2); [slab(Polygon([(X-162+q, Y+118), (X-150+q, Y+118), (X-162+q, Y+132), (X-174+q, Y+132)]).intersection(rrect(X-162, Y-132, X+162, Y+132, 16)), 0, 1.4, '#e8b83a', m, .1) for q in range(18, 330, 26)]; caza(X, Y, A, '#c4ccd8', '#3f8a5a', .92)   # taller: un tercer caza con las tripas fuera
    def tripas(): B(soil()).add(tr(cbox(52, 20, 2, .5), -18, 0, 57), '#1a1e26'); [B(metal(), True).add(tube([(-40+q*11, -8, 60), (-40+q*11, 8, 60)], 2.4, 8), ['#c87a3a', '#8f9bab', '#e8a83a', '#5a8ab0'][q]) for q in range(4)]; B(glow(4), True).add(tr(ball(4, 10), 2, 0, 61), NAR); B(m).add(tr(cbox(54, 24, 2.4, .8), -18, 52, 38, rot=.3), '#c4ccd8')
    grupo(tripas, X, Y, 0, A, .92)
    def motor(): [B(metal()).add(tr(cbox(8, 58, 26, 2), q, 0), '#e8a83a') for q in (-26, 26)]; B(acero(), True).add(tube([(-48, 0, 38), (-30, 0, 38), (34, 0, 38), (52, 0, 38)], 22, 28, 15), '#6c788a'); [B(metal(), True).add(tr(tr(torus(22.6, 2.4, 34, 8), tilt=('Y', 1.57)), q, 0, 38), '#c8d0da') for q in (-32, -14, 4, 22)]; B(glow(4), True).add(tr(tr(cyl(15, 2, 24, .4), tilt=('Y', 1.57)), 51, 0, 38), CIAN); [B(cloth(), True).add(tube(cur([(-20+q*16, -18, 52), (-10+q*16, -34, 30), (-24+q*16, -46, 4)]), 2, 8), c) for q, c in enumerate(('#c8482a', '#e8b83a', '#2f6ac8'))]
    grupo(motor, 640, 356, 0, .5); solcaja(640, 356, 110, 60, .5); cab([(640, 330), (672, 300), (716, 262)], 3, '#c8482a')
    def tool(): B(m).add(tr(cbox(74, 40, 44, 4), 0, 0), '#c8482a'); B(m).add(tr(cbox(64, 30, 1.4, .4), 0, 0, 44), '#2b323d'); [B(metal(), True).add(tube([(-24+q*10, -9, 46.6), (-24+q*10, 9, 46.6)], 1.7, 8, 2.6), ['#c8d0da', '#e8a83a'][q % 2]) for q in range(6)]
    grupo(tool, 902, 142, 0, .3); solcaja(902, 142, 74, 40, .3); [(B(m, True).add(tr(lathe([(10, 0), (10, 2), (7, 3), (2, 24), (.4, 25)], 18), x, y), '#ff7a2a'), B(m, True).add(tr(lathe([(5.6, 9), (4.2, 15)], 16), x, y), '#ffffff')) for x, y in ((590, 90), (956, 356), (600, 390))]
    slab(rrect(62, 660, 330, 990, 18).difference(rrect(68, 666, 324, 984, 14)), 0, 1.4, ROJ, m, .2); words('COMBUSTIBLE', 296, 826, 28, .6, 1, '#ff7a6a', NEG, rot=math.pi/2, emit=.6)   # depósito
    for k, y in enumerate((760, 890)):
        def dep(): [B(metal()).add(tr(cbox(10, 78, 18, 2), q, 0), '#4a5464') for q in (-42, 42)]; B(acero(), True).add((lambda g: (g[0]*np.array([1, 1, 1]), g[1]))(tube([(-78, 0, 44), (-70, 0, 44), (70, 0, 44), (78, 0, 44)], 36, 34, 36)), '#d6dce4'); [el(q*78, 0, 44, 14, 36, 36, '#d6dce4', acero()) for q in (-1, 1)]; [B(m, True).add(tr(tr(torus(36.4, 2.6, 40, 8), tilt=('Y', 1.57)), q, 0, 44), ['#c8482a', '#e8b83a'][k]) for q in (-46, 0, 46)]; B(metal(), True).add(tr(lathe([(9, 0), (9, 6), (4, 8), (4, 14), (10, 15), (10, 18)], 18), 20, 0, 78), '#e8b83a')
        grupo(dep, 158, y, 0, 0); solcaja(158, y, 184, 72)
    cab([(250, 760), (300, 742), (330, 700), (372, 742), (408, 806)], 6, '#39424f'); cab([(250, 890), (316, 928), (366, 960), (402, 946)], 6, '#39424f'); luz(160, 820, 260, '255,120,90', .06)
def v_puente():
    tar = rrect(1316, 166, 1884, 454, 32); placas(tar, 48, ['#3b4555', '#414c5d', '#353f4e', '#465265'], z=12.4)   # la tarima, chapa a chapa, con una rosa de rumbos alrededor del capitán
    [slab(circle(1600, 398, r, 90).difference(circle(1600, 398, r-w, 90)).intersection(tar.buffer(-6)), 12.6, 13.8, c, m_, .1) for m_ in (pint(),) for r, w, c in ((74, 3, '#e8b83a'), (54, 1.6, '#7a90c0'), (100, 1.6, '#5a6c92'))]; [slab(Polygon([pol(1600, 398, a, 72), pol(1600, 398, a+.05, 80), pol(1600, 398, a, 98 if k % 4 else 112), pol(1600, 398, a-.05, 80)]).intersection(tar.buffer(-6)), 12.6, 14, '#e8b83a' if k % 4 == 0 else '#8fa4d0', pint(), .1) for k, a in enumerate(np.arange(16)*TAU/16)]
    for k, s, d in ((5, 1, 60), (6, -1, -60)):   # armarios de ordenadores contra los mamparos, con sus luces y sus cables por el suelo
        for q, t in enumerate((1330, 1440, 1550)):
            x, y, a = mampara(k, t, d)
            armario(x, y, a if s < 0 else a+math.pi, random.Random(60+k*9+q), 2 if q != 1 else 1)
            e = (1600-s*300, 210+q*70); cab([(x+s*26, y+4), (x*.6+e[0]*.4, y+16+q*8), (x*.25+e[0]*.75, e[1]+12), e], 3.6, [CIAN, '#2f4a8a', '#39424f'][q] if q else '#2f6ac8')
    alfombra(sbox(1532, 474, 1668, 616), '#24386e', '#e8b83a'); slab(star(1600, 545, 40, 16, 8), 3, 4.6, '#e8b83a', cloth(), .3); [(pot(x, 540, 24, None), sol(x, 540, 24)) for x in (1470, 1730)]
    [trazos([(x, 60), (x, 470)], 2.4, '#7a90c0', 14, 12) for x in (1276, 1924)]
def v_nave():
    m = pint(); slab(rrect(2262, 74, 2596, 372, 16).difference(rrect(2269, 81, 2589, 365, 12)), 0, 1.4, '#e8b83a', m, .2); words('CARGA', 2430, 398, 30, .6, 1, '#e8b83a', NEG)
    conten(2390, 140, 0, '#b8542a', 'BA-07'); conten(2400, 244, .04, '#2f6a8a', 'BA-12'); conten(2436, 190, -.08, '#c89a2a', 'BA-31', z=72); conten(2524, 316, 0, '#4a7a5a', 'BA-19', L=110)
    def grua(): B(m).add(tr(cbox(88, 60, 20, 5), 0, 0, 8), '#e8a83a'); B(m).add(tr(cbox(38, 48, 40, 6), -16, 0, 20), '#e8a83a'); B(gloss()).add(tr(cbox(26, 38, 3, 1), -14, 0, 60), '#1a3a5a'); [B(metal()).add(tr(cbox(66, 8, 5, 1), 76, q*14, 3), '#8f9bab') for q in (-1, 1)]; B(metal()).add(tr(cbox(8, 48, 54, 2), 42, 0, 10), '#39424f'); [B(soil(), True).add(tr(tr(cyl(12, 10, 18, 2), tilt=('X', 1.57)), a, b*30+5, 12), '#1a1d24') for a in (-28, 28) for b in (-1, 1)]; B(m).add(tr(cbox(44, 44, 34, 3), 80, 0, 9), '#5a7a9a')
    grupo(grua, 2210, 480, 0, -.9); solcaja(2222, 464, 130, 60, -.9)
    # cinta transportadora con su arco de rayos: las cajas las mueve el juego
    X, y0, y1 = 3070, 640, 926; B(acero()).add(tr(cbox(86, y1-y0, 18, 3), X, (y0+y1)/2), '#5a6678'); B(soil()).add(tr(cbox(64, y1-y0-10, 2, .4), X, (y0+y1)/2, 18), '#20252f'); [B(cloth()).add(tr(cbox(62, 2, .8, .1), X, y, 20), '#39424f') for y in np.arange(y0+16, y1-8, 17)]; [B(m).add(tr(cbox(8, y1-y0, 8, 1.4), X+s*38, (y0+y1)/2, 18), '#e8a83a') for s in (-1, 1)]; solcaja(X, (y0+y1)/2, 88, y1-y0)
    B(m).add(tr(cbox(112, 58, 14, 5), X, 790, 62), '#c4ccd8'); [B(m).add(tr(cbox(12, 58, 64, 3), X+s*50, 790), '#aeb8c6') for s in (-1, 1)]; B(glow(3)).add(tr(cbox(70, 5, 1.4, .3), X, 772, 76), '#6aff8a'); words('RAYOS X', X, 796, 17, 76, 1, '#2b323d', NEG); [B(glow(5), True).add(tr(ball(3.4, 8), X+s*46, 814, 77), ROJ) for s in (-1, 1)]; DATA['cinta'] = [X, y0, y1]
    trazos([(3012, 890), (2900, 890), (2660, 880)], 4, '#5ae6ff'); [cajon(x, y, w, d, a, c) for x, y, w, d, a, c in ((2980, 720, 54, 46, .1, '#6a8a5a'), (2968, 776, 46, 40, -.2, '#b8743a'))]
def v_reactor():
    x, y = 2830, 1600; m = pint(); shapely.prepare(PISO)
    for k in range(40): a = k*TAU/40; q = sector(x, y, 300, 314, a, a+TAU/80, 5); shapely.affinity.translate(q, 0, 0).intersects(sbox(3040, 1290, 3110, 1910)) or slab(q, 0, 1.4, '#e8b83a', m, .2)
    for px, py in ((2664, 1286), (2664, 1914)):   # trébol de radiación
        slab(circle(px, py, 44, 40), 0, 1.4, '#e8b83a', m, .2); [slab(sector(px, py, 11, 36, -math.pi/2+k*TAU/3-.52, -math.pi/2+k*TAU/3+.52, 10), 1, 2.4, '#20252f', m, .2) for k in range(3)]; slab(circle(px, py, 7, 20), 1, 2.4, '#20252f', m, .2)
    for k in range(6):   # canales de refrigerante: surco con luz del condensador al muro
        a = k*TAU/6+.52; L = LineString([pol(x, y, a, 290), pol(x, y, a, 900)]).intersection(CUB.buffer(-30)).difference(circle(C, C, 905, 160)); L = min(getattr(L, 'geoms', [L]), key=lambda s: s.distance(Point(x, y)));
        if L.length < 40: continue
        cu = Polygon([(C, C), pol(C, C, -TAU/16+.02, 2600), pol(C, C, 0, 2600), pol(C, C, TAU/16-.02, 2600)]); L = L.intersection(cu.buffer(-26)); L = min(getattr(L, 'geoms', [L]), key=lambda s: s.distance(Point(x, y)))
        slab(L.buffer(11, cap_style=2), 0, 1.6, '#2b323d', m, .3); slab(L.buffer(4, cap_style=2), 1, 2.6, '#2fb8d8', glow(2.2), .2); [slab(LineString([L.interpolate(t-1), L.interpolate(t+1)]).buffer(13, cap_style=2), 1.4, 3.6, '#5a6678', acero(), .3) for t in np.arange(10, L.length, 34)]
    for q in range(3):   # botellones de refrigerante contra el mamparo de abajo
        X, Y, a = mampara(0, 1400+q*92, -72); B(acero(), True).add(tr(lathe([(36, 0), (36, 70), (30, 84), (14, 92), (.4, 93)], 34), X, Y), '#d6dce4'); [B(glow(2.4), True).add(tr(torus(36.4, 2.2, 40, 7), X, Y, z), CIAN) for z in (30, 64)]; B(metal(), True).add(tr(lathe([(9, 0), (9, 8), (13, 9), (13, 13)], 16), X, Y, 92), '#c8482a'); sol(X, Y, 36); cab([(X-32, Y-14), (X-56, Y-30), (X-74, Y-32), (2836, 2076)] if q == 0 else [(X-24, Y-26), (X-46, Y-50), (X-70, Y-56), (X-76, Y-64)], 5, '#5a8ab0')
    X, Y, a = mampara(7, 1470, 62); taq(X, Y, 5, a, '#e8b83a'); X, Y, a = mampara(7, 1310, 70); grupo(lambda: (B(m, True).add(tr(cyl(30, 4, 36, 1.4), 0, 0), '#c4ccd8'), B(soil(), True).add(tr(cyl(22, 1, 30, .2), 0, 0, 4), '#2b323d'), [B(metal(), True).add(tube([(q, 0, 0), (q, 0, 70)], 2.6, 10), '#e8b83a') for q in (-28,)], B(metal(), True).add(tube(cur([(-28, 0, 70), (-14, 0, 78), (0, 0, 74)]), 2.6, 10), '#e8b83a'), B(metal(), True).add(tr(lathe([(12, 0), (8, 6), (2, 8)], 24), 0, 0, 66), '#e8b83a')), X, Y, 0, a); sol(X, Y, 26)   # taquillas de trajes y ducha de emergencia
def v_jardin():
    x, y = 2972, 2392; r = irreg(circle(x, y, 118), -9, 9, 71, 30, 8); curb(r, 12, 0, 22, ['#d6dce4', '#c4ccd8'], L=44, m=pint()); slab(r.buffer(-10), 4, 14, '#2f5a34', soil(), 1); lawn(r.buffer(-13).difference(circle(x+14, y-10, 30)), 14, .11, ('#4a9a4a', '#6ac05a', '#35803f'), (5, 10)); solmasa(r, 26); ringstones(x+14, y-10, 20, 30, 10, 13, 8, ['#d6dce4', '#c4ccd8'], b=2, m=pint()); tree(x+14, y-10, 74, 7, '#6b4a30'); DATA['copa'].append([x+14, y-10, 74, 'h', 0]); neonr(r.buffer(7), '#6aff9a', 4, 3, 0)
    for q in range(15): a = q*TAU/15+.2; flower(*pol(x, y, a, 88+RNG.uniform(-10, 8)), 19, RNG.uniform(5, 7), pick(['#ffffff', '#ffb0e8', '#ffd84a', '#8ad8ff']), n=7)
    BA = [('#7ad05a', '#b8f07a', 'lechuga'), ('#3f8a3a', '#e2402f', 'tomate'), ('#c8a03a', '#f0d070', 'trigo'), ('#4a9a4a', '#ff9a3a', 'zanahoria')]
    for k in range(4):   # más bancales, cada uno con lo suyo
        bx, by = [(2296, 2985), (2434, 2985), (2572, 2985), (2694, 2892)][k]; g1, g2, n = BA[k]; B(pint()).add(tr(cbox(126, 62, 22, 5), bx, by), '#d6dce4'); B(soil()).add(tr(cbox(112, 48, 3, .6), bx, by, 21), '#3a2618'); B(glow(4)).add(tr(cbox(116, 4, 3, .6), bx, by-28, 36), '#ff8af0'); solcaja(bx, by, 126, 62); luz(bx, by, 130, '255,140,240', .04)
        for i in range(5):
            for j in range(2):
                px, py = bx-44+i*22, by-9+j*21
                if n == 'lechuga': [B(leaf(), True).add(tr(prism([(0, -3.4), (8.6-w*1.6, -4.4), (10.4-w*1.6, 0), (8.6-w*1.6, 4.4), (0, 3.4)], 0, 1, .2), px, py, 24+w*2.4, rot=w*.5+u*TAU/7, tilt=('Y', -.2-w*.2)), pick([g1, g2], .06)) for w in range(3) for u in range(7)]
                elif n == 'trigo': [B(leaf(), True).add(tube([(px+RNG.uniform(-7, 7), py+RNG.uniform(-7, 7), 24), (px+RNG.uniform(-11, 11), py+RNG.uniform(-11, 11), 48)], .9, 5, 2.6), pick([g1, g2], .06)) for _ in range(9)]
                else: bush(px, py, 9.5, 24, cols=('#2a6a2f', g1, '#7ac05a', '#b8e88a'), leafs=4); [B(gloss(), True).add(tr(ball(3.1, 10), px+a, py+b, 35), g2) for a, b in ((-4, 2), (4, -3), (1, 5))]
    [cab(P_, 4.6, '#3a8ac8') for P_ in ([(2296, 2834), (2284, 2880), (2300, 2920), (2296, 2954)], [(2326, 2824), (2390, 2872), (2424, 2914), (2432, 2954)], [(2760, 2334), (2800, 2360), (2850, 2370)])]
    for k, (px, py) in enumerate(((2850, 2560), (2930, 2590))):   # colmenas: también en órbita hace falta miel
        B(wood()).add(tr(cbox(54, 54, 34, 3), px, py), ['#e8b83a', '#f0f3f7'][k]); [B(wood()).add(tr(cbox(58, 58, 3, .8), px, py, z), '#b9803f') for z in (12, 24)]; B(metal()).add(tr(cbox(60, 60, 6, 2), px, py, 34), '#c4ccd8'); slab(shapely.affinity.translate(Polygon([pol(0, 0, q*TAU/6, 13) for q in range(6)]), px, py), 40, 41.4, '#e8a83a', pint(), .3); solcaja(px, py, 56, 56)
    DATA['colmena'] = [2890, 2575]; V = CUB.buffer(-28).difference(CUB.buffer(-54)).intersection(Polygon([(2150, 3200), (2760, 3200), (3200, 2760), (3200, 2260), (2900, 2300), (2300, 2900)]))   # la hierba se escapa por las juntas de la pared
    for i, p in enumerate(polys(V.intersection(unary_union([irreg(circle(*V.boundary.interpolate(t).coords[0], 46), -16, 16, 90+i, 14, 8) for i, t in enumerate(np.arange(20, V.length, 190))])))): p.area > 300 and lawn(p.buffer(-1), 0, .1, ('#3f8a45', '#5ab058', '#2f7040'), (4, 9))
def v_canon():
    x, y = 1600, 2790; m = pint()
    for k in range(37):   # limbo graduado de puntería
        a = math.radians(k*5-0); r = 246 if k % 3 else 258; slab(sector(x, y, 226, r, a-.006, a+.006, 3), 0, 1.4, '#e8b83a' if k % 3 else '#ffffff', m, .1)
    slab(Polygon([pol(x, y, a, 226) for a in np.linspace(0, math.pi, 60)]+[pol(x, y, a, 222) for a in np.linspace(math.pi, 0, 60)]), 0, 1.4, '#e8b83a', m, .1); [words(str(abs(k)), *pol(x, y, math.pi/2+math.radians(k), 276), 20, .6, 1, '#ffd98a', NEG) for k in (-60, -30, 30, 60)]
    for k in range(15): p = Polygon([(1500+k*15, 3128), (1508+k*15, 3128), (1500+k*15, 3164), (1492+k*15, 3164)]).intersection(sbox(1500, 3120, 1700, 3166)); p.area > 5 and slab(p, 0, 1.4, ROJ, m, .1)
    def bala(z=0): B(metal(), True).add(tube([(-44, 0, 15+z), (22, 0, 15+z)], 14, 24, 14), '#e8b83a'); B(m, True).add(tube([(22, 0, 15+z), (36, 0, 15+z), (50, 0, 15+z), (58, 0, 15+z)], 14, 24, 2), '#c8482a'); [B(metal(), True).add(tr(tr(torus(14.4, 1.6, 26, 6), tilt=('Y', 1.57)), q, 0, 15+z), '#39424f') for q in (-38, 16)]
    def pila(): [B(acero()).add(tr(cbox(8, 156, 10, 2), q, 0), '#39424f') for q in (-30, 30)]; [grupo(bala, 0, -58+q*29, 6) for q in range(5)]; [grupo(bala, 0, -44+q*29, 31) for q in range(4)]; [B(acero()).add(tr(cbox(12, 10, 52, 2), q, s*78), '#e8a83a') for q in (-30, 30) for s in (-1, 1)]
    grupo(pila, 1284, 3010, 0, math.pi/2); solcaja(1284, 3010, 164, 116); [slab(q, 0, 1.4, '#39424f', m, .3) for q in polys(LineString(cur([(1366, 3010), (1410, 2990), (1432, 2940), (1430, 2880)])).buffer(26, cap_style=2).difference(LineString(cur([(1366, 3010), (1410, 2990), (1432, 2940), (1430, 2880)])).buffer(21, cap_style=2)))]; grupo(bala, 1424, 2960, 4, -1.25, .8); solcaja(1424, 2960, 84, 24, -1.25)   # munición y su raíl
    for q in range(2):   # condensadores del haz
        X, Y = 1880+q*92, 2996; B(acero(), True).add(tr(lathe([(38, 0), (38, 10), (30, 14), (30, 62), (36, 66), (36, 74), (14, 80), (.4, 81)], 34), X, Y), '#6c788a'); [B(metal(), True).add(tr(torus(31, 3.4, 40, 8), X, Y, z), '#c87a3a') for z in (20, 28, 36, 44, 52)]; B(glow(5), True).add(tr(ball(11, 18), X, Y, 82), ROJ); sol(X, Y, 38); cab([(X-20, Y-32), (X-50-q*30, Y-66), (1830, 2900-q*16), (1786, 2866-q*18)], 7, ['#39424f', '#c8482a'][q])
def v_cantina():
    m = pint(); cl = cloth()
    for q in range(3):   # recreativas contra el mamparo
        x, y, a = mampara(3, 1330+q*78, -62); c = ['#8a3ac8', '#c83a6a', '#2f8ac8'][q]
        def arc(): B(m).add(tr(cbox(58, 66, 62, 5), 0, 0), c); B(m).add(tr(cbox(48, 26, 4, 1.4), 0, -16, 62), mix(c, '#000000', .35)); B(glow(1.6)).add(tr(cbox(44, 26, 1.4, .4), 0, 6, 62), ['#123a5a', '#3a1240', '#123a2a'][q]); [B(glow(4)).add(tr(cbox(5, 5, 1, .2), u, v, 63.4), k_) for u, v, k_ in ((-14, 0, '#ffd84a'), (-2, 8, '#ff6ab8'), (12, 2, CIAN), (6, 14, '#6aff8a'), (-10, 13, '#ffffff'))]; B(m).add(tr(cbox(50, 16, 5, 1.4), 0, 28, 44), '#2b323d'); B(gloss(), True).add(tr(ball(4, 10), -14, 28, 53), ROJ); [B(gloss(), True).add(tr(cyl(2.8, 2.4, 10, .6), 2+u*8, 28, 49), k_) for u, k_ in enumerate((CIAN, '#ffd84a', '#6aff8a'))]
        grupo(arc, x, y, 0, a+math.pi); solcaja(x, y, 58, 66, a); luz(x+10, y+40, 110, ['190,110,255', '255,110,170', '110,190,255'][q], .1)
    R = circle(238, 2440, 128, 60); alfombra(R, '#7a2a4a', '#ffb45a'); rug(circle(238, 2440, 64, 50), 4.4, '#5a1f3a', '#ffd98a', 5, 6)   # rincón de sofás
    def sofa(L): B(cl).add(tr(cbox(L, 62, 18, 7), 0, 0), '#2f6a7a'); B(cl).add(tr(cbox(L, 20, 34, 7), 0, -24), '#3a7f90'); [B(cl).add(tr(cbox(18, 60, 27, 7), s*(L/2-9), 0), '#3a7f90') for s in (-1, 1)]; [B(cl).add(tr(cbox((L-44)/n-3, 40, 9, 5), (q-(n-1)/2)*(L-44)/n, 6, 17), '#4a96a8') for n in [2 if L > 120 else 1] for q in range(n)]; B(cl).add(tr(cbox(26, 24, 9, 6), -L/4, -4, 27, rot=.5), '#ffb45a')
    grupo(lambda: sofa(176), 112, 2440, 0, -math.pi/2); solcaja(112, 2440, 62, 176); grupo(lambda: sofa(92), 366, 2440, 0, math.pi/2+.2); solcaja(366, 2440, 62, 92)
    B(wood()).add(tr(prism(rrect(-46, -30, 46, 30, 14), 14, 20, 2), 246, 2444), '#8a5a3a'); solcaja(246, 2444, 92, 60); [B(gloss(), True).add(tr(cyl(6, 9, 16, 1), 246+u, 2444+v, 20), c) for u, v, c in ((-24, -8, '#ffffff'), (20, 10, '#5a8ab0'))]; [B(cl).add(tr(cbox(17, 24, 1, .2), 246+u, 2444+v, 20.4+k, rot=r_), c) for k, (u, v, r_, c) in enumerate(((4, -6, .3, '#e8b83a'), (8, -4, -.2, '#c8482a')))]
    def pong(): B(pint()).add(tr(cbox(158, 88, 5, 1), 0, 0, 30), '#2a7a5a'); [B(pint()).add(tr(cbox(a, b, .8, .1), u, v, 35), '#f0f6f2') for a, b, u, v in ((158, 2.4, 0, -42.6), (158, 2.4, 0, 42.6), (2.4, 88, -77.6, 0), (2.4, 88, 77.6, 0), (158, 1.4, 0, 0))]; B(cl).add(tr(cbox(2, 96, 11, .4), 0, 0, 35), '#ffffff'); [B(metal()).add(tr(cbox(6, 6, 30, 1), u*66, v*34), '#39424f') for u in (-1, 1) for v in (-1, 1)]; [(B(gloss(), True).add(tr(cyl(10, 2.4, 22, .7), u, v, 35.4), c), B(wood()).add(tr(cbox(14, 4, 3, 1), u+14*math.cos(r_), v+14*math.sin(r_), 35.4, rot=r_), '#b9803f')) for u, v, r_, c in ((-52, 16, 2.4, '#c8482a'), (46, -20, -.6, '#2b323d'))]; B(gloss(), True).add(tr(ball(2.6, 10), 18, 14, 38), '#ffffff')
    grupo(pong, 972, 2690, 0, 1.96); solcaja(972, 2690, 158, 88, 1.96)
    for q in range(2):   # máquinas de bebida y de comida
        x, y, a = mampara(2, 1390+q*82, 60); c = ['#c8482a', '#2f6ac8'][q]
        def ven(): B(m).add(tr(cbox(74, 54, 74, 5), 0, 0), c); B(m).add(tr(cbox(62, 40, 1.4, .4), 0, 0, 74), mix(c, '#ffffff', .16)); B(glow(2.6)).add(tr(cbox(50, 6, 1.4, .3), 0, 16, 75.2), '#fff0d0'); [B(gloss(), True).add(tr(cyl(4.4, 1.6, 14, .4), -20+u*13.4, -4, 75), k_) for u, k_ in enumerate(('#ffd84a', '#6aff8a', '#ff8ad0', CIAN))]
        grupo(ven, x, y, 0, a); solcaja(x, y, 74, 54, a); luz(x-40, y, 110, '255,220,170', .05)
    [alfombra(rrect(655+k*96, 2972, 725+k*96, 3018, 10), ['#24386e', '#7a2a22', '#2a5a3a'][k], '#ffd98a') for k in range(3)]; taq(850, 3090, 4, 0, '#8a6a4a'); [(pot(px, py, 21, None), sol(px, py, 21)) for px, py in ((592, 2850), (470, 2130))]
def v_cartas():
    m = pint(); CO = [[(120, 1870), (170, 1920), (150, 1990), (230, 1965), (300, 1905), (360, 1945)], [(470, 1860), (540, 1890), (600, 1850), (560, 1950), (500, 1985)], [(560, 1290), (620, 1330), (585, 1400)], [(90, 1330), (140, 1290), (215, 1310), (255, 1270)], [(420, 1890), (440, 1960), (400, 2030)]]
    for P_ in CO:   # constelaciones embutidas en el suelo
        [slab(LineString([a, b]).buffer(1.5), 0, 1.6, '#6f9af0', glow(1.5), .1) for a, b in zip(P_, P_[1:])]; [(slab(star(*p, RNG.uniform(9, 14), 3.4, 4), 1, 2.8, '#eaf2ff', glow(2.6), .2)) for p in P_]
    def tele(): B(m, True).add(tr(lathe([(52, 0), (52, 8), (44, 12)], 44), 0, 0), '#39424f'); B(glow(3), True).add(tr(torus(47, 2, 48, 7), 0, 0, 10), CIAN); [B(metal(), True).add(tube([(0, 0, 46), pol(0, 0, q*TAU/3+.5, 36)+(12,)], 4, 10), '#8f9bab') for q in range(3)]; B(m, True).add(tube([(-58, 0, 44), (-20, 0, 52), (62, 0, 70)], 15, 26, 21), '#e2e7ee'); B(gold(), True).add(tube([(58, 0, 69), (70, 0, 71.6)], 23, 28, 23), '#d9a441'); B(gloss(), True).add(tube([(69, 0, 71.4), (72, 0, 72)], 19, 26, 19), '#1f5a9a'); B(gold(), True).add(tube([(-66, 0, 42), (-56, 0, 44.4)], 10, 20, 12), '#d9a441'); B(metal(), True).add(tube([(-30, -17, 66), (16, -19, 76)], 4.4, 12), '#39424f')
    grupo(tele, 190, 1176, 0, -2.75, 1.1); sol(190, 1176, 58)
    X, Y = 420, 1250; B(m, True).add(tr(lathe([(66, 0), (66, 10), (60, 14), (.4, 14)], 60), X, Y), '#24304e'); [B(gold(), True).add(tr(torus(r, .9, 60, 6), X, Y, 16), '#d9a441') for r in (24, 38, 52)]; B(glow(3), True).add(tr(ball(11, 24), X, Y, 24), '#ffd070'); [B(gloss(), True).add(tr(ball(s, 16), *pol(X, Y, a, r), 20), c) for a, r, s, c in ((.6, 24, 4.4, '#c8784a'), (2.9, 38, 6.4, '#3a9ad8'), (4.6, 52, 7.6, '#e0b070'), (1.7, 52, 5, '#8a6ad0'))]; B(gold(), True).add(tr(torus(11, 1.2, 28, 6), *pol(X, Y, 4.6, 52), 21, tilt=('X', .4)), '#f0e0b0'); sol(X, Y, 66); DATA['orrery'] = [X, Y, 59]
    x, y, a = mampara(3, 1420, 150)   # mesa de cartas, con el planisferio abierto, y archivador de rollos
    def mesa(): B(wood()).add(tr(cbox(214, 112, 30, 4), 0, 0), '#6b4a30'); B(wood()).add(tr(cbox(206, 104, 2, .6), 0, 0, 30), '#8a5f3c'); B(cloth()).add(tr(cbox(144, 84, 1, .2), -22, 0, 32), '#1c2c5a'); [slab(circle(-22+u*32, 0, 27, 40).difference(circle(-22+u*32, 0, 25.6, 40)), 33, 33.8, '#8ab0f0', cloth(), .1) for u in (-1, 1)]; [slab(LineString([(-22+u*32-26, v), (-22+u*32+26, v)]).intersection(circle(-22+u*32, 0, 26, 40)).buffer(.5), 33, 33.8, '#8ab0f0', cloth(), .1) for u in (-1, 1) for v in (-13, 0, 13)]; [slab(star(-22+RNG.uniform(-58, 58), RNG.uniform(-24, 24), 3, 1.2, 4), 33.6, 34.4, '#fff2c0', cloth(), .1) for _ in range(20)]; [B(cloth(), True).add(tube([(66, -34+q*13, 37), (98, -30+q*13, 37)], 5, 14), pick(['#f0e4c8', '#e0cfa8'])) for q in range(4)]; B(gold()).add(tr(cbox(48, 5, 2, .6), 40, 30, 32, rot=-.5), '#d9a441'); B(gold(), True).add(tube([(22, 36, 34), (40, 44, 36), (30, 50, 34)], 1.5, 8), '#e8c060'); B(gloss(), True).add(tr(cyl(7, 11, 18, 1), 86, 40, 32), '#c8482a')
    grupo(mesa, x, y, 0, a+math.pi); solcaja(x, y, 214, 112, a)
    x, y, a = mampara(3, 1420, 44); grupo(lambda: (B(wood()).add(tr(cbox(230, 40, 54, 3), 0, 0), '#5a3d28'), [B(cloth(), True).add(tr(tube([(0, -17, 0), (0, 17, 0)], 6.6, 14), -102+q*17, 0, 60), pick(['#f0e4c8', '#d8e2f0', '#e8d0b0'])) for q in range(13)]), x, y, 0, a); solcaja(x, y, 230, 40, a)
def v_miradores():   # un banco para sentarse a mirar el planeta y un catalejo de moneda en cada mirador
    for v in VEN:
        x, y = v.centroid.coords[0]; a = math.atan2(C-y, C-x)
        for d in (-.5, .5):
            bx, by = pol(x, y, a+d, 172)
            def ban(): [B(acero()).add(tr(cbox(10, 24, 14, 2), q, 0), '#39424f') for q in (-28, 28)]; [B(wood()).add(tr(cbox(82, 8, 4, 1.2), 0, -10+q*10, 14), pick(['#b9803f', '#a8733a'], .05)) for q in range(3)]
            grupo(ban, bx, by, 0, a+d+math.pi/2); solcaja(bx, by, 82, 30, a+d+math.pi/2)
        bx, by = pol(x, y, a+1.35, 154); grupo(lambda: (B(acero(), True).add(tr(lathe([(15, 0), (15, 5), (5, 9), (5, 44)], 20), 0, 0), '#8f9bab'), B(m_, True).add(tube([(-20, 0, 46), (24, 0, 52)], 8, 18, 11), '#c8482a'), B(gold(), True).add(tube([(22, 0, 51.6), (28, 0, 52.4)], 11.6, 20, 11.6), '#d9a441')), bx, by, 0, math.atan2(y-by, x-bx)) if (m_ := pint()) else None; sol(bx, by, 15)
def cuna(k): return Polygon([(C, C)]+[pol(C, C, (k-.5+q/6)*TAU/8, 2600) for q in range(7)])
def v_uso():   # lo que deja la gente que trabaja aquí: suelo con registros, rejas, aceite y roces, y enseres medianos arrimados a los mamparos
    lib = PISO.difference(circle(C, C, 985, 90)).buffer(-52); no = {0: [circle(2830, 1600, 400)], 1: [circle(2480, 2480, 262)], 2: [sbox(1330, 2560, 1870, 3090)], 3: [circle(728, 2474, 236), circle(240, 2440, 170), circle(975, 2690, 130), sbox(620, 2780, 960, 3130)], 4: [circle(380, 1600, 236), sbox(60, 1230, 660, 1420), sbox(80, 1830, 660, 2060)], 5: [circle(900, 560, 200), circle(560, 896, 200), sbox(50, 640, 430, 1000), sbox(590, 80, 960, 400)], 6: [sbox(1280, 60, 1920, 630)], 7: [sbox(2250, 60, 2610, 420), circle(2330, 870, 330), sbox(2620, 850, 3140, 910)]}; FI = unary_union([Point(*p).buffer(46) for p in REJ_]+[LineString(q).buffer(26) for q in TUB_])
    MU = [('generador', 0, 1280, -78), ('bobina', 0, 1640, -70), ('carrito', 7, 1640, 70), ('robot', 0, 1180, -130), ('bobina', 1, 1330, -70), ('carrito', 1, 1500, -72), ('generador', 2, 1320, -76), ('bobina', 2, 1460, -70), ('carrito', 2, 1560, -72), ('robot', 3, 1200, -120), ('bobina', 3, 1560, -70), ('armario', 4, 1330, -64), ('armario', 3, 1340, 64), ('carrito', 4, 1500, -72), ('bobina', 5, 1240, -70), ('generador', 4, 1420, 76), ('robot', 6, 1190, 120), ('carrito', 6, 1290, 72), ('bobina', 6, 1620, 72), ('robot', 5, 1180, 130), ('carrito', 2, 1300, 72), ('bobina', 1, 1280, 72)]
    CO = ['#c8482a', '#2f6ac8', '#4a8a5a', '#d9a02e']
    for i, (t, k, d0, s) in enumerate(MU):
        R_ = random.Random(700+i); x, y, a = mampara(k, d0, s)
        if not cabe(x, y, dict(generador=62, armario=52, carrito=36).get(t, 32), CUB.buffer(-40)): print('no cabe', t, k, d0, s); continue
        carrito(x, y, a, R_, CO[i % 4]) if t == 'carrito' else generador(x, y, a, R_, ['#e8a83a', '#4a8a5a', '#3a6a9a'][i % 3]) if t == 'generador' else bobina(x, y, R_, CO[(i+1) % 4]) if t == 'bobina' else armario(x, y, a, R_, 2) if t == 'armario' else robot(x, y, R_.uniform(0, 6), R_)
    for k in range(8): reg = lib.intersection(cuna(k).buffer(-60)).difference(FI); reg = reg.difference(unary_union(no[k])) if no[k] else reg; suelovivo(reg, [8, 6, 6, 6, 7, 9, 5, 8][k], 80+k, c=[CIAN, '#ff9a4a'][k % 2])
    an = circle(C, C, 872, 90).difference(circle(C, C, 724, 90)).difference(PUE.buffer(10)).difference(FI); suelovivo(an, 7, 99, ['roce', 'aceite', 'roce'], 30)
def vida():
    for i, f in enumerate((torretas, v_mando, v_hangar, v_puente, v_nave, v_reactor, v_jardin, v_canon, v_cantina, v_cartas, v_miradores, v_uso)): seed(2600+i); f()
# ---------------------------------------------------------------- piezas (miran a +x) y planeta
def piezas(out):
    def trip(c1, c2, casco=None, piel='#e6b48c', pelo='#3a2a1c', extra=None):
        B(pint(), True).add(tr(lathe([(13, 0), (14, 12), (11, 22), (5, 26)], 26), 0, 0), c1); [el(0, s*11, 21, 6.4, 6, 5.6, c2) for s in (-1, 1)]; ge.brazo(1, [(9, 13, 18), (17, 9, 19)], c1, piel); ge.brazo(-1, [(9, -13, 18), (17, -9, 19)], c1, piel); B(pint()).add(tr(cbox(12, 18, 16, 4), -12, 0, 8), c2)
        if casco: el(1, 0, 32, 10.6, 10, 10, casco, gloss()); el(6, 0, 33, 6.6, 8, 6.6, '#1a3a5a', gloss()); el(8, -3, 38, 2.4, 1.6, 1.2, '#c8f0ff', gloss())
        else: ge.cabeza(piel, pelo, 0)
        extra and extra()
    L_ = [lambda: trip('#d6dce4', '#c8482a', '#f0f3f7'), lambda: trip('#3a5a9a', '#e8b83a', None, '#c98d63', '#1c1a22'), lambda: trip('#e8a83a', '#39424f', '#e8a83a', extra=lambda: B(metal(), True).add(tube([(17, 9, 19), (38, 4, 20)], 3, 10), '#8f9bab')), lambda: trip('#5a8a6a', '#d6dce4', None, '#f0c8a4', '#c86a2a'), lambda: trip('#39424f', '#5ae6ff', '#39424f')]
    for i, f in enumerate(L_): seed(930+i); grupo(f, 65+i*130, 70, 0, 0, 1.6)
    def robot(): [B(soil(), True).add(tr(cbox(34, 9, 11, 4), 0, s*14), '#22262e') for s in (-1, 1)]; B(pint()).add(tr(cbox(32, 26, 22, 7), 0, 0, 7), '#e8ecf2'); B(pint(), True).add(tr(lathe([(12, 0), (12, 8), (8, 14), (2, 16)], 22), 2, 0, 28), '#3a8ac8'); el(12, 0, 36, 4.4, 4.4, 4, CIAN, glow(5)); B(metal(), True).add(tube([(-6, 6, 42), (-10, 9, 56)], 1, 6), '#8f9bab'); B(glow(5), True).add(tr(ball(2.4, 8), -10, 9, 57), ROJ); [B(metal(), True).add(tube(cur([(4, s*13, 20), (16, s*18, 18), (26, s*11, 16)]), 2.6, 8), '#8f9bab') for s in (-1, 1)]
    def dron(): el(0, 0, 20, 17, 15, 10, '#e8ecf2'); el(9, 0, 24, 8, 8, 7, '#1a3a5a', gloss()); el(13, 0, 27, 3, 3, 3, ROJ, glow(5)); [(B(metal(), True).add(tube([(a*9, b*9, 20), (a*23, b*23, 22)], 2.4, 8), '#5a6678'), B(metal(), True).add(tr(torus(13, 1.8, 28, 6), a*26, b*26, 23), '#39424f')) for a in (-1, 1) for b in (-1, 1)]
    grupo(robot, 715, 70, 0, 0, 1.3); grupo(dron, 845, 70, 0, 0, 1.2); grupo(ge.gato, 975, 70, 0, 0, 1.6); caza(150, 260, 0); caza(430, 260, 0, '#39424f', '#e8b83a')
    for i in range(3): seed(950+i); B(stone(), True).add(tr(rock(52-i*14, .8, .4), 640+i*120, 250, 20), ['#7a6f86', '#6a6076', '#857a90'][i])
    bush(910, 470, 126, 0, cols=('#1f5a4a', '#2f9a6a', '#6ae09a', '#d0ffd8'), blobs=crown(124, 5, 11), leafs=7, dens=.1, flowers=(['#ffffff', '#ffb0e8'], .05))
    def cabeza(c):   # cabeza de torreta: dos cañones, blindaje y visor
        m = pint(); B(m).add(prism(Polygon([(-24, -15), (-16, -22), (12, -20), (24, -10), (24, 10), (12, 20), (-16, 22), (-24, 15)]), 30, 50, 5), '#8f9bab'); B(m).add(prism(Polygon([(-18, -9), (8, -11), (16, -5), (16, 5), (8, 11), (-18, 9)]), 49, 58, 3), '#c4ccd8'); [(B(metal(), True).add(tube([(10, s*13, 42), (56, s*13, 42)], 5, 16), '#39424f'), B(metal(), True).add(tube([(50, s*13, 42), (60, s*13, 42)], 7, 16), '#6c788a'), B(m).add(tr(cbox(16, 9, 6, 1.6), -2, s*16, 48), '#e8b83a')) for s in (-1, 1)]; B(glow(6)).add(tr(cbox(5, 9, 2, .5), 11, 0, 57), c); B(glow(5), True).add(tr(cyl(4, 2, 14, .5), -11, 0, 58), c)
    grupo(lambda: cabeza(ROJ), 80, 480, 0, 0, 1.3); grupo(lambda: cabeza('#6aff8a'), 260, 480, 0, 0, 1.3)
    for i, c in enumerate(('#b8743a', '#5a7a9a', '#6a8a5a')): grupo(lambda: (B(pint()).add(tr(cbox(46, 40, 30, 3), 0, 0), c), B(pint()).add(tr(cbox(46, 9, 1.4, .3), 0, 0, 30), mix(c, '#ffffff', .35)), B(pint()).add(tr(cbox(13, 10, .8, .1), 12, 11, 31), '#f0f3f7')), 420+i*90, 480, 0, 0, 1.2)
    shoot(out, 0, 0, 1040, 600, 1.4, 40, alpha=True)
if __name__ == '__main__': SIN_REJ.append(circle(C, C, 275, 90).difference(circle(C, C, 222, 90)))
if __name__ == '__main__': correr('estrella', [cubierta, mando, hangar, puente, lanzadera, reactor, jardin, canon, cantina, cartas, detalles, vida], {'piezas': piezas}, alpha=True)
