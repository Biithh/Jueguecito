"""Colegio de magia (3200×3200, interior): nueve estancias unidas por cuatro pasillos: biblioteca, observatorio, pociones, invernadero, gran comedor, sala común, patio con árbol viejo, vestíbulo y ajedrez gigante.
Diseño propio, con cuatro casas inventadas (Luna, Sol, Hoja y Ola). Las puertas que se mueven las pone el juego (js/146-fotos.js). python hogwarts.py salida.png [escala] [muestras] [caja] · … piezas"""
from mapa import *
import gente as ge, shapely.ops
mundo(3200, lambda X, Y: np.zeros(np.shape(X))); M.sol = dict(sun=1.15, elev=50, az=-128, warm=(.78, .84, 1), sky=(.52, .56, .86), skyk=.62, soft=6)
LAT = '#e0b04a'; CAS = [('#2f4a8f', '#c8d4f0', 'luna'), ('#a8352c', '#f6cf5a', 'sol'), ('#2f6a42', '#e0d89a', 'hoja'), ('#5a3a86', '#8fe0e8', 'ola')]
CO, FI = [(40, 900), (1060, 2140), (2300, 3160)], [(40, 900), (1060, 2140), (2300, 3160)]; T = 34; G = 190
SA = {(i, j): sbox(CO[i][0], FI[j][0], CO[i][1], FI[j][1]) for i in range(3) for j in range(3)}; MED = [470, 1600, 2730]
PUE = {(0, 0): 'ES', (1, 0): 'OES', (2, 0): 'OS', (0, 1): 'NSE', (1, 1): 'NSEO', (2, 1): 'NSO', (0, 2): 'NE', (1, 2): 'NOE', (2, 2): 'NO'}
def pol(x, y, a, r): return x+math.cos(a)*r, y+math.sin(a)*r
def el(x, y, z, a, b, c, col, m=None, rot=0): B(m or cloth(), True).add(tr((ball(1, 20)[0]*np.array([a, b, c]), ball(1, 20)[1]), x, y, z, rot=rot), col)
def pul(): return mat('pulido', .2, noise=.06, coat=.8, ao=.5)
def mar(): return mat('marmol', .18, noise=.1, nscale=3, coat=.6, ao=.45)
def emblema(k, x, y, z, s, c):
    if k == 'luna': q = Point(x, y).buffer(s).difference(Point(x+s*.5, y-s*.2).buffer(s*.86))
    elif k == 'sol': q = star(x, y, s*1.15, s*.72, 10)
    elif k == 'hoja': q = Point(x-s*.55, y).buffer(s*1.05).intersection(Point(x+s*.55, y).buffer(s*1.05))
    else: q = unary_union([LineString([(x+u*s, y+v*s+math.sin(u*3.6)*s*.2) for u in np.linspace(-1, 1, 24)]).buffer(s*.15) for v in (-.55, 0, .55)])
    slab(q, z, z+.8, c, gold(), .2)
def vela(x, y, z=0, h=12, r=3.2, luzz=False): B(cloth(), True).add(tr(cyl(r, h, 12, .8), x, y, z), '#f6ecd4'); B(glow(9), True).add(tr(lathe([(1, 0), (2.2, 3), (.3, 8)], 10), x, y, z+h), '#ffc458'); luzz and luz(x, y, 110, '255,200,110', .3)
def candelabro(x, y, z, n=5, r=15): B(gold(), True).add(tr(lathe([(8, 0), (3, 3), (2.4, 14), (4, 17)], 18), x, y, z), LAT); vela(x, y, z+17); [(B(gold(), True).add(tube(cur([(x, y, z+8), (*pol(x, y, a, r*.7), z+7), (*pol(x, y, a, r), z+13)]), 1.4, 7), LAT), vela(*pol(x, y, a, r), z+13, 10, 2.8)) for a in np.linspace(0, TAU, n)[:-1]]; luz(x, y, 160, '255,200,110', .3); lamp(x, y, z+50, '#ffbe68', 9, 9)
def antorcha(x, y, a): d = (math.cos(a), math.sin(a)); B(metal(), True).add(tube([(x, y, 44), (x+d[0]*15, y+d[1]*15, 58)], 2.8, 8), '#3a3d45'); B(metal(), True).add(tr(lathe([(4, 0), (8, 9), (7, 9), (3, 2)], 14), x+d[0]*16, y+d[1]*16, 56), '#4a4e58'); DATA['fuego'].append([round(x+d[0]*16), round(y+d[1]*16), 6]); luz(x+d[0]*24, y+d[1]*24, 210, '255,165,80', .3); lamp(x+d[0]*30, y+d[1]*30, 72, '#ff9e4a', 15, 8)
def libros(x0, x1, y, d, z, eje=0):
    u = x0+3
    while u < x1-7: w = RNG.uniform(4, 9.5); q = (cbox(w-.8, RNG.uniform(d*.6, d*.9), RNG.uniform(3, 9), .8)); B(cloth()).add(tr(q, *((u+w/2, y+RNG.uniform(-2, 2)) if eje == 0 else (y+RNG.uniform(-2, 2), u+w/2)), z, rot=0 if eje == 0 else math.pi/2), pick(['#a83a3a', '#3f6a9a', '#4a8a5a', '#d8a83a', '#7a4a8a', '#e8dcc0', '#2f3a5a', '#c86a3a'])); u += w
def estante(x, y, L, eje=0, h=70, d=44):
    w, e = (L, d) if eje == 0 else (d, L); B(wood()).add(tr(cbox(w, e, h, 3), x, y), '#5a341e'); B(wood()).add(tr(cbox(w-8, e-8, 1.4, .3), x, y, h), '#2c1810'); [libros((x if eje == 0 else y)-L/2+5, (x if eje == 0 else y)+L/2-5, (y if eje == 0 else x)+s*d*.21, d*.42, h, eje) for s in (-1, 1)]; [B(gold(), True).add(tr(ball(4, 12), x+(q*(w/2-5)), y+p*(e/2-5), h+3), LAT) for q in (-1, 1) for p in (-1, 1)]; solcaja(x, y, w, e)
def silla(x, y, a, c='#7a2434'): grupo(lambda: (B(wood()).add(tr(cbox(26, 26, 5, 1.4), 0, 0, 17), '#6a4022'), B(cloth()).add(tr(cbox(22, 22, 3, 2), 0, 0, 22), c), B(wood()).add(tr(cbox(5, 28, 30, 1.4), -13, 0, 17), '#5a341e'), [B(wood()).add(tr(cbox(4, 4, 17, .6), a_*10, b*10), '#5a341e') for a_ in (-1, 1) for b in (-1, 1)]), x, y, 0, a)
def sillon(x, y, a, c, w=62): grupo(lambda: (B(leaf()).add(tr(cbox(54, w, 18, 7), 0, 0, 4), c), B(leaf()).add(tr(cbox(16, w+6, 40, 7), -26, 0, 2), mix(c, '#000000', .2)), [B(leaf()).add(tr(cbox(48, 13, 28, 6), 0, s*(w/2+2), 3), mix(c, '#000000', .1)) for s in (-1, 1)], [B(gold(), True).add(tr(ball(1.5, 8), -25, -w/2+6+k*(w-12)/5, 42), LAT) for k in range(6)], B(cloth()).add(tr(cbox(20, 24, 9, 4), -8, -w*.24, 21, rot=.4), '#e8c878')), x, y, 0, a); solcaja(x-math.cos(a)*6, y-math.sin(a)*6, 64, w+22, a)
def armadura(x, y, a=0):   # armadura en su peana, con lanza
    def en(): m = metal(); B(stone()).add(tr(cbox(48, 48, 12, 3), 0, 0), '#6a6460'); B(m, True).add(tr(lathe([(13, 0), (16, 16), (13, 26), (6, 30)], 24), 0, 0, 12), '#a8b0ba'); [el(0, s*17, 36, 9, 8, 7, '#b8c0ca', m) for s in (-1, 1)]; el(1, 0, 49, 10, 9, 10, '#c0c8d2', m); B(m).add(tr(cbox(3, 15, 3, 1), 9, 0, 50), '#1c1e24'); B(cloth(), True).add(tube([(4, 0, 59), (-8, 0, 63), (-20, 0, 54)], 4, 10, 1.6), '#a8352c'); B(wood(), True).add(tube([(-22, 23, 30), (34, 23, 34)], 1.8, 8), '#6a4022'); B(m).add(tr(prism([(0, -5), (18, 0), (0, 5)], 0, 2, .6), 34, 23, 33), '#e0e6ee')
    grupo(en, x, y, 0, a); sol(x, y, 28)
def retrato(k, c, w=62):   # seis magos dormidos pintados al óleo, cada uno con su gorro, su pelo y su paisaje: el juego les abre los ojos cuando atacan
    P_ = lambda pts, z, col, h=.5: B(cloth()).add(prism(list(np.array(Polygon(pts).buffer(.35).buffer(-.35).exterior.coords[:-1])), z, z+h, .1), col); O = lambda x, y, rx, ry, z, col, h=.8, m=None: B(m or cloth(), True).add(tr(ball(1, 16), x, y, z, s=(rx, ry, h)), col); T = lambda pts, r, z, col: B(cloth(), True).add(tube(cur([(a, b, z) for a, b in pts], 6) if len(pts) > 2 else [(a, b, z) for a, b in pts], r, 6), col)
    k = k % 6; piel, som = [('#e6b48c', '#c08a62'), ('#f0c8a4', '#cf9a74'), ('#c98d63', '#9c6540'), ('#f2d2b4', '#d0a486'), ('#8a5a3c', '#643d27'), ('#dda77c', '#b47c54')][k]; pelo = ['#e8e6e0', '#c8542a', '#5a341e', '#b8b4b8', '#d8d2c8', '#2a2226'][k]
    hw = (w-10)/2/.92-.6; mr = sbox(-hw, -16, hw, 14.6); [slab(shapely.affinity.scale(Point(a, 15).buffer(1, 24), rx, ry).intersection(mr), 6.6+n*.3, 7+n*.3, mix(['#24405a', '#5a3a2a', '#3a5a3a', '#4a3050', '#2a3a6a', '#4a4a2a'][k], '#e8c890', .1*n), cloth(), 0) for n, (a, rx, ry) in enumerate(((-13, 22, 15), (16, 20, 11), (-20, 14, 7)))]; O(17, -9, 3.4, 3.4, 6.7, ['#f2e6b8', '#ffc070', '#e8e0c0', '#f0d8e8', '#cfe0ff', '#ffd890'][k], .5)   # colinas y luna
    P_([(-15, 15), (15, 15), (12.5, 7), (6, 3.6), (-6, 3.6), (-12.5, 7)], 7.4, c[0], .8); P_([(-3.4, 2), (3.4, 2), (2, 8), (-2, 8)], 8.3, som); [P_([(q*1, 10.5), (q*5.6, 3.4), (q*8.4, 5.6), (q*3.4, 15)], 8.5, c[1]) for q in (-1, 1)]; O(0, 11.6, 1.6, 1.6, 9, '#f2c85a', .7, gold())   # túnica, solapas y broche
    k in (1, 3, 5) and [O(q*6.6, -2.4 if k != 1 else 0, 4.2, 8 if k == 1 else 6.4, 8.2, mix(pelo, '#000000', .18)) for q in (-1, 1)]; [O(q*7.4, -3.4, 1.5, 2.2, 8.8, som) for q in (-1, 1)]; O(0, -4, 7.2, 8.2, 9, piel, 1.6)   # orejas y cabeza
    [O(q*3.7, -1.2, 1.9, 1.5, 10.35, mix(piel, '#e8705a', .35), .35) for q in (-1, 1)]; [T([(q*1.7, -5.3), (q*3.1, -4.5), (q*4.7, -5.4)], .33, 10.75, '#2c1a14') for q in (-1, 1)]; [T([(q*1.6, -7.4), (q*3.2, -8.2), (q*4.9, -7.5)], .5, 10.6, mix(pelo, '#000000', .25)) for q in (-1, 1)]; O(0, -2.7, 1.25, 2.3, 10.7, mix(piel, '#fff0dc', .28), 1); O(.2, -1.1, 1.5, .9, 10.7, mix(piel, '#c8603c', .25), .9); T([(-2, 1.3), (0, 1.8), (2, 1.3)], .36, 10.5, '#8a3a30')   # mofletes, párpados cerrados, cejas, nariz y boca
    if k == 0:
        P_([(-6.6, -.6), (-3, 1), (0, .2), (3, 1), (6.6, -.6), (5.4, 7), (1.4, 14), (-1.4, 14), (-5.4, 7)], 10.9, pelo, .7); [T([(q*3.4, 1.6), (q*2.4, 7), (q*.8, 12.6)], .32, 11.7, '#bcb8b0') for q in (-1, 0, 1)]; [T([(0, .2), (q*3, .2), (q*5.6, 2)], .8, 11.9, '#f6f4ee') for q in (-1, 1)]; P_([(-9.6, -7.6), (9.6, -7.6), (8.4, -10), (4.4, -10), (3, -17), (0, -19.5), (-3.6, -15), (-5, -10), (-8.4, -10)], 11, '#2f4a9f', .8); O(-.4, -13.4, 1.4, 1.4, 12, '#ffd86a', .4)
    elif k == 1:
        [O(q*(4.4+i*.8), -9.6+i*2.6, 2.7, 2.4, 10.6, mix(pelo, '#ffb070', .12*(i % 2))) for q in (-1, 1) for i in range(3)]; O(0, -11, 5, 2.4, 10.6, pelo); P_([(-11, -8.8), (11, -8.8), (9, -11.4), (4.8, -11.6), (1.6, -19), (-4.8, -11.6), (-9, -11.4)], 11.8, '#2f7a4a', .8); T([(-4.8, -11.2), (4.8, -11.2)], .7, 12.8, '#e8c04a'); [B(gold(), True).add(tr(torus(2.1, .32, 18, 5), q*3.1, -4.7, 11.4), '#e8c878') for q in (-1, 1)]; T([(-1, -5), (1, -5)], .3, 11.5, '#e8c878')
    elif k == 2:
        [T([(0, .1), (q*3.2, -.3), (q*6, -2.2)], .85, 11.2, pelo) for q in (-1, 1)]; P_([(-8.2, -5), (-8.6, -11), (-4, -15), (4, -15), (8.6, -11), (8.2, -5), (6.4, -8.6), (-6.4, -8.6)], 11, '#a8b2be', .9); T([(0, -14.8), (0, -8.8)], .7, 12.1, '#d8e0e8'); T([(0, -14.6), (6, -18), (13, -14)], 1.7, 11.6, '#c8402f')
    elif k == 3:
        O(0, -10.2, 7.4, 3.6, 10.4, pelo, 1); O(0, -15, 4, 3.4, 10.2, mix(pelo, '#ffffff', .2), 1.1); [T([(q*6.4, -8.6), (q*3, -11.6), (0, -12.4)], .3, 11.6, '#8c888e') for q in (-1, 1)]; T([(-3.6, -17.6), (4.4, -12.6)], .45, 11.8, '#e8c04a'); [O(math.sin(a)*6.6, 5.2-abs(math.sin(a))*1.4, 1.7, 1.5, 9.2, '#f6f2ea', .5) for a in np.linspace(-1.4, 1.4, 7)]
    elif k == 4:
        O(0, -11.4, 7.6, 2.6, 10.4, '#d8a02a', 1); O(0, -13, 6, 3.2, 10.6, '#e8b83a', 1.1); O(0, -11.8, 1.5, 1.7, 11.8, '#c8304a', .6, gloss()); P_([(-5.6, 1.6), (-2.8, 1.2), (0, 2.6), (2.8, 1.2), (5.6, 1.6), (3.4, 7), (0, 8.6), (-3.4, 7)], 10.9, pelo, .6)
    else:
        O(-1.6, -10.8, 7.4, 3.4, 10.5, pelo, 1); [T([(q, -12.6), (q+2, -10), (q+4.4, -8.4)], .8, 11.3, mix(pelo, '#6a5a68', .4)) for q in (-6, -3, 0)]; O(15, 3, 3.4, 4.6, 9.4, '#8a6a48', 1.6); O(15, -1.4, 3, 2.7, 9.8, '#a8845a', 1.6); [O(15+q*1.2, -1.7, .85, .85, 11.4, '#fff2c8', .3) for q in (-1, 1)]; [O(15+q*1.2, -1.7, .4, .4, 11.7, '#1c1410', .2) for q in (-1, 1)]; O(15, -.5, .4, .7, 11.6, '#e8a03a', .4)   # con su búho al hombro
