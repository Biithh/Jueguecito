"""Las seis fichas por piezas de los personajes propios (Escopetera, Mago, Chef, Gólem, Rockera y Médico), mirando a la derecha. Celdas de 4 radios, 4 por fila. Diseño propio.
Brazo y antebrazo van siempre de -1 (hombro o codo) a 1 (codo o palma): el juego los dobla por el codo. Tiras (coleta, telas) de -1.9 a 1.9.
python -B ocho.py <personaje> salida.png [muestras] [celdas]   ·   python -B ocho.py empaqueta <personaje> salida.png → img/arte/fx-p-<personaje>.webp (js/169-piezas.js)"""
from bichos import *
def R(a, b): return RNG.uniform(a, b)
def lona(): return mat('lonao', .88, noise=.12, nscale=6, bump=.3, bscale=55, ao=.75)
def cuerin(): return mat('cuerin', .5, noise=.2, nscale=5, bump=.3, bscale=34, ao=.75, coat=.15)
def carne(): return mat('carneo', .5, noise=.06, nscale=5, ao=.55, coat=.12)
def cabello(): return mat('cabelloo', .42, noise=.1, nscale=6, ao=.75, coat=.3)
def madera(): return mat('maderao', .4, noise=.25, nscale=3, streak=(1.2, 9, 1), ao=.6, coat=.4)
def pavon(): return mat('pavono', .3, metal=.75, noise=.12, nscale=6, ao=.6)
def laton(): return mat('latono', .28, metal=.9, noise=.1, nscale=6, ao=.6)
def marfil(): return mat('marfilo', .4, noise=.04, ao=.5, coat=.3)
PI = math.pi
def mecha(P, r, cols, m=None, k=.05): T(P, r, pick(cols, k), m or cabello(), r1=r*.18, n=9)   # mechón que se afila
def peinado(x, y, z, a, b, c, cols, n, fr, giro=0, m=None, r=.085):   # mechones pegados al cráneo que salen de la raya (fr = de dónde nacen) y bajan hacia fuera
    for i in range(n):
        q = giro+TAU*i/n+R(-.06, .06); P = []
        for t in np.linspace(.05, 1, 6): u = t*1.35; P.append((x+fr*(1-t)*a+math.cos(q)*math.sin(u)*a, y+math.sin(q)*math.sin(u)*b, z+math.cos(u)*c+.03))
        mecha(P, r*R(.8, 1.15), cols, m)
clip_ = lambda v: max(0., min(1., v))
def tirante(x, y, z, a, b, c, nudo, cols, n, r, m=None):   # pelo recogido: nace en la frente y las sienes, sigue el cráneo y se junta en el nudo de la coleta
    for i in range(n):
        q = -2.0+4.0*(i+.5)/n+R(-.03, .03); P = []
        for t in np.linspace(0, 1, 7):
            u = 1.25-2.1*t; px, py, pz = x+math.cos(q)*math.sin(u)*a, y+math.sin(q)*math.sin(u)*b, z+math.cos(u)*c; f = clip_((t-.45)/.55)**1.3; P.append((px*(1-f)+nudo[0]*f, py*(1-f)+nudo[1]*f, max(pz, z)*(1-f)+nudo[2]*f+.05*math.sin(PI*t)))
        T(P, r*R(.8, 1.3), pick(cols, .05), m or cabello(), r1=r*.7, n=8)
def ojos_(x, y, z, w, l, iris, inc=.0, brillo=.75):   # ojos de dibujo puestos en lo alto de la cara para que se lean desde arriba
    for d in (-1, 1): E(x, d*y, z, l, w, .07, '#fffdf6', glow(brillo), rot=d*inc); E(x+l*.28, d*(y-w*.06), z+.055, l*.62, w*.66, .04, iris, glow(.7)); E(x+l*.4, d*(y-w*.08), z+.085, l*.36, w*.36, .03, '#0b0a0c', gloss()); E(x+l*.05, d*y-w*.3, z+.115, l*.2, w*.2, .02, '#ffffff', glow(2), n=8)
def dedos_(x, y, z, a, n, L, r, col, ab=.0, sep=.95, m=None, cae=.1):   # dedos extendidos
    for i in range(n): o = (i-(n-1)/2); q = a+o*ab; px, py = x-math.sin(a)*o*r*2*sep, y+math.cos(a)*o*r*2*sep; k = L*(1-.1*abs(o)); T([(px, py, z), (px+math.cos(q)*k*.55, py+math.sin(q)*k*.55, z+.04), (px+math.cos(q)*k, py+math.sin(q)*k, z-cae)], r, col, m or carne(), r1=r*.75, n=10)
def puño(x, z, col, m=None, s=1, guante=None):   # mano cerrada sobre algo que cruza por debajo: nudillos hacia delante y pulgar
    E(x, 0, z, .4*s, .43*s, .27*s, guante or col, m or carne())
    for i in range(4): y = (-.3+i*.2)*s; T([(x+.02*s, y, z+.2*s), (x+.3*s, y*1.05, z+.18*s), (x+.42*s, y*1.05, z-.05*s)], .115*s, col, carne(), r1=.1*s)
    T([(x-.12*s, .34*s, z+.12*s), (x+.1*s, .47*s, z+.16*s), (x+.28*s, .4*s, z+.12*s)], .11*s, col, carne(), r1=.09*s)
def palma(x, z, col, m=None, s=1, guante=None):
    E(x, 0, z, .38*s, .38*s, .2*s, guante or col, m or carne()); dedos_(x+.25*s, 0, z, 0, 4, .56*s, .1*s, col, .13); T([(x-.1*s, .28*s, z), (x+.1*s, .52*s, z+.04), (x+.32*s, .6*s, z)], .1*s, col, carne(), r1=.08*s)

# ================================================================ ESCOPETERA
PEL = ['#e8590c', '#f27a1a', '#c2410c', '#fb923c', '#d9540e']; TEZ = '#f0bf95'
def cartucho(x, y, z, a, L=.34, r=.085):
    c, s = math.cos(a), math.sin(a); f = lambda u: (x+c*L*u, y+s*L*u, z); T([f(-.5), f(.28)], r, '#d7261e', gloss(), n=14); T([f(-.62), f(-.42)], r*1.12, '#e9b84a', laton(), n=14); E(*f(.3), r*.7, r*.95, r*.95, '#f0675a', gloss(), rot=a, n=12)
def es_tronco():
    E(-.02, 0, .42, .42, .66, .34, '#efe2c6', lona()); E(-.05, 0, .5, .44, .68, .34, '#7a3b1c', cuerin()); E(.2, 0, .56, .24, .26, .24, '#efe2c6', lona())   # camisa y chaleco de cuero
    for d in (-1, 1):
        E(-.04, d*.74, .56, .31, .27, .28, '#efe2c6', lona()); E(-.05, d*.66, .72, .3, .25, .16, '#8d4722', cuerin(), rot=d*.2)
        T([(-.36, d*.5, .74), (-.06, d*.44, .86), (.3, d*.36, .72)], .045, '#4b2110', cuerin()); T([(-.32, d*.84, .66), (-.05, d*.9, .72), (.2, d*.86, .62)], .035, '#e2b04a', laton())
        T([(.02, d*.4, .78), (.3, d*.2, .72), (.38, d*.02, .62)], .05, '#5c2a12', cuerin())   # solapas
    E(-.06, .72, .84, .25, .2, .1, '#3b1c0e', cuerin(), rot=.2); [E(-.06+math.cos(a)*.17, .72+math.sin(a)*.13, .93, .025, .025, .02, '#e9b84a', laton(), n=8) for a in np.linspace(0, TAU, 7)[:-1]]   # almohadilla donde apoya la culata
    P = [(-.42, .56), (-.5, .26), (-.44, -.06), (-.3, -.36), (-.1, -.62)]; T([(x, y, .74+.05*(1-abs(y))) for x, y in P], .1, '#3b1c0e', cuerin())   # canana cruzada a la espalda
    for i in range(7): t = i/6*4; k = min(3, int(t)); f = t-k; x, y = P[k][0]*(1-f)+P[k+1][0]*f, P[k][1]*(1-f)+P[k+1][1]*f; cartucho(x, y, .88+.04*(1-abs(y)), .15+i*.09, .3, .07)
    T([(.28, -.3, .72), (.36, 0, .66), (.28, .3, .72)], .07, '#d7261e', lona()); E(.4, .02, .7, .1, .1, .08, '#b81c16', lona())   # pañuelo al cuello
def es_cabeza():
    E(-.06, 0, .74, .56, .6, .5, PEL[0], cabello()); E(.2, 0, .72, .52, .52, .44, TEZ, carne()); E(.7, 0, .72, .08, .075, .08, '#e59f72', carne())
    for d in (-1, 1): E(.0, d*.6, .74, .13, .09, .13, TEZ, carne()); E(.03, d*.67, .66, .045, .045, .06, '#e9b84a', laton())
    ojos_(.46, .23, 1.08, .165, .16, '#1f9d55', .12); [T([(.29, d*.4, 1.16), (.33, d*.26, 1.24), (.4, d*.09, 1.2)], .042, '#8a3410', cabello(), r1=.022) for d in (-1, 1)]
    [E(.56+R(-.02, .02), y, .98, .02, .02, .014, '#c98455', carne(), n=8) for y in (-.08, .08, -.02, .04)]; T([(.7, -.1, .6), (.74, 0, .58), (.7, .1, .6)], .035, '#a8322a', carne())
    E(-.22, 0, .82, .44, .55, .4, '#c2410c', cabello()); tirante(-.22, 0, .84, .46, .57, .44, (-.72, 0, .98), PEL, 44, .06); tirante(-.16, 0, .9, .36, .4, .42, (-.72, 0, 1.0), PEL[:4], 24, .055)
    for i, (y, l, c) in enumerate([(-.3, .2, -.1), (-.1, .16, .06), (.13, .24, .1), (.33, .16, .06)]): [mecha([(-.0, y*.8+k*.05, 1.2), (.13, y*.95+k*.05, 1.27), (.14+l*.6, y+c*.6+k*.04, 1.26), (.18+l*R(.8, 1.1), y+c+k*.02, 1.2)], .045, PEL) for k in (-1, 0, 1)]   # flequillo
    for d in (-1, 1): [mecha([(-.12+k*.05, d*(.5+k*.03), 1.02-k*.08), (.12+k*.02, d*(.6+k*.04), .98-k*.08), (.34-k*.08, d*(.56+k*.04), .92-k*.1), (.52-k*.14, d*(.45+k*.06), .86-k*.1)], .07, PEL) for k in range(4)]
    A = np.linspace(-1.35, 1.35, 13); T([(-.22+math.cos(a)*.3, math.sin(a)*.58, 1.27-.42*abs(math.sin(a))**3) for a in A], .085, '#d7261e', lona()); [E(-.2+math.cos(a)*.3, math.sin(a)*.58, 1.355-.42*abs(math.sin(a))**3, .038, .038, .02, '#fff6ea', lona(), n=10) for a in A[1:-1:2]]   # pañuelo de lunares
    T([(-.62, -.16, .92), (-.7, 0, .98), (-.62, .16, .92)], .09, '#d7261e', lona()); E(-.68, 0, .96, .12, .17, .14, '#d7261e', lona())
