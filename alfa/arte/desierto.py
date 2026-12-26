"""Planeta de arena (3200×3200): pueblo de adobe con su zoco, coloso de piedra medio enterrado, pirámide escalonada, oasis con campamento, madriguera del gusano,
cosechadora de especia varada, osamenta gigante y mesas de roca. Diseño propio. python desierto.py salida.png [escala] [muestras] [caja] · … piezas"""
from mapa import *
import mapa
C = (1600, 1560); PIR = (2660, 620); COL = (720, 640); OAS = (2640, 1740); MAD = (2560, 2720); COS = (1500, 2720); HUE = (560, 2620); RUI = (2060, 1000); POZ = (1290, 950); ESQ = (1070, 2070); MES = [(300, 1480, 250, 150), (620, 1700, 130, 105), (1740, 330, 190, 135), (1500, 200, 110, 90), (3080, 1180, 130, 120), (3110, 2300, 150, 130), (130, 2080, 130, 110), (2060, 3080, 150, 110), (90, 130, 170, 140), (1130, 3090, 150, 100)]
SITIOS = [(*C, 520), (*PIR, 440), (*COL, 430), (*OAS, 400), (*MAD, 330), (*COS, 330), (*HUE, 380), (*RUI, 215), (*POZ, 150), (*ESQ, 170)]
NAV = (2110, 2585); GLO = (850, 1375); MOS = (985, 235); EXC = (235, 960); SAL = (330, 3010); OBS = (2230, 300); ROC = (2935, 2985)   # rincones: nave estrellada, globo, mosaico, excavación, salinas, observatorio y torres de rocío
SITIOS += [(*NAV, 250), (*GLO, 235), (*MOS, 215), (*EXC, 215), (*SAL, 318), (*OBS, 214), (*ROC, 235)]
def llano(X, Y):   # 0 en los sitios construidos, 1 en el mar de dunas
    k = np.ones(np.shape(X))
    for x, y, r in SITIOS: k = np.minimum(k, sm((np.hypot(X-x, Y-y)-r*.72)/(r*.55)))
    return k
def duna(X, Y):   # cresta afilada con barlovento suave y sotavento abrupto, que serpentea
    w = Y+.35*X+70*fnoise(X, Y, .0016, 21, 2)+26*fnoise(X, Y, .005, 22, 2); t = (w/250) % 1; return np.where(t < .74, (t/.74)**1.5, 1-(np.maximum(t-.74, 0)/.26)**.8)*(.62+.38*fnoise(X, Y, .002, 23, 2))
def rizo(X, Y): w = Y+.35*X+70*fnoise(X, Y, .0016, 21, 2)+16*fnoise(X, Y, .012, 25, 2); return np.sin(w*.42+2*fnoise(X, Y, .02, 26, 2))
LOMAS = [(-205, 100, 46, 62), (-140, 170, 46, 70), (196, 120, 52, 70), (-96, 300, 50, 84), (14, 322, 58, 88), (112, 300, 50, 80), (-160, -96, 46, 52), (232, -20, 40, 58), (120, -160, 40, 40)]   # x, y (girados con la estatua), radio, alto
def hf(X, Y):
    k = llano(X, Y); h = 58*duna(X, Y)*k+1.5*rizo(X, Y)*(.35+.65*k)+3*fnoise(X, Y, .008, 24, 3); d = np.hypot(X-MAD[0], Y-MAD[1]); a = np.arctan2(Y-MAD[1], X-MAD[0])
    for a, b, r, k_ in LOMAS: h = h+k_*np.exp(-((X-COL[0]-a*.961-b*.2764)**2+(Y-COL[1]+a*.2764-b*.961)**2)/r**2)   # arena amontonada contra el coloso
    return h-78*(1-sm((d-34)/170))+15*np.exp(-((d-216)/34)**2)+4.5*np.sin(d*.13+a*2)*(d < 205)*(d > 40)
mundo(3200, hf); M.hondo = 40
ADO = ['#d9a870', '#cf9a60', '#e2b680', '#c78f58']; PI = ['#d8b27a', '#c9a066', '#e4c492', '#bd935a']; ROCA = ['#b4663a', '#c47a48', '#9c5530', '#d08c58']
CAL = {k: suave(LineString(v)) for k, v in dict(ne=[(1820, 1380), (2060, 1290), (2340, 1262), (2570, 1230), (2652, 1130), (2660, 905)], e=[(1790, 1625), (1900, 1656), (2010, 1664), (2130, 1690), (2300, 1700), (2440, 1660)], nw=[(1446, 1410), (1362, 1290), (1290, 1160), (1080, 960), (960, 860)], s=[(1600, 1850), (1640, 2060), (1560, 2280), (1500, 2440)], w=[(1310, 1580), (1120, 1640), (960, 1790), (850, 2040), (740, 2280)]).items()}
def losas(L, w, falta=.3): camino(L, w, PI, 3, z=2, Lx=38, falta=falta, borde=None, kk=.12)
def vias(): [losas(CAL[k], 78 if k == 'ne' else 60, .1 if k == 'ne' else .34) for k in CAL]
def cubo(x, y, w, d, h, rot=0, col=None, cupula=None, trampilla=True, toldo=None, ropa=False):   # casa de adobe: azotea con pretil, vigas que asoman, trampilla, cúpula o toldo
    col = col or RNG.choice(ADO); AD = mat('adobe', .92, noise=.2, nscale=3, bump=.35, bscale=16)
    def en():
        B(AD).add(cbox(w, d, h, 5), col); e = Polygon([(-w/2+2, -d/2+2), (w/2-2, -d/2+2), (w/2-2, d/2-2), (-w/2+2, d/2-2)]); B(AD).add(prism(e.difference(e.buffer(-9, join_style=2)), h-1, h+12, 3), jit(col, .05)); B(AD).add(prism(e.buffer(-9, join_style=2), h-2, h+1, .2), mix(col, '#e9c79a', .45))
        for i in range(int(w/20)): B(wood(), True).add(tube([(-w/2+14+i*20, -d/2-7, h-9), (-w/2+14+i*20, d/2+7, h-9)], 2.6, 7), '#6b4426')
        if cupula: r = min(w, d)*.36; B(gloss(), True).add(tr(lathe([(r*1.06, 0), (r*1.06, 5), (r, 8), (r*.93, r*.42), (r*.7, r*.76), (r*.36, r*.95), (.5, r*1.02)], 40), 0, 0, h), cupula); B(gold(), True).add(tr(lathe([(3.4, 0), (1.4, 4), (3.6, 8), (.4, 18)], 12), 0, 0, h+r), '#ffd166'); [B(gold(), True).add(tr(torus(r*q, 1.5, 40, 6), 0, 0, h+zz), '#e8b84a') for q, zz in ((1.06, 5), (.9, r*.47))]
        elif trampilla: B(wood()).add(tr(cbox(22, 22, 4, 1), -w*.22, -d*.18, h+1), '#8a5a2b'); [B(wood(), True).add(tube([(-w*.22+q, -d*.18+13, h+4), (-w*.22+q, -d*.18+40, h+5)], 1.6, 6), '#a9753f') for q in (-6, 6)]; [pot(w*.25+i*13, d*.24-i*5, 7, z=h) for i in range(2)]
        if toldo: n = 7; [B(cloth()).add((np.array([(-w*.32+w*.64*i/n, d/2, h-4), (-w*.32+w*.64*(i+1)/n, d/2, h-4), (-w*.32+w*.64*(i+1)/n, d/2+34, h-18), (-w*.32+w*.64*i/n, d/2+34, h-18)]), [[3, 2, 1, 0]]), toldo if i % 2 else '#f3e4c4') for i in range(n)]
        if ropa: B(cloth(), True).add(tube([(-w*.4, d*.05, h+26), (0, d*.05, h+21), (w*.4, d*.05, h+26)], .8, 4), '#5b4632'); [B(cloth()).add(tr(cbox(13, 2.4, 15, .5), -w*.27+i*w*.18, d*.05, h+7), c) for i, c in enumerate(['#c9483b', '#f3e4c4', '#3f86a8', '#e0a030'])]; [B(wood(), True).add(tube([(q*w*.4, d*.05, h), (q*w*.4, d*.05, h+27)], 1.6, 6), '#6b4426') for q in (-1, 1)]
    grupo(en, x, y, gz(x, y)-2, rot); solcaja(x, y, w, d, rot, 1)
def pueblo():
    x, y = C; ringstones(x, y, 168, 190, 46, -3, 6, PI); cobbles(circle(x, y, 168).difference(circle(x, y, 78)), 30, -4, 6, PI, gap=3); [ringstones(x, y, r0, r1, n, -3, 6.5, c, off=o) for r0, r1, n, c, o in ((54, 78, 20, ['#3f7f98', '#356e86', '#4f93ab'], 0), (30, 54, 14, PI, .5))]
    # fuente estrellada de azulejo
    st = star(x, y, 50, 36, 8); B(gloss()).add(prism(st.difference(star(x, y, 40, 28, 8)), 0, 20, 3), '#2f7f9c'); B(gloss()).add(prism(star(x, y, 46, 33, 8).difference(star(x, y, 43, 30.5, 8)), 19, 22, 1), '#f3d79a'); pool(star(x, y, 41, 29, 8), 13, water('fte', '#1b7f8f', '#7fe0dc', '#ffffff', scale=2.2), 14, 3); B(gloss(), True).add(tr(lathe([(7, 0), (5, 20), (13, 27), (14, 30), (12, 30), (3, 27)], 24), x, y, 8), '#f3d79a'); sol(x, y, 48)
    H = [(-352, -238, 128, 100, 52, .12, dict(toldo='#c9483b')), (-148, -334, 104, 92, 44, -.06, dict(ropa=True)), (-20, -350, 0, 0, 0, 0, None), (170, -330, 136, 104, 58, .05, dict(cupula='#2f86a0')), (-390, -80, 98, 112, 46, .05, dict()), (330, -190, 0, 0, 0, 0, None), (392, 202, 120, 104, 50, -.1, dict(toldo='#2f86a0')), (-370, 150, 132, 108, 56, -.08, dict(cupula='#c9743a')), (-250, 310, 110, 94, 44, .1, dict(toldo='#e0a030')), (230, 330, 118, 100, 48, .04, dict(ropa=True)), (412, 18, 84, 78, 38, .02, dict()), (-80, 350, 96, 84, 42, -.05, dict())]
    for a, b, w, d, h, r, k in H: cubo(x+a, y+b, w, d, h, r, **k) if k is not None and w else None
    for a, b, h in ((205, -455, 0), (-455, 40, 0)): pass
    X, Y = x+300, y-300; AD = mat('adobe', .92, noise=.2, nscale=3, bump=.35, bscale=16); B(AD, True).add(tr(lathe([(38, -3), (33, 60), (30, 118), (36, 122), (36, 134), (30, 134), (30, 126), (5, 125)], 36), X, Y, 0), '#d9a870'); [B(AD).add(tr(cbox(9, 9, 11, 2), X+math.cos(i*TAU/10)*32, Y+math.sin(i*TAU/10)*32, 132, rot=i*TAU/10), '#cf9a60') for i in range(10)]; B(gloss(), True).add(tr(lathe([(17, 0), (17, 14), (15, 21), (9, 28), (.4, 33)], 28), X, Y, 124), '#2f86a0'); B(gold(), True).add(tr(lathe([(3, 0), (1.4, 4), (3.4, 8), (.4, 18)], 12), X, Y, 156), '#ffd166'); sol(X, Y, 38)   # torre del vigía
    for a, b, r, c in [(-120, -208, .1, ('#c9483b', '#f5ead2')), (60, -214, -.06, ('#e0a030', '#f5ead2')), (222, -70, 1.5, ('#2f86a0', '#f5ead2')), (-232, 60, -1.6, ('#7a4fa8', '#f5ead2')), (-120, 212, 3.1, ('#3f8f5a', '#f5ead2'))]: puesto(x+a, y+b, 92, 50, r, c, ('#e0532f', '#ffc23a', '#8a4fc0', '#d98a2f'))
    for i, (a, b, w, d, r, c) in enumerate([(-255, -120, 62, 38, .3, '#a8323a'), (190, 200, 66, 40, -.2, '#2f6f9a'), (100, 236, 54, 34, .15, '#c98a2f')]): grupo(lambda: (rug(Polygon([(-w/2, -d/2), (w/2, -d/2), (w/2, d/2), (-w/2, d/2)]), 1, c, '#f3d79a', 4, 4)), x+a, y+b, gz(x+a, y+b)+2, r)
    for a, b in [(-60, -262), (120, -258), (276, -10), (-268, -16), (-20, 262), (290, 262), (-318, 238), (252, -230), (-440, -180), (330, 95)]: [pot(x+a+q*15, y+b+RNG.uniform(-7, 7), RNG.uniform(7, 11), z=gz(x+a, y+b), clay=RNG.choice(['#b8623c', '#a5532f', '#cf8a55'])) for q in range(RNG.randint(2, 3))]; sol(x+a+14, y+b, 17)
    P_ = [(x-150, y-128), (x+140, y-140), (x+168, y+118), (x-160, y+126)]; [poste(*p, h=62) for p in P_]; [guirnalda(*P_[i], *P_[(i+1) % 4], z=58, n=11, cols=('#ff9a4a', '#ffd98a', '#ff6a5a')) for i in range(4)]
    for a, b, r in [(-168, -20, 62), (-450, -270, 66), (470, -80, 64), (130, 440, 68), (-420, 330, 62), (330, 430, 58)]: palmera(x+a, y+b, r)
    for i in range(9): caja(x+[-440, -412, 452, 470, -170, -148, 310, 336, 92][i], y+[-10, 8, 262, 236, 392, 410, -110, -96, 440][i], RNG.uniform(22, 30), RNG.uniform(0, 1))
def palmera(x, y, r, v=None):   # tronco anillado y cocos; las hojas van en copas aparte
    z = gz(x, y); a = RNG.uniform(0, TAU); [B(wood(), True).add(tr(lathe([(7.5-i*.4, 0), (9-i*.4, 7), (7-i*.4, 11)], 12), x+math.cos(a)*i*i*.35, y+math.sin(a)*i*i*.35, z+i*10), pick(['#9a7046', '#86603a'])) for i in range(8)]; tree(x, y, r, 3, '#9a7046'); DATA['copa'].append([round(x), round(y), round(r*1.25), 'p', RNG.randint(0, 1) if v is None else v]); sol(x, y, 11)
