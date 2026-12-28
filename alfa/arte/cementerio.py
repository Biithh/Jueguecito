"""Pueblo de Halloween (3200×3200): plaza de la calabaza con su fuente de poción, calle de casas torcidas, camposanto con capilla, mansión encantada, circo fantasma,
laberinto de maíz con una calabaza gigante, ciénaga con la choza de la bruja y colina en espiral. Diseño propio. python cementerio.py salida.png [escala] [muestras] [caja] · … piezas"""
from ooo import angel, fosa, vela, espantapajaros, calabaza_
from mapa import *
C = (1600, 1640); CIR = (560, 1720); CEM = (2380, 640); MAN = (2660, 1760); ESP = (700, 640); MAI = (860, 2700); FER = (2930, 2480); CIE = (2300, 2700)
SITIOS = [(*C, 440), (*CIR, 380), (*CEM, 470), (*MAN, 430), (*ESP, 330), (*MAI, 440), (*CIE, 420), (*FER, 350)]
BAR = (1450, 2760); RIT = (1560, 470); BAN = (1070, 350); LAB = (2965, 1010); REL = (2985, 300); VID = (270, 1010); CAB = (250, 2350)   # rincones: barco fantasma, círculo, banquete, laboratorio, reloj caído, vidente y calabazar
SITIOS += [(*BAR, 262), (*RIT, 232), (*BAN, 285), (*LAB, 200), (*REL, 222), (*VID, 214), (*CAB, 235)]
def hf(X, Y):
    k = np.ones(np.shape(X))
    for x, y, r in SITIOS: k = np.minimum(k, .12+.88*sm((np.hypot(X-x, Y-y)-r*.85)/(r*.4)))
    return (16*fnoise(X, Y, .0035, 41, 3)+3*fnoise(X, Y, .02, 42, 3))*k
mundo(3200, hf); M.sol = dict(sun=2.95, elev=42, az=-128, warm=(.74, .8, 1), sky=(.5, .42, .85), skyk=.95, soft=3)
PI = ['#6b6480', '#5f5874', '#78708d', '#554e69']; TEJ = [('#4a3a78', '#3f3168', '#574690', '#35285a'), ('#2f5a66', '#274d58', '#3a6b78', '#20424c'), ('#7a3348', '#6a2a3d', '#8b3f56', '#5a2233'), ('#5b4a2f', '#4d3e27', '#6b5838', '#40331f')]; MU = ['#a88f9e', '#8fa39a', '#b39a7c', '#9088ad']
NAR = ('#7a2c0c', '#c2531a', '#ee8a2a', '#ffc25a'); MOR = ('#2f1b4a', '#5a357f', '#8a5ab5', '#c89ae8')
CAL = {k: suave(LineString(v)) for k, v in dict(o=[(1330, 1690), (1180, 1740), (1020, 1700), (900, 1716), (760, 1690)], e=[(1870, 1640), (2060, 1700), (2220, 1680), (2380, 1760)], ne=[(1760, 1420), (1880, 1240), (2060, 1160), (2300, 1130), (2380, 1010)], no=[(1440, 1420), (1330, 1240), (1160, 1100), (1010, 980), (880, 890), (704, 852)], s=[(1600, 1900), (1560, 2100), (1380, 2240), (1160, 2300), (960, 2380), (870, 2470)], se=[(1620, 2060), (1760, 2260), (1900, 2420), (2000, 2516), (2072, 2556)], n=[(1596, 1400), (1612, 1190), (1560, 930), (1562, 668)], ban=[(1566, 800), (1420, 690), (1330, 560), (1240, 430)], vid=[(660, 916), (540, 960), (400, 1000)], f=[(1790, 1810), (1960, 1990), (2150, 2130), (2420, 2210), (2640, 2230), (2770, 2330)]).items()}
def calabaza(x, y, r, cara=False, rot=0, luzon=True, z=None, inc=None):   # gajos marcados, rabo retorcido y, si toca, cara tallada con la luz dentro (mirando a +y)
    z = gz(x, y) if z is None else z; n = 60; g = ball(r, n); a = np.arctan2(g[0][:, 1], g[0][:, 0]); w = 1+.09*np.abs(np.sin(a*5))**.7; V = g[0]*np.c_[w, w, np.full(len(a), .84)]; V[:, 2] -= r*.16*np.exp(-(np.hypot(V[:, 0], V[:, 1])/(r*.3))**2)*(V[:, 2] > 0)
    inc = (.62 if cara else 0) if inc is None else inc; ci, si = math.cos(inc), math.sin(inc); vo = lambda P_: np.stack([P_[:, 0], P_[:, 1]*ci-P_[:, 2]*si, P_[:, 1]*si+P_[:, 2]*ci], 1)   # la tallada se recuesta para que se le vea la cara desde arriba
    V = vo(V); cr, sr = math.cos(rot), math.sin(rot); tallo = [(x+q[0]*cr-q[1]*sr, y+q[0]*sr+q[1]*cr, z+r*.72+q[2]) for q in vo(np.array([(0, 0, r*.6), (r*.1, -r*.05, r*.88), (r*.34, -r*.16, r)]))]
    B(gloss(), True).add(tr((V, g[1]), x, y, z+r*.72, rot=rot), pick(['#e8761c', '#f0862a', '#d9641a'], .06)); B(leaf(), True).add(tubo(tallo, r*.13, 9, r*.07), '#4f6b2c')
    if cara:
        def pega(P_): V = []; [V.append((px*r, math.sqrt(max(.02, 1-(px/1.08)**2-((pz)/.86)**2))*r*1.07, pz*r)) for px, pz in P_]; B(glow(2.2)).add(tr((vo(np.array(V)), [list(range(len(V)))]), x, y, z+r*.72, rot=rot), '#ffb42e')
        pega([(-.5, .5), (-.14, .4), (-.36, .74)][::-1]); pega([(.5, .5), (.14, .4), (.36, .74)]); pega([(-.62, .16), (-.36, .02), (-.24, .14), (-.06, -.04), (.08, .12), (.26, -.02), (.4, .12), (.62, .16), (.3, -.24), (-.3, -.24)][::-1])
        if luzon: lamp(x-math.sin(rot)*r*1.7, y+math.cos(rot)*r*1.7, z+r*.9, '#ff9a3a', min(9, r*.16), 5); luz(x, y+r*.8, max(80, r*3), '255,150,60', .3)
    if r > 9: sol(x, y, r*1.02)
def empedrado(): [camino(CAL[k], 78 if k in 'oe' else 66, PI, 4, z=2, Lx=30, falta=.12, borde=None, kk=.09) for k in CAL]
def farol(x, y): z = gz(x, y); B(metal(), True).add(tubo([(x, y, z), (x+2, y, z+44), (x+8, y+6, z+58), (x+17, y+12, z+54), (x+16, y+13, z+45)], 3, 8, 1.8), '#2b2838'); B(metal()).add(tr(cyl(9, 7, 8, 2), x, y, z), '#3a3548'); calabaza(x+17, y+15, 8.4, True, .5, False, z+30); lamp(x+17, y+22, z+32, '#ff9a3a', 5, 5); luz(x+17, y+17, 130, '255,150,60', .22); sol(x, y, 9)
def casona(x, y, w, d, rot, t, torre=True):   # casa torcida: planta principal, torreta vencida, chimenea en zigzag, porche y ventanas encendidas
    T = TEJ[t % 4]; m = MU[t % 4]
    def en():
        for k in range(5): B(wood()).add(tr(cbox(w-4, d-4, 11, 1.5), 0, 0, k*10.4), pick([m], .1))
        gable(-w/2, -d/2, w/2, d/2, 52, 46, cols=T, over=11, tile=13, ridge=mix(lin(T[3]), lin('#000000'), .3), walls=m)
        if torre: s = 1 if t % 2 else -1; [ringstones(s*w*.3+j*.9*s, d*.2, 0, 23-j*.4, 9, 40+j*11, 10.6, [m, MU[(t+1) % 4]], off=j*.5, m=wood()) for j in range(5)]; inclina(lambda: coneroof(0, 0, 32, 0, 74, T, tip='#e8b84a', ball_r=5), s*w*.3+4*s, d*.2+2, 94, .16)
        P_ = [(-w*.26, -d*.2, 60), (-w*.26+4, -d*.2, 84), (-w*.26-5, -d*.2-2, 104), (-w*.26+2, -d*.2, 122)]; [B(stone()).add(tr(cbox(17, 17, 21, 2), *P_[i]), pick(['#7a5a5a', '#6a4c50'])) for i in range(4)]; B(soil()).add(tr(cbox(10, 10, 1, .2), *P_[3][:2], 143.5), '#0e0b12')
        [B(wood()).add(tr(cbox(9.6, 30, 4, 1), -22+i*11, d/2+18, 1), pick(['#6b5048', '#5a4340'])) for i in range(5)]; B(wood()).add(tr(cbox(22, 4, 34, 2), 0, d/2+2, 3), '#3a2438'); [B(glow(3)).add(tr(cbox(17, 3, 18, 1), q*w*.33, d/2+1, 16), '#ffb03a') for q in (-1, 1)]
    grupo(en, x, y, gz(x, y)-2, rot); solcaja(x, y, w+12, d+12, rot); c, s = math.cos(rot), math.sin(rot); L = lambda a, b: (x+a*c-b*s, y+a*s+b*c); [calabaza(*L(q*(w*.33), d/2+30), RNG.uniform(9, 13), True, rot+RNG.uniform(-.3, .3), False) for q in (-1, 1)]; p = L(0, d/2+34); lamp(*p, gz(*p)+40, '#ffa040', 7, 6); luz(*p, 140, '255,160,70', .22)
def plaza():
    x, y = C; cobbles(circle(x, y, 250), 36, gz(x, y)-4, 6, PI, gap=3); [ringstones(x, y, r0, r1, n, gz(x, y)-3, 7, c, off=o) for r0, r1, n, o, c in ((250, 274, 60, 0, ['#4a4460', '#554e6d']), (118, 142, 34, .5, ['#8a6a4a', '#9a7852']))]
    z = gz(x, y); ringstones(x, y, 84, 104, 22, z, 20, PI, b=3); hoyo(circle(x, y, 84)); pool(circle(x, y, 86), z+8, water('pocion', '#0f5a2a', '#58e06a', '#eaffd0', scale=1.8, wave=.3), 26); poza(circle(x, y, 82), 'gaseosa'); calabaza(x, y, 46, True, 0, False, z+6); [calabaza(x+math.cos(a)*62, y+math.sin(a)*62, 13, False, 0, False, z+4) for a in np.linspace(.5, TAU+.5, 7)[:-1]]; lamp(x, y+50, z+64, '#6cff7a', 9, 14); luz(x, y, 240, '120,255,130', .2); sol(x, y, 104)
    for a in (.62, 2.5, 3.8, 5.6): farol(x+math.cos(a)*196, y+math.sin(a)*190)
    P_ = [(x+math.cos(a)*196, y+math.sin(a)*190) for a in (.62, 2.5, 3.8, 5.6)]; [guirnalda(P_[i][0], P_[i][1], P_[(i+1) % 4][0], P_[(i+1) % 4][1], 52, cols=('#ff9a3a', '#b06cff', '#7dff8a'), n=11) for i in range(4)]
    for i, (a, b, w, d, r) in enumerate([(-330, -220, 126, 100, .25), (-120, -330, 118, 96, .06), (110, -335, 132, 100, -.08), (350, -190, 120, 96, -.3), (-360, 250, 122, 96, -.16), (-190, 350, 116, 92, -.05), (330, 250, 128, 98, .2)]): casona(x+a, y+b, w, d, r, i, i != 5)
    for a, b, r, c in [(-190, -110, .5, ('#7a4fa8', '#f0a03a')), (205, 100, -2.6, ('#e8761c', '#2b2438')), (190, -130, -.6, ('#3f7a4e', '#e9dcc0'))]: puesto(x+a, y+b, 84, 46, r, c, ('#e8761c', '#7dc354', '#b06cff', '#ffcf3a'))
    [barril(x+a, y+b) for a, b in [(-240, -60), (-222, 180), (270, 40)]]; [caja(x+a, y+b, 28, .3) for a, b in [(-256, -30), (250, 170), (60, 290)]]
def carpa(x, y, R, h, n=28, c=('#2b2438', '#e8761c')):   # lona a rayas con festón, mástil y banderín
    z = gz(x, y)
    for i in range(n):
        a0, a1 = i*TAU/n, (i+1)*TAU/n; V = []; q = 7
        for r, zz in [(R*.03, h), (R*.2, h*.8), (R*.48, h*.62), (R*.76, h*.48), (R*.97, h*.36), (R*1.02, h*.26)]:
            V += [(x+math.cos(a0+(a1-a0)*t)*r*(1+(.05*math.sin(t*math.pi) if r > R else 0)), y+math.sin(a0+(a1-a0)*t)*r*(1+(.05*math.sin(t*math.pi) if r > R else 0)), z+zz-5*math.sin(t*math.pi)*(r/R)) for t in np.linspace(0, 1, q)]
        B(cloth(), True).add((np.array(V), [[k*q+j, k*q+j+1, (k+1)*q+j+1, (k+1)*q+j][::-1] for k in range(5) for j in range(q-1)]), pick([c[i % 2]], .04)); B(cloth()).add(tubo([(x+math.cos(a0)*R*.05, y+math.sin(a0)*R*.05, z+h), (x+math.cos(a0)*R*.5, y+math.sin(a0)*R*.5, z+h*.625), (x+math.cos(a0)*R, y+math.sin(a0)*R, z+h*.36)], 1.5, 5), '#ffd98a'); B(glow(4), True).add(tr(ball(3.6, 8), x+math.cos(a0)*R*1.03, y+math.sin(a0)*R*1.03, z+h*.27), '#ffcf7a')
    B(gold(), True).add(tr(ball(R*.05, 14), x, y, z+h+3), '#e8b84a')
