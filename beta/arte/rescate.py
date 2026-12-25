"""Nave de rescate de la beta (diseño propio, familia de la cápsula): la que viene a buscarte con un gancho cuando acaba la partida.
python rescate.py salida.png [muestras] [escala] → img/arte/rescate.webp. Hoja de 600×300: nave mirando a la derecha (centro 200,150),
garra abierta (450,50), garra cerrada (450,150), aspas (450,250), polea (550,50) y eslabón de cable (550,150)."""
from mundos import *
N1, N2, N3 = '#e9edf2', '#c9d1dc', '#59616f'; NA, NA2 = '#f0832a', '#d8661a'; AZ_ = '#6fe6ff'; OS = '#2b303b'
def aro(x, y, r0, r1, z0, z1, col, m=None, n=64, b=2): B(m or metal(), True).add(tr(lathe([(r0, z0), (r1, z0), (r1, z1-b), (r1-b*.6, z1), (r0+b*.6, z1), (r0, z1-b)], n, False), x, y), col)
S_ = [(-112, 24, 30), (-100, 33, 38), (-70, 41, 46), (-25, 46, 52), (25, 45, 54), (62, 39, 50), (88, 29, 42), (106, 15, 32), (113, 4, 24)]   # (x, media anchura, altura) del fuselaje
def sec(x): X = [s[0] for s in S_]; return np.interp(x, X, [s[1] for s in S_]), np.interp(x, X, [s[2] for s in S_])
def pt(x, t, k=0): w, h = sec(x); c, s = math.cos(t), math.sin(t); e = .78; return ((w+k)*math.copysign(abs(c)**e, c), 30+(h-6+k)*max(s, 0)**e*.62)   # t de 0 (costado +y) a pi
def piel(cx, cy, x0, x1, t0, t1, col, k=1.6, m=None, nx=8, nt=8):
    XS = np.linspace(x0, x1, nx); TS = np.linspace(t0, t1, nt); V = []
    for x in XS:
        for t in TS: y, z = pt(x, t, k); V.append((cx+x, cy+y, z))
    F = [[i*nt+j, (i+1)*nt+j, (i+1)*nt+j+1, i*nt+j+1] for i in range(nx-1) for j in range(nt-1)]; B(m or gloss(), True).add((np.array(V), F), col)
def turbina(x, y, a):   # anillo con motor en el centro; las aspas giran en el juego
    B(metal(), True).add(tr(lathe([(27, 14), (34, 10), (39, 18), (39.6, 28), (36, 35), (31, 36), (28.4, 31), (27.4, 20), (27, 14)], 64, False), x, y), N1); slab(circle(x, y, 28, 48), 8, 12, '#171b24', metal(), b=.6)
    for i in range(12): a0, a1 = i*TAU/12+.05, (i+1)*TAU/12-.05; T = np.linspace(a0, a1, 6); V = [(x+math.cos(q)*r, y+math.sin(q)*r, z) for r, z in ((40.6, 27), (36.6, 36.2), (32, 37)) for q in T]; B(gloss()).add((np.array(V), [[k*6+j, k*6+j+1, k*6+j+7, k*6+j+6] for k in range(2) for j in range(5)]), NA if i % 3 == 0 else [N1, N2][i % 2])
    for i in range(3): q = a+i*TAU/3; B(metal(), True).add(tube([(x+math.cos(q)*8, y+math.sin(q)*8, 16), (x+math.cos(q)*29, y+math.sin(q)*29, 16)], 2.4, 8), '#454d5b')
    aro(x, y, 26.4, 28.2, 30, 32.5, AZ_, glow(1.3), b=.5)