def piramide():
    x, y = PIR; S = 250; z = 0
    for i in range(9):   # nueve escalones de sillares, con vetas claras y un canto comido por la arena
        s0, s1 = S-i*26, S-(i+1)*26; R = sbox(x-s0, y-s0, x+s0, y+s0).difference(sbox(x-s1+3, y-s1+3, x+s1-3, y+s1-3)); [B(stone()).add(prism(sbox(x+a, y+b, x+a+c-1.6, y+b+d-1.6), z-2, z+20+RNG.uniform(-.8, .8), 2.4), pick(PI, .07)) for a, b, c, d in hilada(s0, 26)]; z += 20
    B(gold()).add(tr((np.array([(-16, -16, 0), (16, -16, 0), (16, 16, 0), (-16, 16, 0), (0, 0, 30)]), [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]]), x, y, z), '#ffcf5a'); lamp(x, y+6, z+46, '#ffd27a', 5, 8)
    for i in range(25): B(stone()).add(tr(cbox(64, 11, 6, 1.4), x, y+S+8-i*8.4, 1+i*7.2), pick(['#e8cfa0', '#dcc090'], .05))   # escalinata
    for q in (-1, 1): [B(stone()).add(tr(cbox(15, 28, 16, 2), x+q*41, y+S-2-i*26, 2+i*20), '#c9a066') for i in range(9)]; brazier(x+q*56, y+S+34, 15, 30); sol(x+q*56, y+S+34, 15); luz(x+q*56, y+S+34, 110, '255,150,70', .35)
    wall(x-S, y-S, S*2, S*2-6); luz(x, y, 170, '255,215,130', .12)
    for i in range(4):   # avenida de obeliscos
        for q in (-1, 1): px, py = 2660+q*78, y+S+92+i*66; zz = gz(px, py); B(stone()).add(tr(cbox(34, 34, 9, 2), px, py, zz-2), '#c9a066'); B(stone()).add(tr((np.array([(-11, -11, 0), (11, -11, 0), (11, 11, 0), (-11, 11, 0), (-7, -7, 78), (7, -7, 78), (7, 7, 78), (-7, 7, 78), (0, 0, 94)]), [[0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]]), px, py, zz+7), '#dcb981'); B(gold()).add(tr((np.array([(-7, -7, 0), (7, -7, 0), (7, 7, 0), (-7, 7, 0), (0, 0, 16)]), [[0, 1, 4], [1, 2, 4], [2, 3, 4], [3, 0, 4]]), px, py, zz+85), '#ffcf5a'); sol(px, py, 19)
    for a, b, s in [(-330, 120, 120), (330, -140, 90)]: mastaba(x+a, y+b, s)
def hilada(s, w):   # bloques de un escalón cuadrado
    o = []; n = max(2, int(s*2/40)); L = s*2/n
    for i in range(n): o += [(-s+i*L, -s, L, w), (-s+i*L, s-w, L, w)]
    m = max(1, int((s*2-2*w)/40)); L = (s*2-2*w)/m
    for i in range(m): o += [(-s, -s+w+i*L, w, L), (s-w, -s+w+i*L, w, L)]
    return o
def mastaba(x, y, s): [B(stone()).add(tr(cbox(s-i*22, s*.72-i*22, 16, 3), x, y, gz(x, y)-2+i*14), pick(PI, .05)) for i in range(4)]; B(soil()).add(tr(cbox(24, 6, 24, 1), x, y+s*.36, gz(x, y)), '#2a1a10'); solcaja(x, y, s, s*.72)
def coloso():   # estatua gigantesca de bloques tallados, caída de espaldas y medio tragada por la duna: tocado de franjas, collar, brazos cruzados con los cetros y faldellín; a un lado, el obelisco partido
    x, y = COL; st = mat('arenisca', .86, noise=.2, nscale=2.2, bump=.55, bscale=11, ao=.75); az = mat('esmalte', .42, noise=.3, nscale=3, bump=.35, bscale=9, coat=.25, ao=.6); C = ['#cfa36a', '#c4965c', '#d8b07a']; c2 = '#dcb581'; osc = '#7a5430'
    def suave(g): k = math.sqrt(g.area)*.05; return g.buffer(k).buffer(-2*k).buffer(k)
    def raja(P, z, w=1.7): [B(soil()).add(prism(h, z-.6, z+.7, .1), '#5b3a20') for h in polys(LineString(P).buffer(w, cap_style=3))]
    def quiebra(a, b, an, L, z, reg): 
        q = [(a, b)]
        for _ in range(int(L/13)): an += RNG.uniform(-.7, .7); q.append((q[-1][0]+math.cos(an)*13, q[-1][1]+math.sin(an)*13))
        [B(soil()).add(prism(h, z-.6, z+.8, .1), '#5b3a20') for h in polys(LineString(q).buffer(RNG.uniform(1, 2), cap_style=3).intersection(reg.buffer(-4))) if not h.interiors]
    def en():
        # torso: hombros anchos, cintura estrecha; hiladas de bloques de sillería
        T_ = suave(Polygon([(-178, -20), (-150, -52), (-60, -60), (60, -60), (150, -52), (178, -20), (170, 60), (118, 96), (92, 190), (100, 236), (-100, 236), (-92, 190), (-118, 96), (-170, 60)])).buffer(0)
        slab(T_, -30, 34, C[1], st, 16); Q = T_.buffer(-16); slab(Q, 30, 46, C[0], st, 9); Q = Q.buffer(-9)
        for b in (120, 160): [B(soil()).add(prism(h, 45.6, 46.8, .1), '#5b3a20') for h in polys(LineString([(-130, b+RNG.uniform(-3, 3)), (0, b+RNG.uniform(-3, 3)), (130, b)]).buffer(.9).intersection(Q.buffer(-2)))]
        slab(suave(Polygon([(-16, 104), (16, 104), (13, 186), (-13, 186)])), 44, 50, C[2], st, 3); B(soil(), True).add(tr(ball(5, 10), 0, 172, 50), osc)   # vientre
        for q in (-1, 1): slab(suave(Polygon([(q*14, 62), (q*84, 58), (q*92, 92), (q*52, 112), (q*16, 104)])), 44, 55, C[2], st, 7)
        # faldellín de pliegues con cinturón de esmalte, que se hunde en la arena
        slab(rrect(-106, 198, 106, 222, 5), 40, 58, '#2f7f9c', az, 3); [slab(rrect(k*21-8, 202, k*21+8, 218, 3), 57, 61, '#e8b84a' if k % 2 else '#c4513a', gold() if k % 2 else az, 1.5) for k in range(-4, 5)]
        for k in range(-5, 6): slab(Polygon([(k*19-9, 220), (k*19+9, 220), (k*23+10, 300), (k*23-10, 300)]), 6, 50-abs(k)*2.5, C[abs(k) % 3], st, 4)
        slab(Polygon([(-24, 218), (24, 218), (31, 306), (-31, 306)]), 30, 60, '#e0c08c', st, 4); [slab(Polygon([(-18+q, 230+r_*18), (18-q, 230+r_*18), (20-q, 240+r_*18), (-20+q, 240+r_*18)]), 59, 62, '#2f7f9c' if r_ % 2 else '#c4513a', az, 1) for q in (2,) for r_ in range(4)]
        # tocado de franjas que cae sobre los hombros
        N = suave(Polygon([(-52, -196), (0, -212), (52, -196), (92, -120), (104, -62), (96, 22), (52, 30), (46, -40), (-46, -40), (-52, 30), (-96, 22), (-104, -62), (-92, -120)])).buffer(0); slab(N, 0, 62, C[1], st, 10)
        for k in range(13):
            b = -196+k*18; F = sbox(-130, b, 130, b+9).intersection(N.buffer(-7)); [slab(g, 58, 67 if b < -40 else 65, '#2f7f9c', az, 2) for g in polys(F)]
        for q in (-1, 1): slab(rrect(min(q*56, q*90), 18, max(q*56, q*90), 30, 3), 58, 69, '#e8b84a', gold(), 2)
        slab(suave(Polygon([(-50, -66), (50, -66), (54, 26), (-54, 26)])), 30, 57, C[2], st, 7); [B(soil()).add(prism(h, 56.4, 57.6, .1), '#5b3a20') for b in (-14, 4) for h in polys(LineString([(-44, b), (0, b+5), (44, b)]).buffer(1))]   # cuello
        # collar ancho de esmaltes
        for k, (r0, r1, co, m_) in enumerate([(60, 71, '#2f7f9c', az), (72, 78, '#e8b84a', gold()), (79, 92, '#c4513a', az), (93, 99, '#e8b84a', gold()), (100, 114, '#2f7f9c', az), (115, 121, '#e8b84a', gold())]):
            n = 9+k*3
            for i in range(n): t0, t1 = .30+i*(math.pi-.6)/n+.012, .30+(i+1)*(math.pi-.6)/n-.012; P = [(math.cos(t)*r1, -42+math.sin(t)*r1*.92) for t in np.linspace(t0, t1, 4)]+[(math.cos(t)*r0, -42+math.sin(t)*r0*.92) for t in np.linspace(t1, t0, 4)]; slab(Polygon(P), 40, 62-k*1.5, co, m_, 1.4)
        # rostro: óvalo tallado en planos, cejas, ojos almendrados con kohl, nariz, labios y barba trenzada
        H = suave(Polygon([(-44, -150), (-24, -166), (24, -166), (44, -150), (47, -108), (36, -70), (14, -50), (-14, -50), (-36, -70), (-47, -108)])); slab(H, 40, 76, c2, st, 12); slab(H.buffer(-13), 74, 84, '#e6c494', st, 8)
        slab(suave(Polygon([(-50, -150), (-30, -170), (30, -170), (50, -150), (44, -141), (0, -150), (-44, -141)])), 70, 90, '#e8b84a', gold(), 4); slab(circle(0, -160, 13, 32), 84, 98, '#c4513a', gloss(), 4); [slab(suave(Polygon([(q*14, -166), (q*30, -178), (q*44, -168), (q*28, -158)])), 80, 92, '#2f7f9c', az, 3) for q in (-1, 1)]
        for q in (-1, 1):
            slab(suave(Polygon([(q*8, -121), (q*22, -128), (q*38, -119), (q*36, -115), (q*22, -122), (q*9, -116)])), 80, 90, '#2b4f63', az, 1.5)
            slab(suave(Polygon([(q*7, -107), (q*20, -115), (q*36, -107), (q*46, -101), (q*34, -101), (q*20, -98)])), 80, 87, '#2a2c33', az, 1.4); slab(suave(Polygon([(q*11, -107), (q*20, -112), (q*32, -107), (q*20, -101.5)])), 85, 88.6, '#f2e6cc', st, 1.2); B(gloss(), True).add(tr(ball(4.4, 14), q*20, -107, 88), '#1c2530')
            slab(suave(Polygon([(q*50, -120), (q*62, -114), (q*60, -88), (q*50, -86)])), 50, 74, c2, st, 2)
        slab(Polygon([(-4, -112), (4, -112), (10, -83), (6, -79), (-6, -79), (-10, -83)]), 82, 100, '#e6c494', st, 4); slab(suave(Polygon([(-15, -70), (-5, -74), (0, -72), (5, -74), (15, -70), (6, -64), (-6, -64)])), 82, 91, '#b9855a', st, 2); raja([(-13, -69.5), (0, -68.5), (13, -69.5)], 90.6, .7)
        for k in range(6): slab(rrect(-9+k*.4, -52+k*11, 9-k*.4, -42+k*11, 3), 70, 86-k*1.2, '#2f7f9c' if k % 2 else '#e8b84a', az if k % 2 else gold(), 2.6)
        # brazos cruzados sobre el pecho: antebrazo, brazalete, puño con dedos y los dos cetros
        for q, z in ((1, 58), (-1, 72)):
            slab(suave(Polygon([(q*172, -22), (q*186, 20), (q*176, 92), (q*146, 112), (q*128, 70), (q*132, -10)])), 10, 54, C[0], st, 6); slab(rrect(min(q*134, q*180), 22, max(q*134, q*180), 38, 4), 48, 61, '#e8b84a', gold(), 3)
            A = LineString([(q*156, 96), (q*60, 74), (-q*28, 46)]).buffer(23, cap_style=2); slab(A, z-26, z, C[2], st, 10)
            u = np.array([-q*88, -28]); u = u/np.linalg.norm(u); w = np.array([-u[1], u[0]]); p0 = np.array([-q*8., 52.]); [slab(Polygon([tuple(p0+u*a+w*b_) for a, b_ in ((d, -26), (d+13, -26), (d+13, 26), (d, 26))]), z-8, z+5, co, m_, 2) for d, co, m_ in ((-24, '#e8b84a', gold()), (-9, '#2f7f9c', az))]
            f = p0+u*34; slab(suave(Polygon([tuple(f+u*a+w*b_) for a, b_ in ((-22, -24), (18, -27), (24, 0), (18, 27), (-22, 24))])), z-20, z+4, c2, st, 7); [slab(shapely.affinity.translate(shapely.affinity.rotate(rrect(-11, -5, 13, 5, 4), math.degrees(math.atan2(u[1], u[0])), origin=(0, 0)), *(f+u*6+w*(k*11.5-17))), z, z+11, '#e6c494', st, 3) for k in range(4)]
            d = np.array([-q*.42, -1.]); d /= np.linalg.norm(d); a0, a1 = f-d*70, f+d*92; n_ = 9
            for k in range(n_): a, b_ = a0+(a1-a0)*k/n_, a0+(a1-a0)*(k+.94)/n_; B(gold() if k % 2 else az, True).add(tube([(*a, z+12), (*b_, z+12)], 6, 10), '#e8b84a' if k % 2 else '#2f7f9c')
            if q > 0: B(gold(), True).add(tr(torus(21, 6, 34, 10), *(a1+d*20), z+13), '#ffcf5a'); B(gloss(), True).add(tr(ball(12, 18), *(a1+d*20), z+13), '#c4513a')
            else: B(gold(), True).add(tube([(*a1, z+12), (*(a1+d*18+[-10, 0]), z+13), (*(a1+d*30+[-26, 4]), z+13), (*(a1+d*18+[-40, 10]), z+13)], 6, 10, 3), '#ffcf5a')
        for a, b, an, L, z, reg in [(-120, 0, 1.2, 90, 46.4, Q), (70, 150, 2.4, 80, 46.4, Q), (-60, 190, -1, 70, 46.4, Q), (30, -140, 1.9, 60, 84.4, H.buffer(-14)), (-78, -100, 1.2, 100, 62.6, N), (84, -60, 1.6, 70, 62.6, N)]: quiebra(a, b, an, L, z, reg)
        for i in range(26): a = RNG.uniform(0, TAU); d = RNG.uniform(.85, 1.35); B(st).add(tr(rock(RNG.uniform(7, 22), .7), math.cos(a)*200*d, math.sin(a)*230*d+40, 4), pick(C, .06))
    grupo(en, x, y, gz(x, y)-14, -.28)
    ca, sa = math.cos(-.28), math.sin(-.28); T = lambda a, b: (x+a*ca-b*sa, y+a*sa+b*ca)
    for a, b, r in [(0, 20, 96), (-112, 10, 70), (112, 10, 70), (0, 120, 100), (-130, 70, 46), (130, 70, 46), (0, 220, 104), (-60, 262, 46), (60, 262, 46), (0, -100, 88), (0, -176, 44)]: sol(*T(a, b), r)
    def obelisco():   # partido en dos: el pie sigue clavado y la punta dorada quedó tumbada
        for k in range(3): slab(rrect(-34+k*6, -34+k*6, 34-k*6, 34-k*6, 3), k*9, k*9+10, C[k], st, 3)
        slab(irreg(sbox(-17, -17, 17, 17), -1, 3, 5, 6), 26, 62, C[2], st, 3)
        L_ = Polygon([(48, -20), (192, -13), (192, 13), (48, 20)]); slab(L_, 0, 30, C[0], st, 5); slab(Polygon([(192, -13), (222, 0), (192, 13)]), 2, 27, '#e8b84a', gold(), 5)
        for k in range(6): X = 64+k*21; slab(rrect(X, -9, X+13, 9, 2), 29, 31.4, '#b98d55', st, .8); [slab(g, 31, 33.4, ['#2f7f9c', '#c4513a', '#e8b84a'][k % 3], az, .8) for g in (star(X+6.5, 0, 6, 2.6, 8), circle(X+6.5, 0, 4.6, 20), Polygon([(X+2, 5), (X+6.5, -6), (X+11, 5)]))[k % 3:k % 3+1]]
        for i in range(7): B(st).add(tr(rock(RNG.uniform(6, 13), .7), 40+RNG.uniform(-12, 12), RNG.uniform(-34, 34), 4), pick(C))
    ox, oy = x-250, y+190; grupo(obelisco, ox, oy, gz(ox, oy)-3, .9); sol(ox, oy, 34); [sol(ox+math.cos(.9)*d, oy+math.sin(.9)*d, 24) for d in (70, 110, 150, 190)]
    # campamento de arqueólogos a sus pies
    for a, b, r, c1 in [(-60, 420, .3, '#c9a066'), (230, 330, -.5, '#8a5a3a')]: tienda(x+a, y+b, 100, 82, r, c1, '#efdcb4', 48, tipo='cob' if a < 0 else 'cono')
    X, Y = x+90, y+430; [B(wood()).add(tr(cbox(6, 6, 22, 1), X+a, Y+b, gz(X, Y)), '#8a5a2b') for a in (-28, 28) for b in (-14, 14)]; B(wood()).add(tr(cbox(70, 40, 5, 1.4), X, Y, gz(X, Y)+22), '#b98448'); B(cloth()).add(tr(cbox(40, 26, 1, .2), X-6, Y, gz(X, Y)+27, rot=.1), '#f0ddb0'); B(gold(), True).add(tr(ball(5, 10), X+24, Y+4, gz(X, Y)+31), '#ffcf5a'); solcaja(X, Y, 70, 40); fogata(x+30, y+510, 16)
    for a, b in [(330, 40), (300, -120), (-330, 60)]: X, Y = x+a, y+b; z = gz(X, Y); [B(wood(), True).add(tube([(X+q*24, Y+p*20, z-3), (X+q*17, Y+p*15, z+96)], 3, 7), '#a9753f') for q in (-1, 1) for p in (-1, 1)]; B(wood()).add(tr(cbox(48, 42, 4, 1), X, Y, z+94), '#c08a4e'); [B(wood(), True).add(tube([(X-20, Y+22-k*.4, z+12+k*14), (X+20, Y+22-k*.4, z+12+k*14)], 1.8, 6), '#8a5a2b') for k in range(6)]; sol(X, Y, 30)   # andamios
