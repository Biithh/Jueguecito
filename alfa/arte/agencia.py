"""Agencia del tiempo: nueve épocas de 1600×1600. Todas comparten el mismo gran reloj en el centro, hecho con los materiales de su tiempo: marquetería, megalitos, escudos,
sillares, holograma, rueda de carro, reloj de sol, hielo… y roto en el fin del mundo. Diseño propio.
python agencia.py salida.png <época> [escala] [muestras] [caja] · python agencia.py salida.png piezas"""
from mapa import *
import mapa, kit
from shapely import affinity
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
def of_tejido():   # la moqueta se teje con relojes de arena y rombos, y sale en pasillo hacia la puerta y el mostrador
    seed(8802); T_, O_, V_, G_ = '#f3cf86', '#e0762e', '#2f5a52', '#7c2a12'
    def rel(x, y, a, s, z): c, q = math.cos(a), math.sin(a); R = lambda P: Polygon([(x+u*c-v*q, y+u*q+v*c) for u, v in P]); [slab(R([(-.62*s, k*s), (.62*s, k*s), (0, 0)]), z, z+.8, T_, cloth(), .1) for k in (-1, 1)]; [slab(R([(-.78*s, k*s*.98), (.78*s, k*s*.98), (.78*s, k*s*1.22), (-.78*s, k*s*1.22)]), z, z+.9, O_, cloth(), .1) for k in (-1, 1)]; slab(R([(-.3*s, .88*s), (.3*s, .88*s), (0, .42*s)]), z+.5, z+1.1, O_, cloth(), .1)
    def rom(x, y, a, s, z): R = lambda k: affinity.rotate(Polygon([(x-k*.7, y), (x, y-k), (x+k*.7, y), (x, y+k)]), math.degrees(a), origin=(x, y)); slab(R(s), z, z+.6, V_, cloth(), .1); slab(R(s*.52), z+.3, z+1, T_, cloth(), .1)
    def cinta(L, z, s, paso):
        n = round(L.length/paso/2)*2
        for k in range(n): d = (k+.5)*L.length/n; p, q = L.interpolate(d), L.interpolate(d+1); a = math.atan2(q.y-p.y, q.x-p.x); (rel if k % 2 else rom)(p.x, p.y, a, s, z)
    cinta(LineString(rrect(361.5, 361.5, 1238.5, 1238.5, 54).exterior.coords), 2.1, 7.6, 27)
    L = LineString(rrect(336, 336, 1264, 1264, 56).exterior.coords); n = round(L.length/13); [slab(affinity.rotate(sbox(p.x-3.2, p.y-1.8, p.x+3.2, p.y+1.8), 0 if min(abs(p.y-336), abs(p.y-1264)) < 4 else 90, origin=(p.x, p.y)), 2.1, 2.8, G_, cloth(), .1) for p in (L.interpolate(k*L.length/n) for k in range(n)) if max(abs(p.x-C), abs(p.y-C)) > 462 and min(abs(p.x-C), abs(p.y-C)) < 405]
    for y0, y1, e in ((66, 331, 66), (1269, 1398, 1398)):   # pasillos: hacia SALIDAS y hacia recepción
        slab(sbox(752, y0, 848, y1), 0, 2, '#a8431c', cloth(), .8); [slab(sbox(x, y0+2, x+4, y1), 1.9, 2.8, '#f0b45a', cloth(), .2) for x in (760, 836)]; cinta(LineString([(800, y0+4), (800, y1-2)]), 1.9, 11, 38)
        [B(cloth()).add(tr(cbox(1.6, RNG.uniform(7, 10), 1, .2), 754+k*4, e+(-4 if e < C else 4), .4, rot=RNG.gauss(0, .12)), T_) for k in range(24)]
    for sx in (-1, 1):   # rosetón de marquetería bajo cada reloj de péndulo
        for sy in (-1, 1):
            x, y = C+sx*300, C+sy*300; slab(circle(x, y, 66, 64), -1, .7, '#3a2214', wood(), .2); slab(circle(x, y, 64, 64).difference(circle(x, y, 61, 64)), .3, 1.6, '#c99638', gold(), .3)
            for k in range(24): a = k*TAU/24; g = Polygon([(x+math.cos(a-.12)*36, y+math.sin(a-.12)*36), (x+math.cos(a)*(59 if k % 2 else 52), y+math.sin(a)*(59 if k % 2 else 52)), (x+math.cos(a+.12)*36, y+math.sin(a+.12)*36)]); slab(g, .4, 1.3, ['#e2c595', '#a8582a'][k % 2], wood(), .2)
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
ORI = Polygon(list(suave(LineString([(1240, -60), (1180, 160), (1230, 380), (1330, 560), (1300, 800), (1350, 1040), (1290, 1260), (1330, 1440), (1260, 1660)])).coords)+[(1700, 1700), (1700, -100)])   # el fiordo: la nieve no llega a la orilla
def nevado(X, Y):   # neveros: 0 hierba … 1 nieve; ni en los caminos ni en la tierra pisada
    X, Y = np.asarray(X, float), np.asarray(Y, float); U = X+58*fnoise(X, Y, .0098, 58, 2)+13*fnoise(X, Y, .037, 59, 2); V = Y+58*fnoise(X, Y, .0104, 60, 2)+13*fnoise(X, Y, .041, 61, 2)   # se deforma el plano para que ningún nevero salga cuadrado
    n = sm((fnoise(U, V, .0062, 53, 2)+.12*fnoise(X, Y, .03, 56, 3)-.19)/.13); d = shapely.distance(VCA, shapely.points(X, Y)); n = n*sm(d/26)*sm((np.hypot(X-C, Y-C)-236)/30)
    for x, y, q in CVI: n = n*sm((np.hypot(X-x, Y-y)-q*1.02)/26)
    return n*sm((shapely.distance(ORI, shapely.points(X, Y))-24)/34)
def vi_suelo():
    b0 = claros(pintar('#56703a', (.005, 51, 0, .4, '#6f8a46'), (.0052, 52, .16, .3, '#8a7a4c')), CVI, '#7a6448', '#8f7a5c')
    def cf(X, Y, Z): n = nevado(X, Y); c = b0(X, Y, Z); m = np.clip(1-np.abs(n-.16)/.2, 0, 1)[..., None]*.55; c = c*(1-m)+lin('#4d4a34')*m; n = sm((n-.2)/.35)[..., None]; k = (.5+.5*fnoise(X, Y, .012, 57, 3))[..., None]; return c*(1-n)+(lin('#cfdcec')*(1-k)+lin('#f6f9fc')*k)*n
    suelo(cf, 5); q = np.arange(0, 1600, 8.); X, Y = np.meshgrid(q+4, q+4); m = nevado(X, Y) < .3; HI = shapely.union_all(shapely.box(X[m]-4, Y[m]-4, X[m]+4, Y[m]+4))
    R = menos(sbox(0, 0, 1600, 1600), CVI).difference(unary_union([q.buffer(-3) for q in M.CAM]+M.hoyos+[sbox(1176, 738, 1330, 810), circle(1062, 506, 84), sbox(1070, 490, 1140, 580)])); RH = R.intersection(HI); briznas(RH, .036, ('#4a6a34', '#8aa04c', '#93a052'), (5, 11), 2.6)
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
_s = lambda x: [(x, -9), (x, 9)]
FUTHARK = [[_s(-3), [(-3, -4), (5, -9)], [(-3, 1), (5, -4)]], [_s(-4), [(-4, -9), (4, -3), (4, 9)]], [_s(-3), [(-3, -5), (4, 0), (-3, 5)]], [_s(-3), [(-3, -9), (4, -4)], [(-3, -3), (4, 2)]], [_s(-3), [(-3, -9), (4, -5), (-3, 0), (4, 9)]], [[(4, -8), (-4, 0), (4, 8)]], [[(-5, -8), (5, 8)], [(5, -8), (-5, 8)]], [_s(-3), [(-3, -9), (4, -5), (-3, -1)]], [_s(-4), _s(4), [(-4, -3), (4, 3)]], [_s(0), [(-4, -3), (4, 3)]], [_s(0)], [[(0, -9), (-5, -4), (0, 1)], [(0, -1), (5, 4), (0, 9)]],
    [_s(0), [(0, -9), (4, -5)], [(0, 9), (-4, 5)]], [_s(-4), [(-4, -9), (0, -5), (4, -9)], [(-4, 9), (0, 5), (4, 9)]], [_s(0), [(0, -1), (-5, -9)], [(0, -1), (5, -9)]], [[(4, -9), (-4, -3), (4, 3), (-4, 9)]], [_s(0), [(-5, -4), (0, -9), (5, -4)]], [_s(-3), [(-3, -9), (4, -5), (-3, 0), (4, 5), (-3, 9)]], [_s(-4), _s(4), [(-4, -9), (0, -4), (4, -9)]], [_s(-4), _s(4), [(-4, -9), (4, -1)], [(4, -9), (-4, -1)]], [_s(-3), [(-3, -9), (4, -4)]], [[(0, -8), (6, 0), (0, 8), (-6, 0), (0, -8)]], [_s(-5), _s(5), [(-5, -9), (5, 9)], [(5, -9), (-5, 9)]], [[(-4, 9), (4, -2), (0, -8), (-4, -2), (4, 9)]]]   # las 24 runas del futhark antiguo: cuatro por piedra, sin repetir
