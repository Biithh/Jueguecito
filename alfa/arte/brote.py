"""Tres piezas sueltas vistas desde arriba, cada una en su foto (PIEZA=seta | nata | jaula | helada | corona | quijada | lanza = guadaña, espada, amanita, yoyó bomba, arco, caja de nitro, mangual, muñeco de nieve, shuriken de hielo, peñasco y tableta de chocolate). python brote.py salida.png piezas"""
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
def jaula():   # jaula de pájaro vista un poco de lado: cuanto más alta la pieza, más se corre hacia arriba, y así se lee como cúpula y no como rueda
    H = lambda u: 8+150*math.sqrt(max(0, 1-u*u)); pon = lambda g, c: B(acero(), True).add((np.asarray(g[0], float)@np.array([[1, 0, 0], [0, 1, 0], [0, -.4, 1]]), *g[1:]), c)
    pon(tr(torus(200, 7, 160, 14), 0, 0, 7), '#b8b8b8'); pon(tr(torus(197, 4.4, 160, 12), 0, 0, 30), '#a0a0a0')
    for r, g in ((182, 3.4), (128, 3)): pon(tr(torus(r, g, 140, 10), 0, 0, H(r/200)+2), '#a8a8a8')
    for i in range(18):
        a = (i+.5)*TAU/18; f = math.sin(a) > 0; P = [(math.cos(a)*200, math.sin(a)*200, 4)]+[(math.cos(a)*200*u, math.sin(a)*200*u, H(u)+16*u) for u in np.sin(np.linspace(math.pi/2, .1, 34))]; pon(tube(P, 3.9 if f else 3, 10), '#d2d2d2' if f else '#8e8e8e')
        pon(tr(ball(8.6, 16), math.cos(a)*200, math.sin(a)*200, 10), '#d8d8d8')
    pon(tr(cyl(24, 9, 60, 3), 0, 0, 156), '#b0b0b0'); pon(tr(torus(18, 3.4, 60, 10), 0, 0, 166), '#d8d8d8'); pon(tr(ball(9, 20), 0, 0, 170), '#e0e0e0')
    pon(tube([(math.cos(b)*17, 0, 196+17*math.sin(b)) for b in np.linspace(-1.5, 4.6, 40)], 3.6, 10), '#e4e4e4')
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
def corona():   # muro de cristales en dos filas: los altos fuera, tumbados hacia afuera, y un pie de cristales cortos por dentro
    n = 34
    for i in range(n):
        a = (i+R(-.3, .3))*TAU/n; g = R(.6, 1.0)*(1.32 if i % 4 == 0 else 1); d = R(110, 119); X, Y = math.cos(a)*d, math.sin(a)*d
        aguja(X, Y, a+R(-.22, .22), R(.6, .95), 45*g, 9.4*g, random_col(['#6cb9e4', '#8fd0ee', '#4a97cf', '#c4ecfb']))
        for s in (-1, 1): aguja(X+R(-5, 5), Y+R(-5, 5), a+s*R(.35, .8), R(.7, 1.1), 27*g, 5.8*g, random_col(['#a5dcf4', '#7cc4ea', '#e2f7ff']))
    for i in range(46): a = (i+R(-.4, .4))*TAU/46; d = R(101, 109); aguja(math.cos(a)*d, math.sin(a)*d, a+R(-.9, .9), R(.15, .6), R(11, 21), R(3.4, 6), random_col(['#d9f4ff', '#8fd0ee', '#5aa7d8']))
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
def losa(P, *k):
    from shapely.geometry import Polygon; slab(Polygon(P).buffer(0), *k)