def oasis():
    x, y = OAS; g = irreg(unary_union([Point(x, y).buffer(150), Point(x+130, y-70).buffer(100), Point(x-120, y+80).buffer(95)]).buffer(-36).buffer(36), -12, 14, 31, 46); lago(g, water('oasis', '#0f7f86', '#6fe0cc', '#ffffff', scale=3.1), 'agua', orilla=['#c79a63', '#b0844f', '#dcb981'], corte=26, prof=44, s=(8, 17)); oasis.g = g
    for i in range(190):
        p = g.buffer(RNG.uniform(4, 46)).exterior.interpolate(RNG.random(), normalized=True); matas([p.x]*2, [p.y]*2, RNG.uniform(12, 21), ['#3f8a3a', '#6fae4a', '#a3cc5a'], [['#ff7a9a', '#fff'], None, None, ['#ffd84a']][i % 4], k=11, alto=1.4)
    for i in range(26):
        p = max(polys(g.buffer(-RNG.uniform(14, 40))), key=lambda h: h.area).exterior; p = p.interpolate(RNG.random(), normalized=True); r = RNG.uniform(9, 16); a0 = RNG.uniform(0, 6); B(leaf(), True).add((np.array([(p.x, p.y, -6)]+[(p.x+math.cos(a0+.4+k*(TAU-.7)/18)*r, p.y+math.sin(a0+.4+k*(TAU-.7)/18)*r, -5.2) for k in range(19)]), [[0, k+1, k+2] for k in range(18)]), pick(['#4f9f4a', '#6fbe5c'])); flower(p.x, p.y, -3, 8, '#ff9ac0', n=8) if i % 3 == 0 else None
    for a, b, r in [(-250, -50, 74), (-190, -150, 66), (-60, -215, 78), (90, -230, 70), (270, -130, 74), (270, 10, 68), (180, 120, 78), (40, 200, 72), (-130, 230, 66), (-280, 110, 72), (330, 150, 62)]: palmera(x+a, y+b, r)
    for a, b, w, r, c in [(250, 270, 128, .25, '#a8323a'), (90, 340, 112, -.12, '#2f6f9a'), (390, 60, 104, 1.3, '#c98a2f')]: tienda(x+a, y+b, w, w*.78, r, c, '#f3e4c4', 56)
    fogata(x+170, y+440, 19); [grupo(lambda: rug(Polygon([(-30, -18), (30, -18), (30, 18), (-30, 18)]), 1, c, '#f3d79a', 4, 4), x+170+math.cos(a)*82, y+440+math.sin(a)*66, gz(x+170, y+440)+2, a+1.57) for a, c in ((.3, '#a8323a'), (2.6, '#2f6f9a'), (4.2, '#7a4fa8'))]
def gusano():   # la madriguera: embudo de arena con anillos de dientes al fondo
    x, y = MAD
    for k, (r, n, L) in enumerate([(64, 26, 34), (46, 20, 28), (29, 13, 22)]):
        z = gz(x+r, y)-2; B(gloss(), True).add(tr(torus(r+5, 9, 60, 10), x, y, z-6), ['#a8564a', '#8a3f3a', '#6b2c2c'][k])
        for i in range(n): a = (i+.5*(k % 2))*TAU/n; B(gloss(), True).add(tube([(x+math.cos(a)*(r+4), y+math.sin(a)*(r+4), z), (x+math.cos(a)*(r-L*.45), y+math.sin(a)*(r-L*.45), z+13), (x+math.cos(a)*(r-L*.9), y+math.sin(a)*(r-L*.9), z+9)], 4.6, 8, .5), pick(['#f3e2c0', '#e8d2a6'], .05))
    for i in range(15):   # labios carnosos, agrietados y comidos por la arena
        a = i*TAU/15+RNG.uniform(-.06, .06); R = 80+RNG.uniform(-3, 5); X, Y = x+math.cos(a)*R, y+math.sin(a)*R; q = ball(1, 18); w = RNG.uniform(15, 19); B(mat('labio', .62, noise=.3, nscale=5, bump=.5, bscale=14, ao=.7), True).add(tr((q[0]*np.array([20, w, 11]), q[1]), X, Y, gz(X, Y)-1, rot=a), pick(['#9c5240', '#ae6249', '#87443a'], .06))
        B(gloss(), True).add(tube([(x+math.cos(a+.2)*66, y+math.sin(a+.2)*66, gz(X, Y)+6), (x+math.cos(a+.21)*84, y+math.sin(a+.21)*84, gz(X, Y)+8), (x+math.cos(a+.2)*100, y+math.sin(a+.2)*100, gz(X, Y)+2)], 2, 6, .4), '#5b2820')
    for i in range(46): a, d = RNG.uniform(0, TAU), RNG.uniform(94, 122); X, Y = x+math.cos(a)*d, y+math.sin(a)*d; s = RNG.uniform(6, 15); B(mat('arena', .94)).add(tr(rock(s, .6), X, Y, gz(X, Y)-s*.15, rot=a), pick(['#c98a4e', '#b87840', '#d89c5e'], .05))
    B(gloss(), True).add(tr(lathe([(66, 0), (40, -24), (14, -46), (.5, -52)], 40, False), x, y, gz(x, y)+18), '#3a1216'); B(soil()).add(tr(cyl(30, 2, 30), x, y, gz(x, y)+4), '#1a0709'); hoyo_ = circle(x, y, 60); [DATA['agua'].append([round(x+math.cos(a)*q), round(y+math.sin(a)*q), 34]) for q, n in ((74, 14), (34, 7), (0, 1)) for a in np.linspace(0, TAU, n+1)[:-1]]
    for i in range(20): a, d = RNG.uniform(0, TAU), RNG.uniform(190, 330); rocas([(x+math.cos(a)*d, y+math.sin(a)*d, RNG.uniform(8, 20))], ROCA)
    for i, (a, b) in enumerate([(-280, -90), (-250, 150), (240, -190)]): z = gz(x+a, y+b); B(wood()).add(tr(cbox(7, 7, 56, 1.4), x+a, y+b, z), '#7a4d24'); B(wood()).add(tr(cbox(58, 7, 26, 2), x+a, y+b+5, z+34, rot=[.1, -.12, .06][i]), '#c08a4e'); B(gloss()).add(tr(prism(Polygon([(-9, 7), (9, 7), (0, -9)]), 0, 1.4, .3), x+a, y+b, z+61), '#d8332f'); sol(x+a, y+b, 14)
def cosechadora():   # la máquina que criba la especia, varada en su campo naranja
    x, y = COS; ac = mat('chapa', .5, metal=.55, noise=.3, nscale=2.5, bump=.2, bscale=12, ao=.8)
    def en():
        for q in (-1, 1):
            B(ac, True).add(tr(tr(prism(unary_union([Point(-118, 22).buffer(24), Point(118, 22).buffer(24), sbox(-118, -2, 118, 46)]), -26, 26, 5), 0, 0, 0, tilt=('X', math.pi/2)), 0, q*92, 0), '#3f3a38'); [B(ac).add(tr(cbox(9, 58, 5, 1.5), -128+i*17, q*92, 45), '#5b5450') for i in range(16)]
        B(ac).add(tr(cbox(250, 128, 52, 9), 0, 0, 26), '#c4622d'); B(ac).add(tr(cbox(244, 34, 5, 1), 0, 0, 78), '#e8d2a6'); B(ac).add(tr(cbox(96, 92, 34, 8), -58, 0, 78), '#a84f24'); B(glass()).add(tr(cbox(42, 72, 26, 7), 62, 0, 78), '#7fd8ef'); B(ac).add(tr(cbox(48, 78, 6, 3), 58, 0, 104), '#c4622d')
        for i in range(3): B(ac, True).add(tr(lathe([(15, 0), (15, 26), (18, 30), (18, 36), (12, 36), (11, 20)], 24), -88+i*36, 0, 112), '#5b5450')
        B(ac).add(tr(cbox(44, 206, 26, 8), 172, 0, 8), '#7a3a1c'); [B(metal(), True).add(tr(tr(torus(23, 5, 24, 8), 0, 0, 0, tilt=('X', math.pi/2)), 190, -92+i*20.4, 20), '#cfd6df') for i in range(10)]; [B(ac).add(tr(cbox(60, 11, 10, 2), 136, q*56, 26), '#5b5450') for q in (-1, 1)]
        for q in (-1, 1): [B(glow(5), True).add(tr(ball(6, 10), 88, q*(20+k*18), 98), '#ffe0a0') for k in range(2)]; B(ac, True).add(tube([(-124, q*40, 60), (-168, q*52, 50), (-196, q*46, 14)], 13, 14), '#5b5450')
        [B(gloss()).add(tr(cbox(12, 20, 1, .2), -118+i*26, 57, 78.4, rot=.5), '#1f1b1a') for i in range(9)]
        B(ac, True).add(tube([(-60, -40, 112), (-60, -40, 178)], 2, 6), '#cfd6df'); B(glow(6), True).add(tr(ball(5, 10), -60, -40, 180), '#ff5a3a')
    grupo(en, x, y, gz(x, y)-3, -.22); solcaja(x, y, 256, 232, -.22, 0); sol(x+176, y-40, 46); sol(x+190, y+30, 46); sol(x+160, y-100, 40); luz(x+90, y-20, 180, '255,190,110', .15); poza(irreg(Point(x-10, y+10).buffer(265), -30, 24, 8, 60), 'especia') if False else None
    for i in range(620):   # vetas de especia brillante
        a, d = RNG.uniform(0, TAU), abs(RNG.gauss(0, 170))+60; px, py = x+math.cos(a)*d*1.25, y+math.sin(a)*d; s = RNG.uniform(3, 9); B(gloss() if i % 3 else glow(1.4)).add(tr(rock(s, .8), px, py, gz(px, py)+s*.2, rot=a), pick(['#ff7a1c', '#ff9d3a', '#e0561c'], .08))
    for a, b in [(-330, 60), (-300, -160), (280, 210)]: barril(x+a, y+b); barril(x+a+30, y+b+12); caja(x+a+8, y+b-30, 28, .3)
