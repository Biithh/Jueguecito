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
if __name__ == '__main__': correr('armas', [], {'piezas': piezas})
