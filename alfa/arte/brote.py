"""Tres piezas sueltas vistas desde arriba, cada una en su foto (PIEZA=seta | nata | jaula | helada | corona). python brote.py salida.png piezas"""
from vehiculos import *
R = lambda a, b: RNG.uniform(a, b)
def piel(): return mat('sombrero', .3, noise=.18, nscale=.1, ao=.9, coat=.55)
def tallo(): return mat('tallo', .75, noise=.15, nscale=.2, ao=.8)
def nata(): return mat('nata', .42, noise=.06, nscale=.06, ao=1, coat=.25)
def bizcocho(): return mat('bizcocho', .9, noise=.4, nscale=.5, ao=.9)
def cereza(): return mat('cereza', .16, noise=.08, ao=.7, coat=.9)
def acero(): return mat('barrote', .28, metal=.15, noise=.05, ao=.9, coat=.6)
def polar(f, n=30, m=90):   # malla de un montículo: f(u, a) da el radio y la altura; u va del centro (0) al borde (1)
    V, F = [(0, 0, f(0, 0)[1])], []
    for i in range(1, n+1):
        for k in range(m): a = k*TAU/m; r, z = f(i/n, a); V.append((math.cos(a)*r, math.sin(a)*r, z))
    for k in range(m): F.append((0, 1+k, 1+(k+1) % m))
    for i in range(n-1):
        for k in range(m): F.append((1+i*m+k, 1+(i+1)*m+k, 1+(i+1)*m+(k+1) % m, 1+i*m+(k+1) % m))
    return V, F
def hongo(x, y, r, h, sd, c='#6a22b4'):
    q = [R(0, TAU) for _ in range(3)]
    def f(u, a): on = 1+.02*math.sin(3*a+q[0])+.008*math.sin(5*a+q[1]); return r*u**.8*on, h+r*.62*math.sqrt(max(0, 1-(u**.8*.985)**2))-(3 if u > .97 else 0)
    B(tallo(), True).add(tr(cyl(r*.34, h+2, 20, 2), x, y, 0), '#d8cbb4'); B(tallo(), True).add(tr(cyl(r*.93, 2, 40, .8), x, y, h-3), '#b9a2c9')
    V, F = polar(f, 26, 96); B(piel(), True).add(([(a+x, b+y, z) for a, b, z in V], F), c)
    P = [(0, .12)]+[(k*TAU/5+R(-.2, .2)+q[2], R(.4, .56)) for k in range(5)]+[(k*TAU/9+R(-.2, .2)+q[1], R(.76, .87)) for k in range(9)]
    for a, u in P:   # motas en relieve, pegadas a la curva
        d, z = f(u, a); s = r*(.17 if u < .3 else .15 if u < .6 else .095)*R(.8, 1.15); t = math.asin(min(.95, d/r))*.8
        b = ball(s, 16); V = np.asarray(b[0])*np.array([1, 1, .38]); V = V @ np.array(Matrix.Rotation(t, 3, 'Y')).T; c0, s0 = math.cos(a), math.sin(a)
        B(tallo(), True).add((np.stack([V[:, 0]*c0-V[:, 1]*s0+x+c0*d, V[:, 0]*s0+V[:, 1]*c0+y+s0*d, V[:, 2]+z], 1), *b[1:]), '#e9dcf2')
def seta():
    hongo(0, 0, 33, 20, 1); hongo(-33, 22, 13, 9, 2, '#9040d0'); hongo(31, 29, 10, 7, 3, '#8a38cc'); hongo(27, -34, 12, 8, 4, '#6d28b0'); hongo(-30, -28, 8, 5, 5, '#9a4ad8')
    for i in range(26): a, d = R(0, TAU), R(24, 52); B(tallo(), True).add(tr(ball(R(1.6, 3.6), 8), math.cos(a)*d, math.sin(a)*d, 0, 0, (1, 1, .6)), '#4a3524')
