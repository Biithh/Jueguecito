"""Cápsula de batalla de la base (diseño propio): plataforma de lanzamiento, cuerpo abierto y compuerta cerrada, en tres celdas de 200.
python capsula.py salida.png [muestras] → img/arte/capsula.webp"""
from mundos import *
N1, N2, N3 = '#e9edf2', '#c9d1dc', '#59616f'; NA, NA2 = '#f0832a', '#d8661a'; AZ_ = '#6fe6ff'
def aro(x, y, r0, r1, z0, z1, col, m=None, n=72, b=2): B(m or metal(), True).add(tr(lathe([(r0, z0), (r1, z0), (r1, z1-b), (r1-b*.6, z1), (r0+b*.6, z1), (r0, z1-b)], n, False), x, y), col)
def plataforma(x, y):
    slab(circle(x, y, 76, 72), -8, -2, '#2b2f38', metal(), b=1); aro(x, y, 70, 78, -8, 4, '#7d8694'); n = 28
    for i in range(n): a0, a1 = i*TAU/n, (i+1)*TAU/n; B(gloss()).add(prism(sector(x, y, 57, 69.4, a0+.012, a1-.012, 4), -4, 1, .8), '#f2b51f' if i % 2 else '#22242b')
    aro(x, y, 53, 56.4, -4, 3, '#8f98a6')
    for i in range(12): a = i*TAU/12+.13; B(glow(3), True).add(tr(ball(2.3, 10), x+math.cos(a)*74, y+math.sin(a)*74, 5), '#ffffff')
    reg = circle(x, y, 53, 60); [slab(reg.intersection(sbox(x-60, y-52+i*8, x+60, y-52+i*8+4.4)), -4, 0, '#4b525f', metal(), b=.8) for i in range(14)]; [slab(reg.intersection(sbox(x+q-2.5, y-60, x+q+2.5, y+60)), -3, 1.6, '#636b79', metal(), b=.8) for q in (-26, 0, 26)]
    for i in range(4):   # brazos que sujetan las patas
        a = rd(45+90*i); grupo(lambda: (B(metal()).add(tr(cbox(24, 26, 10, 3), 64, 0, 0), NA), B(metal()).add(tr(cbox(14, 14, 15, 3), 58, 0, 0), '#3c424e'), [B(metal(), True).add(tr(cyl(2.2, 3, 8, .6), 71, q*8, 9), '#cfd6e0') for q in (-1, 1)]), x, y, 0, a)
def cuerpo_(x, y):
    for i in range(4):   # patas con pie redondo
        a = rd(45+90*i)
        def pata(): B(metal(), True).add(tube(cur([(40, 0, 30), (56, 0, 27), (66, 0, 8)]), 5, 12, 4), '#9aa4b2'); B(metal(), True).add(tube([(44, 0, 14), (64, 0, 9)], 2.2, 10), '#626b79'); B(metal(), True).add(tr(lathe([(11, 0), (11, 3), (8, 6), (4, 7)], 24), 67, 0), N3); aro(67, 0, 8.4, 11.4, 1, 4, NA, n=28, b=1)
        grupo(pata, x, y, 0, a)
    for i in range(4):   # propulsores entre pata y pata
        a = rd(90*i)
        def prop(): B(metal(), True).add(tr(lathe([(10, 0), (13, 6), (12, 22), (9, 31), (5, 34)], 26), 51, 0), N2); aro(51, 0, 10.4, 13.6, 7, 12, NA, n=28, b=1); B(metal()).add(tr(cbox(12, 8, 20, 2), 42, 0, 8), N3); B(glow(2.6), True).add(tr(ball(2.6, 10), 51, 0, 34), AZ_)
        grupo(prop, x, y, 0, a)
    B(gloss(), True).add(tr(lathe([(38, 2), (46, 10), (51, 24), (51, 34), (47, 43), (42.5, 45), (41.6, 44)], 72, False), x, y), N1); n = 16
    for i in range(n):   # paneles del casco, con franja naranja
        a0, a1 = i*TAU/n+.02, (i+1)*TAU/n-.02; r = lambda q, a, z: (x+math.cos(a)*q, y+math.sin(a)*q, z); T = np.linspace(a0, a1, 6); V = [r(51.6, a, 25) for a in T]+[r(51.6, a, 34.4) for a in T]+[r(47.6, a, 43.4) for a in T]; F = [[j, j+1, 7+j, 6+j] for j in range(5)]+[[6+j, 7+j, 13+j, 12+j] for j in range(5)]; B(gloss()).add((np.array(V), F), NA if i % 4 in (1, 2) else [N1, N2][i % 2])
    for i in range(24): a = i*TAU/24+.06; B(metal(), True).add(tr(ball(1.1, 8), x+math.cos(a)*44.8, y+math.sin(a)*44.8, 45), '#7d8694')
    B(metal(), True).add(tr(lathe([(41, 43), (40, 26), (34, 12), (4, 10)], 60), x, y), '#262a33') if False else slab(circle(x, y, 40.4, 60), 4, 12, '#262a33', metal(), b=.6)
    B(metal(), True).add(tr(lathe([(41.6, 44.4), (39.4, 30), (38.6, 11)], 64, False), x, y), '#3a404c'); aro(x, y, 37.8, 39.6, 33, 35, AZ_, glow(1.1), b=.5)
    B(cloth(), True).add(tr(cbox(38, 34, 10, 4), x, y-2, 10), '#a8432a'); B(cloth(), True).add(tr(cbox(42, 12, 22, 5), x, y-20, 10), '#c4532f'); [B(cloth(), True).add(tr(cbox(8, 30, 15, 3.5), x+q*22, y-2, 10), '#8a3520') for q in (-1, 1)]; [B(cloth(), True).add(tr(cbox(4, 33, 3, 1), x+q*8, y-3, 19), '#f1d27a') for q in (-1, 1)]
    for q in (-1, 1): B(metal()).add(tr(cbox(12, 12, 14, 2), x+q*24, y+21, 10, rot=q*.6), '#4b525f'); B(glow(2)).add(tr(cbox(8, 6, 1.4, .4), x+q*24, y+21, 24, rot=q*.6), ['#7dffb0', AZ_][q > 0]); B(glow(2.4), True).add(tr(ball(1.4, 8), x+q*19, y+27, 25), '#ff5a4a')