def curva(p0, p1, p2, n=18): return [((1-u)**2*p0[0]+2*u*(1-u)*p1[0]+u*u*p2[0], (1-u)**2*p0[1]+2*u*(1-u)*p1[1]+u*u*p2[1]) for u in np.linspace(0, 1, n)]
def guadana():   # tumbada, girando sobre su centro: asta de madera negra con vendas, abrazadera y hoja larga de acero
    B(wood(), True).add(tube([(-84, 20, 8), (-30, 11, 10), (20, 14, 10), (66, 24, 9)], 5, 16), '#4a3022'); B(tela_(), True).add(tube([(-52, 14, 9), (-20, 11, 10)], 6.4, 16), '#6b1d2a'); [B(tela_(), True).add(tr(torus(6.4, 1.2, 18, 8), -52+i*6.4, 14-i*.5, 9.4, tilt=('Y', math.pi/2)), '#4a1019') for i in range(6)]
    F = curva((72, 26), (52, -58), (-52, -62)); D = curva((-52, -62), (30, -42), (52, 30)); losa(F+D, 5, 11, '#7d8798', acero(), 1.4)
    F2 = curva((71, 20), (50, -57), (-50, -61.6)); D2 = curva((-50, -61.6), (40, -50), (62, 18)); losa(F2+D2, 10.4, 12.6, '#dfe6f0', acero(), .6)
    B(acero(), True).add(tube([(50, 22, 10), (76, 26, 10)], 8.5, 18), '#3a3f4c'); [B(acero(), True).add(tr(torus(8.6, 1.7, 22, 8), x, y, 10, tilt=('Y', math.pi/2)), '#c9a24a') for x, y in ((51, 22), (75, 26))]; B(cereza(), True).add(tr(ball(5.4, 16), 63, 24, 17, 0, (1, 1, .6)), '#b0122c'); B(acero(), True).add(tr(ball(7, 16), -86, 20, 8), '#3a3f4c')
def tela_(): return mat('venda', .85, noise=.35, nscale=.4, ao=.95)
def espada():   # punta hacia +x: hoja ancha con canal, guarda dorada de alas cortas y puño de cuero
    losa([(-40, -10), (62, -11.5), (92, 0), (62, 11.5), (-40, 10)], 5, 11, '#a9b6cb', acero(), 2.6); losa([(-38, -3), (66, -2), (74, 0), (66, 2), (-38, 3)], 10.4, 12, '#5f7396', acero(), .4); losa([(-38, 3.4), (60, 3), (84, .8), (62, 8.6), (-38, 7.6)], 10.4, 11.8, '#eef3fb', acero(), .4)
    losa(curva((-48, -30), (-34, -16), (-36, 0), 10)+curva((-36, 0), (-34, 16), (-48, 30), 10)[1:]+curva((-54, 26), (-46, 0), (-54, -26), 10), 3, 15, '#e0a52c', mat('oro', .25, metal=.35, noise=.06, ao=.9, coat=.6), 2.6); B(cereza(), True).add(tr(ball(6.4, 18), -43, 0, 16, 0, (1, 1, .55)), '#e0357e')
    B(tela_(), True).add(tube([(-82, 0, 9), (-48, 0, 9)], 5.4, 16), '#7a3b20'); [B(tela_(), True).add(tr(torus(5.6, 1.1, 18, 8), -78+i*5.2, 0, 9, tilt=('Y', math.pi/2)), '#4a2010') for i in range(6)]; B(mat('oro', .25, metal=.35, noise=.06, ao=.9, coat=.6), True).add(tr(ball(8.4, 20), -86, 0, 9), '#e0a52c')
def amanita():
    for i in range(16): a = i*TAU/16+R(-.12, .12); d = R(60, 78); V = [(math.cos(a)*30, math.sin(a)*30, 3), (math.cos(a)*(d-14), math.sin(a)*(d-14), 13), (math.cos(a+R(-.2, .2))*d, math.sin(a+R(-.2, .2))*d, 4)]; B(tallo(), True).add(tube(V, 5.6, 8, .5), random_col(['#5f9a34', '#77b040', '#4c8429']))
    hongo(0, 0, 60, 24, 1, '#d8281e')