def nave(x, y):
    for sx, sy in ((1, 1), (1, -1), (-1, 1), (-1, -1)):   # brazos y turbinas
        tx, ty = x+sx*66-6, y+sy*88
        B(metal(), True).add(tube(cur([(x+sx*48-6, y+sy*30, 34), (x+sx*57-6, y+sy*52, 36), (tx, y+sy*58, 27)]), 8, 14, 6), N3); B(metal(), True).add(tube([(x+sx*36-6, y+sy*34, 30), (tx-sx*22, y+sy*66, 25)], 3, 10), '#8f98a6'); turbina(tx, ty, .4+sx*sy)
    XS = np.linspace(-112, 113, 40); V, F, n = [], [], 26
    for q in XS:
        for j in range(n): yy, z = pt(q, math.pi*j/(n-1)); V.append((x+q, y+yy, z))
    for i in range(39):
        for j in range(n-1): F.append([i*n+j, (i+1)*n+j, (i+1)*n+j+1, i*n+j+1])
    B(metal(), True).add((np.array(V), F), OS)
    fil = [(-110, -88), (-86, -52), (-50, -12), (-10, 28), (30, 58)]; col = [(0.10, .30), (.32, .68), (.70, .90)]
    for i, (a, b) in enumerate(fil):
        for j, (c, d) in enumerate(col):
            if j == 1 and i in (1, 2): continue
            piel(x, y, a, b, c*math.pi, d*math.pi, NA if (i == 4 and j == 1) or (i in (0, 3) and j != 1) else [N1, N2][(i+j) % 2])
    piel(x, y, 60, 98, .13*math.pi, .3*math.pi, N1); piel(x, y, 60, 98, .7*math.pi, .87*math.pi, N1); piel(x, y, 98.8, 112, .12*math.pi, .88*math.pi, NA, nt=18)
    v = mat('visor', .05, noise=0, ao=0, emit=.32, coat=1); piel(x, y, 60, 97, .315*math.pi, .492*math.pi, '#2fb6e8', 3.2, v); piel(x, y, 60, 97, .508*math.pi, .685*math.pi, '#2fb6e8', 3.2, v)
    # torno: hueco con rodillo, cable enrollado y franjas de aviso
    R = sbox(x-84, y-24, x-14, y+24); slab(R.buffer(5, join_style=1), 50, 60, N3, metal(), b=1.4)
    for i in range(14): q = x-86+i*5.3; [slab(Polygon([(q, y+s*24.6), (q+4.8, y+s*24.6), (q+4.8, y+s*28), (q, y+s*28)]), 59.6, 61.4, '#f2b51f' if i % 2 else '#22242b', gloss(), b=.3) for s in (-1, 1)]
    slab(R, 58, 60.8, '#171b24', metal(), b=.5)
    for i in range(13): B(metal(), True).add(tr(lathe([(9.4, -2), (11.6, -1), (11.6, 1), (9.4, 2)], 30, False), tilt=('X', math.pi/2)) if False else tube([(x-76+i*4.4, y-15, 62), (x-76+i*4.4, y-8, 70), (x-76+i*4.4, y+8, 70), (x-76+i*4.4, y+15, 62)], 2, 10), ['#aab3c0', '#8b94a3'][i % 2])
    for s in (-1, 1): slab(rrect_(x-49, y+s*18.5, 62, 5), 60, 68, NA, gloss(), b=1)
    slab(circle(x+8, y, 17, 48), 52, 64.5, OS, metal(), b=1); slab(circle(x+8, y, 14.4, 48), 60, 66.4, NA, gloss(), b=1); slab(star(x+8, y, 11, 4.8, 5), 66, 68, '#fff6e2', gloss(), b=.5)
    for s in (-1, 1):   # motores de cola y luces
        B(metal(), True).add(tube([(x-100, y+s*19, 36), (x-124, y+s*19, 34)], 12, 26), N3); B(metal(), True).add(tube([(x-117, y+s*19, 34.4), (x-125, y+s*19, 34)], 13.6, 26), NA2); B(glow(2.6), True).add(tr(ball(4, 12), x+44, y+s*32, 46), ['#ff5a4a', '#7dffb0'][s > 0])
        slab(Polygon([(x-108, y+s*32), (x-72, y+s*40), (x-88, y+s*58), (x-118, y+s*58)]), 34, 42, NA, gloss(), b=1.4)
    for i in range(16): q = -100+i*10; B(metal(), True).add(tr(ball(1.1, 8), x+q, y+pt(q, .09*math.pi)[0], pt(q, .09*math.pi)[1]+2), '#7d8694'); B(metal(), True).add(tr(ball(1.1, 8), x+q, y+pt(q, .91*math.pi)[0], pt(q, .91*math.pi)[1]+2), '#7d8694')
