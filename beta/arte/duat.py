"""Duat (3200×3200): el más allá egipcio de noche. El río de luz parte el mapa y en medio está la barca del sol, enorme, por cuya cubierta se cruza.
Al oeste, la orilla de los muertos: pirámides, grieta de fuego, necrópolis en cuadrícula y la serpiente que asoma de la arena.
Al este, la orilla de los vivos: templo amurallado, terraza del juicio con la balanza, campos de juncos y un coloso caído. Todo en ángulo recto. Diseño propio."""
from mundos import *
AR = ['#c9a06e', '#b98f60', '#d9b584', '#a97f56']; CZ = ['#e6cda0', '#d8bc8c', '#f0dcb6']; LP = ['#2c5f8c', '#24507a', '#366f9e']; TQ = ['#2f9a94', '#27857f', '#3cb0a6']; RJ = ['#a8432f', '#943826', '#bd5139']; OR = '#e8b440'
SB = shapely.box(0, 0, 3200, 3200); RL = LineString([(1590, -260), (1570, 200), (1600, 700), (1600, 2500), (1640, 2900), (1600, 3460)])
CASCO = Polygon([(-660, 0), (-600, -34), (-470, -96), (-300, -138), (-100, -156), (100, -156), (300, -138), (470, -96), (600, -34), (660, 0), (600, 34), (470, 96), (300, 138), (100, 156), (-100, 156), (-300, 138), (-470, 96), (-600, 34)]).buffer(16).buffer(-16); CASCO = shapely.affinity.translate(shapely.affinity.rotate(CASCO, 90, origin=(0, 0)), C, C)
RIO = irreg(unary_union([RL.buffer(136, 12), shapely.affinity.scale(circle(C, C, 100, 80), 2.5, 7.9)]).buffer(60).buffer(-60), -8, 10, 3, 70)
PAS = [(1400, 1290), (1800, 1290), (1400, 1910), (1800, 1910)]; TAB = unary_union([sbox(x-(150 if x < C else 60), y-46, x+(60 if x < C else 150), y+46) for x, y in PAS]); PUE = [(1586, 420), (1622, 2790)]; PTE = unary_union([sbox(x-190, y-46, x+190, y+46) for x, y in PUE])
PIR = [(470, 480, 262), (930, 860, 186), (1100, 380, 96)]; TX = (2110, 190, 3060, 1390); JU = sbox(2130, 1590, 3000, 2240); NE = (170, 1940, 1190, 2650); CAMPO = sbox(1890, 2420, 2500, 3060); COL = (2830, 2560)
VIA = [((470, 800), (470, 1300), 78), ((930, 1100), (930, 1300), 78), ((430, 1290), (1300, 1290), 92), ((680, 1330), (680, 1990), 78), ((160, 1910), (1300, 1910), 92), ((1240, 1290), (1240, 2830), 78), ((1240, 420), (1400, 420), 78), ((1240, 420), (1240, 1290), 78), ((1240, 2790), (1440, 2790), 78), ((1960, 420), (1960, 2790), 92), ((1800, 420), (1960, 420), 78), ((1800, 2790), (1960, 2790), 78), ((1880, 1290), (1960, 1290), 92), ((1880, 1910), (2130, 1910), 92), ((1960, 790), (2140, 790), 110), ((2560, 2240), (2560, 2900), 78), ((2560, 2360), (3060, 2360), 70)]
CALLE = [LineString([a, b]).buffer(w/2, cap_style=3) for a, b, w in VIA]; CAM_ = unary_union(CALLE)
ALTS = [(300, 860), (1100, 640), (180, 1240), (930, 1420), (1130, 1560), (150, 1750), (330, 2790), (1300, 160), (1960, 1590), (2660, 2420), (2380, 2330), (1900, 180), (2700, 3050)]
PLANO = unary_union([CAM_, sbox(TX[0]-60, TX[1]-60, TX[2]+30, TX[3]+40), JU.buffer(50), sbox(*NE).buffer(40), CAMPO.buffer(30), sbox(COL[0]-190, COL[1]-130, COL[0]+190, COL[1]+560), *[sbox(x-S-50, y-S-50, x+S+50, y+S+120) for x, y, S in PIR], *[sbox(x-90, y-90, x+90, y+90) for x, y in ALTS]])
FIS = unary_union([irreg(suave(LineString(v)).buffer(w), -11, 13, s, 34) for v, w, s in (([(-90, 1500), (130, 1530), (330, 1640), (560, 1570), (800, 1640), (985, 1610)], 40, 4), ([(330, 1640), (400, 1740), (520, 1790)], 25, 5), ([(560, 1570), (600, 1460), (560, 1400)], 22, 6), ([(800, 1640), (860, 1740)], 22, 7))])
BORDE = SB.buffer(300).difference(irreg(rrect(74, 74, 3126, 3126, 200), -52, 44, 11, 170)).difference(RIO.buffer(46)).difference(PLANO)
shapely.prepare(BORDE); IN_ = SB.buffer(400).difference(BORDE); shapely.prepare(IN_); shapely.prepare(PLANO); shapely.prepare(RIO)
def hf(X, Y):
    w = Y*.55+X*.83+90*fnoise(X, Y, .0026, 71, 2); s = np.mod(w/150+.6*fnoise(X, Y, .004, 72, 2), 1); du = np.where(s < .72, s/.72, (1-s)/.28)**1.3*15; P_ = shapely.points(X, Y)
    k = sm((shapely.distance(PLANO, P_)-4)/80)*sm((shapely.distance(RIO, P_)-20)/80); d = shapely.distance(IN_, P_); m = sm(d/90)*(70+110*(1-np.abs(fnoise(X, Y, .011, 9, 4))*1.8))+sm(d/30)*16
    return du*k+fnoise(X, Y, .02, 6, 2)*1.2*k+m
mundo(3200, hf); M.sol = dict(sun=2.5, elev=40, az=-122, warm=(1, .88, .88), sky=(.36, .34, .68), skyk=.78)
F4 = lambda a, b, h0, h1, c=None, d=None: (np.array([(s*a, t*(c or a), h0) for s, t in ((-1, -1), (1, -1), (1, 1), (-1, 1))]+[(s*b, t*(d or b), h1) for s, t in ((-1, -1), (1, -1), (1, 1), (-1, 1))]), [[3, 2, 1, 0], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7], [4, 5, 6, 7]])
def fuego(x, y, r=17, h=36): brazier(x, y, r, gz(x, y)+h); sol(x, y, r); luz(x, y, 200, '255,160,70', .35)
def luna(x, y, z, c, r=70, e=5): lamp(x, y, z, c, e, r)
# ---------------------------------------------------------------- piezas
def loto(x, y, h=104, r=19, c='#d8b27a', z=None):   # columna pintada con capitel de papiro abierto
    z = gz(x, y) if z is None else z; ringstones(x, y, 3, r*1.55, 8, z-3, 9, AR, b=2); B(stone(), True).add(tr(lathe([(r*.86, 5), (r*1.1, 14), (r, h*.5), (r*.82, h*.84)], 28), x, y, z), c)
    [B(gloss(), True).add(tr(torus(r*(1.08-.3*q), 2, 32, 6), x, y, z+h*q), k) for q, k in ((.56, LP[0]), (.63, RJ[0]), (.7, TQ[0]))]
    for k in range(16): a = k*TAU/16; B(stone()).add(tr(prism(Polygon([(r*.5, -r*.17), (r*1.25, -r*.3), (r*1.62, 0), (r*1.25, r*.3), (r*.5, r*.17)]), h*.94, h, 1), x, y, z, rot=a), [TQ[0], '#e6cda0', LP[0], OR][k % 4])
    B(stone(), True).add(tr(lathe([(r*.7, h*.8), (r*1.15, h*.94), (r*.9, h+3), (r*.62, h+5)], 28), x, y, z), '#e6cda0'); B(stone()).add(tr(cbox(r*1.5, r*1.5, 9, 2), x, y, z+h+2), '#d8bc8c'); B(gold(), True).add(tr(lathe([(r*.5, 0), (r*.4, 2), (.3, 3)], 20), x, y, z+h+11), OR); sol(x, y, r*1.35)