def es_brazo(): T([(-1.05, 0, .5), (-.2, 0, .5), (.55, 0, .48)], .42, '#efe2c6', lona(), r1=.36); T([(.1, 0, .48), (.6, 0, .48), (1.05, 0, .46)], .37, '#efe2c6', lona(), r1=.36); E(1.0, 0, .47, .37, .37, .31, '#efe2c6', lona()); [T([(x, -.3, .62), (x+.05, 0, .86), (x, .3, .62)], .035, '#d8c7a4', lona()) for x in (.35, .7)]
def es_ante(m):
    E(-1.0, 0, .47, .38, .37, .32, '#efe2c6', lona()); T([(-1.02, 0, .46), (-.4, 0, .48), (.5, 0, .5)], .29, TEZ, carne(), r1=.24); T([(-1.02, 0, .47), (-.6, 0, .49)], .37, '#efe2c6', lona(), r1=.35); T([(-.6, -.35, .5), (-.56, 0, .87), (-.6, .35, .5)], .07, '#d8c7a4', lona()); T([(-.5, 0, .5), (.1, 0, .52), (.5, 0, .52)], .33, '#6b3217', cuerin(), r1=.3); [T([(x, -.31, .5), (x+.02, 0, .84), (x, .31, .5)], .04, '#e2b04a', laton()) for x in (-.36, .32)]
    T([(.4, 0, .5), (.8, 0, .5)], .24, TEZ, carne()); (puño if m == 0 else palma)(.92, .52, TEZ, cuerin(), 1, '#6b3217')
def es_bota(): E(-.05, 0, .26, .46, .27, .24, '#5b2a12', cuerin()); E(.32, 0, .22, .3, .26, .19, '#7a3b1c', cuerin()); E(.44, 0, .26, .2, .23, .15, '#3b1c0e', cuerin()); [T([(x, -.2, .42), (x+.03, 0, .5), (x, .2, .42)], .035, '#e8d5ae', lona()) for x in (-.02, .12, .26)]; T([(-.42, -.2, .42), (-.5, 0, .46), (-.42, .2, .42)], .07, '#efe2c6', lona())
def es_coleta():
    for i in range(26):
        o = R(-1, 1); y = o*.3; A_ = R(.02, .06); f = R(0, TAU); T([(x, (y+A_*math.sin(x*2.2+f))*(1 if x > -1.6 else .5), .4+.24*math.sqrt(1-o*o)+R(-.02, .03)) for x in np.linspace(-1.85, 1.85, 12)], R(.07, .11), pick(PEL, .05), cabello(), n=8)
def es_arma():   # apunta a +x: culata en -1.85, boca en 1.85
    PZ([(-1.85, -.2), (-1.8, -.24), (-1.15, -.13), (-.72, -.11), (-.72, .11), (-1.15, .13), (-1.8, .24), (-1.85, .2)], .3, .62, '#8a4a20', madera(), .06); PZ([(-1.9, -.22), (-1.78, -.22), (-1.78, .22), (-1.9, .22)], .3, .6, '#2a1710', cuerin(), .04)
    PZ([(-.78, -.16), (.12, -.17), (.2, -.12), (.2, .12), (.12, .17), (-.78, .16)], .3, .74, '#59606c', pavon(), .05); PZ([(-.42, .02), (-.02, .02), (-.02, .13), (-.42, .13)], .73, .76, '#1b1e24', pavon(), .01)   # caja de mecanismos y ventana de expulsión
    T([(.1, 0, .6), (1.85, 0, .6)], .105, '#4a515d', pavon(), n=20); T([(.1, 0, .42), (1.55, 0, .42)], .12, '#3a4049', pavon(), n=18); PZ([(.1, -.03), (1.78, -.03), (1.78, .03), (.1, .03)], .69, .75, '#23272e', pavon(), .01)   # cañón, depósito y cinta
    T([(1.74, 0, .6), (1.88, 0, .6)], .135, '#737c8a', pavon(), n=20); E(1.8, 0, .6+.13, .035, .035, .05, '#ffd76a', glow(1.2)); T([(1.44, 0, .5), (1.52, 0, .5)], .15, '#737c8a', pavon(), n=18)
    for i in range(4): cartucho(-.62+i*.17, -.24, .62, PI/2, .24, .07)   # portacartuchos en el costado
    PZ([(-.7, -.2), (.0, -.2), (.0, -.12), (-.7, -.12)], .42, .62, '#3b1c0e', cuerin(), .02)
def es_corredera(): T([(-.42, 0, .5), (.42, 0, .5)], .215, '#9c5a28', madera(), n=22); [T([(x, -.21, .5), (x, 0, .73), (x, .21, .5)], .03, '#5b2f12', madera(), n=8) for x in np.linspace(-.34, .34, 7)]
def es_cartucho(): cartucho(0, 0, .4, 0, 1.6, .38)
def es_cadera():
    E(-.05, 0, .3, .42, .56, .26, '#31507a', lona()); T([(-.38, -.36, .42), (-.05, -.6, .4), (.3, -.36, .42), (.4, 0, .44), (.3, .36, .42), (-.05, .6, .4), (-.38, .36, .42), (-.47, 0, .44), (-.38, -.36, .42)], .085, '#4b2110', cuerin()); E(.42, 0, .5, .07, .12, .09, '#e9b84a', laton())
    [(PZ([(x-.15, y-.12), (x+.15, y-.12), (x+.15, y+.12), (x-.15, y+.12)], .3, .52, '#6b3217', cuerin(), .04, ), E(x, y, .54, .04, .04, .03, '#e9b84a', laton())) for x, y in ((.05, -.62), (.05, .62), (-.34, -.5))]
def es_humo(): pass
ESC = [es_tronco, es_cabeza, es_brazo, lambda: es_ante(0), es_bota, es_coleta, es_arma, es_corredera, es_cartucho, es_cadera, lambda: es_ante(1), es_humo]

# ================================================================ MAGO
MO_, MO2, MO3 = '#5c24ae', '#7433d0', '#3d1779'; ORO = '#f2c14a'; CANAS = ['#cfd3de', '#e6e9f0', '#b4b9c8', '#f3f4f8']
def paño(): return mat('panoo', .82, noise=.14, nscale=5, bump=.35, bscale=50, ao=.8)
def oro_(): return mat('oroo', .3, metal=.85, noise=.08, nscale=6, ao=.6)
def estrella_(x, y, z, r, a=0): PZ([(x+math.cos(a+i*PI/5)*r*(1 if i % 2 == 0 else .42), y+math.sin(a+i*PI/5)*r*(1 if i % 2 == 0 else .42)) for i in range(10)], z, z+.05, ORO, oro_(), .01)
def ma_tronco():
    E(-.05, 0, .42, .48, .72, .36, MO3, paño()); E(-.06, 0, .54, .5, .78, .32, MO_, paño())
    for d in (-1, 1): E(-.06, d*.66, .62, .38, .34, .28, MO2, paño(), rot=d*.25); T([(-.42, d*.62, .68), (-.3, d*.96, .56), (.0, d*1.02, .56), (.26, d*.86, .6)], .05, ORO, oro_()); estrella_(-.08, d*.7, .88, .12, .3)
    T([(-.46, -.5, .72), (-.56, 0, .74), (-.46, .5, .72)], .05, ORO, oro_()); [T([(.0, d*.5, .84), (.28, d*.28, .78), (.42, d*.04, .66)], .07, ORO, oro_()) for d in (-1, 1)]
    E(.42, 0, .68, .12, .13, .09, ORO, oro_()); E(.44, 0, .75, .07, .08, .05, '#b18cff', glow(1.4)); [T([(-.44+i*.02, y, .78), (-.2, y*1.1, .87), (.1, y*1.05, .84)], .035, MO3, paño(), r1=.015) for i, y in enumerate((-.34, -.12, .12, .34))]
