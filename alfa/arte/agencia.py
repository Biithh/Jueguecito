"""Agencia del tiempo: nueve épocas de 1600×1600. Todas comparten el mismo gran reloj en el centro, hecho con los materiales de su tiempo: marquetería, megalitos, escudos,
sillares, holograma, rueda de carro, reloj de sol, hielo… y roto en el fin del mundo. Diseño propio.
python agencia.py salida.png <época> [escala] [muestras] [caja] · python agencia.py salida.png piezas"""
from mapa import *
import mapa, kit
C = 800; NEG = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def pol(a, r, x=C, y=C): return x+math.cos(a)*r, y+math.sin(a)*r
def doce(): return [(i, i*TAU/12-TAU/4) for i in range(12)]
def lac(): return mat('laca', .3, noise=.03, coat=.5, ao=.5)
def llano(X, Y, r0=230, r1=420): return sm((np.hypot(X-C, Y-C)-r0)/(r1-r0))
def atenua(n, k):   # baja las últimas n lámparas (sobre la nieve o la arena clara queman la foto)
    L = [o for o in bpy.context.scene.collection.objects if o.type == 'LIGHT'][-n:]
    for o in L: o.data.energy *= k
def pintar(*capas):   # color del suelo por ruido: (escala, semilla, umbral, blandura, '#color')
    def cf(X, Y, Z):
        c = np.empty(np.shape(X)+(3,)); c[:] = lin(capas[0])
        for s, sd, u, b, col in capas[1:]: t = sm((fnoise(X, Y, s, sd)-u)/b)[..., None]; c = c*(1-t)+lin(col)*t
        return c
    return cf
def libre_(x, y, m=0): return all(math.hypot(x-a, y-b) > r+m for a, b, r in DATA['sol']) and all(not (a-m < x < a+w+m and b-m < y < b+h+m) for a, b, w, h in DATA['wall'])
def rot2(x, y, a, u, v): return x+u*math.cos(a)-v*math.sin(a), y+u*math.sin(a)+v*math.cos(a)
# ---------------------------------------------------------------- 1 · oficina central
def of_suelo():
    Z = sbox(-20, -20, 1620, 1620); slab(Z, -12, -3, '#2c1a10', wood()); cir = circle(C, C, 236); shapely.prepare(cir); l, w = 72, 18; D = 1200   # espiga de nogal: cada pareja de tablas se repite en (w,w) y (l,-l)
    for i in range(-int(D/w), int(D/w)):
        for j in range(-int(D/l), int(D/l)):
            u, v = i*w+j*l, i*w-j*l
            if abs(u) > D or abs(v) > D: continue
            for p in (sbox(u+.5, v+.5, u+w-.5, v+l-.5), sbox(u+w+.5, v+.5, u+w+l-.5, v+w-.5)):
                p = shapely.affinity.translate(shapely.affinity.rotate(p, 45, origin=(0, 0)), C, C); c = p.centroid
                if not (20 < c.x < 1580 and 20 < c.y < 1580): continue
                if cir.intersects(p): p = p.difference(cir)
                for g in polys(p): g.area > 40 and B(wood()).add(prism(Polygon(g.exterior), -5, 0, .7), pick(['#a87044', '#99633a', '#b57c4c', '#8c5830'], .05))
    cen = lambda a, b: sbox(a, a, 1600-a, 1600-a).difference(sbox(b, b, 1600-b, 1600-b)); slab(cen(28, 74), -1, 1.2, '#4a2716', wood(), .5); [slab(cen(a, a+3), 1, 2, '#c99638', gold(), .3) for a in (44, 66)]; [slab(star(*q, 6, 2.6, 4), 1, 2, '#e8b84a', gold(), .2) for k in range(26) for t in (90+k*56.8,) for q in ((t, 56), (t, 1544), (56, t), (1544, t))]   # cenefa que remata la espiga contra las paredes
    al = rrect(330, 330, 1270, 1270, 60).difference(rrect(392, 392, 1208, 1208, 40)); slab(al, 0, 2.2, '#a8431c', cloth(), .8); [slab(rrect(a, a, 1600-a, 1600-a, 50).difference(rrect(a+5, a+5, 1595-a, 1595-a, 48)), 2, 3, '#f0b45a', cloth(), .3) for a in (342, 375)]   # pasillo de moqueta alrededor
def of_reloj():
    slab(circle(C, C, 236, 96), -5, 1, '#3a2214', wood()); ringstones(C, C, 214, 236, 60, -3, 5, ['#b8862f', '#c99638'], gap=1, m=gold(), b=1.2)
    for k in range(48): a = k*TAU/48; B(wood()).add(prism(sector(C, C, 110, 212, a+.004, a+TAU/48-.004, 5), -3, 2, .5), ['#e2c595', '#d2b07a', '#c49a62'][k % 3])
    for k in range(24): a = k*TAU/24; B(wood()).add(prism(sector(C, C, 34, 108, a+.006, a+TAU/24-.006, 6), -3, 2, .5), ['#8a4a24', '#a85a2a'][k % 2])
    slab(circle(C, C, 112, 72).difference(circle(C, C, 107, 72)), 1, 3.4, '#c99638', gold(), .5); slab(circle(C, C, 33), -3, 3.4, '#c99638', gold(), 1)
    for i, a in doce(): x, y = pol(a, 178); B(wood()).add(prism(shapely.affinity.rotate(sbox(x-5, y-20, x+5, y+20) if i % 3 else sbox(x-9, y-24, x+9, y+24), math.degrees(a)+90, origin=(x, y)), 1, 3.4, .8), '#3a1c0c')
def of_linea():   # taracea de latón: la línea del tiempo da la vuelta al reloj y se ramifica
    f = lambda t: pol(t, 300+17*math.sin(t*5)+9*math.sin(t*11+1)); P_ = [f(t) for t in np.linspace(0, TAU, 220)]; slab(LineString(P_).buffer(3.4), 0, 1.5, '#d8a23a', gold(), .5); seed(31)
    for k in range(15):
        t = k*TAU/15+RNG.uniform(-.1, .1); s = RNG.choice((-1, 1)); p = f(t); L = RNG.uniform(.22, .5); Q = [p]+[pol(t+s*L*u, 300+17*math.sin(t*5)+(RNG.uniform(56, 76) if k % 3 else -44)*u**.6) for u in np.linspace(.15, 1, 12)]
        if any(max(abs(a-C), abs(b-C)) > 398 for a, b in Q): Q = [q for q in Q if max(abs(q[0]-C), abs(q[1]-C)) < 392]
        if len(Q) < 4: continue
        slab(LineString(Q).buffer(1.9), 0, 1.4, '#c08a30', gold(), .4); slab(circle(*Q[-1], 6.5, 24), 0, 2, '#d8a23a', gold(), .5); slab(circle(*Q[-1], 4, 20), 1.6, 2.6, RNG.choice(['#c8551e', '#2f6a62', '#3f8a9a', '#a8352c']), gloss(), .4)
def papeles(x, y, n, r, sd):
    seed(sd); [B(cloth()).add(tr(cbox(13, 17.5, .7, .1), x+RNG.gauss(0, r), y+RNG.gauss(0, r), .8+i*.12, rot=RNG.uniform(0, 6)), pick(['#f4ecd8', '#fbf6e8', '#e8d8b0'], .03)) for i in range(n)]