def yobomba():   # yoyó de hierro con carga: dos discos, tornillos, remache rojo encendido y mecha
    B(acero(), True).add(cyl(62, 16, 60, 5), '#2b303c'); B(acero(), True).add(tr(torus(58, 5, 60, 12), 0, 0, 15), '#8b95a8'); B(acero(), True).add(tr(cyl(48, 6, 54, 2.4), 0, 0, 14), '#3c4454')
    for i in range(8): a = i*TAU/8; B(acero(), True).add(tr(ball(4.6, 12), math.cos(a)*40, math.sin(a)*40, 20, 0, (1, 1, .6)), '#c9a24a')
    for i in range(4): a = i*TAU/4+.4; losa([(math.cos(a+u)*r, math.sin(a+u)*r) for r, u in ((32, -.32), (32, 0), (32, .32), (22, .32), (20, 0), (22, -.32))], 19.5, 22, '#f0b41e', acero(), .6)
    B(acero(), True).add(tr(cyl(17, 9, 36, 3), 0, 0, 18), '#8b95a8'); B(glow(2.4), True).add(tr(ball(12, 22), 0, 0, 27, 0, (1, 1, .6)), '#ff3a1a'); B(tela_(), True).add(tube([(44, 30, 20), (56, 40, 24), (66, 40, 20), (76, 50, 16)], 3.4, 12), '#d8c08a')
def arcob():   # arco de bloques: escalera de cubos de madera, puño de cuero, cuerda y flecha puesta (mira a +x)
    m = mat('tabla', .7, noise=.3, nscale=.2, ao=.95); C = ['#8a5a2c', '#6f4520', '#a06c38']; X = [-34, -20, -6, 6, 14, 20]
    for s in (-1, 1):
        for i, x in enumerate(X): y = s*(78-i*13); B(m).add(tr(cbox(15, 15, 15, 1.2), x, y, 6), C[(i+(s > 0)) % 3])
        B(m).add(tr(cbox(12, 10, 17, 1.2), -40, s*82, 5), '#4a2c14')
    B(m).add(tr(cbox(17, 26, 18, 1.4), 24, 0, 5), '#5a2f1c'); [B(m).add(tr(cbox(18.4, 4, 19.4, 1), 24, q*8, 5), '#3c1d10') for q in (-1, 0, 1)]
    B(tela_(), True).add(tube([(-40, -82, 13), (-46, -40, 13), (-60, 0, 13)], 1.9, 8), '#e9e4d6'); B(tela_(), True).add(tube([(-40, 82, 13), (-46, 40, 13), (-60, 0, 13)], 1.9, 8), '#e9e4d6')
    B(m).add(tr(cbox(118, 5, 5, .8), 6, 0, 23), '#b98a50'); [B(acero()).add(tr(cbox(w, d, 6, .8), x, 0, 23), '#dfe6ee') for x, w, d in ((66, 9, 18), (75, 9, 10), (83, 7, 5))]; [B(m).add(tr(cbox(16, 5, 5, .8), -50, q*7, 23), '#f2f0ea') for q in (-1, 1)]
def nitro():   # caja de tablas verdes con cantoneras de hierro y un bote encendido asomando por la tapa
    m = mat('tabla', .7, noise=.3, nscale=.2, ao=.95); B(m).add(cbox(126, 126, 60, 4), '#155e2c'); [B(m).add(tr(cbox(116, 21, 8, 1.6), 0, -46+i*23, 58), ['#2fae52', '#27994a', '#37bd5c', '#249046', '#2fae52'][i]) for i in range(5)]
    for s in (-1, 1): B(m).add(tr(cbox(18, 130, 11, 2), s*56, 0, 60), '#1c7a3a'); B(m).add(tr(cbox(130, 18, 12, 2), 0, s*56, 61), '#1f8540')
    for a in (-1, 1):
        for b in (-1, 1): B(acero()).add(tr(cbox(26, 26, 14, 2.4), a*54, b*54, 62), '#59636f'); B(acero(), True).add(tr(ball(4, 12), a*54, b*54, 77, 0, (1, 1, .6)), '#c8d0da')
    B(acero(), True).add(tr(cyl(27, 10, 36, 3), 0, 0, 64), '#3a434e'); B(glow(2.2), True).add(tr(cyl(20, 5, 36, 2), 0, 0, 72), '#7dff5a'); losa([(3, 14), (-9, -1), (-1, -1), (-4, -14), (9, 3), (1, 3)], 77.5, 80, '#0f3d1c', acero(), .5)