def ma_cabeza():
    E(.12, 0, .62, .56, .52, .42, '#eec19b', carne()); E(.72, 0, .66, .13, .12, .12, '#e39a7c', carne())
    for d in (-1, 1): E(.02, d*.54, .66, .12, .09, .14, '#eec19b', carne()); [T([(.1-k*.1, d*.5, .72), (.16-k*.12, d*.66, .62), (.06-k*.12, d*(.72+.02*k), .48)], .07, pick(CANAS, .03), cabello(), r1=.02) for k in range(4)]
    ojos_(.5, .2, .95, .135, .13, '#7c3aed', .1); [[T([(.42+k*.02, d*(.36+k*.03), 1.02), (.52+k*.015, d*.22, 1.12), (.6, d*.06, 1.05)], .045, pick(CANAS, .03), cabello(), r1=.02) for k in (0, 1)] for d in (-1, 1)]
    q = lathe([(.98*U, .0), (1.0*U, .05*U), (.9*U, .09*U), (.62*U, .16*U), (.52*U, .3*U)], 48); V = np.array(q[0]); X, Y = V[:, 0]/U, V[:, 1]/U; rr = np.hypot(X, Y); V[:, 2] += (.1*np.sin(np.arctan2(Y, X)*3+.6)+.05*np.sin(np.arctan2(Y, X)*5))*(rr/1.0)**3*U; V[:, 0] *= .92
    B(paño(), True).add(tr((V, q[1]), -.52*U, 0, .98*U, tilt=('Y', -.1)), MO_)
    T([(-.52+math.cos(a)*.9, math.sin(a)*.985, 1.02+.1*math.sin(a*3+.6)+.05*math.sin(a*5)+.09*math.cos(a)) for a in np.linspace(0, TAU, 49)], .045, ORO, oro_(), n=8)   # ribete del ala
    T([(-.5+math.cos(a)*.55, math.sin(a)*.58, 1.26) for a in np.linspace(0, TAU, 33)], .1, '#3a1680', paño()); T([(-.5+math.cos(a)*.6, math.sin(a)*.63, 1.27) for a in np.linspace(0, TAU, 33)], .035, ORO, oro_(), n=8)
    A = np.linspace(-1.1, 1.1, 15); [T([(.12+math.cos(a)*.1-.02, math.sin(a)*.13, 1.4) for a in A+PI], .035, ORO, oro_())]; E(-.5, 0, 1.3, .5, .53, .3, MO2, paño())
def ma_punta():   # cono del sombrero, caído hacia atrás: nace en 0 y acaba en -1,6
    P = [(.0, 0, .3), (-.35, .05, .62), (-.75, .02, .66), (-1.1, -.1, .5), (-1.42, .02, .42)]; q = cur(V3(P)); n = len(q); m = 22; V = []; F = []; q = np.array(q)
    for i in range(n): t = i/(n-1); R_ = (.5*(1-t)**.85+.06)*(1+.07*math.sin(t*19)); TT = q[min(n-1, i+1)]-q[max(0, i-1)]; TT /= np.linalg.norm(TT); u = np.cross(TT, [0, 0, 1.]); u /= np.linalg.norm(u); w = np.cross(TT, u); V += [q[i]+(u*math.cos(a)+w*math.sin(a))*R_*U for a in np.linspace(0, TAU, m, endpoint=False)]
    for k in range(n-1): F += [[k*m+i, (k+1)*m+i, (k+1)*m+(i+1) % m, k*m+(i+1) % m] for i in range(m)]
    B(paño(), True).add((np.array(V), F+[[i for i in range(m)]]), MO2); estrella_(-.36, .0, 1.1, .15, .2); estrella_(-.76, .1, .98, .09, .7); estrella_(-.62, -.16, .98, .07, .1); T([(-1.42, .02, .42), (-1.5, .06, .4)], .03, ORO, oro_()); E(-1.58, .08, .42, .12, .12, .12, ORO, oro_())
def ma_barba():   # barba larga y afilada: nace en 0 y cuelga hacia +x
    for i in range(30): o = R(-1, 1); y = o*.4; L_ = .95*(1-.45*abs(o))*R(.85, 1.1); T([(-.1, y, .42), (.25, y*.95, .5), (.55*L_+.1, y*.6+R(-.04, .04), .46), (L_+.05, y*.16+R(-.05, .05), .3)], .085, pick(CANAS, .03), cabello(), r1=.015, n=8)
    for d in (-1, 1): T([(.02, d*.04, .6), (.14, d*.26, .62), (.1, d*.5, .55), (-.06, d*.62, .52)], .1, CANAS[3], cabello(), r1=.02)   # bigote
def ma_brazo(): T([(-1.05, 0, .5), (0, 0, .52), (1.0, 0, .5)], .42, MO_, paño(), r1=.4); [T([(x, -.38, .52), (x+.08, 0, .92), (x+.02, .38, .52)], .04, MO3, paño()) for x in (-.4, .1, .6)]; E(1.0, 0, .5, .4, .4, .38, MO_, paño())
def ma_ante(m):
    q = lathe([(.36*U, 0), (.4*U, .5*U), (.5*U, 1.1*U), (.62*U, 1.45*U), (.58*U, 1.47*U), (.4*U, 1.2*U)], 28, False); B(paño(), True).add(tr(q, -1.05*U, 0, .5*U, tilt=('Y', PI/2)), MO_); E(-1.0, 0, .5, .38, .38, .36, MO_, paño())
    T([(.41, math.sin(a)*.6, .5+math.cos(a)*.6) for a in np.linspace(0, TAU, 25)], .06, ORO, oro_(), n=8); T([(.0, 0, .5), (.75, 0, .5)], .19, '#eec19b', carne()); (puño if m == 0 else palma)(.95, .5, '#eec19b', carne())
def ma_bota(): E(-.08, 0, .24, .42, .25, .22, MO3, cuerin()); E(.24, 0, .2, .3, .22, .16, '#4d2499', cuerin()); T([(.4, 0, .2), (.62, 0, .26), (.72, 0, .44)], .13, '#4d2499', cuerin(), r1=.04); E(.73, 0, .5, .07, .07, .07, ORO, oro_()); T([(-.34, -.2, .4), (-.42, 0, .44), (-.34, .2, .4)], .06, ORO, oro_())
def ma_paño():   # vuelo de la túnica: tira con pliegues, estrellas y cenefa
    X = np.linspace(-1.85, 1.85, 40); Y = np.linspace(-1, 1, 25); V = [(x*U, y*.46*U, (.36+.07*math.sin(y*9+x*.6)+.03*math.sin(x*3))*U) for x in X for y in Y]; m = len(Y); B(paño(), True).add((np.array(V), [[i*m+j, i*m+j+1, (i+1)*m+j+1, (i+1)*m+j] for i in range(39) for j in range(m-1)]), MO_)
    T([(1.78, y*.46, .4+.07*math.sin(y*9+1.07)) for y in Y], .07, ORO, oro_()); T([(1.6, y*.46, .4+.07*math.sin(y*9+1)) for y in Y], .025, ORO, oro_()); [estrella_(x, y, .44, r_, x) for x, y, r_ in ((.9, .14, .13), (.2, -.16, .1), (1.25, -.2, .08), (-.4, .18, .09), (.55, .3, .06))]
def ma_baculo():
    P = [(-1.85, 0, .5), (-1.2, .03, .52), (-.5, -.03, .5), (.2, .03, .52), (.8, -.02, .5), (1.2, 0, .5)]; T(P, .09, '#7a4a24', madera(), n=14); [T([(x, -.09, .5), (x+.06, 0, .62), (x+.12, .09, .5)], .03, '#4a2a12', madera(), n=8) for x in (-1.5, -.9, -.2, .4)]
    [T([(x, 0, .51), (x+.12, 0, .51)], .125, ORO, oro_(), n=16) for x in (-1.85, .92)]; T([(-.72, 0, .5), (-.3, 0, .5)], .115, '#3a1f4d', cuerin(), n=14)
    for d in (-1, 1): T([(1.05, d*.04, .5), (1.24, d*.26, .52), (1.52, d*.34, .54), (1.76, d*.22, .56), (1.84, d*.06, .6)], .09, '#8a5528', madera(), r1=.035, n=12); T([(1.2, d*.2, .52), (1.3, d*.42, .56), (1.24, d*.54, .6)], .05, '#8a5528', madera(), r1=.015)
def ma_orbe(): E(0, 0, .6, .8, .8, .8, '#a585ff', mat('orbeo', .08, noise=.35, nscale=1.6, ao=.1, coat=1, emit=.5)); [T([(math.cos(a+t*2.2)*(.68*(1-t)+.05), math.sin(a+t*2.2)*(.68*(1-t)+.05), .6+.8*math.sqrt(max(0, 1-(.85*(1-t))**2))) for t in np.linspace(0, 1, 9)], .05, '#efe6ff', glow(1.6), r1=.02, n=8) for a in (0, TAU/3, 2*TAU/3)]; E(-.28, -.3, 1.3, .16, .12, .06, '#ffffff', glow(2.5), rot=-.7)
def ma_falda(): E(-.1, 0, .26, .6, .72, .24, MO3, paño()); T([(-.1+math.cos(a)*.58, math.sin(a)*.7, .3) for a in np.linspace(0, TAU, 41)], .055, ORO, oro_(), n=8)
MAG = [ma_tronco, lambda: grupo(ma_cabeza, .3*U, 0), ma_brazo, lambda: ma_ante(0), ma_bota, ma_paño, ma_baculo, ma_orbe, ma_punta, ma_barba, lambda: ma_ante(1), ma_falda]

# ================================================================ CHEF
BL_, TEL = '#d9d4c9', '#b5ac9a'; ROJ = '#d2352c'; PCH = '#f1c19a'; BIG = ['#6b3d1e', '#824d28', '#53301a', '#94602f']
def tela_(): return mat('telao', .8, noise=.07, nscale=6, bump=.25, bscale=60, ao=.7)
def acero(): return mat('aceroo', .22, metal=.55, noise=.06, nscale=9, ao=.4, coat=.6)
def hierro(): return mat('hierroo', .42, metal=.5, noise=.18, nscale=8, bump=.2, bscale=50, ao=.6)
def ch_tronco():   # chaquetilla cruzada, barriga y pañuelo
    E(.02, 0, .44, .56, .76, .38, BL_, tela_()); E(.16, 0, .54, .44, .52, .3, BL_, tela_())
    for d in (-1, 1):
        E(-.06, d*.7, .58, .32, .28, .28, BL_, tela_(), rot=d*.2); T([(-.3, d*.56, .8), (-.05, d*.52, .9), (.24, d*.5, .8)], .03, TEL, tela_()); [T([(-.2+k*.07, d*.86, .76), (-.08+k*.07, d*.74, .88), (-.0+k*.07, d*.62, .88)], .025, '#2f4a7a', tela_()) for k in (0, 1)]   # galones
        for x, y in ((.3, .2), (.44, .19), (.55, .17)): E(x, d*y, .86-.36*(x-.3), .052, .052, .035, '#f0b83c', laton(), n=12)
    T([(.12, .05, .9), (.4, .05, .84), (.6, .04, .66)], .024, TEL, tela_()); T([(-.42, -.4, .74), (-.52, 0, .74), (-.42, .4, .74)], .024, TEL, tela_())
    T([(-.3+math.cos(a)*.4, math.sin(a)*.42, .86) for a in np.linspace(0, TAU, 25)], .1, ROJ, tela_(), n=12); E(-.72, 0, .82, .11, .13, .1, '#b02620', tela_())   # pañuelo anudado atrás