def circo():
    x, y = CIR; R = 168; carpa(x-40, y-40, R, 150); sol(x-40, y-40, R-4); [sol(x-40+math.cos(a)*(R-14), y-40+math.sin(a)*(R-14), 20) for a in np.linspace(0, TAU, 40)]; luz(x-40, y-40, 260, '255,170,90', .1)
    [B(cloth(), True).add(tube([(x-40+math.cos(a)*R, y-40+math.sin(a)*R, 40), (x-40+math.cos(a)*(R+44), y-40+math.sin(a)*(R+44), 2)], 1, 5), '#c9b48a') for a in np.linspace(.2, TAU+.2, 15)[:-1]]
    carpa(x+230, y+170, 74, 84, 16, ('#6d4fb8', '#f0e0c0')); sol(x+230, y+170, 74); [caballito(x+230+math.cos(a)*92, y+170+math.sin(a)*88, a+math.pi/2, c) for a, c in zip(np.linspace(0, TAU, 9)[:-1], ['#f4ead0', '#e8485a', '#7dc3e8', '#ffd35c']*2)]
    for a, b, w, r, c in [(-250, 150, 110, .3, ('#e8485a', '#f4ead0')), (-120, 220, 110, .08, ('#6d4fb8', '#ffd35c')), (170, -210, 104, 2.7, ('#3f7a4e', '#f4ead0'))]: puesto(x+a, y+b, w, 50, r, c, ('#ff8a3a', '#ff5a8a', '#ffe05a', '#7de0ff'))
    for i, (a, b) in enumerate([(-300, -60), (-270, -190), (30, -290)]):   # jaulas-carromato
        def en(): B(wood()).add(tr(cbox(92, 50, 12, 2), 0, 0, 12), '#7a2a3a'); [B(metal(), True).add(tube([(-42+k*12, s*23, 22), (-42+k*12, s*23, 58)], 1.5, 6), '#c9a24a') for k in range(8) for s in (-1, 1)]; B(wood()).add(tr(cbox(100, 58, 7, 3), 0, 0, 58), '#a83a3a'); B(gold()).add(tr(cbox(84, 6, 3, 1), 0, 0, 65), '#e8b84a'); [B(wood(), True).add(tr(tr(torus(14, 3, 24, 8), 0, 0, 0, tilt=('X', math.pi/2)), k, s*28, 15), '#e8b84a') for k in (-28, 28) for s in (-1, 1)]
        r = [1.2, .5, -.2][i]; grupo(en, x+a, y+b, gz(x+a, y+b), r); solcaja(x+a, y+b, 100, 58, r)
    [farol(x+a, y+b) for a, b in [(120, 90), (210, -80), (-60, 170)]]; [guirnalda(x+a, y+b, x+c, y+d, 54, cols=('#ff9a3a', '#ff5a8a', '#ffe05a'), n=10) for a, b, c, d in [(120, 90, 210, -80), (120, 90, -60, 170)]]
def caballito(x, y, a, c): 
    def en(): q = ball(1, 14); B(gloss(), True).add(tr((q[0]*np.array([15, 6, 7]), q[1]), 0, 0, 18), c); B(gloss(), True).add(tubo([(11, 0, 20), (18, 0, 28), (24, 0, 27)], 5, 10, 3.4), c); B(cloth()).add(tr(cbox(11, 12, 3, 1), -1, 0, 23), '#a8282c'); B(gold(), True).add(tube([(0, 0, 0), (0, 0, 52)], 1.4, 7), '#f0c552'); B(cloth(), True).add(tubo([(-14, 0, 20), (-23, 1, 19), (-29, -2, 12)], 2.8, 8, 1), '#2b2438')
    grupo(en, x, y, gz(x, y), a); sol(x, y, 13)
def lapida(x, y, k, r=0):
    z = gz(x, y); c = pick(['#a59fb5', '#948da6', '#b5afc4'])
    def en():
        if k == 0: B(stone()).add(tr(cbox(34, 11, 36, 5), 0, 0, -2), c); B(stone()).add(tr(cbox(42, 18, 6, 2), 0, 0, -1), c)
        elif k == 1: B(stone()).add(tr(cbox(10, 9, 48, 2), 0, 0, -2), c); B(stone()).add(tr(cbox(34, 9, 10, 2), 0, 0, 28), c); B(stone()).add(tr(cbox(24, 18, 8, 2), 0, 0, -1), c)
        elif k == 2: B(stone(), True).add(lathe([(13, -2), (13, 8), (8, 11), (7, 34), (11, 38), (7, 46), (.5, 52)], 12), c)
        else: B(stone()).add(tr(cbox(34, 58, 13, 4), 0, 22, -2), c); B(stone()).add(tr(cbox(22, 44, 4, 1.4), 0, 22, 11), mix(c, lin('#3a3548'), .35)); B(stone()).add(tr(cbox(34, 10, 34, 5), 0, -8, -2), c)
        if k < 3: q = ball(1, 18); B(soil(), True).add(tr((q[0]*np.array([17, 28, 5]), q[1]), 0, 36, 0), '#3b2f3a')
    grupo(en, x, y, z, r); sol(x, y, 17); sol(x, y+26, 14) if k == 3 else None
def reja(P_, hueco=None, sd=0):   # verja de hierro con lanzas y pilares
    L = LineString(P_); n = int(L.length/11); dz = (P_[0][0]*.37+P_[0][1]*.21) % 1.7   # dos verjas que comparten esquina no pueden quedar a la misma altura exacta: saldría negra
    for i in range(n+1):
        p = L.interpolate(i*L.length/n)
        if hueco and any(math.hypot(p.x-hx, p.y-hy) < hr for hx, hy, hr in hueco): continue
        z = gz(p.x, p.y)
        if i % 10 == 0: B(stone()).add(tr(cbox(20, 20, 46, 3), p.x, p.y, z-2), pick(PI)); B(stone()).add(tr(cbox(25, 25, 6, 2), p.x, p.y, z+44+dz), pick(PI)); B(stone(), True).add(tr(ball(6, 12), p.x, p.y, z+54+dz), pick(PI))
        else: B(gloss(), True).add(tube([(p.x, p.y, z), (p.x, p.y, z+36)], 2, 6), '#8d93bd'); B(gold()).add(tr(lathe([(3.6, 0), (.3, 11)], 6), p.x, p.y, z+36), '#e0b85a')
        if i < n:
            q = L.interpolate((i+1)*L.length/n)
            if not (hueco and any(math.hypot(q.x-hx, q.y-hy) < hr for hx, hy, hr in hueco)): [B(gloss(), True).add(tube([(p.x, p.y, z+h), (q.x, q.y, gz(q.x, q.y)+h)], 2, 6), '#a3a9d2') for h in (16, 31)]; B(stone()).add(tr(cbox(math.hypot(q.x-p.x, q.y-p.y)+.6, 13, 11, 2), (p.x+q.x)/2, (p.y+q.y)/2, z-2, rot=math.atan2(q.y-p.y, q.x-p.x)), pick(PI)) if i % 10 not in (0, 9) else None; sol((p.x+q.x)/2, (p.y+q.y)/2, 9) if i % 2 == 0 else None
def camposanto():
    x, y = CEM; reja([(x-20, y+330), (x-390, y+330), (x-410, y-330), (x+410, y-330), (x+400, y+330), (x+20, y+330)], [(x, y+330, 58)]); s = [LineString([(x, y+420), (x, y+100)]), LineString([(x-330, y+60), (x+330, y+60)])]; [camino(L, 58, PI, 3, z=2, Lx=28, falta=.2, borde=None, kk=.1) for L in s]
    # capilla con rosetón, contrafuertes y campanario
    def en():
        for k in range(6): m = sbox(-62, -90, 62, 80); ashlar(m.difference(m.buffer(-14, join_style=2)), 14, 22, 36, k*15, 14.4, PI, b=2)
        gable(-62, -90, 62, 80, 88, 60, cols=TEJ[0], over=9, tile=13, ridge='#241a40', walls='#6b6480'); [B(stone()).add(tr(cbox(18, 16, 70, 4), s_*70, -66+i*44, 0), pick(PI)) for i in range(4) for s_ in (-1, 1)]
        [ringstones(0, 70, 0, 30, 8, 80+k*13, 12.6, PI, off=(k % 2)*.5) for k in range(6)]; coneroof(0, 70, 38, 156, 84, TEJ[0], tip='#e8b84a', ball_r=5); B(gold()).add(tr(cbox(4, 4, 24, .6), 0, 70, 240), '#e8b84a'); B(gold()).add(tr(cbox(16, 4, 4, .6), 0, 70, 252), '#e8b84a')
        B(wood()).add(tr(cbox(34, 5, 48, 3), 0, 101, 0), '#3a2438'); [B(stone()).add(tr(cbox(56-i*8, 14, 10-i*4, 2), 0, 106+i*12, 0), pick(PI)) for i in range(2)]; [B(glow(3)).add(tr(cbox(3, 18, 32, 1), s_*63, -44+i*44, 30), ['#7de0ff', '#ff8ad0', '#ffd35c'][i % 3]) for i in range(3) for s_ in (-1, 1)]
    grupo(en, x, y-170, gz(x, y-170)); wall(x-72, y-262, 144, 196); luz(x, y-60, 150, '255,200,120', .2); lamp(x, y-40, 50, '#ffc87a', 6, 6)
    for j, yy in enumerate((-250, -160, -70, 170, 250)):
        for i in range(8):
            xx = -340+i*97
            if abs(xx) < (130 if yy < 100 else 60) or (j, i) in ((0, 0), (4, 6), (2, 6), (3, 1)): continue
            lapida(x+xx+RNG.uniform(-7, 7), y+yy+RNG.uniform(-6, 6), RNG.choice([0, 0, 1, 2, 3]), RNG.uniform(-.14, .14))
    angel(x, y+60); fosa(x-243, y+178); fosa(x+242, y-66); [vela(x+a, y+b) for a, b in [(-60, 30), (62, 34), (-60, 100), (60, 100), (-330, 100), (330, 20), (-130, 10), (130, 110), (-200, 210), (180, 140)]]
    for a, b in [(-340, -262), (242, 262)]:   # panteones
        def en2(): B(stone()).add(tr(cbox(82, 74, 50, 3), 0, 0), '#78708d'); gable(-41, -37, 41, 37, 50, 22, cols=('#5f5874', '#554e69', '#6b6480'), over=6, tile=14, ridge='#3a3548', walls='#78708d'); [B(stone(), True).add(tr(cyl(6, 48, 14, 1), s_*27, 45), '#a59fb5') for s_ in (-1, 1)]; B(soil()).add(tr(cbox(24, 3, 34, 1), 0, 38, 0), '#120e1a')
        grupo(en2, x+a, y+b, gz(x+a, y+b)); wall(x+a-43, y+b-39, 86, 88)
def mansion():
    x, y = MAN; reja([(x-330, y+90), (x-330, y+310), (x+330, y+310), (x+330, y-330), (x-330, y-330), (x-330, y-90)], [(x-330, y, 84)]); T = TEJ[0]; m = '#7d7391'
    camino(LineString([(x-360, y), (x-200, y+30), (x-60, y+90)]), 60, PI, 3, z=2, Lx=28, falta=.15, borde=None, kk=.1)
    for a, b, w, d, h, t in [(0, -110, 330, 150, 92, 66), (150, 40, 150, 210, 78, 58), (-90, 10, 110, 110, 70, 50)]: grupo(lambda: gable(-w/2, -d/2, w/2, d/2, h, t, cols=TEJ[0] if t != 50 else TEJ[2], over=11, tile=14, ridge='#1f1636', walls=m), x+a, y+b, gz(x, y)); wall(x+a-w/2, y+b-d/2, w, d)
    for a, b, r, h, c in [(-165, -110, 40, 150, 1), (165, -190, 34, 134, 0), (225, 145, 36, 128, 2), (40, -30, 30, 150, 1)]:
        [ringstones(x+a, y+b, 0, r, 10, gz(x, y)+k*15, 14.4, ['#7d7391', '#71678a', '#8a80a0'], off=(k % 2)*.5) for k in range(int(h/15))]; coneroof(x+a, y+b, r+10, gz(x, y)+h, 96, TEJ[c], tip='#e8b84a', ball_r=6); sol(x+a, y+b, r+3)
    [B(glow(3)).add(tr(cbox(15, 3, 26, 1), x-140+i*36, y-34, 34), '#ffb03a') for i in range(3)]; [B(glow(3)).add(tr(cbox(3, 15, 26, 1), x+74, y-20+i*40, 30), '#b06cff') for i in range(4)]; [B(stone()).add(tr(cbox(70-i*6, 14, 15-i*5, 2), x-90, y+72+i*13), pick(PI)) for i in range(3)]; B(wood()).add(tr(cbox(34, 5, 50, 3), x-90, y+66), '#3a2438'); lamp(x-90, y+110, 60, '#ffa040', 8, 7); luz(x-90, y+110, 170, '255,160,70', .25); lamp(x+40, y+60, 60, '#a86cff', 6, 8); luz(x+40, y+60, 150, '176,108,255', .3)
    for a, b in [(70, -96), (-60, -140)]: B(stone()).add(tr(cbox(20, 20, 60, 2), x+a, y+b, 120), '#6a4c50'); B(soil()).add(tr(cbox(12, 12, 1, .2), x+a, y+b, 180), '#0e0b12')
    g = irreg(Point(x-170, y+210).buffer(62), -6, 8, 3, 24); lago(g, water('estanque', '#1a2f4a', '#4a6f8f', '#c8dcff'), 'agua', orilla=PI, corte=18, prof=26, s=(6, 12)); [calabaza(x+a, y+b, r, r > 11, 0, False) for a, b, r in [(-150, 110, 13), (-30, 110, 12), (-240, 70, 10), (30, 230, 14), (70, 250, 9)]]
    for a, b in [(-270, -240), (-280, 240), (280, 250), (50, 200), (-60, 260)]: seco(x+a, y+b, 58)
