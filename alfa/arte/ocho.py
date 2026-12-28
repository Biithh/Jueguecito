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
def es_brazo(): T([(-1.05, 0, .5), (-.2, 0, .5), (.55, 0, .48)], .42, '#efe2c6', lona(), r1=.36); T([(.1, 0, .48), (.6, 0, .48), (1.05, 0, .46)], .32, TEZ, carne(), r1=.29); T([(.14, -.36, .5), (.18, 0, .86), (.14, .36, .5)], .075, '#d8c7a4', lona()); E(1.0, 0, .47, .3, .3, .28, TEZ, carne())
def es_ante(m):
    E(-1.0, 0, .47, .31, .3, .28, TEZ, carne()); T([(-1.02, 0, .46), (-.4, 0, .48), (.5, 0, .5)], .29, TEZ, carne(), r1=.24); T([(-.5, 0, .5), (.1, 0, .52), (.5, 0, .52)], .33, '#6b3217', cuerin(), r1=.3); [T([(x, -.31, .5), (x+.02, 0, .84), (x, .31, .5)], .04, '#e2b04a', laton()) for x in (-.36, .32)]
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

G = 1.55   # las piezas del cuerpo se fotografían más grandes que las que ocupan toda la celda (G en js/169-piezas.js)
FICHAS = {'escopetera': (ESC, (0, 1, 4, 9)), 'mago': (MAG, (0, 1, 4, 11))}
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