def huesos():   # osamenta de una bestia: cráneo con cuernos, columna curva y costillas por las que se pasea
    x, y = HUE; bo = mat('hueso', .7, noise=.18, nscale=4, bump=.3, bscale=30, ao=.7); c = '#ead9b8'; L = suave(LineString([(x-300, y+230), (x-190, y+70), (x-30, y-20), (x+140, y-40), (x+300, y-120)])); n = 21
    for i in range(n):
        t = i/(n-1); p, q = L.interpolate(t*(L.length-1)), L.interpolate(t*(L.length-1)+1); a = math.atan2(q.y-p.y, q.x-p.x); z = gz(p.x, p.y); r = 10+13*math.sin(min(1, t*1.35)*math.pi*.62); B(bo, True).add(tr(lathe([(r*.7, 0), (r, r*.35), (r*.8, r*.9), (r*.5, r), (.2, r*1.04)], 14), p.x, p.y, z), c); B(bo).add(tr(cbox(r*.55, r*2.6, r*.5, 2), p.x, p.y, z+r*.5, rot=a), c); sol(p.x, p.y, r*1.05)
        if 6 <= i <= 17:
            R = 128*math.sin((i-4)/15*math.pi)**.6
            for s in (-1, 1): nx, ny = -math.sin(a)*s, math.cos(a)*s; B(bo, True).add(tube([(p.x+nx*8, p.y+ny*8, z+r*.6), (p.x+nx*R*.30+math.cos(a)*6, p.y+ny*R*.30+math.sin(a)*6, z+46), (p.x+nx*R*.55+math.cos(a)*7, p.y+ny*R*.55+math.sin(a)*7, z+62), (p.x+nx*R*.78+math.cos(a)*3, p.y+ny*R*.78+math.sin(a)*3, z+58), (p.x+nx*R*.94-math.cos(a)*6, p.y+ny*R*.94-math.sin(a)*6, z+36), (p.x+nx*R-math.cos(a)*16, p.y+ny*R-math.sin(a)*16, z-6)], 9, 12, 4.4), pick([c, '#dcc8a0'], .04)); sol(p.x+nx*R, p.y+ny*R, 9) if i % 3 == 0 else None
    p = (x+372, y-158); a = -.4
    def cr():
        def sim(P, k=5): g = Polygon(P+[(u, -v) for u, v in P[::-1]]); return g.buffer(k).buffer(-2*k).buffer(k)
        os_ = '#2a170e'; neg = lambda g, z, h=1.2: slab(g, z-.6, z+h, os_, soil(), .4); cu = lambda x0, y0, a_, b_, ro=0: shapely.affinity.translate(shapely.affinity.rotate(shapely.affinity.scale(circle(0, 0, 1, 36), a_, b_), ro), x0, y0)
        slab(sim([(-50, 30), (-20, 50), (30, 42), (70, 33), (124, 27), (142, 14)]), -4, 12, '#cbb488', bo, 6)   # mandíbula, hundida en la arena
        for q in (-1, 1):
            for k in range(9): px = 46+k*11; py = q*(37-k*1.35); L_ = 13 if k % 3 else 19; B(bo, True).add(tube([(px, py, 12), (px+2, py+q*L_*.62, 9), (px+3, py+q*L_, 0)], 4.2, 9, .6), '#fff4dc')   # dientes
            B(bo, True).add(tube([(-34, q*44, 14), (4, q*57, 20), (44, q*49, 20), (74, q*33, 18)], 8, 12, 6), '#d8c398')   # arco del pómulo
        C_ = sim([(-62, 16), (-50, 40), (-22, 47), (12, 42), (34, 33), (66, 25), (108, 23), (132, 16), (142, 6)]); slab(C_, 6, 34, c, bo, 11)
        slab(sim([(-52, 12), (-42, 30), (-18, 36), (4, 26), (22, 15), (60, 13), (112, 11), (126, 5)], 3), 30, 40, '#ecdcbc', bo, 3); slab(sim([(-44, 10), (-34, 22), (-16, 26), (2, 17), (30, 9), (108, 7)], 2.5), 38, 46, '#f4e7cb', bo, 3); slab(sim([(-44, 5), (-10, 8), (30, 4), (96, 3)], 1.5), 44, 51, '#fbf0d8', bo, 3)   # bóveda y puente de la nariz
        for q in (-1, 1):
            neg(cu(22, q*25, 15, 9.5, q*-14), 35.4); B(bo, True).add(tube([(22+math.cos(t_)*17, q*25+math.sin(t_)*11.5, 36+3*math.sin(t_*q)*-1) for t_ in np.linspace(0, TAU, 28)], 3.6, 10), '#f7ead0')   # cuencas con su reborde
            slab(cu(-2, q*31, 22, 7, q*-20), 34, 45, '#efe0c0', bo, 4); neg(cu(-30, q*37, 8, 4, q*24), 33.6); neg(cu(120, q*8.5, 7.5, 4, q*-24), 40); [neg(cu(66+k*15, q*18, 2.4, 1.7), 34.4) for k in range(3)]
            H_ = suave(LineString([(-30, q*40), (-62, q*82), (-66, q*128), (-34, q*166), (18, q*180), (58, q*166)]), 12); n_ = 26; W = [(*H_.interpolate(k/(n_-1), normalized=True).coords[0], 34+34*math.sin(k/(n_-1)*2.6)) for k in range(n_)]; B(bo, True).add(tube(W, 17, 16, 1.4), '#b99a68')
            for k in range(1, 15): z0 = np.array(W[k]); d_ = np.array(W[k+1])-np.array(W[k-1]); r_ = 17+(1.4-17)*k/(n_-1); B(bo, True).add(tr(torus(r_*.98, 1.9, 22, 8), *z0, rot=math.atan2(d_[1], d_[0])-math.pi/2, tilt=('X', math.pi/2)), '#8a6c42')   # anillos del cuerno
        for P_ in ([(-48, 6), (-34, -2), (-26, 5), (-10, -4), (0, 1)], [(-20, 24), (-12, 14), (-14, 6)], [(80, -8), (90, -2), (104, -6)]): [B(soil()).add(prism(h, 45.6, 47.2, .1), '#6b4a2a') for h in polys(LineString(P_).buffer(1))]
    grupo(cr, *p, gz(*p)+5, a, 1.1); solcaja(p[0]+36, p[1]-14, 190, 96, a, 0)
    rocas([(x-120, y+190, 22), (x+110, y+130, 17), (x-240, y-90, 24), (x+250, y+120, 14)], ROCA)
def mesas():   # mesas de roca roja: contorno mordido, estratos de distinto color y saliente, cumbre agrietada con matojos y derrubios al pie
    st = mat('mesa', .92, noise=.24, nscale=1.6, bump=.7, bscale=10, ao=.8); cu = mat('cumbre', .95, noise=.3, nscale=3, bump=.8, bscale=16, ao=.7)
    for x, y, a, b in MES:
        sd = int(x+y); f = [RNG.uniform(0, TAU) for _ in range(5)]; z = -16; R_ = random.Random(sd); gx = [(R_.uniform(0, TAU), R_.uniform(.12, .3), R_.uniform(.16, .34)) for _ in range(5)]
        def borde(k, d):   # k = estrato, d = cuánto entra
            P = []
            for i in range(120):
                t = i*TAU/120; q = 1+.07*math.sin(t*3+f[0])+.06*math.sin(t*5+f[1])+.035*math.sin(t*9+f[2]+k*.5)+.022*math.sin(t*17+f[3]+k*1.7)+.014*math.sin(t*31+f[4]+k*2.3)
                for a0, pr, an in gx: q -= pr*max(0, 1-abs((t-a0+math.pi) % TAU-math.pi)/an)**1.3   # barrancos
                P.append((x+math.cos(t)*(a*q-d), y+math.sin(t)*(b*q-d)))
            g = Polygon(P).buffer(0)
            if x in (300, 1130, 620): g = g.buffer(9).buffer(-18).buffer(9)   # barrancos demasiado estrechos: la roca se plegaba y dejaba un agujero negro
            return g if g.geom_type == 'Polygon' else max(g.geoms, key=lambda g: g.area)
        d = 0
        for k, (hh, sal, c) in enumerate([(20, 7, '#9a5230'), (13, 3, '#c98452'), (24, 9, '#a85a34'), (9, -2, '#e3ab72'), (22, 7, '#8f4a2a'), (12, 4, '#c4703f'), (18, 8, '#a45732'), (10, -3, '#dc9c62'), (15, 6, '#b4663a')]):
            q = borde(k, d); 
            if q.area < 2600: break
            B(st).add(prism(q, z, z+hh, 4), pick([c], .06)); z += hh-1; d += sal; top = q
        solmasa(borde(0, 5), 30); B(cu).add(prism(top.buffer(-4), z-1, z+2.5, 1.5), '#d08a55'); tz = z+2.5
        for n_ in range(int(top.area/2600)+3):   # (cada una a su altura: dos iguales solapadas salían negras) manchas claras, grietas y piedras de la cumbre
            p = top.representative_point(); v = [RNG.uniform(-a, a)+x, RNG.uniform(-b, b)+y]
            if not top.buffer(-14).contains(Point(v)): continue
            k = RNG.random()
            if k < .4: [slab(irreg(Point(v).buffer(RNG.uniform(12, 30)), -3, 9, RNG.randint(0, 99), 14).intersection(top.buffer(-7)), tz-1, tz+1.2+.33*(n_ % 9), pick(['#dfa26a', '#c0764a', '#e6b37c'], .05), cu, 1)]
            elif k < .75: s_ = RNG.uniform(5, 13); B(st).add(tr(rock(s_, .7), v[0], v[1], tz+s_*.2), pick(ROCA))
            else: bush(v[0], v[1], RNG.uniform(6, 11), tz, cols=('#5b5a2a', '#7f7a3a', '#a9a052', '#cfc67a'), leafs=4, dens=.1)
        for n2 in range(int(top.length/70)):
            p = top.buffer(-3).exterior.interpolate(RNG.random(), normalized=True); an = math.atan2(y-p.y, x-p.x); q = [(p.x, p.y)]
            for _ in range(RNG.randint(3, 5)): an += RNG.uniform(-.6, .6); q.append((q[-1][0]+math.cos(an)*12, q[-1][1]+math.sin(an)*12))
            g = LineString(q).buffer(RNG.uniform(.9, 1.8), cap_style=3).intersection(top.buffer(-3)); [B(soil()).add(prism(h, tz-.5, tz+4.6+.21*(n2 % 11), .1), '#5a2c18') for h in polys(g) if not h.interiors]
        for i in range(int((a+b)/11)): t = RNG.uniform(0, TAU); e = borde(0, -RNG.uniform(2, 30)); c_ = e.exterior.interpolate(t/TAU, normalized=True); rocas([(c_.x, c_.y, RNG.uniform(5, 20)*RNG.uniform(.5, 1))], ROCA)
def columna(x, y, h, rota=True):   # fuste acanalado sobre basa cuadrada; el corte de arriba queda mellado
    st = mat('caliza', .88, noise=.2, nscale=3, bump=.4, bscale=14, ao=.7); z = gz(x, y)-6; c = RNG.choice(['#dcc096', '#cfae7e', '#e4cba4']); B(st).add(tr(cbox(50, 50, 13, 3), x, y, z), c); B(st, True).add(tr(torus(20, 5, 28, 8), x, y, z+14), c); f = Polygon([(math.cos(a)*(19 if k % 2 else 16.4), math.sin(a)*(19 if k % 2 else 16.4)) for k, a in enumerate(np.linspace(0, TAU, 33)[:-1])]); n = max(1, int(h/26))
    for i in range(n): dx, dy = RNG.uniform(-1.4, 1.4), RNG.uniform(-1.4, 1.4); B(st).add(tr(prism(f, 0, h/n-1.4, 1.6), x+dx, y+dy, z+15+i*h/n, rot=i*.05), jit(c, .05))
    if rota: [B(st).add(tr(rock(RNG.uniform(5, 9), .8), x+RNG.uniform(-9, 9), y+RNG.uniform(-9, 9), z+15+h), jit(c, .05)) for _ in range(4)]
    else: B(st).add(tr(cbox(48, 48, 10, 3), x, y, z+15+h), c); B(az_()).add(tr(cbox(30, 30, 2, .5), x, y, z+25+h, rot=.785), '#2f7f9c')
    sol(x, y, 27)
def az_(): return mat('esmalte', .42, noise=.3, nscale=3, bump=.35, bscale=9, coat=.25, ao=.6)
def ruinas():   # templo olvidado: enlosado comido por la duna, dos filas de columnas, dintel caído y un altar con esmalte
    x, y = RUI; st = mat('caliza', .88); g = irreg(sbox(x-150, y-112, x+150, y+112), -26, 14, 77, 40)
    for i in range(9):
        for j in range(7):
            q = sbox(x-148+i*33.4, y-112+j*32.4, x-148+i*33.4+31, y-112+j*32.4+30).intersection(g)
            if q.area > 260 and RNG.random() > .12: [B(st).add(prism(h.buffer(-1.4), gz(h.centroid.x, h.centroid.y)-6, gz(h.centroid.x, h.centroid.y)+RNG.uniform(1, 4), 1.6), pick(['#d8bd92', '#c9a978', '#e2caa2'], .05)) for h in polys(q)]
    for i, (a, b, h, ro) in enumerate([(-112, -74, 104, False), (-40, -78, 58, True), (36, -74, 104, False), (108, -78, 30, True), (-110, 76, 40, True), (-36, 78, 104, False), (112, 74, 74, True)]): columna(x+a, y+b, h, ro)
    X, Y = x+40, y+84; [B(st, True).add(tr(tr(cyl(18, 25, 20, 2), 0, 0, 0, tilt=('Y', math.pi/2)), X-26+k*29, Y+k*5, gz(X, Y)+14, rot=.16), pick(['#dcc096', '#cfae7e'])) for k in range(3)]; [sol(X-10+k*26, Y+k*5, 19) for k in range(3)]
    z = gz(x, y); B(st).add(tr(cbox(84, 52, 20, 4), x-4, y, z-4), '#cfae7e'); B(st).add(tr(cbox(70, 40, 12, 3), x-4, y, z+15), '#e2caa2'); B(az_()).add(tr(cbox(74, 6, 3, .8), x-4, y+23, z+15), '#2f7f9c'); [B(gold() if k % 2 else az_()).add(prism(star(x-4, y, r0, r1, 8), z+27, z+29+k, .8), c) for k, (r0, r1, c) in enumerate([(17, 12, '#2f7f9c'), (11, 7, '#e8b84a')])]; solcaja(x-4, y, 84, 52)
    B(st).add(tr(cbox(92, 24, 22, 4), x+196, y-20, gz(x+196, y-20)-5, rot=1.15), '#d8bd92'); [B(az_()).add(tr(cbox(11, 13, 2, .5), x+196+math.cos(1.15)*(k*17-34), y-20+math.sin(1.15)*(k*17-34), gz(x+196, y-20)+16, rot=1.15), ['#2f7f9c', '#c4513a'][k % 2]) for k in range(5)]; solcaja(x+196, y-20, 92, 24, 1.15)
    for i in range(34): a, d = RNG.uniform(0, TAU), RNG.uniform(130, 205); X, Y = x+math.cos(a)*d, y+math.sin(a)*d*.8; B(st).add(tr(rock(RNG.uniform(3, 11), .7), X, Y, gz(X, Y)), pick(['#d8bd92', '#c9a978'], .05))
