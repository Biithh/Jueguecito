"""Estación de combate (3200×3200): «Bastión Aurora», una cubierta octogonal en órbita. Lo que falta de la foto es transparente: por debajo se ve el espacio con un planeta que se mueve con la cámara
(js/146-fotos.js). Isla de mando en el centro, foso de energía con cuatro puentes y ocho sectores: hangar, lanzadera, reactor, invernadero, gran cañón, cantina, taller y sala de cartas.
Diseño propio. python estrella.py salida.png [escala] [muestras] [caja] · … piezas · … planeta"""
from mapa import *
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
def placas(reg, t, cols, m=None, z=0):   # chapas de tamaños distintos, con junta, remaches y alguna rejilla
    shapely.prepare(reg); x0, y0, x1, y1 = reg.bounds; ya = set()
    for i in range(int(x0//t), int(x1//t)+1):
        for j in range(int(y0//t), int(y1//t)+1):
            if (i, j) in ya: continue
            w, d = RNG.choice([(1, 1), (1, 1), (2, 1), (1, 2), (2, 2)]); w = w if all((i+a, j+b) not in ya for a in range(w) for b in range(d)) else 1; d = d if all((i+a, j+b) not in ya for a in range(w) for b in range(d)) else 1; ya |= {(i+a, j+b) for a in range(w) for b in range(d)}
            q = sbox(i*t+1.2, j*t+1.2, (i+w)*t-1.2, (j+d)*t-1.2); ent = reg.contains(q); q = q if ent else q.intersection(reg); c = pick(cols, .05); h = z+RNG.uniform(-.6, .6)
            for p in polys(q): p.area > 40 and B(m or acero()).add(prism(p, z-12, h, 1.6), c)
            if ent and RNG.random() < .3: [B(metal(), True).add(tr(cyl(1.7, 1, 8, .3), a, b, h), '#3a4250') for a in (i*t+8, (i+w)*t-8) for b in (j*t+8, (j+d)*t-8)]
            if ent and RNG.random() < .06: x, y = (i+w/2)*t, (j+d/2)*t; B(soil()).add(tr(cbox(44, 44, .8, .2), x, y, h), '#10141c'); [B(metal()).add(tr(cbox(44, 3, 2, .4), x, y-18+k*7.2, h+.6), '#6c788a') for k in range(6)]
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
def consola(x, y, a, w=92, c=CIAN):
    def en(): B(pint()).add(tr(cbox(34, w, 30, 5), 0, 0), '#c4ccd8'); inclina_y(w, c); [B(glow(3), True).add(tr(cyl(2.4, 1.4, 10, .3), 9, -w/2+10+k*8, 34), pick([ROJ, NAR, '#6aff8a', CIAN])) for k in range(int((w-14)/8))]
    grupo(en, x, y, 0, a); solcaja(x, y, 36, w+2, a); luz(*pol(x, y, a, 26), 100, '90,220,255', .08)
def inclina_y(w, c): B(pint()).add(tr(cbox(22, w-8, 5, 1.4), -7, 0, 30), '#39424f'); B(glow(1.3)).add(tr(cbox(17, w-16, 1, .2), -7, 0, 35), mix(c, '#0a2038', .62)); [B(glow(4)).add(tr(cbox(RNG.uniform(4, 12), 2, .6, .1), -7+RNG.uniform(-3, 3), -w/2+16+k*7, 36), c) for k in range(int((w-26)/7))]
def silla(x, y, a, c='#3a5a9a'): grupo(lambda: (B(metal(), True).add(tr(cyl(4, 14, 12, 1), 0, 0), '#6c788a'), B(pint()).add(tr(cbox(28, 28, 8, 4), 0, 0, 13), c), B(pint()).add(tr(cbox(8, 30, 28, 4), -14, 0, 14), mix(c, '#000000', .2))), x, y, 0, a); sol(x, y, 15)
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
    for k in range(7): x = 1330+k*90; B(acero()).add(tr(cbox(82, 26, 46, 4), x, 78), '#7c8898'); B(glow(.9)).add(tr(cbox(68, 15, 1.4, .3), x, 76, 46), '#1f6a9a'); B(glow(3)).add(tr(cbox(68, 2.4, 2, .3), x, 90, 46), CIAN)
    wall(1286, 64, 630, 30); slab(rrect(1300, 150, 1900, 470, 40), 0, 10, '#8f9bab', acero(), 3); slab(rrect(1312, 162, 1888, 458, 34), 9, 12, '#39424f', acero(), 1); neonr(rrect(1306, 156, 1894, 464, 36), CIAN, 3, 4, 10)
    for k, x in enumerate((1420, 1600, 1780)): consola(x, 232, math.pi/2, 140, [CIAN, NAR, CIAN][k]); silla(x, 290, -math.pi/2, '#b8542a')
    silla(1600, 400, -math.pi/2, '#e8b83a'); [B(pint()).add(tr(cbox(44, 14, 26, 4), 1600+s*32, 392, 12), '#c4ccd8') for s in (-1, 1)]; [consola(1600+s*230, 400, math.pi/2+s*1.2, 80, NAR) for s in (-1, 1)]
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
    slab(ag.buffer(3), 13.6, 14.4, '#fff', water('estanque', '#0b4a62', '#49c8cc', '#e4ffff', scale=2.6), 0); orilla = ag.buffer(6).exterior
    for q in np.arange(0, orilla.length, 13): px, py = orilla.interpolate(q).coords[0]; s_ = RNG.uniform(6, 10); B(stone()).add(tr(rock(s_, .7), px, py, 15, rot=RNG.uniform(0, 6)), pick(['#c4ccd8', '#a4b0c0', '#e2e7ee'], .06))
    for px, py, s_ in ((-88, 70, 12), (-60, 104, 14), (-96, 108, 10), (-50, 78, 9)): B(leaf(), True).add(tr(cyl(s_, 1.4, 22, .6), x+px, y+py, 15), '#4ea85a'); flower(x+px+2, y+py, 17.5, s_*.5, pick(['#ffd0ec', '#ffffff']), n=7)
    for q in np.linspace(0, 1, 9): px, py = sen.interpolate(q, normalized=True).coords[0]; B(pint()).add(tr(prism(irreg(circle(0, 0, 15.5, 16), -1.6, 1.6, int(q*20), 10, 3).simplify(.6), 13, 19, 2), px, py), pick(['#d6dce4', '#c4ccd8'], .05)); neonr(circle(px, py, 9, 20), '#6aff9a', 1.8, 2.6, 19)
    for q, cols in PAR: curb(q.buffer(5), 5, 13, 9, ['#e2e7ee', '#d0d8e2'], L=26, b=1.4, m=pint()); slab(q, 13, 17, '#3a2618', soil(), 0); flowerbed(q.buffer(-4), 17, cols, .02, 5.4)
    for px, py, s_ in ((150, 6, 17), (142, 52, 13), (-150, -86, 16), (-158, 24, 13), (4, 152, 17), (34, 164, 12), (-20, -168, 13), (112, -128, 13)): g.buffer(-14).contains(Point(x+px, y+py)) and bush(x+px, y+py, s_, 20, cols=('#2f7a3a', '#5ab04a', '#9ad85a', '#e4f8a0'), leafs=4)
    for px, py in ((-24, 72), (96, -72), (-106, -100), (62, 104), (-150, 66)): B(acero(), True).add(tr(cyl(7, 8, 16, 1.6), x+px, y+py, 14), '#8f9bab'); B(glow(5), True).add(tr(ball(6, 14), x+px, y+py, 25), '#b8ffd0')
    for k in range(5):   # bancales con luz rosa
        bx, by = [(2140, 2420), (2140, 2510), (2140, 2600), (2420, 2800), (2560, 2800)][k]; B(pint()).add(tr(cbox(118, 56, 22, 5), bx, by), '#d6dce4'); [bush(bx-40+q*27, by, 15, 20, cols=[('#1f5a3a', '#2f8a4a', '#6ac05a', '#c8f080'), ('#5a1f3a', '#a8325a', '#e0608a', '#ffb0c8')][(k+q) % 2], leafs=4) for q in range(4)]; B(glow(4)).add(tr(cbox(110, 4, 3, .6), bx, by-24, 34), '#ff8af0'); solcaja(bx, by, 118, 56); luz(bx, by, 130, '255,140,240', .05)
    for px, py in ((2760, 2290), (2300, 2790)): B(acero(), True).add(tr(cyl(42, 60, 36, 6), px, py), '#c4ccd8'); B(glow(1.4), True).add(tr(cyl(30, 2, 36, .5), px, py, 60), '#2f9ac8'); sol(px, py, 42)
def canon():   # sur: el gran cañón de haz apunta al espacio
    x, y = 1600, 2790; [slab(circle(x, y, r, 90), a, b, c, acero(), 2) for r, a, b, c in ((200, 0, 12, '#7c8898'), (180, 11, 15, '#39424f'))]; B(acero(), True).add(tr(lathe([(140, 0), (139, 16), (133, 32), (122, 46), (106, 58), (86, 68), (62, 75), (34, 79), (.4, 80)], 96), x, y, 14), '#aeb8c6'); neonr(circle(x, y, 190, 90), ROJ, 4, 4, 13)
    for s in (-1, 1): B(acero(), True).add(tube([(x+s*40, y-60, 84), (x+s*40, y+120, 88), (x+s*40, y+300, 84)], 21, 20, 15), '#6c788a'); [B(acero(), True).add(tr(tr(torus(22, 5, 30, 8), tilt=('X', 1.57)), x+s*40, y+q, 87), '#e8a83a') for q in (40, 110, 180, 250)]; B(glow(5), True).add(tr(ball(12, 16), x+s*40, y+302, 84), ROJ); solcaja(x+s*40, y+210, 44, 190)
    B(pint()).add(tr(cbox(74, 90, 26, 8), x, y-34, 80), '#c8482a'); B(gloss()).add(tr(cbox(50, 26, 4, 2), x, y-60, 105), '#1a3a5a'); sol(x, y, 140); luz(x, y, 330, '255,90,80', .1); [consola(x+s*300, y-60, math.pi/2+s*1.57, 110, ROJ) for s in (-1, 1)]
    for s in (-1, 1): [(B(pint(), True).add(tr(lathe([(17, 0), (17, 44), (12, 58), (3, 66)], 20), x+s*(330+k*42), y+110), '#d6dce4'), B(glow(4), True).add(tr(torus(15, 2, 24, 6), x+s*(330+k*42), y+110, 44), ROJ), sol(x+s*(330+k*42), y+110, 18)) for k in range(3)]
def cantina():   # suroeste: mesas, barra y literas
    x0, y0 = 690, 2270; slab(circle(728, 2474, 216, 80).intersection(PISO), 0, 3, '#7a4a34', pint(), .6); neonr(circle(728, 2474, 216, 80).intersection(PISO.buffer(-4)), NAR, 4, 3, 2)
    B(pint()).add(tr(cbox(60, 270, 36, 6), 560, 2480), '#c4ccd8'); B(glow(2)).add(tr(cbox(4, 260, 3, .6), 592, 2480, 30), NAR); B(wood()).add(tr(cbox(66, 276, 4, 1.4), 560, 2480, 36), '#8a5a3a'); solcaja(560, 2480, 66, 276); [B(gloss(), True).add(tr(cyl(5, 10, 14, 1), 560+RNG.uniform(-18, 18), 2370+k*26, 40), pick([CIAN, '#ff8ad0', '#ffd84a', '#8aff9a'])) for k in range(9)]; [(B(metal(), True).add(tr(cyl(3, 18, 10, 1), 622, 2380+k*50), '#6c788a'), B(pint(), True).add(tr(cyl(14, 7, 22, 3), 622, 2380+k*50, 17), '#c8482a')) for k in range(5)]
    for x, y in ((760, 2370), (850, 2520), (730, 2620)): B(metal(), True).add(tr(cyl(7, 24, 14, 1), x, y), '#6c788a'); B(pint(), True).add(tr(cyl(38, 5, 36, 2), x, y, 24), '#e2e7ee'); [B(gloss(), True).add(tr(cyl(9, 1.6, 18, .5), *pol(x, y, a, 20), 29), pick(['#5a7a9a', '#e8a83a'])) for a in (0, 2.1, 4.2)]; [silla(*pol(x, y, a, 58), a+math.pi, '#b8542a') for a in (.5, 2.6, 4.7)]; sol(x, y, 38)
    for k in range(3): X, Y = 690+k*96, 2880; B(pint()).add(tr(cbox(80, 150, 22, 6), X, Y), '#7c8898'); B(cloth()).add(tr(cbox(68, 136, 9, 5), X, Y, 22), '#e8ecf2'); B(cloth()).add(tr(cbox(72, 84, 5, 4), X, Y+22, 29), ['#3a5a9a', '#c8482a', '#4a8a5a'][k]); B(cloth()).add(tr(cbox(46, 26, 8, 5), X, Y-48, 30), '#ffffff'); solcaja(X, Y, 80, 150)
def cartas():   # oeste: sala de cartas estelares
    x, y = 380, 1600; [slab(circle(x, y, r, 90), a, b, c, acero(), 2) for r, a, b, c in ((200, 0, 8, '#7c8898'), (188, 7, 10, '#1a2238'))]; [slab(circle(x, y, r, 80).difference(circle(x, y, r-2, 80)), 10, 11, '#3a6a9a', glow(1.4), .1) for r in (70, 118, 166)]; B(acero(), True).add(tr(lathe([(54, 0), (54, 14), (34, 22), (34, 30)], 40), x, y, 8), '#8f9bab'); B(glow(4), True).add(tr(cyl(29, 3, 36, .5), x, y, 37), CIAN); sol(x, y, 54); DATA.setdefault('holo', []).append([x, y]); luz(x, y, 330, '90,200,255', .1)
    for a in (-2.4, -1.57, 1.57, 2.4): consola(*pol(x, y, a, 262), a+math.pi, 120, CIAN)
    [consola(118, 1600+q, 0, 150, NAR) for q in (-120, 60, 0)[:1]]; [cajon(640, 1600+s*200, 50, 50, .2, '#5a7a9a') for s in (-1, 1)]
def detalles():
    seed(44)
    for k in range(16):   # torretas de defensa en el borde y luces de posición
        a = k*TAU/16+TAU/32; p = CUB.buffer(-64).exterior.interpolate(CUB.buffer(-64).exterior.project(Point(*pol(C, C, a, 1700)))); x, y = p.x, p.y; b = math.atan2(y-C, x-C)
        grupo(lambda: (B(acero(), True).add(tr(lathe([(32, 0), (32, 12), (24, 20), (23, 34), (12, 42)], 14), 0, 0), '#6c788a'), [B(metal(), True).add(tube([(6, s*8, 30), (52, s*8, 32)], 4.4, 10), '#39424f') for s in (-1, 1)], B(glow(5), True).add(tr(ball(4, 10), -6, 0, 42), ROJ)), x, y, 0, b); sol(x, y, 32)
    [B(glow(6), True).add(tr(ball(6, 10), *CUB.buffer(-12).exterior.interpolate(t).coords[0], 26), [CIAN, ROJ][int(t//150) % 2]) for t in np.arange(0, CUB.exterior.length, 150)]
    for k in range(16):   # bancos de luz del pasillo circular
        if k in (13, 14): continue   # pisarían el borde de la plataforma 3
        a = k*TAU/16+TAU/32; x, y = pol(C, C, a, 868); B(acero(), True).add(tr(lathe([(17, 0), (17, 6), (9, 10), (9, 52), (15, 56), (15, 60)], 10), x, y), '#8f9bab'); B(glow(6), True).add(tr(lathe([(10, 0), (8, 8), (.4, 11)], 14), x, y, 60), '#fff0d0'); sol(x, y, 17); luz(x, y, 170, '255,235,200', .06)
    P_ = PISO.difference(circle(C, C, 910)).buffer(-30)
    for _ in range(16):   # tuberías del suelo con válvula
        x, y = RNG.uniform(200, 3000), RNG.uniform(200, 3000); L = [(x, y), (x+RNG.choice((-1, 1))*RNG.uniform(60, 140), y)]; L.append((L[1][0], y+RNG.choice((-1, 1))*RNG.uniform(60, 140)))
        if P_.contains(LineString(L).buffer(20)) and all(LineString(L).distance(Point(a, b)) > r+30 for a, b, r in DATA['sol']): [B(acero(), True).add(tube(cur([(p[0]+q, p[1]+q, 4) for p in L]), 4.4, 10), c) for q, c in ((0, '#c87a3a'), (11, '#5a8ab0'))]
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
    bush(910, 470, 126, 0, cols=('#1f5a4a', '#2f9a6a', '#6ae09a', '#d0ffd8'), blobs=crown(124, 5, 11), leafs=7, dens=.1, flowers=(['#ffffff', '#ffb0e8'], .05)); shoot(out, 0, 0, 1040, 600, 1.4, 40, alpha=True)
if __name__ == '__main__': correr('estrella', [cubierta, mando, hangar, puente, lanzadera, reactor, jardin, canon, cantina, cartas, detalles], {'piezas': piezas}, alpha=True)