def seco(x, y, s):   # árbol pelado: tronco nudoso con raíces y ramas quebradas que se bifurcan hasta quedar en ramitas
    z = gz(x, y); co = ['#5a4a5c', '#4c3e50', '#695868']; B(wood(), True).add(tr(lathe([(s*.2, -3), (s*.14, 8), (s*.105, 26), (s*.09, 40)], 11), x, y, z), co[0]); gi = RNG.uniform(0, TAU)
    for i in range(5): a = gi+i*TAU/5+RNG.uniform(-.3, .3); l = s*RNG.uniform(.24, .36); B(wood(), True).add(tubo([(x+math.cos(a)*s*.08, y+math.sin(a)*s*.08, z+9), (x+math.cos(a)*l*.6, y+math.sin(a)*l*.6, z+4), (x+math.cos(a+.3)*l, y+math.sin(a+.3)*l, z-3)], s*.055, 7, s*.015), co[1])
    def ram(p, a, l, w, h, n):
        P_ = [p]
        for k in range(3): a += RNG.uniform(-.34, .34); P_.append((P_[-1][0]+math.cos(a)*l/3, P_[-1][1]+math.sin(a)*l/3, P_[-1][2]+h/3))
        B(wood(), True).add(tube(P_, w, 7 if n < 2 else 5, w*.5), pick(co, .05))
        if n < 3:
            for d in (-1, 1): ram(P_[-1], a+d*RNG.uniform(.28, .62), l*RNG.uniform(.56, .78), w*.55, h*.7, n+1)
            if RNG.random() < .75: ram(P_[1 if n else 2], a+RNG.choice([-1, 1])*RNG.uniform(.7, 1.1), l*.5, w*.42, h*.6, n+1)
    for i in range(5): ram((x, y, z+34), gi+i*TAU/5+RNG.uniform(-.25, .25), s*RNG.uniform(.36, .5), s*.07, 20, 0)
    sol(x, y, max(10, s*.2))
def vela(x, y):   # corro de cirios gastados: cera derretida, mecha y llama alargada
    z = gz(x, y); luz(x, y, 74, '255,190,110', .22)
    for k in range(4):
        a = k*1.7+x; d = 0 if k == 0 else 8.5; h = [17, 11, 8, 13][k]; r = [4.4, 3.8, 4.2, 3.4][k]; X, Y = x+math.cos(a)*d, y+math.sin(a)*d; B(stone(), True).add(tr(lathe([(r*1.9, 0), (r*1.5, 1.2), (r*1.05, 2.4), (r, h-1), (r*.8, h), (r*.5, h-1.4)], 14), X, Y, z), '#e9dcc0'); B(glow(5), True).add(tr(lathe([(.2, 0), (1.5, 2.2), (1.1, 5), (.15, 9.5)], 8), X, Y, z+h), '#ffb347')
        for q in range(2): b = a+q*2.6; B(stone(), True).add(tube([(X+math.cos(b)*r, Y+math.sin(b)*r, z+h-1), (X+math.cos(b)*r*1.15, Y+math.sin(b)*r*1.15, z+h*.4)], 1.1, 5, 1.5), '#f3e8d0')
    lamp(x, y, z+30, '#ffb060', 1.6, 6)
def espiral():   # la colina que se enrosca sobre sí misma
    pu = lambda t: min(1, t/.085)**.55 if t > 0 else .02
    x, y = ESP; n = 150; P_ = []
    for i in range(n): t = i/(n-1); a = 1.2+t*TAU*2.15; r = 205*(1-t)**.85+14; P_.append((x+math.cos(a)*r, y+math.sin(a)*r*.94, 20+150*t**1.15))
    V, F = [], []; m = 20
    for i, (px, py, pz) in enumerate(P_):
        t = i/(n-1); a = 1.2+t*TAU*2.15; R = (62*(1-t)**.75+13)*pu(t)
        for j in range(m): b = j*TAU/m; V.append((px+math.cos(a)*math.cos(b)*R, py+math.sin(a)*math.cos(b)*R*.94, pz+math.sin(b)*R*.7))
    F = [[i*m+j, (i+1)*m+j, (i+1)*m+(j+1) % m, i*m+(j+1) % m] for i in range(n-1) for j in range(m)]; tj = mat('loma', .95, noise=.3, nscale=5, bump=.8, bscale=18, ao=.75); B(tj, True).add((np.array(V), F), '#4c7058')
    for i in range(0, n-6, 1):   # mechones de hierba a lo largo de la cresta y camino de lajas
        px, py, pz = P_[i]; t = i/(n-1); R = (62*(1-t)**.75+13)*.7*pu(t); a = 1.2+t*TAU*2.15
        for _ in range(46): u = RNG.uniform(-1, 1); q = (px+math.cos(a)*u*R*1.3, py+math.sin(a)*u*R*1.2, pz+math.sqrt(max(0, 1-(u*.92)**2))*R-2); h = RNG.uniform(6, 12); w_ = RNG.uniform(0, 6.3); q = (q[0]+RNG.uniform(-5, 5), q[1]+RNG.uniform(-5, 5), q[2]); B(leaf(), True).add((np.array([(q[0]-2*math.cos(w_), q[1]-2*math.sin(w_), q[2]), (q[0]+2*math.cos(w_), q[1]+2*math.sin(w_), q[2]), (q[0]+RNG.uniform(-9, 9), q[1]+RNG.uniform(-9, 9), q[2]+h)]), [[0, 1, 2]]), pick(['#4f7a5f', '#7dab72', '#3d6a5f', '#93b87a'], .1))
        if i % 2 == 0 and i > 2:   # escalera de losas anchas que sube por el lomo: cada peldaño, una piedra gastada con musgo en los cantos
            RNG.uniform(-.08, .08); c_ = pick(['#8f8aa0', '#7c7890', '#a09ab0']); k_ = 1-t*.5; r_ = random.Random(i); w, h = r_.uniform(21, 25)*k_, r_.uniform(8.4, 9.6)*max(.62, 1-t*.7)
            g_ = Polygon([(math.copysign(abs(math.cos(q_))**.45, math.cos(q_))*w*r_.uniform(.93, 1.05), math.copysign(abs(math.sin(q_))**.6, math.sin(q_))*h*r_.uniform(.9, 1.08)) for q_ in [(j+.5)*TAU/12 for j in range(12)]]); B(stone()).add(tr(prism(g_, -4, 6.2, 2.2), px, py, pz+R-3.2, rot=a+r_.uniform(-.06, .06)), c_*r_.uniform(.86, 1.1))
            for s_ in (-1, 1): B(leaf(), True).add(tr((ball(1, 10)[0]*np.array([r_.uniform(3, 5.4)*k_, r_.uniform(4, 7)*k_, 2.2]), ball(1, 10)[1]), px+math.cos(a)*s_*w*.95, py+math.sin(a)*s_*w*.95, pz+R*.93-1.5, rot=a), r_.choice(['#5f8a5a', '#7dab72']))
        if i % 14 == 7: calabaza(px+math.cos(a)*R*1.05, py+math.sin(a)*R, 8.4*(1-t*.3), False, 0, False, pz+R*.45)
    px, py, pz = P_[-1]; seco_top = [(px, py, pz+6), (px+20, py-20, pz+44), (px+52, py-22, pz+62), (px+64, py+6, pz+58), (px+44, py+18, pz+52)]; B(wood(), True).add(tubo(seco_top, 9, 10, 3), '#3f2f47'); calabaza(px+44, py+24, 15, True, 0, False, pz+22); lamp(px+44, py+44, pz+40, '#ff9a3a', 7, 6); luz(px+44, py+30, 150, '255,150,60', .25)
    sol(x, y, 176); [sol(x+math.cos(a)*(178), y+math.sin(a)*(170), 52) for a in np.linspace(0, TAU, 17)[:-1]]; sol(P_[0][0], P_[0][1], 60)
    [lapida(x+math.cos(a)*285, y+math.sin(a)*275, 0, RNG.uniform(-.2, .2)) for a in (2.2, 2.6, 3.0, 5.4, 5.8)]
MZ = [((-300, -230), (-60, -230)), ((60, -230), (300, -230)), ((-300, -230), (-300, 230)), ((300, -230), (300, -40)), ((300, 60), (300, 230)), ((-300, 230), (-40, 230)), ((60, 230), (300, 230)), ((-200, -230), (-200, -60)), ((-200, 40), (-200, 140)), ((-200, 140), (-80, 140)), ((-110, -140), (40, -140)), ((130, -230), (130, -120)), ((200, -40), (200, 140)), ((20, 140), (200, 140)), ((210, -130), (210, -120)), ((-200, 20), (-150, 20))]
def maiz(X, Y, alto=1):   # matas de maíz: hojas largas que se arquean con el nervio marcado, mazorca con su camisa y penacho dorado
    X, Y = np.asarray(X, float), np.asarray(Y, float); n = len(X); z = M.hf(X, Y); K, m = 7, 7; q = np.repeat(np.arange(n), m); j = np.tile(np.arange(m), n); g = NR.uniform(0, TAU, n); a = g[q]+j*math.pi+j*.42+NR.normal(0, .22, n*m)
    L = NR.uniform(30, 42, n*m)*(1-.05*j); z0 = z[q]+(10+j*6.5)*alto; ca, sa = np.cos(a), np.sin(a); u = np.linspace(0, 1, K); w = 4.3*np.sin(np.pi*np.clip(u, 0, 1)**.62)**.8; w[0] = 1.6; w[-1] = .15
    pal = np.array([lin(c) for c in ['#7d9134', '#9fae46', '#c0ae4e', '#5c7a34', '#8a9a3c']]); C = pal[NR.integers(0, 5, n*m)]*NR.uniform(.82, 1.14, n*m)[:, None]
    for s in (-1, 1):
        V = np.empty((n*m, K, 2, 3)); N = np.empty_like(V); c = np.empty_like(V); tor = NR.normal(0, 3.4, n*m)
        for i in range(K):
            r = L*(u[i]-.06*u[i]**3); h = z0+L*(.62*u[i]-.86*u[i]**2); dx = tor*u[i]**2; cx, cy = X[q]+ca*r-sa*dx, Y[q]+sa*r+ca*dx
            V[:, i, 0] = np.c_[cx, cy, h-w[i]*.35]; V[:, i, 1] = np.c_[cx-sa*w[i]*s, cy+ca*w[i]*s, h+w[i]*.28]; nn = np.c_[sa*s*.55-ca*(.62-1.72*u[i])*.5, -ca*s*.55-sa*(.62-1.72*u[i])*.5, np.ones(n*m)]; nn /= np.linalg.norm(nn, axis=1, keepdims=True); N[:, i, 0] = N[:, i, 1] = nn
            c[:, i, 0] = C*(1.12+.25*u[i]); c[:, i, 1] = C*(.8+.3*u[i])
        b = (np.arange(n*m)*K*2)[:, None, None]+(np.arange(K-1)*2)[None, :, None]+np.array([0, 2, 3, 1])[None, None, ::s]; B(leaf(), True).add((V.reshape(-1, 3), b.ravel(), np.full(n*m*(K-1), 4)), c.reshape(-1, 3), normals=N.reshape(-1, 3))
    for i in range(n):
        x, y, h = X[i], Y[i], z[i]+58*alto; B(wood(), True).add(tube([(x, y, z[i]), (x, y, h)], 1.5, 5), '#7a8a3a')
        for _ in range(5): b = RNG.uniform(0, TAU); d = RNG.uniform(3.5, 8); B(leaf(), True).add(tube([(x, y, h-2), (x+math.cos(b)*d*.55, y+math.sin(b)*d*.55, h+6), (x+math.cos(b)*d, y+math.sin(b)*d, h+4)], .55, 4), pick(['#c9b25a', '#b3a24a', '#d6c270']))
        if i % 3 == 0:
            b = g[i]+1.57; ex, ey = x+math.cos(b)*8, y+math.sin(b)*8; B(gloss(), True).add(tr(lathe([(1, 0), (3.6, 3), (3.9, 9), (2.8, 15), (.5, 18)], 10), ex, ey, h-7, rot=b, tilt=('Y', 1.05)), pick(['#ffd23f', '#f5b92e', '#ffdd63']))
            for e in (-1, 1): B(leaf(), True).add(tr(lathe([(1, 0), (4.4, 3), (3.4, 8), (.4, 12)], 7), ex-math.sin(b)*1.6*e, ey+math.cos(b)*1.6*e, h-8.4, rot=b+.22*e, tilt=('Y', 1.12)), pick(['#b7c06a', '#a3b258']))
