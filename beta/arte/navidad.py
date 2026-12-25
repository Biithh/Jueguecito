"""Navidad entre mundos: lo que se pone en la base del 8 de diciembre al 6 de enero. Fondo transparente.
python navidad.py salida.png piezas|arbol|via [escala] [muestras]
piezas → 4×2 celdas de 260 (navidad.webp): regalos, regalos de bloques, muñeco fontanero, muñeco pirata, trineo, bastones, locomotora, vagón
arbol  → 380×380 (navidad-arbol.webp): abeto con adornos de medio multiverso · via → 460×460 (navidad-via.webp)"""
from mv_piezas import *
nieve = lambda: mat('nieve_n', .75, noise=.05, nscale=4, trans=.15, bump=.2, bscale=30)
def caja_r(w, c, c2, h=None):   # regalo con cinta en cruz y lazo
    h = h or w*.8; caja_(w, w, h, 0, 0, 0, c, gloss(), 1.6); caja_(w*.19, w+1.6, h+1.2, 0, 0, 0, c2, cloth(), .8); caja_(w+1.6, w*.19, h+1.2, 0, 0, 0, c2, cloth(), .8)
    for a in (.5, 2.4, 3.7, 5.5): B(cloth(), True).add(tr(tr(torus(w*.15, w*.05, 20, 8), tilt=('X', .7)), math.cos(a)*w*.17, math.sin(a)*w*.17, h+w*.09, rot=a+math.pi/2), c2)
    B(cloth(), True).add(tr(ball(w*.085, 14), 0, 0, h+w*.08), c2)