def obelisco(x, y, h=170, s=1): z = gz(x, y); B(stone()).add(tr(cbox(64*s, 64*s, 10, 3), x, y, z-3), AR[1]); B(stone()).add(tr(cbox(50*s, 50*s, 12, 3), x, y, z+5), AR[2]); B(stone()).add(tr(F4(20*s, 13*s, 0, h), x, y, z+15), '#b8604a'); B(gold()).add(tr(F4(13*s, .6, 0, 24*s), x, y, z+15+h), '#ffd25a'); sol(x, y, 31*s); [B(gold()).add(tr(cbox(7*s, 1.4, h*.7, .3), x+q*0, y+s*18.6, z+24), OR) for q in (0,)]; luz(x, y, 90, '255,214,130', .1)
def chacal(x, y, rot, s=1.5):   # chacal negro tumbado sobre su arca dorada
    z = gz(x, y)
    def en():
        K = '#1d1c2b'; m = mat('basalto', .32, noise=.08, nscale=5, coat=.5, spec=.5); B(stone()).add(tr(cbox(112, 50, 9, 2), 0, 0, -2), AR[1]); B(gold()).add(tr(cbox(100, 40, 22, 2.5), 0, 0, 6), '#d9a63a'); [B(gloss()).add(tr(cbox(7, 41.5, 15, .6), q, 0, 10), LP[0]) for q in range(-40, 48, 16)]; B(gold()).add(tr(cbox(108, 47, 5, 1.6), 0, 0, 27), OR); z0 = 32
        el(-14, 0, z0+10, 29, 12, 11, K, m); el(-34, 0, z0+10, 14, 14.5, 12, K, m); el(12, 0, z0+13, 14, 11, 12, K, m); [B(m, True).add(tube([(-34, q*13, z0+6), (-8, q*16, z0+3.4)], 5, 10, 3.4), K) for q in (-1, 1)]; [B(m, True).add(tube([(10, q*8, z0+7), (46, q*8, z0+4)], 5, 10, 3.6), K) for q in (-1, 1)]; [el(48, q*8, z0+4, 6, 4.4, 3.6, K, m) for q in (-1, 1)]
        B(m, True).add(tube(cur([(14, 0, z0+18), (22, 0, z0+28), (27, 0, z0+34)]), 8.6, 14, 7), K); el(30, 0, z0+38, 10, 8, 7.6, K, m); B(m, True).add(tube(cur([(34, 0, z0+38), (46, 0, z0+35), (56, 0, z0+33)]), 5.6, 12, 2.6), K); el(57, 0, z0+34, 2.4, 2, 2, '#0c0b14', m)
        for q in (-1, 1): B(m, True).add(tr(tr(lathe([(4.6, 0), (4, 9), (.4, 24)], 10), tilt=('Y', -.5)), 24, q*6, z0+42), K); B(gold(), True).add(tr(tr(lathe([(2.4, 0), (2, 8), (.3, 17)], 8), tilt=('Y', -.5)), 26, q*6, z0+43), OR); B(glow(3), True).add(tr(ball(1.7, 10), 37, q*5.4, z0+42), '#ffd36a')
        for r, w, c in ((10.5, 2.2, OR), (12.4, 1.6, LP[2]), (13.8, 1.6, OR)): B(gold() if c == OR else gloss(), True).add(tr(tr(torus(r, w, 28, 7), tilt=('Y', .9)), 17, 0, z0+19), c)
        B(m, True).add(tube(cur([(-46, 0, z0+10), (-60, 6, z0-4), (-62, 8, z0-26)]), 3.6, 9, 2.6), K)
    grupo(en, x, y, z, rot, s); solcaja(x, y, 108*s, 48*s, rot, 0)
def esfinge(x, y, rot, s=1.15, c='#d3a870'):
    z = gz(x, y)
    def en():
        m = stone(); B(m).add(tr(cbox(136, 58, 9, 3), 0, 0, -2), AR[1]); B(m).add(tr(cbox(126, 48, 9, 2.5), 0, 0, 6), AR[2]); E = lambda X, Y, Z, a, b, h, col=c: el(X, Y, Z+5, a, b, h, col, m); E(-14, 0, 27, 42, 16, 16); E(-44, 0, 24, 18, 21, 16); [E(-36, q*18, 18, 20, 8, 9) for q in (-1, 1)]; [B(m, True).add(tube([(6, q*12, 22), (56, q*12, 20)], 7, 10, 6), c) for q in (-1, 1)]; [[E(59, q*12+j*3.6, 15, 5, 2.4, 4) for j in (-1, 0, 1)] for q in (-1, 1)]; E(22, 0, 34, 14, 14, 18)
        for k in range(11): a = -2.05+k*.41; B(gloss(), True).add(tube([(26+math.cos(math.pi+a)*5, math.sin(math.pi+a)*8, 73), (21+math.cos(math.pi+a)*13, math.sin(math.pi+a)*19, 58), (24+math.cos(math.pi+a)*11, math.sin(math.pi+a)*21, 37)], 3.8, 7), [LP[0], '#e8b84a'][k % 2])
        E(33, 0, 57, 11, 9.6, 12, '#e6c290'); [el(42, q*4, 65, 1.6, 2.6, 1.3, '#1d1c2b', gloss()) for q in (-1, 1)]; el(45, 0, 61, 3, 2, 3, '#e6c290', m); B(gold(), True).add(tube([(41, 0, 50), (46, 0, 40)], 2.6, 8, 2), LP[0]); B(gold(), True).add(tube(cur([(36, 0, 74), (43, 0, 79), (45, 0, 74)]), 2, 7, 1.4), OR); B(m, True).add(tube(cur([(-60, 6, 18), (-68, 22, 18), (-40, 28, 18)]), 3.4, 8), c)
    grupo(en, x, y, z, rot, s); solcaja(x, y, 130*s, 52*s, rot, 0)
def palmera(x, y, r, v=0): copa(x, y, r, 'p', v, trunk='#8a6844')
def juncos(reg, n, cols=('#4fa89a', '#8fd8b0', '#2f7a78'), H=(26, 46)): briznas(reg, n, cols, H, 3.4)
def tarro(x, y, s=1, c='#d8bc8c', tapa='#2c5f8c'): z = gz(x, y); B(stone(), True).add(tr(lathe([(7*s, 0), (11*s, 10*s), (12*s, 20*s), (9*s, 28*s)], 20), x, y, z), c); B(gloss(), True).add(tr(lathe([(9.6*s, 27*s), (9.6*s, 31*s), (6.4*s, 37*s), (.3, 40*s)], 20), x, y, z), tapa); [B(gloss(), True).add(tr(torus(12.2*s, 1.1*s, 24, 6), x, y, z+q*s), LP[0]) for q in (15, 19)]; sol(x, y, 12*s)
def ondas_(): return unary_union([LineString([(-20+i*5, y+(5 if i % 2 else -5)) for i in range(9)]).buffer(2.4, join_style=2) for y in (-12, 2, 16)])
OJO_ = unary_union([LineString(suave(v, 8)).buffer(w) for v, w in (([(-95, -40), (-40, -66), (30, -62), (95, -30)], 8), ([(-95, 2), (-40, -31), (20, -35), (92, 6)], 5.5), ([(-95, 2), (-30, 27), (40, 25), (92, 6), (136, 14)], 5.5), ([(26, 28), (48, 70), (88, 90), (118, 74), (112, 50), (95, 53), (98, 66)], 5.5))]+[Polygon([(-34, 24), (-12, 27), (-14, 88), (-32, 76)]).buffer(2)])
JER = [ondas_(), shapely.affinity.scale(simbolo('ankh'), .95, .95, origin=(0, 0)), unary_union([circle(0, 0, 8, 24), circle(0, 0, 20, 40).difference(circle(0, 0, 14.5, 40))]), shapely.affinity.scale(unary_union([OJO_, circle(0, -4, 22, 24)]), .17, .17, origin=(0, 0)), unary_union([shapely.affinity.scale(circle(0, 3, 12, 30), 1, 1.35), circle(0, -17, 7, 20), *[LineString([(s*8, y), (s*20, y+d), (s*22, y+d*2)]).buffer(1.9) for s in (-1, 1) for y, d in ((-9, -5), (2, 0), (12, 5))]]), unary_union([Polygon([(-20, 18), (-14, 10), (14, 10), (20, 18), (12, 22), (-12, 22)]), circle(0, -3, 9, 24), sbox(-1.6, -3, 1.6, 12)])]
def alt(x, y, z=0):   # santuario cuadrado: losa escalonada con cartela del ankh y una punta de obelisco en cada esquina
    z += gz(x, y); CO = '#ffd27a'; B(stone()).add(tr(cbox(164, 164, 9, 3), x, y, z-5), AR[1]); ashlar(sbox(x-78, y-78, x+78, y+78).difference(sbox(x-52, y-52, x+52, y+52)), 26, 26, 52, z-2, 9, CZ, b=2); slab(sbox(x-52, y-52, x+52, y+52), z-3, z+4, '#1c2a50', gloss(), b=1); q = sbox(x-52, y-52, x+52, y+52); slab(q.difference(q.buffer(-4)), z, z+8, OR, gold(), b=1); q = q.buffer(-9); slab(q.difference(q.buffer(-2)), z, z+5.4, CO, glow(2.4), b=.4)
    c = rrect(x-20, y-34, x+20, y+34, 18); slab(c.difference(c.buffer(-3.4)), z, z+7, OR, gold(), b=.8); s = shapely.affinity.translate(shapely.affinity.scale(simbolo('ankh'), .95, 1.02, origin=(0, 0)), x, y); slab(s, z+2, z+7, CO, glow(1.7), b=.6)
    for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1)): B(gold()).add(tr(F4(9, .6, 0, 12), x+i*65, y+j*65, z+6), '#ffcf5a'); slab(shapely.affinity.translate(shapely.affinity.scale(JER[(i+j) % 6], .5, .5, origin=(0, 0)), x+i*36, y+j*36), z+2, z+5.4, [TQ[2], OR][i == j], gloss(), b=.4)
    DATA['altar'].append([round(x), round(y)]); luz(x, y, 130, '255,199,119', .12); lamp(x, y, z+46, CO, 5, 14)