def pringue():
    q = [R(0, TAU) for _ in range(6)]
    def Rb(a): return 66*(1+.2*math.sin(5*a+q[0])+.12*math.sin(8*a+q[1])+.1*math.sin(3*a+q[2])+.05*math.sin(13*a+q[3]))
    def f(u, a): r = Rb(a)*u; k = math.sqrt(max(0, 1-u**3.2)); return r, 1+12*k+2.6*k*math.sin(a*4+r*.17+q[4])*min(1, u*3)+5*math.exp(-(u*3.2)**2)
    B(nata(), True).add(polar(f, 44, 200), '#cfc4ab')
    for i in range(34):   # goterones que salieron despedidos
        a, d = R(0, TAU), R(84, 116); s = R(2, 7.5)*(1.25-d/160); B(nata(), True).add(tr(ball(s, 20), math.cos(a)*d, math.sin(a)*d, .5, a, (R(1.1, 1.9), 1, .55)), '#cfc4ab')
    for i in range(4):   # rosetones de manga
        a = q[5]+i*TAU/4; X, Y = math.cos(a)*36, math.sin(a)*36
        for k in range(5): B(nata(), True).add(tr(torus(10-k*2.2, 3.4-k*.3, 28, 10), X, Y, 12+k*3), '#d6ccb4')
        B(nata(), True).add(tr(ball(3, 14), X, Y, 27), '#d6ccb4')
    for i in range(9):   # trozos de bizcocho
        a, d = R(0, TAU), R(20, 78); s = R(5, 10); P = [(math.cos(b)*s*R(.75, 1.2), math.sin(b)*s*R(.75, 1.2)) for b in np.linspace(0, TAU, 7)[:-1]]; grupo(lambda P=P, s=s: (slab(Polygon(P), 0, s*.9, '#b8762c', bizcocho(), 1.4), slab(Polygon(P).buffer(-.4), s*.9, s*1.15, '#7d4416', bizcocho(), .6)), math.cos(a)*d, math.sin(a)*d, 9 if d < 55 else 1, R(0, 6))
    B(cereza(), True).add(tr(ball(9.5, 28), 3, 2, 23), '#b30f1c'); B(tallo(), True).add(tube([(3, 2, 32), (6, 6, 38), (13, 11, 42), (22, 13, 42)], 1.1, 8), '#4c5a1c')
def jaula():
    H = lambda u: 6+74*math.sqrt(max(0, 1-u*u))   # cúpula: altura según lo lejos del centro
    B(acero(), True).add(tr(torus(200, 7, 160, 14), 0, 0, 7), '#b8b8b8'); B(acero(), True).add(tr(torus(188, 2.6, 160, 10), 0, 0, 8), '#8c8c8c')
    for r, g in ((158, 3), (104, 3)): B(acero(), True).add(tr(torus(r, g, 140, 10), 0, 0, H(r/200)), '#a4a4a4')
    for i in range(20):
        a = i*TAU/20; P = [(math.cos(a)*200*u, math.sin(a)*200*u, H(u)) for u in np.linspace(.12, 1, 26)]; B(acero(), True).add(tube(P, 3.1, 10), '#c4c4c4')
        B(acero(), True).add(tr(ball(8.2, 16), math.cos(a)*200, math.sin(a)*200, 12), '#d0d0d0'); B(acero(), True).add(tr(ball(4.6, 12), math.cos(a)*158, math.sin(a)*158, H(.79)+1), '#c8c8c8')
    B(acero(), True).add(tr(cyl(27, 7, 60, 3), 0, 0, 79), '#b0b0b0'); B(acero(), True).add(tr(torus(20, 3, 60, 10), 0, 0, 87), '#d0d0d0')
    B(acero(), True).add(tube([(math.cos(b)*13, math.sin(b)*3, 90+9*abs(math.sin(b))) for b in np.linspace(0, TAU, 40)], 2.6, 10), '#dadada')
def esc(): return mat('escarcha', .22, noise=.32, nscale=.035, ao=.9, coat=.9, emit=.05)
def cri(): return mat('cristalH', .1, noise=.14, nscale=.05, ao=.85, coat=1, emit=.10)
def aguja(x, y, rot, tumba, l, w, c='#7cc4ea'):   # cristal de seis caras acabado en punta, tumbado hacia fuera
    a = [(math.cos(k*TAU/6)*w, math.sin(k*TAU/6)*w) for k in range(6)]; V = [(p*.8, q*.8, -4) for p, q in a]+[(p, q, l*.55) for p, q in a]+[(w*.12, 0, l)]
    F = [(k, (k+1) % 6, 6+(k+1) % 6, 6+k) for k in range(6)]+[(6+k, 6+(k+1) % 6, 12) for k in range(6)]; M = np.array((Matrix.Rotation(rot, 3, 'Z') @ Matrix.Rotation(tumba, 3, 'Y')))
    B(cri(), False).add(([tuple(M @ np.array(v)+np.array([x, y, 0])) for v in V], F), c)