def mangual():   # cabeza de mangual: bola de hierro con dos zunchos de bronce y púas facetadas
    B(acero(), True).add(tr(ball(56, 48), 0, 0, 40), '#596373')
    for q in (0, math.pi/2): B(acero(), True).add(tube([(math.cos(q)*57*math.cos(t), math.sin(q)*57*math.cos(t), 40+57*math.sin(t)) for t in [i*math.pi/24 for i in range(25)]], 6, 12), '#c98a2e')
    for i in range(8): a = i*TAU/8+TAU/16; B(acero()).add(tube([(math.cos(a)*44, math.sin(a)*44, 40), (math.cos(a)*86, math.sin(a)*86, 40)], 17, 6, r1=1.2), '#aab3c0')
    for i in range(4): a = i*TAU/4+TAU/8; B(acero()).add(tube([(math.cos(a)*24, math.sin(a)*24, 84), (math.cos(a)*40, math.sin(a)*40, 118)], 13, 6, r1=1), '#c3ccd8')
    B(acero()).add(tube([(0, 0, 90), (0, 0, 124)], 14, 6, r1=1), '#dfe6ee')
def nieve(): return mat('nievec', .6, noise=.1, nscale=.12, bump=.25, bscale=3, ao=.8)
def muneco():   # muñeco de nieve visto desde arriba, mirando a +x: tres bolas, zanahoria, carbones, bufanda, ramas y chistera caída hacia atrás
    N = nieve(); B(N, True).add(tr(ball(52, 40), -12, 0, 30), '#c3d6e6'); B(N, True).add(tr(ball(39, 40), -6, 0, 64), '#d2e1ee'); m = mat('tabla', .7, noise=.3, nscale=.2, ao=.95)
    for s in (-1, 1): B(m, True).add(tube([(-4, s*30, 66), (8, s*56, 70), (24, s*78, 66)], 3.6, 9, r1=2), '#5b3a1f'); [B(m, True).add(tube([(16, s*68, 68), (16+u, s*(68+w), 68)], 2.4, 7, r1=1), '#5b3a1f') for u, w in ((22, 4), (4, 22))]; B(tela_(), True).add(tr(ball(9, 16), 25, s*80, 67, 0, (1.2, 1, .8)), '#c2342c')
    B(tela_(), True).add(tr(torus(29, 8, 40, 12), 2, 0, 84), '#d23a30'); B(tela_(), True).add(tube([(10, -28, 86), (0, -46, 80), (-20, -58, 66), (-40, -62, 54)], 7.5, 12, r1=6), '#b92c26'); B(N, True).add(tr(ball(30, 40), 8, 0, 100), '#dbe8f3')
    B(mat('zana', .55, noise=.2, nscale=.3, ao=.9), True).add(tube([(33, 0, 108), (68, 2, 104)], 7.5, 14, r1=.9), '#f07a1c'); c = mat('carbon', .35, noise=.3, nscale=.4)
    for s in (-1, 1): B(c, True).add(tr(ball(5, 14), 27, s*12, 122), '#14161c')
    B(tela_(), True).add(tr(cyl(27, 3.4, 44, 1.4), -7, 0, 126, 0, 1, ('Y', -.22)), '#1d2130'); B(tela_(), True).add(tr(cyl(18, 24, 40, 3), -9, 0, 128, 0, 1, ('Y', -.22)), '#262b3d'); B(tela_(), True).add(tr(torus(18.4, 2.6, 40, 8), -9, 0, 132, 0, 1, ('Y', -.22)), '#7cc4ea')
def estrellah():   # shuriken de hielo macizo: cuatro hojas facetadas con filo blanco, alma y aro
    for i in range(4):
        a = i*TAU/4+.2; c, s = math.cos(a), math.sin(a); g = lambda x, y, z: (c*x-s*y, s*x+c*y, z)
        V = [g(8, -23, 6), g(90, 0, 8), g(8, 23, 6), g(20, 0, 22), g(46, 13, 7)]; B(cri(), False).add((V, [(0, 1, 3), (1, 4, 3), (4, 2, 3), (0, 3, 2)]), ['#5fb2de', '#4fa3d4', '#69bce6', '#57aada'][i])
        W = [g(8, -23, 6.4), g(90, 0, 8.4), g(10, -17, 11)]; B(cri(), False).add((W, [(0, 1, 2)]), '#e8f8ff')
    B(cri(), True).add(tr(torus(19, 6, 40, 12), 0, 0, 18), '#dff4ff'); B(acero(), True).add(tr(cyl(13, 4, 36, 1.5), 0, 0, 14), '#1e4f78')
