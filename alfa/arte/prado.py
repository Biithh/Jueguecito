"""Matas de prado azul para el Campo de flores de Frieren (js/106-frieren.js), vistas desde arriba: 8 casillas de 200 (4×2).
0-5: matas de hierba con flores de cinco pétalos; 6 y 7: claros de hierba con capullos.   python -B prado.py salida.png [muestras]"""
import sys
from mapa import *
import mapa
mapa.M.hf = lambda X, Y: X*0
AZ = ['#3f6fe0', '#5a8cf2', '#6f7cf0', '#4a9cf0', '#88aef8']
R = lambda a, b: RNG.uniform(a, b)
def petalo(): return mat('petalo', .55, noise=.12, nscale=.2, ao=.9, trans=.25)
def flor(x, y, z, s, col, vuelta=0):   # cinco pétalos acorazonados, algo cóncavos, con la garganta clara y el botón de oro
    a0 = R(0, TAU); tx, ty = R(-.28, .28), R(-.28, .28); N = 9; V, F, C = [], [], []; c1 = np.array(lin(col))*R(.9, 1.12); c0 = np.array(lin('#eaf2ff')); c2 = c1*.62
    for i in range(5):
        a = a0+i*TAU/5+R(-.08, .08); q = len(V); W = R(.52, .6)
        for u in np.linspace(0, 1, 6):
            for v in np.linspace(-1, 1, N):
                w = W*math.sin(math.pi*min(1, .12+u*.8))**.8; L = u*(1-.13*(1-abs(v))**2*(u > .7)); X, Y = L*s, v*w*s*u**.55; Z = s*(.34*u*u-.2*u**4+.13*v*v*u); r = (math.cos(a)*X-math.sin(a)*Y, math.sin(a)*X+math.cos(a)*Y)
                V.append((r[0], r[1], Z+tx*r[0]+ty*r[1]+i*.03*s)); t = min(1, u*2.6); k = c0*(1-t)+c1*t; C.append(k*(1-.3*max(0, u-.72)/.28)*(1-.2*(abs(v) < .16)*(u > .25)))
        for m in range(5):
            for n in range(N-1): F.append((q+m*N+n, q+(m+1)*N+n, q+(m+1)*N+n+1, q+m*N+n+1))
    V = np.array(V)+np.array([x, y, z]); I = np.array(F).ravel(); C = np.array(C)[I] if False else np.array(C)
    B(petalo(), True).add((V, I, np.full(len(F), 4)), C)
    B(mat('polen', .7, noise=.3, nscale=.1), True).add(tr(ball(s*.15, 10), x, y, z+s*.06), '#ffd24a')
    for k in range(5): a = a0+(k+.5)*TAU/5; B(mat('polen', .7, noise=.3, nscale=.1), True).add(tr(ball(s*.05, 6), x+math.cos(a)*s*.2, y+math.sin(a)*s*.2, z+s*.1), '#fff0b0')
def mata(sd, nf, rad, s0):
    RNG.seed(sd); q = [R(0, TAU) for _ in range(3)]; borde = Polygon([(math.cos(a)*rad*(1+.16*math.sin(3*a+q[0])+.1*math.sin(5*a+q[1])+.07*math.sin(9*a+q[2])), math.sin(a)*rad*(1+.16*math.sin(3*a+q[0])+.1*math.sin(5*a+q[1])+.07*math.sin(9*a+q[2]))) for a in np.linspace(0, TAU, 60)[:-1]])
    briznas(borde, .16, ('#24582c', '#3d8a3a', '#7cc24e'), (9, 22), 1.5); briznas(borde.buffer(-rad*.3), .16, ('#2f6e30', '#4f9f42', '#93d35c'), (14, 28), 1.6)
    X, Y = pts_in(borde.buffer(-rad*.12), 16); matas(X, Y, 15, ('#2c6a34', '#418f42', '#5aa84c'), None, 7, 0, .8)
    P = []; t = 0
    while len(P) < nf and t < 4000:
        t += 1; a, d = R(0, TAU), rad*math.sqrt(R(0, 1))*.98; x, y, s = math.cos(a)*d, math.sin(a)*d, s0*R(.72, 1.25)
        if all(math.hypot(x-u, y-v) > (s+w)*.82 for u, v, w in P): P.append((x, y, s))
    for x, y, s in P: z = R(20, 30); B(leaf(), True).add(tube([(x*.8, y*.8, 0), (x*.93, y*.93, z*.6), (x, y, z)], .9, 6), '#4c8a3c'); flor(x, y, z, s, AZ[int(R(0, 4.99))])
    for _ in range(7): a, d = R(0, TAU), rad*R(.3, 1); x, y = math.cos(a)*d, math.sin(a)*d; B(petalo(), True).add(tr(ball(R(2.2, 3.6), 10), x, y, R(16, 24), 0, (1, 1, 1.3)), AZ[int(R(0, 4.99))]); 
def prado():
    for i, (nf, rad, s0) in enumerate(((15, 70, 15), (12, 64, 17), (18, 74, 13), (9, 58, 19), (14, 72, 16), (20, 76, 12), (4, 62, 13), (3, 52, 15))): grupo(lambda: mata(40+i*7, nf, rad, s0), 100+(i % 4)*200, 100+(i//4)*200, 0, 0, 1)
if __name__ == '__main__':
    start(); seed(9); prado(); shoot(sys.argv[1], 0, 0, 800, 400, 1.28*float(__import__('os').environ.get('ESC', 1)), int(sys.argv[2]) if len(sys.argv) > 2 else 32, alpha=True, expo=.1)
