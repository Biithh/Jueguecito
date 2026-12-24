"""Dragón de energía visto desde arriba y mirando a la derecha, en celdas de 220: cabeza, tramo de lomo, tramo con garras y penacho de la cola (js/122-genji.js). Diseño propio.
python dragon.py salida.png piezas"""
from vehiculos import *
V, VO, VC, CR = '#1f8f4c', '#0a4a28', '#6fdc8c', '#e8d39a'
def jade(): return mat('jade', .22, noise=.05, ao=.8, coat=1)
def hueso(): return mat('huesoD', .32, noise=.05, ao=.6, coat=.6)
def bola(x, y, z, sx, sy, sz, c, m=None, n=26, rot=0): B(m or jade(), True).add(tr(ball(1, n), x, y, z, rot=rot, s=(sx, sy, sz)), c)
def tubo(P_, r, c, m=None, n=12): B(m or jade(), True).add(tube(P_, r, n), c)
def escama(x, y, z, a, k, c): B(jade()).add(tr(prism([(9, 0), (4, 6.4), (-6, 5.4), (-8, 0), (-6, -5.4), (4, -6.4)], 0, 3, 1.3), x, y, z, rot=a, s=(k, k, 1)), c)
def mechon(P_, z0, z1, c): q = Polygon(P_).buffer(.6).simplify(.5); slab(q, z0, z1, lin(c)*.55, jade(), 1.6); [slab(g, z1-.4, z1+2.4, c, jade(), 1.2) for g in polys(q.buffer(-2.4)) if g.area > 10]
def cabeza():
    for s in (-1, 1):
        for i, (L, w, d) in enumerate(((78, 11, .16), (66, 10, .42), (50, 9, .74), (36, 8, 1.1))):   # melena de llamas hacia atrás
            x0, y0 = -14-i*2, s*(8+i*9); a = math.pi-s*d; n = 9; A = []; Bb = []
            for k in range(n+1): u = k/n; r = w*(1-u)**.8; q = .34*math.sin(u*4.2+i)*s; X, Y = x0+math.cos(a+q)*L*u, y0+math.sin(a+q)*L*u; A.append((X-math.sin(a)*r, Y+math.cos(a)*r)); Bb.append((X+math.sin(a)*r, Y-math.cos(a)*r))
            mechon(A+Bb[::-1], 22-i*3, 32-i*3, VC if i % 2 else '#37b466')
        tubo([(-8, s*15, 46), (-30, s*24, 54), (-52, s*27, 56), (-72, s*40, 52)], 4.6, CR, hueso()); tubo([(-50, s*27, 56), (-60, s*20, 60), (-74, s*20, 60)], 3, CR, hueso()); bola(-72, s*40, 52, 4.4, 4, 4, CR, hueso()); bola(-74, s*20, 60, 3, 2.8, 2.8, CR, hueso())
        pr([(-4, s*24), (-14, s*46), (-30, s*54), (-26, s*38), (-34, s*34), (-20, s*22)], 28, 34, VO, jade(), 1.6)   # orejas en aleta
        for k in range(3): pr([(12-k*12, s*(24+k*2)), (2-k*12, s*(37+k*2)), (-6-k*12, s*(28+k*2))], 20, 27, VC, jade(), 1)
    bola(-12, 0, 28, 34, 29, 24, V); bola(20, 0, 28, 30, 20, 17, V); bola(44, 0, 27, 18, 16.5, 14, '#2aa65a'); bola(-20, 0, 44, 18, 13, 10, '#2aa65a')
    pr([(66, -9), (71, 0), (66, 9), (50, 15), (20, 19), (10, 10), (10, -10), (20, -19), (50, -15)], 8, 16, VO, jade(), 3)
    for s in (-1, 1):
        bola(50, s*8, 38, 7.4, 5.6, 5.6, '#3cb868'); bola(55, s*8.6, 40.6, 2.8, 2, 2.2, '#07301a'); bola(14, s*15, 41, 15, 6.4, 7, VO, rot=-s*.35); bola(19, s*16.4, 44.5, 9, 4.6, 5.4, '#f4ffd0', glow(3), rot=-s*.4); bola(21, s*16.6, 49, 6, 1.4, 1.6, '#06200f', cloth(), rot=-s*.4)
        tubo([(32, s*9.6, 44), (18, s*9.4, 51), (2, s*15, 53), (-16, s*25, 51)], 2.8, VC); pr([(58, s*13), (63, s*17.6), (54, s*17)], 14, 22, CR, hueso(), .8); pr([(46, s*15), (50, s*20.6), (41, s*19)], 14, 21, CR, hueso(), .8)
    for x, k in ((38, .9), (24, 1.1), (8, 1.3), (-8, 1.4), (-24, 1.3)): escama(x, 0, 45+(8 if x < 0 else 1)+(-3 if x > 30 else 0), math.pi, k, VC)
    for s in (-1, 1): [escama(-4-k*13, s*(13+k*1.5), 47-k*2, math.pi+s*.3, 1, '#2fae5f') for k in range(3)]