def maizal():
    x, y = MAI
    for a, b in MZ:
        L = LineString([(x+a[0], y+a[1]), (x+b[0], y+b[1])]); n = max(2, int(L.length/7)); X, Y = [], []
        for i in range(n*3): p = L.interpolate(RNG.random(), normalized=True); X.append(p.x+RNG.uniform(-15, 15)); Y.append(p.y+RNG.uniform(-15, 15))
        d = np.array([b[0]-a[0], b[1]-a[1]], float); d /= np.linalg.norm(d); Q = [(x+a[0]+d[0]*k-d[1]*o, y+a[1]+d[1]*k+d[0]*o) for o, f in ((-13, 0), (0, 9), (13, 4)) for k in np.arange(f, L.length, 17)]; Q = np.array(Q)+NR.normal(0, 2.2, (len(Q), 2)); azar = RNG.getstate(); maiz(Q[:, 0], Q[:, 1]); RNG.setstate(azar)
        for i in range(0, n*3, 4): RNG.uniform(-.5, .5); pick(['#ffcf3a', '#f2b52a'])   # el mismo gasto de azar que la versión anterior: si no, se mueven las calabazas y, con ellas, todo el mapa
        solpath(L, 17, 22)
    calabaza(x, y, 74, True, 0); lamp(x, y+128, 120, '#ff9a3a', 11, 14); [vela(x+a, y+b) for a, b in [(-90, 50), (92, 46), (-50, 96), (54, 98)]]; espantapajaros(x+250, y-180, gz(x+250, y-180)); espantapajaros(x-250, y+185, gz(x-250, y+185))
    for _ in range(26): a = RNG.uniform(0, TAU); d = RNG.uniform(330, 430); calabaza(x+math.cos(a)*d*1.05, y+math.sin(a)*d*.86, RNG.uniform(9, 19), RNG.random() < .35, RNG.uniform(-.5, .5), False) if CAL['s'].distance(Point(x+math.cos(a)*d*1.05, y+math.sin(a)*d*.86)) > 60 else None
def cienaga():
    x, y = CIE; g = irreg(unary_union([Point(x, y+20).buffer(210), Point(x+190, y-60).buffer(130), Point(x-190, y+110).buffer(130)]).buffer(-30).buffer(30), -16, 22, 9, 50); cienaga.g = g; isla = irreg(Point(x+20, y).buffer(92), -6, 8, 5, 26); paso = LineString([(x-250, y-160), (x-60, y-40)]).buffer(24); r = g.difference(isla).difference(paso.buffer(-2)); lago(r, water('cienaga', '#143a24', '#4a8a44', '#7fb866', scale=1.3, wave=.25), 'gaseosa', orilla=['#4a4a3f', '#5a584a', '#3f4238'], corte=26, prof=38, s=(8, 17))
    puente(x-235, y-150, x-62, y-42, 50, ('#6b5048', '#5a4340', '#7a5d52'))
    def en():   # la choza: planta redonda, tejado puntiagudo de paja negra torcido y patas de gallo
        [B(wood(), True).add(tubo([(math.cos(a)*34, math.sin(a)*34, 0), (math.cos(a)*44, math.sin(a)*44, 16), (math.cos(a)*30, math.sin(a)*30, 34)], 5, 9, 4), '#4a3853') for a in np.linspace(.3, TAU+.3, 6)[:-1]]; [ringstones(0, 0, 0, 48-j*.8, 14, 26+j*10, 9.6, ['#7a5d52', '#6b5048', '#8a6c5e'], off=j*.5, m=wood()) for j in range(5)]; inclina(lambda: [coneroof(0, 0, 70-j*24, j*34, 60, ('#3d2f5a', '#33264d', '#4a3a6b', '#291e3f'), tip='#7dff8a', ball_r=4) for j in range(3)], 0, -4, 74, .14); B(glow(3)).add(tr(cbox(18, 3, 18, 1), 24, 44, 42), '#7dff8a')
    grupo(en, x+20, y-12, gz(x, y)); sol(x+20, y-12, 62); X, Y = x-20, y+66; B(metal(), True).add(tr(lathe([(10, 0), (21, 6), (26, 18), (23, 28), (25, 31), (21, 31), (19, 20)], 30), X, Y, gz(X, Y)+6), '#2b2838'); B(glow(2)).add(tr(cyl(20, 2, 24, .4), X, Y, gz(X, Y)+28), '#58e06a'); [B(wood(), True).add(tube([(X-math.cos(a)*24, Y-math.sin(a)*24, 3), (X+math.cos(a)*24, Y+math.sin(a)*24, 5)], 4, 7), '#5a4340') for a in (.2, 1.3, 2.4)]; lamp(X, Y+6, 74, '#7dff8a', 7, 12); luz(X, Y, 200, '125,255,138', .3); sol(X, Y, 26); luz(x+44, y+44, 110, '125,255,138', .2); cienaga.caldero = (X, Y)
    for _ in range(26):   # nenúfares, juncos y raíces
        p = Point(x+RNG.uniform(-330, 330), y+RNG.uniform(-230, 250))
        if not r.buffer(-22).contains(p): continue
        q = RNG.uniform(9, 17); a0 = RNG.uniform(0, 6); B(leaf()).add(tr(prism([(0, 0)]+[(math.cos(a0+t)*q, math.sin(a0+t)*q) for t in np.linspace(.3, TAU-.3, 16)], 0, 1.6, .4), p.x, p.y, -7.6+.17*(_ % 9)), pick(['#4f8a4a', '#6b9a4a', '#3f7a52'])); flower(p.x+2, p.y, -4, 6, '#d8a0ff') if RNG.random() < .4 else None
    for i in range(int(g.exterior.length/40)): p = g.buffer(12).exterior.interpolate(i*40); matas(p.x+NR.normal(0, 9, 5), p.y+NR.normal(0, 7, 5), 20, ['#4f6b3a', '#7a8a48', '#3a5238'], k=8, alto=2.2) if i % 2 else None
    [seco(x+a, y+b, s) for a, b, s in [(-330, -60, 74), (330, 90, 80), (60, 290, 66), (-90, 270, 60), (270, -220, 70)]]; [seta(x+a, y+b, s) for a, b, s in [(-260, 220, 16), (-240, 240, 11), (210, 170, 15), (230, 186, 10), (90, -60, 9), (350, -20, 14)]]
def seta(x, y, r): z = gz(x, y); B(gloss(), True).add(tr(lathe([(r*.4, 0), (r*.34, r*1.2)], 10), x, y, z), '#e8e0f0'); B(gloss(), True).add(tr(lathe([(r, 0), (r*.94, r*.4), (r*.55, r*.8), (.4, r*.95)], 22), x, y, z+r*1.1), '#7a4fd0'); [B(glow(2), True).add(tr(ball(r*.14, 8), x+math.cos(a)*r*.6, y+math.sin(a)*r*.6, z+r*1.72), '#a8f0ff') for a in np.linspace(0, TAU, 6)[:-1]]; luz(x, y, r*6, '150,200,255', .3); sol(x, y, r*.7)
VIA_ = [(2782, 2360), (2850, 2250), (2980, 2212), (3078, 2280), (3096, 2420), (3090, 2560), (3040, 2700), (2920, 2752), (2806, 2690), (2790, 2590), (2850, 2500)]
def tren():   # tren fantasma: vía en bucle, cráneo gigante que hace de túnel, andén con toldo y taquilla
    from scipy.interpolate import splprep, splev
    e = splprep(np.array(VIA_+VIA_[:1]).T, s=0, per=True)[0]; V = LineString(np.stack(splev(np.linspace(0, 1, 240), e), 1)); L = V.length; n = int(L/20); DATA['via'] = [[round(q.x), round(q.y)] for q in (V.interpolate(k/40, normalized=True) for k in range(40))]
    for i in range(n): p = V.interpolate(i*L/n); q = V.interpolate((i*L/n+3) % L); a = math.atan2(q.y-p.y, q.x-p.x); B(wood()).add(tr(cbox(9, 58, 6, 1.4), p.x, p.y, gz(p.x, p.y)-1, rot=a+RNG.uniform(-.05, .05)), pick(['#6b5048', '#5a4340', '#7a5d52']))
    for s in (-17, 17):
        o = [V.interpolate(k*L/120) for k in range(121)]; w = [V.interpolate((k*L/120+3) % L) for k in range(121)]; R_ = [(p.x-(q.y-p.y)/3*s, p.y+(q.x-p.x)/3*s, gz(p.x, p.y)+7) for p, q in zip(o, w)]; B(metal(), True).add(tube(R_, 2.6, 7), '#a3a9d2')
    x, y = 3092, 2430; hu = mat('hueso', .62, noise=.16, nscale=5, bump=.3, bscale=16, ao=.7); ci, si = math.cos(.5), math.sin(.5)   # el cráneo, recostado para que se le vea la cara desde arriba
    def en():
        E = lambda px, py, pz, a, b, c, col, m=None: B(m or hu, True).add(tr((ball(1, 40)[0]*np.array([a, b, c]), ball(1, 40)[1]), px, py, pz), col)
        E(0, -22, 62, 92, 96, 78, '#d8d0c0'); E(0, 44, 58, 66, 62, 52, '#d2c9b8'); [E(s*52, 42, 60, 30, 34, 34, '#cfc5b4') for s in (-1, 1)]; [E(s*33, 27, 112, 26, 27, 17, '#1a1228', gloss()) for s in (-1, 1)]; [B(glow(3), True).add(tr(ball(9, 14), s*32, 31, 124), '#7dff8a') for s in (-1, 1)]
        B(gloss()).add(tr(prism([(-10, 22), (0, -4), (10, 22), (0, 16)], 0, 6, 1), 0, 56, 110), '#1a1228'); [B(hu, True).add(tubo([(s*10, 4, 132), (s*34, -8, 132), (s*62, 14, 112)], 8, 9, 4), '#e2dac8') for s in (-1, 1)]
        [B(gloss()).add(tr(cbox(12, 13, 26, 3.4), -45+i*15, 110-abs(i-3)*3.4, 36+(3-abs(i-3))*2.4), pick(['#efe6d2', '#e2d6bc'], .05)) for i in range(7)]; q = [(-20, -70, 134), (-8, -48, 141), (-16, -28, 143), (2, -8, 138)]; B(soil(), True).add(tubo(q, 1.8, 6, .8), '#4a3f4f')
        for a in np.linspace(.2, 3, 9): B(stone()).add(tr(rock(RNG.uniform(20, 34), .9), math.cos(a+math.pi)*96, math.sin(a+math.pi)*96-10, 4, rot=a), pick(PI, .1))
    grupo(en, x, y, gz(x, y)); lamp(x, y+34, 170, '#7dff8a', 9, 12); luz(x, y+30, 220, '125,255,138', .22); [sol(x+a, y+b, 34) for a, b in ((-66, -30), (66, -30), (-60, 40), (60, 40), (-58, 5), (58, 5))]
    a, b = 2914, 2390; slab(sbox(a-30, b-70, a+30, b+110), 0, 13, '#6b5048', wood(), 2); [B(wood()).add(tr(cbox(58, 13, 3, .8), a, b-62+i*14.2, 13), pick(['#7a5d52', '#6b5048', '#8a6c5e'])) for i in range(13)]; wall(a-28, b-68, 56, 176)
    for k in range(9): B(cloth()).add(tr(cbox(66, 17.4, 5, 1.6), a, b-52+k*17.6, 62+3*math.sin(k)), '#7a4fa8' if k % 2 else '#f0a03a'); [B(gold(), True).add(tube([(a+s*28, b-52+k*70, 13), (a+s*28, b-52+k*70, 62)], 2.2, 8), '#e8b84a') for s in (-1, 1) for k in (0, 2)] if k == 0 else None
    [B(glow(4), True).add(tr(ball(3.4, 8), a+s*34, b-56+k*18, 60), ['#ff9a3a', '#7dff8a', '#b06cff'][k % 3]) for k in range(9) for s in (-1, 1)]; lamp(a, b+20, 50, '#ffb060', 6, 8); luz(a, b+20, 150, '255,170,90', .2)
    puesto(2676, 2400, 84, 52, -.1, ('#7a4fa8', '#e8dcc8'), ('#e8761c', '#7dc354', '#b06cff')); seco(2950, 2560, 84); [calabaza(2930+c, 2560+d, r_, r_ > 12, rr, r_ > 15, None) for c, d, r_, rr in ((-52, 40, 17, .2), (-26, 62, 12, 0), (46, 34, 14, -.3), (66, 10, 9, 0), (10, 78, 20, -.1))]; [lapida(2930+c, 2640+d, k, rr) for c, d, k, rr in ((-40, -140, 0, .1), (70, -150, 1, -.1))]; [vela(2930+c, 2560+d) for c, d in ((-70, 0), (86, 50))]
    [farol(*p) for p in ((2752, 2280), (2742, 2470), (3010, 2640))]; guirnalda(2769, 2295, 2759, 2485, 52, cols=('#ff9a3a', '#7dff8a', '#b06cff'), n=9)