def penasco():   # trozo de suelo arrancado de cuajo: bloques partidos, tierra prieta entre ellos, dos raíces rotas y unos terrones a punto de caer
    m = mat('piedrap', .82, noise=.3, nscale=.35, bump=.5, bscale=3, ao=1); t = mat('tierrap', .97, noise=.45, nscale=.3, bump=.7, bscale=3, ao=1)
    B(t, True).add(tr(ball(56, 26), 0, 0, 40, .4, (1.05, .95, .8)), '#7a5838')
    for a, d, r, z in ((.15, 50, 31, 52), (1.0, 52, 27, 46), (1.85, 47, 29, 50), (2.75, 53, 26, 40), (3.6, 47, 32, 52), (4.45, 51, 26, 44), (5.3, 49, 31, 54), (5.85, 22, 25, 76), (1.5, 14, 27, 84), (3.4, 24, 22, 74)):
        B(m).add(tr(rock(r, .95), math.cos(a)*d, math.sin(a)*d, z, rot=a), ['#b0a08a', '#9a8a76', '#bfb09a'][int(a*7) % 3])
    for a in np.linspace(0, TAU, 26, endpoint=False): d = R(26, 62); B(t).add(tr(rock(R(4, 9), .9), math.cos(a)*d, math.sin(a)*d, 78-d*.35), ['#8a6644', '#6a4c30'][RNG.randrange(2)])
    for a, w in ((2.3, 1), (5.0, -1)):
        P = [(math.cos(a+w*q*.5)*(30+q*62), math.sin(a+w*q*.5)*(30+q*62), 74-q*30) for q in np.linspace(0, 1, 8)]; B(mat('raiz', .85, noise=.3, nscale=.2)).add(tube(P, 4.2, 9, .8), '#6b4526')
def chocolate():   # tableta de chocolate a medio abrir: ocho onzas con bisel, papel de plata roto y funda azul con banda clara
    c = mat('choco', .32, noise=.12, nscale=.3, coat=.5, ao=.9); B(c, True).add(tr(cbox(150, 78, 12, 3), 12, 0, 6), '#4a2410')
    for i in range(4):
        for s in (-1, 1): B(c, True).add(tr(cbox(33, 34, 9, 5), 70-i*36, s*18.5, 14), ['#6a3518', '#61300f'][(i+(s > 0)) % 2]); B(c, True).add(tr(cbox(21, 22, 5, 1), 70-i*36, s*18.5, 20.6), '#7a4120')
    z = [(-14+(9 if k % 2 else 0)+R(-3, 3), -42+k*8.4) for k in range(11)]; slab(Polygon([(-34, -42)]+z+[(-34, 42)]), 3, 25, '#c9d3de', acero(), 1.4)
    slab(Polygon([(-92, -44), (-26, -44), (-22, -20), (-27, 6), (-21, 26), (-26, 44), (-92, 44)]), 2, 28, '#2f7fe0', tela_(), 3); slab(Polygon([(-80, -44.4), (-66, -44.4), (-66, 44.4), (-80, 44.4)]), 2, 29, '#f3f7ff', tela_(), 1); slab(Point(-46, 0).buffer(13), 20, 30, '#ffd23c', tela_(), 1.4)