def lomo(g=False):   # tramo que se repite a lo largo del cuerpo: cilindro tumbado con escamas en tejado, cresta y vientre claro que asoma
    B(jade(), True).add(tr(lathe([(0, -34), (22, -30), (25, -18), (25, 18), (22, 30), (0, 34)], 40), 0, 0, 25, rot=math.pi/2, tilt=('X', math.pi/2)), VO)
    for i in range(5):
        x = 26-i*13
        for j in range(-4, 5): a = j*.33; o = 6.5 if j % 2 else 0; B(jade()).add(tr(prism([(8, 0), (3, 6), (-8, 5), (-10, 0), (-8, -5), (3, -6)], -1, 2.2, 1), x-o, math.sin(a)*25, 25+math.cos(a)*25, rot=math.pi, tilt=('X', a)), ['#177a40', '#229552', '#33b468'][(i+abs(j)) % 3])
    for i in range(3): x = 20-i*22; B(jade()).add(tr(prism([(9, 0), (-3, 0), (-19, 13), (-9, 0)], -2.2, 2.2, 1), x, 0, 48, tilt=('X', math.pi/2)), VC); pr([(x+9, -3.4), (x-14, -1), (x-22, 0), (x-14, 1), (x+9, 3.4)], 49, 57, VC, jade(), 1.4)
    for s in (-1, 1): [pr([(18-i*17, s*22), (8-i*17, s*33), (-4-i*17, s*37), (0-i*17, s*24)], 18, 23, '#58cc7c', jade(), 1.2) for i in range(3)]
    if g:
        for s in (-1, 1):
            tubo([(4, s*20, 22), (-8, s*44, 22), (14, s*62, 16)], 7.6, V); bola(-8, s*44, 23, 10, 9.4, 9, '#2aa65a'); bola(16, s*64, 14, 9, 8, 6.4, V); pr([(-14, s*48), (-32, s*60), (-20, s*44)], 18, 24, VC, jade(), 1)
            for d in (-.75, -.15, .45): a = d*1+s*.35; tubo([(18, s*65, 13), (18+math.cos(a)*14, s*65+math.sin(a)*14, 13)], 3, V); B(hueso(), True).add(tr(lathe([(3, 0), (2, 6), (0, 13)], 12), 18+math.cos(a)*13, s*65+math.sin(a)*13, 12, rot=a+math.pi/2, tilt=('X', math.pi/2)), CR)
def cola():
    B(jade(), True).add(tr(lathe([(0, -30), (3, -26), (11, 0), (18, 26), (0, 34)], 34), 0, 0, 25, rot=math.pi/2, tilt=('X', math.pi/2)), V)
    for i, (d, L, w) in enumerate(((0, 78, 12), (.34, 66, 10), (-.34, 66, 10), (.72, 46, 9), (-.72, 46, 9))):
        a = math.pi+d; A = []; Bb = []
        for k in range(11): u = k/10; r = w*math.sin(math.pi*min(1, .14+u*.86))**.8; q = .3*math.sin(u*4)*(1 if d >= 0 else -1); X, Y = -16+math.cos(a+q)*L*u, math.sin(a+q)*L*u; A.append((X-math.sin(a)*r, Y+math.cos(a)*r)); Bb.append((X+math.sin(a)*r, Y-math.cos(a)*r))
        mechon(A+Bb[::-1], 26-i*4, 36-i*4, VC if i % 2 == 0 else '#37b466')
    [escama(18-i*13, 0, 40-i*3.4, math.pi, 1-i*.14, VC) for i in range(4)]
def piezas(out):
    for i, f in enumerate((cabeza, lomo, lambda: lomo(True), cola)): seed(27+i); grupo(f, 110+i*220+(10 if i in (0, 3) else 0), 110)
    shoot(out, 0, 0, 880, 220, float(os.environ.get('ESC', 2)), 40, alpha=True, expo=-.1)
if __name__ == '__main__': correr('dragon', [], {'piezas': piezas})
