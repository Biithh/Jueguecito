"""Armas arrojadizas y proyectiles sólidos, tumbados y mirando a la derecha: dardo, kunái, cuchillo, flecha, arpón, misil, zanahoria, erizo, bomba, estrella ninja, aguja, clavo, hacha, sierra, hueso, tuerca (js/150-efectos.js). Diseño propio.
python armas.py salida.png piezas"""
from mapa import *
mundo(1040, lambda X, Y: np.zeros(np.shape(X))); M.sol = dict(sun=3.6, elev=46, az=-128, warm=(1, .95, .86), sky=(.74, .84, 1), skyk=1.0, soft=3)
def ace(): return mat('acero', .22, noise=.10, nscale=3, ao=.4, metal=.0, coat=.7)
AC, OS = ['#dfe6ee', '#c4ced8', '#eef3f8'], ['#2c323c', '#3a424e']
def eje(P_, m, c, n=16, y=0, z=14, x0=0): B(m, True).add(tr(lathe(P_, n), x0, y, z, rot=math.pi/2, tilt=('X', math.pi/2)), c)   # pieza torneada tumbada a lo largo de +x: P_ = [(radio, largo)]
def hoja_(P_, e=5, c='#dfe6ee', z=11):   # filo con bisel: base ancha y lomo estrecho encima
    q = Polygon(P_); B(ace()).add(prism(q, z, z+e*.5, .8), lin(c)*.74); i = q.buffer(-3.2); [B(ace()).add(prism(g, z+e*.5, z+e, 1.2), c) for g in polys(i) if g.area > 12]
def vuelta(x0, x1, r, c, n=7, z=14): [B(cloth(), True).add(tr(torus(r, 1.5, 18, 6), x0+(x1-x0)*i/(n-1), 0, z, rot=math.pi/2, tilt=('X', math.pi/2)), c) for i in range(n)]
def dardo(): eje([(0, 0), (5.5, 3), (6.5, 14), (5, 34), (6, 40), (4, 46), (1.2, 50), (.9, 78), (0, 82)], ace(), '#e8c060', x0=-28); [B(cloth()).add(tr(prism([(0, 0), (-26, 14), (-30, 13), (-26, 0)], -.8, .8, .3), -20, 0, 14, tilt=('X', a)), c) for a, c in ((0, '#e0423a'), (math.pi, '#e0423a'), (math.pi/2, '#fff4e0'))]
def kunai(): hoja_([(52, 0), (14, 13), (2, 5), (2, -5), (14, -13)], 7, '#cfd8e2'); eje([(4, 0), (4.6, 4), (4.6, 30), (3.4, 34)], cloth(), '#2c323c', x0=-32); vuelta(-30, 0, 5, '#b8402e'); B(metal(), True).add(tr(torus(8.5, 2.6, 24, 8), -42, 0, 14), '#9aa6b4')
def cuchillo(): hoja_([(56, 3), (40, -10), (-6, -11), (-6, 9), (34, 9)], 6, '#e6edf4'); B(metal()).add(tr(cbox(6, 30, 10, 2.4), -9, 0, 9), '#d0a040'); eje([(5, 0), (6.4, 6), (5.2, 20), (6.6, 32), (3, 38)], wood(), '#6a3f22', x0=-50); [B(metal(), True).add(tr(ball(1.7, 8), x, 0, 20), '#f0d080') for x in (-40, -28, -18)]
def flecha(p='#dfe6ee', v=('#f4efe0', '#c8483a', '#f4efe0')):
    eje([(2.3, 0), (2.3, 92)], wood(), '#b98448', x0=-52); hoja_([(56, 0), (36, 10), (41, 0), (36, -10)], 6, p); [B(cloth()).add(tr(prism([(0, 0), (-6, 11), (-24, 13), (-20, 0)], -.7, .7, .2), -30, 0, 14, tilt=('X', a)), c) for a, c in zip((.25, math.pi-.25, math.pi/2), v)]; vuelta(-29, -25, 2.7, '#8a2f26', 3); vuelta(33, 37, 2.7, '#8a2f26', 3)
def arpon():
    eje([(3.4, 0), (3.4, 70)], metal(), '#8a96a4', x0=-38); hoja_([(58, 0), (34, 14), (26, 18), (32, 5), (24, 0), (32, -5), (26, -18), (34, -14)], 7, '#e0584a')
    for i in range(3): B(metal(), True).add(tr(torus(6, 2, 20, 8), -44-i*9, 0, 14, tilt=('X', math.pi/2*(i % 2))), '#a8b2be')