def tapa(x, y):   # cúpula cerrada: dos mitades con la junta en vertical
    R = 45; P_ = lambda a, t: (x+math.cos(a)*R*math.cos(t), y+math.sin(a)*R*math.cos(t), 45+34*math.sin(t)); n = 12
    B(metal(), True).add(tr(lathe([(44.6*math.cos(t), 44+34*math.sin(t)) for t in np.linspace(0, 1.5, 12)], 60), x, y), '#4a5260')
    for i in range(n):
        for j, (t0, t1) in enumerate([(.04, .5), (.53, .98)]):
            a0, a1 = -math.pi/2+i*TAU/n+.03, -math.pi/2+(i+1)*TAU/n-.03; A = np.linspace(a0, a1, 7); T = np.linspace(t0, t1, 6); V = [np.array(P_(a, t))*1+np.array([0, 0, 1.6]) for t in T for a in A]; F = [[k*7+q, k*7+q+1, (k+1)*7+q+1, (k+1)*7+q] for k in range(5) for q in range(6)]; med = (i-n/4*3) % n
            B(gloss(), True).add((np.array(V), F), (NA if (i % 6 in (1, 4)) else NA2) if j == 0 and i % 3 == 1 else ([N1, N2][(i+j) % 2]))
    for s in (-1, 1):   # ventanas a los lados y visor delantero, uno por mitad
        for a, t, r in [(s*.0+(0 if s > 0 else math.pi), .52, 9), (math.pi/2-s*.62, .5, 9.6)]:
            px, py, pz = P_(a, t); m = tr(lathe([(r+2.6, 0), (r+2.6, 3), (r, 4.4), (r-1, 3)], 30, False), tilt=('Y', math.pi/2-t-.25)); B(metal(), True).add(tr(m, px, py, pz, rot=a), '#343b48'); g = tr(lathe([(r, 1.5), (r*.8, 4), (r*.4, 5.6), (.3, 6)], 26), tilt=('Y', math.pi/2-t-.25)); B(mat('visor', .05, noise=0, ao=0, emit=.35, coat=1), True).add(tr(g, px, py, pz, rot=a), '#2fb6e8')
    aro(x, y, 13, 17.4, 76, 81, N3, n=40); slab(circle(x, y, 13.4, 36), 74, 79.4, NA, gloss(), b=1); slab(star(x, y, 9.6, 4.2, 5), 79, 81, '#fff6e2', gloss(), b=.5)
    for s in (-1, 1): B(metal(), True).add(tube([(x+s*1.7, *P_(0, t)[1:1]) + (0, 0) if False else (x+s*1.8, y-R*math.cos(t)*1.005, 46.6+34*math.sin(t)) for t in np.linspace(.02, 1.18, 9)], 1.3, 6), '#8f98a6'); B(metal(), True).add(tube([(x+s*1.8, y+R*math.cos(t)*1.005, 46.6+34*math.sin(t)) for t in np.linspace(.02, 1.18, 9)], 1.3, 6), '#8f98a6')
    aro(x, y, 43.6, 47.6, 43, 47.6, '#7d8694')
if __name__ == '__main__':
    luzsol(sun=3.4, elev=50, skyk=1); plataforma(100, 100); cuerpo_(300, 100); tapa(500, 100); shoot(sys.argv[1], 0, 0, 600, 200, 4, int(sys.argv[2]) if len(sys.argv) > 2 else 40, alpha=True)