def pendon():   # estandarte que tira hacia +x: tela con pliegues, cola de golondrina, cenefa crema y un sol bordado; asta de madera con punta dorada
    yc = -30; H = 40; onda = lambda X, Y: 30 + (np.sin(X*.075+Y*.018)*8+np.sin(X*.15-Y*.03+1)*2.6)*np.clip((X+66)/60, .15, 1)
    def cf(X, Y, Z):
        X, Y = X.ravel(), Y.ravel(); d = np.minimum(H-np.abs(Y-yc), 92-X-np.maximum(0, 30-np.abs(Y-yc)*.9)); r = np.hypot(X-2, Y-yc); a = np.arctan2(Y-yc, X-2); c = np.where(((d > 4) & (d < 9))[:, None], lin('#ffe9bd'), lin('#e0561a')); c = np.where((r < 15+7*np.abs(np.cos(a*5))**3)[:, None], lin('#ffc93f'), c); c = np.where((r < 11)[:, None], lin('#fff1b8'), c); s = np.cos(X*.075+Y*.018); return c*(.82+.2*s)[:, None]
    terrain(-66, yc-H, 92, yc+H, 1.6, lambda X, Y: onda(X, Y), cf, mat('pendon', .7, noise=.06, nscale=2, bump=.12, bscale=60, ao=.8), True, lambda X, Y: X < 62+28*np.abs(Y-yc)/H, 'pendon')
    B(wood(), True).add(tube([(-68, -80, 40), (-68, 92, 34)], 4.6, 12), '#8a5a2e'); o = gold()
    for y in (yc-H+5, yc, yc+H-5): B(o, True).add(tr(torus(6.4, 1.9, 20, 8), -68, y, 39, 0, 1, ('X', math.pi/2)), '#e9b949')
    B(o, True).add(tr(ball(8.5, 18), -68, -84, 41), '#f0c04e'); B(o, True).add(tr(ball(5, 14), -68, -94, 41), '#ffd978')
def escudo():   # escudo curvo visto desde arriba, con la cara hacia +x: placa de acero, esmalte naranja, borde y bollón dorados, y el asa por dentro
    arc = lambda r, a: [(-46+r*math.cos(q), r*math.sin(q)) for q in np.linspace(-a, a, 40)]
    slab(Polygon(arc(78, 1.06)+arc(64, 1.06)[::-1]), 0, 26, '#aeb8c6', acero(), 3); slab(Polygon(arc(88, .98)+arc(77, .98)[::-1]), 2, 32, '#e8641c', mat('esmalte', .24, noise=.06, coat=.8, ao=.6), 4); o = gold()
    for s in (-1, 1): slab(Polygon([(-46+r*math.cos(a), r*math.sin(a)) for r, a in ((60, s*.97), (92, s*.97), (90, s*1.13), (62, s*1.13))]), 0, 35, '#e9b949', o, 2)
    for a in (-.62, -.31, .31, .62): B(o, True).add(tr(ball(4, 14), -46+84*math.cos(a), 84*math.sin(a), 31), '#ffd978')
    B(o, True).add(tr(ball(14, 26), 41, 0, 20), '#f0c04e'); B(mat('vidrio', .15, emit=3, noise=0), True).add(tr(ball(6.5, 18), 46, 0, 31), '#ffd98a'); B(piel(), True).add(tube([(12, -26, 14), (0, -14, 14), (0, 14, 14), (12, 26, 14)], 4, 10), '#5b3a22')
def lanza():
    for i, f in enumerate((guadana, espada, amanita, yobomba, arcob, nitro, mangual, muneco, estrellah, penasco, chocolate, pendon, escudo)): grupo(f, (i-6)*200, 0, 0, 0, 1)
def random_col(L): return L[int(R(0, len(L)-1e-6))]
def piezas(out):
    q = os.environ['PIEZA']; f, s, e = {'seta': (seta, 120, -.2), 'nata': (pringue, 240, -.45), 'jaula': (jaula, 440, -.35), 'helada': (helada, 320, -.3), 'corona': (corona, 320, -.3), 'quijada': (quijada, 200, -.35), 'lanza': (lanza, 2600, -.25)}[q]; seed(77); grupo(f, s/2, s/2)
    shoot(out, 0, 0 if q != 'lanza' else 1200, s, s if q != 'lanza' else 1400, float(os.environ.get('ESC', 2)), int(os.environ.get('MU', 40)), alpha=True, expo=e)
if __name__ == '__main__': correr('brote', [], {'piezas': piezas})