def ch_cabeza():
    E(.0, 0, .74, .58, .57, .48, PCH, carne()); E(-.2, 0, .76, .46, .56, .44, BIG[0], cabello()); [T([(-.5, d*.2, .9), (-.3, d*.5, .84), (.0, d*.58, .72)], .09, pick(BIG, .03), cabello(), r1=.05) for d in (-1, 1)]
    E(.62, 0, .78, .15, .15, .14, '#eb9d78', carne()); [(E(.36, d*.42, .86, .17, .13, .09, '#ee9a7c', carne()), E(-.02, d*.6, .74, .12, .09, .14, PCH, carne())) for d in (-1, 1)]
    ojos_(.44, .2, 1.03, .13, .125, '#5b3a1c', .1); [T([(.3, d*.38, 1.08), (.4, d*.23, 1.18), (.44, d*.08, 1.12)], .055, BIG[0], cabello(), r1=.03) for d in (-1, 1)]
    for d in (-1, 1):   # bigotazo de guías rizadas
        [T([(.7, d*.02, .82+k*.03), (.82-k*.03, d*.14, .86+k*.03), (.79-k*.04, d*.32, .84+k*.02), (.68-k*.02, d*.46, .86), (.6, d*.56, .92), (.66, d*.64, .96)], .1-k*.02, BIG[k], cabello(), r1=.022, n=12) for k in range(3)]
    T([(-.34+math.cos(a)*.5, math.sin(a)*.54, 1.12) for a in np.linspace(0, TAU, 33)], .1, BL_, tela_(), n=12); T([(-.34+math.cos(a)*.59, math.sin(a)*.63, 1.1) for a in np.linspace(0, TAU, 33)], .022, TEL, tela_(), n=8)   # cinta del gorro
def ch_gorro():   # copa abullonada con frunces, mirada desde arriba
    m, n = 144, 26; V = []; F = []
    for i in range(n):
        t = i/(n-1); ang = t*2.15
        for j in range(m): a = TAU*j/m; pl = abs(math.sin(a*5.5+.35*math.sin(a*2)))**.7; k = min(1, t*1.6); r_ = 1.24*math.sin(min(ang, 1.72))*(1-.16*max(0, t-.8)/.2)*(1-.15*k*(1-pl)); z = .62+.5*math.cos(ang)*(1+.05*math.sin(a*3+1))-.42*k*(1-pl)*(1-.4*t)-.16*math.exp(-(t/.1)**2); V.append((r_*math.cos(a)*U, r_*math.sin(a)*U, z*U))
    for i in range(n-1): F += [[i*m+j, (i+1)*m+j, (i+1)*m+(j+1) % m, i*m+(j+1) % m] for j in range(m)]
    B(tela_(), True).add((np.array(V), F), '#d9d2c4'); E(0, 0, .98, .13, .13, .07, '#c9c0ae', tela_())
def ch_brazo(): E(-1.0, 0, .5, .42, .42, .4, BL_, tela_()); T([(-1.05, 0, .5), (0, 0, .52), (1.0, 0, .5)], .42, BL_, tela_(), r1=.38); [T([(x, -.36, .54), (x+.08, 0, .92), (x+.03, .36, .54)], .028, TEL, tela_()) for x in (-.5, 0, .5)]; E(1.0, 0, .5, .38, .38, .36, BL_, tela_())
def ch_ante(m):
    E(-1.0, 0, .5, .37, .37, .35, BL_, tela_()); T([(-1.0, 0, .5), (-.1, 0, .51)], .37, BL_, tela_(), r1=.35); T([(-.18, 0, .51), (.12, 0, .51)], .42, BL_, tela_(), n=20); T([(-.2, 0, .51), (-.15, 0, .51)], .435, '#2f4a7a', tela_(), n=20)   # puño vuelto con vivo azul
    T([(.0, 0, .5), (.8, 0, .5)], .27, PCH, carne(), r1=.22); (puño if m == 0 else palma)(.94, .52, PCH, carne(), 1.04)
def ch_bota(): E(-.04, 0, .24, .44, .26, .22, '#23262e', gloss()); E(.28, 0, .22, .32, .27, .19, '#343945', gloss()); T([(-.05, -.26, .34), (.0, 0, .46), (-.05, .26, .34)], .05, '#555c6b', gloss())
def ch_lazo():   # puntas del pañuelo: tira
    X = np.linspace(-1.85, 1.85, 30); Y = np.linspace(-1, 1, 15); w = lambda x: .5-.1*math.cos(x*1.7); V = [(x*U, y*w(x)*U, (.36+.08*math.cos(y*4+x))*U) for x in X for y in Y]; m = len(Y); B(tela_(), True).add((np.array(V), [[i*m+j, i*m+j+1, (i+1)*m+j+1, (i+1)*m+j] for i in range(29) for j in range(m-1)]), ROJ)
    [E(x, y, .45, .08, .08, .02, '#fff3e6', tela_(), n=10) for x in (-1.3, -.7, -.1, .5, 1.1, 1.6) for y in ((-.22, .2) if int(x*10) % 2 else (0,))]
def ch_cuchillo():   # cebollero: mango en -1,85, punta en 1,85
    H_ = [(-.52, -.26), (.6, -.27), (1.3, -.2), (1.86, .06), (1.3, .3), (.6, .42), (-.1, .44), (-.52, .42)]; PZ(H_, .44, .54, '#dfe7ef', acero(), .015); PZ([(-.46, .27), (.6, .27), (1.25, .18), (1.8, .06), (1.3, .29), (.6, .41), (-.1, .43), (-.46, .41)], .535, .56, '#ffffff', acero(), .008)
    PZ([(-.68, -.2), (-.5, -.26), (-.5, .42), (-.68, .16)], .38, .62, '#b9c3cf', acero(), .03); PZ([(-1.85, -.12), (-1.72, -.2), (-1.2, -.17), (-.66, -.2), (-.66, .16), (-1.2, .15), (-1.6, .24), (-1.85, .2)], .34, .64, '#3b2313', madera(), .06); [E(x, -.01, .65, .06, .06, .03, '#f0c862', laton(), n=12) for x in (-1.6, -1.25, -.9)]
def ch_sarten():   # centro del plato en x = 1, mango hasta -1,85
    q = lathe([(.01, .36*U), (.66*U, .36*U), (.74*U, .4*U), (.86*U, .66*U), (.92*U, .68*U), (.92*U, .62*U), (.8*U, .3*U), (.01, .28*U)], 56); B(hierro(), True).add(tr(q, .96*U, 0, 0), '#3c424d'); T([(.96+math.cos(a)*.89, math.sin(a)*.89, .68) for a in np.linspace(0, TAU, 57)], .045, '#8b95a5', acero(), n=8)
    E(.96, 0, .372, .62, .62, .012, '#535b69', hierro(), n=40); E(.7, -.3, .4, .26, .1, .01, '#aeb9c8', glow(.35), rot=-.8)
    PZ([(-.35, -.1), (.12, -.15), (.12, .15), (-.35, .1)], .5, .66, '#59616e', hierro(), .03); [E(-.0, y, .67, .045, .045, .03, '#c4ccd8', acero(), n=10) for y in (-.07, .07)]; T([(-1.8, 0, .56), (-1.1, 0, .6), (-.3, 0, .58)], .15, '#8a4c22', madera(), r1=.12, n=16); T([(-1.86, 0, .56), (-1.7, 0, .57)], .165, '#59616e', hierro(), n=16); E(-1.72, 0, .73, .06, .06, .02, '#15171b', hierro(), n=12)
def ch_cadera():
    E(-.05, 0, .28, .46, .62, .26, '#b4bccb', tela_()); [T([(-.05+.45*math.cos(q)*math.sqrt(1-(y/.63)**2), y, .28+.265*math.sin(q)*math.sqrt(1-(y/.63)**2)) for q in np.linspace(.25, 2.9, 9)], .018, '#5b6a8c', tela_()) for y in np.linspace(-.48, .48, 7)]; T([(-.34, -.44, .46), (-.46, 0, .5), (-.34, .44, .46)], .07, '#e2dccf', tela_())
    for d in (-1, 1): T([(-.46, 0, .52), (-.66, d*.24, .54), (-.6, d*.36, .5), (-.46, d*.06, .5)], .06, '#e2dccf', tela_()); T([(-.48, 0, .5), (-.72, d*.12, .42), (-.86, d*.2, .36)], .055, '#e2dccf', tela_(), r1=.04)   # lazo del delantal
def ch_tarta():
    q = lathe([(.01, .2*U), (1.2*U, .2*U), (1.42*U, .5*U), (1.5*U, .62*U), (1.3*U, .7*U), (.01, .66*U)], 56); B(tela_(), True).add(tr(q, 0, 0, 0), '#d98a35'); [E(math.cos(a)*1.44, math.sin(a)*1.44, .64, .17, .14, .13, pick(['#e39a45', '#c9772a', '#eeb061'], .03), tela_(), rot=a, n=12) for a in np.linspace(0, TAU, 23)[:-1]]
    E(0, 0, .66, 1.28, 1.28, .3, '#fff6e4', gloss()); [[E(math.cos(a)*R_*(1), math.sin(a)*R_, .9+k*.09, .24-k*.07, .24-k*.07, .1, '#fffdf7', gloss(), n=14) for k in range(3)] for R_, N in ((.98, 8), ) for a in np.linspace(0, TAU, N+1)[:-1]]
    for a, R_ in [(b+.39, .56) for b in np.linspace(0, TAU, 6)[:-1]]+[(0, 0)]: x, y = math.cos(a)*R_, math.sin(a)*R_; E(x, y, 1.02, .2, .17, .2, '#e0242f', gloss(), rot=a); [E(x+math.cos(q)*.09, y+math.sin(q)*.09, 1.21, .1, .04, .03, '#4c9b2e', cuerin(), rot=q, n=8) for q in (0, 1.6, 3.1, 4.7)]
