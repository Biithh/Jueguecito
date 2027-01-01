# Forma de águila del Rey: vuela con las alas abiertas de plumas de oro y fuego. Diseño propio.
from fiera import *
from taller import _h
AZ, AZ2, CRE, PU, MAR = '#2a6fd8', '#183a86', '#fff6e0', '#ffb52e', '#ff6a2a'
L = [('raiz', (0, 0, 0), (0, 0, .1), None), ('pecho', (0, .1, .6), (0, -.2, .64), 'raiz'), ('grupa', (0, .1, .6), (0, .4, .56), 'raiz'), ('cabeza', (0, -.28, .74), (0, -.5, .84), 'pecho'), ('boca', (0, -.5, .76), (0, -.66, .7), 'cabeza'), ('cola1', (0, .36, .58), (0, .56, .58), 'grupa'), ('cola2', (0, .56, .58), (0, .96, .56), 'cola1')]
for s, b in ((1, 'l'), (-1, 'r')): L += [('ala1' + b, (s * .16, -.1, .7), (s * .52, -.16, .74), 'pecho'), ('ala2' + b, (s * .52, -.16, .74), (s * .92, -.1, .74), 'ala1' + b), ('ala3' + b, (s * .92, -.1, .74), (s * 1.34, .1, .72), 'ala2' + b), ('ta1' + b, (s * .1, .16, .5), (s * .12, .12, .34), 'grupa'), ('ta3' + b, (s * .12, .12, .34), (s * .12, .02, .24), 'ta1' + b)]
empieza_libre(L)
pieza(une(.1, elip((0, -.1, .64), (.215, .27, .2), 'pecho'), elip((0, .2, .58), (.16, .24, .15), 'grupa'), caps((0, -.24, .68), (0, -.34, .8), .17, .17, 'cabeza')), lambda p, n: np.where(((np.sin(p[:, 1] * 40) * np.sin(p[:, 0] * 40 + 1.57) > .25) & (n[:, 2] < .3))[:, None], hx('#ffd98a'), mezcla(CRE, mezcla(AZ2, AZ, .5 + n[:, 2] * .5), (n[:, 2] + .1) / .3)), res=.0125, tris=1500)
# cabeza blanca, cresta y pico
pieza(une(.05, elip((0, -.42, .87), (.24, .25, .23), 'cabeza'), *[caps((s * .1, -.28, 1.0 - d * .5), (s * (.16 + d), -.04 + d, 1.06 - d), .09, .01, 'cabeza') for s in (1, -1) for d in (0, .1)], caps((0, -.3, 1.03), (0, -.02, 1.14), .09, .01, 'cabeza')), lambda p, n: mezcla(CRE, AZ, (p[:, 1] + .2) / .14), res=.012, tris=900)
pieza(une(.03, caps((0, -.58, .85), (0, -.74, .82), .095, .06, 'cabeza'), caps((0, -.72, .83), (0, -.8, .71), .055, .008, 'cabeza')), degr(MAR, PU, .72, .88), .6, res=.009, tris=420); pieza(caps((0, -.56, .76), (0, -.7, .73), .065, .02, 'boca'), MAR, .6, res=.009, tris=160)
dos(lambda s, b: (ojo(s, .135, -.6, .92, .82, '#7a2a06', fondo='#ffe9a0', ab=34), pieza(caps((s * .05, -.66, .95), (s * .23, -.52, 1.01), .035, .02, 'cabeza'), AZ2, res=.008, tris=130)))
diadema((0, -.41, .985), .205, rot=-12, ap=(1, 1.05, 1.1), g=.03, llama=1.05)
pieza(toro((0, -.27, .72), .2, .05, 'pecho', rot=(50, 0, 0)), degr(OR2, ORO, .56, .84), .6, tris=340); pieza(elip((0, -.43, .6), (.05, .035, .06), 'pecho'), JADE, .22, res=.007, tris=110)
# alas: brazo, tres filas de plumas que se abren
def pluma3(a, b, w, h, z=.014):   # pluma plana de a a b
    a, b = V(*a), V(*b); u = (b - a) / np.linalg.norm(b - a); n = V(u[1], -u[0], 0); n /= np.linalg.norm(n); Ln = np.linalg.norm(b - a)
    def f(p):
        q = p - a; t = np.clip(q @ u / Ln, 0, 1); r = w * np.sqrt(np.clip(1 - np.clip((t - .45) / .55, 0, 1) ** 2.2, 0, 1)) * (.55 + .45 * np.clip(t / .25, 0, 1)) + .002; c = q - t[:, None] * (b - a); x = c @ n; return (np.sqrt((x / r) ** 2 + (c[:, 2] / z) ** 2 + ((c @ u) / w) ** 2) - 1) * z
    g = _h(f, h, a, 0); g.lo = np.minimum(a, b) - w - z; g.hi = np.maximum(a, b) + w + z; return g
def ala(s, b):
    P = [(s * .14, -.12, .7), (s * .36, -.24, .735), (s * .56, -.2, .745), (s * .92, -.14, .745), (s * 1.16, -.04, .73)]; H = ['ala1' + b, 'ala1' + b, 'ala2' + b, 'ala3' + b]
    pieza(curva(P, [.1, .085, .07, .05, .025], H, n=4), lambda p, n: mezcla(AZ2, AZ, .6 + n[:, 2] * .5), res=.012, tris=560, blando=.06)
    def hue(x): return 'ala1' + b if x < .5 else 'ala2' + b if x < .9 else 'ala3' + b
    for fila, (n, lo, l1, w, c0, c1, dz, acx) in enumerate([(11, .5, .66, .075, MAR, PU, -.02, .5), (9, .32, .4, .07, PU, '#ffe08a', .012, .35), (8, .18, .22, .065, AZ, '#5aa8ff', .035, .2)]):
        for i in range(n):
            t = i / (n - 1); x = .2 + t * (.96 - .1 * fila); y = np.interp(x, [.14, .36, .56, .92, 1.16], [-.1, -.2, -.17, -.12, -.03]); an = math.radians(88 - 70 * t ** 1.5); l = lo + (l1 - lo) * t; a = (s * x, y, .735 + dz); q = (s * (x + math.cos(an) * l), y + math.sin(an) * l, .715 + dz * .6)
            pieza(pluma3(a, q, w, hue(x)), (lambda A, Ll, c0=c0, c1=c1: lambda p, n: mezcla(c1, c0, (np.linalg.norm(p - V(*A), axis=1) / Ll - .35) / .5))(a, l), res=.0105, tris=64)
dos(ala)
for i in range(7):
    t = i / 6 * 2 - 1; an = math.radians(90 - t * 26); a = (t * .07, .42, .575); pieza(pluma3(a, (a[0] + math.cos(an) * .5, a[1] + math.sin(an) * .5, .56), .075, 'cola2' if abs(t) < 2 else ''), (lambda A: lambda p, n: mezcla(AZ, PU, (np.linalg.norm(p - V(*A), axis=1) - .25) / .2))(a), res=.0105, tris=80)
dos(lambda s, b: (pieza(une(.03, caps((s * .1, .16, .5), (s * .12, .12, .36), .08, .045, 'ta1' + b)), CRE, tris=160), pieza(une(.012, caps((s * .12, .12, .36), (s * .12, .08, .28), .035, .035, 'ta3' + b), *[caps((s * .12 + d, .06, .28), (s * .12 + d * 2, -.05, .2), .028, .006, 'ta3' + b) for d in (-.04, 0, .04)]), ORO, .6, res=.009, tris=220)))
guarda()
