"""Tren en marcha (3200×3200): «El Lucero», expreso de vapor sin techo visto desde arriba, nueve coches y cada uno distinto. La foto del tren lleva transparencia y debajo desfila un paisaje que casa
consigo mismo cada 1600 px (pieza `paisaje`). Los coches miden lo mismo que en `trainWagons()` (js/12-dibujo.js). python tren.py salida.png [escala] [muestras] [caja] · … paisaje · … piezas"""
from mapa import *
import gente as ge
mundo(3200, lambda X, Y: np.zeros(np.shape(X))); M.sol = dict(sun=2.7, elev=40, az=-140, warm=(1, .82, .6), sky=(.55, .6, .95), skyk=.95, soft=4)
X0, X1, CX, GAP = 1250, 1950, 1600, 44; W_ = []; y_ = 180
for k in range(9): L_ = 380 if k == 0 else 270; W_.append((y_, y_+L_)); y_ += L_+GAP
LAT, CAO, VER = '#e0b04a', '#6a3a22', '#1f4a40'; NOG = ['#7a4a2a', '#8a5632', '#6c4024', '#96603a']
import os
def pol(x, y, a, r): return x+math.cos(a)*r, y+math.sin(a)*r
def el(x, y, z, a, b, c, col, m=None, rot=0): B(m or cloth(), True).add(tr((ball(1, 20)[0]*np.array([a, b, c]), ball(1, 20)[1]), x, y, z, rot=rot), col)
def pul(): return mat('pulido', .2, noise=.06, coat=.8, ao=.5)
def tarima(x0, y0, x1, y1, cols, an=17, espiga=False, z=0):
    slab(sbox(x0, y0, x1, y1), z-5, z, '#2a180f', soil(), .2)
    if not espiga:
        for i, x in enumerate(np.arange(x0, x1-1, an)):
            y = y0-RNG.uniform(0, 90)
            while y < y1: e = y+RNG.uniform(70, 150); a, b = max(y0, y+.6), min(y1, e-.6); b-a > 4 and B(wood()).add(tr(cbox(min(an, x1-x)-1, b-a, 4, .8), x+min(an, x1-x)/2, (a+b)/2, z), pick(cols, .06)); y = e
    else:
        R = sbox(x0, y0, x1, y1); s = 45; w = 15; D = max(x1-x0, y1-y0)*1.5; n = int(D/w); m = int(D/s)
        for i in range(-n, n):
            for j in range(-m, m):   # espiga de verdad: cada pareja se repite en (w,w) y (s,-s)
                u, v = i*w+j*s, i*w-j*s
                if abs(u) > D or abs(v) > D: continue
                for p in (sbox(u+.5, v+.5, u+w-.5, v+s-.5), sbox(u+w+.5, v+.5, u+w+s-.5, v+w-.5)):
                    p = shapely.affinity.translate(shapely.affinity.rotate(p, 45, origin=(0, 0)), (x0+x1)/2, (y0+y1)/2).intersection(R)
                    if p.area > 30: [B(wood()).add(prism(g, z-2, z+4, .8), pick(cols, .06)) for g in polys(p)]
def alfombra(x0, y0, x1, y1, c, c2=LAT, z=4): rug(rrect(x0, y0, x1, y1, 8), z, c, c2); n = int((y1-y0)/46); [slab(star((x0+x1)/2, y0+(i+.5)*(y1-y0)/n, 9, 4, 4), z+2.4, z+3, c2, cloth(), .2) for i in range(n)]
def lampara(x, y, z=30, c='#ffc878', r=9, fl=.08): B(gold(), True).add(tr(lathe([(7, 0), (3, 2), (2, z-6)], 16), x, y, 4), LAT); B(glow(3.4), True).add(tr(lathe([(r*1.3, 0), (r, 9), (r*.6, 12), (.4, 12.4)], 22), x, y, z), c); luz(x, y, 130, '255,205,130', fl); lamp(x, y, z+28, c, 6, 7)
def aplique(x, y): B(gold(), True).add(tr(cyl(5, 26, 12, 1), x, y, 10), LAT); B(glow(5), True).add(tr(ball(6, 14), x, y, 40), '#ffd48a'); luz(x, y, 100, '255,205,130', .06)
def caja_coche(k, c1=VER, c2=CAO):   # paredes con ventanas, zócalo, cornisa dorada y testeros con fuelle
    y0, y1 = W_[k]; y0 = 300 if k == 0 else y0; L = y1-y0
    slab(sbox(X0-30, y0-8, X1+30, y1+8), -46, -5, '#15181d', stone(), 1)
    for s in (-1, 1):
        x = CX+s*358; B(gloss()).add(tr(cbox(16, L+12, 74, 3), x, y0+L/2, -34), c1); B(gloss()).add(tr(cbox(9, L+12, 40, 2), x+s*11, y0+L/2, -34), mix(c1, '#000000', .35)); B(gold()).add(tr(cbox(4, L+10, 3, .8), x+s*10, y0+L/2, 6), LAT); B(wood()).add(tr(cbox(4, L, 34, 1), x-s*10, y0+L/2, 4), c2); B(gold()).add(tr(cbox(6, L+12, 5, 1.4), x, y0+L/2, 40), LAT)
        n = max(2, int(L/86))
        for i in range(n): yy = y0+(i+.5)*L/n; B(glass('#bfe4ff')).add(tr(cbox(11, 52, 6, 1.6), x, yy, 41), '#bfe4ff'); B(glow(.7)).add(tr(cbox(8, 48, 1, .2), x, yy, 41), '#ffd9a0'); [B(gold()).add(tr(cbox(13, 3, 9, .8), x, yy+q, 40), LAT) for q in (-27, 27)]; el(x-s*17, yy+34, 24, 4, 7, 18, '#8a2436'); el(x-s*17, yy-34, 24, 4, 7, 18, '#8a2436')
        wall(x-8 if s < 0 else x-8, y0-10, 16, L+20)
    for y, on in ((y0, k > 0), (y1, k < 8)):
        for s in (-1, 1): B(gloss()).add(tr(cbox(262, 14, 74, 3), CX+s*227, y, -34), c1); B(gold()).add(tr(cbox(262, 5, 4, 1), CX+s*227, y, 40), LAT); B(gold(), True).add(tr(cyl(4, 52, 12, 1), CX+s*97, y, -4), LAT)
        if not on: B(gloss()).add(tr(cbox(210, 14, 74, 3), CX, y, -34), c1); B(gold()).add(tr(cbox(210, 5, 4, 1), CX, y, 40), LAT); wall(X0-16, y-8, X1-X0+32, 16)
def fuelles():
    for k in range(8):
        y = W_[k][1]; [B(cloth()).add(tr(cbox(12, 5, 44, 1.6), CX+s*(104+(j % 2)*6), y+4+j*6, -6), '#22252c') for s in (-1, 1) for j in range(7)]; B(metal()).add(tr(cbox(190, GAP, 5, 1), CX, y+GAP/2, -2), '#5a626c'); [B(metal()).add(tr(cbox(176, 2, 1.4, .3), CX, y+4+j*5.4, 3), '#8a939e') for j in range(8)]; [B(gold()).add(tr(cbox(4, GAP, 3, .6), CX+s*92, y+GAP/2, 2), LAT) for s in (-1, 1)]
        for s in (-1, 1): B(metal(), True).add(tr(cyl(15, 7, 22, 2), CX+s*220, y+GAP/2, -20), '#5f6772'); B(metal()).add(tr(cbox(26, GAP, 10, 2), CX+s*220, y+GAP/2, -28), '#4a525c'); wall(X0 if s < 0 else CX+95, y, 255, GAP)