CHE = [ch_tronco, ch_cabeza, ch_brazo, lambda: ch_ante(0), ch_bota, ch_lazo, ch_cuchillo, ch_sarten, ch_gorro, ch_cadera, lambda: ch_ante(1), ch_tarta]

# ================================================================ GÓLEM (mismas rocas, musgo y cristales que coloso.py)
def _co():
    import coloso; return coloso
def go_luz(P, r=.2, k=1.1): T(P, r, '#12a392', glow(k), n=10)   # la grieta encendida entre roca y roca
def go_tronco():
    C = _co(); E(-.1, 0, .44, .58, .66, .3, '#17a893', glow(1))
    for x, y, z, r in ((-.6, 0, .6, .4), (-.46, -.42, .62, .4), (-.46, .42, .62, .4), (-.06, -.46, .7, .4), (-.06, .46, .7, .4), (.3, -.26, .56, .36), (.3, .26, .56, .36), (-.16, 0, .82, .46)): C.peña(x, y, z, r, rot=R(0, 6))
    C.musgo(-.42, .4, 1.0, .2, 26); C.musgo(-.08, -.5, 1.08, .16, 18)
    for x, y, L, r, a, i in ((-.72, -.2, .66, .13, PI+.3, .95), (-.7, .22, .54, .11, PI-.35, 1.0), (-.84, .02, .46, .1, PI, 1.15), (-.54, .46, .38, .09, 2.3, .8), (-.52, -.5, .36, .09, -2.3, .8)): C.aguja(x, y, .82, L, r, a, i)
def go_brazo():
    C = _co(); go_luz([(-.74, 0, .46), (.76, 0, .46)], .27); C.peña(-.72, .02, .56, .46, .8, .16, rot=1.2); C.peña(.0, -.03, .6, .5, .84, .16, '#9a948a', 2.4); C.peña(.72, .03, .56, .44, .8, .16, rot=.4); T([(-.18, -.2, 1.0), (.02, .02, 1.04), (.2, -.1, 1.0)], .035, C.TQ, glow(4), n=7)
def go_ante(m):
    C = _co(); go_luz([(-1.0, 0, .46), (.7, 0, .46)], .32); C.peña(-.72, 0, .58, .5, .84, .16, rot=2); C.peña(-.12, .02, .66, .6, .84, .14, '#8b857c', .7); C.peña(-.1, .42, .5, .26, .8, .2, rot=1); C.peña(-.2, -.42, .5, .28, .8, .2, rot=3); C.musgo(-.34, -.16, 1.12, .2, 22)
    T([(-.2, .16, 1.14), (.06, .02, 1.16), (.2, .2, 1.1)], .036, C.TQ, glow(4), n=7)
    if m == 0:
        C.peña(.74, 0, .6, .5, .84, .14, '#8b857c', .6); [C.peña(1.18, y, .62, r, .95, .14, c, y*9) for y, r, c in ((-.4, .22, '#a09a90'), (-.13, .25, '#aaa49a'), (.15, .25, '#a09a90'), (.42, .21, '#948e84'))]; C.peña(.8, .5, .56, .24, .8, .18, '#7d776f', 1); T([(.52, -.16, 1.0), (.7, .04, 1.06), (.88, -.06, 1.02)], .036, C.TQ, glow(4), n=7)
    else:
        C.peña(.7, 0, .52, .5, .7, .14, '#8b857c', .6); E(.86, 0, .8, .2, .2, .04, '#22c8b4', glow(1.4))
        for y, a in ((-.36, -.3), (0, 0), (.36, .26)): C.peña(1.12, y*1.05, .54, .22, .8, .14, '#a09a90', a); C.peña(1.12+math.cos(a)*.36, y*1.05+math.sin(a)*.36, .5, .18, .8, .14, '#aaa49a', a+1)
        C.peña(.72, .56, .5, .22, .8, .16, '#948e84', 1); C.peña(1.0, .74, .48, .17, .8, .16, '#a09a90', 2)
def go_pie(): C = _co(); C.peña(-.12, 0, .3, .4, .8, .16, rot=.4); C.peña(.22, 0, .28, .4, .7, .14, '#8f897f', 1.4); [C.peña(.52, y, .22, .16, .8, .14, '#a09a90', y*7) for y in (-.22, 0, .22)]
def go_hombro(): C = _co(); E(0, 0, .5, .4, .4, .2, '#17a893', glow(1)); C.peña(0, 0, .66, .5, .86, .14, '#938d84', .6); C.peña(-.28, .26, .56, .3, .8, .18, rot=1); C.peña(.3, .16, .54, .28, .8, .18, rot=2); C.musgo(-.1, .05, 1.12, .24, 30); C.aguja(-.3, .1, .9, .4, .09, 2.4, .7)
def go_cadera(): C = _co(); E(0, 0, .3, .46, .56, .2, '#17a893', glow(1)); [C.peña(x, y, .34, r, .7, .16, rot=x*9+y) for x, y, r in ((-.3, -.36, .34), (-.3, .36, .34), (.22, -.32, .34), (.22, .32, .34), (.0, 0, .4))]
def go_penasco():   # el pedazo de suelo que arranca, con tierra y raíces por debajo
    C = _co(); [C.peña(x, y, z, r, .9, .2, c, x*5) for x, y, z, r, c in ((-.5, -.3, .7, .95, '#8b857c'), (.5, .2, .66, 1.0, '#7d776f'), (.05, .7, .6, .75, '#948e84'), (.3, -.75, .6, .7, '#746e67'), (0, 0, 1.0, .95, '#a09a90'), (-.9, .4, .5, .6, '#6f6a63'))]
    [E(math.cos(a)*1.3*R(.8, 1.1), math.sin(a)*1.25*R(.8, 1.1), R(.15, .35), R(.14, .26), R(.12, .2), .14, pick(['#6b4a2c', '#80593a', '#523720'], .05), tela_(), rot=a) for a in np.linspace(0, TAU, 19)]; C.musgo(-.5, -.35, 1.5, .4, 50); C.musgo(.55, .3, 1.42, .26, 26); T([(-.2, .1, 1.84), (.1, .3, 1.82), (.2, .62, 1.6)], .05, C.TQ, glow(4), n=7)
def go_nucleo():   # el corazón: solo se ve cuando el cuerpo se abre
    E(0, 0, .7, .6, .6, .6, '#5ff5e2', glow(1.7)); C = _co(); [C.aguja(math.cos(a)*.35, math.sin(a)*.35, .6, R(.7, 1.05), .26, a, 1.25) for a in np.linspace(0, TAU, 8)[:-1]]; C.aguja(0, 0, .9, .5, .4, 0, .1)
def go_lasca(k): C = _co(); [C.peña(R(-.5, .5), R(-.5, .5), .5, R(.6, 1.0), .8, .24, rot=R(0, 6)) for _ in range(2+k)]; T([(-.4, -.2, 1.15), (0, .1, 1.25), (.35, -.1, 1.15)], .07, C.TQ, glow(4), n=7)
GOL = [go_tronco, lambda: _co().cabeza(), go_brazo, lambda: go_ante(0), go_pie, lambda: go_lasca(0), go_penasco, go_hombro, go_nucleo, go_cadera, lambda: go_ante(1), lambda: go_lasca(1)]

# ================================================================ ROCKERA
CUE, CUL, CUH = '#343a55', '#4d5678', '#1d2134'; CRE = ['#ff4fa8', '#f02c8c', '#ff7cc0', '#d11a74', '#ff62b2']; TRA = ['#22c55e', '#ef4444', '#facc15', '#3b82f6', '#f97316']
def charol(): return mat('charolo', .3, noise=.16, nscale=6, bump=.25, bscale=30, ao=.7, coat=.45)
def pincho(x, y, z, a, L=.2, r=.07, inc=0): T([(x, y, z), (x+math.cos(a)*L, y+math.sin(a)*L, z+inc)], r, '#e6edf6', acero(), r1=.008, n=10)
def rk_tronco():   # chupa abierta con solapas, tachuelas y correa de la guitarra
    E(.06, 0, .46, .44, .5, .34, '#ff5fae', tela_()); E(-.06, 0, .5, .44, .66, .34, CUE, charol()); E(.3, 0, .58, .2, .22, .2, '#ff5fae', tela_())
    T([(.42, -.13, .66), (.3, -.02, .8), (.44, .1, .66)], .03, '#fff', tela_())   # rayo de la camiseta
    for d in (-1, 1):
        E(-.05, d*.7, .58, .32, .28, .3, CUE, charol()); PZ([(-.02, d*.3), (.2, d*.5), (.44, d*.42), (.36, d*.2), (.1, d*.16)], .66, .82, CUL, charol(), .04); T([(.02, d*.17, .82), (.34, d*.2, .8), (.44, d*.4, .74)], .02, '#cfd8e6', acero())
        for k in range(4): a = d*(.55+.42*k); pincho(-.06+math.cos(a)*.2, d*.72+math.sin(a)*.12, .82, a, .2, .062, .06)
        [E(-.3+k*.1, d*(.42+.03*k), .84, .032, .032, .03, '#e6edf6', acero(), n=10) for k in range(4)]
    E(-.38, 0, .6, .26, .46, .26, CUE, charol()); T([(-.26+math.cos(a)*.26, math.sin(a)*.36, .84) for a in np.linspace(1.6, 4.68, 20)], .1, CUL, charol()); [E(-.26+math.cos(a)*.26, math.sin(a)*.36, .945, .026, .03, .03, '#e6edf6', acero(), n=8) for a in np.linspace(1.9, 4.4, 8)]
    PZ([(-.7, -.04), (-.42, -.24), (-.5, .0), (-.3, -.02), (-.62, .28), (-.54, .04)], .86, .9, CRE[0], glow(.7), .01)   # rayo rosa en la espalda
    T([(.36, .5, .74), (.05, .1, .9), (-.36, -.4, .82), (-.42, -.6, .66)], .062, '#f4f1ea', cuerin()); [E(.28-.13*i, .4-.165*i, .87+.02*i, .04, .04, .02, '#22252f', cuerin(), n=8) for i in range(5)]   # correa