def maquina():   # locomotora con calabaza en el morro
    B(metal()).add(tr(cbox(86, 40, 12, 3), -2, 0, 6), '#2b2438'); B(gloss(), True).add(tr(tr(cyl(17, 54, 30, 2), 0, 0, -27, tilt=('Y', math.pi/2)), 14, 0, 30), '#5a357f'); [B(gold(), True).add(tr(tr(torus(17.4, 1.6, 30, 7), 0, 0, 0, tilt=('Y', math.pi/2)), q, 0, 30), '#e8b84a') for q in (-8, 12, 32)]; B(metal(), True).add(tr(lathe([(7, 0), (6, 12), (10, 20), (8, 21)], 20), 24, 0, 44), '#2b2438'); B(cloth()).add(tr(cbox(34, 46, 5, 4), -30, 0, 56), '#7a2a3a'); B(gold()).add(tr(cbox(26, 38, 2, 2), -30, 0, 60), '#e8b84a'); [B(metal(), True).add(tube([(-30+a, s*20, 14), (-30+a, s*20, 56)], 2, 7), '#e8b84a') for a in (-14, 14) for s in (-1, 1)]
    calabaza(46, 0, 17, True, -math.pi/2, False, 12); [B(metal(), True).add(tr(tr(torus(10, 3, 22, 7), 0, 0, 0, tilt=('X', math.pi/2)), q, s*22, 10), '#c9a24a') for q in (-28, 0, 26) for s in (-1, 1)]; [B(glow(4), True).add(tr(ball(3, 9), 40, s*17, 30), '#ffd35c') for s in (-1, 1)]
def ataud():   # vagón con forma de ataúd y un pasajero
    f = [(-40, -13), (-40, 13), (14, 22), (40, 12), (40, -12), (14, -22)][::-1]; g = Polygon(f); B(wood()).add(prism(f, 8, 30, 2), '#4a2a3a'); slab(g.difference(g.buffer(-4, join_style=2)), 28, 35, '#e8b84a', gold(), 1); slab(g.buffer(-4, join_style=2), 28, 31, '#8a2a4a', cloth(), .6); [B(metal(), True).add(tr(tr(torus(8, 2.6, 20, 7), 0, 0, 0, tilt=('X', math.pi/2)), q, s*20, 9), '#c9a24a') for q in (-24, 20) for s in (-1, 1)]
    B(cloth()).add(tr(cbox(8, 26, 14, 4), -26, 0, 30), '#6a1f3a'); h = '#ece6d6'; elip(-4, 0, 48, 10, 9, 9, h, gloss()); [elip(3.4, q*3.8, 50, 2.6, 2.4, 2.6, '#1a1530', gloss()) for q in (-1, 1)]; elip(-8, 0, 36, 10, 14, 8, '#3d2f5a'); [B(gloss(), True).add(tubo([(-6, q*12, 38), (8, q*15, 40), (20, q*11, 37)], 2, 8), h) for q in (-1, 1)]; B(gold(), True).add(tube([(21, -16, 37), (21, 16, 37)], 1.8, 8), '#e8b84a')