def cuadro(x, y, w, k):   # cuadro colgado que se vence hacia delante para que se vea desde arriba
    def en():
        B(gold()).add(tr(cbox(w, 40, 5, 2), 0, 0), LAT); B(gold(), True).add(tr(cbox(w-4.4, 35.6, 1, .5), 0, 0, 4.7), '#8a6420'); B(cloth()).add(tr(cbox(w-10, 31, 1.4, .3), 0, 0, 5.2), ['#3a5a7a', '#7a4a34', '#4a6a5a', '#5a4468', '#2c3560', '#7a6a3a'][k % 6]); grupo(lambda: retrato(k, CAS[k % 4], w), 0, 1.4, 0, 0, .92); [B(gold(), True).add(tr(ball(3, 10), a*(w/2-2), b*18, 5), '#f6d98a') for a in (-1, 1) for b in (-1, 1)]
    inclina(lambda: grupo(en, 0, 0, 0, 0, 1.4), x, y+24, 40, -.7); luz(x, y+30, 96, '255,214,150', .05); DATA.setdefault('cuadros', []).append([round(x), round(y+20), k])
def estandarte(x, y, k): c = CAS[k]; inclina(lambda: (B(cloth()).add(prism([(-20, -34), (20, -34), (20, 26), (0, 40), (-20, 26)], 0, 2, .4), c[0]), slab(LineString([(-16, -32), (-16, 24), (0, 35), (16, 24), (16, -32)]).buffer(1.6), 1.6, 2.6, c[1], gold(), .2), emblema(c[2], 0, -4, 2.2, 10, c[1]), B(gold(), True).add(tube([(-25, -35, 2), (25, -35, 2)], 2.4, 8), LAT)), x, y+26, 30, -.6)
# ---------------------------------------------------------------- suelos y muros
def suelos():
    slab(sbox(-20, -20, 3220, 3220), -14, -6, '#2a2620', soil())
    PAS = sbox(0, 0, 3200, 3200).difference(unary_union(list(SA.values()))); shapely.prepare(PAS); ashlar(PAS, 40, 50, 90, -8, 8, ['#8a8074', '#7c7368', '#988d80', '#6f675d'], gap=2)
    for a in (980, 2220):   # alfombras de pasillo con cenefa
        for v in (0, 1): r = sbox(a-46, -20, a+46, 3220) if v else sbox(-20, a-46, 3220, a+46); slab(r, 0, 2, '#7a2434' if a == 980 else '#24406a', cloth(), .4); [slab(sbox(a+q-3, -20, a+q+3, 3220) if v else sbox(-20, a+q-3, 3220, a+q+3), 1.8, 2.8 if v else 2.6, LAT, cloth(), .2) for q in (-38, 38)]; [slab(star(*((a, y) if v else (y, a)), 13, 5, 4), 2, 3, LAT, cloth(), .2) for y in range(80, 3200, 100) if min(abs(y-980), abs(y-2220)) > 60]
    for x in (980, 2220):
        for y in (980, 2220): c = CAS[(x > 1600)+2*(y > 1600)]; slab(circle(x, y, 96, 60), 2, 4, c[0], cloth(), .4); [slab(circle(x, y, a, 60).difference(circle(x, y, b, 60)), 3.6, 4.8, LAT, cloth(), .2) for a, b in ((90, 85), (62, 59))]; [slab(star(*pol(x, y, q, 74), 7, 3, 4), 3.6, 4.8, LAT, cloth(), .2) for q in np.arange(12)*TAU/12]; emblema(c[2], x, y, 3.8, 34, c[1])
    for (x, y, h) in [(MED[i], v, 1) for i in range(3) for v in (900, 1060, 2140, 2300)]+[(v, MED[j], 0) for j in range(3) for v in (900, 1060, 2140, 2300)]: q = sbox(x-37, y-90, x+37, y+90) if h else sbox(x-90, y-37, x+90, y+37); fu = unary_union([sbox(a-47, -20, a+47, 3220) for a in (980, 2220)]+[sbox(-20, a-47, 3220, a+47) for a in (980, 2220)]+[SA[0, 2].buffer(6)]); [slab(g_, .6, 1.8, '#7a1f32', cloth(), .3) for g_ in polys(q.difference(fu))]; [slab(g_, 1.6, 2.5, LAT, cloth(), .1) for s in (-1, 1) for g_ in polys((sbox(x+s*33-1.6, y-90, x+s*33+1.6, y+90) if h else sbox(x-90, y+s*33-1.6, x+90, y+s*33+1.6)).difference(fu))]   # alfombra que cruza cada puerta
    f = lambda i, j: SA[i, j].buffer(-4)
    def tarima(R, cols, an=24):
        x0, y0, x1, y1 = R.bounds
        for x in np.arange(x0, x1, an):
            y = y0-RNG.uniform(0, 100)
            while y < y1: e = y+RNG.uniform(90, 190); a, b = max(y0, y+.7), min(y1, e-.7); b-a > 5 and B(wood()).add(tr(cbox(an-1, b-a, 6, 1), x+an/2, (a+b)/2, -6), pick(cols, .06)); y = e
    def damero(R, t, cols, m=None):
        x0, y0, x1, y1 = R.bounds
        for a in np.arange(x0, x1, t):
            for b in np.arange(y0, y1, t): w, d = min(t, x1-a)-1.4, min(t, y1-b)-1.4; w > 4 and d > 4 and B(m or mar()).add(tr(cbox(w, d, 6, 1), a+t/2 if w > t-3 else a+w/2, b+t/2 if d > t-3 else b+d/2, -6), pick([cols[int((a-x0)//t+(b-y0)//t) % len(cols)]], .06))
    tarima(f(0, 0), ['#6a4026', '#754a2c', '#5e3820', '#80522f']); tarima(f(2, 1), ['#7a4a2a', '#8a5632', '#6c4024'], 28); damero(f(1, 1), 60, ['#b8a888', '#8f7c60']); damero(f(1, 2), 54, ['#d4c8b0', '#5a5260']); ashlar(f(2, 0), 46, 46, 84, -8, 8, ['#5a6460', '#4e5854', '#66706b', '#444d4a']); cobbles(f(0, 1), 44, -8, 8, ['#a89878', '#988868', '#b8a888']); cobbles(f(1, 0).difference(circle(1600, 470, 330)), 54, -8, 8, ['#4a4a72', '#40406a', '#55557e']); ashlar(f(2, 2), 44, 50, 90, -8, 8, ['#6f6a78', '#625d6b', '#7c7786'])
    g = f(0, 2); slab(g, -12, -4, '#3a5a2c', soil()); pat = circle(470, 2730, 150).union(LineString([(470, 2300), (470, 2730), (900, 2730)]).buffer(48)).intersection(g); shapely.prepare(pat); cobbles(pat, 34, -6, 8, ['#a8a090', '#989080', '#b8b0a0']); lawn(g.difference(pat.buffer(3)), -4, .1, ('#3f7a3a', '#5a9a48', '#2f6430'), (5, 11))
def muros():
    P = ['#8f8576', '#7f7667', '#9d9384', '#72695c']
    for (i, j), R in SA.items():
        x0, y0, x1, y1 = R.bounds; mx, my = MED[i], MED[j]
        for lado in 'NSEO':
            hor = lado in 'NS'; a, b = (x0, x1) if hor else (y0, y1); m = mx if hor else my; tramos = [(a, m-G/2), (m+G/2, b)] if lado in PUE[i, j] else [(a, b)]; c = {'N': y0, 'S': y1-T, 'O': x0, 'E': x1-T}[lado]
            for u, v in tramos:
                r = sbox(u, c, v, c+T) if hor else sbox(c, u, c+T, v); wall(*((u, c, v-u, T) if hor else (c, u, T, v-u))); slab(r, -6, 58, '#6a6254', stone(), 2); ashlar(r.buffer(-1), T/2-1, 34, 60, 56, 8, P, ang=0 if hor else math.pi/2, gap=1.6); [B(stone()).add(tr(cbox(13, 13, 12, 2), *((q, c+T/2) if hor else (c+T/2, q)), 63), pick(P)) for q in np.arange(u+30, v-20, 62)]
            if lado in PUE[i, j]:   # jambas con columnas y umbral
                [(B(stone(), True).add(tr(lathe([(25, 0), (25, 8), (18, 14), (17, 64), (25, 72), (25, 80)], 28), *((m+s*(G/2+8), c+T/2) if hor else (c+T/2, m+s*(G/2+8)))), '#b8ac98'), B(gold(), True).add(tr(ball(9, 18), *((m+s*(G/2+8), c+T/2) if hor else (c+T/2, m+s*(G/2+8))), 84), LAT), sol(*((m+s*(G/2+8), c+T/2) if hor else (c+T/2, m+s*(G/2+8))), 24)) for s in (-1, 1)]; w, d = (G, T+8) if hor else (T+8, G); B(stone()).add(tr(cbox(w-30, d, 3, 1), *((m, c+T/2) if hor else (c+T/2, m))), '#c8bca4'); DATA.setdefault('puertas', []).append([round(m-G/2) if hor else c+4, c+4 if hor else round(m-G/2), G if hor else T-8, T-8 if hor else G])
        for x in (x0+T/2, x1-T/2):   # torreón de esquina
            for y in (y0+T/2, y1-T/2): B(stone(), True).add(tr(cyl(30, 72, 30, 3), x, y), '#94897a'); B(stone(), True).add(tr(lathe([(33, 0), (22, 14), (4, 34)], 12), x, y, 72), '#3f4a6a'); B(gold(), True).add(tr(ball(5, 12), x, y, 107), LAT); sol(x, y, 31)
def pasillos():   # lado de los pasillos: armaduras y cuadros en la cara sur de los muros
    k = 0
    for yb in (900, 2140):
        for a, b in CO:
            for q in (.14, .3, .7, .86): cuadro(a+(b-a)*q, yb+2, 62 if k % 3 else 78, k); k += 1
    for x in (928, 2272):
        for y in (180, 760, 1200, 2000, 2440, 3020): armadura(x+(0 if x < 1000 else 0), y, 0 if x < 1000 else math.pi)
# ---------------------------------------------------------------- estancias
def comedor():
    x, y = 1600, 1600
    for r0, r1, c in ((250, 262, LAT), (238, 250, '#3a2a5a'), (150, 156, LAT)): slab(circle(x, y, r1).difference(circle(x, y, r0)), 0, 1.4, c, mar(), .2)
    for k in range(4): a = k*math.pi/2+math.pi/4; c = CAS[k]; q = Polygon([(x, y)]+[pol(x, y, t, 238) for t in np.linspace(a-math.pi/4, a+math.pi/4, 20)]).difference(circle(x, y, 156)); slab(q.buffer(-2), 0, 1.4, c[0], mar(), .2); emblema(c[2], *pol(x, y, a, 197), 1.4, 28, c[1])
    slab(star(x, y, 146, 46, 8), 0, 1.4, '#e8d8a8', mar(), .3); slab(star(x, y, 104, 34, 8, math.pi/8), 1, 2.4, '#8a6a2a', gold(), .3); slab(circle(x, y, 34), 2, 4, '#3a2a5a', mar(), .4); slab(star(x, y, 26, 11, 5), 3.6, 5, LAT, gold(), .3)
    for k, cx in enumerate((1190, 1330, 1870, 2010)):   # una mesa por casa, con mantel y bancos
        c = CAS[k]
        for cy, L in ((1345, 250), (1840, 300)):
            B(wood()).add(tr(cbox(58, L, 6, 2), cx, cy, 26), '#7a4a2a'); [B(wood()).add(tr(cbox(44, 10, 26, 1.4), cx, cy+s*(L/2-22)), '#5a341e') for s in (-1, 1)]; B(cloth()).add(tr(cbox(24, L+2, 1.4, .3), cx, cy, 32), c[0]); [B(cloth()).add(tr(cbox(2.4, L+2, 1, .2), cx+s*10, cy, 33), c[1]) for s in (-1, 1)]; [B(wood()).add(tr(cbox(20, L-16, 5, 1.4), cx+s*48, cy, 14), '#6a4022') for s in (-1, 1)]; solcaja(cx, cy, 116, L)
            for q in np.arange(cy-L/2+24, cy+L/2-14, 38):
                for s in (-1, 1): B(gold(), True).add(tr(cyl(9, 1.4, 22, .5), cx+s*19, q, 32), '#f0cc6a'); RNG.random() < .75 and el(cx+s*19, q, 35, 5, 4, 3, RNG.choice(['#c8703a', '#e8b84a', '#8a4a2a', '#6aa84a', '#f0e0c0'])); B(gold(), True).add(tr(lathe([(2.6, 0), (1, 2), (3.4, 6), (3.2, 9)], 12), cx+s*24, q+13, 32), LAT)
            for q in (-L*.27, L*.27): candelabro(cx, cy+q, 33, 5, 11)
            B(gold(), True).add(tr(cyl(16, 3, 26, 1), cx, cy, 33), LAT); [el(cx+math.cos(a)*8, cy+math.sin(a)*8, 39, 5, 5, 5, cc, gloss()) for a, cc in zip(np.linspace(0, TAU, 6)[:-1], ['#e0303a', '#f0a030', '#8ac040', '#8a3a8a', '#f0d040'])]
    # tarima de profesores, con atril de búho y sillón alto
    slab(rrect(1300, 1100, 1900, 1236, 14), 0, 10, '#8a7a64', stone(), 2); slab(rrect(1290, 1100, 1910, 1246, 14).difference(rrect(1300, 1090, 1900, 1236, 14)), 0, 5, '#a89880', stone(), 1.6); rug(rrect(1316, 1112, 1884, 1226, 10), 10, '#5a1f3a', LAT)
    for cx in (1410, 1790): B(wood()).add(tr(cbox(190, 48, 7, 2), cx, 1180, 34), '#7a4a2a'); B(cloth()).add(tr(cbox(196, 20, 1.4, .3), cx, 1180, 41), '#f0e6d0'); [silla(cx+q, 1144, math.pi/2, '#5a3a86') for q in (-62, 0, 62)]; candelabro(cx, 1180, 42, 5, 11); [B(gold(), True).add(tr(cyl(9, 1.4, 22, .5), cx+q, 1180, 42.4), '#f0cc6a') for q in (-70, -40, 40, 70)]; solcaja(cx, 1172, 196, 80)
    # lámparas de brasero junto a las columnas del salón
    for a in (1120, 2080):
        for b in (1500, 1700): B(stone(), True).add(tr(lathe([(30, 0), (30, 8), (22, 14), (20, 70), (30, 78), (30, 84)], 32), a, b), '#b0a48e'); B(gold(), True).add(tr(torus(25, 3, 36, 8), a, b, 84), LAT); slab(star(a, b, 17, 7, 6), 84, 86, LAT, gold(), .4); sol(a, b, 30)
    [estandarte(q, 1096-0, k) for q, k in ((1160, 0), (1250, 1), (1950, 2), (2040, 3))]
def tomo(w, h, g, c, z, o=(0, 0), a=0):   # libro cerrado: tapas, páginas que asoman, lomo con nervios y viñeta dorada
    def en():
        B(leaf()).add(tr(cbox(w, h, 1, .3), 0, 0, 0), mix(c, '#000000', .25)); B(cloth()).add(tr(cbox(w-1.4, h-2, g-1.6, .2), .9, 0, .9), '#eee0bc'); B(leaf()).add(tr(cbox(w, h, 1, .3), -.6, 0, g-1), c); B(leaf(), True).add(tr(cbox(3, h, g, 1.2), -w/2, 0, 0), mix(c, '#000000', .15)); [B(gold()).add(tr(cbox(3.4, 1, g+.3, .2), -w/2, q*h, 0), LAT) for q in (-.3, .3)]
        q = rrect(-w/2+3.4, -h/2+2, w/2-2.6, h/2-2, 1); slab(q.difference(q.buffer(-.8)), g, g+.25, LAT, gold(), 0); slab(star(.2, 0, 4, 1.7, 4), g, g+.3, LAT, gold(), 0)
    grupo(en, o[0], o[1], z, a)
def escritorio():   # mesa de estudio: pila de tomos, un libro abierto a medio leer, pluma en el tintero y un pergamino
    tomo(27, 20, 6, '#8f2f2f', 0, (-31, 9), .12); tomo(24, 18, 5, '#2f5a86', 6, (-30, 8), -.22); tomo(20, 15, 5, '#3f7a4a', 11, (-31, 9), .35); tomo(22, 16, 5, '#c08a2a', 0, (-34, -15), 1.4)
    [(B(leaf()).add(tr(cbox(17, 24, 1, .3), q*8.6, 0, 0), '#5a2a4a'), B(cloth(), True).add(tr(cbox(15.6, 22, 2.4, 1), q*8.2, 0, 1), '#f6ecd0'), [B(cloth()).add(tr(cbox(11-(i % 3)*2.4, .7, .2, 0), q*8.4-(i % 3)*1.2, -8+i*2.3, 3.5), '#6a5a48') for i in range(8) if not (q > 0 and i < 4)]) for q in (-1, 1)]; slab(star(8.4, -4.6, 4.4, 1.8, 5), 3.4, 3.7, '#3a6a9a', cloth(), 0); B(cloth(), True).add(tube([(0, -12, 3.6), (.6, 6, 3.8), (2, 15, 1)], .7, 5), '#c8302f')
    B(gloss(), True).add(tr(lathe([(4.6, 0), (5, 3), (2.6, 6), (2.8, 7)], 16), 26, 8), '#22304a'); B(cloth(), True).add(tube(cur([(26, 8, 6), (31, 3, 15), (39, -1, 20)]), .5, 6), '#f0ece0'); slab(Polygon([(29, 6), (36, -1), (43, -5), (41, 1), (35, 5)]), 17, 17.5, '#f4f0e6', cloth(), .1); [B(cloth(), True).add(tr(tr(cyl(2.4, 20, 12, .3), 0, 0, 0, tilt=('X', math.pi/2)), 34+q, 20, 2.4), '#ead9ae') for q in (0,)]
def biblioteca():
    for y in (190, 330, 610, 750): [estante(cx, y, 230) for cx in (230, 690)]
    for y in (470,): rug(circle(470, y, 124), 0, '#24406a', LAT); B(pul(), True).add(tr(cyl(58, 5, 48, 2), 470, y, 26), '#7a4426'); B(gold(), True).add(tr(lathe([(24, 0), (8, 5), (6, 26)], 24), 470, y), LAT); sol(470, y, 58); [silla(*pol(470, y, a, 84), a+math.pi, '#3a5a8a') for a in np.arange(5)*TAU/5+.5]; candelabro(470, y, 31, 5, 13); [B(cloth()).add(tr(cbox(20, 15, 2, .5), 470+u, y+v, 31, rot=r), '#f4ead0') for u, v, r in ((-34, 10, .4), (32, -16, -.5), (20, 34, .1))]
    [estante(x, 470, 150, 1) for x in (110, 838)] if False else None
    for s, x in ((1, 100), (-1, 0)): s > 0 and [estante(98, y, 200, 1) for y in (250, 690)]
    x, y = 250, 470; B(gold(), True).add(tr(torus(40, 3, 48, 8), x, y, 40), LAT); V = ball(35, 48); n = np.sin(V[0][:, 0]*.15+1)*np.cos(V[0][:, 1]*.17)+.5*np.sin(V[0][:, 0]*.36+V[0][:, 1]*.3); B(gloss(), True).add(tr(V, x, y, 42), np.where((n > .2)[:, None], lin('#8ab06a'), lin('#3f7fb0'))); [B(wood(), True).add(tube([(*pol(x, y, a, 44), 0), (*pol(x, y, a, 38), 40)], 4, 10), '#5a341e') for a in np.arange(4)*TAU/4+.7]; sol(x, y, 42)
    for x, y in ((720, 480),): B(wood()).add(tr(cbox(96, 54, 6, 2), x, y, 26), '#7a4a2a'); [(RNG.uniform(-32, 32), RNG.uniform(-12, 12), RNG.uniform(-.5, .5), pick([0, 1, 2, 3])) for k in range(6)]; grupo(escritorio, x, y, 32, 0); vela(x+38, y-16, 32, 14, 3.6, True); solcaja(x, y, 96, 54)
    for x, y, a in ((370, 250, .1), (560, 690, -.1)): [B(wood()).add(tr(cbox(66, 5, 5, 1), x, y+s*10, 26, rot=a), '#a8743e') for s in (-1, 1)]; [B(wood()).add(tr(cbox(4, 22, 4, .8), x-26+k*13, y, 27, rot=a), '#b8844a') for k in range(5)]
    for _ in range(26): x, y = RNG.uniform(120, 820), RNG.uniform(110, 850); (min(abs(y-q) for q in (190, 330, 610, 750)) > 40 and math.hypot(x-470, y-470) > 130 and math.hypot(x-250, y-470) > 60) and B(cloth()).add(tr(cbox(15, 11, .8, .1), x, y, .6, rot=RNG.uniform(0, 3)), '#f0e4c8')
def observatorio():
    x, y = 1600, 470; m = mar()
    for r0, r1, c in ((0, 330, '#20244e'),): slab(circle(x, y, r1), -6, 0, c, m, .4)
    [slab(circle(x, y, r+3).difference(circle(x, y, r-3)), 0, 1.4, LAT, gold(), .2) for r in (328, 262, 196, 134)]; [slab(LineString([pol(x, y, a, 134), pol(x, y, a, 326)]).buffer(1.6), 0, 1.3, LAT, gold(), .2) for a in np.arange(12)*TAU/12]
    for k in range(12):   # constelaciones inventadas en los doce sectores
        a = (k+.5)*TAU/12; seed(70+k); Q = [pol(x, y, a+RNG.uniform(-.17, .17), RNG.uniform(274, 318)) for _ in range(5)]; [slab(LineString([Q[i], Q[i+1]]).buffer(.9), 0, 1, '#8fa8e8', m, .1) for i in range(4)]; [slab(star(*p, 9, 3.6, 4), .6, 2, '#fff2c0', gold(), .2) for p in Q]
    seed(90); [slab(star(*pol(x, y, RNG.uniform(0, TAU), RNG.uniform(140, 258)), RNG.uniform(2, 5), 1.4, 4), 0, 1, '#c8d4ff', m, .1) for _ in range(90)]
    B(gold(), True).add(tr(lathe([(62, 0), (62, 8), (44, 14), (18, 20), (12, 44)], 48), x, y), '#8a6a2a'); B(glow(6), True).add(tr(ball(26, 32), x, y, 62), '#ffc850'); [B(gold(), True).add(tr(torus(r, 2.6, 64, 8), x, y, 62, tilt=t), LAT) for r, t in ((50, ('X', .5)), (56, ('Y', .7)), (44, ('X', -1)))]; sol(x, y, 62); luz(x, y, 420, '255,215,130', .06); lamp(x, y, 130, '#ffd070', 40, 24)
    def telescopio(): [B(wood(), True).add(tube([(math.cos(a)*34, math.sin(a)*34, 0), (0, 0, 50)], 4.4, 9), '#5a341e') for a in (0, 2.1, 4.2)]; B(gold(), True).add(tube([(-60, 0, 40), (10, 0, 58), (80, 0, 76)], 13, 22, 19), LAT); B(gold(), True).add(tube([(76, 0, 75), (92, 0, 79)], 23, 24), '#c8923a'); B(gold(), True).add(tube([(-60, 0, 40), (-76, 0, 36)], 8, 14), '#8a6a2a')
    for q, w, a in ((1210, 190, .6), (1990, 190, 2.5)): grupo(telescopio, q, w, 0, a); sol(q, w, 46)
    for q, w in ((1150, 720), (2050, 720)): B(wood()).add(tr(cbox(130, 74, 6, 2), q, w, 26), '#6a4022'); B(cloth()).add(tr(cbox(104, 56, 1.2, .3), q, w, 32, rot=.06), '#20305e'); [B(gold(), True).add(tr(cyl(1.8, 1, 8, .2), q+RNG.uniform(-46, 46), w+RNG.uniform(-24, 24), 33), '#fff2c0') for _ in range(24)]; candelabro(q+50, w-22, 32, 4, 9); solcaja(q, w, 130, 74)
    [estante(q, 100, 200) for q in (1330, 1600, 1870)]; [estandarte(q, 78, k) for q, k in ((1190, 3), (2010, 0))]
def calabaza(x, y, r):   # calabaza con gajos, rabo torcido y una hoja
    n, m = 60, 16; V = []
    for j in range(m+1):
        f_ = math.pi*j/m
        for i in range(n): a = i*TAU/n; k = 1-.13*abs(math.cos(4.5*a))**6*math.sin(f_)-.02*math.sin(2*a+r); V.append((x+math.cos(a)*r*k*math.sin(f_), y+math.sin(a)*r*k*math.sin(f_), r*.74-math.cos(f_)*r*.72-(.16*r*math.exp(-((math.pi-f_)/.42)**2))))
    F = [[j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i] for j in range(m) for i in range(n)]; C_ = np.array([mix('#b8501a', '#f08a34', min(1, .15+1.1*(1-abs(math.cos(4.5*i*TAU/n))**5))) for j in range(m+1) for i in range(n)])
    B(gloss(), True).add((np.array(V), F), C_); B(wood(), True).add(tubo([(x, y, r*1.22), (x+r*.05, y-r*.12, r*1.46), (x+r*.28, y-r*.3, r*1.62)], r*.13, 9, r*.08), '#6a7a34'); g = Polygon([(x-r*.1, y), (x-r*.5, y-r*.2), (x-r*.85, y+r*.05), (x-r*.7, y+r*.4), (x-r*.3, y+r*.42)]).buffer(r*.08); slab(g, r*1.2, r*1.27, '#4f8a3a', leaf(), .3); B(leaf(), True).add(tubo([(x-r*.1, y-r*.1, r*1.24), (x-r*.5, y-r*.55, r*1.0), (x-r*.9, y-r*.5, r*.6), (x-r*1.2, y-r*.75, r*.2)], r*.035, 6), '#5f9a3f')
def caldo(x, y, z, r, c):   # la poción gira en remolino, con espuma en el borde y burbujas
    n, m = 90, 22; V = [(x, y, z-1.5)]+[(x+math.cos(i*TAU/n)*r*j/m, y+math.sin(i*TAU/n)*r*j/m, z-1.5*(1-(j/m)**2)+.8*math.sin(3*i*TAU/n+j*.5)) for j in range(1, m+1) for i in range(n)]
    f_ = lambda a, u: np.clip(.42+.34*math.sin(3*a+u*9)+.16*math.sin(5*a+u*15+1)+.5*max(0, u-.86)/.14, 0, 1); C_ = [mix(c, '#ffffff', .35)]+[mix(mix(c, '#06140c', .62), mix(c, '#ffffff', .42), f_(i*TAU/n, j/m)) for j in range(1, m+1) for i in range(n)]
    F = [[0, 1+i, 1+(i+1) % n] for i in range(n)]+[[1+(j-1)*n+i, 1+j*n+i, 1+j*n+(i+1) % n, 1+(j-1)*n+(i+1) % n] for j in range(1, m) for i in range(n)]; B(mat('caldo', .12, noise=.06, coat=1, ao=.2, emit=.75), True).add((np.array(V), F), np.array(C_))
    for _ in range(int(9+r*.3)): a = RNG.uniform(0, TAU); d = r*RNG.uniform(.1, .86); B(mat('caldo', .12, noise=.06, coat=1, ao=.2, emit=.75), True).add(tr(ball(r*RNG.uniform(.04, .11), 14), x+math.cos(a)*d, y+math.sin(a)*d, z+.5), mix(c, '#ffffff', RNG.uniform(.2, .55)))
def caldero(x, y, r, c, s=1):
    B(mat('hierro', .34, metal=.8, noise=.12, ao=.6), True).add(tr(lathe([(r*.6, 0), (r, r*.4), (r*1.04, r*.8), (r*.9, r*1.1), (r, r*1.2), (r*.88, r*1.2), (r*.78, r*.95)], 40), x, y, 10), '#2c323a'); caldo(x, y, 10+r*1.0, r*.85, c); DATA.setdefault('calderos', []).append([x, y, r, c]); h = [int(c[q:q+2], 16) for q in (1, 3, 5)]; luz(x, y, r*5.5, '%d,%d,%d' % tuple(h), .16); lamp(x, y, r*2.4, c, r*.5, 9); [B(glow(5), True).add(tr(ball(RNG.uniform(3, 6), 8), *pol(x, y, RNG.uniform(0, TAU), r*1.05), 3), pick(['#ff7a1a', '#ffb040'])) for _ in range(12)]; [B(wood(), True).add(tube([(*pol(x, y, a, r*1.4), 3), (*pol(x, y, a, r*.7), 6)], 4.6, 9), '#4a2f1c') for a in np.arange(7)*TAU/7]; sol(x, y, r*1.15)
def circulo_tiza(x, y):   # círculo dibujado a mano con tiza: dos aros, signos entre ellos, estrella de seis puntas y una vela en cada punta; gastado donde se pisa
    R = random.Random(9); tz = mat('tiza', .9, noise=.5, nscale=9, emit=.12, ao=.3); mano = lambda r, w, sd: (lambda q: Polygon(q).buffer(w/2).difference(Polygon(q).buffer(-w/2)))([pol(x, y, a, r+1.1*math.sin(a*3+sd)+.7*math.sin(a*7+sd*2)) for a in np.linspace(0, TAU, 120, endpoint=False)])
    gas = unary_union([irreg(Point(pol(x, y, R.uniform(0, TAU), R.uniform(72, 154))).buffer(R.uniform(.8, 3.4)), -1, 1.4, q, 3, .6) for q in range(170)]); L = [mano(151, 2.8, 1), mano(128, 2, 2), mano(124.4, 1, 4)]
    pts = [pol(x, y, k*TAU/6-math.pi/2, 124) for k in range(6)]; [L.append(LineString([pts[k], pts[(k+2) % 6]]).buffer(1.2)) for k in range(6)]; [L.append(Point(p).buffer(13).difference(Point(p).buffer(11.2))) for p in pts]
    SG = [[(0, -6), (0, 6)], [(-4, -6), (0, 0), (-4, 6)], [(4, -6), (-3, 0), (4, 6)], [(-4, 5), (0, -6), (4, 5)], [(-4, -5), (4, 5)], [(4, -5), (-4, 5)], [(0, -6), (4, -1), (0, 3)], [(-4, 0), (4, 0)]]
    for k in range(30):   # signos inventados
        a = (k+.5)*TAU/30; px, py = pol(x, y, a, 139.6)
        for t in R.sample(SG, 2): L.append(shapely.affinity.translate(shapely.affinity.rotate(LineString(t).buffer(.95), a+math.pi/2, origin=(0, 0), use_radians=True), px, py))
    slab(unary_union(L).difference(gas), 0, 1.7, '#cfe6d2', tz, 0)
    for p in pts: B(cloth(), True).add(tr(cyl(6.4, 1, 18, .4), *p, .3), '#e8dcc0'); vela(*p, .8, 13, 4); luz(*p, 70, '255,200,110', .2)
def pociones():
    caldero(2730, 470, 62, '#4ae06a'); circulo_tiza(2730, 470)
    for x, y, c in ((2470, 250, '#c85af0'), (2990, 250, '#4ac8f0'), (2470, 700, '#f0a03a'), (2990, 700, '#f05a8a')):
        caldero(x, y, 27, c)
        for s in (-1, 1):
            X, Y = x+s*92, y; B(wood()).add(tr(cbox(74, 92, 7, 2), X, Y, 26), '#5a3a28'); solcaja(X, Y, 74, 92)
            for _ in range(9): u, v = X+RNG.uniform(-28, 28), Y+RNG.uniform(-36, 36); cc = pick(['#e0304a', '#3fc8e0', '#5ad07a', '#b070e8', '#f0c040']); B(glass('#dff4ff')).add(tr(lathe([(4, 0), (6.4, 4), (6, 9), (2.2, 13), (2.4, 18)], 16), u, v, 33), cc) if False else B(gloss(), True).add(tr(lathe([(4, 0), (6.4, 4), (6, 9), (2.2, 13), (2.4, 18)], 16), u, v, 33), cc); B(wood(), True).add(tr(cyl(2.3, 3, 9, .5), u, v, 50), '#b88850')
            B(cloth()).add(tr(cbox(24, 18, 3, .6), X+RNG.uniform(-14, 14), Y+24, 33, rot=RNG.uniform(-.4, .4)), '#f0e4c8')
    for x in (2520, 2730, 2940):   # estanterías de frascos al fondo
        B(wood()).add(tr(cbox(180, 40, 60, 3), x, 100), '#4a2c1a'); [B(gloss(), True).add(tr(lathe([(5, 0), (7, 5), (6, 12), (2.6, 16), (2.8, 20)], 14), x-80+k*13.4, 91+j*18, 60), pick(['#e0304a', '#3fc8e0', '#5ad07a', '#b070e8', '#f0c040', '#e8e0d0'])) for k in range(13) for j in (0, 1)]; solcaja(x, 100, 180, 40)
    for x, y in ((2370, 470), (3090, 470)): barrel(x, y-60, 22, 44); sol(x, y-60, 23); [bush(x+RNG.uniform(-16, 16), y+60+RNG.uniform(-16, 16), 14, 12, cols=c_, leafs=5) for c_ in (('#4a2a5a', '#7a4a9a', '#b07ad8', '#e8c8ff'), ('#1f4f2b', '#2f7a3a', '#58a845', '#b8e070'))]; crate(x, y+60, 44, .1); sol(x, y+60, 28)
def invernadero():
    for x in (180, 760):
        for y, c in ((1200, 0), (1430, 1), (1780, 2), (2010, 3)):
            r = rrect(x-100, y-70, x+100, y+70, 16); curb(r, 11, -2, 20, ['#b8734a', '#a8643e', '#c88458']); slab(r.buffer(-9), 2, 14, '#33261c', soil(), 1); solmasa(r, 22)
            if c == 0: [bush(x-60+k*60, y+RNG.uniform(-14, 14), 36, 18, cols=[('#4a2a5a', '#7a4a9a', '#b07ad8', '#e8c8ff'), ('#1f5a4a', '#2f8a6a', '#5ac08a', '#b8f0c0')][k % 2], blobs=crown(32, k+x, 7), leafs=5.6, flowers=(['#ffe04a', '#ff9a3a'], .06)) for k in range(3)]
            elif c == 1:   # setas luminosas
                for _ in range(11): u, v, s = x+RNG.uniform(-76, 76), y+RNG.uniform(-46, 46), RNG.uniform(10, 23); cc = RNG.choice(['#2fa8a4', '#6a5ac8', '#c8589a']); B(cloth(), True).add(tr(cyl(s*.3, s*1.2, 12, 1), u, v, 14), '#f0e8d8'); B(mat('seta', .3, noise=.22, nscale=6, bump=.2, bscale=14, emit=.28, coat=.6, ao=.5), True).add(tr(lathe([(s, 0), (s*.94, s*.3), (s*.7, s*.62), (s*.3, s*.84), (.4, s*.9)], 30), u, v, 14+s), cc); [B(glow(1.4), True).add(tr(ball(s*RNG.uniform(.08, .16), 10), *pol(u, v, a+s, s*.6), 14+s*1.66), '#c8fff4') for a in np.arange(6)*TAU/6]
                luz(x, y, 210, '120,220,230', .12)
            elif c == 2:   # plantas con boca: dormidas, y el juego las despierta
                for u, v in ((-56, 0), (30, -26), (50, 30)): [B(leaf(), True).add(tube(cur([(x+u, y+v, 14), (*pol(x+u, y+v, a, 22), 36), (*pol(x+u, y+v, a, 42), 22)]), 6, 9, .8), pick(['#3f8a45', '#5aa850'])) for a in np.arange(7)*TAU/7]; el(x+u, y+v, 48, 21, 17, 14, '#c83a5a', gloss()); el(x+u+9, y+v, 53, 13, 11, 10, '#5a1428'); [B(cloth(), True).add(tr(lathe([(2.4, 0), (.2, 8)], 8), *pol(x+u+9, y+v, a, 13), 56), '#fff6e0') for a in np.arange(10)*TAU/10]; [el(x+u-10, y+v+s*8, 58, 3, 3, 2, '#f8d060') for s in (-1, 1)]
            else: [B(leaf(), True).add(tube(cur([(x+u, y+v, 14), (*pol(x+u, y+v, a, 20), 44), (*pol(x+u, y+v, a, 46), 24)]), 4.6, 7, .6), pick(['#2f8a7a', '#4ab09a', '#1f6a60'])) for u, v in ((-54, 0), (0, 10), (54, -6)) for a in np.arange(11)*TAU/11]; [B(glow(2.4), True).add(tr(ball(5, 12), x+u, y+v, 44), '#ffb0e0') for u, v in ((-54, 0), (0, 10), (54, -6))]
    x, y = 470, 1600; ringstones(x, y, 78, 100, 26, 0, 20, ['#c8bca4', '#b8ac94', '#d8ccb4']); slab(circle(x, y, 80), -2, 8, '#2a9aa0', mat('estanque', .04, noise=.05, ao=.1, coat=1), .2); poza(circle(x, y, 78), 'agua'); [slab(circle(*pol(x, y, a, d), r).difference(Polygon([pol(x, y, a, d), (pol(x, y, a, d)[0]+30, pol(x, y, a, d)[1]-6), (pol(x, y, a, d)[0]+30, pol(x, y, a, d)[1]+6)])), 8, 10, '#4a9a4a', leaf(), .4) for a, d, r in ((.6, 52, 15), (2.6, 46, 18), (4.4, 54, 13), (5.4, 40, 11))]; flower(*pol(x, y, 2.6, 46), 11, 9, '#ff9ad0'); sol(x, y, 98)
    for y in range(1130, 2100, 160):   # arranque de las costillas de hierro del techo de cristal
        for X, d in ((74, 1), (852, -1)): B(metal(), True).add(tube(cur([(X, y, 0), (X+d*6, y, 40), (X+d*26, y, 74), (X+d*62, y, 96)]), 6, 10), '#8fb8a4'); B(metal(), True).add(tr(ball(9, 14), X+d*64, y, 97), '#c9a24a'); B(metal()).add(tr(cbox(16, 26, 10, 2), X+d*3, y), '#5f8674')
    for x_, y_ in ((110, 1600), (330, 1330), (620, 1900), (330, 1880), (610, 1310)): pot(x_, y_, 19, ['#ff9ab8', '#fff', '#ffd84a']); sol(x_, y_, 20)
def parrilla(x, y):   # parrilla de hierro con troncos cruzados sobre las brasas
    R = random.Random(8); H = lambda: mat('hierro', .34, metal=.8, noise=.12, ao=.6); slab(rrect(x-15, y-54, x+17, y+54, 6), 4, 6, '#1c1613', soil(), 1)
    for _ in range(46): q = R.uniform(2.6, 5); p = (x+R.uniform(-11, 12), y+R.uniform(-48, 48)); m = R.random(); B(glow(2.2) if m < .45 else soil(), True).add(tr((ball(1, 8)[0]*np.array([q, q*.8, q*.6]), ball(1, 8)[1]), *p, 8, rot=R.uniform(0, 3)), '#ff6a1e' if m < .45 else R.choice(['#2a201b', '#4a3d36', '#6e625a']))
    for a, b, z, w in (((-7, -44), (6, 6), 13, 6), ((8, -8), (-6, 46), 14, 6.4), ((-9, -14), (-4, 34), 12, 5), ((9, -40), (3, 30), 19, 5.6)):
        B(wood(), True).add(tube([(x+a[0], y+a[1], z), (x+(a[0]+b[0])/2+1, y+(a[1]+b[1])/2, z+.6), (x+b[0], y+b[1], z)], w, 10), R.choice(['#5a3a22', '#4c2f1c', '#6a4628'])); [B(wood(), True).add(tr(ball(w*.86, 10), x+p[0], y+p[1], z), '#c89a62') for p in (a, b)]
    [B(H(), True).add(tube([(x-16, y+q, 5), (x-17, y+q, 22)], 1.7, 8), '#363d46') for q in np.linspace(-52, 52, 9)]; [B(H(), True).add(tube([(x+14, y-54, z), (x-17, y-54, z), (x-17, y+54, z), (x+14, y+54, z)], 2.2, 8), '#414954') for z in (9, 22)]; [B(gold(), True).add(tr(ball(4.2, 14), x-17, y+q, 25), LAT) for q in (-54, 54)]
def comun():
    X, Y = 2730, 1600; rug(rrect(2510, 1420, 2950, 1780, 30), 0, '#7a2434', LAT); rug(circle(X, Y, 118), 2, '#c88a3a', '#7a2434'); [slab(star(X, Y, 96, 40, 8), 4.6, 5.6, '#7a2434', cloth(), .2)]
    B(pul(), True).add(tr(cyl(44, 5, 44, 2), X, Y, 22), '#7a4426'); B(gold(), True).add(tr(lathe([(18, 0), (6, 4), (5, 22)], 20), X, Y), LAT); [B(gloss()).add(tr(cbox(6, 6, 1, .2), X-21+i*6, Y-21+j*6, 27), ['#f0e2c4', '#5a341e'][(i+j) % 2]) for i in range(8) for j in range(8)]; sol(X, Y, 44)
    for a, c, w in ((0, '#a8352c', 110), (math.pi, '#2f4a8f', 110), (-math.pi/2, '#2f6a42', 62), (math.pi/2, '#5a3a86', 62)): sillon(X-math.cos(a)*170, Y-math.sin(a)*140, a, c, w)
    x, y = 3100, 1600   # gran chimenea
    B(stone()).add(tr(cbox(66, 260, 76, 4), x, y), '#8a7a6a'); B(stone()).add(tr(cbox(84, 280, 10, 3), x-6, y, 76), '#a8977f'); B(soil()).add(tr(cbox(30, 140, 60, 2), x-32, y, 0), '#15100e'); [B(wood(), True).add(tube([(x-58, y-40+k*24, 6), (x-26, y-30+k*22, 8)], 7, 10), '#5a3a22') for k in range(4)]; [DATA['fuego'].append([x-46+dx, y+q-2, r]) for dx, q, r in ((-21, -24, 9), (-17, 3, 15), (-23, 29, 10))]; parrilla(x-62, y); luz(x-90, y, 420, '255,150,70', .3); lamp(x-110, y, 40, '#ff8a3a', 60, 16); solcaja(x-4, y, 84, 282); solcaja(x-60, y, 34, 112); [vela(x-6, y+q, 86, 16, 4) for q in (-110, -80, 90)]; B(gold(), True).add(tr(cyl(20, 6, 30, 2), x-6, y+30, 86), LAT); slab(rrect(x-96, y-120, x-46, y+120, 4), 0, 4, '#6a6058', stone(), 1)
    for x, y, c in ((2420, 1180, 0), (2420, 1360, 1), (2420, 1850, 2), (2420, 2030, 3)):   # camas con dosel de cada casa
        k = CAS[c]; B(wood()).add(tr(cbox(150, 100, 18, 3), x, y), '#5a341e'); B(cloth()).add(tr(cbox(140, 90, 12, 5), x, y, 18), '#f4ecdc'); B(cloth()).add(tr(cbox(92, 96, 7, 4), x+22, y, 28), k[0]); B(cloth()).add(tr(cbox(6, 96, 2, .6), x-24, y, 34), k[1]); emblema(k[2], x+24, y, 35, 17, k[1]); B(cloth()).add(tr(cbox(30, 60, 9, 5), x-50, y, 30), '#ffffff'); [(B(wood(), True).add(tr(cyl(5, 70, 12, 1), x+a*70, y+b*46), '#6a4022'), B(gold(), True).add(tr(ball(6, 12), x+a*70, y+b*46, 74), LAT)) for a in (-1, 1) for b in (-1, 1)]; [B(cloth(), True).add(tube([(x-70, y+b*46, 66), (x, y+b*50, 58), (x+70, y+b*46, 66)], 5, 8), k[0]) for b in (-1, 1)]; solcaja(x, y, 156, 106)
    [estante(3110, y, 200, 1) for y in (1230, 1970)]; [(B(wood()).add(tr(cbox(80, 50, 7, 2), x, y, 26), '#7a4a2a'), solcaja(x, y, 80, 50), candelabro(x, y, 33, 4, 9), silla(x, y+44, -math.pi/2, '#a8352c')) for x, y in ((2900, 1190), (2900, 1990))]
    for x, y, r in ((2590, 1130, 22), (2990, 1800, 18), (2960, 1840, 13), (2560, 2070, 24)): calabaza(x, y, r*1.15); luz(x, y, 90, '255,160,60', .3); sol(x, y, r)
def patio():
    x, y = 470, 2730; ringstones(x, y, 88, 112, 24, 0, 16, ['#a8a090', '#989080', '#b8b0a0']); slab(circle(x, y, 90), -2, 10, '#3a2c20', soil(), 1); B(wood(), True).add(tr(lathe([(52, 0), (36, 18), (30, 60), (34, 92)], 18), x, y, 6), '#5f4633'); [B(wood(), True).add(tube(cur([(*pol(x, y, a, 22), 20), (*pol(x, y, a, 56), 11), (*pol(x, y, a+.2, 86), 7)]), 13, 9, 3), '#5f4633') for a in np.arange(8)*TAU/8+.2]; tree(x, y, 210, 5, '#5f4633'); DATA['copa'].append([x, y, 210, 'g', 0]); sol(x, y, 62)
    P_ = irreg(circle(690, 3010, 88), -10, 14, 3, 30, 6); slab(P_, -8, -3, '#1f6a80', mat('estanque', .04, noise=.05, ao=.1, coat=1), .2); poza(P_, 'agua'); [B(stone(), True).add(tr(rock(RNG.uniform(9, 17), .7), *p, -3), pick(['#8a857c', '#a09a90', '#746f66'])) for p in [P_.exterior.interpolate(t).coords[0] for t in np.arange(0, P_.length, 20)]]; solmasa(P_, 24)
    for a, b, r in ((160, 2440, 0), (160, 3000, 0), (780, 2440, 0), (300, 3080, 0)): bush(a, b, 44, 0, cols=('#1f4f2b', '#2f7a3a', '#58a845', '#b8e070'), blobs=crown(42, a, 7), leafs=6, flowers=(['#ffffff', '#ffb0d8', '#c8a0ff'], .07)); sol(a, b, 40)
    for a, b, r in ((330, 2600, .7), (610, 2600, -.7), (330, 2860, -.7), (610, 2870, .7)): grupo(lambda: (B(stone()).add(tr(cbox(92, 28, 7, 2), 0, 0, 15), '#c0b6a4'), [B(stone()).add(tr(cbox(14, 24, 15, 2), s*32, 0), '#a89e8c') for s in (-1, 1)]), a, b, 0, r); solcaja(a, b, 92, 28, r)
    for k in range(5): grupo(lambda: (B(wood(), True).add(tube([(-52, 0, 20), (30, 0, 24)], 2.6, 8), '#8a5a34'), [B(cloth(), True).add(tube([(-52, 0, 20), (-92, q*4, 15)], 2.2, 6, 1), pick(['#c89a50', '#b8883e', '#d8ac60'])) for q in range(-4, 5)], B(gold(), True).add(tr(torus(5, 2, 16, 6), -54, 0, 20, tilt=('Y', 1.57)), LAT)), 220, 2690+k*22, 0, .05*k); B(wood()).add(tr(cbox(12, 124, 24, 2), 236, 2734), '#6a4022'); solcaja(232, 2734, 40, 124)
    [flower(a, b, 5, RNG.uniform(5, 8), RNG.choice(['#fff', '#ffb0d8', '#c8a0ff', '#ffe27a']), n=5) for a, b in [(RNG.uniform(90, 850), RNG.uniform(2350, 3110)) for _ in range(260)] if not (circle(470, 2730, 170).union(LineString([(470, 2300), (470, 2730), (900, 2730)]).buffer(56)).union(P_.buffer(16))).contains(Point(a, b))]
def vestibulo():
    X = 1600; rug(rrect(1510, 2350, 1690, 3130, 6), 0, '#7a2434', LAT); [slab(star(X, y, 40, 16, 8), 2.6, 3.6, LAT, cloth(), .2) for y in range(2460, 3120, 130)]
    for s in (-1, 1):   # escalinatas dobles que suben a las torres: peldaños con vuelo, contrahuella oscura, alfombra con varillas y barandilla
        for k in range(8):
            x_, z_ = X+s*(276+k*29), 9+k*11; B(mar()).add(tr(cbox(29, 204, z_, 1.6), x_, 3010), mix('#a89a80', '#efe4cc', k/7)); B(mar()).add(tr(cbox(7, 208, 3.4, 1.4), x_-s*12.5, 3010, z_-1), '#fff6e2'); B(soil()).add(tr(cbox(5, 204, 1, .2), x_+s*12, 3010, z_), '#4a3c2c')
            B(cloth()).add(tr(cbox(29, 100, 1.6, .4), x_, 3010, z_+1.4), '#7a2434'); [B(gold()).add(tr(cbox(29, 5, 2.2, .4), x_, 3010+q*44, z_+1.5), LAT) for q in (-1, 1)]; B(gold(), True).add(tube([(x_+s*10, 2954, z_+4.4), (x_+s*10, 3066, z_+4.4)], 1.8, 8), '#ffe08a')
            for q in (-1, 1): B(pul(), True).add(tr(lathe([(5, 0), (3, 5), (5, 14), (3, 24), (4.6, 30)], 12), x_, 3010+q*103, z_), '#8a5a34')
        for q in (-1, 1): B(pul(), True).add(tube([(X+s*258, 3010+q*103, 44), (X+s*490, 3010+q*103, 130)], 7, 14), '#7a4526'); B(pul(), True).add(tr(lathe([(15, 0), (15, 8), (10, 14), (10, 50), (15, 56), (4, 62)], 24), X+s*256, 3010+q*103), '#5a341e'); B(gold(), True).add(tr(ball(11, 20), X+s*256, 3010+q*103, 70), LAT)
        wall(X+s*380-118, 2890, 236, 238); luz(X+s*250, 3010, 190, '255,205,130', .12)
    for k, x in enumerate((1180, 1330, 1870, 2020)):   # relojes de arena de las casas, llenos de gemas (vencidos hacia delante para que se lea la silueta)
        c = CAS[k]; B(stone()).add(tr(cbox(92, 60, 10, 3), x, 2414), '#6a6460')
        def reloj():
            v = lambda z: 27*(1-.86*math.exp(-((z-58)/13)**2))*(1-.25*max(0, abs(z-58)-34)/20)
            [B(gold(), True).add(tr(cyl(38, 9, 40, 2.4), 0, 0, z), LAT) for z in (0, 107)]; [B(gold(), True).add(tr(lathe([(3.4, 0), (2.2, 10), (4.6, 49), (2.2, 88), (3.4, 98)], 12), *pol(0, 0, a, 32), 9), '#e8b84a') for a in np.arange(4)*TAU/4+.78]
            for i in range(230): z = 105-RNG.random()**1.3*36; a = i*2.4; B(gloss(), True).add(tr(ball(4.4, 8), *pol(0, 0, a, max(0, v(z)-4)), z), pick([c[0], c[0], c[1], mix(c[0], '#ffffff', .4)], .08))
            for i in range(60): z = 26+RNG.random()*16; B(gloss(), True).add(tr(ball(4.2, 8), *pol(0, 0, i*2.4, max(0, v(z)-4)), z), pick([c[0], c[1]], .08))
            B(mat('cristalg', .05, noise=0, ao=.2, coat=1, trans=.0), True).add(lathe([(v(z)+1, z) for z in np.linspace(10, 24, 6)], 36), mix(c[0], '#ffffff', .75)); B(gold(), True).add(tr(torus(7, 2.4, 24, 8), 0, 0, 58), LAT)
        inclina(reloj, x, 2404, 16, .95); sol(x, 2424, 46); luz(x, 2430, 130, '%d,%d,%d' % tuple(int(c[1][q:q+2], 16) for q in (1, 3, 5)), .08)
    for s in (-1, 1): [(armadura(X+s*150, y, math.pi/2-s*math.pi/2+math.pi if s > 0 else 0)) for y in (2600, 2780)]
    for x, y in ((1190, 2574), (2010, 2574)):   # vitrina de trofeos
        B(pul()).add(tr(cbox(170, 60, 40, 3), x, y), '#5a341e'); B(cloth()).add(tr(cbox(156, 48, 1.4, .3), x, y, 40), '#2a3a6a'); [cup(x-54+k*36, y, 11, ['#f0c84a', '#d8dde4', '#c8803a', '#f0c84a'][k], 41) for k in range(4)]; solcaja(x, y, 170, 60); luz(x, y, 130, '255,225,150', .06)
    [estandarte(q, 2336, k) for q, k in ((1255, 0), (1420, 1), (1780, 2), (1945, 3))]
def quiebro(x, y, z, r, h, sd):   # rotura de una pieza torneada: esquirlas de canto vivo, más altas por un lado, alrededor de un corazón más oscuro
    R = random.Random(sd); B(mar()).add(prism(Polygon([(x+math.cos(a)*r*R.uniform(.5, .8), y+math.sin(a)*r*R.uniform(.5, .8)) for a in np.arange(9)*TAU/9]), z, z+3, .6), '#a89a82')
    for k in range(9): a, b = k*TAU/9+R.uniform(-.06, .06), (k+1)*TAU/9; q = R.uniform(.34, .66); t = z+h*(.35+.65*max(0, math.cos(a-2.1)))*R.uniform(.6, 1.1); B(mar()).add(prism(Polygon([(x+math.cos(a)*r, y+math.sin(a)*r), (x+math.cos(b)*r, y+math.sin(b)*r), (x+math.cos((a+b)/2)*r*q, y+math.sin((a+b)/2)*r*q)]), z-2, t, .8), ['#fbf3e0', '#eadfc8', '#dccfb4'][k % 3])
def ajedrez():
    x0, y0, t = 2730-4*76, 2740-4*76, 76; slab(sbox(x0-16, y0-16, x0+8*t+16, y0+8*t+16), 0, 4, '#4a3a2c', stone(), 2)
    [B(mar()).add(tr(cbox(t-2, t-2, 5, 1.4), x0+(i+.5)*t, y0+(j+.5)*t, 1), pick([['#e8dcc4', '#7c6f86'][(i+j) % 2]], .05)) for i in range(8) for j in range(8)]
    PZ = {'p': [(22, 0), (22, 6), (13, 12), (9, 30), (15, 34), (15, 40), (10, 48), (2, 52)], 't': [(26, 0), (26, 8), (17, 14), (16, 46), (24, 52), (24, 66), (15, 66), (15, 58)], 'a': [(25, 0), (25, 8), (14, 14), (10, 44), (17, 50), (14, 62), (5, 74), (4, 80)], 'r': [(27, 0), (27, 9), (16, 15), (12, 54), (22, 60), (19, 74), (6, 80)], 'c': [(26, 0), (26, 8), (18, 14), (15, 24)]}
    def ficha(k, i, j, c, r=0, caida=False):
        x, y = x0+(i+.5)*t, y0+(j+.5)*t; m = mar(); col = ['#fbf3e0', '#1c1826'][c]
        def en():
            B(m, True).add(lathe(PZ[k], 32), col); B(gold(), True).add(tr(torus(PZ[k][0][0]-1.6, 1.8, 40, 6), 0, 0, 8), LAT)
            if k == 'c': B(m, True).add(tube(cur([(-8, 0, 20), (-9, 0, 46), (4, 0, 62), (22, 0, 54)]), 13, 16, 7), col); [B(m).add(tr(prism([(-4, -2), (4, -2), (0, 8)], 0, 9, 1), -2, s*6, 62), col) for s in (-1, 1)]; [B(cloth(), True).add(tube(cur([(-6, 0, 62), (-20, 0, 50), (-22, 0, 30)]), 6, 9, 2), LAT)]
            if k == 't': [B(m).add(tr(cbox(9, 9, 9, 1), *pol(0, 0, a, 20), 64), col) for a in np.arange(6)*TAU/6]
            if k == 'r': [B(gold(), True).add(tr(lathe([(3, 0), (.3, 10)], 8), *pol(0, 0, a, 15), 78), LAT) for a in np.arange(8)*TAU/8]; B(gold(), True).add(tr(ball(6, 14), 0, 0, 84), LAT)
        if caida: inclina(en, x, y, 16, 1.4)
        else: inclina(lambda: grupo(en, 0, 0, 0, r*(.35 if k == 'c' else 1)), x, y+8, 12, .52, .94)
        sol(x, y, 27)
    for k, i, j, c in (('t', 0, 0, 1), ('a', 2, 0, 1), ('r', 4, 0, 1), ('t', 7, 0, 1), ('p', 1, 1, 1), ('p', 5, 1, 1), ('p', 6, 2, 1), ('c', 1, 3, 1), ('p', 7, 4, 0), ('c', 6, 5, 0), ('a', 2, 5, 0), ('p', 1, 6, 0), ('p', 5, 6, 0), ('t', 0, 7, 0), ('r', 4, 7, 0), ('t', 7, 7, 0)): ficha(k, i, j, c, math.pi/2 if c else -math.pi/2, (i, j) == (6, 2))
    RR = random.Random(12); CXR, CYR = x0+3.5*t, y0+3.4*t   # una torre blanca hecha pedazos: la base entera, el fuste partido, las almenas sueltas y esquirlas
    B(mar(), True).add(tr(lathe([(25, 0), (25, 8), (18, 13), (16, 17), (0, 17)], 32), CXR-26, CYR+16, 6), '#fbf3e0'); quiebro(CXR-26, CYR+16, 22, 16.5, 12, RR.randint(0, 99)); B(gold(), True).add(tr(torus(23.4, 1.8, 40, 6), CXR-26, CYR+16, 14), LAT)
    B(mar(), True).add(tr(tr(lathe([(0, 0), (15, 2), (16, 26), (22, 32), (23, 42), (15, 43), (0, 40)], 28), 0, 0, 0, tilt=('X', 1.45)), CXR+14, CYR+4, 22), '#fbf3e0'); [B(mar()).add(tr(prism(Polygon([(-w, 6), (w, 6), (w*.7, -h*.4), (q, -h), (-w*.5, -h*.5)]), 0, 9, 1.6), CXR+14+d, CYR+3, z, rot=math.pi+.1*d/9), t) for d, w, h, q, z, t in ((-9, 6.4, 12, -2, 13, '#d8ccb4'), (2, 6.6, 19, 2, 16, '#efe5cf'), (10, 5.4, 9, 1, 12, '#cbbda2'))]
    [B(mar()).add(tr(cbox(RR.uniform(8, 11), RR.uniform(8, 11), 9, 1.2), *pol(CXR+12, CYR-8, a, RR.uniform(24, 58)), 6, rot=RR.uniform(0, 3)), '#efe5cf') for a in (.3, 1.4, 2.5, 3.6, 5)]
    [B(mar()).add(tr(prism([(-q, -q*.5), (q*.7, -q*.7), (q, q*.3), (-q*.2, q*.8)], 0, q*.7, .8), *pol(CXR, CYR, RR.uniform(0, TAU), RR.uniform(18, 74)), 6, rot=RR.uniform(0, 6)), RR.choice(['#fbf3e0', '#e4d8c0', '#d6c8ae'])) for q in [RR.uniform(2.4, 6) for _ in range(20)]]; [(cx_ and (candelabro(cx_, cy_, 0, 6, 17), sol(cx_, cy_, 18))) for cx_, cy_ in ((2380, 2390), (3080, 2390), (2380, 3090), (3080, 3090))]
def antorchas():   # al final: cada una busca un tramo de pared sin muebles debajo
    for (i, j), R in SA.items():
        x0, y0, x1, y1 = R.bounds; my = MED[j]
        for x, a in ((x0+T, 0), (x1-T, math.pi)):
            for q in (-1, 1):
                for o in (250, 230, 270, 210, 290, 190, 310, 170, 330, 150):
                    X, Y = x+math.cos(a)*30, my+q*o
                    if y0+T+24 < Y < y1-T-24 and all(math.hypot(X-u, Y-v) > w+22 for u, v, w in DATA['sol']): antorcha(x, Y, a); break
# ---------------------------------------------------------------- rincones: lo que dejan alumnos y jardinero; modelado al final para no mover el azar de lo demás
def G_(fn, x, y, a=0, z=0, s=1): grupo(fn, x, y, z, a, s)
def baul(k): c = CAS[k]; B(wood()).add(tr(cbox(38, 66, 22, 3), 0, 0), '#6a3f24'); B(wood(), True).add(prism(rrect(-19, -33, 19, 33, 4), 21, 31, 7), '#7c4c2c'); [B(gold()).add(prism(sbox(-19.6, q-3, 19.6, q+3), 0, 32, 1), LAT) for q in (-22, 22)]; B(cloth()).add(tr(cbox(15, 24, 1, .3), -1, 0, 31), c[0]); emblema(c[2], -1, 0, 32, 6.4, c[1]); B(gold()).add(tr(cbox(4, 9, 9, 1), 19.6, 0, 14), LAT); [B(gold(), True).add(tube(cur([(q*0-6, s*33, 14), (-4, s*38, 11), (4, s*38, 11), (6, s*33, 14)]), 1.5, 8), LAT) for q in (1,) for s in (-1, 1)]
def tomos(x, y, n, sd): R = random.Random(sd); [B(cloth()).add(tr(cbox(24-k*.8, 17, 5, 1), x+R.uniform(-2, 2), y+R.uniform(-2, 2), k*5, rot=R.uniform(-.5, .5)), R.choice(['#a83a3a', '#3f6a9a', '#5a3a86', '#2f6a42', '#b8863a'])) for k in range(n)]
def cojin(x, y, c, a=0, s=1): G_(lambda: (B(cloth(), True).add(prism(Polygon([pol(0, 0, q, 17*(1+.16*abs(math.sin(2*q+math.pi/2))**3)) for q in np.linspace(0, TAU, 40, endpoint=False)]), 0, 10, 5), c), B(gold(), True).add(tr(ball(1.9, 10), 0, 0, 9.6), LAT), [B(cloth(), True).add(tube([(*pol(0, 0, q, 4), 10), (*pol(0, 0, q, 12), 8.6)], .5, 5), mix(c, '#000000', .3)) for q in np.arange(4)*TAU/4+.4]), x, y, a, 0, s)
def hojas_(x, y, r, n, cols, sd):
    R = random.Random(sd)
    for _ in range(n): a, d, q, z = R.uniform(0, TAU), r*math.sqrt(R.random()), R.uniform(3, 5.6), R.uniform(0, TAU); B(cloth()).add(tr(prism(Polygon([(-q, 0), (-q*.2, q*.44), (q, 0), (-q*.2, -q*.44)]), 0, .9, .2), *pol(x, y, a, d), .6, rot=z), R.choice(cols))
def pergamino(x, y, a, sd): R = random.Random(sd); G_(lambda: (B(cloth()).add(tr(cbox(26, 18, .8, .2), 0, 0, .4), '#ecdcb4'), [B(wood(), True).add(tube([(s*13, -9.4, 2.2), (s*13, 9.4, 2.2)], 2, 10), '#e0cc9c') for s in (-1, 1)], [B(cloth()).add(tr(cbox(R.uniform(8, 18), .8, .2, 0), R.uniform(-2, 2), -6+k*2.6, 1.2), '#6a4a3a') for k in range(5)], B(gloss(), True).add(tr(cyl(2.2, 1, 14, .4), 8, 6, 1.2), '#b0282c')), x, y, a)
def inv_():
    # mesa de trasplantes
    x, y = 338, 1208; [B(wood()).add(tr(cbox(6, 6, 26, .6), x+a, y+b), '#5a341e') for a in (-38, 38) for b in (-22, 22)]; [B(wood()).add(tr(cbox(88, 12, 4, .8), x, y-20+k*13.2, 26), pick(['#8a5c38', '#7c5030', '#966842'])) for k in range(4)]; solcaja(x, y, 88, 52)
    B(soil(), True).add(tr(rock(12, .5), x+22, y+8, 29), '#33241a'); R = random.Random(3)
    for k in range(3): px, py = x-32+k*18, y-13; B(stone(), True).add(tr(lathe([(5, 0), (7.4, 11), (6, 11), (5, 8)], 18), px, py, 30), '#b8683e'); B(soil(), True).add(tr(cyl(6, 1.4, 16, .3), px, py, 38), '#33241a'); [B(leaf(), True).add(tr((ball(1, 10)[0]*np.array([5, 2, 1]), ball(1, 10)[1]), *pol(px, py, a+k, 4.6), 42, rot=a+k), ['#6ac05a', '#8ad86a', '#58b088'][k]) for a in np.arange(5)*TAU/5]
    G_(lambda: (B(wood(), True).add(tube([(-13, 0, 2), (0, 0, 2)], 2.4, 10), '#a86a3a'), B(metal(), True).add(prism([(0, -3), (12, -4.6), (19, 0), (12, 4.6), (0, 3)], 1, 3, .8), '#c4ccd4')), x-14, y+12, .5, 30); [B(cloth()).add(tr(cbox(9, 12, .7, .2), x+30+k*3, y-14+k*2, 30+k*.6, rot=k*.4-.3), ['#e85a6a', '#5ab0e0', '#f0c84a'][k]) for k in range(3)]
    # carretilla con tierra y plantones
    def carro(): B(wood()).add(prism([(-28, -20), (18, -16), (18, 16), (-28, 20)], 12, 28, 3), '#8a5a34'); slab(Polygon([(-24, -16), (14, -12.6), (14, 12.6), (-24, 16)]), 26, 30, '#33241a', soil(), 2); [B(wood(), True).add(tube([(-22, s*17, 16), (-62, s*15, 22)], 2.6, 10), '#6a4022') for s in (-1, 1)]; B(wood(), True).add(tr(tr(torus(11, 3, 24, 8), 0, 0, 0, tilt=('X', math.pi/2)), 29, 0, 11), '#4a2c1a'); [B(leaf(), True).add(tr((ball(1, 10)[0]*np.array([6, 2.4, 1.2]), ball(1, 10)[1]), *pol(px, py, a, 5), 36, rot=a), pick(['#6ac05a', '#58a848', '#8ad86a'])) for px, py in ((-15, -7), (-14, 8), (0, -4), (2, 7)) for a in np.arange(6)*TAU/6]
    G_(carro, 612, 1150, 2.2); sol(612, 1150, 28)
    # regadera de cobre, su charco y la manguera enrollada
    x, y = 612, 1790; slab(irreg(Point(x-34, y+26).buffer(22), -5, 5, 5, 11, 4), .2, 1.3, '#4a5450', mat('charquito', .03, noise=0, ao=0, coat=1), .1); G_(lambda: (B(metal(), True).add(tr(lathe([(17, 0), (18, 4), (15, 26), (11, 29), (9, 29), (9, 24)], 28), 0, 0), '#c87a44'), B(metal(), True).add(tube([(-14, 0, 8), (-34, 0, 28)], 3, 10, 2.4), '#c87a44'), B(metal(), True).add(tr(tr(cyl(8, 3, 20, .8), 0, 0, 0, tilt=('Y', -.9)), -36, 0, 28), '#e09a5a'), B(metal(), True).add(tube(cur([(14, 0, 26), (30, 0, 26), (26, 0, 6), (16, 0, 5)]), 2.2, 10), '#a85e30')), x, y, .5); sol(x, y, 18)
    G_(lambda: [B(gloss(), True).add(tr(torus(20-k*4.6, 2.4, 36, 8), 0, 0, 2.4+(k % 2)*1.6), ['#3f8a5a', '#4a9a68'][k % 2]) for k in range(4)], 330, 1760); B(gloss(), True).add(tube(cur([(350, 1762, 2.4), (376, 1790, 2.2), (358, 1822, 2.2), (392, 1842, 2.4)], 3), 2.4, 8), '#3f8a5a'); B(gold(), True).add(tr(ball(4, 12), 394, 1843, 3), LAT)
    # sacos de abono
    for px, py, a, c in ((318, 2030, .2, '#c8b088'), (352, 2050, -.4, '#b89c70'), (332, 2006, 1.2, '#d4bf98')): G_(lambda: (B(cloth(), True).add(prism(rrect(-19, -13, 19, 13, 8), 0, 17, 7), c), B(cloth()).add(tr(cbox(15, 11, .6, .2), 0, 0, 16.6), '#4a7a4a'), B(cloth(), True).add(tr(torus(5, 1.4, 16, 6), 19, 0, 9, tilt=('Y', math.pi/2)), '#7a5a34')), px, py, a)
    sol(334, 2030, 28)
    # enredaderas que se escapan de los bancales
    R = random.Random(8)
    for x0, y0, a in ((282, 1170, .3), (280, 1470, .5), (658, 1240, 2.8), (660, 1460, 2.6), (282, 1826, .1), (658, 1740, 3.5), (660, 2050, 2.9), (280, 1970, -.4)):
        P = [(x0, y0)]
        for _ in range(7): a += R.uniform(-.7, .7); P.append(pol(*P[-1], a, R.uniform(11, 17)))
        L = cur([(p[0], p[1], 10 if i == 0 else 2.4) for i, p in enumerate(P)], 3); B(leaf(), True).add(tube(L, 2.4, 7, .7), '#3f7a3a'); n = len(L)
        for i in range(2, n, 2): px, py = L[i][0], L[i][1]; q = R.uniform(0, TAU); k = 5.6*(1-i/n*.5); B(leaf(), True).add(tr((ball(1, 10)[0]*np.array([k, k*.62, 1]), ball(1, 10)[1]), *pol(px, py, q, k), 3.4, rot=q), R.choice(['#4a9a4a', '#5fb050', '#3a8248', '#7ac05a']))
    hojas_(470, 1330, 150, 40, ['#6a8a3a', '#a8883a', '#4a7a44', '#c89a4a'], 1); hojas_(470, 1880, 150, 40, ['#6a8a3a', '#a8883a', '#4a7a44', '#d8a0c0'], 2)
def patio_():
    # merienda entre clase y clase
    x, y = 645, 2420; m = cloth(); G_(lambda: ([B(m).add(tr(cbox(15.4, 15.4, 1, .3), -46+i*15.4, -38+j*15.4, 7), [['#a8352c', '#d86a5c'], ['#d86a5c', '#f6ead4']][i % 2][j % 2]) for i in range(7) for j in range(6)], slab(rrect(-55, -47, 55, 47, 4).difference(rrect(-52, -44, 52, 44, 3)), 6.4, 8, '#7a241e', m, .2)), x, y, .22)
    G_(lambda: (B(wood(), True).add(prism(rrect(-18, -13, 18, 13, 6), 8, 24, 3), '#b8803a'), [B(wood(), True).add(tube([(-18+k*6, -13.4, 9), (-18+k*6, -13.4, 23)], .9, 5), '#8a5a24') for k in range(7)], B(cloth()).add(prism(rrect(-15, -10, 15, 10, 4), 23, 25, 1), '#f6ead4'), B(wood(), True).add(tube(cur([(0, -13, 22), (0, -8, 40), (0, 8, 40), (0, 13, 22)]), 2, 8), '#8a5a24'), [B(gloss(), True).add(tr(ball(4.6, 14), a, b, 27), c) for a, b, c in ((-8, 2, '#c8302c'), (7, -3, '#7ac04a'), (9, 5, '#c8302c'))]), x-24, y-14, .5); sol(x-24, y-14, 17)
    tomos(x+34, y-18, 3, 4); G_(lambda: [(B(cloth()).add(tr(tr(cbox(16, 22, 2, .6), s*8.6, 0), tilt=('Y', s*.16)), '#f4ead0'), [B(cloth()).add(tr(cbox(11, 1, .3, 0), s*9, -7+k*2.8, 3.4), '#8a7a6a') for k in range(6)]) for s in (-1, 1)], x+18, y+20, -.3, 8); B(gloss(), True).add(tr(lathe([(4, 0), (6.4, 9), (6, 12), (5, 9)], 18), x-10, y+20, 8), '#e8b84a'); B(cloth(), True).add(tr(cyl(5, 2.6, 14, 1.2), x-10, y+20, 18), '#fff8e8')
    # reloj de sol
    x, y = 800, 2590; B(stone(), True).add(tr(cyl(36, 8, 40, 2), x, y, 2), '#a89e8c'); B(stone(), True).add(tr(cyl(30, 6, 40, 2), x, y, 9), '#c0b6a4'); B(gold(), True).add(tr(torus(26, 1.2, 48, 6), x, y, 15.4), LAT); [B(gold()).add(tr(cbox(6 if k % 3 else 9, 1.8, 1, .2), *pol(x, y, k*TAU/12, 21), 15, rot=k*TAU/12), LAT) for k in range(12)]; B(gold()).add(tr(tr(prism([(-14, 0), (12, 0), (12, 16)], -1.2, 1.2, .3), 0, 0, 0, tilt=('X', math.pi/2)), x, y, 15, rot=.7), '#f0c860'); emblema('sol', x-10, y+10, 15.2, 4, '#7a5a20'); sol(x, y, 34)
    # tres aros de vuelo en sus postes
    for k, (px, py, r) in enumerate(((104, 2580, 27), (92, 2676, 22), (104, 2768, 17))): B(gold(), True).add(tube([(px, py, 4), (px, py, 66)], 3.4, 12), '#b8862f'); B(stone(), True).add(tr(cyl(13, 7, 24, 2), px, py, 3), '#a89e8c'); inclina(lambda: (B(gold(), True).add(tr(torus(r, 3.4, 48, 10), 0, 0), '#f0c050'), [B(cloth()).add(prism([(-3, -9), (3, -9), (0, 9)], -1, 1, .2), CAS[k][0]) for _ in (1,)]), px, py-r*.5, 66+r*.5, .62); sol(px, py, 12)
    # el estanque, por fin limpio de césped: agua con nenúfares en flor
    P_ = irreg(circle(690, 3010, 80), -9, 9, 3, 30, 6); pool(P_, 9.4, water('estanquep', '#1d5a6a', '#4fb0b4', '#c8f0ee'), 14, 5); [(slab(circle(a, b, r).difference(Polygon([(a, b), (a+30, b-7), (a+30, b+7)])), 9.6, 11, c, leaf(), .4), slab(circle(a, b, r*.62).difference(circle(a, b, r*.54)).difference(Polygon([(a, b), (a+30, b-7), (a+30, b+7)])), 10.8, 11.4, mix(c, '#ffffff', .22), leaf(), .1)) for a, b, r, c in ((655, 3042, 15, '#4a9a4a'), (724, 2978, 18, '#3f8a45'), (742, 3034, 12, '#5aa850'), (640, 2986, 11, '#4a9a4a'))]; [[B(cloth(), True).add(tr((ball(1, 12)[0]*np.array([6.4*k, 2.6, 1.6]), ball(1, 12)[1]), *pol(a, b, q+k, 4.4*k), 13+(1-k)*4, rot=q+k), c) for q in np.arange(7)*TAU/7 for k in (1, .62)] and B(gold(), True).add(tr(ball(2, 10), a, b, 17), '#ffd84a') for a, b, c in ((722, 2976, '#ffc4dc'), (656, 3040, '#ffffff'))]
    # corro de setas que dejan luz
    x, y = 372, 3030; R = random.Random(12)
    for k in range(15): px, py = pol(x, y, k*TAU/15+R.uniform(-.1, .1), 46+R.uniform(-4, 4)); s = R.uniform(5, 9.4); B(cloth(), True).add(tr(cyl(s*.34, s*1.2, 12, .6), px, py, 5), '#f4ecd8'); B(mat('setac', .3, noise=.15, emit=.35, coat=.6), True).add(tr(lathe([(s, 0), (s*.92, s*.34), (s*.6, s*.66), (.3, s*.84)], 22), px, py, 5+s), R.choice(['#c84a5a', '#e06a4a', '#d8587a'])); [B(cloth(), True).add(tr(ball(s*.16, 8), *pol(px, py, a+k, s*.55), 5+s*1.62), '#fff4e4') for a in np.arange(4)*TAU/4]
    luz(x, y, 120, '255,170,190', .14); hojas_(470, 2730, 230, 90, ['#8a9a3a', '#c8923a', '#5a7a3a', '#d8b04a'], 5)
    # pila de los pájaros con un búho de piedra
    x, y = 268, 2404; B(stone(), True).add(tr(lathe([(17, 0), (13, 6), (9, 12), (9, 24), (26, 32), (32, 38), (29, 39), (22, 34)], 36), x, y, 3), '#b0a694'); slab(circle(x, y, 27), 36, 40, '#3f8aa0', mat('estanque', .04, noise=.05, ao=.1, coat=1), .2); el(x+20, y-20, 48, 9, 8, 11, '#a0988a', stone()); el(x+16, y-15, 58, 7.4, 7.4, 6.4, '#b0a898', stone()); [el(x+13+q*2.4-q, y-10.4-q*2.6, 61, 2, 2, 1.6, '#5a544a', stone()) for q in (-1, 1)]; sol(x, y, 31)
def comun_():
    for (y, k) in ((1180, 0), (1360, 1), (1850, 2), (2030, 3)): G_(lambda: baul(k), 2524, y); solcaja(2524, y, 40, 66)
    # timba de cartas mágicas en el suelo
    x, y = 2716, 1222; R = random.Random(6); rug(circle(x, y, 60), 0, '#2f4a6a', LAT); [cojin(*pol(x, y, a, 72), c, a) for a, c in ((.5, '#a8352c'), (2.2, '#5a3a86'), (3.8, '#2f6a42'), (5.4, '#c8923a'))]
    for k in range(16): a, d = R.uniform(0, TAU), 34*math.sqrt(R.random()); G_(lambda: (B(cloth()).add(tr(cbox(10, 14, .6, .2), 0, 0), '#f6ead4'), B(cloth()).add(tr(cbox(8, 12, .3, .1), 0, 0, .6), R.choice([c[0] for c in CAS])), B(glow(1.6)).add(prism(star(0, 0, 3, 1.4, 5), .8, 1.3, .1), '#ffe08a')), *pol(x, y, a, d), R.uniform(0, 3), 4+k*.25)
    for a in (.5, 2.2, 3.8, 5.4): [G_(lambda: B(cloth()).add(tr(cbox(8, 12, .5, .1), 0, 0), '#e8d8b0'), *pol(x, y, a+q*.16, 48), a+math.pi/2+q*.3, 4.4+q*.3) for q in (-1, 0, 1)]
    # gramófono con su trompa y discos
    x, y = 2636, 2050; B(wood()).add(tr(cbox(50, 44, 24, 2), x, y), '#5a341e'); B(pul()).add(tr(cbox(36, 34, 10, 2), x-2, y, 24), '#7a4426'); B(gloss(), True).add(tr(cyl(14, 1.6, 36, .4), x-2, y, 34), '#17131a'); B(cloth(), True).add(tr(cyl(4.6, .6, 18, .1), x-2, y, 35.6), '#c8302c'); inclina(lambda: (B(gold(), True).add(lathe([(2, -30), (4, -10), (9, 6), (18, 16), (25, 19), (24, 20), (16, 17.6), (7, 8), (2, -8)], 40), '#f0c050'), [B(gold(), True).add(tube([(*pol(0, 0, a, 9), 9), (*pol(0, 0, a, 24), 20.4)], .7, 5), '#b8862f') for a in np.arange(10)*TAU/10]), x+12, y-14, 62, .5); solcaja(x, y, 50, 44); [B(gloss(), True).add(tr(cyl(12, 1, 32, .3), x-44+k*5, y+14-k*3, 1+k), ['#17131a', '#2a2430'][k % 2]) for k in range(3)]; B(cloth(), True).add(tr(cyl(4, .5, 16, .1), x-34, y+8, 4), '#5ab0e0')
    # cesta con el gato dormido al calor
    x, y = 3012, 1452; B(wood(), True).add(tr(torus(23, 6, 40, 10, .9), x, y, 7), '#b8803a'); [B(wood(), True).add(tr(torus(23, 6.4, 5, 5, .9), x, y, 7, rot=a), '#8a5a24') for a in ()]; B(cloth(), True).add(tr(cyl(20, 7, 32, 3), x, y, 2), '#5a3a86'); g_ = '#d8863a'; B(cloth(), True).add(tube(cur([(*pol(x, y, a, 9.6), 13) for a in np.linspace(.2, 4.6, 9)], 2), 7.6, 14, 6.4), g_); el(*pol(x, y, .1, 11), 15, 7, 6.4, 6, g_); [B(cloth()).add(tr(prism([(-2.4, -2), (2.4, -2), (0, 4)], 0, 3, .6), *pol(x, y, .1+q*.42, 15), 18, rot=.1+q*.4-math.pi/2), g_) for q in (-1, 1)]; B(cloth(), True).add(tube(cur([(*pol(x, y, a, 15), 12) for a in np.linspace(4.4, 6.0, 6)], 2), 2.8, 8, 2), '#f6e8d0'); [B(cloth(), True).add(tr(torus(7.5, 1, 12, 4, .8), *pol(x, y, a, 9.6), 13, rot=a+math.pi/2, tilt=('X', math.pi/2)), '#a85a1c') for a in (1.1, 1.8, 2.5, 3.2, 3.9)]; sol(x, y, 24)
    tomos(2596, 1690, 4, 9); pergamino(2640, 1884, .4, 1)
def vest_():
    # equipaje recién llegado
    x, y = 1168, 2838; G_(lambda: baul(2), x, y, 1.45); G_(lambda: baul(0), x+4, y-2, 1.7, 32, .74); B(cloth(), True).add(tr(cyl(17, 15, 32, 2), x+52, y+6), '#7a2434'); B(cloth(), True).add(tr(cyl(18.4, 5, 32, 1.4), x+52, y+6, 13), '#8f3040'); B(gold()).add(tr(cbox(37, 3, 1, .3), x+52, y+6, 18), LAT); B(gold()).add(tr(cbox(3, 37, 1, .3), x+52, y+6, 18), LAT); solcaja(x, y, 70, 44); sol(x+52, y+6, 18)
    x, y = 2036, 2838; G_(lambda: baul(1), x, y, 1.6)   # y la jaula de la lechuza encima
    B(gold(), True).add(tr(cyl(17, 3, 32, 1), x, y, 32), '#c9952f'); [B(gold(), True).add(tube(cur([(*pol(x, y, a, 16), 35), (*pol(x, y, a, 16), 54), (*pol(x, y, a, 9), 68), (x, y, 72)]), .9, 6), LAT) for a in np.arange(12)*TAU/12]; B(gold(), True).add(tr(torus(4, 1, 16, 6), x, y, 73), LAT); el(x, y, 46, 9, 8, 9, '#f0ece4'); solcaja(x, y, 70, 44); B(wood(), True).add(tube([(x-62, y+16, 3), (x-10, y+34, 3)], 2.6, 8), '#8a5a34'); [B(cloth(), True).add(tube([(x-62, y+16, 4), (x-92+q*3, y+6-q*4, 3)], 2.2, 6, 1), pick(['#c89a50', '#b8883e', '#d8ac60'])) for q in range(-3, 4)]
def pociones_():
    # frasco roto y poción derramada que aún brilla
    x, y = 2420, 596; P = irreg(affinity_(Point(x, y).buffer(36)), -13, 13, 21, 13, 7); slab(P.buffer(2.4), .2, 1.2, '#3a1c4a', mat('mojadop', .1, noise=0, ao=0, coat=1), .1); liq = lambda e: mat(f'poc{e}', .1, noise=.1, ao=.3, coat=1, emit=e); lente = lambda b, z, h, c, e: [slab(q, z, z+h, c, liq(e), h*.8) for q in polys(b)]
    [slab(q, .8+6.4*math.sin(t*math.pi/2)-.9, .8+6.4*math.sin(t*math.pi/2)+.35, mix('#4c1478', '#b14ee6', t**.8), liq(.16+.2*t), .3) for t in np.arange(12)/11 for q in polys(P.buffer(-11*t*t))]; [lente(Point(x+u, y+v).buffer(r), 6.6, .9, '#d79bff', .5) for u, v, r in ((-15, 3, 3.4), (-9, 9, 2), (9, -10, 2.6), (15, 11, 1.8), (3, 2, 1.5))]; [slab(LineString([pol(x-4+u, y-2+v, a, r) for a in np.linspace(3.5, 4.5, 9)]).buffer(1.3), 7, 7.6, '#f6e2ff', liq(.7), .3) for u, v, r in ((0, 0, 17), (22, 6, 11))]   # charco abombado: hondo en el borde y claro donde el líquido es más alto, con pompas
    [lente(Point(x+u, y+v).buffer(r), .6, r*.55, '#7a28b0', .25) for u, v, r in ((54, -8, 5), (61, 4, 3), (-46, 26, 4.4), (-52, 14, 2.6), (14, 50, 4), (24, 56, 2.4))]; luz(x, y, 100, '200,110,255', .16); R = random.Random(4)
    for _ in range(11): a = R.uniform(0, TAU); q = R.uniform(3, 7); B(glass('#e8f8ff')).add(tr(prism([(-q, -q*.4), (q, -q*.2), (q*.1, q*.7)], 0, 2, .3), *pol(x+30, y-24, a, R.uniform(3, 24)), 1.4, rot=a), '#dff4ff')
    B(glass('#e8f8ff'), True).add(tr(tr(lathe([(3, 0), (3, 12), (11, 22), (12, 28)], 20), 0, 0, 0, tilt=('X', 1.4)), x+30, y-24, 8), '#dff4ff'); [B(glass('#f2dcff'), True).add(tr(ball(R.uniform(1.6, 4), 14, half=True), *pol(x, y, R.uniform(0, TAU), R.uniform(4, 26)), 7), '#ecc8ff') for _ in range(9)]
    # calderos apilados, sin estrenar
    for px, py, z, r in ((2362, 790, 0, 22), (2404, 806, 0, 18), (2366, 788, 22, 17)): B(mat('hierro', .34, metal=.8, noise=.12, ao=.6), True).add(tr(lathe([(r*.6, 0), (r, r*.4), (r*1.04, r*.8), (r*.9, r*1.1), (r, r*1.2), (r*.84, r*1.2), (r*.7, r*.8), (.2, r*.5)], 36), px, py, z), '#363d46')
    sol(2362, 790, 24); sol(2404, 806, 19)
    # sacos de ingredientes abiertos
    for k, (px, py, c, d) in enumerate(((3092, 780, '#c8b088', '#c8503a'), (3056, 812, '#b89c70', '#5a9a4a'), (3100, 822, '#d4bf98', '#e0b04a'))): B(cloth(), True).add(tr(lathe([(15, 0), (18, 8), (16, 20), (18, 25), (13, 26), (11, 20)], 26), px, py), c); [B(gloss(), True).add(tr(ball(3.2, 10), *pol(px, py, R.uniform(0, TAU), 11*math.sqrt(R.random())), 21+R.uniform(0, 3)), jit(d, .12)) for _ in range(26)]; sol(px, py, 18)
def biblio_():
    # rincón de lectura: cojines, lámpara y pilas de libros
    x, y = 122, 838; rug(circle(x+10, y-6, 58), 0, '#3a4a7a', LAT); cojin(x-12, y-10, '#a8352c', .3, 1.2); cojin(x+30, y+8, '#c8923a', 1.1, 1.05); cojin(x+12, y-34, '#2f6a42', .8); tomos(x-22, y+30, 4, 2); G_(lambda: [B(cloth()).add(tr(tr(cbox(13, 18, 2, .6), s*7, 0), tilt=('Y', s*.18)), '#f4ead0') for s in (-1, 1)], x+30, y+8, .5, 11)
    B(gold(), True).add(tube(cur([(x-40, y-34, 0), (x-40, y-34, 64), (x-28, y-26, 74)]), 2.4, 10), LAT); B(gold(), True).add(tr(cyl(11, 3, 24, 1), x-40, y-34), LAT); inclina(lambda: B(mat('pantalla', .6, noise=.03, emit=.9), True).add(lathe([(17, 0), (9, 15), (8, 15), (16, 0)], 28), '#ffc870'), x-24, y-24, 64, .3); lamp(x-20, y-18, 56, '#ffc070', 14, 8); luz(x+4, y-10, 150, '255,205,130', .16); sol(x-40, y-34, 12)
    pergamino(640, 640, -.5, 2); pergamino(560, 200, .9, 3)
def pasos_():   # olvidos en los pasillos: planos, nadie tropieza
    for k, (x, y, a) in enumerate(((1330, 960, .3), (1990, 1000, -.4), (960, 700, 1.2), (2240, 1330, 1.9), (1010, 1900, 1.4), (2760, 2240, .1), (420, 2200, -.2), (2200, 2900, 1.7))): pergamino(x, y, a, 20+k) if k % 2 else hojas_(x, y, 20, 5, ['#e8e4dc', '#b8a078', '#f4f0e8'], 30+k)
    for x, y, a, k in ((1480, 2236, .3, 1), (960, 1240, 1.3, 3)):   # bufanda caída
        c = CAS[k]; P = cur([(x-40*math.cos(a), y-40*math.sin(a)), (x-10, y+9), (x+12, y-8), (x+42*math.cos(a), y+42*math.sin(a))], 3); L = LineString([p[:2] for p in P]); n = 9
        for i in range(n): slab(shapely.ops.substring(L, i/n, (i+1)/n, normalized=True).buffer(6.4, cap_style=2), .4, 2.6, c[i % 2], cloth(), .5)
def affinity_(q): return shapely.affinity.rotate(shapely.affinity.scale(q, 1.3, .8), 24)
def rincones(): inv_(); patio_(); comun_(); vest_(); pociones_(); biblio_(); pasos_()
# ---------------------------------------------------------------- piezas (miran a +x)
def mago(k, piel, pelo, mel, sombrero=False, extra=None):
    c = CAS[k % 4]; ge.cuerpo('#26222e', c[0], 1); ge.cabeza(piel, pelo, mel); [ge.brazo(s, [(8, s*13, 18), (16, s*9, 19)], '#26222e', piel) for s in (-1, 1)]; B(cloth(), True).add(tr(torus(10.4, 2.8, 26, 9), 0, 0, 25), c[0]); [B(cloth(), True).add(tr(tube([(math.cos(a)*10.4-2, math.sin(a)*10.4, 28), (math.cos(a)*10.4+2, math.sin(a)*10.4, 28)], 1, 6)), c[1]) for a in np.arange(6)*TAU/6]; B(wood(), True).add(tube([(16, 9, 19), (32, 7, 22)], 1.2, 7, .6), '#6a4022')
    if sombrero: B(cloth(), True).add(tr(lathe([(20, 0), (19, 1.6), (9, 2.4), (7.4, 9), (4, 18), (1, 25)], 34), 0, 0, 34), c[0]); B(gold(), True).add(tr(torus(9, 1.4, 28, 6), 0, 0, 37), LAT); [B(gold()).add(tr(prism(star(0, 0, 3.4, 1.4, 5), 0, 1), *pol(0, 0, a, 14), 36.6), '#ffe08a') for a in np.arange(6)*TAU/6]
    extra and extra()
def buho(): c = cloth(); el(0, 0, 14, 13, 10, 10, '#a87a4a', c); el(10, 0, 20, 8.6, 9, 8, '#c89a66', c); [el(16, s*4.4, 24, 3.4, 3.4, 2.4, '#fff4d8', c) for s in (-1, 1)]; [el(17.6, s*4.4, 26, 1.7, 1.7, 1, '#1c1410', c) for s in (-1, 1)]; B(gold()).add(tr(prism([(0, -2), (6, 0), (0, 2)], 0, 3, .6), 17, 0, 22), '#e8a030'); [B(c).add(tr(prism([(8, s*6), (0, s*44), (-10, s*48), (-18, s*34), (-12, s*8)], 0, 3, 1), 0, 0, 15), '#8a6038') for s in (-1, 1)]; [B(c).add(tr(prism([(6, s*8), (0, s*30), (-8, s*32), (-10, s*8)], 0, 3, 1), 0, 0, 17), '#b88a56') for s in (-1, 1)]; B(c).add(tr(prism([(-10, -6), (-28, -9), (-30, 0), (-28, 9), (-10, 6)], 0, 2, .6), 0, 0, 13), '#8a6038'); [el(-4+a, b, 23, 2.4, 1.8, 1, '#e8cfa0', c) for a, b in ((0, 0), (-5, 4), (-5, -4), (4, 4), (4, -4))]
def libro(ab): c = pick(['#a83a3a', '#3f6a9a', '#5a3a86']); [(B(cloth()).add(tr(tr(cbox(27, 19, 2, .5), 0, s*10.6), tilt=('X', s*ab)), c), B(cloth()).add(tr(tr(cbox(24, 17, 2.4, .6), 0, s*9.6, 2), tilt=('X', s*ab)), '#f6ecd4'), [B(cloth()).add(tr(tr(cbox(1.2, 12, .4, .1), -9+k*4.5, s*10, 4.4), tilt=('X', s*ab)), '#8a7a60') for k in range(5)]) for s in (-1, 1)]
def fantasma(): m = mat('ecto', .4, noise=.02, ao=.3, emit=.5); B(m, True).add(tr(lathe([(17, 0), (15, 14), (9, 24), (2, 28)], 28), -2, 0), '#c8e4f8'); el(5, 0, 30, 9, 8.6, 8, '#dff0ff', m); [el(12, s*3.6, 32, 1.8, 1.8, 1.8, '#3a5a7a') for s in (-1, 1)]; [B(m, True).add(tube(cur([(0, s*9, 20), (12, s*15, 22), (22, s*10, 23)]), 4, 10, 2.4), '#c8e4f8') for s in (-1, 1)]; [B(m, True).add(tube(cur([(-14, q*7, 6), (-30, q*9, 5), (-44, q*5, 3)]), 7, 10, .8), '#b0d4f0') for q in (-1, 0, 1)]
def piezas(out):
    for i, a in enumerate(((0, '#e6b48c', '#5b3a22', 0), (1, '#c98d63', '#1c1a22', 3), (2, '#f0c8a4', '#c86a2a', 2), (3, '#8a5a3c', '#1c1410', 0), (3, '#e6b48c', '#d8d4cc', 3, True), (2, '#f0c8a4', '#e0c070', 2, True))): seed(900+i); grupo(lambda: mago(*a), 65+i*130, 70, 0, 0, 1.55)
    grupo(buho, 845, 70, 0, 0, 1.15); grupo(ge.gato, 975, 70, 0, 0, 1.6); seed(3); grupo(lambda: libro(.15), 65, 200, 0, 0, 1.3); seed(3); grupo(lambda: libro(.8), 195, 200, 12, 0, 1.3); grupo(fantasma, 335, 200, 0, 0, 1.6)
    def escoba(): B(wood(), True).add(tube([(-34, 0, 8), (50, 0, 10)], 2.4, 8), '#8a5a34'); [B(cloth(), True).add(tube([(-34, 0, 8), (-66, q*3.4, 6)], 2.2, 6, .8), '#c89a50') for q in range(-4, 5)]; grupo(lambda: mago(1, '#c98d63', '#5b3a22', 2), 0, 0, 0); [B(cloth(), True).add(tube([(-6, s*8, 20), (-30, s*12+q*5, 17), (-48, s*8+q*7, 14)], 5, 8, 2), '#a8352c') for s in (-1, 1) for q in (0, 1)]
    grupo(escoba, 480, 200, 0, 0, 1.3)
    for i, (r, c, an) in enumerate(((15, '#d8a868', 0), (21, '#6ab0e0', 0), (12, '#e06a4a', 0), (27, '#e0c890', 1), (17, '#8ad0b0', 0))): x = 640+i*88; B(gloss(), True).add(tr(ball(r, 36), x, 200, 20), c); [B(gloss(), True).add(tr(torus(r*.8, r*.12, 36, 6, .6), x, 200, 20+r*.4*q, tilt=('X', .5)), mix(c, '#ffffff', .3)) for q in (0, 1)] if i in (0, 3) else None; an and B(gold(), True).add(tr(torus(r*1.5, 2.4, 54, 6, .6), x, 200, 22, tilt=('X', .35)), '#f0dca8')
    def sapo(): el(0, 0, 9, 14, 13, 9, '#6a9a4a', gloss()); [el(9, s*7, 16, 4.4, 4.4, 4, '#8aba5a', gloss()) for s in (-1, 1)]; [el(11, s*7.4, 19, 2, 2, 1.4, '#1c1410') for s in (-1, 1)]; [el(-6, s*13, 5, 10, 5, 5, '#5a8a3e', gloss(), s*.5) for s in (-1, 1)]; [el(a, b, 17, 2, 2, 1, '#b0d07a') for a, b in ((-4, 4), (-6, -3), (1, 0), (-9, 2))]
    grupo(sapo, 65, 330, 0, 0, 1.3)
    # puerta-escalera: abierta (peldaños) y cerrada (muro que se ha movido)
    for k in range(5): z = [5, 12, 18, 12, 5][k]; B(mar()).add(tr(cbox(188, 12.6, z, 1.4), 310, 304+k*13), ['#b8aa90', '#d0c4aa', '#ece0c8', '#c8bca2', '#a89a80'][k]); B(cloth()).add(tr(cbox(74, 13, 1.4, .3), 310, 304+k*13, z), '#7a1f32'); [B(gold()).add(tr(cbox(3.2, 13, 1.9, .3), 310+s*33, 304+k*13, z), '#e8b84a') for s in (-1, 1)]; k != 2 and B(soil()).add(tr(cbox(188, 1.6, .8, .1), 310, 304+k*13+(6.2 if k < 2 else -6.2), z), '#3c3224')
    [B(gold(), True).add(tube([(310+s*90, 300, 24), (310+s*90, 330, 40), (310+s*90, 360, 24)], 3, 10), '#c99638') for s in (-1, 1)]; [B(gold(), True).add(tr(lathe([(6, 0), (4, 6), (4, 24), (7, 29), (5, 35), (.4, 37)], 18), 310+s*90, 330+q*27), '#e8b84a') for s in (-1, 1) for q in (-1, 1)]
    R = sbox(470, 312, 660, 348); slab(R, 0, 52, '#5a5470', stone(), 2); ashlar(R.buffer(-1), 17, 30, 52, 50, 8, ['#8a84a0', '#7a7490', '#9a94b0'], gap=1.6); [slab(star(500+k*43, 330, 11, 4.4, 4), 57, 59, '#d8b0ff', glow(2.4), .3) for k in range(4)]
    tree(900, 440, 1, 1) if False else None; bush(890, 440, 120, 0, cols=('#5a3412', '#a8621c', '#e09a30', '#ffe08a'), blobs=crown(120, 9, 12), leafs=7.4, dens=.1); shoot(out, 0, 0, 1040, 570, 1.4, 40, alpha=True)
if __name__ == '__main__': correr('hogwarts', [suelos, muros, pasillos, comedor, biblioteca, observatorio, pociones, invernadero, comun, patio, vestibulo, ajedrez, antorchas, rincones], {'piezas': piezas})