def misil():
    eje([(6, 0), (9, 3), (10.5, 8), (10.5, 50), (9, 62), (5.5, 73), (0, 79)], gloss(), '#eef1f4', 24, x0=-34); eje([(10.8, 0), (10.8, 8)], gloss(), '#e0423a', 24, x0=6); eje([(9.6, 0), (6.4, 9), (0, 16)], gloss(), '#e0423a', 24, x0=27.6); eje([(5, 0), (7.6, 0), (8.4, -7), (6, -7)], metal(), '#59626e', x0=-34)
    [B(metal()).add(tr(prism([(6, 0), (-14, 20), (-24, 20), (-18, 0)], -1.2, 1.2, .5), -20, 0, 14, tilt=('X', a)), '#c23a30') for a in (.6, math.pi-.6, math.pi/2+.0, -.5+math.pi*1.2)]; B(gloss(), True).add(tr(ball(3, 10), 17, 0, 24), '#6fd0ff')
def zanahoria():
    eje([(2, 0), (10, 4), (12.5, 12), (10.5, 34), (6, 60), (1.6, 78), (0, 82)], mat('zana', .45, noise=.14, nscale=5, bump=.4, bscale=9, ao=.5), '#f07a1c', 20, x0=-30); seed(5); [B(cloth(), True).add(tube([(x, -8+3*(i % 2), 21-abs(x)*.05), (x+2, 0, 24-abs(x+10)*.07), (x+1, 6, 21-abs(x)*.05)], 1, 6), '#c4570f') for i, x in enumerate((-16, -4, 10, 22))]
    for i in range(9): a = (i-4)*.24; B(cloth()).add(tr(leaf_(30+RNG.uniform(-5, 6), 7), -28, 0, 14+i % 3*2, rot=math.pi+a), pick(['#4fae3a', '#7ccf4a', '#3a8f32'], .06))
def leaf_(L, w): return prism([(0, -1.2), (L*.4, -w/2), (L*.75, -w*.42), (L, 0), (L*.75, w*.42), (L*.4, w/2), (0, 1.2)], 0, 2, .7)
def erizo():
    B(metal(), True).add(tr(ball(27, 28), 0, 0, 30), '#4c5562'); seed(8)
    for i in range(34): z = 1-2*(i+.5)/34; a = i*2.39996; q = math.sqrt(1-z*z); B(ace()).add(tr(lathe([(6.4, 0), (0, 21)], 8), math.cos(a)*q*25, math.sin(a)*q*25, 30+z*25, rot=a+math.pi/2, tilt=('X', math.acos(z))), pick(AC, .05))
def bomba(): B(gloss(), True).add(tr(ball(29, 32), -4, 0, 30), '#20262f'); eje([(10, 0), (10, 8), (8, 10)], metal(), '#8a96a4', 20, z=34, x0=22); B(cloth(), True).add(tube([(31, 0, 34), (40, 3, 38), (45, 11, 38), (52, 13, 36)], 2.2, 8), '#d9b47a'); B(glow(6), True).add(tr(ball(4.6, 12), 53, 13, 36), '#ffc04a'); [B(glow(5), True).add(tube([(53, 13, 37), (53+math.cos(a)*13, 13+math.sin(a)*13, 40)], .9, 5, .1), '#ffe9a0') for a in np.arange(7)*TAU/7]
def estrella_(): q = Polygon([p for k in range(4) for p in ((math.cos(k*TAU/4)*52, math.sin(k*TAU/4)*52), (math.cos(k*TAU/4+.5)*17, math.sin(k*TAU/4+.5)*17), (math.cos(k*TAU/4+1.1)*15, math.sin(k*TAU/4+1.1)*15))]).difference(circle(0, 0, 8, 24)); B(ace()).add(prism(q, 8, 11, 1), '#7f8b99'); [B(ace()).add(prism(g, 11, 14, 1.6), '#dfe6ee') for g in polys(q.buffer(-3))]; B(metal(), True).add(tr(torus(9, 2.4, 26, 8), 0, 0, 13), '#d0a040')
def aguja(): eje([(3.6, 0), (5, 8), (4.4, 40), (0, 104)], gloss(), '#f6f8fb', 18, x0=-50); vuelta(-46, -38, 5.4, '#e0423a', 3)
def clavo(): eje([(0, 0), (12, 0), (12, 4), (4.6, 7), (4.6, 62), (0, 78)], ace(), '#c4ced8', 10, x0=-38)
def hacha():
    eje([(3.4, 0), (4.2, 4), (3.6, 50), (4.4, 96), (3, 100)], wood(), '#7c4e2a', x0=-54); hoja_([(20, 6), (6, 30), (22, 41), (40, 40), (52, 28), (38, 6)], 9, '#dfe6ee', 9); hoja_([(24, -5), (14, -24), (30, -30), (42, -20), (35, -5)], 9, '#c4ced8', 9); B(metal()).add(tr(cbox(24, 17, 14, 3), 29, 0, 8), '#59626e'); vuelta(-52, -26, 5, '#a83a2c', 8)