def barco():   # galeón fantasma encallado entre los árboles: casco abierto, palos partidos, velas hechas jirones y faroles verdes
    seed(701); X0, Y0 = BAR; Z = gz(X0, Y0); MA = ['#5a4a52', '#4c3e48', '#6a5862', '#54444e']; ho = np.array([(-196, -34), (-196, 34), (-150, 54), (-60, 64), (40, 60), (110, 42), (160, 18), (184, 0), (160, -18), (110, -42), (40, -60), (-60, -64), (-150, -54)]); H_ = Polygon(ho).buffer(8).buffer(-8)
    def en():
        B(wood()).add(prism(H_, -10, 46, 7), '#3d3038'); [B(wood()).add(prism(H_.buffer(3-k*1.2), 12+k*13, 16+k*13, 1.6), ['#54434c', '#66525c', '#7a636c'][k]) for k in range(3)]
        cu = H_.buffer(-9); rot = [irreg(Point(-30, 26).buffer(26), -8, 9, 5, 12), irreg(Point(66, -14).buffer(21), -7, 7, 6, 10)]; B(soil()).add(prism(cu, 44, 46.6, .3), '#0d0a12')
        for i in range(-9, 10):   # tablas de cubierta, rotas donde el casco se abrió
            for a in range(-190, 190, 74):
                q = sbox(a+(i % 2)*30, i*6.6-3, a+(i % 2)*30+73, i*6.6+3).intersection(cu.buffer(-1)).difference(unary_union(rot)); [B(wood()).add(prism(g, 46, 51+RNG.uniform(-.8, .8), .7), pick(MA, .08)) for g in polys(q) if g.area > 40]
        for r_ in rot: [B(wood()).add(tr(cbox(RNG.uniform(12, 24), 5, 3, .8), r_.centroid.x+math.cos(a)*22, r_.centroid.y+math.sin(a)*20, 47, rot=a+RNG.uniform(-.3, .3), tilt=('Y', .25)), pick(MA, .1)) for a in np.arange(0, TAU, 1.0)]
        g = H_.difference(H_.buffer(-9)); slab(g.difference(sbox(-20, 50, 26, 80)), 46, 60, '#6a5660', wood(), 2); [B(wood(), True).add(tr(ball(3.6, 9), *H_.buffer(-4.5).exterior.interpolate(t, normalized=True).coords[0], 61), '#8d7682') for t in np.linspace(0, 1, 44)[:-1]]
        B(wood()).add(prism(Polygon([(-194, -32), (-194, 32), (-150, 50), (-112, 55), (-112, -55), (-150, -50)]), 46, 78, 4), '#4c3e48'); [B(wood()).add(prism(sbox(-190, -46+i*8.4, -115, -39+i*8.4).intersection(H_.buffer(-8)), 77, 81, .7), pick(MA, .08)) for i in range(12) if not sbox(-190, -46+i*8.4, -115, -39+i*8.4).intersection(H_.buffer(-8)).is_empty]; [B(wood()).add(tr(cbox(8, 26, 6, 1), -106+k*8, 0, 70-k*10), '#6a5862') for k in range(3)]   # castillo de popa y escalera
        B(wood()).add(tr(cbox(6, 6, 20, 1), -128, 0, 80), '#5a4a52'); B(wood(), True).add(tr(torus(13, 2.2, 26, 7), -124, 0, 103, tilt=('Y', .5)), '#a9845a'); [B(wood(), True).add(tr(tube([(-19*math.cos(a), -19*math.sin(a), 0), (19*math.cos(a), 19*math.sin(a), 0)], 1.6, 6), -124, 0, 103, tilt=('Y', .5)), '#a9845a') for a in (0, 1.05, 2.1)]
        for a in (-70, 10, 80):   # cañones por la borda
            for q in (-1, 1): yy = q*(52 if a < 60 else 40); B(metal(), True).add(tr(lathe([(6, 0), (7, 4), (5, 26), (6, 30), (4, 30), (3.4, 20)], 14), a, yy-q*14, 58, rot=0, tilt=('X', -q*1.5)), '#2f3340'); B(wood()).add(tr(cbox(16, 14, 6, 1.4), a, yy-q*12, 50), '#5a3f35')
        se = mat('jiron', .85, noise=.2, nscale=5, ao=.5, trans=.45)
        def vela_(P_, z0, sd):   # vela rasgada: malla ondulada con el borde bajo comido y agujeros
            R = random.Random(sd); n, m = 22, 14; V = []; A, B__, C_, D_ = map(np.array, P_)
            for j in range(m):
                for i in range(n): u, v = i/(n-1), j/(m-1); v2 = v*(1-.32*abs(math.sin(u*9+sd))-.12*math.sin(u*23)); p = (A*(1-u)+B__*u)*(1-v2)+(D_*(1-u)+C_*u)*v2; V.append((p[0], p[1], z0+9*math.sin(u*7+v*3+sd)-26*v))
            F = [[j*n+i, j*n+i+1, (j+1)*n+i+1, (j+1)*n+i] for j in range(m-1) for i in range(n-1) if R.random() > .02+.16*(j/m)**2]; C2 = np.array([lin('#b7c4b8')*(1-.45*(k//n)/m)+.05*math.sin(k*1.7) for k in range(len(V))]); B(se, True).add((np.array(V), F), C2)
        for (a, b), (c_, d_), w in (((-64, 0), (-150, 128), 7), ((30, 4), (120, 150), 7.6)): B(wood(), True).add(tr(cyl(w+3, 24, 14, 2), a, b, 48), '#54444e'); B(wood(), True).add(tube([(a+(c_-a)*.12, b+(d_-b)*.12, 72), ((a+c_)/2, (b+d_)/2, 52), (c_, d_, 8)], w, 12, w*.6), '#6a5862'); u = math.atan2(d_-b, c_-a)+math.pi/2; mx, my = a+(c_-a)*.66, b+(d_-b)*.66; B(wood(), True).add(tube([(mx-math.cos(u)*66, my-math.sin(u)*66, 40), (mx+math.cos(u)*66, my+math.sin(u)*66, 38)], 4, 9), '#7a6670'); w_ = u+math.pi/2 if a < 0 else u-math.pi/2; vela_([(mx-math.cos(u)*62, my-math.sin(u)*62), (mx+math.cos(u)*62, my+math.sin(u)*62), (mx+math.cos(u)*50-math.cos(w_)*74, my+math.sin(u)*50-math.sin(w_)*74), (mx-math.cos(u)*54-math.cos(w_)*66, my-math.sin(u)*54-math.sin(w_)*66)], 44, 3 if a < 0 else 5)
        B(wood(), True).add(tube([(168, 0, 48), (236, 6, 66)], 6, 10, 3.4), '#6a5862'); B(wood(), True).add(tr(cyl(11, 40, 14, 2), 96, 0, 48), '#54444e')
        for a, b in ((-190, -36), (-190, 36), (150, 0)): B(metal()).add(tr(lathe([(6, 0), (7, 3), (7, 5)], 8), a, b, 80 if a < 0 else 60), '#2b2838'); B(glow(4), True).add(tr(ball(6.4, 12), a, b, 90 if a < 0 else 70), '#7dffa8')
    grupo(en, X0, Y0, Z, -.3); c, q = math.cos(-.3), math.sin(-.3); L_ = lambda a, b: (X0+a*c-b*q, Y0+a*q+b*c); solmasa(Polygon([L_(*p) for p in ho]), 26); [(luz(*L_(a, b), 150, '120,255,165', .3), lamp(*L_(a, b), 120, '#6dffa0', 7, 8)) for a, b in ((-190, -36), (-190, 36), (150, 0))]; lamp(*L_(-20, 0), 150, '#8fe0c0', 14, 40)
    for i in range(46): t = RNG.random(); p = Polygon([L_(*k) for k in ho]).buffer(6).exterior.interpolate(t, normalized=True); B(soil(), True).add(tr(rock(RNG.uniform(10, 22), .45), p.x, p.y, Z-1, rot=RNG.uniform(0, 6)), pick(['#3f3a40', '#4a4348', '#353238'], .08))
    for a, b, k in ((-120, -100, .4), (60, -96, 1.2), (210, 60, 2)): px, py = L_(a, b); barril(px, py, 13)
    px, py = L_(-20, -108); B(wood()).add(tr(cbox(40, 28, 18, 3), px, py, Z, rot=.4), '#6b4a30'); [B(gold()).add(tr(cyl(4.4, 1.6, 12, .4), px+RNG.gauss(0, 12), py+RNG.gauss(3, 9), Z+18+RNG.uniform(0, 3), tilt=('X', RNG.uniform(-.5, .5))), '#ffd35c') for _ in range(34)]; B(wood(), True).add(tr(tr(lathe([(14, 0), (14, 38)], 16, ), 0, 0, 0), px-17, py-23, Z+19, rot=.4, tilt=('Y', 1.571)), '#7a583a') if 0 else None; sol(px, py, 22); lapida(*L_(128, 118), 1, .2)
def circulo():   # círculo de invocación: siete menhires, estrella que arde en violeta, cirios, cadenas y el libro en el altar
    seed(702); x, y = RIT; z = gz(x, y); [ringstones(x, y, a, b, n, z-3, 6, ['#6b6480', '#5f5874', '#554e69'], off=o) for a, b, n, o in ((40, 72, 14, 0), (76, 108, 24, .5), (112, 146, 34, .2), (150, 180, 42, .6))]; gl = glow(2.4)
    P7 = [(x+math.cos(i*TAU/7-1.571)*140, y+math.sin(i*TAU/7-1.571)*140) for i in range(7)]
    for i in range(7): a, b = P7[i], P7[(i+3) % 7]; g = LineString([a, b]).buffer(2.6, cap_style=2); slab(g, z+1, z+4.2+i*.12, '#b06cff', gl, .3)
    for r_, w in ((142, 3), (150, 1.6), (60, 2.4)): slab(circle(x, y, r_+w, 80).difference(circle(x, y, r_, 80)), z+1, z+4.4, '#b06cff', gl, .3)
    for i, (px, py) in enumerate(P7):
        a = i*TAU/7-1.571; mx, my = x+math.cos(a)*186, y+math.sin(a)*186; hh = RNG.uniform(60, 86)
        def me(): B(stone()).add(prism(irreg(rrect(-13, -21, 13, 21, 5), -2, 3, 40+i, 12), -4, hh, 5), pick(['#857d9c', '#756d8c', '#948caa'], .05)); B(gl, True).add(tube([(-14.4, -6, hh*.7), (-14.8, 4, hh*.5), (-14.6, -4, hh*.3)], 1.5, 6), '#c89aff'); B(gl).add(tr(prism(star(0, 0, 7, 3, 4), 0, 1, .2), 0, 0, hh), '#c89aff')
        grupo(me, mx, my, z, a); sol(mx, my, 24); vela(px, py); B(gl, True).add(tr(ball(4, 10), px, py, z+2), '#c89aff')
        q = (i+1) % 7; b = q*TAU/7-1.571; [B(metal(), True).add(tr(torus(4.4, 1.3, 10, 5), mx+(x+math.cos(b)*186-mx)*t, my+(y+math.sin(b)*186-my)*t, z+50-30*math.sin(math.pi*t), rot=t*9, tilt=('X', 1.2 if k % 2 else .2)), '#7a7690') for k, t in enumerate(np.linspace(.12, .88, 21))] if i % 2 == 0 else None
    B(stone()).add(tr(cyl(36, 20, 7, 4), x, y, z), '#5f5874'); B(stone()).add(tr(cyl(30, 6, 7, 2), x, y, z+20), '#857d9c'); B(cloth()).add(tr(cbox(34, 25, 5, 1.6), x, y, z+26, rot=.2), '#4a1f38'); [B(cloth()).add(tr(cbox(14.6, 22, 3, 1.2), x+math.cos(.2)*q*8, y+math.sin(.2)*q*8, z+30.4, rot=.2, tilt=('Y', q*.09)), '#efe4c8') for q in (-1, 1)]; [B(cloth()).add(tr(cbox(10, 1, .6, .1), x+math.cos(.2)*q*8-math.sin(.2)*k*3.4, y+math.sin(.2)*q*8+math.cos(.2)*k*3.4, z+34.2, rot=.2), '#5a3a58') for q in (-1, 1) for k in range(-2, 3)]; sol(x, y, 38)
    lamp(x, y+30, 110, '#b06cff', 20, 24); luz(x, y, 280, '180,110,255', .24)
def banquete():   # banquete de fantasmas: mesa larga servida desde hace un siglo, candelabros, asado, tartas y dos tronos
    seed(703); x, y = BAN; z = gz(x, y); rug(rrect(x-205, y-98, x+205, y+98, 14), z+1, '#5a2440', '#d9a23c'); [B(cloth()).add(tr(prism(star(0, 0, 13, 6, 8), 0, .6, .1), x+a, y+b, z+4.4), '#d9a23c') for a in (-180, 180) for b in (-74, 74)]
    B(cloth()).add(tr(cbox(330, 74, 30, 7), x, y, z+2), '#e6ddf0'); B(cloth()).add(tr(cbox(330, 24, 1.6, .5), x, y, z+32), '#6b3f9a'); [B(cloth(), True).add(tr(ball(4.4, 9), x-160+i*20, y+q*38, z+6), '#cfc4de') for i in range(17) for q in (-1, 1)]; solcaja(x, y, 334, 78)
    for i in range(6):
        for q in (-1, 1):
            a, b = x-134+i*53.6, y+q*25; B(gloss(), True).add(tr(lathe([(6, 0), (11, 2), (12, 3), (8, 2.4), (.3, 2)], 20), a, b, z+32), '#f4efe4'); [B(metal()).add(tr(cbox(1.6, 13, 1, .3), a+s_*14.6, b, z+32.4), '#c9ccd8') for s_ in (-1, 1)]; B(gold(), True).add(tr(lathe([(4, 0), (1.2, 2), (1.2, 7), (4.6, 9), (5, 15), (4, 15), (3, 10)], 14), a+14, b-q*13, z+32), '#e0b85a')
            k = (i*2+(q > 0)) % 5; B(gloss(), True).add(tr(ball(4.6, 10), a, b, z+36), ['#8a3a2a', '#6f8a3a', '#c2531a', '#7a3f9a', '#d9b45a'][k])
            sx, sy = a, y+q*66; B(wood()).add(tr(cbox(27, 25, 5, 2), sx, sy, z+18), '#5a3548'); B(cloth()).add(tr(cbox(21, 19, 4, 1.8), sx, sy, z+22), '#7a3a5a'); B(wood()).add(tr(cbox(27, 5, 42, 2), sx, sy+q*13, z+4), '#4a2c3c'); [B(gold(), True).add(tr(ball(2.6, 9), sx+s_*11, sy+q*13, z+48), '#e0b85a') for s_ in (-1, 1)]
    for q in (-1, 1): tx = x+q*190; B(wood()).add(tr(cbox(36, 44, 8, 3), tx, y, z+18), '#4a2c3c'); B(cloth()).add(tr(cbox(30, 34, 5, 2.4), tx-q*2, y, z+25), '#a33a4a'); B(wood()).add(tr(cbox(8, 50, 66, 3), tx+q*18, y, z+4), '#5a3548'); [B(gold(), True).add(tr(lathe([(4, 0), (5, 4), (.3, 13)], 8), tx+q*18, y+k*20, z+70), '#e0b85a') for k in (-1, 0, 1)]; [B(wood()).add(tr(cbox(34, 5, 8, 2), tx, y+k*21, z+30), '#5a3548') for k in (-1, 1)]; sol(tx, y, 24)
    for a in (-96, 0, 96):   # candelabros de cinco brazos
        B(gold(), True).add(tr(lathe([(9, 0), (4, 3), (2, 8), (2, 24), (3.4, 26)], 16), x+a, y, z+33), '#e0b85a')
        for k in range(5): q = k*TAU/5; ex, ey = x+a+math.cos(q)*12, y+math.sin(q)*12; B(gold(), True).add(tube([(x+a, y, z+50), (x+a+math.cos(q)*8, y+math.sin(q)*8, z+48), (ex, ey, z+56)], 1.2, 6), '#e0b85a'); B(stone(), True).add(tr(cyl(2.4, 9, 9, .4), ex, ey, z+57), '#f3e8d0'); B(glow(5), True).add(tr(lathe([(.2, 0), (1.7, 2.4), (.15, 8)], 8), ex, ey, z+66), '#ffb347')
        lamp(x+a, y+8, z+90, '#ffb060', 7, 8); luz(x+a, y, 140, '255,180,100', .26)
    def asado(): B(gloss(), True).add(tr((ball(1, 18)[0]*np.array([22, 15, 3]), ball(1, 18)[1]), 0, 0, 1), '#c9ccd8'); B(gloss(), True).add(tr((ball(1, 20)[0]*np.array([14, 10, 9]), ball(1, 20)[1]), 0, 0, 8), '#b8642c'); [B(gloss(), True).add(tube([(8, q*6, 9), (17, q*9, 7)], 3.6, 9, 2), '#c2743a') for q in (-1, 1)]; [B(leaf(), True).add(tr(rock(4, .5), math.cos(a)*18, math.sin(a)*12, 3), '#5f8a3a') for a in np.arange(0, 6, .8)]
    grupo(asado, x-48, y, z+33, .3)
    for a, c in ((48, '#e8862a'), (146, '#7a3f9a'), (-146, '#c2333a')): B(gloss(), True).add(tr(lathe([(13, 0), (16, 5), (14, 6.4), (.3, 7)], 22), x+a, y, z+33), '#d9a860'); B(gloss(), True).add(tr(cyl(12.4, 1.6, 22, .5), x+a, y, z+39), c); [B(gloss(), True).add(tr(ball(2, 8), x+a+math.cos(q)*8, y+math.sin(q)*8, z+41), '#fff4e2') for q in np.arange(0, 6.2, .9)]
    [calabaza(x+a, y+b, 15, True, .2*q, True) for a, b, q in ((-196, 122, 1), (0, 130, 0), (196, 122, -1))]
def laboratorio():   # laboratorio al raso: mesa de operaciones vacía, dos bobinas, cuadro de palancas, frascos y pararrayos
    seed(704); x, y = LAB; z = gz(x, y); pl = Polygon([(x+math.cos(i*TAU/8+.39)*158, y+math.sin(i*TAU/8+.39)*158) for i in range(8)]); slab(pl, z-4, z+4, '#4a4660', stone(), 3); cobbles(pl.buffer(-10), 34, z+3, 3.4, ['#6f6a86', '#625c78', '#7d7794'], gap=2.6)
    slab(circle(x, y, 92, 60).difference(circle(x, y, 87, 60)), z+5, z+8, '#e0a53a', metal(), .6)
    def mesa(): [B(metal()).add(tr(cbox(9, 9, 24, 2), a, b, 0), '#4a4f60') for a in (-46, 46) for b in (-18, 18)]; B(metal()).add(tr(cbox(124, 56, 7, 2.4), 0, 0, 24), '#8a92a6'); B(cloth()).add(tr(cbox(112, 46, 5, 2.4), 0, 0, 30), '#a8b8b0'); B(cloth()).add(tr(cbox(24, 34, 7, 3), -44, 0, 33), '#dfe6e0'); [B(cloth()).add(tr(cbox(8, 26, 3, 1), a, q*22, 35, rot=q*.4), '#6b3f2a') for a in (-14, 30) for q in (-1, 1)]; [B(gold()).add(tr(cbox(6, 5, 3.4, 1), a, q*32, 34, rot=q*.4), '#e0b85a') for a in (-14, 30) for q in (-1, 1)]; [B(gloss(), True).add(tube(cur([(a, 28, 31), (a+8, 48, 14), (a+30, 62, 5), (a+20, 96, 5)]), 2.4, 7), c) for a, c in ((-40, '#c0392c'), (-20, '#2f7ab0'))]
    grupo(mesa, x, y, z+4, -.35); solcaja(x, y, 126, 58, -.35)
    for q in (-1, 1):   # bobinas
        bx, by = x+q*106, y-62; B(wood(), True).add(tr(cyl(30, 10, 28, 2.4), bx, by, z+4), '#5a3f35'); B(gloss(), True).add(tr(cyl(15, 66, 24, 1), bx, by, z+14), '#b8642c'); [B(metal(), True).add(tr(torus(15.4, 1.3, 26, 5), bx, by, z+17+k*4.2), '#e08a4a') for k in range(15)]; B(metal(), True).add(tr(torus(20, 8, 34, 14), bx, by, z+90), '#c9d2e2'); B(glow(3), True).add(tr(ball(9, 14), bx, by, z+96), '#9fe0ff'); sol(bx, by, 30); luz(bx, by, 170, '130,210,255', .26); lamp(bx, by+24, 120, '#8fd8ff', 8, 10)
    cx, cy = x+8, y-122; B(metal()).add(tr(cbox(96, 30, 44, 4), cx, cy, z+4), '#5f6a5a'); B(metal()).add(tr(cbox(88, 24, 6, 2), cx, cy+2, z+46, tilt=('X', .2)), '#7f8a78'); [B(gloss(), True).add(tr(cyl(7.4, 2.4, 20, .6), cx-32+k*20, cy-2, z+52), '#f4efe4') or B(gloss()).add(tr(cbox(1.2, 6, 1, .2), cx-32+k*20, cy-3, z+54.6, rot=k*.9), '#c0392c') for k in range(3)]; [B(glow(3), True).add(tr(ball(2.6, 9), cx+26, cy-7+k*7, z+53), c) for k, c in enumerate(('#ff5a4a', '#ffd23f', '#5dff9a'))]; B(metal(), True).add(tube([(cx+40, cy, z+48), (cx+44, cy+4, z+72)], 2.4, 7), '#c9d2e2'); B(gloss(), True).add(tr(ball(5, 12), cx+44, cy+4, z+75), '#c0392c'); solcaja(cx, cy, 98, 34)
    ex, ey = x-128, y+46; B(wood()).add(tr(cbox(34, 104, 40, 3), ex, ey, z+4), '#5a4048'); solcaja(ex, ey, 36, 106); [B(wood()).add(tr(cbox(9.4, 108, 5, 1.2), ex-14.4+k*9.6, ey, z+44), ['#6a4632', '#5c3b2a', '#735038', '#61402e'][k]) for k in range(4)]; [B(metal()).add(tr(cbox(40, 5, 1.4, .4), ex, ey+q*46, z+49), '#3a3440') for q in (-1, 1)]
    for k in range(5): c = ['#7dffa8', '#ff9a4a', '#b06cff', '#7de0ff', '#ff6a8a'][k]; py = ey-42+k*21; B(glow(.9), True).add(tr(cyl(7, 15, 16, 1.4), ex, py, z+49), c); B(glass('#eafcff')).add(tr(lathe([(8.4, 0), (8.6, 14), (4, 19), (3.6, 24)], 18), ex, py, z+48), '#eafcff'); B(wood(), True).add(tr(cyl(3.7, 4, 14, 1), ex, py, z+70), '#a9753f'); luz(ex, py, 40, '200,255,220', .16)
    px, py = x+126, y+62; B(metal(), True).add(tube([(px, py, z), (px, py, z+130)], 4, 9, 2.4), '#8a92a6'); [B(metal(), True).add(tube([(px+math.cos(a)*26, py+math.sin(a)*26, z+2), (px, py, z+54)], 2.4, 7), '#6f7688') for a in (.4, 2.5, 4.6)]; B(gold(), True).add(tr(ball(6, 12), px, py, z+132), '#ffd35c'); sol(px, py, 15); [B(gloss(), True).add(tube(cur([(px, py+4, z+8), ((px+x)/2, py+26, z+7), (x+40, y+18, z+8)]), 2.6, 7), '#2b2838')]
    [B(gloss()).add(tr(prism(g_, 0, .9, .1), x+30+k*30, y+72+k*17+(10 if k % 2 else -10), z+7, rot=.5, s=1.15), '#4fae62') for k in range(4) for g_ in [unary_union([circle(4, 0, 5.4, 20), circle(-6, (1 if k % 2 else -1), 3.8, 18)]).convex_hull]+[circle(11.6-abs(j-(1 if k % 2 else 2))*1.1, -4.6+j*3.1, 1.7, 10) for j in range(4)]]   # huellas verdes: el paciente se fue
def reloj():   # la torre del reloj, caída: sillares en hilera, esfera rajada, engranajes y campana
    seed(705); x, y = REL; z = gz(x, y); ex, ey = x-30, y+52
    for i in range(34): t = RNG.random(); a, b = x+20+t*120+RNG.gauss(0, 14), y-20-t*120+RNG.gauss(0, 22); s_ = RNG.uniform(24, 42); B(stone()).add(tr(cbox(s_, s_*.72, RNG.uniform(16, 26), 4), a, b, z+RNG.uniform(-6, 14), rot=RNG.uniform(0, 3), tilt=('X', RNG.uniform(-.35, .35))), pick(PI+['#857d9c'], .06)); sol(a, b, s_*.5)
    for k in range(5): a = -2.3+k*.4; B(stone()).add(tr(cbox(40, 26, 58+k % 2*20, 4), x+96+math.cos(a)*62, y-96+math.sin(a)*62, z, rot=a+1.57), pick(PI, .05)); sol(x+96+math.cos(a)*62, y-96+math.sin(a)*62, 24)
    B(stone(), True).add(tr(lathe([(92, -3), (92, 10), (86, 16), (80, 13), (79, 9), (.3, 9)], 48), ex, ey, z), '#5a4a78'); B(gold(), True).add(tr(torus(86, 4, 60, 9), ex, ey, z+14), '#e0b85a'); B(gloss(), True).add(tr(cyl(79, 3, 60, .5), ex, ey, z+9), '#efe6d2'); slab(circle(ex, ey, 54, 60).difference(circle(ex, ey, 52.4, 60)), z+12, z+12.8, '#8a6a4a', cloth(), .1)
    for i, n in enumerate(('XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI')): a = i*TAU/12-math.pi/2; words(n, ex+math.cos(a)*66, ey+math.sin(a)*66, 15 if len(n) < 4 else 12, z+12, .8, '#2b1f38', rot=-(a+math.pi/2)); [B(cloth()).add(tr(cbox(4 if k else 6, 1.4, .8, .1), ex+math.cos(a+k*TAU/60)*51, ey+math.sin(a+k*TAU/60)*51, z+12.2, rot=a+k*TAU/60), '#2b1f38') for k in range(5)]
    for P_ in ([(0, 0), (18, -14), (30, -36), (52, -44), (76, -62)], [(30, -36), (40, -58), (36, -84)], [(18, -14), (44, -8), (60, 8)]): slab(LineString([(ex+a, ey+b) for a, b in P_]).buffer(1.5), z+11.6, z+13.1, '#1c1426', cloth(), .1)
    solmasa(circle(ex, ey, 88), 24) if 0 else None
    for a, b, r_, n, c, h in ((-104, -56, 40, 16, '#b8864a', 3), (-52, -78, 26, 12, '#8a92a6', 14), (-128, 8, 19, 10, '#c9a24a', 2)): gear(x+a, y+b, r_, n, c, 8, z+h, metal()); B(soil()).add(tr(cyl(r_*.2, 1, 14, .2), x+a, y+b, z+h+8), '#1c1426'); sol(x+a, y+b, r_*.7) if r_ > 30 else None
    def cam(): B(gold(), True).add(lathe([(33, 0), (31, 5), (23, 22), (19, 38), (11, 47), (.3, 49)], 30), '#c9963a'); B(gold(), True).add(tr(torus(28, 1.8, 34, 7), 0, 0, 9), '#8a6424'); B(metal(), True).add(tr(torus(7, 2.4, 16, 7), 0, 0, 52, tilt=('X', 1.4)), '#6f7688')
    inclina(cam, x+96, y+66, z+20, .9); sol(x+96, y+74, 30); vela(x-120, y+118); vela(x+44, y+136)
def vidente():   # rincón de la vidente: carromato, tienda morada, mesa con su bola, cartas y cojines
    seed(706); x, y = VID; z = gz(x, y); tienda(x-62, y-74, 116, 116, .2, '#6b3f9a', '#e0b85a', 74, tipo='cono')
    def ca():
        [B(wood(), True).add(tr(tr(torus(17, 3.4, 24, 8), 0, 0, 0, tilt=('X', math.pi/2)), a, q*37, 17), '#a9753f') for a in (-42, 42) for q in (-1, 1)]; B(wood()).add(tr(cbox(130, 66, 42, 5), 0, 0, 16), '#2f5a66'); [B(gold()).add(tr(cbox(6, 69, 44, 1.6), a, 0, 16), '#e0b85a') for a in (-60, 60)]
        V = []; n = 16
        for a in (-70, 70): V += [(a, -38+76*i/n, 58+22*math.sin(math.pi*i/n)) for i in range(n+1)]
        B(wood(), True).add((np.array(V), [[i, n+1+i, n+2+i, i+1] for i in range(n)]), '#7a3348'); [B(gold(), True).add(tube([(a, -38+76*i/n, 59.4+22*math.sin(math.pi*i/n)) for i in range(n+1)], 2.2, 7), '#e0b85a') for a in (-70, -23, 23, 70)]; [B(gold()).add(tr(prism(star(0, 0, 9, 4, 5), 0, 1.4, .3), a, 0, 81), '#ffd35c') for a in (-46, 0, 46)]; [B(wood()).add(tr(cbox(11, 30, 5, 1), 78+k*11, 0, 14-k*6), '#a9753f') for k in range(3)]; B(metal(), True).add(tr(lathe([(6, 0), (5, 24), (9, 26), (1, 34)], 14), -30, 20, 70), '#3a3548')
    grupo(ca, x+62, y-84, z, .42); solcaja(x+62, y-84, 134, 70, .42); luz(x+62, y-60, 120, '255,190,110', .2)
    rug(circle(x-4, y+52, 74), z+1, '#3a2a6a', '#e0b85a'); [B(cloth()).add(tr(prism(star(0, 0, 8, 3.4, 5), 0, .7, .1), x-4+math.cos(a)*54, y+52+math.sin(a)*54, z+4.3, rot=a), '#ffd35c') for a in np.arange(0, TAU, TAU/9)]
    B(cloth(), True).add(tr(lathe([(32, 0), (29, 10), (30, 26), (28, 28), (.3, 28)], 28), x-4, y+48, z+2), '#7a3f9a'); B(gold(), True).add(tr(torus(29, 1.6, 34, 6), x-4, y+48, z+29), '#e0b85a'); B(gold(), True).add(tr(lathe([(10, 0), (6, 4), (8, 8)], 16), x-4, y+44, z+30), '#e0b85a'); B(glow(1.1), True).add(tr(ball(9, 20), x-4, y+44, z+46), '#c0a8ff'); B(glass('#eadcff'), True).add(tr(ball(12.6, 26), x-4, y+44, z+46), '#eadcff'); sol(x-4, y+48, 32); lamp(x-4, y+66, z+84, '#c08aff', 7, 8); luz(x-4, y+46, 150, '190,130,255', .3)
    [B(cloth()).add(tr(cbox(8, 12, .8, .2), x-24+k*8, y+66-abs(k-2)*2, z+30.4+k*.2, rot=(k-2)*.22), '#f4efe4' if k % 2 else '#c0392c') for k in range(5)]
    [B(cloth(), True).add(tr((ball(1, 16)[0]*np.array([17, 15, 8]), ball(1, 16)[1]), x-4+math.cos(a)*56, y+50+math.sin(a)*52, z+8, rot=a), c) for a, c in ((.6, '#c0506a'), (2.4, '#e0a53a'), (4.0, '#2f7a8a'))]
    P_ = [(x-112, y+18), (x-70, y+124), (x+66, y+122), (x+112, y+14)]; [guirnalda(*P_[i], *P_[i+1], z+52, ('#ffd98a', '#b06cff', '#7dffa8'), 7) for i in range(3)]; [(B(wood(), True).add(tube([(*p, 0), (*p, z+54)], 3, 7), '#4a3a44'), sol(*p, 8)) for p in P_]
def calabazar():   # calabazar: surcos con matas enredadas, carreta a medio cargar, espantapájaros y cerca vencida
    seed(707); x, y = CAB; z = gz(x, y); reg = irreg(rrect(x-172, y-132, x+150, y+138, 30), -8, 8, 90, 40)
    for i in range(6):
        yy = y-104+i*44; B(soil(), True).add(tube([(x-150+k*24, yy+5*math.sin(k*.9+i), z-5) for k in range(13)], 15, 10), '#4a362e')
        for k in range(11):
            a, b = x-146+k*28+RNG.uniform(-6, 6), yy+RNG.uniform(-5, 5)
            if math.hypot(a-x-86, b-y-66) < 74 or math.hypot(a-x+60, b-y+14) < 30: continue
            s_ = RNG.choice([10, 13, 17, 21]); calabaza(a, b, s_, RNG.random() < .16, RNG.uniform(-.4, .4), False, z+4) if RNG.random() < .72 else None; matas(a+NR.normal(0, 14, 4), b+NR.normal(0, 9, 4), RNG.uniform(11, 17), ['#4f7a3a', '#3f6a38', '#6a8a42'], ['#ffb02e'] if k % 3 == 0 else None, k=8, alto=.9); B(leaf(), True).add(tube(cur([(a, b, z+8), (a+12, b-9, z+11), (a+24, b+4, z+7), (a+32, b-3, z+9)]), 1.6, 6), '#5a7a3a')
    def carr():
        [B(wood(), True).add(tr(tr(torus(22, 3.4, 26, 8), 0, 0, 0, tilt=('X', math.pi/2)), 6, q*34, 22), '#8a6448') for q in (-1, 1)]; [B(wood()).add(tr(cbox(96, 9, 5, 1.2), 0, -25+k*10, 26), pick(['#9a7252', '#8a6448'])) for k in range(6)]; [B(wood()).add(tr(cbox(96, 4, 16, 1.2), 0, q*30, 28), '#7a583f') for q in (-1, 1)]; [B(wood(), True).add(tube([(-46, q*20, 28), (-116, q*15, 12)], 3.4, 8), '#7a583f') for q in (-1, 1)]
    grupo(carr, x+86, y+66, z, -.3); solcaja(x+86, y+66, 104, 74, -.3); [calabaza(x+86+math.cos(-.3)*a-math.sin(-.3)*b, y+66+math.sin(-.3)*a+math.cos(-.3)*b, s_, k == 4, RNG.uniform(-.5, .5), False, z+h) for k, (a, b, s_, h) in enumerate(((-28, -12, 15, 31), (-26, 14, 13, 31), (4, -14, 16, 31), (6, 13, 15, 31), (32, 2, 18, 31), (-10, 2, 13, 50)))]
    espantapajaros(x-60, y+14, z); sol(x-60, y+14, 14)
    for i in range(12):   # cerca de tablas
        a, b = x-178, y-134+i*25; [B(wood()).add(tr(cbox(6, 6, 34+RNG.uniform(-4, 6), 1.4), a, b, z, tilt=('Y', RNG.uniform(-.16, .16))), pick(['#6a5862', '#5a4a52'])), B(wood()).add(tr(cbox(4, 26, 5, 1), a+3, b+12, z+20, tilt=('X', RNG.uniform(-.12, .12))), '#7a6670'), sol(a, b, 9)] if i not in (4, 5) else None
    [barril(x+a, y+b, 14) for a, b in ((166, -40), (176, -8))]
def rincones(): barco(); circulo(); banquete(); laboratorio(); reloj(); vidente(); calabazar()
def arboles():
    pr = unary_union([Point(x, y).buffer(r*.96) for x, y, r in SITIOS]+[L.buffer(62) for L in CAL.values()]); reg = sbox(46, 46, 3154, 3154).difference(pr)
    for i, (x, y) in enumerate(dispersa(reg, 130, 118, 3, 60)):
        if math.hypot(x-1196, y-1923) < 4: x, y = 1092, 1936   # salía de dentro de la casa morada: al lado
        k = RNG.random()
        if k < .62: copa(x, y, RNG.uniform(56, 92), 'c' if RNG.random() < .66 else 'm', i % 2, trunk='#4a3853')
        else: seco(x, y, RNG.uniform(56, 82))
    R2 = sbox(20, 20, 3180, 3180).difference(unary_union([Point(x, y).buffer(r*.8) for x, y, r in SITIOS]+[L.buffer(44) for L in CAL.values()]))
    for x, y in dispersa(R2, 230, 64, 5):
        k = RNG.random(); z = gz(x, y)
        if k < .22: rocas([(x, y, RNG.uniform(10, 24))], PI)
        elif k < .42: calabaza(x, y, RNG.uniform(9, 16), RNG.random() < .4, RNG.uniform(-.4, .4), False)
        elif k < .52: lapida(x, y, RNG.choice([0, 1, 2]), RNG.uniform(-.25, .25))
        elif k < .62: seta(x, y, RNG.uniform(8, 15))
        elif k < .9: matas(x+NR.normal(0, 12, 6), y+NR.normal(0, 10, 6), RNG.uniform(10, 18), ['#3f5a4a', '#5a7a52', '#4a3f6b'], [RNG.choice(['#ff9a3a', '#b06cff', '#e8e0f0'])] if RNG.random() < .4 else None, k=9, alto=1.3)
        else: B(wood(), True).add(tube([(x-40, y, z+9), (x+36, y+14, z+8)], 11, 12, 9), '#4a3a44'); solcaja(x-2, y+7, 80, 22, .18, 0)
    [farol(*p) for p in [(1240, 1640), (980, 1780), (2040, 1610), (2240, 1770), (1990, 1100), (2240, 1200), (1250, 1080), (1060, 930), (1470, 2230), (1120, 2220), (1720, 2130), (1930, 2360), (2050, 2110), (2330, 2250), (2560, 2170)]]
def suelo_():
    CAM = unary_union(M.CAM); shapely.prepare(CAM)
    def cf(X, Y, Z):
        n1, n2, n3 = fnoise(X, Y, .004, 1), fnoise(X, Y, .018, 2), fnoise(X, Y, .08, 3, 2); t = np.clip(.5+.3*n1+.25*n2+.1*n3, 0, 1); c = ramp(t, [(0, '#2b3a3f'), (.4, '#3a5247'), (.7, '#4a6650'), (1, '#6b7a52')])
        m = np.clip(1-shapely.distance(CAM, shapely.points(X, Y))/26+n3*.4, 0, 1)[..., None]*.6; c = c*(1-m)+lin('#4a4058')*m
        for x, y, r, col in [(*C, 300, '#4a4058'), (*CIR, 260, '#6b5442'), (*MAI, 330, '#5a4638'), (*CIE, 300, '#33402f'), (*CEM, 380, '#3f4a4f'), (*FER, 250, '#4d4458'), (*BAR, 200, '#4a4348'), (*RIT, 190, '#4d3f66'), (*BAN, 190, '#54424e'), (*LAB, 170, '#454a58'), (*REL, 160, '#4f4a5c'), (*VID, 160, '#54425a'), (*CAB, 190, '#5a4638')]: p = (1-sm((np.hypot(X-x, Y-y)+n2*50-r)/110))[..., None]*.7; c = c*(1-p)+lin(col)*(1+.25*n3[..., None])*p
        return c
    suelo(cf, 6); seed(9); g = cienaga.g; reg = sbox(6, 6, 3194, 3194).difference(CAM.buffer(8)).difference(g.buffer(16)).difference(unary_union([Point(*C).buffer(276), Point(CIR[0]-40, CIR[1]-40).buffer(170), sbox(MAI[0]-300, MAI[1]-230, MAI[0]+300, MAI[1]+230), Point(*RIT).buffer(176), sbox(BAN[0]-206, BAN[1]-100, BAN[0]+206, BAN[1]+100), Point(*LAB).buffer(156), Point(REL[0]-30, REL[1]+52).buffer(94), Point(VID[0]-4, VID[1]+52).buffer(76)])); briznas(reg, .016, ('#2f4a42', '#5f7f58', '#8fa56a'), (5, 11), 2.4)
    for _ in range(5200):   # hojas caídas
        px, py = RNG.uniform(10, 3190), RNG.uniform(10, 3190)
        if g.contains(Point(px, py)) or math.hypot(px-REL[0]+30, py-REL[1]-52) < 82: continue
        q = np.array([(-5, 0, 0), (0, -2.8, .7), (5.6, 0, 0), (0, 2.8, .7)])*RNG.uniform(.6, 1.15); B(leaf(), True).add(tr((q, [[0, 1, 2, 3]]), px, py, gz(px, py)+3+RNG.uniform(0, 3), rot=RNG.uniform(0, 6)), pick(['#e8761c', '#c2451a', '#f0a83a', '#8a3a2a', '#7a4fa8'], .12))
# ---------------------------------------------------------------- piezas
def elip(x, y, z, a, b, c, col, m=None, rot=0): q = ball(1, 24); B(m or mat('pelo', .85), True).add(tr((q[0]*np.array([a, b, c]), q[1]), x, y, z, rot=rot), col)
def murcielago(): c = '#3a2f52'; elip(0, 0, 10, 9, 5, 5, c); elip(8, 0, 11, 5, 5, 4.6, '#4a3d66'); [B(cloth()).add(tr(lathe([(2.6, 0), (.3, 7)], 4), 8, q*3.4, 14), c) for q in (-1, 1)]; [B(glow(2), True).add(tr(ball(1.2, 8), 11.6, q*2.2, 13.4), '#ffcf3a') for q in (-1, 1)]; [B(cloth(), True).add((np.array([(5, q*3, 11), (12, q*20, 13), (6, q*38, 11), (-4, q*33, 9), (-2, q*26, 11), (-10, q*21, 9), (-5, q*14, 11), (-11, q*8, 9), (-5, q*3, 10)]), [[0, 1, 2, 3, 4, 5, 6, 7, 8] if q > 0 else [8, 7, 6, 5, 4, 3, 2, 1, 0]]), '#5b4a80') for q in (-1, 1)]; [B(cloth(), True).add(tubo([(4, q*4, 11.6), (12, q*20, 13.8), (6, q*38, 11.6)], 1.4, 6, .6), '#2b2240') for q in (-1, 1)]
def fantasma():   # sábana vieja: pliegues que nacen en la cabeza, bajo rasgado que se va quedando atrás y manos que salen de la tela
    m = mat('sabana', .6, ao=.75, noise=.06, bump=.25, bscale=30); V = []; n, k = 72, 15
    for j in range(k):
        q = j/(k-1); r = 14.6*math.sin(min(1, q*2.2+.04)*math.pi/2)*(1+.12*q)
        for a in np.linspace(0, TAU, n+1)[:-1]: atras = (1-math.cos(a))/2; w = q**1.3*(.13*math.sin(a*7+1)+.08*math.sin(a*11)); l = q*q*(12+17*atras*(1+.35*math.sin(a*9)+.2*math.sin(a*17+2))); V.append((math.cos(a)*r*(1+w)-l*atras-q*q*5, math.sin(a)*r*(1+w)*(1-.34*q*q*atras), 36-26*q-7*q*q*(1-atras)))
    F = [[j*n+i, (j+1)*n+i, (j+1)*n+(i+1) % n, j*n+(i+1) % n] for j in range(k-1) for i in range(n)]; B(m, True).add((np.array(V), F), '#e6e9ff'); B(m, True).add(tr((ball(1, 24)[0]*np.array([9, 9, 3]), ball(1, 24)[1]), 0, 0, 34.6), '#eef0ff')
    [elip(8.6, q*4.8, 32.6, 2.7, 2.5, 2.6, '#140f28', gloss()) for q in (-1, 1)]; elip(12.6, 0, 27.4, 2, 3, 3.4, '#140f28', gloss()); [B(m, True).add(tubo([(2, q*12, 25), (9, q*16.5, 25), (15, q*14, 24)], 4.6, 12, 2.6), '#e6e9ff') for q in (-1, 1)]; [B(m, True).add(tube([(15, q*14, 24), (19, q*(14+d), 23.4)], 1.4, 6, .8), '#eef0ff') for q in (-1, 1) for d in (-2, 0, 2)]
def bruja():   # sobre su escoba
    B(wood(), True).add(tube([(-34, 0, 14), (36, 0, 16)], 1.7, 9), '#8c5a2e'); [B(mat('paja', .95, noise=.3), True).add(tubo([(-28, 0, 14), (-40, q*2, 14), (-56, q*3.4, 12)], 1.3, 6, .5), pick(['#d9a84a', '#b8853a'])) for q in np.linspace(-3, 3, 17)]; B(cloth(), True).add(lathe([(12, 8), (10, 16), (6, 26)], 24), '#3d2f5a'); [B(cloth(), True).add(tubo([(-6, q*3, 20), (-20, q*5, 18), (-34, q*7+3*math.sin(q), 16)], 4.4, 8, 1.6), '#4a3a6b') for q in np.linspace(-1.6, 1.6, 5)]; elip(3, 0, 30, 6.4, 6, 6, '#a8d08a'); elip(9.6, 0, 29, 3, 1.4, 1.4, '#a8d08a'); [elip(-1-i*2, q*5.4, 29-i*2, 4.4, 3, 3.4, '#e8761c') for i in range(3) for q in (-1, 1)]; B(cloth(), True).add(tr(lathe([(15, 0), (14.4, 1.6), (8, 3), (5, 11), (2.4, 19), (.4, 24)], 30), 1, 0, 34, tilt=('Y', -.25)), '#2b2240'); B(cloth(), True).add(tr(torus(7.8, 1.6, 26, 7), .4, 0, 38, tilt=('Y', -.25)), '#e8761c'); [B(cloth(), True).add(tubo([(2, q*8, 22), (12, q*8, 20), (18, q*2, 18)], 3, 9, 2.4), '#3d2f5a') for q in (-1, 1)]
def calabacero(): [elip(4, q*4.6, 2, 6, 3, 2.2, '#2b2f3a') for q in (-1, 1)]; B(cloth(), True).add(lathe([(12, 0), (10.6, 10), (7, 20), (4, 24)], 22), '#4f6b3a'); B(cloth(), True).add(tr(torus(6.4, 2.6, 22, 8), 0, 0, 23), '#c5313a'); calabaza(0, 0, 11.4, False, 0, False, 22); [B(glow(3)).add((np.array([(9, q*2, 32), (10.2, q*5.6, 31), (7.4, q*4, 36)]), [[0, 1, 2] if q > 0 else [2, 1, 0]]), '#ffd35c') for q in (-1, 1)]; [B(cloth(), True).add(tubo([(1, q*9, 19), (8, q*12, 16), (14, q*9, 14)], 3.4, 9, 2.8), '#4f6b3a') for q in (-1, 1)]; B(metal(), True).add(tr(lathe([(4.6, 0), (4, 6), (1.4, 8)], 10), 19, 9, 8), '#e8b84a'); B(glow(3), True).add(tr(ball(3.4, 10), 19, 9, 12), '#ffb03a')
def esqueleto(): h = '#ece6d6'; [elip(3, q*4, 2, 5, 2, 1.6, h, gloss()) for q in (-1, 1)]; [B(gloss(), True).add(tubo([(5-abs(q)*.5, -9+0*q, 20-i*3.4), (7, 0, 20-i*3.4), (5, 9, 20-i*3.4)], 1.1, 7), h) for i in range(3) for q in (1,)]; B(gloss(), True).add(tubo([(-1, -11, 21), (0, 0, 23), (-1, 11, 21)], 1.8, 8), h); elip(2.6, 0, 30, 7.4, 6.6, 6.6, h, gloss()); [elip(8, q*2.8, 30.6, 2, 1.8, 2, '#1a1530', gloss()) for q in (-1, 1)]; [B(gloss(), True).add(tubo([(-1, q*11, 21), (6, q*13, 16), (13, q*8, 17)], 1.4, 7), h) for q in (-1, 1)]; B(cloth(), True).add(tr(lathe([(10.6, 0), (10.4, 1.6), (7, 2.4), (6.8, 10), (.4, 10.6)], 26), -5.5, 0, 32, tilt=('Y', -.3)), '#2b2438'); B(cloth(), True).add(tr(torus(7, 1.3, 24, 7), -6, 0, 35.4, tilt=('Y', -.3)), '#b06cff')
def piezas(out):
    for i, (c, b, s) in enumerate([(NAR, 21, 0), (NAR, 22, 1), (MOR, 23, 0), (MOR, 24, 1)]): seed(500+i); bush(130+i*260, 130, 100, 0, cols=c, blobs=crown(100, b), leafs=8, dens=.07)
    for i, (f, k) in enumerate([(murcielago, 1.4), (fantasma, 1.62), (bruja, 1.15), (calabacero, 2.1), (esqueleto, 2.3), (maquina, .98), (ataud, 1.3)]): seed(700+i); grupo(f, 65+i*130+[0, 14, 8, 0, 0, -3, 0][i], 325, 0, 0, k)
    shoot(out, 0, 0, 1040, 390, 1.4, 40, alpha=True)
if __name__ == '__main__': correr('cementerio', [empedrado, plaza, circo, camposanto, mansion, espiral, maizal, cienaga, tren, rincones, arboles, suelo_], {'piezas': piezas})