def helada():   # placa de hielo de radio 140 (celda 0) y su corona de cristales (celda 1, en +320)
    q = [R(0, TAU) for _ in range(4)]; Rb = lambda a: 136*(1+.035*math.sin(5*a+q[0])+.03*math.sin(9*a+q[1])+.02*math.sin(17*a+q[2]))
    def f(u, a): return Rb(a)*u, 5+2.6*math.sin(u*9+q[3])*math.cos(3*a+q[0])*u+1.6*math.sin(7*a+u*13+q[1])*u-(7 if u > .985 else 0)
    B(mat('lamina', .12, noise=.42, nscale=.028, ao=.7, coat=1), True).add(polar(f, 60, 220), '#4b9fd0')
    def raja(x, y, a, L, w, n=0):   # grieta blanca que avanza a quiebros y se abre en ramas
        P = [(x, y, 6.6)]
        while L > 0:
            s = R(9, 20); a += R(-.55, .55); x += math.cos(a)*s; y += math.sin(a)*s; L -= s
            if math.hypot(x, y) > Rb(math.atan2(y, x))*.95: break
            P.append((x, y, 6.6))
            if n < 2 and R(0, 1) < .34: raja(x, y, a+R(.5, 1.1)*(1 if R(0, 1) < .5 else -1), L*.6, w*.65, n+1)
        if len(P) > 1: B(glow(.9), True).add(tube(P, w, 6), '#e6f7ff')
    for k in range(6): raja(R(-14, 14), R(-14, 14), k*TAU/6+R(-.4, .4), R(80, 135), .95)
    for k in range(9): a = R(0, TAU); d = R(50, 110); raja(math.cos(a)*d, math.sin(a)*d, R(0, TAU), R(24, 60), .55, 1)
def corona():
    n = 26
    for i in range(n):
        a = (i+R(-.35, .35))*TAU/n; g = R(.55, 1.15)*(1.25 if i % 5 == 0 else 1); d = R(112, 124); X, Y = math.cos(a)*d, math.sin(a)*d
        aguja(X, Y, a+R(-.25, .25), R(.75, 1.05), 44*g, 8.5*g, random_col(['#6cb9e4', '#8fd0ee', '#5aa7d8']))
        for s in (-1, 1): aguja(X+R(-5, 5), Y+R(-5, 5), a+s*R(.35, .8), R(.7, 1.1), 26*g, 5.4*g, random_col(['#a5dcf4', '#7cc4ea']))
def marfil(): return mat('marfil', .28, noise=.14, nscale=.12, ao=.95, coat=.6)
def encia(): return mat('encia', .3, noise=.3, nscale=.12, ao=.95, coat=.8)
def quijada():   # media quijada: arco de encía con los colmillos hacia dentro (-y); la otra mitad es su espejo
    arc = lambda u: (math.cos(math.pi*(1-u))*84, 26+34*math.sin(math.pi*u)**.8)
    B(encia(), True).add(tube([(*arc(u), 11) for u in np.linspace(.02, .98, 60)], 12, 16), '#8d2233'); B(encia(), True).add(tube([(x, y+9, 8) for x, y in [arc(u) for u in np.linspace(.05, .95, 60)]], 11, 14), '#3b3f4a')
    for i in range(11):
        u = (i+.5)/11; x, y = arc(u); g = 1.75 if i in (2, 8) else (.8 if i in (4, 5, 6) else 1.05); L = 27*g; w = 7.4*(1+.25*(g-1)); a = -math.pi/2+(.5-u)*-.55
        P = [(x+math.cos(a)*L*k+math.cos(a+1.57)*3*g*math.sin(k*2.6)*(1 if u < .5 else -1), y+math.sin(a)*L*k, 15+5*math.sin(k*3)) for k in np.linspace(0, 1, 14)]
        B(marfil(), True).add(tube(P, w*1.05, 18, .5), '#e6dcc2')
        B(encia(), True).add(tr(ball(w*1.12, 16), x, y, 15, 0, (1, .7, .8)), '#a02c40')
def random_col(L): return L[int(R(0, len(L)-1e-6))]
def piezas(out):
    q = os.environ['PIEZA']; f, s, e = {'seta': (seta, 120, -.2), 'nata': (pringue, 240, -.45), 'jaula': (jaula, 440, -.35), 'helada': (helada, 320, -.3), 'corona': (corona, 320, -.3), 'quijada': (quijada, 200, -.35)}[q]; seed(77); grupo(f, s/2, s/2)
    shoot(out, 0, 0, s, s, float(os.environ.get('ESC', 2)), int(os.environ.get('MU', 40)), alpha=True, expo=e)
if __name__ == '__main__': correr('brote', [], {'piezas': piezas})
