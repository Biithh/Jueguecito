"""Pez de cola de velo visto desde arriba, mirando a la derecha: seis celdas de 200x140 (vaivén de la cola). Blanco y gris para teñirlo en el juego. python peces.py salida.png piezas"""
from vehiculos import *
def esc(): return mat('escama', .24, metal=.1, noise=.1, nscale=.12, ao=.9, coat=.7)
def vel(): return mat('velo', .4, noise=.12, nscale=.2, ao=.5, coat=.3)
L0, L1, L2, NEG = '#b4b4b4', '#8a8a8a', '#d2d2d2', '#17120e'
def eje(u, w):   # el cuerpo culebrea: u 0 (hocico) a 1 (raíz de la cola)
    return (58-104*u, w*(10*u*u-1.5)*math.sin(1.3*u+.25))
def rad(u):
    return 25*math.sqrt(max(.002, 1-((.36-u)/.365)**2)) if u < .36 else 25*(1-.76*((u-.36)/.64)**1.35)
def cuerpo(w):
    n, m = 40, 28; V, F = [], []
    for i in range(n+1):
        u = i/n; x, y = eje(u, w); r = rad(u)
        for k in range(m): a = k*TAU/m; V.append((x, y+math.cos(a)*r, 17+math.sin(a)*r*.82))
    for i in range(n):
        for k in range(m): F.append((i*m+k, (i+1)*m+k, (i+1)*m+(k+1) % m, i*m+(k+1) % m))
    B(esc(), True).add((V, F), L0)
    for i in range(1, 15):   # escamas: hileras de medias lunas
        u = .24+i*.037; x, y = eje(u, w); r = rad(u)
        for j in range(-3, 4):
            a = math.pi/2+(j+(i % 2)*.5)*.3; cy, cz = y+math.cos(a)*r, 17+math.sin(a)*r*.82
            B(esc(), True).add(tube([(x+3.2*math.cos(b)*-1, cy+4.1*math.sin(b), cz+.12) for b in np.linspace(-1.2, 1.2, 7)], .36, 6), L1)
def velo(P, z, c, m=None, rad=None):
    slab(Polygon(P).buffer(3).buffer(-6).buffer(3), z, z+2.2, c, m or vel(), 1)
def cola(v, w):
    X, Y = eje(1, v)
    for k, (a, l, an) in enumerate(((.62, 62, 17), (.2, 70, 15), (-.2, 70, 15), (-.62, 62, 17))):
        P, Q = [], []
        for i in range(15):
            u = i/14; h = math.pi+a*(.5+.7*u)-w*.55*u; x = X+7+l*u*math.cos(h); y = Y+l*u*math.sin(h)+4*math.sin(u*5+w*2+k)*u; q = an*math.sin(math.pi*min(1, .12+u*.72))*(1 if u < .93 else .5); P.append((x-math.sin(h)*q, y+math.cos(h)*q)); Q.append((x+math.sin(h)*q, y-math.cos(h)*q))
        velo(P+Q[::-1], 4+k*2.3, L2 if k in (1, 2) else L0)
        for d in (-.5, 0, .5): B(vel(), True).add(tube([((p[0]+q[0])/2+(p[0]-q[0])*d*.5, (p[1]+q[1])/2+(p[1]-q[1])*d*.5, 6.5+k*2.3) for p, q in list(zip(P, Q))[1:-1]], .55, 6), L1)
def aletas(w):
    for s in (-1, 1):
        x, y = eje(.34, w); a = s*(2.15+.22*w*s); velo([(x, y+s*16), (x+4, y+s*20)]+[(x+math.cos(a+d)*r, y+s*16+math.sin(a+d)*r) for d, r in ((-.35*s, 26), (-.1*s, 34), (.18*s, 33), (.42*s, 24))], 8, L2)
        x, y = eje(.72, w); a = s*2.4; velo([(x+3, y+s*9)]+[(x+math.cos(a+d)*r, y+s*9+math.sin(a+d)*r) for d, r in ((-.3*s, 16), (0, 20), (.35*s, 15))], 9, L0)
    P = [eje(u, w) for u in np.linspace(.3, .78, 12)]; B(vel(), True).add(tube([(x, y, 17+22*(1-i/18)) for i, (x, y) in enumerate(P)], 1.9, 8), L2)
def pez(p):
    w = math.sin(p); cola(w, math.sin(p-1)); aletas(w); cuerpo(w)
    for s in (-1, 1):
        x, y = eje(.13, w); B(esc(), True).add(tr(ball(5, 20), x, y+s*13.5, 23), '#efe6d2'); B(esc(), True).add(tr(ball(3.3, 16), x+1.2, y+s*15.4, 25.4), NEG)
        B(esc(), True).add(tube([(eje(.27, w)[0]+4*math.cos(b), y+s*(12+8*b), 34-7*b*b) for b in np.linspace(-.9, .9, 9)], .8, 6), L1)
def piezas(out):
    for i in range(6): seed(91); grupo(lambda: pez(i*TAU/6), 112+(i % 3)*200, 70+(i//3)*140)
    shoot(out, 0, 0, 600, 280, float(os.environ.get('ESC', 2)), int(os.environ.get('MU', 40)), alpha=True, expo=-.35)
if __name__ == '__main__': correr('peces', [], {'piezas': piezas})