def shapely_ala(s, k=1): return prism(unary_union([Polygon([(s*20, -9-i*0), (s*(66-i*9)*k, -14+i*8), (s*(64-i*9)*k, -7+i*8), (s*18, 0+i*4)]).buffer(.6) for i in range(4)]) if False else Polygon([(s*18, -11), (s*74*k, -18), (s*66*k, -6), (s*58*k, 2), (s*46*k, 8), (s*32, 12), (s*18, 11)][::s]), 0, 3, .6)
def barca(x, y, a, s=1, z=0, peana=False):   # la barca del sol
    def en():
        q = Polygon([(-196, 0), (-150, -24), (-80, -40), (0, -45), (80, -40), (150, -24), (196, 0), (150, 24), (80, 40), (0, 45), (-80, 40), (-150, 24)]).buffer(6).buffer(-3); W_ = ['#b8823c', '#a87234', '#c8944a']
        for i in range(5): f = .72+.07*i; slab(shapely.affinity.scale(q, f+.02*i, f, origin=(0, 0)), -14+i*8, -5+i*8, W_[i % 3], wood(), b=2)
        borde = q.difference(q.buffer(-6)); slab(borde, 18, 31, OR, gold(), b=2)
        for i in range(-13, 14): u = i*13; d = q.buffer(-6).intersection(sbox(u-6, -60, u+6, 60)); slab(d, 20, 24+RNG.uniform(-.4, .4), pick(['#d8a860', '#c89650', '#e4ba78']), wood(), b=.8)
        for i in range(12): [B(gloss()).add(tr(cbox(9, 3, 9, .6), -121+i*22, sg*(44-abs(-121+i*22)**2*.00075), 24), [LP[1], TQ[0], RJ[0]][i % 3]) for sg in (-1, 1)]
        for sg in (-1, 1):   # proa y popa en flor de loto
            B(gold(), True).add(tube(cur([(sg*184, 0, 22), (sg*216, 0, 44), (sg*222, 0, 82), (sg*202, 0, 104)]), 11, 16, 7), OR); [B(gold() if j % 2 else gloss(), True).add(tr(tr(lathe([(1, 0), (5, 10), (.4, 26)], 8), tilt=('Y', -sg*(.9+.1*j))), sg*198, (j-3)*3.6, 104+(3-abs(j-3))*1.4, rot=(j-3)*.24*sg), OR if j % 2 else TQ[0]) for j in range(7)]
        slab(rrect(-62, -27, 62, 27, 5), 22, 52, '#8f3a2c', wood(), b=2); [B(wood()).add(tr(cbox(6, 56, 34, 1.2), u, 0, 22), OR) for u in (-60, -30, 0, 30, 60)]
        for i in range(13): B(cloth()).add(tr(cbox(12.4, 72, 5, 2), -74+i*12.4, 0, 56), [LP[0], '#f0dcb6', RJ[0], '#f0dcb6'][i % 4])
        B(glow(3.4), True).add(tr(ball(23, 28), 0, 0, 74), '#ffb83a'); B(gold(), True).add(tr(torus(28, 3, 48, 8), 0, 0, 70), OR); B(gold(), True).add(tube(cur([(-30, 0, 66), (-34, 26, 74), (0, 36, 80), (34, 26, 74), (30, 0, 66)]), 2.6, 8, 2.6), OR) if False else None
        for i in range(5): [(B(wood(), True).add(tube([(-104+i*18-0, sg*34, 32), (-122+i*18, sg*88, 2)], 2, 7), '#d8a860'), B(gloss()).add(tr(cbox(12, 26, 2, .8), -124+i*18, sg*94, 0, rot=sg*.3), LP[2])) for sg in (-1, 1)] if not peana else None
        for u in (100, 126): el(u, 0, 30, 8, 7, 5, '#f0dcb6'); tarro_(u, 0, 26)
    grupo(en, x, y, z, a, s)
def tarro_(x, y, z): B(stone(), True).add(tr(lathe([(5, 0), (8, 8), (8, 15), (5, 19), (5, 21), (.3, 25)], 16), x, y, z), TQ[1])
def piramide(x, y, S, sd):
    seed(sd); z = gz(x, y); n = int(S/13); st = S/n; ht = 13.4
    for i in range(n):
        s0 = S-i*st; s1 = s0-st-7; c = ['#cfa878', '#c09868', '#dcb888']; B(stone()).add(tr(cbox(s0*2-6, s0*2-6, ht, 1), x, y, z+i*ht-4), '#94704e')
        for sd_ in range(4):
            L = s0*2; k = max(1, int(L/RNG.uniform(30, 40))); e = np.linspace(-s0, s0, k+1)
            for a, b in zip(e[:-1], e[1:]):
                if RNG.random() < .015: continue
                h = RNG.uniform(-1.4, 1.2); q = Polygon([(a+.8, -s0+RNG.uniform(0, 1.4)), (b-.8, -s0+RNG.uniform(0, 1.4)), (min(max(b-.8, -s1), s1) if b < s0-1 else s1, -max(s1, 0)), (max(min(a+.8, s1), -s1) if a > -s0+1 else -s1, -max(s1, 0))])
                q = Polygon([(a+.8, -s0+RNG.uniform(0, 1.4)), (b-.8, -s0+RNG.uniform(0, 1.4)), (min(b-.8, max(s1, 2)), -max(s1, 2)), (max(a+.8, -max(s1, 2)), -max(s1, 2))])
                if q.is_valid and q.area > 30: B(stone()).add(tr(prism(q, 0, ht+h, 1.6), x, y, z+i*ht-2, rot=sd_*math.pi/2), pick(c, .08))
    zt = z+n*ht; g = max(26, S*.14); B(gold()).add(tr(F4(g, .8, 0, g*1.1), x, y, zt-g*.95), '#ffcf5a'); lamp(x, y, zt+60, '#ffd88a', 9, 16); luz(x, y, 170, '255,220,140', .1); wall(x-S, y-S, S*2, S*2)
    B(stone()).add(tr(cbox(84, 40, 52, 4), x, y+S+6, z-4), AR[2]); B(stone()).add(tr(cbox(96, 46, 9, 3), x, y+S+6, z+48), CZ[0]); B(gloss()).add(tr(cbox(40, 2, 42, .5), x, y+S+26, z), '#120c14'); B(gold(), True).add(tr(cyl(11, 4, 24, 1), x, y+S+8, z+57), OR); wall(x-46, y+S-14, 92, 42); luz(x, y+S+44, 100, '255,200,110', .2); lamp(x, y+S+44, z+30, '#ffc46a', 3, 8)
def babuino(x, y, rot, s):
    z = gz(x, y)
    def en():
        m = stone(); c = '#8c7a9a'; k = '#a896b0'; ringstones(0, 0, 4, 32, 8, -3, 14, AR, b=2.5); el(-5, 0, 25, 17, 18, 15, k, m); el(0, 0, 36, 14, 17, 12, c, m); [el(12, q*12, 16, 13, 6.4, 6, c, m) for q in (-1, 1)]; [B(m, True).add(tube(cur([(4, q*15, 36), (13, q*15, 27), (20, q*10, 19)]), 4.6, 10, 3.8), c) for q in (-1, 1)]; el(4, 0, 49, 12.6, 14, 10, k, m); el(8, 0, 52, 9, 8.6, 8, c, m); el(16, 0, 50, 8, 5, 4.6, '#d08a8a', m); [el(13.6, q*4, 57, 1.8, 1.6, 1.6, '#ff9a3a', glow(3)) for q in (-1, 1)]; B(gold(), True).add(tr(lathe([(10, 0), (10.6, 2), (9, 3), (.3, 3)], 26), 1, 0, 60), OR)
    grupo(en, x, y, z, rot, s); sol(x, y, 33*s)
