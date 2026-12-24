"""Ala de plumas vista desde arriba (la mitad de abajo de alguien que mira a la derecha), en gris claro para teñirla: tres celdas de 150x220, de abierta a recogida. Hombro en (112, 16). python alas.py salida.png piezas"""
from vehiculos import *
def pl(): return mat('pluma', .5, noise=.18, nscale=.25, ao=.9)
C1, C2, C3 = '#a9a9a9', '#bfbfbf', '#8d8d8d'
def pluma(x, y, h, L, w, z, c):
    P, Q = [], []
    for i in range(23):
        u = i/22; q = w*min(1, .42+u*2.2)*(1 if u < .74 else math.sqrt(max(.004, 1-((u-.74)/.26)**2))); cx = x+L*u*math.cos(h)-6*u*u*math.sin(h); cy = y+L*u*math.sin(h)+6*u*u*math.cos(h); n = (-math.sin(h), math.cos(h)); P.append((cx+n[0]*q, cy+n[1]*q)); Q.append((cx-n[0]*q, cy-n[1]*q))
    slab(Polygon(P+Q[::-1]).buffer(0), z, z+1.6, c, pl(), .7); M = [((p[0]+q[0])/2, (p[1]+q[1])/2, z+1.8) for p, q in zip(P, Q)]; B(pl(), True).add(tube(M[:-1], .55, 8), C3)
    for i, s, l in ((13, 1, .5), (17, -1, .55)):   # alguna hendidura del vexilo
        a, b = M[i], (P if s > 0 else Q)[i+2]; B(pl(), True).add(tube([(a[0]*(1-l)+b[0]*l, a[1]*(1-l)+b[1]*l, z+1.52), (b[0], b[1], z+1.55)], .32, 5), C3)
def ala(pl_):
    k = pl_; X0, Y0 = 112, 16
    codo = (X0-14-10*k, Y0+62-14*k); punta = (X0-6-46*k, Y0+112-34*k); tip = (X0-30-52*k, Y0+150-50*k)
    H = [np.array(p, float) for p in ((X0-4, Y0-22), (X0, Y0), (X0+3, Y0+30-6*k), codo, punta, (2*punta[0]-codo[0], 2*punta[1]-codo[1]))]; T_ = [0, .3, .62, 1]
    def f(u):   # curva suave por hombro, codo y muñeca
        i = 0 if u < .3 else 1 if u < .62 else 2; q = min(1, (u-T_[i])/(T_[i+1]-T_[i])); a, b, c, d = H[i:i+4]; return .5*(2*b+(c-a)*q+(2*a-5*b+4*c-d)*q*q+(3*b-a-3*c+d)*q**3)
    ab = lambda u: math.radians(176-104*u*(1-.42*k)-6*k)   # de plumas hacia atrás (raíz) a hacia fuera (punta)
    n = 15
    for i in range(n): u = i/(n-1); x, y = f(u); pluma(x, y, ab(u), 48+46*u**1.2-6*k, 7.4, 2+i*.35, C1)
    for i in range(12): u = i/11; x, y = f(u*.97); pluma(x+3, y-1, ab(u)+.05, 32+20*u, 6.6, 9+i*.3, C2)
    for i in range(12): u = i/11; x, y = f(u*.95); pluma(x+5, y-2, ab(u)+.1, 18+9*u, 5.6, 14+i*.25, C1)
    for i in range(26):   # hueso: bolas cada vez más finas, tapadas por plumón
        u = i/25; p = f(u); r = 6.6-3.6*u; B(pl(), True).add(tr(ball(r, 18), p[0]+3, p[1]-1, 14), C2)
    for i in range(22): u = i/21; p = f(u); pluma(p[0]+8-3*u, p[1]-3, ab(u)+.2, 15-4*u, 4.4-1.2*u, 19+i*.2-6*u, C2 if i % 2 else C1)
def piezas(out):
    for i, k in enumerate((0, .5, 1)): seed(83); grupo(lambda: ala(k), i*150, 0)
    shoot(out, 0, 0, 450, 220, float(os.environ.get('ESC', 2)), int(os.environ.get('MU', 40)), alpha=True, expo=-.3)
if __name__ == '__main__': correr('alas', [], {'piezas': piezas})