def vi_fragua():   # hogar de piedra con campana, brasas de verdad, fuelle, tina de temple y una espada al rojo sobre el yunque
    seed(4471); x, y = 1080, 480; z = gz(x, y); S = ['#7f868f', '#6f7680', '#8d949c', '#676d76']; st = stone()
    for a, b, w, d in [(-24+k*16, -21, 15, 11) for k in range(4)]+[(-24+k*16, 21, 15, 11) for k in range(4)]+[(s*27, q, 11, 13) for s in (-1, 1) for q in (-8, 7)]: B(st).add(tr(cbox(w, d, 11, 2.6), x+a+RNG.gauss(0, .5), y+b+RNG.gauss(0, .5), z+31, rot=RNG.gauss(0, .05)), pick(S, .05))
    B(soil()).add(tr(cbox(44, 32, 3, .6), x, y, z+32.6), '#1c1210')
    for k in range(120): u, v = RNG.gauss(0, 10), RNG.gauss(0, 7); q = math.hypot(u/20, v/14); (abs(u) < 20 and abs(v) < 14) and B(glow(5 if q < .4 else 2.4) if RNG.random() > .2+q*.5 else soil(), False).add(tr(rock(RNG.uniform(2.2, 4.4), .8), x+u, y+v, z+37+5*(1-q), rot=RNG.uniform(0, 6)), RNG.choice(['#ff8a2a', '#ffb23c', '#f0501a']) if q < .9 else '#2a1a16')
    B(st).add(tr(cbox(54, 14, 40, 4), x, y-26, z+30), '#676d76'); [B(st).add(tr(cbox(12, 13, 9, 2), x-21+k*14, y-26, z+68), pick(S, .05)) for k in range(4)]; B(soil()).add(tr(cbox(34, 5, 1.4, .3), x, y-26, z+76), '#0e0a0a')   # chimenea
    def fuelle(): B(cloth(), True).add(prism(Polygon([(-20, -13), (6, -15), (24, -4), (24, 4), (6, 15), (-20, 13)]), 10, 18, 3), '#5a3424'); [B(wood()).add(prism(Polygon([(-22, -14), (6, -16), (24, -5), (24, 5), (6, 16), (-22, 14)]), q, q+3, 1), '#a9753f') for q in (8, 18)]; B(metal(), True).add(tube([(22, 0, 15), (40, 0, 17)], 3, 8, 1.8), '#5a626c'); B(wood(), True).add(tube([(-20, 0, 20), (-38, 0, 24)], 2.4, 7), '#7a5c3c'); [B(metal(), True).add(tr(cyl(1.6, 1, 8, .3), a, b, 21), '#c8a24a') for a, b in ((-18, 10), (-18, -10), (4, 12), (4, -12), (18, 0))]
    grupo(fuelle, x+62, y+2, z, math.pi)
    ax, ay = 1040, 536; za = gz(ax, ay); B(metal()).add(tr(cbox(15, 9, 7, 1.6), ax, ay, 25), '#4a525c'); B(metal(), True).add(tr(tr(lathe([(5.6, 0), (.6, 17)], 14), tilt=('Y', math.pi/2)), ax+16, ay, 24), '#5a626c'); B(glow(3.4)).add(tr(prism(Polygon([(-34, -2.6), (18, -2.6), (26, 0), (18, 2.6), (-34, 2.6)]), 0, 1.8, .5), ax, ay, 32.4, rot=.35), '#ff7a2a'); B(metal()).add(tr(cbox(4, 14, 3, 1), *rot2(ax, ay, .35, -34, 0), 32, rot=.35), '#8a929c'); B(wood(), True).add(tube([(*rot2(ax, ay, .35, -36, 0), 33), (*rot2(ax, ay, .35, -48, 0), 33)], 2, 7), '#5a3424')
    B(wood(), True).add(tr(lathe([(15, 0), (17, 18), (14.6, 18), (14.2, 12), (.5, 12)], 26), 1016, 484, gz(1016, 484)), '#7a4d30'); [B(metal(), True).add(tr(torus(q, 1.3, 30, 6), 1016, 484, gz(1016, 484)+h), '#5a626c') for q, h in ((15.8, 4), (17, 15))]; B(water('temple', '#16323e', '#3a6a7a', '#d8eef4')).add(tr(cyl(14.4, 1, 26, .2), 1016, 484, gz(1016, 484)+13), '#777777')
    for k, a in enumerate((.2, .5, -.3)): u, v = 1094+k*13, 548+k*4; B(wood(), True).add(tube([(u, v-16, gz(u, v)+3), (u+a*8, v+14, gz(u, v)+3)], 1.8, 7), '#a9753f'); B(metal()).add(tr(cbox(13, 7, 6, 1.4) if k != 1 else prism(Polygon([(-4, -4), (12, -9), (14, 7), (-4, 4)]), 0, 3, .8), u, v-17, gz(u, v)+1), '#6a727c')
    X, Y = pts_in(unary_union([circle(1080, 520, 34), circle(1050, 505, 26)]), 40); [B(soil()).add(tr(rock(RNG.uniform(1.2, 3), .6), a, b, gz(a, b)), pick(['#2a2220', '#453a34'])) for a, b in zip(X, Y)]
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
            [slab(unary_union([LineString([(-10+(q % 2)*20+a*.86, -15+(q//2)*25+b*.95) for a, b in L]).buffer(1.5, cap_style=2, join_style=2) for L in FUTHARK[(k*4+q)*5 % 24]]), 6.6, 8, '#8fdcff', glow(1.6), .1) for q in range(4)]
        inclina(runa, x, y, z+26, .85); solcaja(x, y, 46, 26); luz(x, y, 52, '120,210,255', .3)
    # herrería, secadero de pescado, leñera y carro
    x, y = 560, 640-300; x, y = 480, 300; B(wood()).add(tr(cbox(120, 90, 4, 1), x, y, 66), '#6a4a30') if False else None
    for i in range(4): B(wood(), True).add(tube([(520+i*0, 0, 0), (520, 0, 1)], .1, 3), '#000') if False else None
    B(stone()).add(tr(cbox(58, 46, 34, 5), 1080, 480, gz(1080, 480)), '#6f6a64'); solcaja(1080, 480, 58, 46); luz(1080, 480, 120, '255,130,50', .4); B(metal()).add(tr(cbox(34, 13, 9, 3), 1040, 536, 18), '#5a626c'); B(wood(), True).add(tr(cyl(13, 18, 14, 1.5), 1040, 536), '#6b4526'); sol(1040, 536, 16)
    for q in range(3):
        px, py = 1010+q*74, 1330; [B(wood(), True).add(tube([(px, py+s*46, 0), (px, py, 62)], 3, 7), '#7a5c3c') for s in (-1, 1)]; sol(px, py+40, 9); sol(px, py-40, 9)
    B(wood(), True).add(tube([(1000, 1330, 61), (1168, 1330, 61)], 3, 7), '#8a6a48'); [B(gloss(), True).add(tr((ball(1, 10)[0]*np.array([3, 5, 15]), ball(1, 10)[1]), 1012+i*12.6, 1330+(i % 2)*8-4, 42), pick(['#a8b4bc', '#c8a48a', '#8a98a4'])) for i in range(12)]
    [B(wood(), True).add(tube([(110+j*6, 1240+i*12-j*0, 7+j*11), (180+j*2, 1240+i*12, 7+j*11)], 6, 9), pick(['#a9753f', '#94642f', '#b98448'])) for j in range(3) for i in range(7-j*2)]; solcaja(146, 1276, 76, 86)
    for x, y in ((1020, 1130), (1046, 1150), (1016, 1162), (620, 470), (594, 486), (360, 700)): barril(x, y)
    for x, y in ((1100, 1030), (1112, 1070), (420, 800)): caja(x, y, 32, RNG.uniform(0, 1))
    for x, y, r in ((620, 1080, .2), (1010, 640, 1.2), (450, 900, 2)): inclina(lambda: vi_escudo(0, 0, 20, '#b8322a', '#f0e6cc'), x, y, gz(x, y)+8, .5); sol(x, y, 12)
    zona = sbox(30, 30, 1180, 1560).difference(unary_union([circle(C, C, 320), sbox(520, 60, 1080, 430), circle(280, 560, 170), circle(250, 1040, 170), circle(480, 1340, 200), circle(146, 1276, 90), sbox(960, 1240, 1200, 1420), circle(1080, 480, 130)]+[q.buffer(30) for q in M.CAM]+[M.hoyos[0].buffer(50)])); P_ = dispersa(zona, 19, 116, 22); [copa(x, y, RNG.uniform(60, 86), 'n' if i % 3 else 'v', i % 3) for i, (x, y) in enumerate(P_)]; [c.__setitem__(slice(None), ['n' if v == 'v' else v for v in c]) for c in DATA['copa'] if isinstance(c, list)]; rocas([(x, y, RNG.uniform(9, 22)) for x, y in dispersa(zona, 26, 80, 23) if libre_(x, y, 30)], ['#6f7680', '#7f868f', '#5f6670'])
# ---------------------------------------------------------------- 4 · medieval
ST = ['#9a958a', '#8b867b', '#aaa598', '#7d786e']
MEB = [(262, 800, 172, 118), (250, 1322, 190, 66), (1210, 236, 150, 84), (1330, 620, 118, 66)]   # donde el empedrado se ha perdido: patio de los carros, puerta del establo, taller de asedio y mercado
def me_tierra(X, Y):   # 0 empedrado … 1 tierra pisada
    X, Y = np.asarray(X, float), np.asarray(Y, float); n = fnoise(X, Y, .017, 311, 3)*.3+fnoise(X, Y, .06, 312, 2)*.12; o = np.zeros(np.shape(X))
    for x, y, a, b in MEB: o = np.maximum(o, sm((1.1-np.hypot((X-x)/a, (Y-y)/b)+n)/.3))
    return o
def me_suelo():   # patio empedrado con años encima: paños de otra piedra, juntas con musgo, rodales de tierra y dos avenidas de losas con azulejos heráldicos
    Z = sbox(-20, -20, 1620, 1620); AV = unary_union([sbox(742, 40, 858, 1560), sbox(1000, 742, 1560, 858)]).difference(circle(C, C, 238)).difference(circle(800, 1210, 46))
    def cf(X, Y, Z_):
        n = sm(.5+1.2*fnoise(X, Y, .009, 313, 3))[..., None]; c = lin('#5d5a3a')*(1-n)+lin('#6e5c40')*n; q = me_tierra(X, Y)[..., None]; k = sm(.5+1.2*fnoise(X, Y, .03, 314, 3))[..., None]; b = lin('#8a6c48')*(1-k)+lin('#a4865c')*k; return c*(1-q)+b*q
    terrain(-20, -20, 1620, 1620, 6, lambda X, Y: -4.6+1.6*me_tierra(X, Y)+.6*fnoise(X, Y, .03, 315, 2)*me_tierra(X, Y), cf, mat('suelo', .9, noise=.14, nscale=3, bump=.35, bscale=16, ao=.35))
    AZ = [(800, y) for y in (150, 260, 375, 480, 1090, 1340, 1450)]+[(x, 800) for x in (1100, 1215, 1330)]; ZA = unary_union([sbox(x-29, y-29, x+29, y+29) for x, y in AZ])
    ashlar(AV.difference(ZA), 38.6, 46, 84, -6, 8, ['#c4b492', '#b4a27e', '#d0c2a2', '#a89674']); [curb(p.buffer(9, join_style=2).difference(circle(C, C, 236)), 9, -5, 9, ST, L=36) for p in polys(AV) if p.area > 4000]
    pet = [LineString(cur([(s*3, 5), (s*7, -7), (s*14, -11), (s*18, -4), (s*14, 1)], 5)).buffer(3) for s in (-1, 1)]; pie = [LineString(cur([(s*2, 8), (s*6, 15), (s*12, 15)], 5)).buffer(2.4) for s in (-1, 1)]
    fl = unary_union([Polygon(cur([(0, -21), (6.5, -9), (4, 5), (-4, 5), (-6.5, -9)], 5)).buffer(0), Polygon([(-3.4, 8), (3.4, 8), (0, 20)]), sbox(-10, 4, 10, 8.4)]+pet+pie)
    co = unary_union([Polygon([(-18, 12), (-20, -10), (-9, 0), (0, -17), (9, 0), (20, -10), (18, 12)])]+[circle(x, y, 3, 10) for x, y in ((-20, -12), (0, -19), (20, -12))]); to = Polygon([(-13, 18), (-13, -6), (-17, -6), (-17, -18), (-10, -18), (-10, -12), (-4, -12), (-4, -18), (4, -18), (4, -12), (10, -12), (10, -18), (17, -18), (17, -6), (13, -6), (13, 18), (5, 18), (5, 6), (-5, 6), (-5, 18)]); cz = unary_union([sbox(-4, -19, 4, 19), sbox(-19, -4, 19, 4)]+[Polygon([(x*19-y*8, y*19-x*8), (x*19+y*8, y*19+x*8), (x*12, y*12)]) for x, y in ((1, 0), (-1, 0), (0, 1), (0, -1))]).buffer(0)
    for i, (x, y) in enumerate(AZ):   # azulejo: marco dorado, campo de color y el mueble del escudo
        c1, c2 = [('#9c3228', '#f0cc6a'), ('#2f4f86', '#f0e6cc')][i % 2]; slab(sbox(x-28, y-28, x+28, y+28), -6, 1.4, '#d8a83e', gloss(), 1); slab(sbox(x-24.5, y-24.5, x+24.5, y+24.5), 1, 2.2, c1, gloss(), .5); slab(affinity.translate([fl, co, to, cz][i % 4], x, y), 2, 3.4, c2, gloss(), .4)
    J = [rrect(980, 1010, 1400, 1400, 40), rrect(200, 210, 560, 560, 40)]; hue = unary_union(J+[circle(C, C, 236)]); R = sbox(40, 40, 1560, 1560).difference(hue).difference(AV.buffer(9, join_style=2)); R = R.difference(circle(262, 1434, 75)); shapely.prepare(R)
    P = []; s = 37
    for k, y in enumerate(np.arange(0, 1620, s*.87)): P += [(x+(k % 2)*s/2+RNG.uniform(-.27, .27)*s, y+RNG.uniform(-.27, .27)*s) for x in np.arange(0, 1620, s)]
    v = Voronoi(P); G = [[], [], []]
    for r in v.regions:
        if not r or -1 in r: continue
        q = Polygon(v.vertices[r])
        if q.area > s*s*4: continue
        x, y = q.centroid.x, q.centroid.y; e = float(me_tierra(x, y))
        if e > .75 or RNG.random() < e*.9 or RNG.random() < .012: continue
        n = float(fnoise(np.array([x]), np.array([y]), .0065, 316, 2)[0])+RNG.uniform(-.1, .1); G[0 if n > .12 else 1 if n > -.14 else 2].append(q)
    for g, c in zip(G, (['#a89a82', '#978a72', '#b6a990', '#8c8069'], ['#8a8478', '#79746a', '#99937f', '#8f8a80'], ['#74767a', '#666a70', '#82858a', '#5c6066'])): stones(g, R, -6, 7, c, 1.9, 2.2)
    for j in J: curb(j, 11, -3, 9, ST); lawn(j.buffer(-9), 1, .08, ('#4c7f38', '#6f9f47', '#3a6a34'), (5, 10))
    h0 = M.hf; M.hf = lambda X, Y: np.full(np.shape(X), -5.4); X, Y = pts_in(R, 5200); k = (fnoise(X, Y, .007, 317, 3) > .2) & (me_tierra(X, Y) < .2); mu = unary_union([Point(a, b).buffer(13, 4) for a, b in zip(X[k], Y[k])]).intersection(R)
    briznas(mu, .13, ('#4a6a2c', '#7f9a42', '#94a850'), (6, 9), 2.4); briznas(unary_union([p.buffer(16) for p in J+[sbox(80, 80, 1520, 1520)]]).difference(unary_union([p.buffer(1) for p in J]+[sbox(92, 92, 1508, 1508)])).intersection(R), .1, ('#3f6a2c', '#7a9a42', '#9ab050'), (8, 13), 2.6); M.hf = h0   # musgo en las juntas y hierba al pie de los muros
def me_vida():   # lo que hace vivido el patio: charcos, paja, huellas de herradura, alfombras de mercader, pertrechos de asedio y un gran escudo en mosaico
    st = stone(); wd = wood(); mt = metal(); cl = cloth(); gl = gloss(); W = ['#a9753f', '#94642f', '#b98448']
    # (los charcos se componen después sobre la foto: charcos.py)
    [sol(x, 1354+d, 17) for x in (128, 318) for d in (-14, 22)]   # los dos caballos del establo los pinta el juego (monturas.webp)
    def paja(reg, n, z=2.8): X, Y = pts_in(reg, n); [B(leaf()).add(tr(cbox(RNG.uniform(8, 17), 1.4, 1.2, .2), a, b, z+RNG.uniform(0, 1.6), rot=RNG.uniform(0, 3)), pick(['#e8c45a', '#d0a63e', '#f4dc86'])) for a, b in zip(X, Y)]
    paja(irreg(affinity.scale(circle(255, 800, 1, 30), 140, 96), -12, 14, 61, 26, 6), 420); paja(sbox(96, 1262, 400, 1300), 260); paja(circle(560, 1196, 56), 90)
    for L in ([(96, 650), (180, 760), (300, 860), (420, 930), (520, 990)], [(120, 1290), (260, 1330), (400, 1330), (560, 1300), (700, 1290)]):   # huellas de caballo
        g = suave(LineString(L)); n = int(g.length/17)
        for i in range(n): p, q = g.interpolate(i*17), g.interpolate(min(i*17+2, g.length)); a = math.atan2(q.y-p.y, q.x-p.x); s = 6 if i % 2 else -6; B(soil()).add(tr(prism(sector(0, 0, 3, 5.4, .7, TAU-.7, 14), 0, 1.4, .3), p.x-math.sin(a)*s, p.y+math.cos(a)*s, 1.4, rot=a+math.pi), '#4a3826')
    # taller de asedio: tablones, virutas, bolas de piedra y el blanco pintado
    for i in range(5): B(wd).add(tr(cbox(118, 13, 6, 1), 1390+RNG.uniform(-6, 6), 158+i*14.6, 0, rot=RNG.uniform(-.03, .03)), pick(W))
    for i in range(3): B(wd).add(tr(cbox(112, 13, 6, 1), 1392+RNG.uniform(-8, 8), 166+i*15, 6, rot=RNG.uniform(-.08, .08)), pick(W))
    X, Y = pts_in(circle(1250, 300, 70), 130); [B(wd).add(tr(cbox(RNG.uniform(4, 10), 2.6, 1, .2), a, b, 1.6, rot=RNG.uniform(0, 3)), pick(['#e0b878', '#c99b60', '#f0d0a0'])) for a, b in zip(X, Y)]
    for a, b in ((1086, 190), (1104, 206), (1080, 214), (1130, 300)): B(st, True).add(tr(rock(9, .92), a, b, 5), pick(ST))
    lona = irreg(affinity.rotate(sbox(916, 106, 1004, 194), 12), -3, 2, 91, 18, 3); slab(lona, .4, 2, '#d6c6a0', cl, .3); slab(unary_union([affinity.rotate(sbox(952, 114, 968, 186), a, origin=(960, 150)) for a in (57, -33)]), 1.8, 2.8, '#a8382f', cl, .2); [B(wd, True).add(tr(cyl(3, 9, 8, .6), a, b), '#7a5c3c') for a, b in ((926, 100), (1010, 116), (994, 200), (910, 184))]   # lona con un aspa: ahí apunta la catapulta
    [B(st, True).add(tr(rock(RNG.uniform(4, 9), .7), 960+RNG.gauss(0, 26), 150+RNG.gauss(0, 22), 4), pick(ST)) for _ in range(11)]
    # mercaderes: alfombras con espadas, cacharros, telas y especias
    def alf(x, y, r, c, c2, f):
        def en(): rug(rrect(-46, -30, 46, 30, 3), 1.4, c, c2); [B(cl).add(tr(cbox(7, 1.4, 1, .2), s*49, -27+k*6, 1.6), '#e8dcc0') for s in (-1, 1) for k in range(10)]; f()
        grupo(en, x, y, 0, r)
    def espadas():
        for k in range(5): B(mt).add(prism(Polygon([(-24, -2), (14, -2), (20, 0), (14, 2), (-24, 2)]).buffer(0), 3, 5, .5), '#c8d0d8') if False else grupo(lambda: (B(mt).add(prism(Polygon([(-16, -2.2), (20, -2.2), (28, 0), (20, 2.2), (-16, 2.2)]), 3, 5.4, .8), '#d0d8e0'), B(gold()).add(tr(cbox(3, 13, 3, .8), -17, 0, 3), '#d8a83e'), B(wd, True).add(tube([(-18, 0, 4.4), (-28, 0, 4.4)], 1.7, 7), '#5a3424'), B(gold(), True).add(tr(ball(2.6, 10), -30, 0, 4.4), '#d8a83e')), -28+k*14, 0, 0, math.pi/2+(k-2)*.03, .84)
    def cacharros(): [pot(a, b, r, clay=c) for a, b, r, c in ((-30, -12, 9, '#b8623c'), (-10, 10, 11, '#4a7a8a'), (12, -12, 8, '#cf8a55'), (30, 8, 10, '#a5532f'), (-32, 15, 7, '#6a8a5a'), (32, -15, 7, '#d8a83e'))]
    def especias():
        for k, c in enumerate(['#c8372c', '#e8a02a', '#7a8a3a', '#8a4a2a', '#d8c84a', '#a83a5a']): a, b = -28+(k % 3)*28, -13+(k//3)*26; B(cl, True).add(tr(lathe([(9, 0), (11.4, 6), (10.6, 9), (8, 7)], 20), a, b, 1), '#d8c8a0'); B(soil(), True).add(tr((ball(1, 14)[0]*np.array([9, 9, 6]), ball(1, 14)[1]), a, b, 6), c)
    alf(1440, 556, .12, '#8a2f3a', '#e8c45a', espadas); alf(1220, 548, -.1, '#2f4f86', '#e8dcc0', cacharros); alf(1440, 690, -.08, '#3f6a4a', '#e8c45a', especias)
    [B(gl, True).add(tr(ball(5.6, 10), 1290+RNG.gauss(0, 42), 640+RNG.gauss(0, 18), 5), pick(['#c8372c', '#d8a22a', '#7aa83a'])) for _ in range(12)]
    # gran escudo en mosaico, abajo a la izquierda: águila de oro en campo de gules y azur
    x0, y0, R = 262, 1434, 64; ringstones(x0, y0, R, R+11, 26, -5, 8, ['#b8ae98', '#a89e88', '#c4bba6'], b=1.6); slab(circle(x0, y0, R, 60), -6, -.6, '#4a4238', st, .4)
    ala = lambda s: [LineString(cur([(s*7, -6), (s*15, -20), (s*27, -27), (s*39, -19)], 6)).buffer(4)]+[LineString([(s*a, b), (s*c, d)]).buffer(2.5) for a, b, c, d in ((15, -18, 14, 10), (23, -23, 25, 12), (31, -23, 35, 6), (38, -18, 44, -4))]
    dr = unary_union(ala(1)+ala(-1)+[affinity.scale(circle(0, 1, 7, 24), 1, 2), circle(0, -26, 7, 18), Polygon([(3, -32), (17, -25), (4, -21)]), Polygon([(-3, 12), (3, 12), (3, 44), (-3, 44)]), Polygon([(-3, 12), (2, 16), (-12, 40), (-18, 35)]), Polygon([(3, 12), (-2, 16), (12, 40), (18, 35)])]); bo = dr.buffer(3); shapely.prepare(dr); shapely.prepare(bo); T = 3.2
    for u in np.arange(-R, R, T):
        for w in np.arange(-R, R, T):
            d = math.hypot(u, w)
            if d > R-2.4: continue
            p = Point(u, w); c = '#2a2630' if R-13 < d < R-8.6 else '#d8a83e' if d > R-8.6 else '#ffd25e' if dr.contains(p) else '#241820' if bo.contains(p) else '#9c2f2a' if (u < 0) == (w < 0) else '#2f4f8a'; B(gl).add(tr(cbox(T-.6, T-.6, 3.4, .5), x0+u, y0+w, -1.4+RNG.uniform(-.3, .3)), jit(c, .09))
    # hierbas del boticario junto al huerto y lavanda bajo la valla
    for k in range(6):
        q = rrect(884, 1046+k*62, 944, 1098+k*62, 6); curb(q, 6, -1, 7, W, L=24, m=wd); slab(q.buffer(-5), -4, 3, '#4a3422', soil(), 1); X, Y = pts_in(q.buffer(-9), 26); h0 = M.hf; M.hf = lambda X, Y: np.full(np.shape(X), 3.); matas(X, Y, 11, [['#4a7a3a', '#6a9a48'], ['#7a9a6a', '#a8c08a'], ['#3a6a34', '#5a8a3a']][k % 3], [None, ['#b89ae0', '#8a6ac8'], ['#f4f0e0'], None, ['#f0c84a'], ['#e88ab0']][k], 9, 5); M.hf = h0
    q = rrect(1000, 1424, 1384, 1462, 8); curb(q, 7, -2, 8, ST, L=30); slab(q.buffer(-6), -4, 3, '#4a3422', soil(), 1); X, Y = pts_in(q.buffer(-8), 230); h0 = M.hf; M.hf = lambda X, Y: np.full(np.shape(X), 3.); matas(X, Y, 12, ['#6a8a5a', '#8aa878'], ['#9a7ad8', '#7a5ac0', '#b8a0ea'], 8, 7, alto=1.3); M.hf = h0
    co = unary_union([Polygon([(-18, 12), (-20, -10), (-9, 0), (0, -17), (9, 0), (20, -10), (18, 12)])]+[circle(x, y, 3, 10) for x, y in ((-20, -12), (0, -19), (20, -12))])
    # adarve: fardos de flechas, calderos, braseros apagados y reposteros colgando hacia el patio
    for x, y, r in ((300, 46, 0), (520, 46, 0), (1120, 46, 0), (1330, 46, 0), (360, 1554, 0), (1180, 1554, 0), (46, 420, 1), (46, 1010, 1), (1554, 500, 1), (1554, 1190, 1)):
        c1, c2 = ('#a8382f', '#e8b84a') if (x+y) % 40 else ('#3f5a86', '#e8e0cc')
        def rep(): slab(sbox(-22, -20, 22, 38), 86, 88, c1, cl, .4); slab(unary_union([sbox(-22, -20, 22, -15), sbox(-22, 33, 22, 38)]), 87.8, 88.8, c2, cl, .2); slab(affinity.translate(affinity.scale(co, .72, .72), 0, 10), 87.8, 89, c2, cl, .2)
        grupo(rep, x, y, 0, 0 if y < 100 else math.pi if y > 1500 else -math.pi/2 if x < 100 else math.pi/2)
    for x, y in ((420, 40), (1240, 40), (540, 1558), (1300, 1558)): barrel(x, y, 12, 22, 84); [B(wd, True).add(tube([(x+24+k*3.2, y-14, 90), (x+24+k*3.2+RNG.uniform(-2, 2), y+14, 90)], 1.1, 5), '#e0c890') for k in range(6)]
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
    can6 = can.buffer(6, join_style=2); libre = lambda r: r.difference(can6).difference(hue)
    cer = lambda: mat('ceramica', .16, metal=.05, noise=.05, nscale=3, coat=.6, ao=.5)
    def pon(m, reg, z0, z1, c, b=1.6, mn=60): [B(m).add(prism(Polygon(g.exterior), z0, z1, b), c) for g in polys(reg) if g.area > mn]
    def hexs(reg, h, cols, m, z=0, k=.04, sep=1.5, sd=0):   # placas hexagonales recortadas a la zona, con el tono a rodales
        shapely.prepare(reg); x0, y0, x1, y1 = reg.bounds
        for a in range(int((x1-x0)/(h*math.sqrt(3)))+3):
            for b in range(int((y1-y0)/(h*1.5))+3):
                x, y = x0+(a+.5*(b % 2))*h*math.sqrt(3), y0+b*h*1.5; H = Polygon([pol(q*TAU/6+TAU/12, h-sep, x, y) for q in range(6)])
                if reg.intersects(H): v = float(fnoise(np.array([x]), np.array([y]), .005, 141+sd, 2)[0]); pon(m, H if reg.contains(H) else H.intersection(reg), -8, z, jit(cols[int(max(0, min(len(cols)-1, len(cols)*(.5+v*.8+RNG.uniform(-.14, .14)))))], k), 1.8)
    todo = sbox(-20, -20, 1620, 1620); anillo = circle(C, C, 508, 100); via = unary_union([rrect(545, 84, 1700, 220, 30), rrect(-100, 1390, 1095, 1512, 30)])
    parq = unary_union([irreg(rrect(-60, -60, 402, 536, 90), -12, 14, 4, 60, 9), irreg(rrect(1204, 1066, 1660, 1660, 90), -12, 14, 5, 60, 9)]); nuc = circle(1330, 280, 214, 80).difference(via); serv = rrect(84, 1056, 486, 1372, 22).difference(circle(C, C, 516, 100)); caps = unary_union([rrect(1366, 556, 1570, 784, 40), rrect(56, 676, 250, 924, 40)])
    resto = todo.difference(unary_union([anillo, via.buffer(5), parq.buffer(9), nuc.buffer(5), serv.buffer(5), caps.buffer(5)]))
    hexs(libre(resto), 44, ['#3f4d62', '#4b5a70', '#59697f', '#68798f'], fu_panel())
    for r0, r1, n, cs in ((280, 334, 40, ['#a7b6c8', '#b6c3d2']), (337, 402, 40, ['#8c9cb2', '#98a8bc']), (405, 455, 60, ['#a7b6c8', '#b6c3d2']), (458, 506, 60, ['#5b6b82', '#66778e'])):   # plaza de cerámica clara alrededor del reloj
        for k in range(n):
            if r0 == 337 and k % 5 == 0: continue
            pon(cer(), libre(sector(C, C, r0, r1-2, k*TAU/n+1.2/r0, (k+1)*TAU/n-1.2/r0, 8)), -8, .4, jit(cs[k % 2], .035))
    for k in range(0, 40, 5):   # rendijas con luz y jardinera a ras entre las placas
        g = libre(sector(C, C, 341, 398, k*TAU/40+.012, (k+1)*TAU/40-.012, 8)); pon(soil(), g, -8, -1.4, '#1d2a2c', .4); briznas(g.buffer(-3), .05, ('#1f7a72', '#46c8a8', '#a8ffe0'), (6, 14), 2.4); X, Y = pts_in(g.buffer(-5), 9); [B(glow(3.2), True).add(tr(ball(2.2, 8), x, y, 8), RNG.choice(['#ff8ae0', '#8affea', '#ffe08a'])) for x, y in zip(X, Y)]
    slab(libre(circle(C, C, 336.4, 100).difference(circle(C, C, 334.6, 100))), -4, .9, '#5af0ff', glow(1.8), .1); slab(libre(circle(C, C, 457, 100).difference(circle(C, C, 455.4, 100))), -4, .9, '#5af0ff', glow(1.2), .1)
    # vías de los coches: asfalto liso, bordes de luz, flechas y raya discontinua
    V_ = via.intersection(todo); pon(mat('asfalto', .22, metal=.2, noise=.1, nscale=3, coat=.55, ao=.4), libre(V_), -8, -.6, '#222c3c', 1); slab(libre(V_.buffer(4).difference(V_)), -6, 2, '#8fa0b6', fu_panel(), .8)
    for y, dr, x0, x1 in ((152, 1, 570, 1600), (1451, -1, 0, 1070)):
        [linea([(x, y), (x+38, y)], 4, '#ffd24a', 1.8, .6) for x in range(x0, x1-30, 84) if not (890 < x < 990 if y < 500 else 310 < x < 420)]; [pon(glow(1.5), Polygon([(x-s*12, y+d-13), (x+s*2, y+d-13), (x+s*16, y+d), (x+s*2, y+d+13), (x-s*12, y+d+13), (x+s*2, y+d)]), -.6, .5, '#4adcf0', .1, 4) for x in range(x0+60, x1, 210) for d, s in ((-29, dr), (29, -dr))]
        for yy in (y-62, y+62) if y < 500 else (y-53, y+53): [linea([(x, yy), (x+70, yy)], 3, '#28e0f0', 2, .8) for x in range(x0+4, x1-60, 92)]
    # núcleo: placas en corona, franja de peligro y conductos que salen encendidos
    for r0, r1, n in ((134, 172, 24), (175, 212, 30)): [pon(fu_panel(), sector(1330, 280, r0, r1-2, k*TAU/n+.009, (k+1)*TAU/n-.009, 6).intersection(nuc), -8, .2, jit(['#4a4468', '#574f78'][k % 2], .04)) for k in range(n)]
    [pon(lac(), sector(1330, 280, 128, 134, k*TAU/48, (k+1)*TAU/48, 4), -4, 1.4, ['#ffc83a', '#1a1c26'][k % 2], .3, 4) for k in range(48)]
    for a in (1.2, 1.75, 2.35, 2.9): L = LineString([pol(a, 136, 1330, 280), pol(a, 206, 1330, 280)]); pon(fu_panel(), L.buffer(9, cap_style=2), 0, 3, '#7c74a8', 1); linea(list(L.coords), 5, '#b07aff', 3, 3.8)
    # sala de servidores: rejilla, y los cables de luz corren por debajo
    slab(serv, -9, -7, '#0b1620', fu_panel())
    for k in range(9): y = 1070+k*36; Q = suave(LineString([(88, y), (180, y+RNG.uniform(-16, 16)), (290, y+RNG.uniform(-16, 16)), (390, y+RNG.uniform(-16, 16)), (482, y)])); B(glow(2.6), True).add(tube([(a, b, -5) for a, b in Q.coords], 2.2, 6), RNG.choice(['#28e0f0', '#58ff9a', '#ff5ac8', '#ffd24a'])) if k > 2 else None
    [pon(fu_panel(), sbox(80, y-1.7, 490, y+1.7).intersection(serv), -4, 0, '#5c6d84', .5, 4) for y in range(1062, 1372, 13)]; [pon(fu_panel(), sbox(x-2, 1050, x+2, 1380).intersection(serv), -4, 1, '#6c7e96', .5, 4) for x in (88, 176, 268, 360, 452, 482)]; slab(serv.buffer(5).difference(serv), -6, 2, '#8fa0b6', fu_panel(), .8)
    # rincón de las cápsulas: moqueta cálida con cenefa
    for g in polys(caps): slab(g, -8, .4, '#7c4a56', cloth(), 1); slab(g.buffer(-10).difference(g.buffer(-14)), 0, 1.1, '#f0b878', cloth(), .2); slab(g.buffer(5).difference(g), -6, 2, '#b6c3d2', cer(), .8); [slab(circle(x, y, 9, 20), 0, 1.1, '#96606a', cloth(), .2) for x, y in dispersa(g.buffer(-28), 14, 42, 8)]
    # parques bajo las cúpulas: césped que brilla, sendero de discos claros y flores de luz
    for m_, (g, (x0, y0), S_) in enumerate(((polys(parq.intersection(todo))[0], (230, 260), [(400, 60), (300, 90), (96, 120), (60, 260), (90, 400), (230, 440), (400, 452)]), (polys(parq.intersection(todo))[1], (1380, 1330), [(1210, 1130), (1350, 1140), (1520, 1180), (1552, 1330), (1520, 1480), (1370, 1520), (1210, 1540)]))):
        g = libre(g); L = suave(LineString(S_)); slab(g, -8, -.8, '#16302f', soil(), .6); slab(g.buffer(9).difference(g).intersection(todo).difference(can6), -6, 5, '#b6c3d2', cer(), 1.8); d = 22; n = int(L.length/46); disc = [L.interpolate((k+.5)*L.length/n) for k in range(n)]
        [(B(cer(), True).add(tr(cyl(19, 5, 36, 1.6), p.x, p.y, -3.4), pick(['#b6c3d2', '#a7b6c8'], .02)), slab(circle(p.x, p.y, 14.4, 30).difference(circle(p.x, p.y, 12.8, 30)), 0, 2, '#6affea', glow(1.4), .1)) for p in disc]
        R = g.buffer(-4).difference(unary_union([p.buffer(20) for p in disc]+[circle(x0, y0, 128 if m_ else 122)])); briznas(R, .05, ('#1f6a6c', '#3aa890', '#7ae8c0'), (6, 14), 2.6); X, Y = pts_in(R, 560); k = fnoise(X, Y, .014, 151, 2) > .05; matas(X[k], Y[k], 10, ['#2a5a8a', '#5a3a9a'], ['#ff9ae8', '#c8a8ff', '#a8fff0'], 7, 5)
        for x, y in dispersa(R.buffer(-12), 26, 52, 152+m_): B(leaf(), True).add(tube([(x, y, 0), (x+3, y+2, 15)], 1.4, 6, .8), '#3aa890'); c = RNG.choice(['#ff7ad8', '#7affea', '#ffe07a']); B(glow(2.6), True).add(tr(ball(4.4, 12), x+3, y+2, 18), c); [B(leaf()).add(tr(tr(prism([(0, 0), (9, -4), (15, 0), (9, 4)], 0, 1, .2), tilt=('Y', -.4)), x+3, y+2, 13, rot=q*TAU/6), '#c8f8ff') for q in range(6)]
    for x, y in [q for q in dispersa(libre(resto).buffer(-46), 12, 190, 33) if math.hypot(q[0]-1484, q[1]-880) > 90]: B(fu_panel()).add(prism(rrect(x-22, y-22, x+22, y+22, 8), 0, 1.8, 1), '#8496ac'); [B(metal(), True).add(tr(cyl(2.2, 2.6, 8, .5), x+a*16, y+b*16), '#c8d4e2') for a in (-1, 1) for b in (-1, 1)]; [B(fu_panel()).add(tr(cbox(26, 2.6, 1, .3), x, y-9+k*6, 1.4), '#4a5a70') for k in range(4)]
    M.PQ = unary_union([parq.buffer(12), serv.buffer(8)]); pool(can, -5, water('canal', '#04334f', '#1b8fb4', '#a8f4ff', 3.4, .3), 26); slab(can.buffer(-4.5, join_style=2).difference(can.buffer(-6.7, join_style=2)), -5, -3.4, '#7af0ff', glow(1.9), .1); [curb(p.buffer(6, join_style=2), 6, -4, 7, ['#8a98ac', '#7a889c'], L=60, m=fu_panel()) for p in polys(can)]; poza(can.buffer(-4), 'gaseosa'); [linea([(0, y), (1600, y)], 4, '#ff5ac8', 3) for y in ()]
    for r, c in ((262, '#28e0f0'), (520, '#ff4ab8')): [slab(sector(C, C, r, r+5, a, a+1.25, 30).difference(unary_union([can.buffer(12), M.PQ])), 0, 3, c, glow(3.4), .2) for a in np.linspace(0, TAU, 5)[:-1]+.16]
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
def f_P(pts, z0, z1, col, m, b=1.5): B(m).add(tr(prism(pts, 0, z1-z0, b), 0, 0, z0), col)
def f_C(x, y, z, w, d, h, col, m, b=1.5, rot=0): B(m).add(tr(cbox(w, d, h, b), x, y, z, rot=rot), col)
def f_E(x, y, z, a, b, c, col, m): q = ball(1, 24); B(m, True).add((q[0]*np.array([a, b, c])+np.array([x, y, z]), q[1]), col)
def f_T(pts, r, col, m, r1=None): B(m, True).add(tube(pts, r, 10, r1 or r), col)
def fu_casco(L, W, H, z0, col, m, ancho, alto, nu=44, nv=26, e=2.6, x0=0):   # casco liso: ancho(u) y alto(u) mandan en la silueta; la sección es una superelipse
    u = np.linspace(-1, 1, nu); a = np.linspace(0, math.pi, nv); V = []
    for q in u:
        w, h = max(.4, W*ancho(q)), max(.3, H*alto(q)); V += [(x0+q*L, w*np.sign(math.cos(b))*abs(math.cos(b))**(2/e), z0+h*abs(math.sin(b))**(2/e)) for b in a]
    F = [[k*nv+i, (k+1)*nv+i, (k+1)*nv+i+1, k*nv+i+1] for k in range(nu-1) for i in range(nv-1)]; B(m, True).add((np.array(V), [f[::-1] for f in F]), col)
def fu_coche(x, y, r, c, raya='#f4f7fb'):   # aerodeslizador: carrocería continua, cabina de cristal, faros de rendija y cuatro toberas
    def en():
        gl = mat('chapa', .16, metal=.25, noise=.02, coat=1, ao=.45); os = mat('chapaos', .3, metal=.4, noise=.04, coat=.5)
        an = lambda u: (1-max(0, u-.1)**2.4*.62)*(1-max(0, -u-.35)**2*.3)*min(1, ((1.004-abs(u))*7))**.42; al = lambda u: (.52+.48*math.exp(-((u+.12)/.52)**2))*min(1, (1.004-abs(u))*6)**.5
        f_P([(-64, -36), (52, -36), (74, -20), (78, 0), (74, 20), (52, 36), (-64, 36)], 5, 11, '#1b2230', os, 2)
        for q in (-43, 41):
            for s in (-1, 1): B(os, True).add(tr(cyl(16, 9, 30, 2.5), q, s*31, 5), '#2a3346'); B(metal(), True).add(tr(torus(12, 2.2, 30, 8), q, s*31, 14), '#c4ccd8'); B(glow(3.2), True).add(tr(cyl(8.6, 1.4, 26, .4), q, s*31, 13), '#3ae4ff'); [B(os).add(tr(cbox(17, 1.8, 1.6, .4), q, s*31, 14.6, rot=k*math.pi/3), '#1b2230') for k in range(3)]
        fu_casco(77, 33, 24, 9, c, gl, an, al); 
        for s in (-1, 1): f_P([(-58, s*20), (-8, s*22), (6, s*27), (-6, s*30), (-56, s*28)], 17, 24, jit(c, .02), gl, 3); f_P([(-2, s*25), (9, s*22), (12, s*26), (2, s*29)], 18, 24.4, '#141a26', os, 1)   # hombros y tomas de aire
        fu_casco(38, 20, 17, 24, '#16283e', mat('luna', .05, metal=.1, noise=.01, coat=1, ao=.2), lambda u: (1-max(0, u)**2*.34)*min(1, (1.004-abs(u))*4)**.5, lambda u: min(1, (1.004-abs(u))*3.2)**.6, x0=-6, e=2.2)
        f_T([(-42, 0, 38.6), (-24, 0, 41.4), (-6, 0, 41.8), (12, 0, 40), (24, 0, 35)], 1.5, c, gl); [f_T([(-6+q, s*19*math.cos(0), 30), (-6+q, s*12, 38), (-6+q, 0, 41.6)], 1.3, c, gl) for q in (-14,) for s in (-1, 1)]
        for s in (-1, 1): f_T([(36, s*4.6, 30), (56, s*4.2, 27), (70, s*3.4, 22)], 1.7, raya, gl); f_T([(-46, s*4.6, 32), (-60, s*4.6, 29), (-72, s*4.4, 23)], 1.7, raya, gl); f_T([(60, s*22, 18.5), (68, s*17, 19.5), (74, s*10, 19.5)], 2.1, '#f2fdff', glow(6)); f_T([(-75, s*4, 20), (-74.5, s*14, 20), (-71, s*23, 18.6)], 2, '#ff2f55', glow(5.5)); f_T([(-30, s*32, 15), (10, s*33, 15), (30, s*31, 15)], .9, '#3ae4ff', glow(3))
        f_P([(-71, -25), (-62, -25), (-60, 25), (-69, 25)], 27, 30, '#1b2230', os, 1); [f_T([(-65, s*15, 20), (-65, s*15, 28)], 1.6, '#1b2230', os) for s in (-1, 1)]
    grupo(en, x, y, 0, r); solcaja(x, y, 150, 70, r, 0); luz(x, y, 90, '90,230,255', .1); [luz(x+math.cos(r)*(118)-math.sin(r)*s*18, y+math.sin(r)*118+math.cos(r)*s*18, 46, '226,246,255', .16) for s in (-1, 1)]
def fu_vida():   # vida de calle: puesto de fideos, plataforma de drones, motos, máquinas de bebidas y pasos de peatones
    seed(733); pa = fu_panel(); gl = gloss(); wd = wood(); cl = cloth(); os = '#262f42'
    # pasos de peatones de luz y flechas de cruce
    for x0, y0, y1 in ((905, 98, 206), (330, 1404, 1498)): [slab(sbox(x0+k*17, y0, x0+k*17+9, y1), -.6, .5, '#d8f4ff', glow(1.3), .1) for k in range(5)]
    # puesto de fideos con toldo a rayas, barra, taburetes, farolillos y rótulo
    def puesto():
        f_C(0, 0, 0, 132, 62, 30, os, pa, 3); f_C(0, 20, 30, 126, 18, 4, '#a8733f', wd, 1); [f_C(-52+k*11.6, -13, 46, 11.2, 40, 3, '#e8364e' if k % 2 else '#f6ead2', cl, 1) for k in range(10)]; f_T([(-60, -33, 46), (60, -33, 46)], 2.6, '#c4ccd8', metal()); f_T([(-58, 7, 47), (58, 7, 47)], 1.6, '#ff4ab8', glow(3.4))
        for k in range(4): q = -45+k*30; B(gl, True).add(tr(lathe([(3, 0), (8, 5), (8.6, 7), (7.4, 6.4), (6.6, 5.6)], 24), q, 21, 34), ('#e8364e', '#2f6fb0')[k % 2]); f_E(q, 21, 39, 6.4, 6.4, 1.6, '#f0c060', gl); [f_T([(q+RNG.uniform(-4, 4), 21+RNG.uniform(-4, 4), 41), (q+RNG.uniform(-4, 4), 21+RNG.uniform(-4, 4), 42), (q+RNG.uniform(-4, 4), 21+RNG.uniform(-4, 4), 41)], .7, '#ffe8a8', cl) for _ in range(5)]; f_T([(q+3, 16, 42), (q+13, 25, 44)], .7, '#5a3a22', wd); f_T([(q+5, 15, 42), (q+15, 24, 44)], .7, '#5a3a22', wd)
        for k in range(4): B(metal(), True).add(tr(cyl(9, 15, 24, 3), -45+k*30, 45, 0), '#c4ccd8'); B(cl, True).add(tr(cyl(8, 4, 24, 1.6), -45+k*30, 45, 14), '#e8364e')
        for s in (-1, 1): f_E(s*62, 20, 40, 7, 7, 8, '#ff8a3a', glow(2.6)); f_T([(s*62, 20, 46), (s*62, 20, 50)], 3, '#20242e', wd)
        f_C(0, -34, 50, 70, 13, 5, '#141a28', pa, 1.5)
    grupo(puesto, 1484, 858); words('FIDEOS', 1484, 824, 13, 55, 1.4, '#ff6ad0', NEG, emit=4); solcaja(1484, 858, 136, 74); luz(1484, 880, 130, '255,170,110', .2)
    # plataforma de drones: diana, paquetes y un dron cargando
    B(pa, True).add(tr(cyl(46, 5, 40, 2), 190, 990), '#59697f'); slab(circle(190, 990, 40).difference(circle(190, 990, 36.5)), 4, 5.8, '#ffd24a', glow(2), .2); words('D', 190, 991, 44, 5, .6, '#dfe8f4', NEG)
    def dron(): f_E(0, 0, 16, 13, 10, 7, '#e8edf4', gl); f_E(9, 0, 18, 4.4, 5, 3.6, '#16283e', gl); f_E(12.4, 0, 18, 1.4, 1.8, 1.4, '#ff3a5a', glow(4)); [(f_T([(sx*6, sy*5, 16), (sx*22, sy*20, 18)], 2, '#3a4558', pa), B(pa, True).add(tr(torus(11, 1.4, 26, 6), sx*22, sy*20, 19), '#c4ccd8'), f_C(sx*22, sy*20, 19, 19, 2.6, 1, '#20283a', pa, .3, .6*sx+sy), f_E(sx*22, sy*20, 20, 2.4, 2.4, 1.6, '#28e0f0', glow(3))) for sx in (-1, 1) for sy in (-1, 1)]
    grupo(dron, 190, 990, 4, -.5); [f_C(x, y, z, w, w*.8, h, c, cl, 1.4, a) or f_C(x, y, z+h, 3.4, w*.8, .7, '#e8d8a8', cl, .2, a) for x, y, z, w, h, c, a in ((262, 966, 0, 30, 20, '#b8864e', .2), (268, 1000, 0, 26, 18, '#c8965a', -.3), (264, 968, 20.5, 20, 13, '#a8763e', -.2))]; solcaja(264, 984, 36, 56)
    # máquinas de bebidas
    for k, c in enumerate(('#e8364e', '#2f7fd8')):
        x, y = 560+k*52, 1334; f_C(x, y, 0, 44, 30, 46, c, gl, 3); f_C(x, y-2, 46, 34, 16, 1.6, '#101826', pa, .4); [f_E(x-12+q*8, y-2, 48, 2.8, 2.8, 2.4, h, glow(1.7)) for q, h in enumerate(('#ff8a5a', '#8affc0', '#8ac8ff', '#ffe07a'))]; f_C(x, y+16, 8, 34, 2.4, 26, '#c8f4ff', glow(2.4), .5); solcaja(x, y, 44, 30); luz(x, y+34, 50, '180,236,255', .2)
    # dos motos flotantes en batería
    def moto(c): f_T([(-30, 0, 13), (-12, 0, 17), (12, 0, 16), (32, 0, 12)], 8, c, gl, 4); f_E(-9, 0, 24, 13, 6.4, 4, '#1c2230', cl); f_T([(16, -13, 23), (13, 0, 24), (16, 13, 23)], 1.8, '#c4ccd8', metal()); f_E(-32, 0, 12, 9, 10, 7, '#2a3346', pa); f_E(30, 0, 11, 8, 8, 6, '#2a3346', pa); f_T([(-39, -5, 13), (-39, 5, 13)], 1.8, '#ff2f55', glow(5)); f_E(37, 0, 13, 2.4, 3.4, 2.4, '#f2fdff', glow(6)); [f_T([(-26, s*8, 9), (24, s*7, 9)], 1.2, '#3ae4ff', glow(3)) for s in (-1, 1)]
    for k, c in enumerate(('#ffb42e', '#8a4ae0')): grupo(lambda: moto(c), 790+k*8, 1330+k*34, 0, .08); solcaja(790+k*8, 1330+k*34, 74, 22)
def fu_todo():
    [fu_torre(x, y, *(('#28e0f0', '90,230,255') if (x+y) % 800 else ('#ff5ac8', '255,110,210'))) for x, y in ((560, 380), (1040, 380), (560, 1220), (1040, 1220), (340, 800), (1260, 800))]
    fu_cupula(230, 260, 118, 0); fu_cupula(1380, 1330, 124, 1)
    # núcleo de energía (arriba a la derecha) y servidores (abajo a la izquierda)
    x, y = 1330, 280; ringstones(x, y, 92, 128, 16, 0, 10, ['#7a889c', '#8a98ac'], m=fu_panel(), gap=3); ringstones(x, y, 60, 88, 12, 0, 22, ['#5c6a7c', '#667588'], m=fu_panel(), gap=3); B(glow(3.4), True).add(tr(lathe([(30, 0), (40, 24), (30, 50), (12, 66), (.4, 70)], 36), x, y, 16), '#a05aff'); [B(metal(), True).add(tr(tr(torus(54, 4, 50, 8), tilt=('XY'[k], .5)), x, y, 48), '#c8d2e0') for k in (0, 1)]; [grupo(lambda: (B(fu_panel()).add(tr(cbox(46, 20, 34, 5), 0, 0), '#8a98ac'), B(glow(4)).add(tr(cbox(30, 3, 3, .5), 0, 0, 34), '#c89aff')), *pol(a, 104, x, y), 8, a) for a in np.linspace(0, TAU, 5)[:-1]+.78]; sol(x, y, 126); luz(x, y, 260, '180,110,255', .25); lamp(x, y, 90, '#a05aff', 34, 30); DATA['nucleo'] = [x, y]
    for i in range(4):
        for j in range(2): x, y = 130+i*92, 1130+j*170; B(fu_panel()).add(tr(cbox(54, 110, 62, 4), x, y), '#26323f'); [B(glow(4)).add(tr(cbox(4, 5, 1.4, .3), x-18+RNG.randint(0, 9)*4, y-46+k*7.4, 62), RNG.choice(['#28e0f0', '#58ff9a', '#ff5ac8', '#ffd24a'])) for k in range(13) for _ in range(2)]; [B(fu_panel()).add(tr(cbox(44, 2, 1.6, .4), x, y-49.7+k*7.4, 62), '#5c6a7c') for k in range(14)]; wall(x-27, y-55, 54, 110); luz(x, y, 80, '90,230,255', .2)
    fu_coche(738, 181, 0, '#dfe6ee', '#2f7fd8'); fu_coche(998, 1424, math.pi, '#ff7a2a'); fu_coche(585, 1480, 0, '#2f56e0')
    for x, y, r in ((1450, 620, 0), (1450, 720, 0), (150, 740, math.pi), (150, 860, math.pi)):   # cápsulas de descanso
        def cap(): B(fu_panel(), True).add(tr(cbox(112, 54, 20, 10), 0, 0), '#d8e2ee'); B(cloth(), True).add(tr(cbox(88, 36, 5, 4), 0, 0, 19), '#3a5a8a'); B(cloth(), True).add(tr(cbox(20, 30, 6, 4), 34, 0, 23), '#e8f0f8'); B(glass('#a8ecff', .01), True).add(tr((ball(1, 26, True)[0]*np.array([50, 23, 26]), ball(1, 26, True)[1]), 0, 0, 20), '#a8ecff'); B(glow(4)).add(tr(cbox(3, 36, 2, .4), -51, 0, 20), '#28e0f0')
        grupo(cap, x, y, 0, r); solcaja(x, y, 112, 54)
    for a in (.4, 1.2, 1.94, 2.74, 3.54, 4.34, 5.08, 5.88): x, y = pol(a, 372); grupo(lambda: (B(fu_panel(), True).add(tr(cbox(26, 54, 24, 6), 0, 0), '#8a98ac'), B(glow(2.6)).add(tr(tr(cbox(17, 44, 1.6, .5), tilt=('Y', .35)), 0, 0, 27), '#28e0f0')), x, y, 0, a); solcaja(x, y, 26, 54, a); luz(x, y, 60, '90,230,255', .15)
    for x, y in ((520, 60), (1080, 60), (1580, 956), (60, 960), (740, 1560), (1060, 1560) if False else (520, 1540)): B(fu_panel(), True).add(tr(lathe([(22, 0), (24, 14), (19, 18), (17, 14)], 28), x, y), '#d8e2ee'); bush(x, y, 20, 16, cols=('#1f5d5b', '#2f8a7a', '#58c8a0', '#a8f4d0'), leafs=5); sol(x, y, 24)
# ---------------------------------------------------------------- 6 · oeste
OEC = [(1, 180, 190), (1, 430, 150), (1, 1090, 170), (1, 1350, 180), (-1, 200, 160), (-1, 450, 170), (-1, 1080, 160), (-1, 1340, 180)]   # lado, centro y fondo de cada edificio
def oe_calle(X, Y):   # 1 en la calle mayor y en la travesía; 0 en el campo
    X, Y = np.asarray(X, float), np.asarray(Y, float); w = 14*fnoise(X, Y, .018, 171, 3); return np.maximum(sm((424+w-np.abs(X-C))/34), sm((86+w-np.abs(Y-C-8))/30))
def oe_suelo():
    def cf(X, Y, Z):
        n = (.5+.5*fnoise(X, Y, .006, 172, 3))[..., None]; k = sm(.5+1.2*fnoise(X, Y, .03, 173, 3))[..., None]; c = lin('#b5764a')*(1-n)+lin('#cf9660')*n; c = c*(1-k*.3)+lin('#9c6440')*k*.3   # campo: tierra roja
        a = oe_calle(X, Y)[..., None]; r = sm(.5+1.5*fnoise(X*2.4, Y*.34, .016, 174, 3))[..., None]; b = lin('#c8996a')*(1-r)+lin('#d9b384')*r; m = sm((fnoise(X, Y, .0085, 175, 3)-.22)/.2)[..., None]; b = b*(1-m*.42)+lin('#a87748')*m*.42   # calle: polvo claro peinado por las ruedas y manchas pisadas
        o = np.clip(1-np.abs(a-.4)/.4, 0, 1)*.34; c = c*(1-a)+b*a; return c*(1-o)+lin('#8f5c38')*o
    suelo(cf, 4); T = sbox(0, 0, 1600, 1600); q = np.arange(0, 1600, 10.); X, Y = np.meshgrid(q+5, q+5); m = (np.abs(X-C) > 446+44*fnoise(X, Y, .014, 177, 3)) & (np.abs(Y-C-8) > 108+40*fnoise(X, Y, .014, 178, 3)); fuera = shapely.union_all(shapely.box(X[m]-5, Y[m]-5, X[m]+5, Y[m]+5)).difference(unary_union([sbox(368, -10, 1232, 1610), sbox(-10, 716, 1610, 900)]+M.CAM)).buffer(-5).buffer(5)   # el campo entra y sale de la calle: antes la hierba se cortaba a escuadra
    fuera = fuera; casas = unary_union([sbox(C-s*560-96, y-d/2-10, C-s*560+96, y+d/2+10) for s, y, d in OEC]); R = fuera.difference(casas).difference(unary_union([circle(x, y, r) for x, y, r in ((1512, 1296, 50), (1512, 1370, 34), (82, 170, 66), (84, 432, 52), (1512, 440, 50), (1512, 200, 44), (1510, 1070, 40))]))
    q = np.arange(0, 1600, 10.); X, Y = np.meshgrid(q+5, q+5); m = fnoise(X, Y, .0085, 176, 3) > .02; H = shapely.union_all(shapely.box(X[m]-5, Y[m]-5, X[m]+5, Y[m]+5)).intersection(R)
    briznas(H, .026, ('#a07c34', '#d8b456', '#ecd488'), (9, 21), 2.6); briznas(R.difference(H), .003, ('#a8904a', '#c8b068', '#8a7a3a'), (8, 16), 2.4)
    X, Y = pts_in(H, 260); matas(X, Y, 13, ['#7d8f5a', '#93a56c', '#a8b684'], ['#c89ae0', '#e8d060', '#f0f0e0'], 9, 5, .9)   # salvia
    X, Y = pts_in(T.difference(circle(C, C, 230)).difference(casas), 1700); [B(stone()).add(tr(rock(RNG.uniform(1.4, 4.2), .6), x, y, gz(x, y)), pick(['#9a6a40', '#b8855a', '#d8b48a', '#c8a888'])) for x, y in zip(X, Y)]
    G = R.difference(H.buffer(14)); n_ = 0   # barro cuarteado donde no hay hierba
    for p in polys(G):
        if p.area < 5200: continue
        P_ = np.c_[pts_in(p, int(p.area/420))]; V = [g.intersection(p.buffer(-8)) for g in shapely.voronoi_polygons(shapely.MultiPoint(P_)).geoms]
        for g in V:
            for u in polys(g.buffer(-1.3)): u.area > 60 and B(soil(), True).add(prism(u, gz(u.centroid.x, u.centroid.y)-3, gz(u.centroid.x, u.centroid.y)+1.5, .9), pick(['#c48a5a', '#cf9866', '#b87e50'], .03))
def oe_rodadas():   # surcos de ruedas y huellas de cascos por la calle
    for q in range(7): o = [-60, -20, 30, 66, -150, 160, 8][q]; L = suave(LineString([(C+o, -40), (C+o*1.2, 250), (C+(-1 if o < 0 else 1)*(262+q*9), 660), (C+(-1 if o < 0 else 1)*(262+q*9), 960), (C+o*1.1, 1340), (C+o, 1640)])); [drape(L.offset_curve(s*17).buffer(3), lambda X, Y: M.hf(X, Y), .35, '#b88a58', soil(), 14) for s in (-1, 1)]   # rodadas viejas, medio borradas
    for Q, w in (([(1230, 806), (1290, 802)], 17), ([(370, 806), (200, 790)], 17)): L = LineString(Q); [drape(L.offset_curve(s*w).buffer(4), lambda X, Y: M.hf(X, Y), .4, '#a8744a', soil(), 14) for s in (-1, 1)]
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
    X = x+s*(w/2+44); B(wood()).add(tr(cbox(27, d*.84, 4, 1.4), X, y, gz(x, y)+68), '#f4e8c8'); B(wood()).add(tr(cbox(31, d*.88, 3, 1.4), X, y, gz(x, y)+66.4), '#7a2a18'); words(txt, X, y, min(29, d*1.25/len(txt)), gz(x, y)+72, .5, '#6a2014', '/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf', rot=-math.pi/2*s); [sol(X+s*24, y+q, 7) for q in np.linspace(-d/2+6, d/2-6, 4)]; luz(X, y, 130, '255,196,110', .12)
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
    oe_testuz(640, 1250, 1.2)
def oe_testuz(x, y, a, s=1.15):   # calavera de res pelada por el sol: frente ancha, cuencas hondas, hocico que se afina con sus fosas y cuernos de punta oscura
    hu = mat('hueso', .55, noise=.16, nscale=5, bump=.35, bscale=16, ao=.7); ne = soil(); z = float(gz(x, y))
    U = [0, .08, .2, .32, .42, .52, .64, .78, .9, 1]; W_ = np.interp(np.linspace(0, 1, 34), U, [6, 11.5, 13, 14.6, 11.4, 8.4, 7.2, 6.8, 6.6, 3]); H_ = np.interp(np.linspace(0, 1, 34), U, [5, 9, 11.5, 11.5, 10.5, 9.5, 8.2, 6.8, 5.4, 2.6])
    def en():
        V, F, m = [], [], 20
        for i, (w, h) in enumerate(zip(W_, H_)):
            u = i/33; X = -20+u*54
            for j in range(m): b = j*TAU/m; V.append((X, math.copysign(abs(math.cos(b))**.8, math.cos(b))*w, 4+math.sin(b)*h*(1 if math.sin(b) > 0 else .4)))
        F = [[i*m+j, i*m+(j+1) % m, (i+1)*m+(j+1) % m, (i+1)*m+j] for i in range(33) for j in range(m)]; B(hu, True).add((np.array(V), F), '#e6d9ba')
        for q in (-1, 1):
            B(ne, True).add(tr((ball(1, 16)[0]*np.array([5, 4.2, 4]), ball(1, 16)[1]), -2, q*10.4, 10.6, rot=q*.35), '#3a2a1c'); B(hu, True).add(tr(torus(5, .9, 20, 7), -2, q*10.3, 10.6), '#dccdaa')   # cuencas con su reborde
            B(ne, True).add(tr((ball(1, 12)[0]*np.array([5.2, 1.7, 2]), ball(1, 12)[1]), 25, q*2.7, 10, rot=q*.12), '#4a3624')   # fosas del hocico
            B(hu, True).add(tube(cur([(-15, q*9, 9), (-18, q*17, 11), (-17, q*27, 13)]), 5, 12, 4.2), '#cdbb92'); B(hu, True).add(tube(cur([(-17, q*25, 13), (-12, q*36, 17), (0, q*42, 23), (12, q*40, 29)]), 4.3, 12, .5), '#7a6244')   # nacimiento y cuerno
        B(ne).add(tube([(-13, 0, 15.3), (-6, 1, 15.6), (3, -.6, 14.9), (10, .8, 13.4)], .5, 5), '#8a7452')   # sutura de la frente
    grupo(en, x, y, z-1, a, s)
def oe_vida():   # lo que hace pueblo: aceras de tabla, trastiendas, letreros con dibujo, chimeneas y el duelo pintado en el polvo
    wd = wood(); hi = metal(); T = ['#a07848', '#8f6838', '#b08852', '#99703f']
    for s, L in ((1, [(78, 512), (1000, 1448)]), (-1, [(112, 542), (992, 1438)])):   # acera corrida de tablones
        for y0, y1 in L:
            X = C-s*446; ds = [(y-d/2-9, y+d/2+9) for q, y, d in OEC if q == s]
            for k in range(int((y1-y0)/11.5)):
                y = y0+k*11.5
                if any(a < y < b for a, b in ds): continue
                B(wd).add(tr(cbox(62+RNG.uniform(-4, 4), 10.4, 5, 1), X, y, gz(X, y)-1, rot=RNG.gauss(0, .012)), pick(T))
    def tam(x, y, z, r, d, c, tilt=None): G = cyl(r, d, 18, 1); B(wd, True).add(tr(tr(G, tilt=tilt) if tilt else G, x, y, z), c)
    for s, y, d in OEC:   # chimenea, tragaluz y remiendos en cada tejado
        x = C-s*560; k = RNG.choice([-1, 1]); cx, cy = x-s*46, y+k*d*.24; B(stone()).add(tr(cbox(24, 24, 60, 2), cx, cy, 52), '#9a5a42'); [B(stone()).add(tr(cbox(12, 7, 5, 1), cx+u, cy+v, 112), pick(['#a8664a', '#8f5038'])) for u, v in ((-7, -9), (7, -9), (-7, 9), (7, 9), (-9, 0), (9, 0))]; B(stone()).add(tr(cbox(12, 12, 1, .2), cx, cy, 112.4), '#1c1410')
        for _ in range(3): u, v = RNG.uniform(-60, 40), RNG.uniform(-d/2+18, d/2-18); lar = d > 170; a_ = abs(u)/91 if lar else abs(v)/(d/2+6); B(wd).add(tr(tr(cbox(34, 24, 2.4, .6), tilt=('Y', math.copysign(math.atan2(34, 85), u)) if lar else ('X', -math.copysign(math.atan2(34, d/2), v))), x+u, y+v, 58+34*(1-a_)+3, rot=0), pick(['#b98c58', '#a87c4a', '#6a7680'])) if math.hypot(x+u-cx, y+v-cy) > 40 and abs(u if lar else v) > 21 else None
    # atadero con abrevadero delante de cada lado
    for x, y, a in ((420, 302, 0), (1178, 330, 0), (420, 1222, 0), (1180, 1212, 0)):
        z = gz(x, y); [B(wd, True).add(tr(cyl(4, 30, 10, 1.4), x, y+q, z), '#7a4d30') for q in (-34, 34)]; B(wd, True).add(tube([(x, y-42, z+25), (x, y+42, z+26)], 3.4, 9), '#99703f'); [B(cloth(), True).add(tube(cur([(x-2, y+q, z+28), (x+7, y+q+3, z+18), (x+12, y+q+12, z+2), (x+24, y+q+16, z+2)]), 1.5, 6), '#d8c08a') for q in (-12, 16)]
    # trastiendas: cada oficio deja lo suyo
    def mesa():
        B(wd, True).add(tr(cyl(34, 5, 40, 1.4), 0, 0, 24), '#7a4a2c'); B(cloth(), True).add(tr(cyl(29, 1.4, 40, .4), 0, 0, 28.6), '#2f7a4c'); hu = mat('naipe', .5)
        for k in range(4): a = k*TAU/4+.3; [B(hu).add(tr(cbox(6.4, 9, .7, .2), *pol(a+q*.16, 20, 0, 0), 30.2+q*.2, rot=a+math.pi/2+q*.18), '#fbf5e6') for q in (-1, 0, 1)]; tam(*pol(a, 52, 0, 0), 0, 13, 20, '#8f5a34'); B(cloth(), True).add(tr(cyl(11, 2.4, 20, 1), *pol(a, 52, 0, 0), 20), '#a83a2c')
        [B(gloss(), True).add(tr(cyl(3.2, 2+k % 3, 12, .3), RNG.gauss(0, 5), RNG.gauss(0, 5), 30), ['#d8402c', '#f0f0e8', '#2c5aa8', '#e8b43a'][k % 4]) for k in range(9)]; [B(glass('#8a5a2a')).add(tr(lathe([(3.4, 0), (3.4, 9), (1.3, 13), (1.3, 17)], 12), u, v, 30), '#a86a2c') for u, v in ((13, -4), (-11, 12))]
    grupo(mesa, 82, 170, gz(82, 170), .2)   # timba detrás del SALOON
    def fuerte():
        B(hi).add(tr(cbox(50, 44, 46, 4), 0, 0), '#4a5058'); B(hi).add(tr(cbox(40, 34, 2, .6), 0, 0, 46), '#5c646e'); B(gold(), True).add(tr(torus(9, 1.7, 26, 7), 0, 0, 49), '#d8a83a'); [B(gold(), True).add(tube([pol(a, 2, 0, 0)+(49.5,), pol(a, 13, 0, 0)+(49.5,)], 1.4, 6), '#e8c25a') for a in np.linspace(0, TAU, 6)[:-1]]
        for u, v, r in ((-50, 8, 13), (-44, -20, 11), (46, 22, 12)): B(cloth(), True).add(tr((ball(1, 16)[0]*np.array([r, r*.9, r*.85]), ball(1, 16)[1]), u, v, r*.7), '#e0cda0'); B(cloth(), True).add(tr(cyl(4, 6, 10, 1.6), u, v, r*1.4), '#c8b07c')
        [B(gold(), True).add(tr(cyl(3.6, 1.4, 14, .4), 46+RNG.gauss(0, 9), 38+RNG.gauss(0, 5), .6), '#ffd25a') for _ in range(14)]
    grupo(fuerte, 84, 428, gz(84, 428), -.12); [barrel(x, y, 13, 30, gz(x, y)) for x, y in ((128, 270), (100, 286))]
    z = gz(80, 1090); [B(wd, True).add(tr(cyl(4, 58, 10, 1), 80, y, z), '#7a4d30') for y in (1010, 1170)]; L = cur([(80, 1010, z+56), (80, 1090, z+46), (80, 1170, z+56)]); B(cloth(), True).add(tube(L, 1.1, 5), '#e8dcc0')   # tendedero del HOTEL
    for k, c in enumerate(('#f4ecd8', '#c8543c', '#f4ecd8', '#5a86a8', '#f4ecd8')): y = 1030+k*29; B(cloth(), True).add(tr(tr(cbox(34, 23, 1.6, .6), tilt=('Y', .5)), 90, y, z+36, rot=RNG.gauss(0, .05)), c)
    heno(82, 1330, 62, 46, gz(82, 1330), 20); heno(76, 1392, 56, 44, gz(76, 1392), 18); heno(80, 1360, 44, 40, gz(80, 1360)+19, 16)   # pacas del ESTABLO
    def rueda(x, y, a, r=24): z = gz(x, y)+4; B(wd, True).add(tr(torus(r, 3, 34, 7), x, y, z), '#8a5a34'); tam(x, y, z-2, 5, 6, '#6d4328'); [B(wd, True).add(tube([(x, y, z), (*pol(a+q, r, x, y), z)], 1.8, 6), '#a87c4a') for q in np.linspace(0, TAU, 9)[:-1]]
    rueda(118, 1440, .2); rueda(1500, 1440, .4, 22); rueda(1512, 1474, .9, 18)
    def fragua():   # HERRERO: hogar encendido, yunque sobre tocón, fuelle y herraduras
        ringstones(0, 0, 22, 36, 12, 0, 20, ['#7a6a5e', '#6a5a50', '#8a7a6c'], gap=2); slab(circle(0, 0, 23), 0, 11, '#2a1a14', soil(), .5); [B(glow(3.4 if k % 2 else 1.6)).add(tr(rock(RNG.uniform(3.4, 6.4), .8), *pol(RNG.uniform(0, TAU), RNG.uniform(0, 16), 0, 0), 12), ['#c83a10', '#ff9a2c'][k % 2]) for k in range(22)]; tam(0, 72, 0, 16, 17, '#7a4d30'); B(hi).add(tr(cbox(15, 34, 8, 2), 0, 72, 24), '#4a5058'); B(hi).add(tr(cbox(10, 14, 8, 2), 0, 72, 17), '#3c424a'); B(hi, True).add(tr(tr(lathe([(6, 0), (.6, 15)], 14), tilt=('X', math.pi/2)), 0, 89, 28), '#4a5058'); B(wd, True).add(tube([(9, 60, 34), (28, 50, 34)], 1.8, 7), '#a87c4a'); B(hi).add(tr(cbox(13, 7, 7, 1.4), 9, 60, 31), '#5c646e')
        for k in range(4): q = [(math.cos(a)*7, math.sin(a)*9) for a in np.linspace(-2.2, 2.2, 14)]; B(hi, True).add(tr(tube([(u, v, 0) for u, v in q], 1.7, 6), 38+(k % 2)*20, 58+(k//2)*24, 2, rot=RNG.uniform(0, 6)), '#8a929c')
    grupo(fragua, 1512, 1296, gz(1512, 1296), 0); luz(1512, 1296, 90, '255,140,60', .3)
    def correo():   # CORREOS: sacas, cartas y el poste del telégrafo
        for u, v, r, c in ((0, 0, 17, '#d8c49a'), (26, 14, 15, '#c8b48a'), (-6, 32, 16, '#e0d0a8')): B(cloth(), True).add(tr((ball(1, 16)[0]*np.array([r, r*.86, r*.8]), ball(1, 16)[1]), u, v, r*.62), c); B(cloth(), True).add(tr(cyl(5, 6, 10, 2), u+r*.5, v, r*1.1), '#a88a5a')
        for _ in range(11): u, v, a = 34+RNG.gauss(0, 14), 40+RNG.gauss(0, 13), RNG.uniform(0, 6); B(mat('naipe', .5)).add(tr(cbox(11, 7.4, .8, .2), u, v, .8, rot=a), '#fbf3e0'); B(mat('naipe', .5)).add(tr(cbox(2.4, 2.4, .5, .1), u, v, 1.7, rot=a), '#c8402c')
    grupo(correo, 1500, 420, gz(1500, 420), 0)
    pt = [(1580, 20), (1572, 300), (1576, 590)]
    for x, y in pt: z = gz(x, y); B(wd, True).add(tr(cyl(5, 104, 12, 1.4), x, y, z), '#6d4328'); B(wd).add(tr(cbox(52, 6, 6, 1), x, y, z+92), '#7a4d30'); [B(gloss(), True).add(tr(cyl(2.8, 6, 10, 1.4), x+q, y, z+98), '#9ad8d0') for q in (-22, 22)]
    [B(hi, True).add(tube(cur([(a[0]+q, a[1], gz(*a)+102), ((a[0]+b[0])/2+q, (a[1]+b[1])/2, gz(*a)+80), (b[0]+q, b[1], gz(*b)+102)]), .9, 5), '#2a2420') for a, b in zip(pt[:-1], pt[1:]) for q in (-22, 22)]
    def carteles():   # SHERIFF: tablón de SE BUSCA
        B(wd).add(tr(tr(cbox(70, 50, 5, 1), tilt=('X', -.25)), 0, 0, 14), '#8a6038'); [B(wd, True).add(tr(cyl(3.6, 26, 10, 1), q, 14, 0), '#6d4328') for q in (-28, 28)]
        for u, c in ((-21, '#f0dcae'), (0, '#e8d09a'), (21, '#f4e4bc')): B(mat('naipe', .6)).add(tr(tr(cbox(17, 34, .8, .2), tilt=('X', -.25)), u, -2, 19.6), c); B(mat('naipe', .6), True).add(tr(tr(cyl(5, .7, 18, .2), tilt=('X', -.25)), u, 1, 20.8), '#6a4a34'); B(mat('naipe', .6)).add(tr(tr(cbox(13, 3, .7, .1), tilt=('X', -.25)), u, -14, 17), '#8a2a1c')
    grupo(carteles, 1512, 200, gz(1512, 200), .12)
    for u, v, c in ((0, 0, '#5a9a3c'), (24, 6, '#6aa848'), (10, 24, '#4f8f38'), (34, 28, '#5a9a3c')): x, y = 1492+u, 1056+v; B(gloss(), True).add(tr((ball(1, 20)[0]*np.array([13, 11, 10]), ball(1, 20)[1]), x, y, gz(x, y)+8, rot=RNG.uniform(0, 3)), c); [B(gloss(), True).add(tube([(x+math.cos(a)*r, y+math.sin(a)*r*.86, gz(x, y)+8+math.sqrt(max(0, 1-(r/13)**2))*10.2) for r in np.linspace(1, 11, 5)], .8, 5), '#2f6a28') for a in np.linspace(0, TAU, 9)[:-1]]   # sandías de la TIENDA
    crate(1552, 1070, 32, .2, gz(1552, 1070)); crate(1548, 1108, 28, -.2, gz(1548, 1108))
    # el duelo: raya en el polvo, dos pares de botas marcadas y un sombrero
    hd = lambda P, c='#9a6a40': slab(P, gz(P.centroid.x, P.centroid.y)-2, gz(P.centroid.x, P.centroid.y)+.7, c, soil(), .3)
    y0 = 1130
    for s in (-1, 1): x = C+s*150; hd(unary_union([LineString([(x-26, y0-26), (x+26, y0+26)]).buffer(3.4), LineString([(x-26, y0+26), (x+26, y0-26)]).buffer(3.4)])); [[hd(shapely.affinity.scale(circle(C+s*(18+k*26)+u, y0+v*9, 5.4, 14), 1.5, .8)) for u, v in ((0, 1 if k % 2 else -1), (s*-11, 1 if k % 2 else -1))] for k in range(5)]
    x, y = C+192, y0+34; z = gz(x, y); B(cloth(), True).add(tr(lathe([(21, 1), (22, 3), (12, 3.4), (11, 12), (7, 14), (.5, 12)], 28), x, y, z), '#4a3428'); B(cloth(), True).add(tr(torus(11.4, 1.5, 28, 6), x, y, z+5), '#c8a04a')
# ---------------------------------------------------------------- 7 · egipto
AR = ['#d8b27a', '#c9a066', '#e4c492', '#bd935a']
SEG = [([(690, 800), (560, 830), (400, 800), (300, 760)], 30), ([(910, 1250), (1040, 1230), (1140, 1130), (1240, 1100)], 30), ([(690, 1240), (590, 1230), (520, 1210)], 26), ([(910, 560), (1040, 600), (1180, 660), (1330, 650)], 30), ([(1330, 650), (1480, 760), (1500, 940), (1440, 1060)], 26), ([(560, 1390), (640, 1330), (690, 1300)], 22)]
CEG = unary_union([suave(LineString(q)).buffer(w) for q, w in SEG]); EXC = (1255, 800, 300, 176)   # senderos pisados y la cata de los arqueólogos
def oe_polvo():   # lo que pasa en mitad de la calle: pasarelas de tablones sobre el barro, el charco del pozo, la partida de herraduras y lo que se cae de los carros
    seed(5601); wd = wood(); so = soil(); hi = metal(); TB = ['#a58055', '#94713f', '#b28d5e', '#8a683f']; g_ = lambda x, y: float(gz(x, y))
    for x0, x1, yc, f in ((374, 1226, 212, .7), (374, 1226, 1376, 2.1)):
        ye = lambda x: yc+13*math.sin(x*.0068+f)
        for d in (-23, 23): L = LineString([(x, ye(x)+d) for x in range(x0, x1, 24)]); drape(L.buffer(4.6), M.hf, 1.1, '#6d4a2c', wd, 12)   # largueros medio hundidos
        x = x0; n = 0
        while x < x1:
            w = RNG.uniform(14.5, 18.5); y = ye(x); n += 1; k = RNG.random(); r = .0885*math.cos(x*.0068+f)+RNG.gauss(0, .022); l = RNG.uniform(62, 72)
            if n in (17, 31): x += w+2.4; continue   # las que faltan
            if n in (18, 38): B(wd).add(tr(cbox(w, l*.5, 3.4, .9), x+w/2, y-l*.24, g_(x, y)+1.4, rot=r+.09), pick(TB, .05)); B(wd).add(tr(cbox(w*.9, l*.34, 3, .9), x+w/2+3, y+l*.36, g_(x, y)+.2, rot=r-.35), pick(TB, .05))   # partidas
            else:
                B(wd).add(tr(cbox(w, l, 3.6, 1), x+w/2, y+RNG.uniform(-3, 3), g_(x, y)+1.8+RNG.uniform(-.5, .5), rot=r), pick(TB, .06))
                for d in (-23, 23): B(hi, True).add(tr(ball(1.1, 6), x+w/2+RNG.uniform(-2, 2), y+d, g_(x, y)+5.3), '#4a4038')
            if k < .3: a = x+w/2+RNG.uniform(-6, 6); drape(irreg(affinity.scale(circle(a, y+RNG.uniform(-22, 22), RNG.uniform(7, 14)), 1.3, .7), -3, 3, n+int(yc), 9, 3), lambda X, Y: M.hf(X, Y)+5.5, .25, '#b98a58', so, 6)   # barro que dejan las botas
            x += w+2.4
    P = irreg(unary_union([affinity.scale(circle(728, 512, 40), 1.25, .7), affinity.scale(circle(690, 540, 26), 1.3, .7)]), -4, 6, 91, 18, 6); drape(P.buffer(17), M.hf, .5, '#8f623c', so, 8); drape(P.buffer(8), M.hf, .7, '#75492b', so, 8)   # el agua que rebosa del pozo
    pool(P, max(g_(728, 512), g_(690, 540))+1.1, water('charcopozo', '#1f5a6c', '#6fb0b4', '#f2fbff', scale=3, wave=.12), 16, 4); poza(P.buffer(-4), 'agua')
    for q in range(9):   # huellas de cascos que van a beber
        t = q/8; x, y = 560+t*112, 640-t*82+(9 if q % 2 else -9); a = math.atan2(-82, 112); H = LineString([pol(a+b, 7.4, x, y) for b in np.linspace(-2.45, 2.45, 13)]).buffer(2); drape(H, M.hf, .55, '#8f5f3a', so, 5)
    hx, hy = 852, 1226   # partida de herraduras: dos cuadros de arena con su estaca
    drape(sbox(hx-86, hy-15, hx+86, hy+15), M.hf, .4, '#c99a66', so, 12)
    for s in (-1, 1):
        x = hx+s*70; z = g_(x, hy); B(so).add(tr(cbox(50, 50, 2, .5), x, hy, z), '#e2c48e'); [B(wd).add(tr(cbox(*(q), 6, 1.2), x+a, hy+b, z), '#7a5230') for q, a, b in (((60, 6), 0, -28), ((60, 6), 0, 28), ((6, 50), -27, 0), ((6, 50), 27, 0))]; B(hi, True).add(tube([(x, hy, z), (x+2, hy, z+15)], 2.2, 10), '#6a625c')
        for k in range(4 if s > 0 else 3): a, b, r = (RNG.uniform(-17, 17), RNG.uniform(-17, 17), RNG.uniform(0, TAU)) if k else (0, 0, .6); B(hi, True).add(tube(cur([(*pol(r+u, 7.6, x+a, hy+b), z+3.2+k*.3) for u in np.linspace(-2.4, 2.4, 9)]), 1.7, 7), pick(['#5a5450', '#6f6862', '#4a4644']))
    RA = lambda x, y, n, sx, sy: [drape(affinity.rotate(sbox(a-RNG.uniform(6, 12), b-.8, a+8, b+.8), RNG.uniform(0, 180)), M.hf, .8, c, leaf(), 12) for a, b, c in [(RNG.gauss(x, sx), RNG.gauss(y, sy), RNG.choice(['#e0b84e', '#c99a34', '#f0d070'])) for _ in range(n)]]
    RA(640, 250, 40, 34, 22); RA(585, 410, 34, 26, 24)   # paja que se cae del carro
    for x, y, c in ((938, 1262, '#d8402f'), (956, 1290, '#8ab83a'), (1040, 1296, '#d8402f'), (926, 1300, '#e8573a')): B(gloss(), True).add(tr(ball(6.2, 14), x, y, g_(x, y)+3.4), c); B(wd, True).add(tube([(x, y, g_(x, y)+9), (x+1.5, y-1, g_(x, y)+13)], .8, 5), '#5a3a20')   # y la fruta del otro
    [sol(x+d*math.cos(r), y+d*math.sin(r), 17) for x, y, r in ((512, 283, 3.19), (1088, 306, -.04), (1090, 1186, .06)) for d in (-24, 12)]; [sol(1025+d*math.cos(1.4), 478+d*math.sin(1.4), 30) for d in (-22, 22)]   # los caballos los pinta el juego (monturas.webp)
    for x, y, r in ((880, 118, .3), (1064, 424, -.4), (706, 1480, .8)): z = g_(x, y); B(cloth()).add(tr(cbox(24, 31, .8, .2), x, y, z+1, rot=r), '#ecdcb4'); K = lambda a, b, w, d, c: B(cloth()).add(tr(tr(cbox(w, d, .5, .1), a, b, 0), x, y, z+1.8, rot=r), c); K(0, -10.5, 18, 3, '#8a3a24'); K(0, -1, 12, 11, '#c9b184'); K(0, 9, 16, 1.6, '#6a4a30'); K(0, 12.4, 10, 1.4, '#6a4a30')   # carteles que se llevó el viento
def eg_suelo():
    cer = unary_union([CEG, sbox(680, 40, 920, 1390), sbox(EXC[0]-EXC[2]/2, EXC[1]-EXC[3]/2, EXC[0]+EXC[2]/2, EXC[1]+EXC[3]/2), sbox(1180, 1190, 1440, 1430), circle(C, C, 245)])
    def cf(X, Y, Z):
        n = (.5+.5*fnoise(X, Y, .0036, 181, 3))[..., None]; c = lin('#c9975c')*(1-n)+lin('#e6c08a')*n; w = Y*.8+X*.3+58*fnoise(X, Y, .004, 71, 2); a = .45+.55*sm(.5+1.4*fnoise(X, Y, .006, 182, 2))
        s = np.sin(w*.22+2.2*fnoise(X, Y, .02, 72, 2)); c = c*(1+(.15*s*a)[..., None]); g = sm(.5+1.5*fnoise(X*.5+Y*.2, Y*1.2, .0062, 183, 2))[..., None]; c = c*(1-g*.24)+lin('#f3d8a6')*g*.24   # lomos de duna claros y senos dorados
        d = shapely.distance(cer, shapely.points(X, Y)); p = (1-sm((d-4+12*fnoise(X, Y, .02, 184, 2))/20))[..., None]; e = sm(.5+1.2*fnoise(X, Y, .045, 185, 3))[..., None]; t_ = lin('#c08a58')*(1-e)+lin('#d2a06c')*e; return c*(1-p*.72)+t_*p*.72
    suelo(cf, 4); A = unary_union([sbox(700, 236, 900, 1364)]).difference(circle(C, C, 238)); ashlar(A, 38, 40, 74, -3, 7, AR); curb(A, 9, 0, 9, ['#b98a50', '#c99a60'], L=40)
    for k in range(9):   # azulejos hundidos en la avenida: ojos, soles y agua
        y = [292, 372, 452, 532, 1066, 1146, 1226, 1306, 252][k]
        if k == 8: continue
        slab(rrect(C-30, y-25, C+30, y+25, 4), 2, 7.6, '#2f6f8a', gloss(), .6); slab(rrect(C-26, y-21, C+26, y+21, 3), 3, 8.1, '#ecd8ae', stone(), .4)
        if k % 2: slab(circle(C, y, 9, 24), 4, 9, '#c8482e', gloss(), .4); [slab(LineString([pol(a, 12, C, y), pol(a, 18, C, y)]).buffer(1.6), 4, 8.8, '#d8a23a', gloss(), .2) for a in np.linspace(0, TAU, 13)[:-1]]
        else: [slab(LineString([(C-20+q*2, y-10+r*10+3.4*math.sin(q*1.25)) for q in range(21)]).buffer(1.7), 4, 8.8, ['#2f6f8a', '#3f9ab0', '#2f6f8a'][r], gloss(), .2) for r in range(3)]
    T = sbox(0, 0, 1600, 1600); q = np.arange(0, 1600, 10.); X, Y = np.meshgrid(q+5, q+5); m = fnoise(X, Y, .008, 186, 3) > .3; H = shapely.union_all(shapely.box(X[m]-5, Y[m]-5, X[m]+5, Y[m]+5)).difference(unary_union([cer.buffer(12), rrect(110, 310, 490, 740, 6), sbox(1140, 230, 1520, 630), sbox(380, 0, 1230, 330)]+M.hoyos))
    TI = circle(1370, 1080, 96); X, Y = pts_in(H, 60); briznas(unary_union([Point(a, b).buffer(12, 5) for a, b in zip(X, Y) if not TI.contains(Point(a, b))]), .06, ('#a8904a', '#d4bc6c', '#ecdc9c'), (10, 22), 2.4); X, Y = pts_in(H, 55); q = ~shapely.contains_xy(TI, X, Y); X, Y = np.asarray(X)[q], np.asarray(Y)[q]; matas(X, Y, 11, ['#8a9458', '#a4ac6a'], ['#f0b0c8', '#fff0c0'], 8, 5)   # matojos de hondonada
    X, Y = pts_in(T.difference(unary_union([sbox(690, 40, 910, 1380), rrect(130, 330, 470, 720, 6), sbox(1150, 240, 1510, 600)]+M.hoyos)), 760); [B(stone()).add(tr(rock(RNG.uniform(1.6, 5), .55), x, y, gz(x, y), rot=RNG.uniform(0, 6)), pick(['#b8854e', '#d8b07a', '#e8cc9c', '#a87a4a'])) for x, y in zip(X, Y)]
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
def eg_foso(H):   # cámara de una tumba a medio desenterrar: brocal de sillares, suelo de losas con cenefa pintada, escalera, sarcófago, vasos y la arena que vuelve a colarse por los cantos
    r0, n0 = RNG.getstate(), NR.bit_generator.state; seed(1717); st, so, gl, go, wd, cl = stone(), soil(), gloss(), gold(), wood(), cloth(); x0, y0, x1, y1 = H.bounds; cx, cy = (x0+x1)/2, (y0+y1)/2; Z = -43; ESCA = sbox(cx-34, y1-70, cx+34, y1+4)
    ashlar(H.buffer(-2), 27, 30, 52, Z-4, 6, ['#d8b27a', '#c9a066', '#e4c492', '#b98a50'])   # losas del fondo
    for q in range(3):   # paredes de sillares vistas desde arriba: cada hilada, un poco más metida
        for a, b, c, d in ((x0, y0, x1, y0), (x0, y1, x1, y1), (x0, y0, x0, y1), (x1, y0, x1, y1)):
            L = math.hypot(c-a, d-b); hor = b == d; u = 0
            while u < L-3:
                w = min(RNG.uniform(26, 44), L-u); w = L-u if L-u-w < 14 else w; px, py = (a+u+w/2, b) if hor else (a, b+u+w/2); u += w; e = 5.4-q*4.6; s_ = (1 if (b == y0 if hor else a == x0) else -1)
                if ESCA.contains(Point(px, y1-2)) and hor and b == y1: continue
                q == 2 and RNG.random() < .12 or B(st).add(tr(cbox(w-1.2, 12, 14.4, 2) if hor else cbox(12, w-1.2, 14.4, 2), px+(0 if hor else -s_*(e-4)), py+(-s_*(e-4) if hor else 0), Z+q*15+RNG.uniform(-.6, .6)*(q == 2), rot=RNG.gauss(0, .02)*(q == 2)), pick(['#e0c08a', '#cfa66a', '#ecd2a0'] if q == 2 else ['#a87c4a', '#94683c'], .06))
    for k in range(5): B(st).add(tr(cbox(62, 15.4, 8.6*(k+1), 1.8), cx, y1-66+k*15, Z+1), pick(['#d8b27a', '#c9a066', '#e0c08a'], .05))   # escalera
    for s in (-1, 1): B(st).add(tr(cbox(9, 80, 46, 2.4), cx+s*36, y1-34, Z+1), '#d4ac72')
    fr = sbox(x0+30, y0+30, x1-30, y1-78); B2_ = lambda r, c, z, m=gl: slab(r, Z+2, Z+z, c, m, .2)   # alfombra de azulejo alrededor del sarcófago
    B2_(fr.difference(fr.buffer(-3)), '#d8a23a', 3.4, go); B2_(fr.buffer(-3.6).difference(fr.buffer(-15)), '#28607a', 3); B2_(fr.buffer(-15.6).difference(fr.buffer(-18)), '#c8482e', 3.2)
    X0, Y0, X1, Y1 = fr.buffer(-9.4, join_style=2).bounds
    for a, b, c, d in ((X0, Y0, X1, Y0), (X1, Y0, X1, Y1), (X1, Y1, X0, Y1), (X0, Y1, X0, Y0)):
        L = math.hypot(c-a, d-b); n = int(L/13); an = math.atan2(d-b, c-a)
        for k in range(n): u = (k+.5)/n; X, Y = a+(c-a)*u, b+(d-b)*u; B(go if k % 2 else gl).add(tr(prism(Polygon([(-3.6, 3.4), (0, -4.2), (3.6, 3.4)]), 0, .9, .2) if k % 2 else prism(circle(0, 0, 2.9, 14), 0, .9, .2), X, Y, Z+3, rot=an), '#e8b84a' if k % 2 else '#ecd8ae')
    def sarco():   # ataúd con tocado a rayas, collar ancho, brazos cruzados y bandas con signos
        P = Polygon(cur([(-66, -9), (-58, -22), (-40, -25), (-30, -20), (-14, -29), (18, -26), (50, -17), (70, -19), (74, 0), (70, 19), (50, 17), (18, 26), (-14, 29), (-30, 20), (-40, 25), (-58, 22), (-66, 9)], 2)); B(wd).add(prism(P.buffer(5), 0, 13, 2), '#6a3f22'); B(go).add(prism(P.buffer(2), 13, 19, 2), '#c98f2e'); B(go, True).add(prism(P, 19, 27, 5), '#e0aa40'); B(go, True).add(prism(P.buffer(-7), 27, 32, 4), '#eebb52')
        for k in range(7): a = -1.35+k*.45; B(gl, True).add(tube(cur([(-46+math.cos(math.pi+a)*8, math.sin(math.pi+a)*10, 38), (-45+math.cos(math.pi+a)*15, math.sin(math.pi+a)*17, 33), (-32+math.cos(math.pi+a)*12, math.sin(math.pi+a)*21, 31)]), 2, 8), '#2f6f9a' if k % 2 == 0 else '#e8b84a')
        B(go, True).add(tr((ball(1, 26, True)[0]*np.array([11.5, 9.6, 11]), ball(1, 26, True)[1]), -45, 0, 30), '#ffd98a'); [B(gl, True).add(tr((ball(1, 10)[0]*np.array([1.5, 2.2, 1]), ball(1, 10)[1]), -43, s*3.8, 40), '#1c2430') for s in (-1, 1)]; B(gl, True).add(tube([(-35, 0, 37), (-27, 0, 35)], 2.2, 8, 1.4), '#28607a')
        for r_, c in ((13, '#c8482e'), (16.5, '#2f6f9a'), (20, '#3f9a8a')): B(gl, True).add(tube([(-40+math.cos(a)*r_, math.sin(a)*r_, 33.4) for a in np.linspace(-1.05, 1.05, 14)], 1.6, 8), c)
        for s in (-1, 1): B(go, True).add(tube(cur([(-10, s*20, 31), (2, s*12, 34.5), (-8, -s*8, 36+s)]), 3.4, 10), '#ffd98a'); B(gl, True).add(tube([(-13, -s*6, 37), (-24, -s*15, 35)], 1.5, 8), '#2f6f9a')
        B(gl).add(tr(cbox(58, 7, 1.6, .5), 39, 0, 31.6), '#28607a'); [B(go).add(tr(cbox(3, 3.6, 1, .3), 14+k*7, 0, 33), '#ffe07a') for k in range(8)]
        for q in (18, 34, 50): B(gl).add(prism(P.buffer(-1).intersection(sbox(q-2.4, -40, q+2.4, 40)), 26, 30.6, .8), '#c8482e' if q == 34 else '#2f6f9a')
    grupo(sarco, cx, (y0+30+y1-78)/2, Z+3, .16)
    def vaso(x, y, c, t, s=1): B(gl, True).add(tr(lathe([(6*s, 0), (9*s, 8*s), (9.4*s, 15*s), (6.4*s, 21*s), (5*s, 22*s)], 24), x, y, Z+2), c); B(go, True).add(tr(torus(8.4*s, .9, 24, 8), x, y, Z+2+17*s), '#e8b84a'); B(gl, True).add(tr((ball(1, 18, True)[0]*np.array([6*s, 6*s, 7*s]), ball(1, 18, True)[1]), x, y, Z+2+21*s), t)
    for k, (c, t) in enumerate((('#e8d8b4', '#2f6f9a'), ('#d8c498', '#c8482e'), ('#e8d8b4', '#3f9a8a'), ('#d8c498', '#28344a'))): vaso(x0+18, y0+44+k*27, c, t)
    vaso(x1-19, y1-30, '#b8623c', '#7a4a30', 1.15); vaso(x1-42, y1-22, '#cf8a55', '#94683c', .85)
    def cofre(): B(wd).add(tr(cbox(34, 22, 15, 2), 0, 0), '#7a4a28'); [B(go).add(tr(cbox(3, 23, 16, .6), q, 0), '#d8a23a') for q in (-12, 12)]; [B(go, True).add(tr(cyl(3, 1.2, 12, .3), RNG.uniform(-12, 12), RNG.uniform(-7, 7), 15+RNG.uniform(0, 3), tilt=('X', RNG.uniform(-.5, .5))), '#ffd95a') for _ in range(46)]
    grupo(cofre, x0+34, y1-34, Z+2, -.35); [B(go, True).add(tr(cyl(2.8, 1, 12, .3), x0+34+RNG.gauss(0, 17), y1-34+RNG.gauss(0, 13), Z+3), '#ffd95a') for _ in range(16)]
    for a, b in ((x1-22, y0+24), (x0+20, y0+20)): B(gl, True).add(tr(lathe([(4, 0), (6, 3), (3, 7), (8, 14), (7, 15)], 18), a, b, Z+2), '#a5532f'); B(glow(4), True).add(tr((ball(1, 12)[0]*np.array([3.4, 3.4, 6]), ball(1, 12)[1]), a, b, Z+20), '#ffb84a')
    def monton(x, y, a, b, h, z, q=0):   # arena derrumbada: montículo irregular
        n, m = 40, 12; T_ = np.linspace(0, TAU, n, endpoint=False); f = 1+.13*np.sin(T_*3+x)+.08*np.sin(T_*5+y)+.04*np.sin(T_*9); V = []; F_ = []
        for i in range(m): r = 1-i/m; V += [(math.cos(t)*a*r*g, math.sin(t)*b*r*g, h*(1-r*r)**1.3+(0 if i else -4)) for t, g in zip(T_, f)]
        V.append((0, 0, h)); [F_.append([i*n+k, i*n+(k+1) % n, (i+1)*n+(k+1) % n, (i+1)*n+k]) for i in range(m-1) for k in range(n)]; [F_.append([(m-1)*n+k, (m-1)*n+(k+1) % n, m*n]) for k in range(n)]; B(so, True).add(tr((np.array(V), F_), x, y, z, rot=q), '#d9ab70')
    monton(x1-14, y0+88, 46, 38, 44, Z+1, 1.4); monton(x1+4, y0+92, 40, 26, 9, -1, 1.5); monton(x0+92, y0+2, 44, 24, 36, Z+1); monton(x0+88, y0-10, 42, 17, 8, -1); monton(x0-6, y1-6, 32, 24, 10, -1, .6)
    # herramientas de quien cava: escalera apoyada, pala, capazo, cuerdas con estacas
    for s in (-1, 1): B(wd, True).add(tube([(x1-52, y1-96+s*8, Z+3), (x1+16, y1-96+s*8, 16)], 2, 8), '#8a5a34')
    for k in range(7): u = .1+k*.13; B(wd, True).add(tube([(x1-52+68*u, y1-104, Z+3+57*u), (x1-52+68*u, y1-88, Z+3+57*u)], 1.5, 8), '#a87c4a')
    B(wd, True).add(tube([(x0-34, y0+60, 3), (x0-18, y0+118, 4)], 2, 8), '#8a5a34'); B(metal()).add(tr(prism(Polygon(cur([(-7, 0), (7, 0), (6, 13), (0, 19), (-6, 13)], 1)), 0, 1.6, .5), x0-18, y0+118, 3, rot=-.27), '#7a7f86')
    B(cl, True).add(tr(lathe([(10, 0), (14, 9), (13, 10), (9, 5), (0, 5)], 24), x0-30, y0+146, 0), '#b08a4c'); B(so, True).add(tr((ball(1, 16, True)[0]*np.array([11, 11, 6]), ball(1, 16, True)[1]), x0-30, y0+146, 6), '#d9ab70')
    E_ = [(x0-17, y0-24), (x1+22, y0-22), (x1+24, y1+20), (cx+60, y1+22)]
    for a, b in E_+[(x0-19, y0+36)]: B(wd, True).add(tr(cyl(2.4, 17, 10, .8), a, b, -2), '#6a4428'); B(cl, True).add(tr(cyl(3, 3.4, 10, .6), a, b, 11), '#c8482e')
    for p, q in zip([(x0-19, y0+36)]+E_, E_): B(cl, True).add(tube([(*p, 11), ((p[0]+q[0])/2, (p[1]+q[1])/2, 9.4), (*q, 11)], .7, 6), '#ecdfc0')
    luz(cx, cy, 170, '255,190,90', .16); RNG.setstate(r0); NR.bit_generator.state = n0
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
    tienda(1370, 1080, 134, 94, 2.9, '#dcc99c', '#a8834e', 52, tipo='lisa'); tienda(1200, 1000, 104, 78, -.5, '#b8452f', '#e8d8b0') if False else None; H = rrect(1190, 1200, 1430, 1420, 8); hoyo(H); eg_foso(H)
    DATA['agua'] += [[a, b, 24] for a in range(1206, 1430, 34) for b in range(1216, 1420, 34)]; [B(wood()).add(tr(tr(cbox(8, 92, 4, 1), tilt=('X', 0)), 1180, 1300+q, 2), '#a87c4a') for q in ()]; brazier(1150, 1190, 14, 28); sol(1150, 1190, 14); luz(1150, 1190, 120, '255,150,70', .35); DATA['fuego'].append([1150, 1190, 9])
    for x, y in ((1470, 1220), (1500, 1250), (1160, 1430), (1190, 1460), (1480, 970)): caja(x, y, 32, RNG.uniform(0, .6))
    # oasis (abajo a la izquierda)
    O = irreg(shapely.affinity.scale(circle(310, 1190, 130), 1.15, .85), -14, 16, 4); lago(O, water('oasis', '#0f5a6a', '#4fb8ac', '#f0fff8'), 'agua', orilla=['#c9a066', '#bd8f55', '#e4c492']); G = O.buffer(74).difference(O.buffer(9)); shapely.prepare(G); briznas(G, .07, ('#5a8a38', '#8ab44a', '#c8c060'), (6, 13), 2.6); X, Y = pts_in(G, 160); matas(X, Y, 10, ['#4a8a3a', '#6aa848'], ['#ff8a5a', '#ffe06a'], 8, 5)
    for i, (x, y) in enumerate([(130, 1090), (180, 1350), (430, 1370), (500, 1130), (330, 1010), (90, 1230), (60, 800), (560, 200) if False else (540, 860), (1530, 720), (1100, 720) if False else (1120, 880), (1530, 1480), (1060, 1480), (90, 220)]): copa(x, y, RNG.uniform(70, 90), 'p', i % 2, trunk='#9a7046')
    for x, y in ((590, 700), (1010, 700), (590, 900), (1010, 900)): brazier(x, y, 16, 32); sol(x, y, 16); luz(x, y, 130, '255,150,70', .35); DATA['fuego'].append([x, y, 10])
    for x, y in ((560, 480), (580, 500), (1040, 1110), (1060, 1128), (150, 780), (500, 1480)): pot(x, y, RNG.uniform(11, 15), clay=RNG.choice(['#b8623c', '#cf8a55', '#a5532f'])); sol(x, y, 13)
def eg_vida():   # la cata, la huerta, el adobe al sol, el mercadillo y las losas que el desierto ha tapado
    st = stone(); wd = wood(); gl = gloss(); cl = cloth()
    def losas(L, w, sd):   # calzada vieja: faltan piezas y la arena se come los bordes
        random.seed(sd); L = suave(LineString(L)); n = int(L.length/34)
        for k in range(n):
            for r in (-1, 1):
                if RNG.random() < .3: continue
                a, b = L.interpolate(k*34+17), L.interpolate(k*34+20); an = math.atan2(b.y-a.y, b.x-a.x); x, y = a.x-math.sin(an)*r*w/4, a.y+math.cos(an)*r*w/4; B(st).add(tr(tr(prism(irreg(sbox(-15, -w/4+1.5, 15, w/4-1.5), -2.4, .6, k*7+r, 9, 2), 0, 5, 1.6), tilt=('X', RNG.gauss(0, .03))), x, y, gz(x, y)-RNG.uniform(2.8, 4.6), rot=an+RNG.gauss(0, .05)), pick(AR, .05))
    losas([(690, 800), (560, 830), (480, 812)], 52, 1); losas([(910, 1250), (1040, 1230), (1130, 1150)], 50, 2); losas([(910, 560), (1040, 600), (1140, 650)], 50, 3)
    # cata: un suelo de azulejo sale de la arena; cuerdas, estacas, cepillos y planos
    x, y, w, d = EXC; z = gz(x, y); R = sbox(x-w/2, y-d/2, x+w/2, y+d/2); vis = irreg(R.buffer(-20), -26, 14, 91, 40, 6); slab(R, z-8, z-1.2, '#b07c4c', soil(), .4)
    F = lambda P, c, h=1.6, m=None: [slab(q, z-3, z+h, c, m or gl, .25) for q in polys(P.intersection(vis)) if q.area > 3]
    F(sbox(x-w/2+10, y-d/2+10, x+w/2-10, y+d/2-10), '#e8d2a4', .4, st)
    for i in range(31): F(sbox(x-w/2+12+i*9, y-66, x-w/2+19+i*9, y-59), ['#2f6f8a', '#c8482e', '#d8a23a'][i % 3]); F(sbox(x-w/2+12+i*9, y+59, x-w/2+19+i*9, y+66), ['#2f6f8a', '#c8482e', '#d8a23a'][i % 3])
    for s in (-1, 1):   # escarabeo de alas abiertas
        for r, c in enumerate(('#2f6f8a', '#d8a23a', '#3f9ab0')):
            for k in range(9): a0 = -.15+k*.075-r*.03; r0, r1 = 24+r*31, 52+r*31; Q = [(x+s*math.cos(a0+u)*q_, y+18-math.sin(a0+u)*q_*.82) for u, q_ in ((0, r0), (.066, r0), (.066, r1), (.033, r1+5), (0, r1))]; F(Polygon(Q), c)
        F(LineString([(x+s*12, y-14), (x+s*24, y-30), (x+s*14, y-42)]).buffer(2.6), '#28505e'); F(LineString([(x+s*12, y+26), (x+s*26, y+38), (x+s*20, y+50)]).buffer(2.6), '#28505e')
    F(shapely.affinity.scale(circle(x, y+10, 20, 30), .86, 1.25), '#28607a', 2.2); F(shapely.affinity.scale(circle(x, y-19, 11, 24), 1.1, .7), '#3f86a0', 2.6); F(sbox(x-.8, y-8, x+.8, y+33), '#e8c25a', 2.9); F(circle(x, y-44, 10, 26), '#d8482e', 2.4); F(circle(x, y-44, 13, 26).difference(circle(x, y-44, 10.6, 26)), '#e8b84a', 2.4)
    for q in (R.bounds[0], x-w/6, x+w/6, R.bounds[2]):
        for v in (R.bounds[1], y, R.bounds[3]): B(wd, True).add(tr(cyl(2.4, 16, 8, .6), q, v, z-2), '#8a5a34')
    [B(cl, True).add(tube([(a, b, z+11), (c, e, z+11)], .7, 5), '#f4ecd8') for a, b, c, e in [(R.bounds[0], v, R.bounds[2], v) for v in (R.bounds[1], y, R.bounds[3])]+[(q, R.bounds[1], q, R.bounds[3]) for q in (R.bounds[0], x-w/6, x+w/6, R.bounds[2])]]
    for u, v, a in ((-118, 52, .5), (104, -58, 2.2)): B(wd, True).add(tube([(x+u, y+v, z+3), (x+u+math.cos(a)*16, y+v+math.sin(a)*16, z+3)], 1.8, 7), '#7a4d30'); B(cl).add(tr(cbox(8, 9, 3.4, 1), x+u+math.cos(a)*20, y+v+math.sin(a)*20, z+1.6, rot=a), '#f0dca8')
    grupo(lambda: (B(cl).add(tr(cbox(46, 32, 1.2, .3), 0, 0), '#f0dfb0'), [B(cl).add(tr(cbox(30-k*4, 1.6, .5, .1), -4, -10+k*5, 1.2), '#8a5a3a') for k in range(5)], B(cl, True).add(tr(tr(cyl(3, 34, 10, .4), tilt=('X', math.pi/2)), 23, -17, 2.6), '#e0c88c')), x+190, y-52, gz(x+190, y-52), .3)
    # huerta de regadío junto al oasis: acequia y bancales
    X0, Y0 = 96, 880; zb = max(gz(X0+a, Y0+b) for a in range(0, 413, 20) for b in range(0, 100, 12)); slab(sbox(X0-6, Y0-11, X0+418, Y0-2), -8, zb+3, '#b98a50', st, 1.6); pool(sbox(X0, Y0+44, X0+412, Y0+52), zb+.6, water('acequia', '#1a6a78', '#5ab8b0', '#e4fff4'), 14, 3); [slab(sbox(X0, Y0+44+s*7-2.5+4, X0+412, Y0+44+s*7+2.5+4), -8, zb+3, '#a87a4a', soil(), 1.4) for s in (-1, 1)]
    for i in range(6):
        for j in range(2):
            x0, y0 = X0+4+i*69, Y0+(0 if j == 0 else 62); Q = rrect(x0, y0, x0+60, y0+34, 4); slab(Q, -8, max(gz(x0+a, y0+b) for a in range(0, 61, 10) for b in (0, 17, 34))+1.2, '#7a5232', soil(), 1.4); k = (i+j*2) % 4
            for r in range(3):
                S_ = sbox(x0+5, y0+6+r*10, x0+55, y0+11+r*10)
                if k == 0: briznas(S_, .5, ('#b8902e', '#ecc85a', '#fbe89a'), (12, 19), 1.9)
                elif k == 1: X, Y = pts_in(S_, 9); matas(X, Y, 9, ['#4a8a3a', '#6fb04a'], None, 9)
                elif k == 2: X, Y = pts_in(S_, 8); matas(X, Y, 9, ['#3f7a44', '#5a9a50'], ['#e85a4a', '#ffd25a'], 8, 5)
                else: briznas(S_, .34, ('#3f7a3a', '#6aa848', '#a4d060'), (9, 15), 2.4)
    # adobes secándose, molde, pila de paja y charca de barro
    X0, Y0 = 150, 1452
    for i in range(11):
        for j in range(5): (i+j*3) % 17 != 4 and B(soil()).add(tr(cbox(24, 13, 6, 1.4), X0+i*30+RNG.gauss(0, 1), Y0+j*20+RNG.gauss(0, .8), gz(X0+i*30, Y0+j*20), rot=RNG.gauss(0, .04)), pick(['#a8764a', '#b8845a', '#9a6840', '#c0905f'], .03))
    [B(wd).add(tr(cbox(*b, 5, 1), 520+u, 1562+v, gz(520, 1562), rot=0), '#8a5a34') for u, v, b in ((0, -10, (62, 4)), (0, 10, (62, 4)), (-30, 0, (4, 20)), (0, 0, (4, 20)), (30, 0, (4, 20)))]; slab(irreg(shapely.affinity.scale(circle(585, 1520, 32), 1.3, .8), -5, 6, 14), -3, 1, '#6d4628', mat('barro', .18, noise=.1, nscale=3, bump=.2, ao=.4, coat=.6), 1); briznas(circle(660, 1500, 26), .5, ('#c09a3e', '#ecd070', '#fbeaa8'), (8, 18), 2)
    # mercadillo: alfombras con dátiles, especias y un tablero de senet
    def alfombra(x, y, a, c1, c2, fn):
        def en():
            slab(sbox(-46, -31, 46, 31), 0, 2, c1, cl, .4); slab(sbox(-40, -25, 40, 25).difference(sbox(-36, -21, 36, 21)), 1, 2.8, c2, cl, .2); [slab(Polygon([(s*46, -28+k*8), (s*53, -26+k*8), (s*46, -24+k*8)]), 0, 1.6, c2, cl, .1) for s in (-1, 1) for k in range(8)]; fn()
        grupo(en, x, y, gz(x, y), a)
    def especias(): [(B(wd, True).add(tr(lathe([(9, 0), (12, 7), (10.4, 7), (9, 3), (.5, 3)], 22), -24+(k % 3)*24, -9+(k//3)*20, 2), '#a8743f'), B(soil(), True).add(tr(lathe([(10, 0), (5, 5), (.4, 8)], 20), -24+(k % 3)*24, -9+(k//3)*20, 7), c)) for k, c in enumerate(('#d8582c', '#e8b43a', '#7a3a2a', '#8aa03a', '#c8402c', '#f0dca0'))]
    def datiles(): [(B(wd, True).add(tr(lathe([(11, 0), (15, 9), (13, 9), (11, 3), (.5, 3)], 24), u, 0, 2), '#b98448'), [B(gl, True).add(tr((ball(1, 9)[0]*np.array([4, 2.4, 2.4]), ball(1, 9)[1]), u+RNG.gauss(0, 4.6), RNG.gauss(0, 4.6), 9+RNG.uniform(0, 3), rot=RNG.uniform(0, 6)), pick(cs, .05)) for _ in range(22)]) for u, cs in ((-20, ['#6a2f1c', '#8a4424']), (20, ['#5a8a3a', '#c8a03a']))]
    def senet():
        B(wd).add(tr(cbox(66, 24, 7, 1.4), 0, 0, 2), '#7a4a2c'); [B(st).add(tr(cbox(5.4, 6.2, .9, .2), -28.5+i*6.35, -7+j*7, 9), ['#f0dfb0', '#d8bc84'][(i+j) % 2]) for i in range(10) for j in range(3)]; [B(gl, True).add(tr(lathe([(2.4, 0), (1.5, 4), (2, 6), (.3, 7.4)], 12), -28.5+i*6.35, -7+j*7, 9.8), c) for i, j, c in ((0, 0, '#2f6f8a'), (2, 0, '#c8482e'), (3, 2, '#2f6f8a'), (5, 1, '#c8482e'), (6, 1, '#2f6f8a'), (8, 2, '#c8482e'))]
    alfombra(240, 246, .12, '#a8342a', '#f0c860', especias); alfombra(352, 240, -.08, '#2f6f8a', '#f0dfb0', datiles); alfombra(296, 168, .04, '#6a4a7a', '#e8b84a', senet)
    # montones de arena contra los muros de poniente
    for x, y, a, b in ((1146, 596, 60, 26), (1510, 250, 44, 30), (128, 712, 48, 22), (476, 340, 26, 40), (560, 152, 66, 18), (1046, 154, 70, 18), (1186, 1424, 40, 18)): B(mat('arena_', .9, noise=.08, nscale=5, bump=.12, bscale=40), True).add(tr((ball(1, 18)[0]*np.array([a, b, 12]), ball(1, 18)[1]), x, y, gz(x, y)-3, rot=RNG.gauss(0, .1)), '#dcb47c')
# ---------------------------------------------------------------- 8 · glacial
NV = lambda: mat('nieve', .62, noise=.05, nscale=5, bump=.16, bscale=40, ao=.3)
HI = ['#a9d4f2', '#8fc2ea', '#c4e4f8', '#79b2e2']
def hielo_(): return mat('hielo', .12, noise=.09, nscale=1.6, bump=.2, bscale=9, ao=.5, coat=.7)
SHI = [([(1000, 985), (1060, 1060), (1110, 1130)], 26), ([(600, 1010), (520, 1060), (470, 1110)], 24), ([(690, 570), (560, 450), (430, 420), (340, 372), (250, 300), (130, 250)], 24), ([(985, 640), (1080, 520), (1180, 440)], 24), ([(1090, 1290), (930, 1400), (800, 1500), (760, 1620)], 24), ([(1040, 800), (1250, 850), (1420, 930), (1620, 960)], 22)]
CHI = unary_union([suave(LineString(q)).buffer(w) for q, w in SHI]); SENH = unary_union([suave(LineString(q)) for q, w in SHI])
CLH = [(1180, 1200, 150), (1290, 330, 200), (330, 1190, 262), (C, C, 250)]
def tundra(X, Y):   # 0 nieve … 1 suelo pelado: el viento barre las lomas; ni en el reloj, el lago ni las sendas
    X, Y = np.asarray(X, float), np.asarray(Y, float); on = 22*gnoise(X, Y, .02, 98, 3); n = sm((gnoise(X, Y, .0046, 52, 2)+.2*gnoise(X, Y, .02, 92, 2)+.1*gnoise(X, Y, .06, 97, 2)-.17)/.17); n = n*sm((shapely.distance(CHI, shapely.points(X, Y))-10+on*.6)/22)
    for x, y, q in CLH: n = n*sm((np.hypot(X-x, Y-y)-q-14+on)/34)
    return n
def hi_suelo():
    def cf(X, Y, Z):
        a = (.5+.5*fnoise(X, Y, .0042, 81, 3))[..., None]; u, v = X*.82+Y*.57, -X*.57+Y*.82; s = sm(.5+1.6*fnoise(u*.22, v, .03, 82, 3))[..., None]; c = lin('#b4cce6')*(1-a)+lin('#e2ecf7')*a; c = c*(1-s*.4)+lin('#f2f7fc')*s*.4   # nieve: sombra azul, luz fría y vetas del viento
        d = shapely.distance(SENH, shapely.points(X, Y)); p = np.zeros(np.shape(X))
        p = (1-sm((d-13+5*fnoise(X, Y, .03, 93, 2))/9))[..., None]; c = c*(1-p*.5)+lin('#8fa9c4')*p*.5   # senda pisada
        n = tundra(X, Y); q = sm(.5+.7*fnoise(X, Y, .014, 94, 3))[..., None]; k = sm(.5+1.1*fnoise(X, Y, .05, 95, 2))[..., None]; b = lin('#8f7a5c')*(1-q)+lin('#b0946a')*q; b = b*(1-k*.4)+lin('#8c9460')*k*.4; m = np.clip(1-np.abs(n-.2)/.24, 0, 1)[..., None]*.6; c = c*(1-m)+lin('#93a0b4')*m; n = sm((n-.2)/.4)[..., None]; return c*(1-n)+b*n
    suelo(cf, 4, NV()); q = np.arange(0, 1600, 8.); X, Y = np.meshgrid(q+4, q+4); m = tundra(X, Y) > .62; T = shapely.union_all(shapely.box(X[m]-4, Y[m]-4, X[m]+4, Y[m]+4)); m2 = tundra(X, Y) < .15; N_ = shapely.union_all(shapely.box(X[m2]-4, Y[m2]-4, X[m2]+4, Y[m2]+4))
    T = T.difference(unary_union(M.hoyos)); briznas(T, .024, ('#8f7a50', '#b8a06c', '#d2c294'), (5, 11), 2.2); briznas(T, .007, ('#8a5c46', '#aa7c5c', '#c09a72'), (4, 8), 2.8)   # hierba dorada y sauce enano rojizo
    X, Y = pts_in(T, 1100); k = fnoise(X, Y, .012, 96, 2) > .2; matas(X[k], Y[k], 9, ['#8c6a4c', '#7f8a5c'], ['#f0ece0', '#e2d6a4', '#b4707a'], 7, 5); X, Y = pts_in(T, 700); [B(stone()).add(tr(rock(RNG.uniform(2, 6), .5), x, y, gz(x, y), rot=RNG.uniform(0, 6)), pick(['#8a8f98', '#6f7480', '#a59a8a'], .08)) for x, y in zip(X, Y)]
    Q = N_.difference(unary_union([circle(x, y, r*.96) for x, y, r in CLH]+[CHI]+M.hoyos)); X, Y = pts_in(Q.intersection(T.buffer(46)), 85); briznas(unary_union([Point(a, b).buffer(9, 5) for a, b in zip(X, Y)]), .05, ('#86704c', '#b8a070', '#d6c698'), (11, 21), 2.1)   # paja que asoma de la nieve
    X, Y = pts_in(T.buffer(16).difference(T.buffer(-10)).intersection(sbox(10, 10, 1590, 1590)), 150); [B(NV(), True).add(tr((ball(1, 14)[0]*np.array([RNG.uniform(9, 24), RNG.uniform(6, 12), RNG.uniform(1.8, 3.6)]), ball(1, 14)[1]), x, y, gz(x, y)-.6, rot=.61+RNG.uniform(-.4, .4)), '#e6effa') for x, y in zip(X, Y)]   # nieve que se queda agarrada al borde de lo pelado
def hf_hielo(X, Y):   # nieve peinada por el viento: lomas largas y rizos finos; llana en el lago y en el campamento
    q = np.minimum(np.minimum(sm((np.hypot((X-330)/1.2, (Y-1190)/.9)-205)/90), sm((np.hypot(X-1180, Y-1200)-250)/110)), llano(X, Y)); u, v = X*.82+Y*.57, -X*.57+Y*.82
    return q*(15*fnoise(X, Y, .0042, 84, 3)+7*np.abs(fnoise(u*.35, v, .011, 85, 2))+1.5*np.sin(v*.16+3.4*fnoise(X, Y, .007, 86, 2))*sm(.5+fnoise(X, Y, .004, 87, 2)*2))
def ventisquero(K, alto, ancho, fondo, sd, paso=1.7):   # orilla nevada de verdad: la nieve se redondea sobre el labio, vuela un poco y baja en pared de hielo hasta el agua
    shapely.prepare(K); bd = K.exterior; x0, y0, x1, y1 = K.buffer(ancho+8).bounds; box = [max(-30, x0), max(-30, y0), min(1630, x1), min(1630, y1)]
    def sd_(X, Y): p_ = shapely.points(X, Y); d = shapely.distance(bd, p_)*np.where(shapely.contains(K, p_), -1, 1); return d+5*fnoise(X, Y, .02, sd, 3)+1.6*fnoise(X, Y, .09, sd+1, 2)
    def an(X, Y): return ancho*(.72+.4*fnoise(X, Y, .011, sd+2, 2))
    def hn(X, Y):
        d = sd_(X, Y); w = an(X, Y); u = np.clip((d+4)/9, 0, 1); q = np.clip((d-5)/w, 0, 1); z = alto*(.8+.35*fnoise(X, Y, .014, sd+3, 2))*np.sqrt(1-(1-u)**2)*(1-q*q*(3-2*q)); return z+1.3*np.abs(fnoise(X, Y, .05, sd+4, 2))*(1-q)*u-9*sm((d-w*.9)/(w*.25))+M.hf(X, Y)*sm(d/30)-16*np.clip((-2.2-d)/3, 0, 1)
    def cn(X, Y, Z): d = sd_(X, Y); k = sm(.5+.9*fnoise(X, Y, .03, sd+5, 3))[..., None]; e = np.clip(1-np.abs(d-1)/7, 0, 1)[..., None]*.5; c = lin('#dfeaf6')*(1-k)+lin('#f4f9ff')*k; return c*(1-e)+lin('#c4def2')*e
    terrain(*box, paso, hn, cn, NV(), mask=lambda X, Y: (sd_(X, Y) > -5.4)&(sd_(X, Y) < an(X, Y)*1.2))
    if fondo < 3: return
    def hh(X, Y): d = sd_(X, Y); q = np.clip((d+24)/23, 0, 1); return -fondo+(fondo-1)*(q**.62)+1.7*np.sin((X*.9+Y*.5)*.32+3*fnoise(X, Y, .03, sd+6, 2))*q*(1-q)*2
    def ch(X, Y, Z): q = np.clip((Z+fondo)/fondo, 0, 1); b = .5+.5*np.sin(Z*.75+2.2*fnoise(X, Y, .02, sd+7, 2)); c = ramp(np.clip(q+.07*(b-.5), 0, 1), [(0, '#235e98'), (.35, '#3f86bf'), (.72, '#86bfe4'), (1, '#d2ebf9')]); return c
    terrain(*box, paso, hh, ch, hielo_(), mask=lambda X, Y: (sd_(X, Y) > -24)&(sd_(X, Y) < 3))
def hi_reloj():
    for r0, r1, n, c in ((198, 234, 40, HI), (120, 196, 24, ['#d8eefb', '#c4e4f8']), (40, 118, 12, HI)): ringstones(C, C, r0, r1, n, -5, 8, c, m=hielo_(), gap=3)
    B(hielo_(), True).add(tr(cyl(38, 8, 36, 3), C, C, -5), '#eaf8ff')
    slab(irreg(circle(C, C, 252, 70), -7, 12, 71, 26, 5).difference(circle(C, C, 234, 70)), -4, 3.4, '#eef5fd', NV(), 2.4)   # la nieve se arrima al canto
    F = lambda reg, c='#4f8fc4': slab(reg, 2, 3.25, c, hielo_(), .1)
    for i, a in doce():   # atrapados en el hielo, uno por hora: pez, helecho, caracola y huella
        x, y = pol(a+TAU/24, 158); P = lambda L: Polygon([rot2(x, y, a+TAU/24, u, v) for u, v in L]); k = i % 4
        if k == 0: F(unary_union([P([(math.cos(b)*19, math.sin(b)*8) for b in np.linspace(0, TAU, 30)]), P([(-15, 0), (-28, -9), (-24, 0), (-28, 9)])])); F(P([(math.cos(b)*2+11, math.sin(b)*2-2) for b in np.linspace(0, TAU, 12)]), '#e4f5ff') if 0 else None
        elif k == 1: F(unary_union([LineString([rot2(x, y, a, -24, 0), rot2(x, y, a, 26, 0)]).buffer(1.5)]+[LineString([rot2(x, y, a, q, 0), rot2(x, y, a, q+8, s*(13-abs(q+4)*.42))]).buffer(2) for q in range(-20, 22, 6) for s in (-1, 1)]))
        elif k == 2: F(LineString([(x+math.cos(b)*(3+b*1.25), y+math.sin(b)*(3+b*1.25)) for b in np.linspace(0, 4.4*math.pi, 90)]).buffer(2))
        else: F(unary_union([P([(math.cos(b)*9-6, math.sin(b)*11) for b in np.linspace(0, TAU, 24)])]+[P([(math.cos(b)*4.6+u, math.sin(b)*3.6+v) for b in np.linspace(0, TAU, 14)]) for u, v in ((8, -11), (13, -4), (13, 5), (8, 12))]))
    for q in range(9):   # grietas finas que nacen del borde
        a = RNG.uniform(0, TAU); g = [pol(a+RNG.uniform(-.05, .05)*k, 194-k*17) for k in range(RNG.randint(3, 5))]; slab(LineString(g).buffer(.9), 2, 3.4, '#f4fbff', hielo_(), .1)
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
                b0, b1 = (i+(k % 2)*.5+.018)*TAU/n, (i+1+(k % 2)*.5-.018)*TAU/n; P_ = [(R0*math.cos(b), R0*math.sin(b), z0) for b in (b0, (b0+b1)/2, b1)]+[(R1*.99*math.cos(b), R1*.99*math.sin(b), z1) for b in (b1, (b0+b1)/2, b0)]; V = np.array(P_+[(u*.8, v*.8, w*.8) for u, v, w in P_]); B(NV()).add((V, [[0, 1, 4, 5], [1, 2, 3, 4], [2, 8, 9, 3], [0, 5, 11, 6], [5, 4, 10, 11], [4, 3, 9, 10], [0, 6, 7, 1], [1, 7, 8, 2]]), pick(['#eef5fd', '#dce9f6', '#f8fbff'], .015))
        B(soil(), True).add((ball(1, 20, True)[0]*np.array([r*.975, r*.975, r*.838]), ball(1, 20, True)[1]), '#d3e4f4')
        for k in range(4): B(NV(), True).add(tr(tr(torus(r*.36, 8, 20, 8), tilt=('Y', math.pi/2)), r*.94+k*13, 0, 5), pick(['#eef5fd', '#dce9f6'], .01))
        B(glow(2.4), True).add(tr(tr(cyl(r*.3, 1, 20, .2), tilt=('Y', math.pi/2)), r*.96+46, 0, 6), '#ffb45a')
    grupo(en, x, y, gz(x, y)-3, a); sol(x, y, r); [sol(*rot2(x, y, a, r+q, 0), 26) for q in (14, 36)]; p = rot2(x, y, a, r+78, 0); luz(*p, 110, '255,180,95', .25); lamp(*p, gz(*p)+30, '#ffa94a', 2)
def quieto(fn, n, k):   # modela sin mover el azar del resto: al acabar gasta lo mismo que gastaba la versión de antes (n palabras de RNG y k pasos de NR)
    a, b = RNG.getstate(), NR.bit_generator.state; fn(); RNG.setstate(a); NR.bit_generator.state = b; [RNG.getrandbits(32) for _ in range(n)]; NR.bit_generator.advance(k)
def hi_mamut(x, y, r): quieto(lambda: hi_mamut_(x, y, r), 3102, 1800); solcaja(x, y, 290, 140, r, 0)
def hi_mamut_(x, y, r):   # mamut lanudo atrapado en un bloque de hielo: visto desde arriba, con la raya del lomo, la melena cayendo a los lados y los colmillos enroscados
    seed(977); m = mat('lana', .95, noise=.4, nscale=9, bump=.9, bscale=46, ao=.7); c0 = ['#7a4e30', '#8a5a38', '#6a422a']; ALTO = 104
    EL = [((-34, 0, 44), (56, 38, 38)), ((6, 0, 54), (42, 37, 38)), ((-70, 0, 38), (28, 30, 30)), ((52, 0, 62), (27, 25, 26)), ((48, 0, 82), (17, 16, 15))]   # grupa, cruz, trasero, cabeza y moño
    def ma():
        for (cx, cy, cz), (a, b, c) in EL: q = ball(1, 26); B(m, True).add(tr((q[0]*np.array([a, b, c]), q[1]), cx, cy, cz), pick(c0, .04))
        for px, s_, d in ((-62, 1, -7), (-58, -1, 6), (14, 1, 12), (22, -1, -5)): B(m, True).add(tube(cur([(px, s_*26, 34), (px+d*.6, s_*39, 18), (px+d, s_*45, 6)]), 15, 14, 12), '#6a422a'); [B(gloss(), True).add(tr(ball(3.6, 9), px+d+math.cos(q_)*11, s_*45+math.sin(q_)*11, 5), '#e6dcc6') for q_ in (s_*.6-.7, s_*.6, s_*.6+.7)]
        for s_ in (-1, 1): q = ball(1, 18); B(m, True).add(tr((q[0]*np.array([14, 17, 5]), q[1]), 38, s_*31, 62, rot=s_*.5), '#5c3a26'); B(gloss(), True).add(tr(ball(2.6, 10), 69, s_*14, 76), '#1c1210'); B(gloss(), True).add(tube(cur([(72, s_*11, 50), (104, s_*30, 44), (134, s_*33, 50), (148, s_*16, 60), (141, s_*2, 66)]), 7.2, 14, 1.3), '#f3e8d0'); [B(mat('banda', .6), True).add(tr(tr(torus(7.2-k*.8, .7, 16, 5), tilt=('Y', math.pi/2)), 80+k*11, s_*(17+k*6), 48.6-k*1.2, rot=s_*.5), '#c9b48c') for k in range(3)]
        T = cur([(72, 0, 58), (94, 2, 46), (108, 10, 30), (122, 8, 20), (134, -4, 18), (136, -14, 22)]); B(m, True).add(tube(T, 11, 14, 5), '#7a4e30'); [B(m, True).add(tr(tr(torus(11-k*.5, 1.1, 16, 5), tilt=('Y', 1.2)), 76+k*4.6, k*.5, 56-k*3.1), '#5c3a26') for k in range(9)]
        B(m, True).add(tube(cur([(-96, 0, 36), (-112, 4, 28), (-122, 12, 18)]), 4, 8, 2), '#5c3a26'); [B(m, True).add(tube([(-121, 11, 19), (-128+RNG.uniform(-3, 3), 19+RNG.uniform(-5, 5), 13)], 1.8, 5, .3), '#4a2c1c') for _ in range(9)]
        for _ in range(2300):   # lana: mechones que nacen en la raya del lomo y caen hacia los costados y hacia atrás
            (cx, cy, cz), (a_, b_, c_) = EL[RNG.choice([0, 0, 0, 0, 1, 1, 1, 2, 2, 3, 3, 4])]; a = RNG.uniform(0, TAU); d = RNG.random()**.5*.995; px, py = cx+math.cos(a)*a_*d, cy+math.sin(a)*b_*d; pz = cz+c_*math.sqrt(1-d*d)
            if any(((px-k[0])/w[0])**2+((py-k[1])/w[1])**2+((pz-k[2])/w[2])**2 < .94 for k, w in EL): continue
            s_ = 1 if py > 0 else -1; o = abs(py)/40; u = s_*(math.pi/2+.95*(1-min(1, o*1.4)))+RNG.uniform(-.28, .28) if px < 40 else math.atan2(py, px-46)+RNG.uniform(-.3, .3); l = RNG.uniform(8, 15)+7*o
            B(m, True).add(tube([(px, py, pz-1), (px+math.cos(u)*l*.55, py+math.sin(u)*l*.55, pz+2.4-2*o), (px+math.cos(u)*l, py+math.sin(u)*l, pz-3-7*o)], 2.5, 5, .3), pick(['#7d4e30', '#8d5a36'] if o < .16 else ['#c58a58', '#d39a66', '#a56c42', '#e0ac78'] if o < .55 else ['#a8703f', '#8d5a36', '#b57c4c'], .06))
        base = irreg(rrect(-134, -80, 184, 80, 26), -9, 11, 6, 46, 1); tapa = irreg(rrect(-118, -66, 168, 66, 22), -7, 8, 8, 44, 1); N = 56   # bloque: tapa limpia y costados tallados en facetas
        A = [base.exterior.interpolate(k/N, normalized=True) for k in range(N)]; ce = base.centroid; V, F = [], []; T_ = []
        for p in A:
            q = LineString([(ce.x, ce.y), (ce.x+(p.x-ce.x)*2, ce.y+(p.y-ce.y)*2)]).intersection(tapa.exterior); T_.append((q.x, q.y))
        me_ = [(p.x*.42+q[0]*.58+RNG.uniform(-3, 3), p.y*.42+q[1]*.58+RNG.uniform(-3, 3), ALTO*RNG.uniform(.5, .74)) for p, q in zip(A, T_)]; sel = list(range(0, N, 4)); n = len(sel); V = [(A[k].x, A[k].y, 0) for k in sel]+[me_[k] for k in sel]+[(*T_[k], ALTO) for k in sel]
        for k in range(n): h = (k+1) % n; F += [[k, h, n+h], [k, n+h, n+k], [n+k, n+h, 2*n+h], [n+k, 2*n+h, 2*n+k]]
        ca = glass('#8fcdf2', .1); ca.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = .42; B(ca).add((np.array(V), F), '#a9dcf6'); tp = Polygon([T_[k] for k in sel]); cl = glass('#d8f1ff', .015); cl.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = .13; B(cl).add((np.array([(u, v, ALTO) for u, v in list(tp.exterior.coords)[:-1]]), [list(range(n))]), '#d8f1ff')
        ar = [LineString([V[2*n+k], V[2*n+(k+1) % n]]) for k in range(n)]+[LineString([V[2*n+k], V[n+k]]) for k in range(n)]; [B(hielo_(), True).add(tube([(V[2*n+k]), (V[2*n+(k+1) % n])], 1.1, 6), '#f4fbff') for k in range(n)]; [B(hielo_(), True).add(tube([V[2*n+k], V[n+k]], .6, 5), '#dff2fd') for k in range(n)]   # aristas con su filo de luz
        shapely.prepare(tp)
        def nv(X, Y):   # nieve que se ha quedado en las esquinas de la tapa: una sola capa que se afina hacia el cristal
            h = np.full(np.shape(X), -9.)
            for u, v, q_ in ((-112, -62, 46), (-66, -66, 24), (162, 60, 36), (118, 66, 20), (44, -68, 14), (-116, 62, 18)): h = np.maximum(h, 1-np.hypot((X-u)/1.25, Y-v)/q_)
            h = h+.3*gnoise(X, Y, .04, 471, 3)*np.clip(1+h, 0, 1); return 9*sm(h/.42)
        terrain(-124, -80, 180, 80, 2, lambda X, Y: ALTO-.8+nv(X, Y), lambda X, Y, Z: np.tile(lin('#eef5fd'), (*np.shape(X), 1)), NV(), True, lambda X, Y: (nv(X, Y) > .9) & shapely.contains(tp.buffer(1.5), shapely.points(X, Y)))
        for x0, y0, a, L_ in ((-112, 20, .1, 120), (120, 62, -2.3, 92), (150, -40, 2.9, 70), (-30, -64, 1.1, 60)):   # fracturas: una línea que se quiebra y se ramifica, con su lámina hacia dentro
            P_ = [(x0, y0)]; b = a
            while L_ > 0: b = a+RNG.uniform(-.55, .55); d = RNG.uniform(13, 25); P_.append((P_[-1][0]+math.cos(b)*d, P_[-1][1]+math.sin(b)*d)); L_ -= d
            K = [(P_, 1)]+[([p, (p[0]+math.cos(a+s_*.9)*RNG.uniform(12, 26), p[1]+math.sin(a+s_*.9)*RNG.uniform(12, 26))], .6) for p in P_[1:-1] for s_ in (RNG.choice([-1, 1]),)]
            for Q_, w in K:
                g_ = LineString(Q_).intersection(tp.buffer(-4))
                if g_.is_empty or g_.geom_type != 'LineString': continue
                c_ = list(g_.coords); B(glow(.4), True).add(tube([(u, v, ALTO+.3) for u, v in c_], .55*w, 5, .2), '#e9f7ff'); lm = glass('#ffffff', .2); lm.node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value = .16; [B(lm).add((np.array([(*p, ALTO), (*q, ALTO), (q[0]+7*w, q[1]+9*w, ALTO-26), (p[0]+7*w, p[1]+9*w, ALTO-26)]), [[0, 1, 2, 3]]), '#ffffff') for p, q in zip(c_, c_[1:])]
        for ga, gb in ((-96, 44), (30, -56), (112, 30), (140, -44), (-20, 54)): [B(glow(.22), True).add(tr(ball(RNG.uniform(.5, 1.9), 8), ga+RNG.gauss(0, 9), min(60, max(-60, gb+RNG.gauss(0, 7))), ALTO-RNG.uniform(3, 9)), '#dff3ff') for _ in range(13)]   # burbujas atrapadas
    grupo(ma, x, y, gz(x, y)-4, r); [lamp(*rot2(x, y, r, a, b), gz(x, y)+97, '#ffe8cc', 15, 40) for a, b in ((-60, -30), (20, -34), (80, -10), (-20, 40))]
def hi_ventisca(x, y, r):   # la nieve que el viento ha amontonado contra el bloque: un solo ventisquero blando, alto donde pega y deshecho en los bordes, y un gorro sobre la esquina
    K = shapely.affinity.translate(shapely.affinity.rotate(rrect(-128, -74, 178, 74, 24), r, origin=(0, 0), use_radians=True), x, y); shapely.prepare(K); z0 = gz(x, y)
    def al(X, Y):
        P_ = shapely.points(X, Y); d = shapely.distance(K, P_); a = np.arctan2(Y-y, X-x); w = np.clip(.5+.75*np.cos(a-2.2), .06, 1)*(.72+.5*gnoise(X, Y, .017, 461, 3)); an = 14+46*w; return 40*w*np.exp(-(d/an)**1.7)*(1+.12*gnoise(X, Y, .05, 462, 2))
    bajo = lambda X, Y: M.hf(X, Y)
    terrain(x-300, y-250, x+300, y+250, 4, lambda X, Y: bajo(X, Y)-3.4+al(X, Y), lambda X, Y, Z: lin('#d3e2f2')*(1-np.clip(al(X, Y)/24, 0, 1)[..., None])+lin('#f2f7fc')*np.clip(al(X, Y)/24, 0, 1)[..., None], NV(), True, lambda X, Y: al(X, Y) > .9)
def hi_todo():
    L = irreg(shapely.affinity.scale(circle(330, 1190, 190), 1.2, .9), -18, 20, 7); slab(L, -4, .8, '#a9d6ea', hielo_(), .3)
    slab(irreg(L.buffer(-3), 0, 1, 40, 30, 5), .3, 1.3, '#6fb3dc', hielo_lago('glacial', '#0f4a72', '#6cbde2', '#eef7ff'), .1)   # placa de hielo: fondo que se adivina, fracturas con su lámina, burbujas y nieve barrida
    for k in range(7):   # peces quietos bajo el hielo
        x, y = dispersa(L.buffer(-62), 1, 1, 300+k)[0]; a = RNG.uniform(0, TAU); s = RNG.uniform(.6, 1.05); P = lambda Q: Polygon([rot2(x, y, a, u*s, v*s) for u, v in Q]); slab(unary_union([P([(math.cos(b)*20, math.sin(b)*6.4) for b in np.linspace(0, TAU, 26)]), P([(-16, 0), (-30, -8), (-26, 0), (-30, 8)]), P([(4, 0), (-6, -11), (-8, 0), (-6, 11)])]), 1.2, 1.6, '#1c5a86', hielo_(), .02)
    ventisquero(L.buffer(2), 9, 34, 0, 430)   # nieve amontonada en la orilla, con témpanos levantados y cordones
    for t_ in (90, 300, 380, 640, 700, 1010): p = L.exterior.interpolate(t_); B(NV(), True).add(tr((ball(1, 14)[0]*np.array([RNG.uniform(16, 34), RNG.uniform(7, 12), RNG.uniform(4, 7)]), ball(1, 14)[1]), p.x+RNG.uniform(-4, 4), p.y+RNG.uniform(-4, 4), 4, rot=math.atan2((p.y-1190)*1.7, p.x-330)+math.pi/2), '#f4f9ff')
    for b in (.35, .62, .9, 2.5, 2.85, 4.2, 4.5): p = pol(b, 1); q = L.exterior.interpolate(L.exterior.project(Point(330+p[0]*400, 1190+p[1]*400))); B(hielo_()).add(tr(tr(prism(irreg(Polygon([(-24, -13), (18, -17), (27, 9), (-15, 15)]), -4, 4, int(b*90), 12, 2), 0, 7, 1.4), tilt=('Y', .34)), q.x-p[0]*14, q.y-p[1]*14, 6, rot=b), pick(['#9ccdea', '#7db8e0', '#b8def2'], .04))
    for k in range(9):   # (las grietas las trae ya el hielo: esto solo gasta el azar de antes)
        p = dispersa(L.buffer(-26), 1, 1, 500+k*7)[0]; a = RNG.uniform(0, TAU); g = []
        for s in range(3): b = a+s*TAU/3+RNG.uniform(-.4, .4); Q = [p]; [Q.append((Q[-1][0]+math.cos(b+RNG.uniform(-.5, .5))*20, Q[-1][1]+math.sin(b+RNG.uniform(-.5, .5))*20)) for _ in range(RNG.randint(2, 5))]; g.append(LineString(Q).buffer(.95))
    [RNG.uniform(1.4, 4.4) for _ in dispersa(L.buffer(-14), 90, 16, 77)]   # (gasta el mismo azar que las burbujas de antes)
    for x, y in ((280, 1150), (400, 1250)): H = irreg(circle(x, y, 24), -3, 4, int(x)); pool(H, 2.6, water('hoyo', '#062a44', '#1f6a8a', '#bfeaf8'), 26, 4); [B(NV(), True).add(tr((ball(1, 10)[0]*np.array([RNG.uniform(6, 11), RNG.uniform(4, 6), 3]), ball(1, 10)[1]), *pol(k*.52, 29+RNG.uniform(-2, 4), x, y), 2.4, rot=k*.52+math.pi/2), '#e4eef8') for k in range(12)]; DATA['agua'].append([x, y, 17]); B(wood(), True).add(tr(cyl(9, 13, 12, 1), x+44, y+14, 1), '#8a5a34'); sol(x+44, y+14, 10); B(wood(), True).add(tube([(x+40, y+10, 12), (x+6, y, 26)], 1.2, 5), '#5c3a20')
    hi_mamut(1290, 330, .3)
    slab(irreg(circle(1180, 1200, 128), -8, 10, 6), -2, 1.2, '#c9d6e6', NV(), .8); fogata(1180, 1200, 24); atenua(1, .3); [iglu(*pol(a, 210, 1180, 1200), r, a+math.pi) for a, r in ((-.5, 74), (.75, 82), (2.2, 70))]
    def trineo(): [B(wood(), True).add(tube(cur([(-60, s*17, 3), (40, s*17, 3), (66, s*17, 9), (72, s*17, 22)]), 3, 8), '#8a5a34') for s in (-1, 1)]; [B(wood()).add(tr(cbox(10, 40, 4, 1), -50+i*15, 0, 13), pick(['#a87c4a', '#99703f'])) for i in range(7)]; B(cloth(), True).add(tr(cbox(54, 32, 15, 7), -22, 0, 17), '#8a5a3e'); [B(cloth(), True).add(tr(cbox(4, 34, 16, 2), q, 0, 17), '#e8d8b8') for q in (-36, -8)]; B(cloth(), True).add(tr(cbox(20, 24, 14, 4), 18, 0, 17), '#a8322a')
    grupo(trineo, 960, 1150, gz(960, 1150), -.5); solcaja(960, 1150, 120, 42, -.5, 0)
    # grieta azul que cruza el glaciar (arriba a la izquierda) con puente de hielo
    G = suave(LineString([(-40, 560), (120, 520), (280, 430), (400, 330), (520, 210), (600, 60), (620, -40)])); K = irreg(G.buffer(30), -9, 12, 3, 40, 5); pu = shapely.affinity.rotate(sbox(290, 330, 410, 430), 40); hoyo(K); pool(K.buffer(5), -30, water('grieta', '#06305e', '#3f9ad0', '#e8faff', scale=2.2), 34, 6); poza(K.buffer(-6), 'hielo')
    mk = sbox(-60, -60, 1660, 1660)
    ventisquero(K, 9, 36, 31, 410)
    for t in np.arange(0, G.length, 26):
        p = G.interpolate(t)
        if not pu.contains(p): DATA['agua'].append([round(p.x), round(p.y), 30])
    for x_, y_ in dispersa(K.buffer(-9), 9, 60, 21): pu.buffer(24).contains(Point(x_, y_)) or B(hielo_()).add(tr(prism(irreg(circle(0, 0, RNG.uniform(9, 15), 9), -3, 3, int(x_), 8, 2), 0, 6, 1.4), x_, y_, -31, rot=RNG.uniform(0, 6)), pick(['#d8effa', '#b8def2'], .03))   # témpanos a la deriva
    an_ = math.radians(40); PX, PY = pu.centroid.x, pu.centroid.y   # puente de hielo: arco azul sobre la grieta y, encima, un lomo de nieve pisada que muere en las dos orillas
    ej = lambda X, Y: -(X-PX)*math.sin(an_)+(Y-PY)*math.cos(an_); el_ = lambda X, Y: (X-PX)*math.cos(an_)+(Y-PY)*math.sin(an_); af = lambda X, Y: 34+7*fnoise(X, Y, .03, 445, 2)+9*np.clip((np.abs(el_(X, Y))-24)/40, 0, 1)
    pq = irreg(Polygon([(PX+a*math.cos(an_)-b*math.sin(an_), PY+a*math.sin(an_)+b*math.cos(an_)) for a, b in ((-62, -46), (-20, -39), (20, -38), (62, -46), (62, 46), (20, 38), (-20, 40), (-62, 46))]), -4, 4, 78, 14, 6); slab(pq.intersection(K.buffer(5)), -17, 3, '#7dbbe2', hielo_(), 4)
    def hp(X, Y): s = np.clip((af(X, Y)-np.abs(ej(X, Y)))/13, 0, 1); f = 1-sm((np.abs(el_(X, Y))-46)/34); g = np.clip(1-np.abs(ej(X, Y)+5*np.sin(el_(X, Y)*.05))/17, 0, 1); return -4+(16*np.sqrt(s)-6*np.sqrt(g)+1.4*fnoise(X, Y, .05, 441, 2))*f+(M.hf(X, Y)-7)*(1-f)-22*np.clip((np.abs(ej(X, Y))-af(X, Y))/6, 0, 1)
    def cp(X, Y, Z): k = np.clip(1-np.abs(ej(X, Y)+5*np.sin(el_(X, Y)*.05))/17, 0, 1)[..., None]*.8; return lin('#e6eff9')*(1-k)+lin('#9ab8d6')*k
    terrain(PX-100, PY-100, PX+100, PY+100, 1.7, hp, cp, NV(), mask=lambda X, Y: (np.abs(ej(X, Y)) < af(X, Y)+7)&(np.abs(el_(X, Y)) < 86))
    for k in range(-5, 6): a, b = k*13, (-5 if k % 2 else 5)-5*math.sin(k*13*.05); x_, y_ = PX+a*math.cos(an_)-b*math.sin(an_), PY+a*math.sin(an_)+b*math.cos(an_); B(NV(), True).add(tr((ball(1, 10)[0]*np.array([5, 2.6, 1.2]), ball(1, 10)[1]), x_, y_, float(hp(np.array([x_]), np.array([y_]))[0])-.2, rot=an_), '#6f94bc')   # huellas
    for x, y, r, h in [(560, 640, 26, 80), (1470, 720, 34, 108), (1430, 790, 22, 64), (120, 760, 30, 96), (700, 1420, 28, 84), (1060, 520, 20, 58), (1480, 1470, 34, 110), (840, 130, 26, 84), (110, 1480, 26, 80)]: cristal(x, y, r, h); sol(x, y, r*1.35); luz(x, y, r*3.4, '150,215,255', .14)
    zona = sbox(30, 30, 1570, 1570).difference(unary_union([circle(C, C, 330), L.buffer(60), circle(1180, 1200, 320), circle(1290, 330, 210), K.buffer(60), circle(960, 1150, 90)])); [copa(x, y, RNG.uniform(58, 84), 'n', i % 3) for i, (x, y) in enumerate(dispersa(zona, 20, 104, 31)) if libre_(x, y, 50)]; RK = [(x, y, RNG.uniform(10, 24)) for x, y in dispersa(zona, 22, 90, 32) if libre_(x, y, 34)]; rocas(RK, ['#7f8b99', '#6f7a88', '#98a4b2'])
    for x, y, s in RK: B(NV(), True).add(tr((ball(1, 12)[0]*np.array([s*.62, s*.5, s*.26]), ball(1, 12)[1]), x-s*.12, y-s*.14, gz(x, y)+s*.72, rot=RNG.uniform(0, 3)), '#f2f8fe')   # gorro de nieve
def hi_vida():   # lo que ha pasado por aquí: huellas, pieles, pescado al aire, colmillos y el campamento
    hd = lambda P, c='#7f9cbc', z=.5: slab(P, gz(P.centroid.x, P.centroid.y)-3, gz(P.centroid.x, P.centroid.y)+z, c, NV(), .3)
    def rastro(Q, paso, ancho, pie):
        L = suave(LineString(Q))
        for k in range(int(L.length/paso)): a, b = L.interpolate(k*paso), L.interpolate(k*paso+3); an = math.atan2(b.y-a.y, b.x-a.x); s = 1 if k % 2 else -1; x, y = a.x-math.sin(an)*ancho*s, a.y+math.cos(an)*ancho*s; tundra(np.array([x]), np.array([y]))[0] < .3 and all(math.hypot(x-u, y-v) > w+10 for u, v, w in DATA['sol']) and pie(x, y, an)
    gordo = lambda x, y, a: (hd(circle(x, y, 13, 20), '#8ca8c6', .4), [hd(circle(*rot2(x, y, a, 13, v), 3.6, 10), '#7894b4', .5) for v in (-7, 0, 7)])
    zarpa = lambda x, y, a: (hd(shapely.affinity.rotate(shapely.affinity.scale(circle(x, y, 6.4, 14), 1, 1.15), math.degrees(a)), '#7f9cbc'), [hd(circle(*rot2(x, y, a, 10, v), 2.5, 8), '#7f9cbc') for v in (-6.6, -2.2, 2.2, 6.6)])
    rastro([(1120, 360), (980, 330), (880, 440), (720, 420), (640, 330), (660, 200), (760, 40), (780, -30)], 36, 15, gordo)   # por aquí vino el mamut
    rastro([(1590, 560), (1440, 600), (1300, 640), (1180, 600), (1130, 480)], 26, 9, zarpa); rastro([(40, 1000), (120, 940), (300, 900), (460, 800), (500, 700)], 26, 9, zarpa)
    for s in (-1, 1): L = suave(LineString([(905, 1180), (820, 1230), (760, 1340), (640, 1360), (520, 1420), (380, 1500), (300, 1640)])).offset_curve(s*13); [hd(LineString([L.interpolate(q), L.interpolate(min(L.length, q+24))]).buffer(2.2, cap_style=2), '#86a2c0', .5) for q in np.arange(0, L.length-6, 22)]   # rodada del trineo
    piel = lambda x, y, a, c, s=1: (lambda P: (slab(P, gz(x, y)-2, gz(x, y)+3.4, c, mat('pelo', .95, noise=.35, nscale=7, bump=.9, bscale=34, ao=.5), 1.6), slab(P.buffer(-6*s), gz(x, y), gz(x, y)+4.2, mix(lin(c), lin('#ffffff'), .28), mat('pelo', .95, noise=.35, nscale=7, bump=.9, bscale=34, ao=.5), 1)))(shapely.affinity.rotate(shapely.affinity.translate(Polygon(suave(LineString([(-30*s, -8*s), (-42*s, -21*s), (-24*s, -16*s), (0, -19*s), (22*s, -15*s), (38*s, -22*s), (32*s, -6*s), (46*s, 0), (32*s, 7*s), (38*s, 22*s), (22*s, 15*s), (0, 19*s), (-24*s, 16*s), (-42*s, 21*s), (-30*s, 8*s), (-44*s, 0), (-30*s, -8*s)])).coords).buffer(0), x, y), math.degrees(a), origin=(x, y)))
    for a, c in ((3.5, '#8a5a3e'), (4.6, '#d8c8ae'), (1.5, '#5f5a5e')): piel(*pol(a, 78, 1180, 1200), a+math.pi/2, c)   # pieles alrededor del fuego
    tenderete(1010, 1300, .5, 78, '#a8764a'); tenderete(1410, 1230, 1.35, 70, '#8a7a6a')
    for x, y, a in ((560, 1130, 1.15),):   # secadero de pescado junto al lago
        def en():
            [B(wood(), True).add(tube([(s*58, v*20, 0), (s*50, 0, 46)], 3.2, 8, 2.2), '#6d4726') for s in (-1, 1) for v in (-1, 1)]; B(wood(), True).add(tube([(-60, 0, 45), (60, 0, 45)], 3, 8), '#7a4f2a')
            for k in range(7): u = -44+k*14.6; c = ['#8aa8c0', '#e08a5a', '#6f8fae'][k % 3]; B(gloss(), True).add(tr((ball(1, 16)[0]*np.array([4.4, 13, 3.6]), ball(1, 16)[1]), u, 11, 40), c); B(gloss()).add(tr(prism([(0, 0), (-6, 10), (0, 7), (6, 10)], 0, 1.6, .3), u, 22, 39), c)
        grupo(en, x, y, gz(x, y), a)
    for x, y, a in ((1392, 1010, .5), (1376, 1022, .7), (610, 1190, 2.2)): z = gz(x, y); u, v = math.cos(a), math.sin(a); B(wood(), True).add(tube([(x-u*44, y-v*44, z+3), (x+u*44, y+v*44, z+5)], 2.4, 7, 2), '#7a4f2a'); B(stone()).add(tr(prism(Polygon([(0, -5), (17, 0), (0, 5), (-3, 0)]), 0, 3, 1), x+u*44, y+v*44, z+4, rot=a), '#5f7690')
    hu = mat('hueso', .5, noise=.12, nscale=4, bump=.2, ao=.6)
    for x, y, a in ((1092, 1052, .95),): [B(hu, True).add(tube(cur([(*rot2(x, y, a, 0, s*52), 0), (*rot2(x, y, a, 8, s*62), 26), (*rot2(x, y, a, 16, s*46), 48), (*rot2(x, y, a, 20, s*14), 58)]), 8, 12, 2), '#f4ecd4') for s in (-1, 1)]   # dos colmillos hacen de puerta al campamento
    x, y, a = 640, 1490, -.35; [B(hu, True).add(tube(cur([(*rot2(x, y, a, q*17, 0), 12), (*rot2(x, y, a, q*17-2, s*22), 20), (*rot2(x, y, a, q*17-6, s*(40-abs(q)*4)), 9), (*rot2(x, y, a, q*17-9, s*(46-abs(q)*5)), -2)]), 3.2, 8, 1.2), '#e8dfca') for q in range(-3, 4) for s in (-1, 1)]; [B(hu, True).add(tr(ball(5.4, 10), *rot2(x, y, a, q*9, 0), 10), '#efe6d0') for q in range(-7, 9)]   # costillar medio enterrado
    [B(wood(), True).add(tr(tr(cyl(6, 46, 12, 1), tilt=('Y', math.pi/2)), 1262, 1010+(-18+(k % 4)*13 if k < 4 else -11+(k-4)*13 if k < 7 else -4), gz(1262, 1010)+6+(0 if k < 4 else 10 if k < 7 else 20), rot=0), pick(['#7a4f2a', '#8a5c34', '#6d4524'])) for k in range(8)]; [B(wood(), True).add(tr(tr(cyl(5, .8, 12, .2), tilt=('Y', math.pi/2)), 1308, 1010+(-18+k*13), gz(1262, 1010)+6), '#d8b078') for k in range(4)]   # leña
    for x, y, s in ((1150, 420, 1), (1402, 268, .8), (1200, 236, .7), (1395, 420, .9)): [B(hielo_()).add(tr(rock(RNG.uniform(5, 13)*s, .8), x+RNG.gauss(0, 20), y+RNG.gauss(0, 14), gz(x, y), rot=RNG.uniform(0, 6)), pick(['#a9d6f0', '#d0ecfa', '#86bce2'], .05)) for _ in range(9)]   # esquirlas al pie del bloque
    hi_ventisca(1290, 330, .3)
# ---------------------------------------------------------------- 9 · fin del mundo
PAT = [rrect(556, 300, 640, 640, 4), rrect(1368, 560, 1450, 640, 4), rrect(110, 955, 190, 1030, 4), rrect(738, 1036, 822, 1350, 4)]   # sendas de losa de la acera a cada portal
CAN_ = rrect(1262, 1352, 1572, 1572, 4); JUE = rrect(120, 1412, 420, 1572, 10)
def de_suelo():
    def cf(X, Y, Z):
        n = sm(.5+1.1*fnoise(X, Y, .0048, 191, 3))[..., None]; k = sm(.5+1.2*fnoise(X, Y, .03, 192, 3))[..., None]; c = lin('#5b4d45')*(1-n)+lin('#94806c')*n; c = c*(1-k*.36)+lin('#6e4c3c')*k*.36   # tierra quemada y ceniza clara a rodales
        u = sm(.5+1.5*fnoise((X*.8+Y*.6)*.25, -X*.6+Y*.8, .03, 193, 3))[..., None]; c = c*(1-u*.24)+lin('#b3a08c')*u*.24   # ceniza peinada por el viento
        for x, y, q in CRA:   # alrededor de cada cráter el suelo está tiznado, con lenguas hacia fuera
            d = np.hypot(X-x, Y-y)/q; a = np.arctan2(Y-y, X-x); s = sm((1.95+.38*np.sin(a*9+q)+.22*np.sin(a*17+2)-d)/.75)[..., None]; c = c*(1-.68*s)+lin('#2a211e')*.0
        return c
    suelo(cf, 5); V = sbox(-20, 640, 1620, 960).difference(circle(C, C, 236)); cells = 74   # carretera partida en placas levantadas
    P_ = [(RNG.uniform(-60, 1660), RNG.uniform(600, 1000)) for _ in range(150)]; v = Voronoi(P_)
    for r in v.regions:
        if r and -1 not in r:
            q = Polygon(v.vertices[r]).intersection(V).buffer(-3)
            for p in polys(q):
                if p.area > 200: a, b = p.centroid.x, p.centroid.y; z = RNG.uniform(1, 6); B(mat('asfalto', .9, noise=.2, nscale=6, bump=.4, bscale=40)).add(prism(Polygon(p.exterior), -10, z, 2), pick(['#3a3a3e', '#44444a', '#323236'], .04)); [slab(k, z-.4, z+.6, '#e0be50', cloth(), .1) for x in range(0, 1600, 110) for k in polys(p.buffer(-1.5).intersection(sbox(x, 796, x+58, 804)))]; [slab(k, z-.4, z+.5, '#cfc8bc', cloth(), .1) for x0 in (300, 1262) for y in range(660, 940, 34) for k in polys(p.buffer(-1.5).intersection(sbox(x0, y, x0+66, y+(10 if y > 930 else 19)))) if k.area > 30 and RNG.random() < .86]; [slab(k, z-.4, z+.5, '#b8b0a4', cloth(), .1) for y in (654, 943) for k in polys(p.buffer(-1.5).intersection(sbox(0, y, 1600, y+4))) if k.area > 8]
def de_barrio():   # lo que era: aceras, portales, una cancha, un parque infantil… y lo primero que vuelve a brotar
    st = stone(); wd = wood(); cl = cloth(); me = metal(); esf = circle(C, C, 256)
    def losetas(R, paso, cols, falta, alza, ang=0):
        x0, y0, x1, y1 = R.bounds
        for a in np.arange(x0, x1, paso):
            for b in np.arange(y0, y1, paso):
                g = sbox(a+1, b+1, a+paso-1, b+paso-1).intersection(R).difference(esf)
                if g.area < paso*paso*.4 or g.geom_type != 'Polygon' or fnoise(np.array([a]), np.array([b]), .013, 194, 2)[0]+RNG.uniform(-.1, .1) > falta: continue
                q = g.centroid; g = g if RNG.random() > .26 else max(polys(g.difference(LineString([(a-9, b+RNG.uniform(0, paso)), (a+paso+9, b+RNG.uniform(0, paso))]).buffer(1.1))), key=lambda k: k.area)
                B(st).add(tr(tr(prism(shapely.affinity.translate(g, -q.x, -q.y), -5, 3.4, 1.3), tilt=('XY'[RNG.randint(0, 1)], RNG.gauss(0, alza))), q.x, q.y, gz(q.x, q.y)+RNG.uniform(-.8, 1), rot=RNG.gauss(0, .025)), pick(cols, .05))
    for y in (600, 962): losetas(sbox(0, y, 1600, y+38), 38, ['#9a9186', '#8a8278', '#a89e90'], .3, .05)
    for y in (639, 955): [B(st).add(tr(cbox(44+RNG.uniform(-6, 2), 8, 9, 2), x, y+RNG.gauss(0, 1.4), gz(x, y)-1, rot=RNG.gauss(0, .035)), pick(['#b3a998', '#9f9585', '#c0b6a4'])) for x in range(24, 1600, 48) if math.hypot(x-C, y-C) > 268 and RNG.random() < .84]
    for R in PAT: losetas(R, 28, ['#a08a72', '#8f7a64', '#ad9880'], .34, .05)
    # media cancha: pista verde y teja cuarteada, con sus líneas y la canasta vencida
    v = shapely.voronoi_polygons(shapely.MultiPoint(np.c_[pts_in(CAN_, 52)]), extend_to=CAN_); x0, y0, x1, y1 = CAN_.bounds; mx = (x0+x1)/2; zona = sbox(mx-44, y0, mx+44, y0+92); arco = circle(mx, y0+20, 128, 60)
    lin_ = unary_union([CAN_.buffer(-7).difference(CAN_.buffer(-10.5)), zona.buffer(1.6).difference(zona.buffer(-1.8)), circle(mx, y0+92, 40, 50).difference(circle(mx, y0+92, 36.6, 50)), arco.difference(circle(mx, y0+20, 124.6, 60))]).intersection(CAN_.buffer(-7))
    for g in v.geoms:
        for p in polys(g.intersection(CAN_).buffer(-1.7)):
            if p.area < 90 or RNG.random() < .06: continue
            q = p.centroid; z = gz(q.x, q.y)+RNG.uniform(1.4, 4.6)
            for R, c in ((zona, '#a8543c'), (CAN_.difference(zona), '#4f7a6a')): [B(mat('asfalto', .9, noise=.2, nscale=6, bump=.4, bscale=40)).add(prism(Polygon(k.exterior), z-9, z, .9), jit(c, .05)) for k in polys(p.intersection(R)) if k.area > 40]
            [slab(k, z-.5, z+.5, '#e4dccb', cl, .1) for k in polys(p.buffer(-1).intersection(lin_)) if k.area > 5]
    def canasta(): B(me, True).add(tube([(0, -26, 0), (0, -10, 30), (0, 4, 44)], 4, 9), '#5a6068'); B(wd).add(tr(tr(cbox(62, 40, 3, 1), tilt=('X', .5)), 0, 12, 40), '#e8e0d0'); B(wd).add(tr(tr(cbox(24, 16, 1.4, .3), tilt=('X', .5)), 0, 16, 43.6), '#c84a34'); B(me, True).add(tr(torus(11, 1.6, 26, 7), 0, 40, 38), '#e8722c'); [B(cl, True).add(tube([(math.cos(a)*10.6, 40+math.sin(a)*10.6, 37), (math.cos(a+.5)*7, 42+math.sin(a+.5)*7, 22)], .7, 4), '#e8e0d0') for a in np.linspace(0, TAU, 11)[:-1]]
    grupo(canasta, mx, y0+4, gz(mx, y0+4), .07); x, y = mx+70, y0+150; B(gloss(), True).add(tr(ball(10, 22), x, y, gz(x, y)+13), '#d8702c'); [B(cl, True).add(tr(tr(torus(10.1, .6, 30, 5), tilt=('XY'[k], 1.1)), x, y, gz(x, y)+13), '#2a1a14') for k in (0, 1)]
    # parque infantil: caucho de colores, columpio con una cadena suelta, balancín y tobogán
    x0, y0, x1, y1 = JUE.bounds; losetas(JUE, 25, ['#5f7f94', '#a8644a', '#b89a54', '#6f8a64'], .36, .03)
    def columpio():
        [B(me, True).add(tube([(s*58, v*20, 0), (s*50, 0, 62)], 3, 8), '#c8543c') for s in (-1, 1) for v in (-1, 1)]; B(me, True).add(tube([(-53, 0, 62), (53, 0, 62)], 3, 8), '#d8a840')
        for u, dy in ((-24, 10), (24, None)): [B(me, True).add(tube([(u+s*8, 0, 61), (u+s*8, 14 if dy else 2+s*10, 17 if dy or s < 0 else 3)], .8, 5), '#a8a098') for s in (-1, 1)]; B(wd).add(tr(tr(cbox(22, 10, 3, 1), tilt=('Y', 0 if dy else .8)), u, 14 if dy else 3, 15 if dy else 9), '#4a6f94')
    grupo(columpio, x0+72, y0+58, gz(x0+72, y0+58), .06)
    def tobogan(): B(gloss()).add(tr(tr(cbox(74, 24, 3, 1), tilt=('Y', .42)), 22, 0, 18), '#d8b040'); [B(gloss()).add(tr(tr(cbox(74, 3, 8, 1), tilt=('Y', .42)), 22, s*12, 19), '#c84a34') for s in (-1, 1)]; [B(me, True).add(tube([(-34, s*10, 0), (-14, s*10, 40)], 2, 7), '#5f7f94') for s in (-1, 1)]; [B(me, True).add(tube([(-34+k*5.6, -10, k*11+4), (-34+k*5.6, 10, k*11+4)], 1.6, 6), '#8a9aa4') for k in range(4)]
    grupo(tobogan, x0+206, y0+48, gz(x0+206, y0+48), .3)
    def balancin(): B(me, True).add(tr(tr(cyl(6, 26, 14, 1), tilt=('X', math.pi/2)), 0, 13, 8), '#5a6068'); B(wd).add(tr(tr(cbox(112, 12, 4, 1.4), tilt=('Y', .16)), 0, 0, 14), '#5a8a6a'); [B(me, True).add(tube([(s*40, -7, 16-s*7), (s*40, 0, 30-s*7), (s*40, 7, 16-s*7)], 1.6, 6), '#d8a840') for s in (-1, 1)]
    grupo(balancin, x0+150, y0+122, gz(x0+150, y0+122), -.2)
    # refugio de quien sigue por aquí: lona, colchón, radio y latas
    def refugio():
        B(cl, True).add((np.array([(a, b, 34-abs(b)*.42+3*math.sin(a*.09)) for a in range(-44, 45, 11) for b in range(-34, 35, 17)]), [[i*5+j, (i+1)*5+j, (i+1)*5+j+1, i*5+j+1] for i in range(8) for j in range(4)]), '#4a7488'); [B(wd, True).add(tr(cyl(2.4, 36, 8, .4), u, 0, 0), '#6d4a30') for u in (-42, 42)]; B(cl, True).add(tr(cbox(70, 34, 8, 4), 4, 56, 0), '#b8a88c'); B(cl, True).add(tr(cbox(40, 35, 4, 2), -12, 56, 7), '#8a3a34'); B(cl, True).add(tr(cbox(16, 26, 6, 3), 30, 56, 7), '#d8d0bc')
        B(me).add(tr(cbox(22, 11, 13, 2), -56, 30, 0), '#3a4650'); B(me, True).add(tube([(-64, 28, 13), (-78, 22, 34)], .8, 5), '#c8c4bc'); B(glow(3)).add(tr(cbox(8, 4, 1, .2), -52, 30, 13), '#ffb84a'); [B(me, True).add(tr(cyl(4, 9, 14, .6), -50+RNG.gauss(0, 9), 60+RNG.gauss(0, 8), 0), pick(['#a8b0b8', '#c8543c', '#d8a840', '#5a8a6a'])) for _ in range(6)]
    grupo(refugio, 92, 286, gz(92, 286), .1)
    # el brote: un corro verde con girasoles dentro de un neumático, y margaritas por las grietas
    x, y = 905, 432; z = gz(x, y); B(mat('goma', .8, noise=.1, nscale=5), True).add(tr(torus(30, 9, 44, 12), x, y, z+6), '#26262a'); slab(circle(x, y, 26), z-4, z+7, '#4a3222', soil(), .6)
    for u, v, h in ((-9, -5, 34), (10, 2, 42), (-2, 12, 28)):
        B(leaf(), True).add(tube([(x+u*.5, y+v*.5, z+6), (x+u, y+v, z+h)], 1.7, 7), '#4f8f3a'); [B(gloss(), True).add(tr(tr(prism([(0, -1.6), (6, -3), (12, 0), (6, 3), (0, 1.6)], 0, .8, .2), tilt=('Y', -.2)), x+u, y+v, z+h, rot=k*TAU/13), pick(['#ffd23a', '#ffbe2a'])) for k in range(13)]; B(soil(), True).add(tr(cyl(5, 3, 18, 1), x+u, y+v, z+h-.4), '#5a3218')
    X, Y = pts_in(circle(x, y, 24), 16); matas(X, Y, 11, ['#4f8f3a', '#74b850'], None, 8, alto=1.4); G = irreg(circle(x, y, 74), -22, 20, 195, 26, 6).difference(circle(x, y, 38)); briznas(G, .09, ('#4a7a34', '#86b84e', '#b8d870'), (5, 11), 2.4); X, Y = pts_in(G, 26); matas(X, Y, 8, ['#5a9a40'], ['#fff6e0', '#ffe27a'], 6, 6)
    X, Y = pts_in(unary_union([sbox(0, 604, 1600, 640), sbox(0, 960, 1600, 996)]+PAT).difference(esf), 90); matas(X, Y, 8, ['#5a8a3e', '#7aa850'], ['#fff6e0', '#f0c84a'], 7, 5)
    # papeles y periódicos que se llevó el viento
    X, Y = pts_in(sbox(30, 30, 1570, 1570).difference(unary_union([esf]+[circle(*c) for c in CRA])), 70); [B(cl).add(tr(tr(cbox(RNG.uniform(9, 14), 8, .7, .1), tilt=('Y', RNG.gauss(0, .2))), a, b, gz(a, b)+1.4, rot=RNG.uniform(0, 6)), pick(['#d8cfbc', '#c4baa6', '#e8e0cf'])) for a, b in zip(X, Y)]
def de_grava():   # ceniza, cascajo y matojos secos: el suelo no puede ser un color liso
    Z = sbox(10, 10, 1590, 1590).difference(unary_union([circle(C, C, 246), sbox(0, 640, 1600, 960)]+[circle(x, y, r*.5) for x, y, r in CRA])); X, Y = pts_in(Z, 900)
    for x, y in zip(X, Y): s = RNG.uniform(2, 6.5); B(stone()).add(tr(rock(s, .7), x, y, gz(x, y)+s*.2, rot=RNG.uniform(0, 6)), pick(['#7a6e64', '#8a7d70', '#463e3a', '#94604c'], .06))
    H = [irreg(circle(x, y, q), -14, 18, int(x), 24, 6) for x, y, q in ((250, 540, 70), (900, 480, 60), (1480, 1120, 76), (560, 1240, 84), (960, 1130, 50), (90, 80, 90), (1500, 140, 90), (640, 480, 60))]; briznas(unary_union(H).difference(unary_union([circle(C, C, 250), circle(905, 432, 76), CAN_, JUE]+PAT)), .042, ('#7a6838', '#b09a54', '#d8c47c'), (6, 13), 2.4)
class _Nada:
    def add(self, *a, **k): return self
def de_reloj():   # el gran reloj partido; la esfera la modela esfera_rota y la de antes solo gasta su azar
    global B; b = B; B = lambda *a, **k: _Nada()
    try: de_reloj_()
    finally: B = b
    e = RNG.getstate(), NR.bit_generator.state; esfera_rota(); RNG.setstate(e[0]); NR.bit_generator.state = e[1]
def _w1(x, y, s): return gnoise(x, y, s, 7, 3)
def raja(P, w0, w1_, R, mas=0):   # grieta mellada de ancho cambiante, de w0 a w1_; `mas` la ensancha por igual (para el tizne)
    Q = np.array(LineString(P).segmentize(5).coords); x, y = Q[:, 0], Q[:, 1]
    x, y = x+15*_w1(x, y, .021)+7*_w1(x+90, y, .07)+3*_w1(x, y+300, .19), y+15*_w1(x+500, y, .021)+7*_w1(x, y+700, .07)+3*_w1(x+41, y+33, .19)
    n = len(x); t = np.linspace(0, 1, n); dx, dy = np.gradient(x), np.gradient(y); d = np.maximum(np.hypot(dx, dy), 1e-6); nx, ny = -dy/d, dx/d; al = lambda a, b: np.array([R.uniform(a, b) for _ in range(n)])
    k = np.maximum(.35, (w0*(1-t)+w1_*t)*(.55+1.65*np.abs(_w1(x, y, .05))+al(0, .3)))+mas; u, v = k*al(.6, 1.3), k*al(.6, 1.3)
    return Polygon(list(zip(x+nx*u, y+ny*u))+list(zip(x-nx*v, y-ny*v))[::-1]).buffer(0)
def esfera_rota():   # grietas de verdad: unas pocas fallas anchas y melladas que se afilan, y el resto pelos; cada trozo se hunde por su cuenta
    R = random.Random(4); cir = circle(C, C, 236, 160)
    F = []; pt = lambda a, r: (C+math.cos(a)*r, C+math.sin(a)*r)
    NUC = pt(.7, 34); A_ = [.25, 2.65, 4.75]   # tres fallas (con cinco no se leían las agujas) que nacen cerca del eje y llegan al borde; lo demás son pelos por los que apenas asoma la lava: la esfera se sigue leyendo
    for i, a in enumerate(A_):
        m = [NUC]+[pt(a+.16*math.sin(i*2.3+q*1.9), 34+q*41) for q in range(1, 6)]; F.append(raja(m, R.uniform(1.8, 3), R.uniform(4.5, 7.5), R))
        for q in ((3,) if i % 2 else (2, 4)):   # alguna rama
            s = 1 if (i+q) % 2 else -1; r0 = 34+q*41; b0 = m[q]; F.append(raja([b0, pt(a+s*.26, r0+22), pt(a+s*.46, r0+R.uniform(10, 34))], R.uniform(1.3, 2.4), .35, R)); R.random() < .4 and F.append(raja([pt(a+s*.26, r0+22), pt(a+s*.33, r0+58)], 1.8, .35, R))
    arco = lambda a0, a1, r, w: F.append(raja([pt(a0+(a1-a0)*q/6, r+10*math.sin(q*1.7+a0*3)) for q in range(7)], w, w*.7, R))
    for i in range(3): a0, a1 = A_[i], (A_+[A_[0]+TAU])[i+1]; arco(a0, a1, [150, 178, 96][i], [1.1, 1.3, 1][i])
    G = unary_union(F).buffer(.01); resto = cir.difference(G); viva = []
    for p in polys(resto):
        if p.area < 40: continue
        if p.area < 900: z, ti = R.uniform(-9, -4), .05
        else: z, ti = R.uniform(-3.5, 3), .012
        viva.append((p, z))
    MA = gold(); MW = wood()
    for p, z in viva:
        tono = R.uniform(-.05, .05)
        for a0, a1, c, m in ((0, 40, '#b8862f', MA), (40, 110, '#8a5a34', MW), (110, 204, '#d8c49a', MW), (204, 236, '#a87a2c', MA)):
            g = circle(C, C, a1, 80).difference(circle(C, C, a0, 60)) if a0 else circle(C, C, a1)
            for k in polys(p.intersection(g)):
                k = k.buffer(-.35).simplify(.25)
                for q in polys(k) if not k.is_empty else []:
                    if q.area < 12: continue
                    q = Polygon(q.exterior); col = np.clip(mix(c, '#2a2420', .22)*(1+tono), 0, 1); d1 = q.intersection(p.buffer(-3.2)); d2 = q.intersection(p.buffer(-1.3)).difference(p.buffer(-3.2))
                    slab(q.difference(p.buffer(-1.3)), -16, z, '#1c100b', m, 0); slab(d2, -16, z, mix(col, '#4a2413', .72), m, 0); slab(d1, -16, z, col, m, 0)   # el canto, carbonizado
        [B(MW).add(prism(k, z-1, z+1.6, .5), '#2a1810') for i, a in doce() for k in polys(p.buffer(-1).intersection(shapely.affinity.rotate(sbox(C+136, C-(8 if i % 3 == 0 else 5), C+184, C+(8 if i % 3 == 0 else 5)), math.degrees(a), origin=(C, C)))) if k.area > 6]
        if p.area > 900:   # ceniza y tizne junto a las grietas
            for _ in range(int(p.area/900)): q = p.exterior.interpolate(R.random(), normalized=True); B(stone()).add(tr(rock(R.uniform(1.6, 4), .7), q.x+R.uniform(-9, 9), q.y+R.uniform(-9, 9), z, rot=R.uniform(0, 6)), R.choice(['#3a302a', '#5a4a3e', '#2a2220']))
def de_reloj_():
    hoyo(circle(C, C, 237)); pool(circle(C, C, 240), -17, lava('lavar', 3.2, 2.1, core='#ffc860'), 10); ringstones(C, C, 232, 252, 44, -8, 5, ['#5a524c', '#6a6058', '#4a4340'], gap=4); luz(C, C, 260, '255,120,50', .2); P_ = [pol(RNG.uniform(0, TAU), 236*math.sqrt(RNG.random())) for _ in range(34)]+[pol(k*TAU/16, 420) for k in range(16)]; v = Voronoi(P_); cir = circle(C, C, 232)
    for r in v.regions:
        if r and -1 not in r:
            for p in polys(Polygon(v.vertices[r]).intersection(cir).buffer(-3.4)):
                if p.area < 120: continue
                z = RNG.uniform(-3, 3)
                for a0, a1, c, m in ((0, 40, '#b8862f', gold()), (40, 110, '#8a5a34', wood()), (110, 204, '#d8c49a', wood()), (204, 236, '#a87a2c', gold())):
                    g = circle(C, C, a1, 80).difference(circle(C, C, a0, 60)) if a0 else circle(C, C, a1); [B(m).add(prism(Polygon(k.buffer(-.3).simplify(.3).exterior) if k.buffer(-.3).geom_type == 'Polygon' else Polygon(k.exterior), -16, z, 1.2), jit(mix(c, '#2a2420', .25), .05)) for k in polys(p.intersection(g)) if k.area > 20]
                [B(wood()).add(prism(k, z-1, z+1.6, .5), '#2a1810') for i, a in doce() for k in polys(p.buffer(-1).intersection(shapely.affinity.rotate(sbox(C+136, C-(8 if i % 3 == 0 else 5), C+184, C+(8 if i % 3 == 0 else 5)), math.degrees(a), origin=(C, C))))]
def de_edificio(x, y, w, d, r, sd, uso='casa'):   # edificio abierto en canal: habitaciones a la vista, muros rotos y un resto de azotea. uso: casa | aula | tienda | cafe
    R = random.Random(sd); cx, cy = w*.46, d*.42; M_ = math.hypot(w, d)
    def alto(u, v): return min(66, max(0, (math.hypot(u-cx, v-cy)/M_-.17)*150+R.uniform(-9, 9)))
    def muro(a, b, g, col, hmax=66):
        L = math.hypot(b[0]-a[0], b[1]-a[1]); n = max(2, round(L/17)); an = math.atan2(b[1]-a[1], b[0]-a[0])
        for k in range(n):
            t = (k+.5)/n; u, v = a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t; h = min(hmax, alto(u, v)); h = min(h, 22) if g > 9 and k % 5 in (2, 3) else h
            if h > 7: B(stone()).add(tr(cbox(L/n+.6, g, h, 1.4), u, v, 7, rot=an), pick([col, mix(col, '#2a2420', .12)], .04)); h > 44 and B(stone()).add(tr(cbox(L/n-1, g-3, 2, .6), u, v, 7+h, rot=an), mix(col, '#ffffff', .22)); g > 9 and 15 < h <= 22 and B(glass('#bfe0ea', .04)).add(tr(cbox(L/n*.7, 1.6, R.uniform(8, 20), .3), u, v, 7+h, rot=an), '#cfeaf2')
    def en():
        B(stone()).add(tr(cbox(w+10, d+10, 8, 2), 0, 0), '#6a625a'); mu, mv = R.uniform(-.08, .08)*w, R.uniform(-.06, .1)*d; SU = [('#a8744a', '#99683f', wood), ('#d8d0c0', '#5a7a86', gloss), ('#8a5a48', '#94634f', cloth), ('#c8b890', '#b0a078', wood)]; R.shuffle(SU); SU = dict(casa=SU, aula=[('#a87c4c', '#96693c', wood)]*4, tienda=[('#dcd8cc', '#b4c4c4', gloss)]*4, cafe=[('#e6e0d0', '#34343c', gloss)]*4)[uso]; ESQ = [(-w/2, -d/2, mu, mv), (mu, -d/2, w/2, mv), (-w/2, mv, mu, d/2), (mu, mv, w/2, d/2)]
        for (x0, y0, x1, y1), (c1, c2, m) in zip(ESQ, SU):
            nx, ny = max(1, round((x1-x0-12)/17)), max(1, round((y1-y0-12)/17))
            for i in range(nx):
                for j in range(ny):
                    u, v = x0+6+(i+.5)*(x1-x0-12)/nx, y0+6+(j+.5)*(y1-y0-12)/ny
                    if math.hypot(u-cx, v-cy) > M_*.13+R.uniform(-9, 14) and R.random() > .05: B(m()).add(tr(cbox((x1-x0-12)/nx-.9, (y1-y0-12)/ny-.9, 2.4, .5), u, v, 7), jit(mix(c1 if (i+j) % 2 else c2, '#3a322c', R.uniform(.05, .3)), .03))
        col = ['#b89a80', '#a8a094', '#b8806a', '#9aa08c'][sd//4 % 4]
        for a, b in (((-w/2, -d/2), (w/2, -d/2)), ((w/2, -d/2), (w/2, d/2)), ((w/2, d/2), (-w/2, d/2)), ((-w/2, d/2), (-w/2, -d/2))): muro(a, b, 12, col)
        if uso == 'aula': muro((mu+w*.03, -d/2+6), (mu+w*.03, mv-16), 6, '#d8ccb8', 52)
        if uso == 'casa': muro((mu, -d/2+6), (mu, mv-22), 6, '#d8ccb8', 52); muro((mu, mv+20), (mu, d/2-6), 6, '#d8ccb8', 52); muro((-w/2+6, mv), (mu-24, mv), 6, '#d8ccb8', 52); muro((mu+22, mv), (w/2-6, mv), 6, '#d8ccb8', 52)
        X0, Y0 = -w/2, -d/2   # muebles que se quedaron
        if uso == 'casa':
            B(wood()).add(tr(cbox(34, 52, 9, 2), mu+34, Y0+42, 9), '#7a4d30'); B(cloth()).add(tr(cbox(31, 49, 7, 3), mu+34, Y0+42, 17), '#e4dccb'); B(cloth()).add(tr(cbox(32, 32, 4, 3), mu+34, Y0+52, 22), ['#4a6a9a', '#a8483a', '#5a8a5a', '#c8923a'][sd//4 % 4]); B(cloth()).add(tr(cbox(22, 11, 5, 3), mu+34, Y0+22, 23), '#f4eee0')
            B(cloth()).add(tr(cbox(22, 56, 13, 4), X0+26, (mv+d/2)/2, 9), '#a8553a'); B(cloth()).add(tr(cbox(8, 56, 24, 4), X0+17, (mv+d/2)/2, 9), '#96482f'); B(wood()).add(tr(cbox(24, 34, 11, 2), X0+58, (mv+d/2)/2, 9, rot=.2), '#8a5a34'); B(gloss()).add(tr(cbox(18, 13, 11, 2), X0+58, (mv+d/2)/2, 20, rot=.3), '#2a2a30')
        elif uso == 'aula':   # pupitres, la pizarra en el suelo con la última lección y el globo terráqueo
            for k, (u, v) in enumerate([(X0+w*(.14+.2*i), Y0+d*(.6+.2*j)) for j in range(2) for i in range(3)]+[(X0+w*.66, Y0+d*.46), (X0+w*.44, Y0+d*.44)]):
                g = R.uniform(-.2, .2)+(.9 if k == 4 else 0); grupo(lambda: (B(wood()).add(tr(cbox(30, 18, 3, 1), 0, 0, 20), '#c8965a'), [B(metal()).add(tr(cbox(3, 3, 12, .5), s*12, q*6, 9), '#5a5a60') for s in (-1, 1) for q in (-1, 1)], B(gloss()).add(tr(cbox(15, 14, 9, 2), 0, 20, 9), ['#d8743a', '#4a86a8', '#5a9a5a'][k % 3]), B(gloss()).add(tr(cbox(15, 4, 18, 1.5), 0, 27, 9), ['#d8743a', '#4a86a8', '#5a9a5a'][k % 3]), B(cloth()).add(tr(cbox(10, 13, .8, .2), R.uniform(-6, 6), 0, 23, rot=R.uniform(-.4, .4)), '#f4f0e4')), u, v, 0, g)
            B(wood()).add(tr(cbox(88, 46, 4, 1.4), X0+w*.8, Y0+d*.2, 10, rot=.12), '#8a5a34'); B(cloth()).add(tr(cbox(80, 38, 1.4, .3), X0+w*.8, Y0+d*.2, 13.6, rot=.12), '#2c5a48'); [B(cloth(), True).add(tube([(X0+w*.8-32+k*16, Y0+d*.2-9+k*2, 15.4), (X0+w*.8-22+k*16, Y0+d*.2-8+k*2, 15.4)], 1, 5), '#f4f4ec') for k in range(4)]; B(cloth(), True).add(tr(torus(9, 1, 24, 5), X0+w*.86, Y0+d*.26, 15.2), '#f4f4ec')
            B(gloss(), True).add(tr(ball(11, 20), X0+w*.93, Y0+d*.42, 20), '#3f86b8'); [f_E(X0+w*.93+a, Y0+d*.42+b, 28, 4.4, 3.4, 2.4, '#6aa84a', cloth()) for a, b in ((-3, -2), (4, 3))]
        elif uso == 'tienda':   # estanterías con lo que nadie llegó a llevarse, mostrador, nevera y un carro volcado
            GE = ['#d8483a', '#e8b43a', '#4a8ac0', '#5aa05a', '#e8e0d0', '#c86a9a']
            for k, v in enumerate((Y0+d*.2, Y0+d*.38)):
                L_ = w*.4; u0 = X0+w*.72; B(metal()).add(tr(cbox(L_, 15, 22, 1.5), u0, v, 9), '#8a929a'); [B(gloss()).add(tr(cbox(R.uniform(6, 9), 9, R.uniform(5, 10), 1.4), u0-L_/2+7+i*10.5, v, 31), GE[R.randrange(6)]) for i in range(int(L_/10.5)) if R.random() > .28]
            B(wood()).add(tr(cbox(16, 62, 21, 3), X0+w*.36, Y0+d*.77, 9), '#a8743a'); B(gloss()).add(tr(cbox(12, 15, 11, 2), X0+w*.36, Y0+d*.7, 30), '#3a3e46'); B(gloss()).add(tr(cbox(24, 40, 34, 3), X0+20, Y0+d*.8, 9), '#e4ecf0'); B(glass('#9ad0e8', .05)).add(tr(cbox(18, 34, 1.4, .4), X0+20, Y0+d*.8, 43), '#a8d8ea')
            grupo(lambda: ([B(metal(), True).add(tube([(-16, y_, 12), (16, y_, 12)], 1.1, 5), '#c4ccd4') for y_ in (-10, -5, 0, 5, 10)], [B(metal(), True).add(tube([(x_, -10, 13), (x_, 10, 13)], 1.1, 5), '#c4ccd4') for x_ in (-16, -8, 0, 8, 16)], B(gloss(), True).add(tube([(-22, -11, 17), (-22, 11, 17)], 2, 8), '#d8483a')), X0+w*.54, Y0+d*.66, 0, .6); [f_E(X0+w*R.uniform(.42, .7), Y0+d*R.uniform(.52, .84), 13, 4, 4, 4, GE[k % 6], gloss()) for k in range(9)]
        else:   # cafetería: barra con taburetes, veladores y una taza enorme que fue el letrero
            B(wood()).add(tr(cbox(w*.42, 20, 24, 3), X0+w*.76, Y0+32, 9), '#7a4a2a'); B(gloss()).add(tr(cbox(w*.44, 24, 3, 1.4), X0+w*.76, Y0+32, 33), '#d8c8b0'); [(B(metal(), True).add(tr(cyl(2.4, 12, 10, .4), X0+w*.6+k*24, Y0+56, 9), '#8a8a90'), B(gloss(), True).add(tr(cyl(8, 4, 24, 1.6), X0+w*.6+k*24, Y0+56, 20), '#c8402e')) for k in range(4)]; B(metal()).add(tr(cbox(30, 16, 17, 3), X0+w*.68, Y0+31, 36), '#b8bcc4'); [B(gloss(), True).add(tr(lathe([(3.4, 0), (4.6, 6), (3.6, 6), (3, 1.4)], 16), X0+w*.8+k*11, Y0+31, 36), '#ffffff') for k in range(3)]
            for k, (u, v) in enumerate(((X0+w*.14, Y0+d*.74), (X0+w*.32, Y0+d*.8), (X0+w*.5, Y0+d*.66))): B(gloss(), True).add(tr(cyl(15, 3, 36, 1.2), u, v, 26), '#f0ece0'); B(metal(), True).add(tr(cyl(2.6, 17, 12, .4), u, v, 9), '#6a6a70'); [B(cloth(), True).add(tr(cyl(8, 11, 24, 2), *pol(k+s*2.1, 24, u, v), 9), '#c8402e' if s else '#e8b43a') for s in range(3)]
            grupo(lambda: (B(gloss(), True).add(tr(lathe([(16, 0), (22, 10), (23, 25), (19, 25), (17, 16)], 36), 0, 0), '#f4f0e8'), B(gloss(), True).add(tr(cyl(19, 2, 36, .4), 0, 0, 19), '#5a3418'), B(gloss(), True).add(tr(torus(9, 3.2, 26, 9), 27, 0, 13, tilt=('X', 1.57)), '#f4f0e8')), X0+w*.7, Y0+d*.72, 7, .5)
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
def meteorito(x, y, R=47):   # hierro del cielo a medio hundir: picado de cráteres, con el canto al rojo y vetas que aún arden (azar propio)
    G = random.Random(12); hoy = [(G.uniform(-.62, .62), G.uniform(-.62, .62), G.uniform(.1, .27)) for _ in range(13)]; na, nr = 150, 60
    def H(u, v):   # altura en coordenadas de la piedra
        q = np.hypot(u, v); a = np.arctan2(v, u); b = 1+.09*np.sin(a*2+.8)+.06*np.sin(a*3+2.1)+.035*np.sin(a*7); t = np.clip(1-(q/b)**2.6, 0, 1); h = 44*t**.55+4.5*gnoise(u*R, v*R, .05, 31, 3)*t
        for cx, cy, r in hoy: d = np.hypot(u-cx, v-cy)/r; h = h-13*r/.2*np.clip(1-d*d, 0, 1)**1.2*.55+3.4*np.exp(-((d-1.08)/.2)**2)
        return h
    A_, Q_ = np.meshgrid(np.linspace(0, TAU, na, endpoint=False), np.linspace(0, 1, nr)**.8); b = 1+.09*np.sin(A_*2+.8)+.06*np.sin(A_*3+2.1)+.035*np.sin(A_*7); U, W_ = np.cos(A_)*Q_*b, np.sin(A_)*Q_*b; Z = H(U, W_); V = np.c_[(x+U*R).ravel(), (y+W_*R).ravel(), (Z-3).ravel()]
    F = [[i*na+k, i*na+(k+1) % na, (i+1)*na+(k+1) % na, (i+1)*na+k][::-1] for i in range(nr-1) for k in range(na)]; g_ = np.clip(.5+gnoise(U*R, W_*R, .06, 32, 3)*1.6, 0, 1)[..., None]; C = lin('#3b302b')*g_+lin('#1c1614')*(1-g_); e = np.clip((Q_-.8)/.2, 0, 1)[..., None]**1.6; C = C*(1-e)+lin('#c2411a')*e
    B(stone(), True).add((V, F), C.reshape(-1, 3))
    def veta(a, q0, q1, w, n=9):   # grieta encendida que serpentea a trompicones y a veces se parte en dos
        P = []; a0 = a
        for k in range(n): q = q0+(q1-q0)*k/(n-1); a0 += G.uniform(-.24, .24)*(1.1-q); u, v = math.cos(a0)*q, math.sin(a0)*q; P.append((x+u*R, y+v*R, float(H(np.array(u), np.array(v)))-3+.3))
        for k in range(n-1): B(glow(6), True).add(tube([P[k], P[k+1]], w*(1-.75*k/n), 6, w*(1-.75*(k+1)/n)), '#ff9a2e' if k < n*.6 else '#ff5a1a')
        return a0
    for a, w, q1 in ((.4, 1.9, .16), (1.5, 1.2, .42), (2.5, 2.1, .1), (3.9, 1.6, .3), (5.2, 1.8, .2)): b_ = veta(a, .97, q1, w); veta(a+.05, .7, .45, w*.6, 5) if w > 1.5 else None
    for _ in range(22): a = G.uniform(0, TAU); d = G.uniform(62, 150); B(glow(3) if G.random() < .45 else stone(), True).add(tr(rock(1, .8), x+math.cos(a)*d, y+math.sin(a)*d, 0, s=G.uniform(1.6, 4)), '#ff7a26' if G.random() < .5 else '#2c2320')
def de_crater(x, y, r, meteor=False):
    ringn = 26
    for i in range(int(r*.7)): a = RNG.uniform(0, TAU); q = r*RNG.uniform(.86, 1.3); s = RNG.uniform(4, 15)*(1.25-abs(q/r-1)); B(stone()).add(tr(rock(s, .75), x+math.cos(a)*q, y+math.sin(a)*q, gz(x+math.cos(a)*q, y+math.sin(a)*q)+s*.2), pick(['#4a423e', '#5c5048', '#342e2b'])); s > 11 and sol(x+math.cos(a)*q, y+math.sin(a)*q, s)
    K = irreg(circle(x, y, r*.36), -7, 9, int(x+y)); hoyo(K); pool(K.buffer(4), -26, lava('lavacr', 3.4, 1.9), 10); poza(K, 'lava'); luz(x, y, r*1.8, '255,120,50', .22); DATA['agua'] += [[round(x), round(y), round(r*.34)]]; lamp(x, y, 40, '#ff6a2a', 20, 26)
    if meteor: rock(46, .95, .3); e = RNG.getstate(), NR.bit_generator.state; meteorito(x+6, y-4); RNG.setstate(e[0]); NR.bit_generator.state = e[1]; sol(x+6, y-4, 48)
def hf_fin(X, Y):
    h = 9*fnoise(X, Y, .006, 95, 3)*llano(X, Y)
    for x, y, r in CRA: d = np.hypot(X-x, Y-y)/r; h = h-34*np.exp(-(d*1.5)**2)*1+20*np.exp(-((d-1.02)/.2)**2)
    return h*(np.abs(Y-C) > 150)+0*X
CRA = [(1230, 1210, 150), (330, 330, 110), (380, 1290, 100), (1130, 330, 96)]
def de_brocal():   # brocal roto alrededor del reloj: tapa el corte del suelo y deja pasar las grietas de lava
    seed(4711); gr = [(i*TAU/7+.35) % TAU for i in range(7)]; a = 0
    while a < TAU:
        w = RNG.uniform(.07, .14); m = a+w/2; d = min(abs((m-q+math.pi) % TAU-math.pi) for q in gr); fin = abs((m-5.168+math.pi) % TAU-math.pi)
        if d > .05+w/2 and fin > .2+w/2:
            r0, r1 = RNG.uniform(231, 234.5), RNG.uniform(256, 267); n = 6; o = [pol(a+.006+(w-.012)*k/(n-1), r1+RNG.uniform(-2.5, 1.5)) for k in range(n)]+[pol(a+.006+(w-.012)*k/(n-1), r0+RNG.uniform(-1, 1.5)) for k in range(n-1, -1, -1)]
            z = RNG.uniform(4, 9); B(stone()).add(prism(Polygon(o).buffer(0), -14, z, 1.8), pick(['#6a6058', '#7d7268', '#574e48', '#8a7d70'], .06))
        a += w
    for x, y, r in CRA:   # costra de roca quemada en la orilla de cada charco de lava: tapa el corte recto del suelo
        L = LineString(irreg(circle(x, y, r*.36), -7, 9, int(x+y)).exterior.coords); d = 0
        while d < L.length: s = RNG.uniform(3.4, 7.5); p = L.interpolate(d); d += s*1.25; B(stone()).add(tr(rock(s, .62, .3), p.x+RNG.uniform(-1.5, 1.5), p.y+RNG.uniform(-1.5, 1.5), gz(p.x+(p.x-x)*.12, p.y+(p.y-y)*.12)+s*.1, rot=RNG.uniform(0, 6)), pick(['#2e2624', '#3c322e', '#241e1d', '#4a3a34'], .05))
    for k in range(70):   # cascotes caídos a los dos lados, que rompen el círculo
        q, r, s = RNG.uniform(0, TAU), RNG.choice([RNG.uniform(262, 284), RNG.uniform(262, 272)]), RNG.uniform(3, 8.5)
        if min(abs((q-g+math.pi) % TAU-math.pi) for g in gr) < .07: continue
        x, y = pol(q, r); B(stone()).add(tr(rock(s, .7), x, y, gz(x, y)+s*.25, rot=RNG.uniform(0, 6)), pick(['#7a6e64', '#8a7d70', '#574e48', '#94604c'], .06))
def de_casas():   # cuatro ruinas distintas. Primero se montan en falso las de antes: gastan el mismo azar y así todo lo demás del mapa cae donde estaba
    n0 = {k: (len(b.V), len(b.S), b.nv) for k, b in BS.items()}; d0 = {k: len(v) for k, v in DATA.items() if isinstance(v, list)}; [de_edificio(*q) for q in ((600, 210, 250, 170, 0, 4), (1410, 460, 210, 230, 0, 8), (150, 1130, 180, 230, 0, 12), (780, 1420, 270, 170, 0, 16))]
    for k in list(BS):
        b = BS[k]; n, m_, nv = n0.get(k, (0, 0, 0)); [q.__delitem__(slice(n, None)) for q in (b.V, b.I, b.N, b.C, b.S, b.Nr)]; b.nv = nv
        if not n: del BS[k]
    [DATA[k].__delitem__(slice(n, None)) for k, n in d0.items()]; st, sn = RNG.getstate(), NR.bit_generator.state
    de_edificio(600, 210, 250, 170, 0, 4); de_edificio(1410, 460, 230, 210, math.pi/2, 8, 'aula'); de_edificio(150, 1130, 230, 180, -math.pi/2, 12, 'tienda'); de_edificio(780, 1420, 270, 170, math.pi, 16, 'cafe'); RNG.setstate(st); NR.bit_generator.state = sn
def de_todo():
    [de_crater(*c, meteor=i == 0) for i, c in enumerate(CRA)]
    for i in range(7):   # grietas de lava que salen del reloj
        a = i*TAU/7+.35; P_ = [pol(a+RNG.uniform(-.1, .1), q) for q in range(238, 420+RNG.randint(0, 200), 44)]; hz = lambda X, Y: np.maximum(M.hf(X, Y), 5); R_ = random.Random(60+i); Q_ = [pol(a, 226)]+P_[1:]; nu = [Q_]+[[Q_[k], pol(a+s_*.13, 238+44*k+34), pol(a+s_*.2, 238+44*k+66)] for k, s_ in ((1, 1), (2, -1), (3, 1)) if k < len(Q_)]
        for k, P1 in enumerate(nu):   # tizne, brasa y corazón casi blanco: mellada y afilada, con sus ramas
            w = 7.5 if k == 0 else 3
            for m_, f, c, mt, z_ in ((4.5, 1, '#241612', stone(), 1.1), (0, 1, '#f0540f', glow(1.7), 1.7), (0, .42, '#ffc45a', glow(3), 2.2)): R1 = random.Random(60+i*9+k); drape(raja(P1, w*f, .3, R1, m_), hz, z_, c, mt, 18)
        luz(*P_[1], 70, '255,120,50', .3)
    de_casas()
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
    for x, y in ((320, 1010), (1290, 1000), (900, 590)): z = gz(x, y); B(metal()).add(tr(cbox(6, 6, 38, 1), x, y, z), '#8a8278'); inclina(lambda: (B(metal()).add(tr(prism(star(0, 0, 34, 34, 4, 0), 0, 3, 1)), '#e8a83a'), words('FIN', 0, 2, 38, 3.4, .8, '#241a14', NEG)), x, y+6, z+44, .7); sol(x, y, 9)
# ---------------------------------------------------------------- qué lleva cada época
def onda(k, s, sd): return lambda X, Y: k*fnoise(X, Y, s, sd, 3)*llano(X, Y)
SOL = dict(sun=3.3, elev=48, az=-128, warm=(1, .88, .72), sky=(.5, .62, .88), skyk=.86, soft=2.4)
EPOCAS = {
    'oficina': (None, dict(sun=2.3, elev=58, warm=(1, .88, .7), sky=(.95, .82, .68), skyk=.78, soft=7), [of_reloj, of_archivo, of_puestos, of_reunion, of_salas, of_vida, of_suelo, of_tejido]),
    'prehistoria': (onda(13, .004, 44), dict(), [pr_reloj, pr_todo, pr_vida, pr_suelo]),
    'vikinga': (lambda X, Y: onda(10, .004, 54)(X, Y)+9*nevado(X, Y), dict(sun=2.9, elev=40, warm=(1, .86, .72), sky=(.52, .64, .9)), [vi_reloj, vi_todo, vi_fragua, vi_suelo]),
    'medieval': (None, dict(), [me_reloj, me_muralla, me_todo, me_suelo, me_vida]),
    'futuro': (None, dict(sun=1.05, elev=56, warm=(.8, .86, 1), sky=(.4, .5, .9), skyk=.5, soft=6), [fu_reloj, fu_suelo, fu_todo, fu_vida]),
    'oeste': (onda(7, .005, 64), dict(sun=3.5, elev=42, warm=(1, .82, .6)), [oe_reloj, oe_rodadas, oe_todo, oe_vida, oe_suelo, oe_polvo]),
    'egipto': (onda(8, .005, 74), dict(sun=3.5, elev=46, warm=(1, .86, .66)), [eg_reloj, eg_todo, eg_vida, eg_suelo]),
    'hielo': (hf_hielo, dict(sun=2.5, elev=36, warm=(1, .84, .68), sky=(.46, .6, .95), skyk=.78), [hi_reloj, hi_todo, hi_vida, hi_suelo]),
    'destruccion': (hf_fin, dict(sun=2.9, elev=36, warm=(1, .72, .5), sky=(.62, .5, .54), skyk=.85, soft=4), [de_reloj, de_todo, de_barrio, de_grava, de_suelo, de_brocal]),
}
if __name__ == '__main__':
    k = sys.argv.pop(2); h, s, P_ = EPOCAS[k]; mundo(1600, h or (lambda X, Y: np.zeros(np.shape(X)))); M.sol = {**SOL, **s}; DATA['W'] = 1600; correr('era_'+k, P_)