def tarro_2(x, y, z): B(stone(), True).add(tr(lathe([(6, 0), (10, 9), (9, 22), (7, 25), (.3, 34)], 16), x, y, z), pick(['#d8bc8c', TQ[0], RJ[1]]))
def sarco(x, y, z, k):
    c = [OR, '#d8d4e6', '#c87a3a'][k]; m = [gold(), gloss(), gold()][k]
    def en():
        B(m).add(prism(Polygon([(-66, -18), (-44, -28), (36, -24), (60, -14), (60, 14), (36, 24), (-44, 28), (-66, 18)]), 0, 24, 6), c); [B(gloss()).add(tr(cbox(6, 45-(q+6)*.22, 1.6, .4), q, 0, 23.6), [LP[0], RJ[0], TQ[0]][(q//12) % 3]) for q in range(0, 54, 12)]; el(-44, 0, 24, 14, 12.6, 11, '#f0c890', m); [B(gloss(), True).add(tube([(-60, s*8, 28), (-42, s*17, 27), (-24, s*15, 26)], 4.4, 8), LP[0]) for s in (-1, 1)]; B(gloss(), True).add(tube(cur([(-56, -11, 31), (-61, 0, 32), (-56, 11, 31)]), 4, 8), LP[2]); [el(-46, s*4.6, 34, 1.4, 2.4, 1.2, '#1d1c2b', gloss()) for s in (-1, 1)]
        [B(gold(), True).add(tube(cur([(-14, s*22, 25), (-6, 0, 30), (-16, -s*8, 31)]), 3.6, 9), '#ffd98a') for s in (-1, 1)]; B(gold(), True).add(tube(cur([(-16, 8, 32), (-30, 12, 32), (-32, 5, 32)]), 1.6, 7), OR); B(gloss(), True).add(tube([(-16, -8, 32), (-32, -12, 32)], 1.8, 7), LP[0])
    grupo(en, x, y, z, math.pi/2, 1.06)
def paso(x, y, a, L=250, w=84):   # puente de piedra con escarabajos en los pretiles
    c, s_ = math.cos(a), math.sin(a)
    def en():
        n = int(L/17)
        for i in range(n):
            t = (i+.5)/n; z = 1+11*math.sin(t*math.pi); [B(stone()).add(tr(cbox(16, w/4-1.6, 9, 1.6), -L/2+L*t, -w/2+w*(j+.5)/4, z-6), pick(CZ, .07)) for j in range(4)]
        for q in (-1, 1):
            for i in range(11): t = (i+.5)/11; B(stone()).add(tr(cbox(L/11-2, 13, 15, 2.4), -L/2+L*t, q*(w/2+6), 1+11*math.sin(t*math.pi)), pick(AR, .07))
            for t in (0, 1): B(stone()).add(tr(cbox(26, 24, 26, 3), -L/2+L*t, q*(w/2+6), -2), AR[2]); el(-L/2+L*t, q*(w/2+6), 27, 10, 8, 6, TQ[0], gloss()); el(-L/2+L*t+(6 if t else -6), q*(w/2+6), 27, 5, 6, 4.6, LP[0], gloss()); B(gold(), True).add(tr(torus(8.6, 1, 24, 6), -L/2+L*t, q*(w/2+6), 25), OR)
        for q in np.linspace(-.3, .3, 3): B(stone()).add(tr(cbox(20, w+16, 40, 3), q*L, 0, -50), AR[3])
    grupo(en, x, y, 0, a)
    for q in (-1, 1):
        for t in np.linspace(-L/2, L/2, 15): DATA['agua'].append([round(x+c*t-s_*q*(w/2+9)), round(y+s_*t+c*q*(w/2+9)), 10])
def hueso(x, y, r):   # esqueleto de una bestia, medio comido por la arena
    z = gz(x, y); c = '#efe2c8'; f = lambda u, v, h: (x+math.cos(r)*u-math.sin(r)*v, y+math.sin(r)*u+math.cos(r)*v, z+h); [el(*f(-60+i*13, 4*math.sin(i*.6), 12), 6, 5, 5, c, rot=r) for i in range(9)]; [B(stone(), True).add(tube(cur([f(-46+i*15, 0, 14), f(-44+i*15, q*(22+4*math.sin(i)), 19), f(-40+i*15, q*(30+4*math.sin(i)), 0)]), 2.8, 7, 1.4), c) for i in range(6) for q in (-1, 1)]; el(*f(70, 0, 13), 19, 12, 11, c, rot=r); el(*f(88, 0, 9), 12, 7.6, 7, c, rot=r); [el(*f(74, q*6, 21), 5, 3.6, 3, '#2a1c20', gloss(), rot=r) for q in (-1, 1)]; [B(stone(), True).add(tube(cur([f(62, q*10, 19), f(56, q*26, 26), f(70, q*36, 24)]), 3.8, 8, .8), '#d8c4a0') for q in (-1, 1)]; [sol(*f(u, 0, 0)[:2], 20) for u in (-46, -18, 10, 38, 68)]

def muro(q, h=60):   # muralla con cenefa pintada
    X0, Y0, X1, Y1 = q.bounds; slab(q, -6, h, AR[1], stone(), b=3); hz = X1-X0 > Y1-Y0; ashlar(q.buffer(-2), 15, 30, 54, h-2, 7, AR, b=2); n = max(1, int(max(X1-X0, Y1-Y0)/24)); [B(gloss()).add(tr(cbox(*((11, 13) if hz else (13, 11)), 2.4, .5), *(((X0+(i+.5)*(X1-X0)/n), (Y0+Y1)/2) if hz else ((X0+X1)/2, Y0+(i+.5)*(Y1-Y0)/n)), h+4), [LP[0], '#e6cda0', RJ[0], '#e6cda0', TQ[0]][i % 5]) for i in range(n)]; wall(X0, Y0, X1-X0, Y1-Y0)
def montes():
    seed(5); q = BORDE.intersection(SB.buffer(60))
    for x, y in dispersa(q, 330, 40, 4): s = RNG.uniform(16, 44); B(stone()).add(tr(rock(s, .9), x, y, gz(x, y)-4, rot=RNG.uniform(0, 6)), pick(['#7a5a58', '#8f6a5e', '#6a4c54', '#a07a64'], .1))
    solmasa(BORDE.intersection(SB.buffer(30)).buffer(6), 30)
def rio():
    ag = RIO.intersection(SB.buffer(60)); lib = unary_union([PTE, TAB, CASCO]); lago(ag, water('rio', '#0a4a78', '#38dccb', '#c8fff0', scale=2.6, wave=.45), 'cueva', z=-12, orilla=['#8a6a54', '#77594a', '#a07a5e'], corte=0, prof=30, puentes=lib, s=(8, 17)); B_ = unary_union([PTE.buffer(16), TAB.buffer(14), CASCO.buffer(-8)]); shapely.prepare(B_); g = ag.buffer(-18)
    while not g.is_empty: [DATA['agua'].append([round(c[0]), round(c[1]), 20]) for h in polys(g) for c in h.exterior.segmentize(36).coords if not B_.contains(Point(c[:2]))]; g = g.buffer(-30)
    for t in np.arange(0, CASCO.exterior.length, 18):   # la borda cierra el paso salvo en las pasarelas
        p = CASCO.exterior.interpolate(t); DATA['agua'].append([round(p.x), round(p.y), 11]) if not any(abs(p.x-u) < 130 and abs(p.y-v) < 45 for u, v in PAS) else None
    for q in (-1, 1): [DATA['agua'].append([x, y+q*54, 9]) for a, y in PAS for x in range(a-(70 if a < C else 40), a+(50 if a < C else 80), 15)]
    seed(12); l2 = lib.buffer(22)
    for x, y in dispersa(ag.buffer(-26).difference(l2), 90, 44, 5): B(glow(3.2), True).add(tr(ball(RNG.uniform(1.6, 3.4), 8), x, y, -11), RNG.choice(['#bff8ff', '#fff0c0', '#8fffe6']))
    for x, y in dispersa(ag.buffer(-22).difference(l2), 50, 90, 6): [B(leaf(), True).add(tr(lathe([(r, 0), (r*.96, 1.6), (.3, 1)], 18), x+dx, y+dy, -9.4), pick(['#2f7a5a', '#3f946a', '#256650'])) for r, dx, dy in ((14, 0, 0), (10, 20, 6), (8, 4, 18))]; flower(x+2, y+1, -7, 11, RNG.choice(['#ffb4e0', '#f4f0ff', '#8fd0ff']), '#ffe08a', 9)
    q = RIO.buffer(30).difference(RIO.buffer(-4)).difference(unary_union([PTE, TAB, CAM_]).buffer(12)).intersection(SB); shapely.prepare(q); X, Y = pts_in(q, 2600); k = fnoise(X, Y, .006, 33, 2) > .05; juncos(q, .02); matas(X[k][::5], Y[k][::5], 13, ['#3f9a7a', '#7fd0a0'], ['#ffe9a8', '#ffd27a'], 5, 7, 2.6)
    for i in range(0, 3200, 300): luz(RL.interpolate(i+260).x, i, 210, '90,230,220', .06)
    for x, y in PUE: paso(x, y, 0, 380, 84)
def gran_barca():   # la barca del sol: su cubierta es el centro del mapa y la única plaza sobre el agua
    W_ = ['#b8823c', '#a87234', '#c8944a']; Q = CASCO
    for i in range(4): slab(shapely.affinity.scale(Q, .93+.02*i, .955+.014*i), -26+i*7, -17+i*7, W_[i % 3], wood(), b=2)
    slab(Q.buffer(-6), -10, -3, '#6a4424', wood(), b=1); D = Q.buffer(-14); x0, y0, x1, y1 = D.bounds
    for i, y in enumerate(np.arange(y0, y1, 19)):
        for a, b in ((x0, C-78), (C-78, C), (C, C+78), (C+78, x1)): j = (i % 3-1)*17; q = D.intersection(sbox(a+.8+(j if a > x0 else 0), y+.8, b-.8+(j if b < x1 else 0), y+18.2)); [slab(p, -5, 1.4+RNG.uniform(-.4, .4), pick(['#c89a58', '#b98848', '#d8ac6a', '#c08e4e'], .06), wood(), b=1) for p in polys(q) if p.area > 60]
    al = D.buffer(-4).intersection(sbox(C-26, y0, C+26, y1)); slab(al, 0, 2.6, RJ[1], cloth(), b=.5); slab(al.difference(al.buffer(-5)), 1, 3.6, OR, cloth(), b=.4)
    bd = Q.difference(Q.buffer(-15)).difference(TAB); slab(bd, -8, 20, OR, gold(), b=3); L = Q.buffer(-7).exterior
    for t in np.arange(0, L.length, 26):   # borda dorada con incrustaciones de color
        p, p2 = L.interpolate(t), L.interpolate((t+2) % L.length)
        if not TAB.buffer(10).contains(p): B(gloss()).add(tr(cbox(16, 8, 3, .8), p.x, p.y, 19, rot=math.atan2(p2.y-p.y, p2.x-p.x)), [LP[1], TQ[0], RJ[0], TQ[0]][int(t/26) % 4])
    for sg in (-1, 1):   # proa y popa en flor de loto
        f = lambda v: C+sg*v; B(gold(), True).add(tube(cur([(C, f(628), 6), (C, f(700), 34), (C, f(728), 92), (C, f(690), 134)]), 27, 22, 17), OR); [B(gloss() if j % 2 else gold(), True).add(tr(tr(lathe([(2, 0), (12, 22), (9, 40), (.5, 62)], 10), tilt=('X', sg*(1.0-abs(j-4)*.08))), C+(j-4)*7, f(690), 132-abs(j-4)*2, rot=-(j-4)*.24*sg), [OR, TQ[0]][j % 2] if j % 4 else LP[2]) for j in range(9)]; [B(gloss(), True).add(tr(tr(torus(26-i*.6, 3, 28, 7), tilt=('X', math.pi/2-sg*.5)), C, f(652+i*13), 12+i*7), [LP[0], RJ[0], TQ[0]][i % 3]) for i in range(4)]
        for s in (-1, 1): p = Polygon([(-26, 0), (-14, -10), (18, -7), (30, 0), (18, 8), (-14, 10)])
    for sg in (-1, 1):   # ojos pintados a los lados de la proa
        slab(shapely.affinity.translate(shapely.affinity.rotate(shapely.affinity.scale(OJO_, .3*sg, .3, origin=(0, 0)), 90, origin=(0, 0)), C+sg*46, C-486), 1, 4, LP[0], gloss(), b=.4)
    y = 1250   # camarín del sol, con toldo a rayas
    slab(rrect(C-86, y-78, C+86, y+66, 8), 0, 9, '#8f3a2c', wood(), b=2); [B(gold(), True).add(tube([(C+a, y+b, 4), (C+a, y+b, 70)], 5, 10), OR) for a in (-76, 0, 76) for b in (-68, 56)]
    for i in range(14): B(cloth()).add(tr(cbox(13, 142, 6, 2.4), C-85+i*13.1, y-6, 70+5*math.sin((i+.5)/14*math.pi)), [LP[0], '#f0dcb6', RJ[0], '#f0dcb6'][i % 4])
    ringstones(C, y-6, 4, 44, 9, 74, 9, [OR], b=2, m=gold()); B(glow(3), True).add(tr(ball(36, 36), C, y-6, 100), '#ffb83a'); B(gold(), True).add(tr(torus(44, 5, 56, 10), C, y-6, 92), OR); [B(gold(), True).add(tr(tr(lathe([(5, 0), (3.6, 10), (.4, 26)], 8), tilt=('Y', math.pi/2)), C+math.cos(a)*46, y-6+math.sin(a)*46, 92, rot=a), '#ffdc80') for a in np.linspace(0, TAU, 17)[:-1]]; lamp(C, y-6, 190, '#ffc05a', 30, 30); luz(C, y, 340, '255,200,100', .1); sol(C-50, y-10, 48); sol(C+50, y-10, 48); sol(C, y-10, 60); DATA['barca'] = [C, y-6]
    for k in range(7):   # bancos y remos
        yy = 1420+k*68
        for s in (-1, 1):
            if abs(yy-1910) < 70: continue
            B(wood()).add(tr(cbox(44, 14, 10, 2), C+s*116, yy, 1), '#8a5a2c'); sol(C+s*118, yy, 13); B(wood(), True).add(tube([(C+s*96, yy+6, 24), (C+s*262, yy+38, -8)], 4.4, 8), '#d8a860'); B(gloss()).add(tr(cbox(54, 22, 3, 1), C+s*280, yy+42, -12, rot=s*.19), LP[2]); B(gloss()).add(tr(cbox(30, 8, 4, 1), C+s*280, yy+42, -11, rot=s*.19), OR)
    for s in (-1, 1): B(wood(), True).add(tube([(C+s*58, 2030, 30), (C+s*96, 2210, -10)], 6, 9), '#d8a860'); B(gloss()).add(tr(cbox(32, 84, 4, 1.4), C+s*103, 2236, -12, rot=-s*.2), RJ[0]); [cofre(C+s*62, 2080, .1*s), tarro(C+s*66, 1140, 1.1)]; fuego(C+s*112, 1370, 14, 34); fuego(C+s*92, 2090, 13, 30)
    alt(C, 1610, 1)
    for x, yy in PAS:   # pasarelas
        a, b = (x-150, x+66) if x < C else (x-66, x+150)
        for i in range(int((b-a)/13)): u = a+6+i*13; B(wood()).add(tr(cbox(12, 90, 6, 1.6), u, yy, 1+5*math.sin((u-a)/(b-a)*math.pi)), pick(W_, .08))
        for s in (-1, 1): B(wood(), True).add(tube([(a, yy+s*46, 10), ((a+b)/2, yy+s*46, 15), (b, yy+s*46, 10)], 4, 8), OR); [B(wood(), True).add(tr(cyl(6, 26, 12, 1.5), u, yy+s*46, -6), RJ[1]) for u in (a+6, (a+b)/2, b-6)]
def cofre(x, y, r):
    grupo(lambda: (B(wood()).add(tr(cbox(48, 32, 20, 2)), '#7a4a24'), B(gold()).add(tr(cbox(52, 8, 21, 1)), OR), [B(gold(), True).add(tr(ball(RNG.uniform(3, 5), 9), RNG.uniform(-19, 19), RNG.uniform(-12, 12), 21), pick([OR, '#ffd98a', '#3cd0c0', '#e0304a'])) for _ in range(38)]), x, y, gz(x, y), r); sol(x, y, 24)
def piramides():
    for i, p in enumerate(PIR): piramide(*p, 40+i)
    [obelisco(470+s*96, 790, 130, .85) for s in (-1, 1)]; [chacal(470+s*92, y, math.pi if s > 0 else 0, 1.05) for s in (-1, 1) for y in (900, 1020)]; [esfinge(x, 1290+s*104, -s*math.pi/2, 1) for x in (600, 760, 1090) for s in (-1, 1)]; [fuego(930+s*74, 1100) for s in (-1, 1)]
def grieta():   # la tierra se abre y deja ver el fuego
    q = FIS.intersection(SB.buffer(40)); hoyo(q); pool(q.buffer(3), -16, lava('fuego', 2, 6), 24, 8); poza(q, 'lava'); br = q.buffer(30).difference(q); seed(9)
    for r in polys(q):
        for ring in (r.exterior, *r.interiors):
            for i in range(int(ring.length/17)): p = ring.interpolate(i*17+RNG.uniform(-4, 4)); s = RNG.uniform(9, 20); B(stone()).add(tr(rock(s, .8), p.x, p.y, gz(p.x, p.y)-2, rot=RNG.uniform(0, 6)), pick(['#4a323a', '#5e4044', '#3a2730'], .1))
    L_ = sbox(620, 1500, 740, 1740); ashlar(L_, 20, 34, 58, -6, 14, AR, b=3); g = q.buffer(-6).difference(L_.buffer(14))
    while not g.is_empty: [sol(c[0], c[1], 17) for h in polys(g) for c in h.exterior.segmentize(26).coords]; g = g.buffer(-24)
    for p in dispersa(q, 13, 90, 3): lamp(*p, 50, '#ff7a2a', 13, 18); luz(*p, 170, '255,130,50', .3)
    for x, y, a in ((590, 1480, rd(60)), (770, 1480, rd(120)), (590, 1760, rd(-60)), (770, 1770, rd(-120))): babuino(x, y, a, 1.35)
def necropolis():   # tumbas en cuadrícula, con calles entre ellas
    x0, y0, x1, y1 = NE; slab(irreg(sbox(x0, y0+20, x1, y1), -14, 14, 8, 60).difference(unary_union([sbox(x-60, y-88, x+60, y+88) for j, y in enumerate((2100, 2330, 2560)) for i, x in enumerate((260, 460, 660, 860, 1060)) if (i*2+j*3) % 5 in (0, 2, 3) and (i, j) != (2, 1)])), -10, .5, '#a87e5c', stone(), b=1)
    for j, y in enumerate((2100, 2330, 2560)):
        for i, x in enumerate((260, 460, 660, 860, 1060)):
            k = (i*2+j*3) % 5
            if (i, j) == (2, 1): alt(x, y); continue
            if k in (0, 2, 3):
                q = rrect(x-52, y-80, x+52, y+80, 6); hoyo(q); curb(q.buffer(13), 13, -6, 13, CZ, 30, 2.4); slab(q, -44, -40, '#5a4038', stone(), b=1); sarco(x, y, -40, (i+j) % 3); wall(x-56, y-84, 112, 168); lamp(x, y-62, -14, '#ffb45e', 2.4, 6); luz(x, y, 100, '255,190,110', .2); [tarro_2(x+s*40, y+60, -40) for s in (-1, 1)]
            elif k == 1: w, d = 124, 150; B(stone()).add(tr(F4(w/2, w/2-14, 0, 50, d/2, d/2-14), x, y, -4), AR[1]); ashlar(sbox(x-w/2+13, y-d/2+13, x+w/2-13, y+d/2-13), 18, 26, 44, 44, 7, AR, b=2); B(gloss()).add(tr(cbox(28, 4, 34, 1), x, y+d/2-3, 0), '#120c14'); B(stone()).add(tr(cbox(44, 14, 7, 2), x, y+d/2-2, 34), CZ[0]); wall(x-w/2, y-d/2, w, d); slab(shapely.affinity.translate(shapely.affinity.scale(JER[(i+j) % 6], 1.5, 1.5, origin=(0, 0)), x, y), 50, 54, [TQ[0], OR][j % 2], gloss(), b=1)
            else: chacal(x, y-34, 0 if i % 2 else math.pi, 1.3); [tarro(x+a, y+44, 1.15, tapa=c) for a, c in ((-40, LP[0]), (-13, RJ[0]), (14, TQ[0]), (41, OR))]
    [fuego(x, y, 14, 32) for x, y in ((360, 2215), (960, 2215), (560, 2445), (760, 2215), (960, 2445))]
def serpiente():   # la gran serpiente del caos nada bajo la arena: solo asoman sus anillos
    m = mat('escama', .34, noise=.1, nscale=5, coat=.35, spec=.5); X_ = np.linspace(150, 1130, 90); T = (X_-150)/980; Y_ = 2890+72*np.sin(T*8.6+.6); Z_ = 4+66*np.sin(T*17+.7); Z_ = np.where(T > .86, np.maximum(Z_, 34), Z_); L = np.c_[X_, Y_, Z_]; d = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L, axis=0), axis=1))]; TT = d[-1]; f = lambda s: np.array([np.interp(s, d, L[:, i]) for i in range(3)]); s = 0; j = 0
    while s < TT:
        r = 14+42*min(1, s/TT*2.4)**.8; p, q = f(s), f(min(TT, s+4)); a = math.atan2(q[1]-p[1], q[0]-p[0]) if s < TT-3 else a; j += 1
        if p[2] > -r:
            el(*p, r*.62, r, r*.94, '#4a2348', m, a)
            for u in range(-4, 5): w = u*.36+(.18 if j % 2 else 0); c = '#e8a83a' if abs(u) == 0 and j % 6 < 3 else ('#8a2f5a' if (j//3+u) % 3 == 0 else ('#5f2a63' if u % 2 else '#74346c')); e = ball(1, 10); B(m, True).add(tr(tr((e[0]*np.array([r*.3, r*.2, r*.09]), e[1]), tilt=('X', -w)), p[0]-math.sin(a)*math.sin(w)*r*.98, p[1]+math.cos(a)*math.sin(w)*r*.98, p[2]+math.cos(w)*r*.92, rot=a), jit(c, .08))
            (sol(p[0], p[1], r*.96) if j % 2 else None) if p[2] > 4 else None
            if abs(p[2]) < 12 and j % 2: [B(soil(), True).add(tr(rock(RNG.uniform(10, 24), .4), p[0]+RNG.uniform(-10, 10), p[1]+q_*RNG.uniform(r*.7, r*1.3), 1), pick(['#b98a68', '#cfa27a', '#a87a5e'])) for q_ in (-1, 1)]
        s += r*.24+1.4
    def cab():
        c = '#74346c'; el(0, 0, 0, 46, 44, 26, c, m); el(40, 0, -2, 40, 31, 19, '#8a2f5a', m); el(20, 0, 14, 40, 24, 13, '#8a3f74', m); [el(34, q*20, 17, 11, 7, 8, '#ffcf3a', glow(2.6)) for q in (-1, 1)]; [el(38, q*22, 20, 6, 2, 6.6, '#1a0a14', gloss()) for q in (-1, 1)]; [el(28, q*20, 25, 16, 8, 5, '#4a2348', m, q*.2) for q in (-1, 1)]; [el(74, q*8, 9, 3, 2, 2, '#1a0a14', gloss()) for q in (-1, 1)]
        [B(gloss(), True).add(tr(tr(lathe([(4.6, 0), (3, 12), (.3, 30)], 10), tilt=('Y', 1.9)), 66, q*18, -4), '#fff4dc') for q in (-1, 1)]; B(gloss(), True).add(tube(cur([(76, 0, -8), (100, 4, -10), (118, -2, -12)]), 3.4, 9, 2.6), '#e0304a'); [B(gloss(), True).add(tube([(118, -2, -12), (134, q*9-2, -13)], 2.4, 7, .6), '#e0304a') for q in (-1, 1)]
        for i in range(5): B(gold(), True).add(tr(tr(lathe([(6, 0), (4, 12), (.4, 30)], 8), tilt=('Y', -1.1)), -20-abs(i-2)*3, (i-2)*15, 16), OR)
    grupo(cab, X_[-1]+20, Y_[-1]-4, 52, -.25, 1.3); sol(1156, Y_[-1]-6, 58); sol(1206, Y_[-1]-22, 44); luz(1190, Y_[-1]-16, 140, '255,200,70', .3); lamp(1190, Y_[-1]-10, 130, '#ffc84a', 4, 10)
    for x in (420, 760): y = float(np.interp(x, X_, Y_)); B(gold(), True).add(tube([(x, y, 50), (x+30, y-60, 180)], 5, 10), OR); B(gold()).add(tr(cbox(28, 8, 5, 1), x+7, y-14, 88, rot=-.5), '#fff0b0'); B(cloth(), True).add((np.array([(x+28+i*7, y-56+(j-.5)*14+4*math.sin(i), 170-i*2) for i in range(7) for j in range(2)]), [[i*2, i*2+1, i*2+3, i*2+2] for i in range(6)]), RJ[0])
def templo_():   # recinto amurallado: patio, sala de columnas y santuario en fila; al norte el ojo y al sur el lago sagrado
    x0, y0, x1, y1 = TX; EJE = 790; piso = sbox(x0+10, y0+10, x1-10, y1-10); LG = sbox(2660, 1170, 2960, 1310); ashlar(piso.difference(LG.buffer(8)), 34, 44, 84, -8, 8, AR, b=2.4)
    ashlar(sbox(x0-70, EJE-58, 2990, EJE+58), 29, 34, 58, -4, 6.4, LP, b=1.6); [slab(sbox(x0-70, EJE+s*63-5, 2990, EJE+s*63+5), -2, 4.4, OR, gold(), b=1) for s in (-1, 1)]; [slab(shapely.affinity.translate(shapely.affinity.scale(JER[i % 6], 1.2, 1.2, origin=(0, 0)), 2190+i*84, EJE), 1.6, 4.6, OR, gold(), b=.5) for i in range(9) if i != 6]
    muro(sbox(x0-10, y0-24, x1+18, y0+12)); muro(sbox(x1-18, y0+12, x1+18, y1-12)); muro(sbox(x0-10, y1-12, x1+18, y1+24)); muro(sbox(x0-18, y0+12, x0+18, EJE-370)); muro(sbox(x0-18, EJE+370, x0+18, y1-12))
    for y in (480, 1100): [muro(sbox(a, y-13, b, y+13), 54) for a, b in ((x0+18, 2230), (2350, 2700), (2820, x1-18))]
    [muro(sbox(2496, a, 2524, b), 54) for a, b in ((493, 610), (680, 726), (854, 900), (970, 1087))]; [muro(sbox(2836, a, 2864, b), 54) for a, b in ((493, 700), (880, 1087))]
    for s in (-1, 1):   # pilonos de la entrada, que mira al río
        y = EJE+s*218
        def pil(): B(stone()).add(tr(F4(150, 132, 0, 126, 50, 34), 0, 0, -4), AR[2]); B(stone()).add(tr(cbox(286, 86, 12, 4), 0, 0, 120), CZ[0]); B(stone()).add(tr(cbox(256, 56, 6, 2), 0, 0, 131), AR[1]); [B(gloss()).add(tr(cbox(13, 82, 1.8, .4), -133+i*19, 0, 131.4), [LP[0], OR, RJ[0], OR, TQ[0]][i % 5]) for i in range(15)]; B(gold(), True).add(tr(cyl(19, 5, 32, 2), 0, 0, 137), OR); [B(gloss()).add(tr(shapely_ala(q), 0, 0, 137), LP[2]) for q in (-1, 1)]
        grupo(pil, x0, y, 0, math.pi/2); wall(x0-52, y-150, 106, 300)
        for q in (-84, 84): B(wood(), True).add(tube([(x0-60, y+q, 0), (x0-62, y+q, 176)], 4, 8), '#7a4d30'); B(gold(), True).add(tr(ball(6, 12), x0-62, y+q, 178), OR); B(cloth(), True).add((np.array([(x0-60+3+i*8, y+q+(j-.5)*19*(1-i*.08)+6*math.sin(i*1.1+q), 170-i*2+j*2) for i in range(9) for j in range(2)]), [[i*2, i*2+1, i*2+3, i*2+2] for i in range(8)]), (RJ if q < 0 else TQ)[0])
        [loto(x, EJE+s*230, 96, 19) for x in (2210, 2300, 2390)]; estatua(2430, EJE+s*130, 1.9, math.pi, '#c89c74', cosa='', barba=False, ped=CZ); [loto(x, EJE+s*v, 112, 23, ['#d8b27a', '#c8785a'][(i+k) % 2]) for i, x in enumerate((2590, 2680, 2770)) for k, v in enumerate((118, 232))]
        [fuego(x, EJE+s*100, 15, 38) for x in (2170, 2920)]; luz(2650, EJE+s*170, 200, '255,190,100', .15)
    ringstones(2965, EJE, 4, 60, 10, -2, 14, CZ, b=3); barca(2965, EJE, math.pi/2, .42, 14, peana=True); sol(2965, EJE, 46); [sol(2965, EJE+q*56, 34) for q in (-1, 1)]; lamp(2930, EJE, 90, '#ffd27a', 14, 20); luz(2940, EJE, 200, '255,205,110', .1); alt(2694, EJE, 3) if False else None
    ojo(2290, 338); [cofre(x, y, a) for x, y, a in ((2560, 250, .2), (2640, 262, -.3), (2700, 330, .5), (2970, 270, 0))]; [tarro(2560+i*29, 420, 1.1, tapa=[LP[0], RJ[0], TQ[0], OR][i % 4]) for i in range(5)]; alt(2860, 350, 1); estatua(2960, 420, 1.4, math.pi/2, '#d8a640', gold(), cosa='', ped=CZ)
    lago(LG, water('sagrado', '#0f5a7a', '#4fe0d0', '#eafff8', scale=3.2), 'cueva', z=-10, corte=0, prof=30); [curb(LG.buffer(13+i*13), 13, -8, 6+i*4, [CZ, AR][i], 34, 2) for i in range(2)]; [sol(x, y, 30) for x in range(2690, 2950, 40) for y in (1200, 1240, 1280)]; seed(4); [[B(leaf(), True).add(tr(cyl(r, 1.4, 18, .5), x+dx, y+dy, -8.6), pick(['#3f946a', '#2f7a5a'])) for r, dx, dy in ((14, 0, 0), (9, 18, 9))] and flower(x, y, -6, 11, RNG.choice(['#ffb4e0', '#f4f0ff']), '#ffe08a', 9) for x, y in dispersa(LG.buffer(-22), 9, 50, 2)]
    alt(2300, 1240, 1); [palmera(x, y, 84, i % 2) for i, (x, y) in enumerate(((2190, 1330), (2450, 1330), (3000, 1160)))]; [chacal(x, 1175, math.pi/2, 1.1) for x in (2470, 2570)]; [esfinge(2030+0*x, EJE+s*112, math.pi, .95) for s in (-1, 1) for x in (0,)]
    M.CAM.append(sbox(x0-60, y0-20, x1+10, y1+20))
def ojo(x, y):   # el ojo protector en el suelo del patio norte
    q = sbox(x-140, y-104, x+140, y+104); slab(q, -4, 2, '#e2caa0', stone(), b=1); slab(q.buffer(-4).difference(q.buffer(-13)), 0, 3.4, TQ[0], gloss(), b=.6); slab(q.buffer(-17).difference(q.buffer(-20)), 0, 3.4, OR, gold(), b=.4); T = lambda g: shapely.affinity.translate(shapely.affinity.scale(g, .95, .95, origin=(0, 0)), x-14, y-6)
    al = Polygon(list(suave([(-95, 2), (-40, -31), (20, -35), (92, 6)], 10).coords)+list(suave([(92, 6), (40, 25), (-30, 27), (-95, 2)], 10).coords)); slab(T(al), 1, 3.4, '#fbf4e4', gloss(), b=.4); slab(T(OJO_).buffer(3.4), 1.2, 3.8, OR, gold(), b=.6); slab(T(OJO_), 2, 5, '#1f5a94', gloss(), b=.8); DATA['ojo'] = [round(x-14), round(y-10)]
    slab(T(circle(0, -4, 27, 48)), 2, 5, '#1b2c56', gloss(), b=.8); slab(T(circle(0, -4, 21, 48)), 3, 5.8, '#3cd0c0', glow(.9), b=.8); slab(T(circle(0, -4, 9, 32)), 4, 6.6, '#0c1020', gloss(), b=.6); lamp(x, y, 120, '#7af0e0', 8, 26); luz(x, y, 170, '90,240,225', .08)
def juicio():   # terraza del juicio: cielo de estrellas en el suelo y la gran balanza del corazón y la pluma
    x0, y0, x1, y1 = JU.bounds; X = (x0+x1)/2; ashlar(JU, 36, 44, 84, -8, 9, AR, b=3); q = JU.buffer(-42, join_style=2); slab(q, -4, 2.4, '#16234a', gloss(), b=1); [slab(q.buffer(-a, join_style=2).difference(q.buffer(-b, join_style=2)), 0, z, c, m, b=.6) for a, b, z, c, m in ((0, 7, 5, OR, gold()), (7, 33, 4, LP[1], gloss()), (33, 38, 5, OR, gold()))]
    for t in np.arange(20, q.exterior.length, 46): p = q.buffer(-20, join_style=2).exterior.interpolate(min(t, q.buffer(-20, join_style=2).exterior.length)); slab(star(p.x, p.y, 10, 4, 5), 3, 5.6, '#ffd98a', gold(), b=.4)
    seed(8); r = q.buffer(-50); [slab(star(a, b, s, s*.4, 5, RNG.uniform(0, 6)), 2, 4, '#ffe9a8', glow(1.3), b=.3) for a, b in dispersa(r, 210, 21, 3) for s in (RNG.uniform(3, 8),)]
    y = 1790; BX = 250; ringstones(X, y, 6, 62, 12, -2, 18, CZ, b=3); ringstones(X, y, 4, 42, 9, 14, 16, AR, b=3); B(gold(), True).add(tr(lathe([(19, 26), (13, 38), (10, 70), (10, 134), (16, 148), (9, 158)], 28), X, y), OR); sol(X, y, 60)
    B(gold(), True).add(tube(cur([(X-BX, y, 150), (X-BX/2, y, 160), (X, y, 164), (X+BX/2, y, 160), (X+BX, y, 150)]), 8, 14), '#f0c04a'); el(X, y, 168, 18, 18, 14, OR, gold())
    def cab(): K = '#1d1c2b'; m = mat('basalto', .32, noise=.08, nscale=5, coat=.5, spec=.5); el(0, 0, 182, 13, 10, 9, K, m); B(m, True).add(tube([(8, 0, 183), (30, 0, 180)], 6, 12, 2.6), K); [B(m, True).add(tr(tr(lathe([(5, 0), (4, 9), (.4, 24)], 10), tilt=('Y', -.6)), -4, q*6, 186), K) for q in (-1, 1)]; [el(10, q*5.6, 188, 2, 1.5, 1.6, '#ffd36a', glow(3)) for q in (-1, 1)]
    grupo(cab, X, y, 0, math.pi/2, 1.5)
    for s in (-1, 1):
        px = X+s*BX; [B(gold(), True).add(tube([(px, y, 146), (px+math.cos(a)*60, y+math.sin(a)*60, 56)], 1.5, 5), OR) for a in (rd(45), rd(135), rd(225), rd(315))]; B(gold(), True).add(tr(lathe([(1, 38), (40, 40), (62, 50), (66, 58), (62, 57), (38, 46), (1, 44)], 52, False), px, y), '#f0c04a'); slab(circle(px, y, 46, 48), 42, 48, '#b98a2a', gold(), b=1); sol(px, y, 56)
    q = shapely.affinity.translate(shapely.affinity.scale(simbolo('corazon'), 1.6, 1.6, origin=(0, 0)), X-BX, y); slab(q, 48, 68, '#e0304a', glow(.55), b=7); B(gold(), True).add(tube([(X-BX, y-20, 66), (X-BX, y-36, 70)], 5, 10), OR); lamp(X-BX, y, 100, '#ff5a6a', 7, 14); luz(X-BX, y, 130, '255,90,110', .3)
    pl = Polygon([(math.cos(t)*15*(1+.12*math.sin(9*t)), math.sin(t)*42) for t in np.linspace(0, TAU, 60)[:-1]]); slab(shapely.affinity.translate(shapely.affinity.rotate(pl, 24), X+BX, y), 48, 53, '#f4fbff', glow(.8), b=2); B(gold(), True).add(tube([(X+BX-20, y+43, 54), (X+BX+18, y-40, 54)], 2, 7), OR); lamp(X+BX, y, 100, '#cfeaff', 6, 14); luz(X+BX, y, 130, '190,230,255', .15)
    alt(X, 2060, 3); [estatua(x0+100+i*(x1-x0-200)/8, y0-6, 1.35, math.pi/2, ['#c89c74', '#b98a68'][i % 2], cosa='', barba=bool(i % 2), ped=AR) for i in range(9)]; [fuego(x0+a, b, 17, 42) for a in (40,) for b in (1820, 2000)]; [chacal(x1-30, b, math.pi, 1.4) for b in (1800, 2060)]; [fuego(x1-30, b, 17, 42) for b in (1700, 1930, 2180)]
    M.CAM.append(JU.buffer(10))
def campos():   # Aaru: bancales de grano que siguen la orilla, con acequias
    x0, y0, x1, y1 = CAMPO.bounds; seed(20); Y = y0+20; k = 0
    while Y < y1-60:
        h = RNG.choice([84, 104, 124]); f = lambda y: RL.interpolate(RL.project(Point(C, y))).x+430
        r = Polygon([(f(Y+t*h)-20+14*math.sin((Y+t*h)*.012), Y+t*h) for t in np.linspace(0, 1, 6)]+[(x1-10+18*math.sin((Y+t*h)*.014), Y+t*h) for t in np.linspace(1, 0, 6)]).buffer(-3).buffer(3)
        for a, b in ((0, 2280), (2300, 9999)):
            p = r.intersection(sbox(a, 0, b, 3200)).buffer(-4)
            if p.is_empty or p.area < 2000 or (k == 2 and a): continue
            slab(p, -8, 2, '#4f3a34', soil(), b=2); g = p.buffer(-8); shapely.prepare(g); X0, Y0, X1, Y1 = g.bounds; G = k+(a > 0)
            for yy in np.arange(Y0+5, Y1, 15): X = np.arange(X0, X1, 10)+NR.normal(0, 2, len(np.arange(X0, X1, 10))); Q = np.full(len(X), yy)+NR.normal(0, 2, len(X)); o = shapely.contains_xy(g, X, Q); matas(X[o], Q[o], 14, [['#d8a83a', '#f0cc6a', '#b88a2c'], ['#3fa88a', '#7fdcae', '#2f8a78'], ['#8fb85a', '#c8d07a', '#6a9a4a']][G % 3], [['#fff0b0', '#ffe08a'], ['#c8fff0', '#ffffff'], ['#ffb4d8', '#ffe0f0']][G % 3], 6, 5, 1.7)
        if k in (1, 3): c = sbox(f(Y+h)-30, Y+h+3, x1, Y+h+17); lago(c, water('acequia', '#0f6a7a', '#5fe8d0', '#e8fff4', scale=3), 'cueva', z=-7, corte=0, prof=16)
        Y += h+20; k += 1
    [palmera(a, b, 88, i % 2) for i, (a, b) in enumerate(((2110, 2390), (2480, 2960), (2060, 3110), (2490, 2460)))]
    alt(2400, 2760, 2)
def coloso():   # faraón de piedra tumbado y medio enterrado; la cara mira al cielo
    x, y = COL; m = stone(); c = '#c89c74'; c2 = '#d8b088'; E = lambda X, Y, Z, a, b, h, col=c, mm=None, r=0: el(x+X, y+Y, Z, a, b, h, col, mm or m, r)
    # cabeza
    for i in range(15): a = rd(-168+i*156/14*1.0+0) if False else rd(180+i*180/14); q = [(x+math.cos(a)*20, y+math.sin(a)*26-10, 66), (x+math.cos(a)*78, y+math.sin(a)*94+6, 40), (x+math.cos(a)*92, y+math.sin(a)*70+34, 10)]; B(gloss(), True).add(tube(cur(q), 13, 10), [LP[0], '#d8a640'][i % 2])
    for s in (-1, 1): [B(gloss(), True).add(tube([(x+s*(62+i*0), y+30+i*13, 34), (x+s*(100-i*3), y+34+i*13, 18)], 8, 9), [LP[0], '#d8a640'][i % 2]) for i in range(8)]
    E(0, 14, 30, 62, 78, 50, c2); E(0, 62, 42, 26, 16, 26, c2); E(0, 26, 82, 9, 20, 13, c2); E(0, 38, 86, 12, 8, 8, c2); [E(s*27, 4, 75, 15, 8.4, 5, '#f4ead4', gloss()) for s in (-1, 1)]; [E(s*27, 4, 79, 6.4, 7, 3.4, '#1d1c2b', gloss()) for s in (-1, 1)]; [B(gloss(), True).add(tube(cur([(x+s*10, y+6, 77), (x+s*27, y-6, 80), (x+s*44, y+4, 72), (x+s*58, y+6, 58)]), 2.4, 8), '#1d1c2b') for s in (-1, 1)]; [B(m, True).add(tube(cur([(x+s*9, y-9, 78), (x+s*28, y-18, 78), (x+s*47, y-8, 66)]), 3.4, 8), '#8a6448') for s in (-1, 1)]; E(0, 53, 74, 17, 4.4, 5, '#a87058'); E(0, 59, 73, 13, 4, 4.4, '#b87e62'); [E(s*62, 18, 40, 7, 16, 12, c2) for s in (-1, 1)]
    B(gold(), True).add(tube([(x-46, y-44, 70), (x, y-58, 76), (x+46, y-44, 70)], 7, 12), OR); B(gold(), True).add(tube(cur([(x, y-56, 78), (x, y-74, 90), (x, y-62, 104), (x, y-48, 100)]), 6.6, 12, 5), OR); E(0, -44, 101, 9, 11, 6, OR, gold()); B(gloss(), True).add(tube([(x, y+80, 58), (x, y+136, 52)], 10, 14, 13), LP[0]); [B(gold(), True).add(tr(tr(torus(11.4, 1.8, 24, 6), tilt=('X', math.pi/2)), x, y+90+i*13, 57-i*1.4), OR) for i in range(4)]
    # pecho con collar, brazos cruzados con cayado y flagelo
    E(0, 220, 6, 124, 108, 46); [E(s*122, 176, 8, 36, 44, 34) for s in (-1, 1)]
    for r, k in ((58, OR), (70, LP[0]), (82, RJ[0]), (94, OR), (106, TQ[0])): B(gloss() if k != OR else gold(), True).add(tube([(x+math.cos(a)*r*1.05, y+112+math.sin(a)*r*.86, 50+(1-abs(math.cos(a)))*2-r*.05) for a in np.linspace(.15, math.pi-.15, 22)], 5.6, 9), k)
    for s in (-1, 1): B(m, True).add(tube(cur([(x+s*132, y+190, 20), (x+s*108, y+262, 48), (x-s*30, y+232, 62)]), 24, 16, 18), c2); E(-s*44, 226, 66, 22, 17, 16, c2); B(gold(), True).add(tr(tr(torus(20, 5, 28, 8), tilt=('Y', 1.35*s)), x+s*2, y+238, 60), OR)
    B(gold(), True).add(tube(cur([(x-52, y+268, 74), (x-44, y+200, 78), (x-62, y+130, 70), (x-86, y+112, 60), (x-98, y+134, 56)]), 6.4, 12), OR); B(gloss(), True).add(tube([(x+48, y+266, 74), (x+58, y+140, 70)], 5.4, 12), LP[0]); [B(gold(), True).add(tube(cur([(x+58, y+140, 70), (x+80+i*12, y+128+i*4, 62), (x+92+i*14, y+170+i*4, 48)]), 3.4, 8), [OR, RJ[0], TQ[0]][i]) for i in range(3)]
    # medio cuerpo partido y la otra mitad algo desplazada
    E(-6, 330, -10, 98, 60, 40); q = irreg(sbox(x-70, y+400, x+96, y+530), -6, 6, 4, 40); slab(q, -30, 30, c, stone(), b=8); [slab(sbox(x-56+i*18, y+412, x-47+i*18, y+520), 28, 33, ['#d8b088', '#b88c64'][i % 2], stone(), b=1.5) for i in range(8)]; slab(sbox(x-14, y+404, x+38, y+528), 30, 38, OR, gold(), b=3); [slab(sbox(x-12, y+416+i*16, x+36, y+423+i*16), 36, 40, [LP[0], RJ[0], TQ[0]][i % 3], gloss(), b=1) for i in range(7)]
    solmasa(unary_union([shapely.affinity.scale(circle(x, y+10, 90), 1.12, 1), shapely.affinity.scale(circle(x, y+220, 118), 1.22, .95), circle(x-6, y+330, 82)]), 30); solmasa(q.buffer(6), 26); seed(6); rocas([(x+a, y+b, s) for a, b, s in ((-120, 350, 26), (120, 356, 30), (-104, 470, 22), (140, 440, 18), (-60, 376, 16), (60, 384, 20), (-150, 300, 15), (30, 566, 24))], [c, c2, '#b08660']); lamp(x, y+30, 170, '#ffdca0', 7, 26); luz(x, y+20, 170, '255,220,160', .1)
    fuego(x-176, y-60); fuego(x+180, y+300)
def calzadas():
    seed(30); T = unary_union([PTE, TAB, JU, sbox(TX[0]-70, 700, 3000, 880), *[sbox(x-82, y-82, x+82, y+82) for x, y in DATA['altar']]]); q = CAM_.difference(T.buffer(1)).difference(FIS.buffer(4)).difference(sbox(620, 1500, 740, 1740)); ashlar(q, 23, 30, 54, -6, 8.4, CZ+AR[:2], b=2.2, gap=3); e = q.buffer(11, join_style=2).difference(q).difference(unary_union([T, RIO, FIS.buffer(12)]).buffer(6)); [curb(p.buffer(0), 11, -4, 9, AR[1:], 40, 2) if False else ashlar(p, 11, 34, 48, -4, 9, AR[1:], b=2) for p in polys(e)]; M.CAM.append(CAM_)
def sueltos():
    for x, y in ALTS: alt(x, y, 2)
def desierto():
    pr = unary_union([PLANO.buffer(34), RIO.buffer(56), PTE.buffer(60), FIS.buffer(50), BORDE.buffer(20), sbox(100, 2740, 1290, 3040)]); reg = SB.buffer(-60).difference(pr); AL = [circle(*a, 122) for a in DATA['altar']]; reg = reg.difference(unary_union(AL))
    for i, (x, y) in enumerate(dispersa(reg, 40, 140, 9, 60)):
        k = i % 7
        if k in (0, 3): palmera(x, y, RNG.uniform(74, 98), i % 2); matas(x+NR.normal(0, 26, 26), y+NR.normal(0, 22, 26), 12, ['#3f8a6a', '#7fc08a'], ['#ffb4d8', '#ffe9a8'], alto=1.6)
        elif k == 1: rota(x, y, 17, RNG.uniform(30, 70), AR, RNG.uniform(0, 6), 2)
        elif k == 2: s = RNG.uniform(20, 34); rocas([(x, y, s), (x+s*1.3, y+s*.5, s*.6), (x-s*.8, y+s, s*.4)], ['#8f6a5e', '#a07a64', '#7a5a58'])
        elif k == 4: [tarro(x+a, y+b, RNG.uniform(.9, 1.3), tapa=RNG.choice([LP[0], RJ[0], TQ[0], OR])) for a, b in ((0, 0), (27, 10), (8, 27))]
        elif k == 5: obelisco(x, y, RNG.uniform(60, 120), .7)
        else: hueso(x, y, RNG.uniform(0, 6))
    r2 = SB.buffer(-50).difference(unary_union([CAM_.buffer(8), RIO.buffer(24), FIS.buffer(24), BORDE.buffer(4), sbox(TX[0]-60, TX[1]-30, TX[2]+30, TX[3]+30), JU, sbox(*NE), CAMPO, *[circle(*a, 96) for a in DATA['altar']], *[sbox(x-S-10, y-S-10, x+S+10, y+S+40) for x, y, S in PIR]])); shapely.prepare(r2)
    for x, y in dispersa(r2, 210, 60, 21):
        if RNG.random() < .45: matas(x+NR.normal(0, 9, 5), y+NR.normal(0, 9, 5), 10, ['#5a7a5a', '#8a9a62', '#a8a870'], alto=1.7)
        else: s = RNG.uniform(4, 10); [B(stone()).add(tr(rock(s*q, .7), x+dx*s, y+dy*s, gz(x+dx*s, y+dy*s)+1, rot=RNG.uniform(0, 6)), pick(['#8f6a5e', '#a88468', '#7a5a58'], .1)) for q, dx, dy in ((1, 0, 0), (.6, 1.6, .4), (.4, -1, 1.2))]
def suelo_():
    def cf(X, Y, Z):
        n1, n2, n3 = fnoise(X, Y, .003, 1), fnoise(X, Y, .02, 2), fnoise(X, Y, .08, 3, 2); w = Y*.8+X*.36+46*fnoise(X, Y, .005, 71, 2); on = .5+.5*np.sin(w*.24+2.4*fnoise(X, Y, .015, 72, 2)); v = np.clip(.46+.4*n1+.16*n2+.2*(on-.5), 0, 1); o = sm((X-1450)/300)[..., None]
        c = ramp(v, [(0, '#7a4f5a'), (.45, '#a87866'), (.8, '#cc9c78'), (1, '#e2b890')])*(1-o)+ramp(v, [(0, '#9a7254'), (.45, '#c89a66'), (.8, '#e0b87e'), (1, '#f0d09a')])*o; P_ = shapely.points(X, Y)
        d = shapely.distance(RIO, P_); b = (1-sm((d+n2*22)/60))[..., None]*.8; c = c*(1-b)+ramp(np.clip(.5+n3, 0, 1), [(0, '#3f4a42'), (1, '#6f8258')])*b
        q = shapely.distance(IN_, P_); k = np.clip(q/26+n2*.8, 0, 1)[..., None]; c = c*(1-k)+ramp(np.clip(.5+.7*n2+.4*n3+(Z-60)/260, 0, 1), [(0, '#4a3444'), (.5, '#7a5658'), (1, '#b98a74')])*k
        f = (1-sm((shapely.distance(FIS, P_)+n2*40-10)/90))[..., None]*.8; return c*(1-f)+lin('#4a2f36')*(1+.4*n3[..., None])*f
    suelo(cf, 5, mat('arena', .92, noise=.1, nscale=5, bump=.4, bscale=60, ao=.35))
if __name__ == '__main__': correr('duat', [montes, gran_barca, piramides, grieta, necropolis, serpiente, templo_, juicio, campos, coloso, sueltos, rio, calzadas, desierto, suelo_])