def sierra(): q = unary_union([circle(0, 0, 40, 48)]+[Polygon([(math.cos(a)*38, math.sin(a)*38), (math.cos(a+.12)*53, math.sin(a+.12)*53), (math.cos(a+.36)*38, math.sin(a+.36)*38)]) for a in np.arange(16)*TAU/16]).difference(circle(0, 0, 8, 24)); B(ace()).add(prism(q, 8, 13, 1.2), '#ccd6e0'); B(ace()).add(prism(circle(0, 0, 26, 40).difference(circle(0, 0, 21, 36)), 13, 15, .6), '#8fa0b0'); B(metal(), True).add(tr(torus(9, 3, 26, 8), 0, 0, 14), '#e07a2a')
def hueso(): eje([(6, 0), (5, 16), (5, 46), (6, 62)], cloth(), '#f4ecd8', 18, x0=-31); [B(cloth(), True).add(tr(ball(9.6, 18), s*35, t*7.4, 14), '#f4ecd8') for s in (-1, 1) for t in (-1, 1)]
def tuerca(): q = circle(0, 0, 40, 6).difference(circle(0, 0, 21, 30)); B(metal()).add(prism(q, 4, 24, 3), '#b8c2cc'); B(metal(), True).add(tr(torus(22, 2.4, 30, 8), 0, 0, 23), '#8a96a4')
LISTA = [dardo, kunai, cuchillo, flecha, arpon, misil, zanahoria, erizo, bomba, estrella_, aguja, clavo, hacha, sierra, hueso, tuerca]
def piezas(out):
    for i, f in enumerate(LISTA): seed(40+i); grupo(f, 65+(i % 8)*130, 65+(i//8)*130)
    shoot(out, 0, 0, 1040, 260, 1.4, 48, alpha=True, expo=-.2)
def sierra_hueso():   # sierra de amputar del Médico: hoja de acero con ventanas y dientes hacia +y, lomo de refuerzo y empuñadura cerrada de nogal
    D = [(100, 23), (100, -9), (92, -20), (-34, -20), (-40, 23)]; n = 21; D += [p for k in range(n) for p in ((-40+k*140/n+1.2, 23), (-40+(k+.72)*140/n, 33))]; H = Polygon(D).buffer(0)
    for x in (-14, 18, 50): H = H.difference(rrect(x, -8, x+22, 6, 5))
    B(ace()).add(prism(H, 10, 14, .9), '#8f9fb0'); B(ace()).add(prism(H.intersection(rrect(-60, 12, 120, 40, 1)), 13.6, 15, .5), '#aebccb'); B(metal()).add(prism(rrect(-40, -25, 96, -14, 4), 9, 20, 2.4), '#7d8896'); [B(metal(), True).add(tr(ball(2.4, 10), x, -19.5, 20), '#d6a94a') for x in (-30, 0, 30, 60, 88)]
    M_ = Polygon([(-36, -25), (-32, 24), (-46, 32), (-92, 34), (-108, 22), (-112, -8), (-100, -26), (-70, -30)]).buffer(-12).buffer(12); M_ = M_.difference(Polygon([(-52, -8), (-50, 15), (-84, 18), (-92, 8), (-88, -9)]).buffer(4)); B(wood()).add(prism(M_, 6, 22, 5), '#7a4322'); [B(metal(), True).add(tr(ball(3.6, 12), x, y, 22), '#e2b95a') for x, y in ((-43, -14), (-42, 20), (-101, 0), (-72, 27))]
def katana_oro():   # la espada dorada de Kai: hoja curva con templado claro, guarda en flor y puño rojo trenzado
    X = np.linspace(-44, 128, 11); c = lambda x: -((x+44)/172)**2*13; up = [(x, c(x)-7+max(0, x-108)*.42) for x in X]; dn = [(x, c(x)+7-max(0, x-108)*.26) for x in X[::-1]]; H = Polygon(up+dn).buffer(.4)
    B(gloss()).add(prism(H, 9, 14, .5), "#b87a10"); B(gloss()).add(prism(H.buffer(-1.6), 13.6, 17, 1.6), '#eeb522'); B(glow(1.6)).add(prism(Polygon([(x, c(x)+2.6) for x in X[:-2]]+[(x, c(x)+5) for x in X[-3::-1]]).buffer(0), 16.6, 17.6, .3), '#fff0b0')
    B(metal()).add(prism(rrect(-54, -19, -44, 19, 4.6), 6, 24, 3), '#f2b632'); eje([(0, 0), (6.6, 1), (6, 30), (6.4, 58), (0, 60)], cloth(), '#b3202a', x0=-114); [B(gloss(), True).add(tube([(x, -6.4, 15), (x+4.6, 0, 20.4), (x+9, 6.4, 15)], 1.3, 6), '#f6d67a') for x in range(-110, -58, 9)]; [B(gloss(), True).add(tube([(x+9, -6.4, 15), (x+4.6, 0, 20.8), (x, 6.4, 15)], 1.3, 6), '#f6d67a') for x in range(-110, -58, 9)]; B(metal(), True).add(tr(ball(7.4, 16), -116, 0, 14), '#f2b632')
def filos(out):   # fx-filos.webp: 0 sierra de huesos, 1 katana dorada; celdas de 280 × 90, la mano en x = 55 (sierra) y 50 (katana)
    for i, f in enumerate((sierra_hueso, katana_oro)): seed(70+i); grupo(f, 134+i*280, 45)
    shoot(out, 0, 0, 560, 90, 1.2, 48, alpha=True, expo=-.15)
def hacha_hielo():   # hacha de escarcha: mango de fresno forrado de cuero, cabeza forjada con runas encendidas, filo de hielo tallado y pico corto al otro lado
    eje([(0, 0), (6.6, 2), (7.4, 8), (5.4, 13), (4.4, 18), (4.6, 60), (5.2, 110), (4.8, 136), (0, 139)], wood(), '#6b4226', 18, x0=-84); vuelta(-64, -14, 6, '#7e2f22', 11); vuelta(-61.5, -16.5, 5.6, '#9c4430', 10)
    for x, c in ((-71, '#8f9db0'), (-9, '#d9a63c'), (8, '#8f9db0')): B(metal(), True).add(tr(torus(6.4, 2, 22, 8), x, 0, 14, rot=math.pi/2, tilt=('X', math.pi/2)), c)
    CB = Polygon([(20, -9), (22, -24), (12, -50), (30, -47), (46, -50), (62, -44), (52, -24), (51, -8), (51, 9), (45, 24), (36, 32), (28, 23), (20, 9)]).buffer(-2).buffer(2); B(metal()).add(prism(CB, 7, 21, 2.6), '#6f7f97'); B(ace()).add(prism(CB.buffer(-4.6).intersection(sbox(0, -42, 90, 20)), 20.4, 23.4, 1.2), '#aebccf')
    P_ = [(9, -46), (2, -60), (-8, -76)]+[(-8+84*t, -76-15*math.sin(math.pi*t)) for t in (.14, .3, .46, .62, .78, .92)]+[(76, -72), (69, -56), (62, -42), (46, -48), (30, -45)]; ic = mat('filohielo', .08, coat=1, spec=1, ao=.15, emit=.18); F_ = Polygon(P_).buffer(0)
    B(ic).add(prism(F_, 9, 13.5, 1), '#5fb6ee'); B(ic).add(prism(F_.buffer(-3), 13.2, 18.5, 3.2), '#a9e2ff'); C_ = [(-3+(75)*i/8, -73-13*math.sin(math.pi*i/8)) for i in range(9)]
    for i in range(8): p, q = C_[i], C_[i+1]; m = ((p[0]+q[0])/2+(35-(p[0]+q[0])/2)*.3, -56); B(ic).add(prism(Polygon([p, q, m]).buffer(-.6), 17.6, 20.6+(i % 2)*1.4, .8), '#e8f8ff' if i % 2 else '#7cc8f6')
    for L in ([(29, -33), (35, -41), (41, -33)], [(35, -41), (35, -27)], [(29, -19), (41, -13)], [(41, -19), (29, -13)], [(35, 3), (35, 14)], [(30, 7), (35, 3), (40, 7)]): B(glow(2.4), True).add(tube([(x, y, 23.6) for x, y in L], 1.25, 6), '#7fe0ff')
    B(metal(), True).add(tr(ball(4.2, 16), 35.5, -3.5, 21), '#d9a63c')
def frio(out): seed(90); grupo(hacha_hielo, 100, 104); shoot(out, 0, 0, 200, 160, 1.8, 64, alpha=True, expo=-.1)   # fx-hacha.webp: mango en y = 104, el centro del mango en x = 100
if __name__ == '__main__': correr('armas', [], {'piezas': piezas, 'filos': filos, 'frio': frio})