def pozo_():   # pozo de caravanas: brocal, polea con cubo, abrevadero, esteras y alforjas
    x, y = POZ; z = gz(x, y); st = mat('caliza', .88); ringstones(x, y, 30, 48, 13, z-4, z+22, ['#cfae7e', '#dcc096', '#bd9866']); pool(circle(x, y, 32), z+6, water('fte', '#1b7f8f', '#7fe0dc', '#ffffff', scale=2.2), 14, 3)
    [B(wood(), True).add(tube([(x+q*50, y, z-4), (x+q*46, y, z+84)], 5, 9), '#7a4d24') for q in (-1, 1)]; B(wood(), True).add(tube([(x-58, y, z+84), (x+58, y, z+84)], 5.4, 10), '#8a5a2b'); B(wood(), True).add(tr(tr(cyl(11, 18, 18, 2), 0, 0, 0, tilt=('Y', math.pi/2)), x-9, y, z+84), '#a9753f'); B(cloth(), True).add(tube([(x+3, y+10, z+84), (x+14, y+34, z+40), (x+18, y+52, z+20)], 1.8, 6), '#e8d2a6'); B(wood(), True).add(tr(lathe([(8, 0), (11, 16), (9.4, 16), (7, 3)], 16), x+18, y+56, z+4), '#9a6a3a'); sol(x, y, 52)
    X, Y = x+92, y+26; Z = gz(X, Y); B(st).add(tr(prism(sbox(-20, -52, 20, 52).difference(sbox(-12, -44, 12, 44)), 0, 20, 3), X, Y, Z-3, rot=.12), '#cfae7e'); pool(shapely.affinity.rotate(sbox(X-13, Y-45, X+13, Y+45), 7), Z+11, water('fte'), 8, 3); solcaja(X, Y, 40, 104, .12)
    grupo(lambda: rug(Polygon([(-34, -21), (34, -21), (34, 21), (-34, 21)]), 1, '#2f6f9a', '#f3d79a', 4, 4), x-96, y+30, gz(x-96, y+30)+2, 1.2); [pot(x-84+q*17, y-34-q*7, RNG.uniform(9, 13), z=gz(x-84, y-34), clay=c) for q, c in enumerate(['#b8623c', '#cf8a55', '#a5532f'])]; sol(x-68, y-40, 24); caja(x-30, y+88, 26, .4); sol(x-30, y+88, 18)
def esquife():   # barcaza de arena varada: casco de tablas, quilla de patín, mástil partido con la vela roja caída y carga desparramada
    x, y = ESQ; ma = mat('casco', .6, noise=.25, nscale=3, bump=.3, bscale=12, ao=.75)
    def en():
        H = Polygon([(-112, -34), (-60, -46), (40, -44), (96, -24), (134, 0), (96, 24), (40, 44), (-60, 46), (-112, 34)]).buffer(6).buffer(-6); B(ma).add(prism(H, -8, 26, 7), '#7c4a2a'); B(ma).add(prism(H.difference(H.buffer(-8)), 22, 38, 3), '#a4683a'); D = H.buffer(-9)
        [B(wood()).add(prism(h, 24, 30, 1), pick(['#c08a4e', '#b07a42', '#cd9a5e'], .05)) for k in range(9) for h in polys(D.intersection(sbox(-120, -44+k*10, 140, -44+k*10+8.8)))]
        for q in (-1, 1): B(gloss()).add(prism(LineString([(-100, q*39), (-60, q*49), (40, q*47), (98, q*26)]).buffer(2.6), 30, 34, 1), '#d8a13a'); B(metal(), True).add(tube([(-96, q*66, 3), (30, q*66, 3), (92, q*60, 10), (118, q*48, 26)], 5, 10), '#8f8578'); [B(wood(), True).add(tube([(a, q*66, 4), (a, q*44, 18)], 4, 8), '#6b4426') for a in (-76, -10, 56)]
        B(ma).add(tr(cbox(44, 56, 26, 5), -76, 0, 24), '#8f5a34'); B(wood()).add(tr(cbox(50, 62, 5, 2), -76, 0, 50), '#b98448'); [B(wood()).add(tr(cbox(50, 2, 1, .2), -76, q*11, 55), '#7a4d24') for q in range(-2, 3)]; B(wood(), True).add(tr(torus(13, 2.6, 24, 8), -40, 0, 44), '#6b4426')
        B(wood(), True).add(tube([(18, 0, 24), (17, 1, 78)], 7, 12, 5), '#8a5a2b'); [B(wood(), True).add(tube([(17, 1, 74), (17+math.cos(a)*7, 1+math.sin(a)*7, 90)], 2.4, 6, .3), '#c99a5e') for a in (0, 1.6, 3, 4.6)]; B(wood(), True).add(tube([(28, 16, 46), (60, 104, 10), (76, 150, 6)], 6.4, 12, 4), '#8a5a2b')
        n, m_ = 16, 9; V = [(30+u*44+v*(-104)*(1-.25*u), 24+u*122+v*18*(1-u)+v*26*u, 40*(1-u)**1.6*(1-v*.6)+6+7*math.sin(v*11+u*3)*(.3+.7*u)+3*math.sin(u*17)) for u in np.linspace(0, 1, n) for v in np.linspace(0, 1, m_)]
        for j in range(m_-1): B(cloth(), True).add((np.array(V), [[i*m_+j, i*m_+j+1, (i+1)*m_+j+1, (i+1)*m_+j] for i in range(n-1)]), '#b8432f' if j % 4 < 3 else '#f0d9ac')
        for k, (a, b, r) in enumerate([(66, -8, 12), (84, 8, 10), (62, 16, 9)]): q = ball(1, 16); B(cloth(), True).add(tr((q[0]*np.array([r*1.2, r, r*.8]), q[1]), a, b, 33), ['#d8bd92', '#c9a978', '#8a6a48'][k])
    grupo(en, x, y, gz(x, y)-4, -.42); c, s = math.cos(-.42), math.sin(-.42); [sol(x+a*c-b*s, y+a*s+b*c, r) for a, b, r in [(-84, 0, 52), (-30, 0, 54), (26, 0, 54), (76, 0, 40), (112, 0, 26)]]
    for a, b in [(120, 90), (-130, 84), (150, -10)]: barril(x+a, y+b); sol(x+a, y+b, 16); caja(x+a+30, y+b+14, 26, .5); sol(x+a+30, y+b+14, 18)
def nave():   # lanzadera de carga estrellada: surco de arena vitrificada, casco abierto, ala arrancada, motor suelto y campamento con lona de paracaídas
    seed(801); X0, Y0 = NAV; Z = gz(X0, Y0); ch = mat('chapa_n', .46, metal=.35, noise=.22, nscale=3, bump=.18, bscale=9, ao=.75); a0 = -.38; c, q = math.cos(a0), math.sin(a0); L_ = lambda a, b: (X0+a*c-b*q, Y0+a*q+b*c)
    H = Polygon([(-130, -30), (-118, -44), (20, -50), (84, -40), (128, -18), (140, 0), (128, 18), (84, 40), (20, 50), (-118, 44), (-130, 30)])
    def en():
        n = 26; m = 20; V, F, C2 = [], [], []   # casco panzudo, por anillos
        P_ = [(-130, 34), (-116, 46), (-60, 50), (0, 51), (50, 47), (92, 36), (122, 21), (138, 6)]
        for i, (a, r_) in enumerate([(lambda t: (np.interp(t, np.linspace(0, 1, len(P_)), [p[0] for p in P_]), np.interp(t, np.linspace(0, 1, len(P_)), [p[1] for p in P_])))(t) for t in np.linspace(0, 1, n)]):
            for j in range(m): b = math.pi*j/(m-1); V.append((a, -math.cos(b)*r_, 4+math.sin(b)*r_*.86)); pa = (int(a/26)+int(j/3)) % 3; k = lin(['#e6dccb', '#d8ccb8', '#cbbda6'][pa]); k = lin('#d8562c') if 6 < j < 9 and a < 90 else k; C2.append(k*(.55 if a < -112 else 1))
        for i in range(n-1):
            for j in range(m-1):
                a = V[i*m+j][0]
                if -44 < a < 4 and 10 <= j <= 15: continue   # el boquete
                F.append([i*m+j, i*m+j+1, (i+1)*m+j+1, (i+1)*m+j])
        B(ch, True).add((np.array(V), F), np.array(C2)); [B(metal(), True).add(tube([(a, -math.cos(b)*r_, 4+math.sin(b)*r_*.88) for b in np.linspace(0, math.pi, 18)], 1.5, 6), '#7a6f66') for a, r_ in ((-104, 47), (-56, 50.5), (-2, 51.5), (46, 48))]
        B(soil()).add(prism(sbox(-46, 4, 8, 40), 4, 8, .4), '#241a16'); [B(metal()).add(tr(cbox(16, 12, 14, 2), a, b, 8), k) for a, b, k in ((-34, 16, '#5f7a86'), (-14, 24, '#c98a2f'))]; [B(gloss(), True).add(tube(cur([(a, 12, 40), (a+6, 22, 30), (a-4, 30, 26)]), 1.5, 6), k) for a, k in ((-38, '#c0392c'), (-26, '#2f7ab0'), (-12, '#e0b02e'))]
        [B(ch).add(tr(cbox(RNG.uniform(10, 18), 9, 2, .6), -20+math.cos(b)*32, 20+math.sin(b)*19, 38, rot=b, tilt=('Y', RNG.uniform(-.7, .7))), '#b8aa94') for b in np.arange(0, 6.2, .8)]
        q_ = ball(1, 26); B(gloss(), True).add(tr((q_[0]*np.array([26, 21, 17]), q_[1]), 88, 0, 32), '#16303e'); [B(metal(), True).add(tube([(88+math.cos(b)*26*0, -21, 32), (88, 0, 50), (88, 21, 32)], 1.8, 6), '#8a8078') for b in (0,)]; [B(cloth(), True).add(tube(P, 1.1, 5), '#dff2f6') for P in ([(80, -8, 48), (92, -4, 49), (100, -10, 44)], [(92, -4, 49), (90, 6, 49.6)])]
        for g in (-1, 1): B(ch).add(prism(Polygon([(-104, g*40), (-46, g*42), (-78, g*108), (-122, g*112)][::g]), 12, 21, 3) if g < 0 else prism(Polygon([(-104, 40), (-46, 42), (-60, 66), (-84, 60), (-100, 70)]), 12, 21, 3), '#d8562c'); B(metal(), True).add(tr(tr(lathe([(22, 0), (24, 8), (20, 34), (14, 44), (12, 44), (16, 32), (18, 6)], 24), 0, 0, 0, tilt=('Y', -math.pi/2)), -122, g*20, 24), '#5a544e')
        B(ch).add(tr(prism(Polygon([(-20, 0), (22, 0), (-14, 44), (-30, 44)]), -2.5, 2.5, 1), -96, 0, 44, tilt=('X', math.pi/2)), '#d8562c')
    grupo(en, X0, Y0, Z-6, a0); solmasa(Polygon([L_(*p) for p in H.exterior.coords]), 30); lamp(*L_(-14, 40), 70, '#ffb060', 3, 10)
    ax, ay = L_(-58, 176); grupo(lambda: (B(ch).add(prism(Polygon([(-52, -20), (36, -26), (58, 30), (-34, 40)]), 0, 9, 3), '#d8562c'), B(ch).add(prism(Polygon([(-40, -12), (28, -16), (40, 6), (-36, 12)]), 8, 11, 1), '#e6dccb'), [B(metal()).add(tr(cbox(4, 26, 3, 1), -20+k*20, 2, 10), '#7a6f66') for k in range(3)]), ax, ay, gz(ax, ay)-2, .7); sol(ax, ay, 34); [sol(ax+k*20, ay+k*17, 18) for k in (-1, 1)]
    mx, my = L_(-150, 96); inclina(lambda: (B(metal(), True).add(lathe([(24, 0), (26, 10), (22, 40), (16, 56), (13, 56), (18, 40), (20, 8)], 28), '#6a625a'), B(gold(), True).add(tr(torus(23, 2, 28, 7), 0, 0, 24), '#c98a2f'), B(soil()).add(tr(cyl(15, 2, 20, .3), 0, 0, 50), '#1c1412')), mx, my, gz(mx, my)+20, 1.1); sol(mx, my+14, 30)
    for i in range(70):   # surco: terrones y vidrio de arena
        t = RNG.uniform(-420, -150); g = RNG.choice([-1, 1]); px, py = L_(t*.62-50, g*RNG.uniform(44, 62)*(1.2+t/900)); B(soil(), True).add(tr(rock(RNG.uniform(6, 15), .55), px, py, gz(px, py), rot=RNG.uniform(0, 6)), pick(['#b87a42', '#a4683a', '#c98a50'], .06))
    for i in range(16): px, py = L_(RNG.uniform(-290, -140), RNG.uniform(-26, 26)); B(gloss(), True).add(tr(rock(RNG.uniform(5, 12), .35), px, py, gz(px, py)-1, rot=RNG.uniform(0, 6)), pick(['#3a2a22', '#54382a', '#2f3a34'], .08))
    for i in range(26): t = RNG.uniform(0, TAU); d = RNG.uniform(90, 215); px, py = X0+math.cos(t)*d, Y0+math.sin(t)*d*.8; B(ch).add(tr(prism(Polygon([(math.cos(u)*v_, math.sin(u)*v_) for u, v_ in ((u_, RNG.uniform(5, 13)) for u_ in (.2, 1.5, 2.7, 4, 5.3))]), 0, 2.4, .5), px, py, gz(px, py)+1, rot=t, tilt=('X', RNG.uniform(-.4, .4))), pick(['#d8ccb8', '#d8562c', '#8a8078'], .06))
    tx, ty = X0+172, Y0+98; tienda(tx, ty, 104, 84, -.3, '#e8743a', '#f4ead6', 44, tipo='cob'); fogata(tx-88, ty+18) if 0 else None; caja(tx-74, ty-8, 26, .4); caja(tx-88, ty+20, 22, .9); an, bn = tx+34, ty-94; B(metal(), True).add(tube([(an, bn, gz(an, bn)), (an, bn, gz(an, bn)+86)], 2.4, 7), '#8a8078'); inclina(lambda: (B(metal(), True).add(lathe([(3, 0), (15, 5), (23, 13), (22, 13), (13, 7), (.3, 3)], 24), '#e6dccb'), B(metal(), True).add(tube([(0, 0, 3), (0, 0, 22)], 1.2, 5), '#c0392c')), an, bn, gz(an, bn)+84, .6); sol(an, bn, 10)