def bola_d(r, n=4):   # bola naranja con estrellas rojas
    B(glass('#ffb040', .05) if False else gloss(), True).add(tr(ball(r, 32), 0, 0, r), '#ff9a1f'); [slab(star((i % 2-.5)*r*.62, (i//2-.5)*r*.62, r*.24, r*.11, 5), r*1.72, r*1.98-abs(0), '#e02a1a', gloss(), b=.2) for i in range(n)]
def regalos():
    grupo(lambda: caja_r(74, '#d9363a', '#ffd76a'), -44, -16, 0, .2); grupo(lambda: caja_r(56, '#2f8f5b', '#f4f0e4'), 38, -40, 0, -.35); grupo(lambda: caja_r(50, '#3b6fd6', '#ffffff', 34), 34, 34, 0, .5); grupo(lambda: caja_r(38, '#8a4bd0', '#ffd76a'), -36, 58, 0, -.2); grupo(lambda: caja_r(30, '#ffb02a', '#c23a2a'), 84, 4, 0, .1); grupo(lambda: bola_d(15), 2, 66, 0); grupo(lambda: pokebola(15), 78, 62, 0)
def regalos2():
    def lazo(s, h, c): [B(cloth(), True).add(tr(tr(torus(s*.16, s*.05, 20, 8), tilt=('X', .7)), math.cos(a)*s*.18, math.sin(a)*s*.18, h+s*.09, rot=a+math.pi/2), c) for a in (.5, 2.4, 3.7, 5.5)]
    def int_(): caja_(66, 66, 60, 0, 0, 0, '#f0b41e', gloss(), 3); [cil(4, 2, x*25, y*25, 59, '#8a5a10', n=14, b=.6) for x in (-1, 1) for y in (-1, 1)]; words('?', 0, 0, 52, 60, 2, '#ffffff', SANS); [caja_(6, 67.4, 61, s*30, 0, 0, '#c9861a', gloss(), 1) for s in (-1, 1)]
    def crea(): 
        mc('crea', 58); q = 58/8; [caja_(q, q, 1.4, (x-3.5)*q, (y-3.5)*q, 59.2, '#101812', stone(), .2) for x, y in ((1, 2), (2, 2), (1, 3), (2, 3), (5, 2), (6, 2), (5, 3), (6, 3), (3, 4), (4, 4), (2, 5), (3, 5), (4, 5), (5, 5), (2, 6), (3, 6), (4, 6), (5, 6), (2, 7), (5, 7))]
    grupo(int_, -42, -22, 0, .16); grupo(crea, 42, -30, 0, -.22); grupo(lambda: cubo_corazon(46), 30, 44, 0, .4); grupo(lambda: caja_r(44, '#e8edf4', '#e0343a'), -38, 52, 0, -.3); grupo(lambda: setita('#e5322e', 17), 84, 24, 0); grupo(lambda: setita('#36a852', 14), -88, 26, 0)
def muneco(som):
    m = nieve(); B(m, True).add(ball(1, 40)[0]*np.array([52, 52, 40])+np.array([0, 0, 34]) if False else tr((ball(1, 40)[0]*np.array([54, 54, 42]), ball(1, 40)[1]), 0, 0, 34), '#eef4fb'); B(m, True).add(tr(ball(38, 36), 0, 6, 84), '#f6faff'); B(m, True).add(tr(ball(28, 32), 0, 16, 128), '#ffffff')
    for s in (-1, 1): B(wood(), True).add(tube([(s*30, 6, 88), (s*62, 2, 100), (s*88, -10, 112)], 3, 7, 1.6), '#5a3d28'); B(wood(), True).add(tube([(s*70, -2, 104), (s*80, 12, 112)], 1.8, 6, 1), '#5a3d28')
    for s in (-1, 1): el(s*10, 38, 140, 3.6, 3.6, 3.6, '#17171d', gloss())
    B(gloss(), True).add(tr(tr(lathe([(5, 0), (.4, 30)], 14), tilt=('X', -math.pi/2)), 0, 38, 130), '#ff8a2a')
    [el(math.sin(a)*13, 41-abs(a)*4, 122+math.cos(a)*0-3+abs(a)*4, 1.8, 1.8, 1.8, '#17171d', gloss()) for a in (-.8, -.4, 0, .4, .8)]; som()
def gorra():   # gorra roja de fontanero
    B(cloth(), True).add(tr((ball(1, 36, True)[0]*np.array([31, 33, 22]), ball(1, 36, True)[1]), 0, 8, 142), '#e0302c'); pl(el2(0, 38, 24, 15), 142, 146, '#c4221f', cloth(), 1.4); cil(9.5, 2, 0, 20, 161, '#ffffff', n=26); words('M', 0, 20, 15, 163, .8, '#e0302c', SANS); B(cloth(), True).add(tr(tr(torus(31, 8, 40, 10), 0, 0, 0), 0, 12, 107), '#2f6fd0'); caja_(15, 36, 7, 22, 48, 92, '#2f6fd0', cloth(), 2, .3)
def paja():   # sombrero de paja con cinta roja
    m = mat('paja', .85, noise=.3, nscale=9, bump=.5, bscale=40); B(m, True).add(tr(lathe([(50, 0), (52, 2), (30, 6), (29, 7)], 44), 0, 10, 142), '#e8bf55'); B(m, True).add(tr(lathe([(29, 0), (28, 14), (20, 23), (.5, 26)], 40), 0, 10, 146), '#f0cc66'); B(cloth(), True).add(tr(tr(lathe([(30, 0), (29.6, 9)], 40, False), 0, 0, 0), 0, 10, 147), '#d8302a'); [B(m, True).add(tr(torus(r, .8, 50, 5), 0, 10, 145.4), '#c89a34') for r in (36, 42, 48)]; B(cloth(), True).add(tr(torus(29, 8, 40, 10), 0, 14, 108), '#d8302a'); caja_(14, 38, 7, -20, 50, 92, '#d8302a', cloth(), 2, -.3)
def trineo():   # trineo con el saco
    m = gloss()
    for s in (-1, 1): B(gold(), True).add(tubo([(-88, s*36, 4), (60, s*36, 4), (92, s*36, 14), (100, s*36, 36), (86, s*36, 46)], 3.4, 8), '#e2ae3c'); [B(gold(), True).add(tube([(x, s*36, 4), (x, s*30, 22)], 2.6, 7), '#e2ae3c') for x in (-50, 0, 46)]
    pl(rrect(-82, -34, 72, 34, 16), 20, 34, '#c3282c', m, 2); [caja_(150, 7, 26, -6, s*31, 32, '#d9363a', m, 3) for s in (-1, 1)]; caja_(9, 64, 42, -80, 0, 30, '#d9363a', m, 3); caja_(8, 60, 22, 70, 0, 30, '#d9363a', m, 3); [caja_(152, 3, 3, -6, s*31, 57, '#ffd76a', gold(), 1) for s in (-1, 1)]; pl(rrect(-70, -26, 62, 26, 8), 33, 35, '#6a3a22', wood(), .6)
    B(cloth(), True).add(tr((ball(1, 36)[0]*np.array([38, 30, 34]), ball(1, 36)[1]), -34, 0, 58), '#7a4a2c'); B(cloth(), True).add(tr(torus(16, 5, 30, 8), -28, 0, 86), '#5e3820'); grupo(lambda: caja_r(22, '#2f8f5b', '#ffffff'), -30, 0, 80, .4); grupo(lambda: caja_r(34, '#3b6fd6', '#ffd76a'), 26, -8, 34, .2); grupo(lambda: caja_r(24, '#ffb02a', '#c23a2a'), 40, 18, 34, -.3); grupo(lambda: bola_d(10), 8, 20, 34)
def bastones():
    for s in (-1, 1): r = [(s*44, 76, 12), (s*30, 30, 14+s*4), (-s*20, -46, 14+s*4), (-s*34, -76, 14), (-s*60, -84, 14), (-s*74, -62, 14), (-s*68, -46, 14)]; striped([tuple(q) for q in cur(r)], 9, '#ffffff', '#e02a34', .06, 16)
    [B(cloth(), True).add(tr(tr(torus(19, 6, 26, 10), tilt=('X', .5)), s*20, 2, 34, rot=s*.5), '#2f9a56') for s in (-1, 1)]; B(cloth(), True).add(tr(ball(10, 18), 0, 2, 36), '#2f9a56'); [caja_(11, 44, 3, s*13, 34, 26, '#2f9a56', cloth(), 1, -s*.35) for s in (-1, 1)]; [grupo(lambda: bola_d(8, 3), s*36, 22, 26) for s in (-1, 1)]
def ruedas_(xs, y=25, r=13): [(B(metal(), True).add(tr(tr(cyl(r, 6, 22, 1), 0, 0, -3, tilt=('X', math.pi/2)), x, s*y, r), '#3a3f4a'), B(gold(), True).add(tr(tr(cyl(r*.4, 8, 14, .6), 0, 0, -4, tilt=('X', math.pi/2)), x, s*y, r), '#e2ae3c')) for x in xs for s in (-1, 1)]
def loco():   # locomotora de juguete (morro a la derecha)
    ruedas_((-52, -14, 26, 58)); caja_(150, 46, 10, 0, 0, 14, '#3a2a5a', gloss(), 2); B(gloss(), True).add(tr(tr(lathe([(22, 0), (23, 3), (23, 84), (21, 90), (1, 92)], 36), tilt=('Y', math.pi/2)), -18, 0, 44), '#d9363a'); [B(gold(), True).add(tr(tr(torus(23.4, 1.7, 36, 8), tilt=('Y', math.pi/2)), x, 0, 44), '#ffd76a') for x in (4, 34, 62)]
    B(gold(), True).add(tr(lathe([(8, 0), (7, 18), (13, 30), (13, 33), (9, 33), (8, 24)], 26), 48, 0, 62), '#e2ae3c'); B(gold(), True).add(tr(ball(9, 20), 16, 0, 66), '#ffd76a'); caja_(46, 50, 56, -44, 0, 20, '#2f8f5b', gloss(), 3); caja_(60, 62, 7, -44, 0, 76, '#c3282c', gloss(), 3); slab(star(-44, 0, 20, 9, 5), 83, 86, '#ffd23a', gold(), b=.6); luzpieza(4, 14, 14, 74, 0, 38, '#fff0b0', 5); pl(Polygon([(76, -26), (96, 0), (76, 26)]), 4, 14, '#e2ae3c', gold(), 1)
def vagon():
    ruedas_((-40, 40)); caja_(116, 46, 10, 0, 0, 14, '#3a2a5a', gloss(), 2); [caja_(112, 5, 26, 0, s*23, 22, '#3b6fd6', gloss(), 2) for s in (-1, 1)]; [caja_(5, 50, 26, s*54, 0, 22, '#3b6fd6', gloss(), 2) for s in (-1, 1)]; caja_(24, 6, 5, -68, 0, 16, '#8d96a2', metal()); grupo(lambda: caja_r(36, '#ffb02a', '#c23a2a'), -28, 0, 24, .1); grupo(lambda: pokebola(17), 12, 2, 26); grupo(lambda: caja_r(26, '#2f8f5b', '#ffffff'), 40, -4, 24, .3)
def via(R=205):   # vía de juguete en corro para dar vueltas al cristal del reino helado
    P = Polygon(circle(0, 0, R+17, 120).exterior.coords, [circle(0, 0, R-17, 120).exterior.coords]); G = np.random.default_rng(3)
    for i in range(46): a = G.uniform(0, TAU); q = G.choice([-1, 1])*G.uniform(12, 19); B(nieve(), True).add(tr((ball(1, 18, True)[0]*np.array([G.uniform(7, 26), G.uniform(3, 6), G.uniform(1.5, 3)]), ball(1, 18, True)[1]), math.cos(a)*(R+q), math.sin(a)*(R+q), 0, rot=a+math.pi/2), '#dfe9f6')
    for i in range(92): a = i/92*TAU; caja_(5.4, 25, 2.6, math.cos(a)*R, math.sin(a)*R, 0, jit('#8a5a34', .12), wood(), .7, a+math.pi/2)
    [B(metal(), True).add(tr(torus(r, 1.15, 200, 8), 0, 0, 3.6), '#c4ccd8') for r in (R-8, R+8)]
def abeto():
    seed(41); G = np.random.default_rng(41); cols = ('#0f3a2a', '#175038', '#237048', '#3a9a5c')
    for k in range(11):
        z, R = 26+k*25, 142*(1-k/11)**.86+8; n = 13+(11-k)
        for i in range(n):
            a = (i+(k % 2)*.5)/n*TAU+RNG.uniform(-.05, .05); L = R*RNG.uniform(.92, 1.05); e = np.array([math.cos(a), math.sin(a)]); m = int(210*L/140)+50; t = np.sqrt(G.random(m)); w = (1-t)*L*.19+L*.05; o = G.uniform(-1, 1, m)
            P = np.stack([e[0]*t*L-e[1]*o*w, e[1]*t*L+e[0]*o*w, z+20*(1-t)-10*t*t+G.uniform(-3, 3, m)-abs(o)*3], 1); V, I, S_, C, N = leaves(P, np.stack([e[0]*.4-e[1]*o*.6, e[1]*.4+e[0]*o*.6, np.full(m, .9)], 1), 10, cols, .3, hi=.25+.5*t+.03*k); B(leaf(), True).add((V, I, S_), C, normals=N)
            if k < 10 and i % 3 == 0: S = np.array([e[0]*L*.8, e[1]*L*.8, z+7]); B(nieve(), True).add(tr((ball(1, 14, True)[0]*np.array([L*.12, L*.062, 4]), ball(1, 14, True)[1]), *S, rot=a), '#f6faff')
    pts = []
    for i in range(210): u = i/209; k = u*10; R = (142*(1-k/11)**.86+8)*.9; a = u*TAU*5.5; pts.append((math.cos(a)*R, math.sin(a)*R, 34+k*25+(6 if i % 2 else 0)))
    B(gold(), True).add(tube(pts, 1.7, 6), '#ffd76a')
    for i, p in enumerate(pts[::3]): B(glow(5), True).add(tr(ball(3.4, 12), p[0], p[1], p[2]+4), ('#ffe9a0', '#ff6a5a', '#7dffb0', '#7ec8ff', '#ff9af0')[i % 5])
    ad = [lambda: bola_d(12), lambda: pokebola(12), lambda: setita('#e5322e', 12), lambda: rupia('#35d36a', .9), lambda: moneda_(12), lambda: B(gloss(), True).add(tr(ball(11, 26), 0, 0, 11), '#c23ad0'), lambda: B(gloss(), True).add(tr(ball(11, 26), 0, 0, 11), '#2f8fe0'), lambda: pl(e_corazon(), 0, 8, '#ff3a5a', gloss(), 1.5, s=.8), lambda: grupo(lambda: mc('diam', 18), 0, 0, 0, .4), lambda: pl(e_murcielago(), 0, 5, '#17171d', gloss(), .6, s=.62)]
    for i in range(38): u = (i+.5)/38; k = u*9.2; R = (142*(1-k/11)**.86+8)*.8; a = i*2.399; grupo(ad[(i*3) % len(ad)], math.cos(a)*R, math.sin(a)*R, 40+k*25, RNG.uniform(-.4, .4), 1.05)
    grupo(lambda: (slab(star(0, 0, 34, 16, 5), 0, 12, '#ffd23a', mat('estr', .2, noise=0, coat=1, emit=1.1), b=4), [el(s*6, 2, 12, 2.4, 5.4, 2, '#17171d', gloss()) for s in (-1, 1)]), 0, 0, 312)
def moneda_(r): B(gold(), True).add(lathe([(r, 0), (r, 3), (r-2, 4), (r-2.6, 3), (.5, 3)], 32), '#ffcf3a'); caja_(3.6, r*.95, 2, 0, 0, 2.8, '#e09a1a', gold(), .6)
if __name__ == '__main__':
    a = sys.argv[1:]; k = float(a[2]) if len(a) > 2 else .6; s = int(a[3]) if len(a) > 3 else 6; mundo(1100, lambda X, Y: X*0, 1100); start(sun=3.3, elev=50, az=-135, warm=(1, .93, .84), sky=(.6, .72, 1), skyk=1., soft=2.6)
    if a[1] == 'piezas':
        for i, f in enumerate([regalos, regalos2, lambda: muneco(gorra), lambda: muneco(paja), trineo, bastones, loco, vagon]): seed(900+i); grupo(f, (i % 4+.5)*260, (i//4+.5)*260, 0) if i not in (2, 3) else inclina(f, (i % 4+.5)*260, (i//4+.5)*260+62, 0, -.95, .92)
        shoot(a[0], 0, 0, 1040, 520, k, s, alpha=True)
    elif a[1] == 'via': grupo(via, 230, 230, 0); shoot(a[0], 0, 0, 460, 460, k, s, alpha=True)
    else: grupo(abeto, 190, 190, 0); shoot(a[0], 0, 0, 380, 380, k, s, alpha=True)