def rrect_(cx, cy, w, h): return sbox(cx-w/2, cy-h/2, cx+w/2, cy+h/2)
def garra(x, y, ab):   # tres dedos con uña, vistos desde arriba; ab: 1 abierta, 0 cerrada
    for i in range(4):
        a = i*TAU/4+TAU/8
        def dedo():
            P_ = [(10, 0, 34), (24, 0, 36), (36, 0, 28), (43, 0, 13), (40, 0, 3)] if ab else [(10, 0, 34), (20, 0, 36), (27, 0, 27), (28, 0, 13), (19, 0, 3)]
            C_ = cur(P_); B(metal(), True).add(tube(C_, 4.9, 14, 4), N3); B(gloss(), True).add(tube([(p[0]*1.0, p[1], p[2]+2.2) for p in C_[:max(3, int(len(C_)*.72))]], 4, 14, 4), NA); B(metal(), True).add(tr(cyl(4.6, 4.6, 14, 1), P_[1][0], 0, P_[1][2]-5), '#cfd6e0'); q = P_[3]; B(metal(), True).add(tube(cur([(q[0]-2, 0, q[2]+7), (q[0]+(4 if ab else 1), 0, q[2]+1), P_[4]]), 5.6, 14, 4), '#dfe5ec')
        grupo(dedo, x, y, 0, a)
    B(metal(), True).add(tr(lathe([(17, 28), (18.6, 32), (17, 40), (11, 44), (.4, 45)], 48), x, y), N1); aro(x, y, 14.6, 18.6, 36, 40.4, NA, gloss(), b=1); aro(x, y, 6, 9, 43, 49, OS, b=1); B(glow(2.4), True).add(tr(ball(3.4, 12), x, y, 49), AZ_)
def aspas(x, y):
    for i in range(5):
        a = i*TAU/5; T = np.linspace(0, 1, 9); V = []
        for t in T: r = 6+t*20.4; w = .52-.2*t; [V.append((x+math.cos(a+t*.5+s*w)*r, y+math.sin(a+t*.5+s*w)*r, 24+s*2.6)) for s in (-1, 0, 1)]
        B(metal(), True).add((np.array(V), [[k*3+j, k*3+j+1, k*3+j+4, k*3+j+3] for k in range(8) for j in range(2)]), ['#dfe5ec', '#dfe5ec', '#dfe5ec', '#dfe5ec', NA][i])
    B(metal(), True).add(tr(lathe([(8, 22), (8, 27), (5, 31), (.3, 32)], 32), x, y), OS); B(gloss(), True).add(tr(lathe([(4.6, 31), (3.6, 33), (.3, 34)], 24), x, y), NA)
def polea(x, y): slab(circle(x, y, 13, 40), 8, 18, N3, metal(), b=2); aro(x, y, 8, 11.4, 17, 21, NA, gloss(), b=1); slab(circle(x, y, 7, 30), 12, 19, OS, metal(), b=1)
def cable(x, y):   # tramo trenzado de 80 de largo
    for k in range(3): B(metal(), True).add(tube([(x-42+i*84/60, y+1.5*math.cos(i*.66+k*TAU/3), 8+1.5*math.sin(i*.66+k*TAU/3)) for i in range(61)], 1.75, 8), ['#c3ccd8', '#8f98a6', '#6d7684'][k])
if __name__ == '__main__':
    luzsol(sun=3.4, elev=50, skyk=1); nave(200, 150); garra(450, 50, 1); garra(450, 150, 0); aspas(450, 250); polea(550, 50); cable(550, 150)
    shoot(sys.argv[1], 0, 0, 600, 300, float(sys.argv[3]) if len(sys.argv) > 3 else 4, int(sys.argv[2]) if len(sys.argv) > 2 else 40, alpha=True)