def globo():   # globo aerostático desinflándose sobre la duna: gajos de color, barquilla de mimbre volcada, cuerdas y sacos
    seed(802); x, y = GLO; z = gz(x, y); te = mat('globo', .6, noise=.08, nscale=5, bump=.1, bscale=40, ao=.5, trans=.12); CO = ['#c9483b', '#f3e4c4', '#e0a030', '#f3e4c4', '#2f86a0', '#f3e4c4']; a0 = .36; c, q = math.cos(a0), math.sin(a0); L_ = lambda a, b: (x+a*c-b*q, y+a*q+b*c); G = 18; nn, mm = 40, 7
    def ry(t): return 118*math.sin(math.pi*min(1, t*.94+.06)**.82)**.8+(8 if t > .9 else 0)   # de la corona (t=0) a la boca (t=1)
    for k in range(G):   # gajos: tumbado, la mitad de arriba
        V, C2 = [], []
        for i in range(nn):
            t = i/(nn-1); a = -150+t*262; R_ = ry(t)
            for j in range(mm): u = (k+j/(mm-1))/G; b = math.pi*u; ar = 1-.05*abs(math.sin(math.pi*j/(mm-1)))**2+.035; w = math.sin(t*9+k*1.3)*3*t; X, Y = L_(a, -math.cos(b)*R_*ar+w); V.append((X, Y, z+2+math.sin(b)**.75*R_*(.62-.36*t)*(1+.05*math.sin(j/(mm-1)*math.pi))+3*math.sin(t*17+k)*t)); C2.append(lin(CO[k % 6])*(1-.1*math.cos(math.pi*j/(mm-1)*2)*0)*(.86 if .46 < t < .5 or .62 < t < .64 else 1))
        B(te, True).add((np.array(V), [[i*mm+j, i*mm+j+1, (i+1)*mm+j+1, (i+1)*mm+j] for i in range(nn-1) for j in range(mm-1)]), np.array(C2)); B(gold(), True).add(tube([V[i*mm] for i in range(nn)], 1.1, 5), '#d8a13a')
    for k in range(5): X, Y = L_(-40+k*0, 0); 
    solmasa(Polygon([L_(-150+t*262, s_*ry(t)*.92) for s_, T_ in ((1, np.linspace(0, .9, 14)), (-1, np.linspace(.9, 0, 14))) for t in T_]), 34); bx, by = L_(196, 16); bz = gz(bx, by)
    def bar():
        B(wood()).add(prism(rrect(-29, -29, 29, 29, 8).difference(rrect(-23, -23, 23, 23, 6)), 0, 42, 2), '#a9753f'); [B(wood(), True).add(tube([(*p, 0) for p in rrect(-30, -30, 30, 30, 8).exterior.coords], 1.7, 6), '#c08a4e') for _ in (0,)]; [B(wood(), True).add(tube([(p[0], p[1], h) for p in rrect(-30.5, -30.5, 30.5, 30.5, 8).exterior.coords], 1.8, 6), '#c9965a' if k % 2 else '#8a5a2b') for k, h in enumerate(range(3, 40, 5))]; B(cloth(), True).add(tube([(p[0], p[1], 43) for p in rrect(-27, -27, 27, 27, 8).exterior.coords], 4, 9), '#c9483b'); B(wood()).add(prism(rrect(-23, -23, 23, 23, 6), 0, 4, 1), '#7a4d24')
    inclina(bar, bx, by, bz+18, .75); sol(bx, by+6, 34); ma = L_(118, 0)
    for s_ in (-1, -.35, .35, 1): p = L_(112, s_*26); B(cloth(), True).add(tube(cur([(p[0], p[1], z+16), ((p[0]+bx)/2+s_*8, (p[1]+by)/2, z+7), (bx-14, by+s_*22, bz+36)]), 1.3, 5), '#6b4a30')
    for a, b in ((226, 62), (244, 30), (170, 74), (150, -46)): X, Y = L_(a, b); q_ = ball(1, 14); B(cloth(), True).add(tr((q_[0]*np.array([13, 10, 9]), q_[1]), X, Y, gz(X, Y)+6, rot=a), '#c9a978'); B(cloth(), True).add(tr(torus(3, 1.2, 10, 5), X, Y, gz(X, Y)+14), '#7a4d24')
    X, Y = L_(214, -44); B(gloss(), True).add(tube(cur([(X, Y, gz(X, Y)+3), (X+18, Y-12, gz(X, Y)+3), (X+34, Y+4, gz(X, Y)+3)]), 2, 6), '#8a8078'); B(metal(), True).add(tr(lathe([(9, 0), (11, 5), (8, 22), (5, 25)], 16), X, Y, gz(X, Y)), '#c98a2f'); sol(X, Y, 12)
def mosaico():   # mosaico de un palacio olvidado que asoma de la arena: sol, planetas y el gusano dando la vuelta, con teselas que faltan
    seed(803); x, y = MOS; z = gz(x, y)+1; te = mat('tesela', .34, noise=.12, nscale=9, bump=.15, bscale=30, coat=.3, ao=.5); reg = irreg(shapely.affinity.scale(Point(x, y).buffer(1, 40), 184, 138), -26, 10, 31, 34); shapely.prepare(reg); B(stone()).add(prism(reg.buffer(3), z-4, z+1, .6), '#b98d5c')
    AZ = ['#1f5f86', '#2a7599', '#18506f']; TQ = ['#2f9a96', '#3fb0a6', '#2a8a88']; OR = ['#e8b23a', '#f2c552', '#d99a2a']; RO = ['#c4452f', '#d8583c', '#a83a28']; CR = ['#f3e6c8', '#e8d6b0', '#faf0da']; NE = ['#4a2a24', '#3a201c', '#5a342a']
    def tono(px, py):
        d = math.hypot((px-x)/1.32, py-y); a = math.atan2(py-y, (px-x)/1.32); w = 80+9*math.sin(a*5)
        if d < 19: return OR if d > 6 else RO
        if d < 23: return NE
        if d < 40+7*math.cos(a*12): return OR if math.cos(a*12) > 0 else RO
        if d < 52: return CR
        g = (a+2.2) % TAU
        if abs(d-w) < 13*min(1, g/1.1+.12)*(1 if g < 5.55 else 1.25) and g < 5.95: return RO if abs(d-w) > 9*min(1, g/1.1+.12) else (CR if g > 5.7 else OR if int(g*6) % 2 else ('#f7e2b0', '#ffeec4', '#f0d598'))
        if 57 < d < 105:
            for b, r_ in ((.5, 6), (1.7, 4.5), (3.0, 6), (4.3, 4.5), (5.4, 5)):
                if math.hypot(px-x-math.cos(b)*98*1.32*.98, py-y-math.sin(b)*98*.98) < r_*1.5: return CR
            return AZ
        if d < 110: return OR
        if d < 118: return NE if int(a*24) % 2 else CR
        return TQ if int(a*14+d*.12) % 2 else AZ
    for k, ro in enumerate(np.arange(4, 142, 6.2)):
        n = max(6, int(TAU*ro*1.18/6.8))
        for i in range(n):
            a = (i+k*.37)*TAU/n; px, py = x+math.cos(a)*ro*1.32+RNG.uniform(-.5, .5), y+math.sin(a)*ro+RNG.uniform(-.5, .5)
            if not reg.contains(Point(px, py)): continue
            f_ = fnoise(np.array([px]), np.array([py]), .03, 77, 2)[0]
            if f_ > .8 or RNG.random() < .012+max(0, f_)*.05: continue
            B(te).add(tr(cbox(5.9, 5.5, 3, .5), px, py, z+RNG.uniform(-.25, .25), rot=math.atan2(math.sin(a), math.cos(a)*1.32)), pick(tono(px, py), .05))
    for a, b, h, ro in ((-196, -92, 60, True), (196, -86, 96, False), (-190, 104, 34, True), (192, 108, 70, True)): columna(x+a, y+b, h, ro)
    for i in range(30): a = RNG.uniform(0, TAU); px, py = x+math.cos(a)*RNG.uniform(150, 215), y+math.sin(a)*RNG.uniform(118, 160); B(te).add(tr(cbox(6, 6, 3, .5), px, py, gz(px, py)+1, rot=a, tilt=('X', RNG.uniform(-.5, .5))), pick(AZ+OR+CR, .05))
    X, Y = x+66, y+150; B(wood(), True).add(tube([(X-40, Y+4, gz(X, Y)+4), (X+26, Y-8, gz(X, Y)+5)], 2.4, 7), '#a9753f'); [B(leaf(), True).add(tube([(X+26, Y-8, gz(X, Y)+5), (X+46+abs(k)*-1, Y-12+k*4, gz(X, Y)+3)], 1.4, 5, .5), '#d9b35a') for k in range(-3, 4)]   # la escoba de quien lo barre
def excavacion():   # excavación: tres catas escalonadas con cuerdas y estacas, sarcófago a medio sacar, trípode con polea, mesa de hallazgos y toldo
    seed(804); x, y = EXC; z = gz(x, y); so = mat('cata', .95, noise=.3, nscale=4, bump=.7, bscale=14)
    for a, b, w, d in ((-62, -62, 104, 104), (58, -62, 104, 104), (-62, 58, 104, 104)):   # cada cata: marco de tierra apisonada y fondo más oscuro por capas
        for k, col in enumerate(('#c08a52', '#a8703e', '#8a5630')): R_ = sbox(x+a-w/2+k*9, y+b-d/2+k*9, x+a+w/2-k*9, y+b+d/2-k*9); slab(R_, z-1+k*.5, z+2.4+k*.5, col, so, .3); [B(so).add(prism(g, z, z+3+k*.6, .4), mix(lin(col), lin('#4a2a16'), .5)) for g in polys(sbox(x+a-w/2+k*9, y+b-d/2+k*9, x+a+w/2-k*9, y+b-d/2+k*9+5))]
        E_ = [(x+a-w/2, y+b-d/2), (x+a+w/2, y+b-d/2), (x+a+w/2, y+b+d/2), (x+a-w/2, y+b+d/2)]; [B(wood(), True).add(tube([(*p, z-2), (*p, z+17)], 2.4, 7, 1.8), '#8a5a2b') for p in E_]; [B(cloth(), True).add(tube([(*E_[i], z+14), (*E_[(i+1) % 4], z+14)], .9, 5), '#f6efe0') for i in range(4)]; B(cloth(), True).add(tube([(x+a, y+b-d/2, z+13.6), (x+a, y+b+d/2, z+13.6)], .7, 5), '#f6efe0')
    def sar():   # sarcófago pintado
        P = Polygon([(-15, -56), (15, -56), (24, -30), (22, 0), (15, 52), (-15, 52), (-22, 0), (-24, -30)]).buffer(4).buffer(-1); B(gloss()).add(prism(P, 2, 20, 4), '#d99a2a'); B(gloss()).add(prism(P.buffer(-4), 18, 25, 4), '#e8b84a'); [B(gloss()).add(prism(P.buffer(-4.4).intersection(sbox(-30, -8+k*12, 30, -3+k*12)), 24, 26.4+k*.1, .5), ['#1f5f86', '#c4452f'][k % 2]) for k in range(5)]; q_ = ball(1, 18); B(gloss(), True).add(tr((q_[0]*np.array([11, 13, 8]), q_[1]), 0, -38, 23), '#e0a05a'); [slab(sbox(-19+k*6, -54, -15+k*6, -24).intersection(P.buffer(-4)).difference(Point(0, -38).buffer(10.5)), 24, 28, '#1f5f86' if k % 2 else '#f2c552', gloss(), .5) for k in range(7)]; [B(gloss(), True).add(tr(ball(1.7, 8), s_*4, -40, 31), '#2b1c18') for s_ in (-1, 1)]
    grupo(sar, x+58, y-60, z+2, .22); solcaja(x+58, y-60, 44, 112, .22); T_ = [(x+58+math.cos(a)*62, y-62+math.sin(a)*58) for a in (.7, 2.6, 4.7)]
    [B(wood(), True).add(tube([(*p, z), (x+58, y-62, z+108)], 3.6, 8, 2.8), '#9a6a3a') for p in T_]; B(cloth(), True).add(tr(torus(5, 2.4, 14, 7), x+58, y-62, z+104), '#e8d2a6'); [sol(*p, 9) for p in T_]
    [B(gloss(), True).add(tube([(x-62+math.cos(a)*r_, y-58+math.sin(a)*r_, z+7) for a in np.linspace(.4, 5.4, 20)], 3, 7, 1.6), '#f0e4cc') for r_ in (24,)]; q_ = ball(1, 18); B(gloss(), True).add(tr((q_[0]*np.array([13, 9, 7]), q_[1]), x-44, y-46, z+8, rot=.8), '#f0e4cc'); [B(soil(), True).add(tr(ball(2, 8), x-42+k*3, y-49-k*4, z+14), '#3a241a') for k in (0, 1)]; [B(gloss(), True).add(tube([(x-62+math.cos(a)*24, y-58+math.sin(a)*24, z+7), (x-62+math.cos(a)*(33), y-58+math.sin(a)*33, z+4)], 1.4, 5, .6), '#f0e4cc') for a in np.arange(.7, 5.2, .34)]   # osamenta enroscada
    [(B(gloss(), True).add(tr(lathe([(5, 0), (12, 9), (13, 17), (8, 25), (5, 29), (7.4, 33), (5.4, 33), (3.4, 28), (.3, 24)], 24), x-86+k*25, y+44+(k % 2)*24, z+3), c), B(gold(), True).add(tr(torus(12.8, 1.2, 26, 6), x-86+k*25, y+44+(k % 2)*24, z+18), '#2f6f9a'), [B(gloss(), True).add(tube(cur([(x-86+k*25+q*6, y+44+(k % 2)*24, z+32), (x-86+k*25+q*14, y+44+(k % 2)*24, z+30), (x-86+k*25+q*12, y+44+(k % 2)*24, z+21)]), 1.6, 6), c) for q in (-1, 1)]) for k, c in enumerate(('#b8623c', '#cf8a55', '#a5532f'))]; [B(gloss()).add(tr(prism(Polygon([(-6, -3), (4, -6), (7, 4), (-3, 6)]), 0, 2, .5), x-96+RNG.uniform(0, 70), y+88+RNG.uniform(-6, 8), z+3, rot=k), '#b8623c') for k in range(6)]; sol(x-62, y+56, 28)
    MX, MY = x+62, y+62; tienda(MX, MY, 116, 92, .06, '#f3e4c4', '#2f86a0', 48, tipo='cob'); B(wood()).add(tr(cbox(84, 34, 20, 2), x+66, y+132, z-1), '#8a5a2b'); B(wood()).add(tr(cbox(90, 40, 4, 1.4), x+66, y+132, z+19), '#a9753f'); solcaja(x+66, y+132, 90, 40); B(cloth()).add(tr(cbox(34, 24, .8, .2), x+48, y+131, z+23.4, rot=.15), '#f4ead0'); [B(gold(), True).add(tr(torus(6-k, 1.4, 16, 6), x+78+k*14, y+126+k*7, z+24.4), '#e8b84a') for k in range(2)]; B(gloss(), True).add(tr(lathe([(4, 0), (6, 6), (3, 12), (4, 15)], 14), x+100, y+124, z+23), '#2f7f9c')
    for a, b in ((-140, 130), (-116, 140), (-128, 112)): B(soil(), True).add(tr(rock(RNG.uniform(20, 30), .5), x+a, y+b, gz(x+a, y+b)-3), '#b87a42')
    sol(x-128, y+128, 32); B(metal()).add(tr(cbox(17, 22, 2, .6), x-96, y+124, z+12, rot=.7, tilt=('X', .5)), '#9aa0a8'); B(wood(), True).add(tube([(x-90, y+118, z+14), (x-58, y+92, z+26)], 2, 7), '#a9753f')
