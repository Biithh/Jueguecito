"""Piel de plátano caída (con el rabillo hacia arriba) y plátano entero, vistos desde arriba: dos celdas de 120x120. python platano.py salida.png piezas"""
from vehiculos import *
R = lambda a, b: RNG.uniform(a, b)
def pie(): return mat('piel', .36, noise=.1, nscale=.35, ao=.85, coat=.45)
def den(): return mat('dentro', .7, noise=.12, nscale=.3, ao=.6)
AM, AM2, BL, MA = '#e8b414', '#c98f0c', '#e6d9a8', '#4a2f12'
def tira(a, L, w, com):   # una tira de piel: baja desde el rabillo, se abomba y acaba con la punta doblada
    n, m = 30, 12; V, F = [], []
    def eje(u): r = 3+L*u; b = a+com*u*u; return math.cos(b)*r, math.sin(b)*r, 15*(1-u)**1.3+3.2+5*math.sin(math.pi*u)*(1-u)+(3.4*max(0, u-.8)/.2)
    def an(u): return w*math.sin(math.pi*min(.985, .22+.76*u))**.75
    for cara in (0, 1):
        for i in range(n+1):
            u = i/n; x, y, z = eje(u); x1, y1, _ = eje(min(1, u+.01)); x0, y0, _ = eje(max(0, u-.01)); t = math.atan2(y1-y0, x1-x0)
            for k in range(m+1):
                v = 2*k/m-1; V.append((x-math.sin(t)*v*an(u), y+math.cos(t)*v*an(u), z+(1-v*v)*an(u)*.42-(1.9 if cara else 0)*(1-.5*v*v)))
    q = (n+1)*(m+1); f = lambda c, i, k: c*q+i*(m+1)+k
    for i in range(n):
        for k in range(m): F.append((f(0, i, k), f(0, i+1, k), f(0, i+1, k+1), f(0, i, k+1))); F.append((f(1, i, k), f(1, i, k+1), f(1, i+1, k+1), f(1, i+1, k)))
        F.append((f(0, i, 0), f(1, i, 0), f(1, i+1, 0), f(0, i+1, 0))); F.append((f(0, i, m), f(0, i+1, m), f(1, i+1, m), f(1, i, m)))
    B(pie(), True).add((V, F), AM)
    for s in (-1, 1):   # canto blanco de la cara de dentro, que asoma al enroscarse
        P = []
        for i in range(3, n-1):
            u = i/n; x, y, z = eje(u); x1, y1, _ = eje(u+.01); t = math.atan2(y1-y, x1-x); P.append((x-math.sin(t)*s*(an(u)+.2), y+math.cos(t)*s*(an(u)+.2), z+.2))
        B(den(), True).add(tube(P, 1.25, 8), BL)
    for s in (-.34, .34): B(pie(), True).add(tube([(eje(u)[0]-math.sin(a+com*u*u)*s*an(u), eje(u)[1]+math.cos(a+com*u*u)*s*an(u), eje(u)[2]+an(u)*.37) for u in np.linspace(.08, .9, 14)], .5, 6), AM2)
    x, y, z = eje(1); B(pie(), True).add(tr(ball(2.9, 14), x, y, z+.6), MA)
    for j in range(5):
        u, v = R(.25, .85), R(-.55, .55); x, y, z = eje(u); t = a+com*u*u; B(pie(), True).add(tr(cyl(R(.6, 1.5), .5, 12, .15), x-math.sin(t)*v*an(u), y+math.cos(t)*v*an(u), z+(1-v*v)*an(u)*.42-.15), MA)
def cascara():
    for a, L, w, c in ((.3, 43, 10, .28), (1.75, 36, 9.4, -.3), (3.25, 44, 10, .24), (4.75, 37, 9.4, -.26)): tira(a, L, w, c)
    B(pie(), True).add(tr(ball(9.4, 24), 0, 0, 16.5, 0, (1, 1, .5)), AM); B(pie(), True).add(tube([(0, 0, 17), (1, 1, 22), (3, 2.4, 28), (5.6, 3.6, 31)], 2.6, 12), AM2); B(pie(), True).add(tr(cyl(3.1, 2.4, 12, .5), 6.6, 4, 31), MA)
def entero():
    P = []; n, m = 44, 20; V, F = [], []
    for i in range(n+1):
        u = i/n; b = -1.12+2.24*u; x, y = math.sin(b)*46, 34-math.cos(b)*46; r = 11.5*(max(.0, math.sin(math.pi*(.05+.9*u))))**.42
        for k in range(m):
            q = k*TAU/m; rr = r*(1-.05*math.cos(5*q)); V.append((x+math.sin(b)*math.cos(q)*rr, y-math.cos(b)*math.cos(q)*rr, 13+math.sin(q)*rr*.92))
    for i in range(n):
        for k in range(m): F.append((i*m+k, i*m+(k+1) % m, (i+1)*m+(k+1) % m, (i+1)*m+k))
    B(pie(), True).add((V, F), AM)
    for d in (-.42, .4): B(pie(), True).add(tube([(math.sin(b)*(46+11*math.sin(d)), 34-math.cos(b)*(46+11*math.sin(d)), 13+10.3*math.cos(d)) for b in np.linspace(-.95, .95, 22)], .55, 6), AM2)
    for s, h, c in ((-1, 9, AM2), (1, 3, MA)):
        b = s*1.12; x, y = math.sin(b)*46, 34-math.cos(b)*46; t = b+(math.pi if s < 0 else 0); B(pie(), True).add(tube([(x-math.cos(t)*2, y-math.sin(t)*2, 13), (x+math.cos(t)*h*.5, y+math.sin(t)*h*.5, 13), (x+math.cos(t)*h, y+math.sin(t)*h, 14)], 4.6 if s < 0 else 5, 14), c)
    for j in range(9): b, v = R(-.8, .8), R(-.5, .5); B(pie(), True).add(tr(cyl(R(.6, 1.4), .5, 12, .15), math.sin(b)*(46+11*v), 34-math.cos(b)*(46+11*v), 13+10.5*math.sqrt(1-v*v)-.35), MA)
def piezas(out):
    for i, f in enumerate((cascara, entero)): seed(52+i); grupo(f, 60+i*120, 60)
    shoot(out, 0, 0, 240, 120, float(os.environ.get('ESC', 2)), int(os.environ.get('MU', 40)), alpha=True, expo=-.2)
if __name__ == '__main__': correr('platano', [], {'piezas': piezas})