def butaca(x, y, a, c, w=46): grupo(lambda: (B(cloth()).add(tr(cbox(38, w, 13, 4), 0, 0, 5), c), B(cloth()).add(tr(cbox(11, w+4, 30, 4), -20, 0, 4), mix(c, '#000000', .18)), [B(wood()).add(tr(cbox(36, 6, 21, 2), 1, s*(w/2+1), 4), CAO) for s in (-1, 1)], [B(gold(), True).add(tr(ball(1.4, 6), -8+(i % 3)*9, -w*.28+(i//3)*w*.28, 18), LAT) for i in range(9)], B(cloth()).add(tr(cbox(12, w*.5, 2, .6), -20, 0, 33), '#f4ead8')), x, y, 0, a); solcaja(x-math.cos(a)*4, y-math.sin(a)*4, 44, w+6, a, 0)
def mesa(x, y, w=46, d=44, m=None): B(gold(), True).add(tr(cyl(5, 20, 14, 1), x, y, 4), LAT); B(pul()).add(tr(cbox(w, d, 4, 1.4), x, y, 24), '#7a4426'); m and m(x, y, 28); solcaja(x, y, w, d)
def te(x, y, z): B(cloth(), True).add(tr(cyl(19, .8, 26, .2), x, y, z), '#fff6e6'); [B(gloss(), True).add(tr(cyl(4.6, 5, 16, .8), x+q, y+p, z+.6), '#ffffff') for q, p in ((-10, -6), (9, 8))]; B(gold(), True).add(tr(ball(6, 14), x+2, y-6, z+4), LAT); B(cloth(), True).add(tr(cyl(5, 4, 14, 1), x-6, y+9, z+1), '#c8703a')
def maceta(x, y, r=14): pot(x, y, r, ['#ff9ab8', '#fff'], 4); sol(x, y, r)
# ---------------------------------------------------------------- coches
def locomotora():   # morro aerodinámico con franjas de latón, chimenea, domos; detrás, la cabina con caldera
    m = gloss(); Q = Polygon([(X0-14, 306), (X0-10, 170), (X0+50, 60), (X0+170, -18), (CX, -46), (X1-170, -18), (X1-50, 60), (X1+10, 170), (X1+14, 306)]).buffer(-20).buffer(20)
    for i in range(9): q = Q.buffer(-i*20); z = 10+70*math.sin((i+1)/9*1.45); [B(m).add(prism(p, -40 if i == 0 else 0, z, 9), [VER, '#24564a'][i % 2] if i < 8 else '#2c6456') for p in polys(q.intersection(sbox(0, -200, 3200, 300)))]
    for i in (1, 3, 5): z = 10+70*math.sin((i+1)/9*1.45); r = Q.buffer(-i*20-3); [B(gold()).add(prism(p, z-1, z+3.4, 1), LAT) for p in polys(r.difference(r.buffer(-5)).intersection(sbox(0, -200, 3200, 300)))]
    B(gold(), True).add(tr(cyl(46, 12, 48, 4), CX, 26, 60), LAT); B(glow(8), True).add(tr(cyl(34, 6, 40, 3), CX, 26, 72), '#fff0b8'); luz(CX, 26, 260, '255,240,190', .05); slab(star(CX, 26, 22, 9, 5), 78, 81, '#f6d060', gold(), .8)
    B(metal(), True).add(tr(lathe([(40, 0), (34, 10), (30, 36), (40, 46), (34, 47), (26, 30)], 40), CX, 128, 80), '#2a2f36'); B(soil(), True).add(tr(cyl(27, 2, 36, .3), CX, 128, 104), '#0a0a0c'); DATA['humo'] = [[CX, 128]]
    for y, r in ((205, 32), (268, 22)): B(gold(), True).add(tr((ball(1, 32)[0]*np.array([r, r, 24]), ball(1, 32)[1]), CX, y, 82), LAT)
    for s in (-1, 1):
        [B(gold(), True).add(tube([(CX+s*q, 90, 74), (CX+s*q, 292, 74)], 4, 10), '#c86a3a') for q in (74, 92)]; [B(metal()).add(tr(cbox(86, 5, 3, 1), CX+s*200, 130+k*17, 64-k*.6), '#3f7a6a') for k in range(9)]; B(glow(6), True).add(tr(ball(13, 20), CX+s*214, 26, 50), '#ffe6a0'); B(gold(), True).add(tr(torus(14, 3, 28, 8), CX+s*214, 26, 50), LAT)
    B(gold()).add(tr(cbox(170, 34, 5, 2), CX, 178+66, 100), LAT) if False else None
    y0, y1 = 300, W_[0][1]; caja_coche(0); tarima(X0, y0, X1, y1, ['#565c66', '#4a5059', '#626973'], 30)
    B(metal()).add(tr(cbox(470, 66, 58, 6), CX, 344, 0), '#2a2f36'); [B(gold(), True).add(tube([(CX-226+k*38, 312, 60), (CX-226+k*38, 366, 60), (CX-226+k*38, 380, 40)], 3.4, 8), ['#c86a3a', LAT][k % 2]) for k in range(13) if not 4 < k < 8]
    B(metal(), True).add(tr(cyl(50, 6, 44, 2), CX, 372, 20), '#1c2026'); B(glow(5)).add(tr(cbox(74, 16, 22, 3), CX, 376, 8), '#ff8a2a'); luz(CX, 400, 190, '255,140,60', .45); lamp(CX, 420, 26, '#ff8a3a', 22, 12)
    for i, x in enumerate((1392, 1440, 1488, 1712, 1760, 1808)): B(gold(), True).add(tr(cyl(17, 7, 30, 2), x, 340, 58), LAT); B(gloss(), True).add(tr(cyl(13.6, 1, 28, .2), x, 340, 65), '#f8f2e2'); B(gloss()).add(tr(cbox(11, 2, 1, .2), x+3, 340, 66, rot=i*1.1), '#c8303a')
    for x in (1420, 1470, 1730, 1780): B(metal(), True).add(tube([(x, 384, 14), (x, 408, 50)], 2.6, 8), '#c8ced6'); B(gloss(), True).add(tr(ball(6, 12), x, 409, 52), '#d8323a')
    solcaja(CX, 344, 470, 72); wall(X0, 300, 700, 12)
    for s in (-1, 1): butaca(CX+s*232, 446, -math.pi/2, '#2f4a7a', 50)
    for s in (-1, 1):   # carboneras
        x = CX+s*288; B(metal()).add(tr(cbox(100, 62, 30, 3), x, 518, 0), '#3a414a'); [B(soil(), True).add(tr(rock(RNG.uniform(7, 13), .8), x+RNG.uniform(-40, 40), 518+RNG.uniform(-22, 22), 30+RNG.uniform(0, 7)), pick(['#1a1c22', '#24272e', '#121418'])) for _ in range(44)]; solcaja(x, 518, 100, 62)
    B(wood(), True).add(tube([(1690, 530, 10), (1746, 500, 8)], 2.4, 7), '#b88850'); B(metal()).add(tr(cbox(24, 18, 3, 1), 1684, 533, 6, rot=-.5), '#9aa2ac')
def salon(k=1):   # sofás, piano de cola y araña de cristal
    y0, y1 = W_[k]; caja_coche(k, '#5a1f2e'); tarima(X0, y0, X1, y1, NOG, espiga=True); alfombra(CX-92, y0+16, CX+92, y1-16, '#7a1f32'); ym = (y0+y1)/2
    x, y = X0+118, y0+78; P_ = Polygon([(-62, -44), (62, -44), (62, 4), (40, 26), (14, 34), (0, 54), (-30, 62), (-58, 48), (-62, 20)]).buffer(4)
    def piano(): [B(gold(), True).add(tr(cyl(4, 24, 10, .6), a, b, 0), LAT) for a, b in ((-50, -30), (50, -30), (-30, 44))]; B(pul()).add(prism(P_, 24, 38, 2), '#17161c'); B(gold()).add(prism(P_.buffer(-7).difference(sbox(-80, -60, 80, -18)), 37, 39, .4), '#c8963a'); [B(metal(), True).add(tube([(-46+q*7, -16, 40), (-50+q*5.4, 46-abs(q-4)*2-q*2, 40)], .5, 4), '#f4e8c0') for q in range(14)]; B(gloss()).add(tr(cbox(112, 17, 2, .4), 0, -36, 38), '#fffdf6'); [B(gloss()).add(tr(cbox(3.6, 10, 2, .5), -52+q*7.6, -39, 40), '#14141a') for q in range(15) if q % 7 not in (2, 6)]
    grupo(piano, x, y, 4, -math.pi/2); solcaja(x, y, 112, 124); B(cloth()).add(tr(cbox(24, 48, 17, 4), x-82+0, y, 4), '#7a1f32') if False else None
    for s, x, yy, a in ((1, X1-54, y0+72, math.pi), (1, X1-54, y1-70, math.pi), (-1, X0+54, y1-64, 0)): butaca(x, yy, a, '#2f6a5a', 92)
    mesa(X1-128, ym-2, 50, 50, te); lampara(X1-44, ym, 34); lampara(X0+44, y1-124, 34); maceta(X0+34, y0+26, 13) if False else None; maceta(X1-34, y1-14-10, 12) if False else None
    B(gold(), True).add(tr(torus(34, 2, 40, 7), CX, ym, 120), LAT) if False else None
def clasico(k, c='#2f4a8a', cc=VER):   # butacas enfrentadas con mesita y lámpara
    y0, y1 = W_[k]; caja_coche(k, cc); tarima(X0, y0, X1, y1, ['#8a5a36', '#96643e', '#7c4e2e']); alfombra(CX-84, y0+16, CX+84, y1-16, mix(lin(c), lin('#000'), .35))
    for s in (-1, 1):
        for i in range(2):
            y = y0+70+i*130
            for u in (48, 112): butaca(CX+s*(350-u), y-34, math.pi/2, c, 50); butaca(CX+s*(350-u), y+40, -math.pi/2, c, 50)
            B(pul()).add(tr(cbox(66, 26, 4, 1.4), CX+s*304, y+3, 26), '#7a4426'); lampara(CX+s*326, y+3, 32, r=6.4); B(cloth()).add(tr(cbox(22, 15, 1, .2), CX+s*288, y+3, 30, rot=.3), '#f4ead8'); solcaja(CX+s*270, y+3, 130, 30)
        for i in range(3): yy = y0+30+i*105; [B(gold(), True).add(tube([(CX+s*338, yy-30, 46), (CX+s*318, yy-30, 47), (CX+s*318, yy+30, 47), (CX+s*338, yy+30, 46)], 1.6, 6), LAT)]; B(leaf()).add(tr(cbox(17, 36, 13, 3), CX+s*329, yy+RNG.uniform(-9, 9), 47), pick(['#a85a2e', '#3f6a8a', '#7a3f5a', '#6a7a3a']))
def cafeteria(k=3):
    y0, y1 = W_[k]; caja_coche(k, '#2f3f6a'); R = sbox(X0, y0, X1, y1); slab(R, -5, 0, '#2a2a30', soil(), .2)
    for i in range(20):
        for j in range(8): B(mat('loseta', .14, noise=.04, coat=.9, ao=.4)).add(tr(cbox(34, 33, 4, .8), X0+17.5+i*35, y0+17+j*33.7), ['#f4ece0', '#2c3040'][(i+j) % 2])
    x = X0+82; B(pul()).add(tr(cbox(46, 214, 38, 4), x, (y0+y1)/2, 4), '#6a3420'); B(gloss()).add(tr(cbox(54, 222, 4, 1.4), x, (y0+y1)/2, 42), '#f0e6d8'); B(gold(), True).add(tube([(x+30, y0+34, 14), (x+30, y1-34, 14)], 2.4, 8), LAT); solcaja(x, (y0+y1)/2, 54, 222)
    B(gold(), True).add(tr(lathe([(13, 0), (13, 22), (9, 30), (3, 34), (4, 38)], 26), x, y0+62, 46), LAT); B(metal()).add(tr(cbox(30, 44, 26, 4), x, y0+112, 46), '#c83a34'); [B(gloss(), True).add(tr(cyl(4.6, 6, 14, .8), x-12+(q % 3)*11, y0+146+(q//3)*11, 46), '#fff') for q in range(6)]
    for q, c in enumerate(('#7a4526', '#ffd0dc', '#f4e2a0')): yy = y0+182+q*27; B(gloss(), True).add(tr(cyl(13, 2, 26, .6), x, yy, 46), '#ffffff'); B(cloth(), True).add(tr(cyl(10, 9, 26, 2), x, yy, 48), c); [el(*pol(x, yy, a, 7), 58, 1.8, 1.8, 1.8, '#e02a3a', gloss()) for a in np.linspace(0, TAU, 6)[:-1]]
    for q in range(12): B(gloss(), True).add(tr(lathe([(4, 0), (4.4, 12), (1.6, 17), (1.6, 23)], 12), X0+22, y0+36+q*18, 30), ['#2f7a4a', '#8a2436', '#c8963a', '#2f5a8a'][q % 4])
    B(wood()).add(tr(cbox(26, 224, 26, 2), X0+20, (y0+y1)/2, 4), NOG[0])
    for q in range(5): B(gold(), True).add(tr(cyl(3, 16, 10, .6), x+58, y0+50+q*43, 4), LAT); B(cloth(), True).add(tr(cyl(13, 8, 24, 3), x+58, y0+50+q*43, 20), '#c83a4a'); sol(x+58, y0+50+q*43, 11)
    for q in range(3):
        y = y0+50+q*85; B(gold(), True).add(tr(cyl(5, 20, 14, 1), X1-104, y, 4), LAT); B(pul(), True).add(tr(cyl(27, 4, 40, 1.6), X1-104, y, 24), '#7a4426'); te(X1-104, y, 28); sol(X1-104, y, 26); [butaca(X1-104+s*48, y, 0 if s < 0 else math.pi, '#c8963a', 38) for s in (-1, 1)]
    [aplique(X1-14, y0+q) for q in (92, 178)]; [luz(x+30, y0+q, 120, '255,210,140', .06) for q in (70, 200)]
def biblioteca(k=4):   # estanterías, chimenea de cobre, ajedrez y globo terráqueo
    y0, y1 = W_[k]; caja_coche(k, '#3f2f5a'); tarima(X0, y0, X1, y1, ['#6a4026', '#754a2c', '#5e3820'], espiga=True); alfombra(CX-92, y0+16, CX+92, y1-16, '#2a3f6a')
    for x, yy, L in ((X0+22, (y0+y1)/2, 240), (X1-22, y0+78, 130)):
        B(wood()).add(tr(cbox(34, L, 54, 2), x, yy, 4), '#5a341e'); y = yy-L/2+5
        while y < yy+L/2-8: w = RNG.uniform(4, 9); B(cloth()).add(tr(cbox(RNG.uniform(18, 25), w-.8, RNG.uniform(3, 8), .8), x+RNG.uniform(-2, 2), y+w/2, 58), pick(['#a83a3a', '#3f6a9a', '#4a8a5a', '#d8a83a', '#7a4a8a', '#e8dcc0', '#2f3a5a'])); y += w
        solcaja(x, yy, 38, L)
    x, y = X0+150, y0+90; mesa(x, y, 62, 62); [B(gloss()).add(tr(cbox(6.4, 6.4, 1, .2), x-22.4+i*6.4, y-22.4+j*6.4, 28), ['#f0e2c4', '#5a341e'][(i+j) % 2]) for i in range(8) for j in range(8)]; [B(gloss(), True).add(tr(lathe([(2.4, 0), (1.2, 4), (2, 6), (.3, 8)], 10), x-22.4+RNG.randint(0, 7)*6.4, y-22.4+RNG.randint(0, 7)*6.4, 29), ['#fff8e8', '#1c1a20'][q % 2]) for q in range(15)]; [butaca(x+s*60, y, 0 if s < 0 else math.pi, '#7a4a2a', 48) for s in (-1, 1)]
    x, y = X0+120, y1-54; B(gold(), True).add(tr(torus(27, 2.4, 40, 7), x, y, 32), LAT); V = ball(24, 40); n = np.sin(V[0][:, 0]*.2+1)*np.cos(V[0][:, 1]*.24)+.5*np.sin(V[0][:, 0]*.5+V[0][:, 1]*.4); C = np.where((n > .25)[:, None], lin('#7aa85a'), lin('#3f86b8')); B(gloss(), True).add(tr(V, x, y, 34), C); sol(x, y, 28); lampara(X0+200, y1-34, 34)
    x, y = X1-52, y1-62; B(mat('cobre', .3, metal=1, noise=.1, ao=.6), True).add(tr(lathe([(36, 0), (34, 20), (22, 34), (10, 40), (9, 54)], 36), x, y, 4), '#c8703a'); B(glow(5)).add(tr(cbox(8, 30, 14, 2), x-34, y, 10), '#ff8a2a'); luz(x-50, y, 170, '255,150,70', .4); lamp(x-70, y, 24, '#ff8a3a', 14, 9); sol(x, y, 38); butaca(X1-150, y1-66, 0, '#8a2436', 54); lampara(X1-150, y0+40, 34); butaca(X1-110, y0+104, math.pi, '#8a2436', 54) if False else None
    B(cloth()).add(tr(cbox(17, 22, 3, .6), X1-150, y1-66, 20, rot=.5), '#f4ead8')
def equipaje(k=5):
    y0, y1 = W_[k]; caja_coche(k, '#5a4a2a'); tarima(X0, y0, X1, y1, ['#8a7050', '#7c6446', '#96795a'], 24)
    def maleta(x, y, w, d, h, c, a, z=4): grupo(lambda: (B(leaf()).add(tr(cbox(w, d, h, 4), 0, 0), c), [B(gold()).add(tr(cbox(4, d+1.4, h+1, 1), q*w*.3, 0), '#5a341e') for q in (-1, 1)], [B(gold()).add(tr(cbox(6, 6, 1.4, .3), a_*w*.44, b*d*.4, h), LAT) for a_ in (-1, 1) for b in (-1, 1)], RNG.random() < .7 and B(cloth(), True).add(tr(cyl(6, .6, 18, .1), RNG.uniform(-6, 6), RNG.uniform(-4, 4), h), pick(['#e2453a', '#ffd23f', '#3f8fd8', '#fff']))), x, y, z, a)
    for s in (-1, 1):
        for i in range(4):
            y = y0+36+i*66; x = CX+s*290; w, d = RNG.uniform(84, 104), RNG.uniform(44, 54); maleta(x, y, w, d, 26, pick(['#8a4a2a', '#3f5a7a', '#6a3a4a', '#4a6a4a', '#a8743a']), RNG.uniform(-.06, .06)); solcaja(x, y, w, d); RNG.random() < .8 and maleta(x+RNG.uniform(-8, 8), y+RNG.uniform(-4, 4), w*.68, d*.74, 18, pick(['#c89a5a', '#7a3a2a', '#5a7a8a', '#d8b878']), RNG.uniform(-.3, .3), 30)
    x, y = CX-168, y1-62; B(metal()).add(tr(cbox(70, 60, 6, 1), x, y, 4), '#8a7a4a'); [B(gold(), True).add(tube([(x-32+q*9, y-26, 10), (x-32+q*9, y-20, 46), (x-32+q*9, y+20, 46), (x-32+q*9, y+26, 10)], 1.4, 6), LAT) for q in range(8)]; el(x, y, 18, 15, 11, 10, '#e8a85a'); el(x+14, y-3, 24, 8, 8, 8, '#e8a85a'); solcaja(x, y, 70, 60)   # jaula con un gato dormido
    crate(CX+172, y0+52, 52, .2, 4); sol(CX+172, y0+52, 32); crate(CX+166, y0+50, 30, -.3, 56); barrel(CX-176, y0+44, 20, 40, 4); sol(CX-176, y0+44, 21)
    grupo(lambda: ([B(metal(), True).add(tr(torus(23, 2, 34, 7), q, 0, 8), '#22252c') for q in (-32, 32)], [B(metal(), True).add(tube([(q, 0, 8), (q+math.cos(a)*22, math.sin(a)*22, 8)], .6, 4), '#c8ced6') for q in (-32, 32) for a in np.linspace(0, TAU, 11)[:-1]], B(gloss(), True).add(tube([(-32, 0, 11), (-6, -16, 13), (22, -13, 13), (32, 0, 11)], 2.4, 8), '#d8323a'), B(gloss(), True).add(tube([(-32, 0, 11), (0, 8, 13), (22, -13, 13)], 2.2, 8), '#d8323a'), B(leaf(), True).add(tr(cbox(15, 7, 5, 2), -6, -20, 11), '#5a341e')), CX+196, y1-40, 4, .15); solcaja(CX+196, y1-40, 104, 40)
    [aplique(CX+s*336, y0+140) for s in (-1, 1)]
def literas(k=6):
    y0, y1 = W_[k]; caja_coche(k, '#24406a'); tarima(X0, y0, X1, y1, NOG); alfombra(CX-84, y0+16, CX+84, y1-16, '#24406a')
    for s in (-1, 1):
        for i in range(2):
            y = y0+68+i*134; x = CX+s*254; c = [['#c8503a', '#3f7a9a'], ['#d8a03a', '#7a4a8a']][i][s > 0]; B(wood()).add(tr(cbox(178, 84, 16, 3), x, y, 4), CAO); B(cloth()).add(tr(cbox(168, 74, 13, 5), x, y, 18), '#f6efe2'); B(cloth()).add(tr(cbox(112, 78, 7, 5), x-s*22, y, 28), c); [B(cloth()).add(tr(cbox(112, 5, 1, .3), x-s*22, y+q, 35), mix(c, '#ffffff', .4)) for q in (-22, 0, 22)]; B(cloth()).add(tr(cbox(34, 56, 10, 5), x+s*60, y, 30), '#ffffff'); B(cloth()).add(tr(cbox(8, 78, 3, 1), x+s*28, y, 34), '#fffaf0'); solcaja(x, y, 178, 84)
            if (i+(s > 0)) % 2: el(x+s*52, y, 41, 10, 9, 8, '#e6b48c'); el(x+s*56, y, 43, 10, 9.6, 8, pick(['#4a2f1c', '#c8743a'])); el(x-s*20, y, 36, 46, 20, 9, c)
        y = (y0+y1)/2+1; B(pul()).add(tr(cbox(60, 34, 26, 3), CX+s*312, y, 4), '#7a4426'); lampara(CX+s*322, y, 40, r=7); B(wood()).add(tr(cbox(90, 7, 54, 2), CX+s*200, y, 4), CAO) if False else None; solcaja(CX+s*312, y, 60, 34)
def invernadero(k=7):   # coche jardín: bancales, limonero, fuente y arcos de hierro
    y0, y1 = W_[k]; caja_coche(k, '#2f5a3a', '#d8ccb0'); cobbles(sbox(X0, y0, X1, y1), 34, -3, 6, ['#d8cdb4', '#c8bca2', '#e4dac4'], gap=3)
    for s in (-1, 1):
        r = rrect(min(CX+s*340, CX+s*176), y0+16, max(CX+s*340, CX+s*176), y1-16, 14); curb(r, 9, 2, 13, ['#b8734a', '#a8643e', '#c88458']); slab(r.buffer(-7), 4, 9, '#33261c', soil(), 1); flowerbed(r.buffer(-9), 10, ['#ff8fb8', '#ffd84a', '#ffffff', '#b88af0', '#ff8a4a'], dens=.018, size=5.4); solmasa(r, 20)
        for i in range(3): x, y = CX+s*262, y0+58+i*78; bush(x, y, 34, 16, cols=[('#1f4f2b', '#2f7a3a', '#58a845', '#b8e070'), ('#1f5a4a', '#2f8a6a', '#5ac08a', '#b8f0c0'), ('#4a2a5a', '#7a4a9a', '#b07ad8', '#e8c8ff')][(i+(s > 0)) % 3], blobs=crown(31, i+3*(s > 0), 7), leafs=5.4, dens=.13, flowers=(['#ffe04a', '#ff9a3a'] if i == 0 else ['#fff'], .05))
        for i in range(9): x, y = CX+s*RNG.uniform(186, 330), y0+RNG.uniform(26, 244); [B(leaf(), True).add(tube(cur([(x, y, 12), (*pol(x, y, a, 13), 30), (*pol(x, y, a, 27), 20)]), 2.4, 6, .6), pick(['#3f8a45', '#5aa850', '#2f7040'])) for a in np.linspace(0, TAU, 8)[:-1]]
    for i in range(4): y = y0+36+i*66; B(metal(), True).add(tube([(CX+math.cos(a)*346, y, 40+math.sin(a)*62) for a in np.linspace(0, math.pi, 40)], 2.2, 7), '#f0ead8')
    x, y = CX, (y0+y1)/2; ringstones(x, y, 25, 36, 14, 2, 11, ['#e8e0d0', '#d8cfbc'], b=2); B(mat('charco', .02, noise=0, ao=0, coat=1), True).add(tr(cyl(26, 1, 34, .2), x, y, 9), '#4ab0c0'); B(stone(), True).add(tr(lathe([(6, 0), (3, 12), (11, 18), (12, 21), (9, 20)], 24), x, y, 8), '#f0e8d8'); sol(x, y, 34); luz(x, y, 170, '255,235,180', .03)
def mirador(k=8):   # cola: salón mirador con ventanal curvo, telescopio y gran sofá
    y0, y1 = W_[k]; caja_coche(k, '#5a1f2e'); tarima(X0, y0, X1, y1, ['#8a5a36', '#96643e', '#7c4e2e'], espiga=True); x, y = CX, y1-20
    slab(Point(CX, y1-4).buffer(230).intersection(sbox(X0, y0, X1, y1-9)), 3, 5, '#24406a', cloth(), .4); slab(Point(CX, y1-4).buffer(222).difference(Point(CX, y1-4).buffer(214)).intersection(sbox(X0, y0, X1, y1-9)), 5, 6, LAT, cloth(), .2)
    for a in np.linspace(math.pi+.24, TAU-.24, 9): px, py = pol(CX, y1-4, a, 172); (abs(px-CX) > 104) and butaca(px, py, a+math.pi, '#c8963a', 48)
    B(gold(), True).add(tr(lathe([(17, 0), (6, 3), (4, 30)], 20), CX, y1-46, 6), LAT); B(gold(), True).add(tube([(CX, y1-80, 34), (CX, y1-46, 40), (CX, y1-8, 50)], 7, 16, 11), LAT); sol(CX, y1-44, 22)
    Q = Polygon([(X0-14, y1+4), (X0+20, y1+44), (X0+150, y1+82), (CX, y1+94), (X1-150, y1+82), (X1-20, y1+44), (X1+14, y1+4)]); slab(Q, -46, 6, '#5a1f2e', gloss(), 5); slab(Q.buffer(-10), 5, 9, '#3a2418', wood(), 1); [B(gold(), True).add(tube([(p[0], p[1], 6), (p[0], p[1], 32)], 2, 7), LAT) for p in [Q.buffer(-5).exterior.interpolate(t).coords[0] for t in np.linspace(0, Q.buffer(-5).exterior.length, 46)] if p[1] > y1+12]; g = [p for p in Q.buffer(-5).exterior.coords if p[1] > y1+10]; B(gold(), True).add(tube(sorted([(a, b, 33) for a, b in g]), 2.8, 8), LAT)
    for s in (-1, 1): B(glow(8), True).add(tr(ball(10, 18), CX+s*250, y1+52, 14), '#ff3a3a'); luz(CX+s*250, y1+52, 110, '255,60,60', .1); lampara(CX+s*312, y0+40, 34); maceta(CX+s*318, y0+100, 14); butaca(CX+s*226, y0+50, 0 if s < 0 else math.pi, '#2f6a5a', 60)
    slab(star(CX, y0+100, 38, 15, 8), 5.6, 7, "#e8bc4c", cloth(), .3)
def rastros():   # lo que deja quien viaja: cada coche cuenta algo a ras de suelo (nada choca)
    G = random.Random(19); y = lambda k, v: W_[k][0]+v; en = lambda fn, a, b, rot=0, s=1, z=4.6: grupo(fn, a, b, z, rot, s)
    def hoja(q=0, c='#f8f1de'): B(cloth()).add(tr(cbox(17, 23, .5, .1), 0, 0, q), c); [B(cloth()).add(tr(cbox(12-(i % 3)*2.2, .9, .2, 0), -(i % 3)*1.1, -8+i*3.2, q+.5), '#6b6258') for i in range(6)]
    def partitura(q=0): B(cloth()).add(tr(cbox(18, 24, .5, .1), 0, 0, q), '#fbf5e4'); [B(cloth()).add(tr(cbox(14, .4, .2, 0), 0, -9+i*6+j*.9, q+.5), '#8a8070') for i in range(4) for j in range(4)]; [B(gloss(), True).add(tr(ball(.9, 8), -5+k*3.6, -8+i*6+(k*7+i*3) % 4*.7, q+.7), '#1c1a20') for i in range(4) for k in range(4)]
    def libro_(c, ab=False):
        if ab: B(leaf()).add(tr(cbox(32, 22, 1, .4), 0, 0), c); [B(cloth(), True).add(tr(cbox(14, 19.4, 3, 1.3), q*7.4, 0, .8), '#f7efdb') for q in (-1, 1)]; [B(cloth()).add(tr(cbox(10, .8, .2, 0), q*7.4, -7+i*2.6, 3.9), '#8a8070') for q in (-1, 1) for i in range(6)]
        else: B(cloth()).add(tr(cbox(15, 21, 3.6, .3), .7, 0, .7), '#f3e9d0'); B(leaf()).add(tr(cbox(17, 22.4, 1, .4), 0, 0, 4.2), c); B(leaf()).add(tr(cbox(17, 22.4, .8, .3), 0, 0), c); B(gold()).add(tr(cbox(10, 1.2, .3, .1), 0, -5, 5.2), LAT); B(gold()).add(tr(cbox(10, 1.2, .3, .1), 0, 5, 5.2), LAT)
    def zapatilla(c): B(cloth(), True).add(tr(prism(Polygon([(-9, -3.4), (-3, -3.6), (5, -4.6), (9, -2.6), (10, 0), (9, 2.6), (5, 4.6), (-3, 3.6), (-9, 3.4)]).buffer(1), 0, 2.4, 1), 0, 0), mix(c, '#ffffff', .55)); B(cloth(), True).add(tr((ball(1, 16)[0]*np.array([6.4, 5.4, 4.6]), ball(1, 16)[1]), 5, 0, 1.6), c)
    def par(a, b, rot, c): en(lambda: zapatilla(c), a, b, rot); en(lambda: zapatilla(c), a-math.sin(rot)*12+3, b+math.cos(rot)*12, rot+.24)
    def gafas(): [B(metal(), True).add(tr(torus(4.2, .6, 20, 6), q, 0, 1), '#c8a24a') for q in (-5, 5)]; B(metal(), True).add(tube([(-1, 0, 1.4), (1, 0, 1.4)], .5, 6), '#c8a24a'); [B(metal(), True).add(tube([(q*9, 0, 1), (q*11, 9, 1), (q*9, 13, 1)], .5, 6), '#c8a24a') for q in (-1, 1)]
    def gato(c, r, p): el(0, 0, 6, 17, 13, 9, c); el(12, -7, 8, 8.4, 7.8, 7, c); [B(cloth()).add(tr(lathe([(3, 0), (.3, 6)], 8), 14+q, -12+q*.7, 12), r) for q in (-5, 4)]; B(cloth(), True).add(tube(cur([(-13, 7, 5), (-3, 15, 5), (10, 11, 5), (17, 2, 5)], 3), 3.6, 10, 2.4), r); [B(cloth(), True).add(tube(cur([(q-2, -10+abs(q)*.4, 13), (q, -2, 15.6), (q-2, 8, 11)], 2), 1.3, 6, .8), r) for q in (-8, -3, 2)]; el(17, -5, 7, 3.4, 3.6, 3.4, p)
    def cestito(): B(cloth(), True).add(tr(torus(23, 5, 36, 10), 0, 0, 6), '#b8854a'); [B(wood(), True).add(tr(torus(23+q, 1.2, 36, 6), 0, 0, 9+abs(q) % 2), '#8a5c30') for q in (-3, 0, 3)]; B(cloth(), True).add(tr(cyl(20, 5, 30, 2.4), 0, 0, 1), '#c8505a'); gato('#e8923a', '#b8621c', '#fff3dc')
    def ovillo(c): B(cloth(), True).add(tr(ball(9, 20), 0, 0, 8), c); [B(cloth(), True).add(tr(torus(8.7, .8, 28, 6), 0, 0, 8, tilt=('X', q)), mix(c, '#ffffff', .22)) for q in (.4, .9, 1.4, 1.9, 2.5)]; B(cloth(), True).add(tube(cur([(8, 3, 1), (20, 9, 1), (26, 0, 1), (38, 4, 1), (44, 14, 1)], 3), .8, 6), c)
    def violin():
        F = Polygon([(-52, -9), (-30, -15), (12, -17), (44, -20), (54, -10), (54, 10), (44, 20), (12, 17), (-30, 15), (-52, 9)]).buffer(4); B(leaf()).add(prism(F, 0, 8, 2), '#2a2026'); B(cloth()).add(prism(F.buffer(-4), 7, 8.6, .4), '#7a1f3a')
        K = unary_union([Point(36, 0).buffer(14.5), Point(14, 0).buffer(11.5), sbox(12, -8, 34, 8)]).buffer(-3).buffer(3); B(pul()).add(prism(K, 8, 13, 1.6), '#b0561f'); B(pul()).add(tr(cbox(52, 4, 3, .8), -8, 0, 12.4), '#1c1418'); B(pul(), True).add(tr(ball(3.4, 12), -36, 0, 13), '#8a4218'); [B(metal(), True).add(tube([(-34, q, 16), (34, q*1.4, 16)], .25, 4), '#f0ead8') for q in (-1.4, -.5, .5, 1.4)]; B(pul()).add(tr(cbox(2, 10, 3, .4), 26, 0, 13), '#e8c890'); B(pul()).add(tr(cbox(11, 5, 2, .6), 43, 0, 13), '#1c1418'); [B(gloss()).add(tr(cbox(8, 1, .3, .1), 25, q, 13), '#1c1418') for q in (-7, 7)]; B(wood(), True).add(tube([(-42, 13, 10), (44, 15, 10)], 1, 8), '#6a3418'); B(cloth(), True).add(tube([(-40, 11.4, 10), (42, 13.2, 10)], .5, 6), '#f4ecd8')
    def gramofono():
        B(pul()).add(tr(cbox(42, 42, 14, 2), 0, 0, 0), '#7a3a1c'); B(pul()).add(tr(cbox(36, 36, 1, .4), 0, 0, 14), '#96502a'); B(gloss(), True).add(tr(cyl(15, 1.4, 34, .3), -2, -2, 15), '#16141a'); [B(gloss(), True).add(tr(torus(q, .3, 30, 5), -2, -2, 16.4), '#4a4652') for q in (7, 9.5, 12)]; B(cloth(), True).add(tr(cyl(4.6, .4, 18, .1), -2, -2, 16.3), '#d8453a'); B(gold(), True).add(tube([(17, 10, 20), (8, 4, 20), (3, 2, 18)], 1.4, 8), LAT)
        B(gold(), True).add(tube(cur([(17, 10, 16), (20, 14, 24), (26, 18, 34)], 3), 2.2, 9, 3.4), LAT); C_ = lathe([(3.4, 0), (5, 9), (9, 17), (16, 23)], 10); B(gold()).add(tr(C_, 27, 19, 30, tilt=('Y', .5)), '#f0c060'); [B(gold(), True).add(tr(torus(16, .9, 40, 6), 38, 19, 50.4, tilt=('Y', .5)), '#fff0b8')]; B(mat('fondo', .5), True).add(tr(cyl(6, .6, 20, .2), 34.6, 19, 46, tilt=('Y', .5)), '#8a5a1c'); B(metal(), True).add(tube([(-21, 6, 8), (-29, 6, 8), (-29, 14, 8)], 1.2, 8), '#d8dce2')
    def periodico(): [B(cloth()).add(tr(cbox(24, 32, .6, .2), q*12, 0, .3*q+.5, tilt=('Y', q*.05)), '#efe9da') for q in (-1, 1)]; [B(cloth()).add(tr(cbox(8, 1, .2, 0), a, b, 1.6), '#8a857a') for a in (-18, -7, 6, 17) for b in np.arange(-6, 14, 2.6)]; B(cloth()).add(tr(cbox(20, 4, .2, 0), 12, -12, 1.7), '#2a2830'); B(cloth()).add(tr(cbox(18, 7, .2, 0), -12, -10.5, 1.7), '#9a958a')
    def trenecito():
        [B(metal(), True).add(tr(torus(34+q, .8, 60, 6), 0, 0, 1), '#b8c2ce') for q in (-3, 3)]; [B(wood()).add(tr(cbox(12, 2.6, 1, .2), *pol(0, 0, a, 34), 0, rot=a), '#6a4a30') for a in np.arange(26)*TAU/26]
        def vag(c, c2, loc=False):
            [B(metal(), True).add(tr(cyl(2.4, 1.6, 12, .4), a, b, 1.6, tilt=('X', math.pi/2)), '#22252c') for a in (-4.5, 4.5) for b in (-5, 5)]
            if loc: B(gloss(), True).add(tube([(-3, 0, 8), (10, 0, 8)], 4.6, 16), c); B(gloss()).add(tr(cbox(8, 11, 12, 1.4), -5, 0, 3), c2); B(gold(), True).add(tr(lathe([(1.8, 0), (1.6, 5), (3, 7)], 14), 7, 0, 12), LAT); B(gold(), True).add(tr(ball(1.9, 10), 1.6, 0, 12.6), LAT); B(gloss()).add(tr(prism(Polygon([(0, -5), (5, 0), (0, 5)]), 0, 3, .5), 10, 0, 2), '#d8dce2')
            else: B(gloss()).add(tr(cbox(16, 11, 8, 1.6), 0, 0, 3), c); B(gloss()).add(tr(cbox(12, 7.4, 1.6, .6), 0, 0, 11), c2)
        for a, c, c2, l in ((3.5, '#d8403a', '#f0b83a', True), (4.12, '#3f7ac0', '#eaf2fa', False), (4.72, '#e8b23a', '#fff4d0', False), (5.32, '#4a9a5a', '#e4f4e0', False)): grupo(lambda: vag(c, c2, l), *pol(0, 0, a, 34), 1.6, a-math.pi/2)
    def oso(c='#b0763f'): el(0, 0, 8, 10, 9, 8, c); el(13, 0, 9, 8, 8.4, 7.6, c); [el(17, q*7, 11, 3.2, 3.2, 3, mix(c, '#000000', .15)) for q in (-1, 1)]; [el(a, q*b, 5, 5.4, 3.8, 4, c) for q in (-1, 1) for a, b in ((-10, 7), (4, 11))]; el(18, 0, 7, 3.4, 3.4, 3, '#e8cfa4'); B(cloth()).add(tr(prism(Polygon([(0, 0), (5, -5), (5, 5)]), 0, 2, .6), 7, 0, 15), '#d8403a')
    def regadera(): B(metal(), True).add(tr(lathe([(13, 0), (12, 18), (9, 20), (8.4, 17), (.4, 16)], 28), 0, 0), '#5a8a7a'); B(metal(), True).add(tube([(10, 0, 5), (22, 0, 14), (30, 0, 24)], 2.6, 9, 1.8), '#5a8a7a'); B(metal(), True).add(tr(cyl(5.4, 2, 16, .6), 31, 0, 23), '#d8b04a'); B(metal(), True).add(tube(cur([(-12, 0, 5), (-22, 0, 14), (-14, 0, 24), (0, 0, 24)], 3), 1.6, 8), '#476e62')
    def tiesto(c, f): B(soil(), True).add(tr(lathe([(7, 0), (9.4, 11), (8, 12), (7.6, 10), (.4, 10)], 20), 0, 0), c); [B(leaf(), True).add(tube(cur([(0, 0, 10), (math.cos(a)*6, math.sin(a)*6, 19), (math.cos(a)*12, math.sin(a)*12, 14)], 2), 1.8, 6, .5), pick(['#4a9a4a', '#6ab85a'])) for a in np.arange(7)*TAU/7+G.uniform(0, 1)]; [flower(G.uniform(-4, 4), G.uniform(-4, 4), 20, 4.4, f, '#ffd84a', 6) for _ in range(3)]
    def saca(c='#cfc3a4'): B(cloth(), True).add(tr(lathe([(17, 0), (20, 8), (18, 20), (9, 27), (5, 29), (8, 33)], 26), 0, 0), c); B(cloth(), True).add(tr(torus(6, 1.4, 20, 6), 0, 0, 28.5), '#8a5c30'); B(cloth()).add(tr(cbox(13, 9, .5, .1), 13, 0, 19, tilt=('Y', .7)), '#3f6a9a')
    def sobre(c='#f6ecd6'): B(cloth()).add(tr(cbox(16, 10.4, .7, .15), 0, 0), c); B(cloth()).add(tr(prism(Polygon([(-7.6, -4.8), (7.6, -4.8), (0, 1)]), 0, .4, .1), 0, 0, .6), mix(c, '#8a7050', .16)); B(gloss(), True).add(tr(cyl(1.7, .5, 12, .15), 0, .6, .9), '#c8323a')
    def guitarra(): F = unary_union([Point(-26, 0).buffer(23), Point(4, 0).buffer(18), sbox(10, -7, 62, 7)]).buffer(-4).buffer(5); B(leaf()).add(prism(F, 0, 13, 3), '#2f2a38'); B(gold()).add(prism(F.buffer(-2.6).difference(F.buffer(-3.8)), 12.6, 13.6, .2), LAT); [B(gold()).add(tr(cbox(5, 4, 2, .5), a, b, 11), LAT) for a, b in ((-26, 23), (4, 18), (40, 7.6))]; B(cloth(), True).add(tr(cyl(6, .5, 20, .1), -26, 0, 13), '#e2453a'); B(cloth()).add(tr(cbox(15, 9, .4, .1), 0, 3, 13, rot=.3), '#ffd23f')
    def sombrerera(c, d): B(leaf(), True).add(tr(cyl(20, 16, 36, 1), 0, 0), c); B(leaf(), True).add(tr(cyl(21, 5, 36, 1), 0, 0, 15), d); [B(cloth()).add(tr(cbox(41, 4, .6, .1), 0, 0, 20, rot=q), '#f8eedc') for q in (0, math.pi/2)]; [B(cloth(), True).add(tr((ball(1, 12)[0]*np.array([6, 3.4, 2.4]), ball(1, 12)[1]), q*5, 0, 22, rot=q*.5), '#f8eedc') for q in (-1, 1)]
    def binoculares(): [B(leaf(), True).add(tube([(-9, q*5, 5), (0, q*5, 5), (10, q*5.6, 5)], 4.4, 14, 5.4), '#22242c') for q in (-1, 1)]; [B(gold(), True).add(tr(torus(5.2, .8, 20, 6), 10, q*5.6, 5, tilt=('Y', math.pi/2)), LAT) for q in (-1, 1)]; B(metal()).add(tr(cbox(8, 6, 3, .8), -1, 0, 5), '#3a3e48'); B(leaf(), True).add(tube(cur([(-9, 5, 3), (-22, 14, 1), (-30, 0, 1), (-20, -14, 1), (-9, -5, 3)], 3), .9, 6), '#6a3a22')
    def plano(): B(cloth()).add(prism(irreg(sbox(-36, -26, 36, 26), -1, 1, 3, 9, 3), 0, .6, .1), '#ecdcb0'); [B(cloth()).add(tr(cbox(.6, 50, .2, 0), q, 0, .6), '#c8b48a') for q in (-12, 12)]; B(cloth(), True).add(tube(cur([(-30, 14, .8), (-16, 4, .8), (-6, 10, .8), (8, -6, .8), (18, -2, .8), (28, -16, .8)], 3), .8, 6), '#c8403a'); [B(cloth(), True).add(tr(cyl(2, .5, 12, .1), a, b, .6), '#24406a') for a, b in ((-30, 14), (-6, 10), (18, -2), (28, -16))]; [B(cloth()).add(prism(irreg(Point(a, b).buffer(r), -1.4, 1.4, 6, 5, 3), .6, .8, 0), c) for a, b, r, c in ((-20, -12, 9, '#a8c890'), (10, 14, 8, '#90bcd0'), (28, 8, 6, '#a8c890'))]; B(gold(), True).add(tr(cyl(6, 3, 24, .8), -24, -14, .6), LAT); B(cloth(), True).add(tr(cyl(4.8, .4, 22, .1), -24, -14, 3.4), '#fffaf0'); B(metal()).add(tr(prism([(-4, 0), (0, -1.1), (4, 0), (0, 1.1)], 0, .5, .1), -24, -14, 3.8, rot=.7), '#d8323a')
    def aceitera(): B(metal(), True).add(tr(lathe([(10, 0), (10, 9), (3, 15), (2, 19)], 24), 0, 0), '#c8703a'); B(metal(), True).add(tube(cur([(0, 0, 17), (9, 0, 25), (22, 0, 27)], 3), 1.5, 8, .7), '#c8703a'); B(metal(), True).add(tr(torus(6, 1.1, 18, 6), -11, 0, 8, tilt=('X', math.pi/2)), '#9a5228')
    def farolillo_(): B(metal(), True).add(tr(cyl(9, 4, 22, 1), 0, 0), '#3a3e48'); B(glow(5), True).add(tr(cyl(6, 13, 18, 2), 0, 0, 4), '#ffc870'); [B(metal(), True).add(tube([(*pol(0, 0, a, 8), 3), (*pol(0, 0, a, 8), 18)], .8, 6), '#3a3e48') for a in np.arange(4)*TAU/4+.4]; B(metal(), True).add(tr(lathe([(9, 0), (4, 6), (3, 8)], 20), 0, 0, 17), '#3a3e48'); B(metal(), True).add(tube(cur([(-9, 0, 17), (-14, 4, 6), (0, 15, 2), (14, 4, 6), (9, 0, 17)], 3), .8, 6), '#8d98a6')
    # 0 locomotora: aceitera, trapo, fiambrera con su termo, farol y carbonilla caída
    en(aceitera, 1494, y(0, 268), -.6); en(farolillo_, 1792, y(0, 262), .4); luz(1792, y(0, 262), 90, '255,190,100', .18); en(lambda: (B(metal()).add(tr(cbox(34, 22, 14, 4), 0, 0), '#3f6a8a'), B(metal(), True).add(tube(cur([(-8, 0, 14), (-6, 0, 19), (6, 0, 19), (8, 0, 14)], 2), 1.3, 8), '#c8ced6'), B(gloss(), True).add(tr(cyl(6, 20, 20, 1), 28, 2), '#c83a34'), B(metal(), True).add(tr(cyl(5, 6, 20, 1), 28, 2, 20), '#d8dce2')), 1300, y(0, 262), .5)
    B(cloth()).add(prism(irreg(Point(1512, y(0, 294)).buffer(13), -5, 5, 8, 8, 3), 4.4, 6, .5), '#c8b89a')
    for s in (-1, 1): [B(mat('carbon', .5, bump=.6, ao=.6)).add(tr(rock(G.uniform(2, 6), .8), 1600+s*(215-abs(G.gauss(0, 34))), y(0, 330)+G.gauss(0, 22), 4), '#1e1e26') for _ in range(17)]
    # 1 salón: el violín en su estuche, partituras que se han volado, el gramófono y la labor
    en(violin, 1430, y(1, 226), .2); [en(partitura, a, y(1, b), r) for a, b, r in ((1486, 60, .5), (1470, 120, -.3), (1490, 150, 1.2))]; en(gramofono, 1762, y(1, 54), .3); en(lambda: ovillo('#e07a9a'), 1762, y(1, 204), .3); en(lambda: ovillo('#6ab0c8'), 1742, y(1, 226), 2.2, .8); en(lambda: (B(cloth()).add(prism(irreg(sbox(-17, -12, 17, 12), -1, 1, 4, 6, 3), 0, 1.6, .5), '#e07a9a'), [B(cloth()).add(tr(cbox(34, 1.6, .5, .2), 0, q, 1.6), '#f4b0c4') for q in (-8, -3, 2, 7)], [B(wood(), True).add(tube([(-22, q*4, 3), (20, -q*9, 3)], 1, 8), '#e8d8b0') for q in (-1, 1)]), 1782, y(1, 236), -.4)
    # 2 coche clásico: gato en su cesta, tren de juguete, periódico, maleta abierta a medio hacer
    en(cestito, 1452, y(2, 46), .5); en(trenecito, 1748, y(2, 206), 0); en(oso, 1772, y(2, 128), 2.4); en(periodico, 1452, y(2, 142), .4); en(lambda: (B(leaf()).add(tr(cbox(52, 36, 12, 3), 0, 0), '#3f6a5a'), [B(gold()).add(tr(cbox(4, 37, 12.6, 1), q*16, 0), '#5a341e') for q in (-1, 1)], B(cloth()).add(tr(cbox(24, 13, 6, 3), 2, -3, 12), '#c8505a'), B(cloth(), True).add(tr(cyl(4.4, .5, 16, .1), -18, 11, 12.4), '#ffd23f')), 1460, y(2, 222), -.25); en(lambda: libro_('#8a2436'), 1716, y(2, 60), .5)
    # 3 cafetería: carrito de postres, la carta en su caballete, una servilleta y un tenedor caídos
    def carro(): [B(metal(), True).add(tr(cyl(4, 3, 14, .6), a, b), '#22252c') for a in (-26, 26) for b in (-16, 16)]; B(pul()).add(tr(cbox(62, 40, 3, 1), 0, 0, 26), '#7a4426'); [B(gold(), True).add(tube([(-31, q*20, 32), (31, q*20, 32)], 1.4, 8), LAT) for q in (-1, 1)]; B(gold(), True).add(tube(cur([(31, -20, 32), (41, 0, 34), (31, 20, 32)], 3), 1.6, 8), LAT); [(B(gloss(), True).add(tr(cyl(9, 1, 24, .3), a, b, 29), '#ffffff'), B(cloth(), True).add(tr(cyl(6.6, 5, 24, 1.4), a, b, 30), c), el(a, b, 36, 2, 2, 2, d, gloss())) for a, b, c, d in ((-20, -8, '#ffd0dc', '#e02a3a'), (0, 8, '#8a5230', '#fff0d8'), (19, -7, '#f4e2a0', '#3f8a3c'), (-19, 11, '#c8e8c0', '#e02a3a'))]; B(glass('#cfe8f0', .02), True).add(tr(ball(8, 20, True), 18, 10, 30), '#dff0f6')
    en(carro, 1470, y(3, 208), -1.2); en(lambda: (B(wood()).add(tr(cbox(44, 56, 4, 1.4), 0, 0), '#8a5632'), B(mat('pizarra', .85, noise=.1)).add(tr(cbox(37, 49, 1, .3), 0, 0, 3.6), '#1f3a32'), words('MENÚ', 0, -16, 11, 4.8, .4, '#fff6dc'), [B(cloth()).add(tr(cbox(w_, 1.5, .3, 0), -14+w_/2, -5+q*6, 4.7), c) for q, (w_, c) in enumerate(((20, '#ffd98a'), (15, '#e8f0ea'), (22, '#e8f0ea'), (17, '#ffc0c8'), (12, '#e8f0ea')))], [B(cloth()).add(tr(cbox(4, 1.5, .3, 0), 13, -5+q*6, 4.7), '#ffd98a') for q in range(5)]), 1478, y(3, 48), .16); en(lambda: B(cloth()).add(prism(irreg(sbox(-9, -9, 9, 9), -2, 2, 5, 6, 3), 0, 1.4, .4), '#fffaf0'), 1712, y(3, 100), .5); en(lambda: (B(metal(), True).add(tube([(-11, 0, 1), (4, 0, 1)], .9, 7), '#d8dce2'), [B(metal(), True).add(tube([(4, 0, 1), (6, q, 1.2), (12, q, 1)], .5, 6), '#d8dce2') for q in (-2.2, 0, 2.2)]), 1700, y(3, 166), .9)
    # 4 biblioteca: pilas de libros, uno abierto con las gafas encima, leña junto a la estufa y un plano enrollado
    for a, b, n in ((1300+74, 176, 5), (1476, 176, 3), (1884, 164, 4)): [en(lambda c=c: libro_(c), a+G.uniform(-2, 2), y(4, b)+G.uniform(-2, 2), G.uniform(-.7, .7), 1, 4.6+5.2*q) for q, c in enumerate(G.sample(['#a83a3a', '#3f6a9a', '#4a8a5a', '#d8a83a', '#7a4a8a', '#2f3a5a'], n))]
    en(lambda: libro_('#3f6a9a', True), 1476, y(4, 224), .35); en(gafas, 1452, y(4, 238), -.4); [en(lambda c=c: B(wood(), True).add(tube([(-17, 0, 4), (17, 0, 4)], 4.4, 12), c), 1880+q % 3*2, y(4, 122)+(q % 3)*9 if q < 3 else y(4, 126.5)+(q % 3)*9, .05*(q-2), 1, 4.6 if q < 3 else 12) for q, c in enumerate(['#8a6238', '#9c7244', '#7a5430', '#a57c4c', '#8a6238'])]; en(lambda: libro_('#4a8a5a', True), 1790, y(4, 96), -.5, .9); en(hoja, 1766, y(4, 150), .6)
    # 5 equipaje: sacas de correo con cartas por el suelo, guitarra, sombrereras y una báscula
    en(saca, 1476, y(5, 110), .5); en(lambda: saca('#bfb08c'), 1452, y(5, 146), -.7, .9); [en(lambda c=c: sobre(c), 1488+G.gauss(0, 20), y(5, 158)+G.gauss(0, 18), G.uniform(0, 6)) for c in ('#f6ecd6', '#cfe0ec', '#f6ecd6', '#f0d0c8', '#f6ecd6', '#e6dcc0', '#f6ecd6', '#d8e6c8', '#f6ecd6')]; en(guitarra, 1772, y(5, 142), -1.25); en(lambda: sombrerera('#e8a0b4', '#c8647e'), 1730, y(5, 96), .3); en(lambda: sombrerera('#8ab8c8', '#4a7a94'), 1738, y(5, 212), .7, .85); en(lambda: (B(metal()).add(tr(cbox(44, 40, 6, 1.6), 0, 0), '#4a5a52'), B(metal()).add(tr(cbox(36, 32, 1, .4), 0, 0, 6), '#8d98a0'), B(metal(), True).add(tube([(0, -22, 4), (0, -26, 50)], 3, 10), '#4a5a52'), B(gold(), True).add(tr(cyl(13, 5, 28, 1), 0, -26, 50), LAT), B(gloss(), True).add(tr(cyl(10.6, .6, 26, .1), 0, -26, 55), '#fffaf0'), B(metal()).add(tr(cbox(1.2, 8, .5, .1), 1.6, -29, 55.8, rot=.5), '#d8323a')), 1484, y(5, 48), 0)
    # 6 literas: zapatillas junto a cada cama, un oso caído, un cuento y la bata
    par(1454, y(6, 40), .2, '#c8505a'); par(1450, y(6, 214), -.2, '#d8a03a'); par(1746, y(6, 42), math.pi-.2, '#3f7a9a'); par(1748, y(6, 218), math.pi+.25, '#8a5aa8'); en(oso, 1468, y(6, 96), .7); en(lambda: libro_('#e0a83a', True), 1462, y(6, 134), -.35); en(lambda: (B(cloth()).add(prism(irreg(Polygon([(-24, -10), (20, -15), (26, 6), (6, 16), (-22, 12)]), -4, 4, 9, 9, 3), 0, 3, 1.2), '#8fb0d8'), B(cloth(), True).add(tube(cur([(-20, 0, 3.4), (-4, 5, 4), (12, -4, 4), (22, 2, 3.4)], 3), 1.6, 8), '#f4ecd8'), B(cloth(), True).add(tube(cur([(-10, -10, 3), (0, 2, 5), (-4, 13, 3)], 3), 2.2, 8, 1), '#7a9cc8')), 1736, y(6, 134), .5)
    # 7 invernadero: regadera, semillero de tiestos, pala y guantes, y pétalos en el camino
    en(regadera, 1456, y(7, 52), -.5); [en(lambda c=c, f=f: tiesto(c, f), 1738+(q % 2)*20, y(7, 206)+(q//2)*20, 0) for q, (c, f) in enumerate((('#c8703a', '#ff8fb8'), ('#b86030', '#fff'), ('#d8824a', '#b88af0'), ('#c8703a', '#ff9a3a')))]; en(lambda: (B(wood(), True).add(tube([(-15, 0, 2), (-3, 0, 2)], 2, 10), '#c89a5a'), B(metal()).add(prism([(-3, -3.6), (8, -4.4), (15, 0), (8, 4.4), (-3, 3.6)], 1, 2.4, .5), '#a8b2bc')), 1466, y(7, 210), .8); [en(lambda: (el(0, 0, 2.4, 6, 4.4, 2.4, '#e8d08a'), [B(cloth(), True).add(tube([(4, -3+q*2, 2.4), (11-abs(q-1.5), -4+q*2.7, 2)], 1.4, 7, 1), '#e8d08a') for q in range(4)], B(cloth(), True).add(tr(torus(4, 1, 14, 6), -5, 0, 2.4, tilt=('Y', math.pi/2)), '#5a9a5a')), a, y(7, b), r) for a, b, r in ((1452, 232, -.4), (1476, 238, .5))]
    for _ in range(70): s = G.choice((-1, 1)); B(cloth(), True).add(tr((ball(1, 8)[0]*np.array([3, 2, .5]), ball(1, 8)[1]), 1600+s*(165-abs(G.gauss(0, 44))), G.uniform(y(7, 12), y(7, 258)), 4, rot=G.uniform(0, 6)), G.choice(['#ff8fb8', '#ffd84a', '#ffffff', '#b88af0', '#ff8a4a']))
    # 8 mirador: el mapa de la ruta con su brújula, los prismáticos, una manta y la cámara en su trípode
    en(plano, 1572, y(8, 176), -.18, 1, 6.4); en(binoculares, 1648, y(8, 158), .7, 1, 6.4); en(lambda: ([B(wood(), True).add(tube([(0, 0, 44), (*pol(0, 0, a, 22), 0)], 1.8, 8), '#8a5c30') for a in (.5, 2.6, 4.7)], B(leaf()).add(tr(cbox(24, 18, 16, 2), 0, 0, 44), '#3a2418'), B(gold(), True).add(tube([(12, 0, 52), (22, 0, 52)], 6, 18, 7), LAT), B(gold()).add(tr(cbox(8, 6, 3, 1), -3, 0, 60), LAT)), 1722, y(8, 66), 1.1)
    en(lambda: (B(cloth()).add(prism(irreg(sbox(-24, -17, 24, 17), -3, 3, 7, 9, 3), 0, 2.6, 1), '#c8505a'), [B(cloth()).add(tr(cbox(2.4, 30, .4, .1), q, 0, 2.6), '#f0d8a0') for q in (-16, -6, 6, 16)], [B(cloth()).add(tr(cbox(42, 2.4, .4, .1), 0, q, 2.6), '#2f4a7a') for q in (-9, 9)]), 1462, y(8, 84), .35); en(lambda: libro_('#2f6a5a'), 1470, y(8, 80), .9, 1, 7.6)
def todos(): locomotora(); fuelles(); salon(1); clasico(2); cafeteria(); biblioteca(); equipaje(); literas(); invernadero(); mirador(); DATA['abierto'] = 1
# ---------------------------------------------------------------- paisaje que se repite cada T
T = 1600
def rio(y): return 440+120*np.sin(y*TAU/T)+54*np.sin(y*2*TAU/T+1)
def carre(y): return 2620+70*np.sin(y*TAU/T+2)+26*np.sin(y*2*TAU/T)
def per(X, Y, f, sd, n=4):   # ruido suave periódico en Y
    s = 0
    for i in range(n): k = round(f*T/TAU)*(i+1) or 1; s = s+np.sin(X*f*(i+1)*(.8+.3*math.sin(sd+i))+math.cos(sd*2+i)*np.sin(Y*k*TAU/T+sd*i)*2+sd*3+i)*np.cos(Y*(k+i)*TAU/T+i*2+sd)/(i+1)
    return s/2
def SE(x): return 1162+26*np.sin(np.asarray(x, float)*.011)   # senda de la viña, que cruza el río por el puente
def calabaza(x, y, r):
    a0, c = RNG.uniform(0, 6), pick(['#e8762a', '#f0903a', '#d8621c', '#e06a24'], .06); g = ball(1, 14)
    for k in range(9): a = a0+k*TAU/9; B(gloss(), True).add(tr((g[0]*np.array([.56*r, .36*r, .74*r]), g[1]), 0, 0, 0, rot=0) if False else tr(tr((g[0]*np.array([.58*r, .37*r, .72*r]), g[1]), .5*r, 0, 0), x, y, .66*r, rot=a), shade_(c, k))
    B(wood(), True).add(tube([(x, y, r*1.1), (x+math.cos(a0)*2, y+math.sin(a0)*2, r*1.5), (x+math.cos(a0)*6, y+math.sin(a0)*6, r*1.75)], 2.4, 7, 1.7), '#6a7a34')
def shade_(c, k): return np.asarray(c)*(1.05 if k % 2 else .9)
def tractor():
    for x, w, r in ((-24, 27, 21), (24, 20, 13)):
        for s in (-1, 1): y = s*(w+3); B(cloth(), True).add(tr(tr(cyl(r, 12, 30, 2.4), tilt=('X', math.pi/2)), x, y+6, r), '#26242a'); [B(cloth()).add(tr(cbox(3, 13, 3, .6), x+math.sin(a)*r, y, r+math.cos(a)*r-1), '#3a3840') for a in np.linspace(-1.2, 1.2, 7)]
    B(gloss()).add(tr(cbox(48, 21, 18, 5), 18, 0, 16), '#c8372a'); B(gloss()).add(tr(cbox(30, 13, 1.6, .6), 20, 0, 34), '#e8604a'); B(metal()).add(tr(cbox(4, 17, 14, 1), 43, 0, 17), '#d8d4c8'); B(gloss()).add(tr(cbox(26, 34, 10, 4), -20, 0, 14), '#a82c22'); [B(gloss()).add(tr(cbox(36, 13, 4, 2), -24, s*28, 40), '#c8372a') for s in (-1, 1)]; B(metal(), True).add(tr(cyl(2.6, 22, 12, .8), 26, 6, 34), '#3a3c42'); B(cloth()).add(tr(cbox(15, 18, 7, 3), -22, 0, 26), '#3a2c26'); B(metal(), True).add(tr(torus(7, 1.2, 22, 6), -4, 0, 40), '#26242a')
    B(wood()).add(tr(cbox(64, 44, 5, 1), -84, 0, 16), '#8a6a44'); [B(wood()).add(tr(cbox(64, 3, 9, 1), -84, s*22, 21), '#a9753f') for s in (-1, 1)]; [B(wood()).add(tr(cbox(3, 44, 9, 1), -84+s*32, 0, 21), '#a9753f') for s in (-1, 1)]; B(metal(), True).add(tube([(-52, 0, 16), (-36, 0, 16)], 2, 7), '#3a3c42'); briz = [(-104+RNG.uniform(0, 42), RNG.uniform(-17, 17)) for _ in range(170)]; [B(leaf()).add(tr(cbox(RNG.uniform(9, 15), 1.8, 1.6, .3), a, b, 21+RNG.uniform(0, 9)*(1-abs(b)/22), rot=RNG.uniform(0, 3)), pick(['#e8c468', '#d8a83a', '#f0d484'])) for a, b in briz]
def bala(x, y, r=25):   # bala redonda de canto: la espiral de paja se ve desde arriba
    z = 34; B(cloth(), True).add(tr(cyl(r, z, 40, 3), x, y), '#d8ac4c'); V = [(x+math.cos(a)*q, y+math.sin(a)*q, z+.6) for a in np.linspace(0, TAU*5.5, 150) for q in [2+(r-4)*a/(TAU*5.5)]]; B(cloth(), True).add(tube(V, 1.5, 5), '#a87a2c'); B(cloth(), True).add(tr(torus(r+.3, 1, 40, 5), x, y, 22), '#f0e2b0')
    for _ in range(54): a, q = RNG.uniform(0, TAU), RNG.uniform(3, r); B(leaf()).add(tr(cbox(RNG.uniform(6, 12), 1.3, 1.2, .2), x+math.cos(a)*q, y+math.sin(a)*q, z+.6, rot=a+math.pi/2+RNG.gauss(0, .3)), pick(['#f0d484', '#e8c468', '#c8962e']))
    for _ in range(22): a, q = RNG.uniform(0, TAU), r+RNG.uniform(1, 11); B(leaf()).add(tr(cbox(RNG.uniform(6, 11), 1.3, 1.2, .2), x+math.cos(a)*q, y+math.sin(a)*q, 1, rot=RNG.uniform(0, 3)), pick(['#e8c468', '#d8a83a']))
def paisaje(out):
    seed(77); hf = lambda X, Y: 10*per(X, Y, .008, 3)*np.clip((np.abs(X-1600)-520)/200, 0, 1)*np.clip((np.abs(X-carre(Y))-30)/90, 0, 1)-60*np.clip(1-np.abs(X-rio(Y))/118, 0, 1)**.6
    def cf(X, Y, Z):
        n = per(X, Y, .02, 5); C = ramp(np.clip(.5+n*.35+NR.uniform(-.1, .1, np.shape(X)), 0, 1), [(0, '#4a5a22'), (.45, '#6f7c2c'), (.75, '#96943a'), (1, '#b8a248')]); q = X-carre(Y); e = np.abs(q)+9*per(X, Y, .05, 9); C = lin('#a88c5e')*np.clip((46-e)/14, 0, 1)[..., None]+C*(1-np.clip((46-e)/14, 0, 1)[..., None]); [C := C*(1-.34*np.exp(-((q-s*15)/7)**2)[..., None]) for s in (-1, 1)]; v = (np.exp(-(q/6)**2)*np.clip(.55+per(X, Y, .03, 4), 0, 1))[..., None]; C = C*(1-v*.7)+lin('#7d8a34')*v*.7; d = np.abs(X-rio(Y))+7*per(X, Y, .04, 13); b = np.clip((136-d)/16, 0, 1)[..., None]; C = C*(1-b)+(lin('#b89a68')*(.82+.3*per(X, Y, .06, 15)[..., None]))*b; b = np.clip((106-d)/12, 0, 1)[..., None]; C = C*(1-b)+lin('#5a5238')*b
        for x0, y0, x1, y1, w, c in ((2150, 126, 2516, 552, 14, '#c39a48'), (2160, 1140, 2496, 1496, 14, '#6e5230'), (648, 906, 1032, 1414, 12, '#7d6238'), (2770, 700, 3170, 1165, 46, '#a08a5a')): m = np.clip((np.minimum(np.minimum(X-x0, x1-X), np.minimum(Y-y0, y1-Y))+10*per(X, Y, .03, 21))/w, 0, 1)[..., None]*(.55 if w == 46 else .9); C = C*(1-m)+lin(c)*(1+.16*np.sin(Y*TAU/26)[..., None]*(w == 14))*m
        m = np.clip((30-np.abs(Y-SE(X)))/12, 0, 1)[..., None]*((X > -40)&(X < 640))[..., None]; C = C*(1-m)+lin('#a88c5e')*m; p = np.clip(1-np.abs(np.abs(X-1600)-420)/70, 0, 1); C = C*(1-p[..., None]*.6)+lin('#7a6a4a')*p[..., None]*.6; return C*(.9+.2*NR.random((*np.shape(X), 1)))
    terrain(-20, -100, 3220, T+100, 7, hf, cf, mat('suelo', .85, noise=.12, nscale=3, bump=.35, bscale=18, ao=.35)); YY = np.linspace(-100, T+100, 90); R = Polygon([(rio(y)-112, y) for y in YY]+[(rio(y)+112, y) for y in YY[::-1]]); M.hf = hf
    def agua(X, Y, Z):   # remansos verdosos en la orilla, canal azul, hebras de corriente que siguen el cauce y espuma junto a las piedras
        u = X-rio(Y); q = np.clip(np.abs(u)/112, 0, 1); C = ramp(q, [(0, '#1f6a86'), (.45, '#2c8296'), (.8, '#5aa59a'), (1, '#a9bf94')]); h = 0
        for i, (f, k, a) in enumerate(((.19, 2, 5), (.31, 3, 4), (.47, 5, 3.2))): h = h+np.clip(np.sin(u*f+a*np.sin(Y*k*TAU/T+i*2)+1.6*np.sin(Y*(k*2+1)*TAU/T+i))-.86, 0, 1)*7*np.clip(np.sin(Y*(k+5)*TAU/T+u*.011+i*1.7)+.25, 0, 1)
        h = np.clip(h*.42*(1-q*.4), 0, .6)[..., None]; C = C*(1-h)+lin('#d6f0ee')*h; e = np.clip(1-np.abs(q-.93-.05*per(X, Y, .05, 31))/.035, 0, 1)[..., None]*.55; return C*(1-e)+lin('#eefaf4')*e
    terrain(130, -100, 750, T+100, 4, lambda X, Y: np.where(np.abs(X-rio(Y)) < 118, -22., -70.), agua, mat('rioo', .12, noise=.04, nscale=5, bump=.25, bscale=14, ao=0, coat=1))
    def rep(f):   # coloca y repite en los bordes para que la costura no se vea
        return lambda x, y, *a: [f(x, y+q, *a) for q in (-T, 0, T) if -170 < y+q < T+170]
    for _ in range(420):   # el camino de tierra: matojos en los bordes y en la mediana, y piedrecitas
        y = RNG.uniform(0, T); s = RNG.choice((-1, 0, 1)); x = carre(y)+(s*RNG.uniform(37, 50) if s else RNG.uniform(-4, 4)); z = RNG.uniform(5, 10) if s else 5
        rep(lambda x, y: B(leaf()).add(tr(cbox(2.4, z, z, .3), x, y, 0, rot=RNG.uniform(0, 3)), pick(['#7d8a34', '#98993c', '#5f7228'])) if RNG.random() < .8 else B(stone(), True).add(tr(rock(4, .7), x, y, -1), '#a89a80'))(x, y)
    G = sbox(-10, 0, 3210, T).difference(unary_union([R.buffer(16), sbox(1120, -10, 2080, T+10), Polygon([(carre(y)-38, y) for y in YY]+[(carre(y)+38, y) for y in YY[::-1]]), sbox(2152, 128, 2514, 550), sbox(2166, 1146, 2490, 1490), sbox(654, 912, 1026, 1408), LineString([(x, SE(x)) for x in range(-40, 660, 20)]).buffer(28)]))
    briznas(G, .03, ('#55652a', '#a09c42', '#c0a850'), (5, 12), 2.5); X, Y = pts_in(G, 7000); k = per(X, Y, .012, 41) > .42; matas(X[k], Y[k], 9, ['#55702c', '#7a8a36'], ['#f4e6b0', '#e8a83c', '#d86a4a', '#b88ad0'], 7, 5)   # hierba y rodales de flor de otoño
    slab(sbox(1130, -100, 2070, T+100), -14, -2, '#57504a', soil(), 6); n = 9000; a, b = NR.uniform(1136, 2064, n), NR.uniform(0, T, n); sz = NR.uniform(3.4, 7, n)
    for i in range(n):
        if 1300 < a[i] < 1900: continue
        g = rock(sz[i], .6); c = pick(['#7a7168', '#645c55', '#8a8178', '#564f49']); B(stone(), True).add(tr(g, a[i], b[i], -2), c)
        for q in (-T, T): (-90 < b[i]+q < T+90) and B(stone(), True).add(tr(g, a[i], b[i]+q, -2), c)
    for k in range(-2, 52): [B(wood()).add(tr(cbox(150, 15, 8, 1.4), CX+s*230, k*32, -3), pick(['#5b4436', '#4e3a2e', '#684e3e'])) for s in (-1, 1)] ; [B(wood()).add(tr(cbox(96, 15, 8, 1.4), CX+s*420, k*32, -3), pick(['#5b4436', '#4e3a2e'])) for s in (-1, 1)] if False else None
    for x in (CX-440, CX+440): B(metal()).add(tr(cbox(5, T+200, 9, 1), x, T/2, 0), '#c4ccda')
    CO = [('#7a2f14', '#b84f1c', '#e8842c', '#ffc05a'), ('#8a4a12', '#cc8420', '#f0b838', '#ffe88a'), ('#5a1f1a', '#94302a', '#cc4a3a', '#f08a5a'), ('#33501f', '#53742a', '#7f9a3a', '#bcc860')]
    def arb(x, y, r, c, sd): seed(sd); B(wood(), True).add(tr(cyl(r*.13, 40, 10, 1), x, y), '#5a3f2a'); bush(x, y, r, 34, cols=c, blobs=crown(r, sd, 8), leafs=7.6, dens=.055)
    from camping import pino as abeto
    def pino(x, y, r, sd): B(wood(), True).add(tr(cyl(r*.13, 40, 10, 1), x, y), '#4a3324'); abeto(x, y, r*1.08, 300+sd, [('#1f4a34', '#275a3c', '#17392a', '#6fa85c'), ('#2a4a22', '#365c2c', '#1f3a1c', '#98b850'), ('#1c4640', '#265a50', '#153832', '#6aa890')][sd % 3])
    A, P2 = rep(arb), rep(pino); PT = []
    def libre_(x, y, r): return abs(x-CX) > 500+r and all(math.hypot(abs(x-CX)-580, y-w) > 62+r for w in (0, 800, T)) and abs(x-rio(y)) > 128+r*.7 and abs(x-carre(y)) > 46+r*.7 and not any(q[0]-r*.8 < x < q[2]+r*.8 and any(q[1]-r*.8 < y+w < q[3]+r*.8 for w in (-T, 0, T)) for q in ZON) and all(min(math.hypot(x-a, y-b+w) for w in (-T, 0, T)) > (r+c)*.82 for a, b, c in PT)
    ZON = [(2140, 120, 2520, 560), (2740, 640, 3180, 1180), (640, 900, 1040, 1420), (2150, 1130, 2500, 1500), (-20, 1106, 650, 1216), (590, 420, 740, 540)]; i = 0
    for _ in range(2600):
        x, y, r = RNG.uniform(-10, 3210), RNG.uniform(0, T), RNG.uniform(38, 78)
        if libre_(x, y, r): PT.append((x, y, r)); i += 1; (P2(x, y, r*.7, i) if per(np.array([x]), np.array([y]), .006, 8)[0] > .22 else A(x, y, r, CO[i % 4], i))
        if i > 120: break
    seed(5)
    for y in range(140, 551, 26):   # trigal segado, viñas y pacas
        briznas(sbox(2156, y-5, 2510, y+5), .3, ('#b8862e', '#f0cc6a', '#e0b04a'), (6, 13), 1.5)
    briznas(sbox(2156, 132, 2510, 546), .02, ('#c8a04a', '#f0d484', '#a87a34'), (3, 6), 1.6)
    for x, y in ((2214, 214), (2352, 192), (2462, 268), (2226, 372), (2470, 470), (2330, 498)): bala(x, y)
    grupo(tractor, 2360, 352, 2, .35)
    for i in range(9): x = 660+i*44; hedge([(x, 912), (x, 1408)], 17, 20, 0, ('#3f4a1c', '#6a7426', '#94943a', '#c8b858'), 4.4, .1); [el(x+RNG.uniform(-9, 9), 920+RNG.uniform(0, 480), 21, 4, 4, 4, '#5a2f6a', gloss()) for _ in range(16)]
    casa(2850, 760, 150, 100, .12, ('#a8482e', '#b85636', '#963e28', '#c86844'), '#f0e4cc', 44, 36); casa(3030, 900, 110, 170, .12, ('#8a3a2a', '#9a4632', '#7c3224', '#aa543c'), '#c84a3a', 54, 42, chimenea=False); casa(2860, 1040, 84, 70, -.2, ('#6a5a4a', '#786854', '#5c4e40', '#86765e'), '#d8c8a8', 30, 24)
    B(metal(), True).add(tr(cyl(34, 100, 34, 6), 3120, 720), '#c8ced6'); B(metal(), True).add(tr((ball(1, 30)[0]*np.array([34, 34, 24]), ball(1, 30)[1]), 3120, 720, 98), '#a84a3a'); [B(wood(), True).add(tube([(2750+k*43, 1172+4*math.sin(k), 0), (2750+k*43, 1172+4*math.sin(k), 22)], 3, 6), '#8a6a48') for k in range(11)]; [B(wood(), True).add(tube([(2750, 1172, z), (3180, 1172, z)], 2, 6), '#a88460') for z in (10, 18)]
    for i in range(11): x, y = RNG.uniform(2900, 3150), RNG.uniform(1060, 1150); el(x, y, 13, 15, 11, 11, '#f4eee0'); el(x+14, y+2, 16, 6, 5, 5, '#3a3230')
    [calabaza(2182+(i % 7)*48+RNG.uniform(-10, 10), 1170+(i//7)*58+RNG.uniform(-9, 9), RNG.uniform(12, 20)) for i in range(40) if RNG.random() < .88]; X, Y = pts_in(sbox(2166, 1146, 2490, 1490), 420); matas(X, Y, 12, ['#4a7a2a', '#6a9a3a', '#3a6424'], None, 7); [flower(RNG.uniform(2160, 2490), RNG.uniform(1140, 1490), 5, 13, pick(['#4a7a2a', '#5f8f34']), '#6a9a3a') for _ in range(130)]
    for i in range(30): y = RNG.uniform(0, T); s = RNG.choice((-1, 1)); rep(lambda x, y, r: B(stone(), True).add(tr(rock(r, .8), x, y, -22), '#8a8478'))(rio(y)+s*RNG.uniform(84, 124), y, RNG.uniform(10, 24))
    # orillas con juncos, puente de piedra en la senda, embarcadero con barca y patos
    Y = NR.uniform(0, T, 1500); s = NR.choice((-1, 1), 1500); k = (per(s*300, Y, .02, 51) > .1) & (np.abs(Y-1170) > 70); X = rio(Y)+s*NR.uniform(98, 126, 1500); X, Y = X[k], Y[k]; matas(X, Y, 13, ['#5a7a34', '#7f9a3a', '#a8a24a'], None, 6, alto=1.6); k = Y > T-150; matas(X[k], Y[k]-T, 13, ['#5a7a34', '#7f9a3a', '#a8a24a'], None, 6, alto=1.6); k = Y < 150; matas(X[k], Y[k]+T, 13, ['#5a7a34', '#7f9a3a', '#a8a24a'], None, 6, alto=1.6)
    for _ in range(90): y = RNG.uniform(0, T); s = RNG.choice((-1, 1)); rep(lambda x, y, q: B(stone(), True).add(tr(rock(q, .7), x, y, -21), pick(['#9a9484', '#7f7a6c', '#b0a890'])))(rio(y)+s*RNG.uniform(100, 124), y, RNG.uniform(3, 9))
    xr = float(rio(1165)); L = LineString([(x, float(SE(x))) for x in np.arange(xr-150, xr+151, 10)]); st = stone()
    al = lambda a: 17*max(0, 1-((a-xr)/150)**2); pen = lambda a: float(SE(a+1)-SE(a-1))/2
    slab(L.buffer(33, cap_style=2), -4, 5, '#6a6050', st, 1)
    for i in range(20):
        for q in range(4): a = xr-142+i*15+(q % 2)*7; B(st).add(tr(cbox(14.2, 14.2, 20, 1.6), a, float(SE(a))-21.6+q*14.4, al(a)-6, rot=math.atan(pen(a))), pick(['#a89c88', '#988c78', '#b6aa94'], .05))
        for s in (-1, 1): a = xr-142+i*15; B(st).add(tr(cbox(14.4, 9, 32, 2), a-s*33*pen(a), float(SE(a))+s*33, al(a)-10, rot=math.atan(pen(a))), pick(['#8a8070', '#7c7264', '#988e7c'], .05))
    for i in range(9): B(wood()).add(tr(cbox(10, 34, 4, 1), 548+i*11.4, 480, -6), pick(['#8a6a48', '#a07c54', '#7a5c3c']))
    [B(wood(), True).add(tr(cyl(4, 34, 10, 1), a, 480+s*17, -26), '#5c4028') for a in (552, 596, 638) for s in (-1, 1)]
    def barca(): H = Polygon([(-34, -11), (-10, -16), (16, -13), (36, 0), (16, 13), (-10, 16), (-34, 11)]); B(wood()).add(prism(H, 0, 4, .6), '#6a4a30'); slab(H.difference(H.buffer(-3)), 0, 13, '#c8503a', wood(), 1); [B(wood()).add(tr(cbox(8, 26, 3, .8), a, 0, 8), '#c99b60') for a in (-18, 6)]; [B(wood(), True).add(tube([(2, s*8, 13), (-20, s*34, 5)], 1.5, 6), '#d8b078') for s in (-1, 1)]
    grupo(barca, 512, 512, -21, 1.3)
    for i in range(12): y = [250, 268, 262, 740, 758, 1010, 1024, 1400, 1412, 1424, 60, 640][i]; x = float(rio(y))+[-30, -14, 4, 40, 28, -50, -36, 30, 12, 46, 20, -60][i]; c, h = [('#f4f0e4', '#f4f0e4'), ('#8a7458', '#2f6a44')][i % 2]; el(x, y, -19, 8, 5.4, 5, c, cloth(), rot=1.2) if False else B(cloth(), True).add(tr((ball(1, 14)[0]*np.array([6, 9, 5]), ball(1, 14)[1]), x, y, -18), c); B(cloth(), True).add(tr(ball(3.6, 12), x+.6, y-8, -12), h); B(gloss()).add(tr(cbox(2.6, 5, 1.4, .4), x+.8, y-13, -12), '#e89a30')
    k = float(os.environ.get('K', 1)); b = [int(q) for q in os.environ['CAJA'].split(',')] if 'CAJA' in os.environ else [0, 0, 3200, T]; shoot(out, *b, k, int(os.environ.get('MU', 24)))
def piezas(out):
    def pas(c1, c2, piel, pelo, mel, extra=None, fal=True): ge.cuerpo(c1, c2, 1, fal); ge.cabeza(piel, pelo, mel); [ge.brazo(s, [(8, s*13, 18), (15, s*9, 18)], c1, piel) for s in (-1, 1)]; extra and extra()
    def gorra(c, v): B(cloth(), True).add(tr(lathe([(8.8, 0), (10.4, 5), (10, 8), (.4, 9)], 26), 0, 0, 33), c); B(gold(), True).add(tr(torus(9, 1, 28, 6), 0, 0, 35), LAT); B(gloss(), True).add(tr((ball(1, 16)[0]*np.array([6, 8, 1.4]), ball(1, 16)[1]), 8, 0, 34), v)
    def bandeja(): B(metal(), True).add(tr(cyl(13, 2, 28, .8), 20, 0, 22), '#d8dde4'); [B(gloss(), True).add(tr(cyl(3.6, 6, 12, .6), 20+a, b, 24), c) for a, b, c in ((-5, -4, '#fff'), (5, 3, '#fff'), (0, 6, '#e8a040'))]
    def sombrero(c, f): B(cloth(), True).add(tr(lathe([(19, 0), (18, 1.6), (9, 2.4), (8.4, 9), (.5, 11)], 34), 0, 0, 34), c); B(cloth(), True).add(tr(torus(9, 1.4, 28, 6), 0, 0, 37), f); el(-4, 9, 40, 4, 4, 3, f)
    L_P = [lambda: pas('#24345a', LAT, '#e6b48c', '#c8c4bc', 0, lambda: gorra('#24345a', '#14161c')), lambda: pas('#f4f2ea', '#22252c', '#c98d63', '#1c1a22', 0, bandeja, False), lambda: pas('#7a3f6a', '#e8c0d8', '#f0c8a4', '#6a3a22', 3, lambda: sombrero('#7a3f6a', '#f0d060')), lambda: pas('#6a5a44', '#d8c8a8', '#e6b48c', '#3a2a1c', 0, lambda: sombrero('#4a3a2c', '#c8503a'), False), lambda: pas('#3f7a5a', '#f0e0b0', '#8a5a3c', '#1c1410', 2), lambda: pas('#2a2d36', '#c86a3a', '#e6b48c', '#5a341e', 0, lambda: gorra('#3a3f4a', '#22252c'), False)]
    for i, f in enumerate(L_P): seed(880+i); grupo(f, 65+i*130, 70, 0, 0, 1.6)
    grupo(ge.nina, 845, 70, 0, 0, 1.6); grupo(ge.gato, 975, 70, 0, 0, 1.6)
    def poste(): B(metal(), True).add(tr(cyl(9, 90, 16, 1), 0, 0), '#4a525c'); B(metal(), True).add(tube([(0, 0, 84), (150, 0, 92)], 4, 10, 3), '#5a626c'); B(metal(), True).add(tube([(0, 0, 60), (90, 0, 88)], 2.6, 8), '#5a626c'); [B(gloss(), True).add(tr(cyl(5, 10, 12, 1), q, 0, 90), '#a8c8b8') for q in (110, 146)]; B(stone()).add(tr(cbox(40, 40, 10, 3), 0, 0), '#8a857c')
    grupo(poste, 60, 200); shoot(out, 0, 0, 1040, 260, 1.4, 40, alpha=True)
if __name__ == '__main__': DATA['caja'] = [1150, -60, 2050, 3200]; correr('tren', [todos, rastros], {'piezas': piezas, 'paisaje': paisaje}, alpha=True)