def salinas():   # salinas: balsas de colores separadas por muretes de sal, pilas blancas, rastrillo y una carretilla
    seed(805); x, y = SAL; z = gz(x, y)+7; sa = mat('sal', .8, noise=.06, nscale=8, bump=.5, bscale=40, ao=.45, trans=.1); T_ = [('sal1', '#d8587a', '#f6a8b4'), ('sal2', '#1f8f9a', '#8fe4da'), ('sal3', '#e08a3a', '#ffd28a'), ('sal4', '#c04a8a', '#f7b2d2'), ('sal5', '#4fae9a', '#c8f4e0'), ('sal6', '#e8a0a0', '#fff0ea')]; k = 0; TODO = []
    for i in range(4):
        for j in range(3):
            if (i, j) == (3, 0): continue
            q_ = irreg(sbox(x-216+i*106, y-140+j*92, x-216+i*106+94, y-140+j*92+80).buffer(-10).buffer(10), -5, 4, 200+i*7+j, 20); TODO.append(q_); n_, a, b = T_[(i*2+j*3+(i*j) % 2) % 6]; slab(q_.buffer(9).difference(q_.buffer(-1)), z-4, z+8+(k % 4)*.3, '#f4eee6', sa, 3); pool(q_, z+3, water(n_, a, b, '#ffffff', scale=2.6, wave=.16), 9, 4); k += 1
            for t in np.arange(0, 1, .034): p = q_.exterior.interpolate(t+RNG.uniform(0, .02), normalized=True); B(sa, True).add(tr(rock(RNG.uniform(3, 7.5), .6), p.x+RNG.uniform(-3, 3), p.y+RNG.uniform(-3, 3), z+6), pick(['#ffffff', '#f6ece6', '#fbe4e2'], .02))
    X, Y = x+152, y-108
    for a, b, r_, h in ((0, 0, 34, 40), (42, 18, 25, 28), (-32, 30, 22, 25)): B(sa, True).add(tr(lathe([(r_*1.12, -2), (r_, 3), (r_*.5, h*.62), (.4, h)], 26), X+a, Y+b, z), '#fffaf4'); sol(X+a, Y+b, r_*.85); [B(sa, True).add(tr(rock(RNG.uniform(2, 5), .6), X+a+math.cos(t)*r_*1.15, Y+b+math.sin(t)*r_*1.15, z+1), '#ffffff') for t in np.arange(0, 6.2, .7)]
    B(wood(), True).add(tube([(x-20, y-36, z+14), (x+60, y-64, z+20)], 2.2, 7), '#a9753f'); B(wood()).add(tr(cbox(6, 44, 5, 1), x-22, y-35, z+10, rot=-.33), '#8a5a2b')
    def carr(): B(wood()).add(prism(Polygon([(-24, -18), (24, -22), (24, 22), (-24, 18)]).difference(Polygon([(-20, -14), (20, -18), (20, 18), (-20, 14)])), 14, 30, 1.6), '#8a5a2b'); B(sa, True).add(tr((ball(1, 20)[0]*np.array([19, 15, 12]), ball(1, 20)[1]), 0, 0, 24), '#fffaf4'); [B(wood(), True).add(tube([(-22, s_*15, 18), (-60, s_*17, 16)], 2.4, 7), '#a9753f') for s_ in (-1, 1)]; B(wood(), True).add(tr(tr(torus(11, 3, 20, 8), 0, 0, 0, tilt=('X', math.pi/2)), 32, 0, 11), '#6b4426')
    grupo(carr, x+226, y-8, gz(x+226, y-8), 1.1); sol(x+226, y-8, 28); [pot(x+214+a, y+66+b, 12, z=gz(x+214, y+66), clay='#cf8a55') for a, b in ((0, 0), (20, 14))]; sol(x+224, y+73, 24)
def observatorio():   # observatorio al aire libre: losa con el cielo grabado, gnomon, esfera armilar de latón y catalejo gigante
    seed(806); x, y = OBS; z = gz(x, y); st = mat('caliza', .88); slab(circle(x, y, 160, 80), z-5, z+4, '#b98d5c', st, 3); [ringstones(x, y, a, b, n, z+2, 4, PI, off=o) for a, b, n, o in ((122, 156, 34, 0), (0.1, 50, 10, .3))]; slab(circle(x, y, 121, 80).difference(circle(x, y, 51, 60)), z+3, z+6, '#1f4f74', az_(), .4)
    for r_ in (52, 74, 97, 120): slab(circle(x, y, r_+1.4, 80).difference(circle(x, y, r_-1.4, 80)), z+5, z+7.4, '#e8b84a', gold(), .3)
    for i in range(46): a, d = RNG.uniform(0, TAU), RNG.uniform(57, 116); B(gold()).add(tr(prism(star(0, 0, *((5, 2, 5) if i % 5 == 0 else (2.6, 1.1, 4))), 0, 1.2, .2), x+math.cos(a)*d, y+math.sin(a)*d, z+6, rot=a), '#ffd98a')
    for i in range(12): a = i*TAU/12; B(gold()).add(prism(LineString([(x+math.cos(a)*52, y+math.sin(a)*52), (x+math.cos(a)*120, y+math.sin(a)*120)]).buffer(.9), z+5.4, z+7, .2), '#e8b84a')
    for i in range(12): a = i*TAU/12+TAU/24; B(st).add(tr(cbox(16, 22, 24+i % 3*8, 3), x+math.cos(a)*140, y+math.sin(a)*140, z+5, rot=a), pick(PI, .05)); B(az_()).add(tr(cbox(9, 13, 2, .4), x+math.cos(a)*140, y+math.sin(a)*140, z+29+i % 3*8, rot=a), '#2f86a0'); sol(x+math.cos(a)*140, y+math.sin(a)*140, 14)
    B(st, True).add(tr(lathe([(30, 0), (27, 6), (13, 10), (11, 22), (18, 28), (18, 32)], 28), x, y, z+5), '#d8bd92'); Zc = z+78
    for r_, ti, ro, w in ((42, 0, 0, 3), (42, math.pi/2, .5, 2.6), (42, math.pi/2, 2.07, 2.6), (36, .41, 0, 3.4), (30, 1.1, 1.2, 2.2)): B(gold(), True).add(tr(torus(r_, w, 50, 8), x, y, Zc, rot=ro, tilt=('X', ti)), '#e8b84a' if w > 2.4 else '#c98a2f')
    B(gloss(), True).add(tr(ball(9, 20), x, y, Zc), '#c4452f'); B(gold(), True).add(tube([(x-32, y-34, Zc-26), (x+32, y+34, Zc+26)], 1.5, 7), '#f2c552'); B(gloss(), True).add(tr(ball(4, 12), x+26, y-22, Zc+6), '#3fb0a6'); sol(x, y, 32)
    def cat(): B(wood(), True).add(tr(tr(lathe([(10, 0), (10, 40), (13, 41), (13, 86), (17, 88), (17, 122), (14, 122), (14, 100)], 24), 0, 0, 0, tilt=('Y', 1.25)), -40, 0, 34), '#8a4a2a'); [B(gold(), True).add(tr(tr(torus(r_, 2.2, 24, 7), 0, 0, 0, tilt=('Y', 1.25)), -40+math.sin(1.25)*h, 0, 34+math.cos(1.25)*h), '#e8b84a') for r_, h in ((11, 2), (13.4, 42), (17.4, 89), (17.4, 121))]; [B(wood(), True).add(tube([(10+math.cos(a)*32, math.sin(a)*32, 0), (10, 0, 44)], 3, 8), '#6b4426') for a in (.5, 2.6, 4.7)]
    grupo(cat, x+96, y+104, z+4, -.7); sol(x+106, y+97, 30); mx, my = x-108, y+112; B(wood()).add(tr(cbox(66, 40, 24, 3), mx, my, z+3, rot=.5), '#8a5a2b'); B(cloth()).add(tr(cbox(50, 30, 1, .2), mx, my, z+27, rot=.62), '#f4ead0'); [B(cloth()).add(tr(torus(k*5+4, .5, 24, 4), mx, my, z+28.4), '#2f6f9a') for k in range(2)]; B(wood(), True).add(tube([(mx-20, my-20, z+30), (mx+14, my-13, z+30)], 3, 8), '#e2caa2'); solcaja(mx, my, 66, 40, .5)
def rocio():   # torres de rocío: velas de malla que beben la niebla, canalillos y huertos en cuadros con sandías y agaves
    seed(807); x, y = ROC; z = gz(x, y)+5; me = mat('malla_r', .5, noise=.05, nscale=6, ao=.3, trans=.6)
    for a, b, ro in ((-118, -92, .2), (22, -122, -.1), (142, -46, .5)):
        X, Y = x+a, y+b; Z = gz(X, Y); B(stone(), True).add(tr(lathe([(38, -3), (38, 12), (33, 15), (30, 15), (30, 9), (.3, 9)], 34), X, Y, Z), '#cfae7e'); pool(circle(X, Y, 30), Z+10, water('fte', '#1b7f8f', '#7fe0dc', '#ffffff', scale=2.2), 9, 3); sol(X, Y, 38)
        [B(metal(), True).add(tube([(X+math.cos(ro+i*TAU/6)*33, Y+math.sin(ro+i*TAU/6)*33, Z+12), (X+math.cos(ro+i*TAU/6+.5)*20, Y+math.sin(ro+i*TAU/6+.5)*20, Z+80), (X+math.cos(ro+i*TAU/6+1)*30, Y+math.sin(ro+i*TAU/6+1)*30, Z+128)], 2.4, 7), '#c98a2f') for i in range(6)]
        for i in range(6):   # paños retorcidos
            V = [(X+math.cos(ro+i*TAU/6+t+u*TAU/6*.86)*(33-26*math.sin(t*3.0)*.5), Y+math.sin(ro+i*TAU/6+t+u*TAU/6*.86)*(33-26*math.sin(t*3.0)*.5), Z+14+t*112) for t in np.linspace(0, 1, 9) for u in np.linspace(0, 1, 6)]; B(me, True).add((np.array(V), [[k*6+j, k*6+j+1, (k+1)*6+j+1, (k+1)*6+j] for k in range(8) for j in range(5)]), ['#f3e4c4', '#e8743a', '#f3e4c4', '#2f9a96', '#f3e4c4', '#e0a030'][i])
        B(gold(), True).add(tr(torus(30, 2.2, 36, 7), X, Y, Z+128), '#e8b84a')
    CAN = [[(x-118, y-54), (x-118, y+16)], [(x+22, y-84), (x+22, y+16)], [(x+142, y-8), (x+142, y+16)], [(x-128, y+18), (x+152, y+18)]]; g = unary_union([LineString(p).buffer(7, cap_style=2) for p in CAN]); slab(g.buffer(5).difference(g), z-3, z+7, '#cfae7e', mat('caliza', .88), 1.6); pool(g, z+3, water('fte'), 6, 3)
    for i in range(4):
        X, Y = x-124+i*82, y+82; R_ = sbox(X-34, Y-48, X+34, Y+48); slab(R_.buffer(5).difference(R_), z-3, z+9, '#a9753f', wood(), 1.6); slab(R_, z-3, z+4, '#5a3a24', soil(), .4)
        for a in (-20, 0, 20):
            for b in (-36, -12, 12, 36):
                px, py = X+a+RNG.uniform(-3, 3), Y+b+RNG.uniform(-3, 3)
                if i == 0: [B(leaf(), True).add(tube([(px, py, z+4), (px+math.cos(t)*9, py+math.sin(t)*9, z+13), (px+math.cos(t)*14, py+math.sin(t)*14, z+11)], 2.6, 6, .5), pick(['#5fa88a', '#79bd9a'], .05)) for t in np.arange(0, 6.2, .9)]
                elif i == 1 and (a+b) % 3 != 1: q_ = ball(1, 20); an = np.arctan2(q_[0][:, 1], q_[0][:, 0]); B(gloss(), True).add(tr((q_[0]*np.array([9.5, 8, 7.4]), q_[1]), px, py, z+10), np.where((np.sin(an*7) > .2)[:, None], lin('#2f6f34'), lin('#7ab84f'))); matas(px+NR.normal(0, 8, 2), py+NR.normal(0, 7, 2), 8, ['#4f8a3a', '#6aa048'], None, k=7, alto=.8)
                elif i == 2: matas(np.array([px]), np.array([py]), 12, ['#4f8a3a', '#7ab04f'], ['#e0305a', '#ffc23a'], k=9, kp=4, alto=1.4)
                else: [B(leaf(), True).add(tr((ball(1, 10)[0]*np.array([8, 5, 2.4]), ball(1, 10)[1]), px+math.cos(t)*5, py+math.sin(t)*5, z+8, rot=t), pick(['#8a4fa0', '#6a9a48', '#5f8a3a'], .06)) for t in np.arange(0, 6.2, 1.05)]
    [pot(x-170+a, y+34+b, r_, z=gz(x-170, y+34), clay=c) for a, b, r_, c in ((0, 0, 13, '#b8623c'), (-6, 30, 10, '#cf8a55'))]; sol(x-172, y+46, 22); barril(x+196, y+60, 15); caja(x+200, y+96, 26, .3)