def rk_cabeza():
    E(.04, 0, .74, .56, .55, .5, TZR, carne()); E(-.14, 0, .77, .5, .57, .49, '#4a3a52', cabello()); E(.66, 0, .74, .08, .07, .07, '#e5a283', carne())
    for d in (-1, 1):
        E(.02, d*.57, .72, .12, .08, .13, TZR, carne()); [E(.0-k*.07, d*.64, .78-k*.01, .036, .036, .036, '#e6edf6', acero(), n=10) for k in range(3)]; E(.44, d*.38, .86, .12, .1, .06, '#f39c8f', carne())
        P = [(.45+math.cos(a+d*.16)*(.225 if i % 2 == 0 else .105), d*.23+math.sin(a+d*.16)*(.225 if i % 2 == 0 else .105)) for i, a in enumerate(np.linspace(0, TAU, 11)[:-1])]
        PZ(P, 1.02, 1.09, '#7d1049', gloss(), .03); PZ([(.45+(x-.45)*.8, d*.23+(y-d*.23)*.8) for x, y in P], 1.09, 1.12, '#ff63b4', glow(.6), .015); E(.4, d*.23-.05, 1.125, .06, .035, .01, '#ffffff', glow(1.6), rot=.6)
        T([(-.05, d*.56, .8), (.25, d*.5, .98), (.42, d*.36, 1.04)], .022, '#7d1049', gloss())
    T([(.5, -.1, 1.1), (.53, 0, 1.12), (.5, .1, 1.1)], .03, '#7d1049', gloss()); T([(.64, -.12, .58), (.7, 0, .57), (.64, .12, .58)], .055, '#d11a5c', gloss())
def rk_cresta():   # cresta: nace en la frente (x = 1,1) y cae hacia atrás (-1,7)
    for k in range(3):
        for i in range(15):
            t = i/14; x = 1.0-1.75*t; L = (.55+.75*math.sin(PI*min(1, .2+t*.9)))*(1-.1*abs(k-1)); y = (k-1)*.24+R(-.05, .05); a = -.45-.5*t
            mecha([(x, y*.5, .5), (x-.12*L, y*1.1, .8+.32*L), (x-.4*L, y*1.7+R(-.06, .06), .98+.38*L), (x-.8*L-.1*t, y*2.3+R(-.14, .14), .85+.22*L)], .21-.03*abs(k-1), CRE, k=.04)
    for i in range(7): x = .9-.27*i; mecha([(x, 0, 1.1), (x-.25, R(-.04, .04), 1.42), (x-.75, R(-.08, .08), 1.35)], .1, ['#ffa3d4', '#ff86c6'], k=.03)
def rk_brazo():
    E(-1.0, 0, .5, .42, .42, .4, CUE, charol()); T([(-1.05, 0, .5), (0, 0, .52), (1.0, 0, .5)], .41, CUE, charol(), r1=.36); [T([(x, -.37, .52), (x+.07, 0, .92), (x+.02, .37, .52)], .035, CUL, charol()) for x in (-.55, -.2, .55, .8)]; E(1.0, 0, .5, .36, .36, .35, CUE, charol())
    T([(.12, -.4, .5), (.14, 0, .94), (.12, .4, .5)], .075, CRE[1], tela_(), n=12)   # banda rosa
def rk_ante(m):
    E(-1.0, 0, .5, .35, .35, .34, CUE, charol()); T([(-1.0, 0, .5), (-.3, 0, .51)], .35, CUE, charol(), r1=.33); T([(-.34, 0, .51), (-.2, 0, .51)], .38, CUL, charol(), n=20); T([(-.2, 0, .5), (.8, 0, .5)], .25, TZR, carne(), r1=.2)
    T([(.12, 0, .5), (.46, 0, .5)], .3, CUH, charol(), n=20); [pincho(.29, .28*math.cos(a), .5+.28*math.sin(a), PI/2 if math.cos(a) > .3 else -PI/2 if math.cos(a) < -.3 else 0, .02 if abs(math.cos(a)) < .3 else .14, .075, .12*math.sin(a)) for a in (.35, .95, PI/2, 2.2, 2.8)]
    if m == 0: puño(.94, .52, TZR, carne(), 1.0)
    elif m == 1: palma(.92, .52, TZR, carne(), 1.0); PZ([(1.34, -.13), (1.62, .0), (1.34, .13)], .62, .68, '#fff36b', glow(.8), .02)   # mano de rasgueo, con la púa
    else:   # cuernos
        E(.94, 0, .52, .38, .4, .25, TZR, carne()); [T([(1.0, y, .6), (1.3, y*1.12, .66), (1.62, y*1.22, .62)], .115, TZR, carne(), r1=.085) for y in (-.3, .3)]; [T([(1.0, y, .7), (1.24, y, .68), (1.3, y, .5)], .115, TZR, carne(), r1=.1) for y in (-.1, .1)]; T([(.8, .36, .62), (1.05, .2, .82), (1.2, -.06, .82)], .11, TZR, carne(), r1=.09); [E(1.63, y*1.22, .63, .05, .06, .05, CRE[1], gloss(), n=10) for y in (-.3, .3)]
def rk_bota():
    E(-.06, 0, .26, .46, .28, .26, CUE, charol()); E(.3, 0, .22, .34, .28, .2, CUL, charol()); T([(.02, -.27, .3), (.06, 0, .5), (.02, .27, .3)], .045, '#e6edf6', acero()); T([(-.24, -.27, .34), (-.2, 0, .54), (-.24, .27, .34)], .045, '#e6edf6', acero()); [T([(.16+k*.09, -.1, .42-k*.03), (.2+k*.09, .1, .42-k*.03)], .022, CRE[1], tela_()) for k in range(3)]