def cajas(x, y, r, n, sd):
    def en():
        for i in range(n): h = 26*(i//2); u = (i % 2-.5)*44+RNG.uniform(-3, 3); q = RNG.uniform(-.12, .12); B(cloth()).add(tr(cbox(40, 30, 25, 2), u, RNG.uniform(-2, 2), h, rot=q), pick(['#c99a62', '#b8874e', '#d8ac74'], .04)); B(cloth()).add(tr(cbox(42, 32, 6, 2), u, 0, h+21, rot=q), pick(['#b07a44', '#c08c54'], .04)); B(cloth()).add(tr(cbox(18, 9, .8, .1), u, 6, h+27, rot=q), '#f4ecd8')
    seed(sd); grupo(en, x, y, 0, r); solcaja(x, y, 88, 32, r, 0)
def of_vida():   # lo que delata que aquí se trabaja: carritos, copiadora, mapa del tiempo, cajas y papeles perdidos
    of_linea()
    def carrito():
        [B(metal(), True).add(tube([(a*26, b*15, 3), (a*26, b*15, 40)], 1.6, 7), '#b8862f') for a in (-1, 1) for b in (-1, 1)]; [B(wood()).add(tr(cbox(60, 36, 3, 1.4), 0, 0, z), '#8a4f28') for z in (12, 34)]; [B(cloth()).add(tr(cbox(5, 24, 17, .8), -24+k*6.6, RNG.uniform(-2, 2), 37), pick(['#c8551e', '#2f6a62', '#e8c060', '#3f6a8a', '#d8b27a'], .05)) for k in range(8)]; B(metal(), True).add(tube([(31, -14, 46), (37, -14, 50), (37, 14, 50), (31, 14, 46)], 1.6, 7), '#d8a23a')
    for i, (x, y, r) in enumerate(((770, 180, .2), (292, 1170, 1.4), (1310, 610, -1.2))): seed(50+i); grupo(carrito, x, y, 0, r); solcaja(x, y, 62, 36, r, 0)
    def copiadora(): B(plas()).add(tr(cbox(96, 62, 46, 5), 0, 0), '#e0d2b4'); B(plas()).add(tr(cbox(60, 48, 5, 2), -14, -2, 46), '#4a4238'); B(glow(2.4)).add(tr(cbox(54, 3, .8, .2), -14, 6, 51.4), '#c8ffe0'); B(plas()).add(tr(cbox(24, 40, 6, 2), 34, 0, 46), '#c9b892'); [B(plas(), True).add(tr(cyl(2.6, 1.6, 12, .4), 28+a*6, -8+b*7, 52), c) for (a, b, c) in ((0, 0, '#58c878'), (1, 0, '#d8433f'), (0, 1, '#5a5048'), (1, 1, '#5a5048'))]; B(cloth()).add(tr(cbox(34, 24, 3, .6), -66, 0, 20), '#f4ecd8'); B(plas()).add(tr(cbox(42, 34, 3, 1), -62, 0, 17), '#c9b892')
    grupo(copiadora, 190, 1338, 0, .04); solcaja(182, 1338, 140, 62); cajas(178, 1416, .1, 4, 61); papeles(120, 1270, 9, 17, 62)
    def mapa():   # mesa grande con el plano de las épocas y sus chinchetas
        B(wood()).add(tr(cbox(150, 96, 7, 3), 0, 0, 27), '#8a4f28'); [B(wood()).add(tr(cbox(12, 12, 27, 2), a*62, b*36), '#5e3a20') for a in (-1, 1) for b in (-1, 1)]; B(cloth()).add(tr(cbox(134, 80, 1, .2), 0, 0, 34, rot=.03), '#e8dcb8'); seed(71)
        for k, (c, q) in enumerate((('#7aa35a', (-40, -16)), ('#d8a860', (-2, 14)), ('#5a8ab0', (38, -14)), ('#b86a4a', (40, 22)), ('#8a7ab0', (-38, 24)))): slab(irreg(circle(*q, 14, 14), -4, 4, 80+k, 8), 35, 35.6, c, cloth(), .1); slab(circle(*q, 4.4, 14), 35.4, 36, '#fbf6e8', cloth(), .1); B(gloss(), True).add(tr(ball(2.4, 10), q[0]+6, q[1]-5, 38), '#d8433f')
        slab(LineString([(-38, 24), (-40, -16), (-2, 14), (38, -14), (40, 22)]).buffer(.8), 35.6, 36.2, '#a8352c', cloth(), .1); B(metal(), True).add(tr(torus(8, 1.4, 24, 7), 60, -30, 37), '#c99638'); B(wood(), True).add(tube([(-62, 36, 37), (-34, 34, 37)], 1.4, 6), '#3a2a1c'); B(gloss(), True).add(tr(cyl(4, 8, 14, 1), -62, -32, 35), '#3f8a9a')
    grupo(mapa, 1420, 262, 0, .03); solcaja(1420, 262, 150, 96); [silla(1420+a, 262+b, q, '#2f6a62') for a, b, q in ((-46, 70, -1.4), (40, -72, 1.8))]; [sol(1420+a, 262+b, 13) for a, b in ((-46, 70), (40, -72))]
    cajas(1492, 1470, -.2, 3, 63); cajas(120, 170, 1.5, 3, 64); [papeles(*q, n, 15, i+66) for i, (q, n) in enumerate((((700, 246), 6), ((1080, 1240), 7), ((480, 1300), 5), ((1262, 420), 5)))]
def of_mesa(x, y, r, v=0):
    def en():
        B(wood()).add(tr(cbox(92, 46, 5, 2), 0, 0, 26), '#a8683a'); [B(wood()).add(tr(cbox(24, 40, 26, 1), q, 0), '#7a4726') for q in (-32, 32)]; B(cloth()).add(tr(cbox(44, 26, 1, .5), 0, 6, 31), '#5b7a4a')
        B(plas(), True).add(tr(cbox(34, 26, 24, 7), -20, -8, 31), '#e4d6b8'); B(soil()).add(tr(cbox(27, 3, 19, 1), -20, 4.6, 34), '#2a1a10'); inclina(lambda: B(glow(1.5)).add(cbox(22, 13, 1, .3), '#ff9a3c'), -20, 8, 41, .9); B(plas()).add(tr(cbox(30, 11, 3, 1.5), -20, 14, 31), '#d8c8a6'); [B(plas()).add(tr(cbox(3, 2.6, 1, .4), -32+i*4, 11.5+j*3.4, 34), '#6a5a48') for i in range(7) for j in range(2)]   # monitor de tubo ámbar
        B(metal(), True).add(tr(cyl(7, 2, 18, .8), 34, -12, 31), '#3a4a3a'); B(metal(), True).add(tube([(34, -12, 32), (38, -16, 46), (28, -8, 54)], 1.2, 6), '#b8862f'); B(gloss(), True).add(tr(lathe([(9, 0), (8, 5), (3, 8), (.4, 8.6)], 18), 28, -8, 50), '#2f7a4a'); B(glow(1.6), True).add(tr(cyl(6, 1, 12, .3), 28, -8, 49), '#ffdf9a')
        [B(cloth()).add(tr(cbox(13, 17, 1.2, .2), 14+RNG.uniform(-1, 1), 8, 31+q*1.3, rot=RNG.uniform(-.12, .12)), '#f4ecd8') for q in range(2+v*2)]; B(gloss(), True).add(tr(cyl(4, 8, 14, 1), 38, 10, 31), ['#d8602a', '#f0b43a', '#4a8a9a'][v % 3]); B(soil(), True).add(tr(cyl(3.1, .5, 12, .1), 38, 10, 38.6), '#2c150a')
        if v == 1: B(cloth()).add(tr(cbox(11, 11, .8, .1), 2, -14, 31, rot=.2), '#ffe04a')
        silla(4, 44, -math.pi/2+RNG.uniform(-.3, .3))
    grupo(en, x, y, 0, r); solcaja(x, y, 92, 46, r, 0); a, b = rot2(x, y, r, 4, 44); sol(a, b, 13); lx, ly = rot2(x, y, r, 28, -8); luz(lx, ly, 74, '255,206,130', .06)
def silla(x, y, r, c='#c8551e'):
    def en(): B(cloth(), True).add(tr(cbox(25, 26, 6, 5), 0, 0, 16), c); B(cloth(), True).add(tr(cbox(7, 26, 22, 3), -13, 0, 18), mix(c, '#000000', .16)); [B(metal(), True).add(tube([(0, 0, 5), (math.cos(a)*14, math.sin(a)*14, 2)], 1.8, 6), '#8a7a5a') for a in np.linspace(0, TAU, 6)[:-1]]
    grupo(en, x, y, 0, r)
def plas(): return mat('plastico', .36, noise=.04, coat=.35, ao=.5)
def of_archivo():   # pared del fondo: archivadores, tubos neumáticos y ventanillas
    for x0, y0, w, h in ((-20, -20, 1640, 52), (-20, 1568, 1640, 52), (-20, 32, 52, 1536), (1568, 32, 52, 1536)): B(wood()).add(tr(cbox(w, h, 96, 3), x0+w/2, y0+h/2), '#5e3a20'); B(wood()).add(tr(cbox(w-8, h-14, 5, 2), x0+w/2, y0+h/2, 96), '#7d5030'); wall(x0, y0, w, h)
    B(gold()).add(tr(cbox(1536, 3, 5, 1), 800, 33.6, 60), '#c99638')
    for x in [80+i*39 for i in range(17)]+[904+i*39 for i in range(17)]:
        h = 74+RNG.choice([0, 0, 8]); B(metal()).add(tr(cbox(37, 42, h, 2), x, 56), pick(['#8a9a80', '#94a489', '#7e8f76'], .03)); [B(metal()).add(tr(cbox(31, 2, 15, .6), x, 78, 6+k*17), '#a2b296') for k in range(4)]; [B(gold()).add(tr(cbox(9, 3, 2.4, .5), x, 79.6, 13+k*17), '#d8a848') for k in range(4)]
        if RNG.random() < .4: [B(cloth()).add(tr(cbox(22, 28, 5, .6), x+RNG.uniform(-3, 3), 55, h+j*5.2, rot=RNG.uniform(-.2, .2)), pick(['#d8b27a', '#c99a5e', '#e8d0a0'])) for j in range(RNG.randint(1, 4))]
    wall(56, 32, 690, 48); wall(880, 32, 690, 48)
    grupo(lambda: (B(wood()).add(tr(cbox(112, 14, 92, 3), 0, 0), '#4a2a16'), [B(wood()).add(tr(cbox(48, 4, 82, 1.5), s*26, 8, 2), '#8a4f28') for s in (-1, 1)], [B(gold(), True).add(tr(ball(3.4, 10), s*6, 12, 40), '#e8b84a') for s in (-1, 1)], B(glow(3)).add(tr(cbox(96, 6, 12, 2), 0, 8, 92), '#ffb050'), words('SALIDAS', 0, 11, 10, 104.4, .6, '#3a1c0c', NEG)), 800+13, 40)
    for y in (96, 112): B(glass('#ffe6c0')).add(tube([(40, y, 128), (1560, y, 128)], 7, 12), '#ffe6c0'); [B(gold(), True).add(tr(tr(torus(8, 1.6, 20, 6), tilt=('Y', math.pi/2)), x, y, 128), '#c99638') for x in range(90, 1560, 105)]; [B(gloss(), True).add(tube([(x, y, 128), (x+18, y, 128)], 4.6, 10), c) for x, c in ((260, '#d8602a'), (700, '#3f8a9a'), (1180, '#e8b43a')) if y == 96]
def of_puestos():
    for by, s in ((262, -1), (1338, 1)):
        for i, x in enumerate([180, 330, 480, 1120, 1270, 1420]):
            if (by, x) in ((1338, 180), (262, 1420)): continue   # aquí van la copiadora y la mesa del mapa (of_vida)
            of_mesa(x, by+s*30, 0 if s > 0 else math.pi, i % 3); of_mesa(x, by-s*30, math.pi if s > 0 else 0, (i+1) % 3)
            B(cloth()).add(tr(cbox(112, 5, 58, 2), x, by), '#c9793a')
        [B(cloth()).add(tr(cbox(5, 118, 50, 2), x, by), '#b56a30') for x in (255, 405, 1195, 1345)]; [wall(x-3, by-56, 6, 112) for x in (255, 405, 1195, 1345)]
def of_reunion():
    for x in (215, 1385):
        rug(circle(x, C, 118, 60), 1, '#2f5a52', '#e8b45a', 5, 8); B(wood(), True).add(tr(lathe([(14, 0), (10, 6), (8, 24), (52, 28), (54, 31), (52, 34)], 48), x, C), '#9a5a30'); sol(x, C, 54); [silla(*pol(a, 80, x, C), a+math.pi, '#d88a2a') for a in np.linspace(0, TAU, 7)[:-1]]; [sol(*pol(a, 80, x, C), 13) for a in np.linspace(0, TAU, 7)[:-1]]
        [B(cloth()).add(tr(cbox(13, 18, .8, .1), *pol(a, 36, x, C), 34, rot=a), '#f4ecd8') for a in (.3, 1.7, 3.2, 4.6)]; B(metal(), True).add(tr(cyl(9, 3, 24, 1), x, C, 34), '#5a5048'); B(glow(2), True).add(tr(lathe([(8, 0), (1, 16)], 20), x, C, 37), '#ffb45a'); luz(x, C, 120, '255,190,110', .12)   # proyector con un reloj de arena de luz
def of_salas():
    # recepción con mostrador curvo (abajo, al centro)
    q = sector(C, 1650, 214, 250, -2.45, -.69, 24); slab(q, 0, 40, '#8a4f2a', wood(), 3); slab(sector(C, 1650, 208, 256, -2.47, -.67, 24), 40, 45, '#d8b27a', wood(), 2); [B(gold()).add(tr(cbox(3, 5, 32, 1), *pol(a, 252, C, 1650), 4, rot=a), '#c99638') for a in np.linspace(-2.4, -.74, 17)]; solpath([pol(a, 232, C, 1650) for a in np.linspace(-2.45, -.69, 16)], 20, 24); [silla(*pol(a, 176, C, 1650), a, '#2f6a62') for a in (-1.95, -1.2)]; words('AGENCIA DEL TIEMPO', C, 1424, 21, 45.4, .8, '#5a2c12', NEG)
    [B(gloss(), True).add(tr(lathe([(7, 0), (7, 2), (5, 5), (.5, 6)], 18), C+q, 1412, 45), '#e8b84a') for q in (-120, 120)]
    # relojes de péndulo en las esquinas de la moqueta y tablero de épocas
    for sx in (-1, 1):
        for sy in (-1, 1):
            x, y = C+sx*300, C+sy*300; a = math.atan2(-sy, -sx); grupo(lambda: (B(wood()).add(tr(cbox(44, 62, 118, 5), 0, 0), '#7a4426'), B(wood()).add(tr(cbox(54, 72, 10, 4), 0, 0, 116), '#94582f'), B(gold(), True).add(tr(torus(23, 3, 40, 8), 0, 0, 126), '#d8a23a'), B(gloss(), True).add(tr(cyl(22, 2, 40, .6), 0, 0, 125), '#f4e6c4'), [B(wood()).add(tr(cbox(5, 2, .8, .2), math.cos(q)*17, math.sin(q)*17, 127, rot=q), '#3a1c0c') for q in np.linspace(0, TAU, 13)[:-1]], B(gloss()).add(tr(cbox(15, 2.6, 1, .3), 6, 0, 127.6), '#2a1810'), B(gloss()).add(tr(cbox(2.6, 11, 1, .3), 0, -5, 128.4), '#2a1810'), [B(gold(), True).add(tr(lathe([(4, 0), (3, 5), (.5, 13)], 14), u*21, v*30, 126), '#e8b84a') for u in (-1, 1) for v in (-1, 1)]), x, y, 0, a); solcaja(x, y, 50, 68, a, 0)
    # salitas de espera
    for sx in (-1, 1):
        x = C+sx*585
        for y in (560, 1040):
            f = 1 if y < C else -1
            def sofa(): B(cloth(), True).add(tr(cbox(104, 40, 17, 6), 0, 0), '#d8702a'); B(cloth(), True).add(tr(cbox(108, 13, 34, 5), 0, -18), '#c25c1e'); [B(cloth(), True).add(tr(cbox(12, 42, 26, 5), s*50, 0), '#c25c1e') for s in (-1, 1)]; [B(cloth(), True).add(tr(cbox(42, 28, 7, 5), s*22, 5, 16), '#e8873c') for s in (-1, 1)]; B(cloth(), True).add(tr(cbox(18, 18, 7, 5), -30, -4, 22, rot=.4), '#f0c45a')
            grupo(sofa, x, y, 0, 0 if f > 0 else math.pi); solcaja(x, y, 104, 40); m = y+f*52; B(wood(), True).add(tr(cbox(62, 26, 4, 3), x, m, 15), '#a8683a'); [B(cloth()).add(tr(cbox(12, 16, 1.4, .2), x-14+q*16, m, 19+q*.2, rot=RNG.uniform(-.4, .4)), c) for q, c in enumerate(['#d8433f', '#3f8a9a', '#f0c45a'])]; solcaja(x, m, 62, 26, 0, 0)
    for x, y in [(92, 480), (1508, 480), (92, 1130), (1508, 1130), (560, 150), (1040, 150), (560, 1490), (1040, 1490), (92, 690), (1508, 910)]: B(gloss(), True).add(tr(lathe([(13, 0), (18, 20), (19, 26), (15, 26), (14, 20)], 24), x, y), RNG.choice(['#e8d8b8', '#c8551e', '#2f6a62'])); monstera(x, y, 26, 40); sol(x, y, 20)
    for x, y in ((92, 905), (1508, 695)): B(plas(), True).add(tr(cbox(30, 30, 46, 5), x, y), '#e8dcc4'); B(glass('#9fdcf4')).add(tr(cyl(12, 26, 24, 5), x, y, 46), '#9fdcf4'); sol(x, y, 17)
    for x in (640, 960): B(wood()).add(tr(cbox(74, 32, 40, 3), x, 1530), '#7a4726'); B(metal(), True).add(tr(cbox(34, 24, 30, 5), x-14, 1530, 40), '#c8551e'); B(glow(3)).add(tr(cbox(14, 1.4, 3, .4), x-14, 1543, 60), '#8affa0'); [B(gloss(), True).add(tr(cyl(4, 8, 12, 1), x+14+q*10, 1530+(q % 2)*8-4, 40), '#f4ecd8') for q in range(3)]; solcaja(x, 1530, 74, 32)
    for i in range(6): x, y = [(470, 470), (1130, 470), (470, 1130), (1130, 1130), (800, 480), (800, 1130)][i]; luz(x, y, 210, '255,196,120', .03); lamp(x, y, 210, '#ffc27a', 26, 40)
def monstera(x, y, z, r):
    for i in range(13):
        a = i*2.4; q = r*(.45+.55*((i*7) % 5)/4); c = pick(['#2f7a3f', '#3f9a4a', '#256a38']); P_ = [(x+math.cos(a)*q*t, y+math.sin(a)*q*t, z+18*math.sin(t*2.2)) for t in np.linspace(0, 1, 6)]; B(leaf(), True).add(tube(P_, .9, 5), '#2a5a30'); ho = Polygon([(0, 0), (6, 7), (15, 9), (12, 4.5), (19, 5.6), (17, 1.6), (24, 0), (17, -1.6), (19, -5.6), (12, -4.5), (15, -9), (6, -7)]); B(leaf()).add(tr(tr(prism(shapely.affinity.scale(ho, r/34, r/34, origin=(0, 0)), 0, 1, .3), tilt=('Y', .3)), *P_[3][:2], P_[3][2], rot=a), c)
# ---------------------------------------------------------------- naturaleza común
def fronda_(x, y, r, z, cols=('#1f5a2c', '#86cc54'), n=11):   # helecho bajo: nervios arqueados con foliolos
    for i in range(n):
        a = i*TAU/n+RNG.uniform(-.2, .2); q = r*RNG.uniform(.75, 1.1); c = mix(cols[0], cols[1], RNG.uniform(.15, .8)); V, F = [], []
        for k in range(9):
            t = k/8; px, py, pz = math.cos(a)*q*t, math.sin(a)*q*t, z+4+r*.5*math.sin(t*2.6); w = r*.2*math.sin(min(1, t*1.25+.12)*math.pi)**.7
            V += [(x+px-math.sin(a)*w, y+py+math.cos(a)*w, pz-w*.3), (x+px, y+py, pz+1), (x+px+math.sin(a)*w, y+py-math.cos(a)*w, pz-w*.3)]
        for k in range(8): b = k*3; F += [[b, b+1, b+4, b+3], [b+1, b+2, b+5, b+4]]
        B(leaf(), True).add((np.array(V), [f[::-1] for f in F]), c)
def piedraplana(x, y, w, d, h, r, col): z = gz(x, y); B(stone()).add(tr(cbox(w*RNG.uniform(.92, 1.08), d, h, 5), x, y, z-3, rot=r), col)
def bosque_(pts, kind, r=(58, 86), trunk='#6b4a30', nv=3):
    for i, (x, y) in enumerate(pts): copa(x, y, RNG.uniform(*r), kind, i % nv, trunk=trunk)
def esquinas(R=520, m=30): return sbox(m, m, 1600-m, 1600-m).difference(circle(C, C, R+160))
# ---------------------------------------------------------------- 2 · prehistoria
def claros(cf, L, col='#8a7048', col2='#a08660'):   # tierra pisada que se deshace en el borde
    def g(X, Y, Z):
        c = cf(X, Y, Z); n = fnoise(X, Y, .013, 47, 3)*.34+fnoise(X, Y, .05, 48, 2)*.12; q = sm(.5+.5*fnoise(X, Y, .02, 49, 3))[..., None]; t = np.zeros(np.shape(X))
        for x, y, R in L: t = np.maximum(t, sm((1.12-np.hypot(X-x, Y-y)/R+n)/.3))
        return c*(1-t[..., None])+(lin(col)*(1-q)+lin(col2)*q)*t[..., None]
    return g
def menos(R, L, k=.82): return R.difference(unary_union([irreg(circle(x, y, q*k), -.09*q, .13*q, int(x+y), 30, 6) for x, y, q in L]))
CPR = [(C, C, 236), (370, 1130, 170), (1200, 430, 150), (560, 960, 70), (1010, 600, 60), (1060, 1040, 70)]
SEN = [([(270, 280), (344, 440), (470, 560), (590, 690)], 24), ([(620, 930), (520, 1010), (440, 1080)], 26), ([(980, 640), (1060, 560), (1130, 480)], 24), ([(1000, 920), (1080, 1010), (1130, 1090)], 26), ([(420, 1250), (560, 1400), (760, 1450), (980, 1390), (1140, 1320)], 17), ([(700, 560), (720, 380), (800, 200), (790, -30)], 24), ([(1340, 480), (1470, 640), (1500, 860), (1400, 1040)], 17)]   # veredas pisadas
def pr_suelo():
    S_ = [(suave(LineString(q)), w) for q, w in SEN]; TR = unary_union([s.buffer(w) for s, w in S_]); shapely.prepare(TR); PZ = M.hoyos[-1]; base = claros(pintar('#5d7a36', (.0035, 41, -.1, .5, '#7d9440'), (.0042, 42, .16, .3, '#a8984e'), (.006, 43, .22, .3, '#48662e')), CPR, '#94704a', '#b08d62')
    def cf(X, Y, Z):
        c = base(X, Y, Z); P_ = shapely.points(X, Y); n, n2 = fnoise(X, Y, .03, 51, 3), fnoise(X, Y, .09, 52, 2)
        q = sm((1.05-shapely.distance(TR, P_)/16+n*.8+n2*.3)/.8)[..., None]*.9; c = c*(1-q)+lin('#a5825a')*(1+.22*n2[..., None])*q
        d = shapely.distance(PZ, P_); k = np.arctan2(Y-1210, X-1290); v = d+n*16+9*np.sin(k*9+n*4)   # costra mineral de la fuente: crema, ocre y naranja en anillos
        for lim, b, col in ((74, 34, '#b98a52'), (50, 16, '#d9a24a'), (34, 12, '#f0dcb0'), (13, 8, '#e0762e')): q = sm((lim-v)/b)[..., None]*.92; c = c*(1-q)+lin(col)*(1+.12*n2[..., None])*q
        return c
    suelo(cf, 5); R = menos(sbox(0, 0, 1600, 1600).difference(unary_union([h.buffer(46) for h in M.hoyos]+[TR.buffer(4), CUE])), CPR); LO = unary_union([shapely.affinity.scale(circle(x, y, q*.94), 1.25, .9) for x, y, q in PIN]); R = R.difference(LO); briznas(R, .034, ('#476f2c', '#8fa844', '#a2ab50'), (6, 13), 2.7)
    X, Y = pts_in(R, 5200); k = fnoise(X, Y, .007, 53, 2) > .2; briznas(unary_union([Point(a, b).buffer(11, 5) for a, b in zip(X[k], Y[k])]).difference(LO), .075, ('#8f8a40', '#c4b058', '#dcc878'), (13, 25), 2.5)   # hierba alta y seca, a rodales
    X, Y = pts_in(R, 4000); k = fnoise(X, Y, .011, 54, 2) > .28; matas(X[k], Y[k], 10, ['#3f7a34', '#5a9a40'], ['#f2a03c', '#f4e8c8', '#e86a5a'], 7, 5)
def pr_reloj():   # círculo de megalitos con dinteles: señala las doce
    for i, a in doce():
        x, y = pol(a, 262); c = pick(['#8c8a80', '#9a978a', '#7d7b72'], .05); piedraplana(x, y, 52, 27, 78, a+math.pi/2, c); solcaja(x, y, 50, 26, a+math.pi/2, 0); z = gz(x, y)
        for _ in range(4): u = pol(a+RNG.uniform(-.09, .09), 262+RNG.uniform(-10, 10)); B(leaf(), True).add(tr((ball(1, 10)[0]*np.array([RNG.uniform(5, 10), RNG.uniform(4, 8), 2]), ball(1, 10)[1]), *u, z+74), pick(['#5f8a3a', '#7a9a44']))
        if i % 3 == 0: b = pol(a+TAU/24, 262); B(stone()).add(tr(cbox(150, 30, 20, 6), *b, z+72, rot=a+TAU/24+math.pi/2), '#a5a294')
    cobbles(circle(C, C, 64), 34, -2, 6, ['#8a8272', '#9a9080', '#776f60']); [B(stone()).add(tr(cbox(30, 9, 5, 2), *pol(a, 118), 1, rot=a), '#d8cdb0') for i, a in doce()]; ringstones(C, C, 160, 172, 44, -2, 4, ['#d8cdb0', '#c8bc9c'], gap=5)
def pr_huesos(x, y, r, s=1):   # esqueleto de gigante: espinazo, costillas curvas, cráneo con colmillos
    def en():
        H = '#eadfc4'; m = mat('hueso', .5, noise=.12, nscale=4, bump=.2, ao=.6); sp = [(-100+i*17, 8*math.sin(i*.5), 20+13*math.sin(i*.24)) for i in range(13)]; [B(m, True).add(tr(cbox(11, 15, 13, 4), *p), H) for p in sp]
        for i in range(2, 10):
            for s_ in (-1, 1): L = 52*math.sin((i+1)*.29); B(m, True).add(tube(cur([(sp[i][0], sp[i][1], 30), (sp[i][0]-4, sp[i][1]+s_*L*.6, 42), (sp[i][0]-10, sp[i][1]+s_*L, 22), (sp[i][0]-16, sp[i][1]+s_*L*.86, 2)]), 3.6, 8, 1.6), H)
        B(m, True).add(tr((ball(1, 18)[0]*np.array([34, 24, 22]), ball(1, 18)[1]), 136, 4, 22), H); B(m, True).add(tr((ball(1, 14)[0]*np.array([22, 14, 14]), ball(1, 14)[1]), 164, 4, 16), H); [(B(soil(), True).add(tr((ball(1, 14)[0]*np.array([9, 6, 4.5]), ball(1, 14)[1]), 152, 4+s_*13, 32, rot=s_*.4), '#1c140e'), B(m, True).add(tr(tr(torus(10, 2.6, 24, 8), tilt=('X', -s_*.7)), 152, 4+s_*13, 31), H), B(m, True).add(tube(cur([(128, 4+s_*24, 22), (150, 4+s_*28, 20), (172, 4+s_*16, 18)]), 3.6, 8), H)) for s_ in (-1, 1)]; B(soil(), True).add(tr((ball(1, 12)[0]*np.array([7, 5, 3]), ball(1, 12)[1]), 172, 4, 28), '#2a1e14'); B(m, True).add(tube(cur([(104, 4, 40), (130, 4, 47), (160, 4, 33)]), 4, 8, 2), H); [B(m, True).add(tube(cur([(168, 4+s_*10, 16), (206, 4+s_*34, 10), (240, 4+s_*22, 20), (246, 4+s_*4, 34)]), 5.4, 10, .8), '#f4ecd4') for s_ in (-1, 1)]
        [(B(m, True).add(tr((ball(1, 14)[0]*np.array([17, 11, 5]), ball(1, 14)[1]), q, s_*15, 24, rot=s_*.5), H), B(m, True).add(tube([(q+2, s_*18, 22), (q+6, s_*42, 17)], 5.6, 10, 4.6), H), B(m, True).add(tr(ball(7, 12), q+6, s_*43, 16), H), B(m, True).add(tube([(q+6, s_*43, 15), (q+20, s_*66, 6)], 4.6, 9, 3.8), H), [B(m, True).add(tube([(q+20, s_*66, 5), (q+33, s_*66+e*7, 2)], 2.6, 7, 1.6), H) for e in (-1, 0, 1)]) for q in (-72, 76) for s_ in (-1, 1)]
    grupo(en, x, y, gz(x, y)-3, r, s); [sol(*rot2(x, y, r, u*s, 0), w*s) for u, w in ((-86, 16), (-44, 26), (0, 36), (44, 34), (88, 22), (140, 32))]
def pr_choza(x, y, r, a):   # choza de pieles sobre colmillos
    def en():
        n = 12; V, F, c = [], [], []
        for j in range(6):
            t = j/5; q = r*(1-t*.86)
            for i in range(n*2): b = i*TAU/(n*2); k = 1+(.07 if i % 2 else -.03)*(1-t); V.append((math.cos(b)*q*k, math.sin(b)*q*k, 62*t**.8)); c.append(lin(['#a87848', '#8f6238', '#b98a58', '#7c5230'][(i//2*3+j//2) % 4])*(1-.14*(i % 2)))
        for j in range(5):
            for i in range(n*2):
                if i in (0, 1, 23) and j < 2: continue
                p = j*n*2; F.append([p+i, p+(i+1) % (n*2), p+n*2+(i+1) % (n*2), p+n*2+i])
        B(cloth(), True).add((np.array(V), F), np.array(c)); [B(mat('hueso', .5, noise=.12, nscale=4, bump=.2, ao=.6), True).add(tube(cur([(math.cos(b)*r*1.04, math.sin(b)*r*1.04, 0), (math.cos(b)*r*.8, math.sin(b)*r*.8, 40), (math.cos(b+2.9)*r*.12, math.sin(b+2.9)*r*.12, 80)]), 3.4, 8, 1.4), '#eadfc4') for b in np.linspace(0, TAU, 7)[:-1]+.35]; [B(cloth(), True).add(tr(tube([(math.cos(b)*r*.6, math.sin(b)*r*.6, 40), (math.cos(b+.5)*r*.6, math.sin(b+.5)*r*.6, 40)], 1, 5)), '#5a3a20') for b in np.linspace(0, TAU, 13)]
        B(soil(), True).add(tr(cyl(r*.13, 1, 14, .2), 0, 0, 58), '#17100a')
    grupo(en, x, y, gz(x, y)-1, a); sol(x, y, r*.98)
def pr_fuente(L):   # fuente termal: anillos de color, del naranja de la orilla al azul del fondo
    q = np.arange(1100, 1484, 3.); X, Y = np.meshgrid(q, q-80); m = shapely.contains_xy(L.buffer(4), X+1.5, Y+1.5); bd = L.boundary; x, y = X[m], Y[m]; V = np.stack([np.c_[x+a, y+b] for a, b in ((0, 0), (3, 0), (3, 3), (0, 3))], 1).reshape(-1, 2); d = shapely.distance(bd, shapely.points(V[:, 0], V[:, 1])); k = np.arctan2(V[:, 1]-1210, V[:, 0]-1290); d = d+(4*np.sin(k*7+1)+2.6*np.sin(k*13))*np.clip(d/14, 0, 1)*np.clip(1.5-d/38, 0, 1)+9*fnoise(V[:, 0], V[:, 1], .022, 55, 3)
    c = ramp(np.clip(d/112, 0, 1), [(0, '#a85a2c'), (.09, '#c9803a'), (.18, '#d8b058'), (.27, '#a8bc68'), (.38, '#5cb096'), (.58, '#2f8ea4'), (1, '#1a5878')]); w = mat('termal', .1, noise=.06, nscale=3, bump=.12, bscale=9, ao=0, coat=.6)
    B(w, True).add((np.c_[V, np.full(len(V), -7.)], np.arange(len(V)).reshape(-1, 4)), c)
    for k, (o, h, c1) in enumerate([(40, 1.6, '#b8895a'), (29, 3.2, '#cfa36c'), (18, 5, '#e0bf8c'), (8, 7, '#efdcb4')]):   # terrazas de costra: cada una más clara y más alta, hasta el labio del agua
        a = irreg(L.buffer(o), -7, 8, 60+k, 26, 5); b = irreg(L.buffer(o-15), -4, 4, 70+k, 22, 4) if k < 3 else L.buffer(-3)
        for g in polys(a.difference(b)): B(mat('costra', .8, noise=.22, nscale=7, bump=.5, bscale=24, ao=.6)).add(prism(g, -4, h, 1.8), c1)
def pintura(x, y, r, a, que):   # losa con pinturas rupestres: manos, bisonte, cazadores o el sol
    z = gz(x, y); R_ = random.Random(que); B(stone()).add(tr(prism(irreg(shapely.affinity.scale(circle(0, 0, r, 40), 1.25, .86), -7, 8, len(que)*7, 22, 5), -6, 7, 3), x, y, z, rot=a), pick(['#b9a588', '#c4b091', '#ad9a80'])); O, N, W_ = '#a8421f', '#33211a', '#efe2c4'
    def P_(g, col, h=0): [B(cloth(), True).add(tr(prism(shapely.affinity.scale(q, r/60, r/60, origin=(0, 0)), 7, 7.7+h, .1), x, y, z, rot=a), col) for q in polys(g)]
    T_ = lambda p, w: LineString(p).buffer(w)
    if que == 'manos':
        for i, (u, v, k) in enumerate([(-42, -8, .3), (-8, 14, -.2), (24, -16, .1), (48, 16, -.4)]):
            m = unary_union([shapely.affinity.scale(circle(0, 0, 8, 20), 1, 1.1)]+[T_([(0, 0), (math.cos(b)*L_, math.sin(b)*L_)], 2.1) for b, L_ in ((-2.9, 14), (-2.1, 18), (-1.7, 20), (-1.3, 19), (-.9, 16))]); m = shapely.affinity.translate(shapely.affinity.rotate(m, k, origin=(0, 0), use_radians=True), u, v)
            if i % 2: P_(m.buffer(5).difference(m), O)
            else: P_(m, [O, N][i//2 % 2])
    elif que == 'bisonte':
        b = suave(LineString([(-44, 2), (-38, -14), (-14, -16), (8, -27), (28, -22), (42, -8), (46, 6), (36, 12), (24, 6), (10, 13), (-18, 9), (-36, 12), (-44, 2)])); b = Polygon(b.coords).buffer(0); P_(b, O); P_(unary_union([T_([(40, -10), (48, -18), (46, -25)], 1.8), T_([(33, -17), (38, -27), (34, -32)], 1.8), T_([(-43, 0), (-52, 8), (-50, 18)], 1.4)]+[T_([(u, 6), (u-3, 20), (u+1, 28)], 2.4) for u in (-36, -24, 14, 27)]), N); P_(T_([(-12, -13), (8, -23), (26, -18), (36, -6)], 1.6), N, .3); P_(circle(38, -3, 1.9), W_, .4)
    elif que == 'caza':
        for u, v in ((-46, 2), (-26, 10), (-34, -20)): P_(unary_union([circle(u, v-13, 3.6), T_([(u, v-10), (u+1, v+3)], 1.8), T_([(u-7, v+14), (u+1, v+3), (u+8, v+13)], 1.7), T_([(u-7, v-1), (u, v-6), (u+9, v-10)], 1.5), T_([(u-2, v-16), (u+20, v-6)], .9)]), N)
        P_(unary_union([Polygon([(8, -4), (30, -12), (48, -6), (46, 5), (14, 6)]).buffer(3), T_([(48, -6), (55, -18)], 3), T_([(55, -18), (52, -30), (58, -36)], 1.2), T_([(56, -18), (62, -28), (60, -36)], 1.2)]+[T_([(u, 4), (u+k, 24)], 1.7) for u, k in ((12, -5), (19, 3), (40, -3), (46, 5))]), O)
    else: P_(circle(0, 0, 11), O); P_(unary_union([T_([(math.cos(q)*16, math.sin(q)*16), (math.cos(q)*27, math.sin(q)*27)], 2.2) for q in np.linspace(0, TAU, 13)[:-1]]), O); P_(T_([(math.cos(q)*q*2.1+52, math.sin(q)*q*2.1-4) for q in np.linspace(.4, 9, 50)], 1.5), N); P_(T_([(-58, -10), (-50, 2), (-42, -10), (-34, 2)], 1.6), N)
def tenderete(x, y, a, w=74, col='#a8764a'):   # piel puesta a secar en un bastidor de palos
    def en():
        E = [(-w/2, -26), (w/2, -26), (w/2, 26), (-w/2, 26)]; [B(wood(), True).add(tube([(p[0]*1.15, p[1]*1.15, 24), (q[0]*1.15, q[1]*1.15, 24)], 3.2, 8), '#6d4726') for p, q in zip(E, E[1:]+E[:1])]; [B(wood(), True).add(tube([(p[0]*1.3, p[1]*1.3, 0), (p[0], p[1], 34)], 3, 8, 2), '#5c3a20') for p in E]
        piel = Polygon(suave(LineString([(-w*.4, -8), (-w*.44, -19), (-w*.3, -15), (0, -19), (w*.3, -14), (w*.44, -20), (w*.4, 0), (w*.45, 19), (w*.28, 14), (0, 18), (-w*.3, 14), (-w*.44, 20), (-w*.4, -8)])).coords).buffer(0); slab(piel, 22, 24, col, cloth(), .6); slab(piel.buffer(-7), 23.6, 24.6, mix(lin(col), lin('#f0d8b0'), .45), cloth(), .3)
        for u, v in ((-w*.44, -19), (w*.44, -20), (w*.45, 19), (-w*.44, 20)): B(cloth(), True).add(tube([(u, v, 24), (u*1.3, v*1.5, 25)], .9, 5), '#e8dcc0')
    grupo(en, x, y, gz(x, y), a)
PIN = [(424, 392, 60), (600, 236, 60), (930, 250, 56), (690, 1330, 56)]
def pr_vida():   # lo que cuenta que aquí vive gente: pinturas, pieles, lanzas, sílex y marfil
    for p, q in zip(PIN, ((.5, 'manos'), (-.35, 'bisonte'), (.25, 'caza'), (-.15, 'sol'))): pintura(*p, *q)
    tenderete(238, 1030, 1.2); tenderete(560, 1218, -.5, 66, '#8f6238')
    for x, y, a in ((452, 1000, .9), (468, 1016, 1.05), (214, 1216, 2.4)): z = gz(x, y); u, v = math.cos(a), math.sin(a); B(wood(), True).add(tube([(x-u*46, y-v*46, z+3), (x+u*46, y+v*46, z+5)], 2.4, 7, 2), '#7a4f2a'); B(stone()).add(tr(prism(Polygon([(0, -5), (16, 0), (0, 5), (-3, 0)]), 0, 3, 1), x+u*46, y+v*46, z+4, rot=a), '#4c5560')
    for k in range(26): x, y = 468+RNG.gauss(0, 17), 1196+RNG.gauss(0, 13); B(stone()).add(tr(rock(RNG.uniform(2.4, 6.5), .5), x, y, gz(x, y), rot=RNG.uniform(0, 6)), pick(['#4c5560', '#6b7680', '#38404a']))   # taller de sílex
    for s_ in (-1, 1): B(mat('hueso', .5, noise=.12, nscale=4, bump=.2, ao=.6), True).add(tube(cur([(280+s_*42, 280-s_*42, 6), (306+s_*54, 306-s_*54, 22), (342+s_*40, 342-s_*40, 36), (356+s_*14, 356-s_*14, 42)]), 8, 12, 2), '#f4ecd4')   # colmillos que guardan la entrada
def pr_todo():
    M.CAM.append(circle(0, 0, 1)); L = irreg(shapely.affinity.scale(circle(1290, 1210, 150), 1.15, .82), -16, 18, 5); lago(L, water('charca', '#0f4a4a', '#4fa08a', '#d8f4e0'), 'agua', orilla=['#e2c088', '#d8a060', '#f0dfb8']); pr_fuente(L)
    for k in range(0): a = k*.9; x, y = pol(a, RNG.uniform(158, 186), 1290, 1210); [B(leaf(), True).add(tube([(x+q*5, y+RNG.uniform(-5, 5), gz(x, y)), (x+q*5+RNG.uniform(-8, 8), y-6, gz(x, y)+RNG.uniform(26, 46))], 1.6, 5, .4), pick(['#5f8a3a', '#86a848'])) for q in range(-2, 3)]
    fogata(370, 1130, 22); [B(wood(), True).add(tube([(370+math.cos(a)*62-math.sin(a)*26, 1130+math.sin(a)*62+math.cos(a)*26, 9), (370+math.cos(a)*62+math.sin(a)*26, 1130+math.sin(a)*62-math.cos(a)*26, 9)], 9, 10), '#6d4726') for a in (.4, 2.2, 4.2)]; [sol(*pol(a, 62, 370, 1130), 15) for a in (.4, 2.2, 4.2)]
    for a, r in ((2.75, 66), (4.1, 72), (1.35, 62)): x, y = pol(a, 196, 370, 1130); pr_choza(x, y, r, a+math.pi)
    pr_huesos(1200, 430, .35, 1.15)
    # cueva con pinturas en la roca
    global CUE; Q = irreg(Polygon([(-60, -60), (560, -60), (520, 120), (380, 230), (300, 190), (190, 300), (60, 430), (-60, 520)]), -14, 20, 9); [B(stone()).add(tr(rock(RNG.uniform(46, 74), .8, .3), x, y, gz(x, y)+18+.12*max(0, 330-x-y), rot=RNG.uniform(0, 6)), pick(['#8c7a62', '#7d6c56', '#9a876c', '#6e5f4c'], .07)) for x, y in dispersa(Q, 90, 44, 4)]; solmasa(Q, 24); CUE = Q.buffer(-10)
    B(soil(), True).add(tr(tr((ball(1, 20)[0]*np.array([54, 40, 12]), ball(1, 20)[1]), tilt=('X', .5)), 262, 236, 34, rot=-.75), '#120c08'); lamp(286, 262, 40, '#ff9a48', 7, 14); luz(290, 266, 130, '255,150,70', .35)
    for i, (x, y) in enumerate([(404, 262), (196, 338), (214, 372)]): B(stone()).add(tr(rock(30, .4), x, y, gz(x, y)), '#a08c70')
    for x, y, r in [(1420, 700, 92), (150, 760, 74), (1010, 1430, 80)]:   # huellas gigantes
        z = gz(x, y); B(soil(), True).add(tr((ball(1, 18)[0]*np.array([26, 22, 2]), ball(1, 18)[1]), x, y, z), '#5a4a30'); [B(soil(), True).add(tr((ball(1, 12)[0]*np.array([13, 7, 2]), ball(1, 12)[1]), x+math.cos(a)*32, y+math.sin(a)*32, z, rot=a), '#5a4a30') for a in (-.5, 0, .5)]
    TRZ = unary_union([suave(LineString(q)) for q, w in SEN]); zona = sbox(40, 40, 1560, 1560).difference(unary_union([circle(C, C, 330), circle(370, 1130, 290), circle(1200, 430, 220), circle(1290, 1210, 230), Q.buffer(80)]))
    for i, (x, y) in enumerate(dispersa(zona, 21, 128, 12)): copa(x, y, RNG.uniform(66, 98), 'j', i % 4, trunk='#7a5a3a')
    for x, y in dispersa(zona, 60, 58, 13): libre_(x, y, 14) and all(math.hypot(x-a, y-b) > q*1.3+34 for a, b, q in PIN) and TRZ.distance(Point(x, y)) > 40 and helecho(x, y, RNG.uniform(30, 56), nv=13)
    rocas([(x, y, RNG.uniform(9, 24)) for x, y in dispersa(zona, 26, 90, 14) if libre_(x, y, 30) and all(math.hypot(x-a, y-b) > q*1.3+26 for a, b, q in PIN)], ['#8c7a62', '#7d6c56', '#9a876c'])
    for x, y in [(520, 1370), (820, 1500), (1090, 330)]: [B(mat('hueso', .5, noise=.12, nscale=4, bump=.2, ao=.6), True).add(tube([(x+q*9, y+q*7, 5), (x+30+q*9, y+16-q*7, 5)], 3.4, 8), '#eadfc4') for q in range(3)]
# ---------------------------------------------------------------- 3 · vikinga
CVI = [(C, C, 246), (480, 1340, 150), (800, 390, 110), (280, 700, 80), (330, 1130, 80), (1050, 510, 90)]
VCA = unary_union([suave(LineString(q)).buffer(w) for q, w in (([(800, 1010), (790, 1130), (700, 1250), (560, 1330)], 40), ([(1010, 790), (1100, 782), (1190, 774)], 40), ([(800, 590), (800, 480), (800, 350)], 44))])
def nevado(X, Y):   # neveros: 0 hierba … 1 nieve; ni en los caminos ni en la tierra pisada
    X, Y = np.asarray(X, float), np.asarray(Y, float); n = sm((fnoise(X, Y, .0062, 53, 3)+.1*fnoise(X, Y, .03, 56, 2)-.2)/.1); d = shapely.distance(VCA, shapely.points(X, Y)); n = n*sm(d/26)*sm((np.hypot(X-C, Y-C)-236)/30)
    for x, y, q in CVI: n = n*sm((np.hypot(X-x, Y-y)-q*1.02)/26)
    return n
def vi_suelo():
    b0 = claros(pintar('#56703a', (.005, 51, 0, .4, '#6f8a46'), (.0052, 52, .16, .3, '#8a7a4c')), CVI, '#7a6448', '#8f7a5c')
    def cf(X, Y, Z): n = nevado(X, Y); c = b0(X, Y, Z); m = np.clip(1-np.abs(n-.16)/.2, 0, 1)[..., None]*.55; c = c*(1-m)+lin('#4d4a34')*m; n = sm((n-.2)/.35)[..., None]; k = (.5+.5*fnoise(X, Y, .012, 57, 3))[..., None]; return c*(1-n)+(lin('#cfdcec')*(1-k)+lin('#f6f9fc')*k)*n
    suelo(cf, 5); q = np.arange(0, 1600, 8.); X, Y = np.meshgrid(q+4, q+4); m = nevado(X, Y) < .3; HI = shapely.union_all(shapely.box(X[m]-4, Y[m]-4, X[m]+4, Y[m]+4))
    R = menos(sbox(0, 0, 1600, 1600), CVI).difference(unary_union([q.buffer(-3) for q in M.CAM]+M.hoyos)); RH = R.intersection(HI); briznas(RH, .036, ('#4a6a34', '#8aa04c', '#93a052'), (5, 11), 2.6)
    X, Y = pts_in(RH, 3600); k = fnoise(X, Y, .011, 58, 2) > .3; matas(X[k], Y[k], 9, ['#3f6a34', '#5a8a44'], ['#c89ae0', '#f0f0f4', '#a8b8f0'], 7, 5)   # brezo a rodales
    X, Y = pts_in(R.difference(HI), 260); briznas(unary_union([Point(a, b).buffer(9, 5) for a, b in zip(X, Y)]), .05, ('#6a7a44', '#a89a58', '#c8b878'), (10, 19), 2.2)   # hierba seca que asoma de la nieve
def vi_escudo(x, y, r, c1, c2, z=2, t=None):
    def en():
        for k in range(8): B(wood()).add(prism(sector(0, 0, r*.2, r*.93, k*TAU/8, (k+1)*TAU/8, 6), 0, 5, 1), jit(c1 if k % 2 else c2, .05))
        B(metal(), True).add(tr(torus(r*.95, r*.05, 40, 8), 0, 0, 4), '#9aa2ac'); B(metal(), True).add(tr(ball(r*.24, 18, True), 0, 0, 4), '#b8c0c8'); [B(metal(), True).add(tr(ball(r*.035+.6, 8), math.cos(a)*r*.82, math.sin(a)*r*.82, 5), '#d8dee4') for a in np.linspace(0, TAU, 17)[:-1]]
    (grupo if t is None else lambda f, a, b, c: inclina(f, a, b, c, t))(en, x, y, z)
def vi_reloj():
    ringstones(C, C, 196, 226, 40, -4, 8, ['#8a8f98', '#7a7f88', '#9aa0a8'], gap=4); planks_circ(C, C, 192, ['#8a6038', '#7a5230', '#99703f'])
    for i, a in doce(): x, y = pol(a, 158); vi_escudo(x, y, 28 if i % 3 else 36, z=5, c1=None, c2=None) if False else vi_escudo(x, y, 28 if i % 3 else 36, *[('#b8322a', '#f0e6cc'), ('#2f5a8a', '#e8c04a'), ('#2f6a4a', '#f0e6cc'), ('#3a3440', '#c8482e')][i % 4], z=5)
    B(gold(), True).add(tr(torus(104, 3, 70, 8), C, C, 5), '#d8a23a')
def planks_circ(x, y, r, cols, w=17, rot=0):
    cir = circle(x, y, r)
    for i in range(int(-r//w), int(r//w)+1):
        s = RNG.uniform(0, 90); X = x-r-s
        while X < x+r: L = RNG.uniform(90, 150); q = sbox(X+.8, y+i*w+.8, X+L-.8, y+(i+1)*w-.8).intersection(cir); [B(wood()).add(prism(p, -4, 4, 1), pick(cols, .05)) for p in polys(q)]; X += L
def vi_salon(x, y, w, d, r=0):   # casa larga: quilla curva, tejas de madera, cabezas de dragón en los extremos
    def en():
        gable(-w/2, -d/2, w/2, d/2, 40, 62, cols=('#6a4a30', '#7a573a', '#5c4028', '#86623f'), over=16, tile=14, ridge='#3f2a1a', walls='#7a5838'); [B(wood(), True).add(tube([(-w/2-14+i*(w+28)/12, s*(d/2+20), 4), (-w/2-14+i*(w+28)/12, s*(d/2+4), 44)], 4, 7), '#5c4028') for i in range(13) for s in (-1, 1)]
        for s in (-1, 1): B(wood(), True).add(tube(cur([(s*(w/2-10), 0, 104), (s*(w/2+24), 0, 112), (s*(w/2+50), 0, 130), (s*(w/2+66), 0, 122)]), 7, 10, 3), '#8a5a2c'); B(gold(), True).add(tr(ball(3.4, 10), s*(w/2+46), 5, 131), '#ffd166'); [B(wood(), True).add(tube([(s*(w/2+6+q*12), 0, 112+q*5), (s*(w/2+2+q*12), 0, 126+q*5)], 3, 6, .6), '#c8482e') for q in range(4)]
        for q in (-.24, .24): B(soil()).add(tr(cbox(30, 12, 4, 1), w*q, 0, 101), '#17100a')
        B(wood()).add(tr(cbox(52, 8, 44, 2), 0, d/2+4), '#4a2e1a'); [B(gold()).add(tr(cbox(4, 3, 40, 1), s*20, d/2+9, 1), '#c99638') for s in (-1, 1)]
    grupo(en, x, y, gz(x, y)-2, r); solcaja(x, y, w+20, d+20, r)
def vi_barco(x, y, r):   # nave varada en el muelle, con vela a rayas y escudos en la borda
    def en():
        n = 34; V, F, c = [], [], []; L = 178; W = lambda t: 38*(1-abs(t)**2.6)+1.5; Z = lambda t: 16+44*abs(t)**3.2
        for i in range(n+1):
            t = -1+2*i/n
            for j in range(9): s = -1+j/4; V.append((t*L, s*W(t), Z(t)-(1-abs(s)**1.6)*20)); c.append(lin(['#7a4f2c', '#8f6036'][j % 2]))
        for i in range(n):
            for j in range(8): a = i*9+j; F.append([a, a+9, a+10, a+1])
        B(wood()).add((np.array(V), F), np.array(c)); [B(wood(), True).add(tube([(t*L, s*W(t), Z(t)) for t in np.linspace(-1, 1, 40)], 3.4, 8), '#a9753f') for s in (-1, 1)]; [B(wood()).add(tr(cbox(13, W(t)*1.8, 4, 1), t*L, 0, 8), pick(['#99703f', '#a9753f'])) for t in np.linspace(-.72, .72, 9)]
        [grupo(lambda: vi_escudo(0, 0, 13, *[('#b8322a', '#f0e6cc'), ('#2f5a8a', '#e8c04a'), ('#2f6a4a', '#f0e6cc')][k % 3]), t*L, s*(W(t)+3), 15, 0) for k, t in enumerate(np.linspace(-.7, .7, 11)) for s in (-1, 1)]
        for s in (-1, 1): B(wood(), True).add(tube(cur([(s*(L-6), 0, 54), (s*(L+16), 0, 84), (s*(L+4), 0, 112), (s*(L+(26 if s > 0 else -14)), 0, 116)]), 6, 10, 3.4), '#7a4f2c')
        B(gloss(), True).add(tr(ball(2.6, 8), L+12, 4, 119), '#ffd166'); B(wood(), True).add(tube([(0, 0, 0), (0, 0, 150)], 5, 10, 3), '#8a5a2c'); B(wood(), True).add(tube([(14, -92, 128), (14, 92, 128)], 4, 8), '#6b4526')
        V, F, c = [], [], []
        for i in range(25):
            for j in range(9): u = i/24; v = j/8; V.append((16+34*math.sin(v*math.pi*.9)*(1-.3*(2*u-1)**2), -88+176*u, 126-86*v)); c.append(lin('#c0362c' if (i//3) % 2 else '#f4ead2'))
        for i in range(24):
            for j in range(8): a = i*9+j; F.append([a, a+1, a+10, a+9])
        B(cloth(), True).add((np.array(V), F), np.array(c))
        [B(wood(), True).add(tube([(t*L, s*W(t), 14), (t*L-16, s*(W(t)+58), -3)], 1.8, 6), '#c99b60') for t in np.linspace(-.6, -.15, 4) for s in (1,)]
    grupo(en, x, y, 0, r)
def vi_todo():
    A = suave(LineString([(1240, -60), (1180, 160), (1230, 380), (1330, 560), (1300, 800), (1350, 1040), (1290, 1260), (1330, 1440), (1260, 1660)])); F = Polygon(list(A.coords)+[(1700, 1700), (1700, -100)]); mu = sbox(1180, 742, 1450, 806)
    lago(irreg(F, -5, 5, 3, 40, 6), water('fiordo', '#0b3450', '#2f7a96', '#e4f6fb', scale=1.7), 'mar', orilla=['#6f7680', '#5f6670', '#8a9098'], prof=60, puentes=mu.buffer(4))
    for i in range(24): B(wood()).add(tr(cbox(10.4, 60+RNG.uniform(-4, 4), 5, 1.4), 1192+i*11, 774, 1+RNG.uniform(-.6, .6)), pick(['#8a6a48', '#7a5c3c', '#99784f']))
    for x in (1200, 1290, 1380, 1448):
        for s in (-1, 1): B(wood(), True).add(tr(cyl(6, 44, 10, 1.4), x, 774+s*32, -16), '#5c4028'); sol(x, 774+s*32, 9)
    [DATA['agua'].append([x, 774+s*44, 12]) for x in range(1215, 1465, 18) for s in (-1, 1)]; [DATA['agua'].append([1468, y, 13]) for y in range(738, 812, 18)]
    vi_barco(1440, 500, math.pi/2+.08); vi_barco(1470, 1160, math.pi/2-.1)
    for q in range(5): DATA['agua'].append([1440, 360+q*70, 44]); DATA['agua'].append([1470, 1020+q*70, 44])
    camino(suave(LineString([(800, 1010), (790, 1130), (700, 1250), (560, 1330)])), 54, ['#8a7a62', '#7a6b55', '#99886e'], 3, falta=.12); camino(suave(LineString([(1010, 790), (1100, 782), (1190, 774)])), 50, ['#8a7a62', '#7a6b55', '#99886e'], 3, falta=.12); camino(suave(LineString([(800, 590), (800, 480), (800, 350)])), 60, ['#8a7a62', '#7a6b55', '#99886e'], 4, falta=.06)
    vi_salon(800, 210, 430, 140); [(ringstones(800+s*70, 366, 22, 36, 11, 0, 12, ['#8a8478', '#79746a', '#99937f']), brazier(800+s*70, 366, 23, 30)) for s in (-1, 1)]; [(sol(800+s*70, 366, 30), luz(800+s*70, 366, 120, '255,150,70', .35)) for s in (-1, 1)]
    vi_salon(280, 560, 190, 104, .5); vi_salon(250, 1040, 180, 100, -.35)
    fogata(480, 1340, 24)
    for i in range(6):
        a = i*TAU/6+.3; x, y = pol(a, 122, 480, 1340); z = gz(x, y)
        def runa(k=i):   # piedra erguida, algo vencida hacia atrás, con su greca y sus runas talladas
            P_ = Polygon([(-23, 34), (-25, -20), (-17, -37), (2, -43), (18, -35), (25, -16), (22, 34)]); B(stone()).add(prism(P_, -9, 7, 3), ['#7f868f', '#8d949c', '#727982'][k % 3]); g = P_.buffer(-5); slab(g.difference(g.buffer(-2.2)), 6.5, 7.8, '#b8463a', cloth(), .1)
            R = random.Random(60+k)
            for q in range(4): u = -10+(q % 2)*18; v = -16+(q//2)*24; [slab(LineString(L).buffer(1.5, cap_style=2), 6.6, 8, '#8fdcff', glow(1.6), .1) for L in ([(u, v-9), (u, v+9)], [(u, v-8), (u+7, v-2+R.uniform(-3, 3))], [(u, v+R.uniform(-2, 4)), (u+7, v+R.uniform(2, 9))])]
        inclina(runa, x, y, z+26, .85); solcaja(x, y, 46, 26); luz(x, y, 52, '120,210,255', .3)
    # herrería, secadero de pescado, leñera y carro
    x, y = 560, 640-300; x, y = 480, 300; B(wood()).add(tr(cbox(120, 90, 4, 1), x, y, 66), '#6a4a30') if False else None
    for i in range(4): B(wood(), True).add(tube([(520+i*0, 0, 0), (520, 0, 1)], .1, 3), '#000') if False else None
    B(stone()).add(tr(cbox(58, 46, 34, 5), 1080, 480, gz(1080, 480)), '#6f6a64'); B(glow(4)).add(tr(cbox(34, 26, 3, 1), 1080, 480, gz(1080, 480)+33), '#ff7a24'); solcaja(1080, 480, 58, 46); luz(1080, 480, 120, '255,130,50', .4); B(metal()).add(tr(cbox(34, 13, 9, 3), 1040, 536, 18), '#5a626c'); B(wood(), True).add(tr(cyl(13, 18, 14, 1.5), 1040, 536), '#6b4526'); sol(1040, 536, 16)
    for q in range(3):
        px, py = 1010+q*74, 1330; [B(wood(), True).add(tube([(px, py+s*46, 0), (px, py, 62)], 3, 7), '#7a5c3c') for s in (-1, 1)]; sol(px, py+40, 9); sol(px, py-40, 9)
    B(wood(), True).add(tube([(1000, 1330, 61), (1168, 1330, 61)], 3, 7), '#8a6a48'); [B(gloss(), True).add(tr((ball(1, 10)[0]*np.array([3, 5, 15]), ball(1, 10)[1]), 1012+i*12.6, 1330+(i % 2)*8-4, 42), pick(['#a8b4bc', '#c8a48a', '#8a98a4'])) for i in range(12)]
    [B(wood(), True).add(tube([(110+j*6, 1240+i*12-j*0, 7+j*11), (180+j*2, 1240+i*12, 7+j*11)], 6, 9), pick(['#a9753f', '#94642f', '#b98448'])) for j in range(3) for i in range(7-j*2)]; solcaja(146, 1276, 76, 86)
    for x, y in ((1020, 1130), (1046, 1150), (1016, 1162), (620, 470), (594, 486), (360, 700)): barril(x, y)
    for x, y in ((1100, 1030), (1112, 1070), (420, 800)): caja(x, y, 32, RNG.uniform(0, 1))
    for x, y, r in ((620, 1080, .2), (1010, 640, 1.2), (450, 900, 2)): inclina(lambda: vi_escudo(0, 0, 20, '#b8322a', '#f0e6cc'), x, y, gz(x, y)+8, .5); sol(x, y, 12)
    zona = sbox(30, 30, 1180, 1560).difference(unary_union([circle(C, C, 320), sbox(520, 60, 1080, 430), circle(280, 560, 170), circle(250, 1040, 170), circle(480, 1340, 200), circle(146, 1276, 90), sbox(960, 1240, 1200, 1420), circle(1080, 480, 130)]+[q.buffer(30) for q in M.CAM]+[M.hoyos[0].buffer(50)])); P_ = dispersa(zona, 19, 116, 22); [copa(x, y, RNG.uniform(60, 86), 'n' if i % 3 else 'v', i % 3) for i, (x, y) in enumerate(P_)]; rocas([(x, y, RNG.uniform(9, 22)) for x, y in dispersa(zona, 26, 80, 23) if libre_(x, y, 30)], ['#6f7680', '#7f868f', '#5f6670'])
# ---------------------------------------------------------------- 4 · medieval
ST = ['#9a958a', '#8b867b', '#aaa598', '#7d786e']
def me_suelo():   # patio empedrado, con avenida de losas grandes de puerta a puerta y otra de lado a lado
    Z = sbox(-20, -20, 1620, 1620); slab(Z, -14, -4.4, '#6b6a44', soil()); AV = unary_union([sbox(742, 40, 858, 1560), sbox(560, 742, 1560, 858)]).difference(circle(C, C, 238)).difference(circle(800, 1210, 46)); ashlar(AV, 38.6, 46, 84, -6, 8, ['#b8ae98', '#a89e88', '#c4bba6']); [curb(p.buffer(9, join_style=2).difference(circle(C, C, 236)), 9, -5, 9, ST, L=36) for p in polys(AV) if p.area > 4000]; J = [rrect(980, 1010, 1400, 1400, 40), rrect(200, 210, 560, 560, 40)]; hue = unary_union(J+[circle(C, C, 236)]); cobbles(sbox(40, 40, 1560, 1560).difference(hue).difference(AV.buffer(9, join_style=2)), 37, -6, 7, ['#8a8478', '#79746a', '#99937f', '#6e695f', '#a09a8a'], gap=1.9)
    for j in J: curb(j, 11, -3, 9, ST); lawn(j.buffer(-9), 1, .08, ('#4c7f38', '#6f9f47', '#3a6a34'), (5, 10))
def me_reloj():
    for r0, r1, n, c in ((206, 236, 46, ST), (150, 204, 36, ['#d8cfb8', '#c8bfa6', '#e2dac6']), (96, 148, 24, ['#35507a', '#3f5a86', '#2f466c']), (40, 94, 12, ['#c8bfa6', '#b9af95'])): ringstones(C, C, r0, r1, n, -6, 8, c, gap=2.4)
    B(gold(), True).add(tr(cyl(38, 9, 40, 3), C, C, -6), '#c99638'); ROM = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']; [words(ROM[i], *pol(a, 178), 26, 2.6, 1.4, '#3a2c20', '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', rot=-(a+math.pi/2)) for i, a in doce()]
    [B(gold()).add(prism(Polygon([pol(a-.09, 98), pol(a, 146), pol(a+.09, 98)]), 1.6, 4, 1), '#d8a848') for i, a in doce()]
def me_muralla():
    m = 46
    for P_ in ([(m, m), (700, m)], [(900, m), (1600-m, m)], [(m, 1600-m), (700, 1600-m)], [(900, 1600-m), (1600-m, 1600-m)], [(m, m), (m, 1600-m)], [(1600-m, m), (1600-m, 1600-m)]): rampart(P_, 58, 84)
    for x0, y0, w, h in ((0, 14, 696, 64), (904, 14, 696, 64), (0, 1522, 696, 64), (904, 1522, 696, 64), (14, 0, 64, 1600), (1522, 0, 64, 1600)): wall(x0, y0, w, h)
    for x, y in ((70, 70), (1530, 70), (70, 1530), (1530, 1530)): tower(x, y, 74, 126, ('#3f5a86', '#4a6796', '#35507a', '#5a78a6'), 92); sol(x, y, 84)
    for y, s in ((46, 1), (1554, -1)):
        for x in (690, 910): tower(x, y, 48, 116, ('#a8382f', '#b84a3c', '#962f28', '#c25a48'), 70); sol(x, y, 52)
        B(stone()).add(tr(cbox(170, 62, 26, 4), 800, y, 84), '#a8a294'); [B(stone()).add(tr(cbox(18, 14, 16, 2), 730+i*28, y+q*24, 110), '#b8b2a2') for i in range(6) for q in (-1, 1)]; [B(metal()).add(tr(cbox(5, 6, 70, 1), 742+i*16.6, y+s*6, 6), '#4a5058') for i in range(8)]; [B(metal()).add(tr(cbox(126, 5, 5, 1), 800, y+s*6, 14+k*20), '#4a5058') for k in range(4)]; wall(720, y-24, 160, 48)
        for q in (-1, 1): x = 800+q*66; brazier(x+q*36, y+s*74, 14, 30); sol(x+q*36, y+s*74, 14); luz(x+q*36, y+s*74, 120, '255,150,70', .35); DATA['fuego'].append([x+q*36, y+s*74, 9])
def me_bandera(x, y, c1, c2, h=110):
    z = 0; B(wood(), True).add(tube([(x, y, z), (x, y, z+h)], 3.4, 8), '#6b4526'); B(gold(), True).add(tr(ball(5, 12), x, y, z+h+3), '#e8b84a'); V, F, c = [], [], []
    for i in range(13):
        for j in range(5): u = i/12; w = 24*(1-.35*u); V.append((x+4+u*62, y+(j/4-.5)*w*1.2+7*math.sin(u*6), z+h-10-14*u+5*math.sin(u*7+j))); c.append(lin(c1 if j in (0, 1) else c2))
    F = [[i*5+j, i*5+j+1, i*5+j+6, i*5+j+5] for i in range(12) for j in range(4)]; B(cloth(), True).add((np.array(V), F), np.array(c)); sol(x, y, 8)
def me_carro(x, y, r, carga='heno'):
    def en():
        B(wood()).add(tr(cbox(96, 52, 6, 2), 0, 0, 20), '#8f6036'); [B(wood()).add(tr(cbox(96, 5, 15, 1.5), 0, s*26, 24), '#a9753f') for s in (-1, 1)]; [B(wood()).add(tr(cbox(5, 52, 15, 1.5), s*47, 0, 24), '#a9753f') for s in (-1, 1)]; [B(wood(), True).add(tr(tr(torus(21, 3, 26, 6), tilt=('X', math.pi/2)), 0, s*35, 21), '#5c3a20') for s in (-1, 1)]; [B(wood(), True).add(tube([(0, s*35, 21), (math.cos(a)*20, s*35, 21+math.sin(a)*20)], 1.7, 5), '#8f6036') for s in (-1, 1) for a in np.linspace(0, TAU, 9)[:-1]]; [B(wood(), True).add(tube([(48, s*16, 24), (118, s*13, 7)], 2.8, 7), '#7a4d24') for s in (-1, 1)]
        if carga == 'heno': heno(0, 0, 84, 44, 26, 26)
        else: [B(gloss(), True).add(tr(ball(6.4, 10), RNG.uniform(-38, 38), RNG.uniform(-18, 18), 33+RNG.uniform(0, 7)), pick(['#c8372c', '#d8a22a', '#7aa83a'])) for _ in range(64)]
    grupo(en, x, y, 0, r); solcaja(x, y, 100, 66, r, 0)
def heno(x, y, w, d, z, h):
    n = int(w*d*1.1); X, Y = NR.uniform(-w/2, w/2, n), NR.uniform(-d/2, d/2, n); e = np.clip(1-(np.abs(X)/(w/2))**4, 0, 1)*np.clip(1-(np.abs(Y)/(d/2))**4, 0, 1); Z = z+h*e*NR.uniform(.7, 1, n); a = NR.uniform(0, TAU, n); L = NR.uniform(5, 11, n); V = np.empty((n, 4, 3)); ca, sa = np.cos(a), np.sin(a)
    for k, (u, v) in enumerate(((-1, -.09), (1, -.09), (1, .09), (-1, .09))): V[:, k] = np.c_[x+X+ca*L*u-sa*L*v, y+Y+sa*L*u+ca*L*v, Z+u*2]
    pal = np.array([lin(c) for c in ('#e8c45a', '#d0a63e', '#f4dc86', '#b88c30')]); B(cloth()).add(tr(cbox(w*.94, d*.94, h*.7, 9), x, y, z), '#b88c30'); B(leaf(), True).add((V.reshape(-1, 3), np.arange(4*n), np.full(n, 4)), np.repeat(pal[NR.integers(0, 4, n)], 4, 0), normals=np.tile([0, 0, 1.], (4*n, 1)))
def me_todo():
    pozo(800, 1210)
    for x, y, r, c, g in [(620, 330, 0, ('#a8382f', '#f0e6cc'), ('#c8372c', '#d8a22a', '#7aa83a', '#8a5ac0')), (980, 330, 0, ('#3f5a86', '#f0e6cc'), ('#e8c45a', '#d89a4a', '#c8743a', '#f0dca0')), (620, 430, math.pi, ('#4a7a44', '#f0e6cc'), ('#d8d0c0', '#a8b8c8', '#c8a07a', '#8aa8b8')), (980, 430, math.pi, ('#c98a2a', '#f0e6cc'), ('#b85ac0', '#5a8ad8', '#e86a8a', '#7ad0a0'))]: puesto(x, y, 104, 54, r, c, g)
    for x, y in ((666, 640), (934, 640), (640, 960), (960, 960)): me_bandera(*[(x, y), (x, y)][0], *(('#a8382f', '#e8b84a') if (x < 800) == (y < 800) else ('#3f5a86', '#e8e0cc')))
    # huerto con pozas de flores y manzanos (abajo a la derecha)
    G = rrect(980, 1010, 1400, 1400, 40); [flowerbed(rrect(1010+i*96, 1040, 1080+i*96, 1180, 8), 4, c, .016, 5) for i, c in enumerate([['#c8372c', '#e86a5a'], ['#e8c45a', '#f4e8a0'], ['#8a5ac0', '#b88ae0'], ['#f0f0f0', '#e8b0c8']])]; [curb(rrect(1004+i*96, 1034, 1086+i*96, 1186, 10), 6, 1, 7, ['#8f6036', '#a9753f'], L=26, m=wood()) for i in range(4)]
    [copa(x, y, 62, 'v', i % 3) for i, (x, y) in enumerate([(1050, 1300), (1190, 1330), (1330, 1300)])]; valla([(992, 1022), (1388, 1022), (1388, 1388), (992, 1388), (992, 1022)], (992, 1220, 46))
    # patio de armas (arriba a la izquierda): dianas, maniquíes y panoplia
    for i in range(3): x, y = 270+i*110, 262; B(wood()).add(tr(cbox(6, 6, 52, 1), x-16, y-6), '#7a4d24'); B(wood()).add(tr(cbox(6, 6, 52, 1), x+16, y-6), '#7a4d24'); inclina(lambda: [B(cloth(), True).add(tr(cyl(r, 6+k, 30, 1.2), 0, 0), c) for k, (r, c) in enumerate([(27, '#e8c45a'), (21, '#f4f0e4'), (15, '#c8372c'), (8, '#f4f0e4'), (4, '#c8372c')])], x, y, 34, 1.0); [B(wood(), True).add(tube([(x+a, y+b, 40), (x+a*1.6, y+b+34, 54)], 1, 5), '#e8dcc0') for a, b in ((4, 8), (-7, 12))]; sol(x, y, 27)
    for x, y in ((300, 430), (420, 470), (500, 380)): B(wood(), True).add(tr(cyl(5, 34, 10, 1), x, y), '#7a4d24'); B(cloth(), True).add(tr(lathe([(11, 0), (15, 12), (13, 26), (5, 30)], 18), x, y, 18), '#c8a05a'); B(cloth(), True).add(tube([(x-30, y+3, 40), (x+30, y-3, 40)], 5, 9), '#b88c4a'); B(cloth(), True).add(tr(ball(9, 14), x, y, 56), '#d8b878'); B(metal(), True).add(tr(ball(10, 16, True), x, y, 58), '#9aa2ac'); sol(x, y, 17)
    # establo, herrería, carros y catapulta
    for x, y, w, d in ((240, 1180, 300, 130),):
        gable(x-w/2, y-d/2, x+w/2, y+d/2, 46, 40, cols=('#a8683a', '#96592f', '#b87a48', '#874f2a'), over=12, tile=13, ridge='#5c3a20', walls='#c8b088'); wall(x-w/2-4, y-d/2-4, w+8, d+8); [B(wood()).add(tr(cbox(66, 6, 26, 1.5), x-100+i*100, y+d/2+14), '#8f6036') for i in range(3)]; [heno(x-100+i*100, y+d/2+32, 58, 24, 0, 12) for i in range(3)]; wall(x-w/2, y+d/2+6, w, 14)
    me_carro(330, 780, .25); me_carro(1290, 620, 2.7, 'fruta'); heno(230, 700, 62, 48, 0, 26); solcaja(230, 700, 62, 48); heno(260, 900, 54, 44, 0, 24); solcaja(260, 900, 54, 44)
    def cata(): [B(wood()).add(tr(cbox(170, 12, 12, 2), 0, s*30, 14), '#7a4d24') for s in (-1, 1)]; [B(wood()).add(tr(cbox(12, 74, 9, 2), q, 0, 18), '#8f6036') for q in (-74, 0, 74)]; [B(wood(), True).add(tr(tr(torus(20, 4, 24, 6), tilt=('X', math.pi/2)), q, s*42, 20), '#5c3a20') for q in (-60, 60) for s in (-1, 1)]; [B(wood()).add(tr(cbox(12, 10, 66, 2), 10, s*30, 24), '#94642f') for s in (-1, 1)]; B(wood(), True).add(tube([(10, -36, 88), (10, 36, 88)], 6, 10), '#7a4d24'); B(wood(), True).add(tube([(62, 0, 118), (-104, 0, 34)], 6, 10), '#a9753f'); B(wood(), True).add(tr(lathe([(4, 0), (17, 8), (19, 14), (15, 14), (3, 6)], 20), -108, 0, 32), '#8f6036'); B(stone(), True).add(tr(rock(13, .9), -108, 0, 48), '#8a8478'); B(metal()).add(tr(cbox(34, 34, 30, 4), 66, 0, 98), '#5a626c'); [B(cloth(), True).add(tube([(-74, s*4, 30), (-60, s*3, 60)], 1.6, 6), '#c8a86a') for s in (-1, 1)]
    grupo(cata, 1310, 330, 0, 2.5); solcaja(1310, 330, 180, 84, 2.5, 0); [B(stone(), True).add(tr(rock(14, .9), 1180+a, 230+b, z), pick(ST)) for a, b, z in ((0, 0, 10), (24, 6, 10), (10, 22, 10), (11, 9, 28))]; sol(1192, 240, 32)
    for x, y in ((520, 1400), (548, 1414), (524, 1430), (1440, 800), (1444, 832), (1160, 560)): barril(x, y)
    for x, y in ((420, 1420), (456, 1428), (436, 1392), (1420, 900), (1160, 880)): caja(x, y, 34, RNG.uniform(0, .6))
    for x, y in ((500, 720), (500, 880), (1100, 720), (1100, 880), (640, 1330), (960, 1330) if False else (640, 1420)): poste(x, y, 70)
# ---------------------------------------------------------------- 5 · futuro
def fu_panel(): return mat('panel', .34, metal=.55, noise=.06, nscale=5, bump=.05, coat=.3, ao=.6)
def linea(P_, w, c, e=4, z=1.4): slab(LineString(P_).buffer(w/2, cap_style=2, join_style=2), 0, z, c, glow(e), .2)
def fu_suelo():
    slab(sbox(-20, -20, 1620, 1620), -16, -8, '#0a1018', fu_panel()); hue = circle(C, C, 246); can = unary_union([sbox(-30, 560, 470, 610), sbox(420, -30, 470, 610), sbox(1130, 990, 1180, 1640), sbox(1130, 990, 1640, 1040)]); M.CAN = can
    for i in range(20):
        for j in range(20):
            q = sbox(i*80+1.4, j*80+1.4, i*80+78.6, j*80+78.6).difference(hue).difference(can.buffer(6, join_style=2)); c = pick(['#5c6a7c', '#526072', '#667588', '#4a5768'], .03)
            for p in polys(q): p.area > 60 and B(fu_panel()).add(prism(Polygon(p.exterior), -8, 0, 2), c)
            if RNG.random() < .3 and q.area > 5500 and not hue.intersects(q): x, y = i*80+40, j*80+40; [B(fu_panel()).add(tr(cbox(50, 5, 1.6, .5), x, y-18+k*12, 0), '#3a4656') for k in range(4)]
            elif RNG.random() < .16 and q.area > 5500: x, y = i*80+40, j*80+40; B(fu_panel()).add(prism(rrect(x-24, y-24, x+24, y+24, 8), 0, 2, 1), '#7a899c'); [B(metal(), True).add(tr(cyl(2.2, 3, 8, .5), x+a*18, y+b*18), '#a8b4c4') for a in (-1, 1) for b in (-1, 1)]
    pool(can, -5, lava('plasma', 1.5, 1.7, crust='#0a4a7a', hot='#18a8d8', core='#a8f4ff', mid='#0e78b0'), 10); [curb(p.buffer(6, join_style=2), 6, -4, 7, ['#8a98ac', '#7a889c'], L=60, m=fu_panel()) for p in polys(can)]; poza(can.buffer(-4), 'gaseosa'); [linea([(0, y), (1600, y)], 4, '#ff5ac8', 3) for y in ()]
    for r, c in ((262, '#28e0f0'), (520, '#ff4ab8')): [slab(sector(C, C, r, r+5, a, a+1.25, 30).difference(can.buffer(12)), 0, 3, c, glow(3.4), .2) for a in np.linspace(0, TAU, 5)[:-1]+.16]
    pu = [(445, 300), (445, 560-90), (200, 585), (1155, 1300), (1155, 1130), (1400, 1015)]; M.PU = []
    for x, y in pu: v = abs(x-445) < 3 or abs(x-1155) < 3; w, d = (92, 96) if v else (96, 92); B(fu_panel()).add(tr(cbox(w, d, 6, 2), x, y, 0), '#8a98ac'); [B(glow(3)).add(tr(cbox(w if v else 4, 4 if v else d, 1.4, .3), x+(0 if v else s*(w/2-8)), y+(s*(d/2-8) if v else 0), 6), '#ffd24a') for s in (-1, 1)]; M.PU.append(sbox(x-w/2+8, y-d/2+8, x+w/2-8, y+d/2-8))
    P_ = unary_union(M.PU)
    for p in polys(can):
        for a, b in [(445, k) for k in range(4, 610, 24)]+[(k, 585) for k in range(4, 446, 24)]+[(1155, k) for k in range(1015, 1600, 24)]+[(k, 1015) for k in range(1155, 1600, 24)]:
            if p.contains(Point(a, b)) and not P_.buffer(6).contains(Point(a, b)): DATA['agua'].append([a, b, 25])
def fu_reloj():
    slab(circle(C, C, 244, 96), -10, -3, '#101824', fu_panel()); [B(fu_panel()).add(prism(sector(C, C, 172, 240, k*TAU/36+.008, (k+1)*TAU/36-.008, 5), -6, 0, 1.6), pick(['#2c3a4c', '#344456'], .03)) for k in range(36)]; [B(fu_panel()).add(prism(sector(C, C, 60, 166, k*TAU/12+.012, (k+1)*TAU/12-.012, 8), -6, -1, 1.6), ['#1c2836', '#223040'][k % 2]) for k in range(12)]
    for r, w, c in ((169, 4, '#28e0f0'), (57, 4, '#28e0f0'), (120, 2, '#1a8a9a')): slab(circle(C, C, r+w/2, 90).difference(circle(C, C, r-w/2, 90)), -3, .8, c, glow(3.4), .2)
    [B(glow(5)).add(tr(cbox(40 if i % 3 == 0 else 24, 9 if i % 3 == 0 else 5, 1.6, .4), *pol(a, 206), 0, rot=a), '#ff5ac8' if i % 3 == 0 else '#8af4ff') for i, a in doce()]; B(glow(2.4), True).add(tr(cyl(26, 3, 40, 1), C, C, -4), '#28e0f0'); luz(C, C, 250, '90,230,255', .12)
def fu_torre(x, y, c, rgb):   # pilar holográfico: base hexagonal, anillo y haz
    h6 = [(math.cos(k*TAU/6)*30, math.sin(k*TAU/6)*30) for k in range(6)]; B(fu_panel()).add(tr(prism(h6, 0, 18, 4), x, y), '#8a98ac'); B(fu_panel()).add(tr(prism([(a*.7, b*.7) for a, b in h6], 18, 26, 3), x, y), '#5c6a7c'); B(glow(5), True).add(tr(torus(22, 2, 30, 8), x, y, 20), c); B(glow(3), True).add(tr(cyl(12, 2, 24, .5), x, y, 26), c); sol(x, y, 30); luz(x, y, 130, rgb, .18); lamp(x, y, 60, c, 7, 12)
def fu_cupula(x, y, r, i):   # invernadero bajo cristal
    ringstones(x, y, r-14, r+4, 18, 0, 16, ['#a8b4c4', '#98a4b4'], m=fu_panel(), gap=2); slab(circle(x, y, r-14), 0, 9, '#2c2018', soil()); bush(x, y, r*.42, 12, cols=('#1f5d5b', '#2f8a7a', '#58c8a0', '#a8f4d0'), leafs=6, flowers=(['#ff7ad0', '#ffd24a'], .04)); [bush(*pol(a, r*.6, x, y), r*.22, 10, cols=[('#3a2a6b', '#5a3a9a', '#8a5ad8', '#d0a8ff'), ('#1f4d2b', '#2f7a3a', '#58a845', '#9fd564')][k % 2], leafs=5) for k, a in enumerate(np.linspace(0, TAU, 8)[:-1])]
    B(glass('#c8f4ff', .01), True).add(tr(lathe([(r-10, 0), (r-12, r*.35), (r*.62, r*.68), (r*.3, r*.82), (.5, r*.86)], 40), x, y, 14), '#c8f4ff'); [B(metal(), True).add(tube([(x+math.cos(a)*(r-9)*q, y+math.sin(a)*(r-9)*q, 14+r*.88*math.sqrt(max(0, 1-q*q))) for q in np.linspace(1, 0, 9)], 1.7, 6), '#d8e2ee') for a in np.linspace(0, TAU, 9)[:-1]]; sol(x, y, r+4); luz(x, y, r*1.5, '150,255,210', .08)
def fu_coche(x, y, r, c):
    def en():
        P_ = Polygon([(-70, -20), (-60, -31), (20, -33), (62, -20), (76, 0), (62, 20), (20, 33), (-60, 31), (-70, 20)]); B(lac()).add(prism(P_, 10, 26, 7), c); B(lac()).add(prism(P_.buffer(-10), 24, 31, 5), jit(c, .04)); B(glass('#1a3a5a')).add(prism(Polygon([(-34, -17), (18, -18), (36, 0), (18, 18), (-34, 17)]), 30, 40, 7), '#16304a'); [B(glow(6)).add(tr(cbox(5, 12, 5, 1), 62, s*14, 17, rot=s*.5), '#e8fbff') for s in (-1, 1)]; [B(glow(6)).add(tr(cbox(4, 14, 5, 1), -69, s*13, 17), '#ff3a5a') for s in (-1, 1)]; [B(fu_panel(), True).add(tr(cyl(15, 7, 24, 2), q, s*32, 7), '#5c6a7c') for q in (-40, 38) for s in (-1, 1)]; [B(glow(5), True).add(tr(torus(10, 1.6, 22, 6), q, s*32, 14), '#28e0f0') for q in (-40, 38) for s in (-1, 1)]
    grupo(en, x, y, 0, r); solcaja(x, y, 150, 70, r, 0); luz(x, y, 90, '90,230,255', .1)
def fu_todo():
    [fu_torre(x, y, *(('#28e0f0', '90,230,255') if (x+y) % 800 else ('#ff5ac8', '255,110,210'))) for x, y in ((560, 380), (1040, 380), (560, 1220), (1040, 1220), (340, 800), (1260, 800))]
    fu_cupula(230, 260, 118, 0); fu_cupula(1380, 1330, 124, 1)
    # núcleo de energía (arriba a la derecha) y servidores (abajo a la izquierda)
    x, y = 1330, 280; ringstones(x, y, 92, 128, 16, 0, 10, ['#7a889c', '#8a98ac'], m=fu_panel(), gap=3); ringstones(x, y, 60, 88, 12, 0, 22, ['#5c6a7c', '#667588'], m=fu_panel(), gap=3); B(glow(3.4), True).add(tr(lathe([(30, 0), (40, 24), (30, 50), (12, 66), (.4, 70)], 36), x, y, 16), '#a05aff'); [B(metal(), True).add(tr(tr(torus(54, 4, 50, 8), tilt=('XY'[k], .5)), x, y, 48), '#c8d2e0') for k in (0, 1)]; [grupo(lambda: (B(fu_panel()).add(tr(cbox(46, 20, 34, 5), 0, 0), '#8a98ac'), B(glow(4)).add(tr(cbox(30, 3, 3, .5), 0, 0, 34), '#c89aff')), *pol(a, 104, x, y), 8, a) for a in np.linspace(0, TAU, 5)[:-1]+.78]; sol(x, y, 126); luz(x, y, 260, '180,110,255', .25); lamp(x, y, 90, '#a05aff', 34, 30); DATA['nucleo'] = [x, y]
    for i in range(4):
        for j in range(2): x, y = 130+i*92, 1130+j*170; B(fu_panel()).add(tr(cbox(54, 110, 62, 4), x, y), '#26323f'); [B(glow(4)).add(tr(cbox(4, 5, 1.4, .3), x-18+RNG.randint(0, 9)*4, y-46+k*7.4, 62), RNG.choice(['#28e0f0', '#58ff9a', '#ff5ac8', '#ffd24a'])) for k in range(13) for _ in range(2)]; [B(fu_panel()).add(tr(cbox(44, 2, 1.6, .4), x, y-49.7+k*7.4, 62), '#5c6a7c') for k in range(14)]; wall(x-27, y-55, 54, 110); luz(x, y, 80, '90,230,255', .2)
    fu_coche(800, 150, 0, '#e8edf4'); fu_coche(930, 1480, math.pi, '#ff7a3a'); fu_coche(640, 1450, .1, '#3a5ad8'); [linea([(560, y), (1080, y)], 3, '#ffd24a', 2.4) for y in (90, 212, 1390, 1550)]
    for x, y, r in ((1450, 620, 0), (1450, 720, 0), (150, 740, math.pi), (150, 860, math.pi)):   # cápsulas de descanso
        def cap(): B(fu_panel(), True).add(tr(cbox(112, 54, 20, 10), 0, 0), '#d8e2ee'); B(cloth(), True).add(tr(cbox(88, 36, 5, 4), 0, 0, 19), '#3a5a8a'); B(cloth(), True).add(tr(cbox(20, 30, 6, 4), 34, 0, 23), '#e8f0f8'); B(glass('#a8ecff', .01), True).add(tr((ball(1, 26, True)[0]*np.array([50, 23, 26]), ball(1, 26, True)[1]), 0, 0, 20), '#a8ecff'); B(glow(4)).add(tr(cbox(3, 36, 2, .4), -51, 0, 20), '#28e0f0')
        grupo(cap, x, y, 0, r); solcaja(x, y, 112, 54)
    for a in (.4, 1.2, 1.94, 2.74, 3.54, 4.34, 5.08, 5.88): x, y = pol(a, 372); grupo(lambda: (B(fu_panel(), True).add(tr(cbox(26, 54, 24, 6), 0, 0), '#8a98ac'), B(glow(2.6)).add(tr(tr(cbox(17, 44, 1.6, .5), tilt=('Y', .35)), 0, 0, 27), '#28e0f0')), x, y, 0, a); solcaja(x, y, 26, 54, a); luz(x, y, 60, '90,230,255', .15)
    for x, y in ((520, 60), (1080, 60), (1540, 900), (60, 1000), (740, 1560), (1060, 1560) if False else (520, 1540)): B(fu_panel(), True).add(tr(lathe([(22, 0), (24, 14), (19, 18), (17, 14)], 28), x, y), '#d8e2ee'); bush(x, y, 20, 16, cols=('#1f5d5b', '#2f8a7a', '#58c8a0', '#a8f4d0'), leafs=5); sol(x, y, 24)
# ---------------------------------------------------------------- 6 · oeste
def oe_suelo(): suelo(pintar('#c08a56', (.004, 61, 0, .5, '#cf9d68'), (.011, 62, .15, .35, '#ad7745'), (.03, 63, .35, .25, '#d8b07c')), 5); R = sbox(0, 0, 1600, 1600).difference(irreg(sbox(330, -40, 1270, 1640), -70, 60, 3, 60, 14)).difference(unary_union(M.CAM)); briznas(R, .006, ('#a8904a', '#c8b068', '#8a7a3a'), (8, 18), 2.6); X, Y = pts_in(sbox(0, 0, 1600, 1600).difference(circle(C, C, 230)), 1400); [B(stone()).add(tr(rock(RNG.uniform(1.6, 4.6), .6), x, y, gz(x, y)), pick(['#9a6a40', '#b8855a', '#d8b48a'])) for x, y in zip(X, Y)]
    
def oe_rodadas():   # surcos de ruedas y huellas de cascos por la calle
    for o in (-120, -84, 92, 128): L = suave(LineString([(C+o, -40), (C+o+18, 300), (C+o*2.4, 640), (C+o*2.4, 960), (C+o-14, 1300), (C+o, 1640)])); drape(L.buffer(5), lambda X, Y: M.hf(X, Y), .5, '#8f5f38', soil(), 14)
def oe_reloj():   # rueda de carro gigante medio enterrada
    ringstones(C, C, 176, 206, 24, -6, 12, ['#8f6036', '#7a4f2c', '#a07044'], m=wood(), gap=2); B(metal(), True).add(tr(torus(207, 4, 90, 8), C, C, 4), '#6a625a'); B(wood(), True).add(tr(lathe([(40, -4), (40, 9), (30, 14), (14, 15), (12, 11), (.5, 11)], 36), C, C), '#8f6036'); B(metal(), True).add(tr(torus(40, 3, 40, 8), C, C, 7), '#6a625a')
    for i, a in doce(): B(wood(), True).add(tube([(*pol(a, 38), 3), (*pol(a, 178), 3)], 8, 9, 6.4), pick(['#99703f', '#8a6038'])); x, y = pol(a, 191); B(gold(), True).add(tr(cyl(9 if i % 3 else 13, 3, 20, 1), x, y, 6), '#d8a23a')
def oe_casa(x, y, w, d, s, txt, c, techo):   # edificio con fachada falsa que mira a la calle (s = 1 a la derecha), porche y barriles
    def en():
        gable(-w/2, -d/2, w/2, d/2, 58, 34, cols=techo, over=6, tile=14, ridge='#4a2e1a', walls=c); fx = w/2+10; [B(wood()).add(tr(cbox(11, 14, 104, 1.2), fx, -d/2-4+i*14+7), jit(c, .06)) for i in range(int((d+8)/14))]; B(wood()).add(tr(cbox(19, d+18, 8, 2), fx, 0, 104), mix(c, '#ffffff', .3)); B(wood()).add(tr(cbox(18, d*.5, 16, 2), fx, 0, 106), mix(c, '#ffffff', .18))
        [B(wood()).add(tr(cbox(10.4, d+10, 5, 1), fx+13+i*11, 0, 0), pick(['#99703f', '#8a6038', '#a87c4a'])) for i in range(5)]; n = int(d/13); [B(wood()).add(tr(tr(cbox(58, 12, 3, .8), tilt=('Y', .14)), fx+34, -d/2+i*13+6, 62), pick(['#a87c4a', '#8a6038', '#b98c58'])) for i in range(n)]; [B(wood(), True).add(tube([(fx+58, q, 0), (fx+58, q, 58)], 3.4, 8), '#e8d8b8') for q in np.linspace(-d/2+6, d/2-6, 4)]
        [B(glow(2.6)).add(tr(cbox(2, 22, 20, 1), fx+7, q*d*.3, 22), '#ffc46a') for q in (-1, 1)]; B(wood()).add(tr(cbox(20, d*.86, 3, 1), fx+34, 0, 66), mix(c, '#fff4dc', .72)) if False else None
    grupo(en, x, y, gz(x, y)-1, 0 if s > 0 else math.pi); wall(x-w/2-8, y-d/2-6, w+26, d+12) if s > 0 else wall(x-w/2-18, y-d/2-6, w+26, d+12)
    X = x+s*(w/2+44); B(wood()).add(tr(tr(cbox(25, d*.8, 4, 1.4), tilt=('Y', s*.14)), X, y, gz(x, y)+68), '#f4e8c8'); words(txt, X, y, min(25, d*1.15/len(txt)), gz(x, y)+76, 1.2, '#7a2a18', '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', rot=-math.pi/2*s); [sol(X+s*24, y+q, 7) for q in np.linspace(-d/2+6, d/2-6, 4)]; luz(X, y, 130, '255,196,110', .12)
def oe_cactus(x, y, h):
    z = gz(x, y); g = mat('cactus', .6, noise=.06, ao=.6)
    def br(P_, r):
        P_ = cur(P_); n = 16; G = tube(P_, r, n, r*.86); V = G[0].copy(); m = len(P_); ax = np.repeat(np.array(P_), n, 0); k = np.tile(np.where(np.arange(n) % 2, 1, .78), m)[:, None]; V[:m*n] = ax+(V[:m*n]-ax)*k; B(g).add((V, G[1]), pick(['#4a8a4a', '#5a9a50', '#3f7a44'], .04)); B(g, True).add(tr(ball(r*.84, 12, True), *P_[-1]), '#6aa858')
    br([(x, y, z), (x, y, z+h)], 12); [br([(x, y, z+h*.4), (x+math.cos(a)*26, y+math.sin(a)*26, z+h*.42), (x+math.cos(a)*30, y+math.sin(a)*30, z+h*q)], 7.5) for a, q in ((RNG.uniform(0, 2), .86), (RNG.uniform(3, 5), .74))]; [flower(x+q*7, y+3, z+h+10, 5, '#ff7ab0') for q in (-1, 0, 1)]; sol(x, y, 15)
def oe_todo():
    T1 = ('#8a5a3a', '#7a4d30', '#99683f', '#6d4328'); T2 = ('#7a6a5a', '#8a7a68', '#6d5e4f', '#99897a')
    for s, L in ((1, [(180, 'SALOON', '#b8452f', 190, T1), (430, 'BANCO', '#c8b48a', 150, T2), (1090, 'HOTEL', '#4f7f86', 170, T1), (1350, 'ESTABLO', '#9a6a3c', 180, T2)]), (-1, [(200, 'SHERIFF', '#8a7a5a', 160, T2), (450, 'CORREOS', '#d8a24a', 170, T1), (1080, 'TIENDA', '#5a8a5a', 160, T1), (1340, 'HERRERO', '#7a5a48', 180, T2)])):
        for y, t, c, d, te in L: oe_casa(C-s*560, y, 170, d, s, t, c, te)
    # vía con locomotora de vapor cruzando por abajo a la izquierda no: torre del agua y corral a los lados
    x, y = 150, 765; [B(wood(), True).add(tube([(x+a*34, y+b*34, 0), (x+a*26, y+b*26, 74)], 4.6, 8), '#7a4d30') for a in (-1, 1) for b in (-1, 1)]; [B(wood()).add(tr(cbox(12, 9, 62, 1), x+math.cos(a)*42, y+math.sin(a)*42, 74, rot=a+math.pi/2), pick(['#99703f', '#8a6038'])) for a in np.linspace(0, TAU, 25)[:-1]]; [B(metal(), True).add(tr(torus(47, 2, 50, 6), x, y, 74+q), '#5a524a') for q in (12, 34, 54)]; coneroof(x, y, 54, 136, 34, ('#8a5a3a', '#7a4d30', '#99683f'), tip='#c8a24a', ball_r=4); B(metal(), True).add(tube([(x+44, y, 82), (x+84, y+6, 78), (x+90, y+8, 40)], 5, 9), '#6a625a'); sol(x, y, 44)
    X0, Y0, X1, Y1 = 1290, 640, 1560, 960; valla([(X0, Y0), (X1, Y0), (X1, Y1), (X0, Y1), (X0, Y0)], (X0, 800, 40)); heno(1500, 700, 60, 44, gz(1500, 700), 22); solcaja(1500, 700, 60, 44); B(wood()).add(tr(cbox(86, 28, 20, 2), 1480, 910, gz(1480, 910)), '#7a4d30'); B(water('abreva', '#1a5a70', '#4f9aae', '#e4f6fb')).add(tr(cbox(76, 19, 1, .2), 1480, 910, gz(1480, 910)+18.6), '#777777'); solcaja(1480, 910, 86, 28)
    pozo(800, 480); me_carro(990, 1210, 1.3, 'fruta'); me_carro(610, 330, 1.9)
    def dili():   # diligencia
        B(lac()).add(tr(cbox(104, 60, 44, 8), 0, 0, 22), '#a8322a'); B(wood()).add(tr(cbox(110, 66, 5, 2), 0, 0, 66), '#5a3420'); [B(cloth()).add(tr(cbox(26, 22, 14, 3), q, r_, 71, rot=.1), c) for q, r_, c in ((-30, -14, '#8a5a34'), (-28, 14, '#6a4a5a'), (4, 0, '#a87c4a'))]; B(wood()).add(tr(cbox(24, 56, 26, 3), 64, 0, 26), '#7a4d30'); [B(glass('#ffe6b0')).add(tr(cbox(22, 2, 18, 1), q, s*31, 40), '#ffe0a0') for q in (-26, 22) for s in (-1, 1)]; [B(wood(), True).add(tr(tr(torus(r, 3, 28, 6), tilt=('X', math.pi/2)), q, s*39, r), '#e8c04a') for q, r in ((-38, 28), (50, 21)) for s in (-1, 1)]; [B(wood(), True).add(tube([(q, s*39, r), (q+math.cos(a)*r, s*39, r+math.sin(a)*r)], 1.6, 5), '#e8c04a') for q, r in ((-38, 28), (50, 21)) for s in (-1, 1) for a in np.linspace(0, TAU, 9)[:-1]]; B(wood(), True).add(tube([(70, 0, 22), (150, 0, 12)], 3.4, 8), '#7a4d30')
    grupo(dili, 1000, 330, 0, 1.4); solcaja(1000, 330, 120, 74, 1.4, 0)
    for x, y in ((470, 90), (468, 330), (474, 560), (1130, 100), (1132, 340), (1126, 560), (470, 960), (1132, 960), (470, 1220), (1130, 1230)): barril(x, y)
    for x, y in ((1128, 1470), (470, 1480), (500, 1488), (474, 1190)): caja(x, y, 32, RNG.uniform(0, .5))
    for x, y in ((560, 640), (1040, 640), (560, 980), (1040, 980), (640, 130), (960, 1490)): poste(x, y, 66, rgb='255,180,90')
    for x, y, h in ((60, 60, 80), (70, 940, 74), (1540, 60, 86), (1530, 560, 70), (60, 1500, 84), (1540, 1500, 76), (720, 1440, 66), (150, 620, 70), (260, 900, 60)): libre_(x, y, 16) and oe_cactus(x, y, h)
    rocas([(x, y, RNG.uniform(10, 24)) for x, y in ((40, 330), (1560, 330), (40, 640), (1200, 40), (880, 60), (700, 1540))], ['#a8683f', '#b8784a', '#935832'])
    x, y = 640, 1250; B(mat('hueso', .5, noise=.12, nscale=4, bump=.2, ao=.6), True).add(tr((ball(1, 14)[0]*np.array([17, 11, 8]), ball(1, 14)[1]), x, y, 7, rot=1.2), '#eadfc4'); [B(mat('hueso', .5), True).add(tube(cur([(x-6, y+s*8-4, 10), (x-14, y+s*26-6, 12), (x-2, y+s*34-4, 18)]), 3, 8, .6), '#eadfc4') for s in (-1, 1)]
# ---------------------------------------------------------------- 7 · egipto
AR = ['#d8b27a', '#c9a066', '#e4c492', '#bd935a']
def eg_suelo():
    def cf(X, Y, Z): w = Y*.8+X*.3+50*fnoise(X, Y, .004, 71, 2); t = (.5+.5*np.sin(w*.22+2*fnoise(X, Y, .02, 72, 2)))*.35+.45+.3*fnoise(X, Y, .005, 73); return ramp(np.clip(t, 0, 1).ravel(), [(0, '#bd8f55'), (.5, '#d9b27a'), (1, '#ecd0a0')]).reshape(np.shape(X)+(3,))
    suelo(cf, 5); A = unary_union([sbox(700, 236, 900, 1364)]).difference(circle(C, C, 238)); ashlar(A, 38, 40, 74, -3, 7, AR); curb(A, 9, 0, 9, ['#b98a50', '#c99a60'], L=40)
def eg_reloj():   # reloj de sol
    for r0, r1, n, c in ((200, 236, 36, AR), (146, 198, 24, ['#2f6f8a', '#3f86a0', '#28607a']), (60, 144, 24, ['#ecd8ae', '#e0c898'])): ringstones(C, C, r0, r1, n, -5, 9, c, gap=2.4)
    slab(circle(C, C, 58), -5, 6, '#d8a23a', gold(), 2)
    for i, a in doce(): x, y = pol(a, 172); B(gold(), True).add(tr(cyl(12 if i % 3 == 0 else 7, 3, 22, 1), x, y, 3.4), '#e8b84a'); B(gold()).add(prism(sector(C, C, 66, 140, a-.012, a+.012, 3), 3, 5.4, .5), '#d8a23a')
    for k in range(16): a = k*TAU/16; B(gold()).add(prism(Polygon([pol(a-.11, 40), pol(a, 57), pol(a+.11, 40)]), 5, 8, 1), '#f0c860')
def eg_col(x, y, h=92, c='#e0c08a'):   # columna de loto pintada
    z = gz(x, y); B(stone()).add(tr(cbox(52, 52, 8, 2), x, y, z-3), '#c9a066'); B(stone(), True).add(tr(lathe([(19, 0), (22, 8), (20, h*.55), (17, h*.8)], 28), x, y, z+5), c); [B(gloss(), True).add(tr(torus(20-q*.02*h, 1.8, 32, 6), x, y, z+5+h*q), k) for q, k in ((.6, '#2f6f8a'), (.66, '#c8482e'), (.72, '#2f6f8a'))]
    for k in range(10): a = k*TAU/10; B(stone(), True).add(tr(tr((ball(1, 12)[0]*np.array([8, 9, 15]), ball(1, 12)[1]), tilt=('Y', .5)), x+math.cos(a)*18, y+math.sin(a)*18, z+h*.88, rot=a), ['#3f8a6a', '#d8a23a'][k % 2])
    B(stone()).add(tr(cbox(40, 40, 9, 2), x, y, z+h+4), '#d8b27a'); sol(x, y, 25)
def eg_esfinge(x, y, r):   # león tumbado con tocado a rayas; mira a la derecha
    def en():
        m = stone(); c = '#d8b27a'; B(m).add(tr(cbox(128, 54, 11, 3), 0, 0), '#c9a066'); E = lambda X, Y, Z, a, b, h, col=c: B(m, True).add(tr((ball(1, 20)[0]*np.array([a, b, h]), ball(1, 20)[1]), X, Y, Z), col); E(-16, 0, 27, 42, 18, 18); E(-44, 0, 24, 18, 22, 16); [E(-36, s*18, 18, 20, 8, 9) for s in (-1, 1)]; [B(m, True).add(tube([(6, s*12, 17), (54, s*12, 16)], 7, 10, 6), c) for s in (-1, 1)]; [E(56, s*12, 16, 9, 7, 6) for s in (-1, 1)]; E(24, 0, 34, 15, 15, 20); E(34, 0, 57, 11, 10, 12, '#e4c492')
        for k in range(9): a = -1.9+k*.475; s = 'x'; B(gloss(), True).add(tube([(26+math.cos(math.pi+a)*6, math.sin(math.pi+a)*9, 68), (22+math.cos(math.pi+a)*13, math.sin(math.pi+a)*19, 52), (24+math.cos(math.pi+a)*11, math.sin(math.pi+a)*20, 34)], 4.2, 7), ['#2f6f8a', '#e8b84a'][k % 2])
        B(gold(), True).add(tr(ball(3.4, 10), 44, 0, 66), '#ffd166'); B(m, True).add(tube(cur([(-58, 6, 14), (-66, 22, 13), (-40, 27, 13)]), 3.4, 8), c)
    grupo(en, x, y, gz(x, y)-2, r); solcaja(x, y, 128, 54, r, 0)
def eg_obelisco(x, y, h=150): z = gz(x, y); B(stone()).add(tr(cbox(58, 58, 14, 3), x, y, z-3), '#c9a066'); F4 = lambda a, b, h0, h1: (np.array([(s*a, t*a, h0) for s, t in ((-1, -1), (1, -1), (1, 1), (-1, 1))]+[(s*b, t*b, h1) for s, t in ((-1, -1), (1, -1), (1, 1), (-1, 1))]), [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7]]); B(stone()).add(tr(F4(19, 12, 0, h), x, y, z+11), '#c8745a'); B(gold()).add(tr(F4(12, .6, 0, 22), x, y, z+11+h), '#ffcf5a'); sol(x, y, 30)
def eg_todo():
    # templo al fondo: pilonos inclinados, banderas y puerta
    for s in (-1, 1):
        x = C+s*250; V = [(-150, -46, 0), (150, -46, 0), (150, 46, 0), (-150, 46, 0), (-134, -34, 118), (134, -34, 118), (134, 34, 118), (-134, 34, 118)]; B(stone()).add(tr((np.array(V, float), [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7]]), x, 96, 0), '#d8b27a'); B(stone()).add(tr(cbox(284, 82, 12, 5), x, 96, 118), '#e4c492'); [B(gloss()).add(tr(cbox(24, 74, 1.4, .4), x-120+i*30, 96, 130), ['#2f6f8a', '#e0c08a', '#c8482e', '#e0c08a'][i % 4]) for i in range(9)]; wall(x-150, 50, 300, 94)
        for q in (-80, 80): B(wood(), True).add(tube([(x+q, 146, 0), (x+q, 146, 170)], 3.4, 8), '#8a5a34'); B(cloth(), True).add((np.array([(x+q+3+i*8, 146+(j-.5)*17*(1-i*.08)+5*math.sin(i*1.1), 166-i*2+j*2) for i in range(8) for j in range(2)]), [[i*2, i*2+1, i*2+3, i*2+2] for i in range(7)]), '#c8482e' if q < 0 else '#2f6f8a')
    B(stone()).add(tr(cbox(214, 60, 22, 4), C, 96, 92), '#e4c492'); B(gold(), True).add(tr(cyl(17, 5, 32, 2), C, 110, 114), '#e8b84a'); [B(gloss()).add(tr(tr(cbox(66, 15, 3, 1), tilt=('Y', -s*.16)), C+s*48, 110, 116), '#2f6f8a') for s in (-1, 1)]; wall(C-100, 50, 200, 64) ; B(soil()).add(tr(cbox(96, 6, 60, 1), C, 128, 2), '#1a120a'); luz(C, 150, 130, '255,200,110', .15)
    for y in (300, 430, 560, 1040, 1170, 1300): [eg_esfinge(C+s*158, y, math.pi if s > 0 else 0) for s in (-1, 1)]
    [eg_obelisco(C+s*150, 212, 150) for s in (-1, 1)]
    # patio de columnas (izquierda) con estanque de lotos
    P_ = rrect(130, 330, 470, 720, 6); E = rrect(230, 430, 370, 620, 12); ashlar(P_.difference(E.buffer(6)), 40, 44, 78, -3, 6, AR); curb(P_, 11, 0, 8, ['#b98a50', '#c99a60'], L=44); lago(E, water('loto', '#0f5a6a', '#3fa8a4', '#e4fff4'), 'agua', prof=20); curb(E.buffer(13), 13, 2, 11, ['#ecd8ae', '#e0c898'], L=36); [B(leaf(), True).add(tr(cyl(RNG.uniform(9, 14), 1.4, 18, .5), x, y, -8), pick(['#4a8a4a', '#6aa858'])) for x, y in dispersa(E.buffer(-18), 11, 26, 8)]; [flower(x, y, -4, 9, c, n=9) for x, y, c in ((270, 470, '#ff9ac8'), (332, 540, '#ffffff'), (280, 585, '#ff9ac8'))]
    [eg_col(x, y) for x in (165, 435) for y in (365, 525, 685)]
    # pirámide pequeña y su mastaba (derecha)
    x, y = 1330, 420; S = 176
    [B(stone()).add(tr(cbox((S-i*22)*2-5, (S-i*22)*2-5, 16.4, 1), x, y, i*17-3), '#b98a50') for i in range(8)]
    for i in range(8): s0, s1 = S-i*22, S-(i+1)*22; R = sbox(-s0, -s0, s0, s0).difference(sbox(-s1+2, -s1+2, s1-2, s1-2)) if i < 7 else sbox(-s0, -s0, s0, s0); [B(stone()).add(prism(shapely.affinity.translate(p, x, y), i*17-3, i*17+17+RNG.uniform(-.7, .7), 2.2), pick(AR, .06)) for R in ([sbox(-s0, -s0, s0, -s1), sbox(-s0, s1, s0, s0), sbox(-s0, -s1, -s1, s1), sbox(s1, -s1, s0, s1)] if i < 7 else [R]) for a in np.arange(-s0, s0-1, 44) for b in np.arange(-s0, s0-1, 22) for p in polys(sbox(a+.7, b+.7, min(a+43.3, s0), b+21.3).intersection(R))]
    B(gold()).add(tr((np.array([(-20, -20, 0), (20, -20, 0), (20, 20, 0), (-20, 20, 0), (0, 0, 32)]), [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]]), x, y, 134), '#ffcf5a'); wall(x-S, y-S, S*2, S*2); luz(x, y, 150, '255,215,130', .12); B(soil()).add(tr(cbox(44, 8, 40, 2), x, y+S+1), '#1a120a'); [B(stone()).add(tr(cbox(13, 26, 48, 2), x+q*30, y+S+8), '#e4c492') for q in (-1, 1)]
    # campamento de excavación (abajo a la derecha) y sarcófago
    tienda(1370, 1080, 130, 92, .2, '#e8d8b0', '#c8b080'); tienda(1200, 1000, 104, 78, -.5, '#b8452f', '#e8d8b0') if False else None; H = rrect(1190, 1200, 1430, 1420, 8); hoyo(H); [B(wood()).add(tr(cbox(10, 10, 44, 1.5), a, b, -40), '#7a4d30') for a in (1194, 1310, 1426) for b in (1204, 1416)]; [B(wood()).add(tr(cbox(240, 5, 13, 1), 1310, b, -14+q*0), '#99703f') for b in (1203, 1417) for q in (0,)]; [B(wood()).add(tr(cbox(5, 220, 13, 1), a, 1310, -14), '#8a6038') for a in (1193, 1427)]
    def sarco(): B(gold()).add(prism(Polygon([(-62, -17), (-40, -27), (38, -24), (60, -15), (60, 15), (38, 24), (-40, 27), (-62, 17)]), 0, 26, 6), '#d8a23a'); [B(gloss()).add(tr(cbox(6, 44, 1.6, .4), q, 0, 25.4), '#2f6f8a') for q in range(-6, 50, 12)]; B(gold(), True).add(tr((ball(1, 20, True)[0]*np.array([15, 13, 12]), ball(1, 20, True)[1]), -40, 0, 22), '#ffd98a'); [B(gloss(), True).add(tube([(-52, s*7, 30), (-34, s*17, 28), (-20, s*15, 27)], 4, 7), '#2f6f8a') for s in (-1, 1)]
    grupo(sarco, 1310, 1310, -40, .3); DATA['agua'] += [[a, b, 24] for a in range(1206, 1430, 34) for b in range(1216, 1420, 34)]; [B(wood()).add(tr(tr(cbox(8, 92, 4, 1), tilt=('X', 0)), 1180, 1300+q, 2), '#a87c4a') for q in ()]; brazier(1150, 1190, 14, 28); sol(1150, 1190, 14); luz(1150, 1190, 120, '255,150,70', .35); DATA['fuego'].append([1150, 1190, 9])
    for x, y in ((1470, 1220), (1500, 1250), (1160, 1430), (1190, 1460), (1480, 970)): caja(x, y, 32, RNG.uniform(0, .6))
    # oasis (abajo a la izquierda)
    O = irreg(shapely.affinity.scale(circle(310, 1190, 130), 1.15, .85), -14, 16, 4); lago(O, water('oasis', '#0f5a6a', '#4fb8ac', '#f0fff8'), 'agua', orilla=['#c9a066', '#bd8f55', '#e4c492']); G = O.buffer(74).difference(O.buffer(9)); shapely.prepare(G); briznas(G, .07, ('#5a8a38', '#8ab44a', '#c8c060'), (6, 13), 2.6); X, Y = pts_in(G, 160); matas(X, Y, 10, ['#4a8a3a', '#6aa848'], ['#ff8a5a', '#ffe06a'], 8, 5)
    for i, (x, y) in enumerate([(130, 1090), (180, 1350), (430, 1370), (500, 1130), (330, 1010), (90, 1230), (60, 800), (560, 200) if False else (540, 860), (1530, 720), (1100, 720) if False else (1120, 880), (1530, 1480), (1060, 1480), (90, 220)]): copa(x, y, RNG.uniform(70, 90), 'p', i % 2, trunk='#9a7046')
    for x, y in ((590, 700), (1010, 700), (590, 900), (1010, 900)): brazier(x, y, 16, 32); sol(x, y, 16); luz(x, y, 130, '255,150,70', .35); DATA['fuego'].append([x, y, 10])
    for x, y in ((560, 480), (580, 500), (1040, 1110), (1060, 1128), (150, 780), (500, 1480)): pot(x, y, RNG.uniform(11, 15), clay=RNG.choice(['#b8623c', '#cf8a55', '#a5532f'])); sol(x, y, 13)
# ---------------------------------------------------------------- 8 · glacial
NV = lambda: mat('nieve', .62, noise=.05, nscale=5, bump=.16, bscale=40, ao=.3)
HI = ['#a9d4f2', '#8fc2ea', '#c4e4f8', '#79b2e2']
def hielo_(): return mat('hielo', .12, noise=.09, nscale=1.6, bump=.2, bscale=9, ao=.5, coat=.7)
def hi_suelo(): suelo(pintar('#e6eff9', (.004, 81, 0, .5, '#f4f8ff'), (.012, 82, .2, .4, '#cfe0f2'), (.006, 83, .3, .3, '#d6e4f4')), 4, NV())
def hf_hielo(X, Y):   # nieve peinada por el viento: lomas largas y rizos finos; llana en el lago y en el campamento
    q = np.minimum(np.minimum(sm((np.hypot((X-330)/1.2, (Y-1190)/.9)-205)/90), sm((np.hypot(X-1180, Y-1200)-250)/110)), llano(X, Y)); u, v = X*.82+Y*.57, -X*.57+Y*.82
    return q*(15*fnoise(X, Y, .0042, 84, 3)+7*np.abs(fnoise(u*.35, v, .011, 85, 2))+1.5*np.sin(v*.16+3.4*fnoise(X, Y, .007, 86, 2))*sm(.5+fnoise(X, Y, .004, 87, 2)*2))
def hi_reloj():
    for r0, r1, n, c in ((198, 234, 40, HI), (120, 196, 24, ['#d8eefb', '#c4e4f8']), (40, 118, 12, HI)): ringstones(C, C, r0, r1, n, -5, 8, c, m=hielo_(), gap=3)
    B(hielo_(), True).add(tr(cyl(38, 8, 36, 3), C, C, -5), '#eaf8ff')
    for i, a in doce(): x, y = pol(a, 216); cristal(x, y, 12 if i % 3 else 18, 34 if i % 3 else 54, 3); sol(x, y, 11 if i % 3 else 16)
def cristal(x, y, r, h, n=5, c=None):
    z = gz(x, y)
    for i in range(n):
        a = i*TAU/n+RNG.uniform(-.3, .3); t = 0 if i == 0 else RNG.uniform(.25, .6); q = r*(1 if i == 0 else RNG.uniform(.4, .65)); H = h*(1 if i == 0 else RNG.uniform(.45, .75)); p = [(math.cos(k*TAU/6)*q, math.sin(k*TAU/6)*q) for k in range(6)]; V = np.array([(u, v, 0) for u, v in p]+[(u*.92, v*.92, H*.72) for u, v in p]+[(q*.1, q*.12, H)]); F = [[k, (k+1) % 6, 6+(k+1) % 6, 6+k] for k in range(6)]+[[6+k, 6+(k+1) % 6, 12] for k in range(6)]; d = 0 if i == 0 else r*.6; B(hielo_()).add(tr(tr((V, F), tilt=('Y', t)), x+math.cos(a)*d, y+math.sin(a)*d, z-3, rot=a), pick(c or HI, .05))
def iglu(x, y, r, a):
    def en():
        for k in range(6):
            t0, t1 = k/6*math.pi/2, (k+1)/6*math.pi/2; n = max(5, int(18*math.cos(t0))); R0, R1, z0, z1 = r*math.cos(t0), r*math.cos(t1), r*.86*math.sin(t0), r*.86*math.sin(t1)
            for i in range(n):
                b0, b1 = (i+(k % 2)*.5+.04)*TAU/n, (i+1+(k % 2)*.5-.04)*TAU/n; P_ = [(R0*math.cos(b), R0*math.sin(b), z0) for b in (b0, (b0+b1)/2, b1)]+[(R1*.99*math.cos(b), R1*.99*math.sin(b), z1) for b in (b1, (b0+b1)/2, b0)]; V = np.array(P_+[(u*.8, v*.8, w*.8) for u, v, w in P_]); B(NV()).add((V, [[0, 1, 4, 5], [1, 2, 3, 4], [2, 8, 9, 3], [0, 5, 11, 6], [5, 4, 10, 11], [4, 3, 9, 10], [0, 6, 7, 1], [1, 7, 8, 2]]), pick(['#eef5fd', '#dce9f6', '#f8fbff'], .015))
        B(soil(), True).add((ball(1, 20, True)[0]*np.array([r*.86, r*.86, r*.72]), ball(1, 20, True)[1]), '#c8dcf0')
        for k in range(4): B(NV(), True).add(tr(tr(torus(r*.36, 8, 20, 8), tilt=('Y', math.pi/2)), r*.94+k*13, 0, 5), pick(['#eef5fd', '#dce9f6'], .01))
        B(glow(2.4), True).add(tr(tr(cyl(r*.3, 1, 20, .2), tilt=('Y', math.pi/2)), r*.96+46, 0, 6), '#ffb45a')
    grupo(en, x, y, gz(x, y)-3, a); sol(x, y, r); [sol(*rot2(x, y, a, r+q, 0), 26) for q in (14, 36)]; p = rot2(x, y, a, r+78, 0); luz(*p, 110, '255,180,95', .25); lamp(*p, gz(*p)+30, '#ffa94a', 2)
def hi_mamut(x, y, r):   # mamut atrapado en un bloque de hielo
    def en():
        m = mat('pelo', .95, noise=.35, nscale=7, bump=.9, bscale=34, ao=.5); E = lambda X, Y, Z, a, b, h, c='#6d4730': B(m, True).add(tr((ball(1, 24)[0]*np.array([a, b, h]), ball(1, 24)[1]), X, Y, Z), c); E(-20, 0, 52, 66, 40, 42); E(20, 0, 66, 38, 34, 36, '#7a5236'); E(66, 0, 64, 28, 24, 26); E(62, 0, 86, 18, 16, 14, '#8a5e3e'); [E(52, s*28, 62, 7, 16, 16, '#5c3a26') for s in (-1, 1)]; [E(q, s*24, 20, 13, 12, 24, '#5c3a26') for q in (-58, 22) for s in (-1, 1)]
        B(m, True).add(tube(cur([(88, 0, 58), (110, 0, 40), (112, 0, 14), (130, 0, 6)]), 9, 12, 5), '#6d4730'); [B(gloss(), True).add(tube(cur([(86, s*12, 50), (122, s*36, 34), (156, s*28, 30), (160, s*6, 46)]), 6, 12, 1.4), '#f6ecd6') for s in (-1, 1)]; n = 900; X, Y = NR.uniform(-84, 56, n), NR.uniform(-34, 34, n); [B(m, True).add(tube([(a, b, 94-abs(b)*.5-abs(a+14)*.12), (a-9, b*1.16, 90-abs(b)*.7-abs(a+14)*.14)], 1.5, 4, .3), pick(['#8a5e3e', '#6d4730', '#a07048'])) for a, b in zip(X[:420], Y[:420]) if abs(b) < 34*math.sqrt(max(0, 1-((a+14)/72)**2))]
        B(glass('#bfe4fa', .02)).add(prism(irreg(rrect(-122, -72, 178, 72, 20), -10, 12, 6, 40, 4), 0, 112, 12), '#bfe4fa')
    grupo(en, x, y, gz(x, y)-4, r); solcaja(x, y, 290, 140, r, 0)
def hi_todo():
    L = irreg(shapely.affinity.scale(circle(330, 1190, 190), 1.2, .9), -18, 20, 7); slab(L, -4, 1.6, '#a8d8f2', hielo_(), .6); curbn = L.buffer(9).difference(L.buffer(-3)); [B(NV(), True).add(tr((ball(1, 12)[0]*np.array([RNG.uniform(12, 24), RNG.uniform(9, 15), 8]), ball(1, 12)[1]), L.exterior.interpolate(t).x, L.exterior.interpolate(t).y, 0, rot=RNG.uniform(0, 3)), '#f4f8ff') for t in np.arange(0, L.exterior.length, 17)]
    for _ in range(11): p = dispersa(L.buffer(-30), 1, 1, RNG.randint(0, 999))[0]; a = RNG.uniform(0, TAU); Q = [(p[0]+math.cos(a)*q+RNG.uniform(-7, 7), p[1]+math.sin(a)*q+RNG.uniform(-7, 7)) for q in range(0, 120, 20)]; g = LineString(Q).buffer(1.1).intersection(L.buffer(-5)); slab(g, 1.4, 2.4, '#f0fbff', hielo_(), .1)
    for x, y in ((280, 1150), (400, 1250)): H = irreg(circle(x, y, 24), -3, 4, int(x)); slab(H, 1.6, 2.6, '#0b3a5a', water('hoyo', '#062a44', '#1f6a8a', '#bfeaf8'), .1); [B(NV(), True).add(tr(ball(6, 8), *pol(k*.7, 29, x, y), 3), '#e4eef8') for k in range(9)]; DATA['agua'].append([x, y, 17]); B(wood(), True).add(tr(cyl(9, 13, 12, 1), x+44, y+14, 1), '#8a5a34'); sol(x+44, y+14, 10); B(wood(), True).add(tube([(x+40, y+10, 12), (x+6, y, 26)], 1.2, 5), '#5c3a20')
    hi_mamut(1290, 330, .3)
    slab(irreg(circle(1180, 1200, 128), -8, 10, 6), -2, 1.2, '#c9d6e6', NV(), .8); fogata(1180, 1200, 24); atenua(1, .3); [iglu(*pol(a, 210, 1180, 1200), r, a+math.pi) for a, r in ((-.5, 74), (.75, 82), (2.2, 70))]; [B(cloth(), True).add(tr(cbox(44, 26, 5, 4), *pol(a, 74, 1180, 1200), gz(*pol(a, 74, 1180, 1200)), rot=a+math.pi/2), c) for a, c in ((3.5, '#8a5a3e'), (4.6, '#a8322a'), (1.5, '#5a6a8a'))]
    def trineo(): [B(wood(), True).add(tube(cur([(-60, s*17, 3), (40, s*17, 3), (66, s*17, 9), (72, s*17, 22)]), 3, 8), '#8a5a34') for s in (-1, 1)]; [B(wood()).add(tr(cbox(10, 40, 4, 1), -50+i*15, 0, 13), pick(['#a87c4a', '#99703f'])) for i in range(7)]; B(cloth(), True).add(tr(cbox(54, 32, 15, 7), -22, 0, 17), '#8a5a3e'); [B(cloth(), True).add(tr(cbox(4, 34, 16, 2), q, 0, 17), '#e8d8b8') for q in (-36, -8)]; B(cloth(), True).add(tr(cbox(20, 24, 14, 4), 18, 0, 17), '#a8322a')
    grupo(trineo, 960, 1150, gz(960, 1150), -.5); solcaja(960, 1150, 120, 42, -.5, 0)
    # grieta azul que cruza el glaciar (arriba a la izquierda) con puente de hielo
    G = suave(LineString([(-40, 560), (120, 520), (280, 430), (400, 330), (520, 210), (600, 60), (620, -40)])); K = irreg(G.buffer(30), -9, 12, 3, 40, 5); pu = shapely.affinity.rotate(sbox(290, 330, 410, 430), 40); hoyo(K); pool(K.buffer(5), -30, water('grieta', '#06305e', '#3f9ad0', '#e8faff', scale=2.2), 34, 6); poza(K.buffer(-6), 'hielo')
    for t in np.arange(0, G.length, 26):
        p = G.interpolate(t); q = G.interpolate(t+2); a = math.atan2(q.y-p.y, q.x-p.x)
        for s in (-1, 1): X, Y = p.x-math.sin(a)*s*38, p.y+math.cos(a)*s*38; B(hielo_()).add(tr(cbox(30, 20, 46, 5), X, Y, gz(X, Y)-42, rot=a+RNG.uniform(-.1, .1)), pick(HI, .06)); RNG.random() < .5 and B(NV(), True).add(tr((ball(1, 12)[0]*np.array([18, 11, 6]), ball(1, 12)[1]), X, Y, gz(X, Y)+3, rot=a), '#f4f8ff')
        if not pu.contains(p): DATA['agua'].append([round(p.x), round(p.y), 30])
    B(hielo_()).add(prism(pu, -12, 5, 4), '#c4e4f8'); [B(NV(), True).add(tr((ball(1, 14)[0]*np.array([20, 14, 5]), ball(1, 14)[1]), pu.centroid.x+a, pu.centroid.y+b, 5), '#f8fbff') for a, b in ((-30, 26), (30, -28), (4, 0))]
    for x, y, r, h in [(560, 640, 26, 80), (1470, 720, 34, 108), (1430, 790, 22, 64), (120, 760, 30, 96), (700, 1420, 28, 84), (1060, 520, 20, 58), (1480, 1470, 34, 110), (840, 130, 26, 84), (110, 1480, 26, 80)]: cristal(x, y, r, h); sol(x, y, r*1.35); luz(x, y, r*3.4, '150,215,255', .14)
    zona = sbox(30, 30, 1570, 1570).difference(unary_union([circle(C, C, 330), L.buffer(60), circle(1180, 1200, 320), circle(1290, 330, 210), K.buffer(60), circle(960, 1150, 90)])); [copa(x, y, RNG.uniform(58, 84), 'n', i % 3) for i, (x, y) in enumerate(dispersa(zona, 20, 104, 31)) if libre_(x, y, 50)]; rocas([(x, y, RNG.uniform(10, 24)) for x, y in dispersa(zona, 22, 90, 32) if libre_(x, y, 34)], ['#7f8b99', '#6f7a88', '#98a4b2'])
# ---------------------------------------------------------------- 9 · fin del mundo
def de_suelo():
    def cf(X, Y, Z): c = pintar('#5a504a', (.004, 91, 0, .7, '#6a5d52'), (.011, 92, .1, .6, '#4c443f'), (.05, 93, .2, .7, '#62564c'))(X, Y, Z); t = sm(1-np.minimum(np.hypot(X-1220, Y-1190), 400)/400)[..., None]; return c*(1-.5*t)
    suelo(cf, 5); V = sbox(-20, 640, 1620, 960).difference(circle(C, C, 236)); cells = 74   # carretera partida en placas levantadas
    P_ = [(RNG.uniform(-60, 1660), RNG.uniform(600, 1000)) for _ in range(150)]; v = Voronoi(P_)
    for r in v.regions:
        if r and -1 not in r:
            q = Polygon(v.vertices[r]).intersection(V).buffer(-3)
            for p in polys(q):
                if p.area > 200: a, b = p.centroid.x, p.centroid.y; z = RNG.uniform(1, 6); B(mat('asfalto', .9, noise=.2, nscale=6, bump=.4, bscale=40)).add(prism(Polygon(p.exterior), -10, z, 2), pick(['#3a3a3e', '#44444a', '#323236'], .04)); [slab(k, z-.4, z+.6, '#d8b84a', cloth(), .1) for x in range(0, 1600, 110) for k in polys(p.buffer(-1.5).intersection(sbox(x, 796, x+58, 804)))]
def de_grava():   # ceniza, cascajo y matojos secos: el suelo no puede ser un color liso
    Z = sbox(10, 10, 1590, 1590).difference(unary_union([circle(C, C, 246), sbox(0, 640, 1600, 960)]+[circle(x, y, r*.5) for x, y, r in CRA])); X, Y = pts_in(Z, 900)
    for x, y in zip(X, Y): s = RNG.uniform(2, 6.5); B(stone()).add(tr(rock(s, .7), x, y, gz(x, y)+s*.2, rot=RNG.uniform(0, 6)), pick(['#7a6e64', '#8a7d70', '#463e3a', '#94604c'], .06))
    H = [irreg(circle(x, y, q), -14, 18, int(x), 24, 6) for x, y, q in ((250, 540, 70), (900, 480, 60), (1480, 1120, 76), (560, 1240, 84), (960, 1130, 50), (90, 80, 90), (1500, 140, 90), (640, 480, 60))]; briznas(unary_union(H).difference(circle(C, C, 250)), .05, ('#6a5a34', '#8f7c48', '#b09a60'), (5, 12), 2.4)
def de_reloj():   # el gran reloj, partido y hundido, con la esfera agrietada y lava debajo
    hoyo(circle(C, C, 237)); pool(circle(C, C, 240), -17, lava('lavar', 2.6, 6), 10); ringstones(C, C, 232, 252, 44, -8, 5, ['#5a524c', '#6a6058', '#4a4340'], gap=4); luz(C, C, 260, '255,120,50', .2); P_ = [pol(RNG.uniform(0, TAU), 236*math.sqrt(RNG.random())) for _ in range(34)]+[pol(k*TAU/16, 420) for k in range(16)]; v = Voronoi(P_); cir = circle(C, C, 232)
    for r in v.regions:
        if r and -1 not in r:
            for p in polys(Polygon(v.vertices[r]).intersection(cir).buffer(-3.4)):
                if p.area < 120: continue
                z = RNG.uniform(-3, 3)
                for a0, a1, c, m in ((0, 40, '#b8862f', gold()), (40, 110, '#8a5a34', wood()), (110, 204, '#d8c49a', wood()), (204, 236, '#a87a2c', gold())):
                    g = circle(C, C, a1, 80).difference(circle(C, C, a0, 60)) if a0 else circle(C, C, a1); [B(m).add(prism(Polygon(k.buffer(-.3).simplify(.3).exterior) if k.buffer(-.3).geom_type == 'Polygon' else Polygon(k.exterior), -16, z, 1.2), jit(mix(c, '#2a2420', .25), .05)) for k in polys(p.intersection(g)) if k.area > 20]
                [B(wood()).add(prism(k, z-1, z+1.6, .5), '#2a1810') for i, a in doce() for k in polys(p.buffer(-1).intersection(shapely.affinity.rotate(sbox(C+136, C-(8 if i % 3 == 0 else 5), C+184, C+(8 if i % 3 == 0 else 5)), math.degrees(a), origin=(C, C))))]
def de_edificio(x, y, w, d, r, sd):   # casa de pisos abierta en canal: habitaciones a la vista, muros rotos y un resto de azotea
    R = random.Random(sd); cx, cy = w*.46, d*.42; M_ = math.hypot(w, d)
    def alto(u, v): return min(66, max(0, (math.hypot(u-cx, v-cy)/M_-.17)*150+R.uniform(-9, 9)))
    def muro(a, b, g, col, hmax=66):
        L = math.hypot(b[0]-a[0], b[1]-a[1]); n = max(2, round(L/17)); an = math.atan2(b[1]-a[1], b[0]-a[0])
        for k in range(n):
            t = (k+.5)/n; u, v = a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t; h = min(hmax, alto(u, v)); h = min(h, 22) if g > 9 and k % 5 in (2, 3) else h
            if h > 7: B(stone()).add(tr(cbox(L/n+.6, g, h, 1.4), u, v, 7, rot=an), pick([col, mix(col, '#2a2420', .12)], .04)); h > 44 and B(stone()).add(tr(cbox(L/n-1, g-3, 2, .6), u, v, 7+h, rot=an), mix(col, '#ffffff', .22)); g > 9 and 15 < h <= 22 and B(glass('#bfe0ea', .04)).add(tr(cbox(L/n*.7, 1.6, R.uniform(8, 20), .3), u, v, 7+h, rot=an), '#cfeaf2')
    def en():
        B(stone()).add(tr(cbox(w+10, d+10, 8, 2), 0, 0), '#6a625a'); mu, mv = R.uniform(-.08, .08)*w, R.uniform(-.06, .1)*d; SU = [('#a8744a', '#99683f', wood), ('#d8d0c0', '#5a7a86', gloss), ('#8a5a48', '#94634f', cloth), ('#c8b890', '#b0a078', wood)]; R.shuffle(SU); ESQ = [(-w/2, -d/2, mu, mv), (mu, -d/2, w/2, mv), (-w/2, mv, mu, d/2), (mu, mv, w/2, d/2)]
        for (x0, y0, x1, y1), (c1, c2, m) in zip(ESQ, SU):
            nx, ny = max(1, round((x1-x0-12)/17)), max(1, round((y1-y0-12)/17))
            for i in range(nx):
                for j in range(ny):
                    u, v = x0+6+(i+.5)*(x1-x0-12)/nx, y0+6+(j+.5)*(y1-y0-12)/ny
                    if math.hypot(u-cx, v-cy) > M_*.13+R.uniform(-9, 14) and R.random() > .05: B(m()).add(tr(cbox((x1-x0-12)/nx-.9, (y1-y0-12)/ny-.9, 2.4, .5), u, v, 7), jit(mix(c1 if (i+j) % 2 else c2, '#3a322c', R.uniform(.05, .3)), .03))
        col = ['#b89a80', '#a8a094', '#b8806a', '#9aa08c'][sd//4 % 4]
        for a, b in (((-w/2, -d/2), (w/2, -d/2)), ((w/2, -d/2), (w/2, d/2)), ((w/2, d/2), (-w/2, d/2)), ((-w/2, d/2), (-w/2, -d/2))): muro(a, b, 12, col)
        muro((mu, -d/2+6), (mu, mv-22), 6, '#d8ccb8', 52); muro((mu, mv+20), (mu, d/2-6), 6, '#d8ccb8', 52); muro((-w/2+6, mv), (mu-24, mv), 6, '#d8ccb8', 52); muro((mu+22, mv), (w/2-6, mv), 6, '#d8ccb8', 52)
        X0, Y0 = -w/2, -d/2   # muebles que se quedaron
        B(wood()).add(tr(cbox(34, 52, 9, 2), mu+34, Y0+42, 9), '#7a4d30'); B(cloth()).add(tr(cbox(31, 49, 7, 3), mu+34, Y0+42, 17), '#e4dccb'); B(cloth()).add(tr(cbox(32, 32, 4, 3), mu+34, Y0+52, 22), ['#4a6a9a', '#a8483a', '#5a8a5a', '#c8923a'][sd//4 % 4]); B(cloth()).add(tr(cbox(22, 11, 5, 3), mu+34, Y0+22, 23), '#f4eee0')
        B(cloth()).add(tr(cbox(22, 56, 13, 4), X0+26, (mv+d/2)/2, 9), '#a8553a'); B(cloth()).add(tr(cbox(8, 56, 24, 4), X0+17, (mv+d/2)/2, 9), '#96482f'); B(wood()).add(tr(cbox(24, 34, 11, 2), X0+58, (mv+d/2)/2, 9, rot=.2), '#8a5a34'); B(gloss()).add(tr(cbox(18, 13, 11, 2), X0+58, (mv+d/2)/2, 20, rot=.3), '#2a2a30')
        A = irreg(Polygon([(X0-4, Y0-4), (X0+w*.44, Y0-4), (X0+w*.36, Y0+d*.3), (X0+w*.16, Y0+d*.44), (X0-4, Y0+d*.5)]), -5, 6, sd, 14, 4); slab(A, 70, 78, '#8f867a', stone(), 1.6); slab(A.difference(A.buffer(-7)).intersection(sbox(X0-5, Y0-5, X0+9, Y0+d)).union(A.intersection(sbox(X0-5, Y0-5, X0+w, Y0+7))), 78, 86, '#a89e90', stone(), 1.4)
        for t in np.arange(0, A.exterior.length, 11):
            u = A.exterior.interpolate(t)
            if u.x > X0+14 and u.y > Y0+14: a = math.atan2(u.y-Y0, u.x-X0); B(metal(), True).add(tube(cur([(u.x-4, u.y-4, 74), (u.x+math.cos(a)*9, u.y+math.sin(a)*9, 74+R.uniform(-3, 5)), (u.x+math.cos(a+.3)*R.uniform(12, 20), u.y+math.sin(a+.3)*R.uniform(12, 20), 74+R.uniform(-14, 9))]), 1.2, 5), '#8a4a2c')
        B(metal()).add(tr(cbox(32, 26, 17, 3), X0+w*.2, Y0+d*.17, 78, rot=.1), '#a8a49a'); B(soil(), True).add(tr(cyl(9.4, 1.4, 22, .4), X0+w*.2, Y0+d*.17, 95), '#2a2624'); [B(metal()).add(tr(cbox(18, 2, 1, .3), X0+w*.2, Y0+d*.17, 96.4, rot=k*.785), '#7a766c') for k in range(4)]
        for _ in range(46): a, q = R.uniform(0, TAU), M_*.24*math.sqrt(R.random()); u, v = cx+math.cos(a)*q, cy+math.sin(a)*q; s_ = R.uniform(4, 15); hz = max(0, 20*(1-q/(M_*.24))); B(stone()).add(tr(tr(cbox(s_*R.uniform(1, 1.9), s_, s_*.7, 1.4), tilt=('X', R.uniform(-.6, .6))), u, v, hz+R.uniform(0, 5), rot=R.uniform(0, 6)), jit(['#8a7f74', '#a09488', col, '#94604c'][_ % 4], .06))
    grupo(en, x, y, gz(x, y)-2, r); solcaja(x, y, w+8, d+8, r)
def de_coche(x, y, r, c, vuelco=0):
    def en():
        P_ = rrect(-62, -27, 62, 27, 9); B(lac()).add(prism(P_, 9, 27, 5), mix(c, '#2a2420', .55)); B(soil()).add(prism(rrect(-30, -22, 24, 22, 7), 26, 40, 5), '#241e1c'); B(mat('oxido', .9, noise=.5, nscale=9)).add(prism(rrect(-26, -18, 20, 18, 6), 39, 42, 2), '#7a4a2e'); [B(soil(), True).add(tr(tr(cyl(13, 9, 18, 2), tilt=('X', math.pi/2)), q, s*24+4, 12), '#17130f') for q in (-38, 38) for s in (-1, 1)]; [B(soil(), True).add(tr((ball(1, 12)[0]*np.array([RNG.uniform(6, 15), RNG.uniform(5, 10), 1]), ball(1, 12)[1]), RNG.uniform(-52, 52), RNG.uniform(-20, 20), 27.4), '#1c1714') for _ in range(5)]; B(metal()).add(tr(cbox(34, 44, 3, 1), 46, 0, 28, rot=.12), '#5a5450')
    grupo(en, x, y, gz(x, y)+2, r); solcaja(x, y, 124, 54, r, 0)
def de_crater(x, y, r, meteor=False):
    ringn = 26
    for i in range(int(r*.7)): a = RNG.uniform(0, TAU); q = r*RNG.uniform(.86, 1.3); s = RNG.uniform(4, 15)*(1.25-abs(q/r-1)); B(stone()).add(tr(rock(s, .75), x+math.cos(a)*q, y+math.sin(a)*q, gz(x+math.cos(a)*q, y+math.sin(a)*q)+s*.2), pick(['#4a423e', '#5c5048', '#342e2b'])); s > 11 and sol(x+math.cos(a)*q, y+math.sin(a)*q, s)
    K = irreg(circle(x, y, r*.36), -7, 9, int(x+y)); hoyo(K); pool(K.buffer(4), -26, lava('lava', 2.2, 5), 10); poza(K, 'lava'); luz(x, y, r*1.8, '255,120,50', .22); DATA['agua'] += [[round(x), round(y), round(r*.34)]]; lamp(x, y, 40, '#ff6a2a', 20, 26)
    if meteor: B(stone()).add(tr(rock(46, .95, .3), x+6, y-4, 2), '#2a2220'); [B(glow(5), True).add(tube(cur([(x+6+math.cos(a)*44, y-4+math.sin(a)*44, 6), (x+6+math.cos(a+.3)*32, y-4+math.sin(a+.3)*32, 30), (x+6+math.cos(a+.1)*12, y-4+math.sin(a+.1)*12, 44)]), 2.4, 6, 1), '#ff8a2a') for a in np.linspace(0, TAU, 8)[:-1]]; sol(x+6, y-4, 48)
def hf_fin(X, Y):
    h = 9*fnoise(X, Y, .006, 95, 3)*llano(X, Y)
    for x, y, r in CRA: d = np.hypot(X-x, Y-y)/r; h = h-34*np.exp(-(d*1.5)**2)*1+20*np.exp(-((d-1.02)/.2)**2)
    return h*(np.abs(Y-C) > 150)+0*X
CRA = [(1230, 1210, 150), (330, 330, 110), (380, 1290, 100), (1130, 330, 96)]
def de_todo():
    [de_crater(*c, meteor=i == 0) for i, c in enumerate(CRA)]
    for i in range(7):   # grietas de lava que salen del reloj
        a = i*TAU/7+.35; P_ = [pol(a+RNG.uniform(-.1, .1), q) for q in range(238, 420+RNG.randint(0, 200), 44)]; g = LineString(P_); K = Polygon([(p.x-math.sin(a)*w, p.y+math.cos(a)*w) for p, w in [(g.interpolate(t, normalized=True), 6*(1-t)+.8) for t in np.linspace(0, 1, 12)]]+[(p.x+math.sin(a)*w, p.y-math.cos(a)*w) for p, w in [(g.interpolate(t, normalized=True), 6*(1-t)+.8) for t in np.linspace(1, 0, 12)]]).buffer(0); drape(K, lambda X, Y: np.maximum(M.hf(X, Y), 5), 1.6, '#ff8a2a', glow(4), 18); luz(*P_[1], 70, '255,120,50', .3)
    de_edificio(600, 210, 250, 170, 0, 4); de_edificio(1410, 460, 210, 230, 0, 8); de_edificio(150, 1130, 180, 230, 0, 12); de_edificio(780, 1420, 270, 170, 0, 16); de_edificio(100, 560, 150, 130, 0, 19) if False else None
    for x, y, r, c in ((180, 730, .15, '#c8372c'), (430, 870, -.2, '#3f6a9a'), (1180, 730, 2.9, '#d8a23a'), (1430, 880, .4, '#5a8a5a'), (1080, 560, 1.1, '#a8b0b8'), (560, 1090, 1.9, '#8a4a7a')): de_coche(x, y, r, c)
    for x, y in ((300, 620), (560, 640), (1300, 620), (560, 980), (1060, 990), (1500, 1010), (1020, 1220), (870, 260)):   # bidones ardiendo
        z = gz(x, y); B(mat('oxido', .9, noise=.5, nscale=9), True).add(tr(lathe([(16, 0), (16, 10), (17.4, 12), (16, 14), (16, 26), (17.4, 28), (16, 30), (16, 38), (13, 38), (13, 30)], 24), x, y, z), pick(['#8a4a2c', '#5a6a5a', '#7a3a28'])); B(glow(6), True).add(tr(cyl(12, 2, 16, .4), x, y, z+30), '#ff8a2a'); lamp(x, y, z+58, '#ff9a48', 8, 12); sol(x, y, 17); luz(x, y, 160, '255,140,60', .35); DATA['fuego'].append([x, y, 12])
    for x, y, r in ((650, 700, .5), (950, 1080, -.7), (700, 1010, 2.2)): grupo(lambda: (B(metal(), True).add(tube([(0, 0, 4), (120, 10, 7)], 4, 8), '#6a625a'), B(metal()).add(tr(cbox(30, 14, 7, 2), 130, 12, 4), '#8a8278')), x if abs(x-C) > 260 or True else x, y, gz(x, y), r) if math.hypot(x-C, y-C) > 250 else None
    zona = sbox(20, 20, 1580, 1580).difference(unary_union([circle(C, C, 260), sbox(0, 640, 1600, 960)]+[circle(*c) for c in CRA]))
    for x, y in dispersa(zona, 46, 84, 41):
        if not libre_(x, y, 26): continue
        z = gz(x, y); s = RNG.uniform(12, 24); [B(stone()).add(tr(tr(cbox(s*RNG.uniform(.8, 1.7), s*RNG.uniform(.6, 1.1), s*.6, 2), tilt=('X', RNG.uniform(-.5, .5))), x+RNG.uniform(-s, s), y+RNG.uniform(-s, s), z+RNG.uniform(0, 4), rot=RNG.uniform(0, 6)), pick(['#8a7f74', '#a09488', '#6a625a', '#9a5a48'])) for _ in range(5)]; sol(x, y, s*1.1)
    for x, y in ((960, 120), (1530, 720), (60, 900), (500, 1500), (1040, 1520), (230, 480)):   # árboles calcinados
        z = gz(x, y); t = mat('carbon', .95, noise=.3, nscale=6, bump=.6, bscale=20); B(t, True).add(tube([(x, y, z), (x+6, y-4, z+60)], 9, 9, 5), '#2a2320'); [B(t, True).add(tube(cur([(x+5, y-3, z+30+k*9), (x+math.cos(k*1.4)*30, y+math.sin(k*1.4)*30, z+56+k*7), (x+math.cos(k*1.4+.5)*62, y+math.sin(k*1.4+.5)*62, z+70+k*6)]), 4, 7, .8), '#2a2320') for k in range(5)]; sol(x, y, 12)
    for x, y in ((320, 1010), (1290, 1000), (900, 590)): z = gz(x, y); B(metal()).add(tr(cbox(6, 6, 54, 1), x, y, z), '#8a8278'); inclina(lambda: (B(metal()).add(tr(prism(star(0, 0, 30, 30, 4, 0), 0, 3, 1)), '#e8a83a'), words('FIN', 0, 1, 15, 3.4, .8, '#241a14', NEG)), x, y+6, z+44, .7); sol(x, y, 9)
# ---------------------------------------------------------------- qué lleva cada época
def onda(k, s, sd): return lambda X, Y: k*fnoise(X, Y, s, sd, 3)*llano(X, Y)
SOL = dict(sun=3.3, elev=48, az=-128, warm=(1, .88, .72), sky=(.5, .62, .88), skyk=.86, soft=2.4)
EPOCAS = {
    'oficina': (None, dict(sun=2.3, elev=58, warm=(1, .88, .7), sky=(.95, .82, .68), skyk=.78, soft=7), [of_reloj, of_archivo, of_puestos, of_reunion, of_salas, of_vida, of_suelo]),
    'prehistoria': (onda(13, .004, 44), dict(), [pr_reloj, pr_todo, pr_vida, pr_suelo]),
    'vikinga': (lambda X, Y: onda(10, .004, 54)(X, Y)+9*nevado(X, Y), dict(sun=2.9, elev=40, warm=(1, .86, .72), sky=(.52, .64, .9)), [vi_reloj, vi_todo, vi_suelo]),
    'medieval': (None, dict(), [me_reloj, me_muralla, me_todo, me_suelo]),
    'futuro': (None, dict(sun=1.05, elev=56, warm=(.8, .86, 1), sky=(.4, .5, .9), skyk=.5, soft=6), [fu_reloj, fu_suelo, fu_todo]),
    'oeste': (onda(7, .005, 64), dict(sun=3.5, elev=42, warm=(1, .82, .6)), [oe_reloj, oe_rodadas, oe_todo, oe_suelo]),
    'egipto': (onda(8, .005, 74), dict(sun=3.5, elev=46, warm=(1, .86, .66)), [eg_reloj, eg_todo, eg_suelo]),
    'hielo': (hf_hielo, dict(sun=2.6, elev=40, warm=(1, .88, .76), sky=(.5, .64, .95), skyk=.85), [hi_reloj, hi_todo, hi_suelo]),
    'destruccion': (hf_fin, dict(sun=2.9, elev=36, warm=(1, .72, .5), sky=(.62, .5, .54), skyk=.85, soft=4), [de_reloj, de_todo, de_grava, de_suelo]),
}
if __name__ == '__main__':
    k = sys.argv.pop(2); h, s, P_ = EPOCAS[k]; mundo(1600, h or (lambda X, Y: np.zeros(np.shape(X)))); M.sol = {**SOL, **s}; DATA['W'] = 1600; correr('era_'+k, P_)