def rincones(): nave(); globo(); mosaico(); excavacion(); salinas(); observatorio(); rocio()
def plantas():
    pr = unary_union([Point(x, y).buffer(r*.86) for x, y, r in SITIOS]+[shapely.affinity.scale(Point(x, y).buffer(1), a+46, b+46) for x, y, a, b in MES]+[L.buffer(60) for L in CAL.values()]); reg = sbox(50, 50, 3150, 3150).difference(pr)
    for i, (x, y) in enumerate(dispersa(reg, 74, 118, 4)):
        k = RNG.random(); z = gz(x, y)
        if k < .34: cactus(x, y, RNG.uniform(.8, 1.25))
        elif k < .52: chumbera(x, y)
        elif k < .74: rocas([(x, y, RNG.uniform(16, 32)), (x+34, y+14, RNG.uniform(9, 15)), (x-22, y+24, RNG.uniform(6, 11))], ROCA)
        elif k < .9: matas(x+NR.normal(0, 17, 7), y+NR.normal(0, 13, 7), RNG.uniform(13, 20), ['#a98f4a', '#c9b06a', '#8a7a3a'], k=13, alto=1.5)
        else: B(wood(), True).add(tube([(x, y, z-3), (x+8, y-14, z+26), (x-6, y-32, z+44)], 8, 9, 2.4), '#8a6a48'); [B(wood(), True).add(tube([(x+8, y-14, z+26), (x+8+math.cos(a)*36, y-14+math.sin(a)*32, z+44)], 4, 7, .8), '#9a7a55') for a in (-.4, 1.1, 3.4)]; sol(x, y, 10)
    pr2 = unary_union([Point(x, y).buffer(r*(.55 if i < 10 else .86)) for i, (x, y, r) in enumerate(SITIOS)]+[L.buffer(44) for L in CAL.values()])
    for x, y in dispersa(sbox(30, 30, 3170, 3170).difference(pr2), 210, 56, 6): (matas(x+NR.normal(0, 9, 4), y+NR.normal(0, 7, 4), RNG.uniform(8, 14), ['#a98f4a', '#c9b06a', '#8a9a4a'], k=11, alto=1.3) if RNG.random() < .5 else [B(stone()).add(tr(rock(s := RNG.uniform(3, 8), .7), px := x+RNG.uniform(-16, 16), py := y+RNG.uniform(-12, 12), gz(px, py)+s*.2), pick(ROCA)) for _ in range(4)])
def cactus(x, y, k):   # saguaro: tronco acanalado y brazos, con flores en las puntas
    z = gz(x, y); g = '#4f8a45'
    def col(P_, r):
        B(gloss(), True).add(tube(P_, r, 16, r*.86), g); [B(leaf(), True).add(tube([(a+math.cos(t)*r*.95, b+math.sin(t)*r*.95, c) for a, b, c in P_], r*.17, 5), '#86b860') for t in np.linspace(0, TAU, 9)[:-1]]; q = P_[-1]; B(gloss(), True).add(tr(ball(r*.92, 16), *q), '#5f9a50'); [flower(q[0]+math.cos(t)*r*.5, q[1]+math.sin(t)*r*.5, q[2]+r*.8, r*.42, '#ff6fa0') for t in (.4, 2.4, 4.4)]
    col([(x, y, z-4), (x, y, z+62*k)], 13*k)
    for a in ([.3, 3.5] if RNG.random() < .7 else [2.2]): h = RNG.uniform(.35, .6); col([(x+math.cos(a)*10*k, y+math.sin(a)*10*k, z+62*k*h), (x+math.cos(a)*29*k, y+math.sin(a)*29*k, z+62*k*h+4), (x+math.cos(a)*33*k, y+math.sin(a)*33*k, z+62*k*h+26*k)], 8*k)
    sol(x, y, 15*k)
def chumbera(x, y):
    z = gz(x, y)
    for i in range(9): a = RNG.uniform(0, TAU); d = RNG.uniform(3, 23); s = RNG.uniform(9, 14); q = ball(1, 18); px, py, pz = x+math.cos(a)*d, y+math.sin(a)*d*.8, z+RNG.uniform(6, 26); B(gloss(), True).add(tr(tr((q[0]*np.array([s, s*.38, s*1.15]), q[1]), 0, 0, 0, tilt=('X', RNG.uniform(-.7, .7))), px, py, pz, rot=a), pick(['#5a9a50', '#4a8a48', '#74ae5a'])); [B(gloss(), True).add(tr(ball(2.6, 8), px+math.cos(t)*s*.6, py+math.sin(t)*s*.3, pz+s), '#e0305a') for t in (.5, 2.8)]
    sol(x, y, 20)
def suelo_():
    CAM = unary_union(M.CAM); shapely.prepare(CAM); g = oasis.g; shapely.prepare(g)
    def cf(X, Y, Z):
        n1, n2, n3 = fnoise(X, Y, .003, 1), fnoise(X, Y, .02, 2), fnoise(X, Y, .09, 3, 2); d = duna(X, Y)*llano(X, Y); t = np.clip(.42+.3*n1+.34*d+.1*n2+.07*rizo(X, Y), 0, 1); c = ramp(t, [(0, '#a9652f'), (.4, '#cc8a48'), (.75, '#e2a962'), (1, '#f2c98a')])*(1+.05*n3[..., None])
        k = (1-sm((shapely.distance(g, shapely.points(X, Y))+n2*26)/62))[..., None]; c = c*(1-k)+ramp(np.clip(.5+.5*n2, 0, 1), [(0, '#4f7a34'), (1, '#86a848')])*k*.9+c*k*.1
        q = (1-sm((np.hypot((X-COS[0])/1.25, Y-COS[1])+n2*60+n1*50-110)/170))[..., None]*.75; c = c*(1-q)+lin('#d8601f')*(1+.3*n3[..., None])*q
        m = (1-sm((np.hypot(X-MAD[0], Y-MAD[1])-60)/150))[..., None]*.55; c = c*(1-m)+lin('#7a3f22')*m; p = (1-sm((np.hypot(X-C[0], Y-C[1])+n2*40-330)/160))[..., None]*.45; return c*(1-p)+lin('#c99a68')*p
    suelo(cf, 4, mat('arena', .94, noise=.07, nscale=6, bump=.22, bscale=70, ao=.25)); Q = g.buffer(-4); briznas(g.buffer(48).difference(Q), .06, ('#4f8a3a', '#9cc458', '#3f7030'))
# ---------------------------------------------------------------- piezas
def elip(x, y, z, a, b, c, col, m=None, rot=0): q = ball(1, 24); B(m or mat('pelo', .85), True).add(tr((q[0]*np.array([a, b, c]), q[1]), x, y, z, rot=rot), col)
def hojapalma(cx, cy, R, sd):   # palmera desde arriba: dos coronas de hojas arqueadas con sus foliolos
    seed(sd)
    for ring, (n, L, z0) in enumerate([(11, R, 40), (8, R*.72, 58)]):
        for i in range(n):
            a = (i+.5*ring)*TAU/n+RNG.uniform(-.12, .12); L_ = L*RNG.uniform(.88, 1.06); cv = RNG.uniform(-.25, .25); pt = lambda t: (cx+math.cos(a+cv*t)*L_*t, cy+math.sin(a+cv*t)*L_*t, z0+34*math.sin(t*2.2)-34*t*t); B(leaf(), True).add(tube([pt(t) for t in np.linspace(0, 1, 9)], 2.2, 6, .6), '#a8c060'); col = RNG.choice(['#2f7a3a', '#3f8f42', '#57a548'])
            for j in range(26):
                t = .1+.9*j/26; p = pt(t); w = L_*.27*math.sin(min(1, t*1.25+.12)*math.pi*.9)+5
                for s in (-1, 1): b = a+cv*t+s*(1.05-.45*t); e = (p[0]+math.cos(b)*w, p[1]+math.sin(b)*w, p[2]-7); u = (math.cos(b+1.57)*2.3, math.sin(b+1.57)*2.3); mm = ((p[0]+e[0])/2, (p[1]+e[1])/2, p[2]); B(leaf(), True).add((np.array([p, (mm[0]+u[0], mm[1]+u[1], mm[2]), e, (mm[0]-u[0], mm[1]-u[1], mm[2])]), [[0, 1, 2, 3]] if True else []), jit(mix(col, '#c4dc7a', .35*t), .1))
    for i in range(6): a = i*TAU/6; B(gloss(), True).add(tr(ball(6.4, 12), cx+math.cos(a)*9, cy+math.sin(a)*9, 58), pick(['#7a4a24', '#8f5a2c']))
def camello():
    c = '#c99a5e'; elip(0, 0, 22, 24, 11, 11, c); elip(1, 0, 34, 10, 8, 9, '#b98a50'); [elip(q, s*7, 9, 2.8, 2.6, 10, '#b98a50') for q in (-15, 14) for s in (-1, 1)]; B(mat('pelo', .85), True).add(tubo([(20, 0, 24), (30, 0, 26), (36, 0, 38)], 5.4, 12, 4), c); elip(42, 0, 41, 8, 5, 4.6, '#d8ac72'); elip(49, 0, 39.5, 3, 3.4, 3, '#a87a48'); [elip(38, q*5, 44, 2, 2.4, 1.6, c) for q in (-1, 1)]; [B(gloss(), True).add(tr(ball(1.2, 8), 44, q*3.8, 44), '#1a120c') for q in (-1, 1)]; elip(-25, 0, 24, 4, 1.8, 1.8, '#8a6238')
    B(cloth()).add(tr(cbox(22, 27, 3, 1), 1, 0, 30), '#a8323a'); B(cloth()).add(tr(cbox(16, 27.4, 3.4, 1), 1, 0, 30), '#e0a030'); elip(1, 0, 36, 8, 7, 7, '#c9483b', cloth()); [B(wood()).add(tr(cbox(16, 8, 11, 2), 1, q*15, 20), '#8a5a2b') for q in (-1, 1)]
def lagarto(): c = '#e07a3a'; elip(0, 0, 5, 12, 6, 4.6, c); elip(13, 0, 5.6, 6.4, 4.8, 3.8, '#f09a55'); B(gloss(), True).add(tubo([(-10, 0, 5), (-22, 4, 4), (-33, -2, 3), (-42, 3, 2)], 4, 10, .5), c); [B(gloss(), True).add(tubo([(q, s*5, 5), (q+3, s*12, 3), (q+7, s*14, 1)], 1.7, 6), '#c9622c') for q in (-7, 7) for s in (-1, 1)]; [elip(q, 0, 9.4, 2, 1.6, 2, '#ffd35c', gloss()) for q in (-7, -2, 3, 8)]; [B(gloss(), True).add(tr(ball(1.4, 8), 15.5, q*3.4, 8), '#1a120c') for q in (-1, 1)]
def escorpion():
    c = '#5a2f3a'; [elip(-6+i*4.6, 0, 5, 4.2, 6.4-abs(i-2)*.7, 3.8, c, gloss()) for i in range(5)]; [B(gloss(), True).add(tubo([(-6+i*5, s*5, 4), (-7+i*5, s*12, 7), (-9+i*5, s*17, 1)], 1.2, 6), '#7a4450') for i in range(4) for s in (-1, 1)]
    for s in (-1, 1): B(gloss(), True).add(tubo([(13, s*4, 5), (20, s*12, 5), (28, s*10, 5)], 2.2, 8), c); elip(31, s*9, 5, 6, 4, 3, '#7a4450', gloss()); B(gloss(), True).add(tubo([(34, s*11, 5), (41, s*7, 5)], 1.6, 6, .4), c)
    P_ = [(-9, 0, 6), (-18, 0, 12), (-22, 0, 22), (-17, 0, 31), (-8, 0, 34)]; B(gloss(), True).add(tube(P_, 3.2, 10, 2.4), c); B(gloss(), True).add(tubo([(-8, 0, 34), (0, 0, 32), (4, 0, 27)], 2.8, 8, .3), '#ff8a3a')
def nomada(c1, c2, tur):   # nómada con túnica, capa al viento y turbante, visto desde arriba
    B(cloth(), True).add(lathe([(12, 0), (10, 11), (6.6, 23), (4, 26)], 24), c1); B(cloth(), True).add(tr(lathe([(14, 0), (9, 13), (4.6, 20)], 24, False), -3.4, 0, 6), c2); [B(cloth(), True).add(tubo([(1, q*8, 19), (8, q*10, 14), (13, q*6, 13)], 3, 9, 2.4), c1) for q in (-1, 1)]; [elip(14.4, q*5.4, 13, 2.2, 2.2, 2, '#a8683f') for q in (-1, 1)]; elip(2, 0, 28, 6.6, 6.2, 6, '#a8683f'); [B(cloth(), True).add(tr(torus(6.4-i*1.1, 2.7, 26, 8), 0, 0, 31+i*2.4), tur if i % 2 == 0 else jit(tur, .12)) for i in range(4)]; elip(0, 0, 39, 3.6, 3.6, 2.6, tur, cloth()); B(gold(), True).add(tr(ball(1.8, 10), 5.6, 0, 36), '#ffcf5a')
def buitre(): c = '#5b4632'; elip(0, 0, 10, 12, 7, 6, c); [elip(-1.5, q*15, 9.6, 8, 13, 2.2, '#4f3b2a') for q in (-1, 1)]; [elip(-3.5, q*33, 9.4, 7, 12, 1.8, '#463425') for q in (-1, 1)]; [B(cloth(), True).add(tubo([(1, q*6, 11), (5, q*24, 13), (-4, q*46, 11)], 6.4, 10, 3), '#6b5440') for q in (-1, 1)]; [B(cloth(), True).add(tubo([(-1-i*1.2, q*(30+i*4.4), 11), (-15-i, q*(32+i*6), 9)], 2.6, 6, .7), '#3f3022') for i in range(5) for q in (-1, 1)]; [B(cloth(), True).add(tubo([(-9, q*2.4, 10), (-23, q*6, 9)], 3, 7, 1), '#3f3022') for q in (-1, 0, 1)]; elip(12, 0, 12, 4.6, 5.6, 4, '#e8dcc4'); elip(17, 0, 13, 4.4, 3.4, 3.2, '#e0a08a'); B(gloss(), True).add(tubo([(20, 0, 13), (25, 0, 11)], 1.6, 6, .5), '#e8b84a')
def piezas(out):
    hojapalma(130, 130, 100, 11); hojapalma(390, 130, 100, 29)
    for i, (f, k) in enumerate([(camello, 1.15), (lagarto, 1.5), (escorpion, 1.7), (lambda: nomada('#c9483b', '#8a2a2a', '#f3e4c4'), 2.3), (lambda: nomada('#2f6f9a', '#1f4a6b', '#e0a030'), 2.3), (lambda: nomada('#f3e4c4', '#c9a066', '#7a4fa8'), 2.3), (buitre, 1.25)]): seed(700+i); grupo(f, 585+(i % 3)*130-(20 if i == 0 else 0), 65+(i//3)*130, 0, 0, k)
    shoot(out, 0, 0, 1040, 520, 1.4, 40, alpha=True)
if __name__ == '__main__': correr('desierto', [vias, pueblo, piramide, coloso, oasis, gusano, cosechadora, huesos, mesas, ruinas, pozo_, esquife, rincones, plantas, suelo_], {'piezas': piezas})