def rk_cola():   # camisa de cuadros anudada a la cintura: tira
    X = np.linspace(-1.85, 1.85, 40); Y = np.linspace(-1, 1, 17); m = len(Y); w = lambda x: .62-.06*math.cos(x*2.1); P_ = lambda x, y: (x*U, y*w(x)*U, (.36+.09*math.cos(y*5+x))*U)
    for (cx, cy), col in (((0, 0), '#d11a5c'), ((1, 0), '#8d1144'), ((0, 1), '#8d1144'), ((1, 1), '#3a1230')):
        V = []; F = []
        for i in range(39):
            for j in range(16):
                if (i//3) % 2 == cx and (j//4) % 2 == cy: n = len(V); V += [P_(X[i], Y[j]), P_(X[i], Y[j+1]), P_(X[i+1], Y[j+1]), P_(X[i+1], Y[j])]; F.append([n, n+1, n+2, n+3])
        B(tela_(), True).add((np.array(V), F), col)
def suave(P, n=2):   # redondea un contorno
    for _ in range(n): P = [q for i in range(len(P)) for q in ((P[i][0]*.75+P[(i+1) % len(P)][0]*.25, P[i][1]*.75+P[(i+1) % len(P)][1]*.25), (P[i][0]*.25+P[(i+1) % len(P)][0]*.75, P[i][1]*.25+P[(i+1) % len(P)][1]*.75))]
    return P
def rk_guitarra():   # cuerpo con cuernos en -1,85…-0,35, mástil hacia +x, clavijero en 1,85
    P = [(-.36, -.2), (-.18, -.5), (-.08, -.78), (-.34, -.76), (-.62, -.56), (-.9, -.6), (-1.24, -.86), (-1.62, -.8), (-1.85, -.44), (-1.87, .0), (-1.8, .42), (-1.54, .8), (-1.18, .84), (-.86, .6), (-.6, .58), (-.38, .8), (-.12, .74), (-.24, .46), (-.36, .2)]
    P = suave(P); PZ(P, .3, .52, '#8f0f3a', gloss(), .08); PZ([(x*.93-.07, y*.92) for x, y in P], .5, .58, '#f0265f', gloss(), .05); PZ(suave([(-.44, .1), (-.42, .6), (-.66, .4), (-.92, .44), (-1.2, .7), (-1.5, .6), (-1.36, .1)]), .58, .61, '#fff4f0', marfil(), .015)
    for x in (-.62, -.88, -1.14): PZ([(x-.075, -.24), (x+.075, -.24), (x+.075, .24), (x-.075, .24)], .6, .67, '#22252f', gloss(), .02); [E(x, y, .68, .025, .025, .012, '#e6edf6', acero(), n=8) for y in (-.17, -.06, .06, .17)]
    PZ([(-1.5, -.26), (-1.34, -.26), (-1.34, .26), (-1.5, .26)], .6, .7, '#dfe6ef', acero(), .02); [E(x, y, .66, .075, .075, .05, '#ffd24a', laton(), n=14) for x, y in ((-1.34, .5), (-1.12, .54))]; T([(-1.44, .3, .7), (-1.2, .42, .78), (-.98, .4, .74)], .022, '#e6edf6', acero())
    PZ([(-.46, -.155), (1.3, -.125), (1.3, .125), (-.46, .155)], .5, .64, '#5a3214', madera(), .03); PZ([(-.44, -.14), (1.3, -.112), (1.3, .112), (-.44, .14)], .64, .67, '#2e1a0e', madera(), .01)
    for i in range(9): x = -.28+i*.185; T([(x, -.12, .68), (x, .12, .68)], .014, '#e6edf6', acero(), n=6)
    [PZ([(x-.05, -.075), (x+.05, -.075), (x+.05, .075), (x-.05, .075)], .67, .69, TRA[i], glow(.7), .01) for i, x in enumerate((-.0, .28, .55, .83, 1.1))]
    PZ([(1.28, -.12), (1.42, -.24), (1.8, -.3), (1.9, -.16), (1.72, .02), (1.62, .2), (1.36, .2), (1.28, .12)], .46, .62, '#f0265f', gloss(), .04); [(T([(1.42+i*.15, -.26, .54), (1.42+i*.15, -.42, .54)], .025, '#e6edf6', acero(), n=6), E(1.42+i*.15, -.45, .54, .055, .045, .045, '#fff4f0', marfil(), n=10)) for i in range(3)]
    [T([(-1.42, y, .73), (1.3, y*.8, .71)], .011, '#fff', acero(), n=6) for y in (-.1, -.05, 0, .05, .1)]
def rk_cadera():
    E(-.05, 0, .28, .44, .56, .25, '#3b4a78', tela_()); [E(-.05+R(-.3, .3), R(-.45, .45), .5, R(.05, .1), R(.03, .05), .02, '#7f93c4', tela_(), rot=R(0, 3)) for _ in range(9)]; T([(-.05+math.cos(a)*.42, math.sin(a)*.54, .42) for a in np.linspace(0, TAU, 37)], .06, CUH, charol(), n=10); [E(-.05+math.cos(a)*.45, math.sin(a)*.57, .47, .035, .035, .03, '#e6edf6', acero(), n=8) for a in np.linspace(0, TAU, 19)[:-1]]
    T([(-.36, .32, .46), (-.5, .52, .4), (-.3, .68, .36), (-.02, .6, .42)], .026, '#dfe6ef', acero())   # cadena
def rk_pedal():   # pedal de efectos que pisa al llamar al amplificador
    PZ([(-1.5, -1.0), (1.5, -1.0), (1.5, 1.0), (-1.5, 1.0)], .1, .56, '#e0248a', gloss(), .14); PZ([(-1.2, -.8), (.1, -.8), (.1, .8), (-1.2, .8)], .56, .76, '#2a2e3e', hierro(), .08); [T([(x, -.6, .78), (x, .6, .78)], .06, '#59616e', hierro(), n=8) for x in (-.9, -.55, -.2)]
    [E(.8, y, .66, .22, .22, .18, '#f4f6fa', acero(), n=18) for y in (-.5, .0, .5)]; [T([(.8, y, .86), (.95, y+.04, .86)], .03, '#22252f', hierro(), n=6) for y in (-.5, 0, .5)]; E(1.26, 0, .62, .11, .11, .09, '#ff3a4a', glow(2.2))
TZR = '#f6cdb0'
ROC = [rk_tronco, rk_cabeza, rk_brazo, lambda: rk_ante(0), rk_bota, rk_cola, rk_guitarra, rk_cresta, rk_pedal, rk_cadera, lambda: rk_ante(1), lambda: rk_ante(2)]

# ================================================================ MÉDICO
BA, BAS = '#c9d1dc', '#93a1b4'; GUA = '#d8372f'; TZM = '#f2c4a0'; PEM = ['#6b4c35', '#836044', '#573c2a', '#98724e']
def me_tronco():   # bata con solapas, corbata y la mochila de la pistola de curación
    E(.02, 0, .46, .46, .66, .36, BA, tela_()); E(.2, 0, .56, .3, .34, .26, '#f4f7fa', tela_()); T([(.24, 0, .84), (.44, 0, .74), (.52, 0, .56)], .075, GUA, tela_(), r1=.1); E(.2, 0, .86, .08, .08, .06, '#b0221e', tela_())
    for d in (-1, 1): E(-.04, d*.7, .58, .32, .28, .28, BA, tela_(), rot=d*.2); PZ([(.02, d*.12), (.06, d*.4), (.32, d*.46), (.5, d*.26), (.3, d*.1)], .7, .82, '#eef2f7', tela_(), .04); T([(.05, d*.4, .84), (.32, d*.46, .82), (.5, d*.26, .74)], .02, BAS, tela_()); T([(.0, d*.5, .88), (-.3, d*.46, .84)], .055, '#6b4a30', cuerin())   # tirantes de la mochila
    PZ([(-.3, -.46), (-.3, .46), (-.86, .4), (-.86, -.4)], .4, .96, '#c9d2dd', hierro(), .1); PZ([(-.38, -.38), (-.38, .38), (-.8, .33), (-.8, -.33)], .96, 1.0, '#8794a6', hierro(), .05)
    E(-.59, 0, 1.0, .2, .2, .03, '#f7f9fc', gloss(), n=30); PZ([(-.74, -.05), (-.44, -.05), (-.44, .05), (-.74, .05)], 1.03, 1.06, GUA, gloss(), .01); PZ([(-.64, -.15), (-.54, -.15), (-.54, .15), (-.64, .15)], 1.03, 1.055, GUA, gloss(), .01)   # cruz
    for d in (-1, 1): T([(-.78, d*.32, .9), (-.42, d*.32, .92)], .1, '#8f1d1a', gloss(), n=16); T([(-.7, d*.32, .98), (-.5, d*.32, .99)], .045, '#ff6a5c', glow(1.6), n=10); [T([(x, d*.32-.1, .9), (x, d*.32, 1.02), (x, d*.32+.1, .9)], .025, '#eef2f7', acero(), n=8) for x in (-.74, -.46)]
def me_cabeza():
    E(.06, 0, .74, .57, .54, .5, TZM, carne()); E(-.16, 0, .77, .5, .57, .49, PEM[0], cabello()); E(.68, 0, .74, .1, .085, .09, '#e2a581', carne())
    for i in range(26):   # peinado hacia atrás, con ondas que se cruzan
        y = -.52+1.04*i/25; k = math.sqrt(max(0, 1-(y/.6)**2)); q, w = R(-.07, .07), R(-.06, .06); mecha([(.14*k+.0+R(-.05, .05), y*.92, .95+.3*k), (.0, y*1.0+q*.5, .98+.34*k), (-.32, y*.94+q, .92+.31*k), (-.6*k-.12+R(-.12, .06), y*.7+q+w, .64+.2*k)], R(.065, .1), PEM, k=.06)
    mecha([(.12, .1, 1.24), (.28, .03, 1.27), (.34, -.12, 1.2)], .045, PEM)
    for d in (-1, 1):
        E(.02, d*.56, .72, .12, .08, .13, TZM, carne()); mecha([(-.14, d*.55, .9), (.06, d*.57, .84), (.18, d*.53, .7)], .08, ['#d9d2c8', '#c7beb2'])
        E(.46, d*.22, 1.0, .15, .15, .08, '#fffdf6', glow(.7)); E(.5, d*.21, 1.055, .085, .085, .04, '#3d7ea6', glow(.6)); E(.52, d*.21, 1.085, .045, .045, .03, '#0b0a0c', gloss()); E(.46, d*.21-.05, 1.11, .03, .03, .02, '#fff', glow(2), n=8)
        T([(.46+math.cos(a)*.2, d*.22+math.sin(a)*.2, 1.08) for a in np.linspace(0, TAU, 29)], .03, '#2a2f3a', acero(), n=8); T([(.38, d*.4, 1.06), (.14, d*.54, .92)], .022, '#2a2f3a', acero(), n=6); T([(.28, d*.4, 1.14), (.31, d*.24, 1.22), (.36, d*.1, 1.18)], .042, PEM[2], cabello(), r1=.025)
    T([(.6, -.04, 1.06), (.6, .04, 1.06)], .026, '#2a2f3a', acero(), n=6); T([(.66, -.14, .58), (.73, .02, .56), (.67, .15, .62)], .036, '#a8493a', carne())
def me_brazo():
    E(-1.0, 0, .5, .42, .42, .4, BA, tela_()); T([(-1.05, 0, .5), (0, 0, .52), (1.0, 0, .5)], .41, BA, tela_(), r1=.36); [T([(x, -.36, .54), (x+.08, 0, .91), (x+.03, .36, .54)], .026, BAS, tela_()) for x in (-.65, .5, .75)]; E(1.0, 0, .5, .36, .36, .35, BA, tela_())
    T([(-.26, 0, .52), (.26, 0, .52)], .42, '#f7f9fc', tela_(), n=22); [T([(x, 0, .52), (x+.05, 0, .52)], .432, GUA, tela_(), n=22) for x in (-.29, .24)]; PZ([(-.16, -.05), (.16, -.05), (.16, .05), (-.16, .05)], .9, .965, GUA, tela_(), .01); PZ([(-.05, -.16), (.05, -.16), (.05, .16), (-.05, .16)], .9, .96, GUA, tela_(), .01)   # brazalete
def me_ante(m):
    E(-1.0, 0, .5, .35, .35, .34, BA, tela_()); T([(-1.0, 0, .5), (-.24, 0, .51)], .35, BA, tela_(), r1=.33); T([(-.3, 0, .51), (-.12, 0, .51)], .37, BAS, tela_(), n=20); T([(-.16, 0, .5), (.85, 0, .5)], .31, GUA, gloss(), r1=.23); T([(-.2, 0, .5), (-.08, 0, .5)], .345, '#f0574c', gloss(), n=20); [T([(x, -.26, .54), (x+.04, 0, .8), (x, .26, .54)], .022, '#a3221c', gloss()) for x in (.2, .42)]   # guante de goma
    (puño if m == 0 else palma)(.94, .52, '#e4483d', gloss(), 1.02)
def me_bota(): E(-.05, 0, .25, .45, .26, .23, '#39404e', gloss()); E(.29, 0, .22, .32, .27, .19, '#4c5566', gloss()); T([(-.22, -.26, .34), (-.18, 0, .5), (-.22, .26, .34)], .05, '#222732', gloss()); [T([(.08+k*.1, -.1, .43-k*.03), (.12+k*.1, .1, .43-k*.03)], .02, '#cfd6e0', tela_()) for k in range(3)]
def me_faldon():   # faldón de la bata: tira
    X = np.linspace(-1.85, 1.85, 34); Y = np.linspace(-1, 1, 19); w = lambda x: .78-.05*math.cos(x*1.9); V = [(x*U, y*w(x)*U, (.36+.1*math.cos(y*7+x*.8))*U) for x in X for y in Y]; m = len(Y); B(tela_(), True).add((np.array(V), [[i*m+j, i*m+j+1, (i+1)*m+j+1, (i+1)*m+j] for i in range(33) for j in range(m-1)]), BA)
    [T([(x, d*w(x)*.95, .46) for x in np.linspace(-1.85, 1.85, 20)], .03, BAS, tela_(), n=8) for d in (-1, 1)]
def me_jeringas():   # pistola de jeringas: culata en -1,85, boca en 1,85
    PZ([(-1.85, -.2), (-1.7, -.3), (-1.2, -.24), (-.9, -.26), (-.9, .24), (-1.2, .2), (-1.6, .34), (-1.85, .3)], .32, .62, '#7a4a28', madera(), .06); PZ([(-.96, -.34), (.5, -.3), (.62, -.2), (.62, .2), (.5, .3), (-.96, .34)], .36, .78, '#c3ccd8', hierro(), .08); PZ([(-.8, -.2), (.4, -.18), (.4, .18), (-.8, .2)], .78, .82, '#8794a6', hierro(), .03)
    T([(.5, 0, .58), (1.5, 0, .58)], .17, '#6d7a8c', hierro(), n=18); T([(.56, 0, .58), (.74, 0, .58)], .23, GUA, gloss(), n=18); [T([(x, 0, .58), (x+.07, 0, .58)], .205, '#dfe6ef', acero(), n=18) for x in (.95, 1.18)]; T([(1.46, 0, .58), (1.66, 0, .58)], .2, '#4a5262', hierro(), n=18); T([(1.6, 0, .58), (1.87, 0, .58)], .05, '#eef3f8', acero(), r1=.03, n=10)
    T([(-.55, .02, 1.02), (.18, .02, 1.02)], .24, '#a8e6fb', mat('vidrioo', .08, noise=.02, ao=.2, coat=1, emit=.25), n=22); T([(-.45, .02, 1.05), (.08, .02, 1.05)], .215, '#3fb4e8', glow(.75), n=20); [T([(x, .02, 1.02), (x+.08, .02, 1.02)], .27, '#dfe6ef', acero(), n=22) for x in (-.64, .16)]; E(-.18, -.08, 1.24, .26, .035, .02, '#ffffff', glow(1.6), n=12)   # depósito
    T([(.24, .1, 1.0), (.5, .24, .96), (.7, .14, .74)], .05, GUA, gloss(), n=10)
def me_curadora():   # pistola de curación: agarre en -0,9, boca en 1,85; la manguera entra por -1,85
    T([(-1.85, 0, .5), (-1.2, .04, .52), (-.8, 0, .54)], .15, '#8f1d1a', gloss(), n=14); [T([(x, 0, .5), (x+.06, 0, .5)], .18, '#cfd6e0', acero(), n=16) for x in (-1.7, -1.45, -1.2)]
    PZ([(-.95, -.3), (-.7, -.4), (.5, -.42), (.74, -.26), (.74, .26), (.5, .42), (-.7, .4), (-.95, .3)], .3, .8, '#e3e9f0', hierro(), .1); PZ([(-.6, -.26), (.36, -.26), (.36, .26), (-.6, .26)], .8, .86, GUA, gloss(), .04); PZ([(-.3, -.06), (.1, -.06), (.1, .06), (-.3, .06)], .86, .91, '#fff', gloss(), .01); PZ([(-.16, -.2), (-.04, -.2), (-.04, .2), (-.16, .2)], .86, .905, '#fff', gloss(), .01)
    q = lathe([(.18*U, 0), (.3*U, .04*U), (.36*U, .5*U), (.62*U, 1.02*U), (.56*U, 1.06*U), (.3*U, .6*U), (.01, .56*U)], 40); V, F = q[0], q[1]; V = np.array(V); V = np.c_[V[:, 2]+.76*U, V[:, 1], .56*U-V[:, 0]*.75]; B(acero(), True).add((V, F), '#aab6c6'); E(1.3, 0, .56, .24, .24, .2, '#ff6a5c', glow(2.2)); T([(1.8, .56*math.cos(a), .56+.42*math.sin(a)) for a in np.linspace(0, TAU, 33)], .05, GUA, gloss(), n=8)
    T([(-.4, .36, .7), (.0, .62, .72), (.46, .4, .68)], .07, '#cfd6e0', acero()); T([(.1, -.4, .74), (.1, -.62, .9)], .05, '#39404e', hierro()); E(.1, -.66, .92, .12, .12, .11, GUA, gloss())   # palanca
def me_sierra():   # sierra de huesos: mango en -1,85, punta en 1,85
    n = 21; P = [(-.62, -.24), (1.6, -.3), (1.86, -.1)]
    for i in range(n): x = 1.8-2.36*i/n; P += [(x, .22), (x-.09, .4)]
    P.append((-.62, .24)); PZ(P, .46, .54, '#dbe3ec', acero(), .012); PZ([(-.62, -.26), (1.62, -.34), (1.6, -.2), (-.62, -.14)], .42, .62, '#8794a6', acero(), .03); T([(.4, .1, .55), (.9, .02, .55), (1.4, .1, .55)], .035, '#b3122a', gloss(), r1=.01)
    PZ([(-1.85, -.42), (-1.6, -.5), (-.9, -.44), (-.56, -.3), (-.56, .3), (-.9, .3), (-1.12, .2), (-1.42, .22), (-1.6, .42), (-1.85, .38)], .32, .68, '#7a4a28', madera(), .07); [E(x, -.1, .69, .07, .07, .03, '#ffd24a', laton(), n=12) for x in (-1.5, -1.1, -.76)]
def me_jeringa():   # la jeringa gorda de la C: émbolo en -1,85, aguja en 1,85
    T([(-1.8, 0, .6), (-.9, 0, .6)], .1, '#cfd6e0', acero(), n=12); T([(-1.85, 0, .6), (-1.74, 0, .6)], .34, '#eef3f8', acero(), n=24); PZ([(-.98, -.72), (-.84, -.72), (-.84, .72), (-.98, .72)], .45, .75, '#eef3f8', acero(), .05); T([(-.88, 0, .6), (.82, 0, .6)], .44, '#a8e6fb', mat('vidrioo', .08, noise=.02, ao=.2, coat=1, emit=.25), n=28); T([(-.4, 0, .66), (.78, 0, .66)], .4, '#2fa6e4', glow(.8), n=26); T([(-.52, 0, .66), (-.4, 0, .66)], .42, '#22303f', gloss(), n=24)
    [T([(x, .02, 1.07), (x, .26, 1.0)], .02, '#0e3a5c', gloss(), n=6) for x in np.linspace(-.6, .7, 8)]; E(.1, -.18, 1.04, .62, .05, .02, '#fff', glow(1.8), n=14); T([(.8, 0, .6), (1.1, 0, .6)], .42, '#dfe6ef', acero(), r1=.12, n=24); T([(1.08, 0, .6), (1.86, 0, .6)], .06, '#f4f8fc', acero(), r1=.012, n=10)
def me_cadera(): E(-.05, 0, .28, .44, .58, .25, '#4c5566', tela_()); T([(-.05+math.cos(a)*.44, math.sin(a)*.57, .4) for a in np.linspace(0, TAU, 37)], .06, '#6b4a30', cuerin(), n=10); E(.4, 0, .46, .07, .09, .06, '#ffd24a', laton()); [T([(-.05, d*.5, .46), (.2, d*.5, .42)], .09, '#8b6a48', cuerin(), n=12) for d in (-1, 1)]
MED = [me_tronco, me_cabeza, me_brazo, lambda: me_ante(0), me_bota, me_faldon, me_jeringas, me_curadora, me_sierra, me_cadera, lambda: me_ante(1), me_jeringa]

G = 1.55   # las piezas del cuerpo se fotografían más grandes que las que ocupan toda la celda (G en js/169-piezas.js)
FICHAS = {'escopetera': (ESC, (0, 1, 4, 9)), 'mago': (MAG, (0, 1, 4, 11)), 'chef': (CHE, (0, 1, 4, 8, 9)), 'golem': (GOL, (0, 1, 4, 7, 9)), 'rockera': (ROC, (0, 1, 4, 9)), 'medico': (MED, (0, 1, 4, 9))}
def empaqueta(q, f):
    from PIL import Image, ImageFilter
    im = Image.open(f).convert('RGBA'); a = np.asarray(im).astype(float); A = a[..., 3]/255; k = im.size[0]/4/320
    C = a[..., :3]*A[..., None]; bl = lambda z, r: np.asarray(Image.fromarray(np.clip(z, 0, 255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)
    W = bl(A*255, 5*k)/255+1e-3; hon = np.stack([bl(C[..., i], 5*k) for i in range(3)], 2)/W[..., None]*.2   # filo oscuro del tono de cada pieza: la separa de cualquier suelo
    D = np.asarray(im.getchannel('A').filter(ImageFilter.MaxFilter(2*round(2.6*k)+1)).filter(ImageFilter.GaussianBlur(.9*k))).astype(float)/255
    O = np.maximum(A, D); rgb = (C+hon*(O-A)[..., None])/np.maximum(O, 1e-3)[..., None]; out = Image.fromarray(np.dstack([np.clip(rgb, 0, 255), O*255]).round().astype('uint8'))
    d = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'img', 'arte', 'fx-p-%s.webp' % q); out.save(d, quality=88, method=6, alpha_quality=92); print(d, out.size, os.path.getsize(d)//1024, 'KB')
if __name__ == '__main__':
    if sys.argv[1] == 'empaqueta': empaqueta(sys.argv[2], sys.argv[3]); sys.exit()
    q, out = sys.argv[1:3]; sp = int(sys.argv[3]) if len(sys.argv) > 3 else 40; F_, GR = FICHAS[q]; L = 4*U; c = [int(x) for x in sys.argv[4].split(',')] if len(sys.argv) > 4 else range(len(F_))
    start(sun=3.4, elev=60, az=-128, warm=(1, .95, .86), sky=(.6, .68, .9), skyk=.8, soft=6)
    for i in c: seed(901+i); grupo(F_[i], L*(i % 4+.5), L*(i//4+.5), s=G if i in GR else 1)
    shoot(out, 0, 0, L*4, L*3, 320/L, sp, alpha=True, expo=0, look='Medium High Contrast')
